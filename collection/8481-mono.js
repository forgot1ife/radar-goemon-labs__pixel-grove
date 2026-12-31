window.pixelBatch("8481-mono",[
function(){
const glass_pickle_press_jar_mono = (() => {
  // ねじで浅漬けを押すガラスの漬物重石器　1-bit 12fps 48コマ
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

  function cuke(x, y, r) {
    ell(x, y, r, r, tone(0.7), 1.5);
    ell(x, y, r - 3, r - 3, W, 0);
    ell(x, y, r - 7, r - 7, tone(0.2), 0);
    for (let k = 0; k < 6; k++) {
      const t = k * TAU / 6 + 0.3, X = x + Math.cos(t) * (r - 5), Y = y + Math.sin(t) * (r - 5);
      dot(X, Y, K); dot(X + 1, Y, K); dot(X, Y + 1, K);
    }
    stroke([[x, y], [x + 3, y - 2]], K); stroke([[x, y], [x - 3, y - 1]], K); stroke([[x, y], [x, y + 3]], K);
  }
  function carrot(x0, y0, x1, y1) {
    line(x0, y0, x1, y1, 9, tube(x0, y0, x1, y1, 5, 0.2, 0.75), 1.5);
    for (let t = 0.2; t < 0.9; t += 0.22) {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      stroke([[x - 2, y - 2], [x + 2, y + 1]], K);
    }
  }
  function jar() {
    rbox(26, 56, 104, 87, 12, W, 2.5);
    rbox(31, 61, 94, 77, 9, W, 1);
  }
  function art(f, a) {
    bake("jar", jar);
    bake("s" + (f % 24), () => {
    const sway = Math.round(Math.sin(a * 2) * 2), surf = 72;
    shape(32, surf - 3, 123, 136, (x, y) => y >= surf + Math.round(Math.sin(x * 0.16 + a * 2) * 2) && (x > 35 || y < 132) && (x < 121 || y < 132),
      (x, y) => (y < surf + 2 + Math.round(Math.sin(x * 0.16 + a * 2) * 2) ? K : bay(x, y) < 0.13 ? K : W), 0);
    carrot(40, 130 - sway * 0.5, 70 + sway, 92);
    carrot(116, 128, 92 - sway, 88 + sway);
    line(48 + sway, 89, 90 + sway, 84 - sway, 12, tube(48, 89, 90, 84, 6, 0.3, 0.9), 1.5);
    for (let k = 0; k < 6; k++) dot(55 + k * 6 + sway, 87 - k * 0.6 + (k % 2) * 4, W);
    cuke(48 + sway, 108, 15); cuke(108 - sway, 110 + sway, 14);
    cuke(77, 119 - sway, 16); cuke(81 + sway, 97, 12);
    carrot(58, 134, 62 + sway, 116);
    carrot(96, 133, 103 - sway, 121);
    box(36, 76, 84, 6, tone(0.55), 1.5);
    stroke([[37, 77], [118, 77]], W);
    box(73, 34, 11, 42, (x, y) => ((y + (x - 73) / 2 - f / 4 + 48) % 6 < 2 ? K : x < 76 ? W : bay(x, y) < 0.3 ? K : W), 1.5);
    line(36, 66, 36, 122, 3, W); line(36, 127, 36, 131, 3, W);
    line(120, 66, 120, 100, 1, K);
    rbox(22, 42, 112, 17, 5, (x, y) => (y < 47 ? W : bay(x, y) < (x > 104 ? 0.75 : 0.45) ? K : W), 2);
    for (const x of [27, 118]) { rbox(x, 52, 11, 18, 3, tone(0.6), 1.5); stroke([[x + 2, 55], [x + 2, 66]], W); }
    box(73, 34, 11, 9, tone(0.5), 1.5);
    });
    ell(78, 27, 30, 10, (x, y) => (bay(x, y) < 0.72 ? K : W), 2);
    box(48, 19, 61, 9, tone(0.72), 0);
    for (let k = 0; k < 10; k++) {
      const t = (k / 10) * TAU + a, z = Math.sin(t);
      if (z > -0.15) {
        const x = 78 + Math.cos(t) * 29;
        line(x, 21 + z * 5, x, 29 + z * 6, 2 + z, W);
      }
    }
    ell(78, 19, 30, 9, tone(0.28), 2);
    for (let k = 0; k < 2; k++) {
      const t = a + k * Math.PI / 2;
      line(78 - Math.cos(t) * 20, 19 - Math.sin(t) * 5, 78 + Math.cos(t) * 20, 19 + Math.sin(t) * 5, 4, W, 1.5);
    }
    ell(78, 19, 5, 3, tone(0.6), 1.5);
    twinkle(f, 6, 44, 68, 6); twinkle(f, 30, 112, 90, 6);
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
return glass_pickle_press_jar_mono;
},
function(){
const fx_constellation_link_mono = (() => {
  // 白い星同士が金の光線で結ばれる星座　1-bit 12fps 48コマ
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

  const PT = [[27, 35], [52, 53], [69, 77], [93, 84], [124, 64], [124, 111], [87, 122]];
  const SEG = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];
  function mainStar(x, y, r, spin) {
    const p = [];
    for (let k = 0; k < 8; k++) {
      const t = k * Math.PI / 4 - Math.PI / 2, q = k % 2 ? r * 0.3 : r * (k % 4 ? 0.62 : 1);
      p.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
    }
    poly(p, W, 2.5);
    ell(x, y, r * 0.2, r * 0.2, tone(0.4), 1);
    for (let k = 0; k < 8; k++) {
      const t = k * Math.PI / 4 + spin;
      dot(x + Math.cos(t) * (r + 4), y + Math.sin(t) * (r + 4), K);
    }
  }
  function art(f, a) {
    const t = (f + 33) % 48, prog = Math.min(7, t / 5);
    for (const s of SEG) {
      const p = PT[s[0]], q = PT[s[1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let d = 6; d < L; d += 6) dot(p[0] + (q[0] - p[0]) * d / L, p[1] + (q[1] - p[1]) * d / L, K);
    }
    for (let i = 0; i < 7; i++) {
      const k = clamp(prog - i);
      if (k <= 0) break;
      const p = PT[SEG[i][0]], q = PT[SEG[i][1]];
      const x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
      line(p[0], p[1], x, y, 4, W, 2);
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let d = (f % 6); d < L * k; d += 6) dot(p[0] + (q[0] - p[0]) * d / L, p[1] + (q[1] - p[1]) * d / L, K);
      if (k < 1) spark(x, y, 9);
    }
    const flash = t >= 36 && t < 46 ? Math.sin((t - 35) / 11 * Math.PI) : 0;
    PT.forEach((p, i) => {
      if (flash > 0.2) {
        for (let k = 0; k < 4; k++) {
          const u = k * Math.PI / 2 + Math.PI / 4;
          line(p[0] + Math.cos(u) * 8, p[1] + Math.sin(u) * 8, p[0] + Math.cos(u) * (8 + flash * 5), p[1] + Math.sin(u) * (8 + flash * 5), 1.5, W, 1);
        }
      }
      mainStar(p[0], p[1], (i === 3 ? 14 : 12) + flash * 5 + Math.sin(a * 2 + i * 2) * 1.2, a / 8 + i);
    });
    for (const s of [[90, 30, 0], [126, 28, 14], [32, 96, 26], [46, 122, 36], [110, 46, 8], [22, 72, 20]]) {
      spark(s[0], s[1], 3.5 + Math.sin((f - s[2]) / 48 * TAU * 2) * 1.6);
    }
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
return fx_constellation_link_mono;
},
function(){
const norway_hardanger_fiddle_mono = (() => {
  // 螺鈿と竜頭が華麗な北欧の共鳴バイオリン　1-bit 12fps 48コマ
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

  const BODY = [[78, 62], [95, 64], [104, 72], [104, 82], [96, 90], [93, 98], [97, 106], [110, 113], [113, 125], [106, 135], [92, 140], [78, 141]];
  const FULL = BODY.concat(BODY.slice(1, -1).reverse().map(p => [156 - p[0], p[1]]));
  function vine(sx) {
    const m = p => p.map(q => [78 + sx * q[0], q[1]]);
    stroke(m(bez([10, 74], [30, 68], [19, 84], 14)), K);
    stroke(m(bez([19, 84], [10, 92], [18, 94], 8)), K);
    stroke(m(bez([14, 102], [34, 112], [31, 128], 14)), K);
    stroke(m(bez([31, 128], [28, 139], [12, 134], 12)), K);
    stroke(m(curve(17, 130, 6, 5, 1.2, 5.6, 12)), K);
    for (const l of [[21, 71, -0.6], [15, 79, 0.9], [27, 108, 0.7], [23, 120, -0.9], [33, 119, 0.4], [21, 137, 0.1], [9, 76, 1.2]]) {
      ell(78 + sx * l[0], l[1], 3.2, 1.6, K, 0, sx * l[2]);
    }
  }
  function body() {
    poly(FULL.map(p => [p[0] + 3, p[1] + 2]), tone(0.85), 2);
    poly(FULL, (x, y) => {
      const e = Math.abs(x - 78) / 36;
      const gr = Math.sin((x - 78) * 0.9 + Math.sin(y * 0.09) * 2) > 0.86;
      return bay(x, y) < (gr ? 0.4 : 0.06) + e * e * 0.35 ? K : W;
    }, 2);
    for (let i = 0; i < FULL.length; i++) {
      const p = FULL[i], q = FULL[(i + 1) % FULL.length];
      stroke([[78 + (p[0] - 78) * 0.9, 104 + (p[1] - 104) * 0.93], [78 + (q[0] - 78) * 0.9, 104 + (q[1] - 104) * 0.93]], K);
    }
    vine(1); vine(-1);
    for (const sx of [-1, 1]) {
      const x = 78 + sx * 14;
      path(bez([x, 94], [x + sx * 7, 104], [x + sx * 1, 114], 10), 2.5, K);
      ell(x - sx, 94, 2, 2, K, 0); ell(x + sx * 2, 115, 2, 2, K, 0);
    }
    poly([[70, 124], [86, 124], [82, 138], [74, 138]], tone(0.9), 1.5);
    for (const y of [130, 135]) { dot(78, y - 1, W); dot(77, y, W); dot(78, y, W); dot(79, y, W); dot(78, y + 1, W); }
    poly([[72, 30], [84, 30], [86, 94], [70, 94]], tone(0.88), 2);
    for (let y = 36; y < 90; y += 9) { poly([[78, y - 3], [81, y], [78, y + 3], [75, y]], W, 0); dot(78, y, K); }
    line(73, 32, 72, 92, 1, W);
    box(69, 29, 18, 4, W, 1.5);
    for (const y of [32, 40]) for (const sx of [-1, 1]) {
      line(78 + sx * 6, y, 78 + sx * 14, y - 1, 3, K);
      ell(78 + sx * 16, y - 1, 4, 3.5, ball(78 + sx * 16, y - 1, 4, 3.5, 0.1, 0.8), 1.5);
    }
    ell(78, 21, 11, 10, (x, y) => (bay(x, y) < (Math.hypot(x - 78, y - 21) > 7 ? 0.55 : 0.12) ? K : W), 2);
    for (let k = 0; k < 9; k++) {
      const t = Math.PI * (0.8 + k * 0.175);
      ell(78 + Math.cos(t) * 10, 21 + Math.sin(t) * 9, 3, 3, tone(0.3), 1);
    }
    for (const sx of [-1, 1]) { ell(78 + sx * 8, 13, 3.5, 3.5, tone(0.5), 1.5); box(78 + sx * 4 - 1, 18, 2, 2, K, 0); }
    ell(78, 24, 4, 3, W, 0); box(77, 22, 3, 2, K, 0); stroke([[78, 24], [78, 26], [75, 27]], K); stroke([[78, 26], [81, 27]], K);
  }
  function art(f, a) {
    bake("body", body);
    for (let k = 0; k < 4; k++) {
      const x = 74 + k * 3, amp = Math.sin(a * 8 + k * 2);
      const p = [];
      for (let y = 32; y <= 127; y += 3) p.push([x + Math.round(amp * Math.sin((y - 32) / 95 * Math.PI) * (y > 94 && y < 120 ? 1.3 : 0.5)), y]);
      for (let i = 0; i < p.length - 1; i++) stroke([p[i], p[i + 1]], p[i][1] < 92 ? W : K);
    }
    box(70, 117, 17, 4, W, 1.5);
    const s = Math.round(Math.sin(a * 2) * 13);
    line(28 + s, 109, 128 + s, 102, 6, tube(28, 109, 128, 102, 3, 0.45, 0.95), 1.5);
    line(33 + s, 105, 123 + s, 99, 2, W, 1.2);
    poly([[24 + s, 104], [36 + s, 103], [37 + s, 113], [26 + s, 114]], tone(0.8), 1.5);
    dot(30 + s, 109, W); dot(31 + s, 109, W);
    poly([[121 + s, 97], [131 + s, 100], [130 + s, 105], [122 + s, 104]], W, 1.5);
    twinkle(f, 0, 56, 80, 8); twinkle(f, 11, 100, 128, 7); twinkle(f, 23, 78, 45, 6); twinkle(f, 35, 52, 122, 8);
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 24) % 48) / 48, x = 122 + Math.sin(t * TAU) * 5 + i * 6, y = 76 - t * 44;
      ell(x, y, 4, 3, K, 0, -0.4);
      line(x + 3, y, x + 3, y - 12, 1.5, K); line(x + 3, y - 12, x + 8, y - 8, 2, K);
    }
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
return norway_hardanger_fiddle_mono;
},
function(){
const ski_slalom_hinged_gate_mono = (() => {
  // 倒れて弾み戻る競技用スラローム旗門　1-bit 12fps 48コマ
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

  function snow() {
    shape(14, 112, 142, 142, (x, y) => ((x - 78) / 64) ** 2 + ((y - 128) / (y < 128 ? 15 : 13)) ** 2 <= 1,
      (x, y) => (bay(x, y) < clamp((y - 127) / 17) * 0.55 + clamp((x - 108) / 60) * 0.3 ? K : W), 2);
    for (const c of [[34, 128, 14], [104, 124, 12], [118, 131, 13], [50, 135, 16], [86, 136, 10]]) {
      stroke(curve(c[0], c[1], c[2], c[2] * 0.35, 3.4, 6, 12), K);
      for (let i = 0; i < 10; i++) if (i % 2) dot(c[0] - c[2] / 2 + i * c[2] / 9, c[1] + 2, K);
    }
    path(bez([19, 130], [50, 120], [58, 124], 12), 1, K);
    path(bez([22, 136], [58, 126], [68, 127], 12), 1, K);
  }
  const KEYS = [0, 0, 0, 0, 0, 0, 0, 0, 0.14, 0.34, 0.58, 0.74, 0.8, 0.78, 0.68, 0.5, 0.22, -0.04, -0.17, -0.2, -0.15, -0.04, 0.12, 0.2, 0.15, 0.05, -0.06, -0.11, -0.08, -0.02, 0.03, 0.06, 0.04, 0.01, -0.02, -0.03, -0.01, 0];
  function art(f, a) {
    bake("snow", snow);
    const ang = KEYS[f] || 0, bx = 68, by = 121;
    const R = p => rot(p, bx, by, ang);
    ell(bx, by + 2, 17, 7, tone(0.82), 2);
    ell(bx, by - 1, 13, 5, W, 1.5);
    const spring = [];
    for (let i = 0; i <= 4; i++) spring.push(rot([[bx, by - 4 - i * 5]], bx, by, ang * i / 5)[0]);
    path(spring, 9, W, 1.5);
    for (let i = 0; i <= 4; i++) {
      const p = spring[i];
      line(p[0] - 7, p[1] + 1, p[0] + 7, p[1] - 2, 3, K);
    }
    path(R([[bx, by - 24], [bx, by - 96]]), 9, tube(bx, by - 24, bx + Math.sin(ang) * 80, by - 24 - Math.cos(ang) * 80, 5, 0.25, 0.95), 2);
    path(R([[bx - 2, by - 27], [bx - 2, by - 92]]), 1.5, W);
    for (const h of [36, 46]) path(R([[bx - 4, by - h], [bx + 4, by - h]]), 3, W);
    ell(...R([[bx, by - 98]])[0], 6, 6, ball(...R([[bx, by - 98]])[0], 6, 6, 0.2, 0.9), 1.5);
    const wav = Math.sin(a * 4) * 3 + (f > 8 && f < 30 ? Math.sin(f * 1.3) * 3 : 0);
    const flag = R([[bx - 4, by - 91], [bx - 23, by - 91 + wav], [bx - 40, by - 90 - wav * 0.5], [bx - 40, by - 57 - wav * 0.5], [bx - 23, by - 56 + wav], [bx - 4, by - 58]]);
    poly(flag, tone(0.8), 2);
    path(R([[bx - 34, by - 74], [bx - 22, by - 74 + wav], [bx - 10, by - 75]]), 8, W);
    path(R([[bx - 22, by - 86 + wav], [bx - 22, by - 62 + wav]]), 8, W);
    path(R([[bx - 37, by - 87], [bx - 22, by - 88 + wav], [bx - 7, by - 88]]), 1, W);
    if (f >= 9 && f < 18) {
      const t = (f - 9) / 9;
      for (let i = 0; i < 7; i++) {
        const u = -0.3 - i * 0.42, d = 16 + t * 30 + (i % 3) * 5;
        ell(bx + Math.cos(u) * d, by + Math.sin(u) * d + t * t * 14, 3.5 - t * 2 + (i % 2), 3.5 - t * 2 + (i % 2), W, 1);
      }
      for (const r of [68, 82]) stroke(curve(bx, by, r, r, -1.95, -1.4, 16), K);
    }
    if (f >= 16 && f < 22) for (const r of [76, 90]) stroke(curve(bx, by, r, r, -1.45, -1.05, 12), K);
    twinkle(f, 30, 122, 128, 6); twinkle(f, 2, 32, 122, 6); twinkle(f, 40, 110, 40, 7);
    for (let i = 0; i < 10; i++) {
      const y = 20 + ((f * 2 + i * 29) % 96), x = 88 + ((i * 37) % 54);
      spark(x, y, 2 + (i % 3 === 0 ? 1 : 0));
    }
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
return ski_slalom_hinged_gate_mono;
},
function(){
const australian_cork_hat_mono = (() => {
  // コルク栓がぶら下がるつば広荒野帽　1-bit 12fps 48コマ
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

  function crown() {
    const p = [[42, 70], [45, 44], [50, 29], [61, 22], [70, 24], [78, 30], [86, 24], [95, 22], [106, 29], [111, 44], [114, 70]];
    poly(p, (x, y) => {
      const u = (x - 78) / 36;
      const dent = Math.abs(x - 78) < 4 + (y - 30) * 0.05 && y < 52 ? 0.35 : 0;
      const d = 0.24 + Math.abs(u + 0.4) * 0.45 + dent + (hash(x, y) - 0.5) * 0.35;
      return bay(x, y) < d ? K : W;
    }, 2.5);
    stroke(bez([52, 36], [60, 26], [70, 30], 10), W);
    stroke(bez([68, 34], [72, 46], [67, 52], 10), K);
    stroke(bez([89, 34], [84, 46], [90, 52], 10), K);
    poly([[43, 56], [60, 61], [78, 63], [96, 61], [113, 56], [114, 68], [96, 74], [78, 76], [60, 74], [42, 68]], tone(0.92), 1.5);
    for (let x = 47; x < 112; x += 6) dot(x, 68 + Math.round(5 * Math.sin((x - 42) / 72 * Math.PI)), W);
    rbox(91, 60, 13, 12, 2, W, 1.5);
    box(95, 64, 5, 4, K, 0);
  }
  function brim() {
    ell(78, 70, 61, 19, (x, y) => (bay(x, y) < 0.55 + (y - 70) / 60 + (hash(x, y) - 0.5) * 0.3 ? K : W), 2.5);
    ell(78, 67, 57, 16, (x, y) => (bay(x, y) < 0.22 + Math.abs(x - 62) / 260 + (hash(x, y) - 0.5) * 0.35 ? K : W), 1);
    ell(78, 66, 38, 9, tone(0.75), 0);
    for (let k = 0; k < 60; k++) {
      const t = k / 60 * TAU;
      if (k % 2) dot(78 + Math.cos(t) * 52, 67 + Math.sin(t) * 14, K);
    }
  }
  function cork(x, y, tilt) {
    const p = rot([[x - 6, y], [x + 6, y], [x + 7, y + 17], [x - 7, y + 17]], x, y, tilt);
    poly(p, (X, Y) => {
      const u = (X - x + (Y - y) * Math.sin(tilt)) / 7;
      return hash(X, Y) < 0.07 || bay(X, Y) < 0.04 + clamp(u + 0.1) * 0.7 ? K : W;
    }, 2);
    path(rot([[x - 6, y + 4], [x + 6, y + 4]], x, y, tilt), 1, K);
    const q = rot([[x - 2, y + 9], [x + 2, y + 12]], x, y, tilt);
    stroke(q, K);
  }
  function art(f, a) {
    const list = [[27, 74, 29, 0], [41, 82, 35, 3], [56, 86, 27, 5], [70, 88, 36, 1], [87, 88, 26, 4], [101, 86, 37, 2], [116, 82, 27, 6], [129, 74, 31, 7]];
    bake("brim", brim);
    bake("crown", crown);
    for (const c of list) {
      const s = Math.sin(a * 2 + c[3] * 0.85) * 0.15;
      const x = c[0] + Math.sin(s) * c[2], y = c[1] + Math.cos(s) * c[2];
      stroke([[c[0], c[1]], [x, y]], K);
      stroke([[c[0] + 1, c[1]], [x + 1, y]], K);
      ell(c[0], c[1], 2.5, 2, W, 1);
      cork(Math.round(x), Math.round(y), -s * 1.4);
    }
    twinkle(f, 5, 101, 62, 6); twinkle(f, 29, 57, 34, 6);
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
return australian_cork_hat_mono;
},
function(){
const argentine_terere_guampa_mono = (() => {
  // 角杯に氷とハーブを注ぐ冷たいテレレ　1-bit 12fps 48コマ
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

  const HORN = bez([112, 70], [112, 104], [84, 116], 12).concat(bez([84, 116], [56, 129], [34, 120], 10), bez([34, 120], [20, 114], [15, 125], 8),
    bez([15, 125], [18, 142], [42, 141], 10), bez([42, 141], [52, 140], [58, 136], 6), bez([58, 136], [36, 111], [38, 70], 14));
  function horn() {
    poly(HORN, (x, y) => {
      const r = Math.hypot(x - 116, y - 56);
      const stripe = Math.sin(r * 0.42 + Math.sin(y * 0.07) * 2) > 0.55 ? 0.22 : 0;
      const tip = x < 40 && y > 110 ? 0.62 : 0;
      const d = 0.08 + clamp((x - 70) / 45) * 0.6 + clamp((y - 96) / 45) * 0.35 + stripe + tip;
      return bay(x, y) < d ? K : W;
    }, 2.5);
    stroke(bez([43, 76], [44, 104], [62, 116], 16), W);
    stroke(bez([45, 76], [46, 102], [62, 113], 16), W);
    stroke(bez([20, 126], [22, 118], [32, 122], 8), W);
    const band = bez([38, 82], [74, 106], [112, 82], 20);
    path(band, 11, W, 2);
    stroke(bez([38, 79], [74, 103], [112, 79], 30), K);
    stroke(bez([38, 86], [74, 110], [112, 86], 30), K);
    for (let i = 2; i < 19; i += 2) { const p = band[i]; poly([[p[0], p[1] - 2], [p[0] + 2, p[1]], [p[0], p[1] + 2], [p[0] - 2, p[1]]], K, 0); }
  }
  function ice(x, y, s, tilt) {
    const P = p => rot(p.map(q => [x + q[0] * s, y + q[1] * s]), x, y, tilt);
    poly(P([[0, -12], [12, -6], [0, 0], [-12, -6]]), W, 1.5);
    poly(P([[-12, -6], [0, 0], [0, 13], [-12, 7]]), tone(0.18), 1.5);
    poly(P([[0, 0], [12, -6], [12, 7], [0, 13]]), tone(0.45), 1.5);
    stroke(P([[-9, -2], [-9, 5]]), W);
    stroke(P([[-4, -8], [2, -5]]), K);
  }
  function art(f, a) {
    bake("horn", horn);
    ell(75, 70, 39, 14, W, 2.5);
    ell(75, 70, 33, 10, tone(0.85), 0);
    const bob = Math.round(Math.sin(a * 2) * 1.4);
    ice(57, 64 + bob, 1, -0.2);
    line(84, 76, 131, 25, 8, tube(84, 76, 131, 25, 4, 0.02, 0.85), 2);
    for (const t of [0.6, 0.67, 0.74]) { const x = 84 + 47 * t, y = 76 - 51 * t; line(x - 4, y - 3, x + 4, y + 4, 2, K); }
    ell(134, 22, 8, 5, W, 2, -0.8);
    ell(134, 22, 4, 2, K, 0, -0.8);
    ice(91, 62 - bob, 0.95, 0.25);
    ice(73, 55 + bob, 0.82, 0.08);
    for (let i = 0; i < 46; i++) {
      const u = hash(i, 3) * 2 - 1, v = hash(i, 7), x = 75 + u * 32, y = 72 + v * 7 * Math.sqrt(1 - u * u * 0.9);
      ell(x, y, 3.4, 1.7, i % 3 ? tone(0.45) : W, 1, hash(i, 11) * 3);
    }
    path(curve(75, 70, 36, 12, 0.08, Math.PI - 0.08, 30), 4, W, 1);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48, bx = [42, 66, 102][i];
      const p = [];
      for (let k = 0; k <= 8; k++) p.push([bx + Math.sin(k * 0.8 + a * 2 + i * 2) * 4, 54 - t * 24 - k * 2.4]);
      const n = Math.max(2, Math.round(9 * Math.sin(t * Math.PI)));
      path(p.slice(0, n), 3.5, W, 1.3);
    }
    twinkle(f, 3, 52, 62, 8); twinkle(f, 19, 96, 58, 7); twinkle(f, 33, 70, 49, 8); twinkle(f, 41, 112, 46, 5);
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
return argentine_terere_guampa_mono;
},
function(){
const wooden_stacking_cactus_mono = (() => {
  // 枝を挿してバランスを競うサボテン積み木　1-bit 12fps 48コマ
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

  function grain(base) {
    return (x, y) => (Math.sin(x * 0.55 + Math.sin(y * 0.11) * 2.4) > 0.9 ? (bay(x, y) < 0.7 ? K : W) : bay(x, y) < base ? K : W);
  }
  function pot() {
    poly([[44, 112], [112, 112], [108, 128], [96, 140], [60, 140], [48, 128]], (x, y) => (Math.sin(y * 0.8 + Math.sin(x * 0.08) * 2) > 0.85 || bay(x, y) < 0.08 + clamp((x - 66) / 45) * 0.65 ? K : W), 2.5);
    ell(78, 112, 35, 8, W, 2);
    ell(78, 112, 28, 5, tone(0.7), 1);
    stroke(bez([50, 124], [78, 133], [106, 124], 24), K);
  }
  function arm(p, fill, deco) {
    path(p, 16, fill, 2);
    const e = p[p.length - 1];
    ell(e[0], e[1] + 1, 4.5, 2.5, W, 1);
    if (deco) for (let i = 1; i < p.length; i++) {
      const x = (p[i - 1][0] + p[i][0]) / 2, y = (p[i - 1][1] + p[i][1]) / 2;
      dot(x, y - 3, deco); dot(x - 3, y + 2, deco); dot(x + 3, y + 3, deco);
    }
  }
  function loose(x, y, flip, fill) {
    path([[x - flip * 10, y], [x + flip * 6, y], [x + flip * 8, y - 11]], 10, fill, 2);
    ell(x - flip * 11, y, 2.5, 4, W, 1);
  }
  function art(f, a) {
    bake("pot", pot);
    const s = Math.sin(a) * 0.07;
    const R = (p, extra) => rot(rot(p, 78, 112, s), 78, 70, extra || 0);
    path(R([[78, 111], [78, 40]]), 17, grain(0.22), 2.5);
    arm(R([[72, 98], [52, 98], [48, 80]], s * 0.3), grain(0.05), K);
    arm(R([[84, 86], [106, 86], [111, 68]], s * 0.5), tone(0.62), W);
    arm(R([[72, 68], [54, 66], [49, 46]], s * 0.8), hatch(4, 1, 1, 2), 0);
    arm(R([[84, 54], [101, 52], [103, 32]], s), tone(0.4), K);
    for (const y of [98, 86, 68, 54]) {
      const q = R([[78, y]])[0];
      ell(q[0], q[1], 4, 4, W, 1.5); dot(q[0], q[1], K); dot(q[0] + 1, q[1], K);
    }
    for (const y of [46, 78, 92]) stroke(R([[75, y - 4], [75, y + 3]]), W);
    const top = R([[78, 29]])[0];
    for (let k = 0; k < 6; k++) {
      const t = k * TAU / 6 + s * 3;
      ell(top[0] + Math.cos(t) * 9, top[1] + Math.sin(t) * 8, 7, 5, tone(0.18), 1.5, t);
      stroke([[top[0], top[1]], [top[0] + Math.cos(t) * 9, top[1] + Math.sin(t) * 8]], K);
    }
    ell(top[0], top[1], 5, 5, tone(0.75), 1.5);
    loose(28, 138, 1, tone(0.55));
    loose(130, 138, -1, grain(0.3));
    ell(27, 118, 6, 6, hatch(4, 1, -1, 2), 2);
    twinkle(f, 8, 116, 40, 7); twinkle(f, 30, 40, 36, 7);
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
return wooden_stacking_cactus_mono;
},
function(){
const ceramic_sleeping_fox_bookend_mono = (() => {
  // 丸まって眠る狐を象る白磁ブックエンド　1-bit 12fps 48コマ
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

  function glaze(cx, cy, rx, ry, max) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = clamp((u * 0.35 + v * 0.85) - 0.05) * (max || 0.55);
      return bay(x, y) < d ? K : W;
    };
  }
  function stand() {
    poly([[14, 24], [19, 18], [32, 18], [36, 24], [36, 130], [14, 130]], (x, y) => (bay(x, y) < (x > 29 ? 0.42 : y > 100 ? 0.12 : 0.03) ? K : W), 2.5);
    line(29, 24, 29, 126, 1, K);
    line(18, 28, 18, 92, 3, W);
    rbox(12, 126, 134, 16, 4, (x, y) => (y > 135 ? (bay(x, y) < 0.5 ? K : W) : bay(x, y) < 0.05 ? K : W), 2.5);
    stroke([[15, 134], [142, 134]], K);
    stroke([[18, 138], [138, 138]], W);
  }
  function fox() {
    ell(88, 92, 48, 34, glaze(88, 92, 48, 34, 0.6), 2.5);
    stroke(curve(106, 98, 25, 24, 3.3, 5.5, 24), K);
    stroke(curve(62, 90, 30, 24, 4.4, 5.7, 20), K);
    poly([[40, 80], [42, 48], [61, 70]], glaze(48, 66, 14, 18, 0.5), 2.5);
    poly([[45, 74], [46, 58], [55, 70]], tone(0.55), 0);
    poly([[68, 68], [88, 50], [89, 80]], glaze(80, 66, 14, 18, 0.5), 2.5);
    poly([[73, 69], [84, 59], [84, 74]], tone(0.55), 0);
    poly([[37, 87], [42, 71], [56, 65], [74, 66], [88, 77], [91, 92], [82, 102], [68, 108], [54, 115], [44, 118], [40, 111], [43, 102]], glaze(62, 88, 30, 27, 0.5), 2.5);
    path(curve(57, 89, 8, 5, 0.3, 2.8, 12), 2.5, K);
    path(curve(80, 90, 7, 5, 0.3, 2.8, 12), 2.5, K);
    for (const p of [[50, 92], [53, 95], [86, 94], [83, 96]]) dot(p[0], p[1], K);
    ell(46, 115, 4.5, 3.5, K, 0);
    dot(45, 113, W); dot(44, 113, W);
    stroke(bez([48, 115], [58, 114], [70, 105], 14), K);
    for (let k = 0; k < 4; k++) stroke([[61 + k * 4, 100 + (k % 2)], [66 + k * 4, 97 + (k % 2)]], K);
    const tail = [[138, 89], [144, 104], [139, 119], [124, 126], [100, 128], [76, 126], [60, 119], [55, 110], [68, 111], [84, 108], [100, 102], [114, 97], [126, 86]];
    poly(tail, glaze(98, 110, 46, 19, 0.7), 2.5);
    stroke(bez([78, 109], [80, 118], [72, 123], 10), K);
    for (const t of [[92, 116], [106, 112], [119, 107]]) stroke(bez(t, [t[0] + 8, t[1] - 2], [t[0] + 12, t[1] - 8], 8), K);
    stroke(bez([96, 123], [128, 122], [137, 104], 20), K);
  }
  function art(f, a) {
    bake("stand", stand);
    bake("fox", fox);
    const sweep = (f * 5) % 240;
    for (let y = 16; y < 144; y++) {
      const c = 40 + sweep - y * 0.5;
      for (let d = -9; d <= 9; d++) {
        const x = Math.round(c + d), i = y * N + x;
        if (x < 3 || x > N - 4 || g[i] === 0) continue;
        if (g[i - 1] === 0 || g[i + 1] === 0) continue;
        if (Math.abs(d) <= 4) { if (g[i - 2] === W || g[i + 2] === W) g[i] = W; }
        else if (g[i] === W && Math.abs(d) >= 7 && (x + y * 2) % 4 === 0) g[i] = K;
      }
    }
    const br = Math.round(Math.sin(a * 2) * 1.5);
    stroke(curve(108, 76 - br, 18, 12, 3.9, 5.2, 12), K);
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 24) % 48) / 48, x = 104 + t * 24 + Math.sin(t * TAU) * 3, y = 52 - t * 26, s = 3 + t * 5;
      path([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], 3, W, 1.5);
    }
    twinkle(f, 6, 76, 55, 7); twinkle(f, 22, 128, 92, 8); twinkle(f, 38, 24, 40, 7);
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
return ceramic_sleeping_fox_bookend_mono;
},
function(){
const raw_millefiori_glass_cane_mono = (() => {
  // 断面に花模様が詰まる硝子細工の棒　1-bit 12fps 48コマ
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

  function flower(cx, cy, R, ang) {
    const pt = (r, t) => [cx + Math.cos(t + ang) * r, cy + Math.sin(t + ang) * r];
    ell(cx, cy, R, R, tone(0.88), 2.5);
    ell(cx, cy, R - 4, R - 4, W, 0);
    for (let k = 0; k < 24; k++) { const p = pt(R - 6.5, k * TAU / 24); ell(p[0], p[1], 2, 2, k % 2 ? K : tone(0.5), 0); }
    ring(cx, cy, R - 9, R - 9, 2, K, 0);
    for (let k = 0; k < 6; k++) {
      const t = k * TAU / 6, p = pt(R * 0.47, t);
      ell(p[0], p[1], R * 0.21, R * 0.15, tone(0.45), 1.2, t + ang);
      ell(...pt(R * 0.5, t), 2.5, 2.5, W, 1);
      const q = pt(R * 0.56, t + TAU / 12);
      ell(q[0], q[1], 4, 4, K, 0); ell(q[0], q[1], 1.5, 1.5, W, 0);
    }
    ell(cx, cy, R * 0.24, R * 0.24, W, 1.5);
    for (let k = 0; k < 6; k++) { const p = pt(R * 0.15, k * TAU / 6 + 0.5); ell(p[0], p[1], 2, 2, K, 0); }
    ell(cx, cy, 2, 2, K, 0);
  }
  function art(f, a) {
    const spin = (f % 24) / 24 * TAU / 6, shift = (f % 24) / 24;
    bake("s" + (f % 24), () => {
    const A = [34, 45], B = [92, 80];
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const side = (p, r) => [[p[0] + uy * r, p[1] - ux * r], [p[0] - uy * r, p[1] + ux * r]];
    const s = side(A, 30), t = side(B, 42);
    ell(A[0], A[1], 30, 30, tone(0.8), 2.5);
    poly([s[0], t[0], t[1], s[1]], (x, y) => {
      const v = (x - A[0]) * uy - (y - A[1]) * ux, u = (x - A[0]) * ux + (y - A[1]) * uy;
      const w = v / (30 + 12 * clamp(u / L));
      let p = (w * 2.4 + shift + 4) % 1;
      if (w > 0.5 && w < 0.72) return bay(x, y) < 0.12 ? K : W;
      if (w > 0.34 && w < 0.42) return W;
      return p < 0.16 && Math.abs(w) < 0.9 ? (bay(x, y) < 0.45 ? K : W) : bay(x, y) < 0.9 - Math.max(0, w) * 0.3 ? K : W;
    }, 2.5);
    flower(96, 83, 44, spin);
    stroke(curve(96, 83, 41, 41, 3.4, 4.6, 24), W);
    ell(30, 119, 19, 19, tone(0.85), 2.5);
    ell(33, 116, 19, 19, tone(0.55), 1.5);
    flower(33, 116, 18, -spin);
    });
    twinkle(f, 2, 122, 55, 10); twinkle(f, 17, 80, 108, 7); twinkle(f, 31, 36, 30, 8); twinkle(f, 40, 45, 108, 6);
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
return raw_millefiori_glass_cane_mono;
},
function(){
const vintage_mutoscope_peep_mono = (() => {
  // ハンドルを回して覗く回転写真箱　1-bit 12fps 48コマ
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

  function stand() {
    for (const p of [[[62, 108], [38, 122], [28, 140]], [[82, 108], [106, 122], [116, 140]]]) {
      path(bez(p[0], p[1], p[2], 12), 9, tone(0.72), 2);
      stroke(bez([p[0][0] - 2, p[0][1] - 1], [p[1][0] - 2, p[1][1] - 2], [p[2][0] - 2, p[2][1] - 4], 12), W);
      ell(p[2][0], p[2][1], 11, 5, tone(0.6), 2);
    }
    box(64, 104, 17, 34, tube(72, 104, 72, 138, 9, 0.4, 0.95), 2);
    for (const y of [112, 130]) rbox(60, y, 25, 7, 3, W, 1.5);
    ell(72, 141, 12, 4, tone(0.7), 2);
    ell(72, 72, 46, 44, ball(72, 72, 46, 44, 0.35, 0.95), 2.5);
    ring(72, 72, 40, 38, 3, W, 1.5);
    for (let k = 0; k < 16; k++) { const t = k * TAU / 16; ell(72 + Math.cos(t) * 43.5, 72 + Math.sin(t) * 41.5, 1.6, 1.6, W, 0.8); }
    poly([[57, 20], [87, 20], [83, 34], [61, 34]], tone(0.55), 2);
    rbox(52, 12, 40, 11, 5, tone(0.82), 2);
    line(57, 15, 86, 15, 1, W);
    ell(63, 17, 5, 3, W, 1); ell(81, 17, 5, 3, W, 1);
    box(62, 26, 2, 7, W, 0);
    rbox(47, 50, 50, 46, 7, W, 2.5);
    rbox(52, 55, 40, 36, 3, K, 0);
  }
  function horse(p) {
    const o = [0, 2, 3, 1][p], y = 70 - [0, 2, 3, 1][p];
    ell(70, y + 2, 10, 6, K, 0);
    poly([[75, y], [82, y - 10], [85, y - 9], [80, y + 5]], K, 0);
    ell(85, y - 8, 5, 3, K, 0, 0.5);
    stroke([[82, y - 12], [83, y - 9]], K);
    path(bez([61, y], [55, y - 2 - o], [57, y + 7], 8), 2.5, K);
    const legs = [[-12, 8, 13, -6], [-7, 2, 7, 1], [-1, -4, 2, 6], [-8, 5, 12, -2]][p];
    path([[63, y + 5], [64 + legs[0] / 2, y + 10], [64 + legs[0], y + 14]], 2, K);
    path([[66, y + 6], [66 + legs[1] / 2, y + 11], [66 + legs[1], y + 14]], 2, K);
    path([[75, y + 6], [76 + legs[2] / 2, y + 9], [76 + legs[2] * 0.8, y + 14]], 2, K);
    path([[78, y + 5], [78 + legs[3] / 2, y + 11], [78 + legs[3], y + 14]], 2, K);
  }
  function art(f, a) {
    bake("stand", stand);
    const p = ((f / 3) | 0) % 4;
    box(54, 57, 36, 32, (x, y) => (y > 84 ? ((x + p * 4) % 8 < 4 ? K : W) : y < 62 && bay(x, y) < 0.2 ? K : W), 0);
    horse(p);
    const flip = f % 3;
    const fy = 57 + flip * 11;
    stroke([[54, fy], [89, fy + 2]], K);
    stroke([[54, fy + 1], [89, fy + 3]], W);
    for (let k = 0; k < 3; k++) stroke([[55 + k, 93 + k], [89 - k, 93 + k]], k % 2 ? K : W);
    const t = a * 4, hx = 126 + Math.cos(t) * 15, hy = 78 + Math.sin(t) * 15;
    line(110, 76, 126, 78, 7, tone(0.5), 1.5);
    ell(126, 78, 9, 9, ball(126, 78, 9, 9, 0.02, 0.7), 2);
    line(126, 78, hx, hy, 6, W, 2);
    ell(126, 78, 3, 3, K, 0); dot(125, 77, W);
    ell(hx, hy, 3, 3, K, 1);
    rbox(Math.round(hx) - 1, Math.round(hy) - 5, 17, 11, 4, (x, y) => (y < hy - 1 ? W : bay(x, y) < 0.55 ? K : W), 2);
    stroke(curve(126, 78, 22, 22, t - 2.4, t - 0.9, 14), K);
    twinkle(f, 7, 40, 46, 8); twinkle(f, 25, 98, 108, 6); twinkle(f, 37, 92, 15, 6);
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
return vintage_mutoscope_peep_mono;
}
]);
