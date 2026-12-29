window.pixelBatch("7971-mono",[
function(){
const animal_orchid_bee_emerald_mono = (() => {
  // エメラルドのシタバチ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2, discs = {}, store = {};
  const T = d => (x, y) => BM[(y & 3) * 4 + (x & 3)] < d * 16 ? 1 : 2;
  const H = (gap, dx, dy, w) => (x, y) => (((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ink = (t, x, y) => typeof t === "function" ? t(x, y) : t;
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(c, x, y);
    if (v) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.8) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を回してから面を塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let m = 0; m < d.length; m += 2) {
          const X = x + d[m], Y = y + d[m + 1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], v = ink(tone, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // lw: 輪郭の太さ。-1 なら描画済みの面の上だけに塗る
  function area(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const clip = lw < 0;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (test(x, y)) { list[n++] = i; msk[i] = 1; }
      }
    }
    commit(n, tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, lw === undefined ? 2 : lw);
  }
  function poly(p, tone, lw) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const clip = lw < 0;
    let n = 0;
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const sy = Math.min(hi - 0.02, Math.max(lo + 0.02, y + 0.01)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(S - 3, Math.round(xs[k + 1])); x++) {
          const i = y * S + x;
          if ((clip && !g[i]) || msk[i]) continue;
          list[n++] = i; msk[i] = 1;
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const d = w > 2 ? disc((w - 1) / 2) : w === 2 ? [0, 0, 1, 0, 0, 1, 1, 1] : [0, 0];
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let m = 0; m < d.length; m += 2) dot(x + d[m], y + d[m + 1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの太線
  function tube(p, tone, w, lw) {
    path(p, K, w + (lw === undefined ? 2 : lw) * 2);
    path(p, tone, w);
  }
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 左上から光を受ける球の網点
  // 横方向に丸い筒の網点
  // まとまった雲や煙（輪郭を先に敷いて中を埋める） p: [x, y, r]
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  // 周期 48 の中で at から len コマだけふくらんで消える値
  const flash = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  const turn = (cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  };
  // 動かない部分は一度だけ描いて再利用する

  function wing(x, y, ang, len, wid) {
    const R = turn(x, y, ang);
    const p = bez(R(0, 0), R(len * 0.3, -wid * 1.3), R(len * 1.02, -wid * 1.1), R(len, 0), 14)
      .concat(bez(R(len, 0), R(len * 0.86, wid * 0.8), R(len * 0.35, wid * 0.55), R(0, 0), 14));
    poly(p, (u, v) => (u % 4 === 0 && v % 4 === 0) ? 1 : 2, 2);
    path(bez(R(2, -1), R(len * 0.35, -wid * 0.7), R(len * 0.7, -wid * 0.55), R(len * 0.94, -wid * 0.15), 10), K, 1);
    path(bez(R(2, 0), R(len * 0.4, 0), R(len * 0.6, wid * 0.2), R(len * 0.84, wid * 0.3), 10), K, 1);
    path([R(len * 0.33, -wid * 0.5), R(len * 0.45, 0), R(len * 0.4, wid * 0.42)], K, 1);
    path([R(len * 0.62, -wid * 0.62), R(len * 0.7, wid * 0.14)], K, 1);
  }
  // 金属光沢：明暗をくっきり切り替える
  function metal(cx, cy, rx, ry, rot) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      const l = -0.35 * u - 0.75 * v + 0.55 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      if (l > 0.86) return 2;
      if (l > 0.62) return T(0.18)(x, y);
      if (l > 0.38) return T(0.45)(x, y);
      if (l > -0.05) return T(0.78)(x, y);
      if (v > 0.66 && v < 0.84) return T(0.3)(x, y);
      return 1;
    };
  }
  function art(f, a) {
    const bob = Math.round(Math.sin(a * 2) * 4);
    const beat = [-0.42, -0.08, 0.26, -0.08][f % 4];
    const y0 = bob;
    wing(78, 58 + y0, -1.95 + beat * 0.8, 46, 13);
    // 奥の脚
    for (const p of [[[58, 90], [50, 102], [54, 112]], [[78, 94], [78, 108], [86, 116]], [[92, 94], [104, 104], [106, 120]]]) {
      tube(p.map(q => [q[0] + 4, q[1] + y0 - 3]), T(0.55), 2, 1);
    }
    // 腹
    const ax = 106, ay = 92 + y0;
    ell(ax, ay, 35, 25, metal(ax, ay, 35, 25, 0.35), 3, 0.35);
    for (const k of [-10, 4, 18]) {
      const R = turn(ax, ay, 0.35);
      const h = 25 * Math.sqrt(1 - (k / 35) ** 2) - 2;
      path(bez(R(k, -h), R(k + 8, -h * 0.4), R(k + 8, h * 0.4), R(k, h), 14), K, 2);
      path(bez(R(k + 3, -h + 3), R(k + 10, -h * 0.4), R(k + 10, h * 0.1), R(k + 8, h * 0.3), 10), W, 1);
    }
    // 胸
    const tx = 70, ty = 76 + y0;
    ell(tx, ty, 22, 21, metal(tx, ty, 22, 21, -0.1), 3);
    for (let i = 0; i < 46; i++) {
      const t = i * 2.39996, r = Math.sqrt((i + 0.5) / 46);
      const x = tx + Math.cos(t) * r * 20, y = ty + Math.sin(t) * r * 19;
      line(x, y, x + 1, y - 2, i % 3 ? K : W, 1);
    }
    // 頭
    const hx = 40, hy = 76 + y0;
    ell(hx, hy, 18, 20, metal(hx, hy, 18, 20, 0.15), 3, 0.15);
    ell(hx - 3, hy - 1, 9, 13, K, 1, 0.25);
    ell(hx - 6, hy - 7, 3, 4, W, 0, 0.4);
    ell(hx, hy + 7, 1.5, 1.5, W, 0);
    // 触角
    const tw = Math.sin(a * 3) * 3;
    tube([[36, 59 + y0], [29, 40 + y0], [16, 37 + y0 + tw]], K, 2, 1);
    tube([[45, 58 + y0], [45, 37 + y0], [35, 27 + y0 - tw]], K, 2, 1);
    // 長い舌
    tube(bez([28, 90 + y0], [16, 98 + y0], [20, 118 + y0], [38, 126 + y0 + tw], 16), T(0.5), 3, 1);
    tube([[30, 90 + y0], [24, 96 + y0]], K, 3, 1);
    // 手前の脚
    const leg = p => {
      const q = p.map(v => [v[0], v[1] + y0]);
      tube(q, K, 4, 1);
      path([q[0], q[1]], T(0.3), 1);
      for (const v of q.slice(1)) ell(v[0], v[1], 2, 2, W, 1);
    };
    leg([[58, 92], [46, 106], [48, 118], [42, 122]]);
    leg([[72, 94], [68, 112], [74, 124], [68, 129]]);
    leg([[86, 94], [96, 112], [92, 130], [100, 134]]);
    ell(95, 117 + y0, 5, 11, metal(95, 117 + y0, 5, 11, -0.3), 2, -0.3);
    wing(76, 60 + y0, -0.95 + beat, 66, 17);
    // きらめき
    spark(98, 79 + y0, 3 + 4 * flash(f, 6, 18));
    spark(122, 92 + y0, 6 * flash(f, 20, 16));
    spark(65, 68 + y0, 5 * flash(f, 34, 14));
    spark(132, 122, 4 * flash(f, 44, 12));
    spark(20, 62, 4 * flash(f, 14, 12));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_orchid_bee_emerald_mono;
},
function(){
const food_florentine_almond_mono = (() => {
  // アーモンドのフロランタン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2, discs = {}, store = {};
  const T = d => (x, y) => BM[(y & 3) * 4 + (x & 3)] < d * 16 ? 1 : 2;
  const H = (gap, dx, dy, w) => (x, y) => (((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ink = (t, x, y) => typeof t === "function" ? t(x, y) : t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(c, x, y);
    if (v) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.8) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を回してから面を塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let m = 0; m < d.length; m += 2) {
          const X = x + d[m], Y = y + d[m + 1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], v = ink(tone, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // lw: 輪郭の太さ。-1 なら描画済みの面の上だけに塗る
  function area(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const clip = lw < 0;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (test(x, y)) { list[n++] = i; msk[i] = 1; }
      }
    }
    commit(n, tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, lw === undefined ? 2 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, lw === undefined ? 2 : lw);
  }
  function poly(p, tone, lw) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const clip = lw < 0;
    let n = 0;
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const sy = Math.min(hi - 0.02, Math.max(lo + 0.02, y + 0.01)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(S - 3, Math.round(xs[k + 1])); x++) {
          const i = y * S + x;
          if ((clip && !g[i]) || msk[i]) continue;
          list[n++] = i; msk[i] = 1;
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const d = w > 2 ? disc((w - 1) / 2) : w === 2 ? [0, 0, 1, 0, 0, 1, 1, 1] : [0, 0];
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let m = 0; m < d.length; m += 2) dot(x + d[m], y + d[m + 1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの太線
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 左上から光を受ける球の網点
  // 横方向に丸い筒の網点
  const grad = (y0, y1, d0, d1) => (x, y) => T(d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)))(x, y);
  // まとまった雲や煙（輪郭を先に敷いて中を埋める） p: [x, y, r]
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  // 周期 48 の中で at から len コマだけふくらんで消える値
  const flash = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  // 動かない部分は一度だけ描いて再利用する

  function piece(T0, U, V, h, glintAt, nuts) {
    const P = (u, v, d) => [T0[0] + U[0] * u + V[0] * v, T0[1] + U[1] * u + V[1] * v + (d || 0)];
    // 側面（クッキー生地）
    const crumb = d => (x, y) => {
      const n = hash(x >> 1, y >> 1);
      if (n > 0.9) return 1;
      if (n < 0.08) return 2;
      return T(d)(x, y);
    };
    poly([P(0, 1), P(1, 1), P(1, 1, h), P(0, 1, h)], crumb(0.2), 3);
    poly([P(1, 1), P(1, 0), P(1, 0, h), P(1, 1, h)], crumb(0.5), 3);
    path([P(0, 1, 7), P(1, 1, 7)], K, 3);
    path([P(1, 1, 7), P(1, 0, 7)], K, 3);
    for (let i = 1; i < 7; i++) {
      const q = P(i / 7, 1, h - 5);
      ell(q[0], q[1], 1.5, 1.5, K, 0);
    }
    // 飴がけの上面
    const top = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)];
    poly(top, T(0.62), 3);
    // たれた飴
    for (const [u, l] of [[0.18, 7], [0.55, 11], [0.82, 5]]) {
      const q = P(u, 1);
      cap(q[0], q[1] - 1, q[0], q[1] + l, 3, 3.5, T(0.62), 1);
      dot(q[0] - 1, q[1] + l - 1, W);
    }
    // スライスアーモンド
    for (const [u, v, rot] of nuts) {
      const q = P(u, v);
      ell(q[0], q[1], 10, 6, K, 2, rot);
      ell(q[0], q[1], 8.5, 4.6, (x, y) => (hash(x, y) > 0.94 ? 1 : T(clamp((x - q[0] + (y - q[1]) * 2) / 40))(x, y)), 0, rot);
    }
    // 走る光沢
    const prev = g;
    const inside = (x, y) => {
      const dx = x - T0[0], dy = y - T0[1], det = U[0] * V[1] - U[1] * V[0];
      const u = (dx * V[1] - dy * V[0]) / det, v = (dy * U[0] - dx * U[1]) / det;
      return u > 0.02 && u < 0.98 && v > 0.02 && v < 0.98;
    };
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const s = x + y * 1.3 - glintAt;
        if (((s >= 0 && s < 7) || (s >= 11 && s < 14)) && inside(x, y) && prev[y * S + x]) prev[y * S + x] = prev[y * S + x] === 1 && T(0.5)(x, y) === 1 ? 1 : 2;
      }
    }
  }
  function art(f, a) {
    const g0 = (f / 48) * 260;
    // 皿
    ell(78, 116, 66, 26, grad(92, 142, -0.1, 0.55), 3);
    arc(78, 114, 57, 21, 0, TAU, K, 1);
    // 奥の一切れ
    piece([80, 17], [52, 20], [-38, 18], 17, g0 - 30, [[0.3, 0.25, 0.4], [0.72, 0.3, -0.5], [0.5, 0.62, 1.1], [0.2, 0.72, -0.2], [0.8, 0.75, 0.3]]);
    // 手前の一切れ
    piece([52, 52], [82, 24], [-35, 30], 22, g0 + 20, [[0.14, 0.2, 0.5], [0.4, 0.16, -0.3], [0.68, 0.22, 0.9], [0.88, 0.3, -0.6], [0.24, 0.5, -0.8], [0.52, 0.46, 0.2], [0.76, 0.56, 1.3], [0.14, 0.8, 0.1], [0.4, 0.76, 1], [0.64, 0.8, -0.4], [0.88, 0.76, 0.5]]);
    for (const [x, y, r] of [[26, 124, 3], [34, 134, 2], [132, 122, 2.5], [122, 133, 1.5]]) ell(x, y, r, r, T(0.3), 2);
    spark(68, 48, 7 * flash(f, 4, 16));
    spark(116, 77, 6 * flash(f, 20, 16));
    spark(126, 24, 5 * flash(f, 34, 14));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_florentine_almond_mono;
},
function(){
const person_clock_chime_tuner_mono = (() => {
  // オルゴール調律の職人　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2, discs = {}, store = {};
  const T = d => (x, y) => BM[(y & 3) * 4 + (x & 3)] < d * 16 ? 1 : 2;
  const H = (gap, dx, dy, w) => (x, y) => (((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ink = (t, x, y) => typeof t === "function" ? t(x, y) : t;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(c, x, y);
    if (v) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.8) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を回してから面を塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let m = 0; m < d.length; m += 2) {
          const X = x + d[m], Y = y + d[m + 1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], v = ink(tone, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // lw: 輪郭の太さ。-1 なら描画済みの面の上だけに塗る
  function area(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const clip = lw < 0;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (test(x, y)) { list[n++] = i; msk[i] = 1; }
      }
    }
    commit(n, tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, lw === undefined ? 2 : lw);
  }
  function rrect(x, y, w, h, r, tone, lw) {
    area(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw === undefined ? 2 : lw);
  }
  function poly(p, tone, lw) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const clip = lw < 0;
    let n = 0;
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const sy = Math.min(hi - 0.02, Math.max(lo + 0.02, y + 0.01)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(S - 3, Math.round(xs[k + 1])); x++) {
          const i = y * S + x;
          if ((clip && !g[i]) || msk[i]) continue;
          list[n++] = i; msk[i] = 1;
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const d = w > 2 ? disc((w - 1) / 2) : w === 2 ? [0, 0, 1, 0, 0, 1, 1, 1] : [0, 0];
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let m = 0; m < d.length; m += 2) dot(x + d[m], y + d[m + 1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの太線
  function tube(p, tone, w, lw) {
    path(p, K, w + (lw === undefined ? 2 : lw) * 2);
    path(p, tone, w);
  }
  function bez(a, b, c, d, n) {
    const r = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      r.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 左上から光を受ける球の網点
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.48 * u - 0.58 * v + 0.66 * z);
      return T(lo + (hi - lo) * Math.pow(1 - l, 1.4))(x, y);
    };
  }
  // 横方向に丸い筒の網点
  const grad = (y0, y1, d0, d1) => (x, y) => T(d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)))(x, y);
  // まとまった雲や煙（輪郭を先に敷いて中を埋める） p: [x, y, r]
  function puff(p, tone, lw) {
    for (const q of p) ell(q[0], q[1], q[2], q[2], K, lw === undefined ? 2 : lw);
    for (const q of p) ell(q[0], q[1], q[2], q[2], tone, 0);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  // 周期 48 の中で at から len コマだけふくらんで消える値
  const flash = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  // 動かない部分は一度だけ描いて再利用する
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function note(x, y, two) {
    ell(x, y, 4, 3, K, 2, -0.4);
    tube([[x + 3, y], [x + 3, y - 12]], K, 1, 1);
    if (two) {
      ell(x + 11, y - 2, 4, 3, K, 2, -0.4);
      tube([[x + 14, y - 2], [x + 14, y - 14]], K, 1, 1);
      tube([[x + 3, y - 12], [x + 14, y - 14]], K, 3, 1);
    } else tube(bez([x + 3, y - 12], [x + 6, y - 8], [x + 10, y - 8], [x + 8, y - 2], 8), K, 1, 1);
    dot(x - 1, y - 1, W); dot(x, y - 1, W);
  }
  function box() {
    // 作業台
    rrect(12, 128, 134, 9, 2, H(9, 0, 1), 3);
    line(14, 130, 143, 130, W, 1);
    for (const x of [20, 130]) rrect(x, 138, 9, 5, 0, T(0.7), 2);
    // 箱
    rrect(78, 101, 66, 28, 3, (x, y) => (y % 5 === 0 && hash(x >> 3, y) > 0.3) ? 1 : T(x > 128 ? 0.75 : 0.45)(x, y), 3);
    rrect(83, 108, 56, 15, 2, T(0.2), 1);
    for (const x of [88, 134]) for (const y of [112, 119]) ell(x, y, 1.5, 1.5, K, 0);
    arc(111, 116, 11, 5, 0, TAU, K, 1);
    ell(111, 116, 2, 2, K, 0);
    // 真鍮の櫛歯台
    rrect(84, 94, 54, 7, 1, T(0.3), 2);
    line(86, 96, 136, 96, W, 1);
  }
  function art(f, a) {
    const breathe = Math.round((Math.sin(a) + 1) / 2);
    const vib = f % 2 ? 1 : -1;
    const h = breathe;
    // 胴（シャツとベスト）
    poly([[12, 130], [14, 100], [22, 80], [36, 73], [62, 73], [76, 82], [82, 104], [80, 130]], grad(73, 130, -0.1, 0.25), 3);
    poly([[26, 76], [38, 74], [50, 101], [62, 74], [70, 78], [73, 130], [24, 130]], (x, y) => {
      if (x % 6 === 0 && y % 3) return 1;
      return T(x < 44 ? 0.55 : 0.8)(x, y);
    }, 2);
    path([[37, 75], [50, 101], [63, 75]], W, 2);
    for (const y of [107, 117, 126]) ell(51, y, 2.5, 2.5, W, 1);
    path([[51, 112], [60, 118], [70, 110]], W, 1);
    // 蝶ネクタイ
    poly([[41, 74 + h], [49, 78 + h], [59, 74 + h], [59, 85 + h], [49, 80 + h], [41, 85 + h]], T(0.85), 2);
    // 奥の腕
    tube([[22, 90], [20, 114], [44, 122], [74, 116]], T(0.12), 13, 2);
    // 頭
    ell(24, 51 + h, 6, 8, T(0.15), 2);
    ell(47, 46 + h, 24, 27, ball(47, 46 + h, 26, 29, -0.15, 0.42), 3);
    ell(24, 52 + h, 3, 4, T(0.4), 0);
    // 白髪
    puff([[27, 38 + h, 8], [31, 27 + h, 8], [42, 20 + h, 9], [55, 20 + h, 8], [65, 26 + h, 6], [22, 47 + h, 5]], W, 2);
    path(bez([30, 32 + h], [36, 24 + h], [48, 22 + h], [58, 24 + h], 10), T(0.55), 1);
    path(bez([24, 40 + h], [28, 36 + h], [30, 34 + h], [34, 30 + h], 8), T(0.55), 1);
    // 丸眼鏡と眉
    for (const x of [48, 66]) {
      ell(x, 46 + h, 8, 8, W, 2);
      arc(x, 46 + h, 6, 6, 3.3, 4.2, T(0.45), 1);
      rrect(x, 45 + h, 3, 4, 1, K, 0);
      tube([[x - 6, 35 + h], [x + 4, 34 + h]], W, 2, 1);
    }
    line(56, 45 + h, 59, 45 + h, K, 2);
    line(27, 47 + h, 40, 45 + h, K, 2);
    // 鼻とひげ
    ell(62, 56 + h, 6, 5, ball(62, 56 + h, 6, 5, -0.1, 0.45), 2);
    puff([[50, 63 + h, 5], [57, 62 + h, 6], [65, 63 + h, 5], [44, 66 + h, 3], [70, 66 + h, 3]], W, 1);
    path([[50, 64 + h], [56, 66 + h]], T(0.5), 1);
    path([[59, 66 + h], [66, 64 + h]], T(0.5), 1);
    bake("box", box);
    // 回る筒と櫛歯
    rrect(88, 82, 46, 13, 4, grad(82, 95, -0.1, 0.8), 2);
    for (let i = 0; i < 26; i++) {
      const x = 91 + (i * 17) % 41, y = 84 + ((i * 7 + Math.floor(f / 3)) % 10);
      dot(x, y, K); dot(x + 1, y, K);
    }
    for (let i = 0; i < 12; i++) {
      const x = 87 + i * 4;
      const hit = Math.floor(f / 2) % 12 === i ? vib : 0;
      tube([[x, 99], [x, 91 + Math.floor(i / 2) + hit]], W, 2, 1);
    }
    // 音叉を持つ腕
    tube([[64, 88], [76, 100], [86, 80]], T(0.12), 12, 2);
    path([[68, 89], [76, 96]], T(0.45), 1);
    const v = f % 2;
    tube([[108 + v, 48], [98, 66], [99, 71], [103, 73], [108, 72], [118 - v, 54]], W, 4, 2);
    path([[109 + v, 50], [100, 66], [103, 71]], T(0.45), 2);
    path([[117 - v, 56], [109, 70]], T(0.45), 1);
    tube([[101, 73], [90, 78]], T(0.3), 4, 2);
    ell(88, 76, 8, 8, ball(88, 76, 8, 8, -0.1, 0.5), 2);
    line(86, 75, 93, 71, K, 1); line(87, 79, 94, 76, K, 1);
    // 震えの線
    if (f % 8 < 5) {
      arc(104, 50, 8, 10, 2.6, 3.9, K, 2);
      arc(120, 56, 8, 10, -0.4, 0.9, K, 2);
    }
    spark(108, 49, 3 + 2 * flash(f % 12, 0, 12));
    // 浮かぶ音符
    [[121, 0, true], [80, 16, false], [128, 32, false]].forEach(([x, o, two]) => {
      const p = ((f + o) % 48) / 48;
      note(Math.round(x + Math.sin(p * 8) * 4 - (two ? 6 : 0)), Math.round(54 - p * 34), two);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_clock_chime_tuner_mono;
},
function(){
const ui_game_replay_rewind_icon_mono = (() => {
  // 巻き戻しリプレイボタン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2, discs = {}, store = {};
  const T = d => (x, y) => BM[(y & 3) * 4 + (x & 3)] < d * 16 ? 1 : 2;
  const H = (gap, dx, dy, w) => (x, y) => (((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ink = (t, x, y) => typeof t === "function" ? t(x, y) : t;
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(c, x, y);
    if (v) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.8) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を回してから面を塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let m = 0; m < d.length; m += 2) {
          const X = x + d[m], Y = y + d[m + 1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], v = ink(tone, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // lw: 輪郭の太さ。-1 なら描画済みの面の上だけに塗る
  function area(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const clip = lw < 0;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (test(x, y)) { list[n++] = i; msk[i] = 1; }
      }
    }
    commit(n, tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, lw === undefined ? 2 : lw);
  }
  function poly(p, tone, lw) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const clip = lw < 0;
    let n = 0;
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const sy = Math.min(hi - 0.02, Math.max(lo + 0.02, y + 0.01)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(S - 3, Math.round(xs[k + 1])); x++) {
          const i = y * S + x;
          if ((clip && !g[i]) || msk[i]) continue;
          list[n++] = i; msk[i] = 1;
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const d = w > 2 ? disc((w - 1) / 2) : w === 2 ? [0, 0, 1, 0, 0, 1, 1, 1] : [0, 0];
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let m = 0; m < d.length; m += 2) dot(x + d[m], y + d[m + 1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの太線
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 左上から光を受ける球の網点
  // 横方向に丸い筒の網点
  const grad = (y0, y1, d0, d1) => (x, y) => T(d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)))(x, y);
  // まとまった雲や煙（輪郭を先に敷いて中を埋める） p: [x, y, r]
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  // 周期 48 の中で at から len コマだけふくらんで消える値
  const flash = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  // 動かない部分は一度だけ描いて再利用する
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function disc3() {
    ell(78, 81, 62, 60, T(0.6), 3);
    ell(78, 77, 62, 60, grad(17, 137, 0.62, 0.9), 3);
    ell(78, 77, 55, 53, T(0.92), 1);
    arc(78, 77, 59, 57, 3.2, 4.9, W, 3);
    arc(78, 77, 59, 57, 0.2, 1.5, T(0.3), 2);
    arc(78, 77, 53, 51, 0.1, 3.0, T(0.4), 1);
    for (let i = 0; i < 12; i++) {
      const t = i / 12 * TAU;
      ell(78 + Math.cos(t) * 58.5, 77 + Math.sin(t) * 56.5, 1.5, 1.5, W, 0);
    }
  }
  function ring(rot) {
    const cx = 78, cy = 77, R = 41, span = 4.9;
    const pt = (t, r) => [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
    const p = [], q = [];
    for (let i = 0; i <= 36; i++) {
      const t = rot + i / 36 * span;
      const w = 7.5 - i / 36 * 1;
      p.push(pt(t, R + w - (i > 28 ? 0 : 0)));
      q.push(pt(t, R - w));
    }
    // 先端（反時計回りを向く矢じり）
    const head = [pt(rot - 0.46, R), pt(rot + 0.06, R + 14), pt(rot + 0.06, R - 12)];
    const gold = (x, y) => {
      const d = Math.hypot(x - cx, y - cy) - R;
      if (d > 2) return 2;
      if (d > -2) return T(0.14)(x, y);
      return T(0.42)(x, y);
    };
    poly(p.concat(q.slice().reverse()), gold, 2);
    poly(head, gold, 2);
  }
  function tri(x, y, s) {
    poly([[x - 19 * s, y], [x + 4 * s, y - 19 * s], [x + 4 * s, y + 19 * s]], grad(y - 19, y + 19, -0.2, 0.3), 3);
    path([[x + 2 * s, y - 15 * s], [x - 14 * s, y - 1]], W, 1);
  }
  function art(f, a) {
    bake("disc", disc3);
    const t = f / 48;
    const e = t < 0.7 ? (1 - Math.cos(t / 0.7 * Math.PI)) / 2 : 1;
    ring(-1.1 - e * TAU);
    const s = 0.9 + 0.1 * Math.sin(clamp((t - 0.62) / 0.3) * Math.PI);
    const dx = Math.round(-3 * Math.sin(clamp((t - 0.62) / 0.3) * Math.PI));
    tri(74 + dx, 77, s);
    tri(95 + dx, 77, s);
    spark(68 + dx, 71, 9 * flash(f, 32, 14));
    spark(96 + dx, 85, 6 * flash(f, 38, 10));
    spark(24, 28, 6 * flash(f, 6, 16));
    spark(134, 122, 5 * flash(f, 20, 16));
    spark(130, 24, 4 * flash(f, 40, 14));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_replay_rewind_icon_mono;
},
function(){
const mountain_cog_railway_mono = (() => {
  // 歯車式の登山鉄道　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), list = new Int32Array(N);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2, discs = {}, store = {};
  const T = d => (x, y) => BM[(y & 3) * 4 + (x & 3)] < d * 16 ? 1 : 2;
  const H = (gap, dx, dy, w) => (x, y) => (((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ink = (t, x, y) => typeof t === "function" ? t(x, y) : t;
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(c, x, y);
    if (v) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.8) o.push(a, b);
    return (discs[r] = o);
  }
  // 集めた画素に黒い輪郭を回してから面を塗る
  function commit(n, tone, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let m = 0; m < d.length; m += 2) {
          const X = x + d[m], Y = y + d[m + 1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const i = list[k], v = ink(tone, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  // lw: 輪郭の太さ。-1 なら描画済みの面の上だけに塗る
  function area(x0, y0, x1, y1, test, tone, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const clip = lw < 0;
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (test(x, y)) { list[n++] = i; msk[i] = 1; }
      }
    }
    commit(n, tone, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, lw === undefined ? 2 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, lw === undefined ? 2 : lw);
  }
  function poly(p, tone, lw) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const clip = lw < 0;
    let n = 0;
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const sy = Math.min(hi - 0.02, Math.max(lo + 0.02, y + 0.01)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(S - 3, Math.round(xs[k + 1])); x++) {
          const i = y * S + x;
          if ((clip && !g[i]) || msk[i]) continue;
          list[n++] = i; msk[i] = 1;
        }
      }
    }
    commit(n, tone, lw === undefined ? 2 : lw);
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const d = w > 2 ? disc((w - 1) / 2) : w === 2 ? [0, 0, 1, 0, 0, 1, 1, 1] : [0, 0];
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let m = 0; m < d.length; m += 2) dot(x + d[m], y + d[m + 1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの太線
  // 左上から光を受ける球の網点
  // 横方向に丸い筒の網点
  // まとまった雲や煙（輪郭を先に敷いて中を埋める） p: [x, y, r]
  function puff(p, tone, lw) {
    for (const q of p) ell(q[0], q[1], q[2], q[2], K, lw === undefined ? 2 : lw);
    for (const q of p) ell(q[0], q[1], q[2], q[2], tone, 0);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  // 周期 48 の中で at から len コマだけふくらんで消える値
  const flash = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  const turn = (cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  };
  // 動かない部分は一度だけ描いて再利用する
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  const ANG = -0.21;
  const R = turn(78, 80, ANG);
  const P = p => p.map(q => R(q[0], q[1]));
  function car() {
    // 車体（下は赤、上はクリーム）
    const body = P([[-56, -34], [-48, -42], [46, -42], [55, -34], [60, 4], [56, 20], [-56, 20], [-60, 4]]);
    const c = Math.cos(ANG), s = Math.sin(ANG);
    poly(body, (x, y) => {
      const u = (x - 78) * c + (y - 80) * s, v = (y - 80) * c - (x - 78) * s;
      if (v > 0) return T(v > 14 ? 0.9 : 0.68)(x, y);
      return T(u > 48 ? 0.35 : 0.04)(x, y);
    }, 3);
    path(P([[-59, 0], [59, 0]]), K, 2);
    path(P([[-58, 5], [57, 5]]), W, 2);
    path(P([[-55, 14], [55, 14]]), W, 1);
    // 屋根
    poly(P([[-52, -40], [-42, -50], [38, -50], [50, -40]]), H(5, 1, 0, 2), 3);
    path(P([[-41, -47], [36, -47]]), W, 1);
    poly(P([[-24, -50], [-20, -56], [8, -56], [12, -50]]), T(0.5), 2);
    // 展望窓
    for (const [x0, x1] of [[-49, -30], [-24, -5], [1, 20], [26, 46]]) {
      poly(P([[x0, -34], [x1, -34], [x1 + (x1 > 40 ? 4 : 0), -8], [x0, -8]]), (x, y) => {
        const v = (y - 80) * c - (x - 78) * s;
        return T(v < -24 ? 0.95 : 0.72)(x, y);
      }, 2);
      path(P([[x0 + 3, -13], [x0 + 12, -30]]), W, 2);
      path(P([[x0 + 8, -12], [x0 + 15, -24]]), W, 1);
    }
    // 乗客
    for (const x of [-38, 11]) {
      const h = R(x, -18), b = R(x, -10);
      ell(h[0], h[1], 4, 4, T(0.2), 1);
      ell(b[0], b[1], 6, 3, W, 1, ANG);
    }
    const lamp = R(52, 9);
    ell(lamp[0], lamp[1], 4, 4, W, 2);
    ell(lamp[0], lamp[1], 1.5, 1.5, T(0.3), 0);
    // 台車
    poly(P([[-50, 20], [50, 20], [44, 28], [-44, 28]]), T(0.85), 2);
  }
  function wheel(u, v, r, spin, teeth) {
    const c = R(u, v);
    if (teeth) {
      for (let i = 0; i < teeth; i++) {
        const t = spin + i / teeth * TAU;
        cap(c[0] + Math.cos(t) * (r - 2), c[1] + Math.sin(t) * (r - 2), c[0] + Math.cos(t) * (r + 3), c[1] + Math.sin(t) * (r + 3), 2.5, 1.5, T(0.4), 1);
      }
    }
    ell(c[0], c[1], r, r, T(0.35), 2);
    ell(c[0], c[1], r - 3, r - 3, K, 0);
    for (let i = 0; i < 4; i++) {
      const t = spin + i / 4 * TAU;
      line(c[0], c[1], c[0] + Math.cos(t) * (r - 2), c[1] + Math.sin(t) * (r - 2), W, 2);
    }
    ell(c[0], c[1], 2, 2, W, 1);
  }
  function art(f, a) {
    // 枕木とレール
    const slide = (f % 12);
    for (let u = -60; u <= 60; u += 12) {
      const x = u - slide + 6;
      if (x < -58 || x > 58) continue;
      poly(P([[x, 45], [x + 7, 45], [x + 7, 55], [x, 55]]), T(0.55), 2);
    }
    poly(P([[-62, 42], [63, 42], [63, 47], [-62, 47]]), W, 2);
    // ラック（歯の並んだ中央レール）
    for (let u = -60; u <= 60; u += 6) {
      const x = u - (f % 6);
      if (x < -60) continue;
      poly(P([[x, 42], [x + 1, 38], [x + 3, 38], [x + 4, 42]]), K, 1);
    }
    const bob = f % 12 < 6 ? 0 : 1;
    const spin = f / 48 * TAU * 4 / 3;
    wheel(-36, 31, 9, spin * 1.5, 0);
    wheel(36, 31, 9, spin * 1.5, 0);
    wheel(0, 30, 10, spin * 1.5, 8);
    const prev = g;
    g = new Uint8Array(N);
    bake("car", car);
    const t = g;
    g = prev;
    for (let i = 0; i < N - bob * S; i++) if (t[i]) g[i + bob * S] = t[i];
    // 力走の煙
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      puff([[Math.round(36 - p * 14), Math.round(38 - p * 14 + Math.sin(p * 7) * 2), 3 + p * 4]], T(p * 0.3), 2);
    }
    const l = R(52, 9);
    spark(l[0], l[1], 5 * flash(f % 16, 0, 12));
    spark(104, 24, 4 * flash(f, 10, 16));
    spark(130, 126, 5 * flash(f, 30, 14));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mountain_cog_railway_mono;
},
function(){
const arctic_aurora_glass_igloo_mono = (() => {
  // ガラス穹窿の天井が星空を映す極夜の観測宿　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const CX = 78, CY = 94, RX = 55, RY = 70;
  // 六角格子（丸屋根のふくらみに沿わせる）
  function hexEdge(x, y) {
    const nx = (x - CX) / RX, ny = (y - CY) / RY;
    const bulge = Math.asin(clamp(Math.hypot(nx, ny))) / (Math.hypot(nx, ny) || 1);
    const u = nx * bulge * 50 + 200, v = ny * bulge * 60 + 200, R = 10, H = R * 1.732;
    let a = 999, b = 999;
    const c0 = Math.round(u / (R * 1.5));
    for (let c = c0 - 1; c <= c0 + 1; c++) {
      const off = (c & 1) * H / 2, r0 = Math.round((v - off) / H);
      for (let r = r0 - 1; r <= r0 + 1; r++) {
        const d = Math.hypot(u - c * R * 1.5, v - off - r * H);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
    }
    return b - a;
  }
  const edgeMap = new Uint8Array(N);
  for (let y = CY - RY; y <= CY; y++) for (let x = CX - RX; x <= CX + RX; x++) {
    const h = hexEdge(x, y);
    edgeMap[y * S + x] = h < 1.15 ? 2 : h < 2.6 ? 1 : 0;
  }
  const domeTest = (x, y) => {
    const nx = (x - CX) / RX, ny = (y - CY) / RY;
    return y <= CY && nx * nx + ny * ny <= 1 ? 1 : null;
  };
  function dome(u) {
    area(CX - RX, CY - RY, CX + RX, CY, domeTest, (x, y) => {
      const e = edgeMap[y * S + x];
      if (e === 2) return "W";
      if (e === 1) return "K";
      let t = 0.04;
      // オーロラの帯
      for (let k = 0; k < 2; k++) {
        const yc = 41 + k * 18 + 7 * Math.sin(x / 17 + u * TAU + k * 2.4) + 3 * Math.sin(x / 7 - u * TAU * 2);
        const d = y - yc;
        if (d > -11 && d < 3) {
          const streak = 0.65 + 0.35 * Math.sin(x * 0.9 + Math.sin(x * 0.23 + u * TAU) * 3);
          t = Math.max(t, (d > 0 ? 1.3 - d / 3 : 1.25 + d / 11) * streak * (k ? 0.75 : 1.15));
        }
      }
      // 室内の灯り
      const warm = 1 - Math.hypot((x - CX) * 0.8, y - 96) / (33 + 2 * Math.sin(u * TAU * 2));
      return Math.max(t, warm * 1.45);
    }, { line: 3 });
  }
  function base() {
    // 雪の地面
    ell(78, 127, 62, 14, [0.55, 1], { tex: "n", line: 2 });
    // 木の台座
    area(21, 90, 135, 128, (x, y) => {
      const nx = (x - 78) / 57;
      if (Math.abs(nx) > 1) return null;
      const bow = Math.sqrt(1 - nx * nx) * 9;
      return y >= 88 + bow && y <= 115 + bow ? clamp(1 - Math.abs(nx + 0.3) * 0.85) : null;
    }, (x, y, l) => {
      const nx = (x - 78) / 57, bow = Math.sqrt(Math.max(0, 1 - nx * nx)) * 9;
      const plank = Math.floor((Math.asin(clamp((nx + 1) / 2) * 2 - 1) + 2) * 7.5);
      const next = Math.floor((Math.asin(clamp((nx + 1.035) / 2) * 2 - 1) + 2) * 7.5);
      if (plank !== next) return "K";
      if (Math.abs(y - 108 - bow) < 1.5) return "K";
      if (hash(plank, (y - bow) >> 1) < 0.1) return 0.15;
      return 0.12 + l * 0.66;
    });
    // 雪のふち
    for (let i = 0; i <= 10; i++) {
      const nx = -1 + i / 5, x = 78 + nx * 55, y = 90 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 10;
      ell(x, y + hash(i, 3) * 2, 8.5, 5 + hash(i, 7) * 2.5, [0.5, 1.15], { line: 2 });
    }
    for (let i = 0; i < 9; i++) {
      const x = 28 + i * 12.6, y = 98 + Math.sqrt(Math.max(0, 1 - ((x - 78) / 57) ** 2)) * 10;
      cap(x, y - 2, x, y + 2 + hash(i, 11) * 6, 2, 0.6, "W", { line: 1.5 });
    }
    // 入口
    area(64, 99, 92, 134, (x, y) => {
      if (y > 130 || y < 101) return null;
      return y >= 112 || Math.hypot(x - 78, y - 112) <= 12 ? (Math.abs(x - 78) <= 12 ? 1 : null) : null;
    }, "W", { line: 3 });
    ell(34, 110, 6, 6, "W", { line: 3 });
    ell(122, 110, 6, 6, "W", { line: 3 });
    path([[34, 104], [34, 116]], "K", 1.5); path([[28, 110], [40, 110]], "K", 1.5);
    path([[122, 104], [122, 116]], "K", 1.5); path([[116, 110], [128, 110]], "K", 1.5);
    // 手前の雪だまり
    ell(36, 132, 17, 7, [0.6, 1.2], { tex: "n" });
    ell(121, 132, 19, 7, [0.6, 1.2], { tex: "n" });
  }
  function draw(f, u) {
    dome(u);
    path(arc(CX, CY, RX - 6, RY - 6, Math.PI * 1.1, Math.PI * 1.34, 14), "W", 3);
    path(arc(CX, CY, RX - 6, RY - 6, Math.PI * 1.39, Math.PI * 1.43, 3), "W", 3);
    // 丸屋根の中の星
    [[62, 37], [96, 33], [111, 55], [44, 59], [80, 27], [102, 71]].forEach((p, i) => {
      const s = Math.sin(u * TAU * 2 + i * 1.7);
      dot(p[0], p[1], "W");
      if (s > 0.3) { dot(p[0] - 1, p[1], "W"); dot(p[0] + 1, p[1], "W"); dot(p[0], p[1] - 1, "W"); dot(p[0], p[1] + 1, "W"); }
    });
    cap(78, 17, 78, 24, 2, 3, [0.2, 1]);
    ell(78, 16, 4.5, 4.5, [0.2, 1.2]);
    bake("base", base);
    // 扉の灯り
    const flick = Math.sin(u * TAU * 3) * 0.06;
    area(67, 103, 89, 130, (x, y) => {
      if (y < 112 && Math.hypot(x - 78, y - 112) > 9) return null;
      return Math.abs(x - 78) <= 9 ? 1 : null;
    }, (x, y) => {
      if (Math.abs(x - 78) < 1) return "K";
      if (y === 114 || y === 115) return "K";
      return 1.08 + flick * 3 - Math.hypot(x - 78, y - 112) / 34;
    }, { line: 1.5 });
    dot(81, 120, "K"); dot(82, 120, "K"); dot(81, 121, "K"); dot(82, 121, "K");
    spark(19, 30, 5 + 3 * Math.sin(u * TAU));
    spark(134, 44, 5 - 3 * Math.sin(u * TAU));
    spark(131, 18, 4 + 2 * Math.cos(u * TAU * 2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return arctic_aurora_glass_igloo_mono;
},
function(){
const alchemist_bellows_pistol_mono = (() => {
  // 真鍮のふいごと小瓶を備えた蒸気錬金噴霧銃　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 36;
  const brass = (x, y, l) => (l > 0.82 ? "W" : l > 0.6 ? 0.78 : l > 0.32 ? 0.5 : l > 0.14 ? 0.12 : 0.4);
  function grip() {
    const wood = (x, y, l) => {
      const grain = Math.sin((x * 0.9 + y * 0.45) * 0.9 + Math.sin(y * 0.2) * 2);
      return grain > 0.72 ? "K" : 0.14 + l * 0.5;
    };
    poly([[50, 86], [72, 86], [66, 106], [58, 128], [50, 136], [32, 130], [30, 122], [42, 106]], wood, { line: 3, tex: "d" });
    path(curve([52, 92], [46, 108], [37, 123], 10), "W", 2);
    ell(48, 108, 3.5, 3.5, [0.3, 1.2]);
    ell(41, 123, 3.5, 3.5, [0.3, 1.2]);
    // 引き金と用心鉄
    path(curve([66, 104], [90, 112], [84, 88], 12), [0, 0][0] ? "W" : "W", 3, 2);
    path(curve([73, 88], [70, 97], [76, 102], 8), "W", 3, 2);
  }
  function body() {
    // 銃身
    cap(88, 74, 106, 74, 9, 9, brass, { line: 3 });
    cap(94, 74, 95, 74, 11, 11, brass);
    poly([[104, 66], [115, 59], [115, 89], [104, 82]], (x, y) => brass(x, y, clamp(1.15 - Math.abs(y - 68) / 18)), { line: 3 });
    ell(115, 74, 4.5, 15, [0.3, 1.1]);
    ell(116, 74, 2, 9, "K", { line: 0 });
    // 本体
    cap(58, 76, 82, 76, 15, 15, brass, { line: 3 });
    cap(84, 76, 85, 76, 16, 16, brass);
    for (let i = 0; i < 4; i++) { ell(58 + i * 7, 85, 1.8, 1.8, "W", { line: 1 }); }
    path([[52, 67], [80, 67]], "W", 1.5);
    ell(66, 76, 7, 7, [0.1, 0.9]);
    ell(66, 76, 3.5, 3.5, "W", { line: 1 });
    path([[66, 76], [68, 73]], "K", 1);
  }
  function draw(f, u) {
    // ふいご（縮むと噴く）
    const t = f / P;
    const sq = t < 0.3 ? 0 : t < 0.42 ? (t - 0.3) / 0.12 : t < 0.6 ? 1 : t < 0.92 ? 1 - (t - 0.6) / 0.32 : 0;
    const left = 17 + sq * 12;
    bake("grip", grip);
    const n = 5, w = (46 - left) / n;
    for (let i = 0; i < n; i++) {
      const x = left + i * w;
      poly([[x, 64 - 1], [x + w * 0.5, 57], [x + w, 64], [x + w, 88], [x + w * 0.5, 95], [x, 88]],
        (X, Y) => (X - x < w * 0.5 ? 0.82 - Math.abs(Y - 70) / 60 : 0.3 - Math.abs(Y - 70) / 110), { line: 2 });
    }
    cap(left - 4, 62, left - 4, 90, 4.5, 4.5, brass, { line: 2 });
    ell(left - 6, 76, 3.5, 6, [0.2, 1]);
    box(45, 60, 7, 32, (x, y) => brass(x, y, clamp(1 - Math.abs(y - 68) / 22)), { line: 2.5 });
    bake("body", body);
    // 薬液の小瓶
    box(68, 56, 14, 6, (x, y) => brass(x, y, clamp(1 - Math.abs(x - 72) / 9)), { line: 2.5 });
    ell(75, 41, 15, 15, "W", { line: 3 });
    const lv = 39 + 2 * Math.sin(u * TAU * 2);
    area(62, 30, 89, 55, (x, y) => (Math.hypot(x - 75, y - 41) <= 12.5 && y > lv + 1.5 * Math.sin(x * 0.5 + u * TAU * 3) ? 1 : null),
      (x, y) => (Math.hypot(x - 70, y - 39) < 3.5 ? 0.85 : 0.5 - (y - lv) / 60), { line: 0 });
    for (let i = 0; i < 3; i++) {
      const p = (u * 2 + i / 3) % 1;
      const bx = 72 + i * 5 + Math.sin(p * TAU) * 1.5, by = 52 - p * (50 - lv);
      ell(bx, by, 1.8, 1.8, "W", { line: 0 });
    }
    path(arc(75, 41, 10, 10, Math.PI * 1.05, Math.PI * 1.45, 8), "K", 1);
    box(70, 23, 10, 6, [0.25, 0.75], { line: 2.5, tex: "n" });
    box(68, 20, 14, 5, (x, y) => brass(x, y, clamp(1 - Math.abs(x - 72) / 9)), { line: 2 });
    // 霧の泡
    if (t >= 0.32) {
      const q = (t - 0.32) / 0.68;
      [[0, 0, 7], [0.06, -14, 5.5], [0.1, 12, 5], [0.17, -5, 6], [0.22, 7, 4], [0.27, -20, 3.5], [0.3, 19, 3]].forEach((m, i) => {
        const p = (q - m[0]) / 0.7;
        if (p <= 0 || p >= 1) return;
        const e = 1 - (1 - p) * (1 - p);
        const x = 121 + e * (19 - m[2] * 0.6 + (i % 3) * 2), y = 74 + m[1] * e * 1.5 - e * e * 8;
        const r = m[2] * Math.min(1, p * 4) * (p > 0.75 ? (1 - p) * 4 : 1);
        if (r < 1) return;
        ell(x, y, r, r, (X, Y, l) => (l > 0.55 ? "W" : 0.35 + l), { line: 1.5 });
        dot(x - r * 0.4, y - r * 0.4, "K");
      });
    }
    spark(96, 57, 3.5 + 2.5 * Math.sin(u * TAU));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return alchemist_bellows_pistol_mono;
},
function(){
const brinicle_ice_finger_mono = (() => {
  // 海中へ冷たい氷のつららが伸びる死の氷柱ブライニクル　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  function ceiling() {
    // 海氷の裏側
    poly([[14, 16], [44, 12], [82, 15], [118, 11], [142, 17], [138, 32], [120, 37], [104, 34], [88, 42], [66, 40], [52, 34], [34, 38], [17, 32]],
      (x, y) => {
        if (y < 22 + 3 * Math.sin(x * 0.09)) return hash(x >> 2, y >> 1) < 0.14 ? 0.55 : 0.97;
        const facet = Math.floor((x + (y - 22) * 0.8) / 11);
        return 0.82 - (y - 22) / 34 - (facet & 1) * 0.22;
      }, { line: 3 });
    path([[20, 24], [34, 27], [41, 22], [58, 28]], "K", 1);
    path([[92, 27], [106, 23], [117, 29], [134, 24]], "K", 1);
    // つらら
    [[24, 32, 21], [37, 36, 34], [50, 34, 16], [104, 33, 29], [118, 35, 42], [132, 30, 18], [95, 36, 14], [58, 38, 12]].forEach((c, i) => {
      poly([[c[0] - 5, c[1]], [c[0] + 5, c[1]], [c[0] + (i & 1 ? 1 : -1), c[1] + c[2]]],
        (x, y) => (x < c[0] - 1 ? "W" : x > c[0] + 1 ? 0.3 : 0.72), { line: 2.5 });
    });
  }
  function tube() {
    // ねじれた氷の管
    const half = y => {
      const t = (y - 34) / 80;
      return 22 * Math.pow(1 - t, 1.5) + 6 + 2.8 * Math.sin(y * 0.42) * (1 - t * 0.4) + 1.2 * Math.sin(y * 1.1);
    };
    const mid = y => 76 + 4 * Math.sin((y - 34) * 0.07);
    area(40, 34, 112, 113, (x, y) => {
      if (y < 35) return null;
      const d = (x - mid(y)) / half(y);
      return Math.abs(d) <= 1 ? clamp(1 - Math.abs(d + 0.4) * 0.8) : null;
    }, (x, y, l) => {
      const d = (x - mid(y)) / half(y);
      const s = (y * 0.55 + Math.asin(Math.max(-1, Math.min(1, d))) * 8 + 200) % 9;
      if (s < 1.2) return d < -0.1 ? 0.55 : "K";
      if (s < 3.2 && d < 0.3) return "W";
      return 0.1 + l * 0.92;
    }, { line: 3 });
    [[62, 54, 8], [92, 64, 7], [66, 76, 6], [86, 88, 5], [70, 96, 4]].forEach(k => {
      ell(k[0], k[1], k[2] * 0.75, k[2] * 0.6, [0.2, 1.2], { line: 2 });
    });
  }
  function draw(f, u) {
    // 冷たい塩水の煙
    const sx = 76 + 4 * Math.sin(80 * 0.07);
    // 揺らぎながら細くほどける煙の筋
    [[-19, 24, 0.0], [17, 27, 2.2], [1, 31, 4.1]].forEach(r => {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        pts.push([sx + r[0] * t * t + Math.sin(t * 8 - u * TAU * 2 + r[2]) * t * 7, 108 + r[1] * t]);
      }
      for (let i = 1; i < pts.length; i++) path([pts[i - 1], pts[i]], "K", 9 * (1 - i / 19) + 2.4);
      for (let i = 1; i < pts.length; i++) path([pts[i - 1], pts[i]], (i + 40 - Math.floor(u * 24)) % 6 < 4 ? "W" : 0.55, 9 * (1 - i / 19));
    });
    for (let i = 0; i < 6; i++) {
      const p = (u * 2 + i / 6) % 1;
      const x = sx + Math.sin(i * 2.4) * (6 + p * 22), y = 114 + p * 29;
      const r = 3.4 * Math.sin(Math.PI * p);
      if (r > 1) ell(x, y, r, r, [0.5, 1.2], { line: 1.5 });
    }
    bake("ceiling", ceiling);
    bake("tube", tube);
    // 管を流れ落ちる光
    for (let i = 0; i < 3; i++) {
      const p = (u + i / 3) % 1, y = 40 + p * 66, x = 76 + 4 * Math.sin((y - 34) * 0.07) - 3;
      path([[x, y], [x + 0.6, y + 5]], "W", 2.5);
    }
    // 上る気泡
    [[26, 0], [130, 0.45], [42, 0.7], [115, 0.2]].forEach((b, i) => {
      const p = (u + b[1]) % 1, y = 136 - p * 56, x = b[0] + Math.sin(p * TAU * 2 + i) * 3;
      const r = 2.4 + (i % 2) * 1.6;
      ell(x, y, r, r, "W", { line: 2 });
      dot(x + 1, y + 1, "K"); dot(x, y + 1, "K");
    });
    spark(43, 19, 4 + 3 * Math.sin(u * TAU));
    spark(120, 57, 4 - 3 * Math.sin(u * TAU));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brinicle_ice_finger_mono;
},
function(){
const forestry_cant_hook_mono = (() => {
  // 太い丸太を転がし動かす鉄鉤付きの鳶口棒　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 36;
  const A = [26, 132], B = [106, 40];
  const at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  const ux = (B[0] - A[0]) / 121.95, uy = (B[1] - A[1]) / 121.95;
  const across = (x, y) => (x - A[0]) * -uy + (y - A[1]) * ux;
  const along = (x, y) => (x - A[0]) * ux + (y - A[1]) * uy;
  const iron = (x, y, l) => (l > 0.86 ? "W" : l > 0.62 ? 0.55 : l > 0.3 ? 0.14 : 0.3);
  function seg(t0, t1, r0, r1, fill, o) {
    const p = at(t0), q = at(t1);
    cap(p[0], p[1], q[0], q[1], r0, r1, fill, o);
  }
  function pole() {
    seg(0.04, 0.96, 6, 7, (x, y, l) => {
      const w = across(x, y), s = along(x, y);
      if (Math.abs(w - 1.5 - 2 * Math.sin(s * 0.07)) < 0.6 && Math.sin(s * 0.11) > -0.4) return "K";
      if (Math.abs(w + 2.5 - Math.sin(s * 0.13)) < 0.5 && Math.sin(s * 0.08 + 2) > 0.1) return "K";
      return l > 0.6 ? "W" : 0.2 + l;
    }, { line: 3 });
    // 握りの巻き革
    seg(0.06, 0.29, 8, 8, (x, y, l) => (((along(x, y) + across(x, y) * 0.8) % 6 + 6) % 6 < 1.6 ? "W" : 0.04 + l * 0.34), { line: 3 });
    seg(0.0, 0.035, 8.5, 8.5, iron, { line: 3 });
    seg(0.3, 0.32, 8.5, 8.5, iron, { line: 2 });
    // 先端の金具
    seg(0.93, 1.04, 8, 7, iron, { line: 3 });
    seg(1.06, 1.12, 4.5, 1.5, [0.2, 1], { line: 2.5 });
    seg(0.76, 0.84, 9, 9, iron, { line: 3 });
  }
  function draw(f, u) {
    const t = f / P;
    // ゆっくり開いて一気にカチャン
    const open = t < 0.55 ? Math.sin((t / 0.55) * Math.PI / 2) : t < 0.68 ? 1 - Math.pow((t - 0.55) / 0.13, 2) : t < 0.84 ? Math.sin((t - 0.68) / 0.16 * Math.PI) * 0.18 : 0;
    const a = -open * 0.42;
    bake("pole", pole);
    const H = at(0.8), pivot = [H[0] + 6, H[1] + 5], c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [pivot[0] + x * c - y * s, pivot[1] + x * s + y * c];
    const pts = [];
    const c0 = [0, 0], c1 = [46, -8], c2 = [42, 34], c3 = [17, 58];
    for (let i = 0; i <= 26; i++) {
      const k = i / 26, m = 1 - k;
      pts.push(R(
        m * m * m * c0[0] + 3 * m * m * k * c1[0] + 3 * m * k * k * c2[0] + k * k * k * c3[0],
        m * m * m * c0[1] + 3 * m * m * k * c1[1] + 3 * m * k * k * c2[1] + k * k * k * c3[1]));
    }
    // 黒ふち → 鉄の芯 → 外側の照り返し
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 1; i < pts.length; i++) {
        const w = 13 - (i / 26) * 9;
        const p = pts[i - 1], q = pts[i];
        if (pass === 0) path([p, q], "K", w + 6);
        else if (pass === 1) path([p, q], 0.3, w);
        else if (i < 23 && w > 6) {
          const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, ox = dy / L * w * 0.24, oy = -dx / L * w * 0.24;
          path([[p[0] + ox, p[1] + oy], [q[0] + ox, q[1] + oy]], "W", 2);
        }
      }
    }
    const tip = pts[26], pre = pts[23];
    const dx = tip[0] - pre[0], dy = tip[1] - pre[1], L = Math.hypot(dx, dy) || 1;
    poly([[tip[0] - dy / L * 3, tip[1] + dx / L * 3], [tip[0] + dy / L * 3, tip[1] - dx / L * 3], [tip[0] + dx / L * 8 - dy / L * 3, tip[1] + dy / L * 8 + dx / L * 3]], 0.75, { line: 2.5 });
    // 蝶番のピン
    ell(pivot[0], pivot[1], 6.5, 6.5, iron, { line: 3 });
    ell(pivot[0], pivot[1], 2.5, 2.5, "W", { line: 1 });
    // 閉じた瞬間の火花
    if (t >= 0.67 && t < 0.86) {
      const q = (t - 0.67) / 0.19, e = R(17, 58);
      for (let i = 0; i < 5; i++) {
        const an = 0.5 + i * 0.62, r0 = 10 + q * 9, r1 = r0 + 7 * (1 - q);
        path([[e[0] + Math.cos(an) * r0, e[1] + Math.sin(an) * r0], [e[0] + Math.cos(an) * r1, e[1] + Math.sin(an) * r1]], "W", 2.5, 1.5);
      }
    }
    spark(40, 40, 6 + 3 * Math.sin(u * TAU));
    spark(58, 26, 4 - 2 * Math.sin(u * TAU));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return forestry_cant_hook_mono;
},
function(){
const mon_music_box_cat_doll_mono = (() => {
  // 背中の金ねじが回ると踊り出す白磁のからくり猫　1-bit 12fps
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // tex: なし=網点 / "n"=砂目 / "d" "a"=斜線 / "h" "v"=横線・縦線
  function ink(t, x, y, tex) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    if (tex === "d") return ((x + y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "a") return ((x - y) & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "h") return (y & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "v") return (x & 3) + 0.5 < t * 4 ? 2 : 1;
    if (tex === "n") { const v = 0.06711056 * x + 0.00583715 * y, w = 52.9829189 * (v - Math.floor(v)); return w - Math.floor(w) < t ? 2 : 1; }
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // fill: 数値 / "K" "W" / [暗, 明] / (x, y, 光) => 値（null は抜き）
  function area(x0, y0, x1, y1, test, fill, o) {
    o = o || {};
    const lw = o.line === undefined ? 2 : o.line, clip = o.clip, tex = o.tex;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const l = test(x, y);
        if (l === null) continue;
        let t = fill;
        if (typeof t === "function") t = t(x, y, l);
        else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y, tex)); msk[i] = 1;
      }
    }
    if (lw > 0 && !clip) {
      const n = Math.ceil(lw), r2 = lw * lw + 0.4;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b > r2) continue;
          const X = x + a, Y = y + b;
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // 楕円（左上光源の球面の明るさ）
  function ell(cx, cy, rx, ry, fill, o) {
    const a = (o && o.a) || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.4) / 1.4);
    }, fill, o);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, o) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y) ? clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)) : null, fill, o);
  }
  const box = (x, y, w, h, fill, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
  // 太さが変わる丸棒（円柱の明るさ）
  function cap(x0, y0, x1, y1, r0, r1, fill, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return clamp(((-0.6 * ex - 0.8 * ey) / (w || 1) + 1) / 2);
    }, fill, o);
  }
  // 線。edge>0 なら黒ふち付き
  function path(p, c, w, edge) {
    const h = (w || 1) / 2;
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    area(a - h - 1, b - h - 1, d + h + 1, e + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const m = p[i - 1], n = p[i], ax = n[0] - m[0], ay = n[1] - m[1];
        const t = clamp(((x - m[0]) * ax + (y - m[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - m[0] - t * ax, ey = y - m[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.12) return 1;
      }
      return null;
    }, c, { line: edge || 0 });
  }
  function curve(p0, p1, p2, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 十字のきらめき（黒ふち付き）
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.max(0.7, r * 0.22);
    area(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = Math.abs(X - x), v = Math.abs(Y - y);
      return Math.min(u, v) <= k * (1 - Math.max(u, v) / (r + 1)) + 0.2 && Math.max(u, v) <= r ? 1 : (u + v <= r * 0.45 ? 1 : null);
    }, "W", { line: 1.5 });
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const m = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < L.i.length; k++) {
      const j = L.i[k] + m;
      if (j >= 0 && j < N) g[j] = L.c[k];
    }
  }

  const P = 48;
  const china = (x, y, l) => (l > 0.5 ? "W" : 0.52 + l * 0.9);
  function stand() {
    // オルゴールの台座
    box(34, 124, 80, 12, (x, y) => (Math.abs(x - 58) < 9 ? 0.75 : 0.12 + 0.4 * clamp(1 - Math.abs(x - 58) / 60)), { line: 3 });
    ell(74, 136, 40, 7, 0.2, { line: 3, tex: "d" });
    box(34, 124, 80, 11, (x, y) => ((x + 3) % 10 < 2 ? "K" : Math.abs(x - 58) < 11 ? 0.85 : 0.45 - Math.abs(x - 58) / 200), { line: 0 });
    ell(74, 124, 40, 9, [0.25, 1], { line: 2.5 });
    ell(74, 123, 32, 6, (x, y) => ((x + y) % 4 < 2 ? 0.75 : 0.25), { line: 1 });
  }
  function note(x, y) {
    ell(x, y, 3.6, 2.8, "K", { line: 0, a: -0.4 });
    path([[x + 3, y], [x + 3, y - 12], [x + 8, y - 8]], "K", 2);
    path([[x - 4, y - 1], [x - 2, y - 4]], "W", 1);
  }
  function draw(f, u) {
    bake("stand", stand);
    const beat = Math.sin(u * TAU * 2);
    const sway = Math.round(beat * 2);
    // 背中の金ねじ
    const k = Math.cos(u * TAU * 2), w = 2 + Math.abs(k) * 11;
    cap(100, 92, 119, 88, 4, 4, [0.15, 0.9], { line: 2.5 });
    for (const s of [-1, 1]) {
      const cy = 87 + s * (w + 1);
      ell(124, cy, 11, w, (x, y, l) => (l > 0.7 ? "W" : 0.2 + l * 0.75), { line: 3, tex: "d" });
      if (w > 6) ell(124, cy, 4.5, w - 5, "K", { line: 0 });
    }
    ell(120, 87, 5, 6, [0.3, 1.1], { line: 2.5 });
    // しっぽ
    const tail = curve([94, 116], [124 + sway * 2, 122], [116 + sway * 3, 102], 14);
    path(tail, "K", 14); path(tail, "W", 9);
    path(curve([96, 119], [120 + sway * 2, 123], [118 + sway * 3, 108], 10), 0.6, 2.5);
    // 胴
    ell(74, 101, 27, 24, china, { line: 3 });
    // 絵付けの小花
    for (const c of [[58, 108], [92, 106]]) {
      for (let i = 0; i < 5; i++) dot(c[0] + Math.round(Math.cos(i * TAU / 5) * 3), c[1] + Math.round(Math.sin(i * TAU / 5) * 3), "K");
      dot(c[0], c[1], "K");
    }
    ell(50, 118, 11, 8, china, { line: 2.5 });
    ell(98, 118, 11, 8, china, { line: 2.5 });
    // 両前足を交互に上げる
    for (const s of [-1, 1]) {
      const lift = Math.max(0, beat * s);
      const sx = 74 + s * 12, sy = 94;
      const px = 74 + s * (11 + lift * 14), py = 119 - lift * 30;
      cap(sx, sy, px, py, 7, 7.5, china, { line: 2.5 });
      ell(px, py, 9, 8, china, { line: 2.5 });
      path([[px - 3, py + 3], [px - 3, py + 7]], "K", 1);
      path([[px + 2, py + 3], [px + 2, py + 7]], "K", 1);
    }
    // 頭
    const hx = 74 + sway, hy = 55 + Math.round(Math.abs(beat));
    for (const s of [-1, 1]) {
      poly([[hx + s * 34, hy - 36], [hx + s * 33, hy - 4], [hx + s * 7, hy - 23]], "W", { line: 3 });
      poly([[hx + s * 30, hy - 29], [hx + s * 29, hy - 12], [hx + s * 16, hy - 21]], 0.45, { line: 1 });
    }
    ell(hx, hy, 34, 27, china, { line: 3 });
    path(arc(hx, hy, 27, 21, Math.PI * 1.12, Math.PI * 1.38, 10), "W", 3);
    const blink = f > 40 && f < 44;
    for (const s of [-1, 1]) {
      const ex = hx + s * 14, ey = hy + 1;
      if (blink) path([[ex - 6, ey], [ex, ey + 2], [ex + 6, ey]], "K", 2.5);
      else {
        ell(ex, ey, 6, 7.5, "K", { line: 0 });
        ell(ex - 2, ey - 3, 2.4, 2.4, "W", { line: 0 });
        dot(ex + 2, ey + 3, "W"); dot(ex + 3, ey + 2, "W");
      }
      for (let i = 0; i < 3; i++) dot(ex + s * 7 + i * 3 - 3, ey + 11, "K"), dot(ex + s * 7 + i * 3 - 4, ey + 12, "K");
      path([[hx + s * 24, hy + 9], [hx + s * 43, hy + 7]], "K", 1);
      path([[hx + s * 23, hy + 14], [hx + s * 41, hy + 17]], "K", 1);
    }
    poly([[hx - 3, hy + 9], [hx + 3, hy + 9], [hx, hy + 13]], "K", { line: 0 });
    path([[hx - 6, hy + 15], [hx - 3, hy + 17], [hx, hy + 14], [hx + 3, hy + 17], [hx + 6, hy + 15]], "K", 1.5);
    // 赤いリボン
    const rib = (x, y, l) => (l > 0.8 ? 0.7 : 0.12 + l * 0.2);
    for (const s of [-1, 1]) {
      poly([[hx, 82], [hx + s * 7, 86], [hx + s * 10, 99], [hx + s * 2, 96]], rib, { line: 2.5 });
      poly([[hx, 82], [hx + s * 20, 74], [hx + s * 21, 91]], rib, { line: 2.5 });
      path([[hx + s * 6, 82], [hx + s * 16, 80]], "W", 1.5);
    }
    ell(hx, 83, 6.5, 6.5, [0.25, 1.1], { line: 2.5 });
    note(21, 46 - Math.round(((u * 2) % 1) * 8));
    note(132, 40 - Math.round(((u * 2 + 0.5) % 1) * 8));
    spark(24, 92, 3 + 3 * Math.abs(Math.sin(u * TAU)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    draw(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 0 ? 0 : g[i] === 1 ? INK : PAPER;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_music_box_cat_doll_mono;
}
]);
