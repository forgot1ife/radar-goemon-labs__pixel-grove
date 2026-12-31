window.pixelBatch("8491-mono",[
function(){
const electric_cordless_scrub_brush_mono = (() => {
  // 浴室の角を磨く長柄の電動回転ブラシ　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function handle() {
    line(71, 88, 104, 50, 11, tube(71, 88, 104, 50, 5.5, 0.02, 0.75), 2);
    line(100, 55, 127, 24, 17, tube(100, 55, 127, 24, 8.5, 0.0, 0.65), 2);
    line(98, 52, 107, 61, 5, tone(0.6), 1.5);
    line(116, 37, 134, 18, 17, tube(116, 37, 134, 18, 8.5, 0.55, 0.98), 2);
    for (let k = 0; k < 5; k++) { const x = 121 + k * 2.8, y = 32 - k * 3; stroke([[x - 4, y - 5], [x + 5, y + 3]], k % 2 ? W : K); }
    ell(113, 40, 4, 4, W, 1.5); ell(113, 40, 1.5, 1.5, K, 0);
    line(78, 80, 96, 59, 2, W);
    ell(70, 90, 9, 8, ball(70, 90, 9, 8, 0.05, 0.8), 2);
  }
  function bristles(f, front) {
    const n = front ? 17 : 13;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) * 2 - 1, k = Math.sqrt(1 - u * u * 0.85);
      const x = 58 + u * 36, y = 107 + (front ? k * 11 : -k * 2);
      const lean = Math.sin(f / 12 * TAU + i * 0.9) * 4 + u * 7;
      const len = front ? 17 : 14;
      line(x, y, x + lean, y + len + k * 3, 3, front ? W : tone(0.6), 1.2);
      if (front) dot(x + lean * 0.6, y + len * 0.6, K);
    }
  }
  function art(f, a) {
    bake("handle", handle);
    bristles(f, false);
    ell(58, 107, 39, 15, tone(0.8), 2.5);
    ell(58, 101, 39, 15, (x, y) => (bay(x, y) < 0.3 + clamp((x - 40) / 70) * 0.4 ? K : W), 2);
    const spin = f / 48 * TAU * 4;
    for (let k = 0; k < 5; k++) {
      const p = [];
      for (let j = 0; j <= 8; j++) { const t = spin + k * TAU / 5 + j * 0.1, r = 0.25 + j * 0.085; p.push([58 + Math.cos(t) * 36 * r, 101 + Math.sin(t) * 13 * r]); }
      path(p, 3, W, 1);
    }
    ell(61, 96, 15, 7, W, 2);
    ell(61, 94, 9, 4, tone(0.35), 1);
    bristles(f, true);
    for (let i = 0; i < 10; i++) {
      const t = ((f + i * 12) % 24) / 24 * 0.6 + (i % 4) * 0.1, side = i % 2 ? 1 : -1;
      const x = 58 + side * (26 + t * 18 + (i % 3) * 3), y = 122 - Math.sin(t * Math.PI * 0.8) * (10 + (i % 4) * 8) + (i % 3) * 5;
      const r = 2.5 + (i % 3) * 1.3;
      if (t < 0.82) { ell(x, y, r, r, W, 1.2); stroke(curve(x, y, r - 1.5, r - 1.5, 0.2, 1.5, 5), K); }
      else for (let k = 0; k < 5; k++) { const u = k * TAU / 5; spark(x + Math.cos(u) * (r + 3), y + Math.sin(u) * (r + 3), 2); }
    }
    for (const b of [[22, 132, 6], [38, 138, 5], [96, 134, 7], [112, 139, 4]]) {
      const r = b[2] + Math.sin(a * 3 + b[0]) * 1.2;
      ell(b[0], b[1], r, r, W, 1.5); stroke(curve(b[0], b[1], r - 2, r - 2, 0.2, 1.6, 6), K);
    }
    for (const r of [44, 49]) stroke(curve(58, 101, r, r * 0.46, 3.5 + (f % 8) * 0.04, 4.3 + (f % 8) * 0.04, 12), K);
    twinkle(f, 4, 46, 62, 7); twinkle(f, 28, 112, 106, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_cordless_scrub_brush_mono;
},
function(){
const japanese_fude_hanger_stand_mono = (() => {
  // 毛筆を逆さに吊るす木製筆掛け台　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  const wood = (x, y) => {
    const s = Math.sin(y * 0.35 + Math.sin(x * 0.6) * 1.6) + Math.sin(x * 1.1 + y * 0.05);
    return s > 1.25 ? W : bay(x, y) < 0.86 ? K : W;
  };
  function frame() {
    rbox(18, 131, 120, 12, 4, wood, 2.5);
    stroke([[20, 133], [135, 133]], W);
    for (const x of [24, 123]) {
      box(x, 22, 10, 111, wood, 2.5);
      line(x + 2, 26, x + 2, 128, 1, W);
      poly([[x - 6, 131], [x, 116], [x + 9, 116], [x + 15, 131]], wood, 2);
      ell(x + 5, 16, 6, 5, ball(x + 5, 16, 6, 5, 0.2, 0.9), 2);
    }
    path(bez([18, 27], [78, 9], [138, 27], 24), 10, wood, 2.5);
    stroke(bez([20, 24], [78, 6], [136, 24], 24), W);
    box(34, 36, 89, 5, wood, 1.5);
    for (const x of [50, 78, 106]) { path(curve(x, 45, 3.5, 4, -1.2, 2.8, 10), 2, W, 1.3); }
    for (const x of [30, 127]) { ell(x, 28, 3, 3, W, 1.2); ell(x, 28, 1, 1, K, 0); }
  }
  function brush(x, ang, kind, hs) {
    const P = p => rot(p.map(q => [x + q[0], q[1]]), x, 46, ang);
    path(P([[0, 46], [-3, 51], [0, 55], [3, 51], [0, 46]]), 1.5, K);
    poly(P([[-4, 55], [4, 55], [4, 60], [-4, 60]]), tone(0.75), 1.5);
    const c = P([[0, 60]])[0], d = P([[0, 94]])[0];
    const fill = kind === 0 ? tube(c[0], c[1], d[0], d[1], 5, 0.02, 0.7) : kind === 1 ? tube(c[0], c[1], d[0], d[1], 6, 0.65, 1) : (X, Y) => ((X + Y * 2) % 9 < 3 || bay(X, Y) < 0.15 ? K : W);
    line(c[0], c[1], d[0], d[1], 10, fill, 2);
    if (kind === 0) for (const y of [68, 82]) stroke(P([[-4, y], [4, y]]), K);
    if (kind === 1) { stroke(P([[-2, 62], [-2, 90]]), W); for (const y of [70, 76]) { const q = P([[1, y]])[0]; ell(q[0], q[1], 1.6, 1.6, W, 0); } }
    poly(P([[-6, 92], [6, 92], [7, 101], [-7, 101]]), W, 1.8);
    stroke(P([[-5, 96], [5, 96]]), K);
    const tip = [[-6, 102], [6, 102], [9, 108], [7, 116], [3, 123], [0, 128 + hs], [-3, 123], [-7, 116], [-9, 108]];
    poly(P(tip), (X, Y) => (kind === 2 ? (bay(X, Y) < 0.18 ? K : W) : bay(X, Y) < 0.9 ? K : W), 2);
    for (const k of [-4, 0, 4]) stroke(P([[k * 1.3, 104], [k, 115], [k * 0.3, 123]]), kind === 2 ? K : W);
    if (kind === 2) poly(P([[-4, 119], [4, 119], [0, 128 + hs]]), K, 0);
  }
  function art(f, a) {
    bake("frame", frame);
    brush(50, Math.sin(a * 2) * 0.085, 0, -2);
    brush(78, Math.sin(a * 2 - 0.9) * 0.085, 1, 0);
    brush(106, Math.sin(a * 2 - 1.8) * 0.085, 2, -3);
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 24) % 48) / 48, x = 10 + t * 20, y = 66 + i * 30;
      if (t > 0.1 && t < 0.9) path(bez([x, y], [x + 7, y - 5], [x + 14, y], 10), 2, W, 1);
    }
    twinkle(f, 6, 129, 19, 7); twinkle(f, 30, 40, 29, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_fude_hanger_stand_mono;
},
function(){
const iron_firewood_ring_rack_mono = (() => {
  // 薪を丸く積む黒い鉄輪の薪置き棚　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  const LOGS = [[56, 40, 14], [84, 36, 13], [105, 50, 13], [37, 59, 13], [65, 63, 15], [93, 68, 14], [116, 76, 11], [34, 87, 12], [50, 79, 11], [76, 89, 15], [103, 96, 14], [52, 106, 15], [83, 115, 13], [114, 90, 7], [66, 40, 5], [108, 113, 9], [37, 106, 8], [63, 121, 9], [99, 118, 7], [123, 62, 8], [33, 73, 7]];
  function log(c, i) {
    const x = c[0], y = c[1], r = c[2];
    const p = [];
    for (let k = 0; k < 14; k++) {
      const t = k * TAU / 14 + i, q = r * (0.93 + hash(i, k) * 0.14);
      p.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
    }
    poly(p, (X, Y) => (bay(X, Y) < 0.82 || hash(X, Y) < 0.1 ? K : W), 2);
    ell(x, y, r - 3, r - 3, (X, Y) => {
      const d = Math.hypot(X - x - 1, Y - y - 1);
      if (d % 3.6 < 0.9 && d > 1) return K;
      return bay(X, Y) < 0.06 + clamp(((X - x) + (Y - y)) / (r * 2)) * 0.45 ? K : W;
    }, 0);
    if (r > 8) {
      const t = hash(i, 40) * TAU;
      path([[x, y], [x + Math.cos(t) * (r - 3), y + Math.sin(t) * (r - 3)]], 1.6, K);
      stroke([[x, y], [x + Math.cos(t + 2.4) * (r * 0.5), y + Math.sin(t + 2.4) * (r * 0.5)]], K);
    }
  }
  function rack() {
    for (const sx of [-1, 1]) {
      poly([[78 + sx * 30, 130], [78 + sx * 40, 126], [78 + sx * 54, 143], [78 + sx * 38, 143]], tone(0.85), 2);
      stroke([[78 + sx * 34, 131], [78 + sx * 44, 141]], W);
    }
    ell(78, 76, 62, 62, tone(0.9), 2.5);
    ell(78, 76, 54, 54, (x, y) => ((x + y) % 5 === 0 || bay(x, y) < 0.8 ? K : W), 0);
    LOGS.forEach(log);
    ring(78, 76, 62, 62, 8, (x, y) => (bay(x, y) < 0.93 ? K : W), 2);
    stroke(curve(78, 76, 61, 61, 0, TAU, 160), K);
    for (let k = 0; k < 12; k++) { const t = k * TAU / 12 + 0.26; ell(78 + Math.cos(t) * 58, 76 + Math.sin(t) * 58, 1.5, 1.5, W, 0.8); }
  }
  function art(f, a) {
    bake("rack", rack);
    for (const off of [0, Math.PI]) {
      const s = a + off;
      path(curve(78, 76, 58, 58, s - 0.45, s + 0.45, 20), off ? 1 : 2.5, W);
    }
    const lx = 78 + Math.cos(a) * 26, ly = 82 + Math.sin(a) * 18;
    for (let y = 26; y < 130; y++) {
      for (let x = 28; x < 130; x++) {
        const d = Math.hypot(x - lx, y - ly), i = y * N + x;
        if (d < 30 && g[i] === K && Math.hypot(x - 78, y - 76) < 52 && bay(x, y) < (1 - d / 30) * 0.3) g[i] = W;
      }
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const x = 62 + i * 11 + Math.sin(t * TAU * 2 + i) * 4, y = 22 - t * 12;
      if (t < 0.75) spark(x, y, 3 - t * 1.5);
    }
    const l = LOGS[((f / 12) | 0) * 3 + 1];
    spark(l[0] - 4, l[1] - 5, 7 * Math.sin(((f % 12) + 1) / 13 * Math.PI));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return iron_firewood_ring_rack_mono;
},
function(){
const digital_decibel_meter_mono = (() => {
  // 黒い風防球が付いた携帯騒音測定器　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function device() {
    rbox(50, 58, 57, 86, 12, (x, y) => (bay(x, y) < (x > 98 ? 0.7 : x > 90 ? 0.35 : x < 56 ? 0.02 : 0.14) ? K : W), 2.5);
    stroke([[56, 63], [99, 63]], W);
    rbox(56, 66, 45, 45, 4, K, 1.5);
    box(70, 50, 17, 9, tube(78, 50, 78, 60, 9, 0.2, 0.9), 2);
    box(74, 42, 9, 8, tone(0.6), 2);
    ell(78, 27, 21, 20, (x, y) => {
      const u = (x - 71) / 15, v = (y - 20) / 13, l = 1 - Math.hypot(u, v);
      return hash(x, y) < 0.05 + clamp(l) * 0.55 ? W : K;
    }, 2);
    stroke(curve(78, 27, 17, 16, 0.2, 1.6, 12), W);
    ell(66, 122, 7, 6, tone(0.75), 2); dot(64, 120, W); dot(65, 120, W);
    ell(91, 122, 7, 6, W, 2); ell(91, 122, 3, 2.5, tone(0.5), 0);
    rbox(70, 133, 17, 5, 2, tone(0.55), 1.2);
    for (let k = 0; k < 5; k++) dot(72 + k * 3, 116, K);
  }
  function art(f, a) {
    bake("dev", device);
    const beat = 0.55 + Math.sin(a * 3) * 0.3;
    for (let i = 0; i < 6; i++) {
      const h = Math.max(1, Math.round((beat + Math.sin(a * 2 + i * 1.9) * 0.3 + Math.sin(a * 5 - i) * 0.15) * 8));
      const n = Math.min(8, Math.max(1, h));
      for (let k = 0; k < n; k++) box(60 + i * 7, 102 - k * 4, 5, 3, W, 0);
      box(60 + i * 7, 102 - Math.min(8, n + 1) * 4 + 2, 5, 1, W, 0);
    }
    for (let x = 59; x < 99; x += 3) dot(x, 107, W);
    for (let x = 59; x < 59 + beat * 40; x++) { dot(x, 69, W); dot(x, 70, W); dot(x, 71, W); }
    for (let k = 0; k < 3; k++) {
      const p = ((f % 16) / 16 + k) / 3;
      const r = 62 - p * 32;
      const w = p > 0.66 ? 5 : p > 0.33 ? 4 : 3;
      path(curve(78, 30, r, r, -0.3, 0.55, 14), w, W, 1.5);
      path(curve(78, 30, r, r, Math.PI - 0.55, Math.PI + 0.3, 14), w, W, 1.5);
    }
    twinkle(f, 10, 100, 62, 6); twinkle(f, 34, 57, 127, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return digital_decibel_meter_mono;
},
function(){
const plaza_kinetic_wind_pillar_mono = (() => {
  // 風で二重の銀輪が回る広場の風彫刻柱　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function base() {
    const stone = d => (x, y) => (hash(x >> 1, y >> 1) < 0.07 || bay(x, y) < d ? K : W);
    rbox(36, 133, 84, 11, 2, stone(0.35), 2.5);
    rbox(46, 123, 64, 10, 2, stone(0.2), 2);
    rbox(56, 113, 44, 10, 2, stone(0.1), 2);
    stroke([[38, 135], [117, 135]], W); stroke([[48, 125], [107, 125]], W);
    for (const x of [62, 94]) stroke([[x, 137], [x, 143]], K);
    box(74, 88, 9, 27, tube(78, 88, 78, 115, 5, 0.02, 0.85), 2);
    rbox(69, 106, 19, 8, 3, tone(0.45), 1.5);
  }
  function art(f, a) {
    bake("base", base);
    const A = f / 24 * TAU / 8, B = -f / 24 * TAU / 6;
    const cx = 78, cy = 56;
    ring(cx, cy, 47, 47, 11, (x, y) => (bay(x, y) < 0.04 + clamp(((x - cx) + (y - cy)) / 60 + 0.3) * 0.65 ? K : W), 2.5);
    for (let k = 0; k < 8; k++) {
      const t = A + k * TAU / 8;
      ell(cx + Math.cos(t) * 41.5, cy + Math.sin(t) * 41.5, 8, 3.5, 0, 0, t + Math.PI / 2);
      ell(cx + Math.cos(t) * 41.5, cy + Math.sin(t) * 41.5, 8, 3.5, K, 0, t + Math.PI / 2);
      const u = t + TAU / 16;
      ell(cx + Math.cos(u) * 41.5, cy + Math.sin(u) * 41.5, 2, 2, W, 1.2);
      line(cx + Math.cos(u) * 36, cy + Math.sin(u) * 36, cx + Math.cos(u) * 30, cy + Math.sin(u) * 30, 3, W, 1.2);
    }
    ring(cx, cy, 30, 30, 8, (x, y) => (bay(x, y) < 0.08 + clamp(((x - cx) + (y - cy)) / 40 + 0.3) * 0.55 ? K : W), 2);
    for (let k = 0; k < 6; k++) {
      const t = B + k * TAU / 6;
      ell(cx + Math.cos(t) * 26, cy + Math.sin(t) * 26, 2.2, 2.2, K, 0);
      line(cx, cy, cx + Math.cos(t) * 23, cy + Math.sin(t) * 23, 4, W, 1.8);
      ell(cx + Math.cos(t + 0.5) * 14, cy + Math.sin(t + 0.5) * 14, 4, 2, tone(0.4), 1.2, t + 1.9);
    }
    ell(cx, cy, 8, 8, ball(cx, cy, 8, 8, 0.0, 0.8), 2);
    dot(cx - 3, cy - 3, W); dot(cx - 2, cy - 3, W); dot(cx - 3, cy - 2, W);
    for (const w of [[10, 100, 0], [108, 110, 24], [12, 122, 12]]) {
      const t = ((f + w[2]) % 24) / 24, x = w[0] + t * 14;
      path(bez([x, w[1]], [x + 9, w[1] - 6], [x + 18, w[1]], 10).concat(curve(x + 18, w[1] - 3, 3, 3, 1.5, -2, 8)), 2, W, 1.2);
    }
    twinkle(f, 0, 46, 26, 9); twinkle(f, 16, 114, 78, 8); twinkle(f, 32, 94, 20, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plaza_kinetic_wind_pillar_mono;
},
function(){
const snell_laser_water_tank_mono = (() => {
  // 水面で赤光線が折れ曲がる屈折水槽　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function tank() {
    poly([[24, 54], [42, 40], [142, 40], [124, 54]], W, 2);
    poly([[124, 54], [142, 40], [142, 126], [124, 142]], (x, y) => (y > 82 + (142 - x) * 0.2 ? (bay(x, y) < 0.6 ? K : W) : bay(x, y) < 0.12 ? K : W), 2);
    box(24, 54, 101, 89, W, 2);
    stroke([[42, 41], [42, 53]], K);
    line(29, 58, 29, 78, 2, K); line(29, 59, 29, 77, 1, W);
  }
  function device() {
    const P = p => rot(p, 27, 24, 0.66).map(q => [q[0] + 4, q[1] + 6]);
    poly(P([[2, 17], [32, 17], [32, 31], [2, 31]]), (x, y) => ((x - y) % 11 === 0 ? W : bay(x, y) < 0.82 ? K : W), 2);
    poly(P([[32, 19], [39, 20], [39, 28], [32, 29]]), W, 1.5);
    stroke(P([[5, 20], [29, 20]]), W);
    const b = P([[16, 17]])[0];
    ell(b[0], b[1], 3.5, 2.5, W, 1, 0.66);
  }
  function art(f, a) {
    bake("tank", tank);
    const surf = x => 86 + Math.round(Math.sin(x * 0.15 + a * 2) * 1.2);
    shape(26, 84, 122, 140, (x, y) => y >= surf(x), (x, y) => (y < surf(x) + 2 ? K : bay(x, y) < 0.2 + clamp((y - 88) / 56) * 0.3 ? K : W), 0);
    for (let i = 0; i < 7; i++) {
      const x = 32 + ((i * 29) % 46) + (i % 2) * 2, y = 136 - ((f + i * 13) % 48);
      if (y > 92) { dot(x, y, W); dot(x + 1, y, W); dot(x, y + 1, W); dot(x + 1, y + 1, W); }
    }
    for (let y = 56; y < 84; y += 4) line(68, y, 68, y + 1, 1, K);
    for (let y = 90; y < 126; y += 4) { dot(68, y, W); dot(68, y + 1, W); }
    stroke(curve(68, 86, 15, 15, -2.3, -1.6, 10), K);
    stroke(curve(68, 86, 20, 20, 1.2, 1.55, 8), W);
    bake("device", device);
    path([[41, 38], [68, 86], [86, 138]], 7, K);
    path([[41, 38], [68, 86], [86, 138]], 3, W);
    path([[68, 86], [96, 56]], 1.5, K);
    for (let k = 0; k < 4; k++) {
      const p = ((f % 24) / 24 + k) / 4;
      const x = p < 0.5 ? 41 + 54 * p : 68 + 36 * (p - 0.5), y = p < 0.5 ? 38 + 96 * p : 86 + 104 * (p - 0.5);
      ell(x, y, 4, 4, W, 2);
      dot(x, y, K);
    }
    for (let k = 0; k < 8; k++) {
      const t = k * TAU / 8 + a / 4, r = 9 + Math.sin(a * 4 + k * 2) * 3;
      line(68 + Math.cos(t) * 5, 86 + Math.sin(t) * 5, 68 + Math.cos(t) * r, 86 + Math.sin(t) * r, 1.5, W, 1);
    }
    ell(68, 86, 4, 4, W, 1.5);
    ell(87, 139, 9 + Math.sin(a * 4), 3, W, 2);
    line(116, 92, 116, 124, 3, W); line(116, 129, 116, 133, 3, W);
    twinkle(f, 8, 106, 68, 7); twinkle(f, 32, 46, 112, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return snell_laser_water_tank_mono;
},
function(){
const glacier_moulin_shaft_mono = (() => {
  // 雪解け水が渦巻き落ちる氷河の竪穴　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function ice() {
    poly([[22, 70], [26, 40], [34, 52], [40, 22], [52, 56], [60, 60]], (x, y) => (bay(x, y) < (x > 40 ? 0.55 : 0.05) ? K : W), 2);
    poly([[92, 58], [104, 28], [111, 46], [120, 16], [130, 50], [136, 70]], (x, y) => (bay(x, y) < (x > 118 ? 0.6 : 0.08) ? K : W), 2);
    stroke([[40, 24], [40, 50]], K); stroke([[120, 18], [117, 56]], K); stroke([[104, 30], [101, 56]], K);
    const front = [[12, 78], [16, 112], [26, 108], [32, 132], [46, 128], [54, 142], [70, 134], [86, 143], [100, 132], [116, 138], [126, 118], [138, 120], [144, 80], [120, 100], [78, 108], [36, 100]];
    poly(front, (x, y) => {
      const facet = ((x + ((y / 9) | 0) * 5) / 17) | 0;
      const d = 0.15 + (facet % 3) * 0.18 + clamp((y - 100) / 60) * 0.3 + clamp((x - 100) / 60) * 0.3;
      if ((x + Math.round(Math.sin(y * 0.2) * 2)) % 17 === 0) return K;
      return bay(x, y) < d ? K : W;
    }, 2.5);
    for (const l of [[24, 92, 22, 106], [44, 112, 46, 124], [72, 114, 70, 128], [96, 112, 100, 126], [128, 98, 126, 114]]) line(l[0], l[1], l[2], l[3], 2, W);
    poly([[12, 78], [20, 62], [38, 54], [64, 58], [90, 52], [122, 58], [140, 68], [144, 80], [132, 94], [108, 104], [78, 109], [46, 104], [22, 94]], (x, y) => (hash(x, y) < 0.025 || bay(x, y) < clamp((y - 92) / 30) * 0.4 ? K : W), 2.5);
  }
  function art(f, a) {
    bake("ice", ice);
    const cx = 80, cy = 80;
    ell(cx, cy, 39, 19, (x, y) => (bay(x, y) < 0.3 ? K : W), 2);
    ell(cx, cy + 2, 30, 14, (x, y) => {
      const u = (x - cx) / 30, v = (y - cy - 2) / 14, r = Math.hypot(u, v), t = Math.atan2(v, u);
      if (r < 0.34) return K;
      const s = (((t + r * 5.5 - f / 12 * TAU / 3) / (TAU / 3)) % 1 + 2) % 1;
      if (s < 0.3 * r + 0.04) return W;
      return bay(x, y) < 1.1 - r * 0.55 ? K : W;
    }, 2);
    const stream = bez([28, 63], [62, 56], [49, 76], 16).concat(bez([49, 76], [46, 90], [68, 90], 10).slice(1));
    path(stream, 11, (x, y) => (bay(x, y) < 0.15 ? K : W), 2);
    let acc = 0;
    for (let i = 1; i < stream.length; i++) {
      acc += 1;
      if ((acc - (f % 6) + 60) % 6 < 3) {
        const p = stream[i - 1], q = stream[i];
        const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
        for (const o of [-2.5, 2]) stroke([[p[0] - dy / L * o, p[1] + dx / L * o], [q[0] - dy / L * o, q[1] + dx / L * o]], K);
      }
    }
    for (let k = 0; k < 2; k++) {
      const s = f / 48 * TAU * 2 + k * Math.PI;
      path(curve(cx, cy + 2, 25 - k * 5, 11 - k * 2, s, s + 1.5, 16), 2, W, 1);
    }
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 48 / 7) % 24) / 24;
      const x = 74 + ((i * 23) % 36) + Math.sin(t * TAU + i) * 4, y = 80 - t * 42 - (i % 3) * 3;
      const r = 2 + Math.sin(t * Math.PI) * 5;
      if (t < 0.85) ell(x, y, r * 1.3, r, t > 0.6 ? tone(0.25) : W, 1);
    }
    twinkle(f, 2, 40, 27, 8); twinkle(f, 18, 120, 24, 8); twinkle(f, 34, 126, 78, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glacier_moulin_shaft_mono;
},
function(){
const bg_wind_chime_corridor_mono = (() => {
  // 軒先に無数の硝子風鈴が揺れる夏回廊　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function hall() {
    box(28, 46, 100, 62, (x, y) => (x % 12 < 2 ? K : y < 72 && bay(x, y) < 0.35 ? K : y % 16 === 0 ? K : W), 1.5);
    box(28, 86, 100, 4, tone(0.7), 1.5);
    for (let x = 32; x < 128; x += 8) box(x, 90, 3, 18, W, 1.2);
    box(14, 108, 128, 36, W, 2);
    for (let x = -60; x <= 216; x += 18) {
      stroke([[clamp((x - 14) / 128) * 128 + 14, 109], [clamp((78 + (x - 78) * 1.7 - 14) / 128) * 128 + 14, 143]], K);
    }
    for (let y = 109; y < 143; y++) for (let x = 15; x < 141; x++) if (bay(x, y) < clamp((120 - y) / 24)) g[y * N + x] = K;
    stroke([[15, 120], [140, 120]], K); stroke([[15, 133], [140, 133]], K);
    for (const x of [13, 133]) {
      box(x, 34, 11, 104, (X, Y) => (bay(X, Y) < (X < x + 3 ? 0.35 : 0.75) || (X === x + 6 && Y % 3) ? K : W), 2);
      rbox(x - 2, 134, 15, 9, 2, tone(0.55), 1.5);
    }
    poly([[10, 30], [24, 10], [132, 10], [146, 30]], (x, y) => {
      const u = (x - 78) / (1 + (y - 10) * 0.012);
      const t = ((u % 9) + 9) % 9;
      return t < 1.6 || (t > 5 && bay(x, y) < 0.7) || bay(x, y) < 0.3 ? K : W;
    }, 2);
    box(20, 8, 117, 5, tone(0.75), 2);
    for (let x = 14; x < 146; x += 9) ell(x, 31, 3.5, 3.5, W, 1.5);
    box(12, 36, 133, 8, (x, y) => (y < 38 ? W : bay(x, y) < 0.7 ? K : W), 2);
  }
  function chime(x, top, r, len, kind, ang, wave) {
    const P = p => rot(p.map(q => [x + q[0], top + q[1]]), x, top, ang);
    stroke(P([[0, 0], [0, len]]), K);
    const c = P([[0, len + r]])[0];
    const deco = kind === 0 ? (X, Y) => (bay(X, Y) < 0.8 ? K : W) : kind === 1 ? (X, Y) => (Y % 4 < 2 && Y > c[1] - 3 ? K : W) : kind === 2 ? (X, Y) => (((X >> 1) + (Y >> 1)) % 3 === 0 ? K : W) : (X, Y) => (bay(X, Y) < 0.1 ? K : W);
    shape(c[0] - r - 1, c[1] - r - 1, c[0] + r + 1, c[1] + r, (X, Y) => Y <= c[1] + r * 0.55 && (X - c[0]) ** 2 + (Y - c[1]) ** 2 <= (r + 0.3) ** 2, deco, 1.8);
    stroke(curve(c[0], c[1], r - 2.5, r - 2.5, 3.3, 4.3, 6), kind === 0 ? W : K);
    line(c[0] - r, c[1] + r * 0.62, c[0] + r, c[1] + r * 0.62, 2, W, 1);
    const n = P([[0, len + r * 2 + 8]])[0];
    stroke([[c[0], c[1] + r * 0.6], [n[0] + wave * 0.5, n[1]]], K);
    ell(n[0] + wave * 0.3, n[1] - 4, 2, 2, K, 0);
    const bx = n[0] + wave * 0.5, by = n[1];
    if (len > 8) {
      const p = [[bx - 4, by], [bx + 4, by], [bx + 4 + wave * 0.6, by + 13], [bx + 4 + wave, by + 27], [bx - 4 + wave, by + 27], [bx - 4 + wave * 0.6, by + 13]];
      poly(p, W, 1.8);
      for (let k = 4; k < 24; k += 5) line(bx + wave * k / 27 - 1, by + k, bx + wave * k / 27 + 1, by + k + 2, 1.5, kind % 2 ? tone(0.6) : K);
    }
  }
  function art(f, a) {
    bake("hall", hall);
    for (let i = 0; i < 6; i++) {
      const s = Math.sin(a * 2 - i * 0.8);
      chime(39 + i * 16, 46, 4.5, 4 + (i % 2) * 3, (i + 2) % 4, s * 0.16, 0);
    }
    for (let i = 0; i < 5; i++) {
      const s = Math.sin(a * 2 - i * 1.1);
      chime(31 + i * 23.5, 44, 9, 14 + (i % 2) * 13, i % 4, s * 0.12, Math.round(Math.sin(a * 4 - i * 1.4) * 3 + s * 4));
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, x = 22 + t * 90, y = 112 + k * 8;
      path(bez([x, y], [x + 10, y - 6], [x + 22, y - 1], 10), 2, W, 1.2);
    }
    twinkle(f, 6, 30, 62, 6); twinkle(f, 22, 79, 58, 6); twinkle(f, 38, 126, 66, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_wind_chime_corridor_mono;
},
function(){
const medical_eye_shield_perforated_mono = (() => {
  // 術後の目を守る穴あき透明眼帯　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  const TILT = -0.2;
  function shell() {
    ell(78, 78, 53, 41, tone(0.6), 2.5, TILT);
    ell(77, 76, 50, 38, W, 1, TILT);
    ell(77, 76, 44, 32, (x, y) => (bay(x, y) < clamp(((x - 78) * 0.5 + (y - 76)) / 46) * 0.45 ? K : W), 0, TILT);
    stroke(rot(curve(77, 76, 44, 32, 0, TAU, 140), 77, 76, TILT), K);
    for (let r = -3; r <= 3; r++) {
      for (let c = -4; c <= 4; c++) {
        const x = c * 10 + (r & 1) * 5, y = r * 8.6;
        if ((x / 37) ** 2 + (y / 27) ** 2 > 1) continue;
        const p = rot([[77 + x, 76 + y]], 77, 76, TILT)[0];
        ell(p[0], p[1], 3, 2.6, K, 0, TILT);
        stroke(curve(p[0], p[1] + 0.5, 3.6, 3.2, 0.3, 2.2, 6), W);
        stroke(curve(p[0], p[1] + 1, 4.4, 4, 0.5, 1.9, 6), K);
        dot(p[0] + 1, p[1] + 1, W);
      }
    }
  }
  function art(f, a) {
    const s = Math.sin(a * 2) * 4, t = Math.sin(a * 2 + 1) * 3;
    bake("cord" + (f % 24), () => {
    path(bez([30, 82], [10, 66], [17 + s, 30], 24), 4, W, 2);
    path(bez([30, 92], [11, 104], [22 - s, 136], 24), 4, W, 2);
    path(bez([124, 66], [146, 56], [139 - s, 24], 24), 4, W, 2);
    path(bez([126, 76], [146, 96], [134 + s, 130], 24), 4, W, 2);
    for (const e of [[17 + s, 30, -1], [22 - s, 136, 1], [139 - s, 24, -1], [134 + s, 130, 1]]) {
      path([[e[0], e[1]], [e[0] + t, e[1] + e[2] * 8]], 3, W, 1.5);
      ell(e[0], e[1], 3, 3, tone(0.4), 1.5);
    }
    });
    bake("shell", shell);
    for (const p of [[31, 87], [124, 68]]) { ell(p[0], p[1], 6, 6, W, 2); ell(p[0], p[1], 2.5, 2.5, tone(0.7), 1); }
    const c = -20 + (f % 48) * 4.6;
    for (let y = 34; y < 124; y++) {
      for (let x = 20; x < 138; x++) {
        const u = ((x - 77) * Math.cos(TILT) + (y - 76) * Math.sin(TILT)) / 48, v = ((y - 76) * Math.cos(TILT) - (x - 77) * Math.sin(TILT)) / 36;
        if (u * u + v * v > 1) continue;
        const d = x + y * 0.7 - c - 20, i = y * N + x;
        if (Math.abs(d) < 6) g[i] = W;
        else if ((Math.abs(d - 11) < 2.5) && bay(x, y) < 0.7) g[i] = W;
        else if ((Math.abs(d + 8) < 1.5) && (x + y) % 2) g[i] = K;
      }
    }
    path(rot(curve(77, 76, 46, 34, 3.5, 4.5, 24), 77, 76, TILT), 2, K);
    twinkle(f, 6, 52, 46, 9); twinkle(f, 24, 111, 98, 8); twinkle(f, 38, 108, 44, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_eye_shield_perforated_mono;
},
function(){
const human_intestinal_villi_mono = (() => {
  // 栄養を吸う小腸の柔らかな絨毛　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2, TAU = Math.PI * 2;
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const store = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り：網点の濃さ、斜線、球・円柱の陰影
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.66 * z);
    return bay(x, y) < hi - (hi - lo) * Math.min(1, l * 1.25) ? K : W;
  };
  const tube = (x0, y0, x1, y1, r, lo, hi) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  // 図形を書き込み、外周に太さ e の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, fill, e) {
    if (e === undefined) e = 2;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [], fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const c = fn ? fill(x, y) : fill;
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    if (e > 0) {
      const n = Math.ceil(e);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -n; b <= n; b++) {
          for (let a = -n; a <= n; a++) {
            if (a * a + b * b > e * e + 0.3) continue;
            const X = x + a, Y = y + b;
            if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, fill, e, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, fill, e);
  }
  function ring(cx, cy, rx, ry, w, fill, e) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
      if (u * u + v * v > 1) return false;
      const p = (x - cx) / (rx - w), q = (y - cy) / (ry - w);
      return p * p + q * q > 1;
    }, fill, e);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inside(p, x, y), fill, e);
  }
  const box = (x, y, w, h, fill, e) => shape(x, y, x + w - 1, y + h - 1, () => true, fill, e);
  function rbox(x, y, w, h, r, fill, e) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x + w - 1 - r)), dy = Math.max(y + r - Y, 0, Y - (y + h - 1 - r));
      return dx * dx + dy * dy <= r * r + 0.5;
    }, fill, e);
  }
  function near(p, x, y) {
    let best = 1e9;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1];
      const t = clamp(((x - p[i - 1][0]) * ax + (y - p[i - 1][1]) * ay) / (ax * ax + ay * ay || 1));
      const ex = x - p[i - 1][0] - t * ax, ey = y - p[i - 1][1] - t * ay;
      const d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }
  // 太さ w の折れ線（線分ごとに塗る範囲を調べる）
  const hit = new Uint8Array(N * N);
  function path(p, w, fill, e) {
    let a = 999, b = 999, c = -999, d = -999;
    const h = w / 2, lim = (h + 0.1) * (h + 0.1);
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(0, Math.floor(Math.min(x0, p[i][0]) - h - 1)), xb = Math.min(N - 1, Math.ceil(Math.max(x0, p[i][0]) + h + 1));
      const ya = Math.max(0, Math.floor(Math.min(y0, p[i][1]) - h - 1)), yb = Math.min(N - 1, Math.ceil(Math.max(y0, p[i][1]) + h + 1));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - t * ax, ey = y - y0 - t * ay;
          if (ex * ex + ey * ey <= lim) hit[y * N + x] = 1;
        }
      }
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
    }
    shape(a, b, c, d, (x, y) => hit[y * N + x] === 1, fill, e || 0);
    for (let y = b; y <= d; y++) hit.fill(0, y * N + a, y * N + c + 1);
  }
  const line = (x0, y0, x1, y1, w, fill, e) => path([[x0, y0], [x1, y1]], w, fill, e);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  function stroke(p, c) {
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], x1 = p[i][0], y1 = p[i][1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  function curve(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = a0 + (a1 - a0) * i / (n || 16);
      p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
    }
    return p;
  }
  function bez(p0, p1, p2, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return p;
  }
  const rot = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  };
  // 黒ふち付きの白い星
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const k = Math.max(1, Math.floor(r / 3));
    shape(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return u === 0 || v === 0 || u + v <= k + 1;
    }, W, 1);
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(ox || 0) + Math.round(oy || 0) * N;
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + m] = L.c[k];
  }

  function tissue() {
    rbox(11, 110, 135, 33, 7, (x, y) => (bay(x, y) < 0.3 + (hash(x >> 1, y >> 1) < 0.12 ? 0.6 : 0) ? K : W), 2.5);
    box(12, 126, 133, 4, W, 1.5);
    box(12, 135, 133, 7, (x, y) => ((x + y * 2) % 7 < 2 || (x - y * 2 + 280) % 7 < 2 ? K : W), 1.5);
    for (let x = 22; x < 140; x += 17) {
      path(bez([x - 5, 111], [x, 133], [x + 5, 111], 14), 6, W, 1.5);
      stroke(bez([x - 4, 112], [x, 128], [x + 4, 112], 12), K);
    }
    for (let x = 16; x < 142; x += 6) { ell(x, 128, 1.4, 1.4, K, 0); }
  }
  function villus(x, y, h, r, ph, a, back) {
    const sw = Math.sin(a * 2 - x * 0.055 + ph) * 0.75;
    const p = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; p.push([x + sw * 8 * t * t, y - h * t]); }
    const tip = p[8];
    path(p, r * 2, (X, Y) => {
      let best = 1e9, cx = x;
      for (const q of p) { const d = (q[0] - X) ** 2 + (q[1] - Y) ** 2; if (d < best) { best = d; cx = q[0]; } }
      const u = (X - cx) / r;
      return bay(X, Y) < (back ? 0.45 + u * 0.3 : 0.03 + clamp(u + 0.15) * 0.75) ? K : W;
    }, 2);
    if (!back) {
      stroke(p.slice(0, 8).map((q, i) => [q[0] + (i % 2 ? 1.5 : -1.5), q[1]]), K);
      for (let i = 1; i <= 7; i += 2) { dot(p[i][0] - r + 2, p[i][1], K); dot(p[i][0] - r + 3, p[i][1], K); dot(p[i][0] + r - 3, p[i][1] - 4, W); }
      stroke([[tip[0] - 3, tip[1] - 2], [tip[0] - 1, tip[1] - 4]], K);
    }
  }
  function art(f, a) {
    bake("tissue", tissue);
    bake("v" + (f % 24), () => {
    [[24, 68], [44, 82], [64, 72], [85, 86], [106, 74], [126, 66]].forEach((v, i) => villus(v[0], 112, v[1], 7, 0.9, a, true));
    [[24, 46], [41, 62], [59, 50], [77, 68], [95, 52], [113, 64], [131, 42]].forEach((v, i) => villus(v[0], 116, v[1], 8, 0, a, false));
    });
    for (let i = 0; i < 9; i++) {
      const t = ((f + i * 17) % 48) / 48;
      const x = 18 + ((i * 41) % 118) + Math.sin(a * 2 + i) * 3, y = 18 + t * 40 + (i % 3) * 5;
      ell(x, y, 2 + (i % 2), 2 + (i % 2), i % 3 ? W : tone(0.6), 1.3);
    }
    twinkle(f, 12, 30, 34, 6); twinkle(f, 36, 122, 28, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return human_intestinal_villi_mono;
}
]);
