window.pixelBatch("8111-hi",[
function(){
const animal_blue_glaucus_slug_hi = (() => {
  // 青銀の羽根突起で漂うアオミノウミウシ　12fps・24コマ
  const PERIOD = 24;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const silver = M("#54689c #8098c4 #b4c8e4 #e0ecfa #ffffff", "speck", 1);
  const blue = M("#081050 #10208c #1c40c8 #2c70ec #60b0ff #b8e8ff", "soft", 1.2);
  const pale = M("#3460b0 #5c90d8 #90c0f4 #cce8ff", "soft", 0.8);
  // 一対の羽根状突起。指のような細い房を扇形に並べる
  function cerata(f, bx, by, side, base, len, n, ph) {
    const swing = wave(f, ph) * 0.17 * side;
    const root = [bx + Math.cos(base + swing * 0.4) * 14, by + Math.sin(base + swing * 0.4) * 14];
    tube([[bx, by], root], 6.5, 5, blue);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5;
      const a = base + u * 1.7 + swing + wave(f, ph - 1 - Math.abs(u) * 2) * 0.09;
      const l = len * (1 - Math.abs(u) * 0.62);
      const curl = wave(f, ph - 1.8) * 4 * side;
      const tip = [root[0] + Math.cos(a) * l - Math.sin(a) * curl, root[1] + Math.sin(a) * l + Math.cos(a) * curl];
      const pts = bez(root, [root[0] + Math.cos(a) * l * 0.4, root[1] + Math.sin(a) * l * 0.4], [root[0] + Math.cos(a) * l * 0.75, root[1] + Math.sin(a) * l * 0.75], tip, 5);
      part(() => {
        tube(pts, 3.4, 1, blue);
        path(pts.slice(1, 5), "#a4dcff", 1);
        px(tip[0], tip[1], "#e8f8ff");
      }, "#060c34");
    }
  }
  function render(f) {
    const bob = Math.round(wave(f, 0) * 2);
    const spine = bez([88, 24 + bob], [66, 58 + bob], [96, 92 + bob], [78 + wave(f, -2) * 7, 148], 24);
    cerata(f, 76, 56 + bob, -1, Math.PI + 0.12, 45, 9, 0);
    cerata(f, 88, 56 + bob, 1, -0.16, 45, 9, 0);
    cerata(f, 78, 87 + bob, -1, Math.PI - 0.12, 37, 8, -1.4);
    cerata(f, 90, 87 + bob, 1, 0.14, 37, 8, -1.4);
    cerata(f, 79, 114 + bob, -1, Math.PI - 0.5, 27, 6, -2.8);
    cerata(f, 89, 114 + bob, 1, 0.5, 27, 6, -2.8);
    part(() => {
      tube(spine.slice(0, 13), 10, 12, silver);
      tube(spine.slice(12), 12, 1.5, silver);
      for (const [off, col, w] of [[-7, "#1c3cb4", 3], [7, "#1c3cb4", 3], [0, "#3484f0", 4]]) {
        const pts = spine.slice(1, 21).map((p, i) => [p[0] + off * (1 - Math.max(0, i - 9) / 13), p[1]]);
        path(pts, col, w);
      }
      path(spine.slice(2, 16).map(p => [p[0] - 1, p[1]]), "#a0dcff", 1);
      // 頭と触角
      ell(spine[0][0], spine[0][1] + 3, 11, 9.5, silver, 0.3);
      for (const s of [-1, 1]) {
        const h = spine[0];
        tube([[h[0] + s * 5, h[1] - 2], [h[0] + s * 11 + wave(f, s) * 2, h[1] - 9]], 2.6, 1.2, pale);
        ell(h[0] + s * 4.5, h[1] + 3, 2, 2.4, "#0c1040");
        px(h[0] + s * 4.5 - 1, h[1] + 2, "#ffffff");
      }
      arc(spine[0][0], spine[0][1] + 6, 3, 2, 0.3, 2.8, "#3450a0", 1);
    }, "#081050", 2);
    // 漂う泡
    for (let i = 0; i < 5; i++) {
      const u = (f / PERIOD + i / 5) % 1;
      const x = [34, 130, 48, 122, 112][i] + Math.sin(u * TAU + i) * 3, y = [138, 140, 40, 42, 122][i] - u * 22;
      const r = 1.5 + (i % 3);
      if (u < 0.88) { arc(x, y, r, r, 0, TAU, "#4ca4ec", 1); px(x - r * 0.4, y - r * 0.5, "#ffffff"); }
    }
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_blue_glaucus_slug_hi;
},
function(){
const food_tamago_kake_gohan_hi = (() => {
  // 白米に艶やかな生卵黄が輝く卵かけご飯　12fps・24コマ
  const PERIOD = 24;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const bowl = M("#0c1440 #16246c #2440a4 #3a68d0 #6c9cf0 #b4d4ff", "glaze", 1.2);
  const white = M("#8c92b0 #b8bed4 #dce0ea #f4f4f0 #ffffff", "soft", 0.4);
  const yolk = M("#a83c04 #d86004 #f88c08 #ffb414 #ffd83c #fff494", "soft", 1.6);
  const chop = M("#3c1008 #6c2010 #a43818 #d8682c", "wood", 1);
  const bowlL = layer(() => {
    const body = bez([20, 92], [24, 136], [56, 146], [82, 146], 14).concat(bez([82, 146], [108, 146], [140, 136], [144, 92], 14));
    area(18, 90, 146, 148, (x, y) => {
      let lo = null;
      for (let i = 0; i + 1 < body.length; i++) {
        const a = body[i], b = body[i + 1];
        if (x >= a[0] && x <= b[0]) lo = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1);
      }
      if (lo === null || y > lo || y < 92) return 0;
      const u = (x - 82) / 64;
      return tone(bowl, 0.62 - u * 0.34 - Math.pow(Math.abs(u), 6) * 0.3 - (y - 92) / 180, x, y);
    });
    // 高台
    poly([[60, 144], [104, 144], [101, 153], [63, 153]], bowl, 0.4, 2);
    line(62, 150, 101, 150, "#dce4f8", 2);
    // 青海波の和柄
    for (let row = 0; row < 3; row++) for (let i = -1; i < 9; i++) {
      const x = 26 + i * 16 + (row & 1) * 8, y = 112 + row * 9;
      if (Math.abs(x - 82) < 56 - row * 10) for (const r of [8, 5, 2]) arc(x, y, r, r * 0.9, Math.PI, TAU, r === 5 ? "#9cc0f8" : "#e4eeff", 1);
    }
    line(24, 100, 140, 100, "#e4eeff", 1); line(25, 103, 139, 103, "#9cc0f8", 1);
    line(30, 98, 36, 122, "#d4e4ff", 3);
    ell(82, 91, 63, 17, bowl);
    ell(82, 90, 59, 14, "#eef2fc");
    ell(82, 91, 56, 12.5, "#1c3484");
  }, "#08082c", 2);
  const rice = layer(() => {
    const dome = (x, y) => {
      const u = (x - 82) / 55;
      if (Math.abs(u) > 1) return false;
      return y <= 92 + 10 * Math.sqrt(1 - u * u) && y >= 92 - 32 * Math.sqrt(1 - u * u) + (noise(x / 4, 2) - 0.5) * 5;
    };
    area(26, 56, 138, 104, (x, y) => dome(x, y) ? tone(white, 0.72 - (x - 82) / 200 - (y - 78) / 90, x, y) : 0);
    // 一粒ずつの米
    for (let i = 0; i < 330; i++) {
      const x = 28 + hash(i, 61) * 108, y = 60 + hash(i, 62) * 40;
      if (!dome(x, y) || !dome(x, y - 3) || !dome(x, y + 2)) continue;
      const a = hash(i, 63) * Math.PI;
      const t = 0.75 - (x - 82) / 170 - (y - 76) / 80 + (hash(i, 64) - 0.5) * 0.3;
      ell(x, y + 1.3, 3.2, 1.8, white.r[clamp(Math.floor(t * 8) - 3, 0, 8)], a);
      ell(x, y, 3.1, 1.7, white.r[clamp(Math.floor(t * 8) + 1, 1, 8)], a);
      px(x - 1, y - 1, "#ffffff");
    }
    ell(82, 76, 26, 10, "#b4b8d0");
    ell(82, 77.5, 24, 8.5, "#f4cc70");
  }, "#4a4a74");
  const sticks = layer(() => {
    tube([[104, 70], [150, 33]], 2.2, 3.6, chop);
    tube([[112, 80], [154, 49]], 2.2, 3.6, chop);
    for (const [x, y] of [[138, 43], [143, 57]]) { line(x - 2, y - 3, x + 3, y + 3, "#ffd060", 2); }
  }, "#1c0804");
  function render(f) {
    stamp(bowlL); stamp(rice); stamp(sticks);
    const j = wave(f, 0), k = wave(f * 2, 0.5);
    const rx = 21 + j * 1.6, ry = 17 - j * 1.6, x = 82 + k * 0.8, y = 80 - ry + 3;
    part(() => {
      ell(x, 79, 29 + j, 8, M("#a89878 #d8c8a0 #f4ecd0 #ffffff", "glaze", 1));
      ell(x, 79, 23, 6, "#e8b850");
    }, "#a08860");
    part(() => {
      ell(x, y, rx, ry, yolk);
      arc(x, y, rx - 4, ry - 4, 0.3, 1.9, "#ffd040", 2);
      ell(x - rx * 0.38, y - ry * 0.42, 6, 3.6, "#fff8c8", -0.6);
      ell(x - rx * 0.42, y - ry * 0.47, 3, 1.8, "#ffffff", -0.6);
      ell(x + rx * 0.45, y - ry * 0.05, 1.6, 1.6, "#fff2a0");
    }, "#8c3004");
    // 湯気
    for (let i = 0; i < 3; i++) {
      const u = (f / PERIOD + i / 3) % 1;
      const bx = [46, 74, 98][i], by = 56 - u * 32;
      for (let s = 0; s < 20; s++) {
        const sx = bx + Math.sin(s / 4.5 + u * TAU) * 4.5, sy = by + s - 10;
        const w = Math.round((1 - u * 0.8) * 3 * Math.sin(s / 19 * Math.PI) + 0.5);
        if (w > 0 && !(u > 0.7 && s % 3 === 0)) { rect(sx - 1, sy, w + 2, 1, "#aab4d8"); rect(sx, sy, w, 1, "#f8faff"); }
      }
    }
    const t = (f + 8) % PERIOD;
    if (t < 7) glint(x - rx * 0.42, y - ry * 0.47, [3, 5, 7, 6, 4, 3, 2][t], "#fff6a0");
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_tamago_kake_gohan_hi;
},
function(){
const phlebotomy_arm_cushion_hi = (() => {
  // 採血時に腕を置く水色の採血枕　12fps・24コマ
  const PERIOD = 24;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const vinyl = M("#1c4c7c #2c74a8 #44a0cc #6cc4e4 #9ce0f0 #d4f8fc", "leather", 1.3);
  const cap_ = M("#184470 #246494 #3888b8 #58acd4 #8cd0e8", "leather", 0.6);
  const sheet = M("#8c94b4 #b4bcd4 #d8deea #f0f2f8 #ffffff", "weave");
  function render(f) {
    const press = Math.pow(Math.max(0, wave(f, -Math.PI / 2) * 0.5 + 0.5), 1.5);
    // 下に敷いた紙シート
    part(() => {
      poly([[30, 110], [150, 104], [140, 146], [14, 150]], sheet, 0.66, 2);
      line(28, 132, 144, 127, "#b4bcd4"); line(84, 108, 74, 147, "#c8d0e0");
    }, "#545c80");
    part(() => ell(84, 128, 64 + press * 3, 9, "#9aa0bc"), 0);
    const top = u => {
      const hump = Math.pow(Math.abs(u), 2);
      return 62 + hump * 8 - 2 + (1 - Math.min(1, hump * 1.6)) * (13 + press * 13);
    };
    const bot = u => 122 + Math.sqrt(Math.max(0, 1 - Math.pow(u, 6))) * 8 - 3;
    part(() => {
      area(20, 52, 142, 134, (x, y) => {
        const u = (x - 80) / 58;
        if (Math.abs(u) > 1) return 0;
        const t0 = top(u) - Math.sin(u * Math.PI) * 0, b = bot(u);
        if (y < t0 || y > b) return 0;
        const v = (y - t0) / (b - t0);
        const slope = (top(u + 0.06) - top(u - 0.06)) / 14;
        let t = 0.62 + slope * 0.5 - Math.pow(v - 0.22, 2) * 0.9 - u * 0.1;
        if (v < 0.22) t += 0.08;
        if (Math.abs(v - 0.2) < 0.045 && u > -0.8 && u < -0.2) t += 0.35;
        return tone(vinyl, t, x, y);
      });
      // くぼみの皺
      const c = 81;
      for (const s of [-1, 1]) {
        const d = 4 + press * 9;
        path(bez([c + s * 30, top(s * 0.5) + 4], [c + s * 20, top(s * 0.35) + 10], [c + s * 12, top(0) + 8 + d * 0.3], [c + s * 5, top(0) + 10 + d * 0.4], 8), "#2c74a8", 1);
      }
      // 縫い目
      for (let i = 0; i <= 56; i += 2) {
        const u = -0.94 + i / 56 * 1.88;
        line(80 + u * 58, bot(u) - 12, 80 + (u + 0.016) * 58, bot(u + 0.016) - 12, "#d4f8fc", 1);
        line(80 + u * 58, bot(u) - 10, 80 + (u + 0.016) * 58, bot(u + 0.016) - 10, "#1c4c7c", 1);
      }
    }, "#102848", 2);
    // 円筒の両端
    part(() => {
      ell(138, 100, 12, 29, cap_);
      arc(138, 100, 8, 23, 0, TAU, "#8cd0e8", 1);
      arc(138, 100, 6, 20, 0, TAU, "#246494", 1);
      ell(138, 100, 2.5, 4, "#d4f8fc");
    }, "#102848", 2);
    part(() => {
      arc(23, 101, 5, 27, Math.PI / 2, Math.PI * 1.5, "#2c74a8", 6);
      arc(23, 101, 4, 25, Math.PI * 0.6, Math.PI * 1.4, "#9ce0f0", 2);
    }, "#102848", 1);
    // 沈むときの合図
    if (press > 0.25) for (const [x, s] of [[60, 0], [81, 1], [102, 0]]) {
      const y = 36 + press * 14 + s * 4;
      line(x, y - 10, x, y, "#2c8cc8", 3);
      path([[x - 5, y - 4], [x, y + 1], [x + 5, y - 4]], "#2c8cc8", 3);
    }
    if (f >= 2 && f < 9) glint(44, 76, [2, 4, 6, 7, 5, 3, 2][f - 2], "#c8f8ff");
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return phlebotomy_arm_cushion_hi;
},
function(){
const magnetic_wood_knife_bar_hi = (() => {
  // 壁に包丁を並べる木製の磁石ナイフバー　12fps・36コマ
  const PERIOD = 36;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const walnut = M("#2a120c #45201a #653422 #8a4e2c #b0703c #d49a58", "wood", 0.8);
  const steel = M("#3c4660 #646e8a #929cb4 #bcc6da #e4ecf6 #ffffff", "brush", 1.4);
  const grip = M("#140c14 #28181c #44282a #66403a #8c5c48", "wood", 1);
  const brass = M("#6a4408 #a47410 #dca824 #ffe070", "soft", 1.5);
  const bar = layer(() => {
    poly([[14, 70], [149, 70], [149, 98], [14, 98]], walnut, 0.55, 3);
    line(18, 75, 145, 75, "#2a120c", 2); line(18, 93, 145, 93, "#d49a58", 1);
    for (const x of [21, 142]) { ell(x, 84, 4.5, 4.5, brass); line(x - 2, 86, x + 2, 82, "#5a3804"); }
  }, "#14080a", 2);
  // 刃は上向き、柄は下
  const knives = [
    { x: 49, tip: 14, heel: 101, w: 26, len: 46, kind: 0 },
    { x: 88, tip: 24, heel: 101, w: 17, len: 42, kind: 1 },
    { x: 121, tip: 44, heel: 101, w: 14, len: 36, kind: 2 }
  ].map(k => {
    const L = k.x - k.w / 2, Rr = k.x + k.w / 2;
    const shape = k.kind === 0
      ? [[L, k.heel], [L, k.tip + 34], [L + 3, k.tip + 16], [L + 8, k.tip + 6], [L + 13, k.tip], [Rr - 4, k.tip + 16], [Rr, k.tip + 40], [Rr, k.heel - 6], [Rr - 8, k.heel]]
      : k.kind === 1
        ? [[L, k.heel], [L, k.tip + 16], [L + 5, k.tip], [Rr - 2, k.tip + 18], [Rr, k.tip + 36], [Rr, k.heel - 4], [Rr - 5, k.heel]]
        : [[L, k.heel], [L, k.tip + 8], [L + 3, k.tip], [Rr - 1, k.tip + 12], [Rr, k.tip + 22], [Rr, k.heel]];
    const blade = layer(() => {
      poly(shape, steel, 0.6, 1);
      poly([[L + 1, k.heel - 2], [L + 1, k.tip + 22], [L + k.w * 0.45, k.tip + 14], [L + k.w * 0.45, k.heel - 2]], steel, 0.8, 0);
      line(L + 1, k.tip + 26, L + 1, k.heel - 3, "#ffffff");
      line(L + k.w * 0.48, k.tip + 18, L + k.w * 0.48, k.heel - 4, "#646e8a");
      line(Rr - 2, k.tip + 34, Rr - 2, k.heel - 8, "#bcc6da");
    }, "#1c2038", 1);
    const handle = layer(() => {
      const hw = k.kind === 2 ? 5.5 : 7;
      poly([[k.x - hw, k.heel + 7], [k.x + hw, k.heel + 7], [k.x + hw + 1, k.heel + k.len], [k.x + hw - 3, k.heel + k.len + 5], [k.x - hw + 2, k.heel + k.len + 5], [k.x - hw, k.heel + k.len]], grip, 0.55, 3);
      poly([[k.x - hw - 1, k.heel + 1], [k.x + hw + 1, k.heel + 1], [k.x + hw, k.heel + 9], [k.x - hw, k.heel + 9]], steel, 0.66, 2);
      for (const t of [0.34, 0.56, 0.78]) { ell(k.x, k.heel + k.len * t, 2.2, 2.2, steel); px(k.x, k.heel + k.len * t, "#3c4660"); }
    }, "#0c0408", 1);
    return { k, blade, handle };
  });
  function render(f) {
    stamp(bar);
    knives.forEach((o, i) => {
      stamp(o.blade); stamp(o.handle);
      // 刃の上を斜めの光が順に走る
      const t = (f - i * 8 + PERIOD) % PERIOD;
      if (t < 14) {
        const pos = o.k.heel + 14 - t * (o.k.heel - o.k.tip + 24) / 13;
        area(o.k.x - o.k.w / 2, o.k.tip, o.k.x + o.k.w / 2, o.k.heel - 1, (x, y) => {
          const b = o.blade, c = b.d[(y - b.y) * b.w + (x - b.x)];
          if (!c || c === C("#1c2038")) return 0;
          const d = y + (x - o.k.x) * 0.9 - pos;
          return d >= 0 && d < 7 ? C("#ffffff") : d >= 10 && d < 13 ? C("#dff4ff") : 0;
        });
      }
      if (t >= 11 && t < 18) glint(o.k.x - 2, o.k.tip + 9, [3, 5, 7, 6, 4, 3, 2][t - 11], "#c4e8ff");
    });
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_wood_knife_bar_hi;
},
function(){
const fx_ink_brush_enso_hi = (() => {
  // 太い墨筆が一息で円を描く水墨輪効果　12fps・36コマ
  const PERIOD = 36;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const ink = R("#07050c #15101e #2a2438 #4a435c #746e88 #a8a2b8");
  const CX = 82, CY = 82, RAD = 49, A0 = 2.0, SPAN = TAU * 0.93;
  const drops = [];
  for (let i = 0; i < 34; i++) {
    const u = hash(i, 11), a = A0 + u * SPAN, r = RAD + (hash(i, 12) > 0.3 ? 1 : -1) * (12 + hash(i, 13) * 7);
    drops.push({ u, a, x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r, s: 0.6 + Math.pow(hash(i, 14), 3) * 3.6 });
  }
  function stroke(head, fade) {
    area(CX - 72, CY - 72, CX + 72, CY + 72, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (r < RAD - 18 || r > RAD + 18) return 0;
      let u = (Math.atan2(dy, dx) - A0) / SPAN;
      u -= Math.floor(u * SPAN / TAU) * TAU / SPAN;
      if (u > head || u > 1) return 0;
      const width = 14.5 * (u < 0.07 ? 0.75 + u * 3.5 : 1 - Math.pow(u, 2.2) * 0.66) + (noise(u * 9, 4) - 0.5) * 4;
      const off = r - RAD - Math.sin(u * 5) * 2 + (noise(u * 40, r / 2) - 0.5) * 2.4;
      const v = off / width;
      if (Math.abs(v) > 1) return 0;
      // かすれ筋
      const grain = noise(off * 0.85 + 40, u * 7);
      const dry = Math.max(0, u - 0.42) * 1.5 + Math.abs(v) * 0.22;
      if (grain < dry * 0.78 - 0.08) return 0;
      if (fade > 0 && noise(x / 3.5, y / 3.5) * 0.8 + (1 - u) * 0.2 < fade * 1.05) return 0;
      let t = (grain - 0.3) * 0.7 + Math.max(0, u - 0.55) * 0.5 + (noise(x / 9, y / 9) - 0.5) * 0.3;
      if (v < -0.55 && u < 0.5) t += 0.22;
      return ink[clamp(Math.floor(t * ink.length + BAYER[(y & 3) * 4 + (x & 3)] / 18), 0, ink.length - 1)];
    });
  }
  function render(frame) {
    const f = (frame + 22) % PERIOD;
    const p = clamp((f + 1) / 18, 0, 1);
    const head = 1 - Math.pow(1 - p, 1.7);
    const fade = clamp((f - 27) / 9, 0, 1);
    // 前の輪の薄い残り香
    stroke(head, fade);
    const a = A0 + 0.01;
    if (fade < 0.6) ell(CX + Math.cos(a) * RAD, CY + Math.sin(a) * RAD, 12.5 * (1 - fade), 11.5 * (1 - fade), ink[0]);
    for (const d of drops) {
      const t = (head - d.u);
      if (t <= 0) continue;
      const age = f - d.u * 14;
      if (age > 22 + d.s * 2) {
        if (age < 26 + d.s * 2) for (let k = 0; k < 4; k++) {
          const b = k * TAU / 4 + d.a, q = (age - 22 - d.s * 2) + d.s;
          rect(d.x + Math.cos(b) * q * 1.6, d.y + Math.sin(b) * q * 1.6, 2, 2, ink[2]);
        }
        continue;
      }
      const pop = age < 4 ? 1.35 : 1;
      ell(d.x, d.y, d.s * pop, d.s * pop, ink[d.s > 2 ? 1 : 2]);
      if (d.s > 2.4) { px(d.x - 1, d.y - 1, ink[5]); line(d.x, d.y, CX + (d.x - CX) * 0.93, CY + (d.y - CY) * 0.93, ink[1]); }
    }
    // 筆先
    if (p < 1) {
      const b = A0 + head * SPAN, x = CX + Math.cos(b) * RAD, y = CY + Math.sin(b) * RAD;
      part(() => {
        const sx = x > CX + 12 ? -1 : 1, sy = y < CY - 12 ? 1 : -1;
        const hx = x + 14 * sx, hy = y + 16 * sy;
        tube([[x, y], [x + 7 * sx, y + 9 * sy], [hx, hy]], 2, 6, M("#0c0810 #241c30 #443a54 #6c6080", "fur", 1));
        tube([[hx, hy], [hx + 4 * sx, hy + 4 * sy]], 6, 6, M("#6a4408 #b88414 #f0c040 #ffec98", "soft", 1.4));
        tube([[hx + 4 * sx, hy + 4 * sy], [hx + 16 * sx, hy + 18 * sy]], 4, 3.4, M("#4a2010 #7c3c1a #b0662c #dc9a50", "woodV", 1));
      }, "#f0ecf4");
    }
    if (f >= 18 && f < 25) glint(CX + Math.cos(A0 + SPAN) * RAD + 4, CY + Math.sin(A0 + SPAN) * RAD - 4, [4, 7, 8, 6, 4, 3, 2][f - 18], "#f4c850");
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_ink_brush_enso_hi;
},
function(){
const venetian_glass_furnace_hi = (() => {
  // 炉の赤光が窓から漏れる硝子吹き工房　12fps・36コマ
  const PERIOD = 36;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const brick = [M("#4a1a18 #722a1e #9c4028 #c05c34 #dc8450", "stone"), M("#42161c #66221e #8a3224 #ac4a2c #cc7044", "stone"), M("#54241a #803a22 #aa5430 #cc7640 #e8a064", "stone")];
  const tile = M("#4c1810 #7a2c18 #a84420 #d06430 #ee9450", "speck", 0.5);
  const stone = M("#5c5460 #847c84 #aca4a4 #d0c8bc #ece6d4", "stone");
  const wood = M("#2a1410 #4c2818 #74421e #9c6430", "woodV");
  const fire = R("#7c0c10 #c01c0c #f04808 #fc8410 #ffbc24 #ffe868 #fffcd8");
  const AX = 68, AY = 99, AR = 23;
  const house = layer(() => {
    // 煙突
    area(108, 26, 131, 92, (x, y) => {
      const row = Math.floor(y / 6), col = Math.floor((x + (row & 1) * 5) / 10);
      if (y % 6 === 0 || (x + (row & 1) * 5) % 10 === 0) return "#d8b490";
      const m = brick[(col + row * 2) % 3];
      return tone(m, 0.78 - (x - 108) / 40, x, y);
    });
    poly([[104, 20], [135, 20], [135, 28], [104, 28]], stone, 0.62, 2);
    rect(108, 18, 23, 3, "#241418");
    // 壁
    area(22, 76, 142, 143, (x, y) => {
      const row = Math.floor(y / 7), sh = (row & 1) * 7, col = Math.floor((x + sh) / 14);
      if (y % 7 === 0 || (x + sh) % 14 === 0) return x > 116 ? "#a47c68" : "#dcbc98";
      const m = brick[Math.floor(hash(col, row) * 3)];
      let t = 0.66 - (x - 22) / 380 - Math.max(0, 84 - y) / 30;
      if ((y - 1) % 7 === 0) t += 0.14;
      return tone(m, t, x, y);
    });
    // 切妻の屋根
    for (let row = 0; row < 7; row++) {
      const y = 46 + row * 6, hw = 24 + row * 7.6;
      for (let x = 76 - hw; x < 76 + hw - 1; x += 8) {
        const x1 = Math.min(x + 8, 76 + hw), t = 0.68 - (x - 20) / 320 + (hash(Math.round(x), row) - 0.5) * 0.22;
        poly([[x, y], [x1, y], [x1, y + 6], [(x + x1) / 2, y + 9], [x, y + 6]], tile, t, 1);
        line(x1, y, x1, y + 6, "#4c1810");
      }
    }
    poly([[50, 42], [102, 42], [100, 48], [52, 48]], stone, 0.6, 2);
    // アーチの窓枠
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + i / 8 * Math.PI;
      const q = (da, r) => [AX + Math.cos(a + da) * r, AY + Math.sin(a + da) * r];
      poly([q(-0.18, AR), q(-0.18, AR + 8), q(0.18, AR + 8), q(0.18, AR)], stone, 0.62 - Math.cos(a) * 0.1, 1);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = AX + s * (AR + 4), y = AY + 4 + i * 9;
      poly([[x - 4, y - 4], [x + 4, y - 4], [x + 4, y + 4], [x - 4, y + 4]], stone, 0.55, 1);
    }
    poly([[AX - AR - 9, 134], [AX + AR + 9, 134], [AX + AR + 9, 140], [AX - AR - 9, 140]], stone, 0.66, 2);
    // 扉
    poly([[112, 143], [112, 108], [116, 102], [122, 100], [128, 102], [132, 108], [132, 143]], stone, 0.5, 2);
    poly([[115, 143], [115, 110], [118, 105], [122, 104], [126, 105], [129, 110], [129, 143]], wood, 0.55, 1);
    for (const y of [116, 132]) { line(116, y, 128, y, "#2c2830", 2); px(117, y, "#c8c0d0"); px(126, y, "#c8c0d0"); }
    ell(125, 124, 2, 2, "#ecb830");
    // 土台
    for (let i = 0; i < 9; i++) {
      const x = 16 + i * 14.6;
      poly([[x, 142], [x + 14, 142], [x + 14, 152], [x, 152]], stone, 0.5 + (hash(i, 3) - 0.5) * 0.25, 2);
    }
    // 軒先の吹きガラス看板
    line(24, 92, 36, 92, "#241418", 2); line(30, 92, 30, 97, "#241418");
    ell(30, 106, 7.5, 9, M("#105c6c #1c94a0 #40ccc8 #a8f4e4", "glaze", 2));
    rect(28, 95, 5, 3, "#40ccc8"); rect(26, 101, 2, 4, "#ffffff");
  }, "#24101a", 2);
  function render(f) {
    stamp(house);
    const flick = wave(f * 2, 0) * 0.5 + wave(f * 3, 1.4) * 0.3;
    // 窓の奥の炉
    area(AX - AR, AY - AR, AX + AR, 133, (x, y) => {
      const dx = x - AX;
      if (y < AY && Math.hypot(dx, y - AY) > AR - 0.5) return 0;
      if (Math.abs(dx) > AR - 0.5) return 0;
      const n = noise(x / 6, (y + f * 3 * 1) / 8) * 0.6 + noise(x / 3, (y + f * 4) / 4) * 0.4;
      const ox = dx / 17, oy = (y - 123) / (30 + flick * 6 + noise(x / 5, f / 2.1) * 11);
      const d = Math.hypot(ox, oy);
      const t = 1.06 - d * 0.8 + (n - 0.5) * 0.7 + flick * 0.07;
      return fire[clamp(Math.floor(t * fire.length + BAYER[(y & 3) * 4 + (x & 3)] / 17 - 0.3), 0, fire.length - 1)];
    });
    // 吹き竿と赤いガラス玉、窓の桟
    line(AX - 23, 128, AX - 3, 116, "#241418", 3);
    ell(AX, 114, 6.5, 6.5, M("#c02808 #fc7c10 #ffd030 #fff8b0", "none", 1));
    for (const x of [AX - 8, AX + 8]) line(x, AY - AR + 3, x, 133, "#2a1418", 2);
    line(AX - AR, AY, AX + AR - 1, AY, "#2a1418", 2);
    // 壁にこぼれる赤光
    const amt = 0.22 + flick * 0.1;
    area(AX - 44, 70, AX + 44, 152, (x, y) => {
      const d = Math.hypot(x - AX, y - 116);
      if (d < 24 || d > 43 || (x + y) % 2) return 0;
      if (Math.abs(x - AX) < AR && y > AY - 14 && y < 134) return 0;
      const c = cur[y * N + x];
      return c ? mix(c, C("#ff7818"), amt * (1 - (d - 24) / 20) * 1.6) : 0;
    });
    // 煙
    for (let i = 0; i < 4; i++) {
      const u = (f / PERIOD + i / 4) % 1;
      const x = 120 + u * 18 + Math.sin(u * TAU * 1.5) * 3, y = 14 - u * 1 + (1 - u) * 1;
      const r = 3 + u * 7;
      const sx = x, sy = y + 4 - u * 6 + r * 0.2;
      if (u < 0.86) part(() => {
        const m = M("#a8a8bc #c8c8d8 #e4e6f0 #ffffff", "soft");
        ell(sx, sy + 1, r * 0.95, r * 0.6, m); ell(sx - r * 0.45, sy + 2, r * 0.5, r * 0.45, m); ell(sx + r * 0.35, sy - 1, r * 0.55, r * 0.5, m);
      }, "#8c8ca8");
    }
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 18;
      if (t < 10) px(AX - 12 + i * 6 + Math.sin(t / 2 + i) * 2, 116 - t * 3.4, t < 5 ? "#fff8a0" : "#ffa020");
    }
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return venetian_glass_furnace_hi;
},
function(){
const amber_butterfly_fans_hi = (() => {
  // 琥珀の透かし羽根が広がる双子戦扇　12fps・24コマ
  const PERIOD = 24;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const amber = R("#5a1c04 #8c3404 #c05c04 #ee8c08 #ffb81c #ffdc50 #fff4a8");
  const gold = M("#5c3404 #9a6008 #d8980c #ffcc30 #fff090", "soft", 1.6);
  const grip = M("#2c0c1c #54142c #86243c #b84450", "weave", 1);
  const tassel = M("#6a0c24 #a4182c #dc3034 #ff6c50", "fur");
  // 要を中心に a0→a1 へ開く扇。side は左右
  function fan(px0, py0, a0, a1, rad, side) {
    return layer(() => {
      const ribs = 8;
      const edge = a => {
        const u = (a - a0) / (a1 - a0);
        const lobe = Math.abs(Math.sin(u * Math.PI * 4)) * 4;
        return rad * (0.74 + 0.26 * Math.sin(Math.PI * clamp(u * 1.25, 0, 1) * 0.8 + 0.3)) + lobe;
      };
      area(px0 - rad - 8, py0 - rad - 8, px0 + rad + 8, py0 + rad + 8, (x, y) => {
        let a = Math.atan2(y - py0, x - px0);
        if (side < 0 && a > 0) a -= TAU;
        const u = (a - a0) / (a1 - a0);
        if (u < 0 || u > 1) return 0;
        const r = Math.hypot(x - px0, y - py0), e = edge(a), v = r / e;
        if (v > 1 || r < 14) return 0;
        if (v > 0.93) return gold.r[v > 0.965 ? 6 : 3];
        const seg = (u * ribs) % 1;
        // 蝶の翅脈と透かし穴
        if (seg < 0.5 / (r * 0.16 + 1) || seg > 1 - 0.5 / (r * 0.16 + 1)) return gold.r[5];
        const vein = Math.abs(v - 0.62 - Math.sin(seg * Math.PI) * 0.12);
        if (vein < 0.022) return gold.r[4];
        const hole = Math.hypot((seg - 0.5) * r * (a1 - a0) / ribs, (v - 0.8) * e);
        if (hole < 3.6) return hole < 1.8 ? "#3c1430" : gold.r[6];
        if (v < 0.45 && Math.abs(seg - 0.5) < 0.13 && v > 0.24) return "#4c1c24";
        const t = 0.2 + v * 0.55 + Math.sin(seg * Math.PI) * 0.22 - (u * side + (side < 0 ? 1 : 0)) * 0.16 + (noise(x / 8, y / 8) - 0.5) * 0.3;
        return amber[clamp(Math.floor(t * amber.length + BAYER[(y & 3) * 4 + (x & 3)] / 18), 0, amber.length - 1)];
      });
      for (let i = 0; i <= ribs; i++) {
        const a = a0 + (a1 - a0) * i / ribs, c = Math.cos(a), s = Math.sin(a);
        tube([[px0, py0], [px0 + c * (edge(a) - 5), py0 + s * (edge(a) - 5)]], i === 0 || i === ribs ? 2.6 : 1.5, 0.8, gold);
        ell(px0 + c * (edge(a) - 1), py0 + s * (edge(a) - 1), 2, 2, gold);
      }
      arc(px0, py0, 22, 22, a0, a1, gold.r[7], 3);
    }, "#34100c", 2);
  }
  function render(f) {
    const open = wave(f, Math.PI / 2) * 0.5 + 0.5;
    const span = 1.02 + open * 1.08, top = -1.42 + open * 0.02;
    // 右扇は右上へ、左扇は鏡合わせ
    const right = fan(92, 112, top, top + span, 56, 1);
    const left = fan(72, 112, -Math.PI - top - span, -Math.PI - top, 56, -1);
    stamp(left); stamp(right);
    for (const s of [-1, 1]) {
      const x = 82 + s * 14, hx = 82 - s * 24;
      part(() => {
        tube([[x, 112], [hx, 143]], 4, 4.5, grip);
        for (let i = 1; i < 6; i++) line(x + (hx - x) * i / 6 - 4, 112 + 31 * i / 6 - 2 * s, x + (hx - x) * i / 6 + 4, 112 + 31 * i / 6 + 2 * s, "#ffcc30");
        ell(x, 112, 6, 6, gold); ell(x, 112, 2.4, 2.4, M("#046c6c #10b4a4 #a0fce0", "none", 1));
        ell(hx, 144, 4, 4, gold);
      }, "#24080c");
      const sw = wave(f, s) * 4;
      part(() => {
        path(bez([hx, 146], [hx - s * 7, 144], [hx - s * 9, 150], [hx - s * 9 + sw * 0.4, 151], 6), "#ffcc30", 1);
        tube([[hx - s * 9 + sw * 0.4, 148], [hx - s * 11 + sw, 157]], 2, 4.5, tassel);
        ell(hx - s * 9 + sw * 0.4, 149, 3, 2.4, gold);
      }, "#34060c");
    }
    for (const [i, p] of [[0, [122, 64]], [1, [42, 64]], [2, [134, 96]], [3, [30, 96]], [4, [82, 68]]].map(e => e)) {
      const t = (f + i * 5) % PERIOD;
      if (t < 7 && open > 0.25) glint(p[0], p[1] + (1 - open) * 8, [2, 4, 6, 5, 4, 2, 1][t], "#ffcc40");
    }
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return amber_butterfly_fans_hi;
},
function(){
const silver_dollar_lunaria_hi = (() => {
  // 銀貨のように透き通る大判草の種さや　12fps・36コマ
  const PERIOD = 36;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const bark = M("#2c1a14 #4c3020 #72502e #9c7848 #c4a470", "woodV");
  const pearl = R("#7c80a4 #a4a8c4 #c4c8dc #dce2ee #eef4f8 #ffffff");
  const tints = [C("#f8c8e0"), C("#c4f0ec"), C("#fff0c4"), C("#d4d0fc")];
  const seedM = M("#4c3424 #7c5c3c #a8845c #c8a880", "soft");
  const pods = [
    { x: 54, y: 50, r: 19, a: -0.7, at: [81, 70] }, { x: 92, y: 35, r: 18, a: 0.1, at: [86, 46] },
    { x: 116, y: 54, r: 20, a: 0.7, at: [82, 72] }, { x: 44, y: 90, r: 20, a: -1.0, at: [82, 102] },
    { x: 120, y: 94, r: 19, a: 1.05, at: [82, 104] }, { x: 56, y: 126, r: 18, a: -1.15, at: [81, 130] },
    { x: 108, y: 128, r: 17, a: 1.2, at: [81, 134] }
  ];
  const sprites = pods.map((p, n) => layer(() => {
    const rx = p.r * 0.86, ry = p.r, c = Math.cos(p.a), s = Math.sin(p.a);
    area(p.x - ry - 2, p.y - ry - 2, p.x + ry + 2, p.y + ry + 2, (x, y) => {
      const dx = x - p.x, dy = y - p.y, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (d > 0.82) return d > 0.91 ? "#b49c78" : "#f8f4e8";
      const t = 0.56 - u * 0.16 - v * 0.2 + (d - 0.4) * 0.3 + (noise(x / 5 + n, y / 5) - 0.5) * 0.45;
      let col = pearl[clamp(Math.floor(t * pearl.length + BAYER[(y & 3) * 4 + (x & 3)] / 17), 0, pearl.length - 1)];
      const hue = noise(x / 11 + n * 3, y / 11);
      col = mix(col, tints[Math.floor(noise(x / 17, y / 17 + n) * 3.99)], hue > 0.45 ? (hue - 0.45) * 1.3 : 0);
      // 中央の膜の筋
      if (Math.abs(u - Math.sin(v * 3) * 0.04) < 0.05) col = C("#b0a894");
      else if (Math.abs(Math.abs(u) - 0.42 - v * v * -0.2) < 0.028 && d < 0.6) col = mix(col, C("#8c8ca8"), 0.45);
      return col;
    });
    for (const [ou, ov] of [[-0.36, -0.22], [0.32, 0.08], [-0.28, 0.38]]) {
      const x = p.x + ou * rx * c - ov * ry * s, y = p.y + ou * rx * s + ov * ry * c;
      ell(x, y, 3.2, 3.8, seedM, p.a);
      ell(x, y, 1.2, 1.6, "#7c5c3c", p.a);
    }
    // 先の小さな尖り
    line(p.x + ry * s, p.y - ry * c, p.x + (ry + 5) * s, p.y - (ry + 5) * c, "#9c7848", 1);
    for (let i = 0; i < 7; i++) px(p.x - rx * 0.55 + i * 0.8, p.y - ry * 0.48 - Math.sin(i / 6 * Math.PI) * 3, "#ffffff");
  }, "#5c5470"));
  const stem = layer(() => {
    tube(bez([80, 151], [86, 116], [76, 76], [88, 44], 20), 3.4, 1.6, bark);
    tube(bez([86, 46], [90, 42], [92, 44], [92, 46], 4), 1.4, 1, bark);
  }, "#1c0e0c");
  function render(f) {
    const off = pods.map((p, i) => [wave(f, -i * 0.9) * 2.6, wave(f, -i * 0.9 + 1.4) * 1.4]);
    pods.forEach((p, i) => {
      const ex = p.x + off[i][0], ey = p.y + off[i][1];
      const c = Math.sin(p.a), s = -Math.cos(p.a);
      const base = [ex - c * p.r, ey - s * p.r];
      part(() => tube(bez(p.at, [(p.at[0] + base[0]) / 2, p.at[1] - 6], [base[0] - c * 4, base[1] - s * 4], base, 8), 1.7, 1, bark), "#1c0e0c");
    });
    stamp(stem);
    pods.forEach((p, i) => {
      rotate(sprites[i], p.x, p.y, wave(f, -i * 0.9 - 0.5) * 0.09, off[i][0], off[i][1]);
      const t = (f - i * 5 + PERIOD) % PERIOD;
      if (t < 8) glint(p.x + off[i][0] - p.r * 0.4, p.y + off[i][1] - p.r * 0.42, [2, 3, 5, 6, 5, 3, 2, 1][t], "#d8ccff");
    });
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return silver_dollar_lunaria_hi;
},
function(){
const mon_postage_stamp_bat_hi = (() => {
  // ギザギザ縁の古切手が羽ばたく切手蝙蝠　12fps・24コマ
  const PERIOD = 24;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const teal = M("#043c44 #086068 #0c8c8c #20b8a8 #58dcc4 #a8f8e0", "speck", 0.5);
  const paper = M("#a89870 #ccbc90 #e8dcb4 #faf2d4 #fffceb", "speck");
  const fur = M("#1c1030 #30204c #4c3470 #745098 #a478c4", "fur", 0.6);
  const ink = C("#8c3040");
  // 右翼の切手（左は鏡写し）
  function wing(side, flap) {
    return layer(() => {
      const hx = 82 + side * 10, w = 60, sx = Math.cos(flap * 0.55);
      area(8, 18, 156, 148, (x, y) => {
        const u = (x - hx) * side / (w * sx);
        if (u < 0 || u > 1) return 0;
        const lift = -flap * u * 30;
        const v = (y - lift - 46 - u * -4) / (68 + u * 4);
        if (v < 0 || v > 1) return 0;
        const a = u * w, b = v * 70;
        // 目打ちの半円
        const nb = (b % 9) - 4.5, na = (a % 9) - 4.5;
        if (a > w - 3.4 && Math.hypot(a - w, nb) < 3.4) return 0;
        if ((b < 3.4 && Math.hypot(b, na) < 3.4) || (b > 66.6 && Math.hypot(b - 70, na) < 3.4)) return 0;
        const shade = 0.66 - u * 0.12 - v * 0.2 + flap * side * 0.1 * u + (side < 0 ? 0.08 : -0.02);
        if (a > w - 8 || b < 7 || b > 63 || a < 3) return tone(paper, shade + 0.16, x, y);
        if (a > w - 10 || b < 9 || b > 61 || a < 5) return teal.r[1];
        if (a > w - 12 || b < 11 || b > 59 || a < 7) return paper.r[6];
        // 切手の図柄：山と月
        const moon = Math.hypot(a - 33, b - 23);
        if (moon < 7) return Math.hypot(a - 36, b - 21) < 6 ? tone(teal, shade, x, y) : tone(paper, shade + 0.2, x, y);
        const ridge = 42 - Math.max(0, 14 - Math.abs(a - 22) * 0.9) - Math.max(0, 9 - Math.abs(a - 42) * 0.8);
        if (b > ridge) {
          if (b < ridge + 3 && a < 30) return paper.r[5];
          return tone(teal, shade - 0.34 + ((b % 4) < 1 ? 0.14 : 0), x, y);
        }
        return tone(teal, shade + 0.06 + ((Math.floor(a + b) % 6) === 0 ? 0.16 : 0), x, y);
      });
    }, "#10282c", 2);
  }
  function render(f) {
    const flap = wave(f, 0), bob = -wave(f, 1.1) * 5;
    const lw = wing(-1, flap), rw = wing(1, flap);
    part(() => ell(82, 152, 30 + bob * 0.8, 3.2, "#b8b4c8"), 0);
    stamp(lw, 0, bob); stamp(rw, 0, bob);
    // 丸い消印が翼と一緒に揺れる
    const mx = 82 + 50 * Math.cos(flap * 0.55), my = 100 - flap * 22 + bob;
    arc(mx - 4, my, 13, 13, -0.4, 4.6, ink, 2); arc(mx - 4, my, 8.5, 8.5, 0.6, 5.6, ink, 1);
    for (let i = 0; i < 3; i++) {
      const pts = [];
      for (let k = 0; k <= 12; k++) pts.push([mx - 34 + k * 2, my - 5 + i * 5 + Math.sin(k * 1.1 + f / PERIOD * TAU) * 1.5]);
      path(pts, ink, 1);
    }
    part(() => {
      const y = bob;
      for (const s of [-1, 1]) {
        poly([[82 + s * 3, 66 + y], [82 + s * 18, 38 + y], [82 + s * 20, 70 + y]], fur, 0.55, 2);
        poly([[82 + s * 8, 64 + y], [82 + s * 16, 48 + y], [82 + s * 16, 66 + y]], M("#8c2c58 #c85480 #f894ac", "soft"), 0.6, 1);
      }
      ell(82, 90 + y, 18, 28, fur);
      ell(82, 76 + y, 19, 17, fur);
      for (let i = -2; i <= 2; i++) poly([[82 + i * 6 - 3, 96 + y], [82 + i * 6 + 3, 96 + y], [82 + i * 6, 104 + y + (2 - Math.abs(i))]], fur, 0.75, 0);
      for (const s of [-1, 1]) {
        const blink = f >= 15 && f < 17;
        if (blink) line(82 + s * 4, 75 + y, 82 + s * 12, 74 + y, "#ffd840", 2);
        else {
          ell(82 + s * 8, 74 + y, 5.5, 6.5, M("#c87408 #fcb414 #ffe850 #fffcc0", "none", 1));
          ell(82 + s * 7, 75 + y, 2.2, 3.8, "#1c0820");
          rect(82 + s * 8 - 3, 71 + y, 2, 2, "#ffffff");
        }
        ell(82 + s * 14, 82 + y, 3, 1.8, "#f06c98");
        line(82 + s * 8, 114 + y, 82 + s * 10, 123 + y, "#745098", 3);
      }
      px(80, 82 + y, "#1c0820"); px(84, 82 + y, "#1c0820");
      arc(82, 83 + y, 6, 4, 0.2, Math.PI - 0.2, "#1c0820", 2);
      for (const s of [-1, 1]) poly([[82 + s * 2, 87 + y], [82 + s * 5, 86 + y], [82 + s * 4, 92 + y]], "#ffffff");
    }, "#10061c", 2);
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_postage_stamp_bat_hi;
},
function(){
const woodpecker_skull_tongue_hi = (() => {
  // 頭骨を巻くキツツキの長い舌　12fps・24コマ
  const PERIOD = 24;
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const hexCache = {};
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(l) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const a = s.split(" ").map(C), out = [];
    for (let i = 0; i + 1 < a.length; i++) out.push(a[i], mix(a[i], a[i + 1], 0.5));
    out.push(a[a.length - 1]);
    return out;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x / 5, y / 5) - 0.5) * 0.08,
    speck: (x, y) => (noise(x / 3, y / 3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.16 : hash(x, y) < 0.07 ? -0.16 : 0),
    wood: (x, y) => { const w = y / 4.2 + noise(x / 22, y / 9) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 9, y / 1.4) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x / 4.2 + noise(x / 9, y / 22) * 3.4; return ((w % 1) < 0.2 ? -0.16 : (w % 1) > 0.82 ? 0.07 : 0) + (noise(x / 1.4, y / 9) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x / 6, y / 6) - 0.5) * 0.24 + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.14 : 0),
    leather: (x, y) => (noise(x / 2.4, y / 2.4) - noise((x - 1) / 2.4, (y - 1) / 2.4)) * 0.34 + (noise(x / 9, y / 9) - 0.5) * 0.08,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.03),
    brush: (x, y) => (noise(x / 14, y * 1.3) - 0.5) * 0.18,
    fur: (x, y) => (noise((x + y * 0.3) * 1.1, y / 4) - 0.5) * 0.24,
    glaze: (x, y) => { const w = noise(x / 11, y / 4); return w > 0.66 ? (w - 0.66) * 0.5 : (noise(x / 4, y / 4) - 0.5) * 0.04; },
    none: () => 0
  };
  function M(colors, tex, spec) { return { r: R(colors), tex: TX[tex || "soft"], spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const i = Math.floor((t + m.tex(x, y)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1);
    return m.r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); c = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // fn(x,y) が色を返した画素だけ塗る
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 - 0.36 * nx - 0.46 * ny + 0.5 * nz;
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.spec) { const h = -0.42 * nx - 0.52 * ny + 0.74 * nz; if (h > 0.93) t += (h - 0.93) * 9 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), big = Math.max(rx, ry);
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    area(cx - big, cy - big, cx + big, cy + big, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      return tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる円柱状の線
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const big = Math.max(r0, r1) + 1, seg = pts.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    area(a - big, b - big, c + big, d + big, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < seg; i++) {
        const p = pts[i], q = pts[i + 1], vx = q[0] - p[0], vy = q[1] - p[1];
        let s = ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * vx, ey = y - p[1] - s * vy;
        const w = r0 + (r1 - r0) * (i + s) / seg + 0.3, k = (ex * ex + ey * ey) / (w * w);
        if (k < best) { best = k; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || tone(m, lit(nx, ny, Math.sqrt(1 - best), m), x, y);
    });
  }
  // 面取りつきの多角形。base は面の明るさ
  function poly(pts, m, base, bevel) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    a = Math.floor(a); b = Math.floor(b); c = Math.ceil(c); d = Math.ceil(d);
    const w = c - a + 1, h = d - b + 1, mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const sy = b + y + 0.013, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        if ((p[1] <= sy) !== (q[1] <= sy)) xs.push(p[0] + (sy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.45); x <= Math.floor(xs[i + 1] + 0.45); x++) if (x >= a && x <= c) mask[y * w + x - a] = 1;
    }
    const flat = typeof m === "string" || typeof m === "number" ? C(m) : 0;
    const has = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const k = bevel === undefined ? 2 : bevel, mid = base === undefined ? 0.6 : base;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      if (flat) { put(x + a, y + b, flat); continue; }
      let t = mid + (0.5 - x / w) * 0.2 + (0.5 - y / h) * 0.28;
      if (k) {
        if (!has(x - k, y - k) || !has(x, y - k)) t += 0.22;
        else if (!has(x + k, y + k) || !has(x, y + k)) t -= 0.24;
      }
      put(x + a, y + b, tone(m, t, x + a, y + b));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    c = C(c); w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        if (w > 3 && (j === 0 || j === w - 1) && (k === 0 || k === w - 1)) continue;
        put(x + k, y + j, c);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      out.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 別の層に描いて色つき輪郭を付けた部品を作る
  function layer(draw, edge, thick) {
    const keep = cur;
    cur = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = keep;
    const e = edge === 0 ? 0 : (thick || 1), col = edge === 0 ? 0 : C(edge || "#2b1628");
    if (bx1 < bx0) return { d: new Uint32Array(0), x: 0, y: 0, w: 0, h: 0 };
    const x = Math.max(1, bx0 - e), y = Math.max(1, by0 - e);
    const w = Math.min(N - 2, bx1 + e) - x + 1, h = Math.min(N - 2, by1 + e) - y + 1;
    const d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = (y + j) * N + x + i;
      if (scratch[q]) { d[j * w + i] = scratch[q]; continue; }
      for (let k = 1; k <= e; k++)
        if (scratch[q - k] || scratch[q + k] || scratch[q - k * N] || scratch[q + k * N]) { d[j * w + i] = col; break; }
    }
    for (let j = by0; j <= by1; j++) scratch.fill(0, j * N + bx0, j * N + bx1 + 1);
    return { d, x, y, w, h };
  }
  function stamp(s, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) put(s.x + i + dx, s.y + j + dy, c);
    }
  }
  // 逆写像で変形して貼る。inv(x,y) は元の座標を返す
  function warp(s, inv, pad) {
    pad = pad === undefined ? 8 : pad;
    for (let y = s.y - pad; y < s.y + s.h + pad; y++) for (let x = s.x - pad; x < s.x + s.w + pad; x++) {
      const p = inv(x, y), i = Math.round(p[0]) - s.x, j = Math.round(p[1]) - s.y;
      if (i >= 0 && j >= 0 && i < s.w && j < s.h) { const c = s.d[j * s.w + i]; if (c) put(x, y, c); }
    }
  }
  function rotate(s, cx, cy, a, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), ox = dx || 0, oy = dy || 0;
    warp(s, (x, y) => { const u = x - cx - ox, v = y - cy - oy; return [cx + u * ca + v * sa, cy - u * sa + v * ca]; }, 24);
  }
  function part(draw, edge, thick) { stamp(layer(draw, edge, thick)); }
  function glint(x, y, r, tint) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const c = C(tint || "#ffe58a"), w = C("#ffffff");
    for (let i = 1; i <= r; i++) {
      const k = i <= r / 2 ? w : c;
      put(x + i, y, k); put(x - i, y, k); put(x, y + i, k); put(x, y - i, k);
    }
    put(x, y, w);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(f, a, b, c, d) { return clamp(Math.min((f - a) / (b - a), (d - f) / (d - c)), 0, 1); }

  const wave = (f, ph) => Math.sin(f / PERIOD * TAU + (ph || 0));
  const bone = M("#6c5450 #9c8470 #c8b498 #e8dcc0 #faf4e0 #ffffff", "speck", 0.4);
  const beak = M("#3c2c34 #645058 #90787c #bca8a0 #e4d4c4", "brush", 1);
  const tongue = M("#6c1434 #a42c4c #d45468 #f48490 #ffb4b4", "speck", 0.8);
  // 舌骨が後頭部から頭頂を回り込む道筋
  const loop = bez([100, 112], [62, 138], [15, 116], [17, 80], 16)
    .concat(bez([17, 80], [17, 36], [45, 16], [74, 19], 16).slice(1))
    .concat(bez([74, 19], [100, 22], [112, 40], [110, 56], 12).slice(1));
  const back = layer(() => tube(loop, 4.4, 3.6, tongue), "#40081c");
  const skull = layer(() => {
    // 下嘴
    poly([[88, 90], [112, 92], [154, 88], [120, 100], [96, 106], [80, 102]], beak, 0.5, 2);
    tube(bez([52, 92], [62, 112], [80, 104], [102, 98], 12), 4, 3, bone);
    // 頭蓋
    ell(62, 66, 37, 34, bone);
    poly([[78, 40], [100, 52], [108, 66], [106, 84], [86, 90], [70, 80]], bone, 0.68, 2);
    ell(46, 84, 17, 12, bone, 0.3);
    // 上嘴
    poly([[98, 58], [118, 68], [156, 85], [155, 87], [120, 88], [96, 86], [100, 72]], beak, 0.68, 2);
    line(102, 72, 152, 85, "#3c2c34", 1); line(104, 68, 130, 76, "#e4d4c4", 2);
    ell(110, 74, 5, 2.4, "#241820", 0.3);
    // 眼窩と強膜輪
    ell(80, 67, 17, 17, "#9c8470");
    ell(81, 68, 15, 15, "#1c1018");
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU, b = (i + 0.8) / 14 * TAU;
      poly([[81 + Math.cos(a) * 8, 68 + Math.sin(a) * 8], [81 + Math.cos(a) * 12.5, 68 + Math.sin(a) * 12.5], [81 + Math.cos(b) * 12.5, 68 + Math.sin(b) * 12.5], [81 + Math.cos(b) * 8, 68 + Math.sin(b) * 8]], bone, 0.6 - Math.sin(a) * 0.2, 1);
    }
    ell(81, 68, 6.5, 6.5, "#0c060c");
    px(78, 65, "#ffffff"); px(79, 65, "#ffffff"); px(78, 66, "#ffffff");
    ell(47, 82, 4.5, 6, "#3c2830", 0.5);
    // 縫合線
    for (const p of [bez([60, 34], [48, 50], [52, 66], [36, 76], 14), bez([36, 52], [44, 56], [46, 46], [56, 46], 8), bez([52, 66], [58, 76], [66, 80], [70, 86], 8)])
      path(p.map((q, i) => [q[0] + (i & 1 ? 1.4 : -1.4), q[1]]), "#9c8470", 1);
    arc(62, 66, 31, 28, Math.PI * 1.08, Math.PI * 1.45, "#ffffff", 2);
  }, "#2c1824", 2);
  function render(f) {
    const ext = Math.max(0, wave(f, -0.4));
    const quiver = f >= 6 && f < 16 ? Math.sin(f * 2.6) * 2.2 : 0;
    const tipX = 129 + ext * 21, tipY = 92 + ext * 2 + quiver;
    stamp(back);
    // 舌の付け根は嘴の下から奥へ伸びる
    const front = bez([98, 113], [114, 104], [108, 91], [tipX, tipY], 20);
    stamp(skull);
    part(() => {
      tube(front, 4.2, 1.6, tongue);
      line(tipX, tipY, tipX + 4, tipY, "#f48490", 2);
      for (let i = 0; i < 3; i++) { line(tipX - i * 3, tipY, tipX - i * 3 - 3, tipY - 3, "#ffb4b4"); line(tipX - i * 3, tipY + 1, tipX - i * 3 - 3, tipY + 4, "#d45468"); }
    }, "#40081c");
    part(() => tube(loop.slice(20, 27), 3.9, 3.9, tongue), "#40081c");
    // 舌を走る艶
    const all = loop;
    for (let k = 0; k < 2; k++) {
      const i = Math.floor(((f / PERIOD + k / 2) % 1) * (all.length - 5)) + 1;
      if (i < 4 || i > 30 || Math.abs(all[i][0] - 30) < 20) path(all.slice(i, i + 3).map(p => [p[0] - 1, p[1] - 1]), "#ffe0dc", 2);
    }
    if (f >= 7 && f < 15) for (const s of [-1, 1]) {
      const d = 8 + (f % 3);
      line(tipX - 2, tipY + s * d, tipX + 3, tipY + s * (d + 4), "#f06880", 2);
    }
    const t = (f + 14) % PERIOD;
    if (t < 7) glint(44, 46, [2, 4, 5, 6, 4, 3, 2][t], "#ffe8b0");
  }

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!frames[f]) { main.fill(0); render(f); frames[f] = main.slice(); }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return woodpecker_skull_tongue_hi;
}
]);
