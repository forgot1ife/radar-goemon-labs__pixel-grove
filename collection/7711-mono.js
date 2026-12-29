window.pixelBatch("7711-mono",[
function(){
const toy_ribbon_wand_star_mono = (() => {
  // 星の先から虹のリボンが舞う体操玩具　12fps・24コマ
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

  const fills = [
    W,
    (x, y) => ((x % 5 < 2 && y % 5 < 2) ? K : W),
    hatch(5, 1, 1, 2),
    T(0.78)
  ];
  function starPts(cx, cy, R, r, a) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5;
      p.push([cx + Math.cos(q) * (i % 2 ? r : R), cy + Math.sin(q) * (i % 2 ? r : R)]);
    }
    return p;
  }
  function art(t) {
    const ph = t * TAU / 24;
    const sway = Math.sin(ph) * 0.13;
    const sx = 52 + Math.sin(ph) * 2, sy = 52 + Math.cos(ph) * 2;
    const ends = [[135, 24], [137, 62], [130, 98], [102, 132]];
    for (let k = 3; k >= 0; k--) {
      const [ex, ey] = ends[k];
      const dx = ex - sx, dy = ey - sy, l = Math.hypot(dx, dy);
      const top = [], bot = [], mid = [];
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const w = Math.sin(u * 8 - ph + k * 1.6) * 9 * u;
        const x = sx + dx * u - dy / l * w, y = sy + dy * u + dx / l * w;
        const half = 3 + 4 * Math.abs(Math.cos(u * 7 - ph + k)) * Math.min(1, u * 3);
        top.push([x - dy / l * half, y + dx / l * half]);
        bot.push([x + dy / l * half, y - dx / l * half]);
        mid.push([x, y]);
      }
      part(() => poly(top.concat(bot.reverse()), fills[k]), 2);
      path(mid.slice(3, 26), k === 3 ? W : K, 1);
    }
    // 持ち手
    part(() => line(sx - 3, sy + 8, 24, 137, W, 9), 2);
    line(sx - 1, sy + 14, 27, 135, T(0.5), 2);
    for (let i = 0; i < 4; i++) {
      const u = 0.62 + i * 0.09;
      const x = sx - 3 + (27 - sx) * u, y = sy + 8 + (129 - sy) * u;
      line(x - 5, y - 2, x + 4, y + 4, K, 2);
    }
    part(() => ell(23, 137, 5, 5, ball(23, 137, 5, 5, 0, 0.8)), 2);
    // 星
    const o = starPts(sx, sy, 34, 16, sway);
    part(() => poly(o, W), 3);
    for (let i = 0; i < 10; i += 2) {
      const a = o[i], b = o[(i + 1) % 10];
      part(() => poly([[sx, sy], a, b], G(sx, sy, 0.12, a[0], a[1], 0.62)), 1);
      line(sx, sy, a[0], a[1], K, 1);
    }
    const inner = starPts(sx, sy, 14, 7, sway);
    part(() => poly(inner, W), 1);
    ell(sx - 3, sy - 4, 2, 2, T(0.3));
    twinkle(t * 2, 0, sx - 20, sy - 30, 8, 14);
    twinkle(t * 2, 16, 118, 40, 7, 14);
    twinkle(t * 2, 32, 74, 110, 7, 14);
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
return toy_ribbon_wand_star_mono;
},
function(){
const slackline_balance_strap_mono = (() => {
  // 二本の木に張られたしなる黄色の綱渡り帯　12fps・32コマ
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

  function tree(x, seed) {
    part(() => poly([[x - 9, 36], [x + 9, 36], [x + 11, 126], [x + 16, 134], [x - 16, 134], [x - 11, 126]], tube(x, 13, 0.3, 0.98)), 2);
    for (let i = 0; i < 16; i++) {
      const bx = x - 7 + hash(seed, i) * 13, by = 46 + i * 5.3;
      line(bx, by, bx + 1, by + 6, K, 1);
      line(bx + 2, by + 1, bx + 3, by + 5, W, 1);
    }
    // 葉を一枚ずつ重ねた樹冠
    for (const [n, rad, ly, dark] of [[11, 14, 33, 0.75], [8, 10, 29, 0.45], [5, 5, 24, 0.15]]) {
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + hash(seed, n + i) * 0.5;
        const cx = x + Math.cos(a) * rad, cy = ly + Math.sin(a) * rad * 0.8;
        part(() => ell(cx, cy, 7.5, 4, G(cx - 5, cy - 5, 0, cx + 5, cy + 5, dark), a), 1);
        line(cx - Math.cos(a) * 4, cy - Math.sin(a) * 4, cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, dark > 0.5 ? W : K, 1);
      }
    }
  }
  function ground() {
    for (const [cx, s] of [[30, 1], [126, 5]]) {
      part(() => ell(cx, 137, 18, 7, G(0, 131, 0.15, 0, 144, 0.8)), 2);
      for (let i = 0; i < 10; i++) {
        const x = cx - 14 + i * 3.1, h = 4 + hash(s, i) * 6;
        part(() => poly([[x - 2, 135], [x + (i % 2 ? 2 : -1), 134 - h], [x + 2, 135]], W), 1);
      }
    }
  }
  function art(t) {
    let dip;
    if (t < 8) dip = 36 * Math.sin(t / 8 * Math.PI / 2);
    else if (t < 11) dip = 36;
    else { const u = t - 11; dip = 36 * Math.cos(u / 21 * Math.PI * 3.5) * Math.pow(1 - u / 21, 1.3); }
    bake("trees", () => { tree(30, 3); tree(126, 8); ground(); });
    const y0 = 78;
    const curve = off => {
      const p = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const tri = u < 0.5 ? u * 2 : (1 - u) * 2;
        p.push([28 + u * 100, y0 + off + dip * (tri * 0.55 + Math.sin(u * Math.PI) * 0.45)]);
      }
      return p;
    };
    const top = curve(-6), bot = curve(7);
    part(() => poly(top.concat(bot.slice().reverse()), W), 2);
    inside(() => poly(top.concat(bot.slice().reverse()), (x, y) => ((x + y) % 4 === 0 && (x - y + 256) % 4 < 2 ? K : W)));
    path(curve(-3), K, 1);
    path(curve(4), K, 1);
    path(curve(6), T(0.55), 2);
    for (const x of [28, 128]) {
      part(() => rect(x - 11, y0 - 9, 23, 19, hatch(4, 0, 1, 2)), 2);
      line(x - 9, y0 - 7, x + 9, y0 - 7, W, 1);
    }
    // ラチェット
    part(() => rect(108, curve(0)[33][1] - 9, 13, 14, tube(114, 8, 0.05, 0.9)), 2);
    const ry = curve(0)[33][1];
    part(() => line(113, ry - 8, 122, ry - 19, T(0.7), 5), 2);
    ell(114, ry - 2, 3, 3, K);
    const mid = curve(0)[20][1];
    if (t >= 3 && t < 13) {
      for (const s of [-1, 1]) {
        line(78 + s * 14, mid + 16, 78 + s * 20, mid + 22, K, 2);
        line(78 + s * 4, mid + 17, 78 + s * 5, mid + 25, K, 2);
      }
    }
    if (t >= 14 && t < 21) {
      for (const s of [-1, 0, 1]) line(78 + s * 18, mid - 14, 78 + s * 23, mid - 24 + Math.abs(s) * 2, K, 2);
    }
    twinkle(t * 1.5, 20, 58, 30, 7);
    twinkle(t * 1.5, 40, 96, 126, 6);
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
return slackline_balance_strap_mono;
},
function(){
const quilted_liner_coat_mono = (() => {
  // 瓢箪模様の縫い目が走るオリーブ中綿コート　12fps・36コマ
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

  function art(t) {
    const br = Math.sin(t * TAU / 36);
    const bx = x => 78 + (x - 78) * (1 + br * 0.025);
    const P = p => p.map(q => [bx(q[0]), q[1] - (q[1] < 80 ? br * 1.5 : 0)]);
    const cloth = (x, y) => (bay(x, y) < 0.56 ? K : W);
    const shade = (x, y) => (bay(x, y) < 0.72 ? K : W);
    function gourd(x, y, dark) {
      const ox = Math.round(x), oy = Math.round(y + br);
      if (ox < bx0 - 7 || ox > bx1 + 7 || oy < by0 - 11 || oy > by1 + 9) return;
      const both = (grow, c) => {
        ell(ox, oy - 5, 3.4 + grow, 3.4 + grow, c);
        ell(ox, oy + 3, 5.4 + grow, 5.2 + grow, c);
        rect(ox - 1 - grow, oy - 4, 3 + grow * 2, 4, c);
      };
      inside(() => {
        both(2, K);
        both(1, W);
        both(0, ball(ox - br * 2, oy + 1, 9, 11, dark * 0.3, dark + 0.3));
        line(ox - 2, oy - 1, ox + 2, oy - 1, W, 1);
        line(ox, oy - 9, ox + 2, oy - 12, W, 1);
      });
    }
    function quilt(dark) {
      for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
        const x = 2 + c * 19 + (r % 2 ? 9 : 0), y = 37 + r * 22;
        gourd(bx(x), y, dark * 0.65);
      }
    }
    for (const s of [-1, 1]) {
      const m = q => [78 + s * (q[0] - 78), q[1]];
      const sleeve = P([[48, 32], [32, 40], [20, 72], [13, 122], [36, 128], [42, 90], [52, 66]].map(m));
      part(() => { poly(sleeve, s < 0 ? cloth : shade); quilt(s < 0 ? 0.45 : 0.75); }, 2);
      const cuff = P([[13, 118], [37, 123], [36, 132], [12, 127]].map(m));
      part(() => poly(cuff, hatch(3, 1, 0, 2)), 2);
      path(P([[48, 40], [40, 62], [38, 92]].map(m)), K, 1);
    }
    const body = P([[56, 22], [100, 22], [116, 34], [112, 68], [117, 140], [39, 140], [44, 68], [40, 34]]);
    part(() => { poly(body, cloth); quilt(0.55); }, 2);
    inside(() => {
      poly(P([[104, 68], [117, 68], [117, 140], [108, 140]]), (x, y) => (bay(x, y) < 0.45 ? K : 0));
    });
    path(P([[41, 135], [115, 135]]), K, 2);
    for (let x = 43; x < 114; x += 5) line(bx(x), 138, bx(x) + 2, 138, K, 1);
    // ポケット
    for (const x of [48, 90]) {
      const k = P([[x, 108], [x + 18, 108]]);
      line(k[0][0], 108, k[1][0], 106 + (x > 78 ? 4 : 0), K, 3);
    }
    // 前立て
    part(() => rect(72, 34, 13, 105, tube(78, 9, 0, 0.6)), 1);
    line(74, 36, 74, 136, (x, y) => (y % 4 < 2 ? K : W), 1);
    line(82, 36, 82, 136, (x, y) => (y % 4 < 2 ? K : W), 1);
    for (let i = 0; i < 5; i++) {
      const y = 44 + i * 21;
      part(() => ell(78, y, 4, 4, ball(78, y, 4, 4, 0.1, 0.95)), 1);
      px(77, y - 1, W);
    }
    // 衿
    const neck = P([[60, 24], [66, 14], [90, 14], [96, 24], [78, 40]]);
    part(() => poly(neck, T(0.85)), 2);
    part(() => poly(P([[65, 21], [91, 21], [78, 34]]), hatch(3, 0, 1, 1)), 1);
    path(P([[60, 24], [78, 40], [96, 24]]), W, 2);
    path(P([[66, 14], [78, 17], [90, 14]]), W, 1);
    twinkle(t * 4 / 3, 4, 134, 26, 7);
    twinkle(t * 4 / 3, 28, 20, 30, 6);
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
return quilted_liner_coat_mono;
},
function(){
const switchel_ginger_jug_mono = (() => {
  // 蜂蜜と生姜と林檎酢の爽やかスウィチェル　12fps・36コマ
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

  const glass = bez([48, 38], [50, 62], [32, 82], [34, 112], 16)
    .concat(bez([34, 112], [36, 140], [46, 142], [56, 142], 8).slice(1))
    .concat([[94, 142]])
    .concat(bez([94, 142], [106, 142], [114, 136], [116, 112], 8).slice(1))
    .concat(bez([116, 112], [118, 82], [100, 62], [102, 38], 16).slice(1));
  function ginger(x, y, r, a) {
    part(() => ell(x, y, r, r * 0.82, W, a), 2);
    ell(x, y, r - 3, r * 0.82 - 3, (px0, py0) => (bay(px0, py0) < 0.22 ? K : W), a);
    arc(x, y, r - 4, r * 0.82 - 4, 0, TAU, K, 1);
    for (let i = 0; i < 7; i++) {
      const q = i * TAU / 7 + a;
      line(x, y, x + Math.cos(q) * (r - 5), y + Math.sin(q) * (r * 0.82 - 5), T(0.6), 1);
    }
    ell(x, y, 2, 2, W);
  }
  function leaf(x, y, l, w, a) {
    const p = rot(bez([x, y], [x + l * 0.3, y - w], [x + l * 0.8, y - w * 0.7], [x + l, y], 10)
      .concat(bez([x + l, y], [x + l * 0.8, y + w * 0.7], [x + l * 0.3, y + w], [x, y], 10).slice(1)), x, y, a);
    part(() => poly(p, G(x - l, y - l, 0.15, x + l * 0.4, y + l * 0.4, 0.85)), 2);
    const m = rot([[x + 2, y], [x + l - 4, y], [x + l * 0.35, y], [x + l * 0.55, y - w * 0.45], [x + l * 0.5, y], [x + l * 0.7, y + w * 0.45]], x, y, a);
    line(m[0][0], m[0][1], m[1][0], m[1][1], W, 1);
    line(m[2][0], m[2][1], m[3][0], m[3][1], W, 1);
    line(m[4][0], m[4][1], m[5][0], m[5][1], W, 1);
  }
  function art(t) {
    const ph = t * TAU / 36;
    // 取っ手
    const h = bez([100, 52], [150, 42], [150, 112], [110, 116], 24);
    part(() => path(h, W, 11), 2);
    path(h.map(q => [q[0] - 1, q[1]]), T(0.3), 4);
    path(h.slice(2, 22).map(q => [q[0] + 2, q[1] - 2]), W, 2);
    part(() => poly(glass, W), 3);
    // 液体
    const surf = x => 56 + Math.sin(x / 9 + ph) * 1.6;
    inside(() => poly(glass, (x, y) => {
      if (y < surf(x)) return 0;
      if (y < surf(x) + 2) return K;
      if (y < surf(x) + 5) return W;
      const u = Math.abs(x - 75) / 42;
      return bay(x, y) < 0.14 + (y - 60) / 200 + u * u * 0.4 ? K : W;
    }));
    ginger(58, 108 + Math.sin(ph) * 4, 17, 0.3 + Math.sin(ph) * 0.2);
    ginger(92, 92 + Math.sin(ph + 2) * 4, 16, -0.5 + Math.sin(ph + 1) * 0.2);
    ginger(84, 122 + Math.sin(ph + 4) * 3, 14, 0.8 + Math.sin(ph + 3) * 0.15);
    for (let i = 0; i < 7; i++) {
      const u = ((t / 36 + i / 7) % 1);
      const x = 46 + (i * 23) % 60 + Math.sin(u * TAU * 2) * 2, y = 132 - u * 68;
      ell(x, y, 2, 2, K); ell(x, y, 1, 1, W);
    }
    // 光沢
    path(bez([53, 48], [54, 66], [41, 86], [42, 110], 12), W, 5);
    path([[43, 118], [45, 127]], W, 4);
    path(bez([104, 72], [110, 90], [110, 110], [108, 122], 10), W, 2);
    // 口
    part(() => { ell(75, 38, 28, 7, W); poly([[49, 40], [32, 27], [56, 33]], W); }, 2);
    ell(75, 38, 23, 4, T(0.4));
    arc(75, 38, 23, 4, 0.2, 2.9, K, 1);
    line(36, 29, 52, 37, K, 1);
    const s = Math.sin(ph) * 0.08;
    leaf(76, 38, 27, 12, -2.3 + s);
    leaf(76, 38, 28, 13, -1.35 - s);
    leaf(76, 38, 24, 11, -0.45 + s);
    part(() => line(76, 38, 74, 48, T(0.5), 3), 1);
    for (const [x, y, k] of [[38, 100, 0], [106, 130, 12], [112, 86, 24]]) {
      const u = (t + k) % 36;
      const dy = u < 24 ? 0 : (u - 24) * 1.2;
      part(() => { ell(x, y + dy, 2, 3, W); px(x, y + dy - 4, W); }, 1);
    }
    twinkle(t * 4 / 3, 6, 44, 70, 7);
    twinkle(t * 4 / 3, 30, 120, 28, 9);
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
return switchel_ginger_jug_mono;
},
function(){
const crystal_geode_bookend_mono = (() => {
  // 紫水晶の断面が輝く豪華な鉱石の置き飾り　12fps・36コマ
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

  const shell = [[14, 130], [12, 84], [18, 52], [30, 30], [46, 16], [62, 12], [78, 20], [90, 36], [96, 62], [98, 130]];
  const cave = [[25, 124], [23, 84], [29, 56], [40, 35], [58, 24], [73, 31], [83, 48], [87, 70], [87, 124]];
  const GEMS = [
    [40, 66, -0.55, 30, 9], [58, 56, 0.05, 30, 10], [73, 66, 0.5, 30, 9],
    [32, 94, -0.9, 24, 9], [80, 96, 0.85, 22, 8],
    [44, 112, -0.35, 46, 12], [68, 116, 0.3, 48, 12], [56, 122, -0.02, 62, 13],
    [32, 120, -0.6, 28, 9], [80, 122, 0.55, 30, 9]
  ];
  function gem([x, y, a, l, w], t, i) {
    const P = p => rot(p.map(q => [x + q[0], y + q[1]]), x, y, a);
    const tip = [0, -l], sl = [-w, -l + w * 1.1], sr = [w, -l + w * 1.1], mid = [-w * 0.15, -l + w * 1.5];
    const all = P([[-w, 4], sl, tip, sr, [w, 4]]);
    part(() => poly(all, K), 2);
    const lit = 0.5 + 0.5 * Math.sin(t * TAU / 36 - i * 1.3);
    part(() => poly(P([[-w, 4], sl, mid, [-w * 0.15, 4]]), T(0.46 - lit * 0.34)), 1);
    part(() => poly(P([[-w * 0.15, 4], mid, sr, [w, 4]]), T(0.86 - lit * 0.3)), 1);
    part(() => poly(P([sl, tip, mid]), W), 1);
    part(() => poly(P([mid, tip, sr]), T(0.55 - lit * 0.4)), 1);
    const e = P([[-w + 2, 0], [-w + 2, -l + w * 1.7]]);
    line(e[0][0], e[0][1], e[1][0], e[1][1], W, 1);
  }
  function book(x, y, w, h, tone, band) {
    part(() => rect(x, y, w, h, tone), 2);
    line(x + 2, y + 2, x + 2, y + h - 3, W, 1);
    for (const by of [y + 8, y + h - 14]) { rect(x, by, w, 6, band); line(x, by - 1, x + w - 1, by - 1, K, 1); line(x, by + 6, x + w - 1, by + 6, K, 1); }
    part(() => rect(x + 4, y + 26, w - 8, 24, W), 1);
    for (let k = 0; k < 4; k++) line(x + 6, y + 30 + k * 5, x + w - 7, y + 30 + k * 5, K, 2);
  }
  function art(t) {
    bake("stone", () => {
      part(() => poly(shell, ball(48, 68, 58, 72, 0.3, 0.92)), 2);
      for (let i = 0; i < 260; i++) {
        const x = 13 + hash(i, 1) * 84, y = 14 + hash(i, 2) * 114;
        inside(() => { px(x, y, K); px(x + 1, y, K); px(x, y - 1, W); });
      }
      part(() => poly(cave, W), 2);
      part(() => poly(cave.map(q => [56 + (q[0] - 56) * 0.88, 80 + (q[1] - 80) * 0.9]), T(0.92)), 1);
    });
    for (let i = 0; i < GEMS.length; i++) gem(GEMS[i], t, i);
    bake("base", () => {
      book(103, 46, 19, 82, tube(112, 13, 0.55, 0.95), T(0.1));
      book(123, 62, 18, 66, tube(132, 12, 0.15, 0.65), T(0.8));
      part(() => poly([[12, 126], [140, 126], [145, 132], [145, 142], [10, 142], [10, 132]], G(0, 126, 0.25, 0, 142, 0.9)), 2);
      line(13, 131, 142, 131, W, 1);
      for (let x = 16; x < 142; x += 9) line(x, 136, x + 3, 136, W, 1);
    });
    for (const [at, x, y, r] of [[0, 58, 31, 9], [9, 36, 52, 7], [18, 70, 92, 8], [27, 42, 104, 7], [36, 76, 48, 6]]) {
      twinkle(t * 4 / 3, at, x, y, r, 14);
    }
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
return crystal_geode_bookend_mono;
},
function(){
const brass_mesh_sheet_mono = (() => {
  // 黄金色に細かく織られた真鍮の金網シート　12fps・32コマ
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

  const O = [23, 43], U = [89, -19], V = [21, 92];
  const cell = new Float32Array(N * N), phase = new Float32Array(N * N);
  let cached = false;
  const DET = U[0] * V[1] - U[1] * V[0];
  const UV = (x, y) => [((x - O[0]) * V[1] - (y - O[1]) * V[0]) / DET, ((y - O[1]) * U[0] - (x - O[0]) * U[1]) / DET];
  const PT = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
  function weave(a, b, light) {
    const i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j;
    const horiz = (i + j) & 1;
    const across = horiz ? fb : fa, along = horiz ? fa : fb;
    if (across < 0.14 || across > 0.86) return 1;
    const d = 0.04 + Math.abs(across - 0.38) * 1.05 + Math.abs(along - 0.5) * 0.7 - light;
    return Math.max(0, d);
  }
  function art(t) {
    const flow = t / 32;
    if (!cached) {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const [u, v] = UV(x, y);
        cell[y * N + x] = weave(u * 11, v * 12, 0);
        phase[y * N + x] = u * 0.8 + v * 0.5;
      }
      cached = true;
    }
    const lightAt = (u, v) => {
      const k = ((u * 0.8 + v * 0.5 - flow * 1.6) % 0.8 + 0.8) % 0.8;
      return k < 0.2 ? Math.sin(k / 0.2 * Math.PI) * 0.55 : 0;
    };
    const sheet = (x, y) => {
      const i = y * N + x, base = cell[i];
      if (base >= 1) return K;
      const k = ((phase[i] - flow * 1.6) % 0.8 + 0.8) % 0.8;
      return bay(x, y) < base - (k < 0.2 ? Math.sin(k / 0.2 * Math.PI) * 0.55 : 0) ? K : W;
    };
    const wav = u => Math.sin(u * TAU * 1.1 - t * TAU / 32) * 2.5;
    const edge = [];
    for (let i = 0; i <= 12; i++) { const p = PT(i / 12, 0); edge.push([p[0], p[1] + wav(i / 12)]); }
    for (let i = 0; i <= 12; i++) { const p = PT(1 - i / 12, 1); edge.push([p[0], p[1] + wav(1 - i / 12)]); }
    part(() => poly(edge, sheet), 3);
    path(edge.slice(0, 13).map(q => [q[0], q[1] + 1]), W, 2);
    // 巻いた端（上右と下左）
    function roll(a, b, r) {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
      const tex = (x, y) => {
        const s = ((x - a[0]) * nx + (y - a[1]) * ny) / r;
        const w = ((x - a[0]) * dx + (y - a[1]) * dy) / l;
        const grid = ((w + s * 4 + 200) % 7 < 2) || ((w - s * 4 + 200) % 7 < 2);
        const shade = clamp(Math.abs(s + 0.35) * 0.75);
        return grid ? (shade < 0.2 ? W : K) : (bay(x, y) < shade - lightAt(w / l, 0.3) * 0.5 ? K : W);
      };
      part(() => { poly([[a[0] + nx * r, a[1] + ny * r], [b[0] + nx * r, b[1] + ny * r], [b[0] - nx * r, b[1] - ny * r], [a[0] - nx * r, a[1] - ny * r]], tex); ell(a[0], a[1], r, r, tex); }, 2);
      part(() => ell(b[0], b[1], r - 1, r - 1, W), 2);
      const sp = [];
      for (let i = 0; i <= 30; i++) {
        const q = i / 30 * TAU * 1.7, rr = (r - 3) * (1 - i / 36);
        sp.push([b[0] + Math.cos(q) * rr, b[1] + Math.sin(q) * rr]);
      }
      path(sp, K, 2);
    }
    const a1 = PT(1.02, 0.34), b1 = PT(0.98, -0.02);
    roll([a1[0], a1[1] + wav(1)], [b1[0], b1[1] + wav(1)], 10);
    const a2 = PT(0.4, 1.0), b2 = PT(0.01, 0.98);
    roll([a2[0], a2[1] + wav(0.4)], [b2[0], b2[1] + wav(0)], 10);
    twinkle(t * 1.5, 2, 30, 28, 9);
    twinkle(t * 1.5, 24, 128, 124, 8);
    twinkle(t * 1.5, 36, 76, 82, 7);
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
return brass_mesh_sheet_mono;
},
function(){
const tonkori_ainu_harp_mono = (() => {
  // 細長い木胴に五弦が張られたアイヌのトンコリ　12fps・30コマ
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

  const A = [36, 132], B = [116, 32];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const DX = (B[0] - A[0]) / L, DY = (B[1] - A[1]) / L, NX = -DY, NY = DX;
  const P = (u, s) => [A[0] + DX * u * L + NX * s, A[1] + DY * u * L + NY * s];
  const PROF = [[0, 9], [0.06, 16], [0.2, 19], [0.45, 17], [0.62, 19], [0.76, 17], [0.84, 8], [0.88, 7]];
  const outline = PROF.map(q => P(q[0], q[1])).concat(PROF.slice().reverse().map(q => P(q[0], -q[1])));
  const wood = (x, y) => {
    const s = (x - A[0]) * NX + (y - A[1]) * NY, u = (x - A[0]) * DX + (y - A[1]) * DY;
    const grain = ((s * 1.0 + Math.sin(u / 13) * 2.6 + 100) % 6) < 1.1;
    const shade = 0.22 + clamp((s / 19) * 0.55 + 0.12, -0.2, 0.62);
    if (grain) return s < -9 ? (bay(x, y) < 0.3 ? K : W) : K;
    return bay(x, y) < shade ? K : W;
  };
  function art(t) {
    bake("body", () => {
      part(() => poly(outline, wood), 3);
      path(PROF.slice(0, 7).map(q => P(q[0], -q[1] + 3)), W, 2);
      path(PROF.slice(0, 7).map(q => P(q[0], q[1] - 3)), K, 1);
      // 頭部（人の顔に見立てた糸巻き）
      const h = P(0.96, 0);
      for (const s of [-1, 1]) {
        const a = P(0.95, s * 8), b = P(0.95, s * 20);
        part(() => line(a[0], a[1], b[0], b[1], T(0.55), 4), 2);
        part(() => ell(b[0], b[1], 4, 4, ball(b[0], b[1], 4, 4, 0, 0.8)), 2);
      }
      part(() => ell(h[0], h[1], 13, 13, ball(h[0], h[1], 13, 13, 0.1, 0.85)), 2);
      const top = P(1.1, 0);
      part(() => ell(top[0], top[1], 7, 7, T(0.35)), 2);
      arc(h[0], h[1], 8, 8, 0, TAU, K, 1);
      ell(h[0] - 3, h[1] - 2, 1, 1, K); ell(h[0] + 3, h[1] + 1, 1, 1, K);
      const neck = [P(0.86, -9), P(0.86, 9)];
      part(() => line(neck[0][0], neck[0][1], neck[1][0], neck[1][1], hatch(3, 1, 1, 2), 6), 1);
      for (const u of [0.56, 0.14]) {
        const c = P(u, 0);
        part(() => ell(c[0], c[1], u > 0.3 ? 8 : 6, u > 0.3 ? 8 : 6, W), 1);
        ell(c[0], c[1], u > 0.3 ? 5 : 3, u > 0.3 ? 5 : 3, K);
      }
      for (const [u, w] of [[0.1, 12], [0.8, 10]]) {
        const a = P(u, -w), b = P(u, w);
        part(() => line(a[0], a[1], b[0], b[1], W, 4), 2);
      }
    });
    // 弦の下の白木の面
    const board = [P(0.09, -12), P(0.8, -12), P(0.8, 12), P(0.09, 12)];
    part(() => poly(board, W), 1);
    const active = Math.floor(t / 6);
    for (let i = 0; i < 5; i++) {
      const s = (i - 2) * 4.8;
      const on = i === [0, 2, 4, 1, 3][active];
      const amp = on ? 2.8 * (1 - (t % 6) / 7) : 0;
      const p = [];
      for (let k = 0; k <= 16; k++) {
        const u = 0.1 + k / 16 * 0.7;
        p.push(P(u, s + amp * Math.sin(k / 16 * Math.PI) * (t % 2 ? 1 : -1)));
      }
      path(p, K, on ? 2 : 1);
      if (on && amp > 1) path([0.25, 0.4, 0.55, 0.68].map(u => P(u, s - 2)), T(0.5), 1);
    }
    for (const [u, w] of [[0.1, 13], [0.8, 13]]) {
      const a = P(u, -w), b = P(u, w);
      part(() => line(a[0], a[1], b[0], b[1], T(0.3), 4), 2);
    }
    const hole = P(0.45, 0);
    part(() => ell(hole[0], hole[1], 3, 3, K), 1, W);
    // 光の粒
    const dots = [[34, 62, 0], [56, 34, 11], [128, 92, 5], [96, 130, 19], [22, 96, 23], [134, 56, 15], [74, 22, 27]];
    for (const [x, y, k] of dots) {
      const u = ((t + k) % 30) / 30;
      const yy = y + 8 - u * 18;
      spark(x + Math.sin(u * TAU) * 2, yy, 8 * Math.sin(u * Math.PI));
      if (u > 0.2 && u < 0.8) part(() => ell(x + 9, yy + 8, 1, 1, W), 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    out = cur = main; clip = false;
    art(((Math.floor(frame) % 30) + 30) % 30);
    for (let i = 0; i < N * N; i++) screen[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tonkori_ainu_harp_mono;
},
function(){
const airport_wind_tee_sign_mono = (() => {
  // 滑走路脇で風向きを示す白いT字風向板　12fps・48コマ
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

  function art(t) {
    bake("ground", () => {
      part(() => { ell(78, 124, 66, 19, K); rect(12, 116, 133, 9, K); }, 2);
      inside(() => ell(78, 124, 66, 19, (x, y) => (bay(x, y) < 0.5 && (x % 6 < 1) ? W : K)));
      part(() => ell(78, 117, 66, 18, G(30, 104, 0.3, 126, 134, 0.72)), 2);
      for (let i = 0; i < 120; i++) {
        const x = 18 + hash(i, 3) * 120, y = 102 + hash(i, 4) * 30;
        inside(() => { line(x, y, x + 1, y - 3, K, 1); line(x + 2, y, x + 3, y - 3, W, 1); });
      }
      part(() => ell(78, 118, 17, 6, T(0.2)), 2);
      for (const [x, y] of [[18, 118], [44, 131], [78, 134], [112, 131], [138, 118]]) {
        part(() => rect(x - 3, y - 6, 7, 7, tube(x, 4, 0.1, 0.9)), 1);
        part(() => ell(x, y - 7, 4, 3, W), 2);
      }
      part(() => { rect(72, 70, 13, 48, tube(78, 7, 0.05, 0.95)); ell(78, 118, 6, 3, T(0.7)); }, 2);
      part(() => rect(69, 100, 19, 6, hatch(3, 1, 0, 1)), 2);
    });
    const yaw = 0.22 + 0.5 * Math.sin(t * TAU / 48);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const P = (a, b, h = 0) => [78 + a * c - b * s, 60 + (a * s + b * c) * 0.55 + h];
    // T字（胴 a 方向、横棒は先端側 b 方向）
    const shape = [[-58, -8], [30, -8], [30, -38], [52, -38], [52, 38], [30, 38], [30, 8], [-58, 8]];
    const topf = shape.map(q => P(q[0], q[1]));
    const sides = [];
    for (let i = 0; i < shape.length; i++) {
      const a = shape[i], b = shape[(i + 1) % shape.length];
      const q = [P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], 11), P(a[0], a[1], 11)];
      sides.push({ q, depth: q[0][1] + q[1][1], flat: Math.abs(q[1][0] - q[0][0]) / Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) });
    }
    sides.sort((a, b) => a.depth - b.depth);
    for (const f of sides) part(() => poly(f.q, T(0.3 + (1 - f.flat) * 0.5)), 2);
    part(() => poly(topf, W), 2);
    inside(() => poly([P(-58, 1), P(52, 1), P(52, 38), P(30, 8), P(-58, 8)], (x, y) => (bay(x, y) < 0.13 ? K : 0)));
    path([P(-52, -4), P(34, -4), P(34, -34), P(48, -34), P(48, 34), P(34, 34), P(34, 4), P(-52, 4), P(-52, -4)], K, 1);
    for (const [a, b] of [[-46, 0], [41, -28], [41, 28]]) {
      const p = P(a, b);
      part(() => ell(p[0], p[1], 3, 2, T(0.6)), 1);
    }
    const hub = P(0, 0);
    part(() => ell(hub[0], hub[1] - 2, 7, 5, ball(hub[0], hub[1] - 2, 7, 5, 0, 0.9)), 2);
    // 風の筋
    for (const [y, k, len] of [[18, 0, 30], [30, 17, 22], [96, 32, 18]]) {
      const x = 14 + ((t * 2 + k * 3) % 96);
      const w = [];
      for (let i = 0; i <= 10; i++) w.push([x + i * len / 10, y + Math.sin(i / 10 * TAU) * 2]);
      ribbon(w.concat([[x + len + 4, y - 4], [x + len, y - 6]]), 2, W, 1);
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
return airport_wind_tee_sign_mono;
},
function(){
const springboard_leaf_pad_mono = (() => {
  // 乗るとしなって高く跳ね上げる巨大な葉足場　12fps・32コマ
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

  function art(t) {
    let d, by;
    const rest = 8;
    if (t < 8) { d = rest * 0.2; by = 34 + (t / 8) * (t / 8) * 48; }
    else if (t < 14) { const u = (t - 8) / 6; d = 1.6 + 28 * Math.sin(u * Math.PI / 2); by = null; }
    else if (t < 18) { const u = (t - 14) / 4; d = 29.6 - 46 * u; by = null; }
    else { const u = (t - 18) / 14; d = -16.4 * Math.cos(u * Math.PI * 3) * (1 - u) + 1.6 * u; by = 34 + Math.pow(1 - Math.min(1, u * 1.8), 2) * 30 - Math.sin(u * Math.PI) * 10; }
    bake("base", () => {
      part(() => ell(38, 138, 28, 8, G(0, 130, 0.45, 0, 145, 0.95)), 2);
      for (let i = 0; i < 30; i++) { const x = 16 + hash(i, 6) * 44, y = 133 + hash(i, 7) * 10; inside(() => { px(x, y, W); px(x + 1, y, W); }); }
      const stem = bez([36, 136], [18, 118], [18, 100], [40, 90], 20);
      part(() => path(stem, T(0.5), 13), 2);
      path(stem.map(q => [q[0] - 3, q[1]]), W, 3);
      path(stem.map(q => [q[0] + 3, q[1]]), K, 2);
      const sl = bez([34, 130], [52, 112], [74, 114], [80, 128], 12).concat(bez([80, 128], [66, 138], [46, 138], [34, 130], 12).slice(1));
      part(() => poly(sl, G(40, 114, 0.2, 70, 136, 0.8)), 2);
      path(bez([36, 130], [50, 122], [64, 124], [76, 128], 10), W, 1);
    });
    const bend = p => p.map(q => {
      const u = clamp((q[0] - 36) / 106);
      return [q[0], q[1] + d * u * u];
    });
    const upper = bez([36, 90], [44, 58], [82, 70], [100, 72], 16).concat(bez([100, 72], [120, 72], [134, 80], [145, 88], 12).slice(1));
    const lower = bez([145, 88], [128, 108], [92, 124], [68, 116], 18).concat(bez([68, 116], [50, 110], [42, 104], [36, 90], 10).slice(1));
    const mid = bez([36, 90], [68, 90], [108, 90], [145, 88], 24);
    const leaf = bend(upper.concat(lower.slice(1)));
    // 葉の厚み
    part(() => poly(leaf.map(q => [q[0], q[1] + 6]), T(0.85)), 2);
    part(() => poly(leaf, G(70, 66, 0.08, 96, 118, 0.55)), 2);
    inside(() => poly(bend(mid.concat(lower.slice(1))), (x, y) => (bay(x, y) < 0.3 ? K : 0)));
    path(bend(mid), K, 3);
    path(bend(mid.map(q => [q[0], q[1] - 2])), W, 2);
    for (let i = 0; i < 4; i++) {
      const x = 52 + i * 20;
      path(bend(bez([x, 89], [x + 8, 86], [x + 14, 80], [x + 18, 74 + i * 2], 8)), K, 1);
      path(bend(bez([x, 91], [x + 8, 94], [x + 14, 102], [x + 16, 112 - i * 3], 8)), K, 2);
      path(bend(bez([x + 2, 90], [x + 10, 94], [x + 16, 100], [x + 19, 109 - i * 3], 8)), W, 1);
    }
    path(bend(upper.slice(3, 24).map(q => [q[0], q[1] + 3])), W, 2);
    // てんとう虫
    const squash = by === null ? 1 : 0;
    const lx = 108, ly = by === null ? 90 + d * Math.pow((lx - 36) / 106, 2) - 11 : Math.min(by, 80);
    const rx = 14 + squash * 3, ry = 12 - squash * 3;
    part(() => ell(lx + 11, ly + 2, 7, 7, K), 2, W);
    part(() => ell(lx - 1, ly, rx, ry, ball(lx - 1, ly, rx, ry, 0.0, 0.75)), 2);
    line(lx - 14, ly, lx + 8, ly + 1, K, 1);
    for (const [ax, ay, r] of [[-7, -5, 3], [-6, 5, 3], [3, -6, 2], [2, 5, 3]]) ell(lx + ax, ly + ay * (ry / 12), r, r, K);
    ell(lx + 13, ly, 1, 1, W);
    path([[lx + 14, ly - 6], [lx + 18, ly - 11]], K, 2);
    path([[lx + 17, ly - 2], [lx + 23, ly - 5]], K, 2);
    for (let i = 0; i < 3; i++) line(lx - 8 + i * 7, ly + ry, lx - 10 + i * 7, ly + ry + 4, K, 2);
    if (t >= 17 && t < 23) {
      for (const x of [92, 108, 124]) line(x, 72 - (t - 17) * 2, x, 80 - (t - 17) * 2, K, 2);
    }
    if (t >= 10 && t < 16) {
      for (const [x, y] of [[142, 116], [132, 126]]) line(x, y, x + 3, y + 8, K, 2);
    }
    twinkle(t * 1.5, 20, 40, 42, 8);
    twinkle(t * 1.5, 34, 132, 44, 6);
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
return springboard_leaf_pad_mono;
},
function(){
const bg_botanical_herbarium_room_mono = (() => {
  // 押し花標本が壁一面に並ぶ植物標本室　12fps・48コマ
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

  function plant(cx, cy, kind) {
    line(cx, cy + 10, cx + (kind % 2 ? 1 : -1), cy - 6, K, 1);
    if (kind % 3 === 0) {
      for (let i = 0; i < 6; i++) ell(cx + Math.cos(i) * 4, cy - 6 + Math.sin(i) * 4, 2, 2, K);
      ell(cx, cy - 6, 2, 2, W);
      ell(cx + 4, cy + 4, 3, 1.5, K, -0.6); ell(cx - 4, cy + 7, 3, 1.5, K, 0.6);
    } else if (kind % 3 === 1) {
      for (let i = 0; i < 4; i++) {
        line(cx, cy + 6 - i * 4, cx - 6 + i, cy + 2 - i * 4, K, 2);
        line(cx, cy + 6 - i * 4, cx + 6 - i, cy + 2 - i * 4, K, 2);
      }
    } else {
      ell(cx - 3, cy - 3, 5, 3, K, 0.8); ell(cx + 4, cy + 2, 5, 3, K, -0.8);
      line(cx - 5, cy - 5, cx - 1, cy - 1, W, 1); line(cx + 2, cy + 4, cx + 6, cy, W, 1);
      ell(cx + 1, cy - 8, 2, 2, K);
    }
  }
  function frameCard(x, y, w, h, kind) {
    part(() => rect(x, y, w, h, T(0.8)), 1, K);
    rect(x + 2, y + 2, w - 4, h - 4, W);
    plant(x + (w >> 1), y + (h >> 1), kind);
    line(x + 4, y + h - 5, x + w - 5, y + h - 5, T(0.6), 1);
    px(x + (w >> 1), y + 3, K); px(x + (w >> 1) + 1, y + 3, K);
  }
  function room() {
    part(() => rect(14, 14, 128, 128, (x, y) => (x % 9 === 0 ? (bay(x, y) < 0.8 ? K : W) : (bay(x, y) < 0.6 ? K : W))), 3);
    // 窓
    part(() => { ell(36, 38, 17, 17, T(0.3)); rect(19, 38, 35, 32, T(0.3)); }, 2);
    part(() => { ell(36, 38, 13, 13, W); rect(23, 38, 27, 28, W); }, 1);
    for (let i = 0; i < 12; i++) { const x = 24 + hash(i, 2) * 24, y = 54 + hash(i, 5) * 10; ell(x, y, 3, 2, T(0.55)); }
    line(36, 25, 36, 65, K, 2); line(23, 42, 49, 42, K, 2); line(23, 54, 49, 54, K, 2);
    part(() => rect(18, 69, 38, 4, W), 1);
    // 標本
    for (let i = 0; i < 3; i++) frameCard(59 + i * 27, 19, 24, 29, i);
    for (let i = 0; i < 3; i++) frameCard(59 + i * 27, 55, 24, 29, i + 4);
    for (const y of [50, 86]) {
      part(() => rect(57, y, 83, 4, G(0, y, 0, 0, y + 4, 0.8)), 1);
    }
    frameCard(19, 77, 20, 25, 5);
    frameCard(41, 80, 15, 21, 1);
    // 机
    part(() => poly([[22, 104], [134, 104], [142, 116], [14, 116]], (x, y) => ((y % 4 === 0 && (x + y * 7) % 19 < 13) || bay(x, y) < 0.12 ? K : W)), 2);
    part(() => rect(16, 117, 124, 9, hatch(3, 0, 1, 2)), 2);
    line(17, 117, 139, 117, W, 1);
    for (const x of [22, 126]) {
      part(() => rect(x, 127, 9, 15, tube(x + 4, 5, 0.2, 0.9)), 2);
    }
    part(() => rect(42, 127, 72, 9, T(0.93)), 1);
    ell(78, 122, 3, 2, W);
    // 紙と葉
    part(() => poly([[30, 107], [66, 106], [64, 115], [26, 115]], W), 1);
    line(34, 112, 58, 109, K, 1);
    for (let i = 0; i < 4; i++) { ell(38 + i * 6, 111 - i * 0.8 - 2, 3, 1.3, K, -0.7); ell(40 + i * 6, 111 - i * 0.8 + 2, 3, 1.3, K, 0.6); }
    // 瓶
    part(() => { rect(114, 90, 15, 21, W); rect(117, 85, 9, 6, T(0.6)); }, 2);
    line(117, 93, 117, 108, T(0.4), 2);
    line(122, 108, 120, 78, K, 2);
    for (const [x, y, a] of [[116, 80, 0.7], [125, 77, -0.7], [117, 72, 0.9]]) part(() => ell(x, y, 5, 2.5, T(0.6), a), 1);
    // ルーペ
    part(() => line(90, 111, 102, 115, K, 4), 1, W);
    part(() => ell(80, 106, 12, 8, K), 1, W);
    ell(80, 106, 9, 5, W);
    line(76, 109, 84, 103, K, 1);
    arc(80, 106, 7, 3, 3.3, 4.4, T(0.5), 1);
  }
  function art(t) {
    bake("room", room);
    // 窓からの光
    const sway = Math.sin(t * TAU / 48) * 6;
    for (const [off, w] of [[0, 13], [22, 6]]) {
      inside(() => poly([[42 + off * 0.4, 40], [42 + off * 0.4 + w * 0.6, 36], [86 + off + w + sway, 103], [86 + off + sway, 103]], (x, y) => ((x + y * 2) % 4 === 0 ? W : 0)));
      inside(() => poly([[86 + off + sway, 104], [86 + off + w + sway, 104], [92 + off + w + sway, 115], [92 + off + sway, 115]], (x, y) => ((x + y) % 2 ? W : 0)));
    }
    // 舞う埃
    for (let i = 0; i < 9; i++) {
      const u = ((t / 48 + hash(i, 9)) % 1);
      const x = 48 + hash(i, 1) * 52 + u * 14, y = 44 + hash(i, 2) * 40 + u * 14;
      const r = Math.sin(u * Math.PI);
      if (r > 0.35) part(() => { px(x, y, W); if (r > 0.75) { px(x + 1, y, W); px(x, y + 1, W); px(x + 1, y + 1, W); } }, 1);
    }
    twinkle(t, 6, 74, 102, 6);
    twinkle(t, 30, 30, 32, 7);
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
return bg_botanical_herbarium_room_mono;
}
]);
