window.pixelBatch("9841-mono",[
function(){
const veh_excavator_yellow_mono = (() => {
  // 黄色いショベルカー　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  function wheel(x, r) {
    ell(x, 119, r, r, W, 0);
    ell(x, 119, r - 2, r - 2, tone(0.6), 1);
    ell(x, 119, 2, 2, W, 1);
  }
  function undercarriage() {
    cap(27, 119, 87, 119, 16, 16, K, 1);
    cap(27, 119, 87, 119, 10, 10, (x, y) => ht(y < 116 ? 0.75 : 0.4, x, y), 0);
    wheel(27, 9); wheel(47, 6); wheel(67, 6); wheel(87, 9);
    poly([[33, 98], [84, 98], [81, 105], [37, 105]], (x, y) => y < 100 ? W : ht(0.75, x, y), 2);
  }
  // 履帯の上を白い歯が流れる
  function lugs(f) {
    const straight = 60, arc = Math.PI * 13, len = 2 * (straight + arc);
    const count = 24, gap = len / count, shift = (f % 8) / 8 * gap;
    for (let i = 0; i < count; i++) {
      let d = i * gap + shift, x, y, nx, ny;
      if (d < straight) { x = 27 + d; y = 106; nx = 0; ny = -1; }
      else if (d < straight + arc) { const t = (d - straight) / 13 - Math.PI / 2; nx = Math.cos(t); ny = Math.sin(t); x = 87 + nx * 13; y = 119 + ny * 13; }
      else if (d < 2 * straight + arc) { x = 87 - (d - straight - arc); y = 132; nx = 0; ny = 1; }
      else { const t = (d - 2 * straight - arc) / 13 + Math.PI / 2; nx = Math.cos(t); ny = Math.sin(t); x = 27 + nx * 13; y = 119 + ny * 13; }
      seg(x - nx * 1.2, y - ny * 1.2, x + nx * 2, y + ny * 2, W, 2);
    }
  }
  function house() {
    // 機関室とカウンターウエイト
    poly([[15, 78], [19, 72], [25, 69], [56, 69], [56, 97], [17, 97], [15, 92]],
      (x, y) => ht(y > 88 ? 0.3 : x < 21 ? 0.22 : y < 72 ? 0 : 0.06, x, y), 2);
    path([[18, 74], [25, 71], [54, 71]], W, 1);
    for (let i = 0; i < 5; i++) seg(24 + i * 5, 76, 24 + i * 5, 85, K, 2);
    path([[17, 88], [55, 88]], K, 1);
    poly([[16, 91], [55, 91], [55, 97], [17, 97]], (x, y) => ((x + y) % 10 < 5 ? K : W), 1);
    // 運転席
    poly([[55, 47], [60, 40], [80, 39], [86, 46], [90, 74], [91, 97], [55, 97]],
      (x, y) => ht(y > 86 ? 0.25 : x > 85 ? 0.35 : 0.04, x, y), 2);
    poly([[59, 46], [63, 43], [78, 43], [82, 48], [85, 72], [59, 72]], (x, y) => {
      const r = (x + y) % 38;
      if (r < 4 || (r > 7 && r < 9)) return W;
      return ht(0.5 + (y - 43) / 90, x, y);
    }, 2);
    seg(70, 43, 70, 72, K, 2);
    seg(71, 44, 71, 71, W, 1);
    path([[59, 77], [86, 77], [87, 95]], K, 1);
    seg(63, 81, 68, 81, K, 2);
    ell(75, 86, 4, 4, W, 1); ell(75, 86, 1, 1, K, 0);
    // 排気管
    poly([[27, 54], [36, 54], [36, 69], [27, 69]], K, 1);
    seg(29, 56, 29, 68, W, 1);
    poly([[25, 51], [38, 51], [38, 55], [25, 55]], tone(0.5), 2);
  }
  function smoke(f) {
    for (let k = 2; k >= 0; k--) {
      const u = ((f + k * 16) % 48) / 48;
      const r = (3 + u * 5) * (u > 0.72 ? (1 - u) / 0.28 : 1);
      if (r < 1.2) continue;
      const x = 31 - u * 12 + Math.sin(u * 7) * 3, y = 47 - u * 24;
      ell(x, y, r, r * 0.9, (X, Y) => ht(X + Y > x + y + r * 0.7 ? 0.35 : 0, X, Y), 2);
    }
  }
  function arm(s) {
    const a1 = (-58 + 8 * s) * Math.PI / 180, a2 = (79 + 6 * s) * Math.PI / 180;
    const P = [84, 91];
    const E = [P[0] + 58 * Math.cos(a1), P[1] + 58 * Math.sin(a1)];
    const Q = [E[0] + 48 * Math.cos(a2), E[1] + 48 * Math.sin(a2)];
    const B = [(P[0] + E[0]) / 2 + Math.sin(a1) * 8, (P[1] + E[1]) / 2 - Math.cos(a1) * 8];
    // 油圧シリンダー
    const H = [(B[0] + E[0]) / 2 + 2, (B[1] + E[1]) / 2 + 9];
    cap(95, 100, H[0], H[1], 3, 3, K, 1);
    seg((95 + H[0]) / 2, (100 + H[1]) / 2, H[0], H[1], W, 2);
    cap(P[0], P[1], B[0], B[1], 6.5, 7, K, 1, 0, W);
    cap(B[0], B[1], E[0], E[1], 7, 5, K, 1);
    path([[P[0] - 2, P[1] - 5], [B[0] - 3, B[1] - 4], [E[0] - 3, E[1] - 3]], W, 1);
    path([[P[0] + 2, P[1] - 2], [B[0] + 1, B[1] + 1], [E[0] - 2, E[1] + 2]], tone(0) ? W : W, 1);
    cap(E[0], E[1], Q[0], Q[1], 5, 3.5, K, 2);
    seg(E[0] - 2, E[1] + 5, Q[0] - 2, Q[1] - 4, W, 1);
    seg(B[0] + 2, B[1] - 10, E[0] + 5, E[1] - 3, K, 3);
    seg(B[0] + 3, B[1] - 10, E[0] + 4, E[1] - 4, W, 1);
    // バケット
    const c = Math.cos(s * 0.24), n = Math.sin(s * 0.24);
    const R = (x, y) => [Q[0] + x * c - y * n, Q[1] + x * n + y * c];
    for (const t of [0.02, 0.3, 0.58]) {
      const x = -12 + t * 27, y = 27 - t * 5;
      poly([R(x, y - 2), R(x + 5, y - 3), R(x - 2, y + 6)], W, 1);
    }
    poly([R(-4, -5), R(8, -3), R(17, 9), R(17, 20), R(11, 24), R(-12, 27), R(-9, 20), R(-2, 15), R(-7, 5)], K, 2);
    path([R(8, 0), R(14, 10), R(14, 19), R(9, 21), R(-7, 23)], W, 1);
    poly([R(-1, 7), R(8, 5), R(11, 11), R(10, 17), R(0, 19), R(3, 14)], tone(0.6), 0);
    for (const p of [P, E, Q]) { ell(p[0], p[1], 2.5, 2.5, W, 1); dot(p[0], p[1], K); }
  }
  function ground() {
    for (const [x, y, r] of [[106, 133, 5], [116, 131, 7], [128, 133, 6], [137, 135, 3], [99, 135, 3]]) {
      ell(x, y, r, r * 0.65, (X, Y) => ht(X + Y * 2 > x + y * 2 ? 0.7 : 0.25, X, Y), 1);
    }
  }
  function scene(f, a) {
    const s = Math.sin(a);
    blit(layer("under", undercarriage));
    lugs(f);
    smoke(f);
    const shake = f % 8 < 4 ? 0 : 1;
    blit(layer("house", house), 0, shake);
    const on = f % 12 < 6;
    ell(70, 36 + shake, 4, 3, on ? W : tone(0.6), 2);
    if (on) { seg(70, 30, 70, 28, K, 2); seg(62, 33, 60, 31, K, 2); seg(78, 33, 80, 31, K, 2); }
    blit(layer("ground", ground));
    arm(s);
    for (let k = 0; k < 4; k++) {
      const u = ((f * 2 + k * 12) % 48) / 48;
      if (s > -0.2) ell(108 + k * 6, 112 + u * 20, 1, 1, K, 0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_excavator_yellow_mono;
},
function(){
const veh_red_motorcycle_mono = (() => {
  // 赤いオートバイ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 赤い車体は濃いめの網点＋白い艶
  const red = (x, y) => ht(clamp(0.5 + (y - 66) / 40) * 0.5 + 0.38, x, y);
  function tire(cx, cy, f, front) {
    const a = f * Math.PI / 24;
    ell(cx, cy, 26, 26, K, 1);
    ell(cx, cy, 22, 22, (x, y) => ((Math.atan2(y - cy, x - cx) + TAU - a) % (Math.PI / 6) < 0.09 ? W : K), 0);
    ell(cx, cy, 18, 18, W, 0);
    ell(cx, cy, 15, 15, (x, y) => ht((x - cx) + (y - cy) > 4 ? 0.85 : 0.62, x, y), 1);
    for (let i = 0; i < 6; i++) {
      const t = a + i * Math.PI / 3;
      seg(cx, cy, cx + Math.cos(t) * 16, cy + Math.sin(t) * 16, W, 2);
    }
    if (front) {
      ell(cx, cy, 10, 10, (x, y) => {
        const dx = x - cx, dy = y - cy, r = dx * dx + dy * dy;
        if (r < 40) return 0;
        return (Math.atan2(dy, dx) + TAU - a) % (Math.PI / 3) < 0.25 ? K : W;
      }, 1);
    }
    ell(cx, cy, 5, 5, W, 1);
    ell(cx, cy, 2, 2, K, 0);
    // タイヤ上面の照り
    const arc = [];
    for (let t = -2.7; t <= -1.9; t += 0.1) arc.push([cx + Math.cos(t) * 24, cy + Math.sin(t) * 24]);
    path(arc, W, 1);
  }
  function fender(cx, cy, t0, t1, r0, r1) {
    const p = [];
    for (let i = 0; i <= 10; i++) { const t = t0 + (t1 - t0) * i / 10; p.push([cx + Math.cos(t) * r1, cy + Math.sin(t) * r1]); }
    for (let i = 10; i >= 0; i--) { const t = t0 + (t1 - t0) * i / 10; p.push([cx + Math.cos(t) * r0, cy + Math.sin(t) * r0]); }
    poly(p, tone(0.72), 2);
    const h = [];
    for (let i = 1; i <= 7; i++) { const t = t0 + (t1 - t0) * i / 10; h.push([cx + Math.cos(t) * (r1 - 1.5), cy + Math.sin(t) * (r1 - 1.5)]); }
    path(h, W, 1);
  }
  function body() {
    // エンジン
    poly([[56, 78], [94, 76], [99, 92], [90, 112], [66, 113], [55, 98]], K, 2);
    for (let y = 80; y <= 93; y += 3) {
      seg(66 - (y - 80) * 0.2, y, 92 + (y - 80) * 0.2, y - 1, W, 1);
    }
    seg(79, 79, 79, 94, K, 3);
    ell(73, 101, 11, 11, (x, y) => ht(clamp((x + y - 168) / 16) * 0.7, x, y), 2);
    ell(73, 101, 6, 6, tone(0.45), 1);
    for (let i = 0; i < 6; i++) dot(73 + Math.cos(i * 1.05) * 8.5, 101 + Math.sin(i * 1.05) * 8.5, K);
    ell(87, 103, 4, 4, W, 1); dot(87, 103, K);
    // サイドカバー
    poly([[46, 77], [62, 77], [60, 92], [50, 89]], red, 2);
    seg(50, 80, 57, 80, W, 2);
    // テールカウル
    poly([[17, 65], [40, 66], [66, 73], [62, 81], [42, 79], [26, 73]], red, 2);
    path([[20, 67], [40, 69], [58, 73]], W, 2);
    ell(17, 69, 3, 3, W, 2); dot(16, 69, K); dot(17, 69, K);
    // シート
    poly([[37, 64], [45, 59], [55, 63], [68, 66], [76, 71], [64, 75], [44, 69]], K, 2);
    path([[42, 63], [46, 61], [55, 65], [68, 68]], W, 1);
    for (let x = 48; x < 66; x += 5) seg(x, 68, x + 2, 72, W, 1);
    // タンク
    poly([[62, 68], [68, 59], [78, 53], [90, 53], [98, 59], [103, 68], [94, 76], [76, 81], [65, 76]], red, 2);
    ell(81, 59, 11, 3, W, 0, -0.12);
    ell(95, 63, 2, 2, W, 0);
    path([[66, 72], [78, 72], [90, 68], [101, 67]], W, 2);
    path([[68, 76], [80, 76], [91, 72]], K, 1);
    ell(84, 54, 4, 2, W, 1);
    // マフラー
    const pipe = bez([91, 87], [112, 112], [82, 117], 12);
    tube(pipe, 3, W);
    tube([[82, 117], [62, 118]], 3, W);
    cap(64, 117, 22, 108, 4.5, 7, (x, y) => {
      const d = y - (108 + (x - 22) * 9 / 42);
      return d < -2 ? W : d > 3 ? ht(0.65, x, y) : ht(0.2, x, y);
    }, 2);
    path([[28, 104], [56, 112]], W, 2);
    ell(19, 107, 2.5, 6, K, 1, 0.2);
    seg(55, 109, 52, 120, K, 2);
    // ステップとスタンド
    seg(60, 104, 52, 104, K, 4); seg(53, 103, 58, 103, W, 1);
    // フロントフォーク
    tube([[100, 58], [118, 106]], 5, W);
    path([[101, 60], [117, 102]], tone(0) ? K : K, 1);
    tube([[94, 60], [110, 104]], 3, W);
    cap(110, 88, 117, 105, 3.5, 3.5, K, 1);
    seg(111, 89, 116, 102, W, 1);
    // ハンドルとミラー
    tube([[100, 60], [97, 49], [88, 45]], 2, K);
    cap(88, 45, 80, 45, 3, 3, K, 1);
    for (let x = 80; x <= 86; x += 3) seg(x, 44, x, 46, W, 1);
    tube([[99, 50], [103, 40]], 1, W);
    ell(106, 37, 7, 5, (x, y) => ((x - y) % 9 < 3 ? W : ht(0.5, x, y)), 2, -0.2);
    // メーターとヘッドライト
    ell(102, 52, 6, 4, W, 2, -0.5); seg(102, 52, 105, 50, K, 1);
    ell(112, 65, 10, 10, W, 2);
    ell(113, 65, 7, 8, (x, y) => ((x - 113) + (y - 65) > 2 ? ht(0.4, x, y) : W), 1);
    seg(108, 62, 111, 59, K, 1); seg(115, 61, 115, 70, tone(0) ? K : K, 1);
    ell(103, 73, 4, 2.5, tone(0.25), 2);
  }
  function scene(f, a) {
    const vib = f % 4 < 2 ? 0 : 1;
    // 地面の流れ線
    for (let k = 0; k < 5; k++) {
      const u = ((f * 2 + k * 19) % 96) / 96, x = 134 - u * 112, w = Math.sin(u * Math.PI) * 12;
      if (w > 2) seg(x - w / 2, 138 + (k % 2) * 4, x + w / 2, 138 + (k % 2) * 4, K, 2);
    }
    seg(49, 107, 38, 106 , K, 6);
    tire(37, 108, f, false);
    tire(119, 108, f, true);
    cap(68, 102, 37, 108, 5, 3.5, K, 1);
    seg(44, 104, 64, 100, W, 1);
    fender(119, 108, -2.35, -0.65, 27, 32);
    blit(layer("body", body), 0, vib);
    ell(37, 108, 3, 3, W, 1); dot(37, 108, K);
    // 排気
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, r = 1.5 + Math.sin(u * Math.PI) * 3;
      if (u < 0.92) ell(17 - u * 3, 104 - u * 22, r * 0.85, r * 0.85, W, 1);
    }
    twinkle(f, 6, 88, 58 + vib, 6);
    twinkle(f, 28, 115, 61 + vib, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_red_motorcycle_mono;
},
function(){
const veh_electric_scooter_mono = (() => {
  // 電動キックボード　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 青いアクセントは斜め縞の中間調
  const blue = (x, y) => ((x + y) % 4 < 2 ? K : W);
  function wheel(cx, cy, f) {
    const a = f * Math.PI / 20 * 1.25;
    ell(cx, cy, 17, 17, K, 1);
    ell(cx, cy, 11, 11, W, 0);
    ell(cx, cy, 9, 9, tone(0.75), 0);
    for (let i = 0; i < 5; i++) {
      const t = f * Math.PI * 2 / 40 * (5 / 3) + i * TAU / 5 + a * 0;
      seg(cx, cy, cx + Math.cos(t) * 9, cy + Math.sin(t) * 9, W, 2);
    }
    ell(cx, cy, 3.5, 3.5, W, 1);
    ell(cx, cy, 1, 1, K, 0);
    for (let i = 0; i < 8; i++) {
      const t = f * Math.PI / 16 + i * Math.PI / 4;
      dot(cx + Math.cos(t) * 14, cy + Math.sin(t) * 14, W);
    }
  }
  function guard(cx, cy, t0, t1) {
    const p = [], h = [];
    for (let i = 0; i <= 12; i++) { const t = t0 + (t1 - t0) * i / 12; p.push([cx + Math.cos(t) * 23, cy + Math.sin(t) * 23]); }
    for (let i = 12; i >= 0; i--) { const t = t0 + (t1 - t0) * i / 12; p.push([cx + Math.cos(t) * 19, cy + Math.sin(t) * 19]); }
    for (let i = 1; i < 9; i++) { const t = t0 + (t1 - t0) * i / 12; h.push([cx + Math.cos(t) * 21.5, cy + Math.sin(t) * 21.5]); }
    poly(p, K, 2);
    path(h, W, 1);
  }
  function frame_() {
    guard(31, 122, -2.9, -0.75);
    // テールランプ
    ell(11.5, 112, 2.5, 4, tone(0.35), 2, -0.3);
    // デッキ
    poly([[39, 108], [98, 108], [109, 115], [107, 123], [99, 127], [46, 127], [38, 120]], K, 2);
    seg(43, 110, 96, 110, W, 1);
    for (let x = 46; x < 94; x += 6) { seg(x, 112, x + 3, 112, W, 1); }
    poly([[44, 115], [98, 115], [102, 119], [98, 122], [48, 122]], blue, 0);
    path([[44, 114], [99, 114], [103, 118]], W, 1);
    seg(50, 125, 96, 125, tone(0) ? W : W, 1);
    // 前輪フォークと首
    cap(100, 113, 112, 96, 6, 6, K, 2);
    cap(113, 97, 123, 121, 4.5, 3, K, 2);
    seg(112, 100, 120, 118, W, 1);
    guard(123, 122, -2.15, -0.55);
    // 支柱
    cap(101, 33, 113, 96, 4.5, 5.5, K, 2);
    seg(99, 36, 110, 93, W, 1);
    cap(104, 50, 107, 68, 4.6, 5, blue, 0);
    seg(101, 48, 108, 47, W, 2); seg(104, 70, 111, 69, W, 2);
    ell(112, 96, 5, 5, W, 2); ell(112, 96, 2, 2, K, 0);
    // ブレーキ線
    const wire = bez([92, 28], [86, 62], [103, 72], 10);
    path(wire, K, 2);
    // ハンドル
    tube([[83, 24], [101, 30], [117, 35]], 3, K);
    seg(87, 24, 98, 28, W, 1);
    cap(82, 24, 91, 27, 4.5, 4.5, K, 2);
    cap(112, 33, 120, 36, 4.5, 4.5, K, 2);
    for (let i = 0; i < 3; i++) { seg(83 + i * 3, 22 + i, 82 + i * 3, 26 + i, W, 1); seg(113 + i * 3, 31 + i, 112 + i * 3, 35 + i, W, 1); }
    tube([[113, 38], [106, 41], [97, 38]], 1, W);
    // 表示パネル
    poly([[93, 18], [111, 22], [109, 32], [92, 28]], K, 2);
    poly([[95, 20], [108, 23], [107, 29], [95, 26]], W, 0);
    // キックスタンド
    tube([[56, 128], [50, 140]], 1, W);
    seg(46, 141, 53, 141, K, 2);
  }
  function scene(f, a) {
    // 後ろへ流れる風
    for (let k = 0; k < 4; k++) {
      const u = ((f * 2 + k * 24) % 96) / 96, x = 74 - u * 52, w = Math.sin(u * Math.PI) * 18;
      const y = [52, 68, 84, 60][k];
      if (w > 3) { seg(x - w / 2, y, x + w / 2, y, K, 2); }
    }
    // 前ライトの光
    const p = (f % 16) / 16, grow = 0.82 + 0.18 * Math.sin(p * TAU);
    const L = [116, 48];
    const ray = (dx, dy, wid) => {
      const ex = L[0] + dx * grow, ey = L[1] + dy * grow, n = Math.hypot(dx, dy);
      poly([[L[0], L[1]], [ex - dy / n * wid, ey + dx / n * wid], [ex + dy / n * wid, ey - dx / n * wid]],
        (x, y) => (x - L[0] > 17 ? ht(0.25, x, y) : W), 1);
    };
    ray(26, -11, 3.5); ray(28, 3, 4); ray(23, 17, 3.5);
    wheel(31, 122, f);
    wheel(123, 122, f);
    blit(layer("frame", frame_));
    const bars = 1 + ((f / 12) | 0) % 4;
    for (let i = 0; i < bars; i++) seg(97 + i * 3, 22 + i * 0.7, 97 + i * 3, 25 + i * 0.7, K, 1);
    ell(113, 48, 5.5, 7, W, 2, -0.15);
    ell(114, 48, 2.5, 4, f % 16 < 8 ? W : tone(0.3), 1);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, x = 30 - u * 18;
      if (u < 0.8) seg(x, 142 - k, x + 5 * (1 - u), 142 - k, K, 1);
    }
    twinkle(f, 10, 104, 38, 5);
    twinkle(f, 32, 70, 117, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_electric_scooter_mono;
},
function(){
const veh_passenger_jet_mono = (() => {
  // 白い旅客機　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  function farSide() {
    // 奥の主翼とエンジン
    poly([[74, 66], [52, 35], [61, 33], [69, 35], [104, 64]], (x, y) => ht(x - y < 22 ? 0.5 : 0.28, x, y), 2);
    seg(59, 38, 88, 62, W, 1);
    cap(74, 50, 88, 50, 6, 6.5, (x, y) => ht(y > 51 ? 0.6 : 0.15, x, y), 2);
    ell(89, 50, 3, 6, K, 1);
    ell(89, 50, 1, 3, tone(0.4), 0);
    seg(76, 50, 76, 55, K, 1);
    // 奥の水平尾翼
    poly([[28, 69], [20, 56], [28, 56], [48, 68]], tone(0.35), 2);
  }
  function plane() {
    // 垂直尾翼
    poly([[17, 74], [13, 33], [16, 30], [27, 30], [55, 67]], (x, y) => ht(x > 40 ? 0.9 : 0.72, x, y), 2);
    path([[16, 35], [25, 35], [48, 64]], W, 1);
    poly([[19, 45], [31, 44], [38, 53], [21, 57]], W, 0);
    ell(27, 50, 3.5, 3.5, K, 0);
    // 胴体
    poly([[15, 72], [30, 68], [55, 63], [112, 62], [126, 64], [136, 69], [143, 76], [145, 81], [142, 87], [134, 92], [120, 95], [66, 96], [40, 91], [24, 84]],
      (x, y) => {
        const belly = y - (88 - Math.max(0, 50 - x) * 0.25);
        if (belly > 4) return ht(0.5, x, y);
        if (belly > 0) return ht(0.22, x, y);
        return W;
      }, 2);
    // 青い帯
    path([[22, 79], [42, 84], [70, 86], [128, 86], [139, 82]], K, 2);
    path([[26, 83], [44, 88], [70, 90], [126, 90]], tone(0) ? K : K, 1);
    // 客席の丸窓
    for (let i = 0; i < 10; i++) {
      const x = 48 + i * 7;
      ell(x, 75, 1.8, 2.6, K, 0);
      dot(x - 1, 74, W);
    }
    // ドアと操縦席
    path([[117, 70], [122, 70], [122, 83], [117, 83], [117, 70]], K, 1);
    path([[37, 72], [41, 72], [41, 82], [37, 81], [37, 72]], K, 1);
    poly([[126, 69], [134, 72], [140, 78], [128, 77]], K, 1);
    seg(129, 71, 133, 73, W, 1); seg(133, 73, 133, 77, W, 1);
    path([[140, 83], [144, 81]], K, 1);
    // 手前の水平尾翼
    poly([[23, 80], [10, 95], [12, 99], [19, 99], [45, 85]], (x, y) => ht(x + y * 2 > 204 ? 0.4 : 0.05, x, y), 2);
    seg(15, 95, 34, 84, K, 1);
    // 手前の主翼
    poly([[66, 83], [33, 128], [36, 133], [48, 133], [106, 84]], (x, y) => {
      const d = (x - 48) * 49 - (133 - y) * -58 - 0;
      const back = (y - 83) * 33 + (x - 66) * 45;
      if (back < 420) return ht(0.5, x, y);
      return d > 4600 ? ht(0.2, x, y) : W;
    }, 2);
    seg(72, 87, 42, 128, K, 1);
    seg(60, 108, 66, 111, K, 1); seg(50, 121, 56, 124, K, 1);
    poly([[33, 128], [27, 120], [32, 118], [44, 129]], tone(0.75), 2);
    // 手前のエンジン
    poly([[74, 94], [88, 92], [88, 104], [78, 104]], tone(0.5), 2);
    cap(73, 110, 94, 108, 8, 10, (x, y) => {
      const v = y - (109 - (x - 84) * 0.1);
      return v > 5 ? ht(0.7, x, y) : v > 1 ? ht(0.3, x, y) : W;
    }, 2);
    ell(96, 108, 4.5, 10, W, 2);
    ell(97, 108, 3, 7.5, K, 0);
    ell(97, 108, 1, 2, W, 0);
    ell(66, 111, 3, 5, K, 1);
    seg(82, 100, 82, 117, K, 1);
    path([[74, 103], [90, 101]], K, 1);
  }
  function scene(f, a) {
    const dy = Math.sin(a) * 3.4;
    // 流れる雲と風
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48, s = Math.sin(u * Math.PI);
      const x = 128 - u * 100, y = k ? 138 : 24;
      if (s > 0.25) {
        const R = 8 * s;
        ell(x - R, y + 2, R * 0.8, R * 0.6, W, 1);
        ell(x + R, y + 2, R * 0.9, R * 0.55, W, 1);
        ell(x, y - 1, R, R * 0.85, W, 1);
        ell(x - 1, y + 3, R * 1.4, R * 0.35, W, 0);
      }
    }
    for (let k = 0; k < 4; k++) {
      const u = ((f * 2 + k * 24) % 96) / 96, x = 134 - u * 112, w = Math.sin(u * Math.PI) * 16;
      const y = [44, 120, 52, 130][k];
      if (w > 3) seg(x - w / 2, y, x + w / 2, y, K, 1);
    }
    blit(layer("far", farSide), 0, dy);
    blit(layer("plane", plane), 0, dy);
    // 胴体を走る光
    const u = (f % 24) / 24;
    spark(34 + u * 104, 66 + dy - u * 1, Math.round(Math.sin(u * Math.PI) * 5));
    twinkle(f, 30, 24, 36 + dy, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_passenger_jet_mono;
},
function(){
const veh_pirate_ship_mini_mono = (() => {
  // 小さな海賊船　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 木の船体：板の継ぎ目＋網点
  function wood(x, y) {
    const row = Math.floor((y - (x - 80) * (x - 80) * -0.0022) / 6);
    const v = y - (x - 80) * (x - 80) * -0.0022;
    if (v - row * 6 < 1) return K;
    if (v - row * 6 < 2) return W;
    if ((x + row * 11) % 23 === 0) return K;
    return ht(0.4 + clamp((y - 96) / 30) * 0.35 + (x > 112 ? 0.1 : 0), x, y);
  }
  function hull() {
    // 帆柱
    tube([[76, 104], [76, 20]], 2, W);
    seg(77, 22, 77, 100, K, 1);
    tube([[113, 100], [113, 42]], 2, W);
    tube([[132, 94], [144, 78]], 2, K);
    path([[144, 79], [113, 44], [76, 21], [24, 70]], K, 1);
    path([[144, 79], [128, 79]], K, 1);
    // 船尾楼
    poly([[15, 70], [45, 72], [45, 98], [22, 96]], wood, 2);
    poly([[13, 66], [47, 68], [47, 74], [13, 73]], W, 2);
    for (let x = 16; x < 46; x += 6) { seg(x, 63, x, 67, K, 2); }
    seg(14, 62, 46, 64, K, 2);
    for (const x of [25, 36]) {
      poly([[x - 3, 79], [x + 3, 79], [x + 3, 87], [x - 3, 87]], W, 2);
      seg(x, 79, x, 87, K, 1); seg(x - 3, 83, x + 3, 83, K, 1);
    }
    // 船体
    poly([[20, 91], [44, 94], [48, 99], [100, 99], [120, 92], [143, 87], [137, 103], [127, 117], [114, 127], [42, 127], [30, 119], [23, 106]], wood, 2);
    path([[21, 94], [44, 97], [50, 101], [100, 101], [121, 95], [140, 90]], W, 2);
    path([[22, 97], [44, 100], [50, 104], [101, 104], [122, 98], [138, 93]], K, 1);
    for (const x of [44, 62, 80, 98, 115]) {
      ell(x, 111 - (x > 108 ? 3 : 0), 4, 4, W, 2);
      ell(x, 111 - (x > 108 ? 3 : 0), 2, 2, K, 0);
      dot(x - 1, 110 - (x > 108 ? 3 : 0), W);
    }
    // 手すり
    for (let x = 52; x < 98; x += 7) seg(x, 93, x, 99, K, 2);
    seg(48, 93, 100, 93, K, 2);
    // 船首の飾り
    ell(141, 89, 3, 3, W, 2);
  }
  function sail(x0, x1, y0, y1, bulge, skull) {
    const p = [];
    for (const q of bez([x0, y0], [(x0 + x1) / 2, y0 + 5], [x1, y0], 8)) p.push(q);
    for (const q of bez([x1, y0], [x1 + bulge * 2.2, (y0 + y1) / 2], [x1 - 1, y1], 8)) p.push(q);
    for (const q of bez([x1 - 1, y1], [(x0 + x1) / 2 + bulge, y1 - 9], [x0 + 2, y1], 8)) p.push(q);
    for (const q of bez([x0 + 2, y1], [x0 + bulge * 1.4, (y0 + y1) / 2], [x0, y0], 8)) p.push(q);
    const w = x1 - x0, h = y1 - y0;
    poly(p, (x, y) => {
      const u = (x - x0) / w, v = (y - y0) / h;
      const d = u < 0.24 ? 0.38 - u : v < 0.2 ? 0.16 : u > 0.9 ? 0.25 : 0;
      return ht(Math.max(0, d), x, y);
    }, 2);
    path(bez([x0 + w * 0.34, y0 + 4], [x0 + w * 0.34 + bulge * 1.8, y0 + h * 0.5], [x0 + w * 0.34, y1 - 6], 8), tone(0) ? K : K, 1);
    if (!skull) path(bez([x0 + w * 0.68, y0 + 4], [x0 + w * 0.68 + bulge * 1.8, y0 + h * 0.5], [x0 + w * 0.68, y1 - 5], 8), K, 1);
    seg(x0 - 3, y0, x1 + 3, y0, K, 3);
    seg(x0 - 1, y0 - 1, x1 + 1, y0 - 1, W, 1);
  }
  function jolly(cx, cy) {
    seg(cx - 11, cy - 3, cx + 11, cy + 13, K, 3);
    seg(cx + 11, cy - 3, cx - 11, cy + 13, K, 3);
    for (const [a, b] of [[-11, -3], [11, -3], [-11, 13], [11, 13]]) ell(cx + a, cy + b, 2, 2, K, 0);
    ell(cx, cy, 8, 7.5, K, 1, 0, W);
    poly([[cx - 4, cy + 5], [cx + 4, cy + 5], [cx + 4, cy + 11], [cx - 4, cy + 11]], K, 1, W);
    ell(cx - 3, cy + 1, 2.3, 2.3, W, 0);
    ell(cx + 3, cy + 1, 2.3, 2.3, W, 0);
    dot(cx, cy + 4, W);
    seg(cx - 2, cy + 8, cx - 2, cy + 11, W, 1);
    seg(cx + 2, cy + 8, cx + 2, cy + 11, W, 1);
  }
  function flag(f) {
    const a = f * Math.PI / 8, top = [], bot = [];
    for (let i = 0; i <= 10; i++) {
      const x = 77 + i * 3, w = Math.sin(i * 0.8 - a) * i * 0.28;
      top.push([x, 11 + w + i * 0.2]);
      bot.push([x, 23 + w - i * 0.35]);
    }
    poly(top.concat(bot.reverse()), tone(0.72), 2);
    const m = Math.sin(4 * 0.8 - a) * 4 * 0.28;
    ell(89, 17 + m, 2.5, 2.5, W, 0);
    dot(88, 17 + m, K); dot(90, 17 + m, K);
    ell(76, 10, 2, 2, W, 1);
  }
  function waves(f) {
    const ph = f * TAU / 24;
    const crest = (x, base, amp, dir) => base + Math.sin(x * TAU / 26 + ph * dir) * amp + Math.max(0, Math.abs(x - 78) - 52) * 0.35;
    const band = (base, amp, dir, dens, x0, x1, bottom) => {
      const p = [];
      for (let x = x0; x <= x1; x += 4) p.push([x, crest(x, base, amp, dir)]);
      p.push([x1 - 6, bottom - 4], [x1 - 18, bottom], [x0 + 18, bottom], [x0 + 6, bottom - 4]);
      poly(p, (x, y) => {
        const d = y - crest(x, base, amp, dir);
        if (d < 2.6) return W;
        if (d < 3.8) return K;
        if ((y - Math.round(base)) % 6 === 0 && (x + y * 3 + f * 2 * dir + 960) % 24 < 9) return W;
        return ht(dens + d * 0.012, x, y);
      }, 2);
    };
    band(121, 3, 1, 0.42, 14, 142, 140);
    band(132, 2.5, -1, 0.62, 22, 134, 142);
  }
  function scene(f, a) {
    const s = Math.sin(a), bob = Math.round(s * 2);
    const ship = layer("hull", hull);
    // 帆と船体を上下と左右の傾きで揺らす
    const keep = g, tmp = store.tmp || (store.tmp = new Uint8Array(N));
    tmp.fill(0);
    g = tmp;
    blit(ship);
    const b = 4 + Math.sin(a * 2) * 2;
    sail(54, 97, 33, 82, b, true);
    jolly(77, 52);
    sail(101, 126, 50, 80, b * 0.8, false);
    sail(63, 90, 23, 30, b * 0.4, false);
    flag(f);
    g = keep;
    for (let y = 1; y < S - 1; y++) {
      const dx = Math.round(Math.sin(a + 0.9) * 3 * (110 - y) / 100);
      for (let x = 1; x < S - 1; x++) {
        const c = tmp[y * S + x];
        if (c) dot(x + dx, y + bob, c);
      }
    }
    waves(f);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 24) / 24;
      if (u < 0.7) ell(126 + k * 5 + u * 3, 112 - Math.sin(u / 0.7 * Math.PI) * 9, 1.3, 1.3, W, 1);
    }
    twinkle(f, 12, 106, 24, 4);
    twinkle(f, 34, 30, 44, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_pirate_ship_mini_mono;
},
function(){
const veh_space_capsule_mono = (() => {
  // 宇宙探査ロケット　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  function hullShade(x, y) {
    const u = (x - 60) / 36;
    const d = u > 0.84 ? 0.62 : u > 0.68 ? 0.36 : u > 0.56 ? 0.12 : u < 0.1 ? 0.18 : 0;
    return ht(d, x, y);
  }
  function rocket() {
    // 左右の尾翼
    poly([[61, 72], [50, 84], [41, 100], [41, 117], [50, 108], [61, 102]], K, 2);
    path([[58, 78], [51, 87], [44, 101], [44, 111]], W, 1);
    poly([[95, 72], [106, 84], [115, 100], [115, 117], [106, 108], [95, 102]], K, 2);
    poly([[98, 80], [105, 88], [112, 101], [112, 110], [106, 103], [98, 97]], tone(0.6), 0);
    // 噴射口
    poly([[66, 100], [90, 100], [94, 110], [62, 110]], (x, y) => ((x - 62) % 6 < 2 ? K : ht(x < 74 ? 0.25 : 0.6, x, y)), 2);
    // 胴体
    poly([[78, 9], [84, 14], [90, 23], [94, 33], [96, 46], [96, 101], [60, 101], [60, 46], [62, 33], [66, 23], [72, 14]], hullShade, 2);
    // 黒い先端
    poly([[78, 9], [84, 14], [90, 23], [93, 31], [86, 34], [78, 35], [70, 34], [63, 31], [66, 23], [72, 14]], K, 1);
    path([[74, 16], [69, 23], [67, 29]], W, 2);
    seg(81, 15, 86, 22, W, 1);
    path([[63, 36], [70, 39], [78, 40], [86, 39], [93, 36]], K, 1);
    // 丸い舷窓
    ell(78, 55, 12, 12, K, 1);
    ell(78, 55, 9.5, 9.5, W, 0);
    for (let i = 0; i < 8; i++) dot(78 + Math.cos(i * TAU / 8) * 10.8, 55 + Math.sin(i * TAU / 8) * 10.8, W);
    ell(78, 55, 7, 7, (x, y) => ht(clamp((x + y - 126) / 12) * 0.8 + 0.1, x, y), 1);
    seg(73, 53, 76, 50, W, 2); dot(73, 56, W);
    // 帯と小旗
    poly([[60, 76], [96, 76], [96, 86], [60, 86]], (x, y) => (x > 88 ? K : ht(0.82, x, y)), 1);
    path([[61, 78], [94, 78]], W, 1);
    path([[60, 90], [96, 90]], K, 2);
    poly([[68, 66], [88, 66], [88, 73], [68, 73]], W, 1);
    ell(73, 69.5, 2, 2, K, 0);
    seg(78, 68, 85, 68, K, 1); seg(78, 71, 83, 71, K, 1);
    for (let y = 94; y <= 98; y += 4) for (let x = 65; x < 95; x += 6) dot(x, y, K);
    // 中央の尾翼
    poly([[75, 84], [81, 84], [83, 108], [73, 108]], (x, y) => (x < 78 ? ht(0.3, x, y) : K), 2);
    seg(76, 87, 75, 104, W, 1);
  }
  function flame(f) {
    const j = [0, 3, 5, 2, -2, 4], q = k => j[(f + k * 2) % 6];
    poly([[65, 111], [60, 120], [66, 124], [63, 130 + q(0)], [72, 128], [73, 136 + q(1)], [78, 130], [84, 138 + q(2)], [85, 128],
      [93, 131 + q(3)], [90, 124], [96, 119], [91, 111]], (x, y) => ht(clamp(0.46 - (y - 111) / 90), x, y), 2);
    poly([[69, 111], [68, 120], [73, 124], [74, 132 + q(4) * 0.6], [78, 127], [82, 133 + q(5) * 0.6], [84, 123], [89, 119], [87, 111]], W, 1);
    poly([[73, 111], [74, 117], [78, 122 + q(2) * 0.5], [82, 117], [83, 111]], tone(0.25), 1);
  }
  function puff(x, y, r) {
    ell(x, y, r, r * 0.88, (X, Y) => {
      const v = (X - x) * 0.4 + (Y - y);
      return ht(v > r * 0.55 ? 0.45 : v > r * 0.25 ? 0.18 : 0, X, Y);
    }, 2);
  }
  function smoke(f) {
    const list = [];
    for (let k = 0; k < 4; k++) {
      for (const side of [-1, 1]) {
        const u = ((f + k * 6 + (side > 0 ? 3 : 0)) % 24) / 24;
        list.push([u, side]);
      }
    }
    list.sort((p, q) => q[0] - p[0]);
    for (const [u, side] of list) {
      const r = (6 + 5 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.8)) * (u > 0.75 ? 1 - (u - 0.75) * 2.4 : 1);
      puff(78 + side * (17 + u * 38), 132 - u * 7 + Math.sin(u * 5) * 2, r);
    }
  }
  function scene(f, a) {
    const dx = [0, 1, 0, -1][f % 4];
    // 下へ流れる速度線
    for (let k = 0; k < 6; k++) {
      const u = ((f * 2 + k * 16) % 96) / 96, len = Math.sin(u * Math.PI) * 18;
      const x = [30, 126, 42, 114, 22, 134][k], y = 14 + u * 84;
      if (len > 3) seg(x, y - len / 2, x, y + len / 2, K, k < 2 ? 2 : 1);
    }
    smoke(f);
    flame(f);
    blit(layer("rocket", rocket), dx, 0);
    twinkle(f, 4, 38, 30, 5);
    twinkle(f, 20, 122, 52, 4);
    twinkle(f, 36, 116, 18, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_space_capsule_mono;
},
function(){
const nat_daisy_yellow_mono = (() => {
  // 黄色いデイジー　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 付け根から先へ細長くふくらむ花びら
  function petal(cx, cy, t, len, wid, shade) {
    const c = Math.cos(t), s = Math.sin(t), p = [];
    const R = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
    p.push(R(8, -wid * 0.35), R(len * 0.45, -wid * 0.85), R(len * 0.75, -wid), R(len * 0.93, -wid * 0.7), R(len, -wid * 0.18),
      R(len * 0.96, 0), R(len, wid * 0.25), R(len * 0.92, wid * 0.72), R(len * 0.72, wid), R(len * 0.42, wid * 0.8), R(8, wid * 0.35));
    poly(p, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      return shade(clamp(u / len), v / wid, x, y);
    }, 1);
    return R;
  }
  function head() {
    const cx = 78, cy = 58;
    for (let i = 0; i < 13; i++) {
      const R = petal(cx, cy, i * TAU / 13 + TAU / 26 - 0.1, 44, 7, (u, v, x, y) => ht(u < 0.62 ? 0.55 : 0.3, x, y));
      path([R(20, 0), R(36, 0)], K, 1);
    }
    for (let i = 0; i < 13; i++) {
      const t = i * TAU / 13 - 0.1;
      const lit = Math.cos(t + 2.2);
      const R = petal(cx, cy, t, 49, 8, (u, v, x, y) => {
        let d = u < 0.46 ? (0.46 - u) * 1.5 : 0;
        if (v > 0.35 && lit < 0.3) d += 0.22;
        return ht(d, x, y);
      });
      path([R(19, -1.5), R(30, -2), R(39, -1.5)], K, 1);
      path([R(18, 2.5), R(28, 3)], K, 1);
    }
    // 花芯
    ell(cx, cy, 18, 18, (x, y) => {
      const u = (x - cx) / 18, v = (y - cy) / 18;
      return ht(clamp(0.46 + (u * 0.55 + v * 0.7) * 0.6), x, y);
    }, 2);
    for (let i = 1; i < 44; i++) {
      const r = Math.sqrt(i / 44) * 15.5, t = i * 2.39996;
      const x = cx + Math.cos(t) * r, y = cy + Math.sin(t) * r;
      dot(x, y, (x - cx) + (y - cy) < -2 ? K : W);
      if (i > 20) dot(x + 1, y, (x - cx) + (y - cy) < -2 ? K : W);
    }
    const hi = [];
    for (let t = 3.4; t <= 4.7; t += 0.13) hi.push([cx + Math.cos(t) * 14, cy + Math.sin(t) * 14]);
    path(hi, W, 2);
  }
  function leaf(base, mid, tip, wid) {
    const spine = bez(base, mid, tip, 14), left = [], right = [];
    for (let i = 0; i <= 14; i++) {
      const p = spine[i], q = spine[Math.min(14, i + 1)], o = spine[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], n = Math.hypot(dx, dy) || 1;
      const w = Math.sin(Math.pow(i / 14, 0.8) * Math.PI) * wid;
      left.push([p[0] - dy / n * w, p[1] + dx / n * w]);
      right.push([p[0] + dy / n * w, p[1] - dx / n * w]);
    }
    const dx = tip[0] - base[0], dy = tip[1] - base[1], len = Math.hypot(dx, dy);
    poly(left.concat(right.reverse()), (x, y) => {
      const side = (x - base[0]) * dy - (y - base[1]) * dx;
      return ht(side * (dx > 0 ? 1 : -1) > 0 ? 0.34 : 0.66, x, y);
    }, 2);
    path(spine.slice(1, 13), W, 1);
    for (let i = 3; i < 11; i += 3) {
      const p = spine[i];
      for (const m of [left[i + 2], right[right.length - 1 - i - 2]]) {
        seg(p[0], p[1], p[0] + (m[0] - p[0]) * 0.72, p[1] + (m[1] - p[1]) * 0.72, K, 1);
      }
    }
  }
  function scene(f, a) {
    const s = Math.sin(a), hx = Math.round(s * 4), hy = Math.round(Math.cos(a * 2) * 1.2);
    const stem = bez([77, 143], [70, 108], [78 + hx, 62 + hy], 16);
    tube(stem, 5, W);
    for (let i = 1; i < stem.length; i++) seg(stem[i - 1][0] + 1, stem[i - 1][1], stem[i][0] + 1, stem[i][1], K, 2);
    leaf([74, 128], [52, 100 + s], [27 + s * 2, 106 - s * 2], 12);
    leaf([76, 134], [102, 104 - s], [127 + s * 2, 116 + s * 2], 12);
    // 根元の草
    for (const [x, h, k] of [[62, 10, -5], [68, 14, -2], [86, 13, 3], [93, 9, 6]]) poly([[x - 3, 144], [x + k + s, 144 - h], [x + 3, 144]], tone(0.5), 1);
    blit(layer("head", head), hx, hy);
    twinkle(f, 2, 50 + hx, 31 + hy, 6);
    twinkle(f, 18, 112 + hx, 70 + hy, 5);
    twinkle(f, 34, 92 + hx, 20 + hy, 5);
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const x = 22 + k * 108 + Math.sin(u * TAU) * 5, y = 78 - u * 44;
      if (u > 0.08 && u < 0.9) ell(x, y, 2, 1, W, 1, u * 7);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_daisy_yellow_mono;
},
function(){
const nat_red_poppy_mono = (() => {
  // 赤いポピー　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 赤い花びら：放射状の筋＋付け根の黒い斑＋縁の光
  function petal(cx, cy, dir, R, half, ph, a, base, lift) {
    const p = [[cx, cy]], n = 22;
    for (let i = 0; i <= n; i++) {
      const t = i / n, ang = dir - half + half * 2 * t;
      const round = 0.7 + 0.3 * Math.pow(Math.sin(Math.PI * t), 0.45);
      const ruffle = 1 + 0.028 * Math.sin(t * 22 + ph + a * 2) + 0.018 * Math.sin(t * 9 - a);
      const r = R * round * ruffle * (i === 0 || i === n ? 0.78 : 1) * lift;
      p.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
    }
    const lim = R * lift;
    poly(p, (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), q = r / lim;
      let rel = Math.atan2(dy, dx) - dir;
      rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      if (r < 19 && Math.abs(rel) < half * 0.75 * (1 - (r - 10) / 14)) return K;
      let d = base - q * 0.18;
      const light = (-dx * 0.6 - dy * 0.8) / (r || 1);
      d -= light * 0.14;
      const vein = (rel + half) * 7.5 + Math.sin(q * 4 + ph) * 0.35;
      if (q > 0.34 && q < 0.86 && vein - Math.floor(vein) < 0.16) d += 0.36;
      if (q > 0.87) d -= 0.3;
      return ht(clamp(d), x, y);
    }, 2);
    // 花びらの縁の内側に白い照り
    const rim = [];
    for (let i = 4; i <= 11; i++) {
      const q = p[i];
      rim.push([cx + (q[0] - cx) * 0.9, cy + (q[1] - cy) * 0.9]);
    }
    path(rim, W, 1);
  }
  function leaf(pts, rib) {
    poly(pts, (x, y) => ht((x + y) % 14 < 7 ? 0.36 : 0.6, x, y), 2);
    path(rib, W, 1);
  }
  function scene(f, a) {
    const s = Math.sin(a), s2 = Math.sin(a * 2 + 1);
    const cx = 80 + Math.round(s * 3), cy = 58 + Math.round(s2);
    // 茎と産毛
    const stem = bez([74, 142], [66, 104], [cx, cy + 10], 18);
    tube(stem, 4, W);
    for (let i = 1; i < stem.length; i++) seg(stem[i - 1][0] + 1, stem[i - 1][1], stem[i][0] + 1, stem[i][1], K, 1);
    for (let i = 2; i < 17; i += 2) {
      const p = stem[i];
      seg(p[0] - 4, p[1] - 2, p[0] - 6, p[1] - 3, K, 1);
      seg(p[0] + 4, p[1] - 1, p[0] + 6, p[1] - 2, K, 1);
    }
    // 葉
    leaf([[73, 138], [84, 128], [92, 130], [96, 118], [104, 121], [110, 112], [117, 115], [127 + s * 2, 108 + s], [121, 121], [125, 125], [113, 128], [114, 136], [100, 134], [90, 141]],
      [[76, 138], [96, 129], [110, 122], [123 + s * 2, 111 + s]]);
    leaf([[72, 140], [62, 132], [54, 136], [50, 127], [42, 130], [30 - s, 124 + s], [40, 138], [38, 143], [52, 142], [60, 146], [70, 145]],
      [[68, 141], [52, 136], [36 - s, 128 + s]]);
    // つぼみ
    const bx = 36 + Math.round(s2 * 2), by = 96 + Math.round(s);
    const neck = bez([72, 128], [52, 70], [bx, by - 12], 14);
    tube(neck, 2, W);
    ell(bx, by, 8, 11, (x, y) => ht(x - bx > 2 ? 0.7 : 0.35, x, y), 2, 0.25);
    path([[bx, by - 10], [bx - 2, by], [bx - 1, by + 9]], K, 1);
    poly([[bx - 4, by + 8], [bx - 1, by + 15], [bx + 3, by + 8]], K, 1);
    for (let i = -6; i <= 6; i += 4) { dot(bx + i - 3, by + i * 0.4, K); dot(bx + 8, by + i, K); }
    // 花
    petal(cx, cy, -Math.PI / 2 + s * 0.03, 44, 1.0, 0.4, a, 0.66, 1 + s2 * 0.022);
    petal(cx, cy + 2, Math.PI + 0.12 + s * 0.05, 46, 0.98, 2.1, a, 0.54, 1 - s * 0.025);
    petal(cx, cy + 2, -0.12 + s * 0.05, 46, 0.98, 4.0, a, 0.64, 1 + s * 0.025);
    petal(cx, cy + 4, Math.PI / 2 + s * 0.04, 38, 1.22, 5.3, a, 0.5, 1 - s2 * 0.022);
    // 中心
    ell(cx, cy + 1, 12, 10, K, 1);
    for (let i = 0; i < 16; i++) {
      const t = i * TAU / 16 + s * 0.08, r = i % 2 ? 14 : 11;
      const x = cx + Math.cos(t) * r, y = cy + 1 + Math.sin(t) * r * 0.82;
      seg(cx + Math.cos(t) * 7, cy + 1 + Math.sin(t) * 5, x, y, K, 1);
      ell(x, y, 1, 1, W, 1);
    }
    ell(cx, cy, 5, 4, tone(0.3), 1);
    seg(cx - 4, cy, cx + 4, cy, K, 1); seg(cx, cy - 3, cx, cy + 3, K, 1);
    twinkle(f, 8, cx - 22, cy - 28, 5);
    twinkle(f, 30, cx + 30, cy - 4, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_red_poppy_mono;
},
function(){
const nat_blue_forget_me_not_mono = (() => {
  // 青い忘れな草　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 五弁の小花。花ごとに外形をまとめて縁取り、青は濃いめの網点、中心は白く抜く
  function bloom(cx, cy, r, turn, dens) {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const t = turn + i * TAU / 5;
      pts.push([cx + Math.cos(t) * r * 0.6, cy + Math.sin(t) * r * 0.6]);
    }
    for (const p of pts) ell(p[0], p[1], r * 0.43, r * 0.43, K, 2);
    for (const p of pts) {
      ell(p[0], p[1], r * 0.43, r * 0.43, (x, y) => {
        const lit = ((x - p[0]) + (y - p[1])) / r, q = Math.hypot(x - cx, y - cy) / r;
        if (q > 0.78 && lit < -0.22) return W;
        return ht(clamp(dens + lit * 0.4), x, y);
      }, 0);
    }
    for (let i = 0; i < 5; i++) {
      const t = turn + (i + 0.5) * TAU / 5;
      seg(cx + Math.cos(t) * r * 0.3, cy + Math.sin(t) * r * 0.3, cx + Math.cos(t) * r * 0.72, cy + Math.sin(t) * r * 0.72, K, 1);
    }
    for (let i = 0; i < 5; i++) {
      const t = turn + i * TAU / 5;
      seg(cx + Math.cos(t) * r * 0.36, cy + Math.sin(t) * r * 0.36, cx + Math.cos(t) * r * 0.58, cy + Math.sin(t) * r * 0.58, W, 2);
    }
    ell(cx, cy, r * 0.24, r * 0.24, W, 2);
    dot(cx, cy, K); dot(cx + 1, cy, K); dot(cx, cy + 1, K);
  }
  const FLOWERS = [
    [78, 25, 16, -1.57, 0.66], [46, 37, 15, -1.2, 0.8], [110, 36, 15, -1.9, 0.8],
    [29, 66, 15, -1.4, 0.62], [127, 64, 15, -1.75, 0.62], [78, 51, 18, -1.57, 0.44],
    [52, 73, 17, -0.9, 0.5], [105, 72, 17, -2.2, 0.5], [79, 89, 18, -1.57, 0.36]
  ];
  function leaf(base, mid, tip, wid) {
    const spine = bez(base, mid, tip, 12), left = [], right = [];
    for (let i = 0; i <= 12; i++) {
      const p = spine[i], q = spine[Math.min(12, i + 1)], o = spine[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], n = Math.hypot(dx, dy) || 1;
      const w = Math.sin(Math.pow(i / 12, 1.25) * Math.PI) * wid + (i === 0 ? 2 : 0);
      left.push([p[0] - dy / n * w, p[1] + dx / n * w]);
      right.push([p[0] + dy / n * w, p[1] - dx / n * w]);
    }
    poly(left.concat(right.reverse()), (x, y) => ht((x - y + 512) % 5 < 1 ? 0.9 : 0.34, x, y), 2);
    path(spine.slice(0, 11), K, 2);
    path(spine.slice(1, 9).map(p => [p[0], p[1] - 2]), W, 1);
  }
  function scene(f, a) {
    const s = Math.sin(a);
    leaf([74, 138], [50, 108], [20 + s * 2, 100 - s], 11);
    leaf([82, 138], [106, 108], [136 + s * 2, 100 + s], 11);
    // 茎
    const heads = FLOWERS.map((q, i) => [q[0] + Math.round(Math.sin(a + i * 1.3) * 2), q[1] + Math.round(Math.cos(a + i * 2.1) * 1.4), q[2], q[3] + Math.sin(a + i) * 0.08, q[4]]);
    for (const i of [1, 2, 3, 4, 0, 6, 7, 8]) {
      const h = heads[i];
      tube(bez([78, 142], [78 + (h[0] - 78) * 0.25, 106], [h[0], h[1] + 6], 10), 2, W);
    }
    leaf([72, 142], [54, 122], [34 + s, 134 + s], 9);
    leaf([84, 142], [102, 122], [122 + s, 134 - s], 9);
    // つぼみ
    for (const [x, y, k] of [[56, 17, 0], [101, 15, 2], [134, 42, 4], [22, 43, 1]]) {
      const bx = x + Math.sin(a + k) * 2, by = y + Math.cos(a + k);
      tube([[bx, by], [78 + (bx - 78) * 0.55, by + 22]], 1, W);
      ell(bx, by, 4, 4.5, tone(0.6), 2);
      dot(bx - 1, by - 2, W); dot(bx - 2, by - 1, W);
    }
    for (let i = 0; i < heads.length; i++) {
      const h = heads[i];
      bloom(h[0], h[1], h[2], h[3], h[4]);
    }
    twinkle(f, 3, heads[5][0] - 9, heads[5][1] - 10, 5);
    twinkle(f, 17, heads[7][0] + 11, heads[7][1] - 4, 5);
    twinkle(f, 30, heads[1][0] - 6, heads[1][1] - 9, 4);
    twinkle(f, 40, heads[8][0] + 8, heads[8][1] + 7, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_blue_forget_me_not_mono;
},
function(){
const nat_dandelion_yellow_mono = (() => {
  // 黄色いたんぽぽ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 先が二股の細い花びらを何層も重ねる
  function ring(cx, cy, count, len, wid, turn, base, seed) {
    for (let i = 0; i < count; i++) {
      const t = turn + i * TAU / count + (hash(i, seed) - 0.5) * 0.12;
      const L = len * (0.92 + hash(seed, i) * 0.13);
      const c = Math.cos(t), s = Math.sin(t);
      const R = (u, v) => [cx + c * u - s * v, cy + s * u + c * v * 1.0];
      const side = c * -0.6 + s * -0.8;
      poly([R(3, -1), R(L * 0.6, -wid * 0.75), R(L - 1, -wid), R(L, -wid * 0.4), R(L - 3.5, 0), R(L, wid * 0.4), R(L - 1, wid), R(L * 0.6, wid * 0.75), R(3, 1)],
        (x, y) => {
          const u = Math.hypot(x - cx, y - cy) / L;
          return ht(clamp((0.86 - u) * 1.1 + base - side * 0.12), x, y);
        }, 1);
    }
  }
  function head() {
    const cx = 76, cy = 53;
    ell(cx, cy, 31, 31, tone(0.75), 1);
    ring(cx, cy, 27, 41, 4.2, 0.05, 0.1, 3);
    ring(cx, cy, 22, 33, 3.9, 0.2, 0.02, 11);
    ring(cx, cy, 17, 24, 3.6, 0.0, 0.0, 23);
    ring(cx, cy, 12, 16, 3.2, 0.25, -0.06, 31);
    for (let i = 1; i < 36; i++) {
      const r = Math.sqrt(i / 36) * 9.5, t = i * 2.39996;
      const x = cx + Math.cos(t) * r, y = cy - 1 + Math.sin(t) * r;
      ell(x, y, 1, 1, W, 1);
    }
  }
  // ぎざぎざの葉
  function leaf(base, mid, tip, wid) {
    const spine = bez(base, mid, tip, 16), left = [], right = [];
    for (let i = 0; i <= 16; i++) {
      const p = spine[i], q = spine[Math.min(16, i + 1)], o = spine[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], n = Math.hypot(dx, dy) || 1;
      let w = Math.sin(Math.pow(i / 16, 0.9) * Math.PI) * wid + 1.5;
      if (i === 16) w = 0;
      w *= [1.25, 0.9, 0.5][i % 3];
      left.push([p[0] - dy / n * w, p[1] + dx / n * w]);
      right.push([p[0] + dy / n * w, p[1] - dx / n * w]);
    }
    const dx = tip[0] - base[0], dy = tip[1] - base[1];
    poly(left.concat(right.reverse()), (x, y) => {
      const side = ((x - base[0]) * dy - (y - base[1]) * dx) * (dx > 0 ? 1 : -1);
      return ht(side > 0 ? 0.32 : 0.62, x, y);
    }, 2);
    path(spine.slice(0, 14), K, 3);
    path(spine.slice(0, 14), W, 1);
  }
  function scene(f, a) {
    const s = Math.sin(a), hx = Math.round(s * 3.4), hy = Math.round(Math.cos(a * 2));
    leaf([74, 134], [54, 88], [24 + s * 3, 82 - s], 12);
    leaf([80, 134], [110, 100], [132 + s * 2, 99 + s * 2], 11);
    // 茎
    const stem = bez([79, 142], [72, 110], [76 + hx, 56 + hy], 16);
    tube(stem, 6, W);
    for (let i = 1; i < stem.length; i++) seg(stem[i - 1][0] + 2, stem[i - 1][1], stem[i][0] + 2, stem[i][1], K, 2);
    // 右のつぼみ
    const bx = 121 + Math.round(s * 2), by = 72 + Math.round(Math.cos(a));
    tube(bez([84, 136], [112, 116], [bx, by + 10], 10), 3, W);
    ell(bx, by - 6, 6.5, 9, (x, y) => ((x - bx) % 3 === 0 ? K : ht(x > bx + 1 ? 0.35 : 0, x, y)), 2, 0.15);
    for (const k of [-1, 0, 1]) poly([[bx + k * 5 - 3.5, by + 2], [bx + k * 7, by - 9 + Math.abs(k) * 3], [bx + k * 5 + 3.5, by + 3]], tone(0.55), 1);
    ell(bx, by + 5, 7, 5, tone(0.55), 2);
    seg(bx - 4, by + 3, bx - 1, by + 2, W, 2);
    leaf([74, 140], [50, 118], [24, 130 + s * 2], 10);
    leaf([80, 140], [106, 120], [132, 132 - s * 2], 10);
    blit(layer("head", head), hx, hy);
    twinkle(f, 5, 56 + hx, 30 + hy, 6);
    twinkle(f, 21, 100 + hx, 68 + hy, 5);
    twinkle(f, 37, 92 + hx, 22 + hy, 4);
    // 舞う綿毛
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const x = 126 - k * 104 + Math.sin(u * TAU) * 4, y = 62 - u * 44;
      if (u > 0.08 && u < 0.9) {
        seg(x - 3, y - 3, x, y, K, 1); seg(x + 3, y - 3, x, y, K, 1); seg(x, y - 5, x, y + 4, K, 1);
        dot(x, y + 5, K); dot(x, y + 6, K);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_dandelion_yellow_mono;
}
]);
