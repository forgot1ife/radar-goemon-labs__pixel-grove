window.pixelBatch("8231-mono",[
function(){
const english_brick_folly_tower_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    bake('tower', () => {
      // 丘と小道
      mPoly([[16, 138], [24, 127], [40, 120], [60, 117], [96, 117], [116, 121], [132, 128], [140, 138]]);
      paint(grad(50, 116, 100, 142, 0.05, 0.75), 2.5);
      for (let i = 0; i < 46; i++) {
        const x = 26 + (i * 29) % 104, y = 125 + (i * 7) % 11;
        line([[x, y], [x - 1, y - 3]], 1, K); line([[x + 1, y], [x + 3, y - 3]], 1, K);
      }
      poly([[70, 122], [86, 122], [93, 138], [62, 138]], D(0.08), 1.5);
      for (const q of [[72, 127], [83, 131], [75, 135]]) line([[q[0] - 3, q[1]], [q[0] + 3, q[1]]], 1.4, K);
      // 塔の三面
      const face = (pts, density, x0, x1, lean) => {
        poly(pts, D(density), 2.5);
        shade(() => mPoly(pts), (x, y) => {
          const u = Math.round((x - x0) * lean);
          const yy = y + u, row = Math.floor(yy / 7);
          if (mod(yy, 7) === 0 || mod(x + row * 6, 13) === 0) return density > 0.6 ? (bay(x, y) < 0.7 ? W : K) : K;
          if (mod(yy, 7) === 1 && density < 0.6) return W;
          return bay(x, y) < density + (hash(Math.floor((x + row * 6) / 13), row) - 0.5) * 0.3 ? K : W;
        });
      };
      face([[46, 46], [62, 50], [62, 124], [46, 119]], 0.34, 46, 62, -0.28);
      face([[62, 50], [95, 50], [95, 124], [62, 124]], 0.5, 62, 95, 0);
      face([[95, 50], [110, 46], [110, 119], [95, 124]], 0.82, 95, 110, 0.28);
      // 胸壁の受け
      poly([[41, 39], [61, 43], [96, 43], [115, 39], [113, 49], [96, 54], [61, 54], [43, 49]], grad(60, 40, 116, 56, -0.1, 0.6), 2.5);
      line([[43, 44], [61, 48], [96, 48], [113, 44]], 1.2, K);
      for (let x = 66; x < 94; x += 8) poly([[x, 54], [x + 4, 54], [x + 2, 58]], K, 0);
      // 鋸歯
      for (const [x0, x1, y, d] of [[41, 51, 23, 0.15], [56, 68, 27, 0.2], [73, 85, 27, 0.2], [90, 101, 27, 0.3], [106, 116, 23, 0.55]]) {
        poly([[x0, y + 4], [x1, y + 4], [x1, y + 18], [x0, y + 18]], cyl(x0, x1 + 3, d, d + 0.45), 2.5);
        poly([[x0 - 1, y], [x1 + 1, y], [x1 + 1, y + 5], [x0 - 1, y + 5]], W, 2);
        line([[x0, y + 3], [x1, y + 3]], 1, D(0.5));
      }
      // 戸口
      mEll(78, 103, 12, 12); mPoly([[66, 103], [90, 103], [90, 123], [66, 123]]);
      paint(W, 2.5);
      mEll(78, 104, 8.5, 9); mPoly([[70, 104], [86, 104], [86, 122], [70, 122]]);
      paint(hatch(4, 1, 0, 2), 1.5);
      line([[78, 95], [78, 122]], 1.6, K);
      ell(82, 111, 1.8, 1.8, W, 1);
      for (let i = 0; i < 5; i++) { const t = 3.5 + i * 0.6; line([[78 + Math.cos(t) * 9, 103 + Math.sin(t) * 9], [78 + Math.cos(t) * 12, 103 + Math.sin(t) * 12]], 1, K); }
      poly([[63, 122], [93, 122], [96, 127], [60, 127]], W, 2);
      // 蔦の茎
      cap([[42, 126], [52, 108], [45, 90], [54, 70], [48, 54], [56, 46]], 2, 1, K, 0);
      cap([[113, 126], [103, 104], [109, 86], [101, 72]], 2, 1, K, 0);
      line([[45, 90], [58, 82]], 1.6, K);
      line([[103, 104], [92, 94]], 1.6, K);
    });
    // 丸窓
    const glow = (Math.sin(a * 2) + 1) / 2;
    ell(78, 74, 16, 16, grad(66, 62, 92, 88, -0.2, 0.7), 2.5);
    ell(78, 74, 11.5, 11.5, (x, y) => {
      const d = Math.hypot(x - 78, y - 74);
      if (d < 4 + glow * 4) return W;
      const q = (x > 78 ? 1 : 0) + (y > 74 ? 2 : 0);
      return bay(x, y) < [0.2, 0.55, 0.65, 0.35][q] * (1 - glow * 0.45) ? K : W;
    }, 1.5);
    line([[67, 74], [89, 74]], 2);
    line([[78, 63], [78, 85]], 2);
    line(arcPts(78, 74, 5.5, 5.5, 0, TAU), 1.4);
    // 蔦の葉
    const leaves = [[41, 122, 0], [49, 112, 1], [44, 101, 2], [46, 89, 3], [57, 83, 4], [50, 77, 5], [54, 67, 6], [46, 60, 7], [52, 49, 8], [61, 46, 9], [113, 118, 10], [105, 108, 11], [93, 94, 12], [110, 90, 13], [104, 80, 14], [100, 70, 15], [39, 131, 16], [117, 128, 17]];
    for (const [x0, y, i] of leaves) {
      const x = x0 + Math.round(Math.sin(a * 2 + i) * 1.6), t = (i % 2 ? 0.7 : -0.7) + Math.sin(a * 2 + i) * 0.25;
      const P = (u, v) => rot(x + u, y + v, t, x, y);
      poly([P(0, -6), P(3, -2), P(6, -1), P(4, 2), P(3, 5), P(0, 3), P(-3, 5), P(-4, 2), P(-6, -1), P(-3, -2)], i % 3 === 0 ? D(0.2) : D(0.72), 1.5);
      line([P(0, -4), P(0, 3)], 1, i % 3 === 0 ? K : W);
    }
    twinkle(f, 6, 73, 68, 10);
    twinkle(f, 30, 85, 81, 7);
    twinkle(f, 40, 110, 27, 6);
    // 舞う葉
    for (let i = 0; i < 3; i++) {
      const k = mod(f + i * 16, 48);
      const x = 141 - k * 0.45, y = 44 + i * 20 + Math.sin(k / 48 * TAU * 3) * 4 + k * 0.4;
      ell(x, y, 3.2, 1.8, i % 2 ? W : K, 1.2, k * 0.26);
    }
    // 雲
    const cx = 27 + Math.sin(a) * 3;
    mEll(cx, 34, 11, 6); mEll(cx - 4, 30, 6, 6); mEll(cx + 5, 31, 5, 5);
    paint(W, 1.8);
    line([[cx - 7, 37], [cx + 7, 37]], 1, D(0.5));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return english_brick_folly_tower_mono;
},
function(){
const volcanic_pumice_club_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const lift = Math.round(Math.sin(a) * 2);
    const cx = 89, cy = 62 + lift;
    // 柄
    cap([[30, 128], [72, 82 + lift]], 7.5, 8.5, (x, y) => (mod(x - y, 11) < 4 ? (bay(x, y) < 0.3 ? K : W) : (bay(x, y) < 0.85 ? K : W)), 3);
    line([[26, 124], [65, 81 + lift]], 1.6, W);
    ell(28, 130, 10, 10, lit(26, 127, 13, 13, 0, 0.95), 3);
    ell(28, 130, 4, 4, W, 2);
    ell(28, 130, 1.8, 1.8, K, 0);
    // 溶岩塊
    const rr = [44, 39, 46, 40, 37, 45, 42, 36, 43, 47, 39, 44, 38, 45, 41, 37];
    const pts = rr.map((r, i) => {
      const t = i / rr.length * TAU - 0.2;
      return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
    });
    poly(pts, lit(cx - 4, cy - 4, 52, 52, 0.55, 1.08), 3);
    // ごつごつした面
    const facets = [[[66, 36], [82, 22], [88, 38], [74, 46]], [[104, 24], [122, 40], [108, 46]], [[58, 60], [72, 62], [66, 78]], [[102, 80], [122, 70], [110, 92]], [[76, 82], [92, 84], [82, 96]]];
    for (const q of facets) {
      const p = q.map(v => [v[0] - 3, v[1] + 3 + lift]);
      poly(p, lit(cx - 10, cy - 14, 54, 54, 0.25, 0.95), 1.4);
      line([p[0], p[1]], 1.8, W);
    }
    for (const [x, y, r] of [[76, 30, 3], [98, 18, 2], [116, 54, 4], [66, 50, 2.5], [86, 70, 2], [120, 80, 2.5], [96, 94, 3], [62, 70, 2], [106, 34, 2.5], [88, 48, 1.8], [112, 66, 1.5]]) {
      ell(x - 3, y + 3 + lift, r, r * 0.8, K, 0);
      line(arcPts(x - 3, y + 3 + lift, r + 0.8, r * 0.8 + 0.8, 0.2, 2.2, 8), 1.2, W);
    }
    // 網目の亀裂
    const cracks = [
      [[92, 59], [82, 52], [80, 40], [70, 34], [63, 38]],
      [[80, 40], [86, 28], [82, 18]],
      [[92, 59], [101, 51], [102, 36], [112, 30], [115, 22]],
      [[102, 36], [94, 26], [97, 17]],
      [[92, 59], [106, 63], [112, 76], [127, 76]],
      [[106, 63], [119, 52], [132, 55]],
      [[92, 59], [90, 74], [98, 83], [93, 100]],
      [[90, 74], [76, 77], [71, 92]],
      [[82, 52], [68, 57], [52, 53]]
    ];
    const moved = cracks.map(c => c.map(p => [p[0] - 3, p[1] + 3 + lift]));
    const beat = (Math.sin(a * 3) + 1) / 2;
    for (const c of moved) cap(c, 2.4 + beat * 0.8, 0.9, K, 1.5);
    for (const c of moved) {
      mStroke(c, 1.7 + beat * 1.1, 0.5);
      paint((x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return Math.sin(d * 0.34 - a * 3) > -0.15 ? W : (bay(x, y) < 0.45 ? K : W);
      }, 0);
    }
    const hot = 7 + beat * 4;
    const star = [];
    for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; const r = i % 2 ? hot * 0.55 : hot; star.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
    poly(star, W, 2);
    ell(cx, cy, 2 + beat, 2 + beat, D(0.3), 0);
    // 根元の金輪
    cap([[62, 82 + lift], [75, 95 + lift]], 5.5, 5.5, cyl(58, 80, 0, 0.8), 2.5);
    line([[65, 82 + lift], [75, 92 + lift]], 1.4, W);
    ell(68.5, 88.5 + lift, 2.6, 2.6, K, 1);
    // 火の粉
    const src = [[47, 42], [62, 27], [132, 46], [122, 98], [38, 72], [134, 74], [102, 112], [108, 28], [58, 110]];
    for (let i = 0; i < src.length; i++) {
      const k = mod(f + i * 11, 24);
      if (k > 19) continue;
      const x = src[i][0] + Math.sin(k / 24 * TAU + i) * 3, y = src[i][1] - k * 0.6;
      const r = k < 7 ? 3 : k < 14 ? 2.2 : 1.3;
      poly([[x, y - r - 1], [x + r, y], [x, y + r + 1], [x - r, y]], W, 1.6);
      if (k < 14) line([[x, y + r + 3], [x, y + r + 6]], 1.4, K);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_pumice_club_mono;
},
function(){
const porcelain_berry_twig_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const vine = [[14, 33], [30, 23], [52, 28], [72, 19], [94, 28], [116, 20], [137, 29]];
    cap(vine, 3.8, 2.4, hatch(5, 1, 1, 3), 2.5);
    line(vine.map(p => [p[0], p[1] - 2]), 1.2, W);
    // 巻きひげ
    for (const [x, y, d] of [[46, 28, -1], [112, 22, 1]]) {
      const p = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26 * TAU * 1.6, r = 9 - i * 0.28;
        p.push([x + d * (i * 0.45 + Math.sin(t) * r * 0.5), y - 2 - (1 - Math.cos(t)) * r * 0.45]);
      }
      line(p, 1.8, K);
    }
    const leafShape = [[0, -1], [0.36, -0.5], [0.95, -0.62], [0.66, -0.08], [1.08, 0.32], [0.5, 0.42], [0.34, 0.95], [0, 0.62], [-0.34, 0.95], [-0.5, 0.42], [-1.08, 0.32], [-0.66, -0.08], [-0.95, -0.62], [-0.36, -0.5]];
    const leaf = (x, y, s, t0, ph) => {
      const t = t0 + Math.sin(a * 2 + ph) * 0.07;
      const P = (u, v) => rot(x + u * s, y + v * s, t, x, y);
      poly(leafShape.map(q => P(q[0], q[1])), grad(x - s, y - s, x + s, y + s, 0.05, 0.72), 2.5);
      const c = P(0, 0.55);
      for (const q of [[0, -0.8], [0.72, -0.46], [-0.72, -0.46], [0.75, 0.25], [-0.75, 0.25]]) {
        const e = P(q[0], q[1]);
        line([[c[0] + 1, c[1] + 1], [e[0] + 1, e[1] + 1]], 1, K);
        line([c, e], 1.3, W);
      }
    };
    leaf(31, 43, 21, -0.5, 0);
    leaf(98, 45, 23, 0.35, 2);
    leaf(62, 38, 15, 2.9, 4);
    leaf(127, 46, 14, 0.8, 1);
    const kinds = [
      (x, y, r) => lit(x, y, r * 1.15, r * 1.15, -0.25, 0.55),
      (x, y, r) => lit(x, y, r * 1.2, r * 1.2, 0.3, 1),
      (x, y, r) => lit(x, y, r * 1.1, r * 1.1, 0.7, 1.2),
      (x, y, r) => (px, py) => (mod(px, 4) < 2 && mod(py + (px >> 2) * 2, 4) < 2 ? K : (bay(px, py) < clamp((px - x + py - y) / (r * 2)) * 0.6 ? K : W))
    ];
    const clusters = [
      [0, 30, 28, [[22, 68, 10, 0], [41, 69, 10.5, 2], [31, 83, 11, 1], [18, 87, 8, 3], [43, 92, 9, 0], [30, 101, 8.5, 2]]],
      [2.2, 72, 22, [[63, 66, 10, 3], [83, 68, 10.5, 0], [73, 81, 12, 2], [59, 91, 9.5, 1], [87, 92, 10, 3], [72, 103, 11, 0], [75, 123, 8, 1]]],
      [4.1, 114, 24, [[104, 67, 9.5, 1], [123, 69, 9, 3], [113, 81, 11.5, 0], [129, 92, 7.5, 2], [103, 98, 9.5, 2], [117, 106, 8, 1]]]
    ];
    for (const [ph, sx, sy, berries] of clusters) {
      const sw = Math.sin(a + ph) * 3;
      for (const [x, y] of berries) line([[sx, sy], [sx + (x - sx) * 0.25 + sw * 0.4, sy + (y - sy) * 0.65], [x + sw * (y - sy) / 70, y]], 2.2, K);
      for (const [x0, y, r, kind] of berries) {
        const x = x0 + sw * (y - sy) / 70;
        ell(x, y, r, r, kinds[kind](x, y, r), 2.5);
        line(arcPts(x, y, r - 2.5, r - 2.5, 3.4, 4.5, 8), 2, W);
        ell(x - r * 0.35, y - r * 0.4, r * 0.18, r * 0.18, W, 0.5);
        line(arcPts(x, y, r - 2, r - 2, 0.4, 1.3, 6), 1.2, W);
        dot(x + 1, y + r - 2, K); dot(x + 2, y + r - 2, K);
      }
    }
    twinkle(f, 4, 19 + Math.sin(a) * 2, 64, 9);
    twinkle(f, 20, 70 + Math.sin(a + 2.2) * 2, 77, 10);
    twinkle(f, 34, 110 + Math.sin(a + 4.1) * 2, 76, 9);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_berry_twig_mono;
},
function(){
const mon_vinyl_record_phantom_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const hop = -Math.round(Math.abs(Math.sin(a * 2)) * 4);
    const cx = 76, cy = 80 + hop;
    const spin = a * 2;
    const tilt = Math.sin(a * 2) * 0.22;
    // 手足
    for (const s of [-1, 1]) {
      const up = s * Math.sin(a * 4);
      cap([[cx + s * 46, cy + 8], [cx + s * 54, cy + 10 - up * 8]], 2.6, 2.6, K, 1.5);
      ell(cx + s * 56, cy + 9 - up * 10, 7, 7, lit(cx + s * 56 - 1, cy + 8 - up * 10, 9, 9, -0.2, 0.6), 2.5);
      cap([[cx + s * 18, cy + 43], [cx + s * 20, 133 + Math.min(0, hop + 2)]], 3, 3, K, 1.5);
      ell(cx + s * 23, 135 + Math.min(0, hop + 2), 12, 6, lit(cx + s * 21, 132 + hop, 14, 8, 0.45, 1), 2.5);
    }
    ell(cx, cy, 49, 49, K, 3);
    // 溝と虹の反射
    shade(() => mEll(cx, cy, 48, 48), (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      if (r > 45.5) return dx + dy < -20 && r < 47.5 ? W : K;
      const th = Math.atan2(dy, dx);
      const sheen = Math.cos((th - spin * 0.5) * 2);
      const groove = Math.floor(r) % 4 === 0;
      if (r > 27 && sheen > 0.5) {
        const band = mod(Math.floor((r - 27) / 4) + Math.floor(f / 4), 4);
        const power = (sheen - 0.5) * 2;
        if (band === 0) return bay(x, y) < power ? W : K;
        if (band === 1) return mod(x + y, 4) < 2 && power > 0.3 ? W : K;
        if (band === 2) return bay(x, y) < power * 0.6 ? W : K;
        return mod(x, 3) === 0 && mod(y, 3) === 0 ? W : K;
      }
      return groove && bay(x, y) < 0.5 ? W : K;
    });
    line(arcPts(cx, cy, 40, 40, 3.5 + Math.sin(a) * 0.2, 4.3 + Math.sin(a) * 0.2), 2, W);
    // 中央ラベル
    ell(cx, cy, 25, 25, lit(cx - 4, cy - 5, 36, 36, -0.15, 0.55), 0);
    line(arcPts(cx, cy, 26, 26, 0, TAU, 48), 2, W);
    for (let i = 0; i < 6; i++) {
      const t = spin + i / 6 * TAU;
      ell(cx + Math.cos(t) * 21, cy + Math.sin(t) * 21, 1.8, 1.8, W, 1);
    }
    const F = (x, y) => rot(cx + x, cy + y, tilt, cx, cy);
    const blink = f === 17 || f === 18 || f === 40;
    for (const s of [-1, 1]) {
      const e = F(s * 9, -3);
      if (blink) { line([[e[0] - 4, e[1]], [e[0], e[1] + 3], [e[0] + 4, e[1]]], 2.4, K); }
      else {
        ell(e[0], e[1], 5.5, 7.5, W, 2);
        ell(e[0] - s * 0.5, e[1] + 1, 3.6, 5.5, K, 0);
        ell(e[0] - s - 1, e[1] - 1.5, 1.6, 1.8, W, 0);
      }
      const b = F(s * 15, 7);
      for (let i = -1; i <= 1; i++) line([[b[0] + i * 3 + 1, b[1] - 2], [b[0] + i * 3 - 1, b[1] + 1]], 1.2, K);
    }
    poly([F(-7, 8), F(7, 8), F(4, 15), F(0, 17), F(-4, 15)], K, 1.5);
    poly([F(-3, 14), F(0, 12), F(3, 14), F(0, 16)], W, 0);
    const h = F(0, -15);
    ell(h[0], h[1], 2.2, 2.2, K, 1);
    // 飛び出す音符
    const starts = [[30, 36, 0], [122, 38, 16], [70, 27, 32], [132, 62, 8], [21, 66, 40]];
    for (let i = 0; i < starts.length; i++) {
      const [x, y, ph] = starts[i];
      const k = mod(f + ph, 48);
      if (k > 36) continue;
      const nx = x + (x - cx) * k / 340 + Math.sin(k / 48 * TAU * 2) * 2, ny = y - k * 0.32;
      mEll(nx, ny + 9, 4, 3, -0.4);
      mStroke([[nx + 3, ny + 9], [nx + 3, ny - 3]], 1.1);
      if (i % 2) mStroke([[nx + 3, ny - 3], [nx + 8, ny], [nx + 8, ny + 5]], 1.3, 0.8);
      else { mEll(nx + 11, ny + 7, 4, 3, -0.4); mStroke([[nx + 14, ny + 7], [nx + 14, ny - 5]], 1.1); mStroke([[nx + 3, ny - 3], [nx + 14, ny - 5]], 2); }
      paint(W, 2);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_vinyl_record_phantom_mono;
},
function(){
const pendulum_frisbee_ride_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const sw = Math.sin(a) * 0.42;
    const px = 78, py = 32;
    const P = (x, y) => rot(px + x, py + y, -sw, px, py);
    // 土台
    poly([[18, 133], [138, 133], [134, 141], [22, 141]], grad(0, 133, 0, 141, 0.3, 0.9), 2);
    for (let x = 27; x < 132; x += 14) poly([[x, 135], [x + 6, 135], [x + 2, 139], [x - 4, 139]], W, 0);
    // 白い支柱
    for (const s of [-1, 1]) {
      cap([[px + s * 5, py], [px + s * 50, 132]], 4.5, 6, s < 0 ? W : D(0.14), 2.5);
      line([[px + s * 7, py + 8], [px + s * 51, 130]], 1.4, D(0.6));
      for (const y of [60, 90, 114]) {
        const x = px + s * (5 + (y - py) / 100 * 45);
        line([[x - 6, y + s * 2], [x + 6, y - s * 2]], 3, K);
      }
      poly([[px + s * 41, 128], [px + s * 57, 128], [px + s * 59, 134], [px + s * 38, 134]], D(0.6), 2);
    }
    // 振り子の腕
    cap([P(0, 0), P(0, 68)], 4.5, 4.5, D(0.3), 2.5);
    line([P(-1.5, 4), P(-1.5, 66)], 1.6, W);
    for (let y = 14; y < 60; y += 13) line([P(-4, y), P(4, y + 5)], 1.6, K);
    // 座席円盤
    const rx = 28, ry = 11, spin = a * 2;
    const E = (t, w, h, dy) => P(Math.cos(t) * w, 73 + dy + Math.sin(t) * h);
    const ring = (dy, w, h) => Array.from({ length: 36 }, (_, i) => E(i / 36 * TAU, w, h, dy));
    poly(ring(8, rx - 2, ry), D(0.85), 2.5);
    poly(ring(0, rx, ry), W, 2.5);
    for (let i = 0; i < 10; i++) {
      const t = spin + i / 10 * TAU;
      poly([P(0, 73), E(t, rx - 2, ry - 1, 0), E(t + TAU / 20, rx - 2, ry - 1, 0), E(t + TAU / 10, rx - 2, ry - 1, 0)], i % 2 ? D(0.62) : (i % 4 ? D(0.2) : W), 0);
    }
    line(ring(0, rx - 2, ry - 1).concat([E(0, rx - 2, ry - 1, 0)]), 1.2, K);
    for (let i = 0; i < 9; i++) { const q = E(spin + i / 9 * TAU, rx - 4, ry - 2, 8); if (Math.sin(spin + i / 9 * TAU) > -0.1) ell(q[0], q[1], 1.3, 1.3, W, 0); }
    // 乗客 (奥から手前へ)
    const riders = [];
    for (let i = 0; i < 5; i++) riders.push([spin / 2 + i / 5 * TAU + 0.4, i]);
    riders.sort((p, q) => Math.sin(p[0]) - Math.sin(q[0]));
    for (const [t, i] of riders) {
      const q = E(t, rx - 3, ry - 3, -3);
      poly([[q[0] - 4, q[1] - 2], [q[0] + 4, q[1] - 2], [q[0] + 5, q[1] + 4], [q[0] - 5, q[1] + 4]], i % 2 ? K : D(0.45), 1.5);
      ell(q[0], q[1] - 6, 4, 4, W, 1.5);
      shade(() => mPoly([[q[0] - 5, q[1] - 12], [q[0] + 5, q[1] - 12], [q[0] + 5, q[1] - 8], [q[0] - 5, q[1] - 8]]), i % 2 ? K : D(0.4));
      dot(q[0] - 1.5, q[1] - 5.5, K); dot(q[0] + 1.5, q[1] - 5.5, K);
    }
    const c = P(0, 73);
    ell(c[0], c[1], 6, 4, lit(c[0] - 1, c[1] - 1, 7, 6, -0.2, 0.7), 2);
    ell(px, py, 11, 11, lit(px - 3, py - 3, 13, 13, 0.1, 0.95), 2.5);
    ell(px, py, 5, 5, W, 2);
    for (let i = 0; i < 4; i++) { const t = a * 2 + i / 4 * TAU; dot(px + Math.cos(t) * 2.5, py + Math.sin(t) * 2.5, K); }
    // 旗
    const fl = Math.round(Math.sin(a * 4) * 2);
    line([[78, 22], [78, 13]], 2);
    poly([[80, 12], [96, 15 + fl], [80, 20]], D(0.4), 1.5);
    // 勢いの線
    const v = Math.cos(a);
    if (Math.abs(v) > 0.5) {
      const d = v > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) line([P(d * (32 + i), 56 + i * 10), P(d * (36 + i), 54 + i * 10), P(d * (39 + i), 51 + i * 10)], 1.8, K);
    }
    for (let i = 0; i < 8; i++) if ((Math.floor(f / 4) + i) % 2 === 0) ell(29 + i * 14, 137, 1.6, 1.6, W, 1);
    twinkle(f, 10, 34, 42, 10);
    twinkle(f, 34, 124, 48, 9);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pendulum_frisbee_ride_mono;
},
function(){
const electric_waffle_cone_iron_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const open = Math.round(Math.sin(a) * 3);
    // 本体下側
    for (const x of [22, 74]) poly([[x, 132], [x + 13, 132], [x + 11, 140], [x + 2, 140]], D(0.6), 2);
    mEll(55, 122, 43, 14); mPoly([[12, 103], [98, 103], [98, 122], [12, 122]]);
    paint(cyl(10, 100, 0.08, 0.72), 3);
    line(arcPts(55, 117, 40, 13, 0.25, 2.9, 24), 1.4, K);
    line(arcPts(55, 113, 40, 13, 0.3, 2.85, 24), 1.4, W);
    ell(55, 129, 11, 4.5, W, 2);
    ell(50, 129, 2, 2, f % 24 < 12 ? K : W, 0.8);
    ell(60, 129, 2, 2, f % 24 < 12 ? W : K, 0.8);
    ell(55, 103, 43, 15, W, 3);
    shade(() => mEll(55, 103, 42, 14), grad(20, 92, 90, 116, -0.2, 0.55));
    ell(55, 103, 35, 11.5, D(0.75), 1.5);
    // 薄い生地と格子
    ell(55, 102, 31, 9.5, (x, y) => {
      if (mod(x + y * 2, 11) < 2 || mod(x - y * 2, 11) < 2) return K;
      return bay(x, y) < clamp((x - 34 + (y - 96) * 2) / 90) * 0.55 ? K : W;
    }, 1.5);
    // 上蓋
    const o = open;
    poly([[88, 84], [98, 84], [99, 108], [87, 108]], cyl(86, 101, 0.2, 0.85), 2.5);
    const lid = [[95, 86], [90, 70 - o], [76, 52 - o * 1.6], [52, 40 - o * 2], [28, 43 - o * 2.4], [13, 56 - o * 2.4], [13, 70 - o * 2], [28, 82 - o * 1.4], [58, 86 - o * 0.7], [93, 95]];
    poly(lid, lit(46, 50 - o, 66, 58, -0.15, 0.82), 3);
    line([[14, 69 - o * 2], [28, 79 - o * 1.4], [58, 82 - o * 0.7], [93, 91]], 2, K);
    line([[18, 65 - o * 2], [30, 74 - o * 1.4], [57, 77 - o * 0.7], [91, 85]], 2, W);
    const lx = 50, ly = 61 - o * 1.8;
    ell(lx, ly, 27, 13, D(0.3), 2, 0.12);
    shade(() => mEll(lx, ly, 25, 11.5, 0.12), (x, y) => (mod(x + (y - ly) * 1.6, 10) < 2 || mod(x - (y - ly) * 1.6, 10) < 2 ? K : (bay(x, y) < 0.14 ? K : W)));
    line(arcPts(lx - 4, ly - 2, 30, 17, 3.5, 4.5), 3, W);
    ell(15, 72 - o * 2.2, 7, 6, lit(13, 70 - o * 2, 9, 8, 0.2, 1), 2.5);
    // 巻き成形コーン
    ell(122, 132, 20, 7, grad(104, 128, 142, 138, 0.1, 0.8), 2.5);
    poly([[120, 41], [124, 41], [138, 122], [131, 127], [122, 129], [113, 127], [106, 122]], cyl(106, 140, -0.1, 0.7), 3);
    ell(122, 41, 3, 3, D(0.4), 2);
    line([[118, 54], [111, 116]], 2.4, W);
    line(arcPts(122, 119, 15, 6, 0.15, 3.0), 1.6, K);
    line(arcPts(122, 123, 15.5, 6, 0.2, 2.9), 1, D(0.6));
    line([[114, 88], [121, 91], [131, 83]], 1.2, K);
    line([[117, 66], [123, 68], [128, 62]], 1.2, K);
    // 湯気
    for (const [bx, ph, base] of [[34, 0, 88], [60, 16, 90], [80, 32, 88]]) {
      const k = mod(f + ph, 48) / 48, len = Math.sin(k * Math.PI);
      if (len < 0.3) continue;
      const p = [];
      for (let i = 0; i <= 10; i++) p.push([bx + Math.sin(i * 0.7 - a * 3 + ph) * 4, Math.max(13, base - k * 46 - i * 2.8 * len)]);
      mStroke(p, 1.4 + len * 1.7, 0.6);
      paint(W, 2);
    }
    twinkle(f, 8, 30, 46 - o * 2, 9);
    twinkle(f, 32, 126, 62, 8);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_waffle_cone_iron_mono;
},
function(){
const calligraphy_felt_mat_roll_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const felt = d => (x, y) => {
      const h = hash(x, y);
      if (h < 0.035) return W;
      return bay(x, y) < d ? K : W;
    };
    const flap = Math.sin(a) * 4;
    // ほどけた端
    const sheet = [[24, 92], [112, 92], [128, 122 - flap * 0.4], [138, 119 - flap], [141, 126 - flap], [128, 133], [38, 134], [20, 108]];
    poly(sheet, felt(0.8), 3);
    line([[38, 130], [126, 129], [138, 123 - flap]], 2.2, W);
    line([[40, 126], [124, 125]], 1, D(0.5));
    for (let x = 46; x < 122; x += 9) line([[x, 112 + (x % 3)], [x + 5, 122]], 1, D(0.35));
    // 巻いた胴
    mPoly([[36, 43], [119, 43], [119, 107], [36, 107]]);
    mEll(119, 75, 17, 32);
    paint((x, y) => {
      const v = (y - 43) / 64;
      const d = 0.56 + clamp(Math.abs(v - 0.28) * 1.15) * 0.45;
      return felt(d)(x, y);
    }, 3);
    line([[38, 54], [116, 54]], 2.4, D(0.25));
    line([[40, 58], [112, 58]], 1, D(0.5));
    // 渦巻きの小口
    ell(37, 75, 19, 32, felt(0.66), 2.5);
    const spiral = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90 * TAU * 3 + 1.2, r = 1 - i / 98;
      spiral.push([37 + Math.cos(t) * 16.5 * r, 75 + Math.sin(t) * 29 * r]);
    }
    line(spiral, 3.6, K);
    line(spiral.map(p => [p[0] - 1, p[1] - 2]), 1.4, W);
    ell(37, 75, 2, 3, K, 0);
    // 赤い組み紐
    const braid = (x, y) => (mod(x + y, 6) < 2 || mod(x - y, 12) === 0 ? K : W);
    for (const x of [72, 87]) {
      cap([[x, 42], [x + 4, 56], [x + 5, 75], [x + 4, 94], [x, 108]], 4.6, 4.6, braid, 2.5);
      line([[x - 2, 45], [x + 2, 58], [x + 2, 90]], 1.2, W);
    }
    // 結び目と房
    const s = Math.sin(a) * 6, s2 = Math.sin(a + 1.3) * 5;
    for (const [x1, y1, x2, y2] of [[68 + s, 125, 64 + s * 1.3, 136], [94 + s2, 120, 100 + s2 * 1.3, 130]]) {
      cap(bez([84, 74], [(84 + x1) / 2 - 6, 100], [x1, y1]), 2.6, 2.6, braid, 2);
      poly([[x1 - 3, y1], [x1 + 4, y1 - 1], [x2 + 8, y2 + 5], [x2 + 1, y2 + 7], [x2 - 6, y2 + 4]], W, 2);
      for (let i = -1; i <= 1; i++) line([[x1 + i * 1.5, y1 + 3], [x2 + i * 4 + 1, y2 + 5]], 1, K);
      cap([[x1 - 3, y1], [x1 + 4, y1 - 1]], 2.4, 2.4, D(0.5), 1.5);
    }
    for (const sg of [-1, 1]) {
      cap(bez([84, 73], [84 + sg * 26, 52 + s * sg * 0.3], [84 + sg * 17, 80]), 3, 3, braid, 2);
      line(bez([84, 73], [84 + sg * 26, 52 + s * sg * 0.3], [84 + sg * 17, 80]), 1, W);
    }
    ell(84, 74, 8, 7, braid, 2.5);
    line(arcPts(84, 74, 5, 4, 3.4, 5.2), 1.6, W);
    // 筆
    line([[96, 33], [132, 15]], 7, K);
    line([[97, 33], [131, 16]], 3, W);
    line([[108, 27], [112, 25]], 3, K);
    poly([[97, 29], [101, 37], [88, 42], [79, 42], [86, 36]], K, 2);
    line([[86, 39], [96, 34]], 1.2, W);
    twinkle(f, 6, 52, 49, 8);
    twinkle(f, 30, 122, 52, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_felt_mat_roll_mono;
},
function(){
const canopy_reading_nook_pod_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const glow = (Math.sin(a * 2) + 1) / 2;
    bake('nook', () => {
      // 木の筐体
      for (const x of [20, 122]) poly([[x, 130], [x + 14, 130], [x + 11, 141], [x + 3, 141]], D(0.65), 2.5);
      poly([[18, 18], [138, 18], [142, 23], [142, 132], [14, 132], [14, 23]], W, 3);
      shade(() => mPoly([[15, 20], [141, 20], [141, 131], [15, 131]]), (x, y) => {
        const w = y + Math.sin(x * 0.11 + Math.floor(y / 9) * 2) * 2.5;
        return mod(Math.round(w), 7) === 0 ? K : (bay(x, y) < 0.16 ? K : W);
      });
      poly([[11, 14], [145, 14], [145, 24], [11, 24]], grad(0, 14, 0, 25, 0, 0.8), 2.5);
      // 本の段 (左右と下)
      const books = (x0, x1, y1, seed) => {
        poly([[x0, y1 - 24], [x1, y1 - 24], [x1, y1], [x0, y1]], D(0.9), 2);
        let x = x0 + 1, i = seed;
        while (x < x1 - 3) {
          const w = Math.min(x1 - x - 1, 4 + (i * 3) % 4), h = 14 + (i * 5) % 8;
          const tone = [W, D(0.45), W, D(0.2)][i % 4];
          poly([[x, y1 - h], [x + w - 1, y1 - h], [x + w - 1, y1 - 1], [x, y1 - 1]], tone, 1);
          line([[x, y1 - h + 3], [x + w - 1, y1 - h + 3]], 1, i % 4 === 0 ? K : W);
          line([[x, y1 - 5], [x + w - 1, y1 - 5]], 1, i % 4 === 0 ? K : W);
          x += w + 1; i++;
        }
      };
      books(19, 39, 56, 1); books(19, 39, 88, 4); books(117, 137, 56, 2); books(117, 137, 88, 7);
      books(19, 47, 127, 3); books(109, 137, 127, 5);
      // 丸いくり抜き
      ell(78, 74, 45, 45, W, 3);
      shade(() => mEll(78, 74, 44, 44), grad(40, 40, 116, 112, 0.05, 0.75));
      line(arcPts(78, 74, 41.5, 41.5, 0, TAU, 60), 1.2, K);
      ell(78, 74, 37, 37, D(0.7), 2.5);
      line([[78, 37], [78, 48]], 1.6, K);
    });
    // 読書灯の明かり
    const R = 24 + glow * 6;
    shade(() => mEll(78, 57, R, R * 0.9), (x, y) => {
      const d = Math.hypot(x - 78, y - 57) / R;
      return g[y * S + x] === K && Math.hypot(x - 78, y - 74) < 36.5 && bay(x, y) < 0.85 - d * 0.75 ? W : g[y * S + x];
    });
    poly([[69, 55], [73, 46], [83, 46], [87, 55]], grad(69, 46, 89, 56, 0.1, 0.8), 2.5);
    ell(78, 58, 4.5, 3, W, 2);
    bake('cushion', () => {
      // 座面の布団とクッション
      mPoly([[47, 94], [109, 94], [102, 106], [90, 110], [66, 110], [54, 106]]);
      paint(W, 2.5);
      for (let x = 56; x < 104; x += 8) line([[x, 96], [x - 2, 108]], 1, D(0.55));
      const pillow = (cx, cy, r, t, tone) => {
        const P = (u, v) => rot(cx + u * r, cy + v * r, t, cx, cy);
        poly([P(-1, -0.9), P(0, -0.66), P(1, -0.9), P(0.74, 0), P(1, 0.9), P(0, 0.68), P(-1, 0.9), P(-0.76, 0)], tone, 2.5);
        const c = P(0, 0);
        ell(c[0], c[1], 1.8, 1.8, K, 1);
      };
      pillow(58, 84, 14, -0.3, lit(54, 79, 20, 20, -0.2, 0.65));
      pillow(99, 85, 13, 0.34, (x, y) => (mod(x, 6) < 2 || mod(y, 6) < 2 ? (bay(x, y) < 0.5 ? K : W) : W));
      // 開いた本
      poly([[64, 92], [77, 96], [79, 107], [65, 103]], W, 2);
      poly([[79, 96], [92, 92], [92, 103], [79, 107]], D(0.08), 2);
      for (let i = 0; i < 3; i++) {
        line([[67, 95 + i * 3], [75, 98 + i * 3]], 1, K);
        line([[81, 98 + i * 3], [89, 95 + i * 3]], 1, K);
      }
      // 手前の縁
      cap(arcPts(78, 74, 40.5, 40.5, 0.75, 2.39, 20), 4, 4, grad(50, 100, 110, 120, 0, 0.5), 2);
    });
    // 舞う光の粒
    for (let i = 0; i < 5; i++) {
      const k = mod(f + i * 10, 48);
      const x = 60 + i * 9 + Math.sin(k / 48 * TAU + i) * 3, y = 84 - k * 0.55;
      if (k > 6 && k < 40) { dot(x, y, W); dot(x + 1, y, W); dot(x, y + 1, W); dot(x + 1, y + 1, W); }
    }
    for (let i = 0; i < 6; i++) {
      const t = Math.PI * (0.15 + i * 0.14);
      const r0 = 11, r1 = 14 + glow * 4;
      line([[78 + Math.cos(t) * r0, 58 + Math.sin(t) * r0], [78 + Math.cos(t) * r1, 58 + Math.sin(t) * r1]], 1.4, W);
    }
    twinkle(f, 12, 100, 54, 7);
    twinkle(f, 36, 55, 62, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canopy_reading_nook_pod_mono;
},
function(){
const laser_tachometer_beam_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const on = f % 16 < 11;
    const bob = Math.round(Math.sin(a) * 1.4);
    // 握り
    poly([[34, 80 + bob], [62, 80 + bob], [52, 128 + bob], [48, 134 + bob], [27, 134 + bob], [22, 128 + bob]], cyl(20, 62, 0.45, 0.95), 3);
    line([[36, 86 + bob], [27, 126 + bob]], 2, W);
    for (let i = 0; i < 5; i++) line([[36 - i * 1.8, 96 + bob + i * 7], [52 - i * 1.8, 98 + bob + i * 7]], 2.4, K);
    line([[37, 97 + bob], [49, 99 + bob]], 1, W);
    // 引き金
    line([[60, 82 + bob], [78, 86 + bob], [70, 103 + bob], [55, 104 + bob]], 3, K);
    poly([[60, 82 + bob], [67, 83 + bob], [63, 96 + bob], [57, 96 + bob]], D(0.3), 2);
    // 胴体
    poly([[17, 46 + bob], [28, 38 + bob], [80, 38 + bob], [96, 46 + bob], [96, 72 + bob], [80, 84 + bob], [26, 84 + bob], [15, 72 + bob]], grad(0, 36 + bob, 0, 86 + bob, 0.25, 0.92), 3);
    line([[20, 47 + bob], [29, 42 + bob], [79, 42 + bob], [92, 48 + bob]], 2, W);
    line([[19, 76 + bob], [92, 74 + bob]], 1.4, W);
    // 画面: 回転の波形
    poly([[31, 46 + bob], [74, 46 + bob], [74, 70 + bob], [31, 70 + bob]], W, 2.5);
    shade(() => mPoly([[33, 48 + bob], [72, 48 + bob], [72, 68 + bob], [33, 68 + bob]]), (x, y) => (x % 8 === 0 && y % 2 === 0) || (y % 7 === 0 && x % 2 === 0) ? K : W);
    const wave = [];
    for (let x = 34; x <= 71; x++) wave.push([x, 58 + bob + (mod(x + f * 2, 16) < 4 ? -7 : mod(x + f * 2, 16) < 6 ? 4 : 0)]);
    line(wave, 2, K);
    // 表示灯
    const lamp = f % 12 < 6;
    ell(22, 58 + bob, 4.5, 4.5, lamp ? W : D(0.7), 2.5);
    if (lamp) for (let i = -2; i <= 2; i++) { const t = Math.PI + i * 0.5; line([[22 + Math.cos(t) * 8, 58 + bob + Math.sin(t) * 8], [22 + Math.cos(t) * 12, 58 + bob + Math.sin(t) * 12]], 2, K); }
    ell(84, 56 + bob, 4, 4, W, 2);
    ell(84, 68 + bob, 3, 3, D(0.4), 2);
    // 先端レンズ
    poly([[95, 50 + bob], [103, 52 + bob], [103, 70 + bob], [95, 72 + bob]], cyl(94, 104, 0, 0.8), 2.5);
    ell(103, 61 + bob, 3.5, 8, D(0.6), 2);
    ell(103, 59 + bob, 1.4, 2.6, W, 0);
    // 回転する被測定軸
    const cx = 130, cy = 61, spin = a * 4;
    cap([[cx, cy + 24], [cx, 122]], 4, 4, cyl(cx - 5, cx + 5, 0, 0.8), 2);
    poly([[cx - 13, 120], [cx + 13, 120], [cx + 14, 130], [cx - 14, 130]], grad(0, 120, 0, 130, 0.2, 0.85), 2.5);
    ell(cx, cy, 13, 26, lit(cx - 3, cy - 6, 18, 32, -0.1, 0.8), 3);
    for (let i = 0; i < 4; i++) {
      const t = spin + i * TAU / 4;
      line([[cx, cy], [cx + Math.cos(t) * 10, cy + Math.sin(t) * 22]], 2.4, K);
    }
    const mt = spin + 0.6;
    ell(cx + Math.cos(mt) * 8, cy + Math.sin(mt) * 16, 3, 4.5, W, 1.5);
    ell(cx, cy, 3.5, 5, K, 1);
    line(arcPts(cx, cy, 17, 31, -1.25, -0.45), 1.8, K);
    line(arcPts(cx, cy, 17, 31, 0.45, 1.25), 1.8, K);
    // 光線
    if (on) {
      cap([[108, 61 + bob], [121, 61 + bob]], 2, 2, W, 2);
      for (let x = 108; x < 121; x += 5) dot(x + (f % 5), 61 + bob, K);
      spark(121, 61 + bob, 7 + (f % 4 < 2 ? 2 : 0));
      spark(106, 61 + bob, 4);
    } else {
      for (let x = 109; x < 120; x += 4) { dot(x, 61 + bob, K); dot(x + 1, 61 + bob, K); }
    }
    twinkle(f, 20, 88, 42 + bob, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return laser_tachometer_beam_mono;
},
function(){
const harbor_fish_cleaning_table_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    bake('table', () => {
      // 桟橋の板
      poly([[13, 134], [143, 134], [143, 143], [13, 143]], D(0.3), 2);
      for (let x = 34; x < 140; x += 26) line([[x, 134], [x - 3, 143]], 1.6, K);
      // 脚と下棚
      for (const x of [23, 129]) cap([[x, 90], [x, 134]], 3.5, 3.5, cyl(x - 4, x + 4, 0.05, 0.85), 2);
      cap([[44, 90], [44, 126]], 2.5, 2.5, D(0.7), 2);
      cap([[110, 90], [110, 126]], 2.5, 2.5, D(0.7), 2);
      poly([[24, 113], [128, 113], [128, 119], [24, 119]], grad(0, 113, 0, 120, 0, 0.7), 2);
      // バケツ
      poly([[62, 119], [90, 119], [87, 137], [65, 137]], cyl(60, 92, 0.1, 0.8), 2.5);
      line(arcPts(76, 119, 14, 9, 3.2, 6.2), 1.8, K);
      line([[63, 125], [89, 125]], 1.6, K);
      // 天板
      poly([[24, 68], [132, 68], [144, 88], [12, 88]], W, 3);
      shade(() => mPoly([[24, 69], [131, 69], [142, 87], [14, 87]]), (x, y) => (mod(x * 2 + y * 3, 47) < 8 ? (bay(x, y) < 0.3 ? K : W) : (bay(x, y) < 0.08 ? K : W)));
      poly([[12, 88], [144, 88], [144, 98], [12, 98]], grad(0, 88, 0, 99, 0.15, 0.75), 3);
      line([[14, 91], [142, 91]], 1.6, W);
      // 流し
      poly([[87, 71], [128, 71], [134, 85], [85, 85]], D(0.72), 2);
      poly([[90, 77], [130, 77], [132, 84], [89, 84]], D(0.28), 1);
      ell(111, 81, 4, 1.8, K, 1);
      // まな板と魚
      poly([[29, 72], [78, 72], [81, 85], [24, 85]], D(0.16), 2);
      poly([[68, 78], [80, 70], [78, 78], [81, 85]], D(0.6), 2);
      mEll(50, 77, 21, 7.5);
      paint((x, y) => {
        if (y < 75) return bay(x, y) < 0.8 ? K : W;
        return x > 42 && mod(x + (y % 8 < 4 ? 0 : 3), 6) === 0 && y % 4 < 2 ? K : W;
      }, 2);
      line(arcPts(36, 77, 6, 7, -1.1, 1.1), 1.4, K);
      ell(33, 76, 2.4, 2.4, W, 1); dot(33, 76, K); dot(34, 76, K);
      // 水抜き溝
      for (let x = 20; x < 138; x += 8) line([[x, 95], [x + 4, 95]], 1.6, K);
      // 包丁
      poly([[55, 66], [76, 63], [78, 68], [57, 70]], W, 1.8);
      cap([[76, 65], [85, 63]], 2.6, 2.6, D(0.75), 1.8);
      // 蛇口
      const pipe = [[134, 70], [134, 36], [130, 28], [122, 26], [113, 28], [109, 36], [109, 45]];
      cap(pipe, 4.5, 4.5, D(0.55), 3);
      line(pipe.map(p => [p[0] - 1.5, p[1] - 1.5]), 1.6, W);
      cap([[105, 46], [113, 46]], 3.5, 3.5, D(0.3), 2);
      cap([[134, 50], [143, 50]], 2.4, 2.4, D(0.5), 1.8);
      ell(142, 50, 2.5, 7, W, 2);
      ell(134, 70, 7, 3, W, 2);
    });
    // 流れる水
    const wob = y => Math.round(Math.sin(y * 0.3 - a * 4) * 1.2);
    const stream = [];
    for (let y = 51; y <= 80; y += 4) stream.push([109 + wob(y), y]);
    stream.push([109, 81]);
    cap(stream, 2.6, 2.6, (x, y) => (mod(y - f * 3, 9) < 3 ? (x % 2 ? K : W) : W), 1.8);
    for (let i = 0; i < 6; i++) {
      const k = mod(f + i * 4, 12) / 12, d = i % 2 ? 1 : -1;
      const x = 109 + d * (4 + k * 12 + i), y = 80 - Math.sin(k * Math.PI) * (7 + i);
      ell(x, y, 1.6 - k * 0.6, 1.6 - k * 0.6, W, 1.3);
    }
    line(arcPts(109, 81, 5 + (f % 8), 2 + (f % 8) * 0.3, 0.3, 2.8), 1.2, W);
    // 脇の排水の滴
    const k = f % 16;
    if (k < 11) ell(139, 102 + k * k * 0.22, 1.8, 2.6, W, 1.6);
    twinkle(f, 4, 33, 66, 9);
    twinkle(f, 20, 132, 40, 7);
    twinkle(f, 34, 82, 90, 8);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_fish_cleaning_table_mono;
}
]);
