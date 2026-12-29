window.pixelBatch("7731-mono",[
function(){
const street_salt_grit_bin_mono = (() => {
  // 凍結防止の砂が入った黄色い街角の融雪箱　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  const flakes = [[22, 8], [34, 50], [52, 100], [70, 22], [92, 74], [112, 4], [128, 56], [136, 110], [20, 96], [122, 124]];

  function bin() {
    // 右側面
    part(() => {
      P([[116, 76], [138, 62], [132, 120], [112, 136]], grad(116, 62, 140, 130, 0.3, 0.62));
      L(122, 78, 118, 128, K, 2);
      L(130, 74, 126, 122, K, 2);
      L(124, 79, 120, 127, W);
    }, 2);
    // 正面
    part(() => {
      P([[24, 76], [116, 76], [112, 136], [30, 136]], (x, y) => (bay(x, y) < clamp((x - 70) * 0.003 + (y - 112) * 0.01) ? K : W));
      R(25, 81, 90, 2, K);
      for (const x of [34, 106]) { L(x, 86, x + (x < 70 ? 1 : -1), 132, K, 2); L(x + 3, 86, x + 3 + (x < 70 ? 1 : -1), 132, G(0.5), 2); }
      R(30, 128, 82, 2, K);
    }, 2);
    part(() => {
      R(52, 90, 36, 32, G(0.92));
      R(54, 92, 32, 1, W); R(54, 119, 32, 1, W); R(54, 92, 1, 28, W); R(85, 92, 1, 28, W);
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI / 3 + Math.PI / 2;
        L(70 - Math.cos(a) * 11, 106 - Math.sin(a) * 11, 70 + Math.cos(a) * 11, 106 + Math.sin(a) * 11, W, 2);
      }
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + Math.PI / 2, x = 70 + Math.cos(a) * 7, y = 106 + Math.sin(a) * 7;
        L(x, y, x + Math.cos(a - 0.8) * 5, y + Math.sin(a - 0.8) * 5, W);
        L(x, y, x + Math.cos(a + 0.8) * 5, y + Math.sin(a + 0.8) * 5, W);
      }
    }, 2);
    // 斜めの蓋
    part(() => {
      P([[18, 68], [118, 68], [144, 52], [48, 44]], G(0.12));
      L(48, 48, 138, 55, G(0.5), 2);
    }, 2);
    part(() => {
      P([[18, 69], [118, 69], [118, 78], [18, 78]], G(0.28));
      P([[118, 69], [144, 53], [144, 61], [118, 78]], G(0.55));
      L(19, 70, 117, 70, W, 2);
    }, 2);
    part(() => { R(63, 72, 16, 11, G(0.8)); R(68, 76, 6, 5, W); px(71, 78, K); R(64, 73, 14, 1, W); }, 2);
    // 蓋の雪
    part(() => {
      const snow = (x, y) => (bay(x, y) < clamp((y - 52) * 0.035 + (x - 96) * 0.006) * 0.7 ? K : W);
      E(58, 54, 20, 10, snow);
      E(80, 49, 24, 13, snow);
      E(104, 54, 22, 10, snow);
      E(122, 55, 13, 7, snow);
      E(42, 62, 17, 6, snow);
      E(72, 61, 32, 7, snow);
      T(34, 66, 34, 74, 3, 2, snow);
      T(92, 64, 92, 74, 3, 2.5, snow);
    }, 2);
    arc(80, 52, 16, 8, 3.5, 4.9, G(0.45));
    arc(104, 57, 13, 6, 0.4, 1.9, G(0.45));
    // 足元の雪
    part(() => {
      const snow = (x, y) => (bay(x, y) < clamp((y - 134) * 0.07) ? K : W);
      E(30, 138, 19, 7, snow);
      E(54, 141, 24, 5, snow);
      E(116, 138, 22, 7, snow);
      E(92, 142, 22, 4, snow);
    }, 2);
  }

  function art(t, ph) {
    bake("bin", bin);
    flakes.forEach(([x, y], i) => {
      const yy = 20 + mod(y + t * 2.5, 120);
      const xx = x + Math.round(Math.sin(ph * 2 + i) * 3);
      if (i % 3 === 0) {
        part(() => { L(xx - 3, yy, xx + 3, yy, W); L(xx, yy - 3, xx, yy + 3, W); R(xx - 1, yy - 1, 3, 3, W); }, 1);
      } else part(() => E(xx, yy, 1.5, 1.5, W), 1);
    });
    twinkle(t, 6, 68, 46, 7);
    twinkle(t, 24, 112, 50, 6);
    twinkle(t, 36, 36, 96, 7);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_salt_grit_bin_mono;
},
function(){
const conveyor_sand_dune_mono = (() => {
  // 砂粒が一方向に流れ続ける動く砂漠の床　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  const EDGE = [[14, 80], [128, 80], [128, 120], [116, 126], [106, 119], [92, 128], [78, 120], [62, 129], [48, 121], [32, 127], [14, 118]];

  function block() {
    // 右側面
    part(() => {
      P([[128, 80], [142, 46], [142, 90], [128, 120]], G(0.78));
      L(129, 92, 141, 62, W);
      L(129, 106, 141, 76, G(0.4), 2);
    }, 2);
    // 地層の正面
    part(() => {
      P(EDGE, (x, y) => {
        const v = y + Math.sin(x / 13) * 3;
        const d = v < 90 ? 0.22 : v < 92 ? 1 : v < 103 ? 0.45 : v < 105 ? 0 : v < 115 ? 0.68 : 0.88;
        return bay(x, y) < d ? K : W;
      });
      for (const [x, y, r] of [[28, 98, 4], [58, 111, 5], [88, 97, 3], [106, 110, 4], [42, 112, 3], [118, 96, 3]]) {
        E(x, y, r + 1, r, K);
        E(x - 1, y - 1, r - 1, r - 2, W);
      }
    }, 2);
  }

  function art(t, ph) {
    bake("block", block);
    // 流れる砂の上面
    const top = [[28, 46], [142, 46], [128, 80], [14, 80]];
    part(() => {
      P(top, (x, y) => {
        const u = x + (y - 46) * 0.41 - t * 2;
        const row = y + Math.sin(mod(u, 96) * TAU / 48) * 3;
        const m = mod(row, 9);
        if (m < 1.1) return mod(u, 32) < 25 ? K : W;
        if (m < 2.2) return bay(x, y) < 0.4 ? K : W;
        if (noise(mod(Math.floor(u), 96), y) < 0.05) return K;
        return W;
      });
      L(29, 47, 141, 47, G(0.5));
    }, 2);
    L(15, 79, 127, 79, W);
    // 流れの向きを示す矢印
    for (let k = 0; k < 3; k++) {
      const x = 36 + mod(k * 32 + t * 2, 96);
      part(() => path([[x - 3, 58], [x + 5, 63], [x - 7, 68]], K, 3), 2, W);
    }
    // 右端からこぼれる砂
    for (let i = 0; i < 22; i++) {
      const s = mod(t / 48 * 2 + i * 0.137, 1);
      const x = 130 + noise(i, 3) * 10 + s * 3, y = 82 - noise(i, 5) * 30 + s * 56;
      if (y > 70) {
        if (i % 3) R(x, y, 2, 3, K);
        else part(() => R(x, y, 3, 3, W), 1);
      }
    }
    // 左奥のサボテン
    part(() => {
      const c = cyl(26, 40, 0.3, 0.95);
      T(34, 56, 34, 28, 5, 5, c);
      T(34, 47, 25, 45, 3, 3, c);
      T(25, 45, 25, 37, 3, 3, c);
      T(34, 42, 43, 40, 3, 3, c);
      T(43, 40, 43, 32, 3, 3, c);
      L(32, 30, 32, 54, W);
    }, 2);
    E(36, 57, 10, 2, G(0.7));
    twinkle(t, 8, 74, 54, 7);
    twinkle(t, 26, 112, 72, 6);
    twinkle(t, 38, 54, 74, 6);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return conveyor_sand_dune_mono;
},
function(){
const bg_snowy_tram_boulevard_mono = (() => {
  // 粉雪が舞う夕暮れの路面電車並木通り　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  const inFrame = (x, y) => x >= 12 && x <= 143 && y >= 12 && y <= 143;

  function city() {
    // 夕暮れの空
    R(12, 12, 132, 132, (x, y) => (bay(x, y) < clamp(0.82 - (y - 12) * 0.011) ? K : W));
    // 左右の建物
    const blocks = [[12, 30, 22, 74, 0.9], [34, 48, 16, 54, 0.75], [50, 62, 10, 40, 0.55], [122, 26, 22, 78, 0.9], [106, 46, 16, 56, 0.75], [96, 62, 10, 40, 0.55]];
    for (const [x, y, w, h, d] of blocks) {
      part(() => {
        R(x, y, w, h, G(d));
        R(x, y, w, 3, W);
        for (let j = y + 8; j < y + h - 6; j += 10) {
          for (let i = x + 3; i < x + w - 3; i += 7) {
            const lit = noise(i, j) < 0.6;
            R(i, j, 4, 6, lit ? W : K);
            if (lit) { R(i + 2, j, 1, 6, K); }
          }
        }
      }, 1);
    }
    // 雪の石畳と線路
    R(12, 100, 132, 44, (x, y) => {
      if (y < 102) return K;
      const row = Math.floor(Math.sqrt((y - 100) * 6));
      const sx = (x - 78) / (y - 88) * 9 + (row % 2) * 0.5;
      const edge = Math.floor(Math.sqrt((y - 99) * 6)) !== row || mod(sx, 1) < 0.16;
      const road = Math.abs(x - 78) < (y - 86) * 1.05;
      if (!road) return bay(x, y) < 0.08 ? K : W;
      return edge ? K : bay(x, y) < 0.34 ? K : W;
    });
    for (const s of [-1, 1]) {
      P([[78 + s * 8, 101], [78 + s * 11, 101], [78 + s * 40, 143], [78 + s * 32, 143]], K);
      L(78 + s * 10, 102, 78 + s * 37, 142, W);
    }
    // 街路樹
    for (const [x, base, top, k] of [[30, 118, 40, 1], [126, 118, 38, -1], [52, 108, 58, 1], [105, 108, 56, -1]]) {
      const w = base > 110 ? 2.5 : 1.5, h = base - top;
      part(() => {
        T(x, base, x, top + h * 0.3, w, w * 0.6, K);
        for (const [a, dx, dy] of [[0.62, 9, -12], [0.5, -8, -10], [0.34, 7, -12], [0.3, -5, -13], [0.45, 12, -5]]) {
          const sy = top + h * a;
          T(x, sy, x + dx * k * h / 70, sy + dy * h / 70, w * 0.5, 0.3, K);
        }
      }, 1, W);
    }
  }

  function lamp(x, y, base, t) {
    const r = 9 + Math.sin(t / 48 * TAU * 2 + x) * 1.2;
    E(x, y, r + 3, r + 3, (i, j) => (inFrame(i, j) && bay(i, j) < 0.3 ? W : 0));
    part(() => T(x, y + 4, x, base, 1.5, 2.5, K), 1, W);
    part(() => {
      P([[x - 5, y - 4], [x + 5, y - 4], [x + 3, y + 5], [x - 3, y + 5]], W);
      L(x, y - 3, x, y + 4, G(0.4));
    }, 2);
    part(() => P([[x - 7, y - 5], [x, y - 10], [x + 7, y - 5]], K), 1);
    L(x - 4, y - 7, x + 3, y - 7, W);
  }

  function tram(t) {
    const s = 1 - 0.09 * (1 - Math.cos(t / 48 * TAU));
    const bob = t % 8 < 4 ? 0 : 1;
    const X = v => 78 + v * s, Y = v => 118 + (v - 118) * s + bob - (1 - s) * 40;
    const poly = (pts, c) => P(pts.map(p => [X(p[0]), Y(p[1])]), c);
    E(78, Y(119), 30 * s, 4, G(0.8));
    part(() => {
      path([[X(0), Y(56)], [X(8), Y(46)], [X(-2), Y(36)]], K, 2);
      L(X(-9), Y(36), X(7), Y(36), K, 2);
    }, 1, W);
    part(() => {
      poly([[-20, 56], [20, 56], [27, 66], [27, 108], [22, 114], [-22, 114], [-27, 108], [-27, 66]], G(0.56));
      poly([[-19, 57], [19, 57], [25, 65], [-25, 65]], W);
      poly([[-13, 59], [13, 59], [13, 63], [-13, 63]], K);
      for (const [a, b] of [[-23, -10], [-7, 7], [10, 23]]) {
        poly([[a, 69], [b, 69], [b, 87], [a, 87]], K);
        poly([[a + 2, 71], [b - 2, 71], [b - 2, 85], [a + 2, 85]], W);
        poly([[a + 2, 80], [b - 2, 76], [b - 2, 85], [a + 2, 85]], G(0.3));
      }
      poly([[-27, 91], [27, 91], [27, 96], [-27, 96]], W);
      poly([[-27, 96], [27, 96], [27, 97], [-27, 97]], K);
    }, 2);
    for (const v of [-18, 18]) {
      part(() => E(X(v), Y(104), 4.5 * s, 4.5 * s, W), 2);
      px(X(v), Y(104), K);
      part(() => poly([[v - 7, 114], [v + 7, 114], [v + 5, 119], [v - 5, 119]], K), 1, W);
    }
    part(() => poly([[-8, 101], [8, 101], [8, 108], [-8, 108]], W), 1);
  }

  function art(t, ph) {
    bake("city", city);
    lamp(22, 76, 132, t);
    lamp(134, 76, 132, t);
    tram(t);
    for (let i = 0; i < 46; i++) {
      const big = i % 5 === 0;
      const speed = big ? 2 : 1;
      const y = 14 + mod(noise(i, 1) * 128 + t / 48 * 128 * speed, 128);
      const x = 15 + mod(noise(i, 2) * 126 - t / 48 * 126 * (big ? 1 : 0) + Math.sin(ph * 2 + i) * 3, 124);
      if (big) part(() => R(x, y, 3, 3, W), 1);
      else { R(x, y, 2, 2, W); px(x + 2, y + 1, K); px(x + 1, y + 2, K); }
    }
    // 額縁
    part(() => {
      R(10, 10, 136, 3, K); R(10, 143, 136, 3, K);
      R(10, 10, 3, 136, K); R(143, 10, 3, 136, K);
    }, 0);
    R(13, 13, 130, 1, W); R(13, 142, 130, 1, W); R(13, 13, 1, 130, W); R(142, 13, 1, 130, W);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_snowy_tram_boulevard_mono;
},
function(){
const toy_balance_scale_owl_mono = (() => {
  // 数の重りを乗せるフクロウ型の天秤玩具　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  function stand() {
    part(() => {
      E(78, 138, 36, 7, G(0.8));
      E(78, 134, 36, 7, (x, y) => (mod(Math.hypot((x - 78) / 2.4, y - 134), 4) < 1 ? K : bay(x, y) < 0.25 ? K : W));
    }, 2);
    part(() => T(78, 118, 78, 132, 8, 11, cyl(66, 90, 0.1, 0.9)), 2);
  }

  function weights(cx, cy, side) {
    const block = (x, y, s, dots, tone) => {
      part(() => {
        R(x, y, s, s, tone);
        R(x + 1, y + 1, s - 2, 1, W);
        for (let i = 0; i < dots; i++) {
          const ox = dots === 1 ? s / 2 - 1.5 : 2 + i * ((s - 6) / (dots - 1));
          const oy = dots === 1 ? s / 2 - 1.5 : dots === 3 ? 2 + i * ((s - 6) / 2) : s / 2 - 1.5;
          R(x + ox - 0, y + oy, 3, 3, K);
          R(x + ox, y + oy, 1, 1, W);
        }
      }, 2);
    };
    if (side < 0) {
      block(cx - 14, cy - 13, 13, 1, G(0.12));
      block(cx + 1, cy - 13, 13, 2, G(0.4));
      block(cx - 6, cy - 25, 12, 3, W);
    } else {
      part(() => { R(cx - 12, cy - 16, 13, 16, cyl(cx - 12, cx + 1, 0.2, 0.95)); E(cx - 6, cy - 16, 6, 2, W); }, 2);
      block(cx + 2, cy - 12, 12, 1, G(0.1));
      part(() => E(cx - 6, cy - 22, 5, 5, ball(cx - 6, cy - 22, 6, 6, 0.1, 0.8)), 2);
    }
  }

  function art(t, ph) {
    bake("stand", stand);
    const a = 0.13 * Math.sin(ph);
    const wing = s => {
      const tip = spin([78 + s * 47, 70], 78, 72, a);
      part(() => {
        const shape = [[18, -10], [32, -13], [45, -8], [52, 0], [45, 3], [47, 9], [38, 8], [38, 14], [30, 12], [27, 17], [18, 14]]
          .map(q => spin([78 + s * q[0], 72 + q[1]], 78, 72, a));
        P(shape, grad(78 + s * 18, 62, 78 + s * 40, 92, 0.3, 0.8));
        for (let k = 0; k < 3; k++) {
          const p0 = spin([78 + s * (24 + k * 9), 74 - k], 78, 72, a), p1 = spin([78 + s * (32 + k * 9), 81 - k * 2], 78, 72, a);
          L(p0[0], p0[1], p1[0], p1[1], K, 2);
          L(p0[0], p0[1] - 2, p1[0], p1[1] - 2, W);
        }
      }, 2);
      const px0 = tip[0], py = tip[1] + 36 + Math.sin(ph * 2 + s) * 1.5;
      path([[tip[0], tip[1] + 1], [px0 - 15, py]], K, 2);
      path([[tip[0], tip[1] + 1], [px0 + 15, py]], K, 2);
      weights(px0, py, s);
      part(() => {
        P([[px0 - 17, py], [px0 + 17, py], [px0 + 11, py + 8], [px0 - 11, py + 8]], grad(px0 - 20, py, px0 + 20, py + 8, 0, 0.6));
        L(px0 - 16, py + 1, px0 + 16, py + 1, W);
      }, 2);
      part(() => E(tip[0], tip[1] + 1, 3, 3, W), 2);
    };
    wing(-1);
    wing(1);
    const wood = (x, y) => (mod(Math.hypot((x - 78) * 0.7, y - 60) + Math.sin(x / 7) * 2, 8) < 1.2 ? K : bay(x, y) < clamp((x - 58) / 70 + (y - 60) / 200) * 0.8 + 0.12 ? K : W);
    part(() => {
      E(78, 88, 27, 34, wood);
      E(78, 52, 31, 26, wood);
      P([[50, 44], [45, 14], [66, 30]], G(0.72));
      P([[106, 44], [111, 14], [90, 30]], G(0.72));
    }, 2);
    L(49, 22, 60, 32, W, 2); L(107, 22, 96, 32, W, 2);
    part(() => E(78, 98, 18, 21, W), 2);
    for (let j = 0; j < 4; j++) {
      for (let i = -2; i <= 2; i++) {
        const x = 78 + i * 8 + (j % 2) * 4, y = 84 + j * 8;
        if (Math.abs(x - 78) < 15) arc(x, y, 3, 3, 0.2, 2.94, K);
      }
    }
    const blink = t > 33 && t < 37;
    for (const s of [-1, 1]) {
      const ex = 78 + s * 14;
      part(() => E(ex, 50, 13, 13, W), 2);
      arc(ex, 50, 10, 10, 0, TAU, G(0.5));
      if (blink) { path([[ex - 8, 50], [ex - 3, 54], [ex + 3, 54], [ex + 8, 50]], K, 3); }
      else {
        const look = Math.round(Math.sin(ph) * 2);
        E(ex + look, 51, 7, 7, K);
        E(ex + look - 2, 48, 2.5, 2.5, W);
        px(ex + look + 3, 54, W);
      }
    }
    part(() => { P([[72, 58], [84, 58], [78, 72]], grad(72, 58, 84, 72, 0, 0.6)); L(75, 62, 81, 62, K); }, 2);
    for (const s of [-1, 1]) {
      part(() => { for (let k = -1; k <= 1; k++) E(78 + s * 11 + k * 5, 121, 3, 4, G(0.15)); }, 2);
    }
    twinkle(t, 6, 118, 24, 7);
    twinkle(t, 28, 36, 30, 6);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_balance_scale_owl_mono;
},
function(){
const medicine_ball_slam_mono = (() => {
  // 握り革の模様が入った重いメディシン球　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  function ballArt(cx, cy, rx, ry) {
    const lit = (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return { u, v, l: clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15) };
    };
    part(() => {
      E(cx, cy, rx, ry, (x, y) => {
        const { u, v, l } = lit(x, y);
        const k = Math.sqrt(Math.max(0.04, 1 - v * v));
        const lon = Math.asin(clamp(u / k, -1, 1));
        const seam = Math.abs(lon - 0.52) < 0.04 / k || Math.abs(lon + 0.52) < 0.04 / k || Math.abs(v + u * u * 0.12 - 0.05) < 0.02;
        if (seam) return K;
        const dark = (Math.abs(lon) < 0.52) !== (v + u * u * 0.12 > 0.05);
        if (noise(x, y) < 0.045) return dark ? W : K;
        const d = dark ? 1.02 - l * 0.42 : 0.72 - l * 0.8;
        return bay(x, y) < d ? K : W;
      });
    }, 3);
    // 縫い目
    for (let i = -9; i <= 9; i++) {
      const v = i / 10.5;
      for (const s of [-1, 1]) {
        const x = cx + Math.sin(s * 0.52) * Math.sqrt(1 - v * v) * rx, y = cy + v * ry;
        if (i % 2 === 0) { R(x - 3, y, 7, 2, W); px(x, y, K); px(x, y + 1, K); }
      }
    }
    for (let i = -9; i <= 9; i += 2) {
      const u = i / 10.5;
      const x = cx + u * rx, y = cy + (0.05 - u * u * 0.12) * ry;
      R(x, y - 3, 2, 7, W); px(x, y, K); px(x + 1, y, K);
    }
    arc(cx, cy, rx - 6, ry - 6, 3.45, 4.35, W, 3);
    E(cx - rx * 0.52, cy - ry * 0.28, 2, 3, W);
  }

  function art(t, ph) {
    let h, sq = 0;
    if (t < 9) h = 14 * (1 - (t / 9) * (t / 9));
    else if (t < 16) { h = 0; sq = Math.sin((t - 9) / 7 * Math.PI); }
    else if (t < 28) h = 7 * Math.sin((t - 16) / 12 * Math.PI);
    else if (t < 32) { h = 0; sq = Math.sin((t - 28) / 4 * Math.PI) * 0.35; }
    else h = 14 * ease(t, 32, 47);
    const rx = 48 + sq * 7, ry = 48 - sq * 8;
    const cy = 137 - ry - h;
    E(78, 139, 46 - h, 6 - h * 0.12, G(0.6 - h * 0.015));
    ballArt(78, cy, rx, ry);
    if (t >= 9 && t < 23) {
      const k = (t - 9) / 14;
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const x = 78 + s * (40 + k * (9 + i * 3) + i * 2), y = 137 - i * 7 * k - i * 2;
          const r = (6 - i) * (1 - k);
          if (r > 1) part(() => E(x, y, r, r * 0.8, W), 2);
        }
        if (k < 0.6) {
          L(78 + s * 54, 122, 78 + s * (59 + k * 6), 116, K, 2);
          L(78 + s * 56, 130, 78 + s * (62 + k * 5), 128, K, 2);
        }
      }
    }
    if (t >= 2 && t < 9) for (const dx of [-30, 0, 30]) L(78 + dx, cy - ry - 4, 78 + dx, cy - ry - 4 - (t - 1) * 0.6, K, 2);
    twinkle(t, 36, 112, 40, 8);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medicine_ball_slam_mono;
},
function(){
const canvas_deck_shoes_mono = (() => {
  // 白い波底と革紐が爽やかな紺のデッキ靴　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  function shoe(ox, oy, lift, shade) {
    const at = q => [ox + q[0], oy + q[1] - lift];
    const poly = (pts, c) => P(pts.map(at), c);
    const line = (pts, c, w) => path(pts.map(at), c, w);
    // 白いゴム底
    part(() => {
      poly([[0, 34], [8, 30], [30, 34], [60, 33], [94, 28], [96, 40], [90, 46], [60, 49], [20, 49], [5, 46]], W);
      line([[2, 39], [30, 42], [62, 41], [95, 35]], K, 1);
      for (let x = 6; x < 90; x += 6) line([[x, 45], [x + 3, 48]], K, 2);
      line([[5, 36], [30, 38]], G(0.3), 2);
    }, 2);
    // 帆布の甲
    const canvasTone = (x, y) => {
      const u = x - ox, v = y - oy + lift;
      const lightPatch = Math.hypot((u - 26) / 20, (v - 20) / 7) < 1;
      if ((u + v) % 4 === 0 && u % 2 === 0) return W;
      return bay(x, y) < (lightPatch ? 0.66 : shade) ? K : W;
    };
    part(() => {
      poly([[1, 34], [3, 24], [14, 17], [34, 12], [46, 3], [56, 0], [62, 9], [72, 13], [84, 10], [88, 2], [95, 10], [96, 29], [60, 33], [30, 34], [8, 30]], canvasTone);
    }, 2);
    line([[4, 26], [14, 20], [30, 15]], W, 2);
    // 履き口の内側
    part(() => poly([[56, 2], [66, 8], [78, 10], [87, 4], [83, 13], [70, 16], [60, 11]], G(0.3)), 2);
    // モカ縫い
    line([[8, 28], [16, 23], [28, 21], [40, 24], [48, 20], [52, 12]], K, 4);
    line([[8, 28], [16, 23], [28, 21], [40, 24], [48, 20], [52, 12]], W, 1);
    // 一周の革紐
    const lace = [[52, 13], [58, 19], [70, 22], [84, 21], [95, 17]];
    line(lace, K, 6);
    line(lace, G(0.28), 4);
    for (let i = 0; i < 6; i++) { const x = 56 + i * 7; line([[x, 18 + (i > 1 ? 2 : 0)], [x + 2, 23 + (i > 1 ? 1 : 0)]], K, 1); }
    for (const [x, y] of [[62, 20], [78, 22], [89, 19]]) part(() => E(ox + x, oy + y - lift, 2, 2, W), 1);
    // 蝶結び
    for (const q of [[[52, 12], [38, 5], [36, 14], [52, 13]], [[52, 12], [48, -2], [62, -4], [52, 12]], [[52, 13], [44, 22], [40, 27]], [[53, 13], [55, 24], [59, 28]]]) {
      part(() => line(q, G(0.2), 3), 1);
    }
    part(() => E(ox + 52, oy + 12 - lift, 3, 3, G(0.5)), 1);
    for (let i = 0; i < 3; i++) line([[44 - i * 5, 9 + i * 2], [47 - i * 5, 14 + i * 2]], W, 2);
  }

  function art(t, ph) {
    const a = Math.max(0, Math.sin(ph * 2)) * 6;
    const b = Math.max(0, -Math.sin(ph * 2)) * 6;
    E(94, 80, 42 - b, 3, G(0.45));
    shoe(44, 32, b, 0.8);
    E(64, 135, 46 - a, 4, G(0.55));
    shoe(16, 84, a, 0.86);
    // 潮風
    const d = mod(t * 1.5, 24);
    for (const [x, y, w] of [[12, 50, 22], [18, 62, 16]]) {
      part(() => {
        path(bez([x + d, y], [x + d + w * 0.3, y - 6], [x + d + w * 0.6, y + 5], [x + d + w, y - 2], 12), W, 2);
      }, 1);
    }
    // 波
    const wave = [];
    for (let x = 96; x <= 142; x += 2) wave.push([x, 141 + Math.sin(x / 6 - ph * 2) * 2.5]);
    part(() => path(wave, W, 2), 1);
    // かもめ
    const f = Math.sin(ph * 2) * 4;
    part(() => path([[16, 30 - f], [22, 27], [27, 31], [32, 27], [38, 30 - f]], W, 3), 2);
    twinkle(t, 12, 128, 62, 7);
    twinkle(t, 34, 30, 116, 6);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return canvas_deck_shoes_mono;
},
function(){
const amaretto_almond_milk_mono = (() => {
  // ほのかに香る真っ白なアーモンドミルク杯　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  function almond(x, y, len, wid, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const at = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    part(() => {
      const pts = [];
      for (let i = 0; i < 28; i++) {
        const q = i / 28 * TAU, c = Math.cos(q);
        pts.push(at(c * len, Math.sin(q) * wid * (1 - 0.34 * c - 0.1)));
      }
      P(pts, ball(x - 2, y - 2, len * 1.15, len * 1.15, 0.15, 0.95));
    }, 2);
    for (let k = -2; k <= 2; k++) {
      const pts = [];
      for (let u = -0.7; u <= 0.71; u += 0.14) pts.push(at(u * len, k * wid * 0.3 * (1 - u * u * 0.6) - u * 1.2));
      for (let i = 0; i < pts.length; i += 2) px(pts[i][0], pts[i][1], k < 0 ? W : K);
    }
    const s = at(-len * 0.45, -wid * 0.42), e = at(len * 0.15, -wid * 0.55);
    L(s[0], s[1], e[0], e[1], W, 2);
  }

  const SHELL = [[40, 24], [116, 24], [110, 124], [106, 133], [92, 137], [64, 137], [50, 133], [46, 124]];

  function glass() {
    E(80, 138, 52, 7, G(0.42));
    part(() => {
      P(SHELL, W);
      for (const s of [-1, 1]) {
        L(78 + s * 33, 28, 78 + s * 28, 118, s < 0 ? G(0.25) : G(0.5), 4);
      }
    }, 3);
    // 厚い底
    part(() => {
      E(78, 126, 29, 6, G(0.25));
      E(78, 124, 27, 4, W);
    }, 1);
    arc(78, 126, 29, 6, 0.1, 3.04, K, 2);
  }

  function art(t, ph) {
    bake("glass", glass);
    const level = x => 45 + Math.sin((x - 44) / 13 - ph * 2) * 2.6 + Math.sin((x - 44) / 7 + ph) * 1;
    // 真っ白なミルク
    for (let x = 44; x <= 112; x++) {
      const y = Math.round(level(x));
      for (let j = y; j <= 119; j++) {
        const u = (x - 78) / 33 + (j - y) * 0.0008;
        const d = u > 0.45 ? (u - 0.45) * 0.9 : u < -0.82 ? 0.15 : 0;
        px(x, j, bay(x, j) < d ? K : W);
      }
      px(x, y - 1, K); px(x, y, K);
      px(x, y + 4, x > 50 && x < 106 ? G(0.45) : W);
    }
    arc(78, 112, 30, 8, 0.25, 2.9, G(0.4), 2);
    // グラスの縁と映り込み
    part(() => arc(78, 24, 38, 7, 0, TAU, W, 3), 1);
    arc(78, 25, 35, 5, 3.3, 6.1, G(0.5));
    L(49, 34, 52, 108, G(0.3), 2);
    L(55, 36, 56, 66, G(0.3));
    // ひとしずくと波紋
    if (t < 14) {
      const y = 15 + t * t * 0.13;
      part(() => { E(78, y + 4, 4, 4, W); P([[74.5, y + 3], [78, y - 5], [81.5, y + 3]], W); }, 2);
    } else if (t < 28) {
      const k = (t - 14) / 14;
      for (const s of [-1, 1]) {
        const r = 3 * (1 - k);
        if (r > 1) part(() => E(78 + s * (6 + k * 22), 40 - Math.sin(k * Math.PI) * 18, r, r, W), 2);
      }
      arc(78, level(78) + 9, 6 + k * 20, 2 + k * 4, 0, TAU, G(0.6 - k * 0.35));
    }
    almond(33, 126, 16, 11, -0.5);
    almond(112, 130, 17, 11, 0.25);
    almond(128, 114, 14, 9, -1.15);
    twinkle(t, 6, 96, 62, 6);
    twinkle(t, 30, 44, 30, 7);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return amaretto_almond_milk_mono;
},
function(){
const wooden_ship_wheel_mirror_mono = (() => {
  // 舵輪の枠に丸鏡を嵌めた海辺の壁掛け飾り　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  function wheel() {
    const grain = (x, y) => {
      const d = Math.hypot(x - 78, y - 78), q = Math.atan2(y - 78, x - 78);
      if (mod(d + Math.sin(q * 9) * 1.3, 4) < 1) return bay(x, y) < 0.9 ? K : W;
      return bay(x, y) < clamp(0.36 + (x - 78 + y - 78) * 0.004) ? K : W;
    };
    // 握り棒
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 - Math.PI / 2, c = Math.cos(q), s = Math.sin(q);
      const at = d => [78 + c * d, 78 + s * d];
      const rod = (a, b, r0, r1) => T(...at(a), ...at(b), r0, r1, (x, y) => {
        const v = -(x - 78) * s + (y - 78) * c;
        const lit = (c - s) > 0 ? v : -v;
        return bay(x, y) < clamp(0.4 - lit * 0.14) ? K : W;
      });
      part(() => {
        rod(42, 57, 3.5, 3.5);
        rod(54, 60, 4.5, 5.5);
        rod(60, 63, 5.5, 3.5);
      }, 2);
      part(() => rod(50, 52, 5.5, 5.5), 1);
      const tip = at(60);
      px(tip[0] - 2, tip[1] - 2, W); px(tip[0] - 1, tip[1] - 2, W);
    }
    part(() => {
      E(78, 78, 46, 46, grain);
    }, 3);
    arc(78, 78, 43, 43, 2.7, 4.9, W, 2);
    part(() => E(78, 78, 35, 35, (x, y) => (bay(x, y) < ((x - 78) + (y - 78) > 0 ? 0.1 : 0.55) ? K : W)), 2);
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 - Math.PI / 2 + TAU / 16;
      part(() => E(78 + Math.cos(q) * 40, 78 + Math.sin(q) * 40, 2.5, 2.5, W), 1);
    }
    part(() => E(78, 78, 31, 31, W), 2);
  }

  function art(t, ph) {
    bake("wheel", wheel);
    const clip = (x, y, c) => { if (Math.hypot(x - 78, y - 78) < 29.5) px(x, y, c); };
    // 鏡に映る海と空
    for (let y = 48; y <= 108; y++) {
      for (let x = 48; x <= 108; x++) {
        if (y < 87) {
          if (bay(x, y) < clamp((66 - y) * 0.018)) clip(x, y, K);
        } else if (y === 87) clip(x, y, K);
        else {
          const w = y + Math.sin(x / 5 + (y > 97 ? 1 : -1) * ph * 2) * 1.6;
          clip(x, y, mod(w, 6) < 1.6 ? K : bay(x, y) < (y - 88) * 0.018 ? K : W);
        }
      }
    }
    // 雲と帆船
    E(68, 70, 7, 3, W); E(74, 68, 6, 4, W);
    arc(68, 70, 8, 4, 0.3, 2.6, K);
    const bob = Math.round(Math.sin(ph * 2));
    part(() => {
      P([[90, 69 + bob], [90, 83 + bob], [100, 83 + bob]], G(0.2));
      P([[88, 73 + bob], [88, 83 + bob], [81, 83 + bob]], W);
      P([[80, 85 + bob], [101, 85 + bob], [97, 89 + bob], [84, 89 + bob]], K);
    }, 1);
    // 斜めに抜ける光沢
    const sh = -58 + mod(t * 3, 144);
    for (let y = 46; y <= 110; y++) {
      for (let x = 46; x <= 110; x++) {
        const d = (x - 78) + (y - 78) - sh;
        if ((d >= 0 && d < 9) || (d >= 13 && d < 16)) clip(x, y, W);
        else if (d === -1 || d === 9) clip(x, y, G(0.5));
      }
    }
    arc(78, 78, 26, 26, 3.4, 4.3, G(0.6), 2);
    twinkle(t, 14, 66, 62, 8);
    twinkle(t, 32, 111, 46, 7);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_ship_wheel_mirror_mono;
},
function(){
const corrugated_zinc_sheet_mono = (() => {
  // 銀色に波打つレトロなトタン波板パネル　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  const RIDGES = 6;
  const OX = 34, OY = 20, AX = 108, AY = 9, BX = -16, BY = 108;
  const DET = AX * BY - AY * BX;
  const uv = (x, y) => [((x - OX) * BY - (y - OY) * BX) / DET, ((y - OY) * AX - (x - OX) * AY) / DET];
  const pos = (u, v) => [OX + AX * u + BX * v, OY + AY * u + BY * v];
  const wav = u => 0.035 * Math.cos(u * RIDGES * TAU - Math.PI);
  const spangle = (x, y) => {
    let best = 1e9, second = 1e9, id = 0;
    const gx = Math.floor(x / 13), gy = Math.floor(y / 13);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = (gx + i + noise(gx + i, gy + j)) * 13, cy = (gy + j + noise(gy + j + 40, gx + i)) * 13;
      const d = Math.hypot(x - cx, y - cy);
      if (d < best) { second = best; best = d; id = noise(gx + i + 7, gy + j + 9); } else if (d < second) second = d;
    }
    return { edge: second - best < 0.9, id };
  };

  function sheet() {
    const draw = dx => (x, y) => {
      const [u, v] = uv(x - dx, y - dx);
      if (u < 0 || u > 1 || v < wav(u) + 0.035 || v > wav(u) + 0.965) return 0;
      const s = mod(u * RIDGES, 1);
      let d = 0.5 - 0.5 * Math.cos((s - 0.34) * TAU);
      d = d * 0.84 + 0.04;
      const sp = spangle(x, y);
      d += (sp.id - 0.5) * 0.24;
      if (sp.edge && d > 0.2 && d < 0.75) d -= 0.22;
      if (v > wav(u) + 0.92) d += 0.2;
      return bay(x, y) < d ? K : W;
    };
    // 板の厚み
    part(() => {
      for (let y = 4; y < 152; y++) for (let x = 4; x < 152; x++) {
        const [u, v] = uv(x - 4, y - 4);
        if (u >= 0 && u <= 1 && v >= wav(u) + 0.035 && v <= wav(u) + 0.965) px(x, y, G(0.9));
      }
    }, 2);
    part(() => {
      for (let y = 4; y < 152; y++) for (let x = 4; x < 152; x++) { const c = draw(0)(x, y); if (c) px(x, y, c); }
    }, 2);
    for (let i = 0; i < RIDGES; i++) {
      for (const v of [0.12, 0.88]) {
        const u = (i + 0.34) / RIDGES, p = pos(u, v + wav(u));
        part(() => E(p[0], p[1], 4, 3, ball(p[0], p[1], 5, 4, 0.1, 0.8)), 2);
        L(p[0] - 2, p[1] + 1, p[0] + 2, p[1] - 1, K);
      }
    }
  }

  function art(t, ph) {
    bake("sheet", sheet);
    // 波の峰を左から右へ渡る光筋
    const s = t / 48 * RIDGES;
    const i = Math.floor(s), f = s - i;
    const u = (i + 0.34) / RIDGES;
    const half = 0.42 * Math.sin(Math.PI * clamp(f * 0.9 + 0.05));
    for (let v = 0.5 - half; v <= 0.5 + half; v += 0.006) {
      const p = pos(u, v + wav(u)), w = 1 + Math.round(5 * Math.sin((v - 0.5 + half) / (half * 2) * Math.PI));
      R(p[0] - w / 2 - 1, p[1], 1, 1, K);
      R(p[0] - w / 2, p[1], w, 1, W);
      R(p[0] - w / 2 + w, p[1], 1, 1, K);
    }
    const tip = pos(u, 0.5 - half + wav(u));
    spark(tip[0], tip[1], 9 * Math.sin(Math.PI * f));
    twinkle(t, 10, 140, 138, 6);
    twinkle(t, 32, 22, 30, 7);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return corrugated_zinc_sheet_mono;
},
function(){
const valiha_bamboo_tube_mono = (() => {
  // 竹筒の周囲に弦を張ったマダガスカルのヴァリハ　1-bit 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const K = 1, W = 2, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 網点・ハッチング（n は黒の割合）
  const G = n => (x, y) => (bay(x, y) < n ? K : W);
  const H = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  // 左上からの光で陰影を付ける球面トーン
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 縦置き円柱 / 横置き円柱
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.32) * 1.5) ? K : W;
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => (x, y) => {
    const u = (y - y0) / (y1 - y0);
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5) ? K : W;
  };
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / len) ? K : W);
  };

  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function P(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) px(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 太さが r0 から r1 へ変わる丸棒
  function T(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * ax + (y - y0) * ay) / len);
        const ex = x - x0 - ax * s, ey = y - y0 - ay * s, r = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { T(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s;
      pts.push([0, 1].map(k => q * q * q * a[k] + 3 * q * q * s * b[k] + 3 * q * s * s * c[k] + s * s * s * d[k]));
    }
    return pts;
  }
  const spin = (p, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c];
  };

  // 部品を別の層に描き、輪郭を付けて重ねる
  const pool = [];
  let depth = 0;
  function part(draw, t = 2, edge = K) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    tmp.fill(0); depth++; g = tmp;
    bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev; depth--;
    const r = [];
    for (let j = -t; j <= t; j++) for (let i = -t; i <= t; i++) if ((i || j) && i * i + j * j <= t * t + 1 - (t < 2 ? 1 : 0)) r.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!tmp[i]) continue;
        g[i] = tmp[i];
        if (!t || (tmp[i - 1] && tmp[i + 1] && tmp[i - N] && tmp[i + N])) continue;
        for (const [dx, dy] of r) {
          const X = x + dx, Y = y + dy, j = Y * N + X;
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !tmp[j]) g[j] = edge;
        }
      }
    }
    bx0 = Math.min(saved[0], bx0 - t); by0 = Math.min(saved[1], by0 - t);
    bx1 = Math.max(saved[2], bx1 + t); by1 = Math.max(saved[3], by1 + t);
  }
  // 静止部分は一度だけ描いて使い回す
  const baked = {};
  function bake(key, draw, dx = 0, dy = 0) {
    let s = baked[key];
    if (!s) {
      const prev = g;
      g = new Uint8Array(N * N); draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      s = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < s.i.length; k++) px((s.i[k] % N) + dx, ((s.i[k] / N) | 0) + dy, s.c[k]);
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.floor(r / 3);
      R(x - k, y - k, 2 * k + 1, 2 * k + 1, W);
    }, 1);
  }
  const twinkle = (t, at, x, y, r, loop = 48) => {
    const d = mod(t - at, loop);
    if (d < 10) spark(x, y, r * Math.sin(Math.PI * (d + 1) / 11));
  };

  const X0 = 40, Y0 = 114, X1 = 112, Y1 = 42, RAD = 26;
  const LEN = Math.hypot(X1 - X0, Y1 - Y0), DX = (X1 - X0) / LEN, DY = (Y1 - Y0) / LEN;
  const at = (s, q) => [X0 + DX * s - DY * q, Y0 + DY * s + DX * q];

  function ring(s, rx, c, a0 = 0, a1 = TAU) {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const a = a0 + (a1 - a0) * i / 30;
      pts.push(at(s + Math.cos(a) * rx, Math.sin(a) * RAD));
    }
    return pts;
  }

  function tube() {
    const shade = (x, y) => {
      const s = (x - X0) * DX + (y - Y0) * DY, q = -(x - X0) * DY + (y - Y0) * DX;
      let d = clamp(Math.pow(Math.abs(q / RAD + 0.42), 1.5) * 0.66 + 0.04);
      if (mod(q + Math.sin(s / 23) * 1.5, 7) < 1 && noise(Math.floor(s / 8), Math.floor(q / 7)) < 0.6) d += 0.3;
      return bay(x, y) < d ? K : W;
    };
    part(() => {
      P([at(0, -RAD), at(LEN, -RAD), at(LEN, RAD), at(0, RAD)], shade);
      P(ring(0, 11, 0), shade);
    }, 3);
    // 節
    for (const s of [9, LEN - 12]) {
      part(() => P(ring(s, 11, 0, -Math.PI / 2 - 1.57, -Math.PI / 2 + 1.57).length ? ring(s, 11, 0, Math.PI / 2, -Math.PI / 2).concat(ring(s + 6, 11, 0, -Math.PI / 2, Math.PI / 2)) : [], G(0.25)), 2);
      path(ring(s + 3, 11, 0, Math.PI / 2, -Math.PI / 2), K, 1);
    }
    // 切り口
    part(() => P(ring(LEN, 12, 0), W), 3);
    const inner = [];
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; inner.push(at(LEN + Math.cos(a) * 8, Math.sin(a) * 19)); }
    part(() => P(inner, (x, y) => (bay(x, y) < ((x - X1) - (y - Y1) > 6 ? 0.6 : 0.96) ? K : W)), 1);
    path(ring(LEN, 10, 0), G(0.45));
  }

  function art(t, ph) {
    bake("tube", tube);
    for (let k = 0; k < 6; k++) {
      const q = -20 + k * 8;
      const d = mod(t - k * 6, 48);
      const amp = d < 12 ? 3.4 * (1 - d / 12) : 0;
      const a = 19 + (k % 2) * 3, b = LEN - 20 - ((k + 1) % 3) * 4;
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        pts.push(at(a + (b - a) * u, q + Math.sin(u * Math.PI) * amp * (d % 2 ? -1 : 1)));
      }
      path(pts.map(p => [p[0] + 1, p[1] + 1]), K, 2);
      path(pts, W, 1);
      for (const s of [a, b]) {
        part(() => P([at(s - 2.5, q - 3.5), at(s + 2.5, q - 3.5), at(s + 2.5, q + 3.5), at(s - 2.5, q + 3.5)], W), 1);
        const p = at(s, q); px(p[0], p[1], K); px(p[0] + 1, p[1], K);
      }
      if (d < 12) {
        const m = at((a + b) / 2, q);
        arc(m[0], m[1], 3 + d, 3 + d, -2.9, -1.8, K);
        arc(m[0], m[1], 3 + d, 3 + d, 0.2, 1.3, K);
      }
    }
    // 涼やかな波紋
    for (let k = 0; k < 3; k++) {
      const s = mod(t / 48 * 2 + k / 3, 1), r = 10 + s * 26;
      if (s < 0.85) {
        part(() => arc(52, 58, r, r, 3.45, 4.45, W, s < 0.5 ? 3 : 2), 1);
        part(() => arc(98, 100, r, r, 0.35, 1.3, W, s < 0.5 ? 3 : 2), 1);
      }
    }
    const note = (x, y) => part(() => { E(x, y, 4, 3, W, -0.4); L(x + 3, y, x + 3, y - 12, W, 2); L(x + 3, y - 12, x + 8, y - 7, W, 2); }, 2);
    note(24 + Math.sin(ph) * 3, 70 - Math.sin(ph * 2) * 4);
    note(128 - Math.sin(ph) * 3, 112 + Math.sin(ph * 2) * 4);
    twinkle(t, 20, 118, 30, 7);
    twinkle(t, 40, 30, 118, 6);
  }

  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    g.fill(0);
    art(t, t / 48 * TAU);
    for (let i = 0; i < N * N; i++) screen[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return valiha_bamboo_tube_mono;
}
]);
