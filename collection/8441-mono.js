window.pixelBatch("8441-mono",[
function(){
const rattan_weaving_bodkin_mono = (() => {
  // 籐の編み目を広げて整える丸柄目打ち　1bit 12fps 48コマ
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

  function basket() {
    const cx = 88, cy = 103;
    ell(cx, cy + 5, 51, 35, (x, y) => (mod(x - y, 6) < 2 ? K : dz(x, y, 0.7)), 2.6);
    ell(cx, cy, 51, 34, (x, y) => {
      const u = x - cx, v = (y - cy) * 1.5, r = Math.hypot(u, v), a = Math.atan2(v, u);
      if (r < 6) return K;
      const ring = Math.floor(r / 8), rr = mod(r, 8);
      const seg = mod(a / TAU * (12 + ring * 5) + (ring % 2) * 0.5, 1);
      if (rr < 1.2) return K;
      if (seg < 0.1) return K;
      const over = ring % 2 ? seg < 0.55 : seg >= 0.55;
      const shade = clamp((u + v) / 90) * 0.4;
      if (over) return rr < 3.6 && seg > 0.2 ? W : dz(x, y, 0.18 + shade);
      return dz(x, y, 0.6 + shade);
    }, 2);
    // 放射状の芯
    for (let i = 0; i < 12; i++) {
      const t = (i * TAU) / 12;
      const x = cx + Math.cos(t) * 50, y = cy + Math.sin(t) * 33;
      tube([[x, y], [x + Math.cos(t) * 5, y + Math.sin(t) * 4]], 2.6, 2, tone(0.25), 1.6);
    }
  }
  function scene(f, a) {
    bake("basket", basket);
    const push = (0.5 - 0.5 * Math.cos(a * 2)) * 8;
    const ux = 0.66, uy = 0.75;
    const P = (t, s) => [31 + ux * (t + push) - uy * s, 28 + uy * (t + push) + ux * s];
    // 刺し穴
    ell(88, 98, 7 + push * 0.5, 4 + push * 0.3, K, 1);
    // 針
    const needle = [], lower = [];
    for (let i = 0; i <= 14; i++) {
      const t = 26 + i * 4.8, w = 7 * (1 - i / 14) + 0.7, bend = Math.sin((i / 14) * Math.PI) * 6;
      needle.push(P(t, -bend - w)); lower.push(P(t, -bend + w));
    }
    poly(needle.concat(lower.reverse()), (x, y) => {
      const s = -(x - P(0, 0)[0]) * uy + (y - P(0, 0)[1]) * ux;
      const t = (x - P(0, 0)[0]) * ux + (y - P(0, 0)[1]) * uy;
      const w = 7 * (1 - (t - 26) / 74) + 0.7, c = -Math.sin(((t - 26) / 74) * Math.PI) * 6, v = (s - c) / w;
      if (mod(t - f * 3, 72) < 7) return W;
      return v < -0.45 ? dz(x, y, 0.55) : v < 0.1 ? W : v < 0.55 ? dz(x, y, 0.3) : dz(x, y, 0.85);
    }, 2.4);
    // 口金と栗木の握り玉
    tube([P(17, 0), P(30, 0)], 9, 8, (x, y) => (mod((x * ux + y * uy), 5) < 1.5 ? K : ball(P(23, 0)[0], P(23, 0)[1], 11, 11, 0, 0.8)(x, y)), 2);
    const c = P(2, 0);
    ell(c[0], c[1], 20, 20, (x, y) => {
      const l = ball(c[0], c[1], 20, 20, 0.2, 1)(x, y);
      const gr = Math.sin(Math.hypot(x - c[0] - 9, (y - c[1] + 6) * 1.5) * 0.85);
      if (gr > 0.86) return K;
      return l;
    }, 2.6);
    arc(c[0], c[1], 14, 14, 3.5, 4.5, W, 3);
    dot(c[0] - 10, c[1] - 1, W); dot(c[0] - 10, c[1], W);
    const tip = P(92, -0.5);
    if (push > 4) spark(tip[0] + 6, tip[1] - 6, (push - 4) * 1.8);
    twinkle(f, 2, 118, 44, 6);
    twinkle(f, 26, 134, 74, 5);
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
return rattan_weaving_bodkin_mono;
},
function(){
const char_tapestry_weaver_mono = (() => {
  // 大きな織り機で絵柄を織るタペストリー師　1bit 12fps 48コマ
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

  function loom() {
    // 縦糸
    box(30, 34, 96, 100, W, 0);
    for (let x = 32; x < 126; x += 4) line([[x, 34], [x, 132]], K, 1);
  }
  function weaver(dy) {
    // 胴
    poly([[54, 90], [58, 66 + dy], [70, 58 + dy], [88, 58 + dy], [100, 66 + dy], [104, 90]], (x, y) => (mod(x - y, 6) < 2 ? K : dz(x, y, 0.3 + clamp((x - 70) / 40) * 0.4)), 2.4);
    poly([[70, 58 + dy], [79, 72 + dy], [88, 58 + dy]], W, 1.5);
    // 顔
    ell(79, 42 + dy, 14, 15, (x, y) => dz(x, y, clamp((x - 82) / 14) * 0.4), 2.4);
    // 髪と赤いスカーフ
    for (const s of [-1, 1]) ell(79 + s * 13, 46 + dy, 4.5, 8, tone(0.85), 1.6);
    poly([[63, 39 + dy], [65, 27 + dy], [73, 21 + dy], [86, 21 + dy], [94, 28 + dy], [95, 39 + dy], [84, 33 + dy], [72, 33 + dy]], (x, y) => (mod(x, 5) === 0 && mod(y, 5) === 0 ? W : dz(x, y, 0.72)), 2.4);
    poly([[93, 30 + dy], [108, 30 + dy], [104, 36 + dy], [110, 44 + dy], [96, 40 + dy]], tone(0.72), 2);
    for (const ex of [73, 85]) { box(ex - 1, 41 + dy, 3, 4, K, 0); dot(ex - 1, 41 + dy, W); }
    line([[76, 50 + dy], [79, 52 + dy], [82, 50 + dy]], K, 1);
    for (const cx of [68, 90]) { dot(cx, 48 + dy, K); dot(cx + 2, 48 + dy, K); dot(cx + 1, 49 + dy, K); }
  }
  function cloth() {
    box(30, 90, 96, 42, (x, y) => {
      if (y < 95) return mod(x, 8) < 4 ? K : W;
      if (y > 126) return mod(x + y, 4) < 2 ? K : W;
      const cx = mod(x - 30, 24) - 12, cy = y - 111, r = Math.hypot(cx, cy), t = Math.atan2(cy, cx);
      if (r < 3) return W;
      if (r < 5) return K;
      if (r < 8 + Math.cos(t * 6) * 3) return W;
      if (r < 10 + Math.cos(t * 6) * 3) return K;
      if (Math.abs(Math.abs(cx) - 12) + Math.abs(cy) < 7) return dz(x, y, 0.2);
      return dz(x, y, 0.78);
    }, 2);
  }
  function woodwork() {
    const grain = (x, y) => (mod(x * 1.0 + Math.sin(y * 0.09) * 3, 5) < 1 && hash(x, y >> 3) > 0.3 ? K : dz(x, y, 0.28 + (x > 80 ? 0.2 : 0)));
    box(17, 22, 13, 122, grain, 2.4, 2);
    box(126, 22, 13, 122, grain, 2.4, 2);
    for (const x of [23, 132]) { ell(x, 19, 8, 8, ball(x, 19, 8, 8, 0.05, 0.85), 2); }
    box(11, 132, 135, 11, (x, y) => (mod(y + Math.sin(x * 0.13) * 2, 4) < 1 ? K : dz(x, y, 0.45)), 2.4, 2);
    box(20, 87, 116, 5, W, 2, 2);
    for (let x = 24; x < 132; x += 5) line([[x, 88], [x + 2, 90]], K, 1);
  }
  function scene(f, a) {
    bake("loom", loom);
    const dy = Math.round(Math.sin(a * 2));
    weaver(dy);
    bake("cloth", cloth);
    bake("wood", woodwork);
    const sx = Math.round(78 - Math.cos(a) * 30);
    // 横糸
    line([[31, 82], [sx, 82]], K, 2);
    line([[31, 84], [sx, 84]], tone(0.5)(0, 0), 1);
    // 腕
    for (const [shx, hx, hy] of [[59, sx - 19, 80], [99, sx + 19, 80]]) {
      const mx = (shx + hx) / 2 + (shx < 80 ? -10 : 10);
      tube([[shx, 68 + dy], [mx, 82], [hx, hy]], 6, 4, tone(0.4), 2);
      ell(hx, hy, 5, 4.5, W, 2);
      line([[hx - 2, hy], [hx + 2, hy]], K, 1);
    }
    // 杼
    poly([[sx - 17, 82], [sx - 8, 76], [sx + 8, 76], [sx + 17, 82], [sx + 8, 87], [sx - 8, 87]], W, 2.2);
    box(sx - 7, 79, 15, 6, (x, y) => (mod(x, 3) === 0 ? W : K), 0);
    // 織り目の光
    for (const [x, at] of [[42, 0], [66, 12], [90, 24], [114, 36]]) twinkle(f, at, x, 111, 6);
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
return char_tapestry_weaver_mono;
},
function(){
const human_hyoid_neck_bone_mono = (() => {
  // 宙に浮く喉の馬蹄形舌骨　1bit 12fps 48コマ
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

  const bonePaint = (dy, lo) => (x, y) => {
    const Y = y - dy;
    let d = lo + clamp((x - 78) / 70 + (Y - 88) / 80) * 0.6;
    if (hash(x >> 1, Y >> 1) > 0.95) d += 0.55;
    return dz(x, y, d);
  };
  function bone(dy) {
    const m = p => [p[0], p[1] + dy];
    for (const s of [-1, 1]) {
      const X = x => 78 + s * x;
      // 大角
      const horn = curve(m([X(36), 100]), m([X(56), 80]), m([X(52), 40]), 14);
      tube(horn, 11, 6.5, bonePaint(dy, s < 0 ? 0 : 0.14), 2.6);
      ell(X(52), 38 + dy, 10, 9, ball(X(52), 38 + dy, 10, 9, 0, 0.75), 2.4);
      line(curve(m([X(33), 96]), m([X(50), 80]), m([X(48), 46]), 14), W, 2);
      line(curve(m([X(40), 105]), m([X(58), 85]), m([X(58), 56]), 12), K, 1);
    }
    // 体
    poly([[30, 92], [46, 90], [60, 98], [78, 102], [96, 98], [110, 90], [126, 92], [124, 108], [110, 122], [94, 130], [78, 132], [62, 130], [46, 122], [32, 108]].map(m), bonePaint(dy, 0), 2.6);
    line(curve(m([46, 108]), m([78, 128]), m([110, 108]), 20), K, 2);
    line(curve(m([48, 105]), m([78, 124]), m([108, 105]), 20), W, 2);
    line([m([78, 104]), m([78, 115])], K, 1);
    for (const s of [-1, 1]) line(curve(m([78 + s * 8, 109]), m([78 + s * 18, 104]), m([78 + s * 30, 100]), 8), K, 1);
    // 小角
    for (const s of [-1, 1]) {
      tube([m([78 + s * 30, 94]), m([78 + s * 33, 79])], 6, 4.5, bonePaint(dy, s < 0 ? 0 : 0.2), 2.4);
      dot(78 + s * 33 - 2, 77 + dy, W);
    }
  }
  function scene(f, a) {
    const dy = Math.round(Math.sin(a) * 4) - 2;
    const sh = 36 + dy * 2;
    ell(78, 144, sh, 3, (x, y) => dz(x, y, 0.55), 0);
    bake("bone", () => bone(0), 0, dy);
    // 発声の波
    for (let i = 0; i < 3; i++) {
      const t = mod(f / 16 + i / 3, 1);
      const r = 6 + t * 24;
      for (const [a0, a1] of [[-0.75, 0.75], [Math.PI - 0.75, Math.PI + 0.75]]) {
        const p = [];
        for (let k = 0; k <= 8; k++) { const u = a0 + ((a1 - a0) * k) / 8; p.push([78 + Math.cos(u) * r, 56 + dy + Math.sin(u) * r]); }
        if (t < 0.7) tube(p, 1.4, 1.4, W, 1.5); else line(p, K, 1);
      }
    }
    ell(78, 56 + dy, 3, 3, W, 2);
    twinkle(f, 8, 24, 36 + dy, 8);
    twinkle(f, 24, 132, 30 + dy, 7);
    twinkle(f, 38, 66, 116 + dy, 6);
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
return human_hyoid_neck_bone_mono;
},
function(){
const ui_cargo_weight_scale_mono = (() => {
  // 荷物の積載余裕を示す積載天秤UI　1bit 12fps 48コマ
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

  function gauge() {
    const cx = 78, cy = 134;
    poly([[16, 132], [140, 132], [144, 145], [12, 145]], (x, y) => (y < 136 ? dz(x, y, 0.1) : dz(x, y, 0.75)), 2.4);
    shape(14, 68, 142, 134, (x, y) => Math.hypot(x - cx, y - cy) <= 64, (x, y) => {
      const r = Math.hypot(x - cx, y - cy), t = Math.atan2(cy - y, x - cx);
      if (r > 58) return dz(x, y, 0.2 + clamp((x - 40) / 100) * 0.6);
      if (r > 56) return K;
      if (r > 38) {
        if (Math.abs(t - 2.09) < 1.4 / r || Math.abs(t - 1.05) < 1.4 / r) return K;
        if (t > 2.09) return mod(x, 4) === 0 && mod(y, 4) === 0 ? K : W;
        if (t > 1.05) return mod(x + y, 5) < 2 ? K : W;
        return dz(x, y, 0.85);
      }
      if (r > 36) return K;
      return dz(x, y, clamp((y - 110) / 40) * 0.3);
    }, 2.6);
    for (let i = 0; i <= 12; i++) {
      const t = Math.PI - (i * Math.PI) / 12, big = i % 3 === 0, r0 = big ? 28 : 32;
      line([[cx + Math.cos(t) * r0, cy - Math.sin(t) * r0], [cx + Math.cos(t) * 35, cy - Math.sin(t) * 35]], K, big ? 2 : 1);
    }
    arc(cx, cy, 61, 61, 3.4, 4.5, W, 2);
  }
  function sack(dy) {
    const m = p => [p[0], p[1] + dy];
    poly([[68, 27], [62, 16], [72, 20], [79, 13], [86, 20], [95, 16], [89, 27]].map(m), tone(0.3), 2.4);
    poly([[68, 27], [89, 27], [100, 36], [108, 50], [106, 62], [94, 68], [62, 68], [50, 62], [48, 50], [56, 36]].map(m), (x, y) => {
      const l = ball(76, 46 + dy, 34, 27, 0.08, 0.92)(x, y);
      if (mod(x, 4) === 0 && mod(y - dy, 4) === 0) return K;
      if (mod(x, 4) === 2 && mod(y - dy, 4) === 2) return W;
      return l;
    }, 2.6);
    box(66, 26 + dy, 26, 6, W, 2, 2);
    for (let x = 69; x < 90; x += 4) line([[x, 27 + dy], [x + 2, 30 + dy]], K, 1);
    line(curve(m([86, 30]), m([102, 34]), m([100, 46]), 10), K, 2);
    // 重りの札
    box(66, 44 + dy, 24, 16, W, 2, 3);
    arc(78, 50 + dy, 3, 3, 0, TAU, K, 2);
    poly([[72, 57], [75, 52], [83, 52], [86, 57]].map(m), K, 0);
  }
  function lamp(x, on) {
    box(x - 3, 84, 7, 30, cyl(x - 3, x + 3, 0.1, 0.8), 1.8);
    ell(x, 76, 9, 9, on ? W : tone(0.78), 2.4);
    dot(x - 3, 73, W); dot(x - 4, 74, W); dot(x - 3, 74, W);
    if (on) {
      ell(x, 76, 3, 3, tone(0.3), 0);
      for (let i = 0; i < 6; i++) {
        const t = Math.PI + (i * Math.PI) / 5;
        line([[x + Math.cos(t) * 12, 76 + Math.sin(t) * 12], [x + Math.cos(t) * 15, 76 + Math.sin(t) * 15]], K, 2);
      }
    }
  }
  function scene(f, a) {
    bake("gauge", gauge);
    const on = f % 16 < 8;
    lamp(24, on);
    lamp(132, !on);
    // 針
    const ang = Math.PI / 2 + 0.62 * Math.sin(a) + 0.08 * Math.sin(a * 3);
    const c = Math.cos(ang), s = Math.sin(ang);
    poly([[78 - s * 6, 134 - c * 6], [78 + c * 52, 134 - s * 52], [78 + s * 6, 134 + c * 6]], W, 2.4);
    line([[78, 134], [78 + c * 36, 134 - s * 36]], K, 1);
    ell(78, 133, 10, 10, ball(78, 133, 10, 10, 0.1, 0.9), 2.4);
    ell(78, 133, 3, 3, W, 1.5);
    const t = f % 24, dy = t < 12 ? -Math.round(Math.sin((t / 12) * Math.PI) * 4) : 0;
    sack(dy);
    if (dy === 0 && t >= 12 && t < 18) for (const d of [-1, 1]) line([[78 + d * (33 + t - 12), 66], [78 + d * (38 + t - 12), 62]], K, 2);
    twinkle(f, 6, 58, 40 + dy, 5);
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
return ui_cargo_weight_scale_mono;
},
function(){
const mobile_beehive_trailer_mono = (() => {
  // 養蜂箱をずらりと積む移動養蜂荷車　1bit 12fps 48コマ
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

  function hive(x, y, kind) {
    box(x, y, 30, 27, (X, Y) => {
      if (kind) return mod(Y - y, 7) === 0 ? K : dz(X, Y, 0.45 + clamp((X - x - 18) / 14) * 0.35);
      return mod(Y - y, 7) === 0 && (X + Y) % 2 ? K : dz(X, Y, clamp((X - x - 18) / 14) * 0.45);
    }, 2);
    box(x + 8, y + 9, 14, 5, W, 1.5, 2);
    line([[x + 11, y + 11], [x + 18, y + 11]], K, 1);
    box(x + 9, y + 19, 12, 4, K, 1);
    line([[x + 8, y + 24], [x + 22, y + 24]], W, 1);
  }
  function hives() {
    for (let c = 0; c < 3; c++) {
      const x = 38 + c * 35;
      hive(x, 80, (c + 1) % 2);
      hive(x, 53, c % 2);
      box(x - 2, 44, 34, 9, (X, Y) => (Y < 47 ? W : mod(X, 4) < 1 ? K : dz(X, Y, 0.25)), 2, 2);
      line([[x + 2, 79], [x + 28, 79]], K, 2);
    }
  }
  function bed() {
    box(32, 107, 113, 12, (x, y) => (y < 110 ? W : mod(x, 19) < 2 ? K : mod(y + Math.sin(x * 0.2), 4) < 1 ? K : dz(x, y, 0.45)), 2.4, 1);
    // 牽引棒
    tube([[34, 114], [22, 116], [16, 120]], 3, 3, tone(0.7), 2);
    ell(16, 121, 4.5, 4.5, W, 2); ell(16, 121, 1.5, 1.5, K, 0);
    box(23, 120, 5, 18, cyl(23, 27, 0.1, 0.8), 1.8);
    box(19, 137, 13, 5, tone(0.6), 1.8, 1);
  }
  function wheel(x, spin) {
    const cy = 126;
    ell(x, cy, 19, 19, (X, Y) => {
      const r = Math.hypot(X - x, Y - cy);
      if (r > 13) return mod(Math.atan2(Y - cy, X - x) * 8 + spin, 2) < 0.35 ? W : K;
      if (r > 11) return W;
      return dz(X, Y, 0.55);
    }, 2);
    for (let i = 0; i < 5; i++) {
      const t = spin / 8 + (i * TAU) / 5;
      line([[x, cy], [x + Math.cos(t) * 10, cy + Math.sin(t) * 10]], W, 2);
    }
    ell(x, cy, 4, 4, ball(x, cy, 4, 4, 0, 0.7), 1.6);
  }
  function bee(x, y, f, dir) {
    const flap = f % 4 < 2 ? 3 : 0;
    ell(x - 2, y - 6 + flap, 3.5, 4.5 - flap * 0.5, W, 1.5, -0.4);
    ell(x + 4, y - 6 + flap, 3, 4 - flap * 0.5, W, 1.5, 0.5);
    ell(x, y, 7, 5, (X, Y) => (mod(X - x, 5) < 2 ? K : W), 2);
    ell(x + dir * 7, y - 1, 3.5, 3.5, K, 1.5);
    dot(x + dir * 8, y - 2, W);
    dot(x - dir * 9, y, K); dot(x - dir * 10, y, K);
  }
  function scene(f, a) {
    const dy = Math.round(Math.sin(a * 4) * 0.8);
    bake("hives", hives, 0, dy);
    bake("bed", bed, 0, dy);
    for (const x of [58, 122]) {
      arc(x, 125 + dy, 23, 22, Math.PI + 0.25, TAU - 0.25, K, 4);
      wheel(x, 0);
    }
    line([[16, 145], [142, 145]], K, 1);
    for (let x = 144 - mod(f * 2, 24); x > 30; x -= 24) line([[x, 147], [x - 6, 147]], K, 1);
    bee(38 + Math.cos(a) * 14, 31 + Math.sin(a * 2) * 6, f, Math.sin(a) < 0 ? 1 : -1);
    bee(108 + Math.cos(a + 3) * 22, 28 + Math.sin(a * 2 + 1) * 5, f + 2, Math.sin(a + 3) < 0 ? 1 : -1);
    for (let i = 1; i < 6; i++) {
      const t = a - i * 0.22;
      dot(38 + Math.cos(t) * 14, 31 + Math.sin(t * 2) * 6, K);
    }
    twinkle(f, 12, 47, 58 + dy, 5);
    twinkle(f, 34, 117, 88 + dy, 5);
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
return mobile_beehive_trailer_mono;
},
function(){
const scottish_stone_broch_mono = (() => {
  // 二重石壁が先細りにそびえる古代石塔　1bit 12fps 48コマ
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

  const TY = 34, BY = 134;
  const half = y => {
    const t = (y - TY) / (BY - TY);
    return 39 + 19 * t * t - 7 * Math.sin(t * Math.PI) * (1 - t * 0.3);
  };
  function stone(x, y) {
    const w = half(y), u = clamp(((x - 78) / w + 1) / 2) * 2 - 1;
    const th = Math.asin(u), yy = y - 3.5 * Math.cos(th);
    const row = Math.floor(yy / 10), ry = yy - row * 10;
    const sc = th * 6 + hash(row, 3) * 5, seg = sc + Math.sin(sc * 1.9 + row) * 0.45, col = Math.floor(seg), sx = seg - col;
    if (ry < 1.2 || sx < 1.2 / (w / 6) / Math.max(0.35, Math.cos(th))) return K;
    const n = hash(col, row);
    let d = (n > 0.6 ? 0.22 : 0.03) + clamp((u - 0.05) * 0.75) * 0.65;
    if (ry < 2.6 && u < 0.5) return W;
    if (hash(x, y) > 0.95) d += 0.4;
    return dz(x, y, d);
  }
  function tower() {
    // 草の丘
    poly([[10, 138], [24, 129], [50, 132], [110, 131], [132, 128], [146, 137], [138, 145], [20, 145]], (x, y) => (mod(x + y * 3, 7) < 2 && hash(x >> 1, y >> 1) > 0.3 ? K : dz(x, y, 0.3)), 2.4);
    const p = [];
    for (let y = TY; y <= BY; y += 5) p.push([78 - half(y), y]);
    for (let y = BY; y >= TY; y -= 5) p.push([78 + half(y), y]);
    // 崩れた頂部と内壁
    const rim = [[111, 30], [104, 32], [101, 24], [92, 26], [88, 36], [70, 38], [64, 30], [58, 31], [54, 22], [48, 24], [43, 34]];
    poly(p.concat(rim), stone, 2.6);
    poly([[50, 37], [60, 34], [68, 41], [88, 40], [94, 32], [104, 36], [96, 45], [78, 48], [60, 45]], (x, y) => (y > 42 ? K : mod(y, 4) === 0 || mod(x + Math.floor(y / 4) * 5, 11) === 0 ? W : K), 2);
    for (const [x, y] of rim) box(x - 4, y - 1, 8, 5, x > 80 ? tone(0.5) : tone(0.15), 1.6, 2);
    // 入口
    poly([[68, 135], [69, 114], [87, 114], [88, 135]], K, 2);
    box(64, 107, 28, 8, (x, y) => dz(x, y, clamp((x - 74) / 24) * 0.55), 2, 1);
    line([[72, 120], [72, 133]], tone(0.5)(0, 0), 1);
    for (const [x, y] of [[62, 74], [94, 62]]) box(x, y, 4, 8, K, 1.5);
    for (const [x, y, r] of [[30, 137, 8], [44, 141, 5], [120, 138, 9], [106, 142, 5]]) ell(x, y, r, r * 0.6, ball(x, y, r, r * 0.6, 0, 0.8), 2);
    for (let x = 16; x < 144; x += 9) {
      const y = 143 - (x % 4);
      if (x > 64 && x < 92) continue;
      line([[x - 3, y - 5], [x, y], [x + 1, y - 7]], K, 1);
      line([[x, y], [x + 4, y - 4]], K, 1);
    }
  }
  function feather(x, y, ang, s) {
    if (s < 0.2) return;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const P = (t, w) => [x + ux * t * s - uy * w * s, y + uy * t * s + ux * w * s];
    poly([P(-11, 0), P(-6, -4.5), P(3, -5.5), P(12, -1), P(5, 3), P(0, 2), P(-2, 4.5), P(-7, 3)], (X, Y) => (-(X - x) * uy + (Y - y) * ux > 0.5 ? dz(X, Y, 0.3) : W), 1.8);
    line([P(-15, 1), P(9, -1)], K, 1);
    for (const t of [-6, -1, 4]) line([P(t, 0), P(t + 3, -3)], K, 1);
  }
  function scene(f, a) {
    bake("tower", tower);
    const t = f / 48;
    const x = 78 + t * 44 + Math.sin(t * TAU * 1.5) * 10, y = 36 - Math.sin(t * Math.PI * 0.62) * 18;
    feather(x, y, -0.3 + Math.sin(t * TAU * 1.5) * 0.6, t < 0.12 ? t / 0.12 : t > 0.84 ? (1 - t) / 0.16 : 1);
    // 旋回する遠くの鳥
    for (const [bx, by, o] of [[24, 34, 0], [36, 18, 2]]) {
      const xx = bx + Math.cos(a + o) * 5, yy = by + Math.sin(a + o) * 3, w = Math.round(Math.sin(a * 4 + o) * 2);
      line([[xx - 7, yy - w], [xx - 3, yy - 2], [xx, yy + 1], [xx + 3, yy - 2], [xx + 7, yy - w]], K, 2);
    }
    twinkle(f, 20, 52, 88, 4);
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
return scottish_stone_broch_mono;
},
function(){
const aurora_silk_whip_mono = (() => {
  // 極光色の光帯がしなやかに舞う精霊鞭　1bit 12fps 48コマ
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

  function handle() {
    tube([[25, 133], [52, 106]], 7, 7, (x, y) => {
      const s = mod(x - y + (x + y) * 0.15, 9);
      const side = (x - 25) - (133 - y);
      if (s < 2) return K;
      return dz(x, y, side < 0 ? 0.08 : side < 5 ? 0.3 : 0.75);
    }, 2.6);
    ell(22, 136, 8, 8, ball(22, 136, 7, 7, 0, 0.8), 2.4);
    // 星の柄頭
    const star = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 7 : 17, t = (i * TAU) / 10 - TAU / 8;
      star.push([55 + Math.cos(t) * r, 103 + Math.sin(t) * r]);
    }
    poly(star, (x, y) => dz(x, y, clamp((x - 55 + y - 103) / 20) * 0.6), 2.6);
    ell(55, 103, 5, 5, ball(55, 103, 5, 5, 0.3, 1), 1.6);
    dot(53, 101, W); dot(54, 101, W);
  }
  function ribbon(f, a) {
    const base = t => {
      const s = 1 - t;
      const x = s * s * s * 60 + 3 * s * s * t * 144 + 3 * s * t * t * 24 + t * t * t * 118;
      const y = s * s * s * 97 + 3 * s * s * t * 88 + 3 * s * t * t * 30 + t * t * t * 28;
      return [x, y];
    };
    const n = 36, pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = base(t), q = base(Math.min(1, t + 0.02)), r = base(Math.max(0, t - 0.02));
      const dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1;
      const wave = Math.sin(t * 11 - a * 2) * 5 * Math.min(1, t * 2.5);
      const w = 3 + Math.sin(Math.min(1, t * 1.1) * Math.PI) * 11 + Math.sin(t * 9 - a) * 2;
      pts.push({ x: p[0] - (dy / L) * wave, y: p[1] + (dx / L) * wave, nx: -dy / L, ny: dx / L, w: Math.max(1.5, w * (t > 0.85 ? (1 - t) / 0.15 * 0.7 + 0.3 : 1)) });
    }
    const edge = s => pts.map(p => [p.x + p.nx * p.w * s, p.y + p.ny * p.w * s]);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[i + 1];
      const band = (s0, s1, paint) => poly([[p.x + p.nx * p.w * s0, p.y + p.ny * p.w * s0], [q.x + q.nx * q.w * s0, q.y + q.ny * q.w * s0], [q.x + q.nx * q.w * s1, q.y + q.ny * q.w * s1], [p.x + p.nx * p.w * s1, p.y + p.ny * p.w * s1]], paint, 0);
      if (i && i % 3 === 0) line(edge(-1).slice(i - 3, i + 1), K, 1);
      band(-1.18, 1.18, K);
      const k = mod(i / n - f / 48, 1 / 3) * 3;
      band(-0.92, -0.25, k < 0.5 ? W : tone(0.15));
      band(-0.25, 0.3, (x, y) => (mod(x + y, 4) < 2 ? K : W));
      band(0.3, 0.92, k < 0.5 ? tone(0.5) : tone(0.82));
    }
    line(edge(-0.6), W, 1);
    line(edge(-1.12), K, 2);
    line(edge(1.12), K, 2);
    return pts[n];
  }
  function scene(f, a) {
    const tip = ribbon(f, a);
    bake("handle", handle);
    for (let i = 0; i < 9; i++) {
      const t = mod(f + i * 16 / 3, 48) / 48, ang = -2.4 + i * 0.52;
      const x = tip.x + Math.cos(ang) * t * 30, y = tip.y + Math.sin(ang) * t * 22 + t * t * 14;
      if (t < 0.6) spark(x, y, 5 - t * 5); else { dot(x, y, K); dot(x + 1, y, K); dot(x, y + 1, K); dot(x + 1, y + 1, K); }
    }
    spark(tip.x, tip.y, 7 + Math.sin(a * 3) * 2);
    twinkle(f, 0, 55, 103, 7);
    twinkle(f, 18, 30, 52, 6);
    twinkle(f, 34, 122, 112, 6);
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
return aurora_silk_whip_mono;
},
function(){
const bleeding_tooth_mushroom_mono = (() => {
  // 白い傘に赤い露玉が滲む不思議な苺茸　1bit 12fps 48コマ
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

  const CAP = [[13, 78], [14, 62], [24, 52], [26, 40], [40, 36], [48, 24], [62, 24], [74, 15], [90, 19], [102, 18], [112, 30], [126, 34], [129, 47], [141, 57], [140, 70], [146, 80], [134, 90], [118, 88], [102, 96], [80, 92], [58, 97], [40, 89], [24, 91]];
  function body() {
    // 苔の台地
    poly([[18, 138], [32, 130], [52, 134], [104, 134], [124, 129], [140, 137], [132, 145], [28, 145]], (x, y) => (hash(x >> 1, y >> 1) < 0.4 ? K : dz(x, y, 0.35)), 2.4);
    // 柄
    poly([[58, 84], [98, 84], [94, 108], [102, 136], [88, 141], [68, 141], [54, 136], [62, 110]], (x, y) => {
      if (mod(x + Math.sin(y * 0.14) * 3, 9) < 1 && y > 104) return K;
      return dz(x, y, clamp((x - 74) / 26) * 0.6 + clamp((104 - y) / 16) * 0.4);
    }, 2.6);
    for (let x = 26; x < 134; x += 5) {
      const h = 6 + hash(x, 9) * 9, y = 86 + Math.sin(x * 0.11) * 4;
      poly([[x - 2.5, y], [x + 2.5, y], [x, y + h]], x > 92 ? tone(0.45) : W, 1.6);
    }
    poly(CAP, (x, y) => {
      let d = clamp((x - 84) / 80 + (y - 62) / 46) * 0.6;
      const bx = mod(x + (Math.floor(y / 9) % 2) * 6, 12) - 6, by = mod(y, 9) - 4;
      if (Math.abs(bx * bx * 0.5 + by * by * 1.4 - 11) < 3.2 && by > 0) return d > 0.25 ? K : dz(x, y, 0.45);
      return dz(x, y, d);
    }, 2.8);
    for (let x = 22; x < 144; x += 8) {
      for (const dx of [0, 3]) line([[x + dx, 136 - dx], [x + dx - 2, 129 - (x % 5)]], K, 1);
    }
  }
  function drop(x, y, r) {
    ell(x + 1, y + 1.5, r, r, W, 0);
    ell(x, y, r, r * 0.95, (X, Y) => {
      const d = Math.hypot(X - x - r * 0.3, Y - y - r * 0.35);
      if (d < r * 0.38) return dz(X, Y, 0.5);
      return K;
    }, 1.8);
    ell(x - r * 0.35, y - r * 0.38, Math.max(1, r * 0.25), Math.max(1, r * 0.2), W, 0);
    if (r > 7) dot(x + r * 0.35, y + r * 0.35, W);
  }
  function scene(f, a) {
    bake("body", body);
    const drops = [[68, 40, 11, 0], [101, 46, 9, 2.1], [42, 58, 8, 4.2], [82, 68, 10, 1], [119, 66, 7, 3], [30, 75, 5, 5], [58, 76, 5.5, 2.6], [105, 77, 6, 0.6], [90, 30, 4.5, 3.8], [133, 77, 4, 1.7]];
    for (const [x, y, r, p] of drops) drop(x, y, r * (1 + Math.sin(a + p) * 0.14));
    const t = f % 48;
    const y = 92 + (t < 24 ? 0 : (t - 24) * (t - 24) * 0.09);
    if (y < 132) {
      const r = t < 24 ? 1.5 + t / 10 : 3.6;
      ell(30, y, r, r * 1.25, K, 0);
      arc(30, y, r + 1, r * 1.25 + 1, 0, TAU, W, 1);
      arc(30, y, r + 2, r * 1.25 + 2, 0, TAU, K, 1);
      dot(29, y - 1, W);
    }
    twinkle(f, 0, 64, 35, 7);
    twinkle(f, 16, 78, 64, 6);
    twinkle(f, 32, 98, 42, 6);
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
return bleeding_tooth_mushroom_mono;
},
function(){
const mon_prism_chameleon_mono = (() => {
  // 虹光を屈折させる透明カメレオン精　1bit 12fps 48コマ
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

  const facet = (f, ph) => {
    const v = mod(ph - f / 48, 1), k = Math.floor(v * 6);
    return [
      () => W,
      (x, y) => dz(x, y, 0.2),
      (x, y) => (mod(x + y, 4) < 1 ? K : W),
      (x, y) => dz(x, y, 0.5),
      (x, y) => (mod(x - y, 4) < 2 ? K : W),
      (x, y) => dz(x, y, 0.8)
    ][k];
  };
  function branch() {
    tube([[18, 132], [42, 127], [80, 133], [120, 129], [138, 134]], 6.5, 5.5, (x, y) => (mod(y + Math.sin(x * 0.12) * 3, 4) < 1 ? K : dz(x, y, y < 129 ? 0.2 : 0.65)), 2.4);
    for (const [x, y, d] of [[30, 139, -1], [126, 141, 1]]) poly([[x, y - 4], [x + d * 10, y - 1], [x + d * 13, y + 6], [x + d * 3, y + 5]], (X, Y) => (mod(X - Y, 5) === 0 ? K : W), 1.8);
  }
  // 体の結晶面（頂点番号の三角形）
  const V0 = [[14, 80], [24, 64], [26, 92], [36, 54], [46, 76], [48, 36], [56, 58], [44, 98], [64, 30], [70, 52], [62, 76], [66, 104], [84, 42], [88, 68], [84, 100], [104, 56], [108, 82], [102, 104], [118, 74], [122, 94]];
  const V = V0.map(p => [p[0] - 2, p[1]]);
  const F = [[0, 1, 4], [0, 4, 2], [1, 3, 4], [3, 5, 6], [3, 6, 4], [5, 8, 6], [2, 4, 7], [4, 10, 7], [4, 6, 10], [6, 8, 9], [6, 9, 10], [8, 12, 9], [7, 10, 11], [9, 12, 13], [9, 13, 10], [10, 13, 14], [10, 14, 11], [12, 15, 13], [13, 15, 16], [13, 16, 14], [14, 16, 17], [15, 18, 16], [16, 18, 19], [16, 19, 17]];
  function leg(x, y, fx, fy, paint) {
    tube([[x, y], [fx - 6, (y + fy) / 2], [fx, fy]], 7, 4.5, paint, 2.4);
    for (const d of [-7, 0, 7]) tube([[fx, fy], [fx + d, fy + 8]], 3, 2, W, 1.6);
  }
  function scene(f, a) {
    bake("branch", branch);
    // 巻いた尾
    const sway = Math.sin(a) * 0.3;
    const tail = [[98, 90]];
    let x = 104, y = 86, ang = -0.9;
    for (let i = 0; i < 30; i++) {
      tail.push([x, y]);
      ang += 0.165 + i * 0.01 + sway * 0.022;
      const step = 4.7 - i * 0.12;
      x += Math.cos(ang) * step; y += Math.sin(ang) * step;
    }
    for (let i = 0; i < tail.length - 1; i += 3) {
      const r0 = 9 - i * 0.22;
      tube(tail.slice(i, i + 4), r0, r0 - 0.7, facet(f, 0.5 + i / 24), 2);
    }
    leg(92, 96, 98, 120, facet(f, 0.15));
    // 背の結晶突起
    for (const [bx, by, tx, ty, ph] of [[68, 34, 74, 18, 0], [84, 42, 96, 30, 0.33], [102, 54, 116, 46, 0.66]]) {
      poly([[bx - 7, by + 4], [tx, ty], [bx + 9, by + 8]], facet(f, ph), 2);
      line([[bx, by + 5], [tx, ty]], W, 1);
    }
    F.forEach((t, i) => {
      const p = t.map(k => V[k]);
      const cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3;
      poly(p, i < 6 && i !== 0 ? facet(f, 0.9 + i * 0.05) : facet(f, cx / 90 + cy / 130 + hash(i, 5) * 0.2), 0);
    });
    const rim = [0, 1, 3, 5, 8, 12, 15, 18, 19, 17, 14, 11, 7, 2].map(k => V[k]);
    F.forEach(t => { const p = t.map(k => V[k]); line([p[0], p[1], p[2], p[0]], K, 1); });
    line(rim.concat([rim[0]]), K, 3);
    line([[23, 65], [34, 55], [46, 37], [61, 31]], W, 1);
    // 口
    line([[13, 81], [28, 83], [42, 79]], K, 2);
    line([[16, 79], [30, 81]], W, 1);
    // 大きな目
    const look = Math.round(Math.sin(a * 2) * 2);
    ell(45, 60, 14, 14, W, 2.4);
    arc(45, 60, 10, 10, 0, TAU, K, 1);
    for (let i = 0; i < 8; i++) { const t = (i * TAU) / 8; line([[45 + Math.cos(t) * 10, 60 + Math.sin(t) * 10], [45 + Math.cos(t) * 13, 60 + Math.sin(t) * 13]], K, 1); }
    ell(45 + look, 60, 6, 6, K, 0);
    ell(43 + look, 58, 2, 2, W, 0);
    leg(64, 96, 54, 121, facet(f, 0.75));
    twinkle(f, 4, 66, 40, 7);
    twinkle(f, 20, 94, 70, 6);
    twinkle(f, 36, 34, 100, 6);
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
return mon_prism_chameleon_mono;
},
function(){
const wooden_oshizushi_mold_mono = (() => {
  // 木枠と押し蓋が揃う白木の押し寿司型　1bit 12fps 48コマ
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

  const hinoki = (lo, horiz) => (x, y) => {
    const u = horiz ? y : x, v = horiz ? x : y;
    if (mod(u + Math.sin(v * 0.06) * 3.5, 8) < 0.9 && hash(v >> 4, u >> 3) > 0.25) return K;
    return dz(x, y, lo);
  };
  function moldBack() {
    // 敷板
    box(10, 134, 137, 10, hinoki(0.35, true), 2.4, 2);
    line([[13, 136], [143, 136]], W, 2);
    // 側板
    for (const x of [18, 126]) {
      box(x, 66, 13, 68, hinoki(x > 70 ? 0.3 : 0.08, false), 2.4, 1);
      box(x, 66, 13, 6, W, 2, 1);
      for (const y of [86, 118]) { ell(x + 6, y, 2.5, 2.5, K, 0); dot(x + 5, y - 1, W); }
    }
  }
  function filling(top) {
    const rice = 112;
    // 酢飯
    box(33, rice, 91, 22, (x, y) => {
      const h = hash((x + (Math.floor(y / 4) % 2) * 3) >> 2, y >> 1);
      if (h > 0.83) return K;
      return mod(y, 4) === 0 && mod(x, 6) < 2 ? K : dz(x, y, clamp((y - 122) / 24) * 0.4);
    }, 2);
    // 大葉
    const shiso = [[33, rice + 1]];
    for (let x = 33; x <= 123; x += 6) shiso.push([x, rice - 4 - (mod(x, 12) < 6 ? 3 : 0)]);
    shiso.push([123, rice + 1]);
    poly(shiso, tone(0.85), 1.6);
    // 鮭
    const y0 = top + 1;
    box(33, y0, 91, rice - 4 - y0, (x, y) => {
      const s = mod(x + (y - y0) * 1.1 + Math.sin(y * 0.3) * 2, 15);
      if (s < 2.2) return W;
      if (s < 3.4) return dz(x, y, 0.25);
      return dz(x, y, y < y0 + 4 ? 0.3 : 0.6 + clamp((y - y0) / 40) * 0.2);
    }, 2);
    line([[36, y0 + 2], [119, y0 + 2]], W, 1);
  }
  function lid(top) {
    box(32, top - 14, 93, 14, hinoki(0.12, true), 2.4, 1);
    line([[35, top - 12], [121, top - 12]], W, 2);
    line([[35, top - 3], [121, top - 3]], tone(0.5)(0, 0), 2);
    for (const x of [52, 96]) box(x, top - 30, 10, 16, cyl(x, x + 9, 0.08, 0.75), 2.4);
    box(40, top - 42, 77, 13, hinoki(0.05, true), 2.6, 4);
    line([[45, top - 39], [110, top - 39]], W, 2);
    line([[44, top - 32], [112, top - 32]], K, 1);
  }
  function scene(f, a) {
    const t = f;
    const press = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 34 ? 1 : t < 44 ? 1 - (t - 34) / 10 : 0;
    const lift = t < 10 ? Math.round(Math.sin((t / 10) * Math.PI) * 3) : 0;
    const top = 74 + Math.round(press * 12);
    bake("mold", moldBack);
    filling(top);
    lid(top - lift);
    if (press === 1 && t < 26) {
      const d = (t - 18) * 1.2;
      for (const [x, dir] of [[14, -1], [143, 1]]) {
        line([[x, 76 - d], [x + dir * 2, 72 - d]], K, 2);
        line([[x - dir, 90], [x + dir * 2, 90]], K, 2);
      }
    }
    twinkle(f, 22, 56, top + 8, 6);
    twinkle(f, 30, 102, top + 16, 5);
    twinkle(f, 2, 108, 40, 5);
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
return wooden_oshizushi_mold_mono;
}
]);
