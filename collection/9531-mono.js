window.pixelBatch("9531-mono",[
function(){
const bld_wooden_inn_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 48;
  const slate = (x, y) => {
    const row = Math.floor((y - 36) / 7), fy = mod(y - 36, 7), fx = mod(x + (row & 1) * 5, 11);
    if (fy === 6 || fx === 0 || (fy === 5 && (fx < 3 || fx > 8))) return K;
    if (fy === 0) return mod(x, 2) ? W : K;
    return th(x, y) < (x > 80 ? 0.85 : 0.62) ? K : W;
  };
  const plaster = (x, y) => (x > 106 && th(x, y) < 0.22) || hash(x, y) < 0.025 ? K : W;
  const timber = (x, y) => mod(x + y, 7) === 0 ? W : K;
  const brick = (x, y) => {
    const row = Math.floor(y / 5);
    return mod(y, 5) === 0 || mod(x + (row & 1) * 4, 8) === 0 ? K : th(x, y) < (x > 108 ? 0.65 : 0.3) ? K : W;
  };
  const beam = (x0, y0, x1, y1) => { line(x0, y0, x1, y1, K, 4); line(x0, y0, x1, y1, W, 1); };

  function pane(x, y, w, h, glow) {
    box(x - 2, y - 2, w + 4, h + 4, K, 1);
    box(x, y, w, h, (X, Y) => th(X, Y) < clamp((Math.hypot(X - x - w / 2, Y - y - h / 2) - glow) / 13) ? K : W);
    line(x + Math.floor(w / 2), y, x + Math.floor(w / 2), y + h - 1, K, 2);
    line(x, y + Math.floor(h / 2), x + w - 1, y + Math.floor(h / 2), K, 1);
    box(x - 4, y + h + 2, w + 8, 3, W, 1);
  }

  const scene = bake(() => {
    box(100, 30, 15, 30, brick, 2);
    box(97, 26, 21, 6, brick, 2);
    // 二階
    box(29, 66, 94, 33, plaster, 2);
    // 屋根
    poly([[16, 68], [42, 36], [110, 36], [136, 68]], slate, 2);
    box(38, 32, 76, 6, (x, y) => mod(x, 9) === 0 ? K : W, 2);
    box(14, 66, 124, 6, (x, y) => mod(y, 3) === 0 && hash(x >> 2, y) < 0.7 ? K : th(x, y) < 0.3 ? K : W, 2);
    // 屋根窓
    poly([[62, 56], [76, 43], [90, 56]], slate, 2);
    box(66, 53, 21, 13, plaster, 1);
    box(70, 55, 13, 9, K);
    box(72, 57, 9, 6, W);
    line(76, 56, 76, 63, K, 1);
    cap(61, 56, 76, 42, 2.5, 2.5, W, 2);
    cap(76, 42, 91, 56, 2.5, 2.5, W, 2);
    // 木組み
    for (const x of [30, 58, 93, 119]) box(x, 72, 4, 27, timber, 1);
    beam(34, 74, 40, 80); beam(34, 96, 40, 90);
    beam(120, 74, 114, 80); beam(120, 96, 114, 90);
    beam(63, 96, 92, 74); beam(63, 74, 92, 96);
    // 一階
    box(27, 100, 98, 36, plaster, 2);
    box(24, 99, 104, 6, timber, 2);
    for (const x of [27, 59, 93, 121]) box(x, 105, 4, 31, timber, 1);
    box(25, 132, 102, 8, (x, y) => mod(y - 132, 4) === 0 || mod(x + (y > 135 ? 5 : 0), 11) === 0 || th(x, y) < 0.32 ? K : W, 2);
    // 扉
    ell(76, 116, 11, 8, (x, y) => mod(x, 5) === 0 || th(x, y) < 0.5 ? K : W, 3);
    box(65, 116, 23, 23, (x, y) => mod(x, 5) === 0 || th(x, y) < 0.5 ? K : W);
    line(63, 116, 63, 138, K, 3);
    line(89, 116, 89, 138, K, 3);
    box(82, 122, 3, 4, W, 1);
    box(66, 112, 6, 2, K); box(66, 129, 6, 2, K);
    box(61, 139, 31, 4, W, 2);
    // 樽
    rr(12, 119, 16, 22, 4, (x, y) => mod(x, 4) === 0 || (x > 22 && th(x, y) < 0.5) ? K : W, 2);
    line(12, 124, 27, 124, K, 2);
    line(12, 135, 27, 135, K, 2);
  });

  function sign(a) {
    line(122, 98, 144, 98, K, 4);
    line(124, 98, 142, 98, W, 1);
    const dx = Math.round(a * 5);
    line(125, 100, 125 + dx, 106, K, 2);
    line(141, 100, 141 + dx, 106, K, 2);
    const x = 121 + dx;
    rr(x, 106, 24, 21, 3, W, 2);
    box(x + 2, 108, 20, 17, (X, y) => X === x + 2 || X === x + 21 || y === 108 || y === 124 ? K : W);
    // ベッドの絵
    box(x + 4, 111, 3, 12, K);
    box(x + 18, 116, 3, 7, K);
    box(x + 7, 118, 11, 3, K);
    box(x + 8, 114, 4, 3, K);
    box(x + 13, 115, 6, 3, tone(0.5));
    line(x + 12, 115, x + 19, 115, K, 1);
  }

  function draw(f, t) {
    blit(scene);
    for (let i = 3; i >= 0; i--) {
      const u = mod(t + i / 4, 1);
      const r = (2.5 + u * 5) * Math.min(1, (1 - u) * 3.5);
      const x = 107 + u * u * 18 + Math.sin(u * 7) * 2, y = 22 - u * 12 + 1;
      ell(x, y, r, r * 0.85, ball(x, y, r, r, 0, 0.5), 2);
    }
    const glow = 6 + Math.sin(t * TAU * 3) * 1.2;
    pane(39, 77, 15, 15, glow);
    pane(100, 77, 15, 15, glow + Math.sin(t * TAU * 4));
    pane(36, 109, 19, 17, glow + 1);
    sign(Math.sin(t * TAU * 2) * 0.8);
    const lamp = 4 + (Math.floor(f / 4) % 2);
    line(96, 106, 96, 111, K, 2);
    box(93, 111, 7, 10, W, 2);
    box(95, 114, 3, lamp, K);
    box(92, 110, 9, 2, K);
    for (const [x, y, ph] of [[24, 36, 0.0], [132, 46, 0.5]]) {
      const u = mod(t + ph, 1);
      if (u < 0.3) star(x, y, 6 * Math.sin(u / 0.3 * Math.PI));
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_wooden_inn_mono;
},
function(){
const bld_item_shop_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 48;
  // 緑屋根は明るめのうろこ瓦
  const scales = (x, y) => {
    const row = Math.floor(y / 7), fx = mod(x + (row & 1) * 5, 10), fy = mod(y, 7);
    const curve = 6 - Math.round(((fx - 4.5) / 4.5) ** 2 * 3);
    if (fy === curve || (fx === 0 && fy < 4)) return K;
    if (fy > curve) return th(x, y) < 0.6 ? K : W;
    return th(x, y) < (x > 72 ? 0.45 : 0.18) ? K : W;
  };
  const plaster = (x, y) => (x > 104 && th(x, y) < 0.25) || hash(x, y) < 0.02 ? K : W;
  const plank = (x, y) => mod(x, 6) === 0 || th(x, y) < 0.42 ? K : W;
  const logs = (x, y) => mod(y, 4) === 0 && hash(x >> 2, y) < 0.65 || th(x, y) < 0.22 ? K : W;

  function bottle(x, base, kind, lv) {
    if (kind === 0) {
      ell(x, base - 5, 4.5, 4.5, (X, y) => y > base - 5 - lv ? (th(X, y) < 0.7 ? K : W) : W, 1);
      box(x - 1, base - 13, 3, 5, W, 1);
      box(x - 2, base - 15, 5, 2, K);
      px(x - 2, base - 7, W);
    } else if (kind === 1) {
      poly([[x - 2, base - 13], [x + 2, base - 13], [x + 6, base], [x - 6, base]], (X, y) => y > base - 6 ? (mod(X + y, 3) === 0 ? K : W) : W, 1);
      box(x - 2, base - 15, 5, 3, K);
    } else {
      box(x - 3, base - 10, 7, 10, (X, y) => y > base - 7 && th(X, y) < 0.45 ? K : W, 1);
      box(x - 2, base - 13, 5, 3, K);
      line(x - 1, base - 9, x - 1, base - 2, W, 1);
    }
  }

  const scene = bake(() => {
    box(22, 68, 102, 68, plaster, 2);
    // 屋根
    poly([[73, 15], [129, 73], [17, 73]], scales, 2);
    cap(73, 14, 16, 73, 4.5, 4.5, logs, 2);
    cap(73, 14, 130, 73, 4.5, 4.5, (x, y) => th(x, y) < 0.55 ? K : W, 2);
    box(15, 70, 117, 6, logs, 2);
    ell(73, 16, 4, 4, W, 2);
    // 屋根裏の丸窓
    ell(73, 50, 13, 13, logs, 2);
    ell(73, 50, 8.5, 8.5, K, 1);
    ell(73, 50, 6.5, 6.5, (x, y) => (x - 73) + (y - 50) < -3 ? W : th(x, y) < 0.3 ? K : W);
    line(73, 42, 73, 58, K, 2);
    line(65, 50, 81, 50, K, 2);
    for (const x of [22, 119]) box(x, 76, 5, 60, logs, 1);
    // 陳列窓
    box(28, 82, 56, 40, logs, 2);
    box(32, 86, 48, 32, K, 1);
    box(32, 101, 48, 3, W);
    box(32, 117, 48, 1, W);
    bottle(40, 100, 0, 3); bottle(54, 100, 1, 0); bottle(68, 100, 2, 0);
    bottle(46, 116, 2, 0); bottle(61, 116, 0, 1); bottle(73, 116, 1, 0);
    box(25, 121, 62, 6, W, 2);
    box(29, 127, 54, 7, plank, 1);
    // 扉
    ell(103, 102, 11, 9, plank, 3);
    box(92, 102, 23, 34, plank);
    line(90, 102, 90, 135, K, 3);
    line(116, 102, 116, 135, K, 3);
    ell(103, 104, 5, 5, W, 1);
    line(103, 99, 103, 109, K, 1);
    line(98, 104, 108, 104, K, 1);
    box(96, 117, 3, 4, W, 1);
    box(20, 136, 108, 6, (x, y) => mod(x + (y > 138 ? 7 : 0), 14) === 0 || th(x, y) < 0.3 ? K : W, 2);
    // 鉢植え
    for (const [dx, dy] of [[-5, -2], [5, -2], [0, -7], [0, 0]]) ell(21 + dx, 123 + dy, 5, 5, ball(21 + dx, 123 + dy, 5, 5, 0.1, 0.85), 2);
    poly([[13, 127], [30, 127], [27, 141], [16, 141]], (x, y) => x > 23 && th(x, y) < 0.55 || y === 131 ? K : W, 2);
    // 木箱
    box(121, 121, 21, 20, logs, 2);
    line(123, 123, 139, 138, K, 2);
    line(139, 123, 123, 138, K, 2);
    box(121, 121, 21, 3, W, 1);
  });

  function potionSign(a) {
    line(117, 82, 138, 82, K, 4);
    line(119, 82, 136, 82, W, 1);
    path([[119, 92], [129, 82]], K, 2);
    const dx = Math.round(a * 4);
    line(131, 84, 131 + dx, 93, K, 2);
    const x = 130 + dx;
    box(x - 4, 92, 9, 4, K);
    box(x - 3, 95, 7, 8, W, 2);
    ell(x, 109, 9.5, 9.5, (X, y) => y < 107 + Math.round(a * 2 * (X - x) / 6) ? W : th(X, y) < 0.82 ? K : W, 2);
    line(x - 6, 107, x - 5, 112, W, 2);
    box(x + 2, 111, 3, 3, W);
    px(x - 1, 115, W);
  }

  function draw(f, t) {
    blit(scene);
    const sh = Math.round(t * 96) - 20;
    for (let y = 86; y < 118; y++) {
      for (let k = 0; k < 5; k++) {
        if (k === 3) continue;
        const x = 32 + sh + k - Math.round((y - 86) * 0.5);
        if (x >= 32 && x < 80 && g[y * S + x] === K) px(x, y, W);
      }
    }
    potionSign(Math.sin(t * TAU * 2));
    for (let i = 0; i < 3; i++) {
      const u = mod(t * 2 + i / 3, 1);
      const x = 131 + Math.sin(u * TAU + i) * 4, y = 90 - u * 18;
      if (u > 0.1 && u < 0.85) ell(x, y, 1 + u * 1.5, 1 + u * 1.5, W, 1);
    }
    for (const [x, y, ph] of [[41, 89, 0.0], [70, 103, 0.33], [62, 90, 0.66], [28, 36, 0.15], [112, 28, 0.6]]) {
      const u = mod(t * 2 + ph, 1);
      if (u < 0.35) star(x, y, 6 * Math.sin(u / 0.35 * Math.PI));
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_item_shop_mono;
},
function(){
const bld_weapon_smithy_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 24;
  const masonry = (x, y) => {
    const row = Math.floor((y - 66) / 9), fx = mod(x + (row & 1) * 8 + (row % 3) * 3, 17), fy = mod(y - 66, 9);
    if (fy === 0 || fx === 0) return K;
    if (fy === 1 || fx === 1) return W;
    const id = hash(row, Math.floor((x + (row & 1) * 8 + (row % 3) * 3) / 17));
    return th(x, y) < (id > 0.55 ? 0.3 : 0.06) + (x > 100 ? 0.2 : 0) || hash(x, y) < 0.04 ? K : W;
  };
  const slab = (x, y) => {
    const row = Math.floor((y - 40) / 8), fx = mod(x + (row & 1) * 9, 18), fy = mod(y - 40, 8);
    if (fy === 7 || fx === 0) return K;
    if (fy === 0) return W;
    return th(x, y) < (hash(row, Math.floor((x + (row & 1) * 9) / 18)) > 0.5 ? 0.78 : 0.55) ? K : W;
  };
  const iron = (x, y) => y < 116 ? W : y === 116 || th(x, y) < 0.82 ? K : W;

  const scene = bake(() => {
    box(101, 26, 23, 30, masonry, 2);
    box(97, 22, 31, 7, slab, 2);
    box(20, 66, 112, 70, masonry, 2);
    poly([[12, 68], [34, 40], [116, 40], [142, 68]], slab, 2);
    box(30, 36, 90, 6, W, 2);
    box(10, 66, 134, 6, (x, y) => mod(x, 13) === 0 || th(x, y) < 0.4 ? K : W, 2);
    // 炉のアーチ
    ell(57, 103, 27, 24, (x, y) => mod(Math.atan2(y - 103, x - 57) * 4.4, 1) < 0.14 ? K : W, 2);
    box(30, 103, 55, 33, (x, y) => mod(y - 103, 8) === 0 ? K : W, 1);
    ell(57, 104, 19, 18, K, 2);
    box(38, 104, 39, 30, K);
    box(30, 134, 56, 7, masonry, 2);
    box(20, 136, 114, 7, (x, y) => mod(x + (y > 139 ? 8 : 0), 16) === 0 || th(x, y) < 0.35 ? K : W, 2);
    // 金床と切り株
    box(101, 128, 20, 13, (x, y) => mod(x, 4) === 0 || x > 113 && th(x, y) < 0.6 ? K : W, 2);
    poly([[84, 115], [97, 112], [128, 112], [128, 119], [118, 121], [116, 125], [121, 129], [101, 129], [106, 125], [103, 120], [93, 120]], iron, 2);
    // 立てかけた槌
    cap(134, 139, 141, 110, 2, 2, W, 2);
    rr(133, 104, 13, 9, 2, tone(0.6), 2);
  });

  // 先がねじれる炎の舌。外側は網点、芯は白
  function flame(x, base, w, h, ph, f) {
    const a = f * TAU / 12 + ph;
    const tall = h * (0.86 + 0.14 * Math.sin(a * 2));
    for (const [k, paint] of [[1, tone(0.45)], [0.52, W]]) {
      const H = tall * k, R = w * k;
      shape(x - w - 6, base - H - 2, x + w + 6, base, (X, y) => {
        const v = (base - y) / H;
        if (v < 0 || v > 1) return false;
        const xc = x + Math.sin(v * 5 - a) * 4.5 * v;
        return Math.abs(X - xc) <= R * (1 - v) ** 0.85 * (1 + 0.3 * Math.sin(v * Math.PI));
      }, paint, k === 1 ? 1 : 0);
    }
  }
  function swordSign(a) {
    const dx = Math.round(a * 4);
    line(109, 72, 109 + dx, 80, K, 2);
    line(125, 72, 125 + dx, 80, K, 2);
    const x = 117 + dx;
    rr(x - 14, 79, 29, 27, 4, (X, y) => mod(y, 6) === 0 && hash(X >> 2, y) < 0.6 ? K : W, 2);
    box(x - 12, 81, 25, 23, (X, y) => X === x - 12 || X === x + 12 || y === 81 || y === 103 ? K : 0);
    // 剣の紋章
    cap(x + 7, 84, x - 3, 94, 2.4, 2.4, W, 2);
    line(x + 7, 84, x - 3, 94, K, 1);
    cap(x - 7, 91, x, 98, 1.6, 1.6, K, 1);
    cap(x - 4, 95, x - 8, 99, 1.6, 1.6, K);
    ell(x - 8, 100, 1.6, 1.6, W, 1);
  }

  function draw(f, t) {
    blit(scene);
    for (let i = 4; i >= 0; i--) {
      const u = mod(t + i / 5, 1);
      const r = (4 + u * 6) * Math.min(1, (1 - u) * 3);
      const x = 113 - u * 46 + Math.sin(u * 9) * 2, y = 18 - u * 6;
      ell(x, y + (r > 9 ? 1 : 0), r, Math.min(r * 0.85, y - 4), ball(x, y, r, r, 0.02, 0.75), 2);
    }
    flame(47, 128, 8, 27, 0.5, f);
    flame(68, 128, 8, 24, 2.6, f);
    flame(57, 128, 10, 40, 4.4, f);
    for (let i = 0; i < 11; i++) {
      const x = 39 + i * 3.7, r = 2.5 + (i % 3);
      ell(x, 129 + (i % 2) * 2, r, r * 0.8, (X, y) => mod(i + Math.floor(f / 4), 3) === 0 && y < 129 ? W : th(X, y) < 0.7 ? K : W, 1);
    }
    for (let i = 0; i < 9; i++) {
      const u = mod(t * (1 + i % 2) + hash(i, 5), 1);
      const x = 57 + (i - 4) * 4 + Math.sin(u * 8 + i) * 4, y = 108 - u * 24;
      if (u < 0.8) { box(x, y, 2, 2, W); }
    }
    swordSign(Math.sin(t * TAU) * 0.8);
    const glow = 0.5 + 0.5 * Math.sin(t * TAU * 3);
    for (let i = 0; i < 7; i++) {
      const b = Math.PI + (i + 0.5) * Math.PI / 7;
      if (mod(i + Math.floor(f / 3), 2)) line(57 + Math.cos(b) * 30, 103 + Math.sin(b) * 27, 57 + Math.cos(b) * (32 + glow * 3), 103 + Math.sin(b) * (29 + glow * 3), K, 2);
    }
    const u = mod(t * 2, 1);
    if (u < 0.4) {
      star(105, 111, 6 * Math.sin(u / 0.4 * Math.PI));
      for (const [vx, vy] of [[-12, -9], [-4, -14], [8, -12], [14, -5]]) box(105 + vx * u * 2.4, 110 + vy * u * 2.4, 2, 2, K);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_weapon_smithy_mono;
},
function(){
const bld_ramen_stall_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 48;
  const wood = (x, y) => mod(y, 4) === 0 && hash(x >> 2, y) < 0.7 || th(x, y) < 0.3 ? K : W;
  const darkWood = (x, y) => mod(x, 7) === 0 || th(x, y) < 0.72 ? K : W;

  const scene = bake(() => {
    // 奥の壁
    box(32, 44, 92, 52, (x, y) => mod(x, 10) === 0 ? K : th(x, y) < 0.72 ? K : W, 2);
    box(34, 77, 88, 3, K);
    for (const [x, w] of [[39, 9], [51, 7], [102, 8], [113, 7]]) {
      box(x, 66, w, 11, W, 1);
      line(x, 69, x + w - 1, 69, K, 1);
      box(x + 2, 72, w - 4, 3, tone(0.5));
    }
    // 柱
    for (const x of [28, 121]) box(x, 34, 7, 64, (X, y) => X > x + 3 && th(X, y) < 0.6 ? K : hash(X, y >> 2) < 0.08 ? K : W, 2);
    // 屋根
    poly([[28, 22], [128, 22], [141, 37], [15, 37]], (x, y) => {
      const k = mod((x - 78) * 40 / (y - 2), 4.2);
      return k < 0.7 ? K : th(x, y) < 0.45 ? K : W;
    }, 2);
    box(34, 17, 88, 6, wood, 2);
    box(14, 36, 128, 7, darkWood, 2);
    line(16, 37, 139, 37, W, 1);
    // カウンター
    box(20, 96, 117, 8, wood, 2);
    line(22, 97, 134, 97, W, 1);
    box(27, 105, 103, 24, darkWood, 2);
    box(32, 108, 93, 18, (x, y) => x === 32 || x === 124 || y === 108 || y === 125 ? W : th(x, y) < 0.78 ? K : W);
    ell(78, 117, 9, 7, W, 2);
    arc(78, 117, 5, 4, 0.5, TAU - 0.5, K, 2);
    box(52, 115, 12, 4, W, 1);
    box(93, 115, 12, 4, W, 1);
    // 引き手
    line(130, 107, 142, 102, K, 5);
    line(130, 107, 141, 102, W, 2);
    // 車輪
    for (const x of [44, 112]) {
      ell(x, 130, 13, 13, wood, 2);
      ell(x, 130, 9, 9, K);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.2;
        line(x, 130, x + Math.cos(a) * 9, 130 + Math.sin(a) * 9, W, 2);
      }
      ell(x, 130, 3.5, 3.5, W, 1);
      px(x, 130, K);
    }
    line(61, 143, 95, 143, K, 2);
    line(20, 143, 27, 143, K, 2);
    line(129, 143, 136, 143, K, 2);
    // 鍋
    rr(41, 80, 28, 17, 4, (x, y) => x > 60 && th(x, y) < 0.5 || mod(x, 13) === 3 ? K : W, 2);
    box(39, 78, 32, 4, W, 2);
    box(36, 84, 5, 4, K);
    box(69, 84, 5, 4, K);
    line(43, 92, 66, 92, K, 1);
    // 丼と箸
    poly([[84, 86], [112, 86], [105, 96], [91, 96]], (x, y) => y === 90 || (y === 92 && mod(x, 4) < 2) ? K : x > 102 && th(x, y) < 0.4 ? K : W, 2);
    ell(98, 86, 14, 3, (x, y) => mod(x + y * 2, 4) === 0 ? K : W, 1);
    ell(92, 84, 3.5, 2.5, W, 1);
    px(92, 84, K);
    box(101, 82, 7, 4, K);
    line(103, 87, 118, 76, K, 3);
    line(107, 89, 121, 80, K, 3);
    line(104, 86, 117, 77, W, 1);
    line(108, 88, 120, 81, W, 1);
  });

  function noren(t) {
    for (let i = 0; i < 4; i++) {
      const x = 37 + i * 21;
      const sway = x0 => Math.sin(t * TAU * 2 + x0 * 0.09) * 2.4;
      shape(x - 3, 43, x + 23, 66, (X, y) => {
        const d = sway(x) * (y - 43) / 18;
        return X - d >= x && X - d <= x + 18 && y <= 62 + Math.sin(t * TAU * 2 + X * 0.2) * 1.6;
      }, (X, y) => {
        const u = X - sway(x) * (y - 43) / 18 - x;
        const r = Math.hypot(u - 9, y - 52);
        if (r < 3 || (r > 5 && r < 6.6)) return W;
        if (y > 58 && y < 61) return W;
        return th(X, y) < 0.8 ? K : W;
      }, 2);
    }
    box(33, 43, 90, 3, W, 1);
  }
  function lantern(x, a) {
    const dx = Math.round(a * 2);
    line(x, 42, x + dx, 51, K, 2);
    const cx = x + dx;
    box(cx - 5, 50, 11, 4, K, 1);
    ell(cx, 67, 10, 14, (X, y) => {
      if (mod(y - 56, 5) === 0) return K;
      const r = Math.hypot((X - cx + 2) / 1.0, (y - 65) * 0.8);
      return th(X, y) < clamp((r - 3) / 8) * 0.88 ? K : W;
    }, 2);
    line(cx, 62, cx, 72, K, 2);
    line(cx - 4, 67, cx + 4, 67, K, 1);
    box(cx - 5, 81, 11, 4, K, 1);
    line(cx, 85, cx + Math.round(a * 2), 91, K, 2);
  }
  // くねりながら昇る湯気
  function steam(x, y, t, ph, h) {
    for (const pass of [0, 1]) {
      for (let i = 0; i <= h; i++) {
        if (mod(i - t * 36 - ph * 18, 18) >= 13) continue;
        const X = x + Math.sin(i * 0.36 - t * TAU * 2 + ph * 7) * 3.2 * (0.4 + i / h);
        const r = i > h - 6 ? 0.6 : 1.3;
        ell(X, y - i, r + (pass ? 0 : 1.6), r + (pass ? 0 : 1.6), pass ? W : K);
      }
    }
  }

  function draw(f, t) {
    blit(scene);
    noren(t);
    steam(48, 75, t, 0.0, 26);
    steam(61, 75, t, 0.5, 22);
    steam(98, 80, t, 0.25, 20);
    lantern(23, Math.sin(t * TAU));
    lantern(132, Math.sin(t * TAU + 1.2));
    for (const [x, y, ph] of [[24, 16, 0.1], [134, 20, 0.6]]) {
      const u = mod(t + ph, 1);
      if (u < 0.3) star(x, y, 5 * Math.sin(u / 0.3 * Math.PI));
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_ramen_stall_mono;
},
function(){
const bld_beach_hut_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 48;
  const siding = (x, y) => {
    if (mod(y, 7) === 0) return K;
    if (mod(y, 7) === 6) return th(x, y) < 0.35 ? K : W;
    return (x > 108 && th(x, y) < 0.3) || hash(x, y) < 0.015 ? K : W;
  };
  // 水色の屋根は縦じまの薄い網点
  const roofBlue = (x, y) => {
    const k = mod((x - 78) * 44 / (y - 8), 7);
    if (k < 0.9) return K;
    return th(x, y) < (k > 4 ? 0.52 : 0.25) ? K : W;
  };
  const wood = (x, y) => mod(y, 3) === 0 && hash(x >> 2, y) < 0.6 || th(x, y) < 0.35 ? K : W;

  const scene = bake(() => {
    // 支柱と床
    for (const x of [34, 76, 118]) box(x, 128, 6, 12, wood, 2);
    box(30, 66, 96, 58, siding, 2);
    poly([[50, 30], [106, 30], [140, 62], [16, 62]], roofBlue, 2);
    box(46, 26, 64, 6, W, 2);
    line(48, 29, 107, 29, K, 1);
    box(14, 60, 128, 5, W, 2);
    // 受け渡し窓
    box(44, 79, 58, 33, W, 2);
    box(48, 82, 50, 27, K);
    box(48, 98, 50, 2, W);
    for (const [x, h, k] of [[53, 12, 0], [62, 9, 1], [72, 13, 2], [83, 10, 0], [91, 12, 1]]) {
      box(x - 2, 98 - h + 4, 6, h - 4, k === 2 ? tone(0.45) : W);
      box(x - 1, 98 - h, 3, 4, W);
      if (k === 1) box(x - 2, 93, 6, 2, K);
    }
    for (const x of [58, 74, 89]) {
      poly([[x - 5, 101], [x + 5, 101], [x + 3, 109], [x - 3, 109]], W);
      line(x + 2, 101, x + 5, 96, W, 1);
      box(x - 3, 104, 7, 2, tone(0.5));
    }
    box(41, 111, 64, 6, wood, 2);
    box(24, 123, 108, 7, wood, 2);
    // 階段
    box(58, 132, 34, 5, wood, 2);
    box(52, 139, 46, 5, wood, 2);
    // 浮き輪
    shape(103, 82, 135, 114, (x, y) => { const r = Math.hypot(x - 119, y - 98); return r <= 15 && r >= 6.5; }, (x, y) => {
      const a = mod(Math.atan2(y - 98, x - 119) / TAU * 4 + 0.25, 1);
      if (a < 0.5) return th(x, y) < 0.82 ? K : W;
      return Math.hypot(x - 119, y - 98) > 13 && x + y > 217 && th(x, y) < 0.4 ? K : W;
    }, 2);
    arc(119, 98, 16.5, 16.5, 0, TAU, K, 1);
    arc(119, 98, 12.5, 12.5, 3.5, 4.4, W, 1);
    // サーフボード
    shape(12, 66, 42, 140, (x, y) => {
      const v = (y - 103) / 36, xc = 25 - (y - 103) * 0.08;
      return Math.abs(v) <= 1 && Math.abs(x - xc) <= 11 * (1 - Math.abs(v) ** 2.2) ** 0.75;
    }, (x, y) => {
      const xc = 25 - (y - 103) * 0.08;
      if (Math.abs(x - xc) < 1.5) return K;
      if (y > 92 && y < 102) return th(x, y) < 0.8 ? K : W;
      if (y > 105 && y < 108) return K;
      return x > xc + 4 && th(x, y) < 0.3 ? K : W;
    }, 3);
  });

  function awning(t) {
    const flap = x => Math.sin(t * TAU * 2 + x * 0.11) * 2.2;
    shape(24, 65, 132, 84, (x, y) => {
      const k = mod(x - 27, 13);
      const scallop = Math.sqrt(Math.max(0, 1 - ((k - 6) / 7) ** 2)) * 5;
      return x >= 27 && x <= 129 && y >= 65 && y <= 74 + flap(x) + scallop;
    }, (x, y) => {
      const stripe = Math.floor((x - 27) / 13) % 2;
      if (y === Math.round(73 + flap(x))) return stripe ? K : W;
      if (stripe) return (y < 68) && th(x, y) < 0.3 ? K : W;
      return th(x, y) < 0.84 ? K : W;
    }, 2);
  }
  function flag(t) {
    line(78, 27, 78, 12, K, 4);
    line(78, 26, 78, 13, W, 1);
    const wave = x => Math.sin(t * TAU * 3 - (x - 80) * 0.25) * (x - 80) * 0.12;
    shape(80, 8, 108, 28, (x, y) => {
      const v = y - wave(x);
      return x <= 106 && v >= 13 && v <= 23 && !(x > 98 && Math.abs(v - 18) < (x - 98) * 0.55);
    }, (x, y) => {
      const v = y - wave(x);
      return v > 16 && v < 20 ? W : th(x, y) < 0.82 ? K : W;
    }, 2);
    ell(78, 12, 2.5, 2.5, W, 2);
  }
  function waves(t) {
    for (const [y0, amp, dir, fill] of [[136, 2.2, 1, 0.42], [141, 1.6, -1, 0.1]]) {
      const top = x => y0 + Math.sin(x * 0.19 - dir * t * TAU * 2) * amp;
      shape(13, y0 - 4, 143, y0 + 5, (x, y) => {
        const e = Math.min(x - 14, 142 - x);
        const side = y0 === 136 ? (x < 50 || x > 100) : true;
        return side && e >= 0 && y >= top(x) && y <= y0 + 3 + Math.min(2, e / 6);
      }, (x, y) => y - top(x) < 2 ? W : th(x, y) < fill ? K : W, 1);
    }
    for (const [x, y, ph] of [[24, 138, 0.0], [128, 137, 0.4], [46, 140, 0.7], [112, 139, 0.2]]) {
      const u = mod(t * 2 + ph, 1);
      if (u < 0.45) star(x, y, 5 * Math.sin(u / 0.45 * Math.PI));
    }
  }

  function draw(f, t) {
    blit(scene);
    awning(t);
    flag(t);
    waves(t);
    for (const [x, y, ph] of [[30, 36, 0.2], [132, 40, 0.7]]) {
      const u = mod(t + ph, 1);
      if (u < 0.3) star(x, y, 6 * Math.sin(u / 0.3 * Math.PI));
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_beach_hut_mono;
},
function(){
const bld_igloo_snow_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 48, CX = 72, BY = 128;
  // ドーム状の雪ブロック。行は緯度、列は経度で区切る
  const blocks = (x, y) => {
    const u = (x - CX) / 62, v = (BY - y) / 74;
    const lat = Math.asin(clamp(v)) / (Math.PI / 2) * 5.4;
    const row = Math.floor(lat);
    const lon = Math.asin(clamp(u / Math.sqrt(Math.max(0.02, 1 - v * v)), -1, 1)) * 3.1 + (row & 1) * 0.5;
    const fl = lat - row, fo = lon - Math.floor(lon);
    if (row < 5 && (fl < 0.11 || fo < 0.07)) return K;
    if (row >= 5 && fl < 0.11) return K;
    const light = clamp(-0.55 * u + 0.6 * v + 0.6 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    if (fl < 0.3) return light < 0.4 && th(x, y) < 0.55 ? K : W;
    return th(x, y) < clamp((0.62 - light) * 0.95) || hash(x, y) < 0.012 ? K : W;
  };
  // 半円の上部を持つアーチ
  const arch = (x, y, cx, rx, ry, base) => {
    if (y > base) return false;
    const my = base - ry + rx;
    return y >= my ? Math.abs(x - cx) <= rx : (x - cx) ** 2 + (y - my) ** 2 <= (rx + 0.3) ** 2;
  };

  const scene = bake(() => {
    shape(8, 52, 136, BY, (x, y) => ((x - CX) / 62) ** 2 + ((BY - y) / 74) ** 2 <= 1, blocks, 2);
    // 入り口のトンネル
    shape(54, 74, 120, 134, (x, y) => arch(x, y, 87, 30, 58, 134), (x, y) => {
      const a = Math.atan2(y - 106, x - 87);
      if (mod(a * 2.9 + 0.5, 1) < 0.09 && y < 106) return K;
      if (y >= 106 && mod(y - 106, 9) === 0) return K;
      return th(x, y) < (x > 100 ? 0.32 : 0.04) || hash(x, y) < 0.012 ? K : W;
    }, 3);
    // 雪原
    ell(75, 136, 66, 8, (x, y) => y > 137 && th(x, y) < (y - 137) * 0.09 + 0.08 || hash(x, y) < 0.015 ? K : W, 2);
    arc(40, 137, 12, 3, 3.4, 5.6, K, 1);
    arc(116, 140, 14, 3, 3.6, 5.4, K, 1);
    // 雪だるま
    ell(24, 130, 12, 11, ball(24, 130, 12, 11, 0, 0.55), 2);
    ell(24, 113, 9, 9, ball(24, 113, 9, 9, 0, 0.5), 2);
    box(20, 110, 2, 3, K);
    box(27, 110, 2, 3, K);
    poly([[24, 114], [33, 116], [24, 117]], tone(0.45), 1);
    box(16, 120, 17, 4, (x, y) => mod(x + y, 4) < 2 ? K : W, 1);
    box(28, 123, 4, 9, (x, y) => mod(y, 3) === 0 ? W : K, 1);
    poly([[17, 105], [31, 105], [29, 94], [19, 94]], tone(0.75), 2);
    line(15, 106, 33, 106, K, 3);
    line(21, 101, 27, 101, W, 1);
    px(24, 129, K); px(24, 134, K);
  });

  function glow(f) {
    const flick = Math.sin(f * TAU / 12) * 1.6 + Math.sin(f * TAU / 8) * 1.1;
    shape(65, 86, 110, 134, (x, y) => arch(x, y, 87, 19, 45, 133), (x, y) => {
      const r = Math.hypot((x - 87) * 1.05, (y - 122) * 0.8);
      if (r < 11 + flick) return W;
      return th(x, y) < clamp((r - 11 - flick) / 17) * 0.94 ? K : W;
    }, 3);
    // 焚き火
    line(77, 131, 97, 125, K, 4);
    line(77, 125, 97, 131, K, 4);
    line(79, 130, 95, 125, W, 1);
    const sx = Math.sin(f * TAU / 12) * 2.5;
    poly([[79, 127], [80, 119], [84, 121], [87 + sx, 107 + Math.abs(flick)], [91, 119], [95, 116], [95, 127]], W, 2);
    poly([[84, 127], [85, 122], [87 + sx * 0.5, 117], [90, 123], [90, 127]], tone(0.5), 1);
  }
  function flake(x, y, r) {
    if (r >= 4) {
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI / 3 + Math.PI / 2;
        line(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, K, 3);
      }
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI / 3 + Math.PI / 2;
        line(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, W, 1);
      }
    } else {
      poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], W, 1);
    }
  }
  const flakes = [
    [16, 0.05, 5, 1], [32, 0.62, 3, 1], [46, 0.33, 4, 1], [61, 0.85, 3, 2], [78, 0.18, 5, 1], [94, 0.55, 3, 1],
    [108, 0.02, 4, 2], [123, 0.42, 5, 1], [138, 0.76, 3, 1], [134, 0.12, 4, 1], [20, 0.5, 3, 2], [116, 0.9, 3, 1]
  ];

  function draw(f, t) {
    blit(scene);
    glow(f);
    for (let i = 0; i < 6; i++) {
      const u = mod(t * 2 + i / 6, 1);
      if (u < 0.7) box(86 + Math.sin(u * 9 + i) * 8, 106 - u * 14, 2, 2, K);
    }
    for (const [x, ph, r, k] of flakes) {
      const u = mod(ph + t * k, 1);
      const s = Math.min(1, u * 8, (1 - u) * 8);
      if (s > 0.35) flake(x + Math.sin(u * TAU * 2 + x) * 3.5, 16 + u * 124, Math.max(2, r * s));
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_igloo_snow_mono;
},
function(){
const veh_ambulance_mini_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 24;
  const panel = (x, y) => {
    if (y > 106) return th(x, y) < 0.45 ? K : W;
    if (y > 102) return th(x, y) < 0.18 ? K : W;
    return x > 130 && y > 90 && th(x, y) < 0.25 ? K : W;
  };
  const glass = (x, y) => {
    const d = mod(x + y, 34);
    return d < 4 || (d > 6 && d < 8) ? W : K;
  };

  const body = bake(() => {
    poly([[14, 55], [21, 49], [97, 49], [101, 60], [118, 62], [133, 85], [141, 90], [143, 114], [139, 118], [14, 118]], panel, 3);
    line(18, 53, 95, 53, K, 1);
    // 赤いライン
    box(16, 92, 126, 9, tone(0.82));
    line(16, 90, 141, 90, K, 2);
    line(16, 102, 141, 102, K, 2);
    path([[20, 96], [42, 96], [46, 93], [50, 99], [54, 93], [57, 96], [96, 96]], W, 1);
    // 窓
    poly([[104, 66], [117, 66], [130, 86], [104, 86]], glass, 2);
    rr(21, 59, 21, 18, 4, glass, 2);
    line(31, 59, 31, 76, K, 2);
    // ハートの紋章
    shape(52, 56, 88, 88, (x, y) => {
      const u = (x - 69) / 12.5, v = (71 - y) / 12.5;
      return (u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0;
    }, (x, y) => th(x, y) < 0.84 ? K : W, 2);
    line(61, 66, 64, 63, W, 2);
    px(60, 69, W);
    // 扉の継ぎ目
    line(97, 62, 97, 89, K, 1);
    line(97, 103, 97, 116, K, 1);
    box(100, 105, 8, 3, K);
    line(47, 103, 47, 108, K, 1);
    // 灯火とバンパー
    rr(135, 93, 7, 9, 2, W, 2);
    px(137, 95, K); px(139, 98, K);
    box(14, 93, 4, 9, tone(0.5), 1);
    rr(136, 110, 10, 9, 3, tone(0.3), 2);
    rr(11, 110, 10, 9, 3, tone(0.3), 2);
    // ミラー
    rr(134, 72, 5, 10, 2, W, 2);
    line(128, 79, 134, 79, K, 2);
    // タイヤハウス
    for (const x of [44, 114]) shape(x - 21, 97, x + 21, 118, (X, y) => (X - x) ** 2 + (y - 119) ** 2 <= 420, K);
  });

  function wheel(x, y, r, a) {
    ell(x, y, r, r, K, 1);
    for (let i = 0; i < 10; i++) {
      const b = a + i * TAU / 10;
      px(x + Math.cos(b) * (r - 3), y + Math.sin(b) * (r - 3), W);
    }
    ell(x, y, r - 6, r - 6, ball(x, y, r - 6, r - 6, 0, 0.6));
    for (let i = 0; i < 5; i++) {
      const b = a + i * TAU / 5;
      line(x, y, x + Math.cos(b) * (r - 7), y + Math.sin(b) * (r - 7), K, 2);
    }
    ell(x, y, 3, 3, W, 1);
    px(x, y, K);
  }
  function beacon(x, y, lit, f) {
    rr(x - 11, y + 5, 23, 6, 2, tone(0.4), 2);
    shape(x - 10, y - 7, x + 10, y + 4, (X, Y) => ((X - x) / 9.4) ** 2 + ((Y - y - 4) / 11) ** 2 <= 1,
      lit ? W : (X, Y) => th(X, Y) < 0.8 ? K : W, 2);
    line(x - 5, y, x - 3, y - 3, W, 2);
    if (!lit) return;
    ell(x, y + 1, 3, 3, tone(0.3));
    const grow = (f % 4) * 1.5;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.08 + i * 0.21);
      line(x + Math.cos(a) * 14, y + 3 + Math.sin(a) * 13, x + Math.cos(a) * (19 + grow), y + 3 + Math.sin(a) * (17 + grow), K, 3);
    }
  }

  function draw(f, t) {
    const dy = -Math.round(1 - Math.cos(f * TAU / 12));
    for (let i = 0; i < 4; i++) {
      const x = 14 + mod(i * 34 - t * 68, 136);
      line(x, 138, Math.min(146, x + 17), 138, K, 2);
    }
    blit(body, 0, dy);
    const lit = Math.floor(f / 4) % 2;
    beacon(38, 39 + dy, lit === 0, f);
    beacon(78, 39 + dy, lit === 1, f);
    wheel(44, 119, 17, t * TAU * 4 / 5);
    wheel(114, 119, 17, t * TAU * 4 / 5);
    for (let i = 0; i < 3; i++) {
      const u = mod(t * 2 + i / 3, 1);
      const r = 4 * (1 - u) + 1;
      if (u < 0.8) ell(19 - u * 6, 128 - u * 6 + i, r, r * 0.8, W, 1);
    }
    const u = mod(t * 2, 1);
    if (u < 0.4) star(139, 94 + dy, 7 * Math.sin(u / 0.4 * Math.PI));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_ambulance_mini_mono;
},
function(){
const veh_fire_truck_mini_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 24;
  // 赤い車体は濃い網点、上面のつやは白
  const red = (x, y) => {
    if (y < 77 && x < 98 || y < 60) return th(x, y) < 0.3 ? K : W;
    return th(x, y) < (y > 106 ? 0.9 : 0.72) ? K : W;
  };
  const glass = (x, y) => {
    const d = mod(x + y, 30);
    return d < 4 || (d > 6 && d < 8) ? W : K;
  };

  const body = bake(() => {
    box(12, 73, 86, 43, red, 3);
    poly([[99, 56], [125, 56], [139, 79], [144, 85], [144, 116], [99, 116]], red, 3);
    // 収納扉
    for (const x of [17, 40]) {
      box(x, 79, 20, 22, (X, y) => X === x || X === x + 19 || y === 79 || y === 100 ? W : th(X, y) < 0.7 ? K : W, 1);
      box(x + 6, 82, 8, 3, W, 1);
      for (let y = 89; y < 98; y += 3) line(x + 3, y, x + 16, y, K, 1);
    }
    // ホース巻き
    ell(79, 90, 15, 15, W, 2);
    ell(79, 90, 11, 11, (x, y) => {
      const r = Math.hypot(x - 79, y - 90), a = Math.atan2(y - 90, x - 79) / TAU;
      return mod(r - a * 4, 4) < 1.5 ? K : W;
    }, 2);
    ell(79, 90, 3, 3, tone(0.6), 1);
    line(86, 99, 92, 108, K, 4);
    box(90, 106, 5, 8, W, 2);
    // 白帯
    box(12, 106, 133, 5, W, 1);
    // 運転席
    poly([[105, 61], [122, 61], [135, 82], [105, 82]], glass, 2);
    line(119, 61, 119, 82, K, 2);
    line(101, 60, 101, 104, K, 1);
    box(105, 87, 9, 3, W, 1);
    ell(123, 94, 6, 6, W, 2);
    poly([[123, 89], [126, 94], [123, 99], [120, 94]], tone(0.6), 1);
    // 前面
    rr(136, 90, 8, 9, 2, W, 2);
    px(138, 92, K); px(141, 95, K);
    for (let y = 101; y < 106; y += 2) line(133, y, 143, y, W, 1);
    rr(132, 112, 13, 8, 2, W, 2);
    line(134, 116, 142, 116, K, 1);
    box(11, 108, 5, 10, tone(0.3), 2);
    for (const x of [32, 63, 119]) shape(x - 19, 99, x + 19, 118, (X, y) => (X - x) ** 2 + (y - 120) ** 2 <= 330, K);
    // はしごの台
    rr(20, 62, 26, 12, 3, tone(0.45), 2);
    box(84, 58, 7, 16, tone(0.45), 2);
  });

  function ladder(x0, y0, x1, y1, gap) {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 9);
    for (let i = 1; i < n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      cap(x, y, x, y + gap, 1.2, 1.2, W, 2);
    }
    cap(x0, y0, x1, y1, 1.8, 1.8, W, 2);
    cap(x0, y0 + gap, x1, y1 + gap, 1.8, 1.8, W, 2);
  }
  function wheel(x, y, r, a) {
    ell(x, y, r, r, K, 1);
    for (let i = 0; i < 10; i++) {
      const b = a + i * TAU / 10;
      px(x + Math.cos(b) * (r - 2.5), y + Math.sin(b) * (r - 2.5), W);
    }
    ell(x, y, r - 5, r - 5, ball(x, y, r - 5, r - 5, 0, 0.65));
    for (let i = 0; i < 5; i++) {
      const b = a + i * TAU / 5;
      ell(x + Math.cos(b) * (r - 8), y + Math.sin(b) * (r - 8), 1.6, 1.6, K);
    }
    ell(x, y, 2.5, 2.5, W, 1);
  }
  function beacon(x, y, lit, dir, f) {
    box(x - 7, y + 7, 15, 4, W, 2);
    rr(x - 6, y - 4, 13, 12, 5, lit ? W : (X, Y) => th(X, Y) < 0.82 ? K : W, 2);
    line(x - 3, y, x - 2, y - 2, W, 2);
    if (!lit) return;
    ell(x, y + 2, 2.5, 2.5, tone(0.4));
    const grow = f % 4;
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + dir * i * 0.62;
      line(x + Math.cos(a) * 11, y + 2 + Math.sin(a) * 11, x + Math.cos(a) * (16 + grow), y + 2 + Math.sin(a) * (16 + grow), K, 3);
    }
  }

  function draw(f, t) {
    const dy = -Math.round(1 - Math.cos(f * TAU / 12));
    for (let i = 0; i < 4; i++) {
      const x = 14 + mod(i * 34 - t * 68, 136);
      line(x, 138, Math.min(146, x + 17), 138, K, 2);
    }
    blit(body, 0, dy);
    const ext = Math.round(6 * (1 - Math.cos(t * TAU)) / 2);
    ladder(14, 58 + dy, 84, 45 + dy, 9);
    ladder(36 + ext, 49 + dy - Math.round(ext * 0.19), 90 + ext, 39 + dy - Math.round(ext * 0.19), 7);
    ell(33, 64 + dy, 4, 4, W, 2);
    const lit = Math.floor(f / 4) % 2;
    beacon(106, 45 + dy, lit === 0, -1, f);
    beacon(122, 45 + dy, lit === 1, 1, f);
    wheel(32, 120, 15, t * TAU * 4 / 5);
    wheel(63, 120, 15, t * TAU * 4 / 5);
    wheel(119, 120, 15, t * TAU * 4 / 5);
    const u = mod(t * 2 + 0.3, 1);
    if (u < 0.4) star(127, 64 + dy, 6 * Math.sin(u / 0.4 * Math.PI));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_fire_truck_mini_mono;
},
function(){
const veh_police_car_mini_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 24;
  // 白黒ツートン: 上は白、下は黒に光の筋
  const twoTone = (x, y) => {
    if (y >= 93) {
      if (y === 96) return mod(x, 29) < 22 ? W : K;
      return y > 108 && th(x, y) < 0.2 ? W : K;
    }
    return y > 87 && th(x, y) < 0.2 ? K : W;
  };
  const glass = (x, y) => {
    const d = mod(x - y, 31);
    return d < 4 || (d > 6 && d < 8) ? W : th(x, y) < 0.85 ? K : W;
  };

  const body = bake(() => {
    poly([[14, 89], [19, 83], [38, 80], [53, 61], [61, 56], [97, 56], [107, 61], [120, 80], [137, 85], [143, 94], [143, 111], [138, 117], [17, 117], [13, 108]], twoTone, 3);
    poly([[57, 65], [63, 61], [76, 61], [76, 80], [45, 80]], glass, 2);
    poly([[81, 61], [96, 61], [103, 65], [113, 80], [81, 80]], glass, 2);
    line(78, 58, 78, 92, K, 2);
    line(78, 95, 78, 114, W, 1);
    line(42, 85, 42, 92, K, 1);
    line(42, 95, 45, 104, W, 1);
    line(116, 84, 116, 92, K, 1);
    line(116, 95, 114, 105, W, 1);
    box(66, 85, 8, 3, K);
    box(84, 85, 8, 3, K);
    // 星の紋章
    const star5 = [];
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, q = i % 2 ? 5 : 11;
      star5.push([96 + Math.sin(a) * q, 103 - Math.cos(a) * q]);
    }
    poly(star5, W, 1);
    ell(96, 103, 2.5, 2.5, tone(0.5), 1);
    // ミラーと灯火
    rr(114, 73, 10, 7, 2, W, 2);
    rr(135, 91, 8, 7, 2, W, 2);
    px(137, 93, K); px(140, 95, K);
    box(15, 90, 5, 8, tone(0.6), 1);
    rr(134, 109, 11, 9, 3, W, 2);
    rr(12, 108, 11, 9, 3, W, 2);
    line(136, 114, 142, 114, K, 1);
    line(14, 113, 20, 113, K, 1);
    for (const x of [42, 117]) shape(x - 20, 96, x + 20, 117, (X, y) => (X - x) ** 2 + (y - 118) ** 2 <= 390, W);
    for (const x of [42, 117]) shape(x - 18, 98, x + 18, 117, (X, y) => (X - x) ** 2 + (y - 118) ** 2 <= 320, K);
  });

  function wheel(x, y, r, a) {
    ell(x, y, r, r, K, 1);
    for (let i = 0; i < 10; i++) {
      const b = a + i * TAU / 10;
      px(x + Math.cos(b) * (r - 2.5), y + Math.sin(b) * (r - 2.5), W);
    }
    ell(x, y, r - 5, r - 5, ball(x, y, r - 5, r - 5, 0, 0.55));
    for (let i = 0; i < 5; i++) {
      const b = a + i * TAU / 5;
      line(x, y, x + Math.cos(b) * (r - 6), y + Math.sin(b) * (r - 6), K, 3);
    }
    ell(x, y, 3, 3, W, 1);
    px(x, y, K);
  }
  // くるくる回る赤色灯: 光の向きと反射が左右に巡る
  function beacon(x, y, f) {
    const a = f * TAU / 12;
    const c = Math.cos(a), s = Math.sin(a);
    rr(x - 16, y + 7, 33, 6, 2, W, 2);
    line(x - 13, y + 10, x + 13, y + 10, K, 1);
    shape(x - 13, y - 9, x + 13, y + 6, (X, Y) => ((X - x) / 12.4) ** 2 + ((Y - y - 6) / 15) ** 2 <= 1, (X, Y) => {
      const d = Math.abs(X - x - c * 8);
      if (s > -0.3 && d < 3.2) return W;
      if (d < 5.5 && s > -0.3) return th(X, Y) < 0.4 ? K : W;
      return th(X, Y) < 0.82 ? K : W;
    }, 2);
    for (const side of [-1, 1]) {
      const power = clamp(0.35 + side * c * 0.8);
      if (power < 0.2) continue;
      for (const k of [-0.5, 0, 0.5]) {
        const len = 11 * power + (k === 0 ? 5 : 0);
        const x0 = x + side * 17, y0 = y + k * 8;
        line(x0, y0, x0 + side * len, y0 + k * len, K, 3);
      }
    }
    if (s > 0.8) star(x + Math.round(c * 8), y - 1, 6);
  }

  function draw(f, t) {
    const dy = -Math.round(1 - Math.cos(f * TAU / 8));
    for (let i = 0; i < 4; i++) {
      const x = 12 + mod(i * 34 - t * 136, 136);
      line(x, 137, Math.min(146, x + 20), 137, K, 2);
    }
    blit(body, 0, dy);
    beacon(79, 43 + dy, f);
    wheel(42, 118, 16, t * TAU * 8 / 5);
    wheel(117, 118, 16, t * TAU * 8 / 5);
    for (const [y, ph, len] of [[58, 0.0, 22], [68, 0.55, 28], [76, 0.3, 16]]) {
      const u = mod(ph + t * 2, 1);
      const x = 34 - u * 24;
      line(Math.max(10, x), y, Math.max(12, x + len * (1 - u * 0.6)), y, K, 2);
    }
    const u = mod(t * 2 + 0.5, 1);
    if (u < 0.4) star(135, 92 + dy, 7 * Math.sin(u / 0.4 * Math.PI));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_police_car_mini_mono;
},
function(){
const veh_yellow_school_bus_mono = (() => {
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mod = (a, b) => ((a % b) + b) % b;
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => th(x, y) < d ? K : W;
  const ramp = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => th(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return th(x, y) < hi - (hi - lo) * l * 1.25 ? K : W;
  };
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // test を満たす面を塗り、外側に太さ ol の黒い輪郭を付ける
  function shape(x0, y0, x1, y1, test, paint, ol = 0) {
    x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
    x1 = Math.min(S - 2, Math.ceil(x1)); y1 = Math.min(S - 2, Math.ceil(y1));
    const idx = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
      }
    }
    if (ol) {
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -ol; b <= ol; b++) {
          for (let a = -ol; a <= ol; a++) {
            if (a * a + b * b > ol * ol + 0.5) continue;
            const X = x + a, Y = y + b;
            if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
          }
        }
      }
    }
    const isFn = typeof paint === "function";
    for (const i of idx) {
      const c = isFn ? paint(i % S, (i / S) | 0) : paint;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function poly(p, paint, ol) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => inPoly(p, x + 0.02, y + 0.03), paint, ol);
  }
  function box(x, y, w, h, paint, ol) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, () => true, paint, ol);
  }
  function ell(cx, cy, rx, ry, paint, ol) {
    if (rx < 0.5 || ry < 0.5) return;
    const a = rx + 0.3, b = ry + 0.3;
    shape(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, paint, ol);
  }
  function rr(x, y, w, h, r, paint, ol) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (X, Y) => {
      const dx = Math.max(x + r - X, 0, X - (x1 - r)), dy = Math.max(y + r - Y, 0, Y - (y1 - r));
      return dx * dx + dy * dy <= r * r + 0.6;
    }, paint, ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.2;
    }, paint, ol);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) px(x - o + a, y - o + b, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 黒ふち付きの白い十字きらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (Math.abs(i) <= r || j === 0) { px(x + i, y + j, K); px(x + j, y + i, K); }
      }
    }
    if (r > 3) box(x - 2, y - 2, 5, 5, K);
    for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
    if (r > 3) box(x - 1, y - 1, 3, 3, W);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const layer = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return layer;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.i.length; k++) {
      const i = layer.i[k];
      px((i % S) + dx, ((i / S) | 0) + dy, layer.c[k]);
    }
  }

  const P = 24;
  // 黄色の車体は淡い点描
  const yellow = (x, y) => {
    if (y < 50) return W;
    if (y > 106) return th(x, y) < 0.5 ? K : W;
    return (x & 3) === 1 && (y & 3) === 1 || (x & 3) === 3 && (y & 3) === 3 ? K : W;
  };
  const glass = (x, y) => {
    const d = mod(x + y, 26);
    return d < 3 ? W : th(x, y) < 0.82 ? K : W;
  };

  const body = bake(() => {
    rr(122, 74, 23, 42, 9, yellow, 3);
    rr(12, 40, 118, 76, 14, yellow, 3);
    line(20, 50, 122, 50, K, 1);
    // 黒いサイドライン
    box(12, 86, 133, 5, K);
    box(12, 97, 133, 4, K);
    line(14, 88, 143, 88, W, 1);
    // 乗降扉
    box(101, 54, 16, 60, yellow, 2);
    box(103, 57, 12, 36, glass, 1);
    line(109, 55, 109, 112, K, 2);
    line(103, 100, 107, 100, K, 2);
    line(111, 100, 115, 100, K, 2);
    // 運転席の前窓
    poly([[120, 56], [125, 57], [129, 62], [129, 80], [120, 80]], glass, 2);
    // 灯火・バンパー
    rr(137, 92, 7, 9, 3, W, 2);
    px(139, 94, K); px(141, 97, K);
    for (let y = 104; y < 110; y += 2) line(134, y, 143, y, K, 1);
    box(14, 92, 5, 7, tone(0.65), 1);
    rr(133, 110, 12, 8, 2, tone(0.75), 2);
    rr(11, 109, 11, 9, 2, tone(0.75), 2);
    // ミラー
    path([[139, 75], [141, 66]], K, 3);
    rr(138, 58, 7, 11, 3, tone(0.3), 2);
    for (const x of [38, 110]) shape(x - 21, 95, x + 21, 117, (X, y) => (X - x) ** 2 + (y - 119) ** 2 <= 400, K);
  });

  // 窓の中の子ども（髪型違い）
  function child(cx, y, style) {
    ell(cx, y + 9, 5.5, 5.5, W, 1);
    if (style === 0) shape(cx - 7, y + 1, cx + 7, y + 8, (X, Y) => ((X - cx) / 6.4) ** 2 + ((Y - y - 8) / 6) ** 2 <= 1, tone(0.55), 1);
    else if (style === 1) {
      ell(cx - 6, y + 10, 2, 3, tone(0.3), 1);
      ell(cx + 6, y + 10, 2, 3, tone(0.3), 1);
      box(cx - 4, y + 3, 9, 3, W, 1);
    } else if (style === 2) {
      rr(cx - 6, y + 2, 13, 5, 2, W, 1);
      line(cx - 5, y + 6, cx + 8, y + 6, K, 1);
    } else poly([[cx - 6, y + 7], [cx - 3, y + 2], [cx + 1, y + 5], [cx + 3, y + 1], [cx + 6, y + 7]], tone(0.25), 1);
    px(cx - 2, y + 9, K); px(cx - 2, y + 10, K);
    px(cx + 3, y + 9, K); px(cx + 3, y + 10, K);
    line(cx - 1, y + 12, cx + 2, y + 12, K, 1);
    rr(cx - 6, y + 17, 13, 7, 3, W, 1);
  }
  function wheel(x, y, r, a) {
    ell(x, y, r, r, K, 1);
    for (let i = 0; i < 10; i++) {
      const b = a + i * TAU / 10;
      px(x + Math.cos(b) * (r - 3), y + Math.sin(b) * (r - 3), W);
    }
    ell(x, y, r - 6, r - 6, ball(x, y, r - 6, r - 6, 0, 0.6));
    for (let i = 0; i < 5; i++) {
      const b = a + i * TAU / 5;
      line(x, y, x + Math.cos(b) * (r - 7), y + Math.sin(b) * (r - 7), K, 2);
    }
    ell(x, y, 3, 3, W, 1);
    px(x, y, K);
  }
  function lamp(x, y, lit) {
    rr(x - 6, y - 4, 13, 9, 4, lit ? W : (X, Y) => th(X, Y) < 0.8 ? K : W, 2);
    if (lit) {
      ell(x, y, 2, 2, tone(0.4));
      line(x, y - 8, x, y - 11, K, 2);
      line(x - 8, y - 6, x - 10, y - 9, K, 2);
      line(x + 8, y - 6, x + 10, y - 9, K, 2);
    }
  }

  function draw(f, t) {
    const dy = -Math.round(1 - Math.cos(f * TAU / 12));
    for (let i = 0; i < 4; i++) {
      const x = 14 + mod(i * 34 - t * 68, 136);
      line(x, 138, Math.min(146, x + 17), 138, K, 2);
    }
    const lit = Math.floor(f / 6) % 2;
    lamp(26, 37 + dy, lit === 0);
    lamp(112, 37 + dy, lit === 1);
    rr(52, 34 + dy, 34, 8, 3, W, 2);
    line(56, 37 + dy, 82, 37 + dy, K, 1);
    blit(body, 0, dy);
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 20;
      box(x, 55 + dy, 17, 26, glass, 2);
      const hop = Math.round(1 - Math.cos((f + i * 3) * TAU / 12)) - 1;
      child(x + 8, 55 + dy + hop, i);
      box(x, 81 + dy, 17, 2, W, 1);
    }
    wheel(38, 119, 17, t * TAU * 4 / 5);
    wheel(110, 119, 17, t * TAU * 4 / 5);
    for (let i = 0; i < 3; i++) {
      const u = mod(t * 2 + i / 3, 1);
      const r = 4 * (1 - u) + 1;
      if (u < 0.8) ell(18 - u * 5, 127 - u * 7 + i, r, r * 0.8, W, 1);
    }
    for (const [x, y, ph] of [[138, 40, 0.1], [97, 26, 0.6]]) {
      const u = mod(t + ph, 1);
      if (u < 0.35) star(x, y, 6 * Math.sin(u / 0.35 * Math.PI));
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === K ? 0xff1a1010 : g[i] === W ? 0xfffbffff : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_yellow_school_bus_mono;
}
]);
