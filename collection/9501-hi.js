window.pixelBatch("9501-hi",[
function(){
const ui_mic_voice_hi = (() => {
  // 音声マイク　12fps・24コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 24;
  const BLUE = R("101c4a 182f70 1f469c 2a61c6 3880e2 55a2f2 7ec4fb aee0ff e2f5ff ffffff");
  const STEEL = R("262e4a 3b486c 566690 7689b0 98abcc bccce4 dae6f5 f2f8ff ffffff");
  const INK = hex("#13245c");

  const head = make(() => mCap(82, 42, 82, 70, 23), {
    r: BLUE, bevel: 22, k: 0.72, spec: 3,
    tex: (x, y) => {
      if (y < 26 || y > 59) return (noise(x * 0.6, y * 0.6) - 0.5) * 0.05;
      const u = Math.asin(clamp((x - 82) / 23.5, -1, 1));
      const g = (y - 26) % 7;
      if (Math.abs(u) < 1.05 && g >= 3 && g <= 4) return -0.3;
      if (Math.abs(u) < 1.05 && g === 5) return 0.13;
      return (u + 3.15) % 0.42 < 0.06 ? -0.09 : 0;
    }
  });
  const band = make(() => mBox(56, 62, 52, 11, 5), { r: STEEL, bevel: 5, tex: (x, y) => (noise(x * 0.12, y * 1.7) - 0.5) * 0.16 });
  const cradle = make(() => {
    mFn(44, 68, 120, 106, (x, y) => { const d = Math.hypot(x - 82, y - 68); return d >= 29 && d <= 37; });
    mCap(49, 62, 49, 69, 4); mCap(115, 62, 115, 69, 4);
  }, { r: STEEL, bevel: 4, spec: 2.6, grad: 0.4 });
  const knobL = make(() => mEll(49, 65, 6), { r: STEEL, bevel: 6, spec: 3 });
  const knobR = make(() => mEll(115, 65, 6), { r: STEEL, bevel: 6, spec: 3 });
  const stem = make(() => mBox(76, 103, 12, 27, 2), { r: STEEL, bevel: 6, base: 0.55, spec: 2.5 });
  const collar = make(() => mBox(70, 123, 24, 9, 4), { r: BLUE, bevel: 4 });
  const baseSide = make(() => { mEll(82, 139, 36, 10); mBox(46, 134, 72, 5); }, { r: BLUE, bevel: 7, base: 0.34 });
  const baseTop = make(() => mEll(82, 134, 36, 10), { r: BLUE, bevel: 6, base: 0.62, tex: (x, y) => (noise(x * 0.3, y * 1.4) - 0.5) * 0.08 });

  const headBuf = bake(() => {
    put(head); put(band);
    for (const x of [64, 82, 100]) { disc(x, 67, 2.2, hex("#3b486c")); dot(x - 1, 66, hex("#ffffff")); }
    line(67, 34, 66, 56, hex("#e2f5ff"), 2); line(70, 27, 73, 25, hex("#ffffff"), 2);
    dot(68, 60, hex("#ffffff"));
  });

  function wave(side, p) {
    const r = 40 + p * 26, th = 6.4 - p * 4, span = 0.66 - p * 0.12;
    area(82 + (side < 0 ? -r - 4 : 0), 56 - r, 82 + (side < 0 ? 0 : r + 4), 56 + r, (x, y) => {
      const d = Math.hypot(x - 82, y - 56) - r;
      if (Math.abs(d) > th / 2) return 0;
      const a = Math.atan2(y - 56, (x - 82) * side);
      if (Math.abs(a) > span) return 0;
      if (p > 0.72 && ((x + y) & 1)) return 0;
      return d < -th * 0.15 ? hex("#dff8ff") : d < th * 0.2 ? hex("#6ed4ff") : hex("#2f8ce8");
    });
  }

  function scene(f) {
    for (let k = 0; k < 3; k++) { const p = (f / 24 + k / 3) % 1; wave(-1, p); wave(1, p); }
    rim(INK);
    put(baseSide); put(baseTop); put(stem); put(collar);
    for (const x of [62, 74, 90, 102]) dot(x, 134 + (x === 74 || x === 90 ? 4 : 2), hex("#e2f5ff"));
    const beat = Math.max(0, Math.sin(f / 24 * TAU * 2));
    blit(headBuf, 0, 0, 1 + 0.06 * beat, 1 + 0.045 * beat, 82, 72);
    disc(82, 82, 5, hex("#101c4a"));
    disc(82, 82, 3.4, beat > 0.6 ? hex("#e8ffff") : beat > 0.2 ? hex("#63e8ff") : hex("#1fa2d8"));
    dot(81, 81, hex("#ffffff"));
    put(cradle); put(knobL); put(knobR);
    star(112, 24, 10 * pulse(f, 2, 6, 8, 13), hex("#ffffff"), hex("#2f8ce8"));
    star(48, 108, 8 * pulse(f, 13, 17, 18, 23), hex("#ffffff"), hex("#2f8ce8"));
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_mic_voice_hi;
},
function(){
const ui_eye_preview_hi = (() => {
  // プレビュー目玉　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 48;
  const BLUE = R("101a48 17296b 1e3f95 2858bd 3674da 4e95ee 74b8f9 a6d8ff dcf2ff");
  const IRIS = R("081038 0e1e5e 153488 1c52b8 2876de 3c9cf4 66c4ff 9ee4ff d4f8ff");
  const WHITE = R("6a74a6 8a94c0 adb6da ccd4ee e4e9f8 f4f6fd ffffff");
  const top = u => 82 - 33 * Math.pow(Math.max(0, 1 - u * u), 0.75);
  const bot = u => 82 + 30 * Math.pow(Math.max(0, 1 - u * u), 0.8);

  function outline(w, up, down, pu, pd) {
    const p = [], q = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 30 - 1, k = Math.max(0, 1 - u * u);
      p.push([82 + u * w, 82 - up * Math.pow(k, pu)]);
      q.push([82 + u * w, 82 + down * Math.pow(k, pd)]);
    }
    return p.concat(q.reverse());
  }
  const rimLayer = make(() => {
    mPoly(outline(70, 49, 45, 0.64, 0.7));
    cut(() => mPoly(outline(56, 33, 30, 0.75, 0.8)));
  }, { r: BLUE, bevel: 8, k: 0.72, spec: 2.6, grad: 0.42, tex: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.04 });

  function scene(f) {
    const open = 1 - pulse(f, 29, 33, 35, 40);
    const ix = 82 + Math.round(6 * pulse(f, 6, 10, 18, 22));
    for (let x = 26; x <= 138; x++) {
      const u = (x - 82) / 56;
      if (Math.abs(u) > 1) continue;
      const t0 = top(u), b0 = bot(u);
      const low = b0 - (b0 - t0) * (1 - open) * 0.22;
      const lid = low - (low - t0) * open;
      for (let y = Math.floor(t0) - 1; y <= Math.ceil(b0) + 1; y++) {
        let c;
        if (y < lid - 0.5) {
          const q = (y - t0) / (lid - t0 + 1);
          c = tone(BLUE, 0.34 + 0.4 * Math.sin(q * 2.4) - Math.abs(u) * 0.12, x, y);
          if (Math.abs(y - (t0 + (lid - t0) * 0.55)) < 0.8 && Math.abs(u) < 0.8 && open < 0.5) c = BLUE[2];
        } else if (y < lid + (open < 0.98 ? 3 : 1.5)) {
          c = BLUE[0];
        } else if (y > low) {
          c = y < low + 1.5 ? BLUE[1] : tone(BLUE, 0.6 - Math.abs(u) * 0.2, x, y);
        } else {
          const dx = x - ix, dy = y - 82, d = Math.hypot(dx, dy), shade = Math.max(0, 9 - (y - lid)) / 9;
          if (d <= 11.5) {
            c = tone(IRIS, 0.02 + (d > 9 ? 0.12 : 0) + Math.max(0, dy - 4) / 40, x, y);
          } else if (d <= 26) {
            const a = Math.atan2(dy, dx);
            const fib = noise(a * 13 + 40, d * 0.16) - 0.5;
            let t = 0.46 + dy / 26 * 0.3 + fib * 0.55 - shade * 0.3;
            if (d < 14.5) t += 0.2;
            if (d > 22.5) t = 0.16 + (d > 24.5 ? -0.14 : 0.04);
            c = tone(IRIS, t, x, y);
          } else {
            let t = 0.98 - shade * 0.55 - Math.max(0, Math.abs(u) - 0.66) * 1.3 - Math.max(0, y - low + 6) * 0.04;
            if (d < 29) t -= 0.14;
            c = tone(WHITE, t, x, y);
          }
          const h1 = ((x - ix + 10) / 7.5) ** 2 + ((y - 72) / 6) ** 2;
          if (h1 <= 1) c = h1 > 0.7 ? IRIS[8] : WHITE[6];
          if ((x - ix - 11) ** 2 + (y - 93) ** 2 <= 10) c = IRIS[8];
        }
        if (y >= t0 - 1 && y <= b0 + 1) dot(x, y, c);
      }
    }
    put(rimLayer);
    line(38, 52, 56, 39, hex("#dcf2ff"), 2); line(62, 36, 68, 35, hex("#ffffff"), 2);
    const g = pulse(f, 40, 43, 44, 48);
    star(ix - 10, 72, 15 * g, hex("#ffffff"), hex("#3c9cf4"));
    star(136, 42, 12 * pulse(f, 41, 44, 45, 48), hex("#ffffff"), hex("#1e3f95"));
    star(28, 122, 9 * pulse(f, 10, 14, 16, 21), hex("#ffffff"), hex("#1e3f95"));
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_eye_preview_hi;
},
function(){
const gui_sword_battle_hi = (() => {
  // 戦闘開始アイコン　12fps・24コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 24;
  const STEEL = R("242b48 39446a 53618a 7486ac 98abc8 bccbe0 dbe6f2 f1f7ff ffffff");
  const GOLD = R("4a2008 7a3c0a a85c0c d08212 eca81e fac83a ffe26a fff3a6 fffde0");
  const LEATHER = R("2a0712 4c0d1a 741624 9c2230 c23a3c e05c4a f68a68");
  const INK = hex("#241228");

  // u:幅方向 v:長さ方向(切っ先が -80)
  function sword(u, v, x, y) {
    const au = Math.abs(u);
    if ((u * u + (v - 74) * (v - 74)) <= 81) {
      if (u * u + (v - 74) * (v - 74) <= 9) return tone(LEATHER, 0.75 - (u + v - 74) / 12, x, y);
      return tone(GOLD, 0.62 - (u * 0.6 + (v - 74)) / 20, x, y);
    }
    const bend = (u / 25) * (u / 25) * 7;
    const gv = v + bend;
    if ((au - 24) * (au - 24) + (v - 35.5) * (v - 35.5) <= 30) return tone(GOLD, 0.66 - (u * 0.3 + v - 35.5) / 13, x, y);
    if (au <= 24 && gv >= 37 && gv <= 48) {
      if (u * u + (v - 43) * (v - 43) <= 22) {
        if ((u + 1.6) ** 2 + (v - 41.4) ** 2 <= 2.5) return hex("#ffe0d8");
        return tone(LEATHER, 0.82 - (u + v - 43) / 11, x, y);
      }
      if (u * u + (v - 43) * (v - 43) <= 36) return GOLD[1];
      return tone(GOLD, 0.64 - (gv - 42.5) / 12 - u / 90 + (au % 7 < 1 ? -0.14 : 0), x, y);
    }
    if (au <= 6.2 && v > 47 && v < 67) {
      const w = ((v + u * 0.7) % 5 + 5) % 5;
      return tone(LEATHER, 0.56 - u / 17 + (w < 1.3 ? -0.3 : w < 2.3 ? 0.14 : 0), x, y);
    }
    if (au <= 7.5 && v >= 63 && v <= 67) return tone(GOLD, 0.55 - u / 18, x, y);
    if (v >= -80 && v < 38) {
      const hw = v < -60 ? (v + 80) * 0.52 : 10.4 - (v + 60) * 0.008;
      if (au > hw) return 0;
      if (v > 35.5) return INK;
      let t = u < 0 ? 0.74 : 0.42;
      t += -v / 420 + (noise(u * 1.3 + 9, v * 0.07) - 0.5) * 0.14;
      if (au > hw - 2.2) t = u < 0 ? 0.96 : 0.66;
      else if (au < 2.6 && v > -58 && v < 30) t = u < 0 ? 0.34 : 0.68;
      else if (au < 1 && v <= -58) t = 0.9;
      return tone(STEEL, t, x, y);
    }
    return 0;
  }
  function build(side) {
    const k = Math.SQRT1_2;
    const vx = side * k, vy = k, ux = k, uy = -side * k;
    return bake(() => {
      area(3, 3, 160, 160, (x, y) => {
        const dx = x - 82, dy = y - 78;
        return sword(dx * ux + dy * uy, dx * vx + dy * vy, x, y);
      });
      rim(INK);
    });
  }
  const right = build(1), left = build(-1);
  const GAP = [0, 2, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4, 6, 7, 8, 9, 9, 9, 6, 3];

  function scene(f) {
    const g = GAP[f], sh = f < 4 ? (f & 1 ? 1 : -1) : 0;
    blit(right, g, sh);
    blit(left, -g, -sh);
    const cx = 82, cy = 78;
    if (f < 9) {
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + 0.3;
        const long = k & 1 ? 0.72 : 1;
        const r0 = (13 + f * 5) * long, r1 = r0 + (13 - f * 1.3) * long;
        line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, hex("#b8500c"), 3);
        line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * (r1 - 3), cy + Math.sin(a) * (r1 - 3), k & 1 ? hex("#ffd83a") : hex("#fffbe0"), 1);
      }
      const r = 27 - f * 3;
      star(cx, cy, r, hex("#ffe45c"), hex("#a8400c"));
      star(cx, cy, r * 0.62, hex("#ffffff"));
      if (f < 4) disc(cx, cy, 6 - f, hex("#ffffff"));
    }
    if (f >= 7 && f < 14) {
      const v = -18 - (f - 7) * 9;
      star(cx + v * 0.707, cy + v * 0.707, 9 * pulse(f, 7, 9, 11, 14), hex("#ffffff"), hex("#53618a"));
    }
    star(34, 112, 8 * pulse(f, 9, 12, 14, 18), hex("#fff3a6"), hex("#a85c0c"));
    star(132, 56, 8 * pulse(f, 14, 17, 19, 23), hex("#fff3a6"), hex("#a85c0c"));
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_sword_battle_hi;
},
function(){
const gui_shield_defense_hi = (() => {
  // 防御ガード印　12fps・36コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 36;
  const STEEL = R("242b48 39446a 53618a 7486ac 98abc8 bccbe0 dbe6f2 f1f7ff ffffff");
  const NAVY = R("060c2a 0b1844 112862 193c86 2453ac 326ecc 488ee4 6cb0f4 a2d4ff");
  const DEEP = R("040820 081236 0d1f50 133070 1c4494 275cb4 3878ce 5498e2 84bef4");
  const GOLD = R("4a2008 7a3c0a a85c0c d08212 eca81e fac83a ffe26a fff3a6 fffde0");

  const half = [[82, 15], [98, 18], [114, 21], [132, 22], [131, 48], [128, 72], [121, 98], [109, 120], [96, 135], [82, 147]];
  const shape = half.concat(half.slice(1, -1).reverse().map(p => [164 - p[0], p[1]]));
  const scaled = (k) => shape.map(p => [82 + (p[0] - 82) * k, 72 + (p[1] - 72) * k]);

  const outer = make(() => mPoly(shape), {
    r: STEEL, bevel: 7, k: 0.8, spec: 2.4, grad: 0.5,
    tex: (x, y) => (noise(x * 0.09 + y * 0.09, (x - y) * 0.6) - 0.5) * 0.12
  });
  const field = make(() => mPoly(scaled(0.79)), {
    r: NAVY, bevel: 6, grad: 0.46, pick: x => x >= 82 ? DEEP : null,
    tex: (x, y) => ((x + y) % 13 === 0 || (x - y + 130) % 13 === 0 ? -0.09 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.05
  });
  const cross = make(() => { mBox(76, 34, 12, 88, 2); mBox(50, 62, 64, 12, 2); }, { r: STEEL, bevel: 4, spec: 2.4, base: 0.62 });
  const boss = make(() => mEll(82, 68, 14), { r: GOLD, bevel: 9, spec: 3 });
  const gem = make(() => mEll(82, 68, 8), { r: R("063a62 0a6496 1494c8 34c4ee 7ae6ff c8fbff ffffff"), bevel: 8, spec: 3.5 });

  const shield = bake(() => {
    put(outer);
    poly(scaled(0.83), hex("#2a3252"));
    put(field); put(cross); put(boss); put(gem);
    dot(78, 64, hex("#ffffff")); dot(79, 64, hex("#ffffff")); dot(78, 65, hex("#ffffff"));
    for (const [x, y] of [[82, 21], [42, 28], [122, 28], [40, 62], [124, 62], [50, 100], [114, 100], [66, 124], [98, 124], [82, 138]]) {
      disc(x, y, 3, hex("#39446a")); disc(x, y, 2, hex("#bccbe0")); dot(x - 1, y - 1, hex("#ffffff"));
    }
    line(41, 36, 43, 72, hex("#ffffff"));
    rim(hex("#161030"));
  });

  function guardLight(p) {
    if (p <= 0 || p >= 1) return;
    const rx = 56 + 12 * p, ry = 68 + 5 * p, th = 7 - 5 * p;
    area(82 - rx - 4, 82 - ry, 82 + rx + 4, 82 + ry, (x, y) => {
      const u = (x - 82) / rx, v = (y - 82) / ry;
      const d = (Math.hypot(u, v) - 1) * rx;
      if (Math.abs(d) > th / 2 || Math.abs(v) > 0.72 - p * 0.1) return 0;
      if (p > 0.7 && ((x + y) & 1)) return 0;
      return d < -th * 0.12 ? hex("#e8fcff") : d < th * 0.22 ? hex("#66d0ff") : hex("#2470dc");
    });
  }

  function scene(f) {
    const push = pulse(f, 3, 9, 17, 28);
    guardLight((f - 7) / 18);
    guardLight((f - 14) / 18);
    rim(hex("#10307a"));
    blit(shield, 0, Math.round(-2 * push), 1 + 0.07 * push, 1 + 0.06 * push, 82, 82);
    if (f >= 6 && f <= 22) sweep(30 + (f - 6) * 11, 6);
    star(82 - 30, 40, 13 * pulse(f, 10, 13, 15, 20), hex("#ffffff"), hex("#2470dc"));
    star(122, 122, 10 * pulse(f, 24, 28, 30, 35), hex("#ffffff"), hex("#2470dc"));
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_shield_defense_hi;
},
function(){
const gui_boot_escape_hi = (() => {
  // 逃走ダッシュ印　12fps・24コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 24;
  const BLUE = R("0e1844 162a6a 1f4094 2a58bc 3874da 5094ec 74b4f8 a4d4ff d8efff");
  const GOLD = R("4a2008 7a3c0a a85c0c d08212 eca81e fac83a ffe26a fff3a6 fffde0");
  const FEATHER = R("56628e 7884b0 9ca8d0 c0caea dce4f8 eef3ff ffffff");
  const SOLE = R("140c1c 241628 3a2638 543848 704e5a 8c6a6e");

  const body = make(() => mPoly([[66, 34], [103, 32], [103, 56], [106, 72], [112, 80], [124, 85], [137, 89], [146, 97], [149, 107], [147, 118], [60, 118], [58, 104], [62, 90], [68, 76], [68, 56]]), {
    r: BLUE, bevel: 15, k: 0.7, spec: 2.2,
    tex: (x, y) => (noise(x * 0.75, y * 0.75) - 0.5) * 0.09 + (noise(x * 0.18, y * 0.45) - 0.5) * 0.08
  });
  const heel = make(() => mPoly([[58, 120], [86, 120], [84, 135], [62, 135], [58, 130]]), { r: SOLE, bevel: 4, base: 0.5 });
  const sole = make(() => mPoly([[58, 114], [149, 114], [148, 122], [142, 128], [96, 128], [88, 123], [58, 123]]), {
    r: SOLE, bevel: 4, base: 0.6, tex: (x, y) => y > 122 && x % 6 < 2 ? -0.28 : 0
  });
  const cuff = make(() => mBox(62, 26, 45, 15, 7), {
    r: FEATHER, bevel: 6, base: 0.66, tex: (x, y) => (noise(x * 0.9, y * 0.35) - 0.5) * 0.3
  });
  const strap = make(() => mPoly([[66, 74], [108, 70], [111, 80], [65, 86]]), { r: GOLD, bevel: 4, tex: (x, y) => (noise(x * 0.3, y) - 0.5) * 0.12 });
  const buckle = make(() => { mBox(88, 68, 17, 18, 3); cut(() => mBox(93, 73, 7, 8, 1)); }, { r: GOLD, bevel: 3, base: 0.66, spec: 3 });

  const boot = bake(() => {
    put(body);
    // つま先の当て革と縫い目
    for (let t = 0; t <= 1; t += 0.02) {
      const x = 123 + 6 * Math.sin(t * 2.6), y = 86 + t * 28;
      dot(x, y, BLUE[1]); dot(x + 1, y, BLUE[1]);
      if ((t * 50 | 0) % 4 < 2) dot(x - 3, y, BLUE[7]);
    }
    for (let y = 44; y < 66; y += 5) { dot(97, y, BLUE[7]); dot(97, y + 1, BLUE[7]); }
    for (let x = 64; x < 146; x += 5) line(x, 110, x + 2, 110, BLUE[7]);
    line(73, 45, 73, 66, BLUE[7], 2); line(129, 92, 140, 98, BLUE[8], 2); dot(143, 101, BLUE[8]);
    put(heel); put(sole);
    line(62, 116, 144, 116, SOLE[5]);
    put(cuff); put(strap); put(buckle);
    line(96, 77, 105, 76, GOLD[2], 2);
  });
  const INK = hex("#241228");

  function wing(flap) {
    const feather = (bx, by, ex, ey, r) => make(() => mCap(bx, by, ex, ey + flap * r / 8, r, 2.5), {
      r: FEATHER, bevel: 5, base: 0.64, grad: 0.3,
      tex: (x, y) => (noise(x * 0.3 + y * 0.6, (x - y) * 0.9) - 0.5) * 0.14
    });
    const list = [
      [76, 66, 34, 34 - flap, 9], [76, 72, 33, 52 - flap, 9], [76, 79, 38, 70, 8], [77, 83, 52, 86, 6]
    ];
    for (const [bx, by, ex, ey, r] of list) {
      put(feather(bx, by, ex, ey, r));
      line(bx - 4, by - 1, ex + 6, ey + flap * r / 8 + 3, FEATHER[2]);
    }
    disc(77, 75, 8, INK); disc(77, 75, 6.5, GOLD[4]); disc(75, 73, 2.5, GOLD[7]);
  }
  const wings = [-6, -3, 0, 3, 6].map(v => bake(() => wing(v)));

  function scene(f) {
    for (let k = 0; k < 3; k++) {
      const y = [92, 108, 126][k];
      const p = (f / 12 + [0, 0.45, 0.75][k]) % 1;
      const x1 = 56 - p * 22, x0 = Math.max(13, x1 - 30 + p * 12);
      for (let x = Math.round(x0); x <= x1; x++) {
        const h = Math.max(1, Math.round(5 * Math.sqrt((x - x0) / (x1 - x0 + 1))));
        for (let j = 0; j < h; j++) dot(x, y - (h >> 1) + j, j === h - 1 && h > 2 ? hex("#b8d8ff") : hex("#ffffff"));
      }
      dot(x0 - 4, y, hex("#ffffff")); dot(x0 - 3, y, hex("#ffffff"));
    }
    rim(hex("#2a58bc"));
    const s = Math.sin(f / 24 * TAU * 2);
    const flap = wings[Math.round(2 + 2 * Math.sin(f / 24 * TAU * 2 + 1.2))];
    const whole = bake(() => { blit(boot); blit(flap); });
    spin(whole, -0.02 + 0.075 * s, 100, 110, 1, 0, Math.round(-3 * Math.abs(s)));
    for (let k = 0; k < 3; k++) {
      const p = (f / 12 + k / 3) % 1;
      if (p > 0.8) continue;
      const x = 56 - p * 30, y = 140 - p * 7, r = 5 * (1 - p) + 1;
      disc(x, y, r + 1, hex("#56628e")); disc(x, y, r, hex("#dce4f8")); disc(x - 1, y - 1, r * 0.5, hex("#ffffff"));
    }
    star(132, 46, 11 * pulse(f, 4, 8, 9, 14), hex("#ffffff"), hex("#2a58bc"));
    star(134, 138, 7 * pulse(f, 15, 18, 20, 23), hex("#fff3a6"), hex("#a85c0c"));
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_boot_escape_hi;
},
function(){
const gui_crown_victory_hi = (() => {
  // 勝利の王冠　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 48;
  const GOLD = R("471c08 743608 a45608 cc7c0c e89c14 f8bc2c ffd850 ffee8a fff9c8 ffffff");
  const RED = R("32040f 600a1c 8e1028 bc1c30 e03038 f85450 ff8c7c ffd0c4");
  const SAPH = R("081248 10247e 1a3cb0 2860dc 448cf4 74bcff bce6ff");
  const PEARL = R("7a6c92 a89cbc d0c8dc ecE8f2 fbf9ff ffffff".toLowerCase());
  const tips = [[34, 55, 7], [60, 42, 7], [82, 32, 8.5], [104, 42, 7], [130, 55, 7]];

  const lining = make(() => mPoly([[40, 98], [46, 70], [118, 70], [124, 98]]), {
    r: R("200618 3c0a24 5c1030 7c1a38 9c2a40"), bevel: 8, base: 0.4,
    tex: (x, y) => (noise(x * 0.35, y * 0.8) - 0.5) * 0.3
  });
  const points = make(() => mPoly([[40, 98], [34, 57], [53, 78], [60, 44], [72, 76], [82, 34], [92, 76], [104, 44], [111, 78], [130, 57], [124, 98]]), {
    r: GOLD, bevel: 8, k: 0.75, spec: 2.8, grad: 0.4,
    tex: (x, y) => (noise(x * 0.9, y * 0.12) - 0.5) * 0.14
  });
  const band = make(() => mPoly([[37, 93], [56, 97], [82, 99], [108, 97], [127, 93], [124, 117], [106, 122], [82, 124], [58, 122], [40, 117]]), {
    r: GOLD, bevel: 6, base: 0.6, spec: 2.4, tex: (x, y) => (noise(x * 0.12, y * 1.6) - 0.5) * 0.14
  });
  const balls = tips.map(([x, y, r]) => make(() => mEll(x, y, r), { r: GOLD, bevel: r, k: 0.85, spec: 4, grad: 0.2 }));
  const setting = make(() => mEll(82, 109, 14, 13), { r: GOLD, bevel: 4, base: 0.68 });
  const ruby = make(() => mEll(82, 109, 10, 9.5), { r: RED, bevel: 9, k: 0.8, spec: 4, grad: 0.5 });
  const sides = [56, 108].map(x => [
    make(() => mEll(x, 108, 8.5, 8.5), { r: GOLD, bevel: 3, base: 0.66 }),
    make(() => mEll(x, 108, 5.6, 5.6), { r: SAPH, bevel: 6, k: 0.8, spec: 4, grad: 0.5 })
  ]);

  const crown = bake(() => {
    put(lining); put(points);
    for (const [ax, ay, bx, by] of [[36, 60, 43, 90], [61, 49, 56, 90], [82, 40, 82, 90], [103, 49, 108, 90], [128, 60, 121, 90]]) line(ax, ay, bx, by, GOLD[8]);
    for (const b of balls) put(b);
    put(band);
    for (let x = 40; x <= 124; x++) {
      const k = 1 - ((x - 82) / 45) ** 2;
      dot(x, 93 + 6 * k, GOLD[1]); dot(x, 94 + 6 * k, GOLD[8]);
      dot(x, 112 + 7 * k, GOLD[2]); dot(x, 113 + 7 * k, GOLD[7]);
    }
    for (const x of [43, 68, 96, 121]) { disc(x, x === 68 || x === 96 ? 110 : 107, 3, PEARL[0]); disc(x, x === 68 || x === 96 ? 110 : 107, 2, PEARL[3]); dot(x - 1, x === 68 || x === 96 ? 109 : 106, PEARL[5]); }
    for (const s of sides) { put(s[0]); put(s[1]); }
    put(setting); put(ruby);
    disc(78, 105, 2.4, hex("#ffffff")); dot(85, 113, RED[7]); dot(86, 112, RED[7]);
    line(76, 112, 82, 116, RED[5]);
    for (const [x, y] of tips) { dot(x - 2, y - 3, GOLD[9]); dot(x - 3, y - 2, GOLD[9]); dot(x - 2, y - 2, GOLD[9]); }
    rim(hex("#2c1006"));
  });

  function scene(f) {
    const rot = f / 48 * TAU / 8;
    area(12, 10, 152, 150, (x, y) => {
      const dx = x - 82, dy = y - 80, d = Math.hypot(dx, dy);
      if (d > 69 || d < 38) return 0;
      const br = 63 + Math.sin(f / 48 * TAU * 2) * 1.5;
      if (Math.abs(d - br) < 1.7) return Math.abs(d - br) < 0.8 ? hex("#ffe874") : hex("#f4b82c");
      if (Math.abs(d - br - 5) < 0.7) return ((x + y) & 1) ? 0 : hex("#f4b82c");
      const ray = Math.cos(8 * (Math.atan2(dy, dx) - rot));
      if (d < br - 3 && ray > 0.55) {
        const q = (br - d) / 22;
        const pat = ray > 0.9 ? (x + y) % 2 === 0 : (x % 2 === 0 && y % 2 === 0);
        return pat && q < 1.1 ? hex(q < 0.35 ? "#ffc830" : "#ffdc5c") : 0;
      }
      return 0;
    });
    const dy = Math.round(4 * Math.sin(f / 48 * TAU * 2));
    blit(crown, 0, dy);
    if (f % 24 < 14) sweep(24 + (f % 24) * 11, 5);
    const tw = [[136, 38, 13, 2], [26, 44, 10, 14], [134, 126, 9, 26], [28, 122, 11, 36], [82, 17, 8, 8], [106, 20, 6, 30]];
    for (const [x, y, r, at] of tw) {
      const t = (f - at + 48) % 48;
      star(x, y, r * pulse(t, 0, 4, 6, 12), hex("#fffbe0"), hex("#a4600c"));
    }
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_crown_victory_hi;
},
function(){
const gui_chest_reward_hi = (() => {
  // 報酬の宝箱印　12fps・24コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 24;
  const GOLD = R("431a06 6e3206 9a4e08 c4720c e49414 f8b626 ffd446 ffea7e fff7bc ffffff");
  const AMBER = R("351006 561c06 7c2e08 a4460a c8620e e48016 f49c24 ffba44");
  const RED = R("32040f 600a1c 8e1028 bc1c30 e03038 f85450 ff8c7c ffd0c4");
  const grain = (x, y) => (noise(x * 0.1 + noise(x * 0.05, y * 0.2) * 3, y * 0.75) - 0.5) * 0.17;

  const front = make(() => mPoly([[35, 90], [129, 90], [125, 141], [39, 141]]), { r: GOLD, bevel: 6, base: 0.54, grad: 0.4, tex: grain });
  const panels = [[43, 101, 26, 31], [95, 101, 26, 31]].map(([x, y, w, h]) =>
    make(() => mBox(x, y, w, h, 4), { r: AMBER, bevel: 5, base: 0.62, grad: 0.5, tex: grain, line: "#5a2404" }));
  const rimBand = make(() => mBox(31, 87, 102, 11, 3), { r: GOLD, bevel: 5, base: 0.66, spec: 2.8 });
  const foot = make(() => mBox(37, 134, 90, 10, 3), { r: GOLD, bevel: 5, base: 0.5 });
  const corner = [37, 116].map(x => make(() => mBox(x, 98, 11, 37, 2), { r: GOLD, bevel: 4, base: 0.64, spec: 2.4 }));
  const vRib = make(() => mBox(72, 87, 20, 56, 1), { r: RED, bevel: 5, base: 0.54, tex: (x) => (x > 76 && x < 80 ? 0.2 : x > 86 && x < 89 ? -0.1 : 0) });

  const base = bake(() => {
    put(front);
    for (const p of panels) {
      put(p);
    }
    put(foot);
    for (const c of corner) put(c);
    put(rimBand); put(vRib);
    for (const [x, y] of [[42, 103], [42, 129], [121, 103], [121, 129], [37, 92], [126, 92], [56, 92], [108, 92], [52, 139], [112, 139]]) {
      disc(x, y, 2.6, GOLD[1]); disc(x, y, 1.8, GOLD[6]); dot(x - 1, y - 1, GOLD[9]);
    }
    for (const x of [56, 108]) { poly(starPts(x, 117, 8, 3.4, 4), GOLD[6]); disc(x, 117, 2, GOLD[9]); }
    line(33, 89, 130, 89, GOLD[8]);
    rim(hex("#28100a"));
  });

  const lidShape = [[31, 76], [32, 66], [38, 58], [52, 53], [82, 50], [112, 53], [126, 58], [132, 66], [133, 76]];
  const lidTop = make(() => mPoly(lidShape), { r: GOLD, bevel: 13, k: 0.75, spec: 2.6, grad: 0.36, tex: grain });
  const lidBand = make(() => mBox(29, 70, 106, 10, 3), { r: GOLD, bevel: 4, base: 0.62 });
  const lidRib = make(() => mPoly([[72, 50], [92, 50], [93, 80], [71, 80]]), { r: RED, bevel: 6, base: 0.56, tex: (x) => (x > 75 && x < 79 ? 0.2 : 0) });
  const loopL = make(() => { mPoly([[80, 47], [66, 33], [54, 31], [50, 39], [55, 48], [68, 51]]); cut(() => mPoly([[75, 45], [64, 38], [57, 37], [57, 42], [65, 46]])); }, { r: RED, bevel: 6, k: 0.8, spec: 2.4 });
  const loopR = make(() => { mPoly([[84, 47], [98, 33], [110, 31], [114, 39], [109, 48], [96, 51]]); cut(() => mPoly([[89, 45], [100, 38], [107, 37], [107, 42], [99, 46]])); }, { r: RED, bevel: 6, k: 0.8, spec: 2.4 });
  const tailL = make(() => mPoly([[78, 49], [62, 61], [62, 68], [69, 64], [71, 70], [84, 52]]), { r: RED, bevel: 4 });
  const tailR = make(() => mPoly([[86, 49], [102, 61], [102, 68], [95, 64], [93, 70], [80, 52]]), { r: RED, bevel: 4 });
  const knot = make(() => mBox(74, 40, 16, 14, 6), { r: RED, bevel: 7, k: 0.85, spec: 3 });

  const lid = bake(() => {
    put(lidTop);
    for (const x of [40, 56, 108, 124]) line(x, x === 40 || x === 124 ? 60 : 55, x, 69, GOLD[3]);
    for (const x of [41, 57, 109, 125]) line(x, x === 41 || x === 125 ? 60 : 55, x, 69, GOLD[8]);
    put(lidBand); put(lidRib);
    for (const x of [35, 52, 112, 129]) { disc(x, 75, 2.4, GOLD[1]); disc(x, 75, 1.6, GOLD[7]); }
    put(tailL); put(tailR); put(loopL); put(loopR); put(knot);
    disc(79, 44, 2, RED[7]); line(57, 35, 63, 34, RED[6], 2); line(102, 35, 107, 34, RED[6], 2);
    rim(hex("#28100a"));
  });

  function scene(f) {
    const hop = pulse(f, 2, 7, 8, 13);
    const sq = pulse(f, 12, 15, 16, 19);
    const lift = Math.round(9 + 6 * pulse(f, 3, 9, 14, 22));
    const up = Math.round(hop * 6);
    const sx = 1 + 0.04 * sq, sy = 1 - 0.055 * sq;
    const mouth = 84 - up;
    // 光の筋
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI * 0.93 + k * Math.PI * 0.86 / 8 + 0.04 * Math.sin(f / 24 * TAU + k * 2);
      const len = (k & 1 ? 66 : 54) + 7 * Math.sin(f / 24 * TAU * 2 + k * 1.7);
      for (let r = 30; r < len; r++) {
        const half = 0.5 + (r - 30) * 0.075;
        for (let j = -half; j <= half; j += 0.8) {
          const x = Math.round(82 + Math.cos(a) * r * 1.02 - Math.sin(a) * j);
          const y = Math.round(mouth - 4 + Math.sin(a) * r + Math.cos(a) * j);
          if (r > len - 12 && ((x + y) & 1)) continue;
          if (y > 9 && x > 9 && x < 155) dot(x, y, Math.abs(j) < half * 0.45 ? hex("#fff6b4") : hex("#ffcc34"));
        }
      }
    }
    rim(hex("#e08a10"));
    const top = 66 - lift - up;
    area(35, top, 129, mouth + 8, (x, y) => {
      const q = (y - top) / (mouth + 8 - top), c = Math.abs(x - 82) / 47;
      const flick = noise(x * 0.16, y * 0.14 - f * 0.55);
      const t = q * 0.75 + (1 - c) * 0.55 + (flick - 0.5) * 0.4;
      return t > 0.82 ? hex("#ffffff") : t > 0.62 ? hex("#fff8b8") : t > 0.42 ? hex("#ffe24c") : t > 0.24 ? hex("#ffb41c") : hex("#c4680c");
    });
    blit(base, 0, -up, sx, sy, 82, 141);
    blit(lid, 0, -up - lift + Math.round(sq * 6), sx, 1, 82, 76);
    // 立ちのぼる金の粒
    for (let k = 0; k < 9; k++) {
      const p = ((f / 24) + hash(k, 3)) % 1;
      const x = 42 + hash(k, 7) * 80 + Math.sin(p * 6 + k) * 3, y = mouth - 2 - p * 16;
      if (p < 0.85) star(x, y, p < 0.5 ? 4 : 3, hex("#ffffff"), hex("#c4680c"));
    }
    star(30, 46, 11 * pulse(f, 6, 9, 11, 16), hex("#fffbe0"), hex("#a4600c"));
    star(136, 58, 10 * pulse(f, 13, 16, 18, 23), hex("#fffbe0"), hex("#a4600c"));
    star(140, 122, 8 * pulse(f, 0, 3, 5, 9), hex("#fffbe0"), hex("#a4600c"));
    star(24, 118, 8 * pulse(f, 14, 17, 18, 22), hex("#fffbe0"), hex("#a4600c"));
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_chest_reward_hi;
},
function(){
const gui_key_unlock_hi = (() => {
  // ステージ解放鍵　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 48;
  const GOLD = R("431a06 6e3206 9a4e08 c4720c e49414 f8b626 ffd446 ffea7e fff7bc ffffff");
  const PALE = R("58400c 86661a b0902c d2b440 ecd25e fcea8c fff6c0 fffdea ffffff");
  const brushed = (x, y) => (noise(x * 0.07, y * 1.5) - 0.5) * 0.17 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.05;

  const shackle = make(() => {
    mFn(50, 26, 114, 58, (x, y) => { const d = Math.hypot(x - 82, y - 58); return y <= 58 && d >= 18 && d <= 31; });
    mBox(51, 57, 14, 23, 0);
    mBox(99, 57, 14, 38, 0);
  }, { r: PALE, bevel: 7, k: 0.9, spec: 3.2, grad: 0.3 });
  const body = make(() => mBox(39, 74, 86, 68, 15), { r: GOLD, bevel: 12, k: 0.7, spec: 2.6, grad: 0.42, tex: brushed });
  const plate = make(() => mBox(49, 83, 66, 50, 9), { r: GOLD, bevel: 4, base: 0.6, grad: 0.5, tex: brushed, line: "#8a460a" });
  const boss = make(() => mEll(82, 106, 19), { r: GOLD, bevel: 7, base: 0.58, spec: 3, line: "#6e3206" });

  const lock = bake(() => {
    put(body); put(plate); put(boss);
    disc(82, 102, 8, GOLD[7]);
    poly([[78, 102], [87, 102], [90, 121], [75, 121]], GOLD[7]);
    disc(82, 101, 7, hex("#2a0e06"));
    poly([[79, 102], [85, 102], [88, 119], [76, 119]], hex("#2a0e06"));
    disc(82, 100, 3.5, hex("#10040a"));
    line(78, 119, 86, 119, GOLD[4]);
    for (const [x, y] of [[55, 89], [109, 89], [55, 127], [109, 127]]) {
      disc(x, y, 4, GOLD[1]); disc(x, y, 3, GOLD[5]); disc(x - 1, y - 1, 1.3, GOLD[9]); line(x - 1, y + 1, x + 2, y - 1, GOLD[2]);
    }
    for (const x of [58, 106]) {
      area(x - 10, 71, x + 10, 81, (i, j) => { const d = ((i - x) / 9) ** 2 + ((j - 76) / 4) ** 2; return d > 1 ? 0 : d > 0.55 ? (j > 76 ? GOLD[8] : GOLD[2]) : GOLD[0]; });
    }
    line(46, 82, 46, 118, GOLD[8], 2); line(52, 77, 68, 77, GOLD[8]);
    rim(hex("#28100a"));
  });
  const loop = bake(() => {
    put(shackle);
    line(55, 58, 55, 74, PALE[7], 2);
    for (let a = 3.3; a < 4.6; a += 0.04) dot(82 + Math.cos(a) * 26, 58 + Math.sin(a) * 26, PALE[8]);
    line(52, 76, 63, 76, PALE[2]); line(52, 79, 63, 79, PALE[1]);
    rim(hex("#28100a"));
  });

  function liftAt(f) {
    if (f < 6) return [16, 20, 17, 14, 15, 14][f];
    if (f <= 26) return 14;
    if (f < 32) return Math.round(14 * (1 - ease(f, 26, 31)));
    if (f < 44) return 0;
    return [8, 17, 18, 17][f - 44];
  }

  function scene(f) {
    const lift = liftAt(f), shake = f >= 36 && f < 44 ? (f & 1 ? 2 : -2) : 0;
    const t = (f - 44 + 48) % 48;
    if (t < 16) {
      for (let k = 0; k < 14; k++) {
        const a = -Math.PI * 1.45 + k * Math.PI * 1.9 / 13;
        const r = 14 + t * (k & 1 ? 2.6 : 2.0);
        if (r > 45) continue;
        const x = 58 + Math.cos(a) * r, y = 64 + Math.sin(a) * r;
        if (t < 9) line(58 + Math.cos(a) * (r - 8), 64 + Math.sin(a) * (r - 8), x, y, hex("#ffb41c"), 2);
        star(x, y, 6 - t * 0.28, hex("#fff6b4"), hex("#b0600a"));
      }
      if (t < 5) star(58, 66, 22 - t * 3, hex("#ffffff"), hex("#e08a10"));
    }
    blit(lock, shake, 0);
    // 金具は本体の穴より上だけを見せる
    for (let y = 3; y <= 76; y++) for (let x = 1; x < S - 1; x++) {
      const c = loop[(y + lift) * S + x - shake];
      if (c && (y < 76 || c !== hex("#28100a"))) G[y * S + x] = c;
    }
    if (t < 6) star(58, 74, 14 - t * 2, hex("#ffffff"), hex("#e08a10"));
    if (f >= 10 && f < 24) sweep(34 + (f - 10) * 10, 5);
    const tw = [[134, 46, 12, 6], [28, 112, 9, 17], [138, 122, 9, 22], [118, 20, 7, 12], [28, 34, 10, 30]];
    for (const [x, y, r, at] of tw) {
      const s = (f - at + 48) % 48;
      star(x, y, r * pulse(s, 0, 4, 6, 11), hex("#fffbe0"), hex("#a4600c"));
    }
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_key_unlock_hi;
},
function(){
const gui_hourglass_timer_hi = (() => {
  // 制限時間砂時計　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 48;
  const RED = R("32040f 600a1c 8e1028 bc1c30 e03038 f85450 ff8c7c ffd0c4");
  const GOLD = R("4a2008 7a3c0a a85c0c d08212 eca81e fac83a ffe26a fff3a6 fffde0");
  const GLASS = R("3c5ca8 5882c8 76a4e0 94c0ee b2d8f8 d2ecff f2fbff");
  const SAND = R("8a7aa4 b0a2c2 d2c8de ebe6f2 faf8fd ffffff");

  const halfW = y => {
    const s = Math.abs(y - 82) / 46;
    const w = 4 + 25 * Math.pow(Math.sin(Math.min(1, s / 0.72) * Math.PI / 2), 1.4);
    return s > 0.8 ? w - (s - 0.8) * (s - 0.8) * 130 : w;
  };
  const wood = (x, y) => (noise(x * 0.12, y * 0.9 + noise(x * 0.05, y) * 2) - 0.5) * 0.2;
  const plates = [20, 128].map(y => make(() => mBox(42, y, 81, 17, 6), { r: RED, bevel: 7, k: 0.75, spec: 2.6, tex: wood }));
  const trims = [34, 126].map(y => make(() => mBox(46, y, 73, 6, 2), { r: GOLD, bevel: 3, base: 0.66 }));
  const posts = [47, 117].map(x => make(() => { mCap(x, 40, x, 126, 4); mEll(x, 62, 6, 3.5); mEll(x, 104, 6, 3.5); }, { r: RED, bevel: 5, k: 0.85, spec: 3 }));
  const knobs = [[82, 19], [82, 146]].map(([x, y]) => make(() => mEll(x, y, 9, 4), { r: GOLD, bevel: 4, spec: 3 }));

  const frameBuf = bake(() => {
    put(posts[0]); put(posts[1]);
    put(knobs[0]); put(knobs[1]);
    for (const p of plates) put(p);
    for (const t of trims) put(t);
    for (const y of [23, 131]) { line(49, y, 115, y, RED[6]); }
    for (const x of [52, 112]) for (const y of [29, 137]) { disc(x, y, 3, GOLD[1]); disc(x, y, 2, GOLD[6]); dot(x - 1, y - 1, GOLD[8]); }
    for (const y of [29, 137]) { poly(starPts(82, y, 5, 2.4, 4), GOLD[6]); dot(82, y, GOLD[8]); }
    rim(hex("#26061a"));
  });

  function glass(a, slide) {
    const yTop = 46 - slide + 32 * Math.pow(a, 0.85);
    const topH = 36 - slide * 0;
    const dip = 8 * Math.sin(Math.PI * a);
    const level = 130 - 36 * a, mound = 13 * Math.sin(Math.PI * a);
    for (let y = 36; y <= 128; y++) {
      const w = halfW(y);
      for (let x = Math.ceil(82 - w - 2); x <= 82 + w + 2; x++) {
        const dx = x - 82, ax = Math.abs(dx);
        let c;
        if (ax > w) c = dx < 0 ? GLASS[1] : GLASS[0];
        else {
          const q = dx / w;
          c = tone(GLASS, 0.62 - q * 0.22 - Math.abs(q) * q * q * 0.2 + (y < 82 ? 0.04 : 0), x, y);
          let sand = false, surf = false;
          if (y < 82 && a < 0.999) {
            const s = yTop + dip * Math.max(0, 1 - ax / 24);
            const end = slide ? yTop + topH - 2 : 82;
            sand = y >= s && y <= end;
            surf = sand && y < s + 2;
          } else if (y >= 82 && a > 0.001) {
            const s = level + mound * (Math.min(1, ax / 24) - 0.55);
            sand = y >= s;
            surf = sand && y < s + 2;
          }
          if (sand) {
            const gr = hash(x, y + (slide | 0));
            c = surf ? SAND[5] : tone(SAND, 0.74 - q * 0.3 - Math.max(0, q - 0.55) * 0.5 + (gr > 0.86 ? 0.16 : gr < 0.14 ? -0.2 : 0), x, y);
          }
          if (ax > w - 2) c = dx < 0 ? GLASS[5] : GLASS[2];
        }
        dot(x, y, c);
      }
    }
  }
  function shine() {
    for (let y = 42; y <= 122; y++) {
      const w = halfW(y);
      if (w < 12) continue;
      dot(82 - w + 4, y, GLASS[6]); dot(82 - w + 5, y, GLASS[6]);
      if (y % 40 > 14) dot(82 + w - 5, y, GLASS[5]);
    }
  }

  function body(f) {
    const a = clamp(f / 36);
    const slide = f >= 44 ? Math.round(12 * (1 - ease(f, 43, 48))) : 0;
    glass(f >= 44 ? 0 : a, slide);
    if (a > 0 && a < 1 && f < 36) {
      const end = Math.round(130 - 36 * a - 7 * Math.sin(Math.PI * a));
      for (let y = 80; y < end; y++) {
        dot(81, y, (y - f * 3 + 300) % 7 < 5 ? SAND[5] : SAND[2]);
        dot(82, y, (y - f * 3 + 303) % 7 < 4 ? SAND[4] : SAND[1]);
      }
      for (let k = 0; k < 5; k++) dot(77 + hash(k, f) * 10, end - hash(f, k) * 5, SAND[5]);
    }
    shine();
    rim(hex("#1c2658"));
    blit(frameBuf);
  }

  function scene(f) {
    if (f >= 36 && f < 44) {
      const whole = bake(() => body(36));
      const q = ease(f, 35, 44);
      spin(whole, Math.PI * q, 82, 82, 1 - 0.13 * Math.sin(Math.PI * q));
    } else {
      const beat = Math.pow(Math.max(0, Math.sin(f / 36 * TAU * 3)), 4);
      const whole = bake(() => body(f));
      blit(whole, 0, 0, 1 + 0.035 * beat, 1 + 0.03 * beat);
    }
    star(136, 46, 11 * pulse(f, 6, 10, 12, 17), hex("#fffbe0"), hex("#a4600c"));
    star(28, 116, 10 * pulse(f, 22, 26, 28, 33), hex("#fffbe0"), hex("#a4600c"));
    star(28, 50, 8 * pulse(f, 38, 41, 43, 47), hex("#fffbe0"), hex("#a4600c"));
    for (let k = 0; k < 4; k++) {
      const an = f / 48 * TAU + k * TAU / 4;
      if (f >= 36) star(82 + Math.cos(an * 4) * 62, 82 + Math.sin(an * 4) * 62, 6, hex("#ffffff"), hex("#8e1028"));
    }
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_hourglass_timer_hi;
},
function(){
const gui_dice_random_hi = (() => {
  // ランダム決定印　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N);
  const hA = new Float32Array(N), hB = new Float32Array(N);
  const colMap = new Int16Array(S);
  let G = new Uint32Array(N), mx0 = S, my0 = S, mx1 = 0, my1 = 0, mv = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(list) { return list.split(" ").map(v => hex("#" + v)); }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + BY[(y & 3) * 4 + (x & 3)] * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function ease(t, a, b) { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return Math.min(ease(t, a, b), 1 - ease(t, c, d)); }

  // 画面への直接描画
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) G[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const v = fn(x, y); if (v) G[y * S + x] = v; }
  }
  function disc(cx, cy, r, c) {
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.5 ? c : 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w <= 2) { dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c); }
      else disc(x, y, w / 2, c);
    }
  }
  // 4方向に尖る光の星
  function star(cx, cy, r, core, edge) {
    if (r < 1.5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const k = Math.pow(r, 0.6) + 0.2;
    const hit = (x, y) => Math.pow(Math.abs(x - cx), 0.6) + Math.pow(Math.abs(y - cy), 0.6) <= k;
    area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
      if (hit(x, y)) return core;
      return edge && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1)) ? edge : 0;
    });
  }
  function starPts(cx, cy, r, r2, n = 5, a0 = -Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, q = i & 1 ? r2 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  }

  // 形(マスク)の指定
  function mset(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    mask[y * S + x] = mv;
    if (mv) {
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  function mFn(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (fn(x, y)) mset(x, y);
  }
  function mEll(cx, cy, rx, ry = rx) {
    mFn(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02);
  }
  function mBox(x0, y0, w, h, r = 0) {
    const x1 = x0 + w, y1 = y0 + h;
    mFn(x0, y0, x1, y1, (x, y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function mCap(ax, ay, bx, by, r0, r1 = r0) {
    const m = Math.max(r0, r1), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    mFn(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => {
      const s = clamp(((x - ax) * dx + (y - ay) * dy) / L), r = r0 + (r1 - r0) * s;
      return (x - ax - dx * s) ** 2 + (y - ay - dy * s) ** 2 <= r * r + 0.4;
    });
  }
  function spans(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.01); y <= hi; y++) {
      const s = Math.min(hi - 0.02, y + 0.013), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) fn(x, y);
    }
  }
  function mPoly(p) { spans(p, mset); }
  function poly(p, c) { spans(p, (x, y) => dot(x, y, typeof c === "function" ? c(x, y) : c)); }
  function cut(fn) { mv = 0; fn(); mv = 1; }

  // 形を距離場でふくらませ、左上光源の多段階陰影と質感を焼き込んだ部品を作る
  function make(shape, o) {
    mask.fill(0); mx0 = my0 = S; mx1 = my1 = 0; mv = 1;
    shape();
    const ax = mx0 - 1, ay = my0 - 1, bx = mx1 + 1, by = my1 + 1, B = o.bevel || 7;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      hA[i] = mask[i] ? Math.min(hA[i - 1] + 1, hA[i - S] + 1, hA[i - S - 1] + 1.41, hA[i - S + 1] + 1.41) : 0;
      hB[i] = 0;
    }
    for (let y = by; y >= ay; y--) for (let x = bx; x >= ax; x--) {
      const i = y * S + x;
      if (mask[i]) hA[i] = Math.min(hA[i], hA[i + 1] + 1, hA[i + S] + 1, hA[i + S + 1] + 1.41, hA[i + S - 1] + 1.41);
    }
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x, k = Math.min(1, hA[i] / B);
      hA[i] = B * Math.sqrt(k * (2 - k));
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? hB : hA, dst = pass ? hA : hB;
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        dst[i] = mask[i] ? (src[i] * 2 + src[i - 1] + src[i + 1] + src[i - S] + src[i + S]) / 6 : 0;
      }
    }
    const idx = [], col = [], ol = [], w = bx - ax || 1, h = by - ay || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.58 : o.k;
    const grad = o.grad === undefined ? 0.34 : o.grad, spec = o.spec === undefined ? 1.6 : o.spec;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) ol.push(i);
        continue;
      }
      let nx = (hA[i - 1] - hA[i + 1]) * 0.62, ny = (hA[i - S] - hA[i + S]) * 0.62;
      const len = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= len; ny /= len;
      const lum = -0.5 * nx - 0.62 * ny + 0.6 / len;
      let t = base + (lum - 0.6) * k + (0.5 - (x - ax) / w * 0.45 - (y - ay) / h * 0.55) * grad;
      if (lum > 0.9) t += (lum - 0.9) * spec;
      if (nx + ny > 0.45 && hA[i] < B * 0.75) t += 0.14;
      if (o.tex) t += o.tex(x, y);
      idx.push(i);
      col.push(tone(o.pick && o.pick(x, y) || o.r, t, x, y));
    }
    return { i: Int32Array.from(idx), c: Uint32Array.from(col), o: Int32Array.from(ol), line: o.line === 0 ? 0 : hex(o.line || "#241228") };
  }
  function put(L, dx = 0, dy = 0) {
    const d = Math.round(dy) * S + Math.round(dx);
    if (L.line) for (let k = 0; k < L.o.length; k++) G[L.o[k] + d] = L.line;
    for (let k = 0; k < L.i.length; k++) G[L.i[k] + d] = L.c[k];
  }
  function bake(fn) {
    const buf = new Uint32Array(N), prev = G;
    G = buf; fn(); G = prev;
    return buf;
  }
  // 透明部分との境目に輪郭を足す
  function rim(c) {
    mask.fill(0);
    for (let i = S; i < N - S; i++) if (!G[i] && (G[i - 1] || G[i + 1] || G[i - S] || G[i + S])) mask[i] = 1;
    for (let i = S; i < N - S; i++) if (mask[i]) G[i] = c;
  }
  // 拡大縮小・移動して重ねる
  function blit(src, dx = 0, dy = 0, sx = 1, sy = 1, ax = 82, ay = 82) {
    for (let x = 0; x < S; x++) {
      const u = Math.round(ax + (x - dx - ax) / sx);
      colMap[x] = u >= 0 && u < S ? u : -1;
    }
    for (let y = 0; y < S; y++) {
      const v = Math.round(ay + (y - dy - ay) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 0; x < S; x++) {
        const u = colMap[x];
        if (u >= 0 && src[v * S + u]) G[y * S + x] = src[v * S + u];
      }
    }
  }
  function spin(src, a, cx, cy, sc = 1, dx = 0, dy = 0) {
    const c = Math.cos(a) / sc, s = Math.sin(a) / sc;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * c + Y * s), v = Math.round(cy - X * s + Y * c);
      if (u >= 0 && v >= 0 && u < S && v < S && src[v * S + u]) G[y * S + x] = src[v * S + u];
    }
  }
  function lighten(c) { return (0xff000000 | (((c & 0x00fefefe) >>> 1) + 0x007f7f7f)) >>> 0; }
  // 斜めに走る光沢
  function sweep(pos, w) {
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -w || d > w) continue;
      const i = y * S + x, c = G[i];
      if (c && (c & 255) + (c >>> 8 & 255) + (c >>> 16 & 255) > 170) G[i] = lighten(c);
    }
  }

  const LOOP = 48;
  const IVORY = R("46467a 64649a 8689b6 a9add0 c9cde6 e2e5f4 f3f5fd ffffff");
  const PIP = R("120a2a 24184a 3c2e6c 5a4a90");
  const REDPIP = R("4c0612 8a1024 c4222e f04c44 ff9c8c");
  const GLOW = R("8a3c06 d07c0c ffb81c ffe660 fffde0");
  const INK = hex("#241c3c");
  const A = 0.48, B = 0.48;
  const FACES = [
    [[0, 1, 0], [1, 0, 0], [0, 0, 1], [[0, 0]]],
    [[0, -1, 0], [1, 0, 0], [0, 0, -1], [[-A, -B], [A, -B], [-A, 0], [A, 0], [-A, B], [A, B]]],
    [[0, 0, 1], [1, 0, 0], [0, -1, 0], [[-A, -B], [A, B]]],
    [[0, 0, -1], [-1, 0, 0], [0, -1, 0], [[-A, -B], [A, -B], [0, 0], [-A, B], [A, B]]],
    [[1, 0, 0], [0, 0, -1], [0, -1, 0], [[-A, -B], [0, 0], [A, B]]],
    [[-1, 0, 0], [0, 0, 1], [0, -1, 0], [[-A, -B], [A, -B], [-A, B], [A, B]]]
  ];

  function rotate(v, yaw) {
    let x = v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw), z = -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw), y = v[1];
    const pitch = 0.56, roll = -0.21;
    const y2 = y * Math.cos(pitch) - z * Math.sin(pitch);
    z = y * Math.sin(pitch) + z * Math.cos(pitch);
    return [x * Math.cos(roll) - y2 * Math.sin(roll), x * Math.sin(roll) + y2 * Math.cos(roll), z];
  }
  function hull(pts) {
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = list => {
      const h = [];
      for (const p of list) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }
      h.pop();
      return h;
    };
    return half(pts).concat(half(pts.slice().reverse()));
  }

  function die(cx, cy, s, yaw, f) {
    const corners = [];
    for (let i = 0; i < 8; i++) {
      const p = rotate([(i & 1 ? 1 : -1), (i & 2 ? 1 : -1), (i & 4 ? 1 : -1)], yaw);
      corners.push([cx + p[0] * s * 0.95, cy - p[1] * s * 0.95]);
    }
    const outline = hull(corners);
    poly(outline, (x, y) => tone(IVORY, 0.72 - (x - cx) / 190 - (y - cy) / 150, x, y));
    for (const [n0, u0, v0, pips] of FACES) {
      const n = rotate(n0, yaw);
      if (n[2] <= 0.03) continue;
      const u = rotate(u0, yaw), v = rotate(v0, yaw);
      const ox = cx + n[0] * s, oy = cy - n[1] * s;
      const ux = u[0] * s, uy = -u[1] * s, vx = v[0] * s, vy = -v[1] * s;
      const det = ux * vy - uy * vx;
      if (Math.abs(det) < 1) continue;
      const lum = -0.5 * n[0] + 0.66 * n[1] + 0.56 * n[2];
      const glow = n0[1] === 0 && n[2] > 0.72;
      const hx = Math.abs(ux) + Math.abs(vx), hy = Math.abs(uy) + Math.abs(vy);
      area(ox - hx, oy - hy, ox + hx, oy + hy, (x, y) => {
        const dx = x - ox, dy = y - oy;
        const a = (dx * vy - dy * vx) / det, b = (ux * dy - uy * dx) / det;
        const qa = Math.max(Math.abs(a) - 0.66, 0), qb = Math.max(Math.abs(b) - 0.66, 0);
        const edge = Math.hypot(qa, qb);
        if (edge > 0.29 || Math.abs(a) > 0.95 || Math.abs(b) > 0.95) return 0;
        let pr = 0.2;
        if (n0[1] === 1) pr = 0.33;
        for (const [pa, pb] of pips) {
          const d = Math.hypot(a - pa, b - pb);
          if (d > pr + 0.06) continue;
          if (d > pr) return tone(IVORY, 0.3 + lum * 0.3, x, y);
          const deep = 0.45 + (a - pa + b - pb) / pr * 0.3;
          if (n0[1] === 1) return tone(REDPIP, deep - 0.1 + (d < pr * 0.8 ? 0 : -0.2), x, y);
          return glow ? tone(GLOW, 0.95 - d / pr * 0.6, x, y) : tone(PIP, deep, x, y);
        }
        let t = 0.3 + 0.62 * Math.max(0, lum) - (a + b) * 0.07 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.05;
        if (edge > 0.22) t += a + b < 0 ? 0.14 : -0.1;
        return tone(IVORY, t, x, y);
      });
      if (glow) {
        const k = (n[2] - 0.72) / 0.2;
        for (const [pa, pb] of pips) star(ox + ux * pa + vx * pb, oy + uy * pa + vy * pb, Math.min(1, k) * (6 + 3 * Math.sin(f * 1.3 + pa * 5 + pb * 3)), hex("#fffde0"), hex("#d07c0c"));
      }
    }
  }

  function orbit(f, front) {
    for (let k = 0; k < 4; k++) {
      const a = f / 48 * TAU + k * TAU / 4 + 0.5;
      if ((Math.sin(a) > 0) !== front) continue;
      const x = 82 + Math.cos(a) * 60, y = 90 + Math.sin(a) * 30 - Math.cos(a) * 16;
      for (let j = 1; j <= 5; j++) {
        const b = a - j * 0.075;
        disc(82 + Math.cos(b) * 60, 90 + Math.sin(b) * 30 - Math.cos(b) * 16, j < 3 ? 1.4 : 0.6, j < 3 ? hex("#e89c14") : hex("#6a8ae0"));
      }
      const r = (front ? 9 : 6) + (k & 1) * 2;
      star(x, y, r, k & 1 ? hex("#fff0a0") : hex("#dff4ff"), k & 1 ? hex("#a4600c") : hex("#2850a8"));
    }
  }

  function scene(f) {
    const cy = 82 + Math.round(4 * Math.sin(f / 48 * TAU * 2));
    orbit(f, false);
    const cube = bake(() => { die(82, cy, 34, f / 48 * TAU + 0.62, f); rim(INK); });
    blit(cube);
    orbit(f, true);
  }

  const memo = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!memo[f]) memo[f] = bake(() => scene(f));
    screen.set(memo[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_dice_random_hi;
}
]);
