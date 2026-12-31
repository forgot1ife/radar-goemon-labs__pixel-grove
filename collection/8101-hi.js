window.pixelBatch("8101-hi",[
function(){
const bg_poppy_meadow_stone_wall_hi = (() => {
  // 赤いヒナゲシが一面に揺れる丘の景　12fps・36コマ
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
  const inFrame = (x, y) => {
    const dx = Math.max(0, 25 - x, x - 138), dy = Math.max(0, 28 - y, y - 135);
    return dx * dx + dy * dy <= 256;
  };
  const sky = R("#3d7fd0 #56a0e6 #7cbcf0 #a8d8f6 #d2eefa #f2f8ee");
  const cloud = R("#a9c6e6 #cfe0f2 #eef5fb #ffffff");
  const hillFar = M("#4f7a6a #6a9a72 #8cb87a #b4d086", "soft");
  const hillMid = M("#2f5b36 #467a3a #679a42 #92b84e", "speck");
  const field = M("#1f4426 #2f602c #48802f #6b9e38", "fur");
  const stones = [M("#5c5360 #7e7480 #a0968f #c4bba8 #e2dac4", "stone"), M("#5a4c4a #7d6a5e #a18a74 #c2aa8a #dfcaa4", "stone"), M("#4c5260 #6b7380 #8d959c #b2b8b6 #d6d9ce", "stone")];
  const back = layer(() => {
    area(8, 12, 155, 151, (x, y) => inFrame(x, y) ? sky[clamp(Math.floor((y - 12) / 62 * (sky.length - 1) + BAYER[(y & 3) * 4 + (x & 3)] / 16), 0, sky.length - 1)] : 0);
    for (const [cx, cy, s] of [[44, 34, 1], [116, 28, 0.8], [92, 46, 0.5]]) {
      area(cx - 30 * s, cy - 16 * s, cx + 30 * s, cy + 8 * s, (x, y) => {
        const b = [[0, 0, 13], [-13, 3, 9], [13, 3, 10], [5, -5, 9], [-22, 5, 6], [22, 5, 6]];
        let best = -1;
        for (const [ox, oy, r] of b) {
          const u = (x - cx - ox * s) / (r * s), v = (y - cy - oy * s) / (r * s);
          if (u * u + v * v <= 1) best = Math.max(best, 0.66 - v * 0.42 - u * 0.12);
        }
        if (best < 0 || y > cy + 7 * s) return 0;
        return cloud[clamp(Math.floor(best * 6 + BAYER[(y & 3) * 4 + (x & 3)] / 20), 0, cloud.length - 1)];
      });
    }
    area(8, 56, 155, 100, (x, y) => inFrame(x, y) && y > 68 - 9 * Math.sin(x / 26 + 0.4) - 3 * noise(x / 9, 1) ? tone(hillFar, 0.75 - (y - 62) / 60, x, y) : 0);
    area(8, 66, 155, 112, (x, y) => inFrame(x, y) && y > 82 + 8 * Math.sin(x / 31 + 1.2) - 2 * noise(x / 4, 3) ? tone(hillMid, 0.75 - (y - 76) / 60, x, y) : 0);
    // 遠くの花は小さな点で
    for (let i = 0; i < 230; i++) {
      const x = 12 + Math.floor(hash(i, 1) * 140), y = 80 + Math.floor(hash(i, 2) * 26);
      if (y > 85 + 8 * Math.sin(x / 31 + 1.2)) { px(x, y, hash(i, 3) > 0.5 ? "#e8362c" : "#c4202a"); if (i % 3 === 0) px(x + 1, y, "#ff6a48"); }
    }
    // 一本の丘の木
    tube([[122, 82], [123, 70]], 2.4, 1.4, M("#3a2420 #5e3c2a #86583a", "woodV"));
    const leaf = M("#1d4230 #2e6036 #4b8238 #77a840 #a6c852", "speck");
    for (const [x, y, r] of [[122, 63, 10], [113, 68, 7], [131, 68, 7], [118, 57, 6], [129, 59, 6]]) ell(x, y, r, r * 0.85, leaf);
  }, "#27405f");
  const wall = layer(() => {
    const rows = [[98, 10], [108, 11]];
    rows.forEach(([top, hgt], row) => {
      let x = 6 - row * 7, i = 0;
      while (x < 158) {
        const w = 12 + Math.floor(hash(i, row + 9) * 10);
        const m = stones[(i + row * 2) % 3];
        area(x, top - 2, x + w, top + hgt, (ix, iy) => {
          if (!inFrame(ix, iy)) return 0;
          const u = (ix - x - w / 2) / (w / 2), v = (iy - top - hgt / 2) / (hgt / 2);
          const d = u * u * u * u + v * v * v * v;
          if (d > 1.05) return 0;
          if (d > 0.82) return m.r[v + u > 0 ? 0 : 2];
          return tone(m, 0.62 - v * 0.3 - u * 0.14, ix, iy);
        });
        x += w + 1; i++;
      }
    });
    // 苔
    for (let i = 0; i < 90; i++) {
      const x = 12 + Math.floor(hash(i, 21) * 140), y = 97 + Math.floor(hash(i, 22) * 4);
      rect(x, y, 2, 1, hash(i, 23) > 0.5 ? "#7f9a3a" : "#5c7a2e");
    }
  }, "#2c2430");
  const ground = layer(() => {
    area(8, 112, 155, 151, (x, y) => inFrame(x, y) && y > 118 - 3 * noise(x / 3, 8) ? tone(field, 0.75 - (y - 114) / 55, x, y) : 0);
  }, "#16301c");
  const petal = [M("#7a0c24 #b0121e #dd2620 #f94a2a #ff8450", "soft"), M("#6a0a2a #9c1024 #c81c24 #ea3428 #ff6438", "soft")];
  function bloomSprite(rx, v) {
    return layer(() => {
      const m = petal[v], ry = rx * 0.72;
      ell(82 - rx * 0.42, 82 - ry * 0.3, rx * 0.66, ry * 0.82, m, -0.35);
      ell(82 + rx * 0.42, 82 - ry * 0.3, rx * 0.66, ry * 0.82, m, 0.35);
      ell(82, 82 + ry * 0.26, rx * 0.95, ry * 0.66, m);
      if (rx >= 5) {
        arc(82, 82 + ry * 0.2, rx * 0.8, ry * 0.45, 0.2, Math.PI - 0.2, m.r[2]);
        ell(82, 82 - ry * 0.12, rx * 0.3, ry * 0.28, "#2c1430");
        px(82 - 1, 82 - ry * 0.3, "#e8d070"); px(82 + 1, 82 - ry * 0.05, "#c8a850");
      } else px(82, 82, "#2c1430");
    }, "#4a0a1c");
  }
  const blooms = [bloomSprite(3, 0), bloomSprite(4, 1), bloomSprite(6, 0), bloomSprite(8, 1), bloomSprite(10, 0)];
  const flowers = [];
  for (let row = 0; row < 5; row++) {
    const y = 117 + row * 7, gap = 10 + row * 3;
    for (let i = 0; i * gap < 150; i++) {
      const x = 12 + i * gap + hash(i, row + 40) * gap * 0.8 + (row & 1) * 4;
      const fy = y + hash(i, row + 50) * 6 - 3;
      if (x < 148 && x > 16) flowers.push({ x, y: fy, size: clamp(row + (hash(i, row) > 0.6 ? 0 : -1), 0, 4), ph: x / 20 + row * 0.7 });
    }
  }
  function render(f) {
    stamp(back); stamp(wall); stamp(ground);
    for (const q of flowers) {
      const sway = wave(f, -q.ph) * (2 + q.size * 0.7);
      const x = q.x + sway, y = q.y - Math.abs(sway) * 0.25;
      if (q.size > 1) {
        const bottom = Math.min(q.y + 10 + q.size, 148);
        path(bez([q.x, bottom], [q.x, bottom - 4], [x - sway * 0.4, y + 6], [x, y + 2], 5), "#86b43e");
        if (q.size > 2) line(q.x, bottom - 3, q.x + 4, bottom - 7, "#5c8c32", 2);
      }
      if (inFrame(x - 9, y) && inFrame(x + 9, y)) stamp(blooms[q.size], x - 82, y - 82);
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
return bg_poppy_meadow_stone_wall_hi;
},
function(){
const owl_facial_feathers_hi = (() => {
  // 音を集めるフクロウの顔盤羽　12fps・24コマ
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
  const ruffOut = M("#2a1620 #4a2a22 #704328 #98643a #c08a52", "speck");
  const ruffMid = M("#7a5034 #a87a4e #cfa672 #e8caa0 #f8e6c4", "soft");
  const face = M("#b08a6e #d0ac88 #e8cda8 #f8e6c6 #fff6e2", "soft");
  const iris = M("#8a3c08 #c86a0a #f09c10 #ffc828 #ffe660", "soft", 0.5);
  const beakM = M("#4a2c20 #8a5c30 #c4924a #e8c070", "soft", 1);
  const CX = 82, CY = 82;
  // 同心円に並ぶ羽を一枚ずつ重ねる
  function ringFeathers(rad, count, len, wid, m, grow, off) {
    for (let i = 0; i < count; i++) {
      const a = (i + off) / count * TAU - Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      const r = rad + grow(a) + (hash(i, rad) - 0.5) * 3;
      const bx = CX + c * (r - len), by = CY + s * (r - len) * 0.98;
      const tx = CX + c * r, ty = CY + s * r * 0.98;
      const nx = -s * wid, ny = c * wid;
      const mx = (bx + tx) / 2, my = (by + ty) / 2;
      const shade = 0.56 - s * 0.22 - c * 0.1 + (hash(i, rad + 3) - 0.5) * 0.26;
      poly([[bx - nx * 0.5, by - ny * 0.5], [mx - nx, my - ny], [tx, ty], [mx + nx, my + ny], [bx + nx * 0.5, by + ny * 0.5]], m, shade, 1);
      line(bx, by, tx - c * 2, ty - s * 2, m.r[1]);
    }
  }
  const eyeBase = layer(() => {
    for (const s of [-1, 1]) {
      const x = CX + s * 27, y = CY - 6;
      ell(x, y, 19, 19, "#3a1c18");
      ell(x, y, 16, 16, iris);
      for (let i = 0; i < 26; i++) {
        const a = i / 26 * TAU;
        line(x + Math.cos(a) * 10, y + Math.sin(a) * 10, x + Math.cos(a) * 15, y + Math.sin(a) * 15, i % 2 ? "#c87a0c" : "#ffd838");
      }
      ell(x, y, 9, 9, "#1a0c18");
      arc(x, y, 12, 12, 0.3, 1.7, "#fff08a", 2);
      ell(x - 4, y - 5, 4, 4, "#ffffff");
      rect(x + 4, y + 3, 2, 2, "#cfe8ff");
    }
  }, "#28101c", 2);
  function render(f) {
    const beat = Math.max(0, wave(f, 0)) ;
    const grow = a => beat * 4 * (0.6 + 0.4 * Math.sin(a * 3 + f / PERIOD * TAU * 2));
    part(() => {
      ringFeathers(65, 44, 24, 7, ruffOut, grow, 0);
      ringFeathers(59, 40, 22, 6, ruffOut, grow, 0.5);
    }, "#24101a");
    part(() => ringFeathers(53, 46, 15, 4.2, ruffMid, a => beat * 3, 0.2), "#4a281e");
    part(() => {
      for (const s of [-1, 1]) {
        const ex = CX + s * 24;
        ell(ex, CY - 2, 29, 37, face, s * 0.22);
        for (let ring = 0; ring < 3; ring++) {
          const rr = 21 + ring * 6 + beat * 1.5;
          for (let i = 0; i < 30; i++) {
            const a = (i + ring * 0.5) / 30 * TAU;
            const x = ex + Math.cos(a) * rr, y = CY - 5 + Math.sin(a) * rr * 1.06;
            if ((x - CX) * s > 2 && Math.hypot(x - CX, y - CY) < 49) line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, ring === 2 ? "#a87450" : "#d4ac84");
          }
        }
      }
    }, "#8a5a3c");
    // 額から鼻筋の焦げ茶の羽
    part(() => {
      poly([[CX - 13, 30], [CX + 13, 30], [CX + 5, 52], [CX + 2, 80], [CX - 2, 80], [CX - 5, 52]], ruffOut, 0.55, 2);
      for (let i = 0; i < 6; i++) { line(CX - 8 + i, 34 + i * 6, CX - 3, 42 + i * 6, "#e8caa0"); line(CX + 8 - i, 34 + i * 6, CX + 3, 42 + i * 6, "#c08a52"); }
    }, "#3a1c1c");
    stamp(eyeBase);
    // まばたき
    const lid = pulse(f, 16, 18, 19, 21);
    for (const s of [-1, 1]) {
      const x = CX + s * 27, y = CY - 6;
      if (lid > 0) area(x - 17, y - 17, x + 17, y + 17, (px1, py1) => {
        const d = Math.hypot(px1 - x, py1 - y), edge = y - 17 + lid * 33 + Math.pow((px1 - x) / 9, 2);
        return d <= 16.3 && py1 < edge ? (py1 > edge - 2 ? C("#6a3c28") : tone(face, 0.55 - (py1 - y) / 50, px1, py1)) : 0;
      });
      part(() => tube(bez([x + s * 20, y - 21 - beat * 3], [x + s * 6, y - 24], [x - s * 8, y - 20], [x - s * 19, y - 8], 8), 3.2, 1.4, ruffOut), "#2a1218");
    }
    part(() => {
      poly([[CX - 8, 86], [CX - 3, 81], [CX + 3, 81], [CX + 8, 86], [CX + 4, 100], [CX, 108], [CX - 4, 100]], beakM, 0.62, 2);
      line(CX - 2, 85, CX - 1, 101, "#ffe4a0", 2);
      px(CX - 4, 88, "#3a1c18"); px(CX + 4, 88, "#3a1c18");
    }, "#2a1218");
    // 音の波
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
      const u = ((f / PERIOD * 2 + k / 2) % 1);
      if (u < 0.85) arc(CX, CY + 2, 73 - u * 5, 73 - u * 5, s < 0 ? Math.PI - 0.22 + u * 0.1 : -0.22 + u * 0.1, s < 0 ? Math.PI + 0.22 - u * 0.1 : 0.22 - u * 0.1, k ? "#7ac8f0" : "#3c8ed8", 2);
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
return owl_facial_feathers_hi;
},
function(){
const swimming_lane_buoy_line_hi = (() => {
  // プールを仕切る赤白青の波消し浮き線　12fps・24コマ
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
  const water = R("#10508e #1872b4 #2494ce #3cb4e0 #68d2ec #a8ecf6");
  const floats = [M("#6a0a24 #a4122c #da2430 #fa5040 #ff9a7c", "soft", 1), M("#8a94b4 #b8c2da #dce4f0 #f4f8fc #ffffff", "soft", 1), M("#101c6a #1a34a4 #2456d8 #4a86f4 #98c4ff", "soft", 1)];
  const steel = M("#3c4458 #68748c #98a4b8 #ccd4e0 #f4f8fc", "brush", 1);
  const P0 = [20, 108], P1 = [142, 56];
  const at = u => [P0[0] + (P1[0] - P0[0]) * u, P0[1] + (P1[1] - P0[1]) * u];
  const dir = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]);
  function render(f) {
    // 水面の帯
    part(() => {
      area(16, 24, 147, 148, (x, y) => {
        const ly = P0[1] + (x - P0[0]) * (P1[1] - P0[1]) / (P1[0] - P0[0]);
        const d = y - ly;
        const wobble = Math.sin(x / 11 + f / PERIOD * TAU) * 2.5 + Math.sin(x / 5.5 - f / PERIOD * TAU) * 1;
        if (x < 16 || x > 147 || d < -26 + wobble || d > 32 + wobble) return 0;
        const w = Math.sin((x * 0.21 + y * 0.52) + Math.sin(y / 7 - f / PERIOD * TAU) * 2 - f / PERIOD * TAU * 2);
        let t = 0.62 - (d + 26) / 120 + (w > 0.86 ? 0.3 : w > 0.55 ? 0.1 : w < -0.8 ? -0.12 : 0);
        if (d < -23 + wobble) t = 0.95;
        if (d > 7 && d < 18 && Math.sin(x / 3 + y / 2 + f / PERIOD * TAU) > -0.4) t -= 0.24;
        return water[clamp(Math.floor(t * (water.length - 1) + BAYER[(y & 3) * 4 + (x & 3)] / 16), 0, water.length - 1)];
      });
    }, "#0c2c58");
    line(P0[0], P0[1], P1[0], P1[1], "#20304c", 3);
    line(P0[0], P0[1] - 1, P1[0], P1[1] - 1, "#ccd4e0");
    // 回る円盤フロート（奥から手前へ）
    for (let i = 8; i >= 0; i--) {
      const u = 0.06 + i * 0.11;
      const c = at(u), bob = Math.sin(f / PERIOD * TAU - i * 0.8) * 3;
      const rad = 16 - i * 0.7, m = floats[[0, 1, 2][i % 3]];
      const cx = c[0], cy = c[1] + bob;
      part(() => {
        const ax = Math.cos(dir), ay = Math.sin(dir);
        for (let k = -3; k <= 3; k++) ell(cx + ax * k * 1.15, cy + ay * k * 1.15, rad * 0.42, rad, m, dir);
        ell(cx - ax * 4, cy - ay * 4, rad * 0.4, rad * 0.96, m, dir);
        // 羽根の溝が回る
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * TAU + f / PERIOD * TAU * (i % 2 ? 1 : -1) * 0.5 * 2;
          const lx = Math.cos(a) * rad * 0.34, ly = Math.sin(a) * rad * 0.84;
          const ox = cx - ax * 4 + lx * ax - ly * ay, oy = cy - ay * 4 + lx * ay + ly * ax;
          line(cx - ax * 4 + (ox - cx + ax * 4) * 0.45, cy - ay * 4 + (oy - cy + ay * 4) * 0.45, ox, oy, m.r[k < 1 ? 6 : 1], 2);
        }
        ell(cx - ax * 4, cy - ay * 4, rad * 0.14, rad * 0.3, steel, dir);
      }, "#1c1430");
      line(cx - rad * 0.3, cy - rad * 0.82, cx + rad * 0.1, cy - rad * 0.88, "#ffffff", 2);
      // 水しぶき
      const s = (f + i * 5) % 12;
      if (s < 7) {
        const sx = cx + (i % 2 ? 9 : -9), sy = cy + rad * 0.82;
        ell(sx - s * 1.6, sy - s * 2 + s * s * 0.25, 1.4, 1.4, "#e8fcff");
        px(sx + s * 1.5, sy - s * 1.5 + s * s * 0.2, "#ffffff");
        if (s > 1) glint(sx + 2, sy - s * 2.6, s < 4 ? 3 : 1, "#a8ecf6");
      }
      arc(cx, cy + rad * 0.78, rad * 0.8, 3.5, 0.15, Math.PI - 0.15, "#d4f6fc", 2);
    }
    for (const [p, s] of [[P0, -1], [P1, 1]]) part(() => {
      ell(p[0] + s * 1, p[1], 3.5, 6, steel, dir);
      arc(p[0] + s * 4, p[1] - 1, 3, 3, 0, TAU, "#98a4b8", 2);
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
return swimming_lane_buoy_line_hi;
},
function(){
const moroccan_babouche_slippers_hi = (() => {
  // 尖ったつま先の鮮やかな黄革バブーシュ　12fps・36コマ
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
  const yellow = M("#7a3404 #b25e06 #e08a0a #f8b414 #ffd434 #ffec80", "leather", 0.6);
  const inner = M("#4a1c10 #78301a #a44a24 #c86c34 #e0904c", "leather");
  const sole = M("#3a2014 #5e3a20 #8a5c30 #b08048", "leather");
  const stitch = ["#8a4c08", "#fff6b0"];
  function slipper(ox, oy, s) {
    return layer(() => {
      const P = pts => pts.map(p => [ox + p[0] * s, oy + p[1] * s]);
      const outline = P([[-62, 14], [-52, 2], [-30, -8], [-4, -16], [18, -12], [40, -6], [56, -8], [68, -18], [66, -2], [52, 10], [28, 20], [-4, 24], [-34, 26], [-56, 24]]);
      // 底
      poly(outline.map(p => [p[0] + 1, p[1] + 5 * s]), sole, 0.45, 1);
      poly(outline, yellow, 0.62, 3);
      ell(ox + 16 * s, oy + 2 * s, 34 * s, 13 * s, yellow, 0.06);
      // 履き口と折った踵
      ell(ox - 24 * s, oy + 3 * s, 31 * s, 13 * s, "#8a4404", -0.14);
      ell(ox - 24 * s, oy + 4 * s, 28 * s, 10.5 * s, inner, -0.14);
      ell(ox - 14 * s, oy + 3 * s, 14 * s, 6 * s, M("#6a2c14 #8a421c #b06228 #d08a44", "weave"), -0.14);
      tube(P(bez([-55, 9], [-44, 20], [-20, 18], [2, 12], 10).map(p => p)), 5 * s, 3.5 * s, yellow);
      arc(ox - 24 * s, oy + 2 * s, 30 * s, 13 * s, Math.PI * 1.02, Math.PI * 1.9, "#ffec80", 2);
      // 金糸の刺繍
      const vamp = bez([-2, -9], [16, 2], [16, 10], [4, 17], 14);
      path(P(vamp), stitch[0], 4); path(P(vamp), "#ffe890", 2);
      for (let i = 1; i < 14; i += 2) { const p = P([vamp[i]])[0]; rect(p[0] - 1, p[1] - 1, 2, 2, "#c8620a"); }
      for (const sign of [-1, 1]) {
        const curl = bez([14, 3], [30, 3 + sign * 16], [46, 3 + sign * 4], [34, 3 + sign * 3], 16);
        path(P(curl), stitch[0], 3); path(P(curl), stitch[1], 1);
      }
      path(P([[14, 3], [58, -4]]), stitch[0], 3); path(P([[14, 3], [58, -4]]), stitch[1]);
      for (let i = 0; i < 5; i++) { const p = P([[24 + i * 7, 2 - i * 1.3]])[0]; ell(p[0], p[1] - 4 * s, 1.6, 1.6, "#d8701a"); px(p[0], p[1] - 4 * s - 1, "#fff6b0"); ell(p[0] + 1, p[1] + 4 * s, 1.6, 1.6, "#1c7c6c"); }
      // 縁の縫い目
      const rim = bez([-52, 20], [-20, 26], [30, 20], [62, -6], 30);
      for (let i = 0; i < 30; i += 2) { const p = P([rim[i]])[0]; rect(p[0], p[1], 2, 1, "#fff0a0"); px(p[0], p[1] + 1, "#8a4404"); }
    }, "#3c1606", 2);
  }
  const rear = slipper(86, 54, 0.95), front = slipper(78, 108, 1.06);
  const sparks = [[84, 108], [106, 99], [126, 105], [101, 57], [128, 45], [72, 120]];
  function render(f) {
    const h1 = Math.max(0, wave(f, 0)) * 6, h2 = Math.max(0, wave(f, Math.PI)) * 6;
    ell(88, 80 - 0, 44 - h1, 3, "#c9c2cf");
    ell(80, 140, 56 - h2 * 1.5, 4, "#c9c2cf");
    rotate(rear, 30, 60, -h1 * 0.012, 0, -h1);
    rotate(front, 20, 122, -h2 * 0.012, 0, -h2);
    sparks.forEach((p, i) => {
      const t = (f - i * 6 + PERIOD) % PERIOD;
      const lift = p[1] < 80 ? h1 : h2;
      if (t < 8) glint(p[0], p[1] - lift - 2, [1, 3, 5, 6, 5, 4, 2, 1][t]);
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
return moroccan_babouche_slippers_hi;
},
function(){
const ethiopian_jebena_coffee_hi = (() => {
  // 長い首の黒い土壺から注ぐ珈琲杯　12fps・36コマ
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
  const clay = M("#120c1a #221a2a #362c3c #54485a #847488 #c8bccc", "speck", 1.2);
  const china = M("#8e90b0 #b8bcd4 #dce0ec #f4f6fa #ffffff", "soft", 0.8);
  const coffee = M("#1c0a08 #3a160c #5e2a12 #8a4a1e #b87434", "glaze");
  const straw = M("#6a3c14 #9a6420 #c89234 #e8bc58 #fade88", "weave");
  const pot = layer(() => {
    // 持ち手
    tube(bez([44, 34], [8, 30], [8, 74], [30, 80], 16), 5, 5, clay);
    ell(56, 80, 32, 30, clay);
    // 細長い首
    tube([[53, 58], [52, 42], [50, 24]], 11, 7, clay);
    ell(49.5, 22, 10, 4.5, clay);
    ell(49.5, 20.5, 7, 2.4, "#0c0610");
    // 注ぎ口
    tube(bez([74, 70], [88, 62], [90, 48], [103, 46], 12), 8, 3.4, clay);
    ell(103, 46, 2.6, 3.4, "#0c0610", 0.4);
    // 装飾帯
    for (let i = 0; i < 19; i++) {
      const x = 27 + i * 3.2, y = 76 + Math.sin(i / 18 * Math.PI) * 9;
      poly([[x, y], [x + 2, y - 3], [x + 4, y], [x + 2, y + 3]], "#b0582c");
      px(x + 2, y - 1, "#f0a860");
    }
    path(bez([25, 72], [40, 83], [70, 83], [87, 72]), "#e8dcc0");
    path(bez([28, 83], [42, 94], [70, 94], [84, 83]), "#b0582c", 2);
    arc(56, 80, 25, 23, Math.PI * 1.05, Math.PI * 1.35, "#e4d8ec", 2);
    rect(38, 62, 3, 4, "#ffffff");
    line(46, 30, 47, 52, "#9c8ca4", 2);
  }, "#08040c", 2);
  const ring = layer(() => {
    ell(56, 114, 32, 10, straw);
    ell(56, 110, 21, 5.5, "#4a2810");
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * TAU, x = 56 + Math.cos(a) * 27, y = 114 + Math.sin(a) * 7.5;
      line(x - 2, y - 3, x + 2, y + 2, i % 4 === 0 ? "#b02c24" : i % 4 === 2 ? "#1e6a48" : "#7a4a14", 2);
    }
  }, "#3a2008");
  const saucer = layer(() => {
    ell(115, 138, 36, 10, china);
    ell(115, 137, 26, 6.5, "#b8bcd4");
    arc(115, 137, 31, 8, 0.15, Math.PI - 0.15, "#c8902c", 2);
  }, "#3a2c4a");
  const cup = layer(() => {
    poly([[93, 102], [137, 102], [134, 120], [128, 134], [120, 139], [110, 139], [102, 134], [96, 120]], china, 0.66, 3);
    ell(115, 102, 22, 7, china);
    arc(115, 117, 19, 6, 0.1, Math.PI - 0.1, "#c8902c", 2);
    for (let i = 0; i < 7; i++) { const x = 100 + i * 5, y = 124 + Math.sin(i / 6 * Math.PI) * 4; rect(x, y, 2, 2, i % 2 ? "#2456b0" : "#b02c24"); }
    line(101, 110, 104, 128, "#ffffff", 3);
  }, "#3a2c4a", 2);
  function render(f) {
    stamp(ring); stamp(pot); stamp(saucer); stamp(cup);
    part(() => {
      ell(115, 102, 19, 5.2, coffee);
      const r = (f % 9) / 9;
      arc(113, 102.5, 4 + r * 13, 1.2 + r * 3.4, 0, TAU, "#c8904c");
      ell(108, 101, 3, 1, "#f0d0a0");
    }, "#7a6c94");
    // 注がれる筋
    const stream = bez([104, 46], [112, 50], [113, 68], [113, 101], 24);
    for (let i = 0; i < 24; i++) {
      const a = stream[i], b = stream[i + 1];
      const x = Math.sin(i * 0.9 - f / PERIOD * TAU * 4) * (i / 40);
      line(a[0] + x, a[1], b[0] + x, b[1], "#4a1c0c", 3);
      if ((i - f % 6 + 36) % 6 < 2) line(a[0] + x - 1, a[1], b[0] + x - 1, b[1], "#d89850");
    }
    for (let k = 0; k < 3; k++) { const t = (f + k * 3) % 9; ell(113 + (k - 1) * (3 + t * 0.6), 100 - t * 1.6 + t * t * 0.14, 1.1, 1.1, "#c8884c"); }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = ((f / PERIOD + k / 3) % 1);
      const bx = [132, 144, 124][k], by = 92 - u * 52;
      for (let j = 0; j < 16; j++) {
        const x = bx + Math.sin(j / 4 + u * TAU) * 4, y = by + j - 8;
        const w = Math.round((1 - u) * 2.4 * Math.sin(j / 15 * Math.PI) + 0.6);
        if (y < 97 && !(u > 0.75 && j % 3 === 0)) { rect(x, y, w + 1, 1, "#b8c4e0"); rect(x, y, w, 1, "#ffffff"); }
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
return ethiopian_jebena_coffee_hi;
},
function(){
const tin_clown_unicycle_wire_hi = (() => {
  // 糸の上を一輪車で進むブリキ道化師　12fps・36コマ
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
  const red = M("#5a0a1c #94121e #d0241e #f4503a #ff9a78", "soft", 1);
  const gold = M("#7a4404 #b87408 #eca814 #ffd438 #fff28c", "soft", 1);
  const tin = M("#363c54 #646e8a #98a2ba #cad2e2 #f6f9ff", "brush", 1.4);
  const skin = M("#b86a54 #e0977a #f8c4a4 #ffe2cc", "soft", 0.6);
  const blue = M("#141c5c #223690 #3458c0 #6890e4", "soft", 1);
  const post = M("#4a2814 #7a4a24 #aa7238 #d49e58", "woodV");
  const poles = layer(() => {
    for (const x of [24, 139]) {
      tube([[x, 126], [x, 148]], 4, 4, post);
      ell(x, 125, 6, 4, gold);
      poly([[x - 9, 146], [x + 9, 146], [x + 11, 151], [x - 11, 151]], post, 0.5, 1);
    }
  });
  function render(f) {
    const move = wave(f, 0) * 14, tilt = wave(f, Math.PI / 2 + 0.3) * 0.13;
    const cx = 82 + move, wy = 112;
    stamp(poles);
    // 糸（車輪の重みで少したわむ）
    const wire = [[24, 127], [cx - 14, 132.5], [cx, 134], [cx + 14, 132.5], [139, 127]];
    path(wire, "#7a7894", 3); path(wire, "#ffffff", 1);
    const roll = move / 20;
    // 車輪
    part(() => {
      arc(cx, wy, 20, 20, 0, TAU, "#2a2436", 6);
      arc(cx, wy, 17, 17, 0, TAU, tin.r[6], 2);
      for (let i = 0; i < 10; i++) {
        const a = roll + i / 10 * TAU;
        line(cx, wy, cx + Math.cos(a) * 16, wy + Math.sin(a) * 16, i % 2 ? tin.r[4] : tin.r[7]);
      }
      arc(cx, wy, 21, 21, 3.6, 4.9, "#8c86a8", 2);
      ell(cx, wy, 4.5, 4.5, gold);
    });
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const T = (x, y) => [cx + x * ca - y * sa, wy + x * sa + y * ca];
    const E = (x, y, rx, ry, m, a) => { const p = T(x, y); ell(p[0], p[1], rx, ry, m, (a || 0) + tilt); };
    const U = (pts, r0, r1, m) => tube(pts.map(p => T(p[0], p[1])), r0, r1, m);
    const P = (pts, m, b, k) => poly(pts.map(p => T(p[0], p[1])), m, b, k);
    part(() => { U([[0, 0], [0, -30]], 2.4, 2.4, tin); P([[-10, -33], [10, -33], [6, -28], [-6, -28]], blue, 0.55, 1); });
    // 脚とペダル
    for (const s of [-1, 1]) part(() => {
      const a = roll + (s < 0 ? 0 : Math.PI);
      const fx = Math.cos(a) * 9, fy = Math.sin(a) * 9;
      line(...T(0, 0), ...T(fx, fy), "#646e8a", 2);
      U([[s * 6, -35], [s * 16, -20 + fy * 0.5], [fx + s * 4, fy - 4]], 4.6, 3.4, s < 0 ? red : gold);
      E(fx + s * 6, fy - 1, 7.5, 4, blue, s * 0.1);
      E(s * 16, -20 + fy * 0.5, 2.4, 2.4, tin);
    });
    // 胴体（半分ずつ色違いの衣装）
    part(() => {
      P([[0, -68], [-11, -62], [-14, -36], [0, -32]], red, 0.6, 2);
      P([[0, -68], [11, -62], [14, -36], [0, -32]], gold, 0.62, 2);
      for (let i = 0; i < 3; i++) E(0, -59 + i * 10, 3, 3, i === 1 ? red : blue);
      for (const [x, y] of [[-7, -48], [7, -52], [-6, -39], [8, -41]]) E(x, y, 1.8, 1.8, x < 0 ? "#ffe060" : "#c8261e");
    });
    // 長いバランス棒
    const sway = wave(f * 2, 0) * 0.16 - tilt * 0.6;
    const hx = 0, hy = -49;
    const bar = k => [hx + Math.cos(sway) * k, hy + Math.sin(sway) * k];
    part(() => {
      U([bar(-49), bar(49)], 2.2, 2.2, tin);
      for (const k of [-50, 50]) { const p = bar(k); E(p[0], p[1], 5.5, 5.5, red); E(p[0] - 1.5, p[1] - 1.5, 1.4, 1.4, "#ffffff"); }
    });
    for (const s of [-1, 1]) part(() => {
      const h = bar(s * 26);
      U([[s * 9, -60], [s * 20, -48], h], 4.4, 3, s < 0 ? gold : red);
      E(h[0], h[1], 4.2, 4.2, skin);
    });
    // ひだ襟と頭
    part(() => { for (let i = -3; i <= 3; i++) E(i * 4.4, -66 + Math.abs(i) * -0.3, 3.6, 4.2, i & 1 ? "#dfe4f4" : "#ffffff"); });
    part(() => {
      E(-13, -80, 6, 8, red, 0.3); E(13, -80, 6, 8, red, -0.3);
      E(0, -79, 12.5, 12, skin);
      E(-4.5, -81, 2.4, 3, "#ffffff"); E(4.5, -81, 2.4, 3, "#ffffff");
      E(-4, -80.5, 1.3, 1.8, "#201028"); E(5, -80.5, 1.3, 1.8, "#201028");
      E(0, -76, 3.4, 3.2, red);
      path([T(-6, -73), T(-3, -70), T(0, -69), T(3, -70), T(6, -73)], "#a4122c", 2);
      E(-8, -75, 2.2, 1.6, "#ff8a80"); E(8, -75, 2.2, 1.6, "#ff8a80");
    });
    part(() => {
      P([[-10, -88], [1, -101], [10, -88]], blue, 0.55, 2);
      U([[-10, -89], [10, -89]], 2.6, 2.6, gold);
      E(1, -101, 4, 4, gold);
      E(-1, -94, 2, 2, "#ffffff");
    });
    // 進む向きの風切り
    const dir = Math.cos(f / PERIOD * TAU);
    if (Math.abs(dir) > 0.6) for (let i = 0; i < 3; i++) {
      const x = cx - Math.sign(dir) * (27 + i % 2 * 5), y = 92 + i * 11;
      line(x, y, x - Math.sign(dir) * 8, y, "#9aa6c8", 2);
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
return tin_clown_unicycle_wire_hi;
},
function(){
const stained_lighthouse_panel_hi = (() => {
  // 窓辺で光るステンドグラスの小灯台　12fps・36コマ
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
  const CX = 82, CY = 89, LX = 82, LY = 56;
  // 色ガラス片の場所を判定してから鉛線を引く
  function piece(x, y) {
    const dx = x - LX, dy = y - LY;
    const half = 9 + (y - 66) * 0.16;
    if (dy >= -13 && dy < -8 && Math.abs(dx) <= 13 - (dy + 13) * 0 ) return 1;
    if (dy >= -22 && dy < -13 && Math.abs(dx) <= (dy + 23) * 1.3) return 2;
    if (dy >= -8 && dy <= 8 && Math.abs(dx) <= 9) return Math.abs(dx) < 4 ? 3 : 4;
    if (dy > 8 && dy <= 12 && Math.abs(dx) <= 14) return 5;
    if (y > 68 && y <= 122 && Math.abs(dx) <= half) return 6 + Math.floor((y - 68) / 11);
    const rock = 120 + Math.abs(dx) * 0.22 + Math.sin(x / 7) * 4;
    if (y > rock && Math.abs(dx) < 40) return dx < -12 ? 12 : dx < 12 ? 13 : 14;
    if (y > 112 + Math.sin(x / 10) * 4) return y > 132 + Math.sin(x / 9 + 2) * 4 ? 17 : (x < CX ? 15 : 16);
    if (Math.hypot(dx, dy) > 9) {
      const a = Math.atan2(dy, dx);
      for (let i = 0; i < 2; i++) for (const s of [-1, 1]) {
        const target = s > 0 ? -0.12 - i * 0.55 : -Math.PI + 0.12 + i * 0.55;
        let d = a - target; d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) < 0.14) return Math.hypot(dx, dy) < 40 ? 18 : 19;
      }
      const ring = Math.floor((a + Math.PI) / 0.62);
      return 20 + ((ring % 3) + 3) % 3 + (Math.hypot(dx, y - 60) > 46 ? 3 : 0);
    }
    return 20;
  }
  const glass = {
    1: R("#2a2c3c #444a5e #6a7288"), 2: R("#7a0c20 #c01c24 #f0503a"), 3: R("#f0a400 #ffdc30 #fffbd0"), 4: R("#c87800 #f4b410 #ffe468"),
    5: R("#2a2c3c #444a5e #6a7288"), 6: R("#9a1420 #d02a24 #f4604a"), 7: R("#aeb8cc #dce4f0 #ffffff"), 8: R("#9a1420 #d02a24 #f4604a"),
    9: R("#aeb8cc #dce4f0 #ffffff"), 10: R("#9a1420 #d02a24 #f4604a"), 11: R("#aeb8cc #dce4f0 #ffffff"),
    12: R("#3a2c38 #5c4850 #846a68"), 13: R("#4c3c30 #746048 #a08860"), 14: R("#342c3c #504454 #74647a"),
    15: R("#0c3c84 #1464b4 #3098e0"), 16: R("#08547c #0e84a4 #30bcc8"), 17: R("#0a2664 #123c94 #2460c4"),
    18: R("#e89400 #ffc820 #fff094"), 19: R("#f4ac10 #ffd848 #fff8b8"),
    20: R("#2c68c4 #4c94e0 #86c0f4"), 21: R("#3c80d4 #66aaec #a4d4fa"), 22: R("#2458b0 #3c80d0 #6cacec"),
    23: R("#3a48a8 #5868cc #8c98ec"), 24: R("#46389c #6654bc #9a84e0"), 25: R("#2c3c90 #4456b4 #707cd4")
  };
  const lead = C("#201a2c"), leadHi = C("#6c6482");
  const R0 = 62;
  const inside = (x, y) => {
    if (y >= CY) return Math.abs(x - CX) <= 52 && y <= 146 && !(y > 136 && Math.hypot(Math.abs(x - CX) - 42, y - 136) > 10 && Math.abs(x - CX) > 42);
    return Math.hypot((x - CX) / 52, (y - CY) / R0) <= 1;
  };
  const panel = layer(() => {
    area(CX - 54, CY - 64, CX + 54, 148, (x, y) => {
      if (!inside(x, y)) return 0;
      const id = piece(x, y);
      if (piece(x + 1, y) !== id || piece(x, y + 1) !== id) return lead;
      if (piece(x - 1, y) !== id || piece(x, y - 1) !== id) return leadHi;
      const g = glass[id];
      const t = 0.5 + (noise(x / 7 + id * 7, y / 9) - 0.5) * 1.1 + (noise((x + y) / 4, (x - y) / 17) - 0.5) * 0.4;
      return g[clamp(Math.floor(t * g.length + BAYER[(y & 3) * 4 + (x & 3)] / 20), 0, g.length - 1)];
    });
    // 外枠
    const frame = M("#14101e #2c2638 #4c4460 #7a7290 #b0a8c4", "speck", 1.4);
    const pts = [];
    for (let i = 0; i <= 30; i++) { const a = Math.PI + i / 30 * Math.PI; pts.push([CX + Math.cos(a) * 52, CY + Math.sin(a) * R0]); }
    pts.push([134, 136], [130, 144], [124, 146], [40, 146], [34, 144], [30, 136], [30, CY]);
    tube(pts, 3.6, 3.6, frame);
  }, "#0a0812");
  const hang = layer(() => {
    const brass = M("#6a4408 #a47410 #dca824 #ffdc60", "soft", 1.5);
    arc(CX, 22, 7, 7, 0, TAU, brass.r[4], 3);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const x = CX + s * (5 + i * 5.4), y = 18 + i * 3.6 + (i * i) * 0.35;
      ell(x, y, 3.4, 2.4, brass, s * 0.6); px(x, y, "#3a2404");
    }
  });
  function render(f) {
    stamp(hang); stamp(panel);
    // 灯りの脈動と斜めの光沢
    const glow = 0.5 + 0.5 * wave(f, -Math.PI / 2);
    const sweep = (f - 6) * 9;
    area(CX - 49, CY - 59, CX + 49, 142, (x, y) => {
      const c = cur[y * N + x];
      if (!c || c === lead || c === leadHi) return 0;
      const d = (x - 30) + (y - 30) * 0.8 - sweep;
      let k = 0;
      if (f >= 6 && f < 32) k = d > 0 && d < 9 ? 0.55 : d > 13 && d < 17 ? 0.35 : 0;
      const r = Math.hypot(x - LX, y - LY);
      if (r < 16 + glow * 14 && (r < 10 || (x + y) % 2 === 0)) k = Math.max(k, glow * 0.5);
      return k ? mix(c, C("#fffbe0"), k) : 0;
    });
    if (glow > 0.35) {
      glint(LX, LY, Math.round(glow * 12), "#ffe88a");
      for (const s of [-1, 1]) line(LX + s * 12, LY - 2 - glow * 2, LX + s * (20 + glow * 14), LY - 4 - glow * 6, "#fff6c0", 2);
    }
    const t = (f + 12) % PERIOD;
    if (t < 10) glint(112, 108, [2, 3, 5, 7, 6, 5, 4, 3, 2, 1][t], "#c8e8ff");
    if (f >= 20 && f < 28) glint(52, 48, [1, 3, 5, 6, 5, 3, 2, 1][f - 20]);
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
return stained_lighthouse_panel_hi;
},
function(){
const raw_dioptase_emerald_ore_hi = (() => {
  // 深い翠の小結晶が輝く翠銅鉱の原石　12fps・36コマ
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
  const rock = M("#5a5260 #857c82 #ada49c #d2cab8 #f2ecd8", "stone", 0.3);
  const rockD = M("#3a3040 #5c5058 #847468 #a89880", "stone");
  const gem = R("#021c24 #043c3c #066450 #0c9468 #20c488 #64ecb4 #c8fff0");
  const base = layer(() => {
    poly([[14, 112], [24, 92], [44, 96], [60, 82], [92, 86], [112, 78], [136, 94], [150, 116], [142, 136], [118, 150], [70, 154], [34, 144], [18, 130]], rock, 0.55, 3);
    poly([[14, 112], [34, 118], [42, 144], [34, 144], [18, 130]], rock, 0.38, 2);
    poly([[34, 118], [72, 126], [70, 154], [42, 144]], rockD, 0.62, 2);
    poly([[72, 126], [110, 120], [118, 150], [70, 154]], rock, 0.45, 2);
    poly([[110, 120], [150, 116], [142, 136], [118, 150]], rockD, 0.4, 2);
    poly([[24, 92], [44, 96], [34, 118], [14, 112]], rock, 0.72, 2);
    // 方解石の劈開線と割れ
    for (const p of [[[40, 130], [56, 136], [62, 150]], [[84, 130], [92, 140], [108, 144]], [[120, 124], [132, 128], [138, 134]], [[22, 112], [30, 126]]]) { path(p, "#5c5058", 1); path(p.map(q => [q[0] + 1, q[1] + 1]), "#f2ecd8", 1); }
    for (let i = 0; i < 46; i++) {
      const x = 28 + hash(i, 4) * 108, y = 108 + hash(i, 5) * 36;
      poly([[x, y - 2], [x + 2, y], [x, y + 1], [x - 2, y]], gem[3 + (i % 5)], 0.5, 0);
    }
  }, "#1c1424", 2);
  const list = [
    [58, 62, 11, 34, -0.3], [90, 52, 13, 42, 0.08], [116, 66, 10, 32, 0.42], [38, 82, 8, 22, -0.65], [134, 90, 7, 20, 0.75],
    [74, 76, 12, 30, -0.1], [102, 80, 11, 28, 0.22], [52, 96, 9, 20, -0.42], [122, 100, 9, 20, 0.5], [86, 94, 13, 24, -0.04],
    [68, 106, 9, 17, -0.25], [106, 106, 9, 16, 0.3], [88, 114, 7, 13, 0.1]
  ];
  // 六角柱＋菱面の頭を持つ結晶
  const crystals = list.map(([x, y, w, h, a], n) => layer(() => {
    const c = Math.cos(a), s = Math.sin(a);
    const T = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const q = (pts, col) => poly(pts.map(p => T(p[0], p[1])), col, 0.5, 0);
    const top = -h / 2, bot = h / 2, sh = w * 0.75;
    q([[-w, top + sh], [-w * 0.4, top + sh * 1.3], [-w * 0.4, bot], [-w, bot - sh * 0.5]], gem[5]);
    q([[-w * 0.4, top + sh * 1.3], [w * 0.45, top + sh * 1.15], [w * 0.45, bot + 2], [-w * 0.4, bot]], gem[3]);
    q([[w * 0.45, top + sh * 1.15], [w, top + sh * 0.7], [w, bot - sh * 0.4], [w * 0.45, bot + 2]], gem[1]);
    q([[0, top], [-w, top + sh], [-w * 0.4, top + sh * 1.3]], gem[8]);
    q([[0, top], [-w * 0.4, top + sh * 1.3], [w * 0.45, top + sh * 1.15]], gem[10]);
    q([[0, top], [w * 0.45, top + sh * 1.15], [w, top + sh * 0.7]], gem[6]);
    // 内部の反射
    q([[-w * 0.2, top + h * 0.45], [w * 0.3, top + h * 0.32], [w * 0.05, top + h * 0.62]], gem[6]);
    q([[-w * 0.25, bot - h * 0.2], [w * 0.35, bot - h * 0.32], [w * 0.3, bot - h * 0.12]], gem[2]);
    path([T(-w * 0.4, top + sh * 1.3), T(-w * 0.4, bot - 2)], gem[9], 1);
    path([T(-w + 1, top + sh), T(0, top + 1)], gem[11] || gem[12], 1);
    path([T(w * 0.45, top + sh * 1.15), T(w * 0.45, bot - 1)], gem[6], 1);
  }, "#01141c"));
  const foot = layer(() => {
    for (let i = 0; i < 16; i++) ell(44 + i * 5.6 + hash(i, 8) * 4, 112 + Math.sin(i / 15 * Math.PI) * 9 - hash(i, 9) * 4, 4 + hash(i, 7) * 3, 3 + hash(i, 6) * 2, rock);
  }, "#3a3040");
  const sparks = [[87, 34], [56, 50], [120, 56], [74, 66], [40, 74], [104, 72], [134, 84], [86, 86], [60, 94], [114, 98]];
  function render(f) {
    stamp(base);
    crystals.forEach(s => stamp(s));
    stamp(foot);
    sparks.forEach((p, i) => {
      const t = (f - i * 11 + PERIOD * 4) % PERIOD;
      if (t < 9) glint(p[0], p[1], [2, 4, 7, 9, 7, 5, 4, 2, 1][t], "#9cffd8");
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
return raw_dioptase_emerald_ore_hi;
},
function(){
const swiss_schwyzerorgeli_hi = (() => {
  // 花彫刻が可愛いスイスの小型蛇腹楽器　12fps・24コマ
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
  const wood = M("#3c1608 #66280c #954214 #c06420 #e48e38 #fab85c", "wood", 1);
  const woodV = M("#3c1608 #66280c #954214 #c06420 #e48e38 #fab85c", "woodV", 1);
  const white = M("#9498b4 #c4c8dc #eceef6 #ffffff", "soft", 0.6);
  const redC = M("#5c0818 #94101e #cc1e22 #ee4432 #ff8266", "weave");
  const metal = M("#3c4458 #6c768e #a2aabe #d8deea #ffffff", "brush", 1.5);
  function flower(x, y, r) {
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU - Math.PI / 2;
      poly([[x, y], [x + Math.cos(a - 0.42) * r * 0.6, y + Math.sin(a - 0.42) * r * 0.6], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 0.42) * r * 0.6, y + Math.sin(a + 0.42) * r * 0.6]], white, 0.72, 1);
      line(x, y, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, "#b4b8d0");
    }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ell(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22, r * 0.14, r * 0.14, "#e8a814"); }
    ell(x, y, r * 0.12, r * 0.12, "#ffe060");
  }
  function box(side) {
    return layer(() => {
      const x = side < 0 ? 24 : 100;
      poly([[x, 52], [x + 7, 45], [x + 43, 45], [x + 36, 52]], wood, 0.78, 1);
      poly([[x + 36, 52], [x + 43, 45], [x + 43, 134], [x + 36, 141]], wood, 0.3, 1);
      poly([[x, 52], [x + 36, 52], [x + 36, 141], [x, 141]], woodV, 0.55, 3);
      poly([[x + 4, 57], [x + 32, 57], [x + 32, 136], [x + 4, 136]], woodV, 0.68, 1);
      for (const [cx, cy] of [[x + 3, 55], [x + 33, 55], [x + 3, 138], [x + 33, 138]]) { ell(cx, cy, 2.2, 2.2, metal); px(cx, cy, "#3c4458"); }
      if (side < 0) {
        flower(x + 18, 74, 12);
        path(bez([x + 18, 86], [x + 10, 96], [x + 26, 100], [x + 18, 112]), "#3c1608", 2);
        for (const s of [-1, 1]) { ell(x + 18 + s * 7, 96, 6, 2.6, "#54782c", s * -0.6); line(x + 18 + s * 3, 98, x + 18 + s * 11, 93, "#a4c860"); }
        flower(x + 18, 120, 9);
      } else {
        for (let row = 0; row < 7; row++) for (let col = 0; col < 3; col++) {
          const bx = x + 9 + col * 9 + (row & 1) * 2, by = 66 + row * 10;
          ell(bx + 0.5, by + 1.5, 3.8, 3.8, "#3c1608");
          ell(bx, by, 3.4, 3.4, metal);
          ell(bx - 0.5, by - 0.5, 2, 2, white);
        }
        flower(x + 9, 61, 5); flower(x + 28, 130, 5);
      }
      if (side < 0) { tube([[x - 1, 70], [x - 5, 80], [x - 5, 112], [x - 1, 122]], 3, 3, M("#2a1008 #4c2012 #74381c #a05428", "leather")); ell(x - 1, 70, 2.5, 2.5, metal); ell(x - 1, 122, 2.5, 2.5, metal); }
    }, "#24100a", 2);
  }
  const left = box(-1), right = box(1);
  const note = (x, y, col) => part(() => {
    ell(x, y, 4.6, 3.4, col, -0.4);
    line(x + 4, y - 1, x + 4, y - 14, col, 2);
    path([[x + 5, y - 14], [x + 9, y - 11], [x + 10, y - 7]], col, 2);
    px(x - 1, y - 1, "#ffffff");
  }, "#2b1628");
  function render(f) {
    const open = wave(f, 0);
    const gap = Math.round(open * 7);
    const lx = 60 - gap, rx = 100 + gap;
    // 蛇腹
    part(() => {
      const folds = 6, w = (rx - lx) / folds;
      for (let i = 0; i < folds; i++) {
        const x0 = lx + i * w, x1 = x0 + w, xm = x0 + w / 2, d = 5;
        poly([[x0, 54 + d], [xm, 54], [xm, 140], [x0, 140 - d]], redC, 0.68, 1);
        poly([[xm, 54], [x1, 54 + d], [x1, 140 - d], [xm, 140]], redC, 0.36, 1);
        for (const yy of [72, 120]) {
          poly([[x0, yy + d * 0.5], [xm, yy], [x1, yy + d * 0.5], [x1, yy + 7 + d * 0.5], [xm, yy + 7], [x0, yy + 7 + d * 0.5]], white, 0.68, 0);
        }
        line(xm, 55, xm, 139, "#ff9a7c");
        ell(xm, 55, 2.4, 2.4, metal); ell(xm, 139, 2.4, 2.4, metal);
      }
    }, "#2a0810");
    stamp(left, -gap, 0); stamp(right, gap, 0);
    for (let i = 0; i < 3; i++) {
      const u = ((f / PERIOD + i / 3) % 1);
      if (u < 0.9) note([64, 82, 98][i] + Math.sin(u * TAU) * 5, 45 - u * 27, ["#2c8ce0", "#e8a010", "#d83868"][i]);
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
return swiss_schwyzerorgeli_hi;
},
function(){
const web_color_pipette_pick_hi = (() => {
  // 色を吸い上げて丸輪に示すスポイトUI　12fps・36コマ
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
  const body = M("#8a90b0 #b6bcd4 #dde1ee #f6f7fc #ffffff", "soft", 1);
  const rubber = M("#141a30 #262e4c #3e486c #667298 #9ca8c8", "soft", 1.5);
  const hues = [["#1464c8", "#28a0f0", "#8cd8ff"], ["#0c8c5c", "#20c884", "#90f8c8"], ["#c88c04", "#fcc418", "#ffec90"], ["#b42450", "#f04878", "#ff9cb8"]];
  const rainbow = ["#f03c4c", "#fc8c1c", "#fcd420", "#3cc454", "#20bcd0", "#2c74ec", "#8c4ce0", "#ec4cac"];
  const dots = layer(() => {
    for (let i = 0; i < 6; i++) {
      const x = 20 + i * 25, col = ["#f04878", "#fcc418", "#20c884", "#28a0f0", "#8c5ce8", "#fc7c2c"][i];
      const m = M("#000000 " + col + " #ffffff", "none", 1);
      m.r = [mix(C(col), C("#1c1030"), 0.45), mix(C(col), C("#1c1030"), 0.2), C(col), C(col), mix(C(col), C("#ffffff"), 0.35), mix(C(col), C("#ffffff"), 0.7)];
      ell(x, 140, 10.5, 9, m);
      rect(x - 6, 134, 3, 2, "#ffffff");
    }
  });
  function render(f) {
    const phase = Math.floor(f / 9), t = (f % 9) / 9;
    const dip = Math.max(0, wave(f * 4, -Math.PI / 2) * 0.5 + 0.5);
    const col = hues[phase], prev = hues[(phase + 3) % 4];
    stamp(dots);
    // プレビュー輪
    const PX = 48, PY = 50;
    part(() => {
      ell(PX, PY, 34, 34, body);
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * TAU;
        line(PX + Math.cos(a) * 26, PY + Math.sin(a) * 26, PX + Math.cos(a) * 30, PY + Math.sin(a) * 30, rainbow[Math.floor(i / 6)], 3);
      }
      ell(PX, PY, 23, 23, "#8a90b0");
      ell(PX, PY, 21, 21, prev[1]);
      const grow = Math.min(1, t * 2.2) * 30;
      area(PX - 21, PY - 21, PX + 21, PY + 21, (x, y) => {
        const d = Math.hypot(x - PX, y - PY);
        if (d > 21.2) return 0;
        const cc = Math.hypot(x - PX, y - PY - 14) < grow * 1.25 ? col : prev;
        if (d > 18 && (x - PX) + (y - PY) > 6) return cc[0];
        return cc[1];
      });
      arc(PX, PY, 15, 15, 3.4, 4.5, col[2], 4);
      ell(PX + 8, PY - 12, 2.4, 2.4, "#ffffff");
      arc(PX, PY, 33, 33, 3.5, 4.4, "#ffffff", 2);
    }, "#2c2448", 2);
    // 斜めのスポイト
    const ang = -Math.PI / 4, ux = Math.cos(ang), uy = Math.sin(ang);
    const bob = dip * 8;
    const tipX = 70 - ux * 0 , tipY = 128 - 0;
    const A = k => [tipX + ux * (k - bob * 0) + 0, tipY + uy * k - (8 - bob)];
    const B = (k, s) => { const p = A(k); return [p[0] - uy * s, p[1] + ux * s]; };
    const quad = (k0, k1, w0, w1, m, b) => poly([B(k0, w0), B(k1, w1), B(k1, -w1), B(k0, -w0)], m, b, 2);
    part(() => {
      tube([A(1), A(16)], 1.6, 5, body);
      tube([A(16), A(66)], 8, 8, body);
      // 中に吸い上げた色
      const fill = 18 + Math.min(1, t * 1.8) * 40;
      tube([A(3), A(16)], 0.6, 2.8, col[1]);
      tube([A(16), A(fill)], 4, 4, col[1]);
      path([B(18, -2), B(fill - 2, -2)], col[2], 2);
      ell(...A(fill), 4, 4, col[2]);
      path([B(18, 5), B(62, 5)], "#ffffff", 2);
      for (let k = 26; k <= 56; k += 10) path([B(k, -8), B(k, -3)], "#666c90", 1);
    }, "#262042", 2);
    part(() => {
      quad(64, 74, 13, 13, rubber, 0.62);
      tube([A(75), A(88)], 7, 7, rubber);
      ell(...A(94), 11, 11, rubber);
      ell(...B(97, -4), 3, 2, "#c4ccec", ang);
      path([B(69, 12), B(69, -12)], "#9ca8c8", 1);
    }, "#0c0c1c", 2);
    // 吸い上げのしずくと波紋
    const tp = A(0);
    if (t < 0.6) arc(tp[0], 134, 7 + t * 22, 2 + t * 5, 0, TAU, col[1], 2);
    part(() => ell(tp[0] - 2, tp[1] + 5 + Math.min(1, t * 2) * 3, 2.6 - t * 1.5, 3.4 - t * 2, col[1]), "#262042");
    if (t < 0.5) glint(PX + 26, PY - 26, [5, 7, 5, 3, 2][f % 9] || 2);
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
return web_color_pipette_pick_hi;
}
]);
