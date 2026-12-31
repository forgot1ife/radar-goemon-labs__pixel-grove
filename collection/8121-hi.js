window.pixelBatch("8121-hi",[
function(){
const egg_tap_contest_hi = (() => {
  // 彩色卵をコツンと当て合う卵遊び　12fps・24コマ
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
  const eggRed = M("#5c0820 #961428 #d0282c #f45038 #ff8a68 #ffc8a8", "speck", 1.5);
  const eggBlue = M("#0c1458 #182c94 #2454cc #3c84f0 #74b8ff #c4e4ff", "speck", 1.5);
  function egg(cx, cy, ang, ramp, deco) {
    return layer(() => {
      const c = Math.cos(ang), s = Math.sin(ang), rx = 27, ry = 37;
      area(cx - 40, cy - 40, cx + 40, cy + 40, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = dx * c + dy * s, v = -dx * s + dy * c;
        const w = rx * (v < 0 ? 1 - Math.pow(-v / ry, 2) * 0.14 : 1);
        const nu = u / w, nv = v / ry, d = nu * nu + nv * nv;
        if (d > 1) return 0;
        const nx = nu * c - nv * s, ny = nu * s + nv * c, t = lit(nx, ny, Math.sqrt(1 - d), ramp);
        const curve = v + nu * nu * 5;
        const shadeI = clamp(Math.floor(t * 6), 0, 5);
        const gold = ["#6c3c04", "#a4680c", "#d89c14", "#fccc30", "#ffe870", "#fffcd0"];
        const wht = ["#8088a8", "#aab0c8", "#d0d4e4", "#ecf0f8", "#ffffff", "#ffffff"];
        // 幾何学模様の帯
        if (Math.abs(curve) < 11) {
          const ph = (((nu * 2.6 + 10) % 1) + 1) % 1;
          if (Math.abs(curve) > 8.5) return gold[shadeI];
          if (Math.abs(curve) / 8 + Math.abs(ph - 0.5) * 2 < 0.85) return Math.abs(curve) / 8 + Math.abs(ph - 0.5) * 2 < 0.35 ? gold[shadeI] : wht[shadeI];
        }
        if (Math.abs(Math.abs(curve) - 14) < 1.2) return wht[shadeI];
        if (Math.abs(curve - 22) < 4 || Math.abs(curve + 22) < 4) {
          const zig = Math.abs((((nu * 4 + 20) % 1) + 1) % 1 - 0.5) * 7 - 1.75;
          if (Math.abs(curve - (curve > 0 ? 22 : -22) - zig * deco) < 1.3) return gold[shadeI];
        }
        if (Math.abs(curve) > 29 && ((Math.floor(nu * 6 + 10) + Math.floor(v / 3 + 30)) % 3 === 0)) return wht[shadeI];
        return tone(ramp, t, x, y);
      });
    }, "#1c0820", 2);
  }
  const left = egg(52, 92, 0.95, eggRed, 1), right = egg(112, 92, -0.95, eggBlue, -1);
  function render(f) {
    // 0で離れ、10コマ目でぶつかって跳ね返る
    const away = f < 10 ? 10 * (1 - Math.pow(f / 10, 3)) : 10 * (1 - Math.pow(1 - (f - 10) / 14, 3));
    const hit = f - 10;
    const d = Math.max(0, away) - 1;
    const lift = Math.abs(d) * 0.25;
    const lx = Math.round(-d), rx = Math.round(d);
    ell(52 + lx, 138, 24 - lift, 4, "#c4bed0"); ell(112 + rx, 138, 24 - lift, 4, "#c4bed0");
    stamp(left, lx, -lift); stamp(right, rx, -lift);
    if (hit >= 0 && hit < 9) {
      const x = 82, y = 64, r = 10 + hit * 4;
      if (hit < 4) part(() => {
        const pts = [];
        for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - Math.PI / 2, q = i % 2 ? 6 + hit : 17 - hit * 2; pts.push([x + Math.cos(a) * q, y - 4 + Math.sin(a) * q]); }
        poly(pts, "#ffd420");
        ell(x, y - 4, 5 - hit, 5 - hit, "#ffffff");
      }, "#c84c08", 2);
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * 1.02 + i / 7 * Math.PI * 0.96;
        const sx = x + Math.cos(a) * r * 1.25, sy = y + Math.sin(a) * r;
        const col = ["#f08c10", "#e02c54", "#2c84e8"][i % 3];
        if (hit < 7) { line(sx, sy, sx - Math.cos(a) * 5, sy - Math.sin(a) * 5, col, 2); }
        glint(sx, sy, i % 2 ? Math.max(1, 5 - hit / 2) : 2, col);
      }
    } else {
      const t = (f + 5) % PERIOD;
      if (t < 6) glint(34 + lx, 82 - lift, [2, 4, 5, 4, 3, 2][t], "#ffd8c8");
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
return egg_tap_contest_hi;
},
function(){
const electric_smore_roaster_hi = (() => {
  // 中央の熱源で焼く卓上スモア焼き器　12fps・24コマ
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
  const enamel = M("#4c0c18 #7c141c #b42420 #e04430 #ff7c58", "glaze", 1.5);
  const tray = M("#6c6478 #948c9c #bcb4bc #e0dad8 #fbf8f0", "soft", 0.8);
  const steel = M("#343848 #5c6478 #8c94a8 #c0c8d8 #f4f8ff", "brush", 1.5);
  const mallow = M("#b89898 #dcc4bc #f4e4d8 #fff6ee #ffffff", "soft", 0.6);
  const toast = M("#5c240c #9c4c14 #d48830 #f4bc60 #ffe0a0", "speck");
  const cracker = M("#7c4414 #ac6c24 #d49840 #ecbc64 #fcdc94", "speck");
  const choco = M("#1c0a08 #3c1810 #64281c #94442c", "soft", 1);
  const handleW = M("#3c1c10 #6c3418 #9c5424 #cc8440", "wood");
  const base = layer(() => {
    // 脚と胴
    for (const x of [30, 134]) poly([[x - 8, 138], [x + 8, 138], [x + 6, 150], [x - 6, 150]], steel, 0.45, 2);
    area(10, 108, 154, 146, (x, y) => {
      const u = (x - 82) / 70;
      if (Math.abs(u) > 1) return 0;
      const k = Math.sqrt(1 - u * u);
      if (y < 112 || y > 112 + 30 * k) return 0;
      let t = 0.6 - u * 0.3 - Math.pow(Math.abs(u), 6) * 0.3;
      if (Math.abs(u + 0.55) < 0.07) t += 0.35;
      return tone(enamel, t, x, y);
    });
    ell(82, 138, 6, 6, steel); line(82, 138, 85, 134, "#343848", 2);
    ell(82, 112, 71, 30, enamel);
    ell(82, 110, 66, 27, tray);
    ell(82, 111, 61, 24, "#948c9c");
    ell(82, 112, 59, 22, tray);
    // 四つ仕切り
    for (const [x0, y0, x1, y1] of [[36, 97, 128, 127], [128, 97, 36, 127]]) { line(x0, y0, x1, y1, "#948c9c", 4); line(x0, y0 - 1, x1, y1 - 1, "#fbf8f0", 1); }
    const sq = (x, y) => {
      poly([[x - 12, y - 4], [x + 6, y - 8], [x + 14, y + 2], [x - 4, y + 7]], cracker, 0.64, 2);
      poly([[x - 4, y + 7], [x + 14, y + 2], [x + 14, y + 5], [x - 4, y + 10]], cracker, 0.34, 0);
      for (const [a, b] of [[-5, -2], [1, -3], [-1, 2], [6, 0]]) rect(x + a, y + b, 2, 1, "#7c4414");
    };
    sq(34, 110); sq(128, 110);
    for (const [x, y] of [[74, 127], [87, 126], [80, 132]]) { poly([[x - 6, y - 3], [x + 4, y - 5], [x + 7, y + 2], [x - 3, y + 4]], choco, 0.62, 1); }
    ell(72, 98, 8, 5, mallow); ell(88, 97, 8, 5, mallow); ell(81, 94, 7, 5, mallow);
  }, "#24081c", 2);
  function render(f) {
    const g = wave(f, -Math.PI / 2) * 0.5 + 0.5;
    stamp(base);
    part(() => {
      ell(82, 112, 27, 12, steel);
      ell(82, 111, 22, 9.5, "#241018");
      const hot = R(g > 0.5 ? "#c81808 #fc4c0c #ff9c1c #ffe45c" : "#8c0c0c #d8240c #fc5c10 #ff9c2c");
      for (let i = 0; i < 3; i++) arc(82, 111, 19 - i * 6, 8 - i * 2.6, 0, TAU, hot[i * 2 + 1], 3);
      ell(82, 111, 3, 2, hot[6]);
    }, "#14080c");
    // 熱気の照り返し
    area(46, 94, 118, 130, (x, y) => {
      const d = Math.hypot((x - 82) / 34, (y - 111) / 16);
      if (d < 0.86 || d > 1.25 + g * 0.2 || (x + y) % 2) return 0;
      const c = cur[y * N + x];
      return c ? mix(c, C("#ff6c10"), 0.3 + g * 0.3) : 0;
    });
    // フォーク二本とマシュマロ
    for (const s of [-1, 1]) {
      const bob = Math.round(wave(f, s > 0 ? 0 : Math.PI) * 3);
      const mx = 82 + s * 23, my = 72 + bob;
      const hx = 82 + s * 66, hy = 24 + bob;
      part(() => {
        tube([[82 + s * 56, 40 + bob], [mx, my]], 1.8, 1.8, steel);
        tube([[hx, hy], [82 + s * 55, 41 + bob]], 5, 3.6, handleW);
        ell(82 + s * 55, 41 + bob, 4, 4, steel);
      }, "#1c1018");
      const puff = wave(f, s > 0 ? -Math.PI / 2 : Math.PI / 2) * 0.5 + 0.5;
      const rx = 13 + puff * 3, ry = 13 + puff * 4;
      part(() => {
        ell(mx, my + 2, rx, ry, mallow);
        area(mx - rx, my, mx + rx, my + ry + 3, (x, y) => {
          const u = (x - mx) / rx, v = (y - my - 2) / ry;
          if (u * u + v * v > 0.98) return 0;
          const edge = 0.3 + (noise(x / 4 + s * 9, y / 4) - 0.5) * 0.6 - puff * 0.15;
          return v > edge ? tone(toast, 0.95 - v * 0.6 - u * 0.2 + (noise(x / 3, y / 3) - 0.5) * 0.4, x, y) : 0;
        });
        ell(mx - rx * 0.4, my + 2 - ry * 0.45, 3.5, 2.5, "#ffffff", -0.5);
      }, "#4c2420", 2);
    }
    for (let i = 0; i < 3; i++) {
      const u = (f / PERIOD + i / 3) % 1;
      const x = [70, 82, 94][i], y = 90 - u * 46;
      for (let k = 0; k < 14; k++) {
        const w = Math.round((1 - u) * 2.6 * Math.sin(k / 13 * Math.PI));
        if (w > 0) { const sx = x + Math.sin(k / 3.5 + u * TAU) * 3.5; rect(sx - 1, y + k - 7, w + 1, 1, "#fc9c5c"); rect(sx, y + k - 7, Math.max(1, w - 1), 1, "#ffe4b8"); }
      }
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
return electric_smore_roaster_hi;
},
function(){
const parallel_rolling_ruler_hi = (() => {
  // ローラーで平行線を引く透明定規　12fps・24コマ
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
  const acr = R("#4c84b4 #74acd4 #9cd0e8 #c4e8f4 #e4f8fc #ffffff");
  const rub = M("#181c2c #2c3448 #485470 #7884a0 #b4c0d8", "soft", 1.2);
  const blueM = M("#0c2c6c #1448a8 #2470d8 #4ca0f8 #a4d8ff", "soft", 1.2);
  const steel = M("#40485c #6c7690 #9ca6bc #d0d8e8 #ffffff", "brush", 1.4);
  const paper = M("#b4aca0 #d4ccbc #ece6d6 #fbf8ee #ffffff", "speck");
  const sheet = layer(() => {
    poly([[30, 16], [150, 16], [134, 152], [14, 152]], paper, 0.68, 2);
    for (let y = 26; y < 148; y += 10) { const k = (y - 16) / 136; line(31 - k * 16, y, 148 - k * 16, y, "#c4dcec", 1); }
  }, "#6c6458");
  function ruler(f) {
    return layer(() => {
      const x0 = 14, x1 = 150, y0 = 66, y1 = 104;
      area(x0, y0, x1, y1, (x, y) => {
        const cx = Math.max(0, x0 + 5 - x, x - x1 + 5), cy = Math.max(0, y0 + 5 - y, y - y1 + 5);
        if (cx * cx + cy * cy > 27) return 0;
        const under = cur[y * N + x];
        let t = 0.6 - (y - y0) / 150;
        const d = (x + (y - y0) * 1.3) % 74;
        if (d < 8) t += 0.3; else if (d < 12) t += 0.16;
        if (y < y0 + 3 || x < x0 + 2) t = 0.95;
        if (y > y1 - 3 || x > x1 - 2) t = 0.12;
        return acr[clamp(Math.floor(t * acr.length + BAYER[(y & 3) * 4 + (x & 3)] / 20), 0, acr.length - 1)];
      });
      // 目盛り
      for (let i = 0; i <= 40; i++) {
        const x = 22 + i * 3, l = i % 10 === 0 ? 8 : i % 5 === 0 ? 6 : 3;
        line(x, y0 + 3, x, y0 + 3 + l, "#1c4470", 1);
        line(x, y1 - 3 - (i % 5 === 0 ? 5 : 2), x, y1 - 3, "#2c5c8c", 1);
      }
      // 中央の溝とローラー
      poly([[22, 79], [142, 79], [142, 94], [22, 94]], "#3c6c9c");
      line(22, 79, 141, 79, "#1c3c64", 1); line(22, 94, 141, 94, "#e4f8fc", 1);
      tube([[30, 86], [134, 86]], 2, 2, steel);
      const phase = f / PERIOD * 4;
      for (const rx of [30, 112]) {
        poly([[rx, 77], [rx + 22, 77], [rx + 22, 96], [rx, 96]], rub, 0.55, 2);
        for (let k = 0; k < 6; k++) {
          const a = ((k / 6 + phase) % 1) * Math.PI;
          const y = 86.5 - Math.cos(a) * 8.5;
          line(rx + 2, y, rx + 20, y, Math.sin(a) > 0.7 ? "#b4c0d8" : "#181c2c", Math.sin(a) > 0.6 ? 2 : 1);
        }
        for (const e of [rx - 2, rx + 23]) poly([[e - 2, 76], [e + 2, 76], [e + 2, 97], [e - 2, 97]], steel, 0.66, 1);
      }
      ell(82, 85, 11, 11, blueM);
      ell(82, 85, 6.5, 6.5, steel);
      const a = f / PERIOD * TAU;
      line(82 - Math.cos(a) * 5, 85 - Math.sin(a) * 5, 82 + Math.cos(a) * 5, 85 + Math.sin(a) * 5, "#40485c", 2);
    }, "#14345c", 2);
  }
  function render(f) {
    const k = wave(f, -Math.PI / 2) * 0.5 + 0.5;
    const dy = Math.round(-30 + k * 60);
    stamp(sheet);
    // 引いた平行線は定規の動きに合わせて現れる
    const going = f < PERIOD / 2;
    for (let i = 0; i < 4; i++) {
      const ly = 45 + i * 20;
      if (ly < 66 + dy - 3) { line(34 - i * 1.5, ly, 140 - i * 1.5, ly, "#2c3c74", 2); }
    }
    part(() => ell(82, 108 + dy, 66, 3, "#b8b0a8"), 0);
    stamp(ruler(f), 0, dy);
    const lead = 66 + dy - 2;
    if (lead > 24) line(36, lead, 138, lead, "#2c3c74", 2);
    // 移動方向の矢印
    const dir = going ? 1 : -1, ay = going ? 66 + dy - 12 : 104 + dy + 12;
    if (f % (PERIOD / 2) > 2 && f % (PERIOD / 2) < 10 && ay > 12 && ay < 150) for (const x of [56, 108]) path([[x - 5, ay - dir * 3], [x, ay + dir * 3], [x + 5, ay - dir * 3]], "#f07c1c", 3);
    const t = (f + 6) % PERIOD;
    if (t < 7) glint(132, 71 + dy, [2, 4, 6, 5, 4, 3, 2][t], "#a4e4ff");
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
return parallel_rolling_ruler_hi;
},
function(){
const vintage_tin_pie_safe_hi = (() => {
  // 穴あきブリキ扉のレトロパイ保管棚　12fps・36コマ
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
  const paint = M("#122c48 #1c4a6c #2c6c90 #4894b0 #74bccc #a8e0e4", "woodV", 0.4);
  const paintH = M("#122c48 #1c4a6c #2c6c90 #4894b0 #74bccc #a8e0e4", "wood", 0.4);
  const tin = M("#4c546c #747e98 #a0aabe #c8d0e0 #ecf2fa #ffffff", "leather", 1);
  const knob = M("#6a4408 #a47410 #dca824 #ffe070", "soft", 1.5);
  const crust = M("#7c3c0c #b46418 #dc9430 #f8c458 #ffe498", "speck");
  const body = layer(() => {
    // 脚
    for (const x of [30, 126]) poly([[x, 138], [x + 14, 138], [x + 11, 144], [x + 9, 154], [x + 3, 154], [x + 2, 144]], paint, 0.45, 2);
    poly([[28, 36], [136, 36], [136, 142], [28, 142]], paint, 0.55, 3);
    // 天板
    poly([[22, 26], [142, 26], [146, 34], [18, 34]], paintH, 0.78, 1);
    poly([[18, 34], [146, 34], [146, 39], [18, 39]], paintH, 0.46, 1);
    // 引き出し
    poly([[34, 121], [130, 121], [130, 137], [34, 137]], paintH, 0.62, 2);
    for (const x of [58, 106]) { ell(x, 129, 4, 4, knob); px(x - 1, 127, "#ffffff"); }
    // 庫内
    poly([[35, 43], [129, 43], [129, 117], [35, 117]], "#241828");
    for (const y of [76, 113]) { poly([[35, y], [129, y], [129, y + 4], [35, y + 4]], paintH, 0.4, 1); }
    for (const [x, y] of [[58, 72], [106, 72], [82, 109]]) {
      ell(x, y - 4, 17, 8, crust);
      poly([[x - 19, y - 3], [x + 19, y - 3], [x + 15, y + 3], [x - 15, y + 3]], tin, 0.5, 1);
      for (let i = -2; i <= 2; i++) line(x + i * 6 - 3, y - 9 + Math.abs(i), x + i * 6 + 3, y - 4, "#7c3c0c", 1);
    }
    // 剥げた塗装
    for (let i = 0; i < 40; i++) {
      const x = 29 + (i % 2 ? hash(i, 71) * 5 : 101 + hash(i, 72) * 5), y = 42 + hash(i, 73) * 96;
      rect(x, y, 2, 1 + (i % 3), i % 3 ? "#c49058" : "#8c5830");
    }
  }, "#0c1424", 2);
  // 星と点の穴をあけたブリキ扉
  function starHole(x, y, r, glow) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * 0.44 : r; pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    poly(pts.map(p => [p[0] + 0.6, p[1] + 1]), "#f8fcff");
    poly(pts, glow ? "#c87c24" : "#241828");
  }
  const door = layer(() => {
    poly([[34, 42], [81, 42], [81, 118], [34, 118]], paint, 0.68, 2);
    poly([[40, 48], [75, 48], [75, 112], [40, 112]], tin, 0.66, 1);
    line(41, 49, 74, 49, "#4c546c"); line(41, 49, 41, 111, "#4c546c");
    starHole(57.5, 66, 10, 1); starHole(57.5, 95, 10, 1);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      for (const y of [66, 95]) { const x = 57.5 + Math.cos(a) * 14, yy = y + Math.sin(a) * 14; if (x > 43 && x < 73) { rect(x, yy, 2, 2, "#342c40"); px(x + 1, yy + 2, "#ffffff"); } }
    }
    for (const [x, y] of [[45, 53], [70, 53], [45, 107], [70, 107], [57, 80.5], [48, 80.5], [66, 80.5]]) starHole(x, y, 3.6, 0);
    for (const [x, y] of [[37, 45], [78, 45], [37, 115], [78, 115]]) { px(x, y, "#122c48"); px(x, y - 1, "#a8e0e4"); }
  }, "#0c1424");
  function render(f) {
    stamp(body);
    const open = pulse(f, 4, 12, 22, 31);
    // 右扉は閉じたまま、左扉がわずかに開く
    stamp(door, 49, 0);
    const k = 1 - open * 0.3;
    warp(door, (x, y) => {
      const u = (x - 33) / k;
      const skew = open * 7 * clamp(u / 48, 0, 1);
      const sy = 80 + (y - 80) * (1 - 0) / (1 + skew / 38);
      return [33 + u, sy];
    }, 10);
    const edge = Math.round(33 + 49 * k);
    if (open > 0.1) { line(edge, 40 + 0, edge, 120, "#a8e0e4", 2); }
    for (const x of [edge - 5, 87]) { ell(x, 81, 3.5, 3.5, knob); px(x - 1, 79, "#ffffff"); }
    for (const y of [50, 108]) { rect(32, y, 4, 8, "#dca824"); rect(129, y, 4, 8, "#dca824"); px(33, y + 1, "#ffffff"); px(130, y + 1, "#ffffff"); }
    // 星穴のきらめき
    const spots = [[106.5, 66], [57.5 * k + 33 * (1 - k), 95], [106.5, 95], [57.5 * k + 33 * (1 - k), 66], [119, 53], [94, 107]];
    spots.forEach((p, i) => {
      const t = (f - i * 6 + PERIOD) % PERIOD;
      if (t < 8) glint(p[0], p[1], [2, 4, 6, 8, 6, 4, 3, 2][t], "#ffe488");
    });
    // 上に置いた小さなパイの湯気
    part(() => {
      ell(58, 21, 17, 7, crust);
      poly([[39, 22], [77, 22], [73, 26], [43, 26]], tin, 0.55, 1);
      for (let i = -2; i <= 2; i++) line(58 + i * 6 - 3, 16 + Math.abs(i), 58 + i * 6 + 3, 21, "#7c3c0c", 1);
    }, "#2c1408");
    for (let i = 0; i < 2; i++) {
      const u = (f / PERIOD * 2 + i / 2) % 1;
      for (let s = 0; s < 6; s++) if (u < 0.85) rect(52 + i * 12 + Math.sin(s / 2 + u * TAU) * 2, 15 - u * 5 + s - 3, 2, 1, "#a8b0cc");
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
return vintage_tin_pie_safe_hi;
},
function(){
const rfid_inventory_wand_hi = (() => {
  // 棚を撫でて読み取る白い無線読取棒　12fps・24コマ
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
  const shell = M("#70789c #9ca4c0 #c8cee0 #eaeef6 #ffffff", "soft", 1);
  const grip = M("#10141f #222a3c #3a445c #5c6884 #8c98b4", "leather", 1);
  const orange = M("#8c3404 #c85408 #f8801c #ffb050", "soft", 1.2);
  const ang = -Math.PI / 4, ux = Math.cos(ang), uy = Math.sin(ang);
  // 棒の軸に沿った座標（k=手元からの距離、s=横ずれ）
  const P = (k, s) => [26 + ux * k - uy * s, 138 + uy * k + ux * s];
  const Q = (list, m, b, bv) => poly(list.map(p => P(p[0], p[1])), m, b, bv);
  const wand = layer(() => {
    Q([[60, -12], [66, -15], [130, -15], [137, -10], [137, 10], [130, 15], [66, 15], [60, 12]], shell, 0.66, 3);
    Q([[72, -9], [124, -9], [128, -5], [128, 5], [124, 9], [72, 9], [68, 5], [68, -5]], shell, 0.5, 1);
    path([P(70, -12), P(128, -12)], "#ffffff", 2);
    path([P(68, 13), P(132, 13)], "#9ca4c0", 1);
    for (let i = 0; i < 4; i++) arc(P(96, 0)[0], P(96, 0)[1], 3 + i * 3.4, 3 + i * 3.4, ang - 0.8, ang + 0.8, "#2c8cd8", 2);
    ell(P(95, 0)[0], P(95, 0)[1], 2.4, 2.4, "#2c8cd8");
    Q([[131, -13], [137, -10], [137, 10], [131, 13]], orange, 0.62, 1);
    // 首と握り
    Q([[44, -7], [62, -11], [62, 11], [44, 7]], shell, 0.5, 2);
    tube([P(6, 0), P(42, 0)], 9, 8, grip);
    for (let k = 12; k <= 34; k += 5) { path([P(k, -7), P(k + 2, 6)], "#10141f", 2); path([P(k - 1.5, -7), P(k + 0.5, 6)], "#8c98b4", 1); }
    Q([[40, -10], [47, -10], [47, 10], [40, 10]], orange, 0.6, 2);
    ell(P(4, 0)[0], P(4, 0)[1], 9, 9, grip);
    // 引き金
    Q([[30, 8], [42, 9], [40, 18], [34, 16]], orange, 0.45, 2);
  }, "#14142c", 2);
  const tags = layer(() => {
    const card = M("#8c5c2c #b48248 #d8ac6c #f0d098", "speck");
    for (const [x, y, w, h] of [[104, 120, 30, 28], [134, 108, 22, 40]]) {
      poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], card, 0.6, 2);
      line(x + w / 2, y + 1, x + w / 2, y + 6, "#f0d098", 4);
      poly([[x + 4, y + 9], [x + w - 4, y + 9], [x + w - 4, y + 21], [x + 4, y + 21]], "#f4f6fa");
      for (let i = x + 6; i < x + w - 5; i += 2) line(i, y + 11, i, y + 17 + (hash(i, y) > 0.7 ? 2 : 0), "#1c1c34");
    }
    poly([[96, 148], [158, 148], [158, 154], [96, 154]], M("#40485c #6c7690 #9ca6bc #d0d8e8", "brush"), 0.6, 1);
  }, "#3c2410");
  function render(f) {
    const sway = wave(f, 0), dx = Math.round(sway * 1.5), dy = Math.round(sway * 2);
    stamp(tags);
    stamp(wand, dx, dy);
    // 先端から扇状に広がる電波
    const tip = P(139, 0);
    const ox = tip[0] + dx - 6, oy = tip[1] + dy + 6;
    for (let i = 0; i < 3; i++) {
      const u = (f / PERIOD * 2 + i / 3) % 1;
      const r = 14 + u * 25;
      if (r < 37) {
        arc(ox, oy, r, r, ang - 0.34 + u * 0.05, ang + 0.34 - u * 0.05, "#1c74d8", u < 0.5 ? 4 : 2);
        arc(ox - 1, oy + 1, r - 1, r - 1, ang - 0.26, ang + 0.26, "#8ce4ff", u < 0.5 ? 2 : 1);
      }
    }
    const on = f % 8 < 4;
    const led = P(54, 0);
    part(() => ell(led[0] + dx, led[1] + dy, 4, 4, M(on ? "#0c7c2c #20c448 #6cf484 #d4ffd8" : "#04341c #0c5428 #147434 #2c9448", "none", 1.5)), "#0c2414");
    if (on) glint(led[0] + dx, led[1] + dy, 6 - (f % 8), "#6cf484");
    // 読み取り済みの印
    for (const [x, y, s] of [[119, 110, 0], [145, 98, 12]]) {
      const t = (f - s + PERIOD) % PERIOD;
      if (t < 11) {
        const yy = y - Math.min(3, t);
        part(() => { path([[x - 5, yy], [x - 1, yy + 4], [x + 6, yy - 5]], "#2cd464", 3); }, "#0c4c24");
      }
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
return rfid_inventory_wand_hi;
},
function(){
const shrine_ema_hanging_rack_hi = (() => {
  // 願い札がずらりと揺れる木造絵馬掛け　12fps・48コマ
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

  const HINOKI = M("6e4128 9a6238 c48a52 e2b273 f6d59a fff0c8", T.woodV);
  const HINOKIH = M("6e4128 9a6238 c48a52 e2b273 f6d59a fff0c8", T.wood);
  const ROOF = M("24141e 3b2229 5a342f 7d4a38 a56a47", T.wood);
  const GOLD = M("6a3c14 a86c1e dca238 ffd766 fff4b8", T.brush, 1);
  const STONE = M("3f3b52 5c586e 817c90 a7a2b0 cdc9d0", T.stone);
  const EMA = M("8d5526 b97c3c dba35a f0c47c ffe0a2", T.wood);
  const BACK = M("5e3820 7d4c2a 9c6538 b88048 cf985a", T.wood);
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function ema(cx, rail, a, kind, back) {
    const R = rot(cx, rail, a);
    const P = list => list.map(q => R(q[0], q[1]));
    const m = back ? BACK : EMA;
    curve(P([[-1, -2], [-4, 5], [0, 11]]), "#d8342e", 2);
    curve(P([[1, -2], [4, 5], [0, 11]]), "#9c1a2c", 2);
    part(() => {
      poly(P([[0, 9], [13, 17], [11, 36], [-11, 36], [-13, 17]]), m, 0.62, -0.2, -0.35, 2);
      if (!back) path(P([[-10, 18], [0, 12], [10, 18]]), "#fff0c8", 1);
    }, "#4a2414", true);
    const d = R(0, 12);
    ell(d[0], d[1], 1.5, 1.5, "#3a1c10");
    ell(d[0], d[1] - 2, 1, 1, "#ff6a52");
    if (back) return;
    if (kind === 0) {
      const c = R(0, 26);
      ell(c[0], c[1], 6, 6, M("9a1c22 cc2e28 ee5134 ff8a52", T.soft));
      path(P([[-8, 33], [-4, 31], [0, 33], [4, 31], [8, 33]]), "#2f6c8c", 1);
    } else if (kind === 1) {
      path(P([[-8, 20], [0, 19], [8, 20]]), "#c4262a", 2);
      path(P([[-6, 24], [6, 24]]), "#c4262a", 2);
      path(P([[-5, 21], [-6, 32]]), "#c4262a", 2);
      path(P([[5, 21], [6, 32]]), "#c4262a", 2);
      path(P([[-9, 33], [9, 33]]), "#8a5a30", 1);
    } else if (kind === 2) {
      const h = "#63301c";
      poly(P([[-6, 24], [4, 23], [6, 18], [9, 17], [11, 22], [8, 23], [7, 29], [-6, 29], [-8, 27]]), h);
      path(P([[-5, 29], [-7, 33]]), h, 2); path(P([[-2, 29], [-1, 33]]), h, 1);
      path(P([[4, 29], [3, 33]]), h, 1); path(P([[6, 29], [8, 33]]), h, 2);
      path(P([[-7, 25], [-10, 29]]), h, 2); path(P([[5, 19], [3, 24]]), "#2c1410", 1);
    } else {
      for (let k = 0; k < 5; k++) {
        const q = R(Math.sin(k * 1.2566) * 4.4, 26 - Math.cos(k * 1.2566) * 4.4);
        ell(q[0], q[1], 3.2, 3.2, M("c04a70 e8709a ff9cb8 ffd0dc"));
      }
      const c = R(0, 26); ell(c[0], c[1], 1.8, 1.8, "#ffe45c");
      path(P([[-9, 33], [-2, 31]]), "#3f7a48", 2);
    }
  }
  function scene(f, a) {
    still("frame", () => {
      for (const x of [18, 137]) {
        part(() => rbox(x, 42, 10, 100, 2, HINOKI, 0.62, 3), "#4a2414");
        part(() => rbox(x - 1, 100, 12, 6, 1, GOLD, 0.55, 2), "#5a3010");
        part(() => { poly([[x - 3, 137], [x + 12, 137], [x + 15, 149], [x - 6, 149]], STONE, 0.6, -0.4, -0.3, 2); }, "#2c2438", true);
      }
      for (let i = 0; i < 90; i++) {
        const x = 19 + hash(i, 1) * 126, y = 145 + hash(i, 2) * 4;
        if (x > 30 && x < 134) ell(x, y, 2 + hash(i, 3) * 2, 1.6, STONE);
      }
    });
    const sw = i => 0.17 * Math.sin(a * 2 - i * 0.85) + 0.03 * Math.sin(a * 6 - i * 1.7);
    still("railU", () => {
      part(() => rbox(20, 48, 124, 6, 2, HINOKIH, 0.6, 2), "#4a2414", true);
      part(() => rbox(20, 92, 124, 6, 2, HINOKIH, 0.55, 2), "#4a2414", true);
    });
    const hang = (cx, rail, ang, kind, back) => {
      const q = Math.round(ang / 0.02);
      still(cx + "_" + rail + "_" + q + (back ? "b" : ""), () => ema(cx, rail, q * 0.02, kind, back));
    };
    for (let i = 0; i < 3; i++) {
      hang(52 + i * 30, 50, sw(i + 0.5) * 0.7, 0, true);
      hang(52 + i * 30, 94, sw(i + 2) * 0.7, 0, true);
    }
    for (let i = 0; i < 4; i++) {
      hang(38 + i * 29, 52, sw(i), i % 4, false);
      hang(37 + i * 30, 96, sw(i + 1.6), (i + 2) % 4, false);
    }
    still("roof", () => {
      part(() => {
        poly([[82, 11], [151, 40], [149, 47], [82, 23], [15, 47], [13, 40]], ROOF, 0.6, -0.3, -0.3, 2);
        for (let k = 1; k < 8; k++) {
          const u = k / 8;
          line(82 - 68 * u, 12 + 29 * u, 82 - 68 * u + 2, 22 + 25 * u - 1, "#2a1620", 1);
          line(82 + 68 * u, 12 + 29 * u, 82 + 68 * u - 2, 22 + 25 * u - 1, "#2a1620", 1);
        }
        path([[82, 12], [16, 40]], "#c8905c", 1);
        path([[82, 12], [148, 40]], "#a56a47", 1);
      }, "#1c0e18", true);
      part(() => {
        poly([[82, 24], [134, 41], [30, 41]], HINOKIH, 0.55, -0.2, -0.3, 2);
        for (let x = 42; x < 126; x += 8) line(x, 41, x, 41 - Math.max(2, 14 - Math.abs(x - 82) * 0.3), "#8a5530", 1);
      }, "#4a2414");
      part(() => { ell(82, 33, 6, 6, GOLD); ell(82, 33, 2.5, 2.5, M("7a4212 b4761e e8b040")); }, "#4a2414", true);
      part(() => rbox(22, 40, 120, 7, 2, HINOKIH, 0.66, 2), "#4a2414", true);
      for (const x of [24, 134]) part(() => rbox(x, 39, 7, 9, 1, GOLD, 0.6, 2), "#5a3010");
      part(() => rbox(71, 9, 23, 8, 3, GOLD, 0.6, 3), "#4a2010", true);
      for (const x of [15, 144]) part(() => rbox(x, 39, 6, 7, 1, GOLD, 0.55, 2), "#4a2010");
    });
    twinkle(f, 6, 77, 14, 6);
    twinkle(f, 28, 28, 42, 5);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      const x = 18 + u * 128, y = 62 + k * 22 + Math.sin(u * 9 + k) * 5;
      part(() => ell(x, y, 3, 1.6, M("d8668c ff9cb8 ffd4e0"), u * 9 + k), "#8a3458");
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
return shrine_ema_hanging_rack_hi;
},
function(){
const mendel_pea_pod_genetics_hi = (() => {
  // 緑と黄のさやが遺伝を示すメンデル実験　12fps・48コマ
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

  const POD = M("1f4a24 2f7030 489a38 6cc044 9adc58 cdf284", T.soft);
  const INNER = M("23481f 3b6e2a 5a9436 80b446 a9cf63", T.cloth);
  const GPEA = M("2c6a22 46982c 68c23a 94e04c c6f47a f0ffc0", T.soft, 1);
  const YPEA = M("9a5a12 cc8a1c eeb42a ffd83e ffef80 fffbd0", T.soft, 1);
  const YPOD = M("6e4c16 9c7420 c49a2a e4c038 f6e05c fff6a0", T.soft);
  const PIPE = M("3c3854 5e5a7a 8a86a4 bab8ce e8e8f4", T.brush, 1);
  function pod(cx, cy, hl, hh, skin, peas, pr, f, first) {
    part(() => {
      poly(spline([[cx - hl - 3, cy - 3], [cx - hl * 0.55, cy - hh * 0.95], [cx, cy - hh], [cx + hl * 0.55, cy - hh * 0.95], [cx + hl + 3, cy - 3], [cx, cy + 4], [cx - hl - 3, cy - 3]], 6), INNER, 0.4, -0.2, -0.3, 2);
    }, "#16301a");
    const n = peas.length, gap = pr * 2 - 0.5;
    for (let i = 0; i < n; i++) {
      const x = cx + (i - (n - 1) / 2) * gap;
      const t = (f - first - i * 5 + 48) % 48;
      const pop = t < 8 ? Math.sin((t + 1) / 9 * Math.PI) : 0;
      const r = pr + pop * 2.5, y = cy - hh * 0.22 - pop * 4;
      const ym = peas[i] === "y";
      if (pop > 0.35) for (let k = 0; k < 10; k++) {
        const an = k * 0.6283 + 0.3, q = r + 3 + pop * 2;
        line(x + Math.cos(an) * q, y + Math.sin(an) * q, x + Math.cos(an) * (q + 3), y + Math.sin(an) * (q + 3), ym ? "#f2b01c" : "#57b830", 2);
      }
      part(() => {
        ell(x, y, r, r, ym ? YPEA : GPEA);
        ell(x - r * 0.36, y - r * 0.42, r * 0.2, r * 0.15, "#ffffff");
        if (pop > 0.7) ell(x, y, r * 0.62, r * 0.62, M(ym ? "ffd83e ffef80 fffbd0 ffffff" : "94e04c c6f47a f0ffc0 ffffff"));
      }, ym ? "#7a4408" : "#1d4a18", true);
    }
    part(() => {
      poly(spline([[cx - hl - 4, cy - 4], [cx - hl * 0.6, cy + 1], [cx, cy + 4], [cx + hl * 0.6, cy + 1], [cx + hl + 4, cy - 5], [cx + hl * 0.7, cy + hh * 0.72], [cx, cy + hh], [cx - hl * 0.7, cy + hh * 0.72], [cx - hl - 4, cy - 4]], 6), skin, 0.6, -0.2, -0.75, 2);
      curve([[cx - hl + 2, cy], [cx - hl * 0.5, cy + 5], [cx, cy + 7], [cx + hl * 0.5, cy + 5], [cx + hl - 2, cy - 1]], skin.r[skin.r.length - 2], 2);
      curve([[cx - hl * 0.6, cy + hh * 0.58], [cx, cy + hh * 0.72], [cx + hl * 0.6, cy + hh * 0.55]], skin.r[1], 1);
      for (let k = -3; k <= 3; k++) curve([[cx + k * hl * 0.24, cy + 8], [cx + k * hl * 0.26 + 2, cy + hh * 0.55]], skin.r[3], 1);
    }, "#16301a", true);
    part(() => {
      tube([[cx - hl - 2, cy - 3], [cx - hl - 7, cy - 6], [cx - hl - 5, cy - 12]], 3, 1.5, POD);
      for (const s of [-1, 0, 1]) ell(cx - hl - 2 + s * 1.5, cy - 4 + s * 4, 5, 2.2, POD, -0.5 + s * 0.8);
    }, "#16301a");
    curve([[cx + hl + 3, cy - 5], [cx + hl + 8, cy - 10], [cx + hl + 5, cy - 14], [cx + hl + 2, cy - 11]], "#3c8c34", 2);
  }
  function scene(f, a) {
    still("pipe", () => {
      part(() => {
        cap(47, 46, 47, 68, 3, 3, PIPE); cap(117, 46, 117, 68, 3, 3, PIPE);
        cap(47, 69, 117, 69, 3, 3, PIPE); cap(82, 69, 82, 88, 3.4, 3.4, PIPE);
      }, "#2a2440", true);
      part(() => poly([[71, 84], [93, 84], [82, 97]], PIPE, 0.6, -0.5, -0.3, 2), "#2a2440", true);
      for (const x of [47, 82, 117]) part(() => ell(x, 69, 5.5, 5.5, PIPE), "#2a2440");
      part(() => { ell(82, 55, 2, 9, PIPE, 0.78); ell(82, 55, 2, 9, PIPE, -0.78); }, "#2a2440");
    });
    const t = (f % 48);
    const d = ((t - 16 + 48) % 48) / 12;
    if (d < 1) {
      for (const s of [-1, 1]) {
        const x = d < 0.5 ? 82 + s * 35 : 82 + s * 35 * (1 - (d - 0.5) * 2), y = d < 0.5 ? 48 + d * 42 : 69;
        part(() => ell(x, y, 3.5, 3.5, s < 0 ? GPEA : YPEA), "#2a2440");
      }
    }
    pod(47, 35, 25, 17, POD, ["g", "g", "g"], 8, f, 0);
    pod(117, 35, 25, 17, YPOD, ["y", "y", "y"], 8, f, 0);
    pod(82, 124, 57, 25, POD, ["g", "g", "g", "y"], 13.5, f, 22);
    twinkle(f, 40, 122, 98, 7);
    twinkle(f, 12, 22, 60, 5, "#9adc58");
    twinkle(f, 30, 142, 62, 5);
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
return mendel_pea_pod_genetics_hi;
},
function(){
const permafrost_ice_wedge_hi = (() => {
  // 凍土の断面に純氷が刺さる氷楔地形　12fps・48コマ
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

  const SOIL = M("1d0f16 2e1a1c 452822 5e382a 7a4c34 96633f", T.stone);
  const PEAT = M("160c14 24141a 36201e 4a2c24 603a2a", T.crust);
  const CLAY = M("2a2030 3e3040 574450 725a5e 8d7270", T.stone);
  const SIDE = M("140a14 201018 2e191c 412420 573226", T.stone);
  const ICE = M("4a86c4 6aaee0 93d0f2 bfe9fc e2f7ff ffffff", T.soft);
  const FROST = M("8094bc a8bcd8 cbdcee e8f2fc ffffff", T.felt);
  const PEB = M("352c40 54485a 7a6c76 a29496 c8bcb8", T.stone);
  const top = x => 44 + Math.sin(x * 0.11) * 1.6 + noise(x * 0.09, 3) * 3;
  function scene(f, a) {
    still("block", () => {
      part(() => {
        poly([[134, 46], [150, 30], [150, 134], [134, 150]], SIDE, 0.55, -0.2, -0.5, 1);
        for (let y = 66; y < 132; y += 20) curve([[135, y + 6], [142, y - 3], [149, y - 9]], "#1a0c14", 2);
      }, "#120812");
      part(() => {
        poly([[14, 44], [135, 44], [135, 150], [14, 150]], SOIL, 0.55, -0.15, -0.35, 2);
        const layer = (y0, y1, m, seed) => {
          const p = [];
          for (let x = 15; x <= 134; x += 7) p.push([x, y0 + noise(x * 0.07, seed) * 7]);
          for (let x = 134; x >= 15; x -= 7) p.push([x, y1 + noise(x * 0.07, seed + 9) * 7]);
          poly(p, m, 0.55, -0.1, -0.2, 1);
        };
        layer(44, 56, PEAT, 1);
        layer(78, 88, CLAY, 4);
        layer(100, 114, PEAT, 7);
        layer(126, 134, CLAY, 12);
        for (let i = 0; i < 46; i++) {
          const x = 19 + hash(i, 5) * 110, y = 62 + hash(i, 8) * 82, r = 1.2 + hash(i, 13) * hash(i, 14) * 4.5;
          part(() => ell(x, y, r * 1.3, r, PEB, hash(i, 2) - 0.5), "#1d0f16");
        }
        for (let i = 0; i < 17; i++) {
          const x = 20 + hash(i, 21) * 102, y = 64 + hash(i, 22) * 80, w = 5 + hash(i, 23) * 12;
          line(x, y, x + w, y + 1, "#8ab8dc", 2);
          line(x + 1, y - 1, x + w - 3, y - 1, "#d8f0ff", 1);
        }
        curve([[24, 48], [28, 66], [22, 80], [27, 96]], "#a8764c", 2);
        curve([[27, 62], [36, 72], [35, 84]], "#8a5c3c", 1);
        curve([[122, 48], [117, 60], [124, 76], [118, 90], [121, 104]], "#a8764c", 2);
        curve([[119, 68], [108, 78], [110, 90]], "#8a5c3c", 1);
      }, "#120812");
      part(() => {
        poly([[14, 44], [30, 28], [150, 28], [134, 44]], FROST, 0.55, -0.2, 0.4, 1);
        for (let i = 0; i < 80; i++) {
          const u = hash(i, 31), v = hash(i, 32);
          const x = 18 + u * 114 + v * 14, y = 42 - v * 13;
          ell(x, y, 2 + hash(i, 33) * 2, 1.3, i % 5 === 0 ? PEAT : FROST);
        }
      }, "#2c2440");
      part(() => {
        for (let x = 15; x < 135; x += 1) {
          const h = top(x);
          for (let y = 43; y < h + 4; y++) paint(x, y, y < h ? FROST : PEAT, y < h ? 0.85 - (y - 43) * 0.04 : 0.35);
        }
      }, "#2c2440");
    });
    still("wedge", () => {
      part(() => {
        const L = [[46, 33], [50, 46], [57, 62], [61, 76], [68, 90], [70, 108], [77, 124], [81, 142]];
        const R = [[86, 120], [92, 108], [94, 90], [101, 78], [104, 62], [112, 46], [120, 33]];
        poly(L.concat(R), ICE, 0.58, -0.6, -0.2, 2);
        poly([[46, 33], [66, 34], [72, 62], [81, 142], [70, 108], [61, 76], [50, 46]], ICE, 0.78, -0.3, -0.25, 1);
        poly([[92, 34], [120, 33], [104, 62], [101, 78], [88, 66]], ICE, 0.42, -0.3, -0.3, 1);
        poly([[88, 66], [101, 78], [94, 90], [92, 108], [81, 142], [84, 98]], ICE, 0.28, -0.3, -0.3, 1);
        poly([[66, 34], [92, 34], [88, 66], [84, 98], [72, 62]], ICE, 0.7, -0.5, -0.55, 1);
        path([[66, 35], [72, 62], [81, 140]], "#ffffff", 1);
        path([[92, 35], [88, 66], [84, 98], [81, 140]], "#e2f7ff", 1);
        path([[72, 62], [88, 66], [101, 78]], "#cdeeff", 1);
        path([[57, 62], [72, 62]], "#a0d4f4", 1);
        curve([[78, 40], [76, 56], [80, 70], [78, 84]], "#ffffff", 1);
        curve([[98, 42], [96, 54], [99, 66]], "#93d0f2", 1);
        for (let i = 0; i < 24; i++) {
          const y = 44 + hash(i, 41) * 70, w = Math.max(2, 30 - (y - 33) * 0.3), x = 82 + (hash(i, 42) - 0.5) * w * 1.5;
          px(x, y, "#ffffff"); px(x + 1, y + 1, "#6aaee0"); if (i % 3 === 0) px(x, y + 1, "#ffffff");
        }
      }, "#1c3466", true);
      part(() => {
        for (let i = 0; i < 30; i++) ell(48 + i * 2.45, 33 + noise(i * 0.5, 2) * 4, 2.6, 2 + hash(i, 6) * 1.6, FROST);
      }, "#5878a8");
    });
    still("tufts", () => {
      for (const q of [[26, 34, 1], [38, 41, 0], [133, 38, 1], [141, 31, 0]]) {
        part(() => {
          for (let k = -4; k <= 4; k++) curve([[q[0] + k, q[1]], [q[0] + k * 1.8, q[1] - 7 - hash(k, q[0]) * 5], [q[0] + k * 2.8, q[1] - 9 - hash(q[0], k) * 6]], k % 2 ? "#8a9c6c" : q[2] ? "#c8b478" : "#6a7c58", 1);
        }, "#2c2440");
        ell(q[0] - 6, q[1] - 10, 1.2, 1.2, "#ffffff"); ell(q[0] + 7, q[1] - 12, 1.2, 1.2, "#ffffff");
      }
    });
    const sweep = (f * 4) % 192 - 20;
    for (let y = 36; y < 140; y++) {
      for (let x = 48; x < 118; x++) {
        const i = y * N + x, c = main[i], d = x * 0.6 + y - sweep;
        if (d > 0 && d < 13 && (c >> 16 & 255) > 190) main[i] = mix(c, C("#ffffff"), d > 4 && d < 9 ? 0.75 : 0.4);
      }
    }
    twinkle(f, 0, 54, 34, 7, "#a8e4ff");
    twinkle(f, 12, 108, 36, 6, "#a8e4ff");
    twinkle(f, 22, 80, 66, 8, "#a8e4ff");
    twinkle(f, 32, 32, 31, 5, "#a8e4ff");
    twinkle(f, 40, 136, 34, 5, "#a8e4ff");
    twinkle(f, 6, 93, 100, 5, "#a8e4ff");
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
return permafrost_ice_wedge_hi;
},
function(){
const bg_patagonia_granite_spires_hi = (() => {
  // 朝焼けに赤く燃える鋭い花崗岩三峰景　12fps・48コマ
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

  const SKY = M("15143a 222058 383076 5a3c88 8a4a8c bc5e84 e87c72 ffa66c ffd088", T.flat);
  const LIT = M("5a1830 86222e b23428 d85028 f07a34 ffa64a ffd070", T.stone);
  const SHADE = M("241030 381438 521a40 6e2440 8a3040 a64440", T.stone);
  const WATER = M("0c1030 141c48 1e2c62 2c4280 3e5c9c", T.flat);
  const RIDGE = M("0c0a22 161230 221a42 302452 403062", T.stone);
  const CLOUD = M("8a4a80 c8688a f8908c ffbc9a ffe4c0", T.soft);
  const HOR = 98;
  function inside(x, y) {
    const cx = Math.max(22, Math.min(141, x)), cy = Math.max(22, Math.min(141, y));
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 144;
  }
  function spire(peak, left, right, spine, seed) {
    part(() => {
      poly(left.concat([peak], right), LIT, 0.58, -0.45, -0.55, 1);
      poly([peak].concat(right, spine.slice().reverse()), SHADE, 0.55, -0.1, -0.5, 1);
      path([peak].concat(spine), "#ffd070", 1);
      path([left[left.length - 1], peak], "#ffd070", 1);
      for (let i = 0; i < 9; i++) {
        const x = peak[0] - 12 + hash(i, seed) * 24, y = peak[1] + 12 + hash(seed, i) * 46;
        const c = main[0];
        curve([[x, y], [x - 1 + hash(i, 2) * 3, y + 6], [x - 2 + hash(i, 3) * 4, y + 9 + hash(i, 4) * 9]], x < spine[1][0] ? "#8a222c" : "#2e1036", 1);
        if (x < spine[1][0]) line(x + 1, y + 1, x + 1, y + 6, "#ffa64a", 1);
      }
      for (let i = 0; i < 5; i++) {
        const x = peak[0] - 9 + hash(i, seed + 3) * 18, y = peak[1] + 34 + hash(seed + 5, i) * 28;
        poly([[x - 5, y + 2], [x, y - 1], [x + 6, y], [x + 1, y + 2]], x < spine[1][0] ? "#ffd8c0" : "#8a6a98");
      }
    }, "#2a0c28");
  }
  function scene(f, a) {
    still("sky", () => {
      for (let y = 10; y <= HOR; y++) for (let x = 10; x <= 153; x++) {
        if (!inside(x, y)) continue;
        const u = (y - 10) / (HOR - 10);
        paint(x, y, SKY, Math.pow(u, 1.25) + (noise(x * 0.04, y * 0.16) - 0.5) * 0.12);
      }
      for (let i = 0; i < 34; i++) {
        const x = 16 + hash(i, 1) * 132, y = 14 + hash(i, 2) * 28;
        if (inside(x, y)) px(x, y, i % 4 ? "#b8b0e8" : "#ffffff");
      }
    });
    twinkle(f, 3, 26, 24, 4, "#c8c0ff");
    twinkle(f, 27, 142, 30, 4, "#c8c0ff");
    still("peaks", () => {
      part(() => poly([[10, 84], [22, 68], [30, 74], [40, 62], [52, 82], [70, 70], [96, 82], [112, 66], [126, 76], [138, 60], [153, 74], [153, HOR], [10, HOR]], M("4a2460 5e2e6a 743a74 8e4878", T.stone), 0.55, -0.3, -0.5, 1), "");
      spire([48, 42], [[20, HOR], [30, 82], [32, 70], [39, 64], [42, 50]], [[53, 50], [55, 62], [63, 70], [66, 84], [78, HOR]], [[50, 58], [46, 72], [54, 84], [52, HOR]], 3);
      spire([116, 34], [[86, HOR], [96, 80], [98, 66], [104, 60], [107, 40]], [[120, 40], [123, 52], [130, 58], [132, 76], [146, HOR]], [[118, 52], [113, 68], [121, 82], [118, HOR]], 11);
      spire([82, 20], [[50, HOR], [61, 78], [62, 62], [70, 56], [72, 36], [77, 24]], [[88, 26], [91, 44], [98, 52], [100, 72], [114, HOR]], [[84, 40], [79, 58], [88, 72], [85, HOR]], 7);
      part(() => poly([[10, 92], [20, 88], [30, 93], [42, 90], [58, 96], [76, 93], [96, 97], [114, 91], [128, 94], [140, 87], [153, 91], [153, HOR + 1], [10, HOR + 1]], RIDGE, 0.5, -0.3, -0.6, 1), "");
    });
    for (let k = 0; k < 5; k++) {
      const u = ((f / 48) + k * 0.2 + (k % 2) * 0.07) % 1;
      const x = 14 + u * 136, y = [43, 56, 34, 62, 50][k];
      const s = Math.sin(u * Math.PI);
      if (s < 0.12) continue;
      ell(x, y, 15 * s + 2, 2.4 * s + 0.6, CLOUD);
      ell(x + 7 * s, y - 2, 7 * s, 2.2 * s, CLOUD);
      ell(x - 9 * s, y + 2, 9 * s, 1.4 * s, CLOUD);
    }
    for (let y = HOR + 1; y <= 153; y++) {
      const d = y - HOR, shift = Math.round(Math.sin(d * 0.75 - a * 2) * (0.6 + d * 0.055) + Math.sin(d * 0.31 + a) * 1.2);
      for (let x = 10; x <= 153; x++) {
        if (!inside(x, y)) continue;
        const sx = Math.max(10, Math.min(153, x + shift)), sy = Math.round(HOR - d * 1.45);
        const src = sy >= 10 ? main[sy * N + sx] : 0;
        let c = tone(WATER, 0.55 - d * 0.009, x, y);
        if (src) c = mix(c, src, Math.max(0.2, 0.68 - d * 0.009));
        const g = noise(x * 0.07 + Math.sin(a) * 2, y * 0.9 - Math.cos(a) * 1.5);
        if (g > 0.74) c = mix(c, C(d < 24 ? "#ffa66c" : "#6e8cd0"), 0.55);
        if (d < 2) c = C("#0c0a22");
        main[y * N + x] = c;
      }
    }
    for (let k = 0; k < 6; k++) {
      const x = 34 + k * 19 + Math.sin(a + k) * 6, y = HOR + 8 + (k * 13) % 36, w = 4 + 3 * Math.sin(a * 2 + k * 2);
      line(x - w, y, x + w, y, "#ffd8b0", 1);
    }
    still("frame", () => {
      for (let y = 10; y <= 153; y++) for (let x = 10; x <= 153; x++) {
        if (inside(x, y) && (!inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y - 2) || !inside(x, y + 2))) px(x, y, K);
      }
    });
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
return bg_patagonia_granite_spires_hi;
},
function(){
const ui_fishing_tension_arc_hi = (() => {
  // 糸の張り具合を示す釣り張力アーチUI　12fps・48コマ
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

  const STEEL = M("34344e 55587a 8488a8 b8bcd4 e6e8f6 ffffff", T.brush, 1);
  const GOLD = M("6a3c14 a86c1e dca238 ffd766 fff4b8", T.brush, 1);
  const GREEN = M("14603a 1e8c44 36ba48 66dc54 b0f678");
  const LIME = M("4a7a1c 72a820 a4d028 d0ee3c f0ff80");
  const YEL = M("9a6410 cc9214 f2c020 ffe23c fff690");
  const ORA = M("8a3410 bc5414 e87a1c ffa034 ffc86c");
  const RED = M("6c1030 9c1832 cc2a34 f04a40 ff8a70");
  const WATER = M("10306a 1a4a94 2470bc 38a0dc 70d0f0 c0f4ff", T.soft);
  const FISH = M("7a88b0 aab8d8 d4def0 f0f6ff ffffff", T.soft, 1);
  const CX = 82, CY = 100;
  const pol = (r, d) => [CX + Math.cos(d * Math.PI / 180) * r, CY + Math.sin(d * Math.PI / 180) * r];
  function band(r0, r1, d0, d1, m) {
    const p = [];
    for (let d = d0; d <= d1 + 0.01; d += (d1 - d0) / 6) p.push(pol(r1, d));
    for (let d = d1; d >= d0 - 0.01; d -= (d1 - d0) / 6) p.push(pol(r0, d));
    poly(p, m, 0.6, -0.15, -0.3, 2);
  }
  function scene(f, a) {
    still("gauge", () => {
      part(() => band(39, 72, 172, 368, STEEL), K);
      part(() => {
        const seg = [RED, ORA, YEL, LIME, GREEN, GREEN, LIME, YEL, ORA, RED];
        for (let i = 0; i < 10; i++) band(46, 68, 180 + i * 18, 180 + i * 18 + 18, seg[i]);
        for (let i = 1; i < 10; i++) path([pol(46, 180 + i * 18), pol(68, 180 + i * 18)], "#2a1c3a", 2);
        for (let d = 183; d < 358; d += 1) {
          const q = pol(65, d), r = pol(63.6, d);
          if (d % 18 > 3 && d % 18 < 15) { px(q[0], q[1], "#ffffff"); if (d < 260) px(r[0], r[1], "#ffffff"); }
        }
      }, "#1c1230");
      for (let i = 0; i <= 20; i++) {
        const d = 180 + i * 9;
        path([pol(69.5, d), pol(i % 5 ? 70 : 71, d)], i % 5 ? "#55587a" : "#24162a", 2);
      }
      for (const d of [174, 366]) { const q = pol(57, d); part(() => ell(q[0], q[1] + 3, 7, 7, GOLD), "#4a2410", true); }
    });
    still("pond", () => {
      part(() => ell(CX, 134, 66, 18, STEEL), K);
      part(() => ell(CX, 133, 60, 14, WATER), "#0c1c48");
    });
    const swing = Math.sin(a) * 24 + Math.sin(a * 6) * 5 * (0.4 + 0.6 * Math.cos(a));
    const deg = 270 + swing;
    const tip = pol(56, deg);
    const fx = tip[0], lx = CX + (fx - CX) * 0.95;
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, rx = 5 + u * 30, ry = 2 + u * 8;
      for (let t = 0; t < 120; t++) {
        const an = t / 120 * 6.2832, x = lx + Math.cos(an) * rx, y = 134 + Math.sin(an) * ry;
        const ex = (x - CX) / 58, ey = (y - 133) / 13;
        if (ex * ex + ey * ey < 1 && (u < 0.65 || t % 6 < 3)) px(x, y, u < 0.4 ? "#c0f4ff" : "#70d0f0");
      }
    }
    path([[fx, tip[1] + 10], [fx + Math.sin(a * 3) * 3, 114], [lx, 130]], "#e8f4ff", 1);
    part(() => { ell(lx, 130, 5, 5, M("9a1830 d8303c ff6a52 ffa080")); ell(lx, 133, 5, 3, FISH); line(lx, 122, lx, 125, "#ffe45c", 2); }, "#1c1230");
    part(() => {
      const u = [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)], v = [-u[1], u[0]];
      const at = (r, s) => [CX + u[0] * r + v[0] * s, CY + u[1] * r + v[1] * s];
      poly([at(-8, -5), at(44, -1.4), at(44, 1.4), at(-8, 5)], GOLD, 0.62, -0.4, -0.4, 1);
    }, "#3c2010", true);
    part(() => {
      const wig = Math.sin(a * 8) * 0.22;
      const an = deg * Math.PI / 180 + Math.sin(a * 6) * 0.08, c = Math.cos(an), s = Math.sin(an);
      const at = (l, w) => [tip[0] + c * l - s * w, tip[1] + s * l + c * w];
      poly([at(-9, 0), at(-18, -10 + wig * 16), at(-15, wig * 8), at(-18, 10 + wig * 16)], FISH, 0.45, -0.3, -0.3, 1);
      poly([at(1, -7), at(-6, -13), at(-7, -6)], FISH, 0.4);
      poly([at(1, 7), at(-5, 12), at(-7, 6)], FISH, 0.35);
      poly(spline([at(17, 0), at(10, -6), at(0, -8.5), at(-9, -3), at(-11, 0), at(-9, 3), at(0, 8.5), at(10, 6), at(17, 0)], 5), FISH, 0.68, -0.45, -0.5, 2);
      const g = at(5, 0); curve([at(6, -6), at(3, 0), at(6, 6)], "#8a98c0", 1);
      const e = at(10, -2.5); ell(e[0], e[1], 2, 2, K); px(e[0] - 1, e[1] - 1, "#ffffff");
      for (let k = 0; k < 3; k++) for (let j = -1; j <= 1; j++) { const q = at(-1 - k * 3, j * 3.5 + (k % 2) * 1.5); px(q[0], q[1], "#8a98c0"); }
    }, "#1c1c4a", true);
    part(() => { ell(CX, CY, 13, 13, GOLD); ell(CX, CY, 8, 8, STEEL); }, "#3c2010", true);
    for (let k = 0; k < 3; k++) {
      const an = a * 2 + k * 2.094;
      line(CX, CY, CX + Math.cos(an) * 7, CY + Math.sin(an) * 7, "#55587a", 2);
    }
    ell(CX, CY, 2.5, 2.5, "#24162a"); px(CX - 1, CY - 1, "#ffffff");
    if (Math.abs(swing) < 9) { twinkle(f, f - 4, CX - 27, 56, 5, "#b0f678"); }
    twinkle(f, 14, 128, 58, 5);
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
return ui_fishing_tension_arc_hi;
}
]);
