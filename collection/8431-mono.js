window.pixelBatch("8431-mono",[
function(){
const shaker_peg_rail_shelf_mono = (() => {
  // 木釘が並ぶシェーカー式の壁掛け棚　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  const wood = base => (x, y) => {
    const s = mod(y + Math.sin(x * 0.07) * 3 + Math.sin(x * 0.021 + y) * 1.5, 6);
    if (s < 0.9 && hash((x + y * 7) >> 4, y >> 2) > 0.25) return K;
    return dz(x, y, base);
  };
  function rail() {
    // 腕木
    poly([[20, 55], [28, 55], [28, 62], [22, 76], [20, 76]], wood(0.35), 2);
    poly([[136, 55], [128, 55], [128, 62], [134, 76], [136, 76]], wood(0.5), 2);
    // 壁板
    box(11, 70, 135, 24, wood(0.08), 2, 1);
    line([[12, 90], [144, 90]], K, 1);
    line([[12, 92], [144, 92]], tone(0.5)(0, 0), 1);
    // 棚板
    box(11, 49, 135, 7, wood(0.05), 2, 1);
    box(11, 57, 135, 4, wood(0.55), 1.5);
    // 陶の壺
    poly([[24, 33], [40, 33], [39, 36], [45, 42], [43, 49], [21, 49], [19, 42], [25, 36]], ball(32, 41, 15, 10, 0.1, 0.95), 2);
    box(26, 29, 12, 4, tone(0.3), 1.5, 1);
    line([[24, 41], [23, 45]], W, 2);
    // ろうそく立て
    box(96, 34, 9, 14, cyl(96, 104, 0.02, 0.45), 1.5);
    ell(100, 48, 9, 2.5, tone(0.6), 1.5);
    line([[100, 33], [100, 30]], K, 1);
    // 曲げ木の箱
    box(112, 37, 25, 12, wood(0.3), 2, 4);
    box(110, 34, 29, 5, wood(0.12), 2, 2);
    line([[124, 39], [124, 48]], K, 2);
    dot(124, 42, W); dot(124, 46, W);
    // 本
    box(56, 31, 7, 18, tone(0.75), 1.5);
    box(65, 28, 8, 21, tone(0.2), 1.5);
    box(75, 33, 6, 16, (x, y) => (mod(y, 4) < 2 ? K : W), 1.5);
    line([[57, 35], [61, 35]], W, 1);
    line([[66, 32], [71, 32]], K, 2);
  }
  function peg(x) {
    ell(x, 82, 7, 7, ball(x, 82, 8, 8, 0.35, 0.8), 1.5);
    tube([[x, 82], [x, 92]], 3.6, 3.6, cyl(x - 4, x + 4, 0, 0.7), 2);
    ell(x, 94, 6, 6, ball(x, 94, 7, 7, 0, 0.85), 2);
    dot(x - 2, 92, W); dot(x - 3, 92, W); dot(x - 2, 91, W);
  }
  function candleFlame(f) {
    const s = [0, 1, 0, -1][Math.floor(f / 3) % 4];
    poly([[100 + s, 20], [103, 26], [102, 29], [98, 29], [97, 26]], W, 2);
    dot(100, 27, K); dot(100, 26, K);
  }
  function scene(f, a) {
    bake("rail", rail);
    bake("pegs", () => { for (let i = 0; i < 5; i++) peg(26 + i * 26); });
    candleFlame(f);
    // 揺れる麻袋
    const sw = Math.sin(a) * 0.2;
    const P = (dx, dy) => [78 + dx * Math.cos(sw) + dy * Math.sin(sw), 96 - dx * Math.sin(sw) + dy * Math.cos(sw)];
    line([P(-7, 16), P(0, -1), P(7, 16)], K, 3);
    line([P(-6, 16), P(1, 0)], W, 1);
    const bag = [P(-7, 14), P(7, 14), P(6, 20), P(15, 28), P(18, 40), P(14, 46), P(-13, 46), P(-18, 39), P(-14, 27), P(-6, 20)];
    poly(bag, (x, y) => {
      const u = (x - P(0, 34)[0]) / 20;
      if (mod(x, 3) === 0 && mod(y, 3) === 0) return W;
      return dz(x, y, 0.55 + clamp(u + 0.3) * 0.45);
    }, 2);
    line([P(-7, 20), P(7, 20)], W, 2);
    line([P(1, 21), P(6, 28)], W, 1);
    line([P(-1, 21), P(-3, 29)], W, 1);
    line([P(-12, 29), P(-14, 39)], W, 2);
    line([P(-4, 26), P(-7, 43)], K, 1);
    line([P(7, 27), P(10, 43)], K, 1);
    twinkle(f, 14, 46, 68, 5);
    twinkle(f, 36, 128, 92, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return shaker_peg_rail_shelf_mono;
},
function(){
const desktop_mini_cnc_mill_mono = (() => {
  // 透明枠の中で刃が動く卓上小型切削機　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  const extr = (x, y, w, h) => {
    box(x, y, w, h, W, 2, 1);
    if (h > w) { line([[x + 3, y + 1], [x + 3, y + h - 2]], K, 1); line([[x + w - 3, y + 1], [x + w - 3, y + h - 2]], tone(0.5)(1, 1), 2); }
    else { line([[x + 1, y + 2], [x + w - 2, y + 2]], K, 1); line([[x + 1, y + h - 3], [x + w - 2, y + h - 3]], K, 2); }
  };
  function mill() {
    // 透明カバーの映り込み
    box(20, 18, 116, 96, W, 0);
    for (const [x, y, l] of [[26, 48, 20], [32, 52, 12], [112, 42, 18], [118, 46, 10]]) line([[x, y], [x + l, y - l]], K, 1);
    for (let y = 24; y < 100; y++) for (let x = 22; x < 134; x++) if ((x + y) % 6 === 0 && (x - y > 66 || x - y < -44)) dot(x, y, K);
    extr(14, 12, 12, 108);
    extr(130, 12, 12, 108);
    extr(14, 12, 128, 11);
    // 移動レール
    box(24, 36, 108, 5, cyl(20, 160, 0.1, 0.5), 1.5);
    box(24, 50, 108, 4, tone(0.6), 1.5);
    // 作業台と木板
    box(28, 100, 100, 9, (x, y) => (mod(x, 14) < 3 ? K : dz(x, y, 0.6)), 2);
    box(36, 88, 84, 12, (x, y) => {
      if (y < 92) return mod(x + y * 3, 17) === 0 ? K : W;
      return mod(y + Math.sin(x * 0.11) * 2, 4) < 1 ? K : dz(x, y, 0.35);
    }, 2);
    box(30, 90, 6, 10, tone(0.75), 1.5);
    box(120, 90, 6, 10, tone(0.75), 1.5);
    // 操作台
    box(11, 118, 134, 25, (x, y) => (y < 123 ? dz(x, y, 0.2) : dz(x, y, 0.88)), 2, 3);
    box(20, 127, 40, 11, W, 1.5, 1);
    line([[24, 135], [30, 131], [36, 134], [44, 129], [56, 133]], K, 1);
    for (let x = 70; x < 92; x += 5) line([[x, 128], [x, 137]], K, 2);
    ell(108, 132, 7, 7, ball(108, 132, 8, 8, 0, 0.7), 2);
    ell(130, 132, 5, 5, W, 2);
    line([[130, 132], [133, 129]], K, 2);
  }
  function scene(f, a) {
    bake("mill", mill);
    const x = Math.round(78 - Math.cos(a) * 30);
    // 削り溝
    line([[48, 89], [x, 89]], K, 3);
    // 主軸
    box(x - 17, 33, 34, 26, (X, Y) => dz(X, Y, 0.75), 2, 3);
    for (const dx of [-12, 12]) { ell(x + dx, 39, 2, 2, W, 0); ell(x + dx, 52, 2, 2, W, 0); }
    box(x - 9, 27, 18, 44, cyl(x - 9, x + 8, 0, 0.85), 2, 2);
    for (let y = 30; y < 44; y += 4) line([[x - 8, y], [x + 8, y]], K, 1);
    box(x - 6, 72, 12, 7, cyl(x - 6, x + 5, 0.1, 0.9), 1.5);
    poly([[x - 3, 79], [x + 3, 79], [x + 3, 86], [x, 90], [x - 3, 86]], (X, Y) => (mod(Y + X - f * 2, 4) < 2 ? K : W), 1.5);
    // 切りくずと火花
    for (let i = 0; i < 12; i++) {
      const t = mod(f + i * 5, 12) / 12, dir = i % 2 ? 1 : -1;
      const cx = x + dir * (4 + t * (12 + (i % 5) * 4)), cy = 88 - Math.sin(t * Math.PI) * (8 + (i % 4) * 5) + t * 6;
      if (i % 3 === 0) { dot(cx, cy, W); dot(cx - 1, cy, K); dot(cx + 1, cy, K); dot(cx, cy - 1, K); dot(cx, cy + 1, K); }
      else poly([[cx - 2, cy], [cx + 1, cy - 2], [cx + 2, cy + 1]], tone(0.25), 1);
    }
    if (f % 6 < 3) spark(x, 89, 6); else spark(x + 1, 88, 3);
    twinkle(f, 12, 130, 18, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return desktop_mini_cnc_mill_mono;
},
function(){
const beach_foot_wash_shower_mono = (() => {
  // 砂を流す青タイルの海辺の足洗い場　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function washWall() {
    // 笠木とタイル壁
    box(24, 22, 84, 96, (x, y) => {
      const tx = mod(x - 24, 14), ty = mod(y - 30, 14);
      if (tx === 0 || ty === 0) return K;
      if (tx === 1 || ty === 1) return W;
      const alt = (Math.floor((x - 24) / 14) + Math.floor((y - 30) / 14)) % 2;
      if (tx + ty < 8 && tx > 2 && ty > 2) return W;
      return dz(x, y, alt ? 0.55 : 0.25);
    }, 2.6);
    box(19, 14, 94, 13, (x, y) => (y < 18 ? W : hash(x, y) < 0.12 ? K : dz(x, y, clamp((y - 21) / 8) * 0.5)), 2, 4);
    // 砂地
    poly([[10, 132], [28, 126], [66, 130], [110, 127], [134, 129], [147, 136], [138, 145], [70, 147], [22, 145], [9, 139]],
      (x, y) => (hash(x, y) < 0.14 + clamp((y - 132) / 24) * 0.2 ? K : W), 2);
  }
  function basin() {
    poly([[20, 108], [136, 108], [132, 134], [24, 134]], (x, y) => {
      const tx = mod(x - 22, 16), ty = y - 118;
      if (tx === 0 || ty === 0 || y === 116) return K;
      if (y < 116) return dz(x, y, 0.08);
      const alt = (Math.floor((x - 22) / 16) + (ty > 0 ? 1 : 0)) % 2;
      return dz(x, y, (alt ? 0.7 : 0.35) + clamp((x - 90) / 80) * 0.25);
    }, 2.6);
    poly([[18, 101], [138, 101], [140, 111], [16, 111]], W, 2);
    poly([[24, 102], [132, 102], [134, 108], [22, 108]], tone(0.35), 1);
    // 貝とヒトデ
    poly([[122, 143], [114, 134], [120, 129], [128, 129], [134, 135]], W, 2);
    for (const dx of [-5, 0, 5]) line([[123, 142], [123 + dx, 132]], K, 1);
    const star = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 4 : 11, t = (i * TAU) / 10 - 1.3;
      star.push([36 + Math.cos(t) * r, 137 + Math.sin(t) * r * 0.75]);
    }
    poly(star, tone(0.6), 2);
    for (let i = 0; i < 5; i++) { const t = (i * TAU) / 5 - 1.3; dot(36 + Math.cos(t) * 5, 137 + Math.sin(t) * 4, W); }
    dot(36, 137, W);
  }
  function tap() {
    ell(45, 68, 11, 11, ball(45, 68, 11, 11, 0, 0.9), 2);
    tube([[45, 68], [62, 68], [70, 72], [72, 82]], 6.5, 6, (x, y) => dz(x, y, y < 68 ? 0.1 : y < 72 ? 0.4 : 0.85), 2);
    line([[50, 64], [63, 64], [70, 68]], W, 2);
    box(65, 81, 15, 7, cyl(65, 79, 0.1, 0.85), 2, 1);
    box(52, 52, 7, 12, cyl(52, 58, 0.1, 0.8), 1.5);
    box(43, 46, 25, 7, cyl(43, 67, 0.05, 0.85), 2, 3);
  }
  function scene(f, a) {
    bake("wall", washWall);
    bake("basin", basin);
    bake("tap", tap);
    // 弧を描く水
    const path = curve([73, 90], [98, 82], [108, 105], 16);
    tube(path, 4, 5.5, (x, y) => (mod(x + y - f * 2, 8) < 2 ? K : W), 1.8);
    for (let i = 0; i < 5; i++) {
      const t = mod(i * 0.2 + f / 12, 1), p = curve([73, 90], [98, 82], [108, 105], 24)[Math.floor(t * 24)];
      dot(p[0], p[1] - 1, K); dot(p[0] + 1, p[1], K);
    }
    // しぶきと波紋
    for (let i = 0; i < 10; i++) {
      const t = mod(f + i * 5, 16) / 16, dir = (i - 4.5) / 4.5;
      const x = 108 + dir * (6 + t * 24), y = 104 - Math.sin(t * Math.PI) * (10 + (i % 3) * 6);
      bead(x, y, t < 0.7 ? 1.8 : 1);
    }
    const r = mod(f, 12);
    arc(108, 105, 6 + r, 2.5 + r * 0.2, 0, TAU, W, 2);
    arc(108, 105, 9 + r, 3.5 + r * 0.2, 0, TAU, K, 1);
    twinkle(f, 6, 46, 45, 6);
    twinkle(f, 30, 96, 38, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return beach_foot_wash_shower_mono;
},
function(){
const atp_synthase_rotor_mono = (() => {
  // 細胞内で回るATP合成酵素の回転模型　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function membrane() {
    for (let x = 14; x <= 140; x += 9) {
      for (const [hy, dir] of [[102, 1], [136, -1]]) {
        const ox = x + (dir > 0 ? 0 : 4);
        line([[ox - 2, hy], [ox - 1, hy + dir * 14]], K, 1);
        line([[ox + 2, hy], [ox + 1, hy + dir * 14]], K, 1);
        ell(ox, hy, 4, 4, ball(ox, hy, 4, 4, 0, 0.65), 1.5);
      }
    }
  }
  function stator() {
    tube([[128, 130], [128, 80], [122, 44], [104, 28]], 5.5, 4.5, (x, y) => (mod(y + x * 0.5, 7) < 2 ? K : dz(x, y, 0.25)), 2);
    ell(105, 28, 10, 8, ball(105, 28, 10, 8, 0.1, 0.8), 2);
    ell(128, 128, 9, 14, (x, y) => (mod(x - y, 5) < 2 ? K : W), 2);
  }
  function scene(f, a) {
    bake("mem", membrane);
    bake("stator", stator);
    const spin = (f / 48) * (TAU / 10) * 4;
    // 膜のローター環
    const cs = [];
    for (let i = 0; i < 10; i++) {
      const t = spin + (i * TAU) / 10;
      cs.push([70 + Math.sin(t) * 33, Math.cos(t), i % 2]);
    }
    cs.sort((p, q) => p[1] - q[1]);
    for (const [x, z, k] of cs) {
      const y = 109 + z * 7;
      box(x - 7, y, 15, 27, k ? cyl(x - 7, x + 7, 0, 0.6) : (X, Y) => (mod(Y, 4) < 2 ? K : cyl(x - 7, x + 7, 0, 0.7)(X, Y)), 2, 6);
      ell(x, y + 2, 6, 3, k ? W : tone(0.3), 1.5);
    }
    // ねじれた中央軸
    tube([[70, 108], [69, 88], [72, 66]], 10, 8, (x, y) => {
      const s = mod(y * 0.9 + (x - 70) * 1.3 - f * 2, 16);
      if (s < 2) return K;
      return s < 9 ? dz(x, y, 0.1) : dz(x, y, 0.65);
    }, 2.4);
    // 頭部の6サブユニット
    const hs = [];
    for (let i = 0; i < 6; i++) {
      const t = (f / 48) * (TAU / 3) + (i * TAU) / 6;
      hs.push([70 + Math.sin(t) * 24, 49 + Math.cos(t) * 8, Math.cos(t), i % 2]);
    }
    hs.sort((p, q) => p[2] - q[2]);
    for (const [x, y, z, k] of hs) {
      const rx = 16 + z * 1.5, ry = 22 + z * 1.5;
      ell(x, y, rx, ry, k ? ball(x, y, rx, ry, 0.0, 0.62) : (X, Y) => (ball(x, y, rx, ry, 0.35, 1)(X, Y)), 2);
      arc(x, y, rx - 4, ry - 4, 3.5, 4.4, W, 2);
      for (let j = 0; j < 3; j++) arc(x, y - 8 + j * 9, rx * 0.55, 4, 0.5, 2.6, k ? K : W, 1);
    }
    ell(70, 25, 10, 5, ball(70, 25, 10, 5, 0, 0.7), 2);
    // 生まれるATPの光粒
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12, 48) / 48;
      const sx = i % 2 ? 1 : -1;
      const x = 70 + sx * (22 + t * 34), y = 36 - Math.sin(t * Math.PI * 0.8) * 22 + (i > 1 ? 10 : 0);
      if (t < 0.12) spark(70 + sx * 20, 34, 7);
      else if (t < 0.85) { ell(x, y, 4.5, 4.5, W, 1.8); dot(x, y, K); dot(x + 1, y, K); dot(x, y + 1, K); dot(x + 1, y + 1, K); }
      else spark(x, y, 3);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return atp_synthase_rotor_mono;
},
function(){
const geyser_sinter_cone_mono = (() => {
  // 白い珪華が積もる間欠泉の噴出丘　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function cone() {
    poly([[16, 134], [140, 134], [144, 140], [128, 145], [30, 145], [12, 140]], (x, y) => (mod(y, 3) === 0 && hash(x >> 2, y) > 0.4 ? K : W), 2);
    ell(30, 139, 13, 3.5, tone(0.55), 1.5);
    ell(124, 140, 15, 3.5, tone(0.55), 1.5);
    const tiers = [[134, 58], [125, 50], [116, 41], [108, 32], [101, 23], [95, 15]];
    for (let i = 0; i < tiers.length; i++) {
      const [y, w] = tiers[i];
      const p = [[78 - w * 0.82, y - 10], [78 + w * 0.82, y - 10]];
      for (let x = 78 + w; x >= 78 - w; x -= 6) p.push([x, y - 2 + (mod(Math.round((x + i * 3) / 6), 2) ? 3 : -0.5) + Math.sin(x * 0.1) * 1]);
      poly(p, (X, Y) => {
        const u = (X - 78) / w;
        if (Y > y - 3) return dz(X, Y, 0.35 + clamp(u) * 0.5);
        if (mod(X + i * 5, 9) === 0 && Y > y - 7) return K;
        return dz(X, Y, clamp(u + 0.15) * 0.6);
      }, 1.6);
      line([[78 - w * 0.7, y - 8], [78 - w * 0.2, y - 8]], W, 1);
    }
    ell(78, 86, 13, 4.5, K, 1.5);
    arc(78, 86, 13, 4.5, 0, TAU, W, 2);
  }
  function scene(frame) {
    const f = mod(frame + 14, 48), a = (f * TAU) / 48;
    const power = f < 10 ? Math.sin((f / 10) * Math.PI / 2) : f < 28 ? 1 : f < 40 ? 1 - ((f - 28) / 12) * 0.82 : 0.18;
    const top = 86 - 16 - 44 * power;
    bake("cone", cone);
    // 湯柱
    const column = [];
    for (let y = top; y <= 86; y += 3) column.push([y < 80 ? Math.sin(y * 0.3 + a * 4) * 1.2 : 0, y]);
    const left = column.map(([d, y]) => [78 - (5 + 5 * clamp((y - top) / 60)) + d, y]);
    const right = column.map(([d, y]) => [78 + (5 + 5 * clamp((y - top) / 60)) + d, y]);
    poly(left.concat([[78 + 10, 87]], right.reverse(), [[78, top - 5]]), (x, y) => {
      const s = mod(y + f * 4 + hash(x, 1) * 20, 14);
      if (s < 5 && (x + 80) % 3 === 0) return K;
      return x > 82 ? dz(x, y, 0.28) : W;
    }, 2);
    // 頂部の白煙
    const puffs = [[0, 0, 12], [-13, 4, 9], [13, 3, 10], [-7, -7, 9], [8, -8, 8], [-22, 10, 6], [23, 11, 6]];
    for (let i = 0; i < puffs.length; i++) {
      const [dx, dy, r] = puffs[i];
      const s = 0.35 + 0.65 * power + Math.sin(a * 3 + i * 1.7) * 0.06;
      const x = 78 + dx * s * 1.25, y = top + dy * s - 2, R = r * s;
      ell(x, y, R, R, (X, Y) => dz(X, Y, clamp((X - x + Y - y) / (R * 1.6)) * 0.55), 1.6);
    }
    // 降る熱湯の粒
    if (power > 0.4) for (let i = 0; i < 14; i++) {
      const t = mod(f * 1.5 + i * 7, 24) / 24, dir = i % 2 ? 1 : -1;
      const x = 78 + dir * (14 + t * (16 + (i % 5) * 6)), y = top + 4 - Math.sin(t * 2) * 10 + t * t * (80 - top * 0.3);
      if (y < 100) bead(x, y, 1 + (i % 3) * 0.6);
    }
    wisp(36, 134, 30, f, 1);
    wisp(122, 134, 36, f, 3);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return geyser_sinter_cone_mono;
},
function(){
const bg_deep_coral_trench_mono = (() => {
  // 蒼い海溝の崖に発光サンゴが舞う景　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  const INPANEL = (x, y) => x >= 13 && x <= 142 && y >= 13 && y <= 142;
  function trench() {
    box(11, 11, 134, 134, (x, y) => {
      // 水面からの光の筋
      const ray = mod(x * 1.0 + y * 0.42, 34);
      let d = 0.55 + clamp((y - 20) / 80) * 0.45;
      if (ray < 9 && y < 96) d -= 0.32 * (1 - y / 100);
      if (hash(x, y) > 0.995) return W;
      return dz(x, y, d);
    }, 3, 10);
    const lw = [[11, 38], [24, 46], [28, 62], [44, 72], [40, 92], [54, 104], [52, 124], [68, 144], [11, 144]];
    const rw = [[144, 52], [132, 58], [130, 76], [116, 84], [120, 102], [102, 112], [104, 128], [90, 144], [144, 144]];
    for (const wall of [lw, rw]) {
      poly(wall, (x, y) => (mod(y + Math.sin(x * 0.23) * 4, 11) < 1.4 && hash(x >> 2, y >> 2) > 0.3 ? W : hash(x >> 1, y >> 1) > 0.9 ? W : K), 0);
      line(wall.slice(0, wall.length - 1), W, 2);
    }
    line([[14, 138], [142, 138]], K, 1);
  }
  function fan(x, y, len, ang, depth, sway, w) {
    const x2 = x + Math.sin(ang + sway) * len, y2 = y - Math.cos(ang + sway) * len;
    tube([[x, y], [x2, y2]], w, w * 0.75, W, 1.5);
    if (depth > 0) {
      fan(x2, y2, len * 0.75, ang - 0.6, depth - 1, sway, w * 0.75);
      fan(x2, y2, len * 0.75, ang + 0.6, depth - 1, sway, w * 0.75);
    } else ell(x2, y2, 2.2, 2.2, W, 1);
  }
  function halo(x, y, r, f, ph) {
    const p = 0.5 + 0.5 * Math.sin((f / 48) * TAU * 2 + ph);
    const R = r * (0.75 + 0.35 * p);
    for (let Y = Math.round(y - R); Y <= y + R; Y++) for (let X = Math.round(x - R); X <= x + R; X++) {
      const d = Math.hypot(X - x, Y - y) / R;
      if (d < 1 && INPANEL(X, Y) && dz(X + 2, Y + 1, (1 - d) * (0.25 + p * 0.4)) === K) dot(X, Y, W);
    }
  }
  function scene(f, a) {
    bake("trench", trench);
    halo(30, 72, 22, f, 0);
    halo(122, 98, 22, f, 2);
    halo(70, 130, 22, f, 4);
    fan(29, 86, 11, -0.1, 2, Math.sin(a) * 0.07, 2.6);
    fan(122, 112, 11, 0.1, 2, Math.sin(a + 2) * 0.07, 2.6);
    // 筒サンゴ
    for (const [x, y, h, ph] of [[60, 140, 22, 0], [70, 141, 30, 1], [80, 140, 18, 2]]) {
      const s = Math.sin(a + ph) * 2;
      tube([[x, y], [x + s, y - h]], 4, 3.2, (X, Y) => (mod(Y, 5) === 0 && X % 2 ? K : dz(X, Y, clamp((X - x) / 5) * 0.6)), 1.5);
      ell(x + s, y - h, 4, 2.2, K, 0);
      arc(x + s, y - h, 4.5, 2.5, 0, TAU, W, 1);
    }
    // イソギンチャク
    for (let i = -4; i <= 4; i++) {
      const s = Math.sin(a * 2 + i) * 2.5;
      tube([[118 + i * 2, 137], [118 + i * 4 + s, 124 + Math.abs(i)]], 1.3, 1, W, 1.2);
    }
    ell(118, 138, 11, 4, tone(0.3), 1.5);
    // 光る小魚の群れ
    for (let i = 0; i < 9; i++) {
      const t = a + i * 0.34;
      const x = 78 + Math.cos(t) * (44 - (i % 3) * 7), y = 48 + Math.sin(t) * (20 - (i % 3) * 3) + (i % 3) * 8;
      const d = -Math.sin(t) >= 0 ? 1 : -1;
      ell(x, y, 5, 2.6, W, 1.5);
      poly([[x - d * 4, y], [x - d * 8, y - 3], [x - d * 8, y + 3]], W, 1.2);
      dot(x + d * 2, y - 1, K);
    }
    for (let i = 0; i < 6; i++) {
      const y = 132 - mod(f * 2 + i * 16, 96), x = 48 + i * 11 + Math.sin(y * 0.11 + i) * 3;
      arc(x, y, 2, 2, 0, TAU, W, 1);
    }
    twinkle(f, 2, 40, 28, 5);
    twinkle(f, 18, 104, 76, 5);
    twinkle(f, 34, 76, 98, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_deep_coral_trench_mono;
},
function(){
const web_timeline_keyframe_mono = (() => {
  // 動画軸上で金の菱形が動くキーフレームUI　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function timelinePanel() {
    box(10, 26, 137, 108, (x, y) => (y < 44 ? dz(x, y, 0.12) : dz(x, y, 0.82)), 2.6, 7);
    line([[11, 44], [145, 44]], K, 2);
    for (let i = 0; i < 3; i++) ell(20 + i * 11, 35, 3.6, 3.6, i === 0 ? K : i === 1 ? tone(0.5) : W, 1.5);
    box(100, 31, 38, 9, W, 1.5, 4);
    ell(106, 35, 2, 2, K, 0);
    line([[112, 35], [132, 35]], tone(0.5)(0, 0), 2);
    // 目盛り帯
    box(16, 49, 125, 11, W, 1.5, 1);
    for (let x = 20; x < 140; x += 6) line([[x, (x - 20) % 24 === 0 ? 50 : 55], [x, 59]], K, 1);
    // 本線のトラック
    box(16, 65, 125, 34, tone(0.62), 2, 4);
    line([[20, 82], [137, 82]], K, 5);
    line([[20, 83], [137, 83]], W, 1);
    // 下段のクリップ
    for (const [y, list] of [[104, [[18, 46], [70, 68]]], [119, [[18, 70], [94, 30], [128, 12]]]]) {
      box(16, y, 125, 11, K, 1.5);
      for (let i = 0; i < list.length; i++) {
        const [x, w] = list[i];
        box(x, y + 2, w, 7, (X, Y) => (i % 2 ? (mod(X + Y, 4) < 2 ? K : W) : Y < y + 4 ? W : dz(X, Y, 0.3)), 1, 2);
      }
    }
  }
  function diamond(x, y, r, lit) {
    poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], (X, Y) => {
      if (lit) return Math.abs(X - x) + Math.abs(Y - y) < r - 4 ? (mod(X - Y, 3) === 0 ? K : W) : W;
      if (Y < y) return X < x ? W : dz(X, Y, 0.3);
      return X < x ? dz(X, Y, 0.45) : dz(X, Y, 0.75);
    }, 2.6);
    line([[x - r + 3, y - 1], [x - 1, y - r + 3]], W, 2);
  }
  function scene(f, a) {
    bake("ui", timelinePanel);
    const x = Math.round(78 - Math.cos(a) * 56);
    // 通過済みを流れる光
    for (let X = 21; X < x; X++) if (mod(X - f * 2, 12) < 5) { dot(X, 81, W); dot(X, 82, W); }
    for (const dx of [42, 78, 114]) {
      const near = Math.max(0, 1 - Math.abs(x - dx) / 16);
      diamond(dx, 82, 13 + Math.round(near * 3), near > 0.35);
      if (near > 0.35) {
        for (let i = 0; i < 4; i++) {
          const t = (i * TAU) / 4 + TAU / 8, r = 17 + near * 4;
          line([[dx + Math.cos(t) * r, 82 + Math.sin(t) * r], [dx + Math.cos(t) * (r + 4), 82 + Math.sin(t) * (r + 4)]], W, 2);
        }
        spark(dx + 9, 71, near * 6);
      }
    }
    // 再生線
    tube([[x, 56], [x, 133]], 1.5, 1.5, (X, Y) => (X <= x ? K : dz(X, Y, 0.6)), 1.6);
    poly([[x - 7, 47], [x + 7, 47], [x + 7, 53], [x, 61], [x - 7, 53]], tone(0.7), 2);
    line([[x - 4, 49], [x + 4, 49]], W, 2);
    ell(x, 135, 3, 3, W, 2);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_timeline_keyframe_mono;
},
function(){
const animal_leafy_sea_sheep_mono = (() => {
  // 葉っぱの背中と黒点目が可愛いモウミウシ　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function seaBed() {
    poly([[13, 136], [30, 131], [70, 134], [110, 130], [143, 137], [134, 143], [70, 145], [22, 143]],
      (x, y) => (hash(x >> 1, y >> 1) < 0.3 ? K : dz(x, y, 0.3)), 2);
    for (const [x, h, d] of [[18, 24, -1], [26, 15, 1], [138, 20, 1], [130, 11, -1]]) {
      tube(curve([x, 138], [x + d * 7, 138 - h / 2], [x + d * 2, 138 - h], 8), 3, 1.2, (X, Y) => dz(X, Y, 0.6), 1.5);
    }
  }
  function leaf(x, y, len, ang, wid) {
    const ux = Math.sin(ang), uy = -Math.cos(ang), nx = -uy, ny = ux;
    const P = (t, s) => [x + ux * len * t + nx * wid * s, y + uy * len * t + ny * wid * s];
    poly([P(0, -0.2), P(0.2, -0.9), P(0.42, -1.4), P(0.66, -1.3), P(0.86, -0.75), P(1.02, 0), P(0.86, 0.75), P(0.66, 1.3), P(0.42, 1.4), P(0.2, 0.9), P(0, 0.2)], (X, Y) => {
      const t = ((X - x) * ux + (Y - y) * uy) / len, s = ((X - x) * nx + (Y - y) * ny) / wid;
      if (t > 0.76 + Math.abs(s) * 0.05) return mod(X, 3) === 0 && mod(Y, 3) === 0 ? K : W;
      return dz(X, Y, s < 0 ? 0.56 : 0.8);
    }, 2);
    line([P(0.04, 0), P(0.82, 0)], W, 2);
    for (const t of [0.16, 0.38, 0.58]) for (const s of [-1, 1]) line([P(t, 0), P(t + 0.16, s)], W, 1);
  }
  function scene(f, a) {
    bake("bed", seaBed);
    const q1 = Math.round(Math.sin(a) * 3), q2 = Math.round(Math.sin(a + 2) * 3);
    bake("back" + q1, () => {
      // 後列の葉
      for (const [x, y, l, g0, w, k] of [[38, 112, 34, -0.95, 8, 0], [42, 102, 48, -0.55, 9, 1], [58, 96, 58, -0.2, 10, 2], [76, 96, 60, 0.12, 10, 3], [90, 102, 44, 0.45, 8, 4]]) leaf(x, y, l, g0 + q1 * (0.03 + (k % 2) * 0.008), w);
    });
    bake("body", () => {
      // 胴
      poly([[18, 126], [28, 108], [46, 96], [72, 92], [96, 98], [110, 112], [112, 130], [96, 134], [40, 134]],
        (x, y) => dz(x, y, clamp((y - 112) / 26) * 0.6 + (x < 44 ? 0.15 : 0)), 2.4);
    });
    bake("front" + q2, () => {
      // 前列の葉
      for (const [x, y, l, g0, w, k] of [[40, 122, 26, -1.05, 7, 5], [48, 118, 34, -0.45, 8, 6], [64, 116, 38, -0.1, 9, 7], [79, 116, 32, 0.15, 8, 8]]) leaf(x, y, l, g0 + q2 * (0.03 + (k % 2) * 0.008), w);
    });
    // 触角
    const bob = Math.round(Math.sin(a * 2) * 1.5);
    for (const [bx, tx] of [[100, 96], [122, 136]]) {
      tube(curve([bx, 98], [bx + (tx - bx) * 0.2, 76], [tx + bob, 66], 10), 4, 3, W, 2);
      ell(tx + bob, 66, 4.5, 5.5, K, 1);
      dot(tx + bob - 2, 63, W); dot(tx + bob - 1, 63, W);
    }
    // 顔
    ell(112, 112, 27, 24, (x, y) => dz(x, y, clamp(((x - 104) * 0.5 + (y - 108)) / 40) * 0.5), 2.6);
    const blink = f >= 36 && f < 39;
    for (const ex of [104, 126]) {
      if (blink) line([[ex - 4, 108], [ex, 110], [ex + 4, 108]], K, 2);
      else { ell(ex, 108, 4.5, 5.5, K, 0); ell(ex - 1, 106, 1.6, 1.6, W, 0); dot(ex + 2, 111, W); }
    }
    for (const cx of [98, 131]) ell(cx, 119, 5.5, 3.2, (x, y) => (mod(x + y * 2, 4) < 2 ? K : W), 0);
    line([[111, 118], [113, 121], [115, 118], [117, 121], [119, 118]], K, 1);
    // 泡
    for (const [x, o, r] of [[134, 0, 4], [20, 17, 3], [110, 30, 2.5]]) {
      const y = 74 - mod(f + o, 48) * 1.05;
      ell(x + Math.sin((f + o) * TAU / 24) * 2, y, r, r, W, 1.5);
      dot(x + 1, y + 1, K);
    }
    twinkle(f, 10, 58, 48, 6);
    twinkle(f, 30, 130, 88, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_leafy_sea_sheep_mono;
},
function(){
const food_indian_rasmalai_mono = (() => {
  // 黄金ミルクに白菓子が浮かぶラスマライ　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  const brass = (x, y) => {
    const u = (x - 78) / 66;
    if (Math.abs(u + 0.58) < 0.07 || Math.abs(u + 0.36) < 0.02) return W;
    if (Math.abs(u - 0.82) < 0.04) return W;
    return dz(x, y, 0.22 + clamp(u * 0.7 + 0.42) * 0.65 + (y > 118 ? 0.15 : 0));
  };
  function bowl() {
    // 高台
    poly([[52, 122], [104, 122], [112, 138], [106, 143], [50, 143], [44, 138]], brass, 2.6);
    line([[50, 136], [106, 136]], W, 1);
    poly([[11, 74], [145, 74], [140, 92], [126, 111], [106, 123], [78, 127], [50, 123], [30, 111], [16, 92]], brass, 2.6);
    for (let i = 0; i < 9; i++) {
      const t = -1.25 + i * 0.312, x = 78 + Math.sin(t) * 56, y = 95 + Math.cos(t) * 13;
      ell(x, y, 3.5 * Math.cos(t) + 1, 5, i < 4 ? W : tone(0.3), 1.4);
      dot(x + 6, y + 1, K); dot(x + 7, y + 1, K);
    }
    ell(78, 74, 67, 28, brass, 2.6);
    ell(78, 73, 60, 23, K, 0);
    ell(78, 76, 58, 20, (x, y) => dz(x, y, 0.1 + clamp((x - 60) / 90) * 0.28 + (y < 62 ? 0.25 : 0)), 0);
    arc(78, 74, 64, 26, 0.35, 2.8, W, 1);
  }
  function chena(x, y) {
    ell(x, y + 5, 20, 11, (X, Y) => dz(X, Y, 0.35 + clamp((X - x) / 20) * 0.4), 2);
    ell(x, y, 20, 11, (X, Y) => dz(X, Y, clamp(((X - x) / 20 + (Y - y) / 11) * 0.5) * 0.45), 1.4);
    arc(x, y, 14, 7, 3.5, 4.8, W, 2);
    for (let i = 0; i < 9; i++) dot(x - 10 + hash(i, x) * 22, y - 4 + hash(x, i) * 9, K);
  }
  function pista(x, y, r) {
    const c = Math.cos(r) * 5, s = Math.sin(r) * 5;
    poly([[x - c, y - s], [x + s * 0.55, y - c * 0.55], [x + c, y + s], [x - s * 0.55, y + c * 0.55]], tone(0.7), 1.5);
    dot(x - 1, y - 1, W); dot(x, y - 1, W);
  }
  function scene(f, a) {
    bake("bowl", bowl);
    // ミルクの波紋
    for (let i = 0; i < 3; i++) {
      const t = mod(f / 24 + i / 3, 1);
      arc(78, 76, 30 + t * 27, 9 + t * 10, 0.2 + i, 2.3 + i, K, 1);
    }
    [[52, 73, 0], [103, 71, 2], [78, 85, 4]].forEach(([x, y, p], i) => {
      const b = Math.round(Math.sin(a + p) * 1.6);
      chena(x, y + b);
      pista(x - 4, y - 2 + b, 0.4 + i);
      pista(x + 6, y + 1 + b, 2.1 + i);
    });
    // サフランの糸
    for (const [x, y, p] of [[34, 82, 0], [77, 66, 1], [122, 83, 2], [106, 89, 3], [54, 90, 4], [128, 70, 5]]) {
      const s = Math.sin(a * 2 + p) * 1.5;
      line(curve([x - 5, y + s], [x, y - 4 - s], [x + 5, y + 1 + s], 6), K, 2);
      dot(x - 6, y + 1 + s, K);
    }
    wisp(58, 46, 30, f, 0);
    wisp(82, 50, 38, f, 2);
    wisp(104, 44, 28, f, 4);
    twinkle(f, 4, 27, 97, 7);
    twinkle(f, 20, 92, 64, 5);
    twinkle(f, 34, 128, 93, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_indian_rasmalai_mono;
},
function(){
const medical_cast_shoe_velcro_mono = (() => {
  // ギプス足を包む黒い医療用保護靴　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const dz = (x, y, d) => (d * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(x, y, d);
  const mod = (v, m) => ((v % m) + m) % m;
  // 左上から光を受ける球。lo=明部の濃さ hi=影の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dz(x, y, hi - (hi - lo) * l);
  };
  // 縦向きの円柱
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * 2 - 1;
    return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.75));
  };
  const vgrad = (y0, y1, d0, d1) => (x, y) => dz(x, y, d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)));

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const n = Math.ceil(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > lw * lw + 0.3) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, test, paint, lw) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!test(x, y)) continue;
      const c = typeof paint === "function" ? paint(x, y) : paint;
      if (!c) continue;
      const i = y * S + x;
      idx.push(i); val.push(c); msk[i] = 1;
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  function ell(cx, cy, rx, ry, paint, lw, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, paint, lw) {
    const [a, b, c, d] = bounds(p);
    shape(a, b, c, d, (x, y) => inside(p, x, y), paint, lw);
  }
  function box(x, y, w, h, paint, lw, r) {
    const q = r || 0;
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + q - X, X - (x + w - 1 - q), 0), ey = Math.max(y + q - Y, Y - (y + h - 1 - q), 0);
      return X >= x && Y >= y && X <= x + w - 1 && Y <= y + h - 1 && ex * ex + ey * ey <= q * q + 0.5;
    }, paint, lw);
  }
  // 太さを持つ折れ線。r0→r1 で先細りにできる
  function tube(p, r0, r1, paint, lw) {
    const R = Math.max(r0, r1), [a, b, c, d] = bounds(p), n = p.length - 1;
    shape(a - R, b - R, c + R, d + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], ax = p[i + 1][0] - x0, ay = p[i + 1][1] - y0;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + ((r1 - r0) * (i + t)) / n;
        if (ex * ex + ey * ey <= w * w + 0.2) return true;
      }
      return false;
    }, paint, lw);
  }
  // 輪郭なしの線
  function line(p, c, w) {
    const h = (w || 1) - 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (dx * k) / n), y = Math.round(y0 + (dy * k) / n);
        for (let a = 0; a <= h; a++) for (let b = 0; b <= h; b++) dot(x + a, y + b, c);
      }
    }
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    line(p, c, w);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふち付きの白い十字の輝き
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・霧・しぶき）
  function bead(x, y, r) { ell(x, y, r, r, W, 1.5); }
  function wisp(x, y, h, f, seed) {
    let seg = [];
    const flush = () => { if (seg.length > 2) tube(seg, 1.1, 1.1, W, 1.2); seg = []; };
    for (let k = 0; k <= h; k += 2) {
      if (mod(k - f / 2 + seed * 5, 16) >= 11) { flush(); continue; }
      seg.push([x + Math.sin(k * 0.24 - (f * TAU) / 24 + seed) * 3.2, y - k]);
    }
    flush();
  }

  function castLeg() {
    // ギプス
    poly([[72, 17], [114, 17], [116, 72], [122, 92], [112, 108], [36, 110], [24, 104], [22, 92], [30, 84], [52, 78], [70, 62]], (x, y) => {
      if (mod(y + (x - 70) * 0.35, 9) < 1 && y < 74) return K;
      return dz(x, y, clamp((x - 84) / 36) * 0.55);
    }, 2.6);
    ell(93, 18, 21, 4, tone(0.45), 2);
    // つま先
    for (const [x, y, rx] of [[25, 98, 7], [36, 94, 6], [46, 92, 5]]) {
      ell(x, y, rx, rx + 1, ball(x, y, rx, rx + 1, 0, 0.55), 1.6);
      ell(x - 2, y - 3, 2.5, 2, W, 1);
    }
  }
  function shoeBody() {
    // 波形の厚い靴底
    const sole = [[15, 112], [140, 110], [145, 122], [140, 134]];
    for (let x = 138; x >= 22; x -= 7) sole.push([x, mod(Math.round((140 - x) / 7), 2) ? 143 : 135]);
    sole.push([16, 128], [12, 118]);
    poly(sole, (x, y) => (y < 117 ? dz(x, y, 0.1) : y < 120 ? K : y > 130 ? K : dz(x, y, 0.55)), 2.4);
    for (let x = 26; x < 138; x += 14) line([[x, 122], [x + 6, 128]], W, 2);
    // 布の甲
    poly([[50, 92], [70, 88], [80, 68], [122, 66], [134, 84], [140, 112], [16, 114], [18, 104], [48, 104]], (x, y) => {
      if (mod(x, 4) === 0 && mod(y, 4) === 0) return W;
      return dz(x, y, 0.84 - clamp((90 - y) / 40) * 0.15);
    }, 2.6);
    for (let x = 22; x < 136; x += 6) line([[x, 108], [x + 3, 108]], W, 1);
    for (let y = 74; y < 106; y += 6) line([[126 + (y - 74) * 0.25, y], [127 + (y - 74) * 0.25, y + 3]], W, 1);
    line([[50, 97], [72, 93], [83, 72]], W, 1);
  }
  function strap(x0, y0, x1, y1, pull) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const P = (t, s) => [x0 + ux * t - uy * s, y0 + uy * t + ux * s];
    const end = L + pull;
    poly([P(0, -8), P(end, -8), P(end + 4, -4), P(end + 4, 4), P(end, 8), P(0, 8)], (x, y) => {
      const t = (x - x0) * ux + (y - y0) * uy, s = -(x - x0) * uy + (y - y0) * ux;
      if (Math.abs(Math.abs(s) - 5) < 0.6) return mod(t, 5) < 3 ? K : W;
      if (t > end - 16) return mod(Math.round(t), 3) === 0 && mod(Math.round(s), 3) === 0 ? K : W;
      return dz(x, y, 0.45);
    }, 2.4);
    const b = P(3, 0);
    box(b[0] - 4, b[1] - 9, 8, 18, W, 2, 2);
    line([[b[0], b[1] - 5], [b[0], b[1] + 4]], K, 2);
  }
  function scene(f, a) {
    const t = f % 24;
    const hop = t < 12 ? Math.round(Math.sin((t / 12) * Math.PI) * 4) : 0;
    const pull = Math.round(9 * (0.5 + 0.5 * Math.cos(a)));
    const prev = g;
    bake("leg", castLeg, 0, -hop);
    bake("shoe", shoeBody, 0, -hop);
    strap(70, 71 - hop, 112, 76 - hop, pull);
    strap(56, 95 - hop, 116, 99 - hop, pull);
    if (hop === 0 && t >= 12 && t < 18) {
      const d = t - 12;
      for (const [x, dir] of [[16, -1], [140, 1]]) {
        ell(x + dir * d, 141 - d * 0.6, 2.5 - d * 0.3, 2.5 - d * 0.3, W, 1.3);
      }
    }
    if (pull < 2) { line([[130, 64], [138, 56]], K, 2); line([[136, 74], [146, 72]], K, 2); line([[122, 58], [125, 48]], K, 2); }
    twinkle(f, 14, 44, 56, 5);
    twinkle(f, 40, 138, 36, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, (f * TAU) / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_cast_shoe_velcro_mono;
}
]);
