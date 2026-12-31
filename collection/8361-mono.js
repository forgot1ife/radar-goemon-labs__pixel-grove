window.pixelBatch("8361-mono",[
function(){
const char_orchid_greenhouse_mono = (() => {
  // 噴霧器で温室の蘭を世話する植物番人　1bit 12fps 48コマ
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

  // 霧吹きで蘭を世話する麦わら帽の番人
  function boots() {
    ell(78, 141, 68, 4, 0.5, 0);
    for (const x of [34, 56]) {
      poly([[x - 6, 112], [x + 6, 112], [x + 7, 134], [x - 7, 134]], 0.62, 2);
      poly(spline([[x - 8, 130], [x + 8, 130], [x + 15, 136], [x + 13, 141], [x - 8, 141], [x - 8, 130]], 5), ball(x, 132, 16, 10, 0.55, 1.1), 2);
      path([[x - 7, 138], [x + 13, 138]], W);
    }
  }
  function orchid(x, y, s) {
    const petal = (dx, dy, rx, ry, rot) => {
      ell(x + dx * s, y + dy * s, rx * s, ry * s, ball(x + dx * s, y + dy * s, rx * s + 2, ry * s + 2, 0.02, 0.55), 2, rot);
      path([[x + dx * s * 0.4, y + dy * s * 0.4], [x + dx * s * 1.35, y + dy * s * 1.35]], K);
    };
    petal(0, -8, 5, 8, 0); petal(-8, 6, 5, 7, 0.8); petal(8, 6, 5, 7, -0.8);
    petal(-9, -2, 8, 7, 0.2); petal(9, -2, 8, 7, -0.2);
    poly([[x - 5 * s, y + 2 * s], [x, y - 2], [x + 5 * s, y + 2 * s], [x + 3 * s, y + 8 * s], [x - 3 * s, y + 8 * s]], 0.82, 1);
    ell(x, y + 1, 2.5, 2.5, W, 1);
    px(x, y + 5 * s, W); px(x - 2, y + 4 * s, W); px(x + 2, y + 4 * s, W);
  }
  function pot() {
    poly([[104, 112], [140, 112], [135, 140], [109, 140]], cylX(104, 140, 0.25, 0.95), 2);
    rect(101, 105, 43, 9, cylX(101, 144, 0.08, 0.75), 2);
    path([[106, 120], [138, 120]], K); path([[107, 123], [137, 123]], W);
    for (let x = 112; x < 136; x += 7) poly([[x, 127], [x + 3, 131], [x, 135], [x - 3, 131]], W, 1);
  }
  function body(bob) {
    // シャツとエプロン
    poly(spline([[32, 68 + bob], [58, 68 + bob], [68, 98], [72, 118], [18, 118], [23, 96], [32, 68 + bob]], 5), cylX(18, 72, 0.02, 0.5), 2);
    poly([[35, 78 + bob], [55, 78 + bob], [56, 90], [66, 92], [70, 120], [20, 120], [25, 92], [34, 90]], cylX(20, 70, 0.55, 0.95), 2);
    path([[36, 79 + bob], [33, 68 + bob]], K, 3); path([[54, 79 + bob], [57, 68 + bob]], K, 3);
    rect(32, 98, 27, 13, cylX(32, 59, 0.45, 0.8), 1);
    path([[33, 101], [57, 101]], W);
    path([[41, 98], [40, 92]], K, 2); ell(40, 91, 3, 3, W, 1);
    ell(36, 79 + bob, 2, 2, W, 1); ell(54, 79 + bob, 2, 2, W, 1);
    // 左腕
    tube([[31, 74 + bob], [20, 90], [23, 101]], 11, cylX(14, 34, 0.02, 0.45), 2, 8);
    ell(24, 103, 5, 5, ball(23, 101, 7, 7, -0.1, 0.4), 2);
  }
  function head(bob) {
    const y = bob;
    ell(45, 46 + y, 25, 23, hatch(4, 1, 2, K, 0.72), 2);
    ell(47, 50 + y, 20, 18, ball(40, 44, 34, 34, -0.2, 0.3), 2);
    // 前髪
    poly([[27, 40 + y], [67, 40 + y], [65, 47 + y], [58, 44 + y], [52, 49 + y], [44, 43 + y], [36, 47 + y], [28, 52 + y]], 0.8, 1);
    ell(45, 33 + y, 35, 9, (x, yy) => ((x + yy * 2) % 6 < 2 ? K : (x - yy * 2 + 400) % 8 === 0 ? K : 0.08), 2);
    poly(spline([[26, 34 + y], [28, 20 + y], [38, 14 + y], [54, 14 + y], [63, 20 + y], [66, 34 + y], [45, 38 + y], [26, 34 + y]], 6), (x, yy) => ((x + yy) % 5 === 0 || (x - yy + 200) % 5 === 0 ? K : clamp((x - 40) / 50) * 0.5), 2);
    poly(spline([[26, 29 + y], [45, 32 + y], [66, 29 + y], [66, 35 + y], [45, 39 + y], [26, 35 + y]], 4), 0.75, 1);
    ell(33, 33 + y, 4, 4, W, 2); ell(33, 33 + y, 1.5, 1.5, K, 0);
  }
  function face(f, y) {
    const shut = f > 40 && f < 45;
    for (const x of [42, 58]) {
      if (shut) path([[x - 3, 54 + y], [x, 56 + y], [x + 3, 54 + y]], K, 2);
      else { ell(x, 54 + y, 2.6, 4, K, 0); px(x - 1, 52 + y, W); px(x, 52 + y, W); }
    }
    for (const x of [35, 63]) for (let k = 0; k < 3; k++) path([[x + k * 3 - 2, 60 + y], [x + k * 3 - 3, 62 + y]], K);
    path([[48, 61 + y], [50, 63 + y], [53, 61 + y]], K, 2);
  }
  function art(f, t) {
    const bob = Math.round(Math.sin(t * 2) * 1.5), sway = Math.round(Math.sin(t * 2 + 1) * 3);
    layer("boots", boots);
    // 蘭の茎と葉
    tube(spline([[122, 108], [118, 88], [132, 66], [126 + sway, 38]], 10), 3, 0.7, 2);
    path([[126, 74], [116 + sway, 66]], K, 3);
    for (const [dx, dy] of [[-22, -12], [18, -18], [-14, -22]]) {
      const x = 122, y = 108;
      poly(spline([[x, y], [x + dx * 0.5 - 4, y + dy * 0.8], [x + dx, y + dy], [x + dx * 0.4 + 5, y + dy * 0.3], [x, y]], 6), ball(x + dx / 2, y + dy / 2, 16, 14, 0.2, 0.9), 2);
      path([[x, y], [x + dx * 0.85, y + dy * 0.9]], W);
    }
    layer("pot", pot);
    orchid(124 + sway, 36, 1); orchid(128 + Math.round(sway * 0.5), 68, 0.8); orchid(112 + sway, 66, 0.72);
    body(bob);
    head(bob);
    face(f, bob);
    // 右腕と真鍮の霧吹き
    tube([[57, 74 + bob], [66, 88], [78, 86]], 11, cylY(78, 96, 0.02, 0.5), 2, 8);
    const squeeze = f % 12 < 4 ? 2 : 0;
    poly([[74, 74], [90, 74], [93, 96], [71, 96]], cylX(71, 93, 0.0, 0.85), 2);
    path([[73, 90], [91, 90]], K, 2); path([[76, 77], [75, 87]], W, 2);
    rect(77, 66, 10, 8, cylX(77, 87, 0.15, 0.8), 2);
    poly([[80, 60], [93, 60], [95, 65], [80, 66]], 0.55, 2);
    ell(95, 62, 2, 3, K, 1);
    tube([[88 - squeeze, 68], [86 - squeeze, 80]], 3, 0.6, 2);
    ell(79, 87, 6, 6, ball(77, 85, 8, 8, -0.1, 0.4), 2);
    path([[76, 86], [83, 86]], K); path([[76, 90], [82, 90]], K);
    // 霧
    for (let i = 0; i < 30; i++) {
      const p = ((f + i * 29) % 24) / 24;
      const a = -0.45 + (rnd(i) - 0.5) * 1.1, r = 4 + p * 22;
      const x = 96 + Math.cos(a) * r, y = 62 + Math.sin(a) * r + p * p * 6;
      if (p > 0.9) continue;
      if (i % 3 === 0) bead(x, y, p > 0.4 ? 2 : 1, 1);
      else { px(x, y, K); px(x + 1, y, K); if (p < 0.5) { px(x, y + 1, K); px(x + 1, y + 1, K); } }
    }
    twinkle(f, 14, 137, 18, 7);
    twinkle(f, 38, 96, 28, 6);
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
return char_orchid_greenhouse_mono;
},
function(){
const sailing_winch_crank_mono = (() => {
  // ヨットの帆紐を巻く銀の競技ウインチ　1bit 12fps 48コマ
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

  // 甲板の銀ウインチ。巻かれた白ロープと回るハンドル
  function deck() {
    poly([[21, 108], [135, 108], [144, 135], [12, 135]], (x, y) => ((x - 78) * (1 - (y - 108) / 90) + 300) % 17 < 1.6 ? K : 0.55, 2);
    rect(12, 136, 133, 8, 0.85, 2);
    path([[14, 137], [142, 137]], W);
    for (let i = 0; i < 70; i++) { const x = 18 + rnd(i) * 118, y = 111 + rnd(i + 70) * 22; px(x, y, W); px(x + 1, y, W); }
    // 台座
    ell(78, 121, 45, 13, cylX(33, 123, 0.05, 1), 2);
    ell(78, 116, 42, 11, cylX(36, 120, -0.05, 0.7), 2);
    for (const [x, y] of [[44, 117], [60, 124], [96, 124], [112, 117]]) { ell(x, y, 4, 3, K, 0); ell(x - 1, y - 1, 2, 1.5, W, 0); }
  }
  function drum() {
    const p = [];
    for (let y = 58; y <= 115; y += 3) p.push([78 - (24 + Math.pow(Math.abs(y - 87) / 29, 2) * 11), y]);
    for (let y = 115; y >= 58; y -= 3) p.push([78 + (24 + Math.pow(Math.abs(y - 87) / 29, 2) * 11), y]);
    poly(p, (x, y) => {
      const u = (x - 78) / 32;
      if (u > -0.5 && u < -0.36) return W;
      if (u > 0.82 && u < 0.9) return 0.2;
      return clamp(Math.abs(u + 0.42) * 0.75);
    }, 2);
  }
  function art(f, t) {
    layer("deck", deck);
    layer("drum", drum);
    const run = f % 12;
    // 巻き付いたロープ
    for (let k = 3; k >= 0; k--) {
      const y = 70 + k * 10;
      const p = [];
      for (let i = 0; i <= 16; i++) { const u = i / 8 - 1; p.push([78 + u * 29, y + (1 - u * u) * 7]); }
      tube(p, 9, (x, yy) => {
        if (((x + (yy - y) * 1 - run * 1 + k * 3) % 6 + 6) % 6 < 1) return K;
        return clamp((x - 68) / 52) * 0.6;
      }, 2);
    }
    const rope = q => {
      const p = spline(q, 14);
      tube(p, 8, W, 2);
      let d = 0;
      for (let i = 1; i < p.length; i++) {
        d += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        const m = ((d - f) % 8 + 8) % 8;
        if (m < 1.6) path([[p[i][0] - 2, p[i][1] - 2], [p[i][0] + 2, p[i][1] + 2]], K);
      }
    };
    rope([[50, 73], [30, 66], [15, 57]]);
    rope([[106, 101], [126, 114], [134, 128], [146, 130]].map(q => [Math.min(q[0], 139), q[1]]));
    // 天板
    ell(78, 62, 33, 11, cylX(45, 111, 0, 0.9), 2);
    ell(78, 59, 26, 8, cylX(52, 104, -0.1, 0.6), 2);
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + t; ell(78 + Math.cos(a) * 21, 59 + Math.sin(a) * 6, 1.5, 1, K, 0); }
    // 軸とハンドル
    const ex = 78 + Math.cos(t + 0.5) * 48, ey = 44 + Math.sin(t + 0.5) * 9;
    const back = Math.sin(t + 0.5) < 0;
    const handle = () => {
      tube([[78, 44], [ex, ey]], 10, cylY(ey - 8, ey + 14, -0.05, 0.6), 2);
      path([[78, 41], [ex, ey - 3]], W, 2);
      rect(Math.round(ex) - 7, Math.round(ey) - 18, 14, 17, cylX(ex - 7, ex + 7, 0.3, 1), 2);
      for (let y = 13; y >= 5; y -= 4) path([[ex - 6, ey - y], [ex + 6, ey - y]], W);
      ell(ex, ey - 18, 8, 4, ball(ex - 2, ey - 20, 10, 6, 0, 0.6), 2);
      ell(ex, ey, 4, 3, W, 2);
    };
    rect(70, 44, 17, 16, cylX(70, 87, 0, 0.85), 2);
    handle();
    ell(78, 43, 10, 6, ball(75, 41, 13, 9, -0.1, 0.8), 2);
    ell(78, 42, 3, 2, K, 0);
    // 回転の勢い線
    for (let k = 1; k <= 3; k++) {
      const a = t + 0.5 - k * 0.2;
      const x = 78 + Math.cos(a) * 62, y = 24 + Math.sin(a) * 14;
      const b = a - 0.12;
      path([[x, y], [78 + Math.cos(b) * 62, 24 + Math.sin(b) * 14]], K, k < 3 ? 2 : 1);
    }
    twinkle(f, 5, 58, 98, 8);
    twinkle(f, 29, 102, 63, 7);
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
return sailing_winch_crank_mono;
},
function(){
const peruvian_chullo_hat_mono = (() => {
  // アルパカ柄と耳紐のアンデス編み帽　1bit 12fps 48コマ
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

  // アルパカ柄の編み帽。耳当てと房飾りが揺れる
  const LLAMA = [".#.#.......", ".###.......", "####.......", "..##.......", "..########.", "..#########", "..########.", "..#.#..#.#."];
  function pom(x, y, r, lo, hi, n) {
    const p = [];
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * TAU, d = r + (k % 2 ? 2.5 : -0.5) + rnd(n + k) * 1.5;
      p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    poly(p, ball(x, y, r + 3, r + 3, lo, hi), 2);
    for (let i = 0; i < r * 3; i++) {
      const a = rnd(n + i * 3) * TAU, d = Math.sqrt(rnd(n + i * 7)) * (r - 2);
      const px_ = x + Math.cos(a) * d, py_ = y + Math.sin(a) * d;
      path([[px_, py_], [px_ + Math.cos(a) * 2.5, py_ + Math.sin(a) * 2.5]], px_ + py_ < x + y ? W : K);
    }
  }
  function dome(tip) {
    const shape = spline([[24, 90], [25, 66], [36, 46], [56, 34], [78 + tip, 26], [100, 34], [120, 46], [131, 66], [132, 90], [106, 97], [78, 100], [50, 97], [24, 90]], 7);
    poly(shape, (x, y) => {
      const u = (x - 78) / 54, v = y - u * u * -1 * 0 - (1 - u * u) * 9 + 9;
      const sh = clamp((u + 0.1) * 0.5);
      if (v < 44) return ((x + y) % 6 === 0 || (x - y + 600) % 6 === 0 ? K : sh);
      if (v < 46) return K;
      if (v < 55) { const z = Math.abs(((x + 600) % 14) - 7); return v - 47 < z ? 0.9 : sh * 0.4; }
      if (v < 57) return K;
      if (v < 74) return sh * 0.12;
      if (v < 76) return K;
      if (v < 84) { const d = Math.abs(((x + 600) % 12) - 6) + Math.abs(v - 80); return d < 2 ? K : d < 4 ? W : 0.72; }
      if (v < 86) return K;
      return ((x >> 1) % 2 ? 0.5 + sh * 0.3 : W);
    }, 3);
    // アルパカ
    for (const [ax, dir] of [[35, 1], [67, 1], [99, -1]]) {
      const u = (ax + 11 - 78) / 54, ay = 57 + Math.round((1 - u * u) * 9) - 9;
      for (let j = 0; j < 8; j++) for (let i = 0; i < 11; i++) if (LLAMA[j][dir > 0 ? i : 10 - i] === "#") {
        for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) px(ax + i * 2 + a, ay + j * 2 + b, K);
      }
      px(ax + (dir > 0 ? 4 : 17), ay + 3, W);
      // 鞍の模様
      for (let i = 0; i < 3; i++) px(ax + (dir > 0 ? 9 : 8) + i * 3, ay + 11, W);
    }
    // 編み目
    for (let y = 34; y < 96; y += 4) for (let x = 30; x < 128; x += 5) {
      const i = y * S + x;
      if ((y < 48 || y > 92) && g[i] === 2 && g[i + 3] === 2 && g[i + S * 2] === 2) { px(x, y, K); px(x + 1, y + 1, K); px(x + 2, y, K); }
    }
  }
  function art(f, t) {
    const sw = Math.sin(t * 2), tip = Math.round(sw * 4);
    for (const s of [-1, 1]) {
      const sx = 78 + s * 42, ex = sx + Math.sin(t * 2 + s) * 7 + s * 7;
      const cord = spline([[sx, 108], [sx + s * 2 + (ex - sx) * 0.3, 120], [ex, 130]], 10);
      tube(cord, 5, (x, y) => ((x + y) % 5 < 2 ? K : W), 2);
      pom(ex, 133, 8, -0.05, 0.75, s < 0 ? 3 : 41);
    }
    for (const s of [-1, 1]) {
      const flap = Math.sin(t * 2 + s * 1.2) * 3;
      const X = v => 78 + s * v;
      poly(spline([[X(52), 84], [X(22), 92], [X(30) + flap * 0.4, 108], [X(42) + flap, 118], [X(52) + flap * 0.5, 104], [X(55), 88]], 6), (x, y) => {
        const d = Math.abs(x - X(42) - flap * 0.4) + Math.abs(y - 100);
        return d < 4 ? K : d < 7 ? W : d < 10 ? 0.75 : d < 12 ? W : 0.3;
      }, 3);
    }
    dome(tip);
    // 縁の段々
    const brim = spline([[24, 90], [50, 97], [78, 100], [106, 97], [132, 90]], 10);
    tube(brim, 8, (x, y) => (((x + 600) % 10) < 5 ? 0.85 : 0.1), 2);
    path(brim.map(q => [q[0], q[1] - 1]), W);
    pom(78 + tip * 1.7, 22, 10, -0.1, 0.8, 90);
    twinkle(f, 10, 28, 36, 6);
    twinkle(f, 34, 128, 34, 6);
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
return peruvian_chullo_hat_mono;
},
function(){
const french_diabolo_menthe_mono = (() => {
  // 鮮やかな翡翠色のミント炭酸ガラス杯　1bit 12fps 48コマ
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

  // 細長いグラスのミントソーダ
  const wall = y => 34 - (y - 34) * 0.085;
  function coaster() {
    ell(78, 135, 46, 9, 0.75, 2);
    ell(78, 132, 46, 9, hatch(4, 1, 1, K, W), 2);
    ell(78, 132, 36, 6, 0.1, 1);
  }
  function glass() {
    const p = [];
    for (let y = 34; y <= 130; y += 6) p.push([78 - wall(y), y]);
    for (let y = 130; y >= 34; y -= 6) p.push([78 + wall(y), y]);
    poly(p.concat([]), (x, y) => (y < 50 ? 0.03 : 0.05), 3);
    ell(78, 131, wall(130), 6, 0.15, 2);
  }
  function art(f, t) {
    layer("coaster", coaster);
    // ストロー(後ろ側)
    tube([[86, 92], [105.5, 16]], 10, W, 2);
    layer("glass", glass);
    const level = x => 50 + Math.round(Math.sin(x * 0.17 + t * 2) * 1.6);
    for (let y = 46; y <= 123; y++) {
      const w = wall(y) - 4;
      for (let x = Math.round(78 - w); x <= Math.round(78 + w); x++) {
        const lv = level(x);
        if (y < lv || (y > 119 && Math.abs(x - 78) > w - (y - 119) * 2.5)) continue;
        const u = (x - 78) / w;
        let d = u < -0.72 ? 0.42 : u < -0.45 ? 0.2 : u < 0.25 ? 0.5 : u < 0.62 ? 0.66 : 0.88;
        d += clamp((y - 96) / 30) * 0.18;
        px(x, y, y < lv + 2 ? K : y < lv + 5 ? 0.1 : d);
      }
    }
    seg(78 - wall(46) + 4, 46, 78 + wall(46) - 4, 46, 0.5);
    // 液中のストロー
    for (let y = 56; y < 108; y++) {
      const x = 86 + (92 - y) * 0.256;
      px(x - 5, y, K); px(x + 5, y, K); if (y % 2) { px(x - 3, y, W); px(x + 2, y, W); }
    }
    // 氷
    for (const [ix, iy, ph, a] of [[66, 62, 0, 0.25], [92, 76, 2, -0.35], [68, 94, 4, -0.15]]) {
      const y = iy + Math.sin(t * 2 + ph) * 2.5, c = Math.cos(a), s = Math.sin(a);
      const Q = (u, v) => [ix + u * c - v * s, y + u * s + v * c];
      poly([Q(-11, -9), Q(7, -11), Q(11, -6), Q(11, 9), Q(-7, 11), Q(-11, 6)], 0.22, 2);
      poly([Q(-10, -8), Q(6, -10), Q(10, -6), Q(-6, -4)], W, 0);
      path([Q(-6, -4), Q(-6, 9)], K); path([Q(-6, -4), Q(10, -6)], K);
      path([Q(-3, -1), Q(-3, 5)], W, 2); path([Q(2, 7), Q(8, 6)], W);
    }
    // 立ち昇る気泡
    for (let i = 0; i < 26; i++) {
      const speed = 1 + (i % 2);
      const y = 116 - ((f * speed * 1.25 + rnd(i) * 60) % 60);
      const x = 78 + (rnd(i + 7) - 0.5) * (wall(y) - 8) * 1.8 + Math.sin(y * 0.25 + i) * 2;
      if (i % 5 === 0) { bead(x, y, 3, 1); px(x + 1, y + 1, K); }
      else if (i % 2) bead(x, y, 1.5, 1);
      else { px(x, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x + 1, y - 1, W); }
    }
    // ガラスの反射と口
    for (let y = 42; y <= 122; y++) { const x = 78 - wall(y) + 7; if (y < 100 || y > 106) { px(x, y, W); px(x + 1, y, W); } if (y > 52 && y < 80) px(x + 4, y, W); }
    ell(78, 34, wall(34) + 1, 6, W, 2);
    ell(78, 34, wall(34) - 4, 3, 0.12, 1);
    tube([[101, 34], [105.5, 16]], 10, W, 2);
    for (let y = 18; y < 36; y += 7) path([[106 - (y - 14) * 0.256 - 4, y + 3], [106 - (y - 14) * 0.256 + 4, y]], K, 2);
    // ミントの葉
    const leaf = (x, y, dx, dy) => {
      const nx = -dy * 0.42, ny = dx * 0.42;
      poly(spline([[x, y], [x + dx * 0.45 + nx, y + dy * 0.45 + ny], [x + dx, y + dy], [x + dx * 0.55 - nx, y + dy * 0.55 - ny], [x, y]], 6), ball(x + dx / 2, y + dy / 2, 17, 15, 0.38, 1), 2);
      path([[x, y], [x + dx * 0.8, y + dy * 0.8]], W);
      for (let k = 0.3; k < 0.7; k += 0.2) path([[x + dx * k, y + dy * k], [x + dx * (k + 0.14) + nx * 0.6, y + dy * (k + 0.14) + ny * 0.6]], W);
    };
    leaf(52, 36, -28, -10); leaf(54, 34, -4, -26); leaf(54, 36, 20, -14);
    // 水滴
    for (const [x, y, k] of [[54, 70, 0], [101, 62, 12], [60, 110, 24], [98, 104, 36]]) {
      const d = ((f + k) % 48) / 48;
      const yy = y + (d > 0.6 ? (d - 0.6) * 30 : 0);
      ell(x, yy, 2, 3, W, 1); px(x + 1, yy + 2, K);
    }
    twinkle(f, 6, 118, 44, 8);
    twinkle(f, 30, 38, 80, 8);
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
return french_diabolo_menthe_mono;
},
function(){
const wooden_castanet_frog_mono = (() => {
  // 指で挟むと口が鳴る緑の木製カエル　1bit 12fps 48コマ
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

  // ぱくぱく開く木彫りカエル
  const SEQ = [20, 20, 18, 14, 8, 2, 0, 0, 5, 11, 16, 20, 20, 20, 20, 20];
  const grain = base => (x, y) => {
    const v = Math.sin((y + Math.sin(x * 0.055) * 9) * 0.62);
    return v > 0.94 ? clamp(base(x, y) + 0.45) : base(x, y);
  };
  function art(f, t) {
    const open = SEQ[f % 16];
    const up = 78 - open * 0.7, low = 88 + open * 0.55;
    // 口の中
    poly([[20, up - 2], [136, up - 2], [127, (up + low) / 2], [138, low + 3], [18, low + 3], [29, (up + low) / 2]], (x, y) => (y < up + 6 ? K : 0.86), 2);
    if (open > 6) {
      ell(78, low - 2, 27, 8, ball(74, low - 7, 34, 14, 0.05, 0.6), 2);
      path([[78, low - 7], [78, low]], K, 2);
    }
    // 下あご
    const jaw = spline([[14, low], [40, low + 3], [78, low + 5], [116, low + 3], [142, low], [134, low + 24], [112, low + 40], [78, low + 45], [44, low + 40], [22, low + 24], [14, low]], 8);
    poly(jaw, grain(ball(78, low + 4, 74, 46, 0.2, 0.95)), 3);
    path(spline([[22, low + 8], [42, low + 12], [78, low + 14], [114, low + 12], [134, low + 8]], 8), K, 3);
    path(spline([[24, low + 11], [44, low + 15], [78, low + 17], [112, low + 15], [132, low + 11]], 8), W, 1);
    ell(78, low + 30, 29, 10, grain(ball(70, low + 26, 36, 16, -0.15, 0.3)), 2);
    // 上の頭と目玉の台
    for (const s of [-1, 1]) ell(78 + s * 34, up - 30, 22, 22, grain(ball(78 + s * 34, up - 30, 24, 24, 0.1, 0.9)), 3);
    const head = spline([[14, up], [20, up - 20], [44, up - 34], [78, up - 28], [112, up - 34], [136, up - 20], [142, up], [112, up + 5], [78, up + 7], [44, up + 5], [14, up]], 8);
    poly(head, grain(ball(70, up - 16, 78, 34, 0.1, 0.8)), 3);
    path(spline([[24, up - 16], [38, up - 24], [56, up - 25]], 8), W, 2);
    for (const s of [-1, 1]) {
      const x = 78 + s * 34, y = up - 33;
      ell(x, y, 13, 13, W, 2);
      if (open === 0) {
        path([[x - 8, y + 2], [x, y - 4], [x + 8, y + 2]], K, 3);
      } else {
        ell(x - s * 2, y + 2, 7, 8, K, 0);
        ell(x - s * 2 - 3, y - 2, 2.5, 2.5, W, 0);
        px(x - s * 2 + 3, y + 6, W); px(x - s * 2 + 2, y + 6, W);
      }
      ell(78 + s * 45, up - 7, 9, 4, hatch(3, 1, 1), 0);
      ell(78 + s * 8, up - 14, 2, 2.5, K, 0);
    }
    for (const [x, y, r] of [[66, -22, 4], [90, -23, 3], [78, -8, 2.5], [30, -4, 3], [126, -5, 2.5]]) { ell(x, up + y, r, r, 0.75, 1); px(x - 1, up + y - 1, W); }
    // 指かけの紐輪
    tube(spline([[68, up - 27], [70, up - 38 + Math.sin(t * 4) * 2], [78, up - 43], [86, up - 38 - Math.sin(t * 4) * 2], [88, up - 27]], 8), 4, hatch(4, 1, 1, K, W, 2), 2);
    // ぱちんの音線
    const k = f % 16;
    if (k >= 5 && k <= 10) {
      const d = (k - 5) * 0.6;
      for (const s of [-1, 1]) {
        tube([[78 + s * (55 + d), 30 - d], [78 + s * (60 + d), 23 - d]], 3, K, 1);
        tube([[78 + s * (59 + d), 42], [78 + s * (63 + d), 39]], 3, K, 1);
      }
    }
    if (open === 20) twinkle(f, 30, 120, 34, 7);
    twinkle(f, 2, 26, 34, 6);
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
return wooden_castanet_frog_mono;
},
function(){
const silver_filigree_butterfly_mono = (() => {
  // 細い銀線を透かし編みにした蝶飾り　1bit 12fps 48コマ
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

  // 銀線を渦巻きに編んだ四枚翅のブローチ
  function spiral(cx, cy, r, turns, dir, start) {
    const p = [];
    for (let i = 0; i <= 44; i++) {
      const u = i / 44, a = start + dir * u * turns * TAU, d = r * (1 - u * 0.78);
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  const UPPER = spline([[82, 68], [94, 40], [114, 20], [138, 16], [145, 34], [134, 60], [112, 76], [82, 78]], 10);
  const LOWER = spline([[82, 82], [106, 82], [128, 96], [128, 118], [114, 137], [96, 120], [82, 92]], 10);
  const CURLS = [[121, 37, 16, 1.7, 1, 2.4], [105, 59, 10, 1.5, -1, 2], [97, 41, 6, 1.3, 1, 0], [134, 25, 5, 1.2, -1, 1], [111, 103, 15, 1.7, -1, -2.4], [101, 89, 5, 1.3, 1, 3], [116, 124, 6, 1.3, 1, -1]];
  const RIBS = [[[84, 68], [104, 46], [130, 22]], [[84, 74], [112, 70], [134, 52]], [[84, 84], [104, 94], [122, 92]], [[84, 90], [96, 108], [112, 133]]];
  const BEADS = [[138, 16], [145, 34], [134, 60], [114, 20], [128, 96], [128, 118], [114, 137]];
  function art(f, t) {
    const sq = 1 - 0.13 * (0.5 - 0.5 * Math.cos(t * 4));
    for (const s of [-1, 1]) {
      const M = q => [78 + s * (q[0] - 78) * sq * 0.93, q[1]];
      const wing = p => p.map(M);
      // 翅の透かし地
      poly(wing(UPPER), (x, y) => (((x + y) % 8 === 0 || (x - y + 800) % 8 === 0) ? K : null), 0);
      poly(wing(LOWER), (x, y) => (((x + y) % 8 === 0 || (x - y + 800) % 8 === 0) ? K : null), 0);
      for (const r of RIBS) tube(wing(spline(r, 8)), 2, W, 2);
      for (const [x, y, r, n, d, a] of CURLS) tube(wing(spiral(x, y, r, n, d, a)), 2, W, 2);
      tube(wing(UPPER), 4, W, 2);
      tube(wing(LOWER), 4, W, 2);
      for (const q of BEADS) {
        const [x, y] = M(q);
        ell(x, y, 3.5, 3.5, ball(x, y, 4, 4, -0.2, 0.9), 2);
      }
      for (const q of [[121, 37], [111, 103], [105, 59]]) {
        const [x, y] = M(q);
        ell(x, y, 3.5, 3.5, ball(x, y, 4, 4, 0.35, 1.1), 2); px(x - 1, y - 1, W);
      }
      // 触角
      const a = Math.sin(t * 2 + s) * 2;
      const ant = spline([[78 + s * 2, 50], [78 + s * 10, 30], [78 + s * 22 + a, 20], [78 + s * 30 + a, 24], [78 + s * 26 + a, 31], [78 + s * 21 + a, 27]], 8);
      tube(ant, 2, W, 2);
      // きらりと走る照り
      const i = (f * 3 + (s > 0 ? 0 : 36)) % UPPER.length;
      const q = M(UPPER[i]);
      spark(q[0], q[1], 5);
    }
    // 胴体
    ell(78, 55, 7, 7, ball(76, 53, 9, 9, -0.2, 0.9), 2);
    ell(75, 53, 2, 2, K, 0); ell(81, 53, 2, 2, K, 0);
    ell(78, 101, 6, 23, cylX(72, 84, -0.1, 0.9), 2);
    for (let y = 98; y <= 118; y += 6) path(spline([[73, y], [78, y + 2], [83, y]], 4), K);
    ell(78, 75, 12, 18, ball(74, 68, 18, 24, -0.1, 0.8), 2);
    // 中央の石
    ell(78, 76, 8, 13, W, 2);
    const facet = [[78, 64], [85, 72], [85, 81], [78, 88], [71, 81], [71, 72]];
    for (let k = 0; k < 6; k++) {
      const d = [0.3, 0.55, 0.85, 1, 0.75, 0.45][(k + Math.floor(f / 8)) % 6];
      poly([facet[k], facet[(k + 1) % 6], [78, 76]], d, 0);
      path([[78, 76], facet[k]], K);
    }
    poly([[75, 71], [80, 70], [82, 74], [77, 78], [74, 75]], 0.3, 1);
    ell(75, 72, 2, 2, W, 0);
    twinkle(f, 4, 81, 69, 10);
    twinkle(f, 26, 20, 122, 7);
    twinkle(f, 38, 140, 136, 6);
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
return silver_filigree_butterfly_mono;
},
function(){
const raw_terracotta_grog_bowl_mono = (() => {
  // 陶土に混ぜる橙の細粒シャモット鉢　1bit 12fps 48コマ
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

  // 素焼き鉢に山盛りのシャモット粒
  function chip(x, y, r, n, lit) {
    const p = [], k = 5 + (n % 2);
    for (let i = 0; i < k; i++) {
      const a = i / k * TAU + rnd(n) * TAU, d = r * (0.75 + rnd(n * 7 + i) * 0.6);
      p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    const base = clamp(0.7 - lit * 0.55 + (rnd(n + 3) - 0.5) * 0.3, 0.02, 0.9);
    poly(p, base, 1);
    poly([p[0], p[1], [x, y]], clamp(base + 0.28), 0);
    poly([p[2], p[3], [x, y]], clamp(base - 0.3), 0);
    if (r > 3) { px(x - 1, y - 2, W); px(x - 2, y - 1, W); }
  }
  const HEAP = spline([[22, 90], [34, 72], [52, 48], [70, 34], [82, 33], [96, 46], [116, 70], [134, 90], [110, 100], [78, 103], [46, 100], [22, 90]], 8);
  function bowl() {
    ell(78, 138, 48, 6, 0.6, 0);
    ell(78, 90, 66, 19, ball(78, 96, 80, 30, 0.05, 0.6), 2);
    ell(78, 91, 57, 14, 0.82, 1);
    poly(HEAP, 0.72, 2);
    for (let i = 0; i < 230; i++) {
      const y = 36 + Math.floor(i / 230 * 64);
      const half = y < 80 ? 8 + (y - 34) * 1.0 : 55 - (y - 80) * 0.7;
      const x = 78 + (rnd(i) * 2 - 1) * Math.max(3, half - 3) + (y < 60 ? -1 : 0);
      chip(x, y + rnd(i + 500) * 3, 2.4 + rnd(i + 30) * 2.2, i + 1, clamp(0.6 - (x - 78) / 85 - (y - 66) / 130));
    }
    const wall = spline([[12, 90], [18, 110], [34, 127], [52, 133], [78, 135], [104, 133], [122, 127], [138, 110], [144, 90]], 8).concat(spline([[144, 90], [124, 103], [78, 109], [32, 103], [12, 90]], 8));
    poly(wall, (x, y) => clamp(cylX(12, 144, 0.04, 0.92)(x) + ((x * 13 + y * 7) % 31 === 0 ? 0.5 : 0)), 2);
    rect(52, 133, 53, 7, cylX(52, 104, 0.3, 0.95), 2);
    path(spline([[13, 91], [32, 103], [78, 109], [124, 103], [143, 91]], 8), W, 3);
    path(spline([[14, 95], [33, 107], [78, 113], [123, 107], [142, 95]], 8), K, 1);
    path(spline([[22, 112], [46, 122], [78, 124], [110, 122], [134, 112]], 8), K, 2);
    path(spline([[22, 114], [46, 124], [78, 126], [110, 124], [134, 114]], 8), W, 1);
    for (let x = 34; x < 124; x += 11) {
      const y = 116 + Math.round((1 - ((x - 78) / 52) ** 2) * 3);
      path([[x - 3, y - 1], [x, y + 3], [x + 3, y - 1]], K, 2);
    }
  }
  function art(f, t) {
    layer("bowl", bowl);
    // こぼれ落ちる粒
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 24;
      if (p >= 1) continue;
      const s = i % 2 ? -1 : 1;
      const x = 78 + s * (9 + p * 54), y = 36 + i * 3 + p * p * 34 - Math.sin(p * Math.PI) * 14;
      chip(x, y, 3.6, i * 11 + 5, 0.6);
    }
    for (const [x, y, n] of [[14, 136, 4], [26, 142, 9], [132, 138, 15], [144, 130, 22], [38, 141, 31]]) chip(x, y, 3.6, n, 0.5);
    [[70, 47], [92, 62], [52, 72], [108, 82], [74, 84], [64, 58]].forEach(([x, y], i) => twinkle(f, i * 8, x, y, i < 2 ? 9 : 7));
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
return raw_terracotta_grog_bowl_mono;
},
function(){
const baroque_theorbo_lute_mono = (() => {
  // 長い二重糸倉を持つバロック弦楽器　1bit 12fps 48コマ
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

  // 縞の丸胴と長い棹、二段の糸倉を持つテオルボ
  const U = [0.6, -0.8], O = [46, 111], Z = 0.92;
  const P = (a, b) => [O[0] + (a * U[0] - b * U[1]) * Z, O[1] + (a * U[1] + b * U[0]) * Z];
  const Q = arr => arr.map(([a, b]) => P(a, b));
  const A = (x, y) => ((x - O[0]) * U[0] + (y - O[1]) * U[1]) / Z;
  const B = (x, y) => (-(x - O[0]) * U[1] + (y - O[1]) * U[0]) / Z;
  function outline(sc, shift) {
    const p = [];
    for (let i = 0; i < 48; i++) {
      const th = i / 48 * TAU, c = Math.cos(th);
      p.push(P(c * 36 * sc + 3, Math.sin(th) * 29 * sc * (1 - 0.2 * Math.max(0, c)) + shift));
    }
    return p;
  }
  function instrument() {
    // 胴の裏の張り合わせ縞
    poly(outline(1.04, 5), (x, y) => {
      const b = B(x, y), a = A(x, y);
      const k = Math.floor((b + 60 - (a / 16) ** 2 * (b > 0 ? 1 : -1)) / 5);
      return k & 1 ? 0.9 : 0.4;
    }, 3);
    // 表板
    poly(outline(0.9, -2), (x, y) => (Math.abs((B(x, y) + 60) % 4 - 2) < 0.35 ? 0.4 : clamp(0.05 + (B(x, y) - A(x, y)) / 180)), 2);
    path(outline(0.8, -2).concat([outline(0.8, -2)[0]]), K);
    // 響孔のロゼッタ
    const h = P(5, -2);
    ell(h[0], h[1], 11, 11, K, 1);
    ell(h[0], h[1], 9, 9, W, 0);
    ell(h[0], h[1], 8, 8, (x, y) => ((x + y) % 4 < 2 && (x - y + 400) % 4 < 2 ? W : K), 0);
    ell(h[0], h[1], 3, 3, W, 1); px(h[0], h[1], K);
    // 駒
    poly(Q([[-23, -13], [-18, -13], [-18, 9], [-23, 9]]), 0.9, 2);
    // 棹と指板
    poly(Q([[28, -8], [104, -6], [104, 5], [28, 8]]), (x, y) => (B(x, y) < -4 ? 0.4 : B(x, y) < -2 ? W : B(x, y) < 3 ? 0.82 : 1), 2);
    for (let a = 44; a < 100; a += 7) path([P(a, -6), P(a, 6)], W);
    // 一段目の糸倉
    poly(Q([[100, -10], [122, -9], [124, 2], [100, 4]]), 0.72, 2);
    // 延長棹と二段目
    poly(Q([[100, 4], [112, 8], [132, 8], [140, 13], [132, 18], [108, 16], [100, 9]]), 0.72, 2);
    path([P(114, 10), P(131, 10)], W);
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) {
      const a = 104 + i * 5.4, base = d < 0 ? -9 : 2;
      tube([P(a, base), P(a, base + d * 6)], 2, W, 2);
      const k = P(a, base + d * 7.5);
      ell(k[0], k[1], 2.5, 2.5, W, 2);
    }
    for (let i = 0; i < 3; i++) {
      const a = 119 + i * 6;
      tube([P(a, 16), P(a, 22)], 2, W, 2);
      const k = P(a, 23); ell(k[0], k[1], 2.5, 2.5, W, 2);
    }
    const tip = P(140, 13); ell(tip[0], tip[1], 4, 4, ball(tip[0], tip[1], 5, 5, -0.1, 0.9), 2);
  }
  function art(f, t) {
    layer("body", instrument);
    const string = (a0, b0, a1, b1, ph, amp) => {
      const v = Math.sin(t * 8 + ph) * amp;
      const q = spline([P(a0, b0), P((a0 + a1) / 2, (b0 + b1) / 2 + v), P(a1, b1)], 16);
      path(q.map(p => [p[0] + 1, p[1] + 1]), K);
      path(q, W);
    };
    string(-20, -7, 102, -4, 0, 2);
    string(-20, -2, 102, -0.5, 2.1, 2);
    string(-20, 3, 102, 3, 4.2, 1.6);
    string(-20, 7, 124, 13, 1.1, 2.6);
    // 音符
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % 48;
      if (p >= 40) continue;
      const x = 104 + i * 14 + Math.sin(p / 6 + i) * 4, y = 138 - p * 1.1 - i * 5;
      ell(x, y, 4, 3, K, 1, -0.4); tube([[x + 3, y - 1], [x + 3, y - 14]], 2, K, 1);
      tube(spline([[x + 3, y - 14], [x + 8, y - 11], [x + 8, y - 6]], 6), 2, K, 1);
      px(x - 1, y - 1, W);
    }
    const g = (f * 4) % 120 - 20;
    if (g > -18 && g < 96) spark(...P(g, -6), 5);
    twinkle(f, 12, 28, 84, 8);
    twinkle(f, 34, 74, 126, 6);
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
return baroque_theorbo_lute_mono;
},
function(){
const medical_goniometer_ruler_mono = (() => {
  // 関節の角度を測る透明角度計　1bit 12fps 48コマ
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

  // 透明な二本腕と分度円盤の角度計
  const O = [50, 104];
  function arm(a, len, moving) {
    const c = Math.cos(a), s = -Math.sin(a);
    const P = (d, b) => [O[0] + d * c - b * s, O[1] + d * s + b * c];
    const B = (x, y) => -(x - O[0]) * s + (y - O[1]) * c;
    const half = 13;
    const shape = [P(0, -half), P(len, -half)];
    for (let i = 1; i < 10; i++) { const th = -Math.PI / 2 + i / 10 * Math.PI; shape.push(P(len + Math.cos(th) * half, Math.sin(th) * half)); }
    shape.push(P(len, half), P(0, half));
    poly(shape, (x, y) => {
      const b = B(x, y);
      if (b < -9) return W;
      if (b > 7) return moving ? 0.4 : 0.34;
      return ((x - y * 2 + 700) % 29 < 3) ? W : moving ? 0.06 : 0.14;
    }, 2);
    // 目盛り
    for (let d = 30, i = 0; d <= len - 6; d += 4, i++) path([P(d, -half + 1), P(d, i % 5 === 0 ? -1 : i % 1 === 0 ? -6 : -8)], K, i % 5 === 0 ? 2 : 1);
    path([P(22, 4), P(len - 6, 4)], K);
    path([P(22, 6), P(len - 6, 6)], W);
    const e = P(len, 0);
    ell(e[0], e[1], 5, 5, W, 2); ell(e[0], e[1], 2, 2, K, 0); px(e[0] - 1, e[1] - 1, W);
  }
  function protractor() {
    ell(O[0], O[1], 35, 35, ball(O[0] - 8, O[1] - 8, 54, 54, -0.05, 0.55), 3);
    ell(O[0], O[1], 24, 24, ball(O[0] - 6, O[1] - 6, 36, 36, -0.1, 0.25), 1);
    for (let k = 0; k < 72; k++) {
      const a = k / 72 * TAU, r = k % 6 === 0 ? 25 : k % 3 === 0 ? 28 : 30;
      path([[O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r], [O[0] + Math.cos(a) * 33, O[1] + Math.sin(a) * 33]], K, k % 18 === 0 ? 2 : 1);
    }
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; ell(O[0] + Math.cos(a) * 19, O[1] + Math.sin(a) * 19, 2, 2, K, 0); }
  }
  function art(f, t) {
    const u = ease(0.5 - 0.5 * Math.cos(t));
    const ang = (24 + 70 * u) * Math.PI / 180;
    // 開き角の弧
    for (let a = 0.13; a < ang - 0.1; a += 0.13) ell(O[0] + Math.cos(a) * 62, O[1] - Math.sin(a) * 62, 2.5, 2.5, W, 2);
    layer("fixed", () => arm(0, 78, false));
    layer("disc", protractor);
    arm(ang, 80, true);
    const c = Math.cos(ang), s = -Math.sin(ang);
    path([[O[0] + c * 12, O[1] + s * 12], [O[0] + c * 72, O[1] + s * 72]], K, 2);
    ell(O[0], O[1], 11, 11, ball(O[0], O[1], 11, 11, -0.05, 1.1), 2);
    ell(O[0], O[1], 5, 5, W, 1);
    path([[O[0] - 3, O[1]], [O[0] + 3, O[1]]], K, 2); path([[O[0], O[1] - 3], [O[0], O[1] + 3]], K, 2);
    path([[O[0] - 8, O[1] - 3], [O[0] - 4, O[1] - 7]], W, 2);
    twinkle(f, 22, 124, 30, 8);
    twinkle(f, 46, 28, 80, 7);
    twinkle(f, 8, 116, 136, 5);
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
return medical_goniometer_ruler_mono;
},
function(){
const cobra_flared_hood_mono = (() => {
  // 眼鏡模様が浮かぶコブラの首襟　1bit 12fps 48コマ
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

  // 首襟を広げたコブラの背。眼鏡模様ととぐろ
  const scales = (base, x, y) => {
    const row = Math.floor(y / 5), sx = (x + (row & 1) * 3 + 600) % 6, sy = y - row * 5;
    const edge = (sy === 4 && sx >= 1 && sx <= 4) || (sy === 3 && (sx === 0 || sx === 5));
    return edge ? clamp(base + 0.55) : sy === 1 && sx === 3 ? clamp(base - 0.3) : base;
  };
  function coilBase() {
    tube(spline([[104, 130], [132, 136], [141, 122], [134, 108], [126, 112]], 10), 11, (x, y) => scales(0.4, x, y), 2, 3);
    ell(76, 130, 55, 15, (x, y) => scales(ball(66, 122, 66, 26, 0.12, 0.85)(x, y), x, y), 2);
    path(spline([[26, 130], [48, 138], [76, 140], [108, 137], [124, 130]], 8), K, 3);
    ell(78, 119, 38, 11, (x, y) => scales(ball(68, 112, 48, 20, 0.08, 0.8)(x, y), x, y), 2);
    for (let x = 48; x <= 108; x += 8) path(spline([[x - 3, 140], [x, 143], [x + 3, 140]], 4), K);
  }
  function art(f, t) {
    const fl = 0.5 - 0.5 * Math.cos(t * 2);
    const w = 44 + fl * 14, dy = Math.round(-fl * 3);
    layer("coil", coilBase);
    const top = 40 + dy;
    const half = [[13, -3], [27, 8], [w - 7, 18], [w, 34], [w - 5, 49], [w - 20, 64], [20, 74], [17, 84]];
    const R = half.map(([x, y]) => [78 + x, top + y]), L = half.map(([x, y]) => [78 - x, top + y]).reverse();
    const hood = spline(R, 8).concat(spline(L, 8));
    poly(hood, (x, y) => {
      const u = (x - 78) / w, k = y - top;
      const mid = Math.abs(x - 78);
      let d = clamp(0.3 + u * 0.34 + (Math.abs(u) > 0.82 ? 0.25 : 0));
      if (mid < 9) d = clamp(d - 0.15);
      return scales(d, x - 78 + Math.round(u * u * k * 0.3), k);
    }, 3);
    // 襟の肋のすじ
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      path(spline([[78 + s * 10, top + 8 + k * 14], [78 + s * w * 0.55, top + 11 + k * 13], [78 + s * (w - 5 - k * k * 2), top + 22 + k * 11]], 8), k % 2 ? 0.7 : K);
    }
    path(spline([[78, top + 56], [78, top + 82]], 6), K);
    for (let y = top + 60; y < top + 84; y += 6) path([[68, y], [78, y + 2], [88, y]], K);
    // 眼鏡模様
    const sx = 16 + fl * 5, my = top + 34;
    for (const s of [-1, 1]) ell(78 + s * sx, my, 13, 15, K, 1);
    const bridge = spline([[78 - sx, my + 11], [70, my + 22], [78, my + 25], [86, my + 22], [78 + sx, my + 11]], 8);
    tube(bridge, 10, K, 0);
    for (const s of [-1, 1]) ell(78 + s * sx, my, 11, 13, W, 0);
    tube(bridge, 6, W, 0);
    tube(bridge, 2, K, 0);
    for (const s of [-1, 1]) {
      ell(78 + s * sx, my, 7, 9, K, 0);
      ell(78 + s * sx, my + 1, 3.5, 4.5, (x, y) => ball(78 + s * sx - 2, my - 2, 8, 9, 0, 0.6)(x, y), 0);
      px(78 + s * sx - 2, my - 2, W); px(78 + s * sx - 1, my - 2, W);
    }
    // 頭と舌
    const hy = 34 + dy;
    const head = spline([[78, hy - 16], [91, hy - 13], [101, hy - 3], [96, hy + 6], [87, hy + 16], [78, hy + 20], [69, hy + 16], [60, hy + 6], [55, hy - 3], [65, hy - 13], [78, hy - 16]], 8);
    poly(head, (x, y) => scales(ball(76, hy - 4, 26, 26, 0.0, 0.85)(x, y), x, y), 3);
    // 頭の大鱗
    path([[78, hy - 15], [78, hy - 6], [70, hy + 1], [72, hy + 10], [78, hy + 13], [84, hy + 10], [86, hy + 1], [78, hy - 6]], K);
    path([[65, hy - 11], [78, hy - 6], [91, hy - 11]], K);
    for (const s of [-1, 1]) {
      const ex = 78 + s * 14;
      ell(ex, hy - 1, 6, 4.5, W, 2, s * -0.45);
      ell(ex - s, hy - 1, 1.5, 3.5, K, 0);
      px(ex - 2, hy - 3, W);
      path([[78 + s * 6, hy - 9], [78 + s * 15, hy - 7], [78 + s * 22, hy - 4]], K, 3);
      ell(78 + s * 4, hy + 15, 1, 1, K, 0);
    }
    path(spline([[66, hy + 10], [72, hy + 15], [78, hy + 16], [84, hy + 15], [90, hy + 10]], 6), K, 2);
    if (f % 24 < 8) {
      const n = [3, 6, 9, 11, 11, 8, 5, 2][f % 24], y0 = hy + 20, y1 = y0 + n;
      const fork = [[[78, y0], [78, y1]], [[78, y1], [73, y1 + 5]], [[78, y1], [83, y1 + 5]]];
      for (const q of fork) tube(q, 5, W, 1);
      for (const q of fork) tube(q, 2, K, 0);
    }
    twinkle(f, 14, 130, 30, 8);
    twinkle(f, 38, 24, 40, 8);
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
return cobra_flared_hood_mono;
}
]);
