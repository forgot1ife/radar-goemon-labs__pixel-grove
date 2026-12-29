window.pixelBatch("7951-mono",[
function(){
const fx_sunbeam_pillar_drop_mono = (() => {
  // 天から降る光柱　1bit 12fps 48コマ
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

  const half = y => 17 + (y - 24) * 0.2;
  function mote(x, y, r) {
    poly([[x, y - r - 1], [x + r + 1, y], [x, y + r + 1], [x - r - 1, y]], K, 0);
    if (r > 1) poly([[x, y - r + 1], [x + r - 1, y], [x, y + r - 1], [x - r + 1, y]], W, 0);
    dot(x, y, W);
  }
  function art(f, a) {
    // 足元の光輪
    ell(78, 125, 60, 17, ball(78, 122, 60, 17, 0.12, 0.6), 2);
    for (let k = 0; k < 3; k++) {
      const p = ((f / 48) * 2 + k / 3) % 1;
      const rx = 24 + p * 36, ry = 6 + p * 10;
      arc(78, 125, rx, ry, 0, TAU, K, p < 0.6 ? 3 : 2);
      arc(78, 125 - 1, rx - 3, ry - 2, 0, TAU, W, 2);
    }
    // 光の柱
    poly([[61, 24], [95, 24], [78 + half(122), 122], [88, 128], [68, 128], [78 - half(122), 122]], (x, y) => {
      const d = Math.abs(x - 78) / half(y);
      if (d < 0.34) return 2;
      const s = Math.floor((x - 78) / half(y) * 11 + 20);
      if (s % 3 === 0 && ((y - f * 2 + s * 17 + 960) % 32) < 20) return d > 0.66 ? 1 : T(0.55)(x, y);
      return T(Math.max(0, d - 0.42) * 0.95)(x, y);
    }, 2);
    ell(78, 124, 19, 5, W, 0);
    // 天の光源
    puff([[54, 26, 9], [66, 22, 12], [80, 20, 12], [93, 23, 11], [104, 27, 8]], grad(11, 36, 0, 0.6), 2);
    ell(79, 29, 19, 4, W, 1);
    for (let k = -3; k <= 3; k++) {
      if (!k) continue;
      const r = 40 + ((f + Math.abs(k) * 5) % 12 < 6 ? 3 : 0);
      line(78 + k * 11, 34 + Math.abs(k) * 2, 78 + k * r / 3, 39 + Math.abs(k) * 4, K, 2);
    }
    // 舞い上がる塵
    const motes = [[72, 0, 3], [86, 9, 2], [66, 17, 2], [80, 24, 4], [91, 30, 2], [61, 37, 3], [75, 41, 1], [96, 20, 1], [58, 6, 1], [84, 45, 3]];
    motes.forEach((m, i) => {
      const p = ((f + m[1]) % 48) / 48;
      mote(Math.round(m[0] + Math.sin(a * 2 + i) * 3), Math.round(118 - p * 78), m[2]);
    });
    spark(30, 66, 6 * flash(f, 4, 16));
    spark(127, 82, 6 * flash(f, 22, 16));
    spark(34, 103, 4 * flash(f, 36, 14));
    spark(122, 49, 4 * flash(f, 40, 14));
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
return fx_sunbeam_pillar_drop_mono;
},
function(){
const ui_web_cloud_bandwidth_meter_mono = (() => {
  // 通信帯域モニター　1bit 12fps 48コマ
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
  function puff(p, tone, lw) {
    for (const q of p) ell(q[0], q[1], q[2], q[2], K, lw === undefined ? 2 : lw);
    for (const q of p) ell(q[0], q[1], q[2], q[2], tone, 0);
  }
  // 周期 48 の中で at から len コマだけふくらんで消える値
  // 動かない部分は一度だけ描いて再利用する

  function arrow(cx, cy, dir, tone) {
    const p = [[-8, 24], [-8, -2], [-20, -2], [0, -26], [20, -2], [8, -2], [8, 24]];
    poly(p.map(q => [cx + q[0], cy + q[1] * dir]), tone, 3);
    line(cx - 4, cy + 20 * dir, cx - 4, cy - 2 * dir, W, 2);
    path([[cx - 13, cy - 5 * dir], [cx, cy - 20 * dir]], W, 2);
  }
  function art(f, a) {
    puff([[40, 52, 22], [64, 38, 27], [94, 40, 24], [117, 54, 20], [78, 56, 24], [56, 60, 18], [100, 60, 18]], grad(24, 80, -0.05, 0.42), 3);
    arc(64, 40, 21, 20, 3.5, 4.6, K, 2);
    arc(96, 42, 18, 17, 4.7, 5.6, K, 1);
    // 帯域バー
    for (let i = 0; i < 7; i++) {
      const h = Math.round(7 + i * 2.4 + Math.sin(a * 2 + i * 1.3) * 3);
      rrect(52 + i * 8, 67 - h, 5, h, 1, i < 4 + Math.round(2 * Math.sin(a * 2)) ? K : W, 1);
    }
    const up = Math.round(-6 * Math.max(0, Math.sin(a * 2)));
    const down = Math.round(6 * Math.max(0, -Math.sin(a * 2)));
    arrow(52, 112 + up, 1, T(0.3));
    arrow(105, 110 + down, -1, H(4, 1, 1, 3));
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      rrect(21, Math.round(130 - p * 40), 4, 5, 1, p < 0.5 ? K : W, 1);
      rrect(132, Math.round(90 + p * 40), 4, 5, 1, p < 0.5 ? W : K, 1);
    }
    if (up < -3) for (const x of [42, 52, 62]) line(x, 141 + up, x, 143, K, 2);
    if (down > 3) for (const x of [95, 105, 115]) line(x, 81, x, 80 + down - 3, K, 2);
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
return ui_web_cloud_bandwidth_meter_mono;
},
function(){
const toy_snow_duck_maker_mono = (() => {
  // 雪アヒル作り　1bit 12fps 48コマ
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

  function duck(cx, cy) {
    puff([[cx + 5, cy + 9, 14], [cx - 5, cy + 10, 12], [cx + 16, cy + 5, 7], [cx - 8, cy - 8, 11]], ball(cx - 4, cy - 2, 28, 26, -0.1, 0.5), 2);
    poly([[cx - 17, cy - 9], [cx - 28, cy - 5], [cx - 17, cy - 2]], T(0.45), 2);
    ell(cx - 11, cy - 11, 2, 2, K, 0);
    dot(cx - 12, cy - 12, W);
    path(bez([cx - 2, cy + 7], [cx + 4, cy + 16], [cx + 14, cy + 14], [cx + 17, cy + 6], 10), K, 1);
  }
  function mold(cx, cy, side) {
    // side: -1 左の型, 1 右の型
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const t = -Math.PI / 2 + i / 16 * Math.PI;
      p.push([cx + side * Math.cos(t) * 30, cy + Math.sin(t) * 29]);
    }
    poly(p, (x, y) => T(clamp(0.08 + (x - cx) * side / 80 + (y - cy) / 70 + 0.12))(x, y), 3);
    path(p.slice(2, 8), W, 2);
    line(cx, cy - 27, cx, cy + 27, K, 3);
    line(cx + side * 4, cy - 24, cx + side * 4, cy + 24, W, 2);
    arc(cx + side * 10, cy + 4, 11, 10, 0, TAU, K, 1);
  }
  function loop(cx, cy) {
    ell(cx, cy, 16, 13, H(5, 1, 1, 1), 3);
    ell(cx, cy, 8, 6, 0, 0);
    area(cx - 8, cy - 6, cx + 8, cy + 6, (x, y) => ((x - cx) / 8) ** 2 + ((y - cy) / 6) ** 2 <= 1, 0, 0);
    hole(cx, cy);
  }
  function hole(cx, cy) {
    for (let y = -6; y <= 6; y++) for (let x = -9; x <= 9; x++) {
      if ((x / 8.4) ** 2 + (y / 6.4) ** 2 <= 1) g[(cy + y) * S + cx + x] = 0;
    }
    arc(cx, cy, 9, 7, 0, TAU, K, 2);
  }
  function art(f, a) {
    const o = clamp(Math.sin(a - 0.6) * 1.5 + 0.45);
    const gap = Math.round(o * 21);
    const lx = 76 - gap, rx = 80 + gap;
    // 持ち手（中央で交差）
    const h = Math.round(o * 12);
    tube([[rx + 6, 72], [86, 92], [66 - h / 2, 112], [54 - h, 126]], T(0.14), 9, 2);
    tube([[lx - 6, 72], [70, 92], [90 + h / 2, 112], [102 + h, 126]], T(0.14), 9, 2);
    loop(52 - h, 130);
    loop(104 + h, 130);
    ell(78, 101, 7, 7, ball(78, 101, 7, 7, 0, 0.8), 2);
    line(74, 101, 82, 101, K, 1);
    if (gap > 3) duck(79, 48);
    mold(lx, 47, -1);
    mold(rx, 47, 1);
    spark(78, 16, 7 * flash(f, 16, 14));
    spark(20, 100, 5 * flash(f, 2, 14));
    spark(136, 98, 5 * flash(f, 28, 14));
    for (let i = 0; i < 7; i++) {
      const p = ((f + i * 7) % 48) / 48;
      const x = 16 + (i * 37) % 124, y = 70 + p * 66;
      if (y > 80 && (x < 34 || x > 124)) puff([[Math.round(x + Math.sin(a + i) * 3), Math.round(y), 2]], W, 1);
    }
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
return toy_snow_duck_maker_mono;
},
function(){
const floorball_holed_ball_mono = (() => {
  // フロアボール　1bit 12fps 48コマ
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
  function barrel(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return T(lo + (hi - lo) * Math.pow(clamp(Math.abs(u - 0.32) / 0.68), 1.5))(x, y);
    };
  }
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

  const holes = (() => {
    const r = [];
    for (let i = 0; i < 20; i++) {
      const z = 1 - (i + 0.5) / 10, q = Math.sqrt(1 - z * z), t = i * 2.39996;
      r.push([Math.cos(t) * q, Math.sin(t) * q, z]);
    }
    return r;
  })();
  function ball3(cx, cy, r, roll) {
    ell(cx, cy, r, r, ball(cx, cy, r, r, -0.12, 0.72), 3);
    const c = Math.cos(roll), s = Math.sin(roll);
    for (const h of holes) {
      const x = h[0] * c - h[1] * s, y = h[0] * s + h[1] * c, z = h[2];
      if (z < 0.22) continue;
      const rot = Math.atan2(y, x), hx = cx + x * r * 0.93, hy = cy + y * r * 0.93;
      ell(hx, hy, Math.max(1.2, 5 * z), 5, K, 0, rot);
      if (z > 0.55) arc(hx, hy, 3, 3, 0.2, 1.9, W, 1);
    }
  }
  function art(f, a) {
    const swing = Math.sin(a);
    const hit = Math.max(0, Math.sin(a - 0.7));
    const bx = Math.round(105 + hit * 14), by = 110;
    ell(78, 136, 57, 4, T(0.3), 0);
    ell(bx, 135, 22, 4, T(0.8), 0);
    const R = turn(33, 20, -swing * 0.11 + 0.02);
    const sh = [R(0, 0), R(13, 43), R(24, 85), R(28, 102)];
    tube(sh, barrel(22, 62, 0, 0.6), 7, 2);
    // グリップ
    const g0 = R(0, 0), g1 = R(13, 42);
    cap(g0[0], g0[1], g1[0], g1[1], 5.5, 5, H(5, 1, -2, 3), 2);
    // 曲がったブレード
    const blade = bez(R(28, 102), R(31, 120), R(46, 120), R(60, 110), 14);
    for (let i = 1; i < blade.length; i++) cap(blade[i - 1][0], blade[i - 1][1], blade[i][0], blade[i][1], 8, 8, K, 2);
    path(blade, T(0.55), 12);
    path(blade, K, 5);
    for (let i = 2; i < blade.length - 1; i += 3) ell(blade[i][0], blade[i][1], 1.5, 1.5, W, 0);
    path(blade.slice(0, 6).map(p => [p[0] - 2, p[1] - 3]), W, 1);
    ball3(bx, by, 23, (bx - 105) / 23 * 1.6 + (f / 48) * TAU);
    if (hit > 0.25 && Math.cos(a - 0.7) > 0) {
      for (const [dy, l] of [[-10, 8], [2, 14], [13, 9]]) line(bx - 30 - l, by + dy, bx - 29, by + dy, K, 2);
    }
    spark(bx - 9, by - 12, 5 * flash(f, 10, 14));
    spark(96, 38, 5 * flash(f, 30, 16));
    spark(124, 62, 3 * flash(f, 38, 14));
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
return floorball_holed_ball_mono;
},
function(){
const silk_kimono_haori_cord_mono = (() => {
  // 組紐の羽織紐　1bit 12fps 48コマ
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

  function braid(p, w, phase) {
    tube(p, W, w, 2);
    let d = phase;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i][0] - p[i - 1][0], ay = p[i][1] - p[i - 1][1], L = Math.hypot(ax, ay);
      if (!L) continue;
      const ux = ax / L, uy = ay / L;
      for (let s = 0; s < L; s++) {
        d++;
        if (d % 6 !== 0) continue;
        const x = p[i - 1][0] + ux * s, y = p[i - 1][1] + uy * s, h = w / 2 - 0.5;
        const tip = [x + ux * 3, y + uy * 3];
        line(x - uy * h, y + ux * h, tip[0], tip[1], K, 2);
        line(tip[0], tip[1], x + uy * h, y - ux * h, (d % 12 === 0) ? K : T(0.6), 2);
      }
    }
  }
  function tassel(x, y, sw) {
    const bx = x + sw, by = y + 58;
    poly([[x - 7, y + 10], [x + 7, y + 10], [bx + 16, by - 4], [bx + 10, by], [bx - 10, by], [bx - 16, by - 4]], grad(y, by, 0.02, 0.32), 2);
    for (let k = -5; k <= 5; k++) {
      path(bez([x + k * 1.2, y + 12], [x + k * 2, y + 26], [bx + k * 2.4 - sw * 0.3, y + 40], [bx + k * 2.9, by - 1 - (k & 1) * 3], 8), K, 1);
    }
    for (let k = -4; k <= 4; k += 4) path(bez([x + k, y + 14], [x + k * 2, y + 28], [bx + k * 2.6 - sw * 0.3, y + 40], [bx + k * 3, by - 8], 8), W, 2);
    ell(x, y + 1, 9, 8, ball(x, y + 1, 9, 8, 0.1, 0.9), 2);
    for (const dy of [8, 11]) { line(x - 8, y + dy, x + 8, y + dy, K, 3); line(x - 7, y + dy, x + 7, y + dy, dy === 8 ? W : T(0.5), 1); }
    arc(x - 1, y, 5, 4, 3.5, 4.8, W, 2);
  }
  function art(f, a) {
    const s1 = Math.round(Math.sin(a) * 6), s2 = Math.round(Math.sin(a - 0.9) * 6);
    for (const x of [24, 132]) {
      ell(x, 24, 8, 8, T(0.25), 3);
      area(x - 4, 20, x + 4, 28, (u, v) => (u - x) ** 2 + (v - 24) ** 2 <= 14, K, 0);
    }
    braid(bez([26, 30], [34, 58], [52, 66], [70, 55], 22), 9, 0);
    braid(bez([130, 30], [122, 58], [104, 66], [86, 55], 22), 9, 3);
    braid(bez([68, 58], [54, 66], [40 + s1, 68], [40 + s1, 82], 18), 8, 2);
    braid(bez([88, 58], [102, 66], [116 + s2, 68], [116 + s2, 82], 18), 8, 5);
    tassel(40 + s1, 80, s1);
    tassel(116 + s2, 80, s2);
    // 翡翠玉
    for (const x of [59, 97]) rrect(x - 4, 47, 8, 16, 3, H(3, 0, 1), 2);
    ell(78, 55, 17, 17, ball(78, 55, 17, 17, 0, 0.88), 3);
    arc(78, 55, 12, 12, 3.4, 4.7, W, 3);
    path(bez([68, 62], [76, 58], [80, 66], [90, 58], 10), T(0.3), 1);
    arc(78, 55, 13, 13, 0.3, 1.3, W, 1);
    const gl = flash(f, 14, 18);
    spark(72, 48, 2 + 5 * gl);
    spark(78, 22, 5 * flash(f, 34, 14));
    spark(78, 104, 4 * flash(f, 4, 14));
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
return silk_kimono_haori_cord_mono;
},
function(){
const bandrek_spiced_ginger_mono = (() => {
  // 香辛料のバンドレック茶　1bit 12fps 48コマ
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

  function cup() {
    // 受け皿
    ell(77, 128, 60, 13, grad(116, 142, 0.05, 0.62), 3);
    arc(77, 126, 49, 8, 0.15, 3.0, K, 1);
    arc(77, 127, 55, 10, 3.5, 4.4, W, 2);
    // 持ち手
    tube(bez([108, 84], [138, 76], [136, 116], [104, 116], 18), T(0.45), 9, 3);
    path(bez([111, 82], [132, 78], [134, 98], [124, 108], 12), W, 2);
    // 素焼きの胴
    const body = [[35, 74], [115, 74], [112, 102], [104, 122], [94, 131], [56, 131], [46, 122], [38, 102]];
    poly(body, (x, y) => {
      const u = (x - 35) / 80;
      const d = 0.2 + Math.pow(clamp(Math.abs(u - 0.3) / 0.7), 1.4) * 0.62;
      const h = hash(x >> 1, y >> 1);
      if (h > 0.93) return 1;
      if (h < 0.07) return 2;
      return T(d)(x, y);
    }, 3);
    // ろくろ目と模様
    path(bez([39, 90], [56, 98], [94, 98], [111, 90], 16), K, 2);
    path(bez([39, 93], [56, 101], [94, 101], [111, 93], 16), W, 1);
    path(bez([46, 116], [60, 124], [90, 124], [104, 116], 16), K, 2);
    for (let i = 0; i < 6; i++) {
      const x = 49 + i * 11, y = 107 + Math.round(3 * Math.sin((i + 0.5) / 6 * Math.PI));
      poly([[x, y - 5], [x + 4, y], [x, y + 5], [x - 4, y]], W, 1);
    }
    // 口と茶
    ell(75, 74, 41, 13, T(0.22), 3);
    ell(75, 75, 35, 9, (x, y) => T(y < 72 ? 0.97 : 0.84)(x, y), 1);
    arc(75, 74, 39, 12, 0.5, 2.0, W, 1);
  }
  function art(f, a) {
    bake("cup", cup);
    // 浮かぶ細切りココナッツ
    const bits = [[56, 76, 0.3], [72, 71, -0.4], [88, 77, 0.6], [97, 72, -0.2], [68, 79, -0.7]];
    bits.forEach((b, i) => {
      const x = b[0] + Math.round(Math.sin(a + i * 1.7) * 2), y = b[1] + Math.round(Math.sin(a * 2 + i) * 1);
      const R = turn(x, y, b[2]);
      tube(bez(R(-6, 1), R(-2, -2), R(2, -2), R(6, 1), 8), W, 2, 1);
    });
    // 湯気
    const wisps = [[55, 0, 40], [76, 16, 48], [96, 31, 38]];
    for (const [sx, off, hmax] of wisps) {
      const p = [];
      for (let k = 0; k <= hmax; k += 2) {
        if (((k - f + off + 96) % 24) > 17) continue;
        const r = 4.2 - k / hmax * 2.6;
        p.push([Math.round(sx + Math.sin(k * 0.17 - a * 2 + off) * (2 + k * 0.1)), 58 - k, r]);
      }
      puff(p, W, 2);
    }
    // シナモンと八角
    cap(14, 122, 38, 139, 4, 4, H(4, 2, -3), 2);
    ell(38, 139, 4, 4, W, 2);
    arc(38, 139, 2, 2, 0, 4.6, K, 1);
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * TAU;
      cap(126, 134, 126 + Math.cos(t) * 11, 134 + Math.sin(t) * 8, 3.5, 0.5, T(0.55), 1);
    }
    ell(126, 134, 3, 3, W, 1);
    spark(118, 40, 5 * flash(f, 8, 14));
    spark(32, 56, 4 * flash(f, 30, 14));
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
return bandrek_spiced_ginger_mono;
},
function(){
const floral_wax_sachet_mono = (() => {
  // 押し花の香り蝋飾り　1bit 12fps 48コマ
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

  function art(f, a) {
    const sw = Math.sin(a) * 0.11;
    const P = turn(78, 15, sw);
    const at = (x, y) => P(x, y);
    // 麻紐
    const l = at(-14, 34), r = at(14, 34), top = at(0, 3);
    for (const q of [l, r]) {
      tube([top, q], H(3, 1, 1), 3, 1);
    }
    // 蝋の板
    const c = at(0, 80);
    ell(c[0] + 3, c[1] + 2, 41, 51, T(0.5), 2, sw);
    ell(c[0], c[1], 41, 51, (x, y) => {
      const u = (x - c[0]) / 41, v = (y - c[1]) / 51;
      const d = Math.max(0, u * u + v * v - 0.5) * (0.35 + 0.6 * clamp(u * 0.7 + v * 0.7 + 0.2));
      if (hash((x - c[0]) | 0, (y - c[1]) | 0) > 0.985) return 1;
      return T(d * 1.1)(x, y);
    }, 3, sw);
    arc(c[0], c[1], 36, 46, 3.3 + sw, 4.5 + sw, W, 2);
    // 吊り穴
    const h = at(0, 34);
    ell(h[0], h[1], 5, 5, T(0.6), 2);
    ell(h[0], h[1], 2, 2, K, 0);
    tube([l, h, r], W, 2, 1);
    ell(top[0], top[1], 4, 4, H(3, 1, -1), 2);
    // 葉
    for (const [x, y, rot] of [[-22, 100, 0.8], [22, 103, -0.8]]) {
      const q = at(x, y);
      ell(q[0], q[1], 12, 5, H(4, 1, 2), 1, rot + sw);
      line(q[0] - 10 * Math.cos(rot), q[1] - 10 * Math.sin(rot), q[0] + 10 * Math.cos(rot), q[1] + 10 * Math.sin(rot), K, 1);
    }
    // ラベンダー
    for (const [x, y, bend] of [[-25, 60, -9], [-1, 48, 1], [23, 62, 9]]) {
      const s = bez(at(1, 119), at(0, 104), at(x - bend, 90), at(x, y), 18);
      path(s, K, 2);
      const tip = at(x, y);
      for (let i = 0; i < 4; i++) {
        const px = tip[0] - bend * i * 0.07, py = tip[1] + i * 7;
        ell(px - 3.5, py + 1, 2.6, 3.6, K, 0, -0.6 + sw);
        ell(px + 3.5, py - 1, 2.6, 3.6, K, 0, 0.6 + sw);
        dot(px - 4, py, W); dot(px + 3, py - 2, W);
      }
      ell(tip[0], tip[1] - 6, 2.4, 3.8, K, 0, sw);
    }
    // 小花
    for (const [x, y, s] of [[15, 88, 1.3], [-14, 94, 1.15], [3, 108, 0.85]]) {
      const q = at(x, y);
      for (let i = 0; i < 5; i++) {
        const t = i / 5 * TAU + x + sw;
        ell(q[0] + Math.cos(t) * 6.5 * s, q[1] + Math.sin(t) * 6.5 * s, 4.8 * s, 4 * s, W, 1, t);
        line(q[0] + Math.cos(t) * 4 * s, q[1] + Math.sin(t) * 4 * s, q[0] + Math.cos(t) * 7 * s, q[1] + Math.sin(t) * 7 * s, T(0.55), 1);
      }
      ell(q[0], q[1], 3.6 * s, 3.6 * s, T(0.72), 1);
      dot(q[0] - 1, q[1] - 1, W);
    }
    // 麻紐の結び
    const k = at(2, 118);
    tube([at(-9, 112), k, at(-6, 128)], W, 2, 1);
    tube([at(13, 113), k, at(11, 127)], W, 2, 1);
    ell(k[0], k[1], 3, 3, H(3, 1, 1), 1);
    spark(26, 52, 5 * flash(f, 6, 16));
    spark(132, 100, 5 * flash(f, 26, 16));
    spark(128, 44, 3 * flash(f, 38, 14));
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
return floral_wax_sachet_mono;
},
function(){
const starlight_prism_shard_mono = (() => {
  // 星光の結晶片　1bit 12fps 48コマ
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
  // 動かない部分は一度だけ描いて再利用する

  function art(f, a) {
    const bob = Math.round(Math.sin(a) * 5);
    ell(78, 138, 28 - bob, 5, T(0.55), 0);
    // 後光の筋
    for (let i = 0; i < 12; i++) {
      const t = i / 12 * TAU + f / 48 * TAU / 6;
      const len = i % 2 ? 56 : 63;
      line(78 + Math.cos(t) * 40, 72 + bob + Math.sin(t) * 50, 78 + Math.cos(t) * (len - 4), 72 + bob + Math.sin(t) * len, K, i % 2 ? 1 : 2);
    }
    const P = (x, y) => [78 + x, 71 + y + bob];
    const top = P(4, -56), ul = P(-25, -26), ur = P(27, -30), ml = P(-31, 14), mr = P(29, 18), bot = P(-3, 57);
    const cu = P(-3, -30), cd = P(2, 28), cl = P(-15, 0), cr = P(15, -2);
    poly([top, ur, mr, bot, ml, ul], W, 3);
    const facet = (p, t) => { poly(p, t, 0); path(p.concat([p[0]]), K, 1); };
    facet([top, ul, cu], T(0.12));
    facet([top, cu, ur], W);
    facet([ul, ml, cl], H(5, 1, 1));
    facet([ul, cu, cl], T(0.28));
    facet([ur, cr, mr], T(0.62));
    facet([ur, cu, cr], T(0.34));
    facet([ml, cl, cd], T(0.5));
    facet([ml, cd, bot], H(4, 1, -1, 2));
    facet([mr, cr, cd], H(3, 1, 1));
    facet([mr, cd, bot], T(0.82));
    facet([cu, cr, cd, cl], (x, y) => T(clamp(Math.hypot(x - 78, y - 70 - bob) / 34 - 0.22))(x, y));
    path([ul, top, ur], W, 1);
    line(ul[0] + 3, ul[1] + 4, ml[0] + 3, ml[1] - 3, W, 2);
    // 内部の十字星
    const s = 11 + Math.round(3 * Math.sin(a * 3));
    const sx = 78, sy = 70 + bob;
    poly([[sx, sy - s - 5], [sx + 3, sy - 3], [sx + s, sy], [sx + 3, sy + 3], [sx, sy + s + 5], [sx - 3, sy + 3], [sx - s, sy], [sx - 3, sy - 3]], W, 2);
    ell(sx, sy, 2, 2, W, 0);
    // 七つの光粒
    for (let i = 0; i < 7; i++) {
      const t = i / 7 * TAU + a;
      const x = Math.round(78 + Math.cos(t) * 54), y = Math.round(76 + Math.sin(t) * 34 + Math.sin(a * 2 + i * 2) * 8);
      const kind = i;
      if (kind === 0) spark(x, y, 4);
      else if (kind === 1) { ell(x, y, 4, 4, W, 2); ell(x, y, 1, 1, K, 0); }
      else if (kind === 2) poly([[x, y - 6], [x + 5, y], [x, y + 6], [x - 5, y]], T(0.5), 2);
      else if (kind === 3) ell(x, y, 3, 3, K, 0);
      else if (kind === 4) rrect(x - 3, y - 3, 6, 6, 1, W, 2);
      else if (kind === 5) poly([[x, y - 5], [x + 5, y + 4], [x - 5, y + 4]], H(3, 0, 1), 2);
      else ell(x, y, 4, 4, T(0.3), 2);
    }
    spark(ur[0] - 8, ur[1] + 2, 6 * flash(f, 12, 16));
    spark(ml[0] + 8, ml[1] + 10, 4 * flash(f, 34, 14));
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
return starlight_prism_shard_mono;
},
function(){
const crotales_antique_discs_mono = (() => {
  // 真鍮円盤クロテイル　1bit 12fps 48コマ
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
  function rrect(x, y, w, h, r, tone, lw) {
    area(x, y, x + w, y + h, (px, py) => {
      if (px < x || py < y || px > x + w || py > y + h) return false;
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw === undefined ? 2 : lw);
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
  function barrel(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return T(lo + (hi - lo) * Math.pow(clamp(Math.abs(u - 0.32) / 0.68), 1.5))(x, y);
    };
  }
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

  const DISCS = [[29, 84, 16], [52, 64, 19], [126, 86, 15], [106, 62, 18], [79, 87, 24]];
  function disc3(x, y, r) {
    const ry = Math.round(r * 0.5);
    tube([[x, y + ry], [x, 118]], K, 2, 1);
    ell(x, y + 5, r, ry, T(0.72), 2);
    rrect(x - r, y, r * 2, 5, 0, barrel(x - r, x + r, 0.15, 0.95), 0);
    ell(x, y, r, ry, (u, v) => {
      const t = Math.atan2((v - y) * 2, u - x);
      return T(clamp(0.28 + Math.cos(t * 2 - 2.2) * 0.3))(u, v);
    }, 2);
    arc(x, y, r - 3, ry - 2, 0, TAU, K, 1);
    arc(x, y, r - 5, ry - 3, 3.3, 4.7, W, 2);
    ell(x, y - 1, r * 0.28, ry * 0.3, W, 1);
    ell(x, y - 3, 2, 2, K, 0);
  }
  function stand() {
    tube([[78, 118], [54, 140]], K, 3, 1);
    tube([[78, 118], [102, 140]], K, 3, 1);
    tube([[78, 116], [78, 141]], K, 4, 1);
    tube([[20, 118], [136, 118]], T(0.85), 5, 2);
    line(23, 116, 133, 116, W, 1);
    for (const x of [54, 78, 102]) ell(x, 141, 4, 2, K, 0);
    ell(78, 119, 6, 6, W, 2);
    ell(78, 119, 2, 2, K, 0);
  }
  function art(f, a) {
    bake("stand", stand);
    // 余韻の光輪（中央）
    if (f >= 6) {
      for (let k = 0; k < 3; k++) {
        const p = (f - 6 - k * 8) / 30;
        if (p < 0 || p > 1) continue;
        const rx = 27 + p * 36, ry = 16 + p * 30;
        arc(79, 80, rx, ry, 0, TAU, K, p < 0.6 ? 4 : 2);
        if (p < 0.75) arc(79, 80, rx, ry, 0, TAU, W, 2);
      }
    }
    const shake = f >= 6 && f < 30 && f % 2 ? 1 : 0;
    for (let i = 0; i < DISCS.length; i++) {
      const d = DISCS[i];
      disc3(d[0], d[1] + (i === 4 ? shake : 0), d[2]);
    }
    // ばち
    let lift;
    if (f < 6) lift = 1 - f / 6;
    else if (f < 18) lift = (f - 6) / 12;
    else lift = 1;
    const hx = Math.round(88 + lift * 20), hy = Math.round(80 - lift * 46);
    tube([[hx + 3, hy - 3], [hx + 32, hy - 24]], H(4, 1, 1), 3, 1);
    ell(hx, hy, 7, 7, ball(hx, hy, 7, 7, 0.1, 0.9), 2);
    if (f >= 6 && f < 10) {
      for (const [dx, dy] of [[-16, -8], [-7, -17], [8, -18]]) line(88 + dx * 0.7, 78 + dy * 0.7, 88 + dx * 1.3, 78 + dy * 1.3, K, 2);
    }
    spark(79, 46, 8 * flash(f, 6, 16));
    spark(44, 59, 4 * flash(f, 18, 14));
    spark(115, 57, 4 * flash(f, 28, 14));
    spark(23, 80, 3 * flash(f, 36, 12));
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
return crotales_antique_discs_mono;
},
function(){
const battery_drop_recycling_bin_mono = (() => {
  // 乾電池回収筒　1bit 12fps 48コマ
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
  function barrel(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return T(lo + (hi - lo) * Math.pow(clamp(Math.abs(u - 0.32) / 0.68), 1.5))(x, y);
    };
  }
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

  function battery(x, y, ang, kind, s) {
    const R = turn(x, y, ang), L = 11 * s, w = 5.5 * s;
    const p = [R(-L, -w), R(L, -w), R(L, w), R(-L, w)];
    poly([R(L, -w * 0.45), R(L + 3 * s, -w * 0.45), R(L + 3 * s, w * 0.45), R(L, w * 0.45)], W, 1);
    const tones = [K, W, T(0.5), T(0.75), H(4, 1, 1, 2)];
    poly(p, tones[kind % 5], 2);
    poly([R(-L * 0.3, -w), R(L * 0.35, -w), R(L * 0.35, w), R(-L * 0.3, w)], kind % 5 === 1 ? T(0.7) : W, 0);
    line(...R(-L + 1, -w + 2), ...R(L - 1, -w + 2), W, 1);
  }
  function pile() {
    const list = [[58, 115, 0.1], [79, 117, -0.12], [99, 114, 0.35], [66, 105, -0.5], [88, 104, 0.15], [101, 100, -1.2], [55, 96, 1.3], [74, 93, 0.45], [93, 88, -0.35], [63, 84, -0.15], [82, 80, 1.1]];
    list.forEach((b, i) => battery(b[0], b[1], b[2], i * 3 + 1, 1));
  }
  function bin() {
    // 胴のガラス
    rrect(42, 48, 72, 78, 4, W, 3);
    ell(78, 125, 36, 7, T(0.3), 1);
    pile();
    line(47, 54, 47, 118, W, 3); line(46, 54, 46, 118, K, 1); line(50, 56, 50, 100, T(0.4), 1);
    line(108, 54, 108, 118, T(0.5), 2);
    arc(78, 56, 36, 6, 0.15, 3.0, K, 1);
    // 台座
    rrect(38, 124, 80, 17, 4, barrel(38, 118, 0.2, 0.9), 3);
    line(41, 127, 115, 127, W, 2);
    // 電池の目印
    rrect(62, 129, 30, 10, 1, W, 2);
    rrect(92, 132, 3, 4, 0, W, 1);
    for (let i = 0; i < 3; i++) rrect(65 + i * 9, 131, 6, 6, 0, K, 0);
    // ふた
    rrect(38, 40, 80, 13, 5, barrel(38, 118, 0.1, 0.85), 3);
    ell(78, 40, 40, 9, T(0.18), 3);
    ell(78, 40, 17, 4, K, 1);
    arc(78, 40, 34, 7, 3.4, 4.6, W, 2);
  }
  function art(f, a) {
    bake("bin", bin);
    // 投入される1本
    if (f < 34) {
      const p = f < 14 ? 0 : (f - 14) / 16;
      const y = f < 14 ? 19 + Math.round(Math.sin(f / 14 * TAU) * 2) : Math.round(19 + p * p * 30);
      if (y < 40) {
        const prev = g;
        g = new Uint8Array(N);
        battery(78, y, Math.PI / 2 + (f < 14 ? Math.sin(f / 14 * TAU) * 0.12 : 0), 2, 1);
        for (let i = 0; i < N; i++) if (g[i] && ((i / S) | 0) < 41) prev[i] = g[i];
        g = prev;
      }
    }
    if (f >= 14 && f < 26) {
      for (const x of [66, 90]) line(x, 12, x, 24, K, 2);
    }
    if (f >= 28 && f < 38) {
      const d = f - 28;
      for (const s of [-1, 1]) {
        line(78 + s * (22 + d), 30 - d / 2, 78 + s * (30 + d), 24 - d, K, 2);
        line(78 + s * (26 + d), 38, 78 + s * (36 + d), 36, K, 2);
      }
    }
    spark(56, 64, 5 * flash(f, 32, 14));
    spark(126, 70, 5 * flash(f, 8, 16));
    spark(28, 108, 4 * flash(f, 40, 12));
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
return battery_drop_recycling_bin_mono;
}
]);
