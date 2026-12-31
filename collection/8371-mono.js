window.pixelBatch("8371-mono",[
function(){
const table_skittles_pendulum_mono = (() => {
  // 吊り球でピンを倒す卓上紐倒し盤　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = -1, W = -2; // 塗り指定。0以上の数値は網点の濃さ
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  let g = new Uint8Array(N), stamp = 0;
  const mk = new Int32Array(N), list = [], layers = {}, discs = [];

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  function ink(t, x, y) {
    while (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === K) return 1;
    if (t === W) return 2;
    return t * 64 > BM[((y & 7) << 3) | (x & 7)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, v) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v; }
  function px(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) dot(x, y, v);
  }
  function begin() { stamp++; list.length = 0; }
  function add(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (mk[i] !== stamp) { mk[i] = stamp; list.push(i); }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 1) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を付けて塗る
  function commit(t, line = 2) {
    if (line > 0) {
      const d = disc(line);
      for (const i of list) {
        if (mk[i - 1] === stamp && mk[i + 1] === stamp && mk[i - S] === stamp && mk[i + S] === stamp) continue;
        const x = i % S, y = (i / S) | 0;
        for (const [a, b] of d) if (mk[(y + b) * S + x + a] !== stamp) dot(x + a, y + b, 1);
      }
    }
    for (const i of list) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
    }
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    begin();
    const R = Math.max(rx, ry), c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    commit(t, line);
  }
  function poly(p, t, line) {
    begin();
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
    commit(t, line);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さ w0→w1 の折れ線
  function tube(p, w0, t, line, w1 = w0) {
    begin();
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      const [ax, ay] = p[k], [bx, by] = p[k + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const ra = (w0 + (w1 - w0) * k / n) / 2, rb = (w0 + (w1 - w0) * (k + 1) / n) / 2, R = Math.max(ra, rb);
      for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.max(ay, by) + R; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R + 1; x++) {
          const u = clamp(((x - ax) * dx + (y - ay) * dy) / L), ex = x - ax - u * dx, ey = y - ay - u * dy, r = ra + (rb - ra) * u;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    commit(t, line);
  }
  // 細線
  function seg(x0, y0, x1, y1, t = K, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x + a - o, y + b - o, t);
    }
  }
  function path(p, t = K, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function spline(p, step = 8) {
    const res = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const u = s / step, u2 = u * u, u3 = u2 * u;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 左上光源の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * clamp((-0.45 * u - 0.6 * v + 0.65 * z) * 1.15);
  };
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.8 - 0.08);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.8 - 0.08);
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, ax, ay, a = K, b = W, w = 1) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < w ? a : b);

  // 黒ふちの白い粒
  function bead(x, y, r, line = 1) { ell(x, y, r, r, W, line); }
  // 白い十字のきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let o = -1; o <= 1; o++) { dot(x + i, y + o, 1); dot(x + o, y + i, 1); }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R = 6) {
    const u = (f - at + 48) % 48;
    if (u < 12) spark(x, y, R * Math.sin((u + 1) / 13 * Math.PI));
  }
  // 一度だけ描く静止レイヤー
  function layer(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const d = oy * S + ox;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + d] = L.v[k];
  }

  // 真鍮柱の吊り球が回る卓上ボウリング
  function table() {
    poly([[24, 72], [134, 72], [147, 130], [11, 130]], (x, y) => (Math.sin((x - 78) * (1 - (y - 72) / 190) * 0.5) > 0.9 ? W : 0.3), 2);
    poly([[31, 78], [127, 78], [137, 124], [19, 124]], (x, y) => (rnd(x * 7 + y * 131) < 0.1 ? K : 0.56), 2);
    path([[32, 79], [126, 79]], K, 2); path([[32, 79], [21, 123]], K, 2);
    rect(11, 130, 137, 13, (x, y) => (y < 133 ? W : Math.sin((y + Math.sin(x * 0.06) * 3) * 1.2) > 0.6 ? K : 0.3), 2);
    for (const x of [18, 140]) { ell(x, 136, 3, 3, W, 2); px(x, 136, K); }
  }
  function post() {
    rect(17, 14, 9, 66, cylX(17, 26, -0.1, 0.9), 2);
    rect(12, 77, 19, 8, cylX(12, 31, -0.05, 0.9), 2);
    rect(14, 38, 15, 5, cylX(14, 29, 0, 0.9), 2);
    ell(21.5, 13, 7, 7, ball(21.5, 13, 7, 7, -0.15, 0.95), 2);
    path([[22, 16], [34, 14]], K, 3);
    ell(19, 11, 2, 2, W, 0);
  }
  const PINS = [[79, 86], [63, 95], [95, 95], [47, 104], [79, 104], [111, 104], [63, 113], [95, 113], [79, 121]];
  function pin(x, y, lean) {
    const P = k => [x + lean * k / 26, y - k];
    const half = [[0, 3.5], [3, 5], [8, 6], [13, 4], [17, 2.2], [20, 3.5], [23, 4], [26, 2]];
    const L = half.map(([k, w]) => [P(k)[0] - w, P(k)[1]]), R = half.map(([k, w]) => [P(k)[0] + w, P(k)[1]]).reverse();
    ell(x + 3, y + 1, 7, 2.5, K, 0);
    poly(L.concat(R), (px_, py_) => {
      const k = y - py_, u = px_ - P(k)[0];
      if ((k >= 15 && k < 17) || (k >= 11 && k < 13)) return K;
      return u < -1 ? W : u < 1.5 ? 0.12 : 0.5;
    }, 2);
  }
  function art(f, t) {
    const th = t + 2.5;
    const bx = 76 + Math.cos(th) * 52, gy = 101 + Math.sin(th) * 22;
    const by = gy - 22;
    layer("table", table);
    const front = Math.sin(th) >= -0.2;
    layer("post", post);
    ell(bx, gy + 2, 9, 3.5, K, 0);
    const cord = () => {
      const q = spline([[33, 14], [(33 + bx) / 2, (14 + by) / 2 + 9], [bx, by - 10]], 14);
      tube(q, 2, W, 1);
    };
    const ball1 = () => {
      cord();
      ell(bx, by, 11, 11, ball(bx, by, 11, 11, -0.1, 1), 2);
      path(spline([[bx - 9, by + 3], [bx, by + 1], [bx + 9, by - 3]], 8), K);
      path(spline([[bx - 7, by + 7], [bx + 1, by + 5], [bx + 9, by + 2]], 8), K);
      ell(bx - 4, by - 5, 2.5, 2, W, 0);
      rect(bx - 2, by - 14, 5, 4, hatch(2, 1, 0), 1);
    };
    const items = PINS.map(([x, y]) => ({ x, y }));
    items.push({ x: bx, y: gy, ball: true });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      if (it.ball) { ball1(); continue; }
      const d = Math.hypot(it.x - bx, (it.y - gy) * 1.6);
      const k = clamp(1 - d / 34);
      pin(it.x, it.y, Math.sin(f * Math.PI / 3 + it.x) * k * 17);
    }
    if (!front) cord();
    // 球の軌跡
    for (let k = 1; k <= 3; k++) {
      const a = th - 0.24 * k - 0.1;
      const x = 76 + Math.cos(a) * 52, y = 79 + Math.sin(a) * 22;
      if (!front) ell(x, y, 2.6 - k * 0.6, 2.6 - k * 0.6, W, 1);
    }
    twinkle(f, 4, 32, 14, 6);
    twinkle(f, 28, 116, 44, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return table_skittles_pendulum_mono;
},
function(){
const electric_window_vac_squeegee_mono = (() => {
  // 水滴を吸い上げる電動窓水切り器　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = -1, W = -2; // 塗り指定。0以上の数値は網点の濃さ
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  let g = new Uint8Array(N), stamp = 0;
  const mk = new Int32Array(N), list = [], layers = {}, discs = [];

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  function ink(t, x, y) {
    while (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === K) return 1;
    if (t === W) return 2;
    return t * 64 > BM[((y & 7) << 3) | (x & 7)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, v) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v; }
  function px(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) dot(x, y, v);
  }
  function begin() { stamp++; list.length = 0; }
  function add(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (mk[i] !== stamp) { mk[i] = stamp; list.push(i); }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 1) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を付けて塗る
  function commit(t, line = 2) {
    if (line > 0) {
      const d = disc(line);
      for (const i of list) {
        if (mk[i - 1] === stamp && mk[i + 1] === stamp && mk[i - S] === stamp && mk[i + S] === stamp) continue;
        const x = i % S, y = (i / S) | 0;
        for (const [a, b] of d) if (mk[(y + b) * S + x + a] !== stamp) dot(x + a, y + b, 1);
      }
    }
    for (const i of list) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
    }
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    begin();
    const R = Math.max(rx, ry), c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    commit(t, line);
  }
  function poly(p, t, line) {
    begin();
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
    commit(t, line);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さ w0→w1 の折れ線
  function tube(p, w0, t, line, w1 = w0) {
    begin();
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      const [ax, ay] = p[k], [bx, by] = p[k + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const ra = (w0 + (w1 - w0) * k / n) / 2, rb = (w0 + (w1 - w0) * (k + 1) / n) / 2, R = Math.max(ra, rb);
      for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.max(ay, by) + R; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R + 1; x++) {
          const u = clamp(((x - ax) * dx + (y - ay) * dy) / L), ex = x - ax - u * dx, ey = y - ay - u * dy, r = ra + (rb - ra) * u;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    commit(t, line);
  }
  // 細線
  function seg(x0, y0, x1, y1, t = K, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x + a - o, y + b - o, t);
    }
  }
  function path(p, t = K, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function spline(p, step = 8) {
    const res = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const u = s / step, u2 = u * u, u3 = u2 * u;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 左上光源の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * clamp((-0.45 * u - 0.6 * v + 0.65 * z) * 1.15);
  };
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.8 - 0.08);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.8 - 0.08);
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, ax, ay, a = K, b = W, w = 1) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < w ? a : b);

  // 黒ふちの白い粒
  function bead(x, y, r, line = 1) { ell(x, y, r, r, W, line); }
  // 白い十字のきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let o = -1; o <= 1; o++) { dot(x + i, y + o, 1); dot(x + o, y + i, 1); }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R = 6) {
    const u = (f - at + 48) % 48;
    if (u < 12) spark(x, y, R * Math.sin((u + 1) / 13 * Math.PI));
  }
  // 一度だけ描く静止レイヤー
  function layer(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const d = oy * S + ox;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + d] = L.v[k];
  }

  // 充電式の窓水切り器。幅広ゴム刃と吸われる水滴
  function drop(x, y, r) {
    if (r < 1.5) { px(x, y, K); px(x + 1, y, K); px(x, y + 1, K); px(x + 1, y + 1, K); return; }
    poly([[x, y - r * 2.1], [x + r * 0.85, y - r * 0.4], [x - r * 0.85, y - r * 0.4]], W, 2);
    ell(x, y, r, r, ball(x, y, r + 1, r + 1, -0.3, 0.55), 2);
    ell(x, y - r * 0.5, r * 0.6, r * 0.6, ball(x, y, r + 1, r + 1, -0.3, 0.3), 0);
    px(x - r * 0.45, y - 1, W); px(x - r * 0.45, y - 2, W);
  }
  function machine(d) {
    // ゴム刃
    rect(10, 34 + d, 137, 9, (x, y) => (y < 36 + d ? W : y < 38 + d ? 0.6 : 1), 2);
    // 吸い込み口
    poly([[14, 43 + d], [142, 43 + d], [134, 53 + d], [104, 60 + d], [99, 70 + d], [57, 70 + d], [52, 60 + d], [22, 53 + d]], cylX(14, 142, 0.0, 0.6), 3);
    path([[22, 48 + d], [134, 48 + d]], K, 2); path([[23, 50 + d], [133, 50 + d]], W);
    for (let x = 40; x < 120; x += 8) rect(x, 44 + d, 4, 3, K, 0);
    // タンク
    poly([[55, 70 + d], [101, 70 + d], [108, 80 + d], [108, 98 + d], [99, 106 + d], [57, 106 + d], [48, 98 + d], [48, 80 + d]], cylX(48, 108, 0.0, 0.34), 3);
    // 握り
    poly([[62, 108 + d], [94, 108 + d], [90, 134], [85, 140], [71, 140], [66, 134]], cylX(62, 94, 0.55, 1), 3);
    for (let y = 118; y <= 133; y += 5) { path([[70, y], [86, y]], W, 2); }
    path([[66, 110 + d], [69, 132]], W);
    rect(55, 104 + d, 47, 8, cylX(55, 102, 0.02, 0.6), 2);
    ell(78, 108 + d, 4, 2.5, K, 0);
    // 側面の黒い留め具
    for (const x of [42, 108]) { rect(x, 77 + d, 6, 24, cylX(x, x + 6, 0.7, 1), 2); path([[x + 1, 80 + d], [x + 1, 96 + d]], W); }
  }
  function art(f, t) {
    const d = Math.round(Math.sin(t * 2) * 3);
    layer("m" + d, () => machine(d));
    // 刃の上の水滴がすっと吸い込まれる
    for (const [x, ph, r] of [[21, 0, 5], [45, 9, 4], [74, 4, 6], [102, 13, 4], [132, 7, 5]]) {
      const p = ((f + ph) % 16) / 16;
      if (p < 0.85) drop(x + (78 - x) * p * p * 0.14, 19 + p * p * 15 + d * p, r * (p < 0.6 ? 1 : 1 - (p - 0.6) * 2.6));
      else for (const s of [-1, 1]) { path([[x + s * 6, 30 + d], [x + s * 11, 27 + d]], K, 2); }
    }
    // 吸い込まれた水がタンクへ流れる
    for (let i = 0; i < 6; i++) {
      const p = ((f * 2 + i * 8) % 48) / 48;
      const x = 28 + i * 20;
      ell(x + (78 - x) * p, 54 + d + p * 17, 2, 2.5, W, 1);
    }
    const water = x => 89 + d + Math.round(Math.sin(x * 0.2 + t * 3) * 2);
    for (let x = 51; x <= 105; x++) for (let y = water(x); y <= 102 + d; y++) {
      if (y > 98 + d && (x < 55 + (y - 98 - d) * 2 || x > 101 - (y - 98 - d) * 2)) continue;
      px(x, y, y < water(x) + 2 ? K : y < water(x) + 4 ? W : clamp(0.3 + (x - 60) / 90));
    }
    for (let i = 0; i < 5; i++) {
      const p = (f + i * 10) % 24;
      if (p < 12) bead(58 + i * 10, 100 + d - p * 0.8, 1.5, 1);
    }
    path([[54, 79 + d], [54, 96 + d]], W, 2);
    for (let y = 78; y <= 90; y += 4) path([[96, y + d], [102, y + d]], K);
    // 電池ランプ
    ell(78, 62 + d, 7, 4.5, K, 1);
    ell(78, 62 + d, 4, 2.5, f % 16 < 10 ? W : 0.5, 0);
    twinkle(f, 8, 30, 62, 7);
    twinkle(f, 30, 126, 76, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_window_vac_squeegee_mono;
},
function(){
const magnetic_board_eraser_mono = (() => {
  // 磁石でくっつく丸い青いボード消し　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = -1, W = -2; // 塗り指定。0以上の数値は網点の濃さ
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  let g = new Uint8Array(N), stamp = 0;
  const mk = new Int32Array(N), list = [], layers = {}, discs = [];

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  function ink(t, x, y) {
    while (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === K) return 1;
    if (t === W) return 2;
    return t * 64 > BM[((y & 7) << 3) | (x & 7)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, v) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v; }
  function px(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) dot(x, y, v);
  }
  function begin() { stamp++; list.length = 0; }
  function add(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (mk[i] !== stamp) { mk[i] = stamp; list.push(i); }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 1) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を付けて塗る
  function commit(t, line = 2) {
    if (line > 0) {
      const d = disc(line);
      for (const i of list) {
        if (mk[i - 1] === stamp && mk[i + 1] === stamp && mk[i - S] === stamp && mk[i + S] === stamp) continue;
        const x = i % S, y = (i / S) | 0;
        for (const [a, b] of d) if (mk[(y + b) * S + x + a] !== stamp) dot(x + a, y + b, 1);
      }
    }
    for (const i of list) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
    }
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    begin();
    const R = Math.max(rx, ry), c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    commit(t, line);
  }
  function poly(p, t, line) {
    begin();
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
    commit(t, line);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さ w0→w1 の折れ線
  function tube(p, w0, t, line, w1 = w0) {
    begin();
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      const [ax, ay] = p[k], [bx, by] = p[k + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const ra = (w0 + (w1 - w0) * k / n) / 2, rb = (w0 + (w1 - w0) * (k + 1) / n) / 2, R = Math.max(ra, rb);
      for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.max(ay, by) + R; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R + 1; x++) {
          const u = clamp(((x - ax) * dx + (y - ay) * dy) / L), ex = x - ax - u * dx, ey = y - ay - u * dy, r = ra + (rb - ra) * u;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    commit(t, line);
  }
  // 細線
  function seg(x0, y0, x1, y1, t = K, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x + a - o, y + b - o, t);
    }
  }
  function path(p, t = K, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function spline(p, step = 8) {
    const res = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const u = s / step, u2 = u * u, u3 = u2 * u;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 左上光源の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * clamp((-0.45 * u - 0.6 * v + 0.65 * z) * 1.15);
  };
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.8 - 0.08);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.8 - 0.08);
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, ax, ay, a = K, b = W, w = 1) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < w ? a : b);

  // 黒ふちの白い粒
  function bead(x, y, r, line = 1) { ell(x, y, r, r, W, line); }
  // 白い十字のきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let o = -1; o <= 1; o++) { dot(x + i, y + o, 1); dot(x + o, y + i, 1); }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R = 6) {
    const u = (f - at + 48) % 48;
    if (u < 12) spark(x, y, R * Math.sin((u + 1) / 13 * Math.PI));
  }
  // 一度だけ描く静止レイヤー
  function layer(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const d = oy * S + ox;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + d] = L.v[k];
  }

  // 左右に弧を描く丸い磁石式ボード消し
  function eraser(X, Y) {
    // フェルト面
    poly(spline([[X - 46, Y - 2], [X - 20, Y - 5], [X + 34, Y - 5], [X + 49, Y - 18], [X + 50, Y - 4], [X + 36, Y + 16], [X + 10, Y + 19], [X - 34, Y + 18], [X - 46, Y + 10], [X - 46, Y - 2]], 6), (x, y) => {
      const r = rnd(x * 13 + y * 57 - Math.round(X) * 13 - Math.round(Y) * 57);
      return r > 0.86 ? W : r < 0.3 ? K : 0.72;
    }, 3);
    path([[X - 43, Y + 8], [X - 20, Y + 10], [X + 34, Y + 9], [X + 47, Y - 6]], K);
    // ケース側面
    poly(spline([[X - 48, Y - 28], [X - 49, Y - 6], [X - 40, Y + 1], [X + 30, Y + 1], [X + 38, Y - 4], [X + 38, Y - 28], [X - 48, Y - 28]], 6), (x, y) => clamp(cylX(X - 49, X + 40, 0.25, 0.9)(x, y) + (y > Y - 7 ? 0.15 : 0)), 3);
    poly(spline([[X + 38, Y - 28], [X + 50, Y - 42], [X + 51, Y - 20], [X + 38, Y - 4], [X + 38, Y - 28]], 6), 0.85, 2);
    // 天面
    const top = spline([[X - 48, Y - 30], [X - 42, Y - 45], [X - 24, Y - 54], [X + 38, Y - 54], [X + 52, Y - 44], [X + 40, Y - 28], [X + 24, Y - 22], [X - 36, Y - 22], [X - 48, Y - 30]], 8);
    poly(top, (x, y) => clamp(0.12 + (x - X) / 260 + (y - (Y - 40)) / 90), 3);
    path(spline([[X - 40, Y - 34], [X - 36, Y - 43], [X - 22, Y - 49], [X + 4, Y - 49]], 8), W, 3);
    path([[X - 44, Y - 18], [X - 44, Y - 8]], W, 2);
    path([[X - 38, Y - 4], [X + 28, Y - 4]], W);
    // 蹄鉄形の磁石の印
    const mx = X + 4, my = Y - 38;
    const horseshoe = [[mx - 14, my - 8]];
    for (let i = 0; i <= 12; i++) { const th = -Math.PI / 2 + i / 12 * Math.PI; horseshoe.push([mx + Math.cos(th) * 11, my + Math.sin(th) * 8]); }
    horseshoe.push([mx - 14, my + 8]);
    tube(horseshoe, 7, 0.55, 2);
    path(horseshoe.map(q => [q[0], q[1] - 2]), W);
    for (const y of [my - 8, my + 8]) tube([[mx - 17, y], [mx - 11, y]], 7, W, 2);
  }
  function art(f, t) {
    const X = 76 + Math.round(Math.sin(t) * 15), Y = 108 - Math.round(Math.abs(Math.cos(t)) * 10);
    const v = Math.cos(t), dir = v >= 0 ? -1 : 1;
    ell(X + 2, 134, 44 - (108 - Y), 4, 0.5, 0);
    // 通り道の払い跡
    for (let k = 0; k < 3; k++) path(spline([[20 + k * 8, 134 + k * 4], [76, 141 + k * 3], [136 - k * 8, 134 + k * 4]], 12).filter((q, i) => (i + k * 3) % 8 < 5), K, k ? 1 : 2);
    eraser(X, Y);
    // 舞う白い粉
    if (Math.abs(v) > 0.12) for (let i = 0; i < 12; i++) {
      const p = ((f + i * 16 / 3) % 16) / 16;
      if (p > 0.86) continue;
      const x = clamp(X + dir * (50 + p * 14 + rnd(i) * 6), 16, 139), y = Y + 16 - p * (10 + rnd(i + 5) * 42);
      const r = i % 3 === 0 ? 4.5 * (1 - p) + 1 : 1.5;
      bead(x, y, r, 1);
      if (r > 3) { px(x + 1, y + 1, K); px(x + 2, y, K); }
    }
    if (Math.abs(v) > 0.6) for (let k = 0; k < 3; k++) {
      const x = clamp(X + dir * 58, 16, 139), x2 = clamp(X + dir * (68 + (k === 1 ? 6 : 0)), 12, 144);
      path([[x, Y - 46 + k * 14], [x2, Y - 46 + k * 14]], K, 2);
    }
    twinkle(f, 2, X - 28, Y - 44, 9);
    twinkle(f, 26, X + 36, Y - 36, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_board_eraser_mono;
},
function(){
const vintage_listening_booth_mono = (() => {
  // 円筒フードが付いた試聴ブース椅子　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = -1, W = -2; // 塗り指定。0以上の数値は網点の濃さ
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  let g = new Uint8Array(N), stamp = 0;
  const mk = new Int32Array(N), list = [], layers = {}, discs = [];

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  function ink(t, x, y) {
    while (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === K) return 1;
    if (t === W) return 2;
    return t * 64 > BM[((y & 7) << 3) | (x & 7)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, v) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v; }
  function px(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) dot(x, y, v);
  }
  function begin() { stamp++; list.length = 0; }
  function add(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (mk[i] !== stamp) { mk[i] = stamp; list.push(i); }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 1) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を付けて塗る
  function commit(t, line = 2) {
    if (line > 0) {
      const d = disc(line);
      for (const i of list) {
        if (mk[i - 1] === stamp && mk[i + 1] === stamp && mk[i - S] === stamp && mk[i + S] === stamp) continue;
        const x = i % S, y = (i / S) | 0;
        for (const [a, b] of d) if (mk[(y + b) * S + x + a] !== stamp) dot(x + a, y + b, 1);
      }
    }
    for (const i of list) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
    }
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    begin();
    const R = Math.max(rx, ry), c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    commit(t, line);
  }
  function poly(p, t, line) {
    begin();
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
    commit(t, line);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さ w0→w1 の折れ線
  function tube(p, w0, t, line, w1 = w0) {
    begin();
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      const [ax, ay] = p[k], [bx, by] = p[k + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const ra = (w0 + (w1 - w0) * k / n) / 2, rb = (w0 + (w1 - w0) * (k + 1) / n) / 2, R = Math.max(ra, rb);
      for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.max(ay, by) + R; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R + 1; x++) {
          const u = clamp(((x - ax) * dx + (y - ay) * dy) / L), ex = x - ax - u * dx, ey = y - ay - u * dy, r = ra + (rb - ra) * u;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    commit(t, line);
  }
  // 細線
  function seg(x0, y0, x1, y1, t = K, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x + a - o, y + b - o, t);
    }
  }
  function path(p, t = K, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function spline(p, step = 8) {
    const res = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const u = s / step, u2 = u * u, u3 = u2 * u;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 左上光源の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * clamp((-0.45 * u - 0.6 * v + 0.65 * z) * 1.15);
  };
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.8 - 0.08);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.8 - 0.08);
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, ax, ay, a = K, b = W, w = 1) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < w ? a : b);

  // 黒ふちの白い粒
  function bead(x, y, r, line = 1) { ell(x, y, r, r, W, line); }
  // 白い十字のきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let o = -1; o <= 1; o++) { dot(x + i, y + o, 1); dot(x + o, y + i, 1); }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R = 6) {
    const u = (f - at + 48) % 48;
    if (u < 12) spark(x, y, R * Math.sin((u + 1) / 13 * Math.PI));
  }
  // 一度だけ描く静止レイヤー
  function layer(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const d = oy * S + ox;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + d] = L.v[k];
  }

  // 丸い音響フード付きのレトロ試聴チェア
  function note(x, y, dbl) {
    // 白いふちを先に敷いてから黒い音符を重ねる
    for (const [w, col] of [[7, W], [3, K]]) {
      const grow = col === W ? 2 : 0;
      const head = (hx, hy) => ell(hx, hy, 4 + grow, 3 + grow, col, col === W ? 1 : 0, -0.4);
      const stem = q => tube(q, w, col, col === W ? 1 : 0);
      head(x, y);
      if (dbl) {
        head(x + 12, y - 2);
        stem([[x + 3, y - 1], [x + 3, y - 13]]); stem([[x + 15, y - 3], [x + 15, y - 15]]); stem([[x + 3, y - 13], [x + 15, y - 15]]);
      } else {
        stem([[x + 3, y - 1], [x + 3, y - 13]]); stem([[x + 3, y - 13], [x + 9, y - 9], [x + 8, y - 5]]);
      }
    }
    px(x - 1, y - 1, W);
  }
  function stand() {
    // 背の支柱
    const pole = spline([[104, 118], [128, 102], [135, 66], [122, 30]], 14);
    tube(pole, 8, (x, y) => ((x + y) % 6 < 2 ? K : 0.04), 2);
    // 床座と脚
    ell(78, 137, 42, 7, cylX(36, 120, 0, 0.9), 2);
    ell(78, 134, 30, 4, cylX(48, 108, -0.1, 0.5), 1);
    rect(70, 114, 17, 20, cylX(70, 87, -0.1, 0.95), 2);
    path([[73, 118], [73, 130]], W, 2);
    // 背もたれ
    poly(spline([[41, 74], [47, 62], [78, 59], [109, 62], [115, 74], [110, 102], [46, 102], [41, 74]], 8), cylX(34, 124, 0.48, 1), 3);
    for (let x = 54; x <= 102; x += 12) { path([[x, 66], [x, 98]], K, 2); path([[x + 2, 67], [x + 2, 98]], W); }
    for (const x of [48, 66, 84, 102]) { ell(x + 6, 80, 2, 2, W, 1); }
    // 座面
    poly(spline([[34, 100], [50, 96], [106, 96], [122, 100], [120, 112], [108, 117], [48, 117], [36, 112], [34, 100]], 6), cylY(94, 122, 0.12, 0.85), 3);
    path([[39, 103], [52, 100], [104, 100], [117, 103]], W, 2);
    path([[46, 114], [110, 114]], K, 2);
    // 肘掛け
    for (const x of [30, 126]) {
      rect(x - 8, 89, 17, 27, cylX(x - 8, x + 9, 0.3, 1), 2);
      ell(x, 89, 10, 6, ball(x - 3, 86, 14, 10, -0.05, 0.75), 2);
      for (let y = 100; y <= 110; y += 5) ell(x, y, 1.5, 1.5, W, 1);
    }
  }
  function hood() {
    poly(spline([[22, 54], [26, 33], [42, 18], [78, 11], [114, 18], [130, 33], [134, 54], [78, 54], [22, 54]], 8), ball(66, 46, 76, 46, -0.1, 0.8), 3);
    path(spline([[34, 38], [46, 24], [72, 18]], 10), W, 4);
    path(spline([[52, 15], [44, 30], [40, 52]], 10), K); path(spline([[104, 15], [112, 30], [116, 52]], 10), K);
    // 内側の吸音面
    ell(78, 54, 56, 11, K, 2);
    ell(78, 55, 50, 8, (x, y) => ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? W : 0.88), 0);
    path(spline([[22, 54], [36, 63], [78, 67], [120, 63], [134, 54]], 10), W, 3);
    path(spline([[23, 57], [37, 66], [78, 70], [119, 66], [133, 57]], 10), K, 2);
    rect(69, 9, 19, 6, cylX(69, 88, -0.1, 0.9), 2);
  }
  function art(f, t) {
    layer("stand", stand);
    layer("hood", hood);
    const glow = f % 24 < 12;
    ell(78, 55, 10, 4, glow ? W : 0.2, 2);
    ell(78, 55, glow ? 4 : 6, 2, glow ? 0.15 : 0.6, 0);
    if (glow) for (const s of [-1, 1]) path([[78 + s * 14, 55], [78 + s * 22, 56]], W, 2);
    // 弾む音符
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = [44, 92, 64][i] + Math.round(Math.sin(p * TAU * 1.5 + i) * 6);
      const y = 80 + p * 16 - Math.abs(Math.sin(p * Math.PI * 3)) * 9;
      if (p > 0.86) spark(x + 4, y, p > 0.93 ? 4 : 7);
      else note(x, y, i === 2);
    }
    twinkle(f, 6, 118, 26, 8);
    twinkle(f, 30, 36, 30, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_listening_booth_mono;
},
function(){
const digital_wall_stud_finder_mono = (() => {
  // 壁裏の柱を探して光る下地探知機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = -1, W = -2; // 塗り指定。0以上の数値は網点の濃さ
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  let g = new Uint8Array(N), stamp = 0;
  const mk = new Int32Array(N), list = [], layers = {}, discs = [];

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  function ink(t, x, y) {
    while (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === K) return 1;
    if (t === W) return 2;
    return t * 64 > BM[((y & 7) << 3) | (x & 7)] + 0.5 ? 1 : 2;
  }
  function dot(x, y, v) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v; }
  function px(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) dot(x, y, v);
  }
  function begin() { stamp++; list.length = 0; }
  function add(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (mk[i] !== stamp) { mk[i] = stamp; list.push(i); }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 1) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を付けて塗る
  function commit(t, line = 2) {
    if (line > 0) {
      const d = disc(line);
      for (const i of list) {
        if (mk[i - 1] === stamp && mk[i + 1] === stamp && mk[i - S] === stamp && mk[i + S] === stamp) continue;
        const x = i % S, y = (i / S) | 0;
        for (const [a, b] of d) if (mk[(y + b) * S + x + a] !== stamp) dot(x + a, y + b, 1);
      }
    }
    for (const i of list) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
    }
  }
  function ell(cx, cy, rx, ry, t, line, rot) {
    begin();
    const R = Math.max(rx, ry), c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    commit(t, line);
  }
  function poly(p, t, line) {
    begin();
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
    }
    commit(t, line);
  }
  const rect = (x, y, w, h, t, line) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  // 太さ w0→w1 の折れ線
  function tube(p, w0, t, line, w1 = w0) {
    begin();
    const n = p.length - 1;
    for (let k = 0; k < n; k++) {
      const [ax, ay] = p[k], [bx, by] = p[k + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      const ra = (w0 + (w1 - w0) * k / n) / 2, rb = (w0 + (w1 - w0) * (k + 1) / n) / 2, R = Math.max(ra, rb);
      for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.max(ay, by) + R; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R + 1; x++) {
          const u = clamp(((x - ax) * dx + (y - ay) * dy) / L), ex = x - ax - u * dx, ey = y - ay - u * dy, r = ra + (rb - ra) * u;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    commit(t, line);
  }
  // 細線
  function seg(x0, y0, x1, y1, t = K, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x + a - o, y + b - o, t);
    }
  }
  function path(p, t = K, w = 1) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function spline(p, step = 8) {
    const res = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const u = s / step, u2 = u * u, u3 = u2 * u;
        res.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3)));
      }
    }
    res.push(p[p.length - 1]);
    return res;
  }
  // 左上光源の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * clamp((-0.45 * u - 0.6 * v + 0.65 * z) * 1.15);
  };
  const cylX = (x0, x1, lo, hi) => x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.8 - 0.08);
  const cylY = (y0, y1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.8 - 0.08);
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, ax, ay, a = K, b = W, w = 1) => (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < w ? a : b);

  // 黒ふちの白い粒
  function bead(x, y, r, line = 1) { ell(x, y, r, r, W, line); }
  // 白い十字のきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let o = -1; o <= 1; o++) { dot(x + i, y + o, 1); dot(x + o, y + i, 1); }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R = 6) {
    const u = (f - at + 48) % 48;
    if (u < 12) spark(x, y, R * Math.sin((u + 1) / 13 * Math.PI));
  }
  // 一度だけ描く静止レイヤー
  function layer(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), v: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const d = oy * S + ox;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + d] = L.v[k];
  }

  // アーチ型ランプが並ぶ手持ち下地センサー
  function body(X) {
    const shell = spline([[X - 38, 46], [X - 32, 25], [X - 16, 14], [X, 11], [X + 16, 14], [X + 32, 25], [X + 38, 46], [X + 33, 70], [X + 25, 88], [X + 27, 124], [X + 21, 138], [X, 143], [X - 21, 138], [X - 27, 124], [X - 25, 88], [X - 33, 70], [X - 38, 46]], 8);
    poly(shell, cylX(X - 40, X + 40, -0.1, 0.72), 3);
    path(spline([[X - 32, 44], [X - 27, 28], [X - 12, 18], [X + 8, 16]], 10), W, 3);
    // 表示窓の縁
    poly(spline([[X - 29, 58], [X - 29, 38], [X - 18, 23], [X, 19], [X + 18, 23], [X + 29, 38], [X + 29, 58], [X, 62], [X - 29, 58]], 8), (x, y) => clamp(0.72 + (y - 30) / 110), 2);
    // 液晶
    rect(X - 19, 67, 39, 22, W, 3);
    rect(X - 17, 69, 35, 18, 0.14, 0);
    // ボタンと滑り止め
    ell(X, 104, 11, 11, K, 1);
    ell(X, 103, 8, 8, ball(X - 2, 101, 10, 10, -0.15, 0.9), 1);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
      const y = 98 + k * 8;
      tube([[X + s * 24, y], [X + s * 17, y + 3]], 3, K, 0);
      path([[X + s * 23, y + 3], [X + s * 17, y + 5]], W);
    }
    for (let k = 0; k < 3; k++) path([[X - 11 + k, 123 + k * 5], [X + 11 - k, 123 + k * 5]], K, 2);
    path([[X - 24, 91], [X + 24, 91]], K, 2); path([[X - 23, 93], [X + 23, 93]], W);
  }
  function arch(X, r, on) {
    const n = 5, a0 = Math.PI * 1.08, span = Math.PI * 0.84;
    for (let k = 0; k < n; k++) {
      const p = [];
      for (let i = 0; i <= 4; i++) {
        const a = a0 + span * (k + 0.1 + i / 4 * 0.72) / n;
        p.push([X + Math.cos(a) * r, 52 + Math.sin(a) * r]);
      }
      tube(p, 5, on ? (k === 2 ? W : hatch(3, 1, 1, K, W)) : K, on ? 1 : 0);
      if (!on) { const m = p[2]; px(m[0] - 1, m[1], W); px(m[0], m[1] - 1, W); }
    }
  }
  function art(f, t) {
    const dx = Math.round(Math.sin(t * 2) * 10);
    const off = Math.abs(dx), level = off <= 2 ? 3 : off <= 7 ? 2 : 1;
    const X = 78 + dx;
    body(X);
    arch(X, 27, level >= 1);
    arch(X, 19, level >= 2);
    arch(X, 11, level >= 3);
    ell(X, 52, 4, 4, level >= 3 ? W : 0.8, 2);
    if (level >= 3) px(X, 52, K);
    // 柱の強さ
    for (let i = 0; i < 9; i++) {
      const h = Math.max(2, Math.round(15 - Math.abs(i - 4 - dx * 0.4) * 3.4));
      rect(X - 17 + i * 4, 85 - h, 3, h, K, 0);
    }
    path([[X - 16, 70], [X - 8, 70]], W);
    // 移動の線
    const v = Math.cos(t * 2);
    if (Math.abs(v) > 0.5) {
      const dir = v > 0 ? -1 : 1;
      for (const [y, n] of [[82, 6], [96, 11], [110, 6]]) path([[X + dir * 38, y], [X + dir * (38 + n), y]], K, 2);
    }
    if (level === 3) {
      const r = 8 + (f % 3);
      spark(X - 46, 18, r); spark(X + 46, 18, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? INK : g[i] === 2 ? PAPER : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return digital_wall_stud_finder_mono;
},
function(){
const sidewalk_cellar_hatch_mono = (() => {
  // 歩道の地下倉庫扉　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function paving() {
    // 台形の石畳と縁石
    poly([[34, 46], [122, 46], [146, 130], [10, 130]], "W", 2);
    const rows = [46, 56, 68, 82, 99, 116, 130];
    for (let r = 0; r < 6; r++) {
      const y0 = rows[r], y1 = rows[r + 1], h0 = 44 + (y0 - 46) * 0.286, h1 = 44 + (y1 - 46) * 0.286, n = 6;
      for (let k = 0; k < n; k++) {
        const s = (r % 2) * 0.5;
        const a = Math.max(0, (k - s) / n), b = Math.min(1, (k + 1 - s) / n);
        const tone = [0.95, 0.75, 0.88, 0.62][(k + r * 3) % 4];
        poly([[78 - h0 + 2 * h0 * a + 1, y0 + 1], [78 - h0 + 2 * h0 * b - 1, y0 + 1], [78 - h1 + 2 * h1 * b - 1, y1 - 1], [78 - h1 + 2 * h1 * a + 1, y1 - 1]],
          (x, y, l) => (hash(x, y) < 0.07 ? "K" : clamp(tone + (l - 0.5) * 0.3)), 1);
      }
    }
    poly([[10, 130], [146, 130], [146, 141], [10, 141]], (x, y) => (y < 133 ? "W" : hatch(x, y, 4, 2, 1, 1)), 2);
    for (const x of [44, 78, 112]) seg(x, 131, x, 141, "K", 2);
    // 鉄枠と地下の開口
    poly([[46, 58], [110, 58], [126, 122], [30, 122]], (x, y) => hatch(x, y, 3, 2, 1, -1), 2);
    poly([[51, 62], [105, 62], [118, 117], [38, 117]], "K", 1);
  }
  function rivet(x, y) { ell(x, y, 2.2, 2.2, "W", 1); dot(x + 1, y + 1, 1); }
  function scene(f, T) {
    layer("base", paving);
    const lift = 9 + 6 * sin(T);
    // 開口の中の階段と灯り
    for (let k = 0; k < 4; k++) {
      const y = 82 + k * 9, w = 24 + k * 3;
      poly([[80, y], [80 + w * 0.9, y], [80 + w, y + 5], [80, y + 5]], 0.9 - k * 0.14, 1);
    }
    area(80, 63, 116, 80, (x, y) => (x < 105 + (y - 63) * 0.22 && hash(x, y) < 0.45 - (80 - y) * 0.022 ? 2 : 0), 0);
    // 左の閉じた扉
    layer("left", () => {
      poly([[52, 64], [77, 64], [77, 115], [40, 115]], [0.35, 0.82], 2);
      poly([[56, 69], [73, 69], [73, 109], [47, 109]], (x, y) => (mod(x + y, 9) < 2 && mod(x - y, 9) < 6 ? "W" : mod(x + y, 9) === 2 ? "K" : 0.45), 1);
      for (const [x, y] of [[56, 66], [73, 66], [44, 111], [73, 111], [50, 89]]) rivet(x, y);
      seg(53, 65, 76, 65, "W", 1);
    });
    // 持ち上がる右の扉
    const t = [80, 64 - lift], u = [105, 64], v = [117, 115], w = [80, 115 - lift * 1.7];
    poly([w, v, [v[0], v[1] + 3], [w[0], w[1] + 4]], "K", 1);
    poly([t, u, v, w], [0.4, 0.95], 2);
    for (let k = 1; k < 7; k++) {
      const p = k / 7;
      const ax = 83, ay = t[1] + (w[1] - t[1]) * p + 2;
      const bx = u[0] + (v[0] - u[0]) * p - 4, by = u[1] + (v[1] - u[1]) * p - 1;
      seg(ax, ay, bx, by, "K", 2);
      seg(ax, ay + 2, bx, by + 2, "W", 1);
    }
    rivet(84, t[1] + 5); rivet(102, 68); rivet(112, 110); rivet(85, w[1] - 4);
    seg(t[0] + 1, t[1] + 1, u[0] - 1, u[1] + 1, "W", 2);
    // 真鍮の引き輪
    const ry = 90 - lift;
    ell(78, ry - 2, 7, 5, [0.35, 1], 2);
    arc(78, ry + 7, 10, 9, 0, PI * 2, "K", 7);
    arc(78, ry + 7, 10, 9, 0, PI * 2, "W", 3);
    arc(78, ry + 7, 10, 9, 0.1, PI * 0.8, (x, y) => hatch(x, y, 3, 1), 3);
    ell(78, ry - 1, 3, 3, "W", 1); dot(77, ry - 2, 2);
    // 灯りの粒
    for (let k = 0; k < 6; k++) {
      const p = mod(f + k * 8, 48);
      if (p < 34) bead(86 + (k * 11) % 26 + sin(T * 2 + k) * 2, 76 - p * 1.7, p < 18 ? 2 : 1);
    }
    // 石畳の隙間の草
    for (const [x, y, s] of [[20, 124, 1], [137, 100, -1], [42, 50, 1]]) {
      const sw = sin(T + x) * 2;
      cap(x, y, x - 5 + sw, y - 9, 2, 0.6, 0.55, 1);
      cap(x, y, x + 1 + sw, y - 12, 2, 0.6, "W", 1);
      cap(x, y, x + 6 + sw, y - 7, 2, 0.6, 0.75, 1);
    }
    twinkle(f, 8, 72, 96, 7); twinkle(f, 30, 100, 58, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sidewalk_cellar_hatch_mono;
},
function(){
const cymatics_water_dish_mono = (() => {
  // 振動で紋が浮かぶ水盤　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function speaker() {
    for (const x of [38, 110]) rect(x, 134, 12, 7, (x2, y) => hatch(x2, y, 3, 2, 1, 0), 2);
    poly([[30, 92], [126, 92], [132, 134], [24, 134]], (x, y, l) => (hash(x, y) < l * 0.25 ? "W" : "K"), 2);
    seg(31, 95, 125, 95, "W", 2);
    seg(27, 131, 129, 131, (x, y) => ((x & 1) ? "W" : "K"), 2);
    // 網目
    for (const cx of [42, 114]) for (let y = 102; y <= 126; y += 6) for (let x = -9; x <= 9; x += 6) {
      bead(cx + x + ((y / 6) & 1) * 3, y, 0.8);
    }
    ell(78, 114, 22, 17, (x, y, l) => 0.25 + l * 0.7, 2);
    ell(78, 114, 16, 12, "K", 1);
    ell(78, 114, 7, 5.5, [0.15, 1], 1);
  }
  function scene(f, T) {
    layer("speaker", speaker);
    const beat = f % 4 < 2 ? 0 : 1;
    arc(78, 114, 16 + beat, 12 + beat, 0, PI * 2, "W", 1);
    // ランプと丸つまみ
    ell(58, 101, 2.5, 2.5, f % 12 < 6 ? "W" : 0.4, 1);
    ell(100, 101, 4, 3.5, [0.2, 1], 1); seg(100, 101, 100 + cos(T) * 3, 101 + sin(T) * 2.6, "K", 1);
    // 振動の弧
    for (let k = 0; k < 2; k++) {
      const d = mod(f + k * 6, 12) * 0.55;
      arc(78, 112, 58 + d, 30 + d * 0.5, PI * 0.9, PI * 1.08, "W", 2, 1);
      arc(78, 112, 58 + d, 30 + d * 0.5, -PI * 0.08, PI * 0.1, "W", 2, 1);
    }
    // 水盤
    ell(78, 72, 64, 36, (x, y, l) => (y > 82 ? hatch(x, y, 4, x > 100 ? 3 : x > 56 ? 2 : 1, 1, -1) : l), 2);
    ell(78, 64, 64, 35, [0.6, 1], 2);
    ell(78, 65, 57, 30, "K", 1);
    const amp = cos(T * 3);
    area(22, 36, 134, 94, (x, y) => {
      const u = (x - 78) / 55, v = (y - 66) / 28, d = Math.sqrt(u * u + v * v);
      if (d > 1) return 0;
      const th = Math.atan2(v, u);
      const w = cos(6 * th) * sin(d * 7.2) * amp + 0.8 * cos(d * 15 - T * 4);
      if (w > 0.95) return 2;
      if (w > 0.55) return val(0.6, x, y, 0);
      if (w > 0.15) return val(0.3, x, y, 0);
      if (w > -0.9) return 1;
      return val(0.14, x, y, 0);
    }, 0);
    ell(78, 66, 5 + amp * 2, 3 + amp, "W", 1);
    for (let k = 0; k < 5; k++) {
      const p = mod(f + k * 10, 24);
      if (p < 14) {
        const x = [52, 102, 78, 114, 40][k], y = [56, 76, 46, 58, 70][k] - sin(p / 14 * PI) * [17, 13, 19, 12, 15][k];
        bead(x, y, 2); bead(x, y + 5, 0.6);
      }
    }
    arc(78, 64, 60, 32, PI * 1.08, PI * 1.42, "W", 3);
    arc(78, 64, 60, 32, PI * 0.15, PI * 0.45, "K", 1);
    twinkle(f, 6, 30, 46, 6); twinkle(f, 30, 122, 82, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cymatics_water_dish_mono;
},
function(){
const river_pothole_whirlpool_mono = (() => {
  // 甌穴の渦　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function rock() {
    const outer = [[10, 70], [22, 47], [52, 36], [96, 35], [130, 45], [146, 72], [143, 106], [122, 130], [78, 139], [34, 133], [11, 108]];
    // 側面の地層
    poly(outer, (x, y) => (mod(y + rnd(sin(x * 0.11) * 4), 9) < 2 ? "K" : hash(x, y) < 0.3 ? "W" : hatch(x, y, 4, 2, 1, x < 78 ? -1 : 1)), 2);
    // 削られた上面
    poly([[12, 69], [24, 49], [52, 39], [96, 38], [128, 47], [143, 71], [134, 100], [108, 116], [70, 122], [36, 114], [16, 94]],
      (x, y, l) => (hash(x, y) < 0.05 + (1 - l) * 0.2 ? "K" : 0.55 + l * 0.5), 2);
    for (const p of [[[20, 84], [28, 92], [30, 104]], [[128, 64], [134, 76], [130, 90]], [[60, 44], [72, 41], [80, 45]], [[96, 110], [106, 104], [118, 102]], [[36, 56], [44, 52]]]) path(p, "K", 1);
    for (const p of [[[40, 123], [44, 132]], [[92, 126], [96, 136]], [[128, 112], [132, 120]]]) path(p, "K", 3);
    ell(78, 79, 50, 32, [0.25, 1], 2);
    ell(78, 80, 45, 28, (x, y) => (y < 66 ? hatch(x, y, 3, 2, 1, 0) : hatch(x, y, 4, 2, 0, 1)), 2);
  }
  function moss(x, y, r) {
    for (const [dx, dy, s] of [[-r, 1, 0.7], [0, -1, 1], [r, 2, 0.75]]) ell(x + dx, y + dy, r * s + 1, r * s * 0.7 + 1, (a, b, l) => (hash(a, b) < 0.25 ? "W" : l * 0.55), 1);
  }
  function scene(f, T) {
    layer("rock", rock);
    // 渦の水面
    ell(78, 85, 41, 22, "K", 1);
    area(36, 62, 120, 108, (x, y) => {
      const u = (x - 78) / 41, v = (y - 85) / 22, d = Math.sqrt(u * u + v * v);
      if (d > 1) return 0;
      if (d < 0.14) return 1;
      const w = sin(Math.atan2(v, u) * 3 + d * 9.5 - T * 3);
      if (w > 0.8) return 2;
      if (w > 0.35) return val(0.55, x, y, 0);
      if (w > -0.4) return val(0.2, x, y, 0);
      return 1;
    }, 0);
    // 回る小石
    for (let k = 0; k < 3; k++) {
      const a = T + k * PI * 2 / 3;
      for (let j = 3; j >= 1; j--) dot(78 + cos(a - j * 0.22) * 25, 87 + sin(a - j * 0.22) * 13, 2);
      const x = 78 + cos(a) * 25, y = 87 + sin(a) * 13;
      ell(x, y, 7, 5, k === 0 ? [0.4, 1] : k === 1 ? [0.15, 0.8] : (p, q, l) => (hash(p, q) < 0.2 ? "K" : 0.5 + l * 0.6), 2);
      dot(x - 2, y - 2, 2); dot(x - 1, y - 2, 2);
    }
    // 流れ込む水
    poly([[22, 50], [38, 45], [68, 68], [52, 75], [36, 64]], (x, y) => (mod(y - x * 0.66 - f * 2, 8) < 2 ? "W" : mod(y - x * 0.66 - f * 2, 8) < 3 ? "K" : 0.62), 2);
    // 白い泡
    for (let k = 0; k < 10; k++) {
      const p = mod(f + k * 5, 24);
      if (p < 17) bead(54 + (k % 5) * 5 + p * 0.8, 72 + (k % 3) * 4 - sin(p / 17 * PI) * 9, p < 8 ? 2.2 : 1.2);
    }
    layer("moss", () => {
      moss(122, 50, 7); moss(27, 118, 8);
      for (const [x, y, dx] of [[24, 112, -5], [30, 112, 4], [27, 112, 0]]) cap(x, y, x + dx, y - 14, 1.8, 0.5, "W", 1);
    });
    twinkle(f, 10, 100, 96, 7); twinkle(f, 34, 44, 92, 6); twinkle(f, 22, 116, 72, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return river_pothole_whirlpool_mono;
},
function(){
const bg_tea_house_moon_window_mono = (() => {
  // 丸窓の紅葉と月の茶室　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  const CX = 80, CY = 68, R = 50;
  function leaf(x, y, r, a, tone, line) {
    const p = [];
    for (let i = 0; i < 5; i++) {
      const t = a - PI / 2 + (i - 2) * 1.15;
      const len = r * [0.65, 0.9, 1, 0.9, 0.65][i];
      p.push([x + cos(t - 0.45) * r * 0.32, y + sin(t - 0.45) * r * 0.32]);
      p.push([x + cos(t) * len, y + sin(t) * len]);
    }
    p.push([x + cos(a + PI / 2) * r * 0.25, y + sin(a + PI / 2) * r * 0.25]);
    poly(p, tone, line === undefined ? 1 : line);
  }
  function room() {
    rect(14, 16, 128, 108, (x, y) => (hash(x, y) < 0.1 ? "K" : hash(y, x) < 0.04 ? "K" : 0.78), 2);
    rect(14, 13, 128, 8, (x, y) => (mod(y + rnd(sin(x * 0.08) * 2), 3) === 0 ? "W" : "K"), 2);
    rect(14, 20, 9, 104, (x, y) => (x < 17 ? "W" : hatch(x + rnd(sin(y * 0.09) * 2), y, 4, 2, 1, 0)), 2);
    // 畳と床
    rect(14, 124, 128, 17, (x, y) => (mod(x + y * 2, 4) === 0 ? "K" : mod(x, 2) && y > 132 ? 0.6 : "W"), 2);
    rect(14, 124, 128, 3, "K"); rect(76, 127, 5, 14, (x, y) => hatch(x, y, 2, 1, 1, 1), 1);
    // 丸窓の夜空
    ell(CX, CY, R + 6, R + 6, [0.1, 0.6], 2);
    ell(CX, CY, R, R, (x, y) => (y < CY - 18 ? "K" : clamp((y - CY + 18) / 90)), 2);
  }
  function branch(sw) {
    cap(127, 46, 100, 36 + sw, 4, 3, "K", 1); cap(100, 36 + sw, 66, 42 + sw * 2, 3, 1.5, "K", 1);
    cap(104, 38 + sw, 116, 66 + sw, 2.5, 1, "K", 1); cap(92, 36 + sw, 74, 26 + sw, 2, 1, "K", 1);
    seg(125, 43, 101, 33 + sw, "W", 2); seg(100, 33 + sw, 72, 39 + sw * 2, "W", 2);
  }
  function scene(f, T) {
    layer("room", room);
    const sw = rnd(sin(T) * 1.5);
    // 満月
    const halo = 27 + sin(T) * 2;
    area(CX - 20, CY - 42, CX + 46, CY + 24, (x, y) => {
      const d = Math.hypot(x - 93, y - 57);
      return d > 20 && d < halo && (x + y * 3) % 5 === 0 ? 2 : 0;
    }, 0);
    ell(93, 57, 20, 20, (x, y, l) => 0.8 + l * 0.4, 2);
    for (const [x, y, rx, ry] of [[100, 62, 5, 4], [87, 65, 3, 2.5], [90, 48, 4, 2.5]]) ell(x, y, rx, ry, 0.7, 0);
    for (const [x, y, k] of [[44, 50, 0], [58, 30, 17], [48, 74, 31], [64, 62, 9]]) spark(x, y, (f + k) % 48 < 30 ? 2 : 1);
    // 遠山
    area(CX - R, 80, CX + R, CY + R, (x, y) => {
      if ((x - CX) * (x - CX) + (y - CY) * (y - CY) > (R - 1) * (R - 1)) return 0;
      const h1 = 94 + sin(x * 0.085) * 7 + sin(x * 0.21) * 2, h2 = 104 + sin(x * 0.13 + 2) * 5;
      if (y >= h2) return y - h2 < 1 ? 2 : 1;
      if (y >= h1) return y - h1 < 1 ? 2 : val(0.2, x, y, 0);
      return 0;
    }, 0);
    branch(sw);
    const LV = [[72, 43, 10, -0.9], [80, 32, 9, 0.2], [92, 29, 8, -0.3], [108, 34, 10, 0.5], [119, 47, 9, 1.1], [68, 36, 8, -1.6], [116, 66, 10, 2.6], [106, 70, 8, -2.7], [101, 40, 8, -2.9], [76, 22, 7, 0]];
    LV.forEach(([x, y, r, a], i) => {
      const yy = y + (i % 2 ? sw : 0), aa = a + sin(T + i) * 0.18;
      leaf(x, yy, r + 2, aa, "K", 1);
      leaf(x, yy, r, aa, i % 3 === 0 ? "W" : i % 3 === 1 ? [0.6, 1] : 0.62, 0);
      seg(x, yy, x + sin(aa) * r * 0.6, yy - cos(aa) * r * 0.6, "K", 1);
    });
    // 障子（丸窓の左側）
    layer("shoji", () => {
      area(CX - R, CY - R, 57, CY + R, (x, y) => {
        if ((x - CX) * (x - CX) + (y - CY) * (y - CY) > R * R) return 0;
        if (x > 54 || mod(x - 40, 12) < 2 || mod(y - 30, 19) < 2) return 1;
        return 2;
      }, 1);
      arc(CX, CY, R + 1, R + 1, 0, PI * 2, "K", 3);
      arc(CX, CY, R + 4, R + 4, PI * 0.85, PI * 1.75, "W", 1);
    });
    // 障子に映る葉影
    leaf(47 + sw, 56, 7, 0.7, (p, q) => ((p + q) & 1 ? "K" : "W"), 0);
    leaf(44, 88 + sw, 8, -0.6, (p, q) => ((p + q) & 1 ? "K" : "W"), 0);
    // 舞い落ちる紅葉
    for (let k = 0; k < 4; k++) {
      const p = mod(f + k * 12, 48);
      const x = 112 - k * 15 - p * 0.45 + sin(p * PI / 8 + k) * 5, y = 40 + p * 1.75;
      leaf(x, y, 7, p * PI / 12, k % 2 ? "W" : 0.55, 2);
    }
    // 花入れと枝花
    layer("vase", () => {
      seg(122, 106, 130, 82, "K", 2); seg(124, 96, 114, 90, "K", 2);
      for (const [x, y, r] of [[130, 82, 5], [114, 90, 4]]) { star(x, y, r + 1, r * 0.55, 5, -PI / 2, "W", 2); ell(x, y, 1.4, 1.4, "K", 0); }
      ell(128, 93, 4.5, 2.5, 0.35, 1, -0.6);
      rect(118, 104, 8, 8, [0.2, 0.8], 2); rect(116, 102, 12, 3, "W", 1);
      ell(122, 118, 11, 10, (x, y, l) => (l > 0.8 ? "W" : l * 0.6), 2);
      arc(122, 118, 8, 7, PI * 0.95, PI * 1.35, "W", 2);
    });
    twinkle(f, 14, 93, 57, 6); twinkle(f, 38, 30, 34, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_tea_house_moon_window_mono;
},
function(){
const ui_enchant_rune_anvil_mono = (() => {
  // 付与の刻印金床UI　1bit 12fps 48コマ
  const S = 156, N = S * S, PI = Math.PI;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 斜線ハッチ: p周期のうちw画素が黒
  const hatch = (x, y, p, w, a, b) => (mod((a === undefined ? 1 : a) * x + (b === undefined ? 1 : b) * y, p) < w ? "K" : "W");

  function val(t, x, y, l) {
    if (typeof t === "function") t = t(x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W" || t >= 0.94) return 2;
    if (t <= 0.06) return 1;
    return t * 16 > B4[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 形を書き込み、外周に太さlineの黒輪郭を付ける
  function commit(idx, vals, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < idx.length; n++) {
        const i = idx[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = vals[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, line) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], vals = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * S + x;
        idx.push(i); vals.push(c); msk[i] = 1;
      }
    }
    commit(idx, vals, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : 0, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return 0;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 折れ線（太さw）。edgeで外周に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, idx = [], vals = [];
    for (let k = 1; k < p.length; k++) {
      const x0 = p[k - 1][0], y0 = p[k - 1][1], ax = p[k][0] - x0, ay = p[k][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (msk[i]) continue;
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey > h * h + 0.2) continue;
        const c = val(tone, x, y, 0.5);
        if (c) { idx.push(i); vals.push(c); msk[i] = 1; }
      }
    }
    commit(idx, vals, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      r.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function layer(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = rnd(ox || 0), my = rnd(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // 四方に伸びる黒ふち付きのきらめき
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) { dot(x - 1, y - 1, 2); dot(x + 1, y - 1, 2); dot(x - 1, y + 1, 2); dot(x + 1, y + 1, 2); }
  }
  function twinkle(f, at, x, y, R) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (R || 6) * sin(PI * (t + 1) / 13));
  }
  // 黒ふち付きの白い粒
  function bead(x, y, r) {
    x = rnd(x); y = rnd(y);
    for (const o of disc(r + 1.4)) dot(x + o[0], y + o[1], 1);
    for (const o of disc(r)) dot(x + o[0], y + o[1], 2);
  }
  // ゆらぎながら昇る湯気
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 1) {
      if (mod(k - f + seed * 9, 24) >= 17) continue;
      list.push([x + sin(k * 0.19 - f * PI / 12 + seed * 2) * 4, y - k, k < h * 0.6 ? 1.6 : 0.8]);
    }
    for (const q of list) for (const o of disc(q[2] + 1.5)) dot(q[0] + o[0], q[1] + o[1], 1);
    for (const q of list) for (const o of disc(q[2])) dot(q[0] + o[0], q[1] + o[1], 2);
  }
  // 星形（n個の頂点）
  function star(cx, cy, R, r, n, rot, tone, line) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n, d = i % 2 ? r : R;
      p.push([cx + cos(a) * d, cy + sin(a) * d]);
    }
    poly(p, tone, line);
  }

  function anvil() {
    // 台座の魔法陣
    ell(78, 128, 56, 13, (x, y, l) => l * 0.45, 2);
    arc(78, 128, 49, 10, 0, PI * 2, "W", 1.5);
    arc(78, 128, 37, 7, 0, PI * 2, "W", 1);
    // 脚
    poly([[52, 125], [58, 116], [66, 112], [66, 103], [92, 103], [92, 112], [100, 116], [106, 125], [92, 128], [78, 120], [64, 128]], [0.15, 0.85], 2);
    seg(68, 105, 68, 114, "W", 2);
    // 角と天板
    poly([[14, 88], [26, 83], [40, 82], [40, 100], [30, 97], [20, 93]], (x, y, l) => clamp(1.05 - (y - 82) / 17), 2);
    poly([[40, 80], [128, 80], [128, 95], [108, 97], [94, 106], [64, 106], [52, 98], [40, 96]], (x, y) => (y < 92 ? 0.55 - (y - 80) * 0.02 : hatch(x, y, 4, 3, 1, 1)), 2);
    poly([[40, 78], [50, 72], [134, 72], [128, 81], [40, 81]], (x, y) => (mod(x - y * 3, 23) < 4 ? 0.7 : "W"), 2);
    poly([[128, 81], [134, 72], [134, 87], [128, 95]], 0.25, 2);
    seg(16, 88, 40, 83, "W", 1.5);
    seg(42, 82, 126, 82, "K", 1);
  }
  function rune(k, x, y, col) {
    const R = [[[0, -5], [0, 5]], [[-3, -5], [3, 0], [-3, 5]], [[-3, 5], [0, -5], [3, 5]], [[-3, -5], [3, 5]]];
    path(R[k].map(p => [x + p[0], y + p[1]]), col, 2, 1);
    if (k === 0) path([[x, y - 2], [x + 4, y - 5]], col, 2, 1);
    if (k === 3) path([[x + 3, y - 5], [x - 3, y + 5]], col, 2, 1);
  }
  function orb(f, T, front, bob) {
    for (let k = 0; k < 3; k++) {
      const a = T + k * PI * 2 / 3;
      if ((sin(a) > 0) !== front) continue;
      for (let j = 3; j >= 1; j--) bead(78 + cos(a - j * 0.2) * 48, 46 + sin(a - j * 0.2) * 13 + bob, j === 1 ? 1.4 : 0.5);
      const x = 78 + cos(a) * 48, y = 46 + sin(a) * 13 + bob, r = front ? 10 : 7;
      star(x, y, r, r * 0.42, 5, -PI / 2 + T, (p, q, l) => 0.6 + l * 0.6, 2);
      dot(x, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1);
    }
  }
  function scene(f, T) {
    const bob = rnd(sin(T) * 4);
    layer("anvil", anvil);
    for (let k = 0; k < 8; k++) {
      const a = T / 2 + k * PI / 4;
      bead(78 + cos(a) * 43, 128 + sin(a) * 8.5, 0.8);
    }
    [0, 1, 2, 3].forEach(k => rune(k, 58 + k * 14, 92, mod(f - k * 6, 24) < 8 ? "W" : 0.6));
    // 結晶からの光の輪
    arc(78, 76, 15 + sin(T * 2) * 4, 3, 0, PI * 2, "K", 3);
    arc(78, 76, 15 + sin(T * 2) * 4, 3, 0, PI * 2, "W", 1);
    orb(f, T, false, bob);
    const y = bob;
    poly([[78, 10 + y], [103, 39 + y], [78, 43 + y]], (p, q) => hatch(p, q, 4, 1, 1, -1), 2);
    poly([[78, 10 + y], [53, 39 + y], [78, 43 + y]], 0.92, 2);
    poly([[53, 39 + y], [78, 43 + y], [78, 68 + y]], 0.55, 2);
    poly([[103, 39 + y], [78, 43 + y], [78, 68 + y]], 0.15, 2);
    poly([[78, 21 + y], [89, 39 + y], [78, 54 + y], [67, 39 + y]], (p, q, l) => clamp(1.3 - (q - y - 20) / 30), 1);
    seg(78, 12 + y, 78, 66 + y, "W", 1); seg(55, 39 + y, 101, 39 + y, "W", 1);
    seg(67, 30 + y, 73, 23 + y, "K", 1); seg(68, 33 + y, 70, 31 + y, "K", 1);
    orb(f, T, true, bob);
    // 舞い上がる火花
    for (let k = 0; k < 9; k++) {
      const p = mod(f + k * 8, 24);
      if (p < 18) {
        const x = 78 + (k - 4) * (6 + p * 0.55), yy = 72 - sin(p / 24 * PI * 1.1) * (12 + (k % 3) * 7);
        bead(x, yy, p < 9 ? 1.4 : 0.7);
      }
    }
    twinkle(f, 4, 64, 24 + bob, 8); twinkle(f, 26, 116, 66, 7); twinkle(f, 36, 36, 66, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_enchant_rune_anvil_mono;
}
]);
