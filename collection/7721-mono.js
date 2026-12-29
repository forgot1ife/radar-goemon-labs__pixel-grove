window.pixelBatch("7721-mono",[
function(){
const animal_potoo_branch_bird_mono = (() => {
  // 枯れ木になりすまし大きな目を瞬くタチヨタカ　12fps・48コマ
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N);
  let out = main, cur = main, clip = false, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃度 d（0=白、1=黒）の網点
  const T = d => (x, y) => (bay(x, y) < d ? K : W);
  const G = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, l = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / l) ? K : W);
  };
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 円筒陰影（vert=true は縦軸の円筒）
  const tube = (c, r, lo, hi, vert = true) => (x, y) => {
    const u = ((vert ? x : y) - c) / r;
    const d = lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.08);
    return bay(x, y) < d ? K : W;
  };
  const hatch = (gap, a, b, w = 1) => (x, y) => ((((x * a + y * b) % gap) + gap) % gap < w ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    const ex = rx + 0.35, ey = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ex, v = ((y - cy) * ca - (x - cx) * sa) / ey;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  const discs = {};
  function disc(r) {
    let o = discs[r];
    if (!o) {
      o = discs[r] = [];
      const n = Math.ceil(r + 0.35), m = (r + 0.35) * (r + 0.35);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= m) o.push(a, b);
    }
    return o;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else {
        const o = disc((w - 1) / 2), rx = Math.round(x), ry = Math.round(y);
        for (let k = 0; k < o.length; k += 2) px(rx + o[k], ry + o[k + 1], c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      r.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // すでに描いた面の内側だけに描く
  function inside(fn) { const p = clip; clip = true; fn(); clip = p; }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, t = 2, edge = K) {
    temp.fill(0);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = out;
    if (bx1 < bx0) return;
    const o = ring(t);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        out[i] = temp[i];
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let k = 0; k < o.length; k += 2) {
          const X = x + o[k], Y = y + o[k + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !temp[Y * N + X]) out[Y * N + X] = edge;
        }
      }
    }
  }
  const rings = {};
  function ring(t) {
    let o = rings[t];
    if (!o) {
      o = rings[t] = [];
      for (let k = 1; k <= t; k++) {
        o.push(k, 0, -k, 0, 0, k, 0, -k);
        if (k < t) o.push(k, k, -k, k, k, -k, -k, -k);
      }
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const po = out, pc = cur;
      out = cur = new Uint8Array(N * N);
      fn();
      L = store[key] = out;
      out = po; cur = pc;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) out[i] = L[i];
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 0.5) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r = 7, len = 10) {
    const u = (t - at + 480) % 48;
    if (u < len) spark(x, y, r * Math.sin((u + 0.5) / len * Math.PI));
  }
  const rot = (p, cx, cy, a) => p.map(q => {
    const dx = q[0] - cx, dy = q[1] - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  });
  // 黒ふちの白い帯（熱波・リボン等）
  function ribbon(p, w, c = W, t = 2) { part(() => path(p, c, w), t); }

  const bodyShape = bez([44, 48], [40, 74], [42, 100], [62, 122], 16)
    .concat([[72, 128], [88, 126]])
    .concat(bez([88, 126], [112, 108], [120, 78], [112, 46], 18).slice(1))
    .concat(bez([112, 46], [106, 26], [92, 28], [78, 30], 10).slice(1))
    .concat(bez([78, 30], [62, 28], [48, 28], [44, 48], 10).slice(1));
  function feather(x, y, l, a) {
    const ex = x + Math.sin(a) * l, ey = y + Math.cos(a) * l;
    inside(() => {
      line(x, y, ex, ey, K, 2);
      line(x + 2, y, ex + 1, ey - 1, W, 1);
    });
  }
  function plumage() {
    // 枝
    const trunk = [[58, 120], [96, 118], [94, 134], [99, 145], [52, 145], [60, 134]];
    part(() => poly(trunk, tube(76, 20, 0.35, 0.95)), 2);
    for (let i = 0; i < 6; i++) line(62 + i * 6, 124 + (i % 2) * 4, 61 + i * 6 + (i % 3), 143, K, 1);
    line(65, 126, 62, 140, W, 2);
    part(() => line(92, 132, 134, 114, T(0.6), 9), 2);
    part(() => line(116, 122, 128, 134, T(0.6), 6), 2);
    line(94, 129, 130, 113, W, 2);
    // 尾
    part(() => poly([[64, 108], [96, 110], [90, 140], [82, 136], [76, 142], [70, 134]], hatch(4, 1, 0, 2)), 2);
    // 耳羽
    part(() => { for (const [x, tx, ty] of [[56, 50, 18], [64, 62, 14], [94, 96, 14], [101, 108, 19]]) poly([[x - 4, 36], [tx, ty], [x + 4, 34]], T(0.7)); }, 2);
    part(() => poly(bodyShape, G(46, 40, 0.18, 118, 110, 0.7)), 3);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
      const x = 44 + c * 9 + (r % 2) * 4 + hash(r, c) * 3, y = 76 + r * 9 + hash(c, r) * 4;
      feather(x, y, 6 + hash(r + 9, c) * 5, (x - 78) * -0.006);
    }
    // 胸の明るい羽
    inside(() => ell(72, 92, 15, 26, (x, y) => (bay(x, y) < 0.32 ? (hash(x >> 1, y >> 2) < 0.7 ? W : 0) : 0)));
    for (let i = 0; i < 12; i++) feather(64 + hash(i, 4) * 18, 72 + i * 4, 4, 0);
    // 翼
    const wing = bez([104, 68], [122, 84], [112, 112], [90, 128], 16).concat(bez([90, 128], [94, 104], [92, 84], [104, 68], 12).slice(1));
    part(() => poly(wing, T(0.78)), 2);
    for (let i = 0; i < 6; i++) line(108 - i * 2, 80 + i * 6, 96 - i, 94 + i * 6, W, 1);
    path(bez([104, 70], [118, 86], [110, 108], [92, 125], 14), W, 1);
    // 足
    for (const x of [66, 86]) for (let i = 0; i < 3; i++) part(() => line(x + i * 4, 118, x + i * 4 - 1, 126, W, 2), 1);
  }
  function eye(x, y, close) {
    part(() => ell(x, y, 21, 20, (px0, py0) => {
      const a = Math.atan2(py0 - y, px0 - x);
      return bay(px0, py0) < 0.3 + Math.sin(a * 11) * 0.12 ? K : W;
    }), 2);
    part(() => ell(x, y, 15, 15, G(x, y - 15, 0.02, x, y + 15, 0.45)), 2);
    arc(x, y, 13, 13, 0.4, 2.7, T(0.6), 2);
    ell(x + (x < 78 ? 1 : -1), y, 8, 9, K);
    ell(x - 3, y - 4, 3, 3, W);
    ell(x + 4, y + 4, 1, 1, W);
    if (close > 0) {
      const lid = -16 + close * 32;
      inside(() => ell(x, y, 16, 16, (px0, py0) => (py0 - y < lid ? (bay(px0, py0) < 0.55 ? K : W) : 0)));
      const half = Math.sqrt(Math.max(0, 256 - lid * lid));
      if (close < 1) line(x - half, y + lid, x + half, y + lid, K, 2);
      else path(bez([x - 14, y + 1], [x - 7, y + 9], [x + 7, y + 9], [x + 14, y + 1], 12), K, 3);
    }
    arc(x, y, 18, 17, 3.5, 5.9, K, 3);
  }
  function art(t) {
    bake("bird", plumage);
    let close = 0;
    if (t >= 28 && t < 32) close = (t - 27) / 4;
    else if (t >= 32 && t < 37) close = 1;
    else if (t >= 37 && t < 41) close = (41 - t) / 5;
    eye(58, 57, close);
    eye(100, 57, close);
    // 口とくちばし
    path(bez([50, 80], [62, 86], [72, 76], [79, 76], 10).concat(bez([79, 76], [86, 76], [98, 86], [108, 80], 10).slice(1)), K, 2);
    part(() => poly([[73, 66], [85, 66], [79, 82]], T(0.45)), 2);
    line(78, 68, 78, 76, W, 1);
    // ゆれる羽毛と虫
    const u = (t / 48) * TAU;
    for (const [x, y, k] of [[22, 100, 0], [134, 76, 2.5]]) {
      const bx = x + Math.cos(u + k) * 5, by = y + Math.sin(u * 2 + k) * 6;
      const flap = t % 4 < 2 ? 4 : 2;
      part(() => { ell(bx - 3, by - 2, 3, flap, W, -0.6); ell(bx + 3, by - 2, 3, flap, W, 0.6); }, 1);
      ell(bx, by, 1, 2, K);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    out = cur = main; clip = false;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < N * N; i++) screen[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_potoo_branch_bird_mono;
},
function(){
const food_mizu_manju_leaf_mono = (() => {
  // 透き通る葛に漉し餡が涼しげな夏の葛まんじゅう　12fps・32コマ
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N);
  let out = main, cur = main, clip = false, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃度 d（0=白、1=黒）の網点
  const T = d => (x, y) => (bay(x, y) < d ? K : W);
  const G = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, l = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / l) ? K : W);
  };
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 円筒陰影（vert=true は縦軸の円筒）
  const tube = (c, r, lo, hi, vert = true) => (x, y) => {
    const u = ((vert ? x : y) - c) / r;
    const d = lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.08);
    return bay(x, y) < d ? K : W;
  };
  const hatch = (gap, a, b, w = 1) => (x, y) => ((((x * a + y * b) % gap) + gap) % gap < w ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    const ex = rx + 0.35, ey = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ex, v = ((y - cy) * ca - (x - cx) * sa) / ey;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  const discs = {};
  function disc(r) {
    let o = discs[r];
    if (!o) {
      o = discs[r] = [];
      const n = Math.ceil(r + 0.35), m = (r + 0.35) * (r + 0.35);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= m) o.push(a, b);
    }
    return o;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else {
        const o = disc((w - 1) / 2), rx = Math.round(x), ry = Math.round(y);
        for (let k = 0; k < o.length; k += 2) px(rx + o[k], ry + o[k + 1], c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      r.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // すでに描いた面の内側だけに描く
  function inside(fn) { const p = clip; clip = true; fn(); clip = p; }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, t = 2, edge = K) {
    temp.fill(0);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = out;
    if (bx1 < bx0) return;
    const o = ring(t);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        out[i] = temp[i];
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let k = 0; k < o.length; k += 2) {
          const X = x + o[k], Y = y + o[k + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !temp[Y * N + X]) out[Y * N + X] = edge;
        }
      }
    }
  }
  const rings = {};
  function ring(t) {
    let o = rings[t];
    if (!o) {
      o = rings[t] = [];
      for (let k = 1; k <= t; k++) {
        o.push(k, 0, -k, 0, 0, k, 0, -k);
        if (k < t) o.push(k, k, -k, k, k, -k, -k, -k);
      }
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const po = out, pc = cur;
      out = cur = new Uint8Array(N * N);
      fn();
      L = store[key] = out;
      out = po; cur = pc;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) out[i] = L[i];
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 0.5) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r = 7, len = 10) {
    const u = (t - at + 480) % 48;
    if (u < len) spark(x, y, r * Math.sin((u + 0.5) / len * Math.PI));
  }
  const rot = (p, cx, cy, a) => p.map(q => {
    const dx = q[0] - cx, dy = q[1] - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  });
  // 黒ふちの白い帯（熱波・リボン等）
  function ribbon(p, w, c = W, t = 2) { part(() => path(p, c, w), t); }

  function leafShape() {
    return bez([18, 118], [42, 92], [104, 90], [141, 100], 22)
      .concat(bez([141, 100], [116, 140], [56, 148], [18, 118], 22).slice(1));
  }
  function leaf() {
    part(() => poly(leafShape(), G(60, 96, 0.3, 90, 144, 0.88)), 3);
    const mid = bez([20, 118], [56, 120], [98, 116], [139, 101], 24);
    path(mid, K, 3);
    path(mid.map(q => [q[0], q[1] - 2]), W, 2);
    for (let i = 3; i < 22; i += 3) {
      const [x, y] = mid[i];
      inside(() => {
        path(bez([x, y], [x + 8, y - 4], [x + 16, y - 10], [x + 24, y - 20], 8), W, 1);
        path(bez([x, y + 1], [x + 8, y + 6], [x + 16, y + 13], [x + 22, y + 24], 8), W, 1);
        path(bez([x, y + 3], [x + 8, y + 8], [x + 16, y + 15], [x + 22, y + 26], 8), K, 1);
      });
    }
    part(() => line(18, 118, 14, 122, T(0.6), 4), 2);
  }
  function drop(x, y, r) {
    part(() => ell(x, y, r, r * 0.8, W), 2);
    arc(x, y, r - 2, r * 0.8 - 2, 0.2, 2.2, T(0.6), 1);
    ell(x - r * 0.35, y - r * 0.3, 1, 1, W);
  }
  function art(t) {
    bake("leaf", leaf);
    const w = Math.sin(t * TAU / 16) * (t < 24 ? 1 - t / 30 : 0.2);
    const sx = 1 + w * 0.06, sy = 1 - w * 0.08;
    const M = p => p.map(q => [78 + (q[0] - 78) * sx, 112 + (q[1] - 112) * sy]);
    part(() => ell(78, 113, 52 * sx, 10, T(0.86)), 1);
    const dome = M(bez([28, 108], [26, 8], [130, 8], [128, 108], 36)
      .concat(bez([128, 108], [116, 123], [40, 123], [28, 108], 20).slice(1)));
    part(() => poly(dome, (x, y) => {
      const u = (x - 78) / (50 * sx), v = (y - 78) / (44 * sy);
      const r = u * u + v * v;
      const d = clamp((r - 0.55) * 0.75 + (u + v) * 0.1, 0, 0.62);
      return bay(x, y) < d ? K : W;
    }), 3);
    // こし餡
    const cx = 80 - w * 2, cy = 112 - 36 * sy;
    part(() => ell(cx, cy, 28 * sx, 25 * sy, (x, y) => {
      const r = Math.hypot((x - cx) / (28 * sx), (y - cy) / (25 * sy));
      if (r > 0.84) return bay(x, y) < 0.62 ? K : W;
      return ball(cx, cy, 28, 25, 0.55, 1)(x, y);
    }), 0);
    for (let i = 0; i < 46; i++) {
      const x = cx + (hash(i, 8) - 0.6) * 34, y = cy + (hash(i, 12) - 0.6) * 30;
      px(x, y, W);
    }
    arc(cx, cy, 20 * sx, 18 * sy, 3.5, 4.5, W, 2);
    // 葛の照り
    path(M(bez([40, 92], [39, 68], [50, 49], [68, 43], 14)), W, 5);
    path(M(bez([34, 104], [32, 68], [46, 42], [72, 37], 14)), T(0.5), 1);
    path(M([[37, 101], [40, 107]]), W, 4);
    path(M(bez([120, 84], [122, 98], [116, 106], [106, 111], 10)), W, 3);
    path(M(bez([52, 112], [66, 117], [90, 117], [104, 112], 10)), W, 2);
    path(M(bez([88, 30], [100, 33], [110, 41], [116, 52], 10)), T(0.55), 1);
    drop(34, 124, 6);
    drop(122, 108, 7);
    drop(108, 130, 4);
    twinkle(t * 1.5, 0, 56, 48, 9, 16);
    twinkle(t * 1.5, 18, 108, 66, 7, 14);
    twinkle(t * 1.5, 32, 124, 106, 7, 12);
    // 涼しげな風
    for (const [x, y, k] of [[20, 38, 0], [108, 24, 16]]) {
      const dx = ((t + k) % 32) / 32 * 10;
      const p = [];
      for (let i = 0; i <= 10; i++) p.push([x + dx + i * 2, y + Math.sin(i / 10 * TAU) * 3]);
      ribbon(p, 2, W, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    out = cur = main; clip = false;
    art(((Math.floor(frame) % 32) + 32) % 32);
    for (let i = 0; i < N * N; i++) screen[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_mizu_manju_leaf_mono;
},
function(){
const log_flume_splash_mono = (() => {
  // 水しぶきを上げる丸太の急流すべり　12fps・24コマ
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N);
  let out = main, cur = main, clip = false, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃度 d（0=白、1=黒）の網点
  const T = d => (x, y) => (bay(x, y) < d ? K : W);
  const G = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, l = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / l) ? K : W);
  };
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 円筒陰影（vert=true は縦軸の円筒）
  const tube = (c, r, lo, hi, vert = true) => (x, y) => {
    const u = ((vert ? x : y) - c) / r;
    const d = lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.08);
    return bay(x, y) < d ? K : W;
  };
  const hatch = (gap, a, b, w = 1) => (x, y) => ((((x * a + y * b) % gap) + gap) % gap < w ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    const ex = rx + 0.35, ey = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ex, v = ((y - cy) * ca - (x - cx) * sa) / ey;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  const discs = {};
  function disc(r) {
    let o = discs[r];
    if (!o) {
      o = discs[r] = [];
      const n = Math.ceil(r + 0.35), m = (r + 0.35) * (r + 0.35);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= m) o.push(a, b);
    }
    return o;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else {
        const o = disc((w - 1) / 2), rx = Math.round(x), ry = Math.round(y);
        for (let k = 0; k < o.length; k += 2) px(rx + o[k], ry + o[k + 1], c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      r.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // すでに描いた面の内側だけに描く
  function inside(fn) { const p = clip; clip = true; fn(); clip = p; }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, t = 2, edge = K) {
    temp.fill(0);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = out;
    if (bx1 < bx0) return;
    const o = ring(t);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        out[i] = temp[i];
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let k = 0; k < o.length; k += 2) {
          const X = x + o[k], Y = y + o[k + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !temp[Y * N + X]) out[Y * N + X] = edge;
        }
      }
    }
  }
  const rings = {};
  function ring(t) {
    let o = rings[t];
    if (!o) {
      o = rings[t] = [];
      for (let k = 1; k <= t; k++) {
        o.push(k, 0, -k, 0, 0, k, 0, -k);
        if (k < t) o.push(k, k, -k, k, k, -k, -k, -k);
      }
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const po = out, pc = cur;
      out = cur = new Uint8Array(N * N);
      fn();
      L = store[key] = out;
      out = po; cur = pc;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) out[i] = L[i];
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 0.5) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r = 7, len = 10) {
    const u = (t - at + 480) % 48;
    if (u < len) spark(x, y, r * Math.sin((u + 0.5) / len * Math.PI));
  }
  const rot = (p, cx, cy, a) => p.map(q => {
    const dx = q[0] - cx, dy = q[1] - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  });
  // 黒ふちの白い帯（熱波・リボン等）
  function ribbon(p, w, c = W, t = 2) { part(() => path(p, c, w), t); }

  const top = x => 44 + (x - 12) * 0.68;
  function chute() {
    // 支柱
    for (const x of [24, 54, 84]) {
      part(() => rect(x, top(x) + 16, 7, 142 - top(x) - 16, tube(x + 3, 4, 0.2, 0.9)), 2);
    }
    for (const [a, b] of [[24, 54], [54, 84]]) {
      part(() => line(a + 4, 138, b + 3, top(b) + 26, T(0.45), 3), 1);
      part(() => line(a + 4, top(a) + 30, b + 3, 138, T(0.65), 3), 1);
    }
    part(() => poly([[10, top(10) + 6], [128, top(128) + 6], [128, top(128) + 24], [10, top(10) + 24]], hatch(5, 1, 0, 1)), 2);
    part(() => poly([[10, top(10) - 6], [128, top(128) - 6], [128, top(128) + 10], [10, top(10) + 10]], T(0.55)), 2);
    path([[10, top(10) - 4], [128, top(128) - 4]], W, 2);
    path([[10, top(10) + 14], [128, top(128) + 14]], K, 3);
  }
  function rider(x, y, hair, t, k) {
    const wave = Math.sin(t * TAU / 12 + k) * 3;
    for (const s of [-1, 1]) {
      part(() => line(x + s * 5, y + 13, x + s * 13, y - 3 + wave * s, W, 4), 2);
      part(() => ell(x + s * 14, y - 5 + wave * s, 3, 3, W), 2);
    }
    part(() => poly([[x - 7, y + 8], [x + 7, y + 8], [x + 10, y + 26], [x - 10, y + 26]], k ? hatch(4, 0, 1, 2) : T(0.6)), 2);
    part(() => ell(x, y, 10, 10, ball(x, y, 10, 10, 0, 0.45)), 2);
    part(() => poly([[x - 11, y - 1], [x - 8, y - 9], [x, y - 13], [x + 9, y - 9], [x + 11, y - 1], [x + 4, y - 5], [x - 2, y - 3]], hair), 1);
    ell(x - 3, y + 1, 1, 2, K); ell(x + 5, y + 1, 1, 2, K);
    ell(x + 1, y + 6, 3, 2, K);
    px(x + 1, y + 7, W);
  }
  function art(t) {
    bake("chute", chute);
    // 流れる水
    for (let i = 0; i < 9; i++) {
      const x = 12 + ((i * 13 + t * 39 / 24 * 1) % 117);
      line(x, top(x) - 1 + (i % 3) * 2, Math.min(128, x + 7), top(Math.min(128, x + 7)) - 1 + (i % 3) * 2, W, 1);
    }
    const bob = Math.round(Math.sin(t * TAU / 12) * 2);
    const A = [34, top(34) - 16 + bob], B = [104, top(104) - 16 + bob];
    const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    rider(52, top(52) - 46 + bob, T(0.9), t, 0);
    rider(80, top(80) - 44 + bob, T(0.5), t, 2);
    const log = [[A[0] - nx * 12, A[1] - ny * 12], [B[0] - nx * 12, B[1] - ny * 12], [B[0] + nx * 13, B[1] + ny * 13], [A[0] + nx * 13, A[1] + ny * 13]];
    const bark = (x, y) => {
      const s = (x - A[0]) * nx + (y - A[1]) * ny, u = (x - A[0]) * dx / l + (y - A[1]) * dy / l;
      if (((s + Math.sin(u / 9) * 2 + 40) % 7) < 1.4 && ((u + s * 3 + 300) % 29) > 5) return K;
      return bay(x, y) < 0.14 + clamp((s + 12) / 25) * 0.74 ? K : W;
    };
    part(() => { poly(log, bark); ell(A[0], A[1], 12.5, 12.5, bark); }, 3);
    path([[A[0] - nx * 8, A[1] - ny * 8], [B[0] - nx * 8, B[1] - ny * 8]], W, 2);
    // 切り口
    part(() => ell(B[0], B[1], 9, 13, W, Math.atan2(dy, dx)), 3);
    const a = Math.atan2(dy, dx);
    for (const k of [0.68, 0.4]) {
      const p = [];
      for (let i = 0; i <= 20; i++) {
        const q = i / 20 * TAU, u = Math.cos(q) * 9 * k, v = Math.sin(q) * 13 * k;
        p.push([B[0] + u * Math.cos(a) - v * Math.sin(a), B[1] + u * Math.sin(a) + v * Math.cos(a)]);
      }
      path(p, K, 1);
    }
    ell(B[0], B[1], 1, 1, K);
    // 水しぶき
    const pulse = (t % 12) / 12;
    const ox = 112, oy = top(112) + 14;
    const fan = [[ox - 26, oy + 6]];
    const tips = [[-22, -18], [-10, -36], [6, -46], [20, -40], [30, -24], [33, -6]];
    for (let i = 0; i < tips.length; i++) {
      const g = 0.82 + 0.18 * Math.sin(pulse * TAU + i * 1.4);
      fan.push([ox + tips[i][0] * g, oy + tips[i][1] * g]);
      if (i < tips.length - 1) fan.push([ox + (tips[i][0] + tips[i + 1][0]) * 0.28, oy + (tips[i][1] + tips[i + 1][1]) * 0.28]);
    }
    fan.push([ox + 31, oy + 10], [ox + 8, oy + 16]);
    part(() => poly(fan, W), 3);
    for (let i = 0; i < tips.length; i++) {
      path([[ox + tips[i][0] * 0.3, oy + tips[i][1] * 0.3 + 3], [ox + tips[i][0] * 0.68, oy + tips[i][1] * 0.68 + 2]], T(0.55), 2);
    }
    for (let i = 0; i < 11; i++) {
      const u = (pulse + i / 11) % 1;
      const vx = -30 + hash(i, 2) * 66, vy = 40 + hash(i, 5) * 34;
      const x = ox + vx * u, y = oy - vy * u * 2.2 + 62 * u * u;
      const r = 3.6 * (1 - u * 0.7);
      part(() => ell(Math.min(x, 143), y, r, r * 1.2, W), 2);
    }
    // 下の水面
    part(() => {
      const p = [[92, 143]];
      for (let x = 92; x <= 144; x += 4) p.push([x, 134 + Math.sin(x / 5 + t * TAU / 12) * 3]);
      p.push([144, 143]);
      poly(p, G(0, 132, 0.05, 0, 144, 0.7));
    }, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    out = cur = main; clip = false;
    art(((Math.floor(frame) % 24) + 24) % 24);
    for (let i = 0; i < N * N; i++) screen[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return log_flume_splash_mono;
},
function(){
const electric_nail_polisher_mono = (() => {
  // 先端が回る充電式の電動爪みがき機　12fps・24コマ
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N);
  let out = main, cur = main, clip = false, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃度 d（0=白、1=黒）の網点
  const T = d => (x, y) => (bay(x, y) < d ? K : W);
  const G = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, l = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / l) ? K : W);
  };
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 円筒陰影（vert=true は縦軸の円筒）
  const tube = (c, r, lo, hi, vert = true) => (x, y) => {
    const u = ((vert ? x : y) - c) / r;
    const d = lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.08);
    return bay(x, y) < d ? K : W;
  };
  const hatch = (gap, a, b, w = 1) => (x, y) => ((((x * a + y * b) % gap) + gap) % gap < w ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    const ex = rx + 0.35, ey = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ex, v = ((y - cy) * ca - (x - cx) * sa) / ey;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  const discs = {};
  function disc(r) {
    let o = discs[r];
    if (!o) {
      o = discs[r] = [];
      const n = Math.ceil(r + 0.35), m = (r + 0.35) * (r + 0.35);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= m) o.push(a, b);
    }
    return o;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else {
        const o = disc((w - 1) / 2), rx = Math.round(x), ry = Math.round(y);
        for (let k = 0; k < o.length; k += 2) px(rx + o[k], ry + o[k + 1], c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      r.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // すでに描いた面の内側だけに描く
  function inside(fn) { const p = clip; clip = true; fn(); clip = p; }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, t = 2, edge = K) {
    temp.fill(0);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = out;
    if (bx1 < bx0) return;
    const o = ring(t);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        out[i] = temp[i];
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let k = 0; k < o.length; k += 2) {
          const X = x + o[k], Y = y + o[k + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !temp[Y * N + X]) out[Y * N + X] = edge;
        }
      }
    }
  }
  const rings = {};
  function ring(t) {
    let o = rings[t];
    if (!o) {
      o = rings[t] = [];
      for (let k = 1; k <= t; k++) {
        o.push(k, 0, -k, 0, 0, k, 0, -k);
        if (k < t) o.push(k, k, -k, k, k, -k, -k, -k);
      }
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const po = out, pc = cur;
      out = cur = new Uint8Array(N * N);
      fn();
      L = store[key] = out;
      out = po; cur = pc;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) out[i] = L[i];
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 0.5) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r = 7, len = 10) {
    const u = (t - at + 480) % 48;
    if (u < len) spark(x, y, r * Math.sin((u + 0.5) / len * Math.PI));
  }
  const rot = (p, cx, cy, a) => p.map(q => {
    const dx = q[0] - cx, dy = q[1] - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  });
  // 黒ふちの白い帯（熱波・リボン等）
  function ribbon(p, w, c = W, t = 2) { part(() => path(p, c, w), t); }

  const A = [28, 132], B = [90, 72];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const DX = (B[0] - A[0]) / L, DY = (B[1] - A[1]) / L, NX = -DY, NY = DX;
  const P = (u, s) => [A[0] + DX * u * L + NX * s, A[1] + DY * u * L + NY * s];
  const skin = (x, y) => {
    const s = ((x - A[0]) * NX + (y - A[1]) * NY) / 15;
    return bay(x, y) < 0.08 + clamp(s * 0.55 + 0.3) * 0.75 ? K : W;
  };
  function body() {
    const o = [P(0, 9), P(0.1, 13), P(0.62, 15), P(0.94, 11), P(1.04, 8), P(1.04, -8), P(0.94, -11), P(0.62, -15), P(0.1, -13), P(0, -9)];
    part(() => { poly(o, skin); const e = P(0.02, 0); ell(e[0], e[1], 9, 9, skin); }, 3);
    path([P(0.04, -7), P(0.62, -9), P(0.92, -6)], W, 3);
    for (const u of [0.14, 0.7]) path([P(u, 13), P(u, -13)], K, 3);
    for (const u of [0.17, 0.73]) path([P(u, 12), P(u, -12)], W, 1);
    for (let i = 0; i < 6; i++) path([P(0.02 + i * 0.018, 9), P(0.02 + i * 0.018, -9)], i % 2 ? K : W, 1);
    const g = [P(0.3, 2), P(0.56, 2)];
    part(() => line(g[0][0], g[0][1], g[1][0], g[1][1], T(0.55), 11), 2);
    line(g[0][0], g[0][1], g[1][0], g[1][1], W, 3);
    const neck = [P(1.02, 0), P(1.17, 0)];
    part(() => line(neck[0][0], neck[0][1], neck[1][0], neck[1][1], T(0.7), 11), 2);
    path([P(1.03, -3), P(1.15, -3)], W, 2);
  }
  function art(t) {
    bake("body", body);
    const led = P(0.83, 0);
    part(() => ell(led[0], led[1], 5, 5, t % 8 < 5 ? W : T(0.6)), 2);
    if (t % 8 < 5) for (let k = 0; k < 6; k++) {
      const q = k * TAU / 6;
      line(led[0] + Math.cos(q) * 8, led[1] + Math.sin(q) * 8, led[0] + Math.cos(q) * 10, led[1] + Math.sin(q) * 10, K, 1);
    }
    const hx = 107, hy = 52;
    part(() => ell(hx, hy, 25, 25, ball(hx, hy, 25, 25, 0.12, 0.92)), 3);
    part(() => ell(hx + 3, hy - 3, 18, 18, W), 2);
    const spin = t * TAU / 12;
    for (let k = 0; k < 4; k++) {
      const q = spin + k * TAU / 4;
      const p = [[hx + 3, hy - 3]];
      for (let i = 0; i <= 8; i++) {
        const a = q + i / 8 * 0.7;
        p.push([hx + 3 + Math.cos(a) * 17, hy - 3 + Math.sin(a) * 17]);
      }
      inside(() => poly(p, (x, y) => (bay(x, y) < 0.14 + Math.hypot(x - hx - 3, y - hy + 3) / 40 ? K : W)));
      path([[hx + 3, hy - 3], [hx + 3 + Math.cos(q) * 16, hy - 3 + Math.sin(q) * 16]], K, 1);
    }
    part(() => ell(hx + 3, hy - 3, 5, 5, ball(hx + 3, hy - 3, 5, 5, 0, 0.7)), 2);
    arc(hx, hy, 22, 22, 3.4, 4.4, W, 2);
    // 回転の風
    for (let k = 0; k < 2; k++) {
      const q = spin / 2 + k * Math.PI;
      arc(hx, hy, 33, 33, q, q + 0.8, K, 2);
      arc(hx, hy, 38, 38, q + 0.2, q + 0.6, K, 1);
    }
    for (const [at, x, y, r] of [[0, 70, 30, 10], [12, 132, 98, 9], [24, 44, 66, 8], [36, 136, 20, 8], [6, 112, 116, 6], [30, 40, 34, 6]]) {
      twinkle(t * 2, at, x, y, r, 18);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    out = cur = main; clip = false;
    art(((Math.floor(frame) % 24) + 24) % 24);
    for (let i = 0; i < N * N; i++) screen[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_nail_polisher_mono;
},
function(){
const armadillo_shell_band_mono = (() => {
  // 蛇腹に畳むアルマジロの帯甲羅　12fps・36コマ
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N);
  let out = main, cur = main, clip = false, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃度 d（0=白、1=黒）の網点
  const T = d => (x, y) => (bay(x, y) < d ? K : W);
  const G = (x0, y0, d0, x1, y1, d1) => {
    const ax = x1 - x0, ay = y1 - y0, l = ax * ax + ay * ay;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / l) ? K : W);
  };
  // 左上光源の球面陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l ? K : W;
  };
  // 円筒陰影（vert=true は縦軸の円筒）
  const tube = (c, r, lo, hi, vert = true) => (x, y) => {
    const u = ((vert ? x : y) - c) / r;
    const d = lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.08);
    return bay(x, y) < d ? K : W;
  };
  const hatch = (gap, a, b, w = 1) => (x, y) => ((((x * a + y * b) % gap) + gap) % gap < w ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    const ex = rx + 0.35, ey = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ex, v = ((y - cy) * ca - (x - cx) * sa) / ey;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  const discs = {};
  function disc(r) {
    let o = discs[r];
    if (!o) {
      o = discs[r] = [];
      const n = Math.ceil(r + 0.35), m = (r + 0.35) * (r + 0.35);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= m) o.push(a, b);
    }
    return o;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else {
        const o = disc((w - 1) / 2), rx = Math.round(x), ry = Math.round(y);
        for (let k = 0; k < o.length; k += 2) px(rx + o[k], ry + o[k + 1], c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 16) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      const k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      r.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // すでに描いた面の内側だけに描く
  function inside(fn) { const p = clip; clip = true; fn(); clip = p; }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, t = 2, edge = K) {
    temp.fill(0);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = out;
    if (bx1 < bx0) return;
    const o = ring(t);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        out[i] = temp[i];
        if (temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N]) continue;
        for (let k = 0; k < o.length; k += 2) {
          const X = x + o[k], Y = y + o[k + 1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !temp[Y * N + X]) out[Y * N + X] = edge;
        }
      }
    }
  }
  const rings = {};
  function ring(t) {
    let o = rings[t];
    if (!o) {
      o = rings[t] = [];
      for (let k = 1; k <= t; k++) {
        o.push(k, 0, -k, 0, 0, k, 0, -k);
        if (k < t) o.push(k, k, -k, k, k, -k, -k, -k);
      }
    }
    return o;
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const po = out, pc = cur;
      out = cur = new Uint8Array(N * N);
      fn();
      L = store[key] = out;
      out = po; cur = pc;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) out[i] = L[i];
  }
  // 黒ふち付きの四芒星
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 0.5) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r = 7, len = 10) {
    const u = (t - at + 480) % 48;
    if (u < len) spark(x, y, r * Math.sin((u + 0.5) / len * Math.PI));
  }
  const rot = (p, cx, cy, a) => p.map(q => {
    const dx = q[0] - cx, dy = q[1] - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  });
  // 黒ふちの白い帯（熱波・リボン等）
  function ribbon(p, w, c = W, t = 2) { part(() => path(p, c, w), t); }

  function body(br) {
    const H = 92 + br * 7, base = 126;
    const half = 62 - br * 2;
    const topY = x => base - H * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x - 78) / (half + 2), 2.4)));
    // 足
    bake("feet", () => {
    for (const [x, d] of [[36, 0], [57, 1], [101, 1], [122, 0]]) {
      part(() => ell(x, 134 - d * 2, 10, 9, ball(x, 134 - d * 2, 10, 9, 0.25, 0.9)), 2);
      for (let i = -1; i <= 1; i++) part(() => line(x + i * 6, 139 - d * 2, x + i * 7, 143 - d * 2, W, 2), 1);
    }
    });
    const dome = [];
    for (let i = 0; i <= 44; i++) { const x = 78 - half + i / 44 * half * 2; dome.push([x, topY(x)]); }
    const rim = bez([78 + half, base], [108, base + 12], [48, base + 12], [78 - half, base], 24);
    const outline = dome.concat(rim);
    part(() => poly(outline, ball(62, 66, half + 22, H, 0.18, 0.9)), 3);
    // 肩と腰の甲（亀甲模様）
    function scutes(x0, x1) {
      for (let r = 0; r < 14; r++) for (let c = 0; c < 8; c++) {
        const x = x0 + c * 9 + (r % 2 ? 4.5 : 0), y = 36 + r * 8 - br * (r < 8 ? 3 : 1);
        if (x < x0 - 2 || x > x1 + 2 || y < topY(x) - 4 || y > 132) continue;
        inside(() => {
          ell(x, y, 4.6, 4.2, K);
          ell(x, y, 3.2, 2.8, T(0.12 + Math.abs(x - 62) / 260));
          px(x + 1, y + 1, K); px(x + 2, y + 1, K);
        });
      }
    }
    scutes(78 - half + 3, 78 - half * 0.62);
    scutes(78 + half * 0.64, 78 + half - 2);
    // 九本の帯
    const spread = 1 + br * 0.09;
    for (let i = 0; i < 9; i++) {
      const o = (i - 4) * 8.9 * spread;
      const edgeX = (s, w) => 78 + o * s + w;
      const p = [], q = [];
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        const bulge = 0.78 + Math.sin(u * Math.PI * 0.72 + 0.25) * 0.36;
        const w = 3.5;
        const yl = topY(edgeX(0.78, -w)) + u * (base + 8 - topY(edgeX(0.78, -w)));
        const yr = topY(edgeX(0.78, w)) + u * (base + 8 - topY(edgeX(0.78, w)));
        p.push([edgeX(bulge, -w), yl]);
        q.push([edgeX(bulge, w), yr]);
      }
      part(() => poly(p.concat(q.slice().reverse()), (x, y) => {
        const lit = clamp((x - 20) / 130) * 0.55 + clamp((y - 40) / 110) * 0.35;
        return bay(x, y) < lit + 0.04 ? K : W;
      }), 2);
      path(p.slice(1, 14).map(v => [v[0] + 2, v[1]]), W, 1);
      path(q.slice(1, 14).map(v => [v[0] - 2, v[1]]), T(0.7), 2);
      for (let k = 2; k < 14; k += 2) {
        const mx = (p[k][0] + q[k][0]) / 2, my = (p[k][1] + q[k][1]) / 2;
        ell(mx, my, 1, 1, K);
        px(mx - 1, my - 2, W);
      }
    }
    // 下縁
    const lip = rim.map(v => [v[0], v[1] - 2]);
    part(() => path(lip, hatch(4, 1, 0, 2), 6), 2);
    path(lip.slice(3, 21).map(v => [v[0], v[1] - 2]), W, 1);
    path(dome.slice(5, 20).map(v => [v[0] + 1, v[1] + 4]), W, 2);
    if (br > 0.6) for (const [x, s] of [[20, -1], [136, 1]]) { line(x, 46, x + s * 3, 40, K, 2); line(x + s * 3, 56, x + s * 7, 53, K, 2); }
  }

  function art(t) {
    // 伸縮は往復で同じ姿勢になるので、甲羅は姿勢ごとに一度だけ描く
    const k = t <= 9 ? t : t <= 27 ? 18 - t : t - 36;
    bake(k, () => body(Math.sin(k * TAU / 36)));
    twinkle(t * 4 / 3, 8, 46, 44, 8);
    twinkle(t * 4 / 3, 32, 96, 34, 6);
  }

  return function(frame = 0) {
    main.fill(0);
    out = cur = main; clip = false;
    art(((Math.floor(frame) % 36) + 36) % 36);
    for (let i = 0; i < N * N; i++) screen[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return armadillo_shell_band_mono;
},
function(){
const vein_butterfly_needle_mono = (() => {
  // 翼を広げた小さな翼状採血針　1-bit 12fps 48コマ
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

  const WING = [[7, -13], [20, -27], [38, -34], [53, -31], [60, -20], [57, -8], [47, -1], [56, 8], [55, 21], [44, 30], [29, 30], [16, 20], [7, 10]];
  const TUBE = bez([78, 92], [82, 156], [4, 144], [30, 112], 24).concat(bez([30, 112], [56, 80], [70, 150], [122, 126], 24).slice(1));

  function wing(side, fold) {
    const sx = 1 - 0.36 * fold;
    const at = (x, y) => [78 + side * x * sx, 62 + y - fold * x * 0.2];
    part(() => {
      P(WING.map(q => at(q[0], q[1])), grad(78 + side * 8, 40, 78 + side * 60, 96, 0.08, 0.5));
      path([[9, -12], [22, -25], [39, -30], [52, -27], [55, -19], [52, -10], [43, -4], [13, -2]].map(q => at(q[0], q[1])), W, 3);
      path([[13, 3], [44, 4], [51, 11], [50, 20], [42, 26], [30, 26], [19, 18]].map(q => at(q[0], q[1])), W, 2);
      for (let k = 0; k < 4; k++) {
        const x = 20 + k * 8;
        path([at(x, -17 - k), at(x + 1, 14 - k)], K, 3);
        path([at(x + 3, -17 - k), at(x + 4, 14 - k)], W, 1);
      }
      path([at(10, 0), at(46, -2)], K, 1);
    }, 2);
  }

  function art(t, ph) {
    const fold = ease(t, 6, 18) - ease(t, 28, 40);
    part(() => path(TUBE, W, 7), 2);
    path(TUBE.map(q => [q[0] + 1, q[1] + 1]), G(0.4), 2);
    path(TUBE.map(q => [q[0] - 1, q[1] - 1]), W, 2);
    for (let k = 0; k < 3; k++) {
      const q = TUBE[Math.floor(mod(t / 48 + k / 3, 1) * (TUBE.length - 1))];
      E(q[0], q[1], 2, 2, K);
      px(q[0] - 1, q[1] - 1, W);
    }
    part(() => {
      T(120, 127, 135, 119, 8, 8, cylY(112, 134, 0, 0.7));
      for (let k = 0; k < 4; k++) L(123 + k * 4, 118 - k * 2, 128 + k * 4, 132 - k * 2, K);
    }, 2);
    part(() => T(136, 118, 142, 115, 4, 4, G(0.75)), 2);

    wing(-1, fold);
    wing(1, fold);

    // 針（斜めに研いだ刃先）
    part(() => {
      P([[76, 12], [80, 20], [80, 46], [76, 46]], W);
      L(79, 20, 79, 46, G(0.6), 1);
      L(76, 14, 79, 21, K);
    }, 2);
    part(() => T(78, 45, 78, 54, 4, 6, cyl(72, 84, 0, 0.7)), 2);
    part(() => {
      T(78, 58, 78, 86, 9, 9, cyl(69, 88, 0.05, 0.85));
      for (let k = 0; k < 5; k++) L(70, 60 + k * 6, 86, 60 + k * 6, K);
      R(73, 57, 2, 30, W);
    }, 2);
    part(() => T(78, 88, 78, 95, 6, 5, G(0.65)), 2);

    twinkle(t, 2, 79, 14, 8);
    twinkle(t, 22, 40, 42, 7);
    twinkle(t, 34, 118, 42, 7);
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
return vein_butterfly_needle_mono;
},
function(){
const perforating_tracing_wheel_mono = (() => {
  // 紙に点線の切り取り目を刻むルレット　1-bit 12fps 48コマ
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

  const CX = 50, CY = 94;

  function paper() {
    part(() => {
      P([[16, 120], [112, 108], [142, 129], [44, 143]], (x, y) => (noise(x, y) < 0.035 ? K : W));
      P([[112, 108], [142, 129], [123, 122]], G(0.45));
      for (let k = 0; k < 3; k++) L(22 + k * 14, 122 + k * 8, 100 + k * 12, 113 + k * 8, G(0.25));
    }, 2);
  }

  function art(t, ph) {
    bake("paper", paper);
    // 刻まれた点線が後ろへ流れる
    for (let k = 0; k < 11; k++) {
      const x = 52 + mod(k * 8 + t * 2 / 3, 80);
      const y = 129 - (x - 52) * 0.11;
      R(x, y, 4, 2, K);
      px(x + 1, y + 2, K);
    }
    const a = t / 48 * TAU * 4 / 16;
    part(() => {
      for (let i = 0; i < 16; i++) {
        const q = a + i * TAU / 16;
        P([spin([CX + 25, CY - 6], CX, CY, q), [CX + Math.cos(q) * 36, CY + Math.sin(q) * 36], spin([CX + 25, CY + 6], CX, CY, q)], ball(CX, CY, 38, 38, 0.05, 0.75));
      }
      E(CX, CY, 27, 27, ball(CX, CY, 29, 29, 0, 0.8));
    }, 2);
    arc(CX, CY, 21, 21, 0, TAU, K, 2);
    arc(CX, CY, 19, 19, 2.6, 4.9, W, 2);
    for (let i = 0; i < 4; i++) {
      const q = a + i * TAU / 4;
      part(() => E(CX + Math.cos(q) * 13, CY + Math.sin(q) * 13, 3, 3, G(0.85)), 1, W);
    }

    // 二股の金具
    part(() => {
      T(CX, CY, 88, 60, 6, 6, grad(64, 70, 74, 84, 0, 0.7));
      L(CX + 2, CY - 6, 84, 58, W, 2);
      L(CX + 8, CY - 1, 86, 64, K, 1);
    }, 2);
    part(() => E(CX, CY, 7, 7, ball(CX, CY, 8, 8, 0, 0.7)), 2);
    L(CX - 3, CY + 3, CX + 3, CY - 3, K, 2);

    // 口金と木の握り
    part(() => {
      T(85, 63, 97, 52, 9, 9, grad(86, 51, 98, 65, 0, 0.75));
      L(87, 53, 97, 64, K, 2);
      L(92, 49, 102, 60, K, 1);
    }, 2);
    part(() => {
      T(100, 49, 130, 24, 9, 13, (x, y) => {
        const q = (x - 100) * 0.64 + (y - 49) * 0.77;
        const s = (x - 100) * 0.77 - (y - 49) * 0.64;
        if (mod(q + Math.sin(s / 6) * 2.5, 6) < 1) return K;
        return bay(x, y) < clamp(0.45 + q * 0.04) ? K : W;
      });
      path(bez([100, 42], [110, 33], [118, 23], [130, 15], 10), W, 2);
    }, 2);
    part(() => E(132, 22, 5, 5, ball(132, 22, 6, 6, 0.1, 0.9)), 1);

    for (let i = 0; i < 4; i++) {
      const q = Math.PI * (0.62 + i * 0.3);
      twinkle(t, i * 12, CX + Math.cos(q) * 36, CY + Math.sin(q) * 36, 7);
    }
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
return perforating_tracing_wheel_mono;
},
function(){
const tatami_low_writing_desk_mono = (() => {
  // 筆入れ引き出し付きの和風文机　1-bit 12fps 48コマ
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

  const wood = (x, y) => {
    if (mod(y + Math.sin(x / 11) * 2.4 + Math.sin(x / 29) * 3, 7) < 1) return bay(x, y) < 0.3 ? K : W;
    return bay(x, y) < 0.84 ? K : W;
  };

  function desk() {
    // 脚板
    part(() => {
      P([[18, 92], [36, 92], [34, 118], [38, 134], [15, 134], [21, 118]], wood);
      L(21, 94, 23, 118, W, 2);
    }, 2);
    part(() => P([[36, 92], [92, 92], [92, 100], [36, 100]], G(0.9)), 2);
    L(38, 94, 90, 94, W);
    part(() => {
      P([[132, 92], [142, 92], [139, 116], [142, 130], [132, 132]], G(0.92));
    }, 2);
    // 引き出し箱
    part(() => {
      R(90, 92, 44, 40, wood);
      R(92, 94, 40, 1, W);
      R(92, 114, 40, 17, K);
    }, 2);
    part(() => R(94, 115, 36, 14, wood), 1, W);
    part(() => E(112, 122, 6, 2, W), 2);
    part(() => R(86, 132, 52, 4, wood), 2);
    // 天板
    part(() => {
      P([[25, 62], [131, 62], [143, 82], [13, 82]], (x, y) => {
        if (mod(y + Math.sin(x / 14) * 1.6, 5) < 1 && noise(x >> 3, y >> 1) < 0.7) return bay(x, y) < 0.7 ? K : W;
        return bay(x, y) < 0.34 + (x - 13) * 0.0025 ? K : W;
      });
      L(23, 63, 133, 63, W);
    }, 2);
    part(() => R(13, 83, 131, 8, wood), 2);
    L(14, 84, 142, 84, W, 2);
    // 半紙と筆文字
    part(() => P([[34, 66], [78, 66], [80, 79], [28, 79]], W), 1);
    for (let k = 0; k < 3; k++) {
      const x = 39 + k * 13;
      path([[x, 69], [x + 6, 68]], K, 2);
      path([[x + 3, 68], [x + 2, 75], [x - 1, 77]], K, 2);
      L(x + 1, 73, x + 7, 75, K);
    }
    R(72, 75, 4, 3, K);
    // 硯と墨
    part(() => {
      P([[86, 66], [108, 66], [111, 79], [85, 79]], G(0.95));
      P([[89, 68], [105, 68], [106, 73], [89, 73]], K);
      L(87, 67, 107, 67, W);
      L(90, 76, 107, 76, W);
      L(91, 71, 97, 69, W);
    }, 1, W);
    // 筆立てと筆
    for (const [x0, x1, y1] of [[120, 112, 30], [124, 126, 24], [128, 139, 32]]) {
      part(() => T(x0, 58, x1, y1 + 10, 2, 2, G(0.3)), 1);
      part(() => P([[x1 - 3, y1 + 10], [x1 - 2, y1 + 3], [x1 + (x1 - x0) * 0.2, y1 - 4], [x1 + 3, y1 + 4], [x1 + 3, y1 + 10]], G(0.9)), 1);
      L(x1 - 2, y1 + 9, x1 + 2, y1 + 9, W);
    }
    part(() => {
      R(114, 52, 21, 23, cyl(114, 135, 0, 0.8));
      E(124, 75, 10, 3, cyl(114, 135, 0, 0.8));
      for (let x = 117; x < 134; x += 5) L(x, 58, x, 72, K);
      R(114, 61, 21, 3, K);
      for (let x = 116; x < 134; x += 4) px(x, 62, W);
    }, 2);
    part(() => E(124, 52, 10, 3, G(0.9)), 1, W);
  }

  function art(t, ph) {
    bake("desk", desk);
    const d = Math.round(9 * (ease(t, 6, 16) - ease(t, 30, 40)));
    const x = 94 + Math.round(d * 0.3), y = 96 + d;
    part(() => R(94, 96, 36, 16, K), 1);
    if (d > 1) {
      part(() => {
        P([[94, 96], [130, 96], [x + 36, y], [x, y]], G(0.55));
        L(94, 96, x, y, W, 2);
        L(130, 96, x + 36, y, W, 2);
        L(98, 98 + d * 0.3, 122, 99 + d * 0.3, W, 2);
      }, 1);
    }
    part(() => {
      R(x, y, 36, 15, wood);
      R(x + 1, y + 1, 34, 1, W);
    }, 2);
    part(() => E(x + 18, y + 8, 6, 2, W), 2);
    px(x + 16, y + 8, K); px(x + 17, y + 8, K); px(x + 18, y + 8, K);
    twinkle(t, 18, x + 27, y + 4, 6);
    twinkle(t, 36, 98, 70, 5);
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
return tatami_low_writing_desk_mono;
},
function(){
const talkbox_tube_pedal_mono = (() => {
  // 透明チューブが伸びる音響トークボックス　1-bit 12fps 48コマ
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

  const PIPE = bez([46, 88], [14, -6], [128, -8], [114, 66], 40);
  const metal = (x, y) => {
    if (noise(x >> 3, y) < 0.14) return bay(x, y) < 0.25 ? K : W;
    return bay(x, y) < 0.42 + (x - 78) * 0.003 ? K : W;
  };

  function box() {
    part(() => {
      P([[14, 106], [142, 106], [139, 137], [17, 137]], grad(14, 106, 40, 150, 0.6, 0.9));
      L(16, 108, 140, 108, W, 2);
      R(30, 116, 42, 13, W);
      for (let k = 0; k < 6; k++) R(34 + k * 6, 119, 3, 7 - (k % 3) * 2, K);
      for (let k = 0; k < 5; k++) R(96 + k * 7, 115, 3, 15, K);
    }, 2);
    part(() => {
      P([[26, 78], [130, 78], [142, 105], [14, 105]], metal);
      L(27, 79, 129, 79, W, 2);
      L(26, 80, 15, 103, W);
    }, 2);
    for (const [x, y] of [[29, 83], [127, 83], [21, 100], [135, 100]]) {
      part(() => E(x, y, 3, 2, W), 1);
      L(x - 1, y + 1, x + 1, y - 1, K);
    }
    // 踏みスイッチ
    part(() => E(78, 97, 17, 7, G(0.65)), 2);
    part(() => { R(69, 87, 19, 10, cyl(69, 88, 0, 0.8)); E(78, 97, 9, 3, cyl(69, 88, 0, 0.8)); }, 2);
    part(() => E(78, 87, 10, 4, ball(78, 87, 11, 5, 0, 0.6)), 1);
    // つまみ
    for (const x of [104, 122]) {
      part(() => { E(x, 93, 7, 5, G(0.92)); R(x - 7, 89, 15, 4, G(0.92)); }, 1, W);
      part(() => E(x, 89, 7, 4, ball(x, 89, 8, 5, 0.1, 0.8)), 1);
      L(x, 89, x - 3, 86, K, 2);
    }
    // 管の差し込み口
    part(() => { E(46, 93, 11, 5, G(0.3)); R(39, 85, 15, 8, cyl(39, 54, 0, 0.85)); E(46, 85, 7, 3, W); }, 2);
  }

  function art(t, ph) {
    bake("box", box);
    part(() => path(PIPE, W, 11), 2);
    path(PIPE.map(q => [q[0] + 3, q[1] + 1]), G(0.45), 2);
    path(PIPE.map(q => [q[0] - 2, q[1] - 1]), W, 3);
    // 管を駆け上がる音の光
    for (let k = 0; k < 3; k++) {
      const s = mod(t / 48 * 2 + k / 3, 1);
      const i = 1 + Math.floor(s * (PIPE.length - 3));
      const a = PIPE[i - 1], b = PIPE[i + 1], m = PIPE[i];
      const q = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const v = [[-4, -4], [1, 0], [-4, 4]].map(p => spin([m[0] + p[0], m[1] + p[1]], m[0], m[1], q));
      path(v, K, 3);
      path(v.map(p => [p[0] + Math.cos(q) * 4, p[1] + Math.sin(q) * 4]), W, 2);
    }
    part(() => { T(114, 62, 113, 74, 7, 6, cyl(107, 121, 0.1, 0.9)); L(108, 66, 120, 67, K, 2); }, 2);
    const on = t % 24 < 16;
    part(() => E(46, 103 - 2, 0.5, 0.5, K), 0);
    part(() => E(62, 91, 4, 3, on ? W : G(0.8)), 2);
    if (on) for (let i = 0; i < 6; i++) {
      const q = Math.PI + i * Math.PI / 5;
      L(62 + Math.cos(q) * 8, 90 + Math.sin(q) * 7, 62 + Math.cos(q) * 12, 90 + Math.sin(q) * 10, W, 2);
    }
    const r = mod(t, 16);
    for (let k = 0; k < 2; k++) {
      const s = 8 + k * 7 + r * 0.4;
      if (s < 20) { part(() => arc(114, 70, s, s, -0.45, 0.55, W, 2), 1); }
    }
    twinkle(t, 10, 64, 22, 8);
    twinkle(t, 32, 134, 112, 6);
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
return talkbox_tube_pedal_mono;
},
function(){
const diffraction_grating_star_mono = (() => {
  // 格子越しに光が虹へ分かれる回折実験　1-bit 12fps 48コマ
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

  const OX = 82, OY = 78;
  const BANDS = [G(1), H(4, 1, 1, 2), G(0.5), W, H(4, 0, 1, 2), (x, y) => (mod(x, 4) < 2 && mod(y, 4) < 2 ? K : W), G(0.78)];

  function fan() {
    for (let i = 0; i < 7; i++) {
      const a = -0.98 + i * 0.28, b = a + 0.28, len = i % 2 ? 52 : 58;
      part(() => {
        P([[OX, OY], [OX + Math.cos(a) * len, OY + Math.sin(a) * len], [OX + Math.cos((a + b) / 2) * (len + 3), OY + Math.sin((a + b) / 2) * (len + 3)], [OX + Math.cos(b) * len, OY + Math.sin(b) * len]], BANDS[i]);
      }, 1);
    }
  }

  function stand() {
    part(() => P([[50, 132], [88, 132], [98, 144], [42, 144]], grad(42, 132, 98, 144, 0.55, 0.95)), 2);
    L(51, 134, 86, 134, W, 2);
    part(() => R(64, 122, 10, 12, cyl(64, 74, 0, 0.8)), 2);
    part(() => {
      P([[52, 14], [84, 24], [84, 132], [52, 124]], G(0.94));
      L(53, 16, 53, 122, W, 2);
      L(55, 16, 83, 25, W);
    }, 2);
    part(() => P([[59, 25], [78, 31], [78, 121], [59, 116]], (x, y) => (mod(x, 3) === 0 ? K : bay(x, y) < 0.12 ? K : W)), 1, W);
    for (const [x, y] of [[56, 20], [80, 28], [56, 119], [80, 127]]) part(() => E(x, y, 2, 2, W), 1);
  }

  function art(t, ph) {
    bake("fan", fan);
    // 虹の帯を走る光の粒
    for (let i = 0; i < 7; i++) {
      const a = -0.84 + i * 0.28;
      const d = 14 + mod(t * 1 + i * 13, 42);
      const x = OX + Math.cos(a) * d, y = OY + Math.sin(a) * d;
      part(() => P([[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3]], W), 1);
    }
    bake("stand", stand);
    part(() => R(16, 73, 44, 11, W), 2);
    for (let x = 18 + mod(t / 2, 8); x < 56; x += 8) path([[x, 75], [x + 3, 78], [x, 81]], K, 1);
    L(59, 78, 82, 78, W, 5);
    L(59, 75, 82, 75, K);
    L(59, 81, 82, 81, K);
    const r = 11 + 3 * Math.sin(ph * 3);
    part(() => {
      for (let i = 0; i < 8; i++) {
        const q = i * TAU / 8, len = i % 2 ? r * 0.65 : r;
        P([[OX + Math.cos(q - 0.5) * 4, OY + Math.sin(q - 0.5) * 4], [OX + Math.cos(q) * len, OY + Math.sin(q) * len], [OX + Math.cos(q + 0.5) * 4, OY + Math.sin(q + 0.5) * 4]], W);
      }
      E(OX, OY, 5, 5, W);
    }, 2);
    twinkle(t, 4, 132, 26, 8);
    twinkle(t, 20, 140, 116, 7);
    twinkle(t, 34, 30, 56, 6);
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
return diffraction_grating_star_mono;
}
]);
