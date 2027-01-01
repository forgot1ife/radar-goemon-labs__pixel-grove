window.pixelBatch("9681-hi",[
function(){
const play_billiard_8ball_hi = (() => {
  // ビリヤードの黒球　12fps・48コマ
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

  const R = 58, CY = 78;
  const BLACK = ramp("060409 0d0916 161024 221a36 31274d 463a69 66598f");
  const IVORY = ramp("7f789f a39dc0 c6c2da e2e0ee f5f4fa ffffff");
  const BOUNCE = ramp("171233 252352 37397a 4d57a0 7583c4");
  const ball = [];
  for (let y = -R; y <= R; y++) {
    for (let x = -R; x <= R; x++) {
      const u = x / (R + 0.4), v = y / (R + 0.4), rr = u * u + v * v;
      if (rr > 1) continue;
      const z = Math.sqrt(1 - rr), lam = Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z);
      let dark = tone(BLACK, 0.06 + lam * lam * 0.86 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.05, x + 64, y + 64);
      const low = 0.42 * u + 0.91 * v;
      if (rr > 0.66 && low > 0.6) dark = tone(BOUNCE, (low - 0.6) * 1.9 + (rr - 0.66) * 1.5 - (rr > 0.94 ? 0.45 : 0), x + 64, y + 64);
      else if (rr > 0.9 && u < 0) dark = tone(BOUNCE, 0.28 - v * 0.2, x + 64, y + 64);
      ball.push({ x, y, u, v, z, lam, dark });
    }
  }
  function scene(t, a) {
    const ox = Math.round(8 * Math.sin(a)), cx = 82 + ox;
    const lon = 0.12 + 0.6 * Math.sin(a), lat = -0.04 + 0.3 * Math.cos(a);
    const sx = Math.sin(lon) * Math.cos(lat), sy = Math.sin(lat), sz = Math.cos(lon) * Math.cos(lat);
    floorShadow(cx + 4, 141, 46 - Math.abs(ox) * 0.6, 6, "#574b78");
    floorShadow(cx + 4, 144, 30, 4, "#7d729c");
    for (const p of ball) {
      const d = p.u * sx + p.v * sy + p.z * sz;
      let c = p.dark;
      if (d > 0.872) c = tone(IVORY, 0.14 + p.lam * 0.9 + (d > 0.985 ? 0.05 : 0), p.x + 64, p.y + 64);
      else if (d > 0.858) c = C("#8b83ad");
      else if (d > 0.838) c = C("#1d1530");
      px(cx + p.x, CY + p.y, c);
    }
    const hx = Math.round(-ox * 0.45), hy = Math.round(2 * Math.cos(a));
    // 窓明かりの映り込み（曲面に沿った二枚の光）
    const gx = cx - 27 + hx, gy = CY - 29 + hy;
    oval(gx, gy, 16, 9, "#6d60a0", -0.72);
    oval(gx - 1, gy - 1, 13, 7, "#a99ed6", -0.72);
    oval(gx - 3, gy - 2, 10, 4, "#eeeaff", -0.72);
    oval(gx - 4, gy - 3, 5, 2, "#ffffff", -0.72);
    line(gx - 8, gy + 7, gx + 8, gy - 10, "#31274d", 2);
    oval(cx - 42 + hx, CY - 6 + hy, 3, 5, "#b6acdf", 0.3);
    oval(cx - 42 + hx, CY - 7 + hy, 1, 2, "#ffffff", 0.3);
    oval(cx - 8 + hx, CY - 46 + hy, 4, 2, "#d8d2f5", -0.1);
    arc(cx, CY, R - 5, R - 5, 0.5, 1.45, "#8d9bd8", 1);
    arc(cx, CY, R - 9, R - 9, 0.72, 1.1, "#5f6cb0", 1);
    // 表面を流れる細い光
    const s = -70 + (t % 24) * 7;
    for (let y = -40; y <= 40; y++) {
      const x = s - Math.round(y * 0.55);
      if (t < 24 && x * x + y * y < (R - 12) * (R - 12) && (y & 1) === 0 && x * sx + y * sy < R * 0.55) px(cx + x, CY + y, C("#7a6cae"));
    }
    spark(cx - 30 + hx, CY - 32 + hy, 4 + 5 * bump(t % 24, 2, 18));
    spark(141, 27, 10 * bump(t, 24, 44), "#ffffff", "#8fd8ff");
    spark(22, 118, 8 * bump(t, 2, 22), "#ffffff", "#ffd45a");
    spark(134, 128, 6 * bump((t + 30) % 48, 8, 28), "#ffffff", "#c6a8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return play_billiard_8ball_hi;
},
function(){
const play_pinball_bumper_hi = (() => {
  // ピンボールバンパー　12fps・48コマ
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

  const STEEL = ramp("2f3054 4b4f7a 717aa6 9ea9cc cbd4ea eef3ff ffffff");
  const RED = ramp("4a0618 7a0c22 aa162c d62a34 f4493f ff7a62 ffb09a");
  const GOLD = ramp("8a3e08 b96208 e2900e fbbd1e ffdc3e fff07a fffbd0");
  const HOT = ramp("d8820c f6ad18 ffd232 ffe960 fff7a0 fffcd8 ffffff");
  const brushed = (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.2 + 0.16 * Math.sin(x * 0.11 + 1);
  function base() {
    return make(() => { oval(82, 122, 59, 21, 1); oval(82, 130, 59, 21, 1); rrect(23, 122, 118, 8, 0, 1); }, STEEL, {
      bevel: 7, tex: brushed, grad: 0.3, spec: 1,
      decor: () => {
        arc(82, 122, 59, 21, 0.02, Math.PI - 0.02, "#eef3ff", 1);
        arc(82, 124, 59, 21, 0.05, Math.PI - 0.05, "#4b4f7a", 1);
        arc(82, 122, 50, 17, 0, TAU, "#565a86", 2);
        arc(82, 121, 49, 16, 0.2, 2.9, "#f4f7ff", 1);
        for (const [x, y] of [[29, 127], [52, 141], [112, 141], [135, 127]]) {
          oval(x, y, 4, 3, "#3b3c64");
          oval(x - 1, y - 1, 3, 2, "#c4cce6");
          line(x - 3, y, x + 1, y - 2, "#565a86");
        }
      }
    });
  }
  function post() {
    return make(() => { oval(82, 117, 39, 14, 1); rrect(43, 92, 78, 25, 0, 1); oval(82, 92, 39, 14, 1); }, RED, {
      bevel: 12, grad: 0.1, line: "#3a0616",
      tex: (x) => 0.24 * Math.cos((x - 66) / 26) - 0.12 + ((x - 43) % 13 < 2 ? -0.16 : (x - 43) % 13 < 4 ? 0.1 : 0),
      decor: () => {
        arc(82, 115, 39, 14, 0.05, Math.PI - 0.05, "#e8edff", 3);
        arc(82, 118, 39, 14, 0.08, Math.PI - 0.08, "#6e73a2", 1);
        arc(82, 108, 39, 14, 0.15, Math.PI - 0.15, "#5c0a1e", 2);
      }
    });
  }
  function top(hot) {
    const skirt = make(() => { oval(82, 79, 50, 27, 1); oval(82, 86, 50, 27, 1); }, RED, {
      bevel: 11, base: hot ? 0.68 : 0.54, spec: 1, line: "#3a0616",
      decor: () => {
        arc(82, 80, 49, 26, 0.12, Math.PI - 0.12, "#ff8a70", 2);
        arc(82, 84, 49, 26, 0.3, Math.PI - 0.3, "#7a0c22", 1);
      }
    });
    const dome = make(() => oval(82, 75, 34, 19, 1), hot ? HOT : GOLD, {
      bevel: 17, base: hot ? 0.64 : 0.54, spec: 1.4, line: "#6e2606",
      decor: () => {
        const star = starPts(82, 76, 17, 7.4).map(p => [p[0], 76 + (p[1] - 76) * 0.66]);
        const big = starPts(82, 76, 20.5, 9.6).map(p => [p[0], 76 + (p[1] - 76) * 0.66]);
        poly(big, hot ? "#e8740c" : "#8a2a08");
        poly(star, hot ? "#ffffff" : "#e8303a");
        for (let k = 0; k < 10; k += 2) poly([[82, 76], star[k], star[k + 1]], hot ? "#fff6b0" : "#aa162c");
        line(82, 66, 80, 72, hot ? "#ffffff" : "#ff9a88", 2);
        arc(82, 75, 27, 14, 3.5, 4.4, "#ffffff", 2);
        arc(82, 75, 27, 14, 4.55, 4.7, "#ffffff", 2);
      }
    });
    return [skirt, dome];
  }
  function chrome() {
    return make(() => oval(0 + 40, 40, 14, 14, 1), STEEL, {
      bevel: 14, base: 0.6, grad: 0.1, spec: 1.6, line: "#1c1c3a",
      decor: () => {
        curve([[28, 42], [34, 45], [41, 46], [48, 44], [53, 40]], "#3a3c66", 3);
        curve([[30, 48], [38, 52], [47, 50]], "#c8646c", 2);
        curve([[31, 34], [34, 30], [39, 28]], "#ffffff", 3);
        oval(35, 34, 3, 2, "#ffffff", -0.6);
        oval(47, 47, 1, 1, "#ffffff");
      }
    });
  }
  function ballAt(f) {
    const s = ((f - 12 + 96) % 24) / 24, toLeft = ((f - 12 + 96) % 48) < 24;
    return [Math.round(toLeft ? 122 - 80 * s : 42 + 80 * s), Math.round(55 - 108 * s * (1 - s) - 0.001)];
  }
  function scene(t) {
    const since = (t - 12 + 48) % 24;
    const flash = since < 9 ? 1 - since / 9 : 0, hot = flash > 0.35;
    const push = since < 2 ? 5 : since < 4 ? 3 : since < 6 ? 1 : 0;
    put(layer("base", base));
    // 台座の発光リング
    if (flash > 0) arc(82, 122, 45, 15, 0, TAU, flash > 0.5 ? "#fff29a" : "#ffb02c", 3);
    put(layer("post", post));
    for (let k = 0; k < 5; k++) {
      const x = 55 + k * 13.5, y = 112 + Math.sin((k + 0.5) / 5 * Math.PI) * 9;
      const on = hot || (k + Math.floor(t / 4)) % 2 === 0;
      oval(x, y, 4, 5, "#5c0a1e");
      oval(x, y, 3, 4, on ? "#ffd43a" : "#b4501c");
      oval(x - 1, y - 1, 1, 2, on ? "#fffbd8" : "#e8862c");
    }
    const L = layer(hot ? "hot" : "cool", () => top(hot));
    put(L[0], 0, push);
    for (let k = 0; k < 12; k++) {
      const q = k / 12 * TAU + 0.26;
      const x = Math.round(82 + Math.cos(q) * 42), y = Math.round(80 + push + Math.sin(q) * 22.5);
      const on = hot || (k + Math.floor(t / 4)) % 3 === 0;
      oval(x, y, 4, 3, "#4a0618");
      oval(x, y, 3, 2, on ? "#fff06a" : "#c8641c");
      if (on) { oval(x - 1, y - 1, 1, 1, "#ffffff"); px(x + 3, y, C("#ffd232")); px(x - 4, y, C("#ffd232")); }
    }
    put(L[1], 0, push);
    const [bx, by] = ballAt(t);
    for (const lag of [3, 2, 1]) {
      const [qx, qy] = ballAt(t - lag * 1.5);
      if (Math.abs(qx - bx) + Math.abs(qy - by) > 6) {
        oval(qx, qy, 7 - lag * 1.6, 7 - lag * 1.6, lag === 1 ? "#dbe6ff" : "#a9bcf0");
      }
    }
    put(layer("ball", chrome), bx - 40, by - 40);
    if (since < 7) {
      const hx = (t - 12 + 48) % 48 < 24 ? 116 : 48, hy = 66, reach = 7 + since * 2.4;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]) {
        line(hx + dx * reach, hy + dy * reach, hx + dx * (reach + 9 - since), hy + dy * (reach + 9 - since), since < 3 ? "#fff6a0" : "#ffb02c", since < 4 ? 3 : 2);
      }
      spark(hx, hy, 9 - since * 1.4);
    }
    spark(20, 62, 7 * bump(t, 14, 30), "#ffffff", "#ffd45a");
    spark(144, 90, 7 * bump(t, 36, 48), "#ffffff", "#8fd8ff");
    spark(20, 100, 6 * bump(t, 40, 48) + 6 * bump(t, 0, 8), "#ffffff", "#ff9ccc");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return play_pinball_bumper_hi;
},
function(){
const play_gachapon_capsule_hi = (() => {
  // カプセルトイ玉　12fps・48コマ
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

  const R = 56, CY = 79;
  const PINK = ramp("5c0838 8a1054 b81e6e e43688 fc58a2 ff86bf ffb8da");
  const RIM = ramp("8a2062 c84a90 ee7cb4 ffaed2 ffdcec ffffff");
  const INNER = ramp("7a1a52 9c2c68 c04c86 dc74a4 ee9cc0");
  const GLASS = ramp("5a98cc 7cb8e2 9cd2ee bce6f8 d8f4fd effcff");
  const GOLD = ramp("a85208 d88408 f8b414 ffd830 fff06a fffbc8");
  const disk = [];
  for (let y = -R; y <= R; y++) {
    for (let x = -R; x <= R; x++) {
      const u = x / (R + 0.4), v = y / (R + 0.4), rr = u * u + v * v;
      if (rr > 1) continue;
      const z = Math.sqrt(1 - rr);
      disk.push({ x, y, u, v, rr, lam: Math.max(0, -0.46 * u - 0.6 * v + 0.65 * z) });
    }
  }
  function scene(t, a) {
    const th = 0.24 * Math.sin(a), cx = 82 + Math.round(50 * th), cs = Math.cos(th), sn = Math.sin(th);
    const at = (u, v) => [cx + u * cs - v * sn, CY + u * sn + v * cs];
    floorShadow(cx + 3, 141, 40, 5, "#645884");
    const bob = 1.6 * Math.sin(a * 3), lit = t % 24 >= 5 && t % 24 < 15;
    const sv = -17 + bob, rot = 0.16 * Math.sin(a * 2);
    const star = starPts(0, sv, 27, 13, rot), rimStar = starPts(0, sv, 30, 15.5, rot);
    for (const p of disk) {
      const u = p.x * cs + p.y * sn, v = -p.x * sn + p.y * cs;
      const arcw = Math.sqrt(Math.max(0, 1 - (u / R) * (u / R)));
      const front = 3 + 12 * arcw, back = 3 - 12 * arcw;
      const X = cx + p.x, Y = CY + p.y;
      let c;
      if (v > front + 5) {
        const bounce = p.rr > 0.78 && p.u * 0.55 + p.v * 0.83 > 0.62 ? 0.3 : 0;
        c = tone(PINK, 0.08 + p.lam * 0.86 + bounce, X, Y);
        if (v < front + 7) c = C("#8a1054");
      } else if (v > front - 1) {
        c = v > front + 3 ? C("#7a1250") : tone(RIM, 0.14 + p.lam * 0.9, X, Y);
      } else {
        // 透明な上半分：奥の内壁と、下半分の開口部が透けて見える
        let inStar = false, edge = false;
        if (Math.abs(u) < 32 && Math.abs(v - sv) < 32) {
          inStar = inPoly(star, u, v);
          edge = !inStar && inPoly(rimStar, u, v);
        }
        if (inStar) {
          let q = (Math.atan2(v - sv, u) + Math.PI / 2 - rot) / TAU * 5;
          q -= Math.floor(q);
          const dist = Math.hypot(u, v - sv), sector = Math.floor(((Math.atan2(v - sv, u) + Math.PI / 2 - rot + TAU) % TAU) / TAU * 5);
          const lightSide = (q < 0.5) === (sector === 0 || sector === 4 || sector === 3);
          c = tone(GOLD, (lightSide ? 0.82 : 0.48) - dist / 90 + (lit ? 0.14 : 0) - (v - sv) / 140, X, Y);
        } else if (edge) c = C(lit ? "#e8860c" : "#9c5208");
        else if (v > back + 2) c = tone(INNER, 0.34 + (v - back) / 44 - p.u * 0.24, X, Y);
        else if (v > back - 1.5) c = tone(RIM, 0.35 + p.lam * 0.45, X, Y);
        else {
          c = tone(GLASS, 0.86 - p.rr * 0.62 + p.v * 0.2 - p.u * 0.08, X, Y);
          if (lit && Math.hypot(u, v - sv) < 38 && (X + Y) % 2 === 0) c = C("#fff7c0");
        }
        if (p.rr > 0.9) c = C(p.u * 0.6 + p.v * 0.7 < -0.2 ? "#d4f2ff" : "#6cacd8");
      }
      px(X, Y, c);
    }
    // 星の表情と光
    const [ex, ey] = at(0, sv + 1);
    for (const s of [-1, 1]) {
      oval(ex + s * 7, ey, 2, 3, "#45201c");
      px(Math.round(ex + s * 7) - 1, Math.round(ey) - 2, C("#ffffff"));
      oval(ex + s * 11, ey + 5, 2.4, 1.2, "#ff8a50");
    }
    curve([[ex - 3, ey + 5], [ex, ey + 7], [ex + 3, ey + 5]], "#8a3010", 1);
    const [lx, ly] = at(-6, sv - 16);
    line(lx, ly, lx - 3, ly + 6, "#fffdf0", 2);
    // 合わせ目のつまみと下半分の艶
    for (const u of [-6, 0, 6]) {
      const [hx, hy] = at(u, 23);
      line(hx, hy, hx - 4 * sn, hy + 4 * cs, "#8a1054", 2);
      line(hx + 2, hy, hx + 2 - 4 * sn, hy + 4 * cs, "#ff9ccc", 1);
    }
    oval(cx - 30, CY + 27, 9, 4, "#ff9ccc", 0.75);
    oval(cx - 32, CY + 25, 5, 2, "#ffffff", 0.75);
    oval(cx - 40, CY + 16, 2, 2, "#ffd8ec");
    arc(cx, CY, R - 7, R - 7, 3.45, 4.25, "#ffffff", 3);
    arc(cx, CY, R - 7, R - 7, 4.4, 4.58, "#ffffff", 3);
    arc(cx, CY, R - 13, R - 13, 3.6, 4.05, "#e4f8ff", 1);
    arc(cx, CY, R - 6, R - 6, 5.6, 6.05, "#eefcff", 1);
    spark(ex + 29, ey - 8, 8 * bump(t % 24, 5, 17));
    spark(ex - 28, ey + 6, 7 * bump((t + 12) % 24, 5, 17));
    spark(143, 26, 7 * bump(t, 24, 42), "#ffffff", "#ff9ccc");
    spark(19, 32, 7 * bump(t, 4, 22), "#ffffff", "#8fd8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return play_gachapon_capsule_hi;
},
function(){
const play_confetti_popper_hi = (() => {
  // パーティーくす玉　12fps・48コマ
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

  const RED = ramp("4e0820 7e0e2a aa1834 d42a3c f64a4a ff7c6c ffb4a0");
  const GOLD = ramp("7a3a06 ae620a dc920c fcc020 ffe04a fff590 fffcdc");
  const AX = 22, AY = 147, LEN = 66, HALF = 28, D = Math.SQRT1_2;
  const MX = AX + LEN * D, MY = AY - LEN * D;
  function cone() {
    const local = (x, y) => [(x - AX) * D - (y - AY) * D, (x - AX) * D + (y - AY) * D];
    const paint = (x, y) => {
      const [q, s] = local(x, y), w = HALF * q / LEN + 1.5, phi = Math.asin(clamp(s / w, -1, 1));
      if ((q > 20 && q < 27) || (q > 45 && q < 52) || q < 9) return GOLD;
      return ((q * 0.085 + phi * 0.62 + 10) % 1) < 0.2 ? GOLD : RED;
    };
    const pts = [[AX - 1, AY - 4], [MX - HALF * D, MY - HALF * D], [MX + HALF * D, MY + HALF * D], [AX + 4, AY + 1]];
    return make(() => { poly(pts, 1); oval(AX + 2, AY - 2, 4, 4, 1); oval(MX, MY, HALF, 11, 1, Math.PI / 4); }, paint, {
      bevel: 16, spec: 1.2, line: "#3c0818",
      tex: (x, y) => { const [q, s] = local(x, y); const u = s / (HALF * q / LEN + 1.5); return 0.22 * Math.cos((u + 0.45) * 1.7) - 0.14; },
      decor: () => {
        for (const q of [20, 27, 45, 52]) {
          const w = HALF * q / LEN + 1;
          line(AX + q * D - w * D, AY - q * D - w * D, AX + q * D + w * D, AY - q * D + w * D, "#8a3a06", 1);
        }
        for (let k = 0; k < 9; k++) {
          const q = 31 + hash(k, 3) * 11, s = (hash(k, 7) - 0.5) * HALF * q / LEN * 1.5;
          oval(AX + (q + s) * D, AY - (q - s) * D, 1, 1, "#fff590");
        }
        line(AX + 14 * D - 3, AY - 14 * D - 3, AX + 56 * D - 16, AY - 56 * D - 16, "#ffd0c4", 2);
      }
    });
  }
  function mouth() {
    return make(() => oval(MX, MY, HALF + 2, 12, 1, Math.PI / 4), GOLD, {
      bevel: 5, spec: 1, line: "#5a2406",
      decor: () => {
        oval(MX, MY, HALF - 3, 8, "#8a3a06", Math.PI / 4);
        oval(MX + 0.6, MY - 0.6, HALF - 5, 6, "#3c0818", Math.PI / 4);
        oval(MX + 4, MY + 1, HALF - 12, 3, "#7e0e2a", Math.PI / 4);
      }
    });
  }
  const RIBBONS = [
    [[25, 36], "#22b4e8", "#b8f0ff", "#0c5c90", 0],
    [[60, 17], "#ffc814", "#fff6a0", "#a85c06", 2.1],
    [[105, 22], "#ff4c98", "#ffc4de", "#8c1050", 4.0],
    [[141, 56], "#44c444", "#c8f8a0", "#146c28", 1.1],
    [[145, 108], "#9460f0", "#dcc4ff", "#40208c", 3.0]
  ];
  const BITS = ["#ff4c98", "#ffd42c", "#22b4e8", "#9460f0", "#ff7a34", "#44c444", "#ff4a4a"];
  function scene(t) {
    const k = (t + 17) % 48;
    const p = 1 - Math.pow(1 - clamp((k - 3) / 13), 2.4);
    const fall = clamp((k - 22) / 26), tail = clamp((k - 35) / 12);
    const kick = k >= 2 && k < 8 ? Math.round(4 * bump(k, 1, 9)) : 0;
    const ox = MX + 5, oy = MY - 5;
    // ひも
    const sway = Math.sin(k / 48 * TAU * 2) * 3;
    curve([[AX - 1, AY - 1], [AX - 7, AY - 6 + sway], [AX - 8, AY - 18], [AX - 3 + sway, AY - 26]], "#8a5a0c", 3);
    curve([[AX - 1, AY - 1], [AX - 7, AY - 6 + sway], [AX - 8, AY - 18], [AX - 3 + sway, AY - 26]], "#ffe04a", 1);
    arc(AX - 3 + sway, AY - 30, 4, 4, 0, TAU, "#8a5a0c", 3);
    arc(AX - 3 + sway, AY - 30, 4, 4, 0, TAU, "#fff590", 1);
    put(layer("cone", cone), -kick, kick);
    put(layer("mouth", mouth), -kick, kick);
    if (k > 3) {
      RIBBONS.forEach(([end, c, hi, lo, ph], i) => {
        const dx = end[0] - ox, dy = end[1] - oy, d = Math.hypot(dx, dy);
        if (p - tail < 0.06) return;
        const pts = [];
        for (let n = 0; n <= 26; n++) {
          const s = tail + (p - tail) * n / 26;
          const wave = 7 * Math.sin(s * 12.5 - k * 0.5 + ph) * Math.min(1, s * 2.6);
          pts.push([ox + dx * s - dy / d * wave, oy + dy * s + dx / d * wave + fall * fall * 9 * s, s]);
        }
        path(pts, lo, 7);
        for (let n = 1; n <= 26; n++) {
          const face = Math.cos(pts[n][2] * 12.5 - k * 0.5 + ph);
          line(pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1], face > 0.55 ? hi : face > -0.45 ? c : lo, face > -0.45 ? 4 : 3);
        }
      });
      for (let i = 0; i < 34; i++) {
        const q = -2.45 + hash(i, 5) * 2.75, d = (20 + hash(i, 9) * 62) * p;
        let x = Math.round(ox + Math.cos(q) * d + Math.sin(k * 0.35 + i) * fall * 4);
        let y = Math.round(oy + Math.sin(q) * d + fall * fall * (14 + hash(i, 2) * 12));
        x = clamp(x, 8, 152); y = clamp(y, 10, 150);
        if (k > 40 && (i + k) % 3 === 0) continue;
        const flip = Math.abs(Math.cos(k * 0.45 + i * 1.3)), col = BITS[i % 7], ang = i * 0.9 + k * 0.17;
        const w = 1.2 + flip * 2.4, ex = Math.cos(ang) * 3, ey = Math.sin(ang) * 3;
        if (i % 4 === 0) { oval(x, y, 2.4, 2.4 * flip + 0.6, col); px(x - 1, y - 1, C("#ffffff")); }
        else { line(x - ex, y - ey, x + ex, y + ey, col, w); line(x - ex * 0.6, y - ey * 0.6 - 1, x, y - 1, "#ffffff", 1); }
      }
      const shrink = 1 - clamp((k - 37) / 11);
      [[[42, 62], "#ffd42c", "#fff6a0", "#a85c06", 10], [[82, 40], "#5ce0ff", "#d8faff", "#14689c", 8.5], [[126, 34], "#ffd42c", "#fff6a0", "#a85c06", 11], [[118, 80], "#ff6ab0", "#ffd0e8", "#8c1050", 9.5]].forEach(([e, c, hi, lo, r], i) => {
        const x = ox + (e[0] - ox) * p, y = oy + (e[1] - oy) * p + fall * fall * 9;
        const size = r * shrink * (0.35 + 0.65 * p);
        if (size < 2.5) return;
        const rot = Math.sin(k * 0.22 + i * 1.7) * 0.5;
        const pts = starPts(x, y, size, size * 0.5, rot);
        poly(starPts(x, y, size + 2, size * 0.5 + 1.6, rot), lo);
        poly(pts, c);
        for (let n = 0; n < 10; n += 2) poly([[x, y], pts[n], pts[(n + 9) % 10]], hi);
        px(Math.round(x) - 1, Math.round(y) - 1, C("#ffffff"));
      });
    }
    if (k >= 2 && k < 10) spark(ox + 4, oy - 4, 17 - Math.abs(k - 4) * 2.4);
    if (k < 3) spark(ox + 2, oy - 2, 4 + k);
    spark(20, 74, 7 * bump(k, 8, 24), "#ffffff", "#ffd45a");
    spark(140, 136, 8 * bump(k, 18, 36), "#ffffff", "#8fd8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return play_confetti_popper_hi;
},
function(){
const med_hospital_bed_hi = (() => {
  // 病院の白いベッド　12fps・48コマ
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

  const STEEL = ramp("373a62 575c88 8288b2 b0b8d8 dce3f6 fbfcff");
  const SHEET = ramp("77759e 9d9cc2 c2c2de e0e0f0 f4f4fc ffffff");
  const BLUE = ramp("1b3468 284e90 386fb6 5094d4 78b8ea a8d8f8 d8f2ff");
  const PILLOW = ramp("4a7cb0 6ea4d0 92c6e8 b8e0f6 dcf2fd f8fdff");
  function tube(pts, w) {
    return make(() => { for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, w, 1); }, STEEL, {
      bevel: w + 0.5, base: 0.6, k: 0.8, spec: 1.6, line: "#232447", grad: 0.1
    });
  }
  function wheel(x, y, r) {
    return make(() => oval(x, y, r, r, 1), ramp("15152a 26263f 3c3c5c 5c5c80 8a8aac"), {
      bevel: 4, line: "#12101f",
      decor: () => {
        oval(x, y, r - 3, r - 3, "#9ea6c8");
        oval(x - 1, y - 1, r - 4, r - 4, "#e4eafc");
        oval(x, y, 1, 1, "#4a4e76");
      }
    });
  }
  function back() {
    return [
      tube([[36, 98], [36, 42], [40, 36], [46, 34]], 3),
      tube([[147, 92], [147, 62], [144, 58], [140, 58]], 3),
      tube([[141, 100], [141, 116]], 3),
      wheel(141, 123, 7),
      // 頭側の枠と板
      make(() => poly([[18, 60], [39, 39], [39, 74], [18, 94]], 1), PILLOW, {
        bevel: 3, line: "#2a3a66", grad: 0.35,
        decor: () => {
          oval(29, 58, 8, 9, "#ffffff", 0.1);
          rrect(27, 52, 4, 13, 1, "#2fb57c");
          rrect(22, 56, 14, 5, 1, "#2fb57c");
          line(28, 53, 28, 63, "#7ee0ac");
        }
      }),
      tube([[17, 60], [37, 40]], 2.4),
      tube([[17, 90], [37, 70]], 1.4)
    ];
  }
  function mattress() {
    const top = [[20, 96], [42, 71], [150, 71], [130, 96]];
    return [
      make(() => poly(top, 1), SHEET, { bevel: 4, base: 0.74, line: "#4c4a78", tex: (x, y) => (noise(x * 0.09, y * 0.25) - 0.5) * 0.12 }),
      make(() => rrect(19, 95, 112, 16, 3, 1), SHEET, {
        bevel: 7, base: 0.56, line: "#4c4a78",
        decor: () => {
          line(22, 104, 128, 104, "#a8a8cc");
          line(22, 105, 128, 105, "#ffffff");
          for (let x = 28; x < 126; x += 13) curve([[x, 97], [x + 2, 101], [x + 1, 104]], "#cdcde6");
        }
      }),
      make(() => poly([[130, 96], [150, 71], [150, 86], [130, 111]], 1), SHEET, { bevel: 3, base: 0.34, line: "#4c4a78" })
    ];
  }
  function pillow() {
    const pts = spline([[31, 89], [33, 81], [45, 68], [57, 66], [72, 70], [71, 77], [61, 90], [50, 93], [38, 92]], true, 5);
    return make(() => poly(pts, 1), PILLOW, {
      bevel: 11, spec: 0.7, line: "#31548a", shadow: true,
      tex: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07,
      decor: () => {
        curve([[40, 86], [46, 80], [52, 72]], "#92c6e8");
        curve([[60, 86], [56, 82], [55, 78]], "#92c6e8");
        curve([[38, 82], [48, 72], [58, 69]], "#ffffff", 2);
      }
    });
  }
  function blanket(phase) {
    const a = phase / 24 * TAU;
    const hem = x => 112 + 2.6 * Math.sin(x * 0.16 - a);
    const ridge = x => 72 - Math.max(0, Math.sin((x - 80) / 58 * Math.PI)) * (9 + 1.8 * Math.sin(a)) + 0.8 * Math.sin(x * 0.2 - a);
    const pts = [[64, 96]];
    for (let x = 78; x <= 150; x += 6) pts.push([x, ridge(x)]);
    pts.push([151, 90], [141, 102], [134, 112]);
    for (let x = 130; x >= 62; x -= 6) pts.push([x, hem(x)]);
    return make(() => poly(pts, 1), BLUE, {
      bevel: 9, base: 0.58, line: "#152450", shadow: true, grad: 0.25,
      tex: (x, y) => {
        const fold = Math.sin((x + (y - 90) * 0.75) * 0.21 - a) * 0.11;
        const weave = ((x + y) % 3 === 0 ? -0.04 : 0.01);
        return fold + weave + (y > 97 && x < 130 ? -0.13 : x > 131 && y > 80 ? -0.18 : 0.04);
      },
      decor: () => {
        poly([[64, 96], [78, 73], [89, 72], [76, 96], [74, 111], [63, 112]], "#f4f4fc");
        line(64, 96, 78, 73, "#ffffff", 2);
        line(76, 96, 89, 72, "#8c96c4");
        line(74, 97, 74, 110, "#b4bcdc", 2);
        line(65, 97, 74, 97, "#c2c2de");
        curve([[77, 97], [100, 97], [118, 97], [131, 96], [150, 73]], "#a8d8f8", 1);
        for (let x = 82; x < 128; x += 15) {
          const y = 105 + Math.round(1.5 * Math.sin(x * 0.16 - a));
          line(x - 2, y, x + 2, y, "#e8f8ff", 2);
          line(x, y - 2, x, y + 2, "#e8f8ff", 2);
        }
        for (let x = 66; x < 134; x += 2) px(x, Math.round(hem(x) - 3), C("#a8d8f8"));
      }
    });
  }
  function frame() {
    return [
      tube([[22, 114], [128, 114]], 3.4),
      tube([[129, 113], [149, 89]], 2.6),
      tube([[25, 117], [25, 135]], 3.2),
      tube([[121, 117], [121, 135]], 3.2),
      tube([[27, 128], [119, 128]], 1.6),
      wheel(25, 142, 8),
      wheel(121, 142, 8),
      // 手前の頭側支柱と足側の枠
      tube([[15, 118], [15, 62], [17, 58], [22, 57]], 3.2),
      tube([[133, 118], [133, 82], [136, 80], [150, 62]], 3),
      tube([[133, 98], [148, 80]], 1.5)
    ];
  }
  function chart() {
    return make(() => rrect(91, 115, 23, 21, 2, 1), ramp("6a4a2c 8c6638 b08a4c d0ac66 ecd090"), {
      bevel: 3, line: "#3a2414", shadow: true,
      decor: () => {
        rrect(94, 119, 17, 14, 1, "#f8f8ff");
        rrect(98, 113, 9, 5, 1, "#b0b8d8");
        line(100, 114, 104, 114, "#ffffff");
        path([[95, 127], [99, 127], [101, 122], [104, 131], [106, 126], [110, 126]], "#e8404c");
        line(96, 131, 108, 131, "#9d9cc2");
      }
    });
  }
  function scene(t) {
    floorShadow(80, 148, 70, 6, "#8880a8");
    layer("back", back).forEach(L => put(L));
    layer("mat", mattress).forEach(L => put(L));
    put(layer("pillow", pillow));
    put(layer("blanket" + (t % 24), () => blanket(t % 24)));
    layer("frame", frame).forEach(L => put(L));
    put(layer("chart", chart));
    spark(72, 34, 8 * bump(t, 2, 22), "#ffffff", "#3fd4a0");
    spark(108, 44, 6 * bump(t, 14, 32), "#ffffff", "#5cc8ff");
    spark(130, 30, 9 * bump(t, 26, 46), "#ffffff", "#ffd45a");
    spark(53, 49, 6 * bump((t + 24) % 48, 10, 30), "#ffffff", "#ff9ccc");
    spark(92, 22, 6 * bump(t, 36, 48) + 6 * bump(t, 0, 10), "#ffffff", "#3fd4a0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return med_hospital_bed_hi;
},
function(){
const med_tablet_sheet_hi = (() => {
  // 錠剤のアルミシート　12fps・48コマ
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

  const FOIL = ramp("525782 747aa4 979ec4 bac1de d8def0 eef2fc ffffff");
  const WHITE = ramp("8b89ae b2b0ce d2d1e6 eae9f5 fafaff ffffff");
  const TH = -0.14, CS = Math.cos(TH), SN = Math.sin(TH), SX = 78, SY = 88;
  const at = (u, v) => [SX + u * CS - v * SN, SY + u * SN + v * CS];
  const local = (x, y) => [(x - SX) * CS + (y - SY) * SN, -(x - SX) * SN + (y - SY) * CS];
  const SPOTS = [[-21, -37], [21, -37], [-21, 1], [21, 1], [-21, 39], [21, 39]];
  function sheetShape(dx, dy) {
    const pts = [];
    const hw = 45, hh = 62, r = 9;
    [[hw - r, -hh + r, -Math.PI / 2], [hw - r, hh - r, 0], [-hw + r, hh - r, Math.PI / 2], [-hw + r, -hh + r, Math.PI]].forEach(([cx, cy, a0]) => {
      for (let i = 0; i <= 6; i++) {
        const g = a0 + i / 6 * Math.PI / 2, p = at(cx + Math.cos(g) * r, cy + Math.sin(g) * r);
        pts.push([p[0] + dx, p[1] + dy]);
      }
    });
    poly(pts, 1);
  }
  function backing() {
    return make(() => sheetShape(5, 5), ramp("2c3056 434870 5c6290 7c82ae"), { bevel: 3, line: "#1e2040" });
  }
  function foil() {
    return make(() => sheetShape(0, 0), FOIL, {
      bevel: 4, base: 0.6, k: 0.6, grad: 0.1, line: "#2e3260",
      tex: (x, y) => {
        const [u, v] = local(x, y);
        return 0.17 * Math.sin((u * 0.9 - v * 0.5) * 0.085) + 0.07 * Math.sin((u * 0.9 - v * 0.5) * 0.31) + (hash(x, Math.floor(y / 1)) - 0.5) * 0.07;
      },
      decor: () => {
        const seg = (u0, v0, u1, v1, c) => { const p = at(u0, v0), q = at(u1, v1); line(p[0], p[1], q[0], q[1], c); };
        for (let v = -58; v <= 58; v += 5) { seg(0, v, 0, v + 2, "#747aa4"); seg(1, v, 1, v + 2, "#ffffff"); }
        for (const vv of [-18, 20]) for (let u = -41; u <= 41; u += 5) { seg(u, vv, u + 2, vv, "#747aa4"); seg(u, vv + 1, u + 2, vv + 1, "#ffffff"); }
        for (let u = -40; u <= 40; u += 4) {
          for (const v of [-59, -56, 57, 60]) { const p = at(u + (v & 1) * 2, v); px(Math.round(p[0]), Math.round(p[1]), C("#7c82ae")); px(Math.round(p[0]) + 1, Math.round(p[1]) + 1, C("#ffffff")); }
        }
      }
    });
  }
  function ring(i) {
    const [x, y] = at(...SPOTS[i]);
    return make(() => oval(x, y, 16.5, 16.5, 1), FOIL, {
      bevel: 5, base: 0.52, k: 0.9, spec: 1.2, line: "#666c98",
      decor: () => {
        oval(x + 0.7, y + 0.7, 12.5, 12.5, "#8a91b8");
        oval(x, y, 12, 12, "#aab1d4");
        arc(x, y, 14.5, 14.5, 0.1, 1.5, "#ffffff", 1);
      }
    });
  }
  function pill(r) {
    return make(() => oval(40, 40, r, r, 1), WHITE, {
      bevel: 8, base: 0.66, k: 0.62, grad: 0.22, spec: 0.8, line: "#514c80",
      tex: (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.06,
      decor: () => {
        line(40 - r * 0.62, 40 + r * 0.52, 40 + r * 0.52, 40 - r * 0.62, "#a6a4c6", 2);
        line(40 - r * 0.55 + 2, 40 + r * 0.55, 40 + r * 0.55, 40 - r * 0.55 + 2, "#ffffff");
      }
    });
  }
  function scene(t) {
    const q = (t + 12) % 48;
    const hop = q < 28 ? Math.sin(Math.PI * q / 28) : 0, popped = hop > 0.22;
    floorShadow(88, 153, 46, 3, "#a09abc");
    put(layer("backing", backing));
    const F = layer("foil", foil);
    put(F);
    // 斜めに滑る光沢
    const sweep = -30 + t * 6.2;
    for (let i = 0; i < F.idx.length; i++) {
      const j = F.idx[i], x = j % N, y = (j / N) | 0, d = x + y * 0.75 - sweep;
      if (d > 0 && d < 9) g[j] = mix(F.col[i], C("#ffffff"), d < 6 ? 0.85 : 0.45);
      else if (d > 13 && d < 16) g[j] = mix(F.col[i], C("#ffffff"), 0.6);
    }
    SPOTS.forEach((s, i) => {
      const [x, y] = at(...s);
      put(layer("ring" + i, () => ring(i)));
      if (i === 1 && popped) {
        oval(x, y, 9, 9, "#30305a");
        oval(x + 1, y + 2, 7, 6, "#4a4a7c");
        for (const [a0, len] of [[0.5, 9], [2.1, 7], [3.6, 10], [5.2, 8]]) {
          const bx = x + Math.cos(a0) * 10, by = y + Math.sin(a0) * 10;
          poly([[bx + Math.cos(a0 + 1.6) * 4, by + Math.sin(a0 + 1.6) * 4], [bx + Math.cos(a0 - 1.6) * 4, by + Math.sin(a0 - 1.6) * 4], [bx - Math.cos(a0) * len * 0.7, by - Math.sin(a0) * len * 0.7]], a0 < 3 ? "#d8def0" : "#ffffff");
          line(bx, by, bx - Math.cos(a0) * len * 0.6, by - Math.sin(a0) * len * 0.6, "#747aa4");
        }
        return;
      }
      const lift = i === 1 ? Math.round(hop * 6) : 0;
      put(layer("pill", () => pill(11)), Math.round(x) - 40, Math.round(y) - 40 - lift);
      // 透明なふくらみの映り込み
      arc(x, y - lift, 13.5, 13.5, 3.5, 4.4, "#ffffff", 2);
      arc(x, y - lift, 13.5, 13.5, 4.65, 4.8, "#ffffff", 2);
      arc(x, y - lift, 13.5, 13.5, 0.55, 1.1, "#f4f8ff", 1);
      oval(x - 5, y - 5 - lift, 2, 1, "#ffffff", -0.7);
    });
    if (popped) {
      const [x, y] = at(...SPOTS[1]);
      const bx = x + 34 * hop, by = y - 14 * hop;
      const spin = q * 0.5;
      put(layer("bigpill", () => pill(13)), Math.round(bx) - 40, Math.round(by) - 40);
      for (const k of [0, 1, 2]) {
        const a0 = 2.5 + k * 0.45;
        line(bx + Math.cos(a0) * 17, by + Math.sin(a0) * 17, bx + Math.cos(a0) * (22 + k % 2 * 3), by + Math.sin(a0) * (22 + k % 2 * 3), "#5cc8ff", 2);
      }
      oval(bx - 5 + Math.cos(spin) * 1.5, by - 5 + Math.sin(spin) * 1.5, 3, 2, "#ffffff", -0.7);
    }
    if (q > 1 && q < 11) {
      const [x, y] = at(...SPOTS[1]);
      spark(x + 8, y - 6, 12 - Math.abs(q - 5) * 1.6);
    }
    spark(142, 108, 9 * bump(t, 18, 38), "#ffffff", "#8fd8ff");
    spark(17, 34, 8 * bump(t, 30, 48), "#ffffff", "#ffd45a");
    spark(20, 128, 7 * bump(t, 2, 20), "#ffffff", "#8fd8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return med_tablet_sheet_hi;
},
function(){
const med_gauze_roll_hi = (() => {
  // 白い包帯ロール　12fps・48コマ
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

  const GAUZE = ramp("807ca8 a6a3c8 c8c6e0 e2e1f0 f4f3fa ffffff");
  const CARD = ramp("5a3418 865428 b07c42 d4a466 ecca90");
  const CX = 56, CY = 72, RX = 37, RY = 41, DX = 34, DY = -13;
  const weave = (x, y) => (((x + y) % 4 === 0 ? -0.075 : 0) + ((x - y + 164) % 4 === 0 ? -0.055 : 0.012) + (noise(x * 0.14, y * 0.3) - 0.5) * 0.09);
  function body() {
    return make(() => {
      for (let i = 0; i <= 17; i++) oval(CX + DX * i / 17, CY + DY * i / 17, RX, RY, 1);
    }, GAUZE, {
      bevel: 22, base: 0.6, k: 0.8, grad: 0.3, line: "#4c4880",
      tex: (x, y) => weave(x, y) + (Math.abs(((x * 0.36 + y * 0.94) % 17 + 17) % 17 - 8) < 0.8 ? -0.1 : 0),
      decor: () => {
        for (const s of [0.42, 0.74]) {
          arc(CX + DX * s, CY + DY * s, RX, RY, -1.9, 0.95, "#8884b4", 1);
          arc(CX + DX * s + 2, CY + DY * s - 1, RX, RY, -1.8, 0.85, "#ffffff", 1);
        }
        for (const s of [0.56, 0.62]) arc(CX + DX * s, CY + DY * s, RX, RY, -1.85, 1.05, "#7cb4ec", 2);
      }
    });
  }
  function face() {
    return make(() => oval(CX, CY, RX, RY, 1), GAUZE, {
      bevel: 5, base: 0.74, k: 0.6, grad: 0.24, line: "#4c4880",
      tex: weave,
      decor: () => {
        // 渦巻きの重なり
        let prev = null, shade = null;
        for (let i = 0; i <= 300; i++) {
          const s = i / 300, q = s * 4.6 * TAU, k = 0.3 + 0.64 * s;
          const p = [CX + Math.cos(q) * RX * k, CY + Math.sin(q) * RY * k];
          if (prev) {
            line(prev[0] + 1, prev[1] + 1, p[0] + 1, p[1] + 1, "#c8c6e0", 2);
            line(prev[0], prev[1], p[0], p[1], "#8e8abc");
            line(prev[0] - 1, prev[1] - 1, p[0] - 1, p[1] - 1, "#ffffff");
          }
          prev = p;
        }
        oval(CX, CY, 11.5, 13, "#4c4880");
        oval(CX, CY, 10, 11.5, "#b07c42");
        arc(CX, CY, 9, 10.5, 2.5, 4.9, "#ecca90", 2);
        oval(CX, CY, 6.5, 7.5, "#5a3418");
        oval(CX + 1.5, CY + 1.5, 4.5, 5.5, "#2a1810");
        arc(CX, CY, 5.5, 6.5, 0.2, 1.6, "#865428", 1);
      }
    });
  }
  function tail(phase) {
    const a = phase / 24 * TAU;
    const front = [], back = [];
    for (let i = 0; i <= 18; i++) {
      const s = i / 18, wav = Math.sin(s * 5.4 - a) * 6 * s * s;
      const x = 50 + 77 * s, y = 112 + 25 * Math.sin(s * 1.9) - 5 * s + wav;
      front.push([x, y]);
      back.push([x + 17 - 3 * s, y - 14 + 3 * s + Math.sin(s * 5.4 - a + 0.9) * 2 * s]);
    }
    const shape = front.concat(back.slice().reverse());
    return make(() => poly(shape, 1), GAUZE, {
      bevel: 5, base: 0.68, k: 0.7, grad: 0.1, line: "#4c4880", shadow: true,
      tex: (x, y) => weave(x, y) + Math.sin(x * 0.12 - a) * 0.11 - (x < 66 ? 0.14 : 0),
      decor: () => {
        path(front.map(p => [p[0], p[1] - 2]), "#a6a3c8", 1);
        path(back.map(p => [p[0], p[1] + 2]), "#ffffff", 1);
        path(front.map((p, i) => [(p[0] * 2 + back[i][0]) / 3, (p[1] * 2 + back[i][1]) / 3]), "#7cb4ec", 2);
      }
    });
  }
  function fray(phase) {
    const a = phase / 24 * TAU, wav = Math.sin(5.4 - a) * 6;
    const x = 127, y = 112 + 25 * Math.sin(1.9) - 5 + wav;
    for (let i = 0; i < 7; i++) {
      const s = i / 6, bx = x + 14 * s, by = y - 11 * s;
      const len = 6 + hash(i, 4) * 6, lift = Math.sin(a + i * 1.3) * 2;
      curve([[bx - 1, by], [bx + len * 0.6, by + 1 + lift * 0.5], [bx + len, by + 2 + lift]], "#e2e1f0", 1);
      px(Math.round(bx + len), Math.round(by + 2 + lift), C("#ffffff"));
    }
  }
  function clipPin() {
    return make(() => rrect(78, 30, 22, 9, 3, 1), ramp("3a5c8c 5c88bc 8cb8e4 c4e0fa ffffff"), {
      bevel: 4, spec: 1.4, line: "#1e3458", shadow: true,
      decor: () => {
        line(83, 33, 83, 36, "#2c4a78", 2);
        line(94, 33, 94, 36, "#2c4a78", 2);
        line(85, 34, 92, 34, "#ffffff");
      }
    });
  }
  function scene(t) {
    const ph = t % 24;
    floorShadow(80, 150, 66, 5, "#958eb4");
    put(layer("body", body));
    put(layer("clip", clipPin));
    put(layer("face", face));
    put(layer("tail" + ph, () => tail(ph)));
    fray(ph);
    spark(132, 40, 10 * bump(t, 4, 24), "#ffffff", "#5cc8ff");
    spark(18, 118, 8 * bump(t, 24, 44), "#ffffff", "#5cc8ff");
    spark(115, 88, 6 * bump(t, 16, 32), "#ffffff", "#ffd45a");
    spark(34, 24, 7 * bump((t + 24) % 48, 8, 30), "#ffffff", "#ffd45a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return med_gauze_roll_hi;
},
function(){
const med_hot_water_bottle_hi = (() => {
  // 赤い湯たんぽ　12fps・48コマ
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

  const RUBBER = ramp("470619 6e0b22 981429 c42232 e63a3c fa5c4c ff8c70 ffc2a4");
  const BRASS = ramp("6c340a 9c5a10 cc8a1c f0b830 ffdc60 fff4ac ffffe4");
  const BODY = [[68, 46], [96, 46], [101, 54], [116, 62], [126, 76], [125, 100], [127, 120], [122, 134], [110, 141], [82, 142], [54, 141], [42, 134], [37, 120], [39, 100], [38, 76], [48, 62], [63, 54]];
  function ridge(x, y) {
    // ニット風の菱形の盛り上がり（高さ）
    const a = ((x - 82 + y - 98) / 19 % 1 + 1) % 1, b = ((x - 82 - y + 98) / 19 % 1 + 1) % 1;
    const d = Math.min(a, 1 - a, b, 1 - b) * 19;
    let h = d < 3 ? Math.cos(d / 3 * Math.PI / 2) : 0;
    const bx = (a - 0.5) * 19, by = (b - 0.5) * 19, r = Math.hypot(bx, by);
    if (r < 3.8) h = Math.max(h, Math.sqrt(1 - (r / 3.8) * (r / 3.8)) * 1.15);
    return h;
  }
  function body() {
    const pts = spline(BODY, true, 4);
    const inKnit = (x, y) => {
      const dx = Math.max(Math.abs(x - 82) - 24, 0), dy = Math.max(Math.abs(y - 100) - 21, 0);
      return dx * dx + dy * dy <= 100;
    };
    return make(() => poly(pts, 1), RUBBER, {
      bevel: 20, base: 0.52, k: 0.82, spec: 0.9, grad: 0.26, line: "#2c0414",
      tex: (x, y) => {
        if (!inKnit(x, y)) return (noise(x * 0.5, y * 0.5) - 0.5) * 0.04;
        return (ridge(x + 1, y + 1) - ridge(x - 1, y - 1)) * 0.34 + (ridge(x, y) - 0.35) * 0.12;
      },
      decor: () => {
        const frame = [];
        for (let i = 0; i <= 48; i++) {
          const q = i / 48 * TAU, cs = Math.cos(q), sn = Math.sin(q);
          frame.push([82 + Math.sign(cs) * Math.pow(Math.abs(cs), 0.45) * 35, 100 + Math.sign(sn) * Math.pow(Math.abs(sn), 0.45) * 32]);
        }
        path(frame.map(p => [p[0] + 1, p[1] + 1]), "#ff8c70", 2);
        path(frame, "#6e0b22", 2);
        curve([[46, 110], [44, 86], [48, 72], [60, 62]], "#ffc2a4", 3);
        curve([[45, 120], [46, 126], [51, 132]], "#ff8c70", 2);
        curve([[64, 52], [70, 55], [82, 56], [94, 55], [100, 52]], "#6e0b22", 1);
      }
    });
  }
  function parts() {
    return [
      // 底のつり下げ穴
      make(() => { poly([[68, 139], [96, 139], [94, 148], [89, 153], [75, 153], [70, 148]], 1); oval(82, 146, 6, 3.5, 0); }, RUBBER, { bevel: 4, base: 0.46, line: "#2c0414" }),
      make(() => poly([[68, 34], [96, 34], [97, 49], [67, 49]], 1), RUBBER, {
        bevel: 7, base: 0.52, line: "#2c0414", tex: (x) => 0.16 * Math.cos((x - 74) / 10),
        decor: () => { for (const y of [38, 43]) { line(68, y, 96, y, "#6e0b22"); line(69, y + 1, 95, y + 1, "#ff8c70"); } }
      }),
      make(() => oval(82, 33, 23, 7, 1), RUBBER, { bevel: 5, base: 0.6, spec: 1, line: "#2c0414" }),
      make(() => rrect(68, 16, 28, 16, 4, 1), BRASS, {
        bevel: 7, spec: 1.6, line: "#3c1a04",
        tex: (x) => 0.2 * Math.cos((x - 74) / 9) - 0.08 + ((x % 5) === 0 ? -0.17 : (x % 5) === 1 ? 0.1 : 0),
        decor: () => { line(70, 27, 94, 27, "#9c5a10"); line(70, 28, 94, 28, "#fff4ac"); }
      }),
      make(() => oval(82, 17, 11, 4, 1), BRASS, { bevel: 3, base: 0.66, spec: 1.4, line: "#3c1a04" })
    ];
  }
  function badge() {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const q = i / 40 * TAU, s = Math.sin(q), x = 16 * s * s * s, y = -(13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q));
      pts.push([82 + x * 0.82, 98 + y * 0.82]);
    }
    return make(() => poly(pts, 1), ramp("c08a8c e4b8ac fadccc fff0e4 ffffff"), {
      bevel: 7, spec: 0.8, line: "#6e0b22", shadow: true,
      tex: (x, y) => ((x + y) % 3 === 0 ? -0.07 : 0.02),
      decor: () => {
        for (let i = 0; i < 40; i += 3) {
          const p = pts[i];
          px(Math.round(82 + (p[0] - 82) * 0.72), Math.round(98 + (p[1] - 98) * 0.72), C("#d42a38"));
          px(Math.round(82 + (p[0] - 82) * 0.72), Math.round(98 + (p[1] - 98) * 0.72) + 1, C("#d42a38"));
        }
      }
    });
  }
  function merged() {
    const prev = g, buf = new Uint32Array(T);
    g = buf;
    const P = parts();
    put(P[0]);
    put(layer("b", body));
    for (let i = 1; i < P.length; i++) put(P[i]);
    put(layer("badge", badge));
    g = prev;
    return buf;
  }
  function scene(t, a) {
    const s = 3.2 * Math.sin(a), sq = Math.sin(a * 2);
    const buf = layer("all", merged);
    floorShadow(82, 156, 44, 3, "#9a7c96");
    for (let y = 2; y < N - 2; y++) {
      const lean = Math.round(s * clamp((152 - y) / 90, 0, 1.4));
      for (let x = 2; x < N - 2; x++) {
        const c = buf[y * N + x];
        if (c) px(x + lean, y, c);
      }
    }
    // 立ちのぼる暖かい光
    [[24, 0, -1], [140, 1.6, 1], [30, 3.6, -1], [134, 4.8, 1]].forEach(([x0, ph, dir], i) => {
      const top = i < 2 ? 40 : 86, len = 30;
      const rise = ((t + i * 12) % 24) / 24;
      const pts = [];
      for (let n = 0; n <= 14; n++) {
        const s2 = n / 14;
        pts.push([x0 + Math.sin(s2 * 6.6 - a * 2 + ph) * 4.2, top + len - s2 * len - rise * 10]);
      }
      path(pts, i < 2 ? "#ffb03c" : "#ff8a5c", 3);
      path(pts.slice(3, 11), i < 2 ? "#fff0a0" : "#ffd0a8", 1);
    });
    [[20, 0], [142, 12], [30, 24], [132, 36], [116, 6], [46, 30]].forEach(([x, off], i) => {
      const p = ((t + off) % 48) / 48;
      const y = Math.round((i > 3 ? 58 : 128) - p * 46), dx = Math.round(Math.sin(p * 8 + i) * 4);
      const r = Math.round(4.4 * Math.sin(p * Math.PI));
      if (r >= 2) spark(x + dx, y, r, "#fffbe0", "#ffb03c");
      else if (r === 1) oval(x + dx, y, 1, 1, "#ffcf5c");
    });
    const hx = Math.round(s * 0.6);
    arc(82 + hx, 98, 19 + sq * 1.5, 19 + sq * 1.5, 3.5, 4.1, "#ffdc60", 2);
    arc(82 + hx, 98, 19 + sq * 1.5, 19 + sq * 1.5, 5.3, 5.9, "#ffdc60", 2);
    spark(56 + hx, 68, 8 * bump(t, 6, 24));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return med_hot_water_bottle_hi;
},
function(){
const med_cotton_balls_hi = (() => {
  // 医療用脱脂綿皿　12fps・48コマ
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

  const STEEL = ramp("30345c 4c527e 6e76a4 969fc8 bec7e4 e0e7f8 ffffff");
  const COTTON = ramp("9690ba b6b2d4 d2cfe8 e8e6f5 f8f7fd ffffff");
  function kidney(cx, cy, rx, ry, notchY, nr) {
    oval(cx, cy, rx, ry, 1);
    oval(cx, notchY, nr * 1.5, nr, 0);
  }
  const bands = (x, y) => 0.2 * Math.exp(-Math.pow((x - 38) / 9, 2)) + 0.15 * Math.exp(-Math.pow((x - 122) / 7, 2)) - 0.1 * Math.exp(-Math.pow((x - 56) / 8, 2)) + (hash(x, y >> 2) - 0.5) * 0.04;
  function tray() {
    return [
      make(() => { for (let i = 0; i <= 13; i++) kidney(82, 108 + i, 68 - i * 0.55, 29 - i * 0.35, 149 + i, 22); }, STEEL, {
        bevel: 10, base: 0.46, grad: 0.15, spec: 1.2, line: "#1c1e3e", tex: bands,
        decor: () => curve([[20, 123], [36, 137], [58, 144], [70, 141], [82, 138], [94, 141], [106, 144], [128, 137], [144, 123]], "#e0e7f8", 1)
      }),
      make(() => kidney(82, 106, 69, 30, 147, 22), STEEL, {
        bevel: 6, base: 0.72, grad: 0.24, spec: 1.4, line: "#343864", tex: bands
      }),
      make(() => kidney(82, 106, 60, 23, 142, 24), STEEL, {
        bevel: 9, base: 0.42, k: -0.5, grad: -0.34, line: "#666e9c",
        tex: (x, y) => bands(x, y) * 0.8,
        decor: () => {
          arc(82, 106, 52, 18, 0.25, 1.2, "#e0e7f8", 2);
          arc(82, 106, 52, 18, 2.0, 2.8, "#c8d0ec", 1);
        }
      })
    ];
  }
  function ball(cx, cy, r, seed) {
    const L = make(() => {
      oval(cx, cy, r * 0.8, r * 0.74, 1);
      for (let k = 0; k < 11; k++) {
        const q = k / 11 * TAU + seed, rr = r * (0.3 + hash(k, seed * 7) * 0.07);
        oval(cx + Math.cos(q) * r * 0.68, cy + Math.sin(q) * r * 0.62, rr, rr * 0.93, 1);
      }
    }, COTTON, {
      bevel: r * 0.75, base: 0.62, k: 0.55, grad: 0.36, line: "#5e548c", shadow: true,
      tex: (x, y) => (noise(x * 0.19 + seed, y * 0.19) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55 + seed) - 0.5) * 0.1,
      decor: () => {
        // からみ合う繊維
        for (let k = 0; k < 26; k++) {
          const q = hash(k, seed * 3) * TAU, d = Math.sqrt(hash(k, seed * 11)) * r * 0.82;
          const x = cx + Math.cos(q) * d, y = cy + Math.sin(q) * d, g0 = hash(k, 5) * TAU;
          const lit = (x - cx) + (y - cy) * 1.3 < 0;
          arc(x, y, 4, 3, g0, g0 + 2, lit ? "#ffffff" : "#b6b2d4", 1);
        }
      }
    });
    return L;
  }
  function wisps(cx, cy, r, seed, a) {
    for (let k = 0; k < 9; k++) {
      const q = k / 9 * TAU + seed * 1.7, x = cx + Math.cos(q) * r * 0.97, y = cy + Math.sin(q) * r * 0.9;
      if (y > cy + r * 0.45) continue;
      const bend = Math.sin(a * 2 + k + seed) * 0.35;
      curve([[x, y], [x + Math.cos(q + bend) * 3.5, y + Math.sin(q + bend) * 3.5], [x + Math.cos(q + 0.7 + bend) * 6, y + Math.sin(q + 0.7 + bend) * 6]], "#d2cfe8", 1);
    }
  }
  const BALLS = [[46, 86, 22, 1], [118, 87, 21, 2], [82, 71, 27, 3]];
  function scene(t, a) {
    floorShadow(84, 143, 66, 7, "#8c86ac");
    layer("tray", tray).forEach(L => put(L));
    // 縁を走る反射光
    const sweep = -10 + t * 5;
    const rim = layer("tray", tray)[1];
    for (let i = 0; i < rim.idx.length; i++) {
      const j = rim.idx[i], x = j % N, y = (j / N) | 0, d = x + y * 0.6 - sweep - 50;
      const u = (x - 82) / 60, v = (y - 106) / 23;
      if (d > 0 && d < 8 && u * u + v * v > 1) g[j] = C("#ffffff");
    }
    dim(52, 105, 24, 9);
    dim(116, 106, 23, 9);
    dim(84, 113, 27, 9);
    [0, 1, 2].forEach(i => {
      const [cx, cy, r, seed] = BALLS[i];
      const dx = Math.round(1.8 * Math.sin(a + i * 2.1)), dy = Math.round(1.8 * Math.sin(a * 2 + i * 2.4));
      const y = i === 2 ? cy + 10 : cy;
      wisps(cx + dx, y + dy, r, seed, a);
      put(layer("b" + i, () => ball(cx, y, r, seed)), dx, dy);
    });
    spark(24, 112, 9 * bump(t, 4, 24), "#ffffff", "#8fd8ff");
    spark(142, 101, 8 * bump(t, 26, 46), "#ffffff", "#8fd8ff");
    spark(134, 42, 10 * bump(t, 14, 36), "#ffffff", "#5cc8ff");
    spark(30, 46, 7 * bump((t + 24) % 48, 10, 32), "#ffffff", "#ffd45a");
    spark(92, 27, 6 * bump(t, 36, 48) + 6 * bump(t, 0, 10), "#ffffff", "#c6a8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return med_cotton_balls_hi;
},
function(){
const med_health_heart_cross_hi = (() => {
  // 健康ハート十字　12fps・48コマ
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

  const HEART = ramp("48041e 70082a 9c0e32 c8183a ea2e44 fc4e52 ff7c72 ffb8a8");
  const CROSS = ramp("9c90c0 c0b8da dcd6ec f0ecf8 fcfbff ffffff");
  const R = 51, CX = 82, CY = 85;
  function heart(s) {
    const r = R * s;
    const body = make(() => scan(CX - r * 1.3, CY - r * 1.4, CX + r * 1.3, CY + r * 1.1, 1, (x, y) => {
      const X = (x - CX) / r, Y = -(y - CY) / r, q = X * X + Y * Y - 1;
      return q * q * q - X * X * Y * Y * Y <= 0;
    }), HEART, {
      bevel: 27 * s, base: 0.53, k: 0.78, spec: 1.1, grad: 0.26, line: "#2c0214",
      tex: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.05,
      decor: () => {
        const m = (u, v) => [CX + u * r, CY + v * r];
        curve([m(-0.96, -0.3), m(-0.92, -0.72), m(-0.62, -0.96), m(-0.34, -0.93)], "#ffb8a8", 4);
        curve([m(-0.88, -0.55), m(-0.74, -0.82), m(-0.52, -0.91)], "#fff0ec", 2);
        const d = m(-0.97, -0.1);
        oval(d[0], d[1], 2, 3, "#ffd8d0", 0.2);
        curve([m(0.2, -0.95), m(0.48, -1.08), m(0.7, -0.99)], "#ff7c72", 3);
        curve([m(0.12, 0.86), m(0.55, 0.45), m(0.93, -0.02), m(1.04, -0.38)], "#ff7c72", 2);
      }
    });
    const a = 9.5 * s, b = 27 * s, cy = CY - 9 * s;
    const cross = make(() => { rrect(CX - a, cy - b, a * 2, b * 2, 4, 1); rrect(CX - b, cy - a, b * 2, a * 2, 4, 1); }, CROSS, {
      bevel: 6, base: 0.7, k: 0.7, spec: 1, grad: 0.26, line: "#70082a", shadow: true,
      decor: () => {
        line(CX - a + 3, cy - b + 3, CX - a + 3, cy - a - 1, "#ffffff", 2);
        line(CX - b + 3, cy - a + 3, CX - a - 1, cy - a + 3, "#ffffff", 2);
        line(CX + a - 3, cy + a + 2, CX + a - 3, cy + b - 3, "#c0b8da", 2);
      }
    });
    return [body, cross];
  }
  function scene(t) {
    const k = t % 24;
    const beat = bump(k, 1, 9) + 0.62 * bump(k, 9, 15);
    const step = Math.round(beat * 4);
    const L = layer("h" + step, () => heart(1 + step * 0.022));
    // 鼓動の波紋
    if (k >= 4 && k < 18) {
      const e = (k - 4) * 0.55;
      for (const s of [-1, 1]) {
        const a0 = s < 0 ? Math.PI - 0.42 : -0.42;
        arc(CX, CY - 6, 63 + e, 58 + e, a0, a0 + 0.84, k < 12 ? "#ff6c72" : "#ffa8ac", k < 9 ? 3 : 2);
        if (e < 3) arc(CX, CY - 6, 69 + e, 64 + e, a0 + 0.18, a0 + 0.66, "#ffc4c4", 2);
      }
    }
    floorShadow(CX, 150, 26 + step, 3, "#a2809a");
    put(L[0]);
    put(L[1]);
    // 十字を横切る光
    const sweep = -40 + t * 5.5;
    const cross = L[1];
    for (let i = 0; i < cross.idx.length; i++) {
      const j = cross.idx[i], x = j % N, y = (j / N) | 0, d = (x - 55) + (y - 50) * 0.7 - sweep;
      if (d > 0 && d < 7) g[j] = C(d < 4 ? "#fff8b0" : "#ffe66c");
    }
    if (beat > 0.55) {
      for (let k2 = 0; k2 < 8; k2++) {
        const q = k2 / 8 * TAU + 0.39, rr = 35 + beat * 3;
        px(Math.round(CX + Math.cos(q) * rr), Math.round(CY - 9 + Math.sin(q) * rr), C("#ffd0c8"));
        line(CX + Math.cos(q) * rr, CY - 9 + Math.sin(q) * rr, CX + Math.cos(q) * (rr + 3), CY - 9 + Math.sin(q) * (rr + 3), "#ffd0c8");
      }
    }
    spark(CX + 17, CY - 34, 10 * bump(t, 2, 20), "#ffffff", "#ffe25c");
    spark(22, 130, 9 * bump(t, 14, 32), "#ffffff", "#ff8cc0");
    spark(140, 128, 10 * bump(t, 28, 46), "#ffffff", "#ffd45a");
    spark(82, 17, 6 * bump(t % 24, 6, 20), "#ffffff", "#ff8cc0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return med_health_heart_cross_hi;
}
]);
