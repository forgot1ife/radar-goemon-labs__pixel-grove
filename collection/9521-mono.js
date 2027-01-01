window.pixelBatch("9521-mono",[
function(){
const fx_level_up_pillar_mono = (() => {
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

  const P = 24, CX = 78, CY = 124, TOP = 14;
  const halfAt = (y, f) => 26 + 9 * clamp((y - TOP) / (CY - TOP)) ** 4 + Math.sin(y * 0.19 + f * TAU / 12) * 1.3;

  function circleBase(f) {
    ell(CX, CY, 62, 17, W, 2);
    ell(CX, CY, 57, 15, tone(0.62), 1);
    ell(CX, CY, 49, 12, W, 1);
    ell(CX, CY, 42, 9.5, tone(0.3), 1);
    for (let i = 0; i < 18; i++) {
      const a = (i + f / P * 3) * TAU / 18;
      const x = Math.round(CX + Math.cos(a) * 53), y = Math.round(CY + Math.sin(a) * 13.5);
      box(x - 1, y - 1, 3, 3, W);
      if (i % 3 === 0) px(x, y, K);
    }
  }
  function pillar(f) {
    shape(CX - 38, TOP, CX + 38, CY + 9, (x, y) => {
      const half = halfAt(y, f), dx = Math.abs(x - CX);
      if (dx > half) return false;
      if (y > CY && (dx / half) ** 2 + ((y - CY) / 8) ** 2 > 1) return false;
      return y > TOP + 20 || th(x, y) < (y - TOP) / 20;
    }, (x, y) => {
      const u = Math.abs(x - CX) / halfAt(y, f);
      const flow = mod(y + f * 4 + Math.floor(hash(x, 7) * 24), 24);
      if (u > 0.86) return th(x, y) < 0.55 ? K : W;
      if (u > 0.66) return mod(x, 3) === 0 && flow < 17 ? K : W;
      if (u > 0.4) return mod(x, 4) === 0 && flow < 10 ? K : W;
      if (u > 0.14) return mod(x, 7) === 2 && flow < 4 ? K : W;
      return W;
    });
    for (let y = TOP + 8; y <= CY; y++) {
      if (y < TOP + 24 && mod(y + f * 2, 6) > 2) continue;
      const half = halfAt(y, f);
      for (const s of [-1, 1]) { px(CX + s * (half + 1), y, K); px(CX + s * (half + 2), y, K); }
    }
  }
  function chevron(y, s) {
    if (s < 0.3) return;
    const w = 17 * s;
    poly([[CX, y - 10 * s], [CX + w, y + 3 * s], [CX + w, y + 10 * s], [CX, y - 1 * s], [CX - w, y + 10 * s], [CX - w, y + 3 * s]],
      ramp(CX - w, y, CX + w, y + 8, 0.12, 0.7), 2);
  }
  const motes = [
    [22, 0.0, 6, 1], [35, 0.55, 4, 2], [44, 0.22, 5, 1], [56, 0.78, 3, 2], [66, 0.4, 4, 1],
    [91, 0.9, 4, 1], [101, 0.12, 3, 2], [112, 0.65, 5, 1], [124, 0.3, 4, 2], [134, 0.82, 6, 1]
  ];

  function draw(f, t) {
    circleBase(f);
    pillar(f);
    for (let i = 0; i < 3; i++) {
      const u = mod(t + i / 3, 1);
      chevron(Math.round(108 - u * 72), Math.min(1, u * 5, (1 - u) * 2.6));
    }
    arc(CX, CY, 62, 17, 0.02, Math.PI - 0.02, K, 3);
    arc(CX, CY, 59, 15.5, 0.05, Math.PI - 0.05, W, 2);
    arc(CX, CY, 56, 14, 0.08, Math.PI - 0.08, K, 1);
    arc(CX, CY, 37, 10, 0.1, Math.PI - 0.1, K, 2);
    for (let i = 0; i < 7; i++) {
      const x = CX - 30 + i * 10, h = 5 + Math.round(4 * Math.sin(t * TAU * 2 + i * 1.9));
      poly([[x - 4, CY + 7], [x, CY - h], [x + 4, CY + 7]], W, 1);
    }
    for (const [x, ph, r, k] of motes) {
      const u = mod(ph + t * k, 1);
      const y = 120 - u * 100;
      const s = Math.min(1, u * 4, (1 - u) * 3);
      if (r > 3) star(x, y, r * s);
      else if (s > 0.3) poly([[x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]], W, 1);
      line(x, y + r + 4, x, y + r + 4 + 7 * s, K, 1);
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
return fx_level_up_pillar_mono;
},
function(){
const fx_confetti_party_mono = (() => {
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
  const bits = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      const n = r * 6 + c;
      bits.push({
        x: 22 + c * 22.4 + (hash(n, 1) - 0.5) * 7,
        ph: (r + (c * 2 % 6) / 6 + hash(n, 2) * 0.12) / 5,
        kind: [0, 1, 0, 2, 0, 3, 1, 0, 4, 2][(c * 3 + r * 7) % 10],
        tex: (c + r * 2) % 5,
        a: hash(n, 3) * TAU,
        spin: (n % 2 ? 1 : -1) * (1 + (n % 3 === 0 ? 1 : 0))
      });
    }
  }
  const textures = [
    W,
    K,
    tone(0.5),
    (x, y) => mod(x + y, 4) < 2 ? K : W,
    (x, y) => (x & 3) === 1 && (y & 3) === 1 || (x & 3) === 3 && (y & 3) === 3 ? K : W
  ];

  function paper(x, y, a, hw, hh, tex) {
    const c = Math.cos(a), s = Math.sin(a);
    const q = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    poly([q(-hw, -hh), q(hw, -hh), q(hw, hh), q(-hw, hh)], textures[tex], 2);
    if (hh > 2.5) {
      const p0 = q(-hw + 2, -hh + 1.6), p1 = q(hw - 3, -hh + 1.6);
      line(p0[0], p0[1], p1[0], p1[1], W, 1);
    }
  }
  function fiveStar(x, y, a, r, tex) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const b = a + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r;
      p.push([x + Math.sin(b) * q, y - Math.cos(b) * q]);
    }
    poly(p, tex === 1 ? tone(0.75) : tex === 0 || tex === 4 ? W : tone(0.25), 2);
    px(x - 2, y - 2, W); px(x - 1, y - 2, W);
  }
  function ribbon(x, y, ph, len, tex) {
    const p = [];
    for (let k = 0; k <= len; k += 2) p.push([x + Math.sin(k * 0.42 + ph) * 4.5, y - len / 2 + k]);
    path(p, K, 6);
    path(p, W, 3);
    if (tex % 2) for (let k = 1; k < p.length; k += 2) box(p[k][0] - 1, p[k][1] - 1, 3, 2, K);
  }

  function draw(f, t) {
    for (const b of bits) {
      const u = mod(b.ph + t, 1);
      const y = 20 + u * 114;
      const x = b.x + Math.sin(t * TAU * 2 + b.a) * 3.5;
      const s = clamp(Math.min(u * 9, (1 - u) * 9), 0.3, 1);
      const a = b.a + t * TAU * b.spin;
      const flip = Math.abs(Math.cos(t * TAU * 3 + b.a * 2));
      if (b.kind === 0) paper(x, y, a, 7.5 * s, (1.6 + 3.4 * flip) * s, b.tex);
      else if (b.kind === 1) fiveStar(x, y, a, 9 * s, b.tex);
      else if (b.kind === 2) ribbon(x, y, t * TAU * 3 + b.a, Math.round(20 * s), b.tex);
      else if (b.kind === 3) {
        ell(x, y, 5 * s, (1.5 + 3.5 * flip) * s, textures[b.tex], 2);
        px(x - 2, y - 1, W);
      } else {
        const p = [0, 1, 2].map(i => [x + Math.cos(a + i * TAU / 3) * 7.5 * s, y + Math.sin(a + i * TAU / 3) * 7.5 * s * (0.4 + 0.6 * flip)]);
        poly(p, textures[b.tex], 2);
      }
    }
    for (let i = 0; i < 12; i++) {
      const u = mod(t * 2 + hash(i, 9), 1);
      const x = 16 + mod(i * 47, 124), y = 18 + mod(i * 31, 120);
      if (u < 0.45) star(x, y, 5 * Math.sin(u / 0.45 * Math.PI));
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
return fx_confetti_party_mono;
},
function(){
const fx_dark_aura_mono = (() => {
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

  const P = 24, BASE = 130;
  // [根元x, 高さ, 半幅, 位相, 傾き]
  const tongues = [
    [78, 114, 27, 0.0, 2], [55, 88, 18, 2.1, -9], [101, 95, 18, 4.2, 9],
    [36, 62, 13, 1.1, -11], [121, 67, 13, 3.4, 12], [66, 68, 17, 5.0, -3], [92, 66, 17, 0.8, 4]
  ];

  // 炎の内側ほど大きい値を持つ地図。足元の楕円は毎コマ同じなので一度だけ計算する
  const pool = Float64Array.from({ length: N }, (_, i) =>
    9 * (1 - ((i % S - 78) / 53) ** 2 - ((((i / S) | 0) - BASE) / 11) ** 2));
  const depth = new Float64Array(N);
  const lag = Uint8Array.from({ length: S }, (_, x) => Math.floor(hash(x >> 1, 3) * 24));

  function flames(f) {
    const w = f * TAU / P;
    depth.set(pool);
    for (const [bx, h0, hw, ph, lean] of tongues) {
      const h = h0 * (1 + 0.07 * Math.sin(w * 2 + ph));
      for (let y = 8; y <= 142; y++) {
        const v = (BASE - y) / h;
        if (v < -0.08 || v >= 1) continue;
        const q = Math.max(0, v);
        const xc = bx + lean * q + Math.sin(q * 6 - w + ph) * 7 * q;
        const half = hw * (1 - q) ** 0.8 * (0.86 + 0.14 * Math.sin(q * 11 - w * 2 + ph)) * (v < 0 ? 1 + v * 6 : 1);
        for (let x = Math.ceil(xc - half); x <= xc + half; x++) {
          const i = y * S + x, e = half - Math.abs(x - xc);
          if (e > depth[i]) depth[i] = e;
        }
      }
    }
  }
  function ember(x, y, r) {
    if (r < 1.5) return;
    poly([[x, y - r - 1], [x + r, y], [x, y + r + 1], [x - r, y]], W, 2);
    px(x, y, K);
  }

  function draw(f, t) {
    arc(78, 134, 62, 10, 0, TAU, K, 3);
    for (let i = 0; i < 26; i++) {
      const a = (i + t * 3) * TAU / 26;
      px(78 + Math.cos(a) * 62, 134 + Math.sin(a) * 10, W);
    }
    flames(f);
    shape(12, 8, 144, 142, (x, y) => depth[y * S + x] > 0, (x, y) => {
      const e = depth[y * S + x];
      if (e < 1.6) return K;
      if (e < 3.4) return W;
      if (e < 5.2) return K;
      if (e < 8.6) return th(x, y) < 0.68 ? K : W;
      if (e >= 10 && e < 13) return K;
      if (e >= 13 && e < 16) return th(x, y) < 0.84 ? K : W;
      const rise = (y + f * 3 + lag[x]) % 24;
      if (e < 10) return rise < 17 ? W : K;
      return rise < 3 && (x & 3) === 0 ? W : K;
    }, 2);
    // 中心の闇の渦
    for (let k = 0; k < 2; k++) {
      const p = [];
      for (let i = 0; i <= 18; i++) {
        const a = i * 0.34 + t * TAU + k * Math.PI, r = 2 + i * 0.85;
        p.push([78 + Math.cos(a) * r, 108 + Math.sin(a) * r * 0.62]);
      }
      path(p, W, 2);
    }
    ell(78, 108, 4, 3, W);
    ell(78, 108, 1.5, 1.5, K);
    for (let i = 0; i < 16; i++) {
      const u = mod(hash(i, 1) + t, 1);
      const x = 22 + mod(i * 43, 114) + Math.sin(t * TAU * 2 + i) * 4;
      const y = 126 - u * (70 + hash(i, 2) * 46);
      ember(x, y, (i % 3 ? 3 : 5) * Math.min(1, u * 4, (1 - u) * 2));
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
return fx_dark_aura_mono;
},
function(){
const fx_holy_ray_mono = (() => {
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

  // 上が細く下が広い光の筋。下端は網点で消える
  function beam(tx, tw, bx, bw, f, ph) {
    const edge = (y, s) => {
      const v = (y - 14) / 118;
      return tx + (bx - tx) * v + s * (tw + (bw - tw) * v);
    };
    shape(Math.min(tx - tw, bx - bw), 14, Math.max(tx + tw, bx + bw), 132,
      (x, y) => x >= edge(y, -1) && x <= edge(y, 1) && (y < 112 || th(x, y) > (y - 112) / 22),
      (x, y) => {
        const l = edge(y, -1), u = (x - l) / (edge(y, 1) - l);
        const flow = mod(y - f * 2 + Math.floor(u * 9) * 7 + ph, 16);
        if (u > 0.78) return th(x, y) < 0.32 ? K : W;
        if (Math.floor(u * 9) % 3 === 1 && flow < 7) return mod(x + y, 2) ? K : W;
        return W;
      });
    for (let y = 14; y < 126; y++) {
      if (mod(y - f * 2 + ph, 12) < (y > 104 ? 4 : 9)) {
        px(edge(y, -1) - 1, y, K);
        px(edge(y, 1) + 1, y, K);
      }
    }
  }
  function feather(cx, cy, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang), h = len / 2;
    const local = (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / h;
      return [u, -(x - cx) * s + (y - cy) * c - 4.5 * u * u + 1.5];
    };
    const vane = u => u < -0.55 || u > 1 ? 0 : wid * Math.sin(Math.PI * ((u + 0.55) / 1.55) ** 0.68);
    shape(cx - h - 4, cy - h - 4, cx + h + 4, cy + h + 4, (x, y) => {
      const [u, v] = local(x, y);
      if (u < -1 || u > 1) return false;
      if (Math.abs(v) <= 0.8 && u < 0) return true;
      const w = vane(u) * (v < 0 ? 1 : 0.7);
      const k = u * h + Math.abs(v) * 1.1;
      if (w > 3 && Math.abs(v) > w * 0.45 && (v < 0 ? Math.abs(k - h * 0.28) < 1.1 : Math.abs(k + h * 0.02) < 1.1)) return false;
      return Math.abs(v) <= w;
    }, (x, y) => {
      const [u, v] = local(x, y);
      if (Math.abs(v) < 0.6 && u < 0.78) return K;
      if (mod(u * h - Math.abs(v) * 1.25, 4) < 1 && Math.abs(v) > 2.2 && u < 0.7) return K;
      return v > 2.4 && th(x, y) < 0.3 ? K : W;
    }, 2);
  }
  function flare(x, y, r, spin) {
    const p = [];
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + spin;
      const q = i % 4 === 0 ? r : i % 2 === 0 ? r * 0.5 : r * 0.2;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    poly(p, W, 2);
    ell(x, y, r * 0.22, r * 0.22, tone(0.3), 1);
    ell(x, y, r * 0.1, r * 0.1, W);
  }
  const falling = [
    [30, 0.05, 27, 0.0], [60, 0.55, 23, 2.0], [102, 0.3, 26, 4.0],
    [126, 0.72, 24, 1.0], [44, 0.82, 20, 3.0], [88, 0.92, 29, 5.0]
  ];

  function draw(f, t) {
    beam(56, 5, 30, 14, f, 3);
    beam(100, 5, 126, 14, f, 9);
    beam(78, 11, 78, 29, f, 0);
    arc(78, 134, 58, 9, 0, TAU, K, 3);
    arc(78, 134, 58, 9, 0, TAU, W, 1);
    arc(78, 134, 40, 6, 0, TAU, K, 1);
    for (let i = 0; i < 12; i++) {
      const a = (i + t * 4) * TAU / 12;
      star(78 + Math.cos(a) * 49, 134 + Math.sin(a) * 7.5, 2);
    }
    const pulse = Math.sin(t * TAU * 2);
    for (let i = 0; i < 28; i++) {
      if (i % 2) continue;
      const a = (i + t * 4) * TAU / 28;
      line(78 + Math.cos(a) * 24, 36 + Math.sin(a) * 20, 78 + Math.cos(a + 0.12) * 24, 36 + Math.sin(a + 0.12) * 20, K, 2);
    }
    flare(78, 36, 25 + 4 * pulse, -Math.PI / 2);
    for (const [x, ph, len, a] of falling) {
      const u = mod(ph + t, 1);
      const s = clamp(Math.min(u * 7, (1 - u) * 7), 0.25, 1);
      const sway = Math.sin(t * TAU * 2 + a);
      feather(x + sway * 7, 30 + u * 90, (x > 78 ? -2.25 : -0.9) + sway * 0.45, (len + 9) * s, 7.2 * s);
    }
    const flashes = [[22, 34, 0.0], [130, 30, 0.35], [52, 70, 0.6], [112, 62, 0.15], [24, 108, 0.75], [134, 104, 0.5], [78, 96, 0.88]];
    for (const [x, y, ph] of flashes) {
      const u = mod(t * 2 + ph, 1);
      if (u < 0.55) star(x, y, 8 * Math.sin(u / 0.55 * Math.PI));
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
return fx_holy_ray_mono;
},
function(){
const fx_smoke_poof_mono = (() => {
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

  const P = 24, CX = 78, CY = 80;

  function puff(x, y, r, curl) {
    if (r < 2) return;
    ell(x, y, r, r * 0.93, ball(x, y, r, r, 0.0, 0.62), 2);
    if (r > 7) {
      arc(x - r * 0.08, y - r * 0.05, r * 0.6, r * 0.55, curl, curl + 1.7, K, 1);
      arc(x - r * 0.12, y - r * 0.12, r * 0.62, r * 0.58, 3.5, 4.5, W, 2);
    }
  }
  function sparkleStar(x, y, r, a) {
    if (r < 3) return;
    const p = [];
    for (let i = 0; i < 8; i++) {
      const b = a + i * Math.PI / 4, q = i % 2 ? r * 0.34 : r;
      p.push([x + Math.cos(b) * q, y + Math.sin(b) * q]);
    }
    poly(p, W, 2);
    px(x, y, K);
  }

  function draw(f) {
    const p = mod(f + 9, P) / P;
    const ease = 1 - (1 - p) * (1 - p);
    const grow = Math.min(1, 0.45 + p * 4);
    const fade = 1 - p * p * 0.72;
    const outer = [];
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 - 1.4 + p * 0.25;
      const d = 12 + (i % 2 ? 36 : 32) * ease;
      outer.push([CX + Math.cos(a) * d * 1.08, CY + Math.sin(a) * d * 0.94, (i % 3 === 0 ? 20 : i % 3 === 1 ? 17 : 14) * grow * fade, a]);
    }
    outer.sort((m, n) => m[1] - n[1]);
    if (p < 0.5) {
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12 + 0.26;
        const r0 = 46 + p * 36, r1 = r0 + 12 * (1 - p * 1.6);
        line(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0 * 0.94, CX + Math.cos(a) * r1, CY + Math.sin(a) * r1 * 0.94, K, 2);
      }
    }
    for (let i = 0; i < 5; i++) puff(outer[i][0], outer[i][1], outer[i][2], outer[i][3]);
    const core = 33 * grow * clamp(1 - (p - 0.45) / 0.55);
    puff(CX, CY + 2, core, 0.3);
    puff(CX - core * 0.45, CY - core * 0.32, core * 0.62, 0.9);
    puff(CX + core * 0.48, CY - core * 0.14, core * 0.56, -0.2);
    for (let i = 5; i < 9; i++) puff(outer[i][0], outer[i][1], outer[i][2], outer[i][3]);
    puff(CX - core * 0.12, CY + core * 0.38, core * 0.52, 0.5);
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7 - 0.9;
      const q = mod(p + i * 0.13, 1);
      const d = 40 + 19 * q;
      const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d * 0.95;
      sparkleStar(x, y, (i % 2 ? 7 : 10) * Math.min(1, q * 4, (1 - q) * 2.4), -Math.PI / 2 + q * 0.6);
    }
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + 0.2, d = 26 + 38 * ease;
      if (p > 0.3 && p < 0.95) ell(CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.92, 2.5 * (1.1 - p), 2.5 * (1.1 - p), W, 2);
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
return fx_smoke_poof_mono;
},
function(){
const fx_speed_lines_mono = (() => {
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
  const fit = x => clamp(Math.min((x - 12) / 22, (144 - x) / 16));

  // 左が細く右（先頭）が太い風の帯
  function streak(head, y, len, thick, look, ph) {
    const tail = head - len;
    const half = x => thick * clamp((x - tail) / len) ** 1.35 * fit(x) * (x > head - thick * 1.6 ? Math.sqrt(clamp(1 - ((x - head + thick * 1.6) / (thick * 1.6)) ** 2)) : 1);
    const mid = x => y + Math.sin((x - tail) * 0.07 + ph) * 1.6;
    shape(Math.max(12, tail), y - thick - 3, Math.min(144, head), y + thick + 3,
      (x, Y) => Math.abs(Y - mid(x)) <= half(x) - 0.3,
      (x, Y) => {
        const v = (Y - mid(x)) / (half(x) || 1);
        if (look === 1) return v > 0.05 && th(x, Y) < 0.45 ? K : W;
        if (look === 2) return v > -0.2 && mod(x - Y, 4) === 0 ? K : W;
        return v > 0.5 && th(x, Y) < 0.3 ? K : W;
      }, 2);
    if (thick >= 3) {
      for (let x = Math.round(tail - 6); x < head - len * 0.35; x++) {
        if (fit(x) > 0.35) px(x, y - thick - 4, K);
      }
      for (let x = Math.round(tail + 4); x < head - len * 0.55; x++) {
        if (fit(x) > 0.35 && mod(x - head, 9) < 6) px(x, y + thick + 3, K);
      }
    }
  }
  // 先端がくるりと巻く風
  function swirl(head, y, len, r, dir) {
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const x = head - len + len * i / 14;
      p.push([x, y + Math.sin(i * 0.42) * 2.5 * (1 - i / 14)]);
    }
    for (let i = 1; i <= 16; i++) {
      const a = i / 16 * 4.7, q = r * (1 - i / 26);
      p.push([head + Math.sin(a) * q, y - dir * (r - Math.cos(a) * q)]);
    }
    for (const pass of [0, 1]) {
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        const s = fit(a[0]);
        if (s < 0.15) continue;
        const w = (i < 14 ? 0.8 + 2.6 * i / 14 : 3.4 - 1.6 * (i - 14) / 16) * s;
        cap(a[0], a[1], b[0], b[1], w + (pass ? 0 : 2), w + (pass ? 0 : 2), pass ? W : K);
      }
    }
  }
  // [y, 長さ, 太さ, 周回数, 位相, 見た目]
  const lanes = [
    [30, 58, 4, 2, 0.10, 0], [46, 40, 3, 3, 0.62, 1], [60, 78, 6, 2, 0.48, 1], [72, 34, 3, 3, 0.05, 2],
    [84, 88, 7, 2, 0.90, 0], [98, 48, 4, 3, 0.35, 2], [110, 72, 5, 2, 0.22, 1], [124, 52, 4, 2, 0.70, 0],
    [40, 30, 2, 3, 0.20, 0], [92, 28, 2, 4, 0.55, 0], [134, 34, 2, 3, 0.85, 2], [22, 26, 2, 3, 0.45, 2],
    [36, 66, 3, 2, 0.75, 2], [78, 60, 4, 2, 0.45, 1], [116, 44, 3, 3, 0.02, 0], [52, 34, 2, 4, 0.30, 0]
  ];

  function draw(f, t) {
    for (const [y, len, thick, k, ph, look] of lanes) {
      const head = 10 + mod(ph + t * k, 1) * (136 + len);
      streak(head, y, len * 1.15, thick, look, ph * 9);
    }
    const curls = [[0.62, 54, 54, 11, 1], [0.12, 100, 62, 13, -1], [0.38, 122, 40, 8, 1]];
    for (const [ph, y, len, r, dir] of curls) {
      swirl(Math.round(8 + mod(ph + t, 1) * (136 + len)), y, len, r, dir);
    }
    for (let i = 0; i < 9; i++) {
      const x = 14 + mod(hash(i, 4) + t * (2 + i % 2), 1) * 128;
      const y = 24 + mod(i * 29, 108) + Math.sin(t * TAU * 2 + i) * 4;
      const s = fit(x);
      if (s < 0.5) continue;
      if (i % 3 === 0) {
        const a = t * TAU * 3 + i;
        const c = Math.cos(a) * 6, d = Math.sin(a) * 6;
        poly([[x - c, y - d], [x - d * 0.5, y + c * 0.5], [x + c, y + d], [x + d * 0.5, y - c * 0.5]], tone(0.55), 1);
        line(x - c * 0.7, y - d * 0.7, x + c * 0.7, y + d * 0.7, W, 1);
      } else {
        box(x, y, 3, 3, W, 1);
        line(x - 9, y + 1, x - 4, y + 1, K, 1);
      }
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
return fx_speed_lines_mono;
},
function(){
const bld_village_well_mono = (() => {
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
  const stones = (x, y) => {
    const u = clamp((x - 78) / 56, -0.999, 0.999);
    const yy = y - 106 - Math.sqrt(1 - u * u) * 13 + 2;
    const row = Math.floor(yy / 9);
    const cell = (Math.asin(u) * 57.3 + 90 + (row & 1) * 13) / 26;
    const id = hash(row, Math.floor(cell));
    if (mod(yy, 9) < 1.6 || cell - Math.floor(cell) < 0.08) return K;
    if (mod(yy, 9) < 2.8 && u < 0.5) return W;
    const d = clamp(u * 0.55 + (id > 0.62 ? 0.28 : 0.04));
    return th(x, y) < d || hash(x, y) < 0.04 ? K : W;
  };
  const rimStone = (x, y) => {
    const a = Math.atan2((y - 106) / 14, (x - 78) / 58) + Math.PI;
    if (mod(a * 7 / Math.PI + 0.2, 1) < 0.09) return K;
    if (y > 113) return th(x, y) < 0.3 ? K : W;
    return x > 108 && th(x, y) < 0.3 || hash(x, y) < 0.03 ? K : W;
  };
  const shingle = (x, y) => {
    const row = Math.floor((y - 16) / 8), fy = mod(y - 16, 8), fx = mod(x + (row & 1) * 6, 12);
    if (fy >= 7 || (fy >= 5 && (fx < 2 || fx > 10)) || fx === 0) return K;
    if (fy < 2) return K + (x < 78 ? 1 : 0);
    return th(x, y) < (x > 78 ? 0.55 : 0.3) ? K : W;
  };
  const grain = (x, y) => mod(x, 4) === 0 && hash(x, y >> 2) < 0.8 || hash(x, y >> 1) < 0.05 ? K : W;
  const beamGrain = (x, y) => mod(y, 4) === 0 && hash(x >> 2, y) < 0.7 ? K : th(x, y) < 0.25 ? K : W;

  const scene = bake(() => {
    shape(20, 106, 136, 144, (x, y) => {
      const u = (x - 78) / 55;
      return Math.abs(u) <= 1 && y <= 130 + Math.sqrt(1 - u * u) * 12;
    }, stones, 2);
    ell(78, 106, 58, 14, rimStone, 2);
    ell(78, 105, 44, 8.5, K, 2);
    arc(78, 107, 34, 4.5, 0.25, 1.3, W, 1);
    arc(78, 106, 26, 3.5, 1.9, 2.8, W, 1);
    for (const x of [27, 119]) {
      box(x, 48, 10, 60, (X, y) => X > x + 6 ? (th(X, y) < 0.7 ? K : W) : grain(X, y), 2);
      box(x - 2, 101, 14, 8, beamGrain, 2);
      line(x + 2, 52, x + 2, 98, W, 1);
    }
    box(34, 54, 88, 8, beamGrain, 2);
    line(38, 55, 118, 55, W, 1);
    cap(37, 80, 54, 62, 2.5, 2.5, beamGrain, 2);
    cap(119, 80, 102, 62, 2.5, 2.5, beamGrain, 2);
    poly([[78, 16], [136, 48], [20, 48]], shingle, 2);
    cap(78, 16, 19, 49, 3.5, 3.5, grain, 2);
    cap(78, 16, 137, 49, 3.5, 3.5, (x, y) => th(x, y) < 0.5 ? K : W, 2);
    box(26, 48, 104, 6, beamGrain, 2);
    ell(78, 17, 5, 5, ball(78, 17, 5, 5, 0.05, 0.7), 2);
    for (const [x, y] of [[20, 140], [31, 143], [128, 142], [139, 138], [112, 144], [46, 144]]) {
      poly([[x - 7, y + 3], [x - 5, y - 6], [x - 2, y], [x, y - 9], [x + 2, y], [x + 5, y - 6], [x + 7, y + 3]], tone(0.45), 2);
      line(x, y - 6, x, y + 1, W, 1);
    }
  });

  function bucket(top) {
    path([[66, top + 1], [68, top - 6], [78, top - 9], [88, top - 6], [90, top + 1]], K, 3);
    poly([[66, top], [90, top], [86, top + 20], [70, top + 20]], (x, y) => {
      if (mod(x - 78, 6) === 0) return K;
      return th(x, y) < clamp((x - 70) / 30) * 0.75 ? K : W;
    }, 2);
    for (const [y, w] of [[top + 4, 11], [top + 15, 9]]) {
      box(78 - w, y, w * 2 + 1, 3, K);
      line(78 - w + 3, y + 1, 78 - 2, y + 1, W, 1);
    }
    ell(78, top, 12, 3, K, 1);
    arc(78, top, 9, 1.5, 0.3, 2.4, W, 1);
    arc(78, top, 12, 3, 0, Math.PI, W, 1);
  }

  function draw(f, t) {
    blit(scene);
    const top = Math.round(85 + 5 * Math.sin(t * TAU));
    line(78, 68, 78, top - 9, K, 4);
    for (let y = 68; y < top - 9; y++) if (mod(y - top, 4) < 2) px(78, y, W), px(79, y + 1, W);
    ell(78, 64, 8, 8, ball(78, 64, 8, 8, 0.05, 0.75), 2);
    const a = (top - 85) * 0.22;
    for (let i = 0; i < 4; i++) {
      const b = a + i * Math.PI / 2;
      line(78, 64, 78 + Math.cos(b) * 6, 64 + Math.sin(b) * 6, K, 2);
    }
    ell(78, 64, 2, 2, W, 1);
    bucket(top);
    for (const [x, lag] of [[70, 0], [86, 0.5]]) {
      const u = mod(t * 3 + lag, 1);
      if (u < 0.7) {
        const y = top + 24 + u * u * 6;
        if (y < 114) poly([[x, y - 4], [x + 2, y + 1], [x, y + 3], [x - 2, y + 1]], W, 1);
      } else {
        arc(x, 111, (u - 0.6) * 20, (u - 0.6) * 6, 0, TAU, W, 1);
      }
    }
    for (const [x, y, ph, r] of [[48, 68, 0.1, 6], [108, 84, 0.55, 5], [58, 106, 0.8, 4]]) {
      const u = mod(t * 2 + ph, 1);
      if (u < 0.45) star(x, y, r * Math.sin(u / 0.45 * Math.PI));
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
return bld_village_well_mono;
},
function(){
const bld_windmill_white_mono = (() => {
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

  const P = 36, HX = 78, HY = 65;
  const plaster = (x, y) => {
    const half = 19 + (y - 54) * 0.17;
    const u = (x - 78) / half;
    const row = Math.floor(y / 7), bx = mod(x + (row & 1) * 6, 12);
    const patch = Math.hypot(x - 66, (y - 108) * 1.4) < 8 || Math.hypot(x - 93, (y - 78) * 1.3) < 7;
    if (patch && (mod(y, 7) === 0 || bx === 0)) return K;
    if (u > 0.2) return th(x, y) < (u - 0.2) * 0.85 ? K : W;
    return hash(x, y) < 0.025 ? K : W;
  };
  const tile = (x, y) => {
    const row = Math.floor(y / 6), fy = mod(y, 6), fx = mod(x + (row & 1) * 5, 10);
    if (fy === 5 || (fy === 4 && (fx < 2 || fx > 8))) return K;
    if (fy === 0 && x < 72) return fx % 2 ? W : K;
    return th(x, y) < (x > 80 ? 0.82 : 0.58) ? K : W;
  };
  const plank = (x, y) => mod(x, 5) === 0 ? K : th(x, y) < 0.42 ? K : W;

  const scene = bake(() => {
    poly([[60, 54], [97, 54], [110, 134], [47, 134]], plaster, 2);
    // 屋根
    poly([[52, 55], [78, 25], [105, 55], [97, 59], [60, 59]], tile, 2);
    line(78, 27, 56, 53, W, 1);
    box(56, 56, 46, 5, plank, 2);
    ell(78, 23, 4, 4, ball(78, 23, 4, 4, 0.1, 0.8), 2);
    // 丸窓
    ell(78, 97, 9, 9, W, 2);
    ell(78, 97, 6.5, 6.5, K);
    line(78, 91, 78, 103, W, 2);
    line(72, 97, 84, 97, W, 2);
    // 扉
    ell(78, 119, 12, 10, plank, 2);
    box(66, 119, 25, 16, plank);
    line(65, 119, 65, 134, K, 2);
    line(91, 119, 91, 134, K, 2);
    arc(78, 119, 14, 12, Math.PI, TAU, K, 1);
    box(83, 122, 3, 4, W, 1);
    box(67, 114, 10, 2, K);
    box(67, 128, 10, 2, K);
    // 草地
    ell(78, 137, 60, 7, (x, y) => mod(x + y * 2, 5) === 0 || th(x, y) < 0.2 + (y - 134) * 0.07 ? K : W, 2);
    box(66, 134, 25, 4, (x, y) => mod(x, 8) === 0 ? K : W, 1);
  });

  function blade(a) {
    const c = Math.cos(a), s = Math.sin(a);
    const q = (r, w) => [HX + r * c - w * s, HY + r * s + w * c];
    poly([q(13, 2), q(52, 2), q(52, 16), q(13, 16)], (x, y) => {
      const r = (x - HX) * c + (y - HY) * s, w = -(x - HX) * s + (y - HY) * c;
      if (mod(r - 13, 8) < 1.3 || Math.abs(w - 9) < 0.8) return K;
      return w > 9 && th(x, y) < 0.35 ? K : W;
    }, 2);
    const a0 = q(0, 0), a1 = q(53, 0);
    cap(a0[0], a0[1], a1[0], a1[1], 2.4, 1.8, tone(0.55), 2);
  }
  function flower(x, y, sway) {
    line(x, y + 8, x + sway, y, K, 2);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + sway * 0.2;
      ell(x + sway + Math.cos(a) * 3, y + Math.sin(a) * 3, 2, 2, W, 1);
    }
    box(x + sway - 1, y - 1, 3, 3, K);
  }

  function draw(f, t) {
    blit(scene);
    const base = 0.52 + t * Math.PI / 2;
    for (let i = 0; i < 4; i++) blade(base + i * Math.PI / 2);
    ell(HX, HY, 7, 7, ball(HX, HY, 7, 7, 0.0, 0.8), 2);
    ell(HX, HY, 2.5, 2.5, K);
    px(HX - 1, HY - 1, W);
    const sway = Math.round(Math.sin(t * TAU * 2) * 2);
    flower(30, 129, sway);
    flower(43, 134, -sway);
    flower(116, 133, sway);
    flower(128, 128, -sway);
    for (const [x, y, ph] of [[30, 42, 0.0], [128, 34, 0.45], [122, 98, 0.75]]) {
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
return bld_windmill_white_mono;
},
function(){
const bld_wooden_barn_mono = (() => {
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
  // 赤い板壁は濃いめの網点＋板目で表現
  const redWall = (x, y) => {
    const fx = mod(x - 30, 9);
    if (fx === 0) return K;
    if (fx === 1) return th(x, y) < 0.3 ? K : W;
    return th(x, y) < (x > 104 ? 0.82 : 0.64) || (y < 74 && th(x, y) < 0.8) ? K : W;
  };
  const roofDark = (x, y) => mod(y, 5) === 0 ? W : (x + (Math.floor(y / 5) & 1) * 4) % 8 === 0 ? W : th(x, y) < 0.12 ? W : K;
  const hayPaint = (x, y) => hash(x + y, x - y >> 2) < 0.34 ? K : W;
  const roofLine = [[18, 78], [33, 52], [78, 33], [123, 52], [138, 78]];

  function frameBox(x, y, w, h) {
    box(x, y, w, h, W, 2);
  }
  function brace(x, y, w, h) {
    frameBox(x, y, w, h);
    box(x + 4, y + 4, w - 8, h - 8, tone(0.7), 1);
    for (const [a, b] of [[[x + 3, y + 3], [x + w - 4, y + h - 4]], [[x + w - 4, y + 3], [x + 3, y + h - 4]]]) {
      cap(a[0], a[1], b[0], b[1], 2, 2, W, 1);
    }
  }

  const scene = bake(() => {
    poly([[27, 135], [27, 71], [40, 56], [78, 41], [116, 56], [129, 71], [129, 135]], redWall, 2);
    for (let i = 0; i < 4; i++) {
      const a = roofLine[i], b = roofLine[i + 1];
      cap(a[0], a[1], b[0], b[1], 7, 7, roofDark, 2);
    }
    for (let i = 0; i < 4; i++) {
      const a = roofLine[i], b = roofLine[i + 1];
      line(a[0], a[1] + 7, b[0], b[1] + 7, K, 6);
      line(a[0], a[1] + 7, b[0], b[1] + 7, W, 3);
    }
    box(25, 70, 4, 64, W, 1);
    box(128, 70, 4, 64, W, 1);
    // 干し草窓
    frameBox(63, 49, 31, 28);
    box(67, 53, 23, 20, K);
    poly([[67, 73], [68, 64], [72, 67], [75, 60], [79, 65], [83, 61], [85, 68], [90, 63], [90, 73]], hayPaint, 1);
    box(59, 77, 39, 4, W, 2);
    // 大扉
    frameBox(49, 88, 59, 47);
    brace(52, 91, 25, 43);
    brace(80, 91, 25, 43);
    box(72, 111, 3, 6, K);
    box(82, 111, 3, 6, K);
    line(50, 87, 106, 87, K, 2);
    // 小窓
    for (const x of [33, 113]) {
      frameBox(x, 90, 11, 15);
      box(x + 2, 92, 7, 11, K);
      line(x + 5, 92, x + 5, 103, W, 1);
      line(x + 2, 97, x + 9, 97, W, 1);
    }
    ell(78, 137, 62, 6, (x, y) => mod(x * 2 + y, 7) === 0 || th(x, y) < 0.3 ? K : W, 2);
    // 干し草ロール
    rr(13, 119, 28, 21, 5, (x, y) => mod(y + (x >> 2), 4) === 0 || (x > 32 && th(x, y) < 0.35) ? K : W, 2);
    line(20, 119, 20, 139, K, 2);
    line(32, 119, 32, 139, K, 2);
    // 柵
    for (const x of [116, 128, 140]) box(x, 119, 5, 22, (X, y) => X > x + 2 && th(X, y) < 0.6 ? K : W, 2);
    box(114, 123, 30, 4, W, 2);
    box(114, 132, 30, 4, W, 2);
  });

  function vane(a) {
    const s = Math.cos(a);
    const X = v => 78 + v * (Math.abs(s) * 0.45 + 0.55) * (s < 0 ? -1 : 1);
    line(78, 27, 78, 16, K, 4);
    line(78, 25, 78, 18, W, 1);
    box(62 + Math.round(3 * Math.sin(a)), 20, 31 - Math.round(6 * Math.sin(a)), 3, K);
    poly([[96, 21], [89, 17], [89, 25]], K);
    ell(78, 21, 2.5, 2.5, W, 1);
    poly([[X(-14), 9], [X(-10), 7], [X(-7), 8], [X(-4), 11], [X(1), 12], [X(3), 9], [X(5), 7], [X(9), 8], [X(10), 10], [X(14), 11], [X(10), 12], [X(8), 16], [X(4), 18], [X(-4), 18], [X(-8), 16], [X(-10), 13], [X(-12), 16], [X(-15), 14]], W, 2);
    poly([[X(3), 8], [X(4), 6], [X(6), 7], [X(8), 6], [X(9), 8]], tone(0.8), 1);
    px(X(7), 9, K); px(X(7), 10, K);
    line(X(9), 13, X(8), 15, K, 2);
    line(X(-12), 10, X(-9), 12, K, 1);
    line(X(-14), 13, X(-11), 13, K, 1);
    line(X(-3), 14, X(3), 15, K, 1);
  }

  function draw(f, t) {
    blit(scene);
    vane(Math.sin(t * TAU) * 0.95 + (Math.sin(t * TAU * 2) > 0.95 ? 0.15 : 0));
    const glints = [[50, 89, 0.0], [106, 89, 0.25], [64, 50, 0.5], [93, 77, 0.62], [33, 49, 0.75], [123, 49, 0.12], [78, 90, 0.88]];
    for (const [x, y, ph] of glints) {
      const u = mod(t * 2 + ph, 1);
      if (u < 0.4) star(x, y, 7 * Math.sin(u / 0.4 * Math.PI));
    }
    for (let i = 0; i < 3; i++) {
      const u = mod(t + i / 3, 1);
      const x = 71 + i * 9 + Math.sin(u * TAU) * 3, y = 76 + u * 14;
      line(x, y, x + 4, y - 2 + (i % 2) * 4, K, 3);
      line(x, y, x + 4, y - 2 + (i % 2) * 4, W, 1);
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
return bld_wooden_barn_mono;
},
function(){
const bld_small_church_mono = (() => {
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
  const wall = (x, y) => {
    if (x > 104) return th(x, y) < 0.22 + (x - 104) * 0.006 ? K : W;
    return hash(x, y) < 0.022 || (mod(y, 11) === 0 && hash(x >> 3, y) < 0.22) ? K : W;
  };
  const tile = (x, y) => {
    const row = Math.floor(y / 5), fx = mod(x + (row & 1) * 4, 8);
    if (mod(y, 5) === 4 || fx === 0) return K;
    return th(x, y) < (x > 78 ? 0.8 : 0.55) ? K : W;
  };
  const wood = (x, y) => mod(x, 5) === 0 || th(x, y) < 0.45 ? K : W;
  const bush = (cx, cy) => {
    for (const [dx, dy, r] of [[-7, 3, 7], [7, 3, 7], [0, -3, 9], [-1, 5, 8]]) {
      ell(cx + dx, cy + dy, r, r * 0.9, ball(cx + dx, cy + dy, r, r, 0.08, 0.85), 2);
    }
    for (let i = 0; i < 16; i++) {
      const x = cx - 10 + (i * 13) % 21, y = cy - 8 + (i * 7) % 16;
      px(x, y, K); px(x + 1, y - 1, K); px(x - 1, y - 1, K);
    }
  };

  const scene = bake(() => {
    // 鐘塔
    box(62, 36, 33, 38, wall, 2);
    ell(78, 51, 10, 9, K, 2);
    box(68, 51, 21, 14, K);
    box(60, 65, 37, 4, W, 2);
    poly([[55, 39], [78, 21], [102, 39]], tile, 2);
    box(57, 37, 43, 4, W, 2);
    // 十字架
    poly([[76, 7], [81, 7], [81, 11], [86, 11], [86, 15], [81, 15], [81, 22], [76, 22], [76, 15], [71, 15], [71, 11], [76, 11]], W, 2);
    // 身廊
    poly([[32, 136], [32, 87], [78, 58], [124, 87], [124, 136]], wall, 2);
    cap(25, 90, 78, 57, 6, 6, tile, 2);
    cap(78, 57, 131, 90, 6, 6, tile, 2);
    line(30, 93, 78, 63, K, 4);
    line(78, 63, 126, 93, K, 4);
    line(30, 93, 78, 63, W, 2);
    line(78, 63, 126, 93, W, 2);
    // 腰壁の石
    box(32, 126, 93, 10, (x, y) => mod(y - 126, 5) === 0 || mod(x + (y > 130 ? 6 : 0), 12) === 0 || th(x, y) < 0.3 ? K : W, 1);
    // 側窓
    for (const x of [44, 112]) {
      ell(x, 104, 7, 7, W, 2);
      box(x - 7, 104, 15, 16, W);
      line(x - 8, 104, x - 8, 120, K, 2);
      line(x + 8, 104, x + 8, 120, K, 2);
      box(x - 9, 120, 19, 4, W, 2);
    }
    // 扉
    ell(78, 117, 12, 11, wood, 3);
    box(66, 117, 25, 19, wood);
    line(64, 117, 64, 135, K, 3);
    line(92, 117, 92, 135, K, 3);
    line(78, 107, 78, 135, K, 2);
    arc(78, 117, 15, 14, Math.PI, TAU, K, 1);
    box(73, 122, 3, 4, W, 1);
    box(82, 122, 3, 4, W, 1);
    box(62, 136, 33, 4, W, 2);
    box(58, 140, 41, 3, tone(0.3), 2);
    bush(27, 130);
    bush(129, 130);
  });

  function stained(t) {
    ell(78, 85, 15, 15, W, 2);
    ell(78, 85, 12, 12, K);
    ell(78, 85, 11, 11, (x, y) => {
      const dx = x - 78, dy = y - 85, r = Math.hypot(dx, dy);
      const k = Math.floor(mod(Math.atan2(dy, dx) / TAU * 8 + 0.5, 8));
      if (mod(Math.atan2(dy, dx) / TAU * 8, 1) < 0.16 * (8 / Math.max(r, 3)) && r > 3) return K;
      if (r > 6.3 && r < 7.7) return K;
      if (r < 3) return W;
      const lit = mod(k - Math.floor(t * 16) + (r > 7 ? 4 : 0), 8);
      return lit < 3 ? W : lit < 5 ? (th(x, y) < 0.35 ? K : W) : th(x, y) < 0.7 ? K : W;
    });
  }
  function arched(x, f, ph) {
    const glow = 3.5 + Math.sin(f * TAU / 24 + ph) * 1.2;
    const lamp = (X, y) => th(X, y) < clamp((Math.hypot(X - x, (y - 111) * 0.8) - glow) / 9) ? K : W;
    ell(x, 105, 5, 5, lamp, 1);
    box(x - 5, 105, 11, 13, lamp);
    line(x, 100, x, 118, K, 1);
    line(x - 5, 108, x + 5, 108, K, 1);
  }

  function draw(f, t) {
    blit(scene);
    const a = Math.sin(t * TAU * 2) * 0.38;
    const c = Math.cos(a), s = Math.sin(a);
    const q = (u, v) => [78 + u * c - v * s, 45 + u * s + v * c];
    poly([q(-2, 0), q(2, 0), q(5, 4), q(5, 11), q(9, 15), q(-9, 15), q(-5, 11), q(-5, 4)], (x, y) => th(x, y) < clamp((x - 74) / 12) * 0.6 ? K : W, 1);
    const k = q(0, 17.5);
    ell(k[0] - s * 3, k[1], 2, 2, W, 1);
    stained(t);
    arched(44, f, 0);
    arched(112, f, 2.4);
    for (let i = 0; i < 8; i++) {
      const b = i * TAU / 8 + Math.PI / 8;
      const u = mod(t * 2 + i * 0.5, 1);
      const r0 = 19 + u * 3;
      if (u < 0.6) line(78 + Math.cos(b) * r0, 85 + Math.sin(b) * r0, 78 + Math.cos(b) * (r0 + 4), 85 + Math.sin(b) * (r0 + 4), K, 2);
    }
    for (const [x, y, ph] of [[92, 12, 0.0], [44, 32, 0.4], [116, 56, 0.7], [26, 68, 0.2]]) {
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
return bld_small_church_mono;
}
]);
