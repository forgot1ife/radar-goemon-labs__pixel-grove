window.pixelBatch("7741-mono",[
function(){
const wooden_laundry_dolly_mono = (() => {
  // たらいの衣類を回して洗う昔ながらの洗濯棒　1-bit 12fps 48コマ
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

  const wood = (x0, x1) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    if (mod(x + Math.sin(y / 9) * 1.6, 5) < 1 && u > 0.3) return K;
    return bay(x, y) < clamp(Math.abs(u - 0.3) * 1.25 - 0.02) ? K : W;
  };

  function foam(x, y, r) {
    part(() => E(x, y, r, r, (i, j) => (bay(i, j) < clamp(((i - x) + (j - y)) / r * 0.35) ? K : W)), 2);
    if (r > 4) { arc(x, y, r - 2, r - 2, 3.5, 4.4, G(0.5)); arc(x, y, r - 3, r - 3, 0.3, 1.2, K); }
  }

  function art(t, ph) {
    const rot = 1.0 * Math.sin(ph);
    // たらいの水面
    part(() => E(78, 128, 58, 14, (x, y) => {
      const d = Math.hypot((x - 78) / 4.1, y - 128);
      return mod(d - t / 3, 8) < 1.2 ? (bay(x, y) < 0.6 ? K : W) : W;
    }), 2);
    const legs = [];
    for (let i = 0; i < 5; i++) {
      const a = rot + i * TAU / 5;
      legs.push({ x: 78 + Math.sin(a) * 42, y: 116 + Math.cos(a) * 11, z: Math.cos(a) });
    }
    legs.sort((a, b) => a.z - b.z);
    const leg = o => {
      part(() => T(78 + (o.x - 78) * 0.22, 92 + o.z * 3, o.x, o.y, 4.5, 6, (x, y) => (bay(x, y) < (o.z < 0 ? 0.55 : clamp((x - 78) * 0.006 + 0.14)) ? K : W)), 2);
      part(() => E(o.x, o.y, 7, 4, G(o.z < 0 ? 0.7 : 0.4)), 2);
      L(o.x - 4, o.y - 2, o.x + 2, o.y - 2, W);
    };
    legs.filter(o => o.z < 0).forEach(leg);
    part(() => T(78, 30, 78, 86, 7, 7, wood(71, 86)), 2);
    legs.filter(o => o.z >= 0).forEach(leg);
    part(() => { E(78, 91, 19, 9, wood(59, 97)); R(59, 85, 39, 7, wood(59, 97)); }, 2);
    part(() => E(78, 84, 19, 7, (x, y) => (mod(Math.hypot((x - 78) / 2.4, y - 84), 3) < 1 ? K : W)), 1);
    part(() => T(78, 72, 78, 85, 9, 10, wood(68, 89)), 2);
    L(70, 78, 86, 78, K, 2);
    // T字の持ち手
    const hx = 40 * Math.cos(rot), hy = 9 * Math.sin(rot);
    const bar = (x, y) => (mod(y - (x - 78) * hy / hx + 1, 5) < 1 && noise(x >> 3, y) < 0.7 ? K : bay(x, y) < clamp((y - 24) * 0.09) ? K : W);
    part(() => T(78 - hx, 28 - hy, 78 + hx, 28 + hy, 8, 8, bar), 2);
    for (const s of [-1, 1]) {
      part(() => E(78 + s * hx, 28 + s * hy, 6, 9, ball(78 + s * hx, 28 + s * hy, 7, 10, 0, 0.8)), 2);
    }
    part(() => E(78, 29, 10, 10, ball(78, 29, 11, 11, 0, 0.85)), 2);
    // 回転の勢い
    const v = Math.cos(ph);
    if (Math.abs(v) > 0.6) {
      const s = v > 0 ? 1 : -1;
      part(() => arc(78, 56, 24, 9, s > 0 ? 2.2 : -0.6, s > 0 ? 3.7 : 0.9, W, 3), 1);
      part(() => arc(78, 66, 17, 7, s > 0 ? -0.6 : 2.2, s > 0 ? 0.9 : 3.7, W, 2), 1);
    }
    // 泡
    [[25, 127, 10], [38, 134, 8], [52, 138, 6], [107, 137, 7], [119, 133, 9], [132, 126, 8], [68, 140, 4], [92, 140, 5]].forEach(([x, y, r], i) => {
      foam(x, y + Math.sin(ph * 3 + i * 2) * 1.5, r + Math.sin(ph * 2 + i) * 0.8);
    });
    for (let i = 0; i < 6; i++) {
      const s = mod(t / 48 * 2 + i * 0.17, 1), side = i % 2 ? 1 : -1;
      const x = 78 + side * (40 + noise(i, 1) * 14 + Math.sin(s * 6) * 3), y = 118 - s * (46 + noise(i, 2) * 24);
      if (s < 0.85) part(() => arc(x, y, 3 + i % 3, 3 + i % 3, 0, TAU, W, 2), 1);
      else spark(x, y, 5);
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
return wooden_laundry_dolly_mono;
},
function(){
const fx_sand_hourglass_burst_mono = (() => {
  // 黄金の砂粒が逆さまに昇り渦巻く時間魔法光　1-bit 12fps 48コマ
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

  function diamond(x, y, r, c) {
    P([[x - r, y], [x, y - r - 0.6], [x + r, y], [x, y + r + 0.6]], c);
  }

  function art(t, ph) {
    const grains = [];
    for (let i = 0; i < 64; i++) {
      const p = mod(i / 64 + t / 48, 1);
      const a = p * TAU * 2 + (i % 4) * TAU / 4 + noise(i, 9) * 0.5;
      const r = 22 + 36 * Math.sin(p * Math.PI * 0.85 + 0.25) + noise(i, 3) * 7;
      const s = (1.2 + 3.6 * Math.sin(Math.PI * clamp(p * 1.06))) * (0.6 + noise(i, 5) * 0.6);
      grains.push({ x: 78 + Math.cos(a) * r, y: 134 - p * 110 + Math.sin(a) * 8, s, front: Math.sin(a) > 0, a, r, p });
    }
    const draw = o => {
      // 光の尾
      for (let k = 1; k < 7; k += 2) {
        const b = o.a - k * 0.09;
        px(78 + Math.cos(b) * o.r, 134 - (o.p - k * 0.007) * 110 + Math.sin(b) * 8, K);
      }
      if (o.s < 1.6) { R(o.x - 1, o.y - 1, 2, 2, K); return; }
      part(() => diamond(o.x, o.y, o.s, (x, y) => ((x - o.x) + (y - o.y) > 1 ? (bay(x, y) < 0.55 ? K : W) : W)), 1);
    };
    grains.filter(o => !o.front).forEach(draw);

    // 逆回転する魔法輪
    const spinA = -t / 48 * TAU / 8;
    part(() => {
      arc(78, 78, 47, 47, 0, TAU, W, 4);
    }, 2);
    part(() => arc(78, 78, 35, 35, 0, TAU, W, 2), 1);
    for (let i = 0; i < 16; i++) {
      const q = spinA + i * TAU / 16;
      const c = Math.cos(q), s = Math.sin(q), x = 78 + c * 41, y = 78 + s * 41;
      if (i % 2) part(() => diamond(x, y, 3, W), 1);
      else part(() => { L(x - c * 2.5, y - s * 2.5, x + c * 2.5, y + s * 2.5, W, 2); L(x - s * 3, y + c * 3, x + s * 3, y - c * 3, W); }, 1);
    }
    for (let i = 0; i < 8; i++) {
      const q = spinA + i * TAU / 8;
      part(() => E(78 + Math.cos(q) * 47, 78 + Math.sin(q) * 47, 3, 3, G(0.5)), 1);
    }

    // 中央の砂時計
    part(() => {
      P([[60, 56], [96, 56], [94, 64], [82, 76], [82, 80], [94, 92], [96, 100], [60, 100], [62, 92], [74, 80], [74, 76], [62, 64]], W);
    }, 3);
    const k = mod(t / 24, 1);
    P([[66, 92 - (1 - k) * 8], [90, 92 - (1 - k) * 8], [92, 96], [64, 96]], G(0.55));
    P([[68, 66 - k * 4], [88, 66 - k * 4], [79, 74], [77, 74]], G(0.55));
    for (let y = 80; y < 92; y += 3) R(77, y - (t % 3), 2, 2, K);
    L(65, 60, 68, 68, G(0.35), 2);
    for (const y of [52, 103]) {
      part(() => { R(55, y - 3, 47, 7, cylY(y - 3, y + 4, 0, 0.75)); E(55, y, 3, 4, W); E(101, y, 3, 4, G(0.5)); }, 2);
    }
    grains.filter(o => o.front).forEach(draw);
    twinkle(t, 0, 36, 28, 8);
    twinkle(t, 16, 126, 44, 8);
    twinkle(t, 32, 30, 112, 7);
    spark(78, 22, 5 + 2 * Math.sin(ph * 2));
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
return fx_sand_hourglass_burst_mono;
},
function(){
const ui_game_bestiary_book_mono = (() => {
  // 竜の紋章が表紙に輝く魔物図鑑アイコンUI　1-bit 12fps 48コマ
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

  const leather = (x, y) => {
    if (noise(x >> 1, y >> 1) < 0.07) return bay(x, y) < 0.4 ? K : W;
    return bay(x, y) < clamp(0.72 + (x - 30) * 0.0016 + (y - 30) * 0.0012) ? K : W;
  };

  function wingPts(s) {
    return [[5, -4], [12, -18], [24, -28], [34, -24], [29, -19], [33, -12], [25, -12], [27, -3], [18, -6], [17, 4], [10, 0], [6, 9]].map(q => [72 + s * q[0], 74 + q[1]]);
  }

  function book() {
    // 裏表紙と小口
    part(() => P([[34, 26], [130, 20], [134, 132], [40, 142]], leather), 2);
    part(() => {
      P([[118, 24], [128, 28], [130, 128], [118, 136]], (x, y) => (mod(x, 3) === 0 ? K : W));
      P([[36, 130], [118, 123], [128, 128], [42, 138]], (x, y) => (mod(y + x * 0.07, 3) < 1 ? K : W));
    }, 2);
    // 表紙
    part(() => P([[26, 22], [118, 15], [120, 126], [30, 135]], leather), 2);
    // 背
    part(() => {
      P([[26, 22], [38, 21], [42, 134], [30, 135]], cyl(26, 42, 0.5, 0.95));
      for (const y of [36, 56, 98, 118]) { L(27, y, 41, y - 1, W, 2); L(27, y + 3, 41, y + 2, K); }
    }, 2);
    // 金の枠線
    const frame = [[46, 27], [111, 22], [113, 119], [49, 125], [46, 27]];
    path(frame, K, 4); path(frame, W, 2);
    path([[51, 32], [106, 28], [108, 114], [54, 119], [51, 32]], W, 1);
    // 角金具
    const corner = (x, y, sx, sy) => {
      part(() => {
        P([[x, y], [x + sx * 20, y - sx * sy * 0 - (sx > 0 ? 1.5 : -1.5)], [x + sx * 14, y + sy * 6], [x + sx * 8, y + sy * 8], [x + sx * 6, y + sy * 14], [x, y + sy * 20]], grad(x, y, x + sx * 16, y + sy * 16, 0, 0.55));
      }, 2);
      part(() => E(x + sx * 5, y + sy * 5, 2, 2, G(0.8)), 1, W);
    };
    corner(43, 24, 1, 1); corner(115, 19, -1, 1); corner(117, 123, -1, -1); corner(47, 130, 1, -1);
  }

  function dragon(t, ph) {
    const flap = Math.round(Math.sin(ph * 2) * 2);
    part(() => {
      for (const s of [-1, 1]) P(wingPts(s).map((p, i) => [p[0], p[1] + (i > 1 && i < 6 ? flap : 0)]), W);
    }, 2, K);
    for (const s of [-1, 1]) {
      for (const [x, y] of [[33, -23], [31, -12], [26, -4]]) L(72 + s * 6, 72, 72 + s * x, 74 + y + (x > 30 ? flap : 0), K);
    }
    part(() => {
      E(72, 80, 9, 15, W);
      T(72, 72, 72, 56, 5, 4, W);
      P([[62, 50], [72, 40], [82, 50], [77, 62], [72, 66], [67, 62]], W);
      P([[65, 49], [58, 38], [69, 45]], W);
      P([[79, 49], [86, 38], [75, 45]], W);
      path(bez([72, 92], [72, 112], [96, 106], [90, 94], 14), W, 5);
      P([[86, 96], [91, 85], [96, 97]], W);
      T(66, 88, 59, 100, 4, 2.5, W);
      T(78, 88, 85, 100, 4, 2.5, W);
    }, 2);
    for (let y = 74; y < 94; y += 5) arc(72, y - 3, 6, 4, 0.5, 2.64, K);
    E(68, 52, 2, 1.5, K, 0.5); E(76, 52, 2, 1.5, K, -0.5);
    L(70, 61, 70, 62, K); L(74, 61, 74, 62, K);
    L(72, 43, 72, 49, G(0.5));
  }

  function art(t, ph) {
    const lift = -2 + 2 * Math.cos(ph);
    E(80, 142, 52 + lift, 3, G(0.5));
    bake("book", book, 0, lift);
    const ox = 1, oy = lift + 1;
    // 紋章の後光
    for (let i = 0; i < 16; i++) {
      const q = i * TAU / 16 + t / 48 * TAU / 8;
      const r0 = 36, r1 = i % 2 ? 40 : 44 + Math.sin(ph * 2) * 2;
      L(73 + Math.cos(q) * r0 * 0.82, 74 + lift + Math.sin(q) * r0, 73 + Math.cos(q) * r1 * 0.82, 74 + lift + Math.sin(q) * r1, W, i % 2 ? 1 : 2);
    }
    const prev = g;
    g = new Uint8Array(N * N);
    dragon(t, ph);
    const d = g; g = prev;
    for (let i = 0; i < N * N; i++) if (d[i]) px((i % N) + ox, ((i / N) | 0) + oy, d[i]);
    // 留め金
    part(() => R(108, 68 + lift, 24, 13, cylY(68 + lift, 81 + lift, 0.1, 0.9)), 2);
    part(() => E(130, 74.5 + lift, 6, 7, ball(130, 74 + lift, 7, 8, 0, 0.8)), 2);
    R(129, 72 + lift, 3, 5, K);
    twinkle(t, 2, 104, 44 + lift, 9);
    twinkle(t, 18, 48, 96 + lift, 7);
    twinkle(t, 30, 136, 28, 7);
    twinkle(t, 40, 24, 62, 6);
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
return ui_game_bestiary_book_mono;
},
function(){
const railway_rotary_snowplow_mono = (() => {
  // 前面の巨大回転羽根で雪を飛ばすラッセル列車　1-bit 12fps 48コマ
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

  const HX = 52, HY = 92;

  function car() {
    const body = (x, y) => {
      if (mod(x, 9) === 0) return K;
      return bay(x, y) < clamp(0.5 + (y - 60) * 0.006) ? K : W;
    };
    // 排気塔
    part(() => { R(116, 34, 15, 24, cyl(116, 131, 0.3, 0.95)); R(113, 30, 21, 6, cyl(113, 134, 0, 0.8)); }, 2);
    // 屋根
    part(() => P([[68, 60], [76, 50], [136, 50], [144, 60]], cylY(50, 60, 0, 0.55)), 2);
    // 車体
    part(() => {
      R(68, 60, 75, 62, body);
      R(68, 60, 75, 3, W);
      R(68, 98, 75, 5, W);
      R(68, 103, 75, 2, K);
      R(68, 114, 75, 8, G(0.88));
    }, 2);
    for (const x of [96, 112, 128]) {
      part(() => { R(x, 68, 11, 18, W); R(x + 5, 68, 1, 18, K); L(x + 1, 80, x + 9, 72, G(0.5), 2); }, 2);
    }
    for (let x = 72; x < 142; x += 6) R(x, 108, 2, 2, W);
    // 台車と車輪
    part(() => R(66, 122, 78, 6, G(0.9)), 1);
    for (const x of [88, 108, 130]) {
      part(() => E(x, 132, 10, 10, G(0.78)), 2);
      arc(x, 132, 6, 6, 0, TAU, W, 2);
      part(() => E(x, 132, 2, 2, W), 1);
    }
    part(() => L(88, 132, 130, 132, W, 3), 1);
    // 線路
    part(() => R(12, 141, 132, 4, (x, y) => (y < 143 ? W : K)), 1);
    for (let x = 16; x < 140; x += 11) R(x, 146, 6, 2, K);
  }

  function art(t, ph) {
    bake("car", car);
    // 噴き上がる雪煙
    for (let i = 0; i < 22; i++) {
      const s = mod(t / 48 * 2 + i / 22, 1);
      const x = 46 + s * (20 + noise(i, 2) * 70) - 30 * noise(i, 4) * s;
      const y = 45 - Math.sin(s * Math.PI * 0.72) * (17 + noise(i, 3) * 8) + s * s * 6;
      const r = 3 + 7 * Math.sin(Math.PI * clamp(s * 0.9 + 0.08));
      if (s < 0.9) part(() => E(x, y, r, r * 0.85, (a, b) => (bay(a, b) < clamp(((a - x) + (b - y)) / r * 0.3) ? K : W)), s < 0.6 ? 2 : 1);
      else R(x, y, 3, 3, K);
    }
    part(() => P([[38, 40], [58, 40], [62, 58], [42, 58]], cyl(38, 62, 0.2, 0.95)), 2);
    part(() => R(36, 36, 25, 6, cyl(36, 61, 0, 0.8)), 2);
    // 回転羽根の囲い
    part(() => {
      E(HX, HY, 43, 43, cyl(9, 95, 0.25, 0.95));
    }, 2);
    part(() => P([[14, 118], [90, 118], [96, 138], [8, 138]], grad(8, 118, 96, 138, 0.35, 0.95)), 2);
    for (let x = 18; x < 92; x += 14) L(x, 122, x - 5, 137, W, 3);
    part(() => E(HX, HY, 37, 37, W), 1);
    E(HX, HY, 34, 34, G(0.93));
    const a = t / 48 * TAU * 12 / 10;
    for (let i = 0; i < 10; i++) {
      const q = a + i * TAU / 10;
      const p = (r, o) => [HX + Math.cos(q + o) * r, HY + Math.sin(q + o) * r];
      P([p(7, -0.1), p(33, -0.08), p(33, 0.34), p(8, 0.5)], (x, y) => {
        const d = Math.hypot(x - HX, y - HY);
        return bay(x, y) < clamp(0.85 - d / 40 + (x - HX + y - HY) * 0.006) ? K : W;
      });
      L(...p(8, -0.1), ...p(33, -0.08), W, 2);
    }
    part(() => E(HX, HY, 10, 10, ball(HX, HY, 11, 11, 0.05, 0.9)), 2);
    for (let i = 0; i < 5; i++) { const q = a + i * TAU / 5; R(HX + Math.cos(q) * 6 - 1, HY + Math.sin(q) * 6 - 1, 2, 2, K); }
    for (let i = 0; i < 12; i++) {
      const q = i * TAU / 12;
      R(HX + Math.cos(q) * 40 - 1, HY + Math.sin(q) * 40 - 1, 3, 3, W);
    }
    part(() => { E(132, 72 - 14, 5, 4, G(0.7)); E(132, 57, 3, 3, t % 16 < 8 ? W : G(0.6)); }, 2);
    // 排気の煙
    for (let k = 0; k < 3; k++) {
      const s = mod(t / 48 + k / 3, 1);
      const r = 3 + s * 4;
      part(() => E(123 + s * 13, 27 - s * 8, r, r, G(0.25 + s * 0.3)), 1);
    }
    twinkle(t, 24, 30, 68, 6);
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
return railway_rotary_snowplow_mono;
},
function(){
const victorian_bandstand_pavilion_mono = (() => {
  // 鉄装飾の八角屋根が優美な公園の音楽東屋　1-bit 12fps 48コマ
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

  const copper = (x, y) => {
    const d = clamp(0.28 + (x - 40) * 0.0055);
    return bay(x, y) < d ? K : W;
  };

  function column(x, top, bottom, w) {
    part(() => {
      R(x - w / 2, top, w, bottom - top, cyl(x - w / 2, x + w / 2, 0, 0.7));
      R(x - w / 2 - 2, top, w + 4, 4, W);
      R(x - w / 2 - 2, bottom - 5, w + 4, 5, G(0.2));
    }, 2);
    arc(x - 7, top + 4, 7, 9, -1.57, 0.2, K, 2);
    arc(x + 7, top + 4, 7, 9, 2.94, 4.71, K, 2);
  }

  function rail(x0, x1, y0, y1) {
    part(() => {
      L(x0, y0, x1, y1, W, 4);
      L(x0, y0 + 16, x1, y1 + 16, W, 3);
    }, 2);
    const n = Math.round((x1 - x0) / 7);
    for (let i = 1; i < n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      part(() => { L(x, y + 3, x, y + 14, W, 2); E(x, y + 9, 2, 2.5, W); }, 1);
    }
  }

  function house() {
    // 階段と八角の土台
    part(() => P([[52, 134], [104, 134], [109, 143], [47, 143]], W), 2);
    for (const y of [137, 140]) L(51, y, 105, y, K);
    part(() => {
      P([[16, 118], [40, 126], [40, 139], [16, 130]], G(0.3));
      P([[40, 126], [116, 126], [116, 139], [40, 139]], G(0.12));
      P([[116, 126], [140, 118], [140, 130], [116, 139]], G(0.6));
      for (let x = 46; x < 114; x += 10) { R(x, 130, 6, 6, K); R(x + 1, 131, 4, 1, W); }
    }, 2);
    part(() => P([[16, 118], [40, 108], [116, 108], [140, 118], [116, 126], [40, 126]], (x, y) => (bay(x, y) < 0.3 ? K : W)), 2);
    // 奥の柱と手すり
    for (const x of [48, 108]) column(x, 60, 112, 5);
    rail(48, 108, 92, 92);
    // 手前の柱と手すり
    column(19, 60, 120, 7); column(137, 60, 120, 7);
    rail(19, 46, 100, 108); rail(110, 137, 108, 100);
    column(46, 62, 128, 7); column(110, 62, 128, 7);
    // 軒
    part(() => {
      P([[13, 54], [143, 54], [134, 65], [22, 65]], G(0.7));
      L(15, 56, 141, 56, W, 3);
      for (let x = 22; x <= 134; x += 8) E(x, 65, 4, 4, W);
    }, 2);
    for (let x = 22; x <= 134; x += 8) R(x - 1, 65, 2, 2, K);
    // 銅葺きドーム
    const dome = bez([15, 54], [30, 54], [36, 22], [78, 20], 16).concat(bez([78, 20], [120, 22], [126, 54], [141, 54], 16));
    part(() => P(dome, copper), 2);
    for (const [bx, cx] of [[36, 52], [58, 68], [98, 88], [120, 104]]) {
      const rib = bez([bx, 54], [bx + (78 - bx) * 0.2, 38], [cx, 24], [78, 20], 16);
      path(rib.map(p => [p[0] + 1, p[1] + 1]), K, 2);
      path(rib, W, 1);
    }
    L(78, 22, 78, 53, K, 2); L(77, 22, 77, 53, W);
    // 頂塔と金飾り
    part(() => { R(70, 14, 17, 8, W); for (let x = 73; x < 85; x += 4) R(x, 16, 2, 5, K); }, 2);
    part(() => P([[66, 15], [78, 9], [90, 15]], copper), 2);
    part(() => { L(78, 7, 78, 10, W, 2); E(78, 8, 2.5, 2.5, ball(78, 8, 3, 3, 0, 0.7)); }, 1);
  }

  function art(t, ph) {
    bake("house", house);
    const note = (x, y, two) => {
      part(() => {
        E(x, y, 3.5, 3, W, -0.4);
        L(x + 3, y, x + 3, y - 11, W, 2);
        if (two) { E(x + 11, y - 2, 3.5, 3, W, -0.4); L(x + 14, y - 2, x + 14, y - 13, W, 2); L(x + 3, y - 11, x + 14, y - 13, W, 3); }
        else L(x + 3, y - 11, x + 8, y - 6, W, 2);
      }, 2);
    };
    [[62, 0, false], [88, 16, true], [74, 32, false]].forEach(([x, lag, two]) => {
      const s = mod(t + lag, 48) / 48;
      note(x + Math.sin(s * TAU) * 9 - 3, 92 - s * 16, two);
    });
    twinkle(t, 4, 78, 14, 7);
    twinkle(t, 22, 46, 34, 7);
    twinkle(t, 36, 132, 26, 6);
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
return victorian_bandstand_pavilion_mono;
},
function(){
const porcelain_bell_staff_mono = (() => {
  // 澄んだ青花模様の白磁鈴が先端に下がる癒やし杖　1-bit 12fps 48コマ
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

  const SHAFT = [[36, 142]].concat(bez([36, 142], [50, 106], [36, 78], [45, 48], 18), bez([45, 48], [52, 8], [106, 8], [108, 36], 24));

  function staff() {
    E(38, 144, 14, 3, G(0.6));
    part(() => path(SHAFT, W, 9), 2);
    path(SHAFT.map(p => [p[0] + 2, p[1] + 1]), G(0.45), 3);
    for (let i = 6; i < SHAFT.length - 4; i += 6) L(SHAFT[i][0] - 3, SHAFT[i][1] - 1, SHAFT[i][0], SHAFT[i][1], G(0.8));
    // 握りの組紐
    part(() => T(39, 120, 43, 96, 7, 7, H(5, 1, 1, 2, W)), 2);
    part(() => { T(38.6, 122, 39.2, 119, 8, 8, G(0.85)); T(43, 97, 43.3, 94, 8, 8, G(0.85)); }, 1);
    part(() => T(36, 134, 36, 143, 6, 4, cyl(30, 43, 0.3, 0.95)), 2);
  }

  function art(t, ph) {
    const a = 0.2 * Math.sin(ph);
    const hook = [108, 37];
    const at = (x, y) => spin([hook[0] + x, hook[1] + y], hook[0], hook[1], a);
    const c = at(0, 52);
    // 癒やしの光輪
    for (let k = 0; k < 2; k++) {
      const s = mod(t / 48 + k / 2, 1);
      const r = 22 + s * 17;
      const n = 44;
      for (let i = 0; i < n; i++) {
        const q = i * TAU / n + k * 0.07;
        const x = c[0] + Math.cos(q) * r, y = c[1] + Math.sin(q) * r;
        if (s < 0.55) part(() => R(x, y, 2, 2, W), 1);
        else if (i % 2 === 0) R(x, y, 2, 2, K);
      }
    }
    bake("staff", staff);
    // 赤い組紐
    const top = at(0, 1), knot = at(0, 20), neck = at(0, 32);
    part(() => L(top[0], top[1], neck[0], neck[1], H(4, 1, 1, 2, W), 4), 2);
    part(() => { E(knot[0] - 4, knot[1], 4, 3, G(0.6)); E(knot[0] + 4, knot[1], 4, 3, G(0.6)); E(knot[0], knot[1], 3, 4, G(0.85)); }, 1);
    part(() => E(hook[0], hook[1], 4, 4, G(0.7)), 2);
    // 白磁の鈴
    const poly = (pts, tone) => P(pts.map(p => at(p[0], p[1])), tone);
    const line = (pts, tone, w) => path(pts.map(p => at(p[0], p[1])), tone, w);
    const glaze = (x, y) => (bay(x, y) < clamp((x - c[0] - 4) / 30 + (y - c[1]) / 60) * 0.8 ? K : W);
    const shell = [[-5, 33], [5, 33], [13, 37], [18, 45], [19, 56], [22, 64], [25, 68], [0, 72], [-25, 68], [-22, 64], [-19, 56], [-18, 45], [-13, 37]];
    part(() => poly(shell, glaze), 2);
    line([[-16, 42], [0, 45], [16, 42]], K, 1);
    line([[-15, 40], [0, 43], [15, 40]], K, 1);
    line([[-21, 62], [0, 66], [21, 62]], K, 2);
    // 青花の唐草
    const vine = [];
    for (let x = -17; x <= 17; x += 2) vine.push([x, 54 + Math.sin(x / 5.5) * 4]);
    line(vine, K, 2);
    for (const [x, y, s] of [[-11, 57, 1], [0, 50, -1], [11, 58, 1]]) {
      const p = at(x, y);
      arc(p[0], p[1], 4, 4, a + (s > 0 ? 0 : Math.PI), a + (s > 0 ? 4.6 : 7.7), K, 2);
      const f = at(x + 3, y - s * 8);
      E(f[0], f[1], 2, 1.5, K, a - 0.6);
      E(f[0] - 4, f[1] + s, 1.5, 1, K, a + 0.6);
    }
    for (let x = -20; x <= 20; x += 5) { const p = at(x, 68 - Math.abs(x) * 0.08); R(p[0], p[1], 2, 2, K); }
    line([[-12, 44], [-15, 56]], W, 3);
    part(() => E(c[0] - Math.sin(a) * 21, c[1] + Math.cos(a) * 21, 5, 3, K, a), 1, W);
    // 房
    const sw = Math.sin(ph - 0.9) * 4;
    const t0 = at(0, 73), t1 = at(sw * 0.4, 81);
    L(t0[0], t0[1], t1[0], t1[1], K, 3);
    part(() => P([[t1[0] - 3, t1[1]], [t1[0] + 3, t1[1]], [t1[0] + 7 + sw, t1[1] + 17], [t1[0] - 7 + sw, t1[1] + 17]], (x, y) => (mod(x - (y - t1[1]) * sw / 17, 3) < 1 ? K : W)), 2);
    part(() => E(t1[0], t1[1], 4, 3, G(0.8)), 1);
    twinkle(t, 8, c[0] - 8, c[1] - 9, 7);
    twinkle(t, 26, 134, 40, 7);
    twinkle(t, 38, 72, 62, 6);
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
return porcelain_bell_staff_mono;
},
function(){
const horse_flowing_mane_mono = (() => {
  // 風になびく馬の艶やかなたてがみ　1-bit 12fps 48コマ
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

  const HEAD = [[52, 142], [54, 120], [59, 92], [69, 64], [80, 45], [92, 34], [93, 17], [103, 31], [108, 17], [114, 35], [124, 47], [133, 62], [141, 74], [143, 84], [137, 91], [127, 91], [120, 84], [110, 80], [101, 77], [99, 90], [104, 112], [110, 130], [113, 142]];

  function coat() {
    const tone = (x, y) => {
      const flow = Math.sin((x - y * 0.55) * 0.9 + noise(x >> 2, y >> 3) * 2);
      let d = 0.56;
      // 首の量感と顔の明部
      d -= 0.42 * clamp(1 - Math.hypot((x - 88) / 14, (y - 104) / 34));
      d -= 0.36 * clamp(1 - Math.hypot((x - 120) / 14, (y - 58) / 20));
      d -= 0.25 * clamp(1 - Math.hypot((x - 108) / 12, (y - 68) / 10));
      d += 0.3 * clamp((74 - x) / 18) + 0.3 * clamp((y - 122) / 22);
      if (flow > 0.86 && noise(x, y >> 2) < 0.5) d += 0.28;
      return bay(x, y) < d ? K : W;
    };
    part(() => P(HEAD, tone), 3);
    // 鼻先
    part(() => P([[131, 70], [141, 75], [143, 84], [137, 90], [128, 90], [126, 80]], G(0.82)), 0);
    E(137, 79, 2.5, 3.5, K, -0.6); arc(137, 79, 4, 5, 2.4, 4.6, W);
    path([[143, 85], [134, 85], [127, 83]], K, 2); path([[141, 88], [131, 88]], W, 1);
    // 頬と顎の線
    path(bez([101, 56], [90, 68], [98, 82], [116, 80], 14), K, 2);
    path(bez([99, 90], [95, 78], [88, 72], [86, 60], 10), G(0.7), 2);
    path([[121, 58], [132, 72]], W, 2);
    // 耳の内側
    P([[95, 22], [100, 31], [96, 34]], K);
    P([[108, 22], [111, 33], [106, 32]], G(0.85));
    L(94, 21, 93, 31, W);
  }

  function lock(sx, sy, ex, ey, w, ph, k, tone) {
    const sway = Math.sin(ph * 2 - k * 0.7), sway2 = Math.sin(ph * 2 - k * 0.7 - 1.4);
    const pts = bez([sx, sy], [sx - (sx - ex) * 0.3, sy - 9 + sway * 3], [ex + (sx - ex) * 0.35, ey - 12 + sway * 9], [ex + sway2 * 2, ey + sway2 * 7], 18);
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        const r0 = w * (1 - (i - 1) / 18.5), r1 = w * (1 - i / 18.5);
        T(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r0, r1, tone);
      }
    }, 2);
    path(pts.slice(1, 14).map(p => [p[0], p[1] - w * 0.4]), W, 1);
    path(pts.slice(4, 16).map(p => [p[0] + 1, p[1] + w * 0.3]), tone === K ? G(0.5) : K, 1);
  }

  function art(t, ph) {
    // 奥の毛束
    [[88, 36, 36, 26], [78, 48, 18, 38], [70, 62, 12, 60], [64, 80, 14, 86], [60, 98, 16, 112]].forEach(([sx, sy, ex, ey], k) => lock(sx, sy, ex, ey, 5, ph, k + 3, G(0.8)));
    bake("coat", coat);
    // 手前の毛束
    [[94, 34, 46, 30], [87, 40, 26, 48], [80, 49, 30, 66], [74, 60, 14, 74], [69, 72, 24, 96], [65, 86, 22, 104], [61, 100, 30, 126], [58, 114, 34, 134]].forEach(([sx, sy, ex, ey], k) =>
      lock(sx, sy, ex, ey, k % 2 ? 5.5 : 4.5, ph, k, k % 3 === 1 ? G(0.55) : K));
    // 前髪
    const f = Math.sin(ph * 2) * 3;
    for (const [c, e, w] of [[[108, 30], [116 + f, 54], 3.5], [[112, 40], [106 + f, 60], 3]]) {
      const pts = bez([99, 33], [104, 24], c, e, 14);
      part(() => { for (let i = 1; i < pts.length; i++) T(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w * (1 - (i - 1) / 15), w * (1 - i / 15), K); }, 1, W);
    }
    // 目
    if (t > 37 && t < 41) path([[108, 52], [113, 55], [119, 52]], K, 3);
    else {
      part(() => E(113, 52, 5.5, 4, K, 0.25), 2, W);
      R(111, 50, 2, 2, W); px(115, 53, W);
      path([[106, 48], [112, 45], [119, 49]], K, 2);
    }
    // 風
    for (const [x, y, lag] of [[18, 22, 0], [14, 132, 24]]) {
      const d = mod(t + lag, 48);
      if (d < 36) part(() => path(bez([x + d * 0.5, y], [x + 8 + d * 0.5, y - 5], [x + 16 + d * 0.5, y + 4], [x + 24 + d * 0.5, y - 2], 10), W, 2), 1);
    }
    twinkle(t, 14, 126, 24, 7);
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
return horse_flowing_mane_mono;
},
function(){
const medical_crutch_forearm_mono = (() => {
  // 肘当て付きの青い前腕支持クラッチ　1-bit 12fps 48コマ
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

  const TIPX = 74, TIPY = 138;

  function art(t, ph) {
    const a = 0.02 + 0.08 * Math.sin(ph);
    const at = (x, y) => spin([x, y], TIPX, TIPY, a);
    const bar = (x0, y0, x1, y1, r, tone, o = 2) => {
      const p = at(x0, y0), q = at(x1, y1);
      part(() => T(p[0], p[1], q[0], q[1], r, r, tone), o);
    };
    const alu = (x, y) => {
      const p = spin([x, y], TIPX, TIPY, -a);
      const u = p[0] - (p[1] < 70 ? 74 - (70 - p[1]) * 0.3 : 74);
      return bay(x, y) < (u > 2 ? 0.75 : u < -3 ? 0.35 : u < 0 ? 0 : 0.2) ? K : W;
    };
    const blue = (x, y) => (noise(x, y) < 0.05 ? W : bay(x, y) < 0.72 ? K : W);
    const line = (pts, tone, w) => path(pts.map(p => at(p[0], p[1])), tone, w);
    E(78, 143, 34, 4, G(0.55));
    // 支柱
    bar(74, 100, 74, 130, 4.5, alu);
    bar(74, 70, 74, 102, 6, alu);
    bar(74, 70, 62, 36, 5.5, alu);
    for (let y = 108; y <= 124; y += 8) { const p = at(74, y); E(p[0], p[1], 2, 2, K); }
    bar(74, 99, 74, 105, 7.5, G(0.8));
    const btn = at(81, 102);
    part(() => E(btn[0], btn[1], 3.5, 3.5, W), 2);
    // 石突き
    part(() => P([at(68, 127), at(80, 127), at(82, 134), at(86, 139), at(84, 143), at(64, 143), at(62, 139), at(66, 134)], cyl(62, 88, 0.55, 1)), 2);
    line([[68, 131], [80, 131]], W, 2);
    line([[65, 139], [83, 139]], W, 1);
    // 握り手
    bar(73, 74, 86, 72, 5, alu);
    bar(83, 72, 110, 68, 8, blue);
    for (let x = 89; x <= 105; x += 5) line([[x, 65.5 + (105 - x) * 0.14], [x + 1, 76 + (105 - x) * 0.14]], K, 2);
    line([[86, 66], [106, 63]], W, 2);
    bar(110, 68, 112, 68, 9, G(0.9));
    bar(74, 68, 74, 78, 8, blue);
    const j = at(74, 73);
    part(() => E(j[0], j[1], 3, 3, W), 1);
    px(j[0], j[1], K);
    // 肘当て
    const cuff = [[40, 16], [46, 14], [48, 22], [54, 28], [66, 28], [76, 20], [78, 12], [86, 14], [86, 30], [80, 42], [68, 49], [54, 48], [43, 40], [39, 28]];
    part(() => P([at(46, 14), at(78, 12), at(76, 20), at(66, 28), at(54, 28), at(48, 22)], G(0.92)), 2);
    part(() => P(cuff.map(p => at(p[0], p[1])), blue), 2);
    line([[43, 20], [43, 29], [48, 38], [57, 44], [68, 44], [77, 38], [82, 29], [82, 17]], W, 2);
    line([[41, 16], [47, 15]], W, 2); line([[79, 13], [85, 15]], W, 2);
    for (const [x, y] of [[50, 36], [74, 36]]) { const p = at(x, y); part(() => E(p[0], p[1], 2.5, 2.5, W), 1); }
    const s0 = at(62, 36);
    part(() => { R(s0[0] - 2, s0[1] - 6, 5, 13, W); R(s0[0] - 6, s0[1] - 2, 13, 5, W); }, 2);
    twinkle(t, 6, 104, 34, 9);
    twinkle(t, 22, 46, 74, 7);
    twinkle(t, 36, 112, 112, 8);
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
return medical_crutch_forearm_mono;
},
function(){
const blue_milk_cap_mushroom_mono = (() => {
  // 傘もひだも鮮やかな藍色に染まるルリハツタケ　1-bit 12fps 48コマ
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

  const CAP = bez([14, 74], [14, 36], [44, 16], [78, 18], 18).concat(bez([78, 18], [116, 16], [142, 42], [142, 74], 18), bez([142, 74], [124, 88], [32, 88], [14, 74], 18));

  function mushroom() {
    // 苔の地面
    const moss = (x, y) => (noise(x, y) < 0.3 ? K : bay(x, y) < clamp((y - 130) * 0.04) ? K : W);
    part(() => {
      E(78, 138, 56, 8, moss);
      for (let i = 0; i < 17; i++) E(26 + i * 6.5, 134 + noise(i, 2) * 5 + Math.abs(i - 8) * 0.3, 6, 4 + noise(i, 4) * 3, moss);
    }, 2);
    for (let i = 0; i < 16; i++) {
      const x = 26 + i * 7 + noise(i, 8) * 4, y = 137 - noise(i, 6) * 5;
      path([[x - 2, y - 4], [x, y], [x + 2, y - 5]], K, 1);
    }
    // 軸
    part(() => P([[66, 80], [92, 80], [90, 104], [93, 124], [99, 134], [88, 137], [69, 137], [60, 133], [66, 122], [68, 102]], (x, y) => {
      const u = (x - 60) / 36;
      return bay(x, y) < clamp(Math.abs(u - 0.32) * 1.35 + (y < 94 ? (94 - y) * 0.04 : 0)) ? K : W;
    }), 2);
    for (const [x, y, r] of [[76, 102, 2.5], [83, 116, 3.5], [72, 122, 2], [85, 98, 1.5], [78, 129, 1.5]]) { E(x, y, r, r * 0.7, K); arc(x, y + 1, r + 1, r, 0.3, 2.8, W); }
    // ひだ
    part(() => E(78, 77, 60, 13, W), 2);
    for (let i = 0; i <= 26; i++) {
      const x = 20 + i * 4.5;
      L(78 + (x - 78) * 0.2, 80, x, 77 + 11 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 60) ** 2)), K, i % 2 ? 1 : 2);
    }
    // 傘と同心円の環紋
    part(() => P(CAP, (x, y) => {
      const r = Math.hypot((x - 76) / 66, (y - 40) / 40);
      const l = clamp(1 - Math.hypot((x - 46) / 70, (y - 30) / 52));
      const band = mod(r * 5.2 + noise(x >> 3, y >> 3) * 0.16, 1) < 0.34;
      return bay(x, y) < clamp(0.9 - l * 0.6 - (band ? 0.34 : 0)) ? K : W;
    }), 3);
    path(bez([28, 58], [32, 38], [48, 28], [68, 25], 14), W, 3);
    E(25, 65, 2, 2, W);
    // 小さなキノコ
    part(() => T(120, 116, 118, 136, 5, 6, cyl(112, 127, 0, 0.8)), 2);
    part(() => P(bez([101, 117], [102, 96], [138, 94], [141, 115], 16).concat(bez([141, 115], [130, 123], [112, 123], [101, 117], 10)), (x, y) => {
      const r = Math.hypot((x - 120) / 20, (y - 103) / 17);
      return bay(x, y) < clamp(0.35 + (x - 110) * 0.012 - (mod(r * 3.2, 1) < 0.35 ? 0.28 : 0)) ? K : W;
    }), 2);
    path([[109, 108], [113, 104], [119, 102]], W, 2);
  }

  function art(t, ph) {
    bake("mushroom", mushroom);
    // 傘の縁の雫
    let x = 26, y = 85, r = 0;
    if (t < 28) r = 2 + ease(t, 0, 28) * 4;
    else if (t < 40) { r = 5; y += (t - 28) * (t - 28) * 0.36; }
    if (r) part(() => { E(x, y + r, r, r, W); P([[x - r * 0.8, y + r * 0.6], [x, y - r * 0.9], [x + r * 0.8, y + r * 0.6]], W); }, 2);
    if (r > 3) { px(x + 1, y + r + 2, K); px(x + 2, y + r + 1, K); px(x + 2, y + r, K); }
    if (t >= 40) for (const s of [-1, 1]) part(() => E(x + s * (t - 38), 136 - (t - 40) * (47 - t) * 0.7, 1.5, 1.5, W), 1);
    twinkle(t, 18, 22, 89, 7);
    twinkle(t, 2, 116, 36, 8);
    twinkle(t, 32, 48, 108, 6);
    // 胞子
    for (let i = 0; i < 6; i++) {
      const s = mod(t / 48 + i / 6, 1);
      const sx = (i < 3 ? 24 + i * 12 : 98 + (i - 3) * 16) + Math.sin(s * TAU + i) * 4;
      const sy = (i < 3 ? 122 : 98) - s * 22;
      if (s < 0.7) part(() => E(sx, sy, 1.5, 1.5, W), 1);
      else R(sx, sy, 2, 2, K);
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
return blue_milk_cap_mushroom_mono;
},
function(){
const mini_golf_windmill_mono = (() => {
  // 風車の下を球が抜けるパターゴルフ　1-bit 12fps 48コマ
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

  const HUB = [78, 54];

  function course() {
    // 台座
    part(() => {
      P([[12, 116], [78, 146], [78, 153], [12, 123]], G(0.45));
      P([[144, 116], [78, 146], [78, 153], [144, 123]], G(0.82));
    }, 2);
    part(() => P([[12, 115], [78, 86], [144, 115], [78, 145]], (x, y) => {
      if (noise(x, y) < 0.07) return K;
      return bay(x, y) < (mod(x + y * 2.2, 22) < 11 ? 0.34 : 0.14) ? K : W;
    }), 2);
    path([[16, 115], [78, 142], [140, 115]], W, 2);
    // ホールと旗
    E(126, 119, 7, 3, K);
    part(() => L(126, 118, 126, 84, W, 2), 1);
    // 塔
    part(() => P([[61, 62], [95, 62], [104, 122], [52, 122]], (x, y) => {
      const row = Math.floor((y - 62) / 6);
      const mortar = mod(y - 62, 6) === 0 || mod(x + (row % 2) * 5, 11) === 0;
      const d = clamp(0.42 + (x - 68) * 0.014);
      if (mortar) return d > 0.75 ? K : W;
      return bay(x, y) < d ? K : W;
    }), 3);
    // 屋根
    part(() => P([[55, 63], [60, 48], [78, 28], [96, 48], [101, 63]], (x, y) => (mod(y + (Math.floor(x / 6) % 2) * 3, 6) < 1 ? W : bay(x, y) < clamp(0.6 + (x - 72) * 0.012) ? K : W)), 2);
    part(() => R(54, 62, 49, 4, W), 2);
    // トンネル
    part(() => { E(78, 108, 15, 15, W); R(63, 108, 31, 15, W); }, 2);
    E(78, 109, 10, 10, K); R(68, 109, 21, 14, K);
    for (let i = 0; i <= 6; i++) { const q = Math.PI + i * Math.PI / 6; L(78 + Math.cos(q) * 11, 109 + Math.sin(q) * 11, 78 + Math.cos(q) * 15, 109 + Math.sin(q) * 15, K); }
  }

  function golfBall(x, y) {
    E(x + 1, y + 6, 6, 2, G(0.8));
    part(() => E(x, y, 6, 6, ball(x, y, 7, 7, 0, 0.75)), 2);
    px(x - 1, y + 2, K); px(x + 2, y, K); px(x + 2, y + 3, K);
  }

  function art(t, ph) {
    bake("course", course, 0, -6);
    part(() => P([[127, 78], [143, 83 + Math.sin(ph * 3) * 2], [127, 89]], G(0.55)), 2);
    // 球はトンネルを抜けて反対側からカップへ
    if (t < 20) {
      const s = t / 20;
      const x = 36 + s * 42, y = 128 - s * 18;
      if (s < 0.92) golfBall(x, y);
      if (s > 0.1 && s < 0.85) for (let i = 1; i < 4; i++) R(x - i * 7, y + i * 3, 3, 2, K);
    } else if (t >= 26 && t < 44) {
      const s = ease(t, 26, 43);
      golfBall(82 + s * 44, 110 + Math.sin(s * Math.PI) * 9 + s * 1);
    }
    // 四枚の羽根
    const a = t / 48 * TAU / 4 * 2 + 0.3;
    for (let i = 0; i < 4; i++) {
      const q = a + i * TAU / 4;
      const p = (u, v) => spin([HUB[0] + u, HUB[1] + v], HUB[0], HUB[1], q);
      part(() => P([p(11, 1), p(38, 1), p(38, 14), p(11, 12)], W), 2);
      for (let u = 17; u < 38; u += 7) path([p(u, 2), p(u, 12)], K, 1);
      path([p(11, 7), p(38, 7)], K, 1);
      part(() => path([p(0, 0), p(39, 0)], G(0.75), 3), 1);
    }
    part(() => E(HUB[0], HUB[1], 6, 6, ball(HUB[0], HUB[1], 7, 7, 0, 0.8)), 2);
    E(HUB[0], HUB[1], 1.5, 1.5, K);
    if (t >= 43 || t < 2) spark(126, 106, t >= 43 ? 10 - (t - 43) : 4);
    twinkle(t, 12, 28, 38, 7);
    twinkle(t, 34, 132, 44, 6);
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
return mini_golf_windmill_mono;
}
]);
