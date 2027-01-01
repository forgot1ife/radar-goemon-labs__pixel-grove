window.pixelBatch("9511-hi",[
function(){
const gui_trophy_rank_hi = (() => {
  // 大会トロフィー　12fps・48コマ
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
  const RED = R("32040f 600a1c 8e1028 bc1c30 e03038 f85450 ff8c7c ffd0c4");
  const WOOD = R("1a0808 30100e 4a1a14 66281a 844020 a25c2c c07c40");
  const mirror = (x) => {
    const u = (x - 82) / 36;
    if (u > -0.66 && u < -0.46) return 0.22;
    if (u > -0.4 && u < -0.33) return 0.12;
    if (u > 0.3 && u < 0.56) return -0.17;
    if (u > 0.74) return 0.12;
    return 0;
  };

  const handles = [[46, -1], [118, 1]].map(([cx, side]) => make(() => {
    mFn(cx - 23, 30, cx + 23, 78, (x, y) => {
      const o = ((x - cx) / 22) ** 2 + ((y - 54) / 21) ** 2, i = ((x - cx) / 12.5) ** 2 + ((y - 52) / 11.5) ** 2;
      return (x - cx) * side >= -3 && o <= 1 && i >= 1;
    });
    mEll(cx + side * 3, 73, 6, 4.5);
  }, { r: GOLD, bevel: 5, k: 0.85, spec: 3 }));
  const bowl = make(() => mPoly([[45, 33], [119, 33], [117, 54], [112, 70], [102, 83], [92, 90], [72, 90], [62, 83], [52, 70], [47, 54]]), {
    r: GOLD, bevel: 17, k: 0.62, spec: 2.4, grad: 0.4, tex: mirror
  });
  const lipOuter = make(() => mEll(82, 33, 40, 9), { r: GOLD, bevel: 5, base: 0.66, spec: 3 });
  const stem = make(() => mPoly([[74, 89], [90, 89], [87, 98], [89, 103], [96, 110], [68, 110], [75, 103], [77, 98]]), { r: GOLD, bevel: 6, k: 0.8, spec: 2.8 });
  const knob = make(() => mEll(82, 97, 11, 5.5), { r: GOLD, bevel: 5, spec: 3.2 });
  const foot = make(() => mBox(60, 108, 44, 10, 4), { r: GOLD, bevel: 4, base: 0.6, spec: 2.5 });
  const block = make(() => mPoly([[55, 117], [109, 117], [115, 142], [49, 142]]), {
    r: WOOD, bevel: 5, base: 0.55,
    tex: (x, y) => (noise(x * 0.07 + noise(x * 0.04, y * 0.1) * 4, y * 0.8) - 0.5) * 0.36
  });
  const plaque = make(() => mBox(63, 123, 38, 13, 2), { r: GOLD, bevel: 3, base: 0.62, tex: (x, y) => (noise(x * 0.1, y * 1.6) - 0.5) * 0.14 });
  const emblem = make(() => mPoly(starPts(82, 60, 18, 7.8)), { r: RED, bevel: 6, k: 0.85, spec: 2.6, base: 0.6, line: "#5a1404" });

  const cup = bake(() => {
    put(handles[0]); put(handles[1]);
    put(block); put(plaque); put(foot); put(stem); put(knob);
    put(bowl); put(lipOuter);
    area(46, 27, 118, 40, (x, y) => {
      const d = ((x - 82) / 33) ** 2 + ((y - 33) / 5.6) ** 2;
      if (d > 1) return 0;
      if (d > 0.82) return y < 33 ? GOLD[1] : GOLD[8];
      return tone(GOLD, 0.12 + (y - 28) / 24 + (x - 82) / 130, x, y);
    });
    put(emblem);
    poly(starPts(82, 60, 25, 25, 1), 0);
    line(82, 44, 78, 54, RED[6]); line(78, 54, 68, 55, RED[6]);
    for (let x = 54; x <= 110; x++) {
      const q = 1 - ((x - 82) / 34) ** 2;
      dot(x, 76 + 6 * q, GOLD[2]); dot(x, 77 + 6 * q, GOLD[8]);
    }
    for (const x of [68, 96]) { disc(x, 129, 2, GOLD[2]); dot(x - 1, 128, GOLD[9]); }
    poly(starPts(82, 130, 5, 2.3), GOLD[2]);
    line(57, 119, 107, 119, WOOD[6]);
    rim(hex("#28100a"));
  });

  function scene(f) {
    const bob = f < 24 ? Math.round(3 * pulse(f, 0, 6, 14, 22)) : 0;
    blit(cup, 0, -bob, 1, 1);
    if (f >= 8 && f < 24) sweep(20 + (f - 8) * 10, 6);
    if (f >= 30 && f < 42) sweep(40 + (f - 30) * 12, 3);
    const tw = [[134, 24, 14, 0], [28, 26, 11, 12], [138, 102, 10, 24], [28, 100, 10, 36], [108, 16, 7, 40], [60, 17, 6, 18]];
    for (const [x, y, r, at] of tw) {
      const t = (f - at + 48 + 5) % 48;
      star(x, y, r * pulse(t, 0, 5, 9, 15), hex("#fffbe0"), hex("#a4600c"));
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
return gui_trophy_rank_hi;
},
function(){
const gui_book_encyclopedia_hi = (() => {
  // 図鑑アイコン　12fps・48コマ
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
  const BLUE = R("080e30 101c52 182e74 224496 2e5cb6 4078d0 5a98e4 86bcf4 c0e0ff");
  const PAPER = R("6a5438 927858 bca07a d8c29c ecdcb8 f8eed2 fffaea");
  const WHITE = R("66669a 9494bc bcbcda dcdcee f0f0fa ffffff");
  const leather = (x, y) => (noise(x * 0.62, y * 0.62) - 0.5) * 0.12 + (noise(x * 0.16, y * 0.16) - 0.5) * 0.12;

  const back = make(() => mBox(36, 22, 98, 124, 7), { r: BLUE, bevel: 5, base: 0.4, tex: leather });
  const pages = make(() => mPoly([[44, 26], [128, 26], [130, 140], [44, 141]]), {
    r: PAPER, bevel: 4, base: 0.74, grad: 0.24,
    tex: (x, y) => x > 118 && x % 3 === 0 ? -0.24 : y > 132 && y % 3 === 0 ? -0.24 : (noise(x * 0.3, y * 0.3) - 0.5) * 0.05
  });
  const cover = make(() => mBox(34, 17, 90, 118, 6), { r: BLUE, bevel: 7, k: 0.65, spec: 2.4, grad: 0.42, tex: leather });
  const spine = make(() => mBox(34, 17, 15, 118, 5), { r: BLUE, bevel: 7, k: 0.9, base: 0.44, tex: leather });
  const corners = [[[104, 19], [122, 19], [122, 37]], [[122, 115], [122, 133], [104, 133]]].map(p =>
    make(() => mPoly(p), { r: GOLD, bevel: 4, base: 0.64, spec: 2.8 }));
  const ring = make(() => { mEll(86, 74, 29); cut(() => mEll(86, 74, 23)); }, { r: GOLD, bevel: 4, k: 0.9, spec: 3 });
  const medal = make(() => mEll(86, 74, 23), { r: BLUE, bevel: 14, base: 0.34, line: 0 });
  const emblem = make(() => mPoly(starPts(86, 74, 21, 9)), { r: GOLD, bevel: 7, k: 0.85, spec: 2.8, base: 0.64 });
  const ridges = [30, 52, 96, 118].map(y => make(() => mBox(35, y, 14, 6, 2), { r: GOLD, bevel: 3, base: 0.6 }));

  const front = bake(() => {
    put(cover); put(spine);
    for (const r of ridges) put(r);
    line(50, 20, 50, 132, BLUE[0]); line(51, 20, 51, 132, BLUE[6]);
    for (const [x0, y0, x1, y1] of [[56, 24, 100, 24], [56, 128, 100, 128], [56, 24, 56, 128], [116, 41, 116, 111]]) {
      line(x0, y0, x1, y1, GOLD[4], 2); line(x0, y0, x1, y1, GOLD[7]);
    }
    for (const c of corners) put(c);
    for (const [x, y] of [[117, 24], [117, 128]]) { disc(x, y, 2, GOLD[2]); dot(x - 1, y - 1, GOLD[9]); }
    put(medal); put(ring); put(emblem);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16;
      disc(86 + Math.cos(a) * 26, 74 + Math.sin(a) * 26, 1.2, GOLD[2]);
    }
    for (const x of [72, 86, 100]) { poly(starPts(x, x === 86 ? 115 : 114, 4, 1.8, 4), GOLD[6]); poly(starPts(x, x === 86 ? 33 : 34, 4, 1.8, 4), GOLD[6]); }
    rim(hex("#120a28"));
  });
  const under = bake(() => { put(back); put(pages); rim(hex("#120a28")); });

  function scene(f) {
    const o = pulse(f, 5, 15, 29, 41);
    blit(under);
    // 表紙は背を軸に開き、手前の端が少し大きくなる
    const sx = 1 - 0.23 * o, x0 = 33, x1 = x0 + 92 * sx;
    if (o > 0.05) {
      area(x1 - 4, 30, x1 + 14 * o, 132, (x, y) => {
        const q = (x - x1) / (14 * o);
        return q < 0.4 ? hex("#fffbe0") : q < 0.7 ? (((x + y) & 1) ? hex("#ffe478") : hex("#fffbe0")) : ((x & 1) && (y & 1) ? hex("#ffc83c") : 0);
      });
    }
    for (let x = x0 - 1; x <= x1 + 1; x++) {
      const u = Math.round(x0 + (x - x0) / sx);
      const vs = 1 + 0.075 * o * clamp((u - x0) / 92);
      for (let y = 6; y < 158; y++) {
        const v = Math.round(76 + (y - 76) / vs);
        const c = u >= 0 && u < S && v >= 0 && v < S ? front[v * S + u] : 0;
        if (c) dot(x, y, c);
      }
    }
    const sway = Math.round(2.4 * Math.sin(f / 48 * TAU * 2));
    const ribbon = make(() => mPoly([[94, 137], [108, 137], [108 + sway, 154], [101 + sway, 148], [94 + sway, 154]]), {
      r: WHITE, bevel: 4, base: 0.68, tex: x => x > 98 && x < 101 ? -0.1 : 0
    });
    put(ribbon);
    if (f >= 16 && f < 30) sweep(24 + (f - 16) * 12, 5);
    const g = pulse(f, 14, 19, 22, 28);
    star(86 * sx + x0 * (1 - sx), 55, 17 * g, hex("#fffbe0"), hex("#c4720c"));
    for (let k = 0; k < 5; k++) {
      const t = (f - 12 - k * 4 + 48) % 48;
      if (t < 16 && o > 0.1) star(x1 + 6 + t * 0.9, 112 - k * 19 - t * 1.1, 6 - t * 0.25, hex("#fffbe0"), hex("#c4720c"));
    }
    star(142, 28, 9 * pulse(f, 38, 41, 43, 47), hex("#fffbe0"), hex("#c4720c"));
    star(22, 128, 8 * pulse(f, 0, 3, 5, 10), hex("#fffbe0"), hex("#c4720c"));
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
return gui_book_encyclopedia_hi;
},
function(){
const gui_chat_guild_hi = (() => {
  // ギルド会話印　12fps・32コマ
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

  const LOOP = 32;
  const BLUE = R("101c52 182e74 224496 2e60bc 3c7edc 529cf2 78bcfc aadcff dcf2ff ffffff");
  const YELLOW = R("5a2406 8a3c06 b45e08 da8a10 f4ac1c ffc82c ffdc4c ffee86 fff9c4 ffffff");
  const WHITE = R("6a74a6 929cc4 bac2de dce2f2 f2f5fd ffffff");
  const BROWN = R("2c0e06 4c1c08 72300c 9c4a12 c46c1c e49430");
  const fine = (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.05;

  const blueLayer = make(() => { mBox(14, 25, 90, 58, 23); mPoly([[31, 74], [52, 81], [24, 101]]); }, { r: BLUE, bevel: 14, k: 0.7, spec: 2.4, grad: 0.44, tex: fine });
  const yellowLayer = make(() => { mBox(61, 70, 90, 57, 23); mPoly([[113, 120], [134, 118], [141, 145]]); }, { r: YELLOW, bevel: 14, k: 0.7, spec: 2.4, grad: 0.44, tex: fine });
  const whiteDot = make(() => mEll(40, 40, 7.6), { r: WHITE, bevel: 8, k: 0.7, spec: 3, line: "#17296b" });
  const brownDot = make(() => mEll(40, 40, 7.6), { r: BROWN, bevel: 8, k: 0.9, spec: 3, line: "#5a2406" });

  function gloss(x0, y0, ramp) {
    for (let x = 0; x <= 40; x++) {
      const y = y0 + Math.round(((x - 26) / 26) ** 2 * 6);
      dot(x0 + x, y, ramp[9]); dot(x0 + x, y + 1, ramp[9]); if (x > 5 && x < 34) dot(x0 + x, y + 2, ramp[7]);
    }
    disc(x0 - 3, y0 + 13, 2.2, ramp[9]);
  }
  const blue = bake(() => { put(blueLayer); gloss(29, 30, BLUE); rim(hex("#0e1440")); });
  const yellow = bake(() => { put(yellowLayer); gloss(77, 75, YELLOW); rim(hex("#3a1404")); });

  // 弾むときの伸び縮み
  function motion(t) {
    const jump = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
    const squash = t >= 11 && t < 16 ? Math.sin((t - 11) / 5 * Math.PI) : 0;
    return { dy: -6 * jump + 3 * squash, sx: 1 - 0.035 * jump + 0.045 * squash, sy: 1 + 0.06 * jump - 0.055 * squash };
  }
  function bubble(buf, t, ax, ay, cx, cy, layer) {
    const m = motion(t);
    blit(buf, 0, Math.round(m.dy), m.sx, m.sy, ax, ay);
    for (let k = 0; k < 3; k++) {
      const s = t - k * 3;
      const hop = s >= 0 && s < 8 ? Math.sin(s / 8 * Math.PI) : 0;
      const x = ax + (cx + (k - 1) * 22 - ax) * m.sx;
      const y = ay + (cy - ay) * m.sy + m.dy - 6 * hop;
      put(layer, x - 40, y - 40);
    }
  }

  function scene(f) {
    bubble(blue, f, 58, 82, 58, 56, whiteDot);
    bubble(yellow, (f + 16) % 32, 106, 126, 106, 99, brownDot);
    star(130, 40, 11 * pulse(f, 3, 7, 9, 14), hex("#ffffff"), hex("#2e60bc"));
    star(142, 56, 6 * pulse(f, 6, 10, 11, 15), hex("#ffffff"), hex("#2e60bc"));
    star(36, 122, 11 * pulse(f, 19, 23, 25, 30), hex("#fff6b4"), hex("#b45e08"));
    star(24, 136, 6 * pulse(f, 22, 26, 27, 31), hex("#fff6b4"), hex("#b45e08"));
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
return gui_chat_guild_hi;
},
function(){
const gui_settings_gear_ui_hi = (() => {
  // オプション歯車　12fps・24コマ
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
  const SILVER = R("1c2240 2e385a 455274 61709a 8292b4 a6b4d0 c8d4e8 e4ecf8 ffffff");
  const GOLD = R("431a06 6e3206 9a4e08 c4720c e49414 f8b626 ffd446 ffea7e fff7bc ffffff");
  const brushed = (cx, cy) => (x, y) => (noise(Math.hypot(x - cx, y - cy) * 1.3, 4.5) - 0.5) * 0.13;
  const big = { x: 63, y: 99, out: 49, root: 39, teeth: 12, holes: 6, hr: 24, hs: 7 };
  const small = { x: 115, y: 46, out: 35, root: 26, teeth: 8, holes: 4, hr: 16, hs: 4.8 };
  const phi = Math.atan2(small.y - big.y, small.x - big.x);

  function wheel(g, turn, r) {
    return make(() => {
      mFn(g.x - g.out, g.y - g.out, g.x + g.out, g.y + g.out, (x, y) => {
        const d = Math.hypot(x - g.x, y - g.y);
        if (d > g.out) return false;
        if (d <= g.root) return true;
        let p = ((Math.atan2(y - g.y, x - g.x) - turn) * g.teeth / TAU) % 1;
        p = (p + 1.5) % 1 - 0.5;
        return d <= g.root + (g.out - g.root) * clamp((0.27 - Math.abs(p)) / 0.11 + 0.5);
      });
      cut(() => {
        for (let k = 0; k < g.holes; k++) {
          const a = turn + k * TAU / g.holes;
          mEll(g.x + Math.cos(a) * g.hr, g.y + Math.sin(a) * g.hr, g.hs);
        }
        mEll(g.x, g.y, g.teeth > 10 ? 6.5 : 4.5);
      });
    }, { r, bevel: 6, k: 0.85, spec: 2.8, grad: 0.46, tex: brushed(g.x, g.y) });
  }
  function hubLayer(g, r, rad) {
    return make(() => { mEll(g.x, g.y, rad); cut(() => mEll(g.x, g.y, g.teeth > 10 ? 6.5 : 4.5)); }, { r, bevel: 4, k: 0.9, spec: 3, base: 0.62, line: g.teeth > 10 ? "#2e385a" : "#6e3206" });
  }
  const hubB = hubLayer(big, SILVER, 14.5), hubS = hubLayer(small, GOLD, 9.5);

  function groove(g, rad, dark, light) {
    for (let a = 0; a < TAU; a += 0.012) {
      dot(g.x + Math.cos(a) * rad, g.y + Math.sin(a) * rad, dark);
      dot(g.x + Math.cos(a) * (rad + 1), g.y + Math.sin(a) * (rad + 1), light);
    }
  }

  function scene(f) {
    const w = f / 24 * (TAU / 6);
    put(wheel(big, phi + w, SILVER));
    groove(big, 33.5, SILVER[2], SILVER[7]);
    put(hubB);
    put(wheel(small, phi + Math.PI + TAU / 16 - w * 1.5, GOLD));
    groove(small, 22, GOLD[2], GOLD[8]);
    put(hubS);
    for (let k = 0; k < 6; k++) {
      const a = w + k * TAU / 6;
      const x = big.x + Math.cos(a) * 10.5, y = big.y + Math.sin(a) * 10.5;
      disc(x, y, 1.6, SILVER[1]); dot(x - 1, y - 1, SILVER[8]);
    }
    for (let k = 0; k < 4; k++) {
      const a = -w * 1.5 + k * TAU / 4;
      const x = small.x + Math.cos(a) * 7, y = small.y + Math.sin(a) * 7;
      disc(x, y, 1.2, GOLD[1]); dot(x - 1, y - 1, GOLD[9]);
    }
    rim(hex("#1a1230"));
    if (f >= 2 && f < 16) sweep(10 + (f - 2) * 13, 4);
    star(36, 72, 10 * pulse(f, 3, 7, 9, 13), hex("#ffffff"), hex("#455274"));
    star(136, 30, 9 * pulse(f, 14, 17, 19, 23), hex("#fffbe0"), hex("#9a4e08"));
    star(138, 108, 9 * pulse(f, 8, 12, 14, 19), hex("#dff4ff"), hex("#455274"));
    star(30, 28, 7 * pulse(f, 16, 19, 20, 23), hex("#fffbe0"), hex("#9a4e08"));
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
return gui_settings_gear_ui_hi;
},
function(){
const gui_pause_button_hi = (() => {
  // 一時停止ボタン　12fps・36コマ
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
  const BLUE = R("0a1240 121f60 1a3088 2446b0 3064d2 4486ea 62a8f6 92ccfc c6e8ff f0faff");
  const WHITE = R("5a68a6 8290c4 aab8de ced8f0 e6ecfa f6f8ff ffffff");

  const side = make(() => { mEll(82, 89, 63); mBox(19, 80, 126, 9); }, { r: BLUE, bevel: 9, base: 0.26, grad: 0.3 });
  const ring = make(() => mEll(82, 80, 63), { r: BLUE, bevel: 10, k: 0.85, spec: 3, base: 0.58, grad: 0.42 });
  const face = make(() => mEll(82, 80, 49), {
    r: BLUE, bevel: 30, k: 0.5, base: 0.5, grad: 0.3, spec: 1.6, line: "#121f60",
    tex: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.04
  });
  const bars = [59, 89].map(x => make(() => mBox(x, 53, 17, 54, 8), { r: WHITE, bevel: 7, k: 0.8, base: 0.72, grad: 0.3, spec: 2, line: "#121f60" }));
  const shade = [59, 89].map(x => make(() => mBox(x, 53, 17, 54, 8), { r: R("121f60 1a3088"), bevel: 3, line: 0 }));

  const button = bake(() => {
    put(side); put(ring);
    for (let a = 0; a < TAU; a += 0.008) {
      const c = Math.cos(a), s = Math.sin(a), lit = c * 0.6 + s * 0.8;
      dot(82 + c * 52, 80 + s * 52, lit < 0 ? BLUE[1] : BLUE[7]);
      dot(82 + c * 51, 80 + s * 51, lit < 0 ? BLUE[2] : BLUE[6]);
    }
    put(face);
    for (const b of shade) put(b, 3, 5);
    for (const b of bars) put(b);
    // 左上の映り込み
    area(34, 32, 130, 128, (x, y) => {
      const inner = Math.hypot(x - 82, y - 80), off = Math.hypot(x - 87, y - 87);
      return inner < 45 && off > 46.5 && x + y < 140 ? (off > 49 ? BLUE[9] : BLUE[7]) : 0;
    });
    for (let a = 3.5; a < 4.5; a += 0.01) {
      dot(82 + Math.cos(a) * 58, 80 + Math.sin(a) * 58, BLUE[9]);
      dot(82 + Math.cos(a) * 57, 80 + Math.sin(a) * 57, BLUE[8]);
    }
    disc(41, 101, 2.4, BLUE[8]); disc(52, 42, 2, BLUE[9]);
    for (const x of [64, 94]) { line(x, 61, x, 92, hex("#ffffff"), 2); dot(x, 96, hex("#ffffff")); }
    rim(hex("#0a0c2c"));
  });

  function scene(f) {
    const puff = pulse(f, 0, 5, 7, 14), dip = pulse(f, 14, 17, 18, 23);
    const s = 1 + 0.045 * puff - 0.025 * dip;
    blit(button, 0, 0, s, s, 82, 84);
    if (f >= 9 && f < 24) sweep(16 + (f - 9) * 11, 6);
    const tw = [[134, 34, 13, 14], [28, 132, 10, 24], [26, 30, 8, 2], [138, 128, 7, 32]];
    for (const [x, y, r, at] of tw) {
      const t = (f - at + 36) % 36;
      star(x, y, r * pulse(t, 0, 4, 6, 11), hex("#ffffff"), hex("#2446b0"));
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
return gui_pause_button_hi;
},
function(){
const gui_play_triangle_hi = (() => {
  // ゲーム開始ボタン　12fps・24コマ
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
  const GREEN = R("042416 08391e 0e5628 16742e 249434 3cb83c 62d844 98ee5c d0fc94 f4ffe0");
  const WHITE = R("4c8a5a 7ab484 a8d6ac d0ecd0 eafae8 ffffff");

  const side = make(() => { mEll(82, 92, 57); mBox(25, 82, 114, 10); }, { r: GREEN, bevel: 9, base: 0.26, grad: 0.3 });
  const ring = make(() => mEll(82, 80, 57), { r: GREEN, bevel: 9, k: 0.85, spec: 3, base: 0.6, grad: 0.42 });
  const face = make(() => mEll(82, 80, 45), {
    r: GREEN, bevel: 28, k: 0.5, base: 0.52, grad: 0.32, spec: 1.6, line: "#08391e",
    tex: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.04
  });
  const triangle = (opt) => make(() => {
    const p = [[69, 57], [109, 80], [69, 103]];
    mPoly(p);
    for (let k = 0; k < 3; k++) mCap(p[k][0], p[k][1], p[(k + 1) % 3][0], p[(k + 1) % 3][1], 6);
  }, opt);
  const tri = triangle({ r: WHITE, bevel: 8, k: 0.75, base: 0.76, grad: 0.36, spec: 2, line: "#0e5628" });
  const triShade = triangle({ r: R("08391e 0e5628"), bevel: 3, line: 0 });

  const button = bake(() => {
    put(side); put(ring);
    for (let a = 0; a < TAU; a += 0.008) {
      const c = Math.cos(a), s = Math.sin(a), lit = c * 0.6 + s * 0.8;
      dot(82 + c * 48, 80 + s * 48, lit < 0 ? GREEN[1] : GREEN[7]);
      dot(82 + c * 47, 80 + s * 47, lit < 0 ? GREEN[2] : GREEN[6]);
    }
    put(face);
    put(triShade, 3, 5);
    put(tri);
    area(36, 34, 128, 126, (x, y) => {
      const inner = Math.hypot(x - 82, y - 80), off = Math.hypot(x - 87, y - 87);
      return inner < 41 && off > 42.5 && x + y < 136 ? (off > 45 ? GREEN[9] : GREEN[7]) : 0;
    });
    for (let a = 3.5; a < 4.5; a += 0.01) {
      dot(82 + Math.cos(a) * 52, 80 + Math.sin(a) * 52, GREEN[9]);
      dot(82 + Math.cos(a) * 51, 80 + Math.sin(a) * 51, GREEN[8]);
    }
    line(68, 58, 68, 96, hex("#ffffff"), 2); line(71, 55, 86, 63, hex("#ffffff"), 2);
    disc(46, 100, 2.4, GREEN[8]); disc(54, 46, 2, GREEN[9]);
    rim(hex("#041c10"));
  });

  function scene(f) {
    // 広がる光の輪(点線)
    for (const off of [0, 12]) {
      const p = ((f + off + 12) % 24) / 24, r = 59 + p * 12, th = 6 - 4.5 * p;
      area(82 - r - 4, 84 - r - 4, 82 + r + 4, 84 + r + 4, (x, y) => {
        const d = Math.hypot(x - 82, y - 84) - r;
        if (Math.abs(d) > th / 2) return 0;
        const seg = ((Math.atan2(y - 84, x - 82) / TAU * 12 + off / 24) % 1 + 1) % 1;
        if (seg > 0.62 - p * 0.3) return 0;
        return d < 0 ? hex("#d8ff9c") : hex("#46c83c");
      });
    }
    rim(hex("#0e5628"));
    const beat = pulse(f, 0, 3, 4, 9) + 0.6 * pulse(f, 9, 11, 12, 17);
    const s = 1 + 0.075 * beat;
    blit(button, 0, 0, s, s, 82, 84);
    if (f >= 4 && f < 18) sweep(30 + (f - 4) * 10, 6);
    const tw = [[134, 30, 13, 2], [28, 36, 10, 9], [134, 134, 10, 15], [28, 130, 7, 20]];
    for (const [x, y, r, at] of tw) {
      const t = (f - at + 24) % 24;
      star(x, y, r * pulse(t, 0, 4, 6, 10), hex("#fffbe0"), hex("#16742e"));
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
return gui_play_triangle_hi;
},
function(){
const fx_explosion_cartoon_hi = (() => {
  // 丸い爆発煙　12fps・24コマ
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
  const SMOKE = R("5a4a70 7c6e94 a294b4 c4b8d2 e0d8ea f4f0fa ffffff");
  const RED = R("5a0810 86101c b41c1e dc3418 f45414");
  const ORANGE = R("e05808 f87c08 ffa010 ffbc20");
  const YELLOW = R("ffb81c ffd430 ffe858 fff688");
  const WHITE = R("fff8b0 fffdd8 ffffff");

  // とがった炎の外形。角度ごとの半径を返す
  function flame(a, n, off, deep, seed) {
    const p = ((a / TAU * n + off) % n + n) % n, i = Math.floor(p), q = Math.abs((p - i) * 2 - 1);
    return (1 - deep + deep * Math.pow(1 - q, 1.5)) * (0.84 + 0.16 * hash(i, seed));
  }

  function fire(t, grow) {
    const Ro = 20 + 48 * grow;
    const hole = t > 12 ? (t - 12) / 9 * Ro * 1.04 : 0;
    const core = t > 9 ? Math.max(0, 1 - (t - 9) / 6) : 1;
    area(82 - Ro - 2, 82 - Ro - 2, 82 + Ro + 2, 82 + Ro + 2, (x, y) => {
      const dx = x - 82, dy = y - 82, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const R0 = Ro * flame(a, 13, 0.2, 0.3, 5);
      if (d > R0) return 0;
      const turb = (noise(x * 0.11, y * 0.11 + t * 0.55) - 0.5) * 15 + (noise(x * 0.28, y * 0.28 - t) - 0.5) * 6;
      const w = d + turb;
      if (hole && w < hole * flame(a, 9, 3.1, 0.22, 11)) return 0;
      const light = -(dx + dy) / (Ro * 3);
      if (w < Ro * 0.34 * core * flame(a, 8, 1.4, 0.3, 2)) return tone(WHITE, 1 - w / Ro * 1.8, x, y);
      if (w < Ro * 0.56 * (0.4 + 0.6 * core) * flame(a, 11, 4.6, 0.3, 7)) return tone(YELLOW, 1 - w / Ro * 1.3 + light + 0.2, x, y);
      if (w < R0 * 0.78 * flame(a, 13, 6.7, 0.18, 3) * (t > 16 ? 0.9 : 1)) return tone(ORANGE, 0.86 - w / Ro * 0.9 + light + (noise(x * 0.2, y * 0.2 + t) - 0.5) * 0.7 + 0.2, x, y);
      return tone(RED, 0.72 + light * 1.4 - Math.max(0, d / R0 - 0.8) * 1.6 + (noise(x * 0.16, y * 0.16 + t * 0.4) - 0.5) * 0.9, x, y);
    });
  }

  function puffs(t) {
    for (let k = 0; k < 9; k++) {
      const a = k * TAU / 9 + 0.35 + hash(k, 1) * 0.3;
      const out = 1 - Math.pow(1 - clamp(t / 22), 2);
      const dist = 20 + (30 + hash(k, 2) * 8) * out;
      const rr = (7 + hash(k, 3) * 5) * Math.sin(Math.PI * clamp((t + 3) / 31));
      if (rr < 2.5) continue;
      const cx = 82 + Math.cos(a) * dist, cy = 82 + Math.sin(a) * dist - out * 3;
      const lobes = [[0, 0, rr], [rr * 0.75, rr * 0.3, rr * 0.66], [-rr * 0.55, rr * 0.55, rr * 0.55]];
      for (const [ox, oy, r] of lobes) disc(cx + ox, cy + oy, r + 1.3, hex("#453458"));
      for (const [ox, oy, r] of lobes) {
        area(cx + ox - r, cy + oy - r, cx + ox + r, cy + oy + r, (x, y) => {
          const u = (x - cx - ox) / r, v = (y - cy - oy) / r, q = u * u + v * v;
          if (q > 1) return 0;
          const z = Math.sqrt(1 - q);
          return tone(SMOKE, 0.26 + 0.7 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1, x, y);
        });
      }
    }
  }

  function sparks(t) {
    for (let k = 0; k < 18; k++) {
      const a = k * TAU / 18 + hash(k, 9) * 0.3;
      const r = 16 + t * (1.9 + hash(k, 4) * 0.9);
      if (r > 70 || t > 21) continue;
      const len = 9 - t * 0.33;
      const x = 82 + Math.cos(a) * r, y = 82 + Math.sin(a) * r;
      line(x - Math.cos(a) * len, y - Math.sin(a) * len, x, y, hex("#c43808"), 2);
      line(x - Math.cos(a) * len * 0.4, y - Math.sin(a) * len * 0.4, x, y, hex("#ffd430"), 2);
      if (k % 3 === 0) star(x, y, 5 - t * 0.18, hex("#fff688"), hex("#c43808"));
    }
  }

  function scene(f) {
    const t = (f + 8) % 24;
    const grow = 1 - Math.pow(1 - clamp((t + 1) / 10), 2.4);
    if (t < 12) puffs(t);
    if (t < 21) {
      const layer = bake(() => { fire(t, grow); rim(hex("#46060e")); });
      blit(layer);
    }
    if (t >= 12) puffs(t);
    sparks(t);
    if (t >= 20 || t < 3) {
      const r = t >= 20 ? 8 + (t - 19) * 5 : 26 - t * 6;
      star(82, 82, r, hex("#ffffff"), hex("#f87c08"));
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
return fx_explosion_cartoon_hi;
},
function(){
const fx_slash_blue_hi = (() => {
  // 蒼い一閃斬撃　12fps・24コマ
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
  const EDGE = R("0c1a62 14308e 1c50bc 2878dc 3ca4f0 66ccfc a2e8ff d8f8ff ffffff");
  const CX = 50, CY = 110, RAD = 86;
  const A0 = -118 * Math.PI / 180, A1 = 24 * Math.PI / 180;

  function crescent(radius, width, head, tail, streak, t) {
    if (head - tail < 0.03) return;
    area(1, 1, S - 2, S - 2, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.sqrt(dx * dx + dy * dy);
      if (r > radius || r < radius - width - 2) return 0;
      const s = (Math.atan2(dy, dx) - A0) / (A1 - A0);
      if (s <= tail || s >= head) return 0;
      const p = (s - tail) / (head - tail);
      const w = width * Math.pow(Math.sin(Math.PI * Math.pow(p, 1.35)), 0.85);
      const q = (radius - r) / w;
      if (!(q >= 0 && q <= 1)) return 0;
      const flow = noise(s * 7 - t * 0.6, q * 8.5) - 0.5;
      let v;
      if (q < 0.07) v = 0.55;
      else if (q < 0.34) v = 1.04 - Math.max(0, 0.45 - p) * 0.5;
      else v = 0.94 - (q - 0.34) * 1.28;
      v += flow * (q < 0.34 ? 0.16 : 0.42) - Math.max(0, 0.3 - p) * 0.7;
      if (p < 0.26 && streak && noise(s * 26, q * 5) > 0.62) return 0;
      return tone(EDGE, v, x, y);
    });
  }

  function at(s, r) {
    const a = A0 + (A1 - A0) * s;
    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  }

  function scene(f) {
    const t = (f + 9) % 24;
    const head = 1 - Math.pow(1 - clamp((t + 0.6) / 6), 2);
    const tail = Math.pow(clamp((t - 12) / 10), 1.6);
    // 外側の衝撃波と内側の残光
    if (t > 2 && t < 20) {
      const spread = Math.min(1, (t - 2) / 10);
      crescent(RAD + 5 + spread * 5, 4, head * 0.92, tail + 0.14, false, t);
    }
    crescent(RAD - 37, 7, head * 0.86, clamp(tail * 1.1 + 0.16), true, t);
    crescent(RAD - 49, 3.6, head * 0.74, clamp(tail * 1.1 + 0.3), true, t);
    crescent(RAD, 33, head, tail, true, t);
    rim(hex("#0a1450"));
    // 剣閃の先端の閃光
    if (t >= 2 && t < 14) {
      const [x, y] = at(Math.min(head, 1) * 0.8, RAD - 9);
      const k = pulse(t, 2, 6, 8, 14);
      for (let j = 0; j < 4; j++) {
        const a = j * TAU / 4 + 0.62;
        line(x, y, x + Math.cos(a) * 17 * k, y + Math.sin(a) * 17 * k, hex("#e8fcff"), 1);
      }
      star(x, y, 21 * k, hex("#ffffff"), hex("#2878dc"));
    }
    for (let k = 0; k < 12; k++) {
      const age = (t - 5 - (k % 5) + 24) % 24;
      if (age > 16) continue;
      const s = 0.12 + k * 0.072;
      const [x, y] = at(s + age * 0.004, RAD + (k % 3 === 0 ? -48 : 3) + age * (0.45 + hash(k, 6) * 0.3));
      const r = (4 + hash(k, 8) * 5) * Math.sin(Math.PI * clamp((age + 2) / 19));
      star(x, y, r, hex(k & 1 ? "#ffffff" : "#a2e8ff"), hex("#1c50bc"));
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
return fx_slash_blue_hi;
},
function(){
const fx_slash_red_hi = (() => {
  // 深紅の交差斬り　12fps・24コマ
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
  const CRIM = R("46020e 700616 a00c1c cc1622 ee2c2c ff5444 ff8a74 ffc4b4 ffece4 ffffff");

  function slash(ax, ay, bx, by, bend, head, tail, wide, f, seed) {
    if (head - tail < 0.04 || wide <= 0.05) return;
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    area(Math.min(ax, bx) - 22, Math.min(ay, by) - 22, Math.max(ax, bx) + 22, Math.max(ay, by) + 22, (x, y) => {
      const s = ((x - ax) * ux + (y - ay) * uy) / L;
      if (s <= tail || s >= head) return 0;
      const side = -(x - ax) * uy + (y - ay) * ux - bend * Math.sin(Math.PI * s);
      const p = (s - tail) / (head - tail);
      const bell = Math.pow(Math.sin(Math.PI * Math.pow(p, 1.15)), 0.75);
      const w = 13.5 * wide * bell;
      const q = Math.abs(side) / w;
      if (q <= 1) {
        const flow = noise(s * 16 - f * 0.9 + seed, side * 0.55) - 0.5;
        const v = q < 0.2 ? 1.02 : q < 0.38 ? 0.86 - (q - 0.2) * 0.8 : 0.62 - (q - 0.38) * 0.72;
        return tone(CRIM, v + flow * (q < 0.2 ? 0.05 : 0.28), x, y);
      }
      // 両脇の細い風切り線
      const off = Math.abs(side - (seed & 1 ? 1 : -1) * 17 * wide);
      if (off < 1.7 * bell && p > 0.2 && p < 0.82) return off < 0.7 ? CRIM[6] : CRIM[3];
      return 0;
    });
  }

  function scene(f) {
    let ha = 1, ta = 0, hb = 1, tb = 0, wa = 1, wb = 1;
    if (f < 8) { wa = wb = 1.08 - f * 0.028; }
    else if (f < 15) { ta = tb = (f - 7) / 8; wa = wb = 0.88 - (f - 7) * 0.09; }
    else {
      ha = clamp((f - 14) / 3.2); hb = clamp((f - 17.5) / 3.2);
      wa = f >= 21 ? 1.12 : 0.95; wb = f >= 21 ? 1.12 : 0.95;
    }
    slash(18, 22, 146, 142, -7, ha, ta, wa, f, 2);
    slash(146, 22, 18, 142, 7, hb, tb, wb, f, 5);
    rim(hex("#2c0210"));
    // 交点の閃光と火花
    const age = (f - 20 + 24) % 24;
    if (age < 12) {
      const r = age < 4 ? 14 + age * 5 : 29 - (age - 4) * 3.4;
      star(82, 82, r, hex("#ffb41c"), hex("#8a0a14"));
      star(82, 82, r * 0.68, hex("#fff08a"));
      star(82, 82, r * 0.36, hex("#ffffff"));
      if (age < 8) disc(82, 82, 7 - age * 0.7, hex("#ffffff"));
    }
    for (let k = 0; k < 16; k++) {
      const t = (f - 20 + 24 + (k % 3)) % 24;
      const a = k * TAU / 16 + hash(k, 2) * 0.35;
      const r = 17 + t * (2.1 + hash(k, 5) * 1.1);
      if (r > 68 || t > 19) continue;
      const x = 82 + Math.cos(a) * r, y = 82 + Math.sin(a) * r + t * t * 0.02;
      const size = 6.5 - t * 0.24;
      if (k % 2) star(x, y, size, hex(k % 4 === 1 ? "#ffe45c" : "#ffffff"), hex("#a00c1c"));
      else {
        line(x - Math.cos(a) * size, y - Math.sin(a) * size, x, y, hex("#a00c1c"), 3);
        line(x - Math.cos(a) * size * 0.5, y - Math.sin(a) * size * 0.5, x, y, hex("#ffb41c"), 2);
      }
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
return fx_slash_red_hi;
},
function(){
const fx_magic_circle_blue_hi = (() => {
  // 蒼い魔法陣　12fps・48コマ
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
  const CX = 82, CY = 106, SQ = 0.6;
  const C0 = hex("#ffffff"), C1 = hex("#c4f4ff"), C2 = hex("#64d0ff"), C3 = hex("#2a86ee"), C4 = hex("#1c50c0");
  const DEEP = hex("#14307e");

  // 円盤上の座標で線を引く。d は線の中心からのずれ
  function ink(d, th, glow) {
    const a = Math.abs(d);
    if (a > th) return 0;
    if (a < th * 0.42) return glow > 0.7 ? C0 : C1;
    return glow > 0.35 ? C2 : C3;
  }

  // 画素ごとの半径と角度は最初に一度だけ求めておく
  const POL = [];
  for (let y = CY - 45; y <= CY + 45; y++) for (let x = CX - 72; x <= CX + 72; x++) {
    const u = x - CX, v = (y - CY) / SQ, r = Math.hypot(u, v);
    if (r <= 72) POL.push([y * S + x, r, Math.atan2(v, u)]);
  }

  const DIR = [], TIP = [];
  for (let k = 0; k < 6; k++) {
    const b = TAU / 12 + k * TAU / 6;
    DIR.push([Math.cos(b), Math.sin(b)]);
    TIP.push([Math.cos(k * TAU / 6) * 49, Math.sin(k * TAU / 6) * 49]);
  }

  function circle(f) {
    const rot = f / 48 * TAU / 6, back = -f / 48 * TAU / 8;
    const shade = (r, raw) => {
      const a = ((raw - rot) % TAU + TAU) % TAU;
      const glow = 0.5 + 0.5 * Math.cos(raw * 2 - f / 48 * TAU * 2);
      let c = ink(r - 68, 2.4, glow) || ink(r - 57.5, 1.6, glow) || ink(r - 29, 1.7, 1 - glow) || ink(r - 21, 1.1, glow);
      if (c) return c;
      // 外周の古代文様(2種を交互に)
      if (r > 59 && r < 66) {
        const step = TAU / 24, cell = Math.floor(a / step), la = (a - cell * step - step / 2) * 63, lr = r - 62.5;
        if (cell & 1) { if (Math.abs(la) + Math.abs(lr) < 3.6 && Math.abs(la) + Math.abs(lr) > 1.3) return C1; }
        else if ((Math.abs(la - 2.4) < 1 || Math.abs(la + 2.4) < 1) && Math.abs(lr) < 2.8) return C2;
        else if (Math.abs(lr) < 0.9 && Math.abs(la) < 2.4) return C1;
      }
      const px = r * Math.cos(a), py = r * Math.sin(a);
      // 六芒星
      if (r < 57) {
        for (const [cb, sb] of DIR) {
          const out = px * cb + py * sb;
          if (out > 0 && Math.abs(py * cb - px * sb) <= 49 && (c = ink(out - 28.5, 1.7, glow))) return c;
        }
      }
      // 星の頂点の小円
      if (r > 41) {
        for (const [tx, ty] of TIP) {
          const du = px - tx, dv = py - ty, q = du * du + dv * dv;
          if (q < 46) return q < 7 ? C0 : q > 19 ? C2 : C4;
        }
      }
      // 内側を逆回りする光点
      if (r > 37 && r < 45) {
        const step = TAU / 8, m = (((raw - back) % step) + step) % step - step / 2;
        if (Math.hypot(m * 41, r - 41) < 2.8) return C1;
      }
      // 中心の四方星
      if (r < 18) {
        const s = ((raw - rot * 3) % (TAU / 4) + TAU / 4) % (TAU / 4) - TAU / 8;
        const lim = 6 + 11 * Math.pow(Math.abs(s) / (TAU / 8), 2.2);
        if (r < lim) return r < 5 ? C0 : r < lim - 3 ? C1 : C3;
      }
      return 0;
    };
    for (const [i, r, raw] of POL) { const c = shade(r, raw); if (c) G[i] = c; }
  }

  // 内側にくびれた4方向の光の粒
  function mote(x, y, r) {
    if (r < 1.5) return;
    x = Math.round(x); y = Math.round(y);
    const n = Math.round(r);
    for (let edge = 1; edge >= 0; edge--) {
      for (let j = -n - edge; j <= n + edge; j++) {
        const q = Math.max(0, n - Math.abs(j));
        const hw = Math.floor(q * q / n + 0.4) + edge;
        for (let i = -hw; i <= hw; i++) dot(x + i, y + j, edge ? C4 : C0);
      }
    }
  }

  function rising(f, front) {
    for (let k = 0; k < 22; k++) {
      const a = k * 2.39996, rad = 16 + hash(k, 3) * 50;
      if ((Math.sin(a) > 0) !== front) continue;
      const p = (f / 48 * (k % 3 === 0 ? 2 : 1) + hash(k, 7)) % 1;
      const x = CX + Math.cos(a) * rad + Math.sin(p * TAU + k) * 2.5;
      const y0 = CY + Math.sin(a) * rad * SQ, y = y0 - p * 74;
      if (y < 21) continue;
      const r = (3.5 + hash(k, 9) * 4.5) * Math.sin(Math.PI * p);
      for (let j = 3; j < 14 * (1 - p); j++) if ((j & 1) === 0 || j < 7) dot(x, y + j, j < 7 ? C2 : C3);
      mote(x, y, r);
    }
  }

  function scene(f) {
    rising(f, false);
    // 透ける光の柱
    for (let k = 0; k < 16; k++) {
      const a = k * TAU / 16 + f / 48 * TAU / 16;
      const x = Math.round(CX + Math.cos(a) * 68), y0 = Math.round(CY + Math.sin(a) * 68 * SQ);
      const h = 14 + 22 * (0.5 + 0.5 * Math.sin(f / 48 * TAU * 2 + hash(k, 4) * TAU));
      for (let j = 0; j < h; j++) {
        if (j > h * 0.55 && (j & 1)) continue;
        dot(x, y0 - j, j < h * 0.3 ? C2 : C3); dot(x + 1, y0 - j, j < h * 0.3 ? C1 : C2);
      }
    }
    const disk = bake(() => { circle(f); rim(hex("#0c2470")); });
    // 円の内側にまばらな光を敷いて透明感を出す
    for (const [i, r] of POL) {
      if (r > 66 || disk[i]) continue;
      const x = i % S, y = (i / S) | 0;
      const wave = (r - f * 66 / 48 + 132) % 33;
      // 市松に濃淡を敷くと、背景が透けたまま光の線が引き立つ
      if ((x + y) & 1) G[i] = wave < 4 ? C3 : r < 21 ? C4 : r < 57 ? DEEP : C4;
      else if (wave < 2 && (x & 1)) G[i] = C2;
    }
    for (let i = 0; i < N; i++) if (disk[i]) G[i] = disk[i];
    rising(f, true);
    const pulseR = 10 * Math.max(0, Math.sin(f / 48 * TAU * 3));
    mote(CX, CY - 22 - 3 * Math.sin(f / 48 * TAU * 2), 6 + pulseR);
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
return fx_magic_circle_blue_hi;
}
]);
