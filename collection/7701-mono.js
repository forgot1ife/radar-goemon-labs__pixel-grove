window.pixelBatch("7701-mono",[
function(){
const under_desk_panel_heater_mono = (() => {
  // 三面で足元を包む折りたたみ電気パネル　12fps・24コマ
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

  const cloth = base => (x, y) => {
    const weave = ((x + 2 * y) % 6 === 0) || ((2 * x - y + 300) % 9 === 0);
    return bay(x, y) < base + (weave ? 0.22 : 0) ? K : W;
  };
  function panel(p, base) {
    part(() => poly(p, T(0.62)), 2);
    const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4;
    const cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4;
    const inner = p.map(q => [q[0] + (cx - q[0]) * 0.16, q[1] + (cy - q[1]) * 0.14]);
    part(() => poly(inner, cloth(base)), 1);
    line(p[0][0] + 1, p[0][1] + 2, p[1][0] - 1, p[1][1] + 2, W);
    for (const q of p) ell(q[0] + (cx - q[0]) * 0.07, q[1] + (cy - q[1]) * 0.06, 1, 1, W);
  }
  function glow(cx, cy, rx, ry, t) {
    const s = Math.sin(t * TAU / 12);
    inside(() => ell(cx, cy, rx + s, ry + s, (x, y) => {
      const r = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (r < 0.42) return W;
      const ring = ((r * 5 - t / 6) % 1 + 1) % 1;
      return ring < 0.3 && bay(x, y) < 1.1 - r * 0.7 ? K : W;
    }));
    for (let i = -2; i <= 2; i++) {
      const yy = cy + i * 6;
      const half = Math.round(rx * 0.55 * (1 - Math.abs(i) * 0.14));
      for (let x = -half; x <= half; x++) {
        const y = yy + (((x + 40) % 8) < 4 ? 0 : 1);
        px(cx + x, y, K);
        px(cx + x, y + 1, W);
      }
    }
  }
  function art(t) {
    bake("back", () => {
      part(() => { rect(48, 128, 9, 10, K); rect(99, 128, 9, 10, K); }, 1);
      panel([[40, 62], [116, 62], [116, 128], [40, 128]], 0.14);
    });
    glow(78, 96, 27, 25, t);
    bake("sides", () => {
      panel([[13, 76], [39, 63], [39, 127], [13, 142]], 0.3);
      panel([[117, 63], [143, 76], [143, 142], [117, 127]], 0.42);
      part(() => ell(130, 126, 6, 6, W), 2);
      line(130, 126, 130, 121, K, 2);
    });
    glow(26, 103, 8, 17, t + 4);
    glow(130, 98, 8, 17, t + 8);
    for (let k = 0; k < 3; k++) {
      const bx = 54 + k * 24, h = k === 1 ? 44 : 36;
      const u = ((t + k * 8) % 24) / 24;
      const y0 = 56 - u * 8;
      const p = [];
      const len = h * (0.65 + 0.35 * Math.sin(u * Math.PI));
      for (let s = 0; s <= 20; s++) {
        const y = y0 - len * s / 20;
        p.push([bx + Math.sin(s / 20 * TAU * 1.2 - t * TAU / 12 + k * 2) * (2 + 4 * s / 20), y]);
      }
      part(() => { path(p.slice(0, 13), W, 4); path(p.slice(12), W, 2); }, 2);
      path(p.slice(1, 8), T(0.35), 1);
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
return under_desk_panel_heater_mono;
},
function(){
const rotary_wheel_cutter_mono = (() => {
  // 円形刃が転がって紙を切るロータリー刃　12fps・48コマ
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

  const CX = 101, CY = 55, R = 38;
  function art(t) {
    const spin = t * TAU / 24;
    bake("paper", () => {
    part(() => poly([[72, 102], [138, 80], [146, 124], [82, 146]], G(80, 90, 0, 140, 140, 0.3)), 2);
    for (let k = 0; k < 4; k++) line(92 + k * 2, 112 + k * 8, 132 + k * 2, 99 + k * 8, hatch(3, 1, 0, 2));
    path([[102, 93], [146, 123]], W, 1);
    for (let k = 0; k < 5; k++) line(106 + k * 8, 96 + k * 5, 110 + k * 8, 99 + k * 5, K, 1);
    });
    // 円盤刃
    part(() => {
      ell(CX, CY, R, R, (x, y) => {
        const a = Math.atan2(y - CY, x - CX), r = Math.hypot(x - CX, y - CY);
        const shine = (Math.cos(a - spin / 2) ** 2) ** 3;
        if (r > R - 6) return shine > 0.5 || bay(x, y) > 0.8 ? W : (r > R - 2 ? T(0.6)(x, y) : W);
        const ring = (Math.floor(r) % 4 === 0) ? 0.3 : 0;
        return bay(x, y) < 0.62 - shine * 0.66 + ring ? K : W;
      });
    }, 2);
    arc(CX, CY, R - 6, R - 6, 0, TAU, K, 1);
    for (let k = 0; k < 3; k++) {
      const a = spin + k * TAU / 3;
      line(CX + Math.cos(a) * 17, CY + Math.sin(a) * 17, CX + Math.cos(a) * 28, CY + Math.sin(a) * 28, W, 2);
      ell(CX + Math.cos(a + 0.35) * 22, CY + Math.sin(a + 0.35) * 22, 2, 2, K);
    }
    // 安全カバー
    const open = Math.sin(t * TAU / 48) * 0.16;
    const guard = [];
    for (let i = 0; i <= 20; i++) {
      const a = 2.45 + open + i / 20 * 2.55;
      guard.push([CX + Math.cos(a) * (R + 3), CY + Math.sin(a) * (R + 3)]);
    }
    for (let i = 20; i >= 0; i--) {
      const a = 2.45 + open + i / 20 * 2.55;
      guard.push([CX + Math.cos(a) * (R - 9), CY + Math.sin(a) * (R - 9)]);
    }
    part(() => poly(guard, ball(CX - 10, CY - 10, 46, 46, 0, 0.55)), 2);
    arc(CX, CY, R - 3, R - 3, 2.6 + open, 4.8 + open, K, 1);
    arc(CX, CY, R, R, 3.3 + open, 4.4 + open, W, 2);
    // 持ち手
    bake("grip", () => {
    const body = [[68, 66], [88, 50], [108, 62], [98, 72], [86, 84], [74, 82]];
    part(() => poly(body, G(70, 56, 0, 100, 82, 0.45)), 2);
    part(() => line(78, 76, 27, 130, hatch(1, 0, 1, 1), 23), 2);
    line(73, 70, 31, 115, W, 3);
    line(70, 71, 30, 113, T(0.4), 1);
    for (let k = 0; k < 6; k++) {
      const x = 74 - k * 8, y = 80 + k * 8.5;
      line(x - 6, y - 6, x + 6, y + 6, W, 1);
      line(x - 6, y - 4, x + 4, y + 6, T(0.5), 1);
    }
    part(() => line(86, 68, 74, 81, G(68, 68, 0, 92, 90, 0.6), 17), 2);
    line(78, 66, 70, 75, W, 2);
    part(() => ell(25, 132, 11, 11, ball(25, 132, 11, 11, 0.05, 0.75)), 2);
    ell(23, 134, 4, 4, K);
    });
    // 中央ボルト
    part(() => ell(CX, CY, 9, 9, ball(CX, CY, 9, 9, 0, 0.7)), 2);
    line(CX - Math.cos(spin) * 5, CY - Math.sin(spin) * 5, CX + Math.cos(spin) * 5, CY + Math.sin(spin) * 5, K, 2);
    twinkle(t, 4, 126, 34, 10);
    twinkle(t, 28, 132, 70, 8);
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
return rotary_wheel_cutter_mono;
},
function(){
const japanese_kagamidai_mirror_mono = (() => {
  // 小引き出しの上に丸鏡が立つ和風鏡台　12fps・44コマ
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

  const lacquer = (x, y) => (bay(x, y) < 0.86 - ((x + y) % 23 < 3 ? 0.3 : 0) ? K : W);
  function drawer(y) {
    part(() => rect(34, y, 88, 14, lacquer), 1, W);
    line(36, y + 1, 118, y + 1, W);
    for (const x of [52, 104]) {
      part(() => ell(x, y + 6, 4, 3, W), 1);
      arc(x, y + 8, 5, 4, 0.2, 2.94, W, 1);
      px(x, y + 6, K);
    }
    ell(78, y + 7, 3, 3, W);
    ell(78, y + 7, 1, 1, K);
  }
  function post(x) {
    part(() => rect(x - 4, 46, 9, 56, tube(x, 6, 0.1, 0.95)), 2);
    part(() => ell(x, 43, 6, 6, ball(x, 43, 6, 6, 0, 0.8)), 2);
    part(() => rect(x - 6, 96, 13, 6, T(0.3)), 2);
  }
  function art(t) {
    bake("chest", () => {
      part(() => poly([[24, 104], [34, 98], [122, 98], [132, 104]], G(0, 98, 0.2, 0, 104, 0.55)), 2);
      part(() => rect(28, 105, 100, 34, lacquer), 2);
      line(30, 106, 126, 106, W);
      drawer(108); drawer(123);
      part(() => { poly([[28, 139], [42, 139], [34, 143], [28, 143]], lacquer); poly([[114, 139], [128, 139], [128, 143], [122, 143]], lacquer); }, 1);
      post(31); post(125);
    });
    const s = Math.sin(t * TAU / 44);
    const ry = 38 - Math.abs(s) * 3, cy = 55 + s * 1.5;
    line(32, 54, 124, 54, K, 5);
    part(() => ell(78, cy, 41, ry, (x, y) => ball(78, cy, 41, ry, 0.12, 0.92)(x, y)), 2);
    arc(78, cy, 37, ry - 4, 3.35, 4.5, W, 2);
    part(() => ell(78, cy, 33, ry - 8, (x, y) => {
      const u = (x - 78) / 33, v = (y - cy) / (ry - 8);
      const k = ((x + y * 1.1 - t * 130 / 44 - v * 0) % 130 + 130) % 130;
      if (k < 9 || (k > 14 && k < 18)) return W;
      const d = clamp((u * 0.7 + v * 0.7 + 0.25) * 0.55, 0, 0.5);
      return bay(x, y) < d ? K : W;
    }), 2);
    arc(78, cy, 29, ry - 12, 0.3, 1.2, K, 1);
    for (const x of [37, 119]) {
      part(() => ell(x, 54, 5, 5, ball(x, 54, 5, 5, 0, 0.7)), 2);
      px(x, 54, K); px(x + 1, 54, K);
    }
    part(() => { ell(78, cy - ry - 1, 7, 3, T(0.25)); ell(78, cy - ry - 4, 3, 3, W); }, 2);
    twinkle(t, 8, 62, 38, 9);
    twinkle(t, 30, 98, 70, 7);
  }

  return function(frame = 0) {
    main.fill(0);
    out = cur = main; clip = false;
    art(((Math.floor(frame) % 44) + 44) % 44);
    for (let i = 0; i < N * N; i++) screen[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_kagamidai_mirror_mono;
},
function(){
const guitar_clip_tuner_mono = (() => {
  // 針が中央で緑に光るクリップ式電子調律器　12fps・48コマ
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

  function jaw(flip) {
    const m = q => [flip ? 156 - q[0] : q[0], q[1]];
    const p = [[58, 90], [74, 92], [67, 116], [62, 130], [68, 134], [68, 145], [44, 145], [38, 136], [46, 114]].map(m);
    part(() => poly(p, flip ? T(0.88) : G(36, 100, 0.55, 72, 130, 0.95)), 2);
    path([[57, 95], [48, 115], [41, 135]].map(m), W, flip ? 1 : 2);
    part(() => poly([[50, 135], [68, 135], [68, 143], [52, 143]].map(m), hatch(3, 1, 0, 1)), 1);
  }
  function art(t) {
    let a, lit = 0;
    if (t < 28) a = 0.92 * Math.cos(t / 28 * Math.PI * 3.5) * Math.pow(1 - t / 28, 1.1);
    else if (t < 40) { a = 0; lit = 1; }
    else a = 0.92 * Math.sin((t - 40) / 8 * Math.PI / 2);
    bake("clip", () => {
      jaw(false); jaw(true);
      part(() => rect(62, 84, 33, 20, tube(78, 18, 0.45, 0.98)), 2);
      part(() => ell(78, 102, 11, 11, ball(78, 102, 11, 11, 0, 0.75)), 2);
      arc(78, 102, 6, 6, 0, TAU, K, 1);
      line(75, 102, 81, 102, K, 2); line(78, 99, 78, 105, K, 2);
    });
    const shell = [];
    for (let i = 0; i <= 30; i++) {
      const q = Math.PI + i / 30 * Math.PI;
      shell.push([78 + Math.cos(q) * 66, 70 + Math.sin(q) * 56]);
    }
    shell.push([144, 78], [134, 90], [22, 90], [12, 78]);
    part(() => poly(shell, ball(70, 56, 76, 62, 0.62, 1)), 2);
    arc(78, 70, 62, 52, 3.4, 4.25, W, 2);
    arc(78, 70, 62, 52, 5.5, 5.9, W, 1);
    // 画面
    const scr = [];
    for (let i = 0; i <= 24; i++) {
      const q = Math.PI + i / 24 * Math.PI;
      scr.push([78 + Math.cos(q) * 54, 68 + Math.sin(q) * 44]);
    }
    scr.push([124, 74], [32, 74]);
    part(() => poly(scr, K), 2, W);
    for (let i = -8; i <= 8; i++) {
      const q = -Math.PI / 2 + i * 0.125;
      const big = i % 4 === 0;
      const r0 = big ? 33 : 37;
      line(78 + Math.cos(q) * r0 * 1.18, 70 + Math.sin(q) * r0, 78 + Math.cos(q) * 49, 70 + Math.sin(q) * 41, W, big ? 2 : 1);
    }
    if (lit) {
      const pulse = (t - 28) % 6;
      const gx = 78, gy = 31;
      ell(gx, gy, 8, 9, W);
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8 + 0.4;
        line(gx + Math.cos(q) * (11 + pulse), gy + Math.sin(q) * (11 + pulse), gx + Math.cos(q) * (14 + pulse), gy + Math.sin(q) * (14 + pulse), W, 1);
      }
      arc(78, 70, 30, 27, 3.55, 5.87, T(0.5), 4);
    } else {
      ell(78, 31, 5, 5, T(0.7));
    }
    const q = -Math.PI / 2 + a * 1.02;
    const tx = 78 + Math.cos(q) * 40, ty = 70 + Math.sin(q) * 36;
    part(() => { line(78, 68, tx, ty, W, lit ? 4 : 2); }, 1);
    part(() => ell(78, 70, 6, 6, W), 1);
    ell(78, 70, 2, 2, K);
    for (const [x, on] of [[46, a < -0.12], [110, a > 0.12]]) {
      part(() => ell(x, 82, 4, 4, on ? W : T(0.75)), 1, W);
      if (on) arc(x, 82, 6, 6, 0, TAU, W, 1);
    }
    part(() => rect(66, 79, 24, 6, lit ? W : T(0.5)), 1);
    if (lit) { twinkle(t, 29, 100, 20, 9); twinkle(t, 34, 56, 34, 7); }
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
return guitar_clip_tuner_mono;
},
function(){
const homopolar_copper_motor_mono = (() => {
  // 乾電池の上で銅線が回る単極モーター　12fps・24コマ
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

  const HALF = bez([0, 34], [10, 2], [58, 8], [54, 58], 20).concat(bez([54, 58], [52, 88], [40, 116], [27, 126], 14).slice(1));
  const copper = (x, y) => ((x + y) % 5 < 2 ? K : W);
  function wire(phi) {
    const c = Math.cos(phi), s = Math.sin(phi);
    return HALF.map(([dx, y]) => [78 + dx * c, y + dx * s * 0.13]);
  }
  function arm(phi) {
    const p = wire(phi);
    const front = Math.sin(phi) >= 0;
    part(() => path(p, front ? W : copper, front ? 6 : 5), 2);
    if (front) {
      for (let i = 2; i < p.length - 1; i += 1) line(p[i][0] + 1, p[i][1] + 1, p[i + 1][0] + 1, p[i + 1][1] + 1, T(0.45), 2);
      path(p.slice(1, 16).map(q => [q[0] - 1, q[1] - 1]), W, 1);
    }
  }
  function body() {
    part(() => { ell(78, 134, 30, 9, K); rect(48, 124, 61, 10, K); }, 2);
    part(() => rect(48, 122, 61, 10, tube(78, 31, 0.05, 0.9)), 1);
    part(() => ell(78, 122, 30, 8, G(52, 116, 0, 104, 130, 0.55)), 1);
    line(56, 126, 56, 138, W, 2);
    part(() => { rect(59, 44, 39, 74, tube(78, 20, 0.05, 0.95)); ell(78, 118, 19, 5, T(0.7)); }, 2);
    part(() => rect(59, 58, 39, 44, tube(78, 20, 0.45, 1)), 1);
    line(66, 60, 66, 100, W, 3);
    line(71, 60, 71, 100, W, 1);
    part(() => poly([[81, 66], [72, 83], [79, 82], [76, 96], [87, 77], [80, 78]], W), 1);
    line(59, 106, 97, 106, K, 1);
    line(84, 112, 92, 112, K, 2); line(88, 108, 88, 116, K, 2);
    part(() => ell(78, 44, 19, 5, G(62, 40, 0, 96, 48, 0.6)), 2);
    part(() => { rect(72, 37, 13, 7, tube(78, 7, 0, 0.8)); ell(78, 37, 6, 2, W); }, 1);
  }
  function art(t) {
    const phi = t * TAU / 24 + 0.15;
    const a = phi, b = phi + Math.PI;
    if (Math.sin(a) < 0) arm(a);
    if (Math.sin(b) < 0) arm(b);
    bake("body", body);
    if (Math.sin(a) >= 0) arm(a);
    if (Math.sin(b) >= 0) arm(b);
    part(() => ell(78, 34, 4, 3, W), 2);
    for (let k = 0; k < 2; k++) {
      const q = phi + k * Math.PI;
      arc(78, 108, 56, 13, q - 0.9, q - 0.25, K, 2);
      arc(78, 118, 62, 15, q - 0.7, q - 0.3, K, 1);
    }
    const u = t % 8;
    if (u < 5) {
      const s = Math.floor(t / 8) % 2 ? 1 : -1;
      spark(78 + s * 32, 130, 3 + 4 * Math.sin((u + 0.5) / 5 * Math.PI));
    }
    twinkle(t * 2, 10, 118, 22, 7);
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
return homopolar_copper_motor_mono;
},
function(){
const pangolin_scale_plate_mono = (() => {
  // 瓦のように重なるセンザンコウ鱗　12fps・36コマ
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

  const ROWS = [3, 4, 5, 4, 5, 4, 3];
  function scale(x, y, row, i, t) {
    const lift = Math.max(0, Math.sin(t * TAU / 36 - row * 0.75 - i * 0.15));
    const h = 31 + lift * 2, yy = y - lift * 3.5;
    const p = bez([x - 13, yy], [x - 14, yy + 15], [x - 7, yy + 22], [x, yy + h], 10)
      .concat(bez([x, yy + h], [x + 7, yy + 22], [x + 14, yy + 15], [x + 13, yy], 10).slice(1));
    const sheen = ((t * 6) % 216) - 20;
    part(() => poly(p, (px0, py0) => {
      const u = (px0 - x) / 13, v = (py0 - yy) / h;
      let d = 0.12 + u * 0.28 + (1 - v) * 0.6 - 0.15;
      if (Math.abs(px0 + py0 * 0.7 - sheen - 40) < 9) d -= 0.35;
      if (u > 0.05) d += 0.14;
      return bay(px0, py0) < d ? K : W;
    }), 2);
    line(x, yy + 9, x, yy + h - 3, K, 1);
    line(x - 1, yy + 12, x - 1, yy + h - 5, W, 1);
    path([[x - 6, yy + 10], [x - 4, yy + 20], [x - 1, yy + h - 4]], T(0.6), 1);
    path([[x + 6, yy + 10], [x + 5, yy + 18], [x + 2, yy + h - 5]], K, 1);
    path([[x - 11, yy + 12], [x - 7, yy + 21], [x - 2, yy + h - 3]], W, 1);
  }
  function art(t) {
    for (let r = ROWS.length - 1; r >= 0; r--) {
      const n = ROWS[r];
      for (let i = 0; i < n; i++) scale(78 + (i - (n - 1) / 2) * 26, 16 + r * 16, r, i, t);
    }
    part(() => poly([[42, 16], [52, 11], [104, 11], [114, 16], [104, 20], [52, 20]], hatch(3, 1, 1, 1)), 2);
    twinkle(t, 5, 44, 46, 8);
    twinkle(t, 22, 108, 80, 7);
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
return pangolin_scale_plate_mono;
},
function(){
const surgical_skin_stapler_mono = (() => {
  // 傷口を素早く留める医療用縫合器　12fps・32コマ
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
    const q = t < 8 ? t / 8 : t < 14 ? 1 : t < 22 ? 1 - (t - 14) / 8 : 0;
    // 握りレバー
    const lever = rot(bez([60, 80], [86, 80], [116, 88], [136, 113], 20), 60, 80, -q * 0.2);
    part(() => path(lever, T(0.42), 13), 2);
    path(lever.slice(2, 19).map(p => [p[0], p[1] - 3]), W, 3);
    for (let i = 8; i < 18; i += 2) line(lever[i][0] - 1, lever[i][1] + 1, lever[i][0] - 3, lever[i][1] + 6, K, 1);
    // ばね
    const s = lever[9];
    const sp = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      sp.push([86 + (s[0] - 86) * u + (i % 2 ? 4 : -4), 62 + (s[1] - 68) * u]);
    }
    path(sp, K, 2);
    // 本体
    const body = bez([42, 72], [58, 34], [98, 12], [134, 20], 18)
      .concat(bez([134, 20], [148, 24], [148, 46], [132, 50], 10).slice(1))
      .concat(bez([132, 50], [104, 52], [82, 70], [66, 100], 16).slice(1))
      .concat([[48, 96], [36, 84]]);
    part(() => poly(body, G(78, 30, 0, 104, 84, 0.55)), 2);
    path(bez([50, 70], [66, 40], [98, 22], [132, 26], 18), W, 3);
    path(bez([64, 93], [82, 66], [104, 49], [134, 45], 18), K, 1);
    path(bez([66, 95], [84, 70], [106, 54], [134, 48], 18), T(0.55), 3);
    // 指かけの筋
    for (let i = 0; i < 5; i++) line(122 + i * 5, 26 + i, 118 + i * 5, 40 + i, K, 1);
    // 残数の窓
    const win = [[71, 55], [83, 43], [106, 30], [110, 39], [90, 50], [78, 63]];
    part(() => poly(win, T(0.82)), 1);
    for (let i = 0; i < 6; i++) {
      const x = 77 + i * 5.4, y = 55 - i * 3.6;
      line(x, y - 2, x + 3, y + 3, W, 1);
    }
    path([[73, 55], [84, 45], [104, 33]], W, 1);
    // 先端カートリッジ
    const cart = [[28, 72], [60, 92], [46, 116], [14, 96]];
    part(() => poly(cart, G(46, 78, 0, 24, 110, 0.75)), 2);
    part(() => poly([[20, 93], [46, 109], [42, 115], [16, 99]], hatch(3, 1, 0, 1)), 1);
    line(29, 77, 55, 93, W, 2);
    line(25, 84, 51, 100, K, 1);
    line(23, 87, 49, 103, T(0.5), 2);
    for (const [x, y] of [[33, 82], [46, 90]]) { ell(x, y, 3, 3, K); ell(x - 1, y - 1, 1, 1, W); }
    part(() => ell(63, 84, 9, 9, ball(63, 84, 9, 9, 0, 0.7)), 2);
    ell(63, 84, 3, 3, K);
    // 打ち出される針
    if (t >= 6 && t < 26) {
      const u = (t - 6) / 20;
      const ox = 24 - Math.min(u * 2.4, 1) * 3, oy = 106 + Math.min(u * 2.4, 1) * 18;
      part(() => path([[ox - 3, oy + 6], [ox - 6, oy - 1], [ox + 7, oy + 7], [ox + 4, oy + 14]], W, 2), 1);
      if (t < 16) spark(ox + 16, oy + 12, 10 * Math.sin((t - 5) / 12 * Math.PI));
    }
    if (q > 0.7) {
      line(132, 122, 140, 132, K, 2); line(122, 126, 126, 137, K, 2);
    }
    twinkle(t * 1.5, 6, 120, 19, 8);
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
return surgical_skin_stapler_mono;
},
function(){
const mon_moss_bell_golem_mono = (() => {
  // 苔むした青銅の古鐘を頭から被る森の小巨人　12fps・32コマ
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

  function rock(cx, cy, rx, ry, seed) {
    const p = [];
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU, k = 0.9 + hash(seed, i) * 0.22;
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    part(() => poly(p, ball(cx, cy, rx * 1.1, ry * 1.1, 0.05, 0.8)), 2);
    path([[cx - rx * 0.3, cy - ry * 0.4], [cx, cy], [cx - 1, cy + ry * 0.4]], K, 1);
    for (let i = 0; i < 5; i++) px(cx + (hash(seed, i + 20) - 0.5) * rx, cy + (hash(seed, i + 40) - 0.5) * ry, K);
  }
  function moss(cx, cy, r, seed) {
    part(() => {
      ell(cx, cy, r, r * 0.62, T(0.3));
      ell(cx - r * 0.6, cy + 2, r * 0.55, r * 0.45, T(0.42));
      ell(cx + r * 0.6, cy + 1, r * 0.6, r * 0.5, T(0.55));
    }, 1);
    for (let i = 0; i < r; i++) {
      const x = cx + (hash(seed, i) - 0.5) * r * 1.7, y = cy + (hash(seed, i + 9) - 0.5) * r * 0.8;
      px(x, y, W); px(x + 1, y, W); px(x, y - 1, K);
    }
  }
  function art(t) {
    const w = t * TAU / 16;
    const bob = Math.round(Math.abs(Math.sin(w)) * 3);
    const tilt = Math.sin(w) * 0.06;
    const lf = Math.max(0, Math.sin(w)) * 6, rf = Math.max(0, -Math.sin(w)) * 6;
    // 音の輪
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 16) % 32) / 32;
      const r = 51 + u * 12;
      const c = u < 0.55 ? K : (x, y) => ((x + y) % 4 < 2 ? K : 0);
      arc(78, 82, r, r * 0.6, -0.5, 0.55, c, u < 0.4 ? 2 : 1);
      arc(78, 82, r, r * 0.6, Math.PI - 0.55, Math.PI + 0.5, c, u < 0.4 ? 2 : 1);
    }
    rock(56, 129 - lf, 17, 11, 3);
    rock(100, 129 - rf, 17, 11, 7);
    part(() => ell(78, 104 - bob, 36, 18, T(0.93)), 2);
    rock(28, 108 - bob + Math.sin(w) * 4, 13, 14, 11);
    rock(128, 108 - bob - Math.sin(w) * 4, 13, 14, 15);
    const R = p => rot(p.map(q => [q[0], q[1] - bob]), 78, 90, tilt);
    // 目
    for (const x of [62, 94]) {
      part(() => ell(x, 105 - bob, 8, 7, W), 1, W);
      arc(x, 105 - bob, 10, 9, 0, TAU, K, 2);
      if (t === 24 || t === 25) { rect(x - 8, 99 - bob, 17, 12, K); line(x - 6, 106 - bob, x + 6, 106 - bob, W, 2); }
      else { ell(x + (x < 78 ? 1 : -1), 105 - bob, 3, 4, K); rect(x - 2, 102 - bob, 2, 2, W); }
    }
    // 鐘
    const bell = bez([33, 96], [46, 84], [34, 26], [78, 26], 18)
      .concat(bez([78, 26], [122, 26], [110, 84], [123, 96], 18).slice(1))
      .concat(bez([123, 96], [100, 103], [56, 103], [33, 96], 12).slice(1));
    part(() => poly(R(bell), ball(68, 54, 56, 58, 0.08, 0.88)), 2);
    const loop = R([[68, 30], [68, 19], [78, 15], [88, 19], [88, 30]]);
    part(() => path(loop, T(0.45), 5), 2);
    path(R([[38, 86], [58, 92], [98, 92], [118, 86]]), K, 2);
    path(R([[40, 82], [60, 88], [96, 88], [116, 82]]), W, 1);
    path(R([[44, 62], [62, 67], [94, 67], [112, 62]]), K, 1);
    path(R([[44, 65], [62, 70], [94, 70], [112, 65]]), K, 1);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
      const p = R([[55 + i * 9 + (i > 1 ? 18 : 0), 49 + j * 9]])[0];
      ell(p[0], p[1], 2, 2, K); px(p[0] - 1, p[1] - 1, W);
    }
    path(R([[78, 40], [78, 86]]), K, 1);
    path(R([[73, 42], [73, 85]]), T(0.5), 1);
    const ring = R([[78, 79]])[0];
    part(() => ell(ring[0], ring[1], 6, 6, ball(ring[0], ring[1], 6, 6, 0, 0.6)), 1);
    ell(ring[0], ring[1], 2, 2, K);
    path(R([[50, 66], [48, 82]]), W, 2);
    const m = R([[62, 31], [98, 37], [46, 72], [110, 77]]);
    moss(m[0][0], m[0][1], 13, 2);
    moss(m[1][0], m[1][1], 8, 5);
    moss(m[2][0], m[2][1], 9, 8);
    moss(m[3][0], m[3][1], 7, 13);
    const sprout = R([[60, 29]])[0];
    part(() => { ell(sprout[0] - 5, sprout[1] - 5, 5, 3, W, 0.6); ell(sprout[0] + 4, sprout[1] - 8, 5, 3, W, -0.6); }, 1);
    line(sprout[0], sprout[1], sprout[0], sprout[1] - 5, K, 2);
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
return mon_moss_bell_golem_mono;
},
function(){
const carpet_beater_rattan_mono = (() => {
  // 布団や絨毯の埃を払う籐編みの布団叩き　12fps・32コマ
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

  const half = bez([78, 100], [58, 90], [20, 74], [26, 46], 18)
    .concat(bez([26, 46], [32, 14], [70, 16], [78, 40], 18).slice(1));
  const spiral = [];
  for (let i = 0; i <= 44; i++) {
    const a = 0.6 + i / 44 * TAU * 1.55, r = 17 - i / 44 * 14;
    spiral.push([54 + Math.cos(a) * r, 49 + Math.sin(a) * r]);
  }
  const mirror = p => p.map(q => [156 - q[0], q[1]]);
  const cane = (x, y) => (((x + y) % 6) < 2 ? K : ((x - y + 156) % 7 === 0 ? K : W));
  function art(t) {
    let a = 0, f = 0;
    if (t < 8) { a = -0.2 * Math.sin(t / 8 * Math.PI / 2); }
    else if (t < 12) { const u = (t - 8) / 4; a = -0.2 * (1 - u); f = u; }
    else if (t < 18) { f = 1 - (t - 12) / 6; }
    else a = 0.07 * Math.sin((t - 18) / 14 * TAU) * (1 - (t - 18) / 14);
    const M = p => rot(p.map(q => [q[0], 140 + (q[1] - 140) * (1 - 0.17 * f)]), 78, 138, a);
    const strand = (p, w) => {
      const m = M(p);
      part(() => path(m, W, w), 2);
      inside(() => path(m, cane, w));
      path(m.map(q => [q[0] - 1, q[1] - 1]), W, w > 6 ? 3 : 1);
    };
    strand([[68, 96], [56, 72], [34, 62]], 4);
    strand([[88, 96], [100, 72], [122, 62]], 4);
    strand(spiral, 5);
    strand(mirror(spiral), 5);
    strand(bez([78, 98], [56, 70], [86, 46], [78, 40], 14), 5);
    strand(bez([78, 98], [100, 70], [70, 46], [78, 40], 14), 5);
    strand(half, 8);
    strand(mirror(half), 8);
    // 柄
    const q = M([[78, 101], [78, 140], [71, 98], [85, 98], [72, 108], [84, 108]]);
    part(() => line(q[0][0], q[0][1], q[1][0], q[1][1], W, 11), 2);
    inside(() => line(q[0][0], q[0][1], q[1][0], q[1][1], (x, y) => ((x + y * 2) % 7 < 2 ? K : W), 11));
    line(q[0][0] - 3, q[0][1], q[1][0] - 3, q[1][1], W, 2);
    line(q[0][0] + 4, q[0][1], q[1][0] + 4, q[1][1], T(0.6), 2);
    for (const [y, h] of [[101, 9], [126, 14]]) {
      const b = M([[78, y], [78, y + h]]);
      part(() => line(b[0][0], b[0][1], b[1][0], b[1][1], T(0.75), 13), 2);
      for (let i = 2; i < h; i += 3) {
        const l = M([[72, y + i + 1], [84, y + i - 2]]);
        line(l[0][0], l[0][1], l[1][0], l[1][1], W, 1);
      }
    }
    const end = M([[78, 143]])[0];
    part(() => ell(end[0], end[1], 8, 5, ball(end[0], end[1], 8, 5, 0.1, 0.8)), 2);
    // 埃
    if (t >= 11 && t < 24) {
      const u = (t - 11) / 13;
      for (let k = 0; k < 8; k++) {
        const s = k < 4 ? -1 : 1, j = k % 4;
        const x = 78 + s * (48 + u * 10 + (j % 2) * 3), y = 34 + j * 18 - u * 8 + (j % 2) * 3;
        const r = (1 - u) * (j % 2 ? 4 : 6) + 1;
        if (r > 1.6) part(() => ell(x, y, r, r, ball(x, y, r, r, 0, 0.6)), 1);
      }
    }
    if (t >= 9 && t < 14) {
      for (const x of [34, 122]) arc(x < 78 ? 44 : 112, 36, 26, 20, x < 78 ? 3.5 : 5.1, x < 78 ? 4.3 : 5.9, K, 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    out = cur = main; clip = false;
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    bake(t, () => art(t));
    for (let i = 0; i < N * N; i++) screen[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return carpet_beater_rattan_mono;
},
function(){
const fx_music_clef_wave_mono = (() => {
  // 五線の光帯に沿って虹色の音符が流れる旋律波　12fps・48コマ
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
    const ph = t * TAU / 48;
    const wy = (x, i) => 80 + (i - 2) * 11 + Math.sin(x / 24 - ph * 1) * 11;
    for (let i = 0; i < 5; i++) {
      const p = [];
      for (let x = 14; x <= 142; x += 4) p.push([x, wy(x, i)]);
      part(() => path(p, W, 3), 1);
      path(p.map(q => [q[0], q[1] + 1]), (x, y) => (((x - t * 8 / 3 + i * 17) % 32 + 32) % 32 < 12 ? W : K), 1);
    }
    // ト音記号
    const oy = wy(30, 2) - 80;
    const clef = bez([34, 84], [44, 74], [22, 68], [20, 86], 12)
      .concat(bez([20, 86], [18, 108], [52, 108], [48, 88], 12).slice(1))
      .concat(bez([48, 88], [46, 72], [22, 68], [22, 50], 12).slice(1))
      .concat(bez([22, 50], [20, 34], [34, 16], [40, 28], 12).slice(1))
      .concat(bez([40, 28], [46, 44], [26, 50], [30, 66], 10).slice(1))
      .concat(bez([30, 66], [36, 92], [44, 122], [34, 126], 14).slice(1))
      .map(q => [q[0], 80 + (q[1] - 80) * 0.88 + oy]);
    part(() => { path(clef, W, 5); ell(31, 117 + oy, 6, 6, W); }, 3);
    path(clef.slice(14, 58).map(q => [q[0] + 1, q[1] + 1]), T(0.45), 1);
    ell(32, 118 + oy, 2, 2, T(0.5));
    // 流れる音符
    for (let i = 0; i < 3; i++) {
      const x = 62 + ((i * 22 + t * 66 / 48) % 66);
      const e = clamp(Math.min((x - 62) / 10, (128 - x) / 10), 0.35, 1);
      const y = 80 + Math.sin(x / 24 - ph) * 11 + [-4, 8, -16][i] - Math.abs(Math.sin(ph * 2 + i * 2)) * 6;
      const r = 8.5 * e, h = 34 * e;
      const head = (cx, cy, fill) => part(() => ell(cx, cy, r + 1, r * 0.75, fill, -0.4), 2);
      if (i === 0) {
        part(() => { rect(x + r - 2, y - h, 3, h, W); path(bez([x + r, y - h], [x + r + 3, y - h + 12], [x + r + 14, y - h + 10], [x + r + 7, y - h + 24 * e], 10), W, 4); }, 2);
        head(x, y, ball(x, y, r, r, 0, 0.7));
      } else if (i === 1) {
        const dx = 17 * e;
        part(() => { rect(x + r - 2, y - h, 3, h, W); rect(x + dx + r - 2, y - h - 6 * e, 3, h, W); line(x + r - 1, y - h, x + r + dx - 1, y - h - 6 * e, W, 6 * e); }, 2);
        head(x, y, T(0.55));
        head(x + dx, y - 6 * e, T(0.55));
      } else {
        part(() => rect(x + r - 2, y - h, 3, h, W), 2);
        head(x, y, W);
        ell(x, y, r * 0.55, r * 0.3, K, -0.6);
      }
    }
    for (const [at, x, y] of [[0, 72, 30], [12, 126, 40], [24, 64, 126], [36, 116, 122], [18, 96, 22], [42, 92, 132]]) twinkle(t, at, x, y, 8, 14);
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
return fx_music_clef_wave_mono;
}
]);
