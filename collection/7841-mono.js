window.pixelBatch("7841-mono",[
function(){
const cider_apple_corer_mono = (() => {
  // 中心をくり抜く円筒刃のリンゴ芯抜き具　1bit 12fps 48コマ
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

  function handle() {
    // 金属の首
    rr(70, 46, 17, 24, 2, cyl(70, 86, 0.02, 0.85), 2);
    rr(60, 64, 37, 11, 4, cyl(60, 96, 0.02, 0.8), 2);
    // 赤い握り（濃い網点と艶）
    const wood = (x, y) => {
      const v = (y - 31) / 17;
      if (v > -0.68 && v < -0.34) return x > 24 && x < 132 && bay(x, y) < 0.92 ? W : K;
      return bay(x, y) < clamp(0.62 + v * 0.45) ? K : W;
    };
    rr(14, 16, 129, 31, 15, wood, 2.4);
    for (const x of [39, 115]) { rr(x, 14, 8, 35, 3, cyl(x, x + 8, 0.05, 0.9), 2); seg(x + 2, 18, x + 2, 43, W, 1); }
    seg(26, 22, 34, 20, W, 3);
    seg(52, 22, 74, 22, W, 2); dot(79, 22, W); dot(80, 22, W);
    path(bez([22, 40], [50, 45], [106, 45], [136, 39]), dz(0.4), 1.4);
    rr(66, 44, 25, 7, 2, hatch(3, 0, 1, 1), 2);
  }
  function scene(f, th) {
    bake("handle", handle);
    const rot = 0.5 - 0.5 * Math.cos(th);
    const a = rot * Math.PI;
    const x0 = 54, x1 = 102;
    // 刃の内側（奥の歯）
    const teeth = (phase, back) => {
      for (let k = 0; k < 10; k++) {
        const t = k / 10 * TAU + phase;
        const front = Math.sin(t) > 0;
        if (front === back) continue;
        const cx = 78 + Math.cos(t) * 24, cy = 128 + Math.sin(t) * 6;
        const w = 3 + Math.abs(Math.sin(t)) * 4.5;
        poly([[cx - w, cy - 1], [cx + w, cy - 1], [cx, cy + 14]], back ? dz(0.62) : (x, y) => (x > cx && bay(x, y) < 0.45 ? K : W), 1.8);
      }
    };
    ell(78, 128, 24, 6.5, K, 1.5);
    teeth(a, true);
    fill(x0, 74, x1, 135, (x, y) => y <= 128 + Math.sqrt(Math.max(0, 1 - ((x - 78) / 24.3) ** 2)) * 5 - (y > 128 ? 0 : 0) && y >= 78,
      (x, y) => {
        const u = (x - 78) / 24;
        if (u > -0.68 && u < -0.42) return W;
        if (u > -0.3 && u < -0.2) return K;
        return bay(x, y) < clamp(Math.abs(u + 0.3) * 0.62 + (u > 0.82 ? -0.35 : 0)) ? K : W;
      }, 2);
    ell(78, 79, 24, 6, cyl(54, 102, 0.1, 0.7), 2);
    arc(78, 79, 19, 3.5, 0, TAU, K, 1);
    // 回る抜き穴
    for (let k = 0; k < 3; k++) {
      const t = a + k * TAU / 3 + 0.5;
      if (Math.sin(t) <= 0.08) continue;
      const cx = 78 + Math.cos(t) * 21, w = 1 + Math.sin(t) * 4.2;
      ell(cx, 103, w, 14, K, 1);
      if (w > 2.4) seg(cx + w - 1.6, 95, cx + w - 1.6, 111, W, 1);
    }
    arc(78, 121, 24, 5.5, 0.05, 3.09, K, 1.6);
    arc(78, 123.5, 23, 5.5, 0.15, 2.99, W, 1);
    teeth(a, false);
    // 回転の風
    if (f % 48 > 3 && f % 48 < 45) {
      const sp = Math.abs(Math.sin(th));
      if (sp > 0.45) {
        arc(78, 100, 37, 10, 0.25, 0.25 + sp * 1.0, W, 2, 1.2);
        arc(78, 100, 37, 10, 3.4, 3.4 + sp * 1.0, W, 2, 1.2);
      }
    }
    twinkle(f, 4, 61, 92, 8);
    twinkle(f, 20, 96, 137, 6);
    twinkle(f, 33, 64, 138, 7);
    twinkle(f, 40, 128, 24, 6);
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
return cider_apple_corer_mono;
},
function(){
const mon_snowflake_ermine_spirit_mono = (() => {
  // 結晶の王冠を頂く真っ白な吹雪オコジョ精霊　1bit 12fps 48コマ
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

  // 白い毛並み：下側と右側に軽い網点
  const fur = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = u * 0.55 + v * 0.8;
    if (s > 0.62) return bay(x, y) < 0.42 ? K : W;
    if (s > 0.3) return bay(x, y) < 0.16 ? K : W;
    return W;
  };
  function spirit() {
    // 尾
    const t = bez([96, 122], [134, 132], [146, 96], [128, 74], 20);
    for (let i = 0; i < 20; i++) cap(t[i][0], t[i][1], t[i + 1][0], t[i + 1][1], 11 - i * 0.12, 11 - i * 0.12, W, 2);
    for (let i = 0; i < 20; i++) cap(t[i][0], t[i][1], t[i + 1][0], t[i + 1][1], 9.5, 9.5, i > 12 ? K : (x, y) => (x + y > 236 && bay(x, y) < 0.3 ? K : W), 0);
    cap(128, 74, 122, 64, 7, 1.5, K, 1.5);
    path([[126, 90], [132, 84], [131, 76]], W, 1.6);
    // 後ろ足
    ell(98, 126, 17, 14, fur(98, 126, 17, 14), 2);
    ell(102, 140, 13, 5, W, 2);
    for (const x of [108, 112]) seg(x, 138, x, 143, K, 1);
    // 胴
    const body = bez([66, 82], [58, 108], [72, 124], [96, 126], 14);
    for (let i = 0; i < 14; i++) cap(body[i][0], body[i][1], body[i + 1][0], body[i + 1][1], 19, 19, W, 2);
    for (let i = 0; i < 14; i++) cap(body[i][0], body[i][1], body[i + 1][0], body[i + 1][1], 18, 18, W, 0);
    path(bez([80, 92], [78, 108], [90, 114], [104, 114]), dz(0.45), 2.4);
    path(bez([50, 104], [58, 126], [74, 138], [90, 141]), dz(0.5), 3);
    // 前足
    cap(62, 100, 40, 111, 7, 6, fur(52, 104, 16, 9), 2);
    for (const y of [108, 112]) seg(34, y, 39, y + 1, K, 1);
    cap(72, 108, 60, 128, 7, 6, fur(66, 118, 10, 16), 2);
    for (const x of [58, 62]) seg(x, 130, x - 1, 134, K, 1);
    // 胸毛
    for (const [x, y] of [[62, 90], [70, 92], [66, 98]]) path([[x - 4, y - 2], [x, y + 3], [x + 4, y - 2]], K, 1);
  }
  function head() {
    for (const [x, s] of [[42, -1], [90, 1]]) {
      ell(x, 47, 11, 12, W, 2, s * 0.4);
      ell(x + s, 48, 5.5, 7, dz(0.45), 1, s * 0.4);
    }
    ell(66, 66, 31, 25, fur(66, 66, 31, 25), 2);
    poly([[36, 70], [30, 78], [40, 80], [38, 86], [50, 83]], W, 2);
    poly([[96, 70], [102, 79], [92, 80], [93, 87], [82, 83]], W, 2);
    ell(66, 67, 29, 22, fur(66, 66, 31, 25), 0);
    // 鼻と口
    poly([[62, 73], [70, 73], [66, 77]], K, 1);
    path([[66, 77], [66, 79], [62, 82], [59, 80]], K, 1.4);
    path([[66, 79], [70, 82], [73, 80]], K, 1.4);
    ell(45, 77, 5, 2.8, hatch(3, 1, 1, 1), 0); ell(87, 77, 5, 2.8, hatch(3, 1, 1, 1), 0);
    for (const [a, b, c, d] of [[44, 73, 27, 68], [44, 76, 28, 77], [88, 73, 105, 68], [88, 76, 104, 77]]) seg(a, b, c, d, K, 1);
  }
  function crown(cx, cy, th) {
    const r = 15;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 - Math.PI / 2;
        const c = Math.cos(a), s = Math.sin(a);
        const br = (k, d) => [cx + c * k + Math.cos(a + d) * 6, cy + s * k + Math.sin(a + d) * 6];
        const lines = [[[cx, cy], [cx + c * r, cy + s * r]], [[cx + c * 9, cy + s * 9], br(9, 0.9)], [[cx + c * 9, cy + s * 9], br(9, -0.9)]];
        for (const l of lines) path(l, pass ? W : K, pass ? 2 : 5.4);
      }
    }
    poly([0, 1, 2, 3, 4, 5].map(i => [cx + Math.cos(i * Math.PI / 3) * 6.5, cy + Math.sin(i * Math.PI / 3) * 6.5]), W, 2);
    ell(cx, cy, 2.6, 2.6, hatch(2, 1, 1, 1), 1);
  }
  function scene(f, th) {
    const hop = Math.round(Math.max(0, Math.sin(th * 2)) * -4);
    const nod = Math.round(Math.sin(th * 2 - 0.7) * 1.5);
    bake("spirit", spirit, 0, hop);
    bake("head", head, 0, hop + nod);
    const y = hop + nod;
    const blink = f % 24 >= 20 && f % 24 < 23;
    for (const x of [52, 80]) {
      if (blink) path([[x - 6, 65 + y], [x, 68 + y], [x + 6, 65 + y]], K, 2.4);
      else {
        ell(x, 65 + y, 5.5, 7, K, 0);
        ell(x - 1.6, 62 + y, 2.2, 2.4, W, 0); dot(x + 2, 68 + y, W);
      }
    }
    crown(66, 30 + y, th);
    for (let i = 0; i < 9; i++) {
      const p = mod(f / 48 + i * 0.293, 1);
      const x = [22, 30, 110, 134, 24, 118, 36, 100, 138][i] + Math.sin(p * TAU + i) * 4;
      const py = 14 + p * 122;
      if (i % 3 === 0) spark(x, py, 3 + Math.sin(p * Math.PI) * 3);
      else ell(x, py, 1.6 + (i % 2), 1.6 + (i % 2), W, 1.4);
    }
    twinkle(f, 8, 92, 22, 6);
    twinkle(f, 30, 38, 24, 5);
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
return mon_snowflake_ermine_spirit_mono;
},
function(){
const ocho_domino_train_mono = (() => {
  // 駅盤から伸びるメキシカントレイン　1bit 12fps 48コマ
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

  const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  function tile(x, y, w, h, a, b) {
    rr(x + 2, y + 3, w, h, 2, K, 1);
    rr(x, y, w, h, 2, W, 2);
    const wideTile = w > h;
    if (wideTile) seg(x + w / 2, y + 3, x + w / 2, y + h - 4, K, 1.4);
    else seg(x + 3, y + h / 2, x + w - 4, y + h / 2, K, 1.4);
    const half = (n, cx, cy) => {
      for (const [u, v] of PIPS[n]) rr(Math.round(cx + u * 4.5) - 1, Math.round(cy + v * 4.5) - 1, 3, 3, 1, K, 0);
    };
    if (wideTile) { half(a, x + w * 0.25, y + h / 2); half(b, x + w * 0.75 - 1, y + h / 2); }
    else { half(a, x + w / 2 - 1, y + h * 0.25); half(b, x + w / 2 - 1, y + h * 0.75 - 1); }
  }
  function board() {
    // 上へ
    tile(38, 40, 17, 28, 4, 6); tile(38, 10, 17, 28, 2, 4);
    // 下へ
    tile(38, 122, 17, 20, 3, 1);
    // 左下・右下
    tile(11, 112, 24, 17, 5, 2);
    tile(62, 122, 28, 17, 2, 6); tile(93, 122, 28, 17, 6, 3);
    // 右（汽車の走る列）
    tile(78, 86, 30, 17, 6, 6); tile(111, 86, 30, 17, 6, 5);
    // 中央ハブ
    const oct = (r, ry) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [47 + Math.cos(i * Math.PI / 4 + Math.PI / 8) * r, 95 + Math.sin(i * Math.PI / 4 + Math.PI / 8) * ry]);
    poly(oct(32, 28).map(p => [p[0] + 1, p[1] + 5]), K, 2);
    const grain = (x, y) => {
      const d = Math.hypot(x - 43, (y - 91) * 1.15) + Math.sin(x * 0.2) * 1.5;
      return mod(d, 6) < 1.2 || bay(x, y) < 0.14 + clamp((x + y - 140) / 50) * 0.35 ? K : W;
    };
    poly(oct(32, 28), grain, 2);
    ell(47, 95, 14, 12, K, 0);
    ell(47, 95, 12, 10, W, 0);
    ell(47, 95, 8, 7, ball(47, 95, 8, 7, 0.1, 0.9), 1);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const x = 47 + Math.cos(a) * 21, y = 95 + Math.sin(a) * 18;
      ell(x, y, 3.2, 2.8, K, 1); dot(x - 1, y - 1, W);
    }
  }
  function train(x, y, spin) {
    // 運転室
    rr(x, y - 26, 16, 24, 2, (px, py) => (bay(px, py) < 0.72 ? K : W), 2);
    rr(x - 2, y - 30, 20, 6, 2, K, 2); seg(x, y - 29, x + 14, y - 29, W, 1.4);
    rr(x + 3, y - 21, 9, 8, 1, W, 1.4);
    // ボイラー
    rr(x + 15, y - 17, 22, 15, 6, (px, py) => (py < y - 12 && py > y - 15 ? W : bay(px, py) < 0.68 ? K : W), 2);
    rr(x + 24, y - 27, 7, 11, 1, K, 2); rr(x + 22, y - 30, 11, 5, 1, W, 1.6);
    seg(x + 20, y - 17, x + 20, y - 3, W, 1.4); seg(x + 32, y - 17, x + 32, y - 3, W, 1.4);
    poly([[x + 36, y - 7], [x + 43, y + 1], [x + 34, y + 1]], hatch(3, 1, 0, 1), 2);
    for (const [wx, r] of [[x + 7, 6], [x + 22, 4.5], [x + 33, 4.5]]) {
      ell(wx, y + 1, r, r, K, 2);
      ell(wx, y + 1, r - 2, r - 2, W, 0);
      seg(wx - Math.cos(spin) * (r - 2), y + 1 - Math.sin(spin) * (r - 2), wx + Math.cos(spin) * (r - 2), y + 1 + Math.sin(spin) * (r - 2), K, 1.4);
    }
  }
  function scene(f) {
    bake("board", board);
    // 列の先頭へ進んで止まり、ゆっくり戻る
    let u;
    const ease = t => t * t * (3 - 2 * t);
    if (f < 18) u = ease(f / 18);
    else if (f < 32) u = 1;
    else if (f < 46) u = 1 - ease((f - 32) / 14);
    else u = 0;
    const x = Math.round(74 + u * 29);
    const bump = f >= 18 && f < 22 ? -2 : 0;
    train(x, 84 + bump, x * 0.33);
    for (let k = 0; k < 4; k++) {
      const p = mod(f / 24 + k / 4, 1);
      const r = 2.5 + p * 6;
      if (p < 0.85) ell(x + 27 - p * 22 * (f < 18 ? 1 : 0.3), 48 - p * 34, r, r * 0.85, p > 0.55 ? (px, py) => (bay(px, py) < 0.3 ? K : W) : W, 1.6);
    }
    if (f >= 18 && f < 32) {
      const s = Math.sin((f - 18) / 14 * Math.PI);
      spark(134, 76, s * 7); spark(139, 108, s * 5);
      seg(139, 58, 143, 54, W, 2, 1.2);
      seg(134, 54, 135, 49, W, 2, 1.2);
    }
    twinkle(f, 6, 22, 56, 6);
    twinkle(f, 34, 72, 66, 5);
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
return ocho_domino_train_mono;
},
function(){
const countertop_dish_dryer_mono = (() => {
  // 透明ドームの卓上温風食器乾燥機　1bit 12fps 48コマ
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

  function back() {
    // 透明ドーム
    fill(18, 26, 138, 104, (x, y) => (y >= 74 ? Math.abs(x - 78) <= 60 : ((x - 78) / 60) ** 2 + ((y - 74) / 48) ** 2 <= 1),
      (x, y) => {
        const q = ((x - 78) / 60) ** 2 + (Math.min(0, y - 74) / 48) ** 2;
        return q > 0.74 && bay(x, y) < (q - 0.74) * 1.5 ? K : W;
      }, 2);
    rr(68, 16, 20, 11, 4, cyl(68, 88, 0.05, 0.8), 2);
    // 皿立て
    for (let x = 34; x <= 76; x += 7) seg(x, 88, x, 102, K, 1.6);
    // 皿（立てかけ）
    ell(52, 73, 17, 26, hatch(3, 1, 1, 1), 2, 0.12);
    ell(49, 73, 16, 26, W, 2, 0.12);
    ell(49, 73, 11, 19, dz(0.18), 0, 0.12);
    ell(49, 73, 9, 16, W, 0, 0.12);
    arc(49, 73, 12.5, 21, 0, TAU, K, 1.6);
    arc(49, 73, 7, 12, 0, TAU, K, 1);
    ell(70, 77, 9, 21, W, 2, 0.12);
    ell(70, 77, 5, 14, dz(0.45), 0, 0.12);
    arc(70, 77, 6.5, 17, 0, TAU, K, 1.4);
    // マグ
    arc(119, 80, 9, 11, -1.5, 1.5, K, 8); arc(119, 80, 9, 11, -1.5, 1.5, W, 3);
    rr(90, 60, 30, 39, 5, cyl(90, 120, 0.3, 0.92), 2);
    ell(105, 61, 15, 4, W, 2);
    seg(96, 68, 96, 92, W, 2);
    ell(105, 81, 6, 6, W, 1); ell(105, 81, 2.5, 2.5, K, 0);
    path([[30, 99], [128, 99]], K, 3);
    path([[30, 98], [128, 98]], W, 1);
  }
  function base() {
    rr(14, 100, 129, 10, 3, hatch(4, 1, 0, 1), 2);
    rect(17, 101, 123, 3, W);
    rr(16, 110, 125, 28, 8, (x, y) => (bay(x, y) < clamp((x - 100) / 70) + clamp((y - 126) / 18) * 0.7 ? K : W), 2);
    for (let i = 0; i < 6; i++) rr(27 + i * 6, 117, 3, 14, 1, K, 0);
    rr(68, 115, 35, 17, 3, K, 1.5);
    ell(120, 123, 9, 9, ball(120, 123, 9, 9, 0.15, 0.9), 2);
    rr(24, 138, 14, 6, 2, K, 1); rr(119, 138, 14, 6, 2, K, 1);
  }
  function scene(f, th) {
    bake("back", back);
    bake("base", base);
    // 温風の筋
    for (let k = 0; k < 3; k++) {
      const a = th + k * TAU / 3;
      const p = [];
      for (let i = 0; i <= 10; i++) {
        const t = a + i * 0.11, r = 0.72 + i * 0.012;
        p.push([78 + Math.cos(t) * 60 * r, 70 + Math.sin(t) * 40 * r]);
      }
      path(p, K, 4.2);
      path(p.slice(1, 10), W, 1.6);
      const h = p[10];
      ell(h[0], h[1], 3, 3, K, 0); dot(h[0] - 1, h[1] - 1, W);
    }
    for (let i = 0; i < 3; i++) {
      const p = mod(f / 24 + i / 3, 1);
      const x = [40, 78, 112][i], y = 56 - p * 16;
      if (p < 0.8) path([[x, y + 8], [x + 3, y + 4], [x - 1, y], [x + 2, y - 4]], K, 1.4);
    }
    // ドームの光沢
    arc(78, 74, 52, 41, 3.45, 4.25, K, 4); arc(78, 74, 52, 41, 3.5, 4.2, W, 2);
    // 表示部
    for (let i = 0; i < 5; i++) rect(73 + i * 6, 121, 4, 5, i <= Math.floor(f / 8) % 6 - 1 ? W : (x, y) => (mod(x + y, 2) ? W : K));
    seg(120, 123, 120 + Math.sin(Math.sin(th) * 0.9) * 7, 123 - Math.cos(Math.sin(th) * 0.9) * 7, K, 2.4);
    twinkle(f, 6, 40, 58, 9);
    twinkle(f, 22, 98, 70, 7);
    twinkle(f, 36, 66, 67, 7);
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
return countertop_dish_dryer_mono;
},
function(){
const chalk_compass_wood_mono = (() => {
  // 黒板に大きな円を描く木製黒板コンパス　1bit 12fps 48コマ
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

  function leg(x0, y0, x1, y1, shade) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const q = [[x0 + nx * 7, y0 + ny * 7], [x1 + nx * 4.5, y1 + ny * 4.5], [x1 - nx * 4.5, y1 - ny * 4.5], [x0 - nx * 7, y0 - ny * 7]];
    poly(q, (x, y) => {
      const s = (x - x0) * nx + (y - y0) * ny, t = ((x - x0) * dx + (y - y0) * dy) / L;
      if (mod(Math.floor(s + Math.sin(t * 0.11) * 2.2), 5) === 0 && hash(Math.floor(t / 7), Math.floor(s / 4)) < 0.75) return K;
      return bay(x, y) < (s * (nx > 0 ? 1 : -1) > 1.5 ? shade + 0.3 : shade * 0.35) ? K : W;
    }, 2);
    for (const t of [0.22, 0.82]) {
      const x = x0 + dx * t, y = y0 + dy * t;
      seg(x + nx * 5, y + ny * 5, x - nx * 5, y - ny * 5, K, 5);
      seg(x + nx * 5, y + ny * 5, x - nx * 5, y - ny * 5, W, 2);
    }
  }
  function scene(f, th) {
    const open = 0.5 - 0.5 * Math.cos(th);
    const hx = 76, hy = 29, len = 90;
    const aL = 0.2 + open * 0.2, aR = 0.2 + open * 0.2;
    const lx = hx - Math.sin(aL) * len, ly = hy + Math.cos(aL) * len;
    const rx = hx + Math.sin(aR) * len, ry = hy + Math.cos(aR) * len;
    // 描かれた弧（チョーク線）
    const ex = Math.min(rx + 1, 76 + Math.sin(0.4) * len + 6);
    const arcPts = bez([26, 133], [52, 147], [104, 147], [132, 130], 24);
    const n = Math.max(1, Math.round(open * 24));
    for (let i = 0; i < 24; i += 2) path([arcPts[i], arcPts[i + 1]], W, i < n ? 3.4 : 1, 1.4);
    // 開き具合の金具
    const k = 0.42;
    const bx0 = hx + (lx - hx) * k, by0 = hy + (ly - hy) * k, bx1 = hx + (rx - hx) * k;
    path(bez([bx0, by0], [bx0 + 10, by0 + 8], [bx1 - 10, by0 + 8], [bx1, by0], 12), W, 3, 1.8);
    leg(hx - 3, hy + 4, lx, ly, 0.12);
    leg(hx + 3, hy + 4, rx, ry, 0.34);
    ell(hx + (bx1 - hx) * 0.02, by0 + 6, 4, 4, W, 2); dot(hx, by0 + 6, K);
    // 左：吸盤
    cap(lx, ly, lx - 1, ly + 8, 4, 4, K, 2);
    fill(lx - 17, ly + 6, lx + 15, ly + 20, (x, y) => ((x - lx + 1) / 14) ** 2 + ((y - ly - 19) / 12) ** 2 <= 1 && y <= ly + 19, (x, y) => (bay(x, y) < 0.78 ? K : W), 2);
    ell(lx - 1, ly + 19, 16, 3.5, K, 2);
    arc(lx - 1, ly + 18, 10, 8, 3.6, 4.5, W, 2);
    // 右：チョークと留め具
    const tx = rx + 3, ty = ry + 17;
    cap(rx, ry + 2, tx, ty, 4.6, 3.4, W, 2);
    seg(rx + 2, ry + 5, tx + 2, ty - 2, dz(0.45), 2);
    rr(Math.round(rx) - 9, Math.round(ry) - 5, 18, 11, 3, hatch(3, 1, 1, 1), 2);
    ell(rx + 11, ry, 4, 5, W, 1.6); seg(rx + 11, ry - 3, rx + 11, ry + 3, K, 1.4);
    // 蝶番
    rr(hx - 4, 9, 9, 13, 3, hatch(3, 0, 1, 1), 2);
    ell(hx, hy, 13, 13, ball(hx, hy, 13, 13, 0.05, 0.85), 2);
    ell(hx, hy, 6, 6, W, 1.6);
    const sa = open * 2.2;
    seg(hx - Math.cos(sa) * 4, hy - Math.sin(sa) * 4, hx + Math.cos(sa) * 4, hy + Math.sin(sa) * 4, K, 2);
    // チョーク粉
    for (let i = 0; i < 6; i++) {
      const p = mod(f / 16 + i / 6, 1);
      const x = tx + 4 + p * (6 + i * 2), y = ty - 2 + Math.sin(p * Math.PI) * -9 + p * 6;
      if (p < 0.85) bead(x, y, 2 * (1 - p) + 0.5);
    }
    twinkle(f, 8, 66, 22, 7);
    twinkle(f, 24, tx + 6, ty - 8, 6);
    twinkle(f, 38, 112, 42, 6);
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
return chalk_compass_wood_mono;
},
function(){
const sheet_music_cabinet_mono = (() => {
  // 薄い引き出しが十段並ぶ楽譜収納棚　1bit 12fps 48コマ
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

  const wood = d => (x, y) => {
    const w = x + Math.sin(y * 0.06) * 3;
    if (mod(Math.floor(w), 7) === 0 && hash(x >> 1, y >> 3) > 0.35) return K;
    return bay(x, y) < d ? K : W;
  };
  function drawer(x, y) {
    rect(x, y, 66, 8, (px, py) => (py === y + 4 && hash(px >> 3, y) < 0.45 ? K : bay(px, py) < 0.14 ? K : W), 1.4);
    seg(x + 1, y, x + 64, y, W, 1);
    rr(x + 25, y + 2, 16, 4, 1, K, 0);
    seg(x + 27, y + 3, x + 37, y + 3, W, 1);
  }
  function cabinet() {
    // 猫脚
    for (const s of [-1, 1]) {
      const x = 76 + s * 34;
      path(bez([x, 118], [x + s * 18, 124], [x - s * 4, 134], [x + s * 9, 139], 14), K, 10, 1);
      path(bez([x - s * 1, 119], [x + s * 13, 125], [x - s * 6, 134], [x + s * 5, 137], 14), W, 2);
      ell(x + s * 10, 139, 6, 3, K, 1);
    }
    // 側板
    poly([[113, 24], [126, 18], [126, 112], [113, 119]], wood(0.66), 2);
    // 天板
    poly([[30, 20], [44, 11], [132, 11], [118, 20]], wood(0.1), 2);
    rect(30, 19, 89, 6, wood(0.3), 2);
    rect(31, 20, 87, 2, W);
    rect(37, 25, 77, 94, wood(0.55), 2);
    path(bez([37, 118], [56, 128], [66, 116], [76, 122], 10).concat(bez([76, 122], [86, 116], [96, 128], [113, 118], 10)), K, 7, 1);
    path(bez([40, 119], [56, 124], [66, 117], [76, 120], 10), W, 1);
    ell(76, 121, 3, 3, W, 1.4);
    for (let i = 0; i < 10; i++) drawer(43, 28 + i * 9);
  }
  function sheets() {
    // 天板の楽譜
    poly([[46, 17], [56, 7], [90, 7], [82, 17]], W, 2);
    for (let i = 0; i < 3; i++) seg(55 - i * 3, 9 + i * 2.6, 82 - i * 3, 9 + i * 2.6, K, 1);
    ell(64, 14, 2, 1.6, K, 0); seg(66, 14, 68, 9, K, 1); ell(73, 12, 2, 1.6, K, 0); seg(75, 12, 77, 8, K, 1);
    ell(106, 15, 9, 3.5, W, 2); rr(101, 8, 10, 8, 3, hatch(3, 1, 1, 1), 2);
  }
  function scene(f) {
    bake("cabinet", cabinet);
    bake("sheets", sheets);
    const ease = t => t * t * (3 - 2 * t);
    let u = 0;
    if (f >= 4 && f < 18) u = ease((f - 4) / 14);
    else if (f >= 18 && f < 32) u = 1;
    else if (f >= 32 && f < 46) u = 1 - ease((f - 32) / 14);
    if (u > 0.01) {
      const dx = -Math.round(u * 16), dy = Math.round(u * 9);
      const x = 43 + dx, y = 64 + dy;
      rect(43, 64, 66, 8, K);
      // 引き出しの内側と楽譜
      poly([[43, 64], [109, 64], [x + 66, y], [x, y]], wood(0.5), 2);
      if (u > 0.3) {
        const h = y - 64;
        poly([[52, 65], [99, 65], [99 + dx * 0.85, 65 + h * 0.9], [52 + dx * 0.85, 65 + h * 0.9]], W, 1.4);
        for (let k = 1; k < 3; k++) {
          const t = k / 3;
          seg(55 + dx * t * 0.85, 65 + h * t * 0.9, 96 + dx * t * 0.85, 65 + h * t * 0.9, K, 1);
        }
        for (const [nx, t] of [[62, 0.33], [76, 0.66], [88, 0.33]]) ell(nx + dx * t * 0.85, 65 + h * t * 0.9, 2, 1.6, K, 0);
      }
      poly([[x + 66, y], [109, 64], [109, 72], [x + 66, y + 8]], wood(0.75), 1.4);
      drawer(x, y);
    }
    const p = mod(f - 14, 48) / 30;
    if (p < 1) note(23 - p * 4, 74 - p * 42);
    const q = mod(f - 30, 48) / 26;
    if (q < 1) note(132 + q * 3, 92 - q * 40);
    twinkle(f, 6, 40, 30, 7);
    twinkle(f, 22, 120, 40, 5);
    twinkle(f, 36, 84, 47, 5);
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
return sheet_music_cabinet_mono;
},
function(){
const parking_ticket_validator_mono = (() => {
  // 切符を差し込むと穴を開ける電子検札機　1bit 12fps 48コマ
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

  // 黄色い金属は細かな点描で表現
  const paint = (x, y) => (mod(x, 4) === 0 && mod(y, 4) === 0) || (mod(x, 4) === 2 && mod(y, 4) === 2) || (x > 106 && bay(x, y) < (x - 106) / 24) ? K : W;
  function machine() {
    rr(62, 128, 32, 12, 1, cyl(62, 94, 0.2, 0.9), 2);
    rr(46, 137, 64, 7, 2, hatch(3, 1, 0, 1), 2);
    poly([[118, 22], [130, 28], [130, 122], [118, 131]], (x, y) => (bay(x, y) < 0.66 ? K : W), 2);
    rr(32, 18, 88, 115, 8, paint, 2);
    seg(37, 24, 37, 126, W, 2);
    // 上部の笠
    rr(36, 10, 82, 13, 5, cyl(36, 118, 0.1, 0.8), 2);
    rect(41, 13, 60, 2, W);
    // 表示画面
    rr(42, 30, 68, 27, 4, W, 2);
    rr(45, 33, 62, 21, 2, K, 0);
    // 案内の矢印帯
    rr(42, 63, 42, 10, 2, K, 1);
    poly([[58, 66], [68, 66], [63, 71]], W, 0);
    ell(100, 71, 11, 11, W, 2); ell(100, 71, 8.5, 8.5, K, 0);
    // 挿入口
    rr(42, 79, 68, 18, 4, cyl(42, 110, 0.05, 0.7), 2);
    rr(50, 86, 52, 5, 2, K, 0);
    seg(52, 92, 100, 92, W, 1.4);
    // 警戒しまと鍵穴
    rect(34, 105, 84, 11, (x, y) => (mod(x + y, 14) < 7 ? K : W), 1.6);
    ell(106, 124, 4.5, 4.5, W, 1.6); seg(106, 122, 106, 127, K, 1.6);
    for (const [x, y] of [[38, 28], [113, 28], [38, 100], [113, 100]]) { ell(x, y, 2.2, 2.2, K, 0); dot(x - 1, y - 1, W); }
    for (let i = 0; i < 5; i++) seg(43, 120 + i * 2.6, 60, 120 + i * 2.6, K, 1);
  }
  function scene(f) {
    bake("machine", machine);
    // 切符の出し入れ
    const ease = t => t * t * (3 - 2 * t);
    let u = 0;
    if (f < 16) u = ease(f / 16);
    else if (f < 24) u = 1;
    else if (f < 28) u = 1 - (f - 24) / 4 * 1.0;
    let h = Math.round(46 - u * 38);
    if (f >= 27 && f < 31) h = 49;
    const y = 89;
    rr(59, y, 34, h, 1, W, 2);
    if (h > 12) {
      const ty = y + h;
      for (let x = 62; x < 91; x += 4) rect(x, ty - 7, 2, 4, K);
      if (h > 22) { rect(63, ty - 18, 26, 3, K); rect(63, ty - 13, 17, 2, K); }
      if (h > 34) { rect(63, ty - 30, 26, 8, (px, py) => (mod(px + py, 4) < 2 ? K : W)); }
    }
    if (f >= 24 && f < 44 && h > 30) { ell(84, y + h - 24, 3.6, 3.6, K, 0); }
    rect(50, 86, 52, 3, K);
    const ok = f >= 24 && f < 42;
    if (ok) {
      ell(100, 71, 7, 7, W, 0);
      ell(100, 71, 3, 3, f % 4 < 2 ? dz(0.3) : W, 0);
      for (let i = 0; i < 6; i++) {
        const a = -1.6 + i * 0.64;
        const r = 14 + (f % 4 < 2 ? 1 : 0);
        seg(100 + Math.cos(a) * r, 71 + Math.sin(a) * r, 100 + Math.cos(a) * (r + 5), 71 + Math.sin(a) * (r + 5), W, 2, 1.3);
      }
      path([[65, 43], [72, 49], [86, 37]], W, 3.6);
    } else {
      dot(97, 67, W); dot(98, 66, W); dot(99, 66, W); dot(97, 68, W);
      const o = f % 16 < 8 ? 0 : 2;
      for (let i = 0; i < 4; i++) rect(52 + i * 13, 41, 8, 3, W);
      poly([[72, 47 + o / 2], [80, 47 + o / 2], [76, 51 + o / 2]], W, 0);
    }
    if (f >= 24 && f < 30) { spark(48, 88, 8 - (f - 24)); spark(105, 90, 8 - (f - 24)); }
    twinkle(f, 6, 30, 48, 7);
    twinkle(f, 36, 126, 16, 6);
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
return parking_ticket_validator_mono;
},
function(){
const hydra_budding_polyp_mono = (() => {
  // 触手を揺らし芽を出す淡水ヒドラ観察　1bit 12fps 48コマ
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

  function stones() {
    for (const [x, y, rx, ry, lo] of [[46, 136, 22, 8, 0.3], [108, 137, 24, 7, 0.45], [77, 134, 21, 10, 0.15], [24, 140, 10, 4, 0.5], [135, 139, 9, 4, 0.2]]) {
      ell(x, y, rx, ry, ball(x, y, rx, ry, lo, 1.0), 2);
      for (let i = 0; i < 6; i++) dot(x - rx + 4 + hash(i, x) * (rx * 2 - 8), y - 2 + hash(i, y) * 5, K);
    }
  }
  function tentacle(base, ang, len, phase, th) {
    const p = [base];
    let x = base[0], y = base[1], a = ang;
    for (let i = 1; i <= 12; i++) {
      a = ang + Math.sin(th + phase - i * 0.42) * 0.55 * (i / 12) + (Math.cos(ang) > 0 ? 1 : -1) * (i / 12) * (i / 12) * 0.7;
      x += Math.cos(a) * len / 12; y += Math.sin(a) * len / 12;
      p.push([x, y]);
    }
    path(p.slice(6), W, 3.4, 1.7);
    path(p.slice(0, 8), W, 4.8, 1.7);
    for (let i = 2; i < 12; i += 2) dot(p[i][0], p[i][1], K);
    ell(x, y, 3.2, 3.2, W, 1.8);
  }
  function scene(f, th) {
    const lean = Math.sin(th) * 4;
    const top = [76 + lean, 57];
    // 奥の触手
    tentacle([top[0] - 5, top[1]], -2.15, 44, 1.2, th);
    tentacle([top[0] + 5, top[1]], -0.95, 44, 3.3, th);
    tentacle([top[0], top[1] - 2], -1.57, 42, 5, th);
    // 胴体
    const spine = bez([76, 132], [70, 108], [78 + lean * 0.4, 84], top, 14);
    const w = i => 14 - Math.sin(i / 14 * Math.PI) * 2.5 - i * 0.14;
    for (let i = 0; i < 14; i++) cap(spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], w(i), w(i + 1), W, 2.2);
    for (let i = 0; i < 14; i++) {
      const a = spine[i], b = spine[i + 1];
      cap(a[0], a[1], b[0], b[1], w(i) - 0.5, w(i + 1) - 0.5, (x, y) => {
        const u = (x - (a[0] + b[0]) / 2) / w(i);
        if (u > -0.55 && u < -0.3) return W;
        return bay(x, y) < 0.16 + clamp(u + 0.15) * 0.62 + (u < -0.75 ? 0.25 : 0) ? K : W;
      }, 0);
    }
    for (let i = 1; i < 14; i += 2) {
      const s = spine[i];
      for (const o of [-5, 3]) {
        const x = s[0] + o + (i % 4 === 1 ? 3 : 0), y = s[1] + (o > 0 ? 4 : 0);
        dot(x, y, K); dot(x + 1, y, K); dot(x, y + 1, K);
      }
    }
    ell(76, 132, 17, 6, hatch(3, 1, 1, 1), 2);
    // 手前の触手
    tentacle([top[0] - 9, top[1] + 4], -2.95, 43, 0, th);
    tentacle([top[0] + 9, top[1] + 4], -0.2, 43, 2.1, th);
    tentacle([top[0] - 2, top[1] + 4], -2.6, 30, 4.2, th);
    ell(top[0], top[1] + 2, 11, 8, ball(top[0], top[1] + 2, 11, 8, 0.05, 0.65), 2);
    ell(top[0], top[1], 3.5, 2.5, K, 0); dot(top[0] - 1, top[1], W);
    // 出芽
    const grow = 0.5 - 0.5 * Math.cos(th);
    const bx = 98 + grow * 11, by = 103 - grow * 9, r = 6.5 + grow * 4.5;
    cap(83, 111, bx, by, 6, r * 0.7, (x, y) => (bay(x, y) < 0.18 ? K : W), 2);
    ell(bx, by, r, r * 0.9, ball(bx, by, r, r * 0.9, 0.05, 0.75), 2);
    for (let i = 0; i < 4; i++) {
      const a = -2.4 + i * 0.75, l = 3 + grow * 11;
      const ex = bx + Math.cos(a) * (r + l), ey = by + Math.sin(a) * (r + l) + Math.sin(th * 2 + i) * 2;
      path([[bx + Math.cos(a) * r * 0.8, by + Math.sin(a) * r * 0.8], [ex, ey]], W, 2.2, 1.5);
    }
    bake("stones", stones);
    for (let i = 0; i < 7; i++) {
      const p = mod(f / 48 + i * 0.317, 1);
      const x = [22, 36, 130, 118, 16, 138, 48][i] + Math.sin(p * 12 + i) * 3;
      const y = 122 - p * 104, br = 1.8 + (i % 3);
      ell(x, y, br, br, W, 1.3);
      if (br > 2) { ell(x + 0.5, y + 0.5, br - 1.6, br - 1.6, dz(0.3), 0); dot(x - 1, y - 1, W); }
    }
    twinkle(f, 10, 124, 70, 6);
    twinkle(f, 34, 30, 96, 6);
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
return hydra_budding_polyp_mono;
},
function(){
const animal_ribbon_seal_ring_mono = (() => {
  // 黒い体に白い輪模様がくっきり入るクラカケアザラシ　1bit 12fps 48コマ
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

  // 漆黒の毛皮：上側に細かな艶
  const coat = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -u * 0.4 - v * 0.9;
    return l > 0.62 && bay(x, y) < (l - 0.62) * 1.1 ? W : K;
  };
  function floe() {
    poly([[9, 128], [26, 121], [132, 120], [147, 128], [136, 142], [22, 143]], W, 2);
    poly([[9, 129], [32, 133], [60, 131], [96, 135], [122, 130], [147, 129], [136, 142], [22, 143]], (x, y) => (bay(x, y) < 0.28 + (y - 130) / 30 ? K : W), 0);
    path([[10, 129], [32, 133], [60, 131], [96, 135], [122, 130], [146, 128]], K, 1.6);
    path([[40, 134], [44, 139], [42, 142]], K, 1);
    path([[104, 134], [110, 138], [118, 137]], K, 1);
  }
  function scene(f, th) {
    bake("floe", floe);
    const belly = Math.sin(th * 2) * 2;
    const lift = Math.round(Math.sin(th) * 3);
    // 尾びれ
    const wag = Math.sin(th * 2 + 1) * 3;
    poly([[120, 104], [134, 92 + wag], [146, 88 + wag], [142, 101 + wag], [147, 112 + wag], [134, 109 + wag], [124, 118]], K, 2);
    path([[126, 108], [141, 93 + wag]], W, 1); path([[128, 111], [143, 109 + wag]], W, 1);
    // 胴
    ell(86, 105 - belly * 0.4, 45, 23 + belly * 0.5, coat(86, 105, 45, 23), 2);
    cap(52, 72 + lift, 68, 104, 19, 24, coat(60, 88, 24, 30), 2);
    ell(86, 105 - belly * 0.4, 43, 21 + belly * 0.5, coat(86, 105, 45, 23), 0);
    // 腰の白い輪
    fill(94, 80, 120, 130, (x, y) => {
      const dx = (x - 86) / 45, dy = (y - 105 + belly * 0.4) / (23 + belly * 0.5);
      const c = x - (108 - ((y - 105) / 23) ** 2 * 9);
      return dx * dx + dy * dy <= 1 && Math.abs(c) < 4.6;
    }, (x, y) => (y > 118 && bay(x, y) < 0.35 ? K : W), 0);
    // 首の白い輪
    const neck = bez([39, 85 + lift], [50, 101 + lift * 0.6], [70, 92], [72, 68 + lift * 0.6], 16);
    path(neck, W, 8.5);
    // 腹の艶
    arc(84, 108 - belly, 34, 17, 1.0, 2.1, dz(0.55), 2.4);
    // 前ひれと輪
    ell(86, 108, 17, 14, W, 0, 0.5);
    ell(86, 108, 12, 9.5, K, 0, 0.5);
    cap(84, 108, 101, 126, 9, 6, K, 1.6);
    path([[86, 106], [96, 112], [103, 123]], W, 1);
    for (const x of [99, 103, 107]) seg(x, 128, x + 2, 133, K, 2.6, 1);
    cap(50, 110, 36, 124, 7, 5, K, 1.6);
    path([[48, 107], [37, 119]], W, 1);
    for (const x of [30, 34, 38]) seg(x, 126, x - 2, 130, K, 2.6, 1);
    // 頭
    const hy = 53 + lift;
    ell(49, hy, 27, 24, coat(49, hy, 27, 24), 2);
    arc(49, hy, 23, 20, 3.55, 4.55, W, 1.6);
    // 鼻づら
    ell(36, hy + 9, 13, 10, (x, y) => (bay(x, y) < 0.3 ? K : W), 1.6);
    ell(33, hy + 8, 9, 7, W, 0);
    ell(30, hy + 4, 5, 3.4, K, 0); dot(29, hy + 3, W);
    path([[30, hy + 7], [31, hy + 11], [27, hy + 13]], K, 1.4);
    path([[31, hy + 11], [36, hy + 13], [40, hy + 11]], K, 1.4);
    for (const [a, b] of [[36, 9], [40, 10], [38, 13]]) dot(a, hy + b, K);
    for (const [ax, ay, bx, by] of [[38, 9, 18, 6], [38, 12, 19, 16], [42, 10, 62, 15], [42, 13, 58, 21]]) {
      path([[ax, hy + ay], [bx, hy + by]], W, 2, 0.8);
    }
    // 目
    const t = f % 48;
    const shut = (t >= 20 && t < 23) || (t >= 27 && t < 29);
    for (const [x, y] of [[40, hy - 6], [61, hy - 4]]) {
      if (shut) path([[x - 5, y], [x, y + 3], [x + 5, y]], W, 2.2);
      else {
        ell(x, y, 6, 6.6, W, 0);
        ell(x - 0.4, y + 0.4, 4.4, 5, K, 0);
        ell(x - 1.8, y - 1.8, 1.7, 1.7, W, 0); dot(x + 1, y + 2, W);
      }
    }
    ell(70, hy + 5, 4.5, 2.6, hatch(3, 1, 1, 1, W, K), 0);
    // 白い息と雪
    const p = mod(f / 24, 1);
    if (p < 0.8) ell(18 - p * 4, hy + 6 - p * 18, 2.5 + p * 3, 2 + p * 2.5, W, 1.4);
    for (let i = 0; i < 6; i++) {
      const q = mod(f / 48 + i * 0.37, 1);
      ell([14, 90, 112, 134, 100, 16][i] + Math.sin(q * TAU + i) * 4, 14 + q * [30, 56, 64, 62, 46, 40][i], 1.6 + (i & 1), 1.6 + (i & 1), W, 1.4);
    }
    twinkle(f, 8, 104, 54, 7);
    twinkle(f, 26, 24, 136, 5);
    twinkle(f, 38, 128, 134, 6);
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
return animal_ribbon_seal_ring_mono;
},
function(){
const toy_accordion_mini_kids_mono = (() => {
  // 小さな手で伸縮させる赤い子どもアコーディオン　1bit 12fps 48コマ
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

  // 赤い木枠は濃い網点と艶
  const red = (x0, w) => (x, y) => {
    const u = (x - x0) / w;
    if (u > 0.12 && u < 0.24) return bay(x, y) < 0.15 ? K : W;
    return bay(x, y) < 0.58 + u * 0.32 ? K : W;
  };
  function body(x, side) {
    rr(x, 46, 34, 90, 8, red(x, 34), 2.4);
    seg(x + 7, 50, x + 27, 50, W, 2);
    for (const y of [54, 128]) { ell(x + (side ? 27 : 6), y, 2.6, 2.6, W, 1.4); dot(x + (side ? 27 : 6), y, K); }
    // 持ち手ベルト
    const s = bez([x + 6, 47], [x + 4, 27], [x + 30, 27], [x + 28, 47], 14);
    path(s, K, 9, 1);
    path(s, hatch(4, 1, 1, 1.6), 4);
    if (side) {
      rr(x + 4, 58, 25, 66, 4, K, 1);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
        const bx = x + 11 + c * 11, by = 67 + r * 15 + c * 5;
        ell(bx, by, 4.8, 4.8, W, 0);
        arc(bx, by, 3, 3, 0.2, 1.8, K, 1);
      }
    } else {
      rr(x + 5, 58, 23, 66, 2, W, 2);
      for (let i = 1; i < 7; i++) seg(x + 6, 58 + i * 9.4, x + 26, 58 + i * 9.4, K, 1.4);
      for (const i of [1, 2, 4, 5, 6]) rr(x + 5, Math.round(58 + i * 9.4) - 3, 13, 6, 1, K, 0);
    }
  }
  function scene(f, th) {
    const open = 0.5 - 0.5 * Math.cos(th * 2);
    const half = 16 + Math.round(open * 13);
    const xl = 78 - half, xr = 78 + half;
    // 蛇腹
    const folds = 6, w = (xr - xl) / folds;
    for (let i = 0; i < folds; i++) {
      const a = xl + i * w, b = a + w, m = a + w / 2;
      const d = 5 - open * 1.5;
      poly([[a, 56], [m, 56 - d], [m, 126 + d], [a, 126]], W, 1.6);
      poly([[m, 56 - d], [b, 56], [b, 126], [m, 126 + d]], (x, y) => (bay(x, y) < 0.34 + (1 - open) * 0.3 ? K : W), 1.6);
      seg(a, 56, a, 126, K, 1.6);
    }
    path([[xl, 64], [xr, 64]], K, 1);
    path([[xl, 118], [xr, 118]], K, 1);
    bake("left", () => body(30, false), 30 - half - 2 - 30 + 16, 0);
    bake("right", () => body(94, true), half - 16, 0);
    // 音符
    for (let i = 0; i < 3; i++) {
      const p = mod(f / 24 + i / 3, 1);
      const x = [66, 88, 76][i] + Math.sin(p * 6 + i) * 4;
      const y = 34 - p * 24;
      if (p > 0.08 && p < 0.85) note(x, y);
    }
    if (open > 0.6) {
      const s = (open - 0.6) / 0.4;
      seg(78 - 8, 141, 78 - 8 - s * 10, 141, W, 2, 1.2);
      seg(78 + 8, 141, 78 + 8 + s * 10, 141, W, 2, 1.2);
    }
    twinkle(f, 6, 24, 62, 6);
    twinkle(f, 18, 134, 100, 6);
    twinkle(f, 40, 122, 30, 7);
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
return toy_accordion_mini_kids_mono;
}
]);
