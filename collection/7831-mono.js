window.pixelBatch("7831-mono",[
function(){
const butterfly_proboscis_mono = (() => {
  // くるんと伸び縮みする蝶の口吻　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function wing() {
    const w = [[52, 58], [40, 34], [26, 14], [17, 15], [13, 28], [16, 44], [13, 58], [17, 74], [16, 92], [22, 106], [34, 100], [44, 88]];
    poly(w, K, 2);
    for (const q of [[13, 28], [13, 58], [16, 92], [34, 100]]) seg(46, 70, q[0] + 6, q[1], dz(0.35), 1);
    seg(46, 62, 22, 20, dz(0.35), 1);
    ell(24, 28, 7, 9, W, 0, -0.5); ell(23, 29, 3, 4, dz(0.3), 0, -0.5);
    ell(20, 70, 5, 6, W, 0); ell(26, 90, 4, 4, W, 0); ell(33, 46, 3.5, 4.5, W, 0, -0.5);
    for (const [x, y] of [[15, 19], [14, 37], [15, 49], [14, 64], [17, 81], [19, 98], [30, 98]]) ell(x, y, 1.6, 1.6, W, 0);
  }
  function body() {
    // 胸の毛と脚
    for (const [a, b, c] of [[[50, 100], [42, 122], [28, 132]], [[60, 104], [62, 126], [52, 140]], [[70, 102], [84, 118], [82, 136]]]) {
      path([a, b, c], K, 5, 1.5); path([a, b], W, 1); seg(c[0], c[1], c[0] - 6, c[1] + 2, K, 3, 1);
    }
    ell(48, 96, 22, 20, (x, y) => (hash(x, y) < 0.14 ? W : K), 2);
    for (let a = 0; a < 22; a++) {
      const t = a / 22 * TAU, x = 48 + Math.cos(t) * 21, y = 96 + Math.sin(t) * 19;
      seg(x, y, x + Math.cos(t) * 5, y + Math.sin(t) * 5, K, 1.6);
    }
    arc(48, 96, 16, 14, 3.4, 4.9, W, 1.5);
    // 頭
    ell(68, 70, 27, 26, ball(68, 70, 27, 26, 0.55, 1.15), 2);
    arc(68, 70, 24, 23, 3.3, 4.5, W, 1.4);
    // 複眼
    ell(72, 66, 15, 17, K, 2);
    ell(72, 66, 14, 16, (x, y) => {
      const u = (x - 72) / 14, v = (y - 66) / 16;
      if (mod(x + (Math.floor(y / 4) & 1) * 2, 4) === 0 || mod(y, 4) === 0) return K;
      return bay(x, y) < clamp(0.25 + (u + v) * 0.55) ? K : W;
    }, 0);
    ell(66, 59, 4, 4.5, W, 0); dot(75, 72, W); dot(76, 72, W);
  }
  function scene(f, th) {
    bake("wing", wing);
    const sway = Math.sin(th) * 3;
    for (const [bx, by, ex, ey] of [[60, 47, 58 + sway, 18], [76, 46, 98 + sway, 16]]) {
      const p = bez([bx, by], [bx - 2, by - 18], [ex - 12, ey], [ex, ey], 14);
      path(p, K, 3, 1);
      ell(ex + 2, ey, 7, 4.5, hatch(3, 1, 1, 1), 2, ex > 70 ? 0.3 : -0.2);
    }
    bake("body", body);
    // 口吻：u=1 で伸び切る
    const u = 0.5 - 0.5 * Math.cos(th);
    const e = u * u * (3 - 2 * u);
    const n = 62, step = 1.25;
    let x = 80, y = 89, a = 0.95 - e * 0.3;
    const p = [[x, y]];
    for (let i = 0; i < n; i++) {
      const s = i / n;
      a += (1 - e) * (-0.01 - 0.42 * s * s * s - 0.05 * s) + e * 0.002;
      x += Math.cos(a) * step; y += Math.sin(a) * step;
      p.push([x, y]);
    }
    path(p, K, 9, 1);
    for (let i = 0; i < n; i += 1) {
      const w = 6 - i / n * 3.5;
      path([p[i], p[i + 1]], i % 5 < 3 ? W : dz(0.55), w);
    }
    ell(80, 89, 6, 5.5, hatch(3, 1, -1, 1), 2);
    const tip = p[n];
    if (u > 0.93) spark(tip[0] + 1, tip[1] - 12, 6);
    twinkle(f, 4, 124, 50, 7);
    twinkle(f, 28, 130, 92, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return butterfly_proboscis_mono;
},
function(){
const herb_decoction_pot_mono = (() => {
  // 漢方薬を煎じる土瓶型の煎じ薬鍋　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function pot() {
    // 竹の持ち手
    const h = bez([38, 80], [28, 14], [122, 14], [112, 80], 30);
    path(h, W, 9, 2);
    path(h.map(q => [q[0] + 1, q[1] + 2]), dz(0.45), 3);
    for (const i of [5, 10, 20, 25]) {
      const a = h[i - 1], b = h[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      seg(h[i][0] - dy / L * 4, h[i][1] + dx / L * 4, h[i][0] + dy / L * 4, h[i][1] - dx / L * 4, K, 2);
    }
    for (let k = 12; k <= 18; k++) seg(h[k][0] - 2, h[k][1] - 4, h[k][0] + 2, h[k][1] + 4, K, 1.6);
    // 注ぎ口
    poly([[44, 96], [26, 88], [13, 66], [22, 61], [34, 76], [48, 80]], grad(62, 96, 0.3, 0.65), 2);
    path([[19, 68], [30, 84], [41, 92]], W, 1.4);
    ell(17.5, 63.5, 6, 3, K, 1.5, -0.45); arc(17.5, 63.5, 6, 3, 0, 3.1, W, 1);
    // 胴
    ell(75, 106, 43, 34, ball(75, 106, 43, 34, 0.18, 0.98), 2);
    for (let i = 0; i < 130; i++) {
      const x = 36 + hash(i, 3) * 78, y = 76 + hash(i, 7) * 58;
      if (((x - 75) / 40) ** 2 + ((y - 106) / 31) ** 2 < 1) dot(x, y, K);
    }
    arc(75, 106, 37, 28, 2.95, 4.0, W, 2);
    arc(75, 104, 42, 14, 0.25, 2.9, K, 1.6);
    arc(75, 108, 41, 14, 0.3, 2.85, W, 1);
    poly([[56, 134], [94, 134], [90, 142], [60, 142]], hatch(3, 1, 0, 1), 2);
    // 札と薬草の絵
    rr(63, 96, 26, 30, 2, W, 2);
    rect(66, 99, 20, 24, dz(0.08));
    seg(76, 102, 76, 121, K, 1.6);
    for (const [x, y, a] of [[71, 107, 0.6], [81, 105, -0.6], [71, 115, 0.6], [81, 113, -0.6]]) ell(x, y, 5, 2.6, K, 0, a);
  }
  function lid(dy) {
    ell(75, 75 + dy, 28, 8, ball(75, 73 + dy, 28, 9, 0.1, 0.85), 2);
    arc(75, 75 + dy, 24, 6, 0.2, 2.9, K, 1);
    ell(75, 69 + dy, 17, 6, ball(75, 69 + dy, 17, 6, 0.1, 0.8), 1.6);
    ell(75, 62 + dy, 6.5, 5, ball(75, 62 + dy, 6.5, 5, 0.15, 0.95), 2);
  }
  function steam(x, y, h, seed, f, amp) {
    for (let k = 0; k < 3; k++) {
      const p = mod(f / 48 * 2 + k / 3 + seed, 1);
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const q = p * h + i * 2.4;
        pts.push([x + Math.sin(q * 0.19 + seed * 9) * amp * (0.4 + p), y - q]);
      }
      const w = 4.6 * Math.sin(p * Math.PI) + 0.6;
      if (w > 1.2) path(pts, W, w, 1.6);
    }
  }
  function scene(f, th) {
    bake("pot", pot);
    const hop = mod(f, 16) < 3 ? -1 : 0;
    lid(hop);
    steam(17, 56, 30, 0, f, 5);
    steam(62, 60, 9, 0.4, f, 2.5);
    steam(90, 62, 10, 0.7, f, 2.5);
    twinkle(f, 12, 46, 100, 6);
    twinkle(f, 34, 122, 126, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herb_decoction_pot_mono;
},
function(){
const ui_game_warp_waystone_mono = (() => {
  // ルーンが青く灯る拠点ワープ石標アイコンUI　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  const face = [[40, 124], [40, 46], [46, 30], [58, 19], [78, 14], [98, 19], [110, 30], [116, 46], [116, 124]];
  function stone() {
    poly(face.map(p => [p[0] + 9, p[1] - 2]), hatch(3, 1, 1, 2), 2);
    poly(face, (x, y) => (hash(x >> 1, y >> 1) < 0.07 || bay(x, y) < 0.1 + clamp((y - 60) / 90) * 0.22 + clamp((x - 90) / 30) * 0.25 ? K : W), 2);
    // 彫り込みの枠
    const inner = [[48, 116], [48, 49], [53, 36], [63, 27], [78, 23], [93, 27], [103, 36], [108, 49], [108, 116], [48, 116]];
    path(inner, K, 2);
    path(inner.map(p => [p[0] + 1, p[1] + 2]).slice(0, 5), W, 1);
    ell(78, 66, 27, 34, K, 2);
    arc(78, 66, 29, 36, 0.3, 2.6, W, 1.4);
    path([[104, 22], [100, 31], [106, 38], [103, 44]], K, 1);
    path([[44, 92], [52, 98], [49, 104]], K, 1);
    // 台座
    rr(24, 122, 108, 12, 2, hatch(5, 1, 0, 1), 2);
    rect(26, 123, 104, 3, W);
    rr(18, 134, 120, 9, 2, dz(0.55), 2);
    for (const x of [44, 72, 100]) seg(x, 127, x, 133, K, 1.6);
    // 苔
    const moss = (x, y) => (hash(x, y) < 0.42 ? K : W);
    for (const [x, y, r] of [[42, 44, 7], [46, 34, 8], [55, 24, 8], [66, 18, 6], [40, 56, 5], [39, 66, 3], [30, 121, 8], [40, 123, 6], [122, 122, 7], [114, 124, 5]]) ell(x, y, r, r * 0.8, moss, 1.5);
    seg(42, 66, 42, 78, K, 1.4); ell(42, 80, 2, 2.6, W, 1);
  }
  function scene(f, th) {
    bake("stone", stone);
    const beat = 0.5 - 0.5 * Math.cos(th * 2);
    // 広がる光の輪
    for (let k = 0; k < 2; k++) {
      const p = mod(f / 24 + k / 2, 1);
      arc(78, 66, 8 + p * 16, 11 + p * 20, 0, TAU, p < 0.55 ? W : (x, y) => (bay(x, y) < 0.5 ? W : K), 1.4);
    }
    const a = 17 + beat * 3, b = 25 + beat * 4;
    poly([[78, 66 - b], [78 + a, 66], [78, 66 + b], [78 - a, 66]], W, 2);
    poly([[78, 66 - b + 4], [78, 66], [78 - a + 3, 66]], dz(0.12), 0);
    poly([[78, 66 - b + 4], [78 + a - 3, 66], [78, 66]], dz(0.38), 0);
    poly([[78 - a + 3, 66], [78, 66], [78, 66 + b - 4]], dz(0.5), 0);
    poly([[78, 66], [78 + a - 3, 66], [78, 66 + b - 4]], dz(0.75), 0);
    path([[78, 66 - b], [78, 66 + b]], K, 1);
    path([[78 - a, 66], [78 + a, 66]], K, 1);
    ell(78, 66, 3.5 + beat * 2.5, 3.5 + beat * 2.5, W, 1);
    for (let i = 0; i < 4; i++) {
      const x = 60 + i * 12;
      rr(x - 2, 105, 5, 7, 0, i === Math.floor(f / 12) ? W : dz(0.5), 1.5);
      dot(x, 108, K);
    }
    for (let i = 0; i < 8; i++) {
      const p = mod(f / 48 + i * 0.43, 1);
      const x = [24, 32, 132, 137, 28, 134, 21, 124][i] + Math.sin(p * TAU + i) * 3;
      const y = [110, 80, 96, 74, 58, 48, 92, 30][i] + 14 - p * 34;
      const r = Math.sin(p * Math.PI);
      if (i % 3 === 0) spark(x, y, r * 6); else if (r > 0.3) bead(x, y, r * 2.2);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_warp_waystone_mono;
},
function(){
const velomobile_streamline_trike_mono = (() => {
  // 流線型の黄色い殻で覆われた人力三輪車　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function wheel(x, y, r, a, far) {
    ell(x, y, r, r, K, 2);
    ell(x, y, r - 4.5, r - 4.5, far ? dz(0.55) : W, 0);
    for (let i = 0; i < 4; i++) {
      const t = a + i * Math.PI / 4;
      seg(x - Math.cos(t) * (r - 5), y - Math.sin(t) * (r - 5), x + Math.cos(t) * (r - 5), y + Math.sin(t) * (r - 5), K, 1.4);
    }
    arc(x, y, r - 2.2, r - 2.2, 3.4, 4.6, W, 1);
    ell(x, y, 4, 4, W, 1.6); dot(x, y, K);
  }
  const shell = bez([12, 88], [16, 72], [44, 66], [72, 66], 16)
    .concat(bez([72, 66], [108, 66], [140, 76], [145, 93], 16))
    .concat(bez([145, 93], [138, 108], [110, 112], [80, 112], 16))
    .concat(bez([80, 112], [48, 112], [28, 100], [12, 88], 16));
  function car(dy) {
    // 開口部と乗り手
    ell(66, 68, 19, 8, K, 2);
    poly([[55, 70], [58, 56], [74, 55], [80, 70]], hatch(4, 1, 1, 2), 2);
    ell(68, 47, 13, 13, ball(68, 47, 13, 13, 0.05, 0.85), 2);
    poly([[70, 43], [81, 45], [81, 51], [72, 52]], K, 1); seg(74, 46, 79, 47, W, 1.4);
    path(bez([56, 45], [58, 33], [72, 32], [80, 41]), K, 3);
    seg(58, 40, 66, 35, W, 1.4);
    poly(shell, (x, y) => {
      const edge = 89 + (x - 78) * 0.06;
      if (y < edge - 14) return bay(x, y) < 0.03 ? K : W;
      if (y < edge) return bay(x, y) < 0.14 ? K : W;
      if (y < edge + 12) return bay(x, y) < 0.34 ? K : W;
      return bay(x, y) < 0.62 ? K : W;
    }, 2);
    path(bez([22, 87], [56, 92], [100, 90], [142, 92]), K, 2.6);
    path(bez([28, 83], [56, 87], [100, 85], [138, 87]), K, 1);
    path(bez([30, 76], [50, 70], [70, 70], [92, 71]), W, 3);
    path(bez([84, 68], [100, 72], [112, 80], [118, 90]), K, 1.4);
    arc(66, 69, 20, 8, 0.1, 3.05, K, 3); arc(66, 71, 21, 8, 0.4, 2.7, W, 1);
    // 風防
    poly([[84, 68], [92, 56], [101, 69]], (x, y) => (mod(x + y, 7) < 2 ? K : W), 2);
    // 番号円とライト
    ell(52, 97, 8, 8, W, 2); poly([[50, 93], [56, 97], [50, 102]], K, 0);
    ell(134, 89, 4.5, 3.5, W, 1.6); dot(135, 89, K);
  }
  function scene(f, th) {
    const a = th * 3 / 4 * 4;
    const dy = (f % 8 < 4) ? 0 : 1;
    wheel(108, 109, 15, a + 0.4, true);
    bake("car", () => car(0), 0, dy);
    // 泥よけ
    arc(34, 113, 20, 20, 3.5, 5.9, K, 6, 1); arc(34, 113, 21, 21, 3.7, 5.5, W, 1.4);
    wheel(34, 113, 17, a, false);
    wheel(119, 113, 17, a + 0.2, false);
    arc(119, 113, 20, 20, 3.5, 5.9, K, 6, 1); arc(119, 113, 21, 21, 3.7, 5.5, W, 1.4);
    for (const [y, len, off] of [[50, 22, 0], [62, 16, 0.4], [104, 12, 0.7], [134, 26, 0.2], [34, 14, 0.55]]) {
      const p = mod(f / 16 + off, 1);
      const x = 38 - p * 24;
      seg(x, y, x + len * Math.sin(p * Math.PI), y, W, 2, 1.2);
    }
    seg(8 + (f % 12) * 2, 135, 20 + (f % 12) * 2, 135, W, 2, 1);
    seg(70 - (f % 12) * 2, 137, 84 - (f % 12) * 2, 137, W, 2, 1);
    twinkle(f, 8, 104, 74, 7);
    twinkle(f, 32, 30, 82, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velomobile_streamline_trike_mono;
},
function(){
const sundial_plaza_pedestal_mono = (() => {
  // 広場の石台に影を落とす青銅の大型日時計　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function pedestal() {
    rr(26, 130, 104, 13, 2, dz(0.3), 2); rect(28, 131, 100, 3, W);
    rr(38, 120, 80, 11, 2, cyl(38, 118, 0.05, 0.7), 2);
    rr(55, 82, 46, 39, 1, cyl(55, 101, 0.02, 0.8), 2);
    for (const x of [63, 72, 84, 93]) { seg(x, 92, x, 117, K, 1.4); seg(x + 1.5, 93, x + 1.5, 116, W, 1); }
    rr(50, 82, 56, 8, 2, cyl(50, 106, 0.05, 0.7), 2);
    ell(78, 104, 6, 6, W, 1.6); ell(78, 104, 2.5, 2.5, K, 0);
    // 苔と草
    for (const [x, y, r] of [[28, 138, 7], [38, 141, 5], [126, 139, 7], [116, 141, 4], [44, 131, 3]]) ell(x, y, r, r * 0.65, (px, py) => (hash(px, py) < 0.4 ? K : W), 1.5);
    // 文字盤
    ell(78, 74, 66, 24, cyl(12, 144, 0.1, 0.85), 2);
    ell(78, 68, 66, 24, dz(0.1), 2);
    arc(78, 68, 60, 21, 0, TAU, K, 1);
    arc(78, 68, 45, 15.5, 0, TAU, K, 1);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a);
      seg(78 + c * 48, 68 + s * 16.5, 78 + c * 58, 68 + s * 20, K, i % 3 ? 1.6 : 3.2);
    }
  }
  function scene(f, th) {
    bake("pedestal", pedestal);
    // 回る影
    const a = th + 0.6;
    const tx = 78 + Math.cos(a) * 52, ty = 68 + Math.sin(a) * 18;
    const nx = -Math.sin(a), ny = Math.cos(a) * 0.45;
    poly([[78 + nx * 14, 68 + ny * 14], [tx + nx * 3, ty + ny * 3], [tx - nx * 3, ty - ny * 3], [78 - nx * 14, 68 - ny * 14]],
      (x, y) => (bay(x, y) < 0.86 ? K : W), 1);
    // 青銅の指針
    poly([[60, 72], [96, 14], [96, 68], [90, 76]], (x, y) => (bay(x, y) < 0.72 - clamp((78 - x) / 40) * 0.35 ? K : W), 2);
    poly([[96, 14], [102, 18], [102, 68], [96, 68]], K, 2);
    path([[62, 71], [95, 17]], W, 2);
    poly([[74, 65], [89, 41], [89, 63]], W, 1.5);
    poly([[78, 63], [86, 50], [86, 61]], hatch(3, 1, 1, 1), 1);
    seg(99, 24, 99, 62, dz(0.5), 1.6);
    for (const [x, y] of [[92, 26], [92, 48], [93, 63], [70, 68]]) { dot(x, y, W); dot(x + 1, y, W); }
    ell(96, 13, 4, 4, W, 2);
    // 太陽
    const sx = 30 + Math.cos(th) * 4, sy = 26;
    ell(sx, sy, 9, 9, W, 2);
    for (let i = 0; i < 8; i++) {
      const r = i / 8 * TAU + th / 4;
      seg(sx + Math.cos(r) * 13, sy + Math.sin(r) * 13, sx + Math.cos(r) * (16 + (i & 1) * 2), sy + Math.sin(r) * (16 + (i & 1) * 2), W, 2, 1.2);
    }
    twinkle(f, 10, 106, 26, 7);
    twinkle(f, 30, 36, 64, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sundial_plaza_pedestal_mono;
},
function(){
const tide_gate_stone_sluice_mono = (() => {
  // 木板の仕切りを越えて水が溢れる石の堰　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function block(x, y, w, h, seed, dark) {
    rr(x, y, w, h, 3, (px, py) => {
      const d = dark + (py - y) / h * 0.22 + (px - x > w - 5 ? 0.3 : 0);
      return hash(px >> 1, (py >> 1) + seed) < 0.08 || bay(px, py) < d - 0.1 ? K : W;
    }, 2);
    seg(x + 2, y + 2, x + w - 4, y + 2, W, 1);
    seg(x + 2, y + 2, x + 2, y + h - 4, W, 1);
  }
  function walls() {
    for (let side = 0; side < 2; side++) {
      const x0 = side ? 110 : 12;
      for (let row = 0; row < 6; row++) {
        const y = 36 + row * 16, dark = side ? 0.42 : 0.22;
        if (row & 1) { block(x0, y, 13, 14, row + side, dark); block(x0 + 16, y, 18, 14, row + 7, dark); }
        else { block(x0, y, 19, 14, row + side, dark); block(x0 + 22, y, 12, 14, row + 9, dark); }
      }
      block(x0 - 2, 24, 38, 10, side + 20, 0.12);
    }
    const moss = (x, y) => (hash(x, y) < 0.44 ? K : W);
    for (const [x, y, rx] of [[20, 24, 9], [33, 22, 7], [128, 23, 10], [140, 26, 5], [14, 118, 4], [142, 100, 4]]) ell(x, y, rx, rx * 0.6, moss, 1.5);
    for (const x of [24, 30, 122, 134]) { seg(x, 22, x - 3, 13, K, 2, 1); seg(x + 2, 22, x + 4, 15, K, 2); }
  }
  function gate() {
    rect(48, 58, 60, 62, (x, y) => (mod(y - 58, 13) < 2 || bay(x, y) < 0.62 ? K : W), 2);
    for (let i = 0; i < 4; i++) { seg(52, 66 + i * 13, 64, 65 + i * 13, K, 1); seg(92, 67 + i * 13, 102, 68 + i * 13, K, 1); }
    for (const x of [51, 101]) {
      rect(x, 40, 5, 80, cyl(x, x + 5, 0.3, 0.95), 2);
      for (let y = 66; y < 112; y += 13) { dot(x + 2, y, W); dot(x + 3, y, W); }
    }
    rr(46, 50, 64, 10, 2, hatch(7, 1, 2, 2), 2);
    rect(48, 51, 60, 2, W);
  }
  function scene(f) {
    bake("walls", walls);
    // 堰の奥の水面
    rect(48, 32, 60, 20, (x, y) => (mod(y + Math.round(Math.sin((x + f * 2) * TAU / 24) * 2), 6) < 2 ? W : bay(x, y) < 0.85 ? K : W), 1.5);
    bake("gate", gate);
    // 越流する滝
    const half = y => 23 + clamp((y - 48) / 70) * 4;
    fill(46, 47, 110, 122, (x, y) => Math.abs(x - 78) <= half(y) - (y < 51 ? 2 : 0), (x, y) => {
      const col = Math.floor((x - 78 + Math.sin(y * 0.08)) / 3) + 20;
      const t = mod(y - f * 4 + Math.floor(hash(col, 1) * 32), 32);
      if (y < 53) return bay(x, y) < 0.08 ? K : W;
      if (hash(col, 2) < 0.5 && t < 17) return mod(x, 3) === 0 ? K : (t < 3 && bay(x, y) < 0.4 ? K : W);
      if (hash(col, 3) < 0.3 && t > 24) return bay(x, y) < 0.5 ? K : W;
      return Math.abs(x - 78) > half(y) - 4 && bay(x, y) < 0.35 ? K : W;
    }, 1.6);
    // 下の淵
    poly([[10, 128], [22, 121], [134, 121], [146, 128], [140, 143], [16, 143]], (x, y) => {
      const d = Math.hypot(x - 78, (y - 120) * 2.6);
      if (mod(d - f * 1.5, 18) < 3) return W;
      return bay(x, y) < 0.72 ? K : W;
    }, 2);
    for (let i = 0; i < 11; i++) {
      const x = 50 + i * 5.6, p = mod(f / 16 + hash(i, 5), 1);
      ell(x, 120 + (i & 1) * 2, 3 + Math.sin(p * Math.PI) * 4, 2.5 + Math.sin(p * Math.PI) * 3.5, W, 1.3);
    }
    for (let i = 0; i < 6; i++) {
      const p = mod(f / 24 + i / 6, 1), s = i & 1 ? 1 : -1;
      bead(78 + s * (20 + p * 24), 118 - Math.sin(p * Math.PI) * 15, 2.2 * (1 - p) + 0.6);
    }
    twinkle(f, 5, 66, 50, 6);
    twinkle(f, 29, 92, 34, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tide_gate_stone_sluice_mono;
},
function(){
const bg_kelp_forest_sunbeams_mono = (() => {
  // ゆらめく海中林に光条が差す昆布の森景　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function seabed() {
    const top = [[13, 126], [30, 122], [44, 128], [62, 124], [84, 130], [104, 122], [122, 126], [142, 119], [142, 142], [13, 142]];
    poly(top, (x, y) => (hash(x, y) < 0.3 + (y - 120) / 60 ? K : W), 2);
    for (const [x, y, rx, ry] of [[28, 133, 14, 9], [46, 138, 8, 5], [118, 134, 17, 9], [137, 130, 6, 7]]) {
      ell(x, y, rx, ry, ball(x, y, rx, ry, 0.35, 1), 2);
    }
    for (const [x, h] of [[64, 14], [70, 19], [76, 12]]) {
      path(bez([70, 138], [70, 130], [x, 132], [x + (x - 70), 138 - h], 8), W, 3, 2);
      ell(x + (x - 70), 138 - h, 3, 3, W, 2);
    }
  }
  function frameEdge() {
    const r = 12;
    fill(8, 8, 148, 148, (x, y) => {
      const dx = Math.max(10 + r - x, x - (145 - r), 0), dy = Math.max(10 + r - y, y - (145 - r), 0);
      const inx = x >= 14 && x <= 141 && y >= 14 && y <= 141;
      const cx = Math.max(14 + 9 - x, x - (141 - 9), 0), cy = Math.max(14 + 9 - y, y - (141 - 9), 0);
      return dx * dx + dy * dy <= r * r && !(inx && cx * cx + cy * cy <= 81);
    }, (x, y) => (x < 12 || y < 12 || x > 143 || y > 143 ? K : x + y < 156 ? W : bay(x, y) < 0.3 ? K : W), 1.6);
    arc(23, 23, 9, 9, Math.PI, Math.PI * 1.5, K, 1);
  }
  function scene(f, th) {
    // 水の濃淡と光の柱
    const sway = Math.sin(th) * 4;
    for (let y = 12; y <= 143; y++) {
      const depth = 0.56 + clamp((y - 14) / 90) * 0.42, fade = 0.54 - clamp((y - 20) / 120) * 0.3;
      for (let x = 12; x <= 143; x++) {
        const q = x + y * 0.42 + sway;
        let d = depth;
        if ((q > 34 && q < 49) || (q > 78 && q < 86) || (q > 108 && q < 128)) d -= fade;
        if (y < 24 && mod(y + Math.round(Math.sin(x * 0.19 + th * 2) * 3), 7) < 2) d = 0;
        g[y * S + x] = bay(x, y) < d ? K : W;
      }
    }
    // 昆布
    const stalks = [[37, 34, 0], [58, 22, 1.7], [96, 28, 3.4], [115, 42, 5]];
    for (let s = 0; s < stalks.length; s++) {
      const [bx, top, ph] = stalks[s];
      const at = q => bx + Math.sin(q * 4 + ph - th) * 8 * q + Math.sin(ph * 3) * 4 * q;
      const stem = [];
      for (let i = 0; i <= 8; i++) stem.push([at(i / 8), 134 - (134 - top) * i / 8]);
      for (let i = 1; i <= 8; i++) {
        const q = i / 8.6, y = 134 - (134 - top) * q, side = (i + s) & 1 ? 1 : -1;
        const x = at(q), bend = Math.sin(q * 5 + ph - th - 1) * 4;
        const blade = [[x, y + 3], [x + side * 6, y - 4], [x + side * 11 + bend, y - 6], [x + side * 14 + bend, y - 14],
          [x + side * 8 + bend, y - 12], [x + side * 4, y - 10], [x, y - 3]];
        poly(blade, s & 1 ? dz(0.1) : hatch(3, side, 1, 1), 1.8);
        path([[x, y], [x + side * 8 + bend * 0.5, y - 8], [x + side * 12 + bend, y - 12]], K, 1);
        ell(x + side * 3, y - 2, 2.2, 2.2, W, 1.2);
      }
      path(stem, W, 3.4, 1.6);
    }
    bake("seabed", seabed);
    // 小魚
    const fx = 77 + Math.sin(th) * 15, fy = 78 + Math.sin(th * 2) * 4, d = Math.cos(th) >= 0 ? 1 : -1;
    const tail = (f % 8 < 4) ? 2 : -2;
    poly([[fx - d * 7, fy], [fx - d * 15, fy - 6 + tail], [fx - d * 15, fy + 6 + tail]], W, 2);
    ell(fx, fy, 10, 6.5, W, 2);
    seg(fx - d * 1, fy - 5, fx - d * 2, fy + 5, K, 2.4);
    ell(fx + d * 5, fy - 1.5, 1.6, 1.6, K, 0);
    for (let i = 0; i < 9; i++) {
      const p = mod(f / 48 + i * 0.381, 1);
      const x = [44, 76, 110, 134, 24, 84, 68, 112, 42][i] + Math.sin(p * 14 + i) * 3;
      const y = 122 - p * 100, r = 1.4 + (i % 3) * 0.9;
      ell(x, y, r, r, W, 1.4); if (r > 2) dot(x + 1, y + 1, K);
    }
    bake("edge", frameEdge);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_kelp_forest_sunbeams_mono;
},
function(){
const floating_boathouse_veranda_mono = (() => {
  // 水面に浮かび小舟を収める木造の船庫ハウス　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function house() {
    // 煙突
    rr(104, 18, 13, 34, 1, (x, y) => (mod(y, 6) < 1 || mod(x + (Math.floor(y / 6) & 1) * 4, 8) < 1 ? K : bay(x, y) < 0.3 ? K : W), 2);
    rect(101, 14, 19, 6, dz(0.55), 2);
    // 壁
    poly([[32, 62], [78, 28], [124, 62], [124, 120], [32, 120]], (x, y) => (mod(y, 7) === 0 ? K : (mod(y, 7) === 1 ? W : bay(x, y) < (x > 100 ? 0.4 : 0.16) ? K : W)), 2);
    // 屋根
    const roof = [[16, 66], [78, 14], [140, 66], [132, 74], [78, 30], [24, 74]];
    poly(roof, (x, y) => {
      const d = y - (14 + Math.abs(x - 78) * 0.84);
      if (mod(d, 7) < 1.3) return W;
      if (mod(x + Math.floor(d / 7) * 4, 8) === 0) return W;
      return x > 78 || bay(x, y) < 0.7 ? K : W;
    }, 2);
    path([[18, 66], [78, 16], [138, 66]], W, 1.6);
    path([[25, 75], [78, 32], [131, 75]], K, 2);
    ell(78, 14, 3.5, 3.5, W, 2);
    // 丸窓
    ell(78, 56, 13, 13, W, 2);
    ell(78, 56, 9.5, 9.5, K, 0);
    seg(78, 47, 78, 65, W, 2); seg(69, 56, 87, 56, W, 2);
    seg(72, 53, 74, 50, W, 1);
    // 水門アーチ
    fill(46, 74, 110, 120, (x, y) => (y >= 100 ? Math.abs(x - 78) <= 31 : ((x - 78) / 31) ** 2 + ((y - 100) / 25) ** 2 <= 1), W, 2);
    fill(50, 78, 106, 120, (x, y) => (y >= 100 ? Math.abs(x - 78) <= 27 : ((x - 78) / 27) ** 2 + ((y - 100) / 21) ** 2 <= 1),
      (x, y) => (mod(x, 8) === 0 && y < 100 && bay(x, y) < 0.3 ? W : K), 0);
    for (let i = 1; i < 8; i++) {
      const a = Math.PI + i / 8 * Math.PI;
      seg(78 + Math.cos(a) * 28, 100 + Math.sin(a) * 22, 78 + Math.cos(a) * 31, 100 + Math.sin(a) * 25, K, 1.6);
    }
    // 灯りと支柱
    seg(40, 72, 40, 78, K, 2);
    rr(36, 78, 9, 11, 2, W, 2); ell(40, 83, 2, 3, dz(0.4), 0);
    rect(111, 80, 9, 14, W, 2); seg(115, 80, 115, 93, K, 1.6); seg(111, 87, 119, 87, K, 1.6);
    // ベランダ
    for (const [a, b] of [[14, 40], [116, 142]]) {
      rect(a, 112, b - a + 1, 8, hatch(5, 1, 0, 1), 2);
      rect(a + 1, 113, b - a - 1, 2, W);
      for (let x = a + 3; x < b; x += 8) rect(x, 101, 3, 11, W, 1.6);
      rect(a, 98, b - a + 1, 4, W, 1.6);
      for (const x of [a + 3, b - 6]) rect(x, 120, 5, 18, cyl(x, x + 5, 0.3, 0.95), 1.6);
    }
  }
  function boat(dy) {
    path([[86, 110 + dy], [96, 90 + dy]], W, 2, 1.6);
    poly([[57, 108 + dy], [99, 108 + dy], [92, 120 + dy], [66, 120 + dy]], hatch(5, 0, 1, 1), 2, W);
    seg(57, 108 + dy, 99, 108 + dy, W, 3);
    poly([[53, 102 + dy], [68, 108 + dy], [63, 116 + dy]], W, 2);
    ell(80, 106 + dy, 7, 3, dz(0.5), 1.5, 0, W);
  }
  function scene(f, th) {
    bake("house", house);
    boat(Math.round(Math.sin(th * 2) * 2.4));
    // 水面
    fill(10, 118, 146, 144, (x, y) => {
      const surf = 120 + Math.sin(x * 0.17 + th * 2) * 2;
      return y >= surf && ((x - 78) / 68) ** 2 + ((y - 118) / 25) ** 2 <= 1;
    }, (x, y) => {
      const w = y + Math.sin(x * 0.17 + th * 2) * 2;
      if (y < 123 + Math.sin(x * 0.17 + th * 2) * 2) return W;
      if (mod(w, 7) < 1.5 && mod(x + Math.floor(w / 7) * 11 - f, 24) < 15) return W;
      return bay(x, y) < 0.74 ? K : W;
    }, 1.6);
    for (const x of [19, 34, 121, 136]) {
      const o = Math.round(Math.sin(th * 2 + x) * 2);
      seg(x - 3 + o, 127, x + 3 + o, 127, W, 1);
      seg(x - 2 - o, 133, x + 2 - o, 133, W, 1);
    }
    for (let i = 0; i < 3; i++) {
      const p = mod(f / 48 + i / 3, 1);
      const r = 2 + Math.sin(p * Math.PI) * 4;
      ell(111 + p * 24 + Math.sin(p * 8) * 3, 13 - p * 2 + (1 - p) * 2, r, r * 0.8, W, 1.4);
    }
    twinkle(f, 3, 40, 83, 8);
    twinkle(f, 26, 132, 44, 6);
    twinkle(f, 36, 22, 44, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_boathouse_veranda_mono;
},
function(){
const bamboo_leaf_boomerang_mono = (() => {
  // 青竹を削り出し葉飾りが舞う風切りの竹輪刃　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  // 三日月形の竹（外弧と内弧を2次曲線で作る）
  const quad = (a, b, c, t) => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]];
  const spine = t => quad([27, 130], [15, 14], [138, 24], t);
  const wide = t => 3.5 + Math.sin(Math.PI * clamp(t * 0.9 + 0.05)) * 12;
  function frameAt(t) {
    const a = spine(Math.max(0, t - 0.01)), b = spine(Math.min(1, t + 0.01));
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    return [spine(t), [dy / L, -dx / L]];
  }
  function ring() {
    const off = (t, k) => { const [p, n] = frameAt(t); return [p[0] + n[0] * wide(t) * k, p[1] + n[1] * wide(t) * k]; };
    const outer = [], inner = [];
    for (let i = 0; i <= 28; i++) { outer.push(off(i / 28, 1)); inner.push(off(i / 28, -1)); }
    poly(outer.concat(inner.slice().reverse()), dz(0.16), 2.4);
    const band = (k0, k1, tone) => {
      const a = [], b = [];
      for (let i = 0; i <= 28; i++) { a.push(off(i / 28, k0)); b.push(off(i / 28, k1)); }
      poly(a.concat(b.reverse()), tone, 0);
    };
    // 外弧が凸側：内側を濃く、外側に光の筋
    band(0.96, 0.25, dz(0.58));
    band(0.25, -0.1, dz(0.34));
    band(-0.62, -0.38, W);
    const line = k => { const p = []; for (let i = 1; i < 28; i++) p.push(off(i / 28, k)); return p; };
    path(line(0.58), K, 1);
    for (const t of [0.17, 0.39, 0.63, 0.84]) {
      seg(...off(t, 1.22), ...off(t, -1.22), K, 7);
      seg(...off(t, 1.1), ...off(t, -1.1), W, 3);
      seg(...off(t + 0.014, 1), ...off(t + 0.014, -1), dz(0.5), 1.4);
    }
    ell(...off(0, 0), 4, 4, hatch(3, 1, 1, 1), 2);
    ell(...off(1, 0), 4, 4, W, 2); dot(...off(1, 0), K);
  }
  function leaf(bx, by, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [bx + c * u - s * v, by + s * u + c * v];
    const up = bez(P(0, 0), P(len * 0.2, -wid * 1.3), P(len * 0.6, -wid), P(len, 0), 10);
    const dn = bez(P(len, 0), P(len * 0.6, wid), P(len * 0.2, wid * 1.3), P(0, 0), 10);
    poly(up.concat(dn), dz(0.1), 2);
    poly(bez(P(2, 0), P(len * 0.3, wid * 0.4), P(len * 0.6, wid * 0.3), P(len - 3, 0), 10).concat(dn), dz(0.5), 0);
    path([P(1, 0), P(len - 3, 0)], K, 1.6);
    for (let i = 1; i < 4; i++) {
      seg(...P(len * i / 4.5, 0), ...P(len * i / 4.5 + 9, -wid * 0.6), K, 1);
      seg(...P(len * i / 4.5, 0), ...P(len * i / 4.5 + 9, wid * 0.6), K, 1);
    }
  }
  function scene(f, th) {
    const sx = [0, 1, 0, -1][f % 4 < 4 ? f % 4 : 0], sy = f % 8 < 4 ? 0 : 1;
    bake("ring", ring, sx, sy);
    const p = frameAt(0.51)[0];
    const kx = p[0] + sx + 7, ky = p[1] + sy + 9;
    const flap = Math.sin(th * 3) * 0.14;
    path(bez([kx, ky], [kx + 8, ky + 14], [kx - 6, ky + 24], [kx + 2 + Math.sin(th * 2) * 4, ky + 38]), W, 2.4, 1.6);
    leaf(kx, ky, 0.2 + flap, 62, 15);
    leaf(kx, ky, 1.12 - flap, 52, 13);
    ell(kx - 2, ky - 2, 7, 6, hatch(4, 1, 1, 2), 2);
    seg(kx - 6, ky - 7, kx - 12, ky - 14, W, 3, 1.6);
    // 風の筋
    const winds = [[88, 126, 0], [108, 112, 0.35], [78, 138, 0.6], [124, 52, 0.2], [52, 46, 0.75], [62, 62, 0.45]];
    for (const [x, y, off] of winds) {
      const q = mod(f / 24 + off, 1), len = Math.sin(q * Math.PI) * 24;
      if (len > 5) {
        const cx = x + q * 20 - 10, cy = y - q * 14 + 7;
        path([[cx - len * 0.5, cy + len * 0.3], [cx, cy], [cx + len * 0.5, cy - len * 0.38]], W, 2, 1.3);
      }
    }
    for (let i = 0; i < 2; i++) {
      const q = mod(f / 48 + i / 2, 1), x = 58 + q * 20 + i * 16, y = 92 + q * 46 - i * 20;
      ell(x, y, 5 * Math.sin(q * Math.PI) + 0.6, 2.2, W, 1.4, q * 7);
    }
    twinkle(f, 7, 33, 52, 7);
    twinkle(f, 29, 118, 22, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_leaf_boomerang_mono;
},
function(){
const volcanic_peles_hair_mono = (() => {
  // 溶岩が風に引かれた黄金色の細い火山ガラス糸　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N);

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 網点・ハッチング（数値は黒の濃さ）
  const dz = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, a, b, w, on, off) => (x, y) => (mod(x * a + y * b, gap) < (w || 1) ? (on || K) : (off || W));
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.8) ? K : W;
  };
  const grad = (y0, y1, a, b) => (x, y) => (bay(x, y) < a + (b - a) * clamp((y - y0) / (y1 - y0)) ? K : W);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 条件を満たす面を塗り、外周に line 幅の縁取りを付ける
  function fill(x0, y0, x1, y1, test, tone, line, edge) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    }
    const lw = line === undefined ? 2 : line, ec = edge || K;
    if (lw > 0) {
      const r = Math.ceil(lw), rr = lw * lw + 0.5;
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b > rr) continue;
          const X = x + a, Y = y + b;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = ec;
        }
      }
    }
    const fn = typeof tone === "function";
    for (const i of idx) {
      const c = fn ? tone(i % S, (i / S) | 0) : tone;
      if (c !== null) g[i] = c;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, tone, line, ang, edge) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, tone, line, edge);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line, edge) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    fill(a, b, c, d, (x, y) => inside(p, x, y), tone, line, edge);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line, edge) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, tone, line, edge);
  }
  function rr(x, y, w, h, r, tone, line, edge) {
    fill(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line, edge);
  }
  const rect = (x, y, w, h, tone, line) => rr(x, y, w, h, 0, tone, line || 0);
  // 折れ線（太さ w）。edge を指定すると黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, cc = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); cc = Math.max(cc, q[0]); d = Math.max(d, q[1]); }
    if (!edge && h <= 0.5) {
      for (let i = 1; i < p.length; i++) {
        const n = Math.ceil(Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1]))) || 1;
        for (let k = 0; k <= n; k++) dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, c);
      }
      return;
    }
    const set = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      for (let y = Math.floor(Math.min(y0, y0 + ay) - h); y <= Math.max(y0, y0 + ay) + h; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + ax) - h); x <= Math.max(x0, x0 + ax) + h; x++) {
          if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          const j = y * S + x;
          if (ex * ex + ey * ey <= h * h + 0.2 && !msk[j]) { msk[j] = 1; set.push(j); }
        }
      }
    }
    if (edge) {
      const r = Math.ceil(edge), lim = edge * edge + 0.5;
      for (const i of set) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
          const X = x + u, Y = y + v;
          if (u * u + v * v <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof c === "function";
    for (const i of set) { g[i] = fn ? c(i % S, (i / S) | 0) : c; msk[i] = 0; }
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, edge) {
    const p = [], n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w, edge);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const a = L.i, c = L.c;
    const move = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < a.length; k++) g[a[k] + move] = c[k];
  }
  // 白い星形のきらめき（黒ふち付き）
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      const t = Math.abs(i) > r ? 0 : 1;
      for (let j = -t; j <= t; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    dot(x - 1, y - 1, W); dot(x + 1, y + 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W);
  }
  function twinkle(f, at, x, y, r) {
    const t = mod(f - at, 48);
    if (t < 12) spark(x, y, (r || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  const bead = (x, y, r) => ell(x, y, r, r, W, 1.5);
  // 黒ふち付きの音符
  function note(x, y) {
    ell(x, y + 10, 3.6, 2.8, W, 1.5);
    path([[x + 3, y + 9], [x + 3, y - 2], [x + 8, y + 2], [x + 8, y + 5]], W, 2, 1.5);
  }

  function lava() {
    const rock = [[14, 142], [16, 124], [24, 118], [22, 104], [34, 98], [42, 86], [52, 90], [62, 86], [68, 100], [78, 104], [76, 116], [90, 124], [88, 134], [98, 142]];
    poly(rock, K, 2);
    path([[24, 119], [34, 113], [36, 101], [43, 89], [52, 93], [61, 89]], W, 1.6);
    path([[36, 101], [50, 108], [66, 102]], dz(0.5), 2);
    path([[34, 113], [46, 124], [44, 141]], dz(0.45), 2);
    path([[50, 108], [62, 120], [76, 117]], W, 1);
    path([[62, 120], [66, 133], [86, 135]], dz(0.6), 2);
    for (const [x, y, r] of [[26, 129, 4], [38, 134, 2.5], [55, 116, 3], [57, 132, 4.5], [30, 108, 2], [72, 128, 2.5], [48, 99, 2.5], [18, 137, 2], [76, 138, 2]]) {
      ell(x, y, r, r * 0.8, dz(0.35), 0);
      ell(x + 0.6, y + 0.6, r - 0.8, r * 0.8 - 0.8, K, 0);
    }
    ell(108, 137, 9, 6, K, 2); seg(103, 135, 109, 133, W, 1.4);
    ell(127, 139, 6, 4, K, 2); seg(124, 138, 127, 137, W, 1);
    // 繊維の根元のガラス塊
    ell(54, 86, 11, 9, ball(54, 86, 11, 9, 0.05, 0.9), 2);
    ell(63, 94, 6, 5, ball(63, 94, 6, 5, 0.05, 0.9), 2);
    ell(45, 82, 5, 5, W, 2); dot(46, 83, K);
    dot(50, 82, W);
  }
  function scene(f, th) {
    const ends = [[50, 17], [68, 14], [88, 17], [106, 16], [125, 20], [137, 34], [134, 49], [139, 62], [130, 75], [138, 92], [122, 101]];
    const strands = [];
    for (let i = 0; i < ends.length; i++) {
      const [ex, ey] = ends[i];
      const sw = Math.sin(th + i * 0.8) * 4, sw2 = Math.sin(th * 2 + i * 1.3) * 2;
      const sx = 52 + (i % 4) * 4, sy = 82 + (i % 3) * 4;
      const c1 = [sx + (ex - sx) * 0.25, sy + (ey - sy) * 0.55 - 6 + sw2];
      const c2 = [sx + (ex - sx) * 0.62 - sw * 0.5, ey + (sy - ey) * 0.08 + sw];
      strands.push(bez([sx, sy], c1, c2, [ex + sw * 0.4, ey + sw], 18));
    }
    // 束の下層に極細の糸を重ねる
    for (let i = 0; i + 1 < strands.length; i++) {
      const a = strands[i], b = strands[i + 1], k = 0.62 + (i % 3) * 0.12;
      const hair = [];
      for (let j = 0; j <= 18 * k; j++) hair.push([(a[j][0] + b[j][0]) / 2, (a[j][1] + b[j][1]) / 2]);
      path(hair, W, 1, 1);
    }
    for (let i = 0; i < strands.length; i++) {
      const p = strands[i];
      path(p.slice(0, 13), W, i % 3 === 0 ? 3 : 2, 1.2);
      path(p.slice(12), W, 1, 1);
      if (i % 3 === 0) for (let k = 2; k < 12; k += 4) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], hatch(3, 1, 1, 1), 2);
    }
    bake("lava", lava);
    for (let i = 0; i < 4; i++) {
      const s = strands[[1, 4, 7, 9][i]];
      const q = mod(f / 24 + i * 0.27, 1) * 18, k = Math.floor(q), t = q - k;
      spark(s[k][0] + (s[k + 1][0] - s[k][0]) * t, s[k][1] + (s[k + 1][1] - s[k][1]) * t, 3 + Math.sin(q / 18 * Math.PI) * 4);
    }
    twinkle(f, 14, 24, 74, 6);
    twinkle(f, 34, 110, 120, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_peles_hair_mono;
}
]);
