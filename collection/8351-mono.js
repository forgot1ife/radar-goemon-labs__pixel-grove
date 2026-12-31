window.pixelBatch("8351-mono",[
function(){
const desert_nebka_shrub_mound_mono = (() => {
  // 砂漠の低木根元に砂が積もる小砂丘　1bit 12fps 48コマ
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

  // 風下へ尾を引く流線型の砂丘と、風上側の低木
  const CREST = spline([[10, 130], [24, 112], [42, 90], [62, 79], [78, 81], [96, 97], [118, 114], [146, 130]], 8);
  const RIDGE = spline([[62, 80], [74, 92], [92, 108], [110, 118], [144, 130]], 8);
  function dune() {
    poly(CREST.concat([[132, 137], [96, 141], [50, 141], [20, 137]]), (x, y) => {
      const w = Math.sin(x * 0.17 + y * 0.52 + Math.sin(x * 0.07) * 2.4);
      return w > 0.93 && y > 98 ? K : 0.04 + clamp((y - 104) / 70) * 0.3;
    });
    // 稜線から風下の陰の面
    poly(RIDGE.concat(spline([[144, 130], [122, 117], [100, 100], [80, 83], [62, 80]], 8)), (x, y) => ((x + y * 2) % 7 < 2 ? K : 0.22), 0);
    path(RIDGE, K, 2);
    for (let i = 0; i < 90; i++) {
      const x = Math.round(20 + rnd(i) * 112), y = Math.round(112 + rnd(i + 90) * 25);
      px(x, y, K); if (i % 3 === 0) px(x + 1, y, K);
    }
  }
  const CLUMPS = [[26, 62, 14, 11], [46, 38, 17, 13], [72, 47, 15, 12], [58, 61, 15, 11], [34, 46, 14, 11], [62, 30, 12, 10], [84, 63, 11, 9], [44, 70, 13, 8]];
  function clump(cx, cy, rx, ry, i) {
    ell(cx, cy, rx, ry, ball(cx, cy, rx, ry, 0.34, 1), 2);
    for (let k = 0; k < rx * 2; k++) {
      const a = rnd(i * 31 + k) * TAU, d = Math.sqrt(rnd(i * 17 + k + 5)) * 0.95;
      const x = Math.round(cx + Math.cos(a) * rx * d), y = Math.round(cy + Math.sin(a) * ry * d);
      const lit = x - cx + (y - cy) * 1.4 < 2;
      if (lit) tube([[x - 2, y + 1], [x + 1, y - 1]], 3, W, 1);
      else path([[x - 2, y - 1], [x, y + 1], [x + 2, y - 1]], W);
    }
  }
  function art(f, t) {
    const sway = Math.sin(t * 2);
    layer("dune", dune);
    for (const [x, y] of [[26, 64], [46, 40], [72, 49], [62, 32], [84, 64]]) {
      const top = [x + sway * 2.2, y];
      tube(spline([[48, 94], [(48 + x) / 2 + 3, (94 + y) / 2 + 6], top], 7), 6, hatch(3, 1, 2), 1, 2);
    }
    CLUMPS.forEach(([cx, cy, rx, ry], i) => clump(cx + Math.round(sway * (cy < 55 ? 2.5 : 1.2)), cy, rx, ry, i));
    // 根元を覆う砂
    ell(46, 96, 17, 5, 0.05, 0);
    path(spline([[29, 96], [38, 101], [52, 101], [63, 95]], 6), K, 1);
    // 稜線から流れ落ちる砂粒
    for (let i = 0; i < 26; i++) {
      const u = ((f + i * 48 / 26 * 11) % 24) / 24;
      const x = 66 + u * 66 + rnd(i) * 12, base = x < 78 ? 80 : 80 + (x - 78) * 0.74;
      const y = base - 5 - (1 - u) * rnd(i + 3) * 18 + u * u * rnd(i + 8) * 9;
      if (i % 3) { px(x, y, K); px(x + 1, y, K); px(x, y + 1, K); px(x + 1, y + 1, K); }
      else bead(x, y, 1.5, 1);
    }
    // 風の筋
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % 48;
      if (p > 2 && p < 42) {
        const x = 90 + p * 0.7, y = 38 + i * 19;
        path(spline([[x, y], [x + 8, y - 2], [x + 17, y]], 5), K, 2);
        path(spline([[x + 17, y], [x + 21, y - 3], [x + 17, y - 5]], 5), K, 1);
      }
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
return desert_nebka_shrub_mound_mono;
},
function(){
const bg_carp_streamer_valley_mono = (() => {
  // 渓谷の上空に無数の鯉のぼりが泳ぐ景　1bit 12fps 48コマ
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

  // 版画風の渓谷と三列の鯉のぼり
  function valley() {
    poly([[14, 16], [141, 16], [145, 20], [145, 137], [141, 141], [14, 141], [10, 137], [10, 20]], grad(18, 96, 0.2, 0.0));
    for (const [x, y] of [[34, 30], [112, 74], [74, 52]]) {
      ell(x, y, 13, 4, W, 0); ell(x + 9, y - 3, 8, 5, W, 0); ell(x - 7, y + 1, 10, 3, W, 0);
    }
    // 遠い山
    poly([[11, 84], [28, 72], [42, 86], [60, 76], [78, 98], [96, 78], [112, 90], [130, 70], [144, 82], [144, 112], [11, 112]], 0.2, 2);
    for (const [x, y] of [[28, 72], [60, 76], [96, 78], [130, 70]]) for (let k = 0; k < 4; k++) path([[x + k * 4, y + k * 5 + 2], [x + k * 3 - 2, y + k * 7 + 12]], K);
    // 中景の山
    poly(spline([[11, 80], [30, 92], [52, 110], [76, 122], [50, 134], [11, 134]], 6), 0.5, 2);
    poly(spline([[144, 76], [124, 90], [102, 108], [78, 122], [104, 134], [144, 134]], 6), 0.58, 2);
    for (let i = 0; i < 70; i++) {
      const left = i % 2 === 0, x = left ? 14 + rnd(i) * 46 : 96 + rnd(i) * 45;
      const top = left ? 86 + (x - 14) * 0.6 : 86 + (141 - x) * 0.6;
      const y = top + rnd(i + 40) * (132 - top);
      ell(x, y, 3, 3, ball(x, y, 4, 4, 0.05, 0.85), 1);
    }
    // 清流
    poly(spline([[72, 119], [86, 119], [80, 126], [96, 133], [112, 140], [40, 140], [58, 132], [72, 127], [72, 119]], 6), W, 2);
    // 手前の岸
    poly([[11, 132], [32, 128], [46, 135], [52, 140], [11, 140]], 0.82, 1);
    poly([[144, 130], [122, 129], [108, 136], [102, 140], [144, 140]], 0.82, 1);
    path([[10, 141], [141, 141]], K, 2);
  }
  function koi(x, y, len, h, kind, ph) {
    const wave = i => Math.sin(ph - i / len * 5) * 4 * (i / len);
    const half = i => { const u = i / len; return u < 0.18 ? h * (0.78 + u) : h * (0.96 - (u - 0.18) * 0.62); };
    const top = [], bot = [];
    for (let i = 0; i <= len; i += 3) { top.push([x + i, y + wave(i) - half(i)]); bot.push([x + i, y + wave(i) + half(i)]); }
    const end = x + len, ey = y + wave(len);
    const tail = [[end + 9, ey - h * 0.8], [end + 3, ey], [end + 9, ey + h * 0.8]];
    const fill = kind === 0 ? 0.82 : kind === 1 ? 0.3 : 0.06;
    const body = top.concat(tail, bot.reverse());
    tube(body.concat([body[0]]), 9, W, 0);
    poly(body, fill, 2);
    // うろこ
    const scale = kind === 0 ? W : K;
    for (let i = len * 0.36, c = 0; i < len - 4; i += 6, c++) {
      const hh = half(i) - 2, yy = y + wave(i);
      for (let dy = -hh + (c % 2 ? 2.5 : 0); dy <= hh; dy += 5) path([[i + x, yy + dy - 2], [x + i + 2, yy + dy], [x + i, yy + dy + 2]], scale);
    }
    // 腹の白とえら
    for (let i = len * 0.3; i < len - 3; i++) px(x + i, y + wave(i) + half(i) - 2, W);
    path(spline([[x + len * 0.26, y - h * 0.8], [x + len * 0.33, y], [x + len * 0.26, y + h * 0.8]], 6), kind === 0 ? W : K, 2);
    ell(x + 2, y + wave(2), 2, h * 0.7, K, 1);
    ell(x + len * 0.15, y - h * 0.2, h * 0.44, h * 0.44, W, 1);
    ell(x + len * 0.15 - 0.5, y - h * 0.2, h * 0.2, h * 0.2, K, 0);
    for (let k = -1; k <= 1; k++) path([[end - 1, ey + k * 3], [end + 6, ey + k * h * 0.5]], kind === 0 ? W : K);
  }
  function art(f, t) {
    layer("valley", valley);
    const rows = [[30, [[20, 34, 8, 0], [68, 30, 7, 1], [110, 24, 6, 2]]], [60, [[34, 36, 9, 1], [86, 34, 8, 0]]], [87, [[18, 26, 6, 2], [58, 28, 7, 0], [104, 24, 6, 1]]]];
    rows.forEach(([ry, fish], r) => {
      const rope = x => ry - 9 + Math.sin((x - 10) / 135 * Math.PI) * 6;
      for (let x = 12; x <= 143; x++) px(x, rope(x), K);
      fish.forEach(([x, len, h, kind], i) => {
        path([[x - 4, rope(x - 4)], [x + 1, ry + 2 - h]], K);
        path([[x - 4, rope(x - 4)], [x + 1, ry + 2 + h]], K);
        koi(x + 1, ry + 2, len, h, kind, t * 3 - i * 1.9 - r * 1.3);
      });
      ell(12, rope(12), 2, 2, W, 1); ell(143, rope(143), 2, 2, W, 1);
    });
    // 川面の光
    for (let i = 0; i < 7; i++) {
      const u = ((f + i * 48 / 7) % 24) / 24, y = 125 + u * 14;
      const x = 78 + (rnd(i) - 0.5) * (8 + u * 46);
      seg(x, y, x + 3 + u * 5, y, K);
    }
    twinkle(f, 8, 130, 28, 5);
    twinkle(f, 30, 24, 108, 4);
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
return bg_carp_streamer_valley_mono;
},
function(){
const fanorona_diagonal_board_mono = (() => {
  // 斜め線が交差するファノロナ盤　1bit 12fps 48コマ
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

  // 縦横と斜線を刻んだ木盤と丸石
  const GX = (i, j) => 78 + (i - 2) * (24 + j * 1.2), GY = j => 34 + j * 21;
  function board() {
    poly([[13, 122], [143, 122], [140, 137], [16, 137]], (x, y) => ((y + Math.round(Math.sin(x * 0.09) * 2)) % 4 === 0 ? W : 0.78));
    poly([[21, 19], [135, 19], [144, 122], [12, 122]], (x, y) => {
      const v = Math.sin(y * 0.55 + Math.sin(x * 0.045 + y * 0.02) * 4);
      return v > 0.9 ? ((x + y) % 2 ? K : W) : 0.05 + (v < -0.5 ? 0.09 : 0);
    });
    path([[23, 22], [133, 22], [141, 119], [15, 119], [23, 22]], K);
    const node = (i, j) => [GX(i, j), GY(j)];
    for (let k = 0; k < 5; k++) {
      path([node(0, k), node(4, k)], K, 2);
      path([node(k, 0), node(k, 4)], K, 2);
    }
    for (const [a, b, c, d] of [[0, 0, 4, 4], [4, 0, 0, 4], [2, 0, 4, 2], [4, 2, 2, 4], [2, 4, 0, 2], [0, 2, 2, 0]]) path([node(a, b), node(c, d)], K, 2);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) ell(GX(i, j), GY(j), 3, 2, K, 0);
    for (const x of [19, 137]) { ell(x, 130, 2, 2, W, 1); px(x, 130, K); }
  }
  function stone(x, y, white, r = 9) {
    if (r < 2) return;
    ell(x + 2, y + 4, r, r * 0.72, 0.6, 0);
    if (white) {
      ell(x, y, r, r * 0.86, ball(x, y, r, r, -0.2, 0.62), 2);
      path([[x - r * 0.55, y - r * 0.1], [x - r * 0.45, y - r * 0.4], [x - r * 0.2, y - r * 0.55]], W, 2);
    } else {
      ell(x, y, r, r * 0.86, ball(x - 1, y - 1, r, r, 0.6, 1.2), 2);
      path([[x - r * 0.6, y - r * 0.05], [x - r * 0.45, y - r * 0.42], [x - r * 0.1, y - r * 0.56]], W, 2);
      px(x + r * 0.4, y + r * 0.45, W); px(x + r * 0.55, y + r * 0.25, W);
    }
  }
  function art(f, t) {
    layer("board", board);
    const go = ease((f - 8) / 10), back = ease((f - 34) / 9), m = go - back;
    const fixed = [[0, 0, 0], [1, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [4, 1, 0], [0, 2, 0], [4, 2, 1], [0, 3, 1], [3, 3, 1], [4, 3, 1], [1, 4, 1], [2, 4, 1], [4, 4, 1]];
    for (const [i, j, w] of fixed) stone(GX(i, j), GY(j), w);
    const bx = GX(4, 0), by = GY(0);
    if (f < 18) stone(bx, by, 0);
    else if (f < 32) {
      const u = (f - 18) / 14;
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + 0.3, d = 6 + u * 15;
        const x = bx + Math.cos(a) * d * 0.8, y = by + Math.sin(a) * d * 0.7 + u * u * 9;
        ell(x, y, 3 * (1 - u) + 0.6, 3 * (1 - u) + 0.6, k % 2 ? W : K, 1);
      }
      stone(bx - u * 3, by - Math.sin(u * Math.PI) * 9, 0, 9 * (1 - u));
    } else if (f >= 38) stone(bx, by, 0, Math.min(9, (f - 37) * 1.4));
    const x = GX(2, 2) + (GX(3, 1) - GX(2, 2)) * m, y = GY(2) - 21 * m;
    if (go > 0.05 && go < 0.95) for (let k = 0; k < 3; k++) path([[x - 14 - k * 4, y + 4 + k * 6], [x - 8 - k * 2, y + k * 5 - 1]], K, 2);
    stone(x, y, 1);
    twinkle(f, 17, GX(3, 1) + 12, GY(1) - 10, 7);
    twinkle(f, 0, GX(2, 2) - 8, GY(2) - 7, 6);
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
return fanorona_diagonal_board_mono;
},
function(){
const beeswax_fabric_food_wrap_mono = (() => {
  // 蜜蝋を染み込ませた花柄の布ラップ　1bit 12fps 48コマ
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

  // 四隅がしなう蜜蝋ラップ。蜂と小花の柄
  function flower(x, y, r) {
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU - 1.57;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.66, r * 0.66, W, 1);
    }
    ell(x, y, r * 0.55, r * 0.55, 0.5, 1);
  }
  function bee(x, y, d, flap) {
    ell(x - d * 3, y - 9 + flap, 4, 6, W, 1, d * -0.5);
    ell(x + d * 4, y - 8 + flap, 3, 5, hatch(3, 1, 1), 1, d * 0.5);
    ell(x, y, 9, 6, (px_, py_) => (Math.floor((px_ - x) * d + 20) % 6 < 3 ? K : W), 1);
    ell(x + d * 10, y - 1, 4, 4, K, 1);
    px(x + d * 11, y - 2, W);
    path([[x + d * 10, y - 4], [x + d * 13, y - 9], [x + d * 16, y - 9]], K);
    path([[x - d * 9, y], [x - d * 13, y + 1]], K, 2);
    for (let i = 1; i < 4; i++) px(x - d * (13 + i * 4), y + 1 + (i % 2) * 2, K);
  }
  function art(f, t) {
    const lift = k => Math.sin(t * 2 + k * 1.7) * 5;
    const tl = [18 - lift(0) * 0.4, 20 + lift(0)], tr = [138 + lift(1) * 0.4, 18 + lift(1)];
    const br = [136 + lift(2) * 0.8, 134 + lift(2)], bl = [20 - lift(3) * 0.6, 136 + lift(3)];
    const edge = spline([tl, [46, 16 - lift(1) * 0.6], [78, 24 + lift(0) * 0.4], [110, 17 - lift(2) * 0.5], tr, [142 + lift(3) * 0.5, 46], [134, 76 - lift(0) * 0.5], [141, 106], br, [106, 140 - lift(3) * 0.7], [76, 132 + lift(1) * 0.4], [46, 141 - lift(0) * 0.6], bl, [13, 104], [21 + lift(2) * 0.4, 76], [14, 46], tl], 6);
    const wave = (x, y) => Math.sin((x + y) * 0.075 - t * 2) + Math.sin(x * 0.045 - y * 0.032) * 0.5;
    const sheen = -60 + f * 9;
    ell(82, 142, 56, 4, 0.55, 0);
    poly(edge, (x, y) => {
      const s = x + y * 0.8 - sheen;
      if ((s >= 0 && s < 9) || (s >= 13 && s < 17)) return W;
      const w = wave(x, y);
      return w > 0.7 ? 0.08 : w > -0.3 ? 0.2 : w > -0.9 ? 0.34 : 0.5;
    }, 3);
    // 縁のステッチ
    for (let i = 0; i + 1 < edge.length; i++) if (i % 4 < 2) {
      const a = edge[i], b = edge[i + 1];
      path([[a[0] + (78 - a[0]) * 0.085, a[1] + (78 - a[1]) * 0.085], [b[0] + (78 - b[0]) * 0.085, b[1] + (78 - b[1]) * 0.085]], K, 2);
    }
    const off = (x, y) => Math.round(wave(x, y) * 2.2);
    for (const [x, y, r] of [[39, 40, 7], [106, 46, 6], [64, 82, 8], [108, 104, 6], [38, 108, 6], [80, 38, 4], [120, 76, 4], [33, 72, 4], [83, 119, 4]]) flower(x, y + off(x, y), r);
    for (const [x, y, d] of [[72, 55, 1], [42, 89, -1], [101, 76, -1], [69, 107, 1]]) bee(x, y + off(x, y), d, (f >> 1) % 2 * 2);
    // 右下の折り返し
    const c = br;
    poly(spline([[c[0] - 30, c[1] - 2], [c[0] - 22, c[1] - 24], [c[0] - 2, c[1] - 31]], 6).concat([[c[0] - 8, c[1] - 14]]), ball(c[0] - 18, c[1] - 18, 22, 22, 0, 0.4), 2);
    path(spline([[c[0] - 25, c[1] - 5], [c[0] - 18, c[1] - 20], [c[0] - 4, c[1] - 26]], 6), K);
    twinkle(f, 4, 30, 30, 7);
    twinkle(f, 28, 126, 62, 7);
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
return beeswax_fabric_food_wrap_mono;
},
function(){
const fx_snowflake_lace_bloom_mono = (() => {
  // 繊細な雪のレース紋が広がる氷華効果　1bit 12fps 48コマ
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

  // 六方向へ伸びるレース状の氷枝
  function art(f, t) {
    const u = (f + 30) % 48;
    const grow = u < 30 ? 0.3 + 0.7 * ease(u / 28) : u < 40 ? 1 : 1 - ease((u - 40) / 8) * 0.7;
    const R = 58 * grow, C = 78;
    const P = (k, r, off = 0) => {
      const a = k / 6 * TAU - Math.PI / 2;
      return [C + Math.cos(a) * r - Math.sin(a) * off, C + Math.sin(a) * r + Math.cos(a) * off];
    };
    // 枝をつなぐレースの弧
    for (const [r, at] of [[28, 0.42], [45, 0.72]]) {
      if (grow < at) continue;
      for (let k = 0; k < 6; k++) {
        const m = spline([P(k, r), P(k + 0.5, r * 0.82), P(k + 1, r)], 8);
        tube(m, 2, W, 2);
      }
    }
    for (let k = 0; k < 6; k++) {
      tube([P(k, 10), P(k, R)], 5, W, 2, 3);
      for (const [r0, len] of [[20, 17], [35, 18], [49, 10]]) {
        const l = clamp((R - r0) / 16) * len;
        if (l < 2) continue;
        for (const s of [-1, 1]) {
          const tip = P(k, r0 + l * 0.72, s * l * 0.74);
          tube([P(k, r0), tip], 3, W, 2, 2);
          if (l > 9) {
            tube([P(k, r0 + l * 0.34, s * l * 0.36), P(k, r0 + l * 0.82, s * l * 0.28)], 2, W, 1);
            if (r0 === 35) ell(tip[0], tip[1], 2.5, 2.5, W, 2);
          }
        }
      }
      if (R > 40) {
        poly([P(k, R + 9), P(k, R, 5), P(k, R - 8), P(k, R, -5)], W, 2);
        poly([P(k, R + 9), P(k, R - 8), P(k, R, -5)], 0.3, 0);
      }
      path([P(k, 12), P(k, R - 5)], K);
    }
    // 中央の六角結晶
    const hex = (r, turn = 0) => [0, 1, 2, 3, 4, 5].map(k => P(k + turn, r));
    poly(hex(18), W, 2);
    for (let k = 0; k < 6; k++) {
      const lit = (k + Math.floor(f / 4)) % 6;
      poly([P(k, 17), P(k + 1, 17), [C, C]], lit < 1 ? 0.0 : lit < 3 ? 0.18 : lit < 5 ? 0.42 : 0.3, 0);
      path([[C, C], P(k, 18)], K);
    }
    poly(hex(9, 0.5), W, 1);
    for (let k = 0; k < 3; k++) path([P(k + 0.5, 6), P(k + 3.5, 6)], K);
    ell(C, C, 2, 2, K, 1);
    // 舞う粉雪
    for (let i = 0; i < 30; i++) {
      const p = ((f + i * 14) % 48) / 48;
      const a = i * 2.4 + p * 0.9, r = 24 + p * 38;
      if (p > 0.92) continue;
      const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r + p * 4;
      if (i % 4 === 0 && p < 0.7) spark(x, y, 3);
      else if (i % 2) bead(x, y, 1.5, 1);
      else { px(x, y, K); px(x + 1, y, K); px(x, y + 1, K); px(x + 1, y + 1, K); }
    }
    twinkle(f, 2, 118, 34, 8);
    twinkle(f, 18, 30, 108, 7);
    twinkle(f, 34, 122, 118, 7);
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
return fx_snowflake_lace_bloom_mono;
},
function(){
const cat_tapetum_night_eye_mono = (() => {
  // 暗闇で翠に光る猫の夜光瞳　1bit 12fps 48コマ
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

  // 黒い毛並みに浮かぶ二つの夜光瞳
  function fur() {
    const head = spline([[22, 72], [18, 92], [24, 108], [13, 116], [30, 118], [28, 128], [46, 127], [60, 135], [78, 137], [96, 135], [110, 127], [128, 128], [126, 118], [143, 116], [132, 108], [138, 92], [134, 72], [116, 52], [78, 44], [40, 52], [22, 72]], 6);
    poly([[22, 80], [17, 17], [30, 22], [64, 52]], K, 1);
    poly([[134, 80], [139, 17], [126, 22], [92, 52]], K, 1);
    poly(head, K, 1);
    // 耳の内側の毛
    for (const s of [-1, 1]) {
      const X = x => 78 + s * x;
      for (let i = 0; i < 20; i++) {
        const u = i / 19;
        path([[X(38 + u * 13), 56 - u * 8], [X(48 + u * 8 - u * u * 4), 52 - u * 22 - rnd(i) * 6]], i % 3 ? 0.5 : W);
      }
      path([[X(58), 26], [X(56), 66]], 0.35);
    }
    // 毛流れ(輪郭の光)
    for (let i = 0; i < 520; i++) {
      const a = rnd(i) * TAU, d = 0.5 + Math.sqrt(rnd(i + 900)) * 0.48;
      const x = 78 + Math.cos(a) * 58 * d, y = 90 + Math.sin(a) * 45 * d;
      const nx = (x - 78) / 58, ny = (y - 90) / 45;
      if (Math.abs(y - 84) < 22 && Math.abs(Math.abs(x - 78) - 31) < 27) continue;
      const lit = -nx * 0.6 - ny * 0.8;
      const len = 3 + d * 4;
      const tone = lit > 0.35 ? W : lit > -0.1 ? 0.5 : d > 0.82 ? 0.72 : null;
      if (tone !== null) path([[x, y], [x + nx * len, y + ny * len]], tone);
    }
    // 鼻筋と口
    path(spline([[72, 62], [74, 84], [72, 102]], 6), 0.7);
    path(spline([[84, 62], [82, 84], [84, 102]], 6), 0.7);
    poly([[71, 106], [85, 106], [80, 113], [76, 113]], 0.3, 0);
    path([[72, 106], [84, 106]], W, 2);
    path([[78, 113], [78, 119], [72, 123], [66, 121]], W);
    path([[78, 119], [84, 123], [90, 121]], W);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) px(78 + s * (12 + (i % 3) * 5), 111 + Math.floor(i / 3) * 4, W);
  }
  function art(f, t) {
    layer("fur", fur);
    const open = 0.5 - 0.5 * Math.cos(t);
    const pw = 2 + ease(open) * 9;
    const blink = f === 37 || f === 39 ? 0.5 : f === 38 ? 0.1 : 1;
    for (const s of [-1, 1]) {
      const cx = 78 + s * 31, cy = 84;
      const hh = x => Math.pow(Math.max(0, 1 - ((x - cx) / 23) ** 2), 0.7) * blink;
      const tilt = x => -s * (x - cx) * 0.2;
      const top = [], bot = [];
      for (let x = cx - 23; x <= cx + 23; x++) { top.push([x, cy - hh(x) * 17 + tilt(x)]); bot.push([x, cy + hh(x) * 14 + tilt(x)]); }
      const eye = top.concat(bot.reverse());
      // まぶたの縁の光
      tube(eye.concat([eye[0]]), 5, 0.55, 0);
      poly(eye, (x, y) => {
        const d = Math.hypot((x - cx) / 21, (y - cy - tilt(x)) / 15);
        const lid = y - (cy - hh(x) * 17 + tilt(x));
        if (lid < 4) return 0.65;
        const ray = Math.sin(Math.atan2(y - cy - tilt(x), x - cx) * 34);
        if (d < 0.5) return ray > 0.75 && d > 0.3 ? 0.3 : 0;
        if (d < 0.72) return ray > 0.4 ? 0.4 : 0.12;
        return d < 0.92 ? 0.36 : 0.62;
      }, 2);
      if (blink > 0.3) {
        const w = pw * 0.5 + 0.4;
        const slit = [];
        for (let i = -10; i <= 10; i++) slit.push([cx + Math.sqrt(1 - (i / 11) ** 2) * w, cy + i * 1.4 * blink]);
        for (let i = 10; i >= -10; i--) slit.push([cx - Math.sqrt(1 - (i / 11) ** 2) * w, cy + i * 1.4 * blink]);
        poly(slit, K, 0);
        ell(cx - 8, cy - 6, 4, 3, W, 1);
        ell(cx + 9, cy + 5, 1.5, 1.5, W, 0);
      }
    }
    // ひげ
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const y = 108 + k * 6, sw = Math.sin(t * 2 + k) * 2;
      path(spline([[78 + s * 16, y], [78 + s * 42, y - 4 + k * 3], [78 + s * (66 - k * 3), y - 6 + k * 9 + sw]], 8), W);
      path(spline([[78 + s * 52, y - 4 + k * 4], [78 + s * (66 - k * 3), y - 5 + k * 9 + sw]], 8), K, 1);
      path(spline([[78 + s * 16, y], [78 + s * 40, y - 4 + k * 3], [78 + s * 54, y - 5 + k * 5 + sw * 0.5]], 8), W);
    }
    if (open > 0.6) {
      const r = (open - 0.6) * 22;
      spark(20, 56, r); spark(136, 56, r);
    }
    twinkle(f, 2, 48, 26, 6);
    twinkle(f, 24, 112, 24, 5);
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
return cat_tapetum_night_eye_mono;
},
function(){
const web_rate_limit_hourglass_mono = (() => {
  // 通信流量を砂粒で調整する流量制御UI　1bit 12fps 48コマ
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

  // 丸枠の砂時計と流量ゲージ
  const arcPts = (r, a0, a1) => {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; p.push([78 + Math.cos(a) * r, 64 + Math.sin(a) * r]); }
    return p;
  };
  function dial() {
    ell(78, 64, 53, 53, ball(78, 64, 53, 53, 0.45, 1), 2);
    ell(78, 64, 44, 44, W, 2);
    ell(78, 64, 42, 42, ball(62, 48, 80, 80, -0.05, 0.3), 0);
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * TAU;
      path([[78 + Math.cos(a) * (k % 6 ? 39 : 35), 64 + Math.sin(a) * (k % 6 ? 39 : 35)], [78 + Math.cos(a) * 41, 64 + Math.sin(a) * 41]], K, k % 6 ? 1 : 2);
    }
    // ゲージの台座
    poly([[14, 123], [18, 119], [138, 119], [142, 123], [142, 140], [138, 144], [18, 144], [14, 140]], 0.82, 2);
    path([[19, 121], [137, 121]], W);
  }
  function art(f, t) {
    layer("dial", dial);
    for (let k = 0; k < 4; k++) {
      const a = t + k * 0.34;
      tube(arcPts(48.5, a, a + 0.2), 4, k === 3 ? W : k === 2 ? 0.1 : 0.28, 1);
    }
    const lv = Math.sin(t * 2) * 2.5;
    const glass = spline([[60, 34], [96, 34], [95, 45], [83, 60], [80, 64], [83, 68], [95, 83], [96, 94], [60, 94], [61, 83], [73, 68], [76, 64], [73, 60], [61, 45], [60, 34]], 5);
    poly(glass, W, 3);
    poly([[65, 45 + lv], [91, 45 + lv], [80, 60], [76, 60]], (x, y) => ((x + y * 3) % 5 === 0 ? W : 0.72), 1);
    path([[66, 46 + lv], [90, 46 + lv]], W);
    poly(spline([[63, 92], [68, 85], [78, 76 - lv], [88, 85], [93, 92]], 6), (x, y) => ((x + y * 3) % 5 === 0 ? W : 0.72), 1);
    // 落ちる粒
    const p = (f % 12) / 12, dy = 60 + p * p * 24;
    if (dy < 74 - lv) { ell(78, dy, 3, 3, K, 0); px(77, dy - 1, W); seg(78, 60, 78, dy - 4, 0.5); }
    else for (const s of [-1, 1]) { ell(78 + s * 6, 74 - lv, 1, 1, K, 0); ell(78 + s * 10, 77 - lv, 1, 1, K, 0); }
    seg(78, 60, 78, 64, K, 2);
    path([[65, 37], [65, 44], [71, 53]], K); path([[91, 85], [91, 90]], K);
    for (const y of [24, 95]) {
      rect(54, y, 49, 9, cylX(54, 102, 0, 0.95), 2);
      path([[57, y + 2], [99, y + 2]], W);
    }
    const n = 2 + Math.floor(f / 6) % 8 + (f >= 24 ? 0 : 1);
    for (let i = 0; i < 9; i++) {
      const x = 19 + i * 13.2, on = i < n;
      rect(x, 125, 10, 14, on ? (i > 6 ? hatch(4, 1, 1, K, W, 2) : W) : K, 1);
      if (!on) rect(x + 1, 126, 8, 12, hatch(3, 1, -1, 0.3, K), 0);
      else if (i <= 6) path([[x + 2, 136], [x + 7, 136]], 0.5);
      if (i === n - 1 && f % 12 < 6) spark(x + 5, 132, 7);
    }
    twinkle(f, 10, 122, 24, 8);
    twinkle(f, 34, 33, 92, 7);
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
return web_rate_limit_hourglass_mono;
},
function(){
const animal_emerald_tree_boa_mono = (() => {
  // 鮮やかな翠に白い稲妻模様が巻く樹上蛇　1bit 12fps 48コマ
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

  // 枝に三重の輪を掛けて頭をもたげる樹上蛇
  function branch() {
    const limb = spline([[17, 101], [46, 97], [82, 100], [116, 93], [139, 90]], 8);
    tube(limb, 14, (x, y) => (Math.sin(y * 1.1 + Math.sin(x * 0.12) * 3) > 0.55 ? K : clamp((y - 90) / 24) * 0.6 + 0.12), 2, 11);
    ell(139, 90, 4, 6, hatch(3, 1, 1), 2);
    path([[20, 101], [34, 99]], K); path([[96, 101], [112, 97]], K);
    for (const [x, y, dx, dy] of [[20, 104, -3, 26], [22, 105, 16, 24], [131, 92, 6, 26], [132, 84, 6, -24]]) {
      const q = spline([[x, y], [x + dx * 0.5 - dy * 0.3, y + dy * 0.5 + dx * 0.3], [x + dx, y + dy], [x + dx * 0.5 + dy * 0.3, y + dy * 0.5 - dx * 0.3], [x, y]], 6);
      poly(q, ball(x + dx / 2, y + dy / 2, 14, 16, 0.05, 0.75), 2);
      path([[x, y], [x + dx * 0.82, y + dy * 0.82]], K);
    }
  }
  // 胴。うろこ地に白い稲妻斑
  function coil(pts, w0, w1, phase = 0) {
    const p = spline(pts, 14);
    tube(p, w0, (x, y) => ((x + (y >> 1 & 1) * 2) % 4 === 0 && (y & 1) === 0 ? 1 : 0.6), 2, w1);
    for (let i = 4; i < p.length - 6; i += 1) {
      const a = p[i - 2], b = p[i + 2];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const w = (w0 + (w1 - w0) * i / p.length) / 2;
      // 腹側の影と背の照り
      px(p[i][0] - nx * (w - 2), p[i][1] - ny * (w - 2), K);
      px(p[i][0] - nx * (w - 3.5), p[i][1] - ny * (w - 3.5), K);
      px(p[i][0] + nx * (w - 1.5), p[i][1] + ny * (w - 1.5), i % 3 ? 0.3 : W);
      if ((i + phase) % 17 === 0) {
        const tx = -ny, ty = nx;
        const P = (along, up) => [p[i][0] + tx * along + nx * up, p[i][1] + ty * along + ny * up];
        tube([P(-1, w - 1), P(4, w * 0.45), P(-1, w * 0.3), P(3, -w * 0.25)], 3.4, W, 0, 1.4);
      }
    }
  }
  function art(f, t) {
    const bob = Math.sin(t * 2) * 3, s = Math.sin(t) * 2;
    coil([[62, 104], [56, 122], [66 + s, 136], [84 + s, 138], [96 + s, 130], [90 + s, 122]], 13, 3, 3);
    coil([[30, 92], [44, 76], [70, 78], [96, 74], [108, 86]], 18, 18, 9);
    layer("branch", branch);
    coil([[58, 82], [38, 82], [27, 94], [28, 116], [42, 127], [54, 117], [55, 96], [60, 84]], 17, 17, 2);
    coil([[82, 80], [84, 96], [88, 118], [103, 127], [116, 117], [115, 96], [104, 78], [86, 72]], 17, 17, 7);
    coil([[94, 72], [70, 71], [52, 62], [54, 42 + bob * 0.5], [70, 32 + bob], [84, 32 + bob]], 18, 14, 0);
    // 舌
    const q = f % 16, hx = 115, hy = 40 + bob;
    if (q < 7) {
      const L = [5, 9, 13, 15, 13, 9, 5][q];
      const e = hx + L;
      tube([[hx - 2, hy], [e, hy + (q % 2)]], 2, K, 0);
      path([[e, hy], [e + 5, hy - 4]], K, 2); path([[e, hy], [e + 5, hy + 4]], K, 2);
    }
    const head = spline([[78, 27 + bob], [90, 20 + bob], [103, 24 + bob], [117, 34 + bob], [115, 41 + bob], [101, 46 + bob], [86, 43 + bob], [78, 38 + bob], [78, 27 + bob]], 6);
    poly(head, ball(94, 28 + bob, 24, 17, 0.22, 0.9), 2);
    // あご板
    poly(spline([[86, 40 + bob], [100, 40 + bob], [115, 37 + bob], [113, 41 + bob], [101, 46 + bob], [88, 43 + bob]], 6), W, 1);
    path(spline([[84, 37 + bob], [96, 39 + bob], [106, 39 + bob], [117, 34 + bob]], 6), K, 2);
    for (const x of [90, 96, 102, 108]) px(x, 42 + bob, K);
    // 目
    ell(96, 29 + bob, 4.6, 4.6, W, 2);
    ell(97, 29 + bob, 1.3, 3.8, K, 0);
    px(94, 28 + bob, W);
    path([[89, 23 + bob], [96, 21 + bob], [104, 25 + bob]], K, 2);
    ell(112, 31 + bob, 1.4, 1.4, K, 0);
    path([[82, 30 + bob], [85, 34 + bob], [88, 30 + bob]], W, 2);
    twinkle(f, 20, 30, 38, 8);
    twinkle(f, 40, 130, 62, 6);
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
return animal_emerald_tree_boa_mono;
},
function(){
const food_swedish_kanelbulle_mono = (() => {
  // パールシュガーが輝く北欧カルダモンパン　1bit 12fps 48コマ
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

  // ねじり結びのカルダモンパンと粗目糖
  function paper() {
    poly([[16, 112], [140, 112], [146, 140], [10, 140]], (x, y) => ((x - 78) / (1 + (y - 112) * 0.006) % 14 + 14) % 14 < 2 ? 0.7 : 0.06, 2);
    path([[13, 134], [143, 134]], K);
    ell(78, 124, 56, 9, 0.62, 0);
    for (const [x, y] of [[22, 122], [30, 133], [128, 130], [136, 120], [118, 137]]) poly([[x, y - 2], [x + 3, y], [x + 1, y + 3], [x - 2, y + 1]], W, 1);
  }
  function strand(pts, w, i) {
    const p = spline(pts, 12);
    const deep = clamp((p[p.length >> 1][1] - 60) / 60);
    // 影の側を残して、左上へずらした明るい面を重ねる
    tube(p, w, (x, y) => ((x + y * 2) % 5 === 0 ? K : 0.62 + deep * 0.18), 2);
    tube(p.slice(2, -2).map(q => [q[0] - 1, q[1] - 3]), w - 7, (x, y) => ((x * 3 + y * 7) % 29 === 0 ? K : 0.1 + deep * 0.2), 0);
    tube(p.slice(5, -5).map(q => [q[0] - 2, q[1] - 5]), w - 14, deep * 0.08, 0);
    for (let k = 6; k < p.length - 8; k += 10) {
      const [x, y] = p[k], [bx, by] = p[k + 5];
      path([[x, y + 1], [bx, by + 1]], i % 2 ? K : 0.8);
    }
  }
  function bun() {
    ell(78, 92, 57, 37, ball(70, 80, 66, 46, 0.42, 1), 2);
    strand([[30, 102], [28, 78], [46, 62], [72, 59]], 19, 0);
    strand([[126, 102], [127, 76], [108, 62], [82, 60]], 19, 1);
    strand([[34, 111], [58, 120], [94, 121], [120, 110]], 18, 0);
    strand([[42, 74], [64, 76], [90, 104], [112, 111]], 21, 1);
    strand([[114, 74], [92, 76], [66, 104], [44, 111]], 21, 0);
    strand([[52, 63], [80, 68], [104, 88], [128, 92]], 17, 1);
    strand([[104, 62], [74, 67], [52, 86], [28, 92]], 17, 0);
    strand([[64, 94], [72, 80], [90, 80], [93, 94], [79, 101]], 17, 1);
  }
  const GRAINS = [[40, 72, 4], [62, 62, 3], [96, 64, 4], [115, 76, 3], [52, 90, 3], [80, 83, 4], [104, 92, 4], [33, 98, 3], [66, 108, 4], [96, 112, 3], [119, 102, 3], [46, 110, 3], [86, 68, 3], [79, 116, 3], [70, 92, 2], [110, 66, 2]];
  function art(f, t) {
    layer("paper", paper);
    layer("bun", bun);
    for (const [x, y, r] of GRAINS) {
      poly([[x - r, y - r * 0.4], [x - r * 0.2, y - r], [x + r, y - r * 0.5], [x + r * 0.7, y + r * 0.8], [x - r * 0.6, y + r * 0.7]], W, 2);
      px(x + 1, y + 1, K);
    }
    GRAINS.forEach(([x, y], i) => { if (i % 3 === 0) twinkle(f, i * 3, x - 1, y - 2, 8); });
    for (let k = 0; k < 3; k++) {
      const x0 = 52 + k * 26, pts = [];
      const off = (f + k * 16) % 48 / 48;
      for (let i = 0; i <= 12; i++) {
        const y = 54 - i * 2.2 - off * 12;
        pts.push([x0 + Math.sin(i * 0.55 - t * 3 + k * 2) * 5, y]);
      }
      const a = Math.floor(off * 6), b = Math.min(12, a + 9 - Math.floor(off * 3));
      tube(pts.slice(Math.max(0, a - 2), b), 2 + (1 - off) * 3, W, 2, 1);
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
return food_swedish_kanelbulle_mono;
},
function(){
const stained_lead_knife_mono = (() => {
  // 鉛線を美しく切る半月刃のステンド小刀　1bit 12fps 48コマ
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

  // 丸柄・打ち玉・半月刃の鉛線ナイフ。下に作業板と鉛線
  const C = Math.SQRT1_2;
  const O = [86, 66];
  const P = (a, b) => [O[0] + a * C + b * C, O[1] - a * C + b * C];
  const Q = arr => arr.map(([a, b]) => P(a, b));
  function bench() {
    poly([[20, 118], [140, 108], [146, 134], [28, 144]], (x, y) => (Math.sin((y + x * 0.08) * 0.9 + Math.sin(x * 0.07) * 2) > 0.8 ? K : 0.22), 2);
    // 鉛線(H字の溝)
    tube([[34, 134], [136, 120]], 11, cylY(116, 140, 0.2, 0.6), 2);
    path([[34, 132], [136, 118]], K, 2); path([[35, 130], [135, 116]], W);
    path([[35, 136], [137, 122]], K);
    ell(34, 134, 3, 5.5, 0.35, 2); path([[34, 131], [34, 137]], K, 2);
  }
  function tool() {
    // 木柄
    const grip = Q([[-60, -8], [-44, -11], [-28, -9], [-14, -8], [-14, 8], [-28, 9], [-44, 11], [-60, 8]]);
    poly(grip, (x, y) => {
      const a = (x - O[0]) * C - (y - O[1]) * C, b = (x - O[0]) * C + (y - O[1]) * C;
      if (Math.abs(b - Math.sin(a * 0.22) * 2 - 2) < 0.8 || Math.abs(b + 5 + Math.sin(a * 0.15) * 1.5) < 0.7) return K;
      return b < -7 ? 0.2 : b < -4 ? 0.04 : b < 2 ? 0.34 : b < 6 ? 0.6 : 0.88;
    }, 2);
    // 打ち玉
    const e = P(-68, 0);
    ell(e[0], e[1], 13, 13, ball(e[0], e[1], 13, 13, -0.05, 1.05), 2);
    ell(e[0] - 5, e[1] - 5, 3, 2, W, 0, -0.7);
    path([P(-59, -8), P(-59, 8)], K, 2);
    // 口金
    poly(Q([[-16, -10], [-2, -10], [-2, 10], [-16, 10]]), (x, y) => {
      const b = (x - O[0]) * C + (y - O[1]) * C;
      return b < -5 ? 0.3 : b < -2 ? W : b < 4 ? 0.34 : 0.78;
    }, 2);
    path([P(-11, -10), P(-11, 10)], K); path([P(-7, -10), P(-7, 10)], K);
  }
  const RIM = [];
  for (let i = 0; i <= 48; i++) {
    const a = -Math.PI / 2 + i / 48 * Math.PI;
    RIM.push(P(2 + Math.cos(a) * 40, Math.sin(a) * 44));
  }
  function blade() {
    poly(Q([[-3, -14], [6, -44], [2, -44]]).concat(RIM, Q([[2, 44], [6, 44], [-3, 14]])), (x, y) => {
      const a = (x - O[0]) * C - (y - O[1]) * C - 2, b = (x - O[0]) * C + (y - O[1]) * C;
      const d = Math.hypot(a, b * 0.91);
      if (d > 34) return b > 16 ? 0.3 : 0.02;
      if (d > 32) return K;
      if (b < -16) return (x + y) % 6 === 0 ? 0.6 : 0.08;
      return b < 8 ? 0.34 : 0.56;
    }, 2);
    for (const b of [-7, 7]) { const p = P(9, b); ell(p[0], p[1], 3, 3, ball(p[0], p[1], 3, 3, 0, 1), 1); }
    path([P(4, -30), P(4, -16)], W, 2);
  }
  function art(f, t) {
    layer("bench", bench);
    const dy = Math.round(Math.sin(t * 2) * 2);
    layer("tool", () => { tool(); blade(); }, 0, dy);
    const g = (f % 24) / 18 * 48;
    if (g <= 48) {
      const i = Math.round(g);
      for (let k = -5; k <= 5; k++) {
        const q = RIM[clamp(i + k, 0, 48)];
        const x = q[0] - (q[0] - O[0]) * 0.1, y = q[1] - (q[1] - O[1]) * 0.1 + dy;
        ell(x, y, Math.max(0.5, 2.6 - Math.abs(k) * 0.45), Math.max(0.5, 2.6 - Math.abs(k) * 0.45), W, 0);
      }
      const q = RIM[clamp(i, 0, 48)];
      spark(q[0], q[1] + dy, 9);
    }
    twinkle(f, 20, 38, 40, 7);
    twinkle(f, 44, 128, 98, 5);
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
return stained_lead_knife_mono;
}
]);
