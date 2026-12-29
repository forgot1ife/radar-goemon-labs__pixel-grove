window.pixelBatch("7961-mono",[
function(){
const lava_pillar_basalt_arch_mono = (() => {
  // 玄武岩の溶岩アーチ　1bit 12fps 48コマ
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

  const OUTER = [[14, 132], [17, 108], [13, 96], [21, 78], [18, 62], [30, 50], [33, 36], [48, 32], [57, 20], [72, 23], [82, 16], [96, 24], [108, 23], [115, 37], [128, 43], [127, 58], [139, 71], [134, 89], [142, 104], [137, 132]];
  const INNER = [[46, 132], [49, 108], [46, 92], [54, 74], [66, 63], [80, 58], [93, 65], [103, 77], [108, 95], [105, 110], [110, 132]];
  function rock() {
    const shape = OUTER.concat(INNER.slice().reverse());
    poly(shape, (x, y) => {
      const n = hash(x >> 2, y >> 2);
      const d = 0.84 + clamp((x + y - 100) / 110) * 0.24 - (n > 0.82 ? 0.2 : 0);
      return T(d)(x, y);
    }, 3);
    // 柱状節理の面
    const faces = [[[20, 80], [31, 74], [33, 100], [19, 104]], [[33, 52], [47, 47], [48, 66], [36, 72]], [[58, 24], [71, 27], [70, 44], [56, 45]], [[84, 20], [95, 27], [94, 46], [82, 40]], [[112, 42], [124, 48], [120, 66], [110, 60]], [[122, 80], [133, 74], [131, 96], [120, 100]], [[20, 110], [32, 108], [33, 128], [18, 128]], [[120, 108], [134, 108], [134, 128], [119, 128]]];
    for (const p of faces) {
      poly(p, T(0.66), 1);
      path([p[3], p[0], p[1]], W, 1);
      path([p[1], p[2], p[3]], K, 2);
    }
    path([[34, 37], [48, 33], [57, 21], [72, 24], [82, 17]], W, 1);
    path([[19, 62], [30, 51], [32, 40]], W, 1);
  }
  function art(f, a) {
    const beat = Math.sin(a * 2);
    bake("rock", rock);
    // 脈打つ溶岩の筋
    const veins = [
      [[50, 130], [52, 108], [50, 93], [57, 77], [67, 68], [80, 63], [91, 69], [100, 80], [104, 95], [101, 111], [106, 130]],
      [[57, 77], [47, 68], [42, 57], [30, 62], [25, 72]],
      [[80, 63], [76, 50], [81, 40], [74, 31]],
      [[100, 80], [112, 74], [115, 63], [128, 66]],
      [[50, 108], [39, 112], [37, 124], [28, 129]],
      [[103, 95], [115, 101], [117, 118], [129, 126]]
    ];
    const w = 4 + Math.round(beat);
    veins.forEach((v, i) => {
      path(v, T(0.5), (i ? w + 2 : w + 4));
      path(v, W, i ? Math.max(1, w - 1) : w);
    });
    for (let k = 0; k < 5; k++) {
      const v = veins[0], i = (k * 2 + Math.floor(f / 6)) % (v.length - 1);
      const t = (f % 6) / 6;
      ell(v[i][0] + (v[i + 1][0] - v[i][0]) * t, v[i][1] + (v[i + 1][1] - v[i][1]) * t, 2.5, 2.5, W, 1);
    }
    // 溶岩の池
    ell(78, 134, 62, 8, (x, y) => {
      const s = Math.sin(x * 0.21 + y * 0.9 + a * 2) + Math.sin(x * 0.09 - a);
      return s > 0.7 ? 2 : T(s > -0.3 ? 0.28 : 0.6)(x, y);
    }, 3);
    for (const [x, o] of [[58, 0], [88, 20], [71, 34]]) {
      const p = ((f + o) % 48) / 48;
      if (p < 0.5) ell(x, 134, 2 + p * 9, 1 + p * 5, W, 1);
    }
    // 火の粉
    for (let i = 0; i < 12; i++) {
      const p = ((f + i * 4) % 48) / 48;
      const x = Math.round(56 + (i * 29) % 46 + Math.sin(a * 2 + i) * 4), y = Math.round(130 - p * 58);
      if (y < 68 && x > 52 && x < 100) continue;
      if (i % 3 === 0 && p < 0.8) spark(x, y, 2);
      else ell(x, y, p < 0.6 ? 2 : 1, p < 0.6 ? 2 : 1, K, 0);
    }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % 48) / 48;
      const x = Math.round(22 + i * 23 + Math.sin(a + i) * 4), y = Math.round(44 - p * 30 + Math.abs(i - 2.5) * 6);
      ell(x, y, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, K, 0);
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
return lava_pillar_basalt_arch_mono;
},
function(){
const bg_terracotta_rooftops_dusk_mono = (() => {
  // 夕暮れの瓦屋根の港町　1bit 12fps 48コマ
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

  const LIGHTS = [];
  function house(x, y, w, h, kind, wins) {
    const rh = Math.round(h * 0.7);
    rrect(x, y, w, h, 0, (u, v) => u > x + w * 0.66 ? T(0.42)(u, v) : T(0.06)(u, v), 1);
    const roof = kind ? [[x - 3, y], [x + w / 2, y - rh], [x + w + 3, y]] : [[x - 3, y], [x + 5, y - rh + 3], [x + w - 5, y - rh + 3], [x + w + 3, y]];
    poly(roof, (u, v) => {
      const row = Math.floor(v / 4), lx = (u + (row & 1) * 3 + 600) % 6;
      if (v % 4 === 0 ? lx !== 2 && lx !== 3 : v % 4 === 1 && (lx === 2 || lx === 3)) return 1;
      if (lx === 0) return 1;
      return T(u > x + w / 2 ? 0.38 : 0.06)(u, v);
    }, 2);
    line(x - 3, y + 1, x + w + 3, y + 1, K, 2);
    for (let i = 0; i < wins; i++) {
      const wx = Math.round(x + (i + 0.5) * w / wins - 2), wy = y + 4;
      rrect(wx, wy, 4, Math.min(7, h - 7), 1, K, 0);
      LIGHTS.push([wx, wy, Math.min(7, h - 7)]);
    }
  }
  function town() {
    // 空と夕日
    rrect(14, 16, 128, 124, 8, (x, y) => T(clamp(0.55 - (y - 14) / 90))(x, y), 3);
    ell(52, 56, 17, 17, W, 2);
    for (const y of [56, 62, 67]) line(33, y, 71, y, T(0.5), y === 56 ? 1 : 2);
    for (const [x, y, l] of [[20, 34, 26], [80, 28, 40], [106, 44, 30], [68, 40, 18]]) {
      line(x, y, x + l, y, W, 3); line(x + 6, y + 3, x + l - 4, y + 3, W, 1);
    }
    // 海
    rrect(14, 66, 128, 44, 0, (x, y) => y % 4 === 0 && hash(x >> 3, y) > 0.35 ? 1 : T(0.18 + (y - 66) / 120)(x, y), 0);
    line(14, 66, 141, 66, K, 2);
    // 遠い岬
    poly([[88, 66], [102, 57], [112, 59], [124, 50], [141, 55], [141, 66]], T(0.72), 1);
    // 丘
    poly([[14, 96], [34, 90], [58, 101], [90, 90], [114, 82], [141, 76], [141, 135], [135, 139], [21, 139], [14, 133]], H(4, 1, 1, 3), 2);
    // 家並み
    house(114, 84, 22, 16, 0, 2);
    house(92, 94, 20, 14, 1, 2);
    house(19, 101, 24, 15, 1, 2);
    house(47, 109, 21, 14, 0, 2);
    house(116, 112, 21, 16, 1, 2);
    house(72, 116, 25, 15, 0, 3);
    house(20, 125, 27, 12, 0, 3);
    house(54, 129, 22, 9, 1, 1);
    house(101, 127, 24, 11, 0, 2);
    // 鐘楼
    rrect(98, 72, 12, 25, 0, H(12, 1, 0, 1), 2);
    poly([[95, 72], [104, 59], [113, 72]], T(0.65), 2);
    ell(104, 80, 3, 4, K, 0);
  }
  function art(f, a) {
    bake("town", town);
    LIGHTS.forEach((l, i) => {
      const t = (f + i * 17) % 48;
      if (t < 30 || (i % 3 === 0)) {
        rrect(l[0], l[1], 4, l[2], 1, W, 1);
        line(l[0] + 2, l[1], l[0] + 2, l[1] + l[2] - 1, K, 1);
      }
    });
    // 海面のきらめき
    const glints = [[52, 72], [46, 78], [60, 80], [51, 86], [28, 74], [78, 72], [122, 72], [70, 90], [130, 70], [24, 84]];
    glints.forEach(([x, y], i) => {
      const s = Math.sin(a * 2 + i * 1.9);
      const len = Math.round(2 + s * 4);
      if (len > 1) { line(x - len, y - 1, x + len, y - 1, K, 1); line(x - len, y, x + len, y, W, 2); }
    });
    // 帰る鳥
    for (const [x0, y0, o] of [[96, 34, 0], [110, 27, 9], [120, 39, 17]]) {
      const x = x0 + Math.round(Math.sin(a) * 8), y = y0 + Math.round(Math.sin(a * 2 + o) * 2);
      const w = (f + o) % 12 < 6 ? -3 : 1;
      path([[x - 6, y + w], [x - 3, y - 1], [x, y + 1], [x + 3, y - 1], [x + 6, y + w]], K, 2);
    }
    arc(24, 26, 6, 6, 3.2, 4.6, W, 1);
    spark(126, 24, 4 * flash(f, 12, 16));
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
return bg_terracotta_rooftops_dusk_mono;
},
function(){
const origami_paper_boat_race_mono = (() => {
  // 折り紙ボート競走　1bit 12fps 48コマ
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
  // 横方向に丸い筒の網点
  // まとまった雲や煙（輪郭を先に敷いて中を埋める） p: [x, y, r]
  // 周期 48 の中で at から len コマだけふくらんで消える値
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

  function water() {
    rrect(14, 44, 128, 94, 22, T(0.7), 3);
    rrect(17, 46, 122, 86, 20, W, 0);
    rrect(21, 51, 114, 79, 17, T(0.16), 2);
    for (let x = 28; x < 132; x += 17) { line(x, 46, x + 3, 50, K, 1); line(x + 8, 131, x + 5, 137, K, 1); }
  }
  function boat(x, y, tone, tilt) {
    const R = turn(x, y, tilt);
    const P = p => p.map(q => R(q[0], q[1]));
    // 三角の帆
    poly(P([[0, -33], [-17, 1], [1, 1]]), tone(0), 3);
    poly(P([[0, -33], [18, 1], [1, 1]]), tone(1), 3);
    // 船体
    poly(P([[-34, -6], [-14, 1], [15, 1], [35, -7], [20, 14], [-19, 14]]), tone(2), 3);
    poly(P([[-34, -6], [-14, 1], [-19, 14]]), tone(3), 1);
    poly(P([[35, -7], [15, 1], [20, 14]]), tone(3), 1);
    poly(P([[-14, 1], [1, 9], [15, 1]]), tone(1), 1);
    path(P([[1, -31], [1, 1]]), K, 1);
    path(P([[-3, -26], [-13, -2]]), W, 2);
    path(P([[-30, -5], [-14, 2], [14, 2], [31, -5]]), W, 1);
  }
  function art(f, a) {
    bake("water", water);
    // 波紋
    for (let j = 0; j < 5; j++) {
      const y = 59 + j * 15.5;
      for (let k = 0; k < 5; k++) {
        const x = 27 + ((k * 27 + j * 13 + f * (j % 2 ? 2 : 1) * 27 / 48) % 102);
        arc(x, y + Math.round(Math.sin(a + k)), 7, 3, 0.35, 2.8, K, 1);
      }
    }
    const xa = Math.round(76 + Math.sin(a) * 17), xb = Math.round(80 - Math.sin(a) * 17);
    const ya = 80 + Math.round(Math.sin(a * 3) * 1.5), yb = 112 + Math.round(Math.cos(a * 3) * 1.5);
    for (const [x, y] of [[xa, ya], [xb, yb]]) {
      ell(x, y + 14, 29, 4, T(0.55), 0);
      for (let i = 0; i < 2; i++) line(x - 36 - i * 7, y + 9 + i * 6, x - 27 - i * 5, y + 9 + i * 6, K, 2);
    }
    const red = i => [T(0.62), T(0.85), H(4, 1, 1, 3), T(0.45)][i];
    const yellow = i => [W, T(0.22), T(0.1), H(4, 1, -1)][i];
    boat(xa, ya, red, Math.sin(a * 2) * 0.07);
    boat(xb, yb, yellow, Math.sin(a * 2 + 2) * 0.07);
    // 風の筋
    for (const [x0, y, o] of [[14, 30, 0], [34, 17, 16], [72, 35, 32]]) {
      const x = x0 + ((f + o) % 48) * 0.9;
      const p = bez([x, y], [x + 16, y - 3], [x + 32, y + 4], [x + 26, y - 6], 14);
      path(p, K, 2);
    }
    // ゴールの旗
    tube([[132, 56], [132, 20]], W, 2, 1);
    const fl = Math.round(Math.sin(a * 4) * 2);
    poly([[131, 21], [120, 23 + fl], [109, 21], [109, 34], [120, 36 + fl], [131, 34]], (x, y) => ((x >> 2) + ((y - 21) >> 2)) & 1 ? 1 : 2, 2);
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
return origami_paper_boat_race_mono;
},
function(){
const electric_window_exhaust_fan_mono = (() => {
  // ツイン窓用換気扇　1bit 12fps 48コマ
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

  function frame() {
    rrect(15, 34, 126, 82, 10, W, 3);
    rrect(18, 37, 120, 76, 8, T(0.14), 1);
    rrect(20, 39, 114, 72, 7, W, 0);
    line(17, 108, 138, 108, T(0.45), 3);
    for (const x of [49, 107]) {
      ell(x, 75, 28, 31, grad(44, 106, 0.95, 0.6), 3);
      arc(x, 75, 30, 33, 0.5, 2.6, T(0.5), 2);
    }
    rrect(69, 120 - 14, 18, 7, 2, T(0.3), 2);
  }
  function fan(x, y, ang) {
    for (let i = 0; i < 5; i++) {
      const t = ang + i / 5 * TAU;
      const R = turn(x, y, t);
      const p = [R(4, -4), R(13, -12), R(22, -9), R(24, 2), R(17, 7), R(5, 5)];
      poly(p, (u, v) => T(clamp(0.05 + Math.hypot(u - x, v - y) / 90 + ((u - x) + (v - y)) / 120))(u, v), 2);
      path([R(12, -9), R(21, -6), R(22, 2)], T(0.55), 1);
    }
    ell(x, y, 8, 8, ball(x, y, 8, 8, 0, 0.9), 2);
    ell(x - 2, y - 2, 2, 2, W, 0);
  }
  function art(f, a) {
    bake("frame", frame);
    const spin = f * TAU / 20 * (5 / 6);
    fan(49, 75, spin);
    fan(107, 75, spin + 0.63);
    for (const x of [49, 107]) {
      // 前面のガード
      arc(x, 75, 28, 31, 0, TAU, W, 2);
      arc(x, 75, 26, 29, 0, TAU, K, 1);
      for (let i = 0; i < 4; i++) {
        const t = i / 4 * TAU + 0.78;
        line(x + Math.cos(t) * 9, 75 + Math.sin(t) * 9, x + Math.cos(t) * 26, 75 + Math.sin(t) * 29, K, 1);
      }
    }
    // 電源ランプ
    ell(76, 46, 3, 3, f % 24 < 16 ? W : K, 1);
    spark(76, 46, f % 24 < 16 ? 1 : 0);
    // 吹き出す風
    [[32, 0], [50, 17], [68, 33], [90, 9], [108, 25], [122, 40]].forEach(([x, o], i) => {
      const p = ((f * 2 + o) % 48) / 48;
      const y = 118 + p * 14;
      const s = [];
      for (let k = 0; k <= 10; k++) s.push([x + Math.sin((k + f) * TAU / 12 + i) * 3, y + k * 1.2]);
      tube(s, W, 2, 1);
    });
    // 引きひも
    const sw = Math.round(Math.sin(a * 2) * 3);
    tube([[132, 115], [132 + sw, 134]], W, 1, 1);
    ell(132 + sw, 137, 3, 4, T(0.5), 2);
    // 風を受けるリボン
    for (const x of [49, 107]) {
      const w = Math.sin(a * 4 + x) * 4;
      tube(bez([x, 108], [x + 2, 114], [x + w, 118], [x + w * 1.5, 128], 10), T(0.55), 3, 1);
    }
    spark(28, 22, 5 * flash(f, 10, 16));
    spark(122, 24, 4 * flash(f, 32, 16));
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
return electric_window_exhaust_fan_mono;
},
function(){
const wax_pastel_scraper_comb_mono = (() => {
  // クレヨン画の模様くし　1bit 12fps 48コマ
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
  const turn = (cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  };
  // 動かない部分は一度だけ描いて再利用する

  function art(f, a) {
    const tilt = Math.sin(a) * 0.11;
    const R = turn(78, 76, tilt);
    const H2 = 49;
    const pts = [];
    // 上辺：波形
    for (let x = -H2; x <= H2; x += 2) pts.push([x, -H2 - 4 - Math.cos(x / H2 * Math.PI * 4) * 4]);
    // 右辺：ぎざぎざ
    for (let i = 0; i <= 8; i++) {
      const y = -H2 + i * H2 / 4;
      pts.push([H2, y]);
      if (i < 8) pts.push([H2 + 10, y + H2 / 8]);
    }
    // 下辺：細い歯
    for (let i = 0; i <= 16; i++) {
      const x = H2 - i * H2 / 8;
      pts.push([x, H2 + 8]);
      if (i < 16) pts.push([x - 2.5, H2 + 8], [x - 3, H2], [x - 5.5, H2]);
    }
    // 左辺：丸歯
    for (let y = H2; y >= -H2; y -= 2) pts.push([-H2 - Math.abs(Math.sin((y + H2) / (H2 * 2) * Math.PI * 5)) * 9, y]);
    const shape = pts.map(p => R(p[0], p[1]));
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const wood = (x, y) => {
      const u = (x - 78) * c + (y - 76) * s, v = (y - 76) * c - (x - 78) * s;
      const ring = v + Math.sin(u * 0.055) * 7 + Math.sin(u * 0.13 + v * 0.05) * 2.5 + 200;
      const knot = Math.hypot((u - 20) * 0.55, v - 22);
      if (knot < 3) return 1;
      if (knot < 11 && knot % 4 < 1.1) return 1;
      if (ring % 11 < 1.2) return 1;
      return T(0.1 + (ring % 11) / 30 + clamp((u + v) / 160) * 0.22)(x, y);
    };
    poly(shape.map(p => [p[0] + 4, p[1] + 5]), T(0.85), 2);
    poly(shape, wood, 3);
    // 面取り
    const bev = [R(-42, 42), R(-42, -42), R(42, -42)];
    path(bev, W, 3);
    path([R(42, -42), R(42, 42), R(-42, 42)], K, 2);
    // 吊り穴
    const h = R(-24, -26);
    ell(h[0], h[1], 9, 9, K, 1);
    ell(h[0] + 1, h[1] + 1, 6, 6, T(0.6), 0);
    arc(h[0], h[1], 11, 11, 0.2, 1.8, W, 2);
    // 歯先を走る光
    const tips = [];
    for (let x = -H2 + 2; x <= H2 - 2; x += 24) tips.push([x, -H2 - 8]);
    for (let y = -H2 + 6; y <= H2; y += 24) tips.push([H2 + 9, y]);
    for (let x = H2 - 2; x >= -H2; x -= 24) tips.push([x, H2 + 7]);
    for (let y = H2 - 9; y >= -H2; y -= 20) tips.push([-H2 - 8, y]);
    const lead = Math.floor(f * tips.length / 48);
    for (let k = 0; k < 2; k++) {
      const p = tips[(lead + k * Math.floor(tips.length / 2)) % tips.length];
      const q = R(p[0], p[1]);
      spark(q[0], q[1], 5);
    }
    const gx = -70 + (f % 48) * 3.2;
    for (let v = -38; v <= 38; v++) {
      for (let w = 0; w < 7; w++) {
        const u = gx + w - v * 0.5;
        if (u < -40 || u > 40 || (w > 2 && w < 5)) continue;
        const q = R(u, v);
        if (Math.hypot(q[0] - h[0], q[1] - h[1]) > 10) dot(q[0], q[1], W);
      }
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
return wax_pastel_scraper_comb_mono;
},
function(){
const nursery_changing_table_mono = (() => {
  // おむつ替え台　1bit 12fps 48コマ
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

  function basket(x, y, w, h) {
    poly([[x, y], [x + w, y], [x + w - 4, y + h], [x + 4, y + h]], (u, v) => {
      const row = Math.floor((v - y) / 5), col = Math.floor((u - x + (row & 1) * 3) / 6);
      if ((v - y) % 5 === 0) return 1;
      if ((u - x + (row & 1) * 3) % 6 === 0) return 1;
      return T((col + row) & 1 ? 0.45 : 0.12)(u, v);
    }, 2);
    cap(x, y, x + w, y, 3, 3, H(4, 1, 1, 2), 2);
    rrect(x + w / 2 - 7, y + 7, 14, 5, 2, K, 0);
  }
  function post(x) {
    rrect(x, 58, 8, 80, 2, barrel(x, x + 8, -0.05, 0.6), 2);
    ell(x + 4, 57, 5.5, 5.5, ball(x + 4, 57, 6, 6, 0, 0.7), 2);
    rrect(x + 1, 138, 6, 4, 1, K, 0);
  }
  function table() {
    // 奥の柵
    rrect(24, 62, 108, 6, 2, T(0.4), 2);
    for (let x = 34; x < 126; x += 11) rrect(x, 66, 4, 22, 0, T(0.3), 2);
    // 棚板と籠
    rrect(22, 127, 112, 8, 2, grad(127, 135, 0, 0.5), 2);
    basket(33, 103, 40, 23);
    basket(83, 103, 40, 23);
    // 天板
    rrect(18, 88, 120, 10, 2, W, 3);
    line(21, 94, 135, 94, T(0.5), 2);
    for (const x of [38, 78, 118]) ell(x, 93, 2, 2, K, 0);
    post(17);
    post(131);
    // マット
    rrect(28, 74, 100, 15, 7, (x, y) => {
      const row = Math.floor((y - 74) / 6), u = (x + (row & 1) * 5 + 600) % 10, v = (y - 74) % 6;
      if ((u - 4.5) ** 2 + (v - 2.5) ** 2 < 5) return 1;
      return T(y > 84 ? 0.3 : 0.04)(x, y);
    }, 3);
    line(33, 77, 122, 77, W, 1);
    // たたんだ布
    for (let i = 0; i < 3; i++) rrect(106, 68 - i * 6, 20, 6, 3, i === 1 ? T(0.4) : W, 2);
  }
  function art(f, a) {
    bake("table", table);
    const b = Math.abs(Math.sin(a * 2));
    const lift = Math.round(b * 11), squash = lift < 2 ? 2 : 0;
    ell(58, 74, 24 - lift / 2, 3, T(0.6), 0);
    // 弾むクッション
    const cy = 63 - lift + squash;
    ell(58, cy, 27 + squash * 1.5, 12 - squash, ball(58, cy, 27, 13, -0.08, 0.55), 3);
    ell(58, cy, 3, 2, K, 0);
    path(bez([37, cy - 3], [46, cy + 3], [52, cy], [56, cy], 10), T(0.6), 1);
    path(bez([60, cy], [66, cy], [72, cy + 3], [80, cy - 3], 10), T(0.6), 1);
    for (const s of [-1, 1]) ell(58 + s * (28 + squash), cy + 3, 3, 3, H(2, 1, 1), 1);
    // つり下げモビール
    tube(bez([20, 56], [14, 20], [56, 10], [78, 20], 18), W, 2, 1);
    const hang = (x, y, o, kind) => {
      const sx = Math.round(Math.sin(a * 2 + o) * 3);
      line(x, y, x + sx, y + 12, K, 1);
      const px = x + sx, py = y + 17;
      if (kind === 0) poly([[px, py - 7], [px + 2, py - 2], [px + 7, py - 2], [px + 3, py + 1], [px + 5, py + 7], [px, py + 3], [px - 5, py + 7], [px - 3, py + 1], [px - 7, py - 2], [px - 2, py - 2]], W, 2);
      else if (kind === 1) { puff([[px - 4, py + 1, 4], [px + 1, py - 2, 5], [px + 6, py + 2, 3]], T(0.12), 2); }
      else { ell(px, py, 6, 6, T(0.55), 2); ell(px + 3, py - 2, 5, 5, W, 1); }
    };
    hang(34, 25, 0, 0);
    hang(56, 17, 2, 1);
    hang(78, 20, 4, 2);
    if (b > 0.6) for (const s of [-1, 1]) line(58 + s * 34, cy - 2, 58 + s * 39, cy - 6, K, 2);
    spark(126, 34, 6 * flash(f, 8, 16));
    spark(104, 26, 4 * flash(f, 30, 16));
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
return nursery_changing_table_mono;
},
function(){
const radar_speed_gun_mono = (() => {
  // 球速スピードガン　1bit 12fps 48コマ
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

  function gun() {
    // 握り
    poly([[34, 80], [62, 80], [52, 134], [50, 139], [26, 139], [24, 133]], (x, y) => {
      if (y > 94 && y < 130 && (x + y * 2) % 7 === 0 && (x * 2 - y) % 3) return 2;
      return T(0.9 - clamp((48 - x - (y - 100) * 0.2) / 40) * 0.5)(x, y);
    }, 3);
    path([[37, 86], [28, 132]], W, 2);
    rrect(22, 133, 34, 9, 3, T(0.65), 2);
    // 本体
    poly([[18, 44], [30, 34], [74, 34], [82, 42], [82, 76], [68, 86], [28, 86], [16, 74]], (x, y) => T(clamp(0.12 + (y - 34) / 64))(x, y), 3);
    path([[21, 45], [31, 37], [73, 37]], W, 2);
    line(19, 75, 29, 83, K, 1); line(29, 83, 68, 83, K, 2);
    // 画面
    rrect(24, 44, 38, 28, 4, K, 2);
    rrect(27, 47, 32, 22, 2, T(0.1), 0);
    for (let i = 0; i < 4; i++) ell(68, 46 + i * 9, 2.5, 2.5, i === 0 ? W : K, 1);
    // 円錐の送信口
    poly([[80, 46], [104, 32], [104, 90], [80, 74]], barrelV(32, 90), 3);
    rrect(78, 43, 7, 34, 2, H(3, 0, 1), 2);
    ell(104, 61, 10, 30, T(0.35), 3);
    ell(105, 61, 6, 23, K, 1);
    ell(106, 61, 2, 8, T(0.4), 1);
    arc(104, 61, 8, 27, 2.4, 4.0, W, 2);
  }
  function barrelV(y0, y1) {
    return (x, y) => T(0.02 + 0.88 * Math.pow(clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) / 0.7), 1.4))(x, y);
  }
  function art(f, a) {
    // 引き金
    const pull = f % 24 < 8 ? 3 : 0;
    tube(bez([62, 84], [80, 90], [76, 112], [56, 108], 14), W, 3, 1);
    tube(bez([64 - pull, 85], [62 - pull, 94], [64 - pull, 100], [70 - pull, 102], 8), T(0.45), 4, 1);
    bake("gun", gun);
    // 速度バー
    for (let i = 0; i < 6; i++) {
      const h = Math.round(4 + 12 * Math.abs(Math.sin(a + i * 0.8)));
      rrect(30 + i * 5, 66 - h, 3, h, 0, K, 0);
    }
    line(29, 50, 29 + (f % 24), 50, K, 2);
    // 測定波
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      const r = 8 + p * 24;
      const cx = 108;
      arc(cx, 61, r, r * 1.5, -0.82, 0.82, K, p < 0.7 ? 6 : 4);
      arc(cx, 61, r, r * 1.5, -0.8, 0.8, W, p < 0.7 ? 2 : 1);
    }
    // 飛んでくるボール
    const bx = 134 - Math.round(Math.abs(Math.sin(a)) * 8), by = 122;
    ell(bx, by, 10, 10, ball(bx, by, 10, 10, 0, 0.7), 2);
    const R = turn(bx, by, -a * 4);
    for (const s of [-1, 1]) path(bez(R(s * 8, -5), R(s * 2, -3), R(s * 2, 3), R(s * 8, 5), 8), K, 1);
    for (let i = 0; i < 3; i++) line(bx - 30 - i * 3, by - 6 + i * 6, bx - 16, by - 6 + i * 6, K, 2);
    spark(27 + 6, 24, 4 * flash(f, 6, 14));
    spark(62, 23, 5 * flash(f, 28, 16));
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
return radar_speed_gun_mono;
},
function(){
const fresnel_lens_focus_mono = (() => {
  // 集光するフレネルレンズ　1bit 12fps 48コマ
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
  // 動かない部分は一度だけ描いて再利用する

  function art(f, a) {
    const FX = 128, FY = 84, CX = 66, CY = 74;
    // 太陽
    ell(27, 31, 11, 11, W, 3);
    ell(27, 31, 6, 6, T(0.12), 0);
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * TAU + f / 48 * TAU / 8;
      line(27 + Math.cos(t) * 15, 31 + Math.sin(t) * 15, 27 + Math.cos(t) * (i % 2 ? 19 : 22), 31 + Math.sin(t) * (i % 2 ? 19 : 22), K, 2);
    }
    // 入射する平行光
    const inY = [42, 62, 86, 106];
    inY.forEach((y, i) => {
      tube([[14, y - 8], [56, y]], W, 2, 1);
      const p = ((f * 2 + i * 7) % 24) / 24;
      ell(14 + 42 * p, y - 8 + 8 * p, 3, 3, W, 2);
    });
    // 台
    tube([[CX, 126], [CX, 133]], T(0.55), 8, 2);
    ell(CX + 2, 135, 30, 4, grad(131, 139, 0.1, 0.8), 2);
    // レンズ板
    ell(CX - 6, CY, 31, 54, T(0.75), 3);
    ell(CX, CY, 31, 54, T(0.06), 3);
    const sh = Math.floor(f / 4) % 12;
    for (let i = 1; i <= 6; i++) {
      const rx = i * 4.6, ry = i * 7.8;
      arc(CX, CY, rx, ry, 0, TAU, K, 1);
      arc(CX, CY, rx - 1.2, ry - 1.5, 0.1, 2.3, T(0.5), 2);
      arc(CX + 1, CY + 1, rx, ry, 3.3, 4.9, W, 2);
    }
    ell(CX, CY, 3, 5, T(0.4), 1);
    for (let y = 24; y < 124; y++) {
      const x = CX - 24 + Math.round((y - 74) * -0.28) + sh * 4;
      for (let w = 0; w < 4; w++) {
        const u = (x + w - CX) / 30, v = (y - CY) / 51;
        if (u * u + v * v < 0.92 && w !== 2) dot(x + w, y, W);
      }
    }
    // 焦点へ収束する光
    [[76, 25], [89, 50], [95, 74], [89, 100], [76, 123]].forEach(([x, y], i) => {
      tube([[x, y], [FX, FY]], W, 2, 1);
      const p = ((f + i * 2) % 16) / 16;
      ell(x + (FX - x) * p, y + (FY - y) * p, 2.5, 2.5, K, 0);
      dot(x + (FX - x) * p, y + (FY - y) * p, W);
    });
    // 焦点
    const s = 9 + Math.round(Math.sin(a * 4) * 3);
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * TAU + 0.39;
      line(FX + Math.cos(t) * (s - 1), FY + Math.sin(t) * (s - 1), FX + Math.cos(t) * (s + 3), FY + Math.sin(t) * (s + 3), K, 2);
    }
    ell(FX, FY, 4, 4, W, 3);
    spark(FX, FY, s);
    // 熱の煙
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      puff([[Math.round(FX + Math.sin(p * 9 + i) * 5 - p * 4), Math.round(FY - 18 - p * 36), 3 - p * 2]], W, 2);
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
return fresnel_lens_focus_mono;
},
function(){
const esophagus_swallow_tube_mono = (() => {
  // ぜん動する食道　1bit 12fps 48コマ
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
  // 周期 48 の中で at から len コマだけふくらんで消える値
  const turn = (cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  };
  // 動かない部分は一度だけ描いて再利用する

  function art(f, a) {
    const by = 30 + (f / 48) * 96;
    const bump = (y, c, s) => Math.exp(-((y - c) * (y - c)) / (s * s));
    const inner = y => 7 + 13 * bump(y, by, 13) - 5 * bump(y, by - 22, 9) - 5 * bump(y, by - 22 - 96, 9);
    const outer = y => inner(y) + 14 + 5 * bump(y, by - 22, 11) + 5 * bump(y, by - 118, 11);
    const mid = y => 78 + Math.sin(y / 34) * 5;
    const side = (fn, s, y0, y1) => {
      const p = [];
      for (let y = y0; y <= y1; y += 2) p.push([mid(y) + s * fn(y), y]);
      return p;
    };
    const top = 24, bottom = 124;
    // 胃の入り口
    poly([[mid(bottom) - outer(bottom), bottom - 1], [mid(bottom) + outer(bottom), bottom - 1], [116, 134], [110, 142], [62, 142], [38, 139], [35, 131]], ball(78, 134, 48, 16, 0.05, 0.75), 3);
    path([[50, 134], [62, 130], [68, 137], [78, 131], [88, 137], [96, 131], [106, 136]], K, 2);
    // のど
    poly([[44, 12], [112, 12], [mid(top) + outer(top), top + 2], [mid(top) - outer(top), top + 2]], ball(72, 16, 46, 18, 0.05, 0.75), 3);
    // 筋肉の壁
    poly(side(outer, -1, top, bottom).concat(side(outer, 1, top, bottom).reverse()), (x, y) => {
      const d = Math.abs(x - mid(y)) / outer(y);
      const ring = y - 5 * Math.pow((x - mid(y)) / outer(y), 2) + 400;
      if (ring % 8 < 1.2) return 1;
      return T(0.08 + d * d * 0.6 + (x > mid(y) ? 0.1 : 0))(x, y);
    }, 3);
    // 内腔
    poly(side(inner, -1, top - 8, bottom + 6).concat(side(inner, 1, top - 8, bottom + 6).reverse()), (x, y) => {
      const d = Math.abs(x - mid(y)) / inner(y);
      return T(0.95 - d * d * 0.35)(x, y);
    }, 2);
    path(side(v => inner(v) + 3, -1, top, bottom), W, 2);
    path(side(v => inner(v) + 3, 1, top, bottom), T(0.3), 1);
    // 食塊
    const bx = Math.round(mid(by)), y = Math.round(by);
    ell(bx, y, 14, 13, ball(bx, y, 14, 13, -0.05, 0.55), 2);
    for (const [dx, dy] of [[-4, 3], [3, -4], [5, 4], [-2, -5], [1, 1]]) {
      const R = turn(bx, y, a);
      const q = R(dx, dy);
      ell(q[0], q[1], 1.5, 1.5, T(0.75), 0);
    }
    // 収縮の矢印
    const ay = by - 22 < top + 2 ? by + 74 : by - 22;
    if (ay > top + 4 && ay < bottom - 4) {
      const ox = outer(ay) + 8;
      for (const s of [-1, 1]) {
        const x = mid(ay) + s * ox;
        poly([[x, Math.round(ay)], [x + s * 10, ay - 7], [x + s * 10, ay - 3], [x + s * 18, ay - 3], [x + s * 18, ay + 3], [x + s * 10, ay + 3], [x + s * 10, ay + 7]], W, 2);
      }
    }
    // 下へ送る向き
    for (let i = 0; i < 3; i++) {
      const yy = 50 + i * 26 + (f % 12);
      for (const x of [24, 132]) path([[x - 6, yy - 4], [x, yy + 2], [x + 6, yy - 4]], K, 3);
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
return esophagus_swallow_tube_mono;
},
function(){
const biohazard_autoclave_bag_mono = (() => {
  // 滅菌インジケータテープ　1bit 12fps 48コマ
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

  function roll() {
    const CX = 60, CY = 66;
    // ロールの厚み
    ell(CX + 13, CY + 9, 44, 46, H(3, 1, 1), 3);
    for (let i = 12; i > 0; i--) ell(CX + i, CY + i * 0.7, 44, 46, T(0.28 + i * 0.02), 0);
    // 表の面
    const stripes = (x, y) => {
      const s = (x + y + 400) % 17;
      if (s < 5) return T(0.45)(x, y);
      return W;
    };
    ell(CX, CY, 44, 46, stripes, 3);
    arc(CX, CY, 40, 42, 3.4, 4.6, W, 3);
    arc(CX, CY, 41, 43, 0.2, 1.4, T(0.4), 2);
    // 紙管と穴
    ell(CX, CY, 23, 24, T(0.55), 3);
    arc(CX, CY, 20, 21, 0, TAU, W, 2);
    ell(CX, CY, 15, 16, K, 1);
    for (let y = -13; y <= 13; y++) for (let x = -12; x <= 12; x++) {
      if ((x / 12.5) ** 2 + (y / 13.5) ** 2 <= 1) g[(CY + y + 2) * S + CX + x + 2] = 0;
    }
    arc(CX, CY, 27, 28, 0.6, 2.2, K, 1);
  }
  function art(f, a) {
    bake("roll", roll);
    // 引き出したテープ
    const wave = x => Math.round(Math.sin((x - 58) / 20 - a * 2) * 3 * clamp((x - 70) / 40));
    const up = [], dn = [];
    for (let x = 58; x <= 138; x += 4) { up.push([x, 100 + (x - 58) * 0.16 + wave(x)]); dn.push([x, 128 + (x - 58) * 0.14 + wave(x)]); }
    const zig = [[141, 116 + wave(138)], [137, 120 + wave(138)], [142, 125 + wave(138)], [137, 131 + wave(138)], [141, 135 + wave(138)]];
    const t = f / 48;
    const dye = clamp((t - 0.12) / 0.45) * (t > 0.9 ? clamp((1 - t) / 0.1) : 1);
    poly(up.concat(zig, dn.reverse()), (x, y) => {
      const s = (x * 1 + y * 1 - wave(x) + 400) % 17;
      if (s < 8) {
        const reach = clamp((x - 76) / 34);
        const d = 0.12 + reach * dye * 0.88;
        if (s < 1 || s >= 7) return d > 0.6 ? 1 : T(0.5)(x, y);
        return T(d)(x, y);
      }
      return T(x < 70 ? 0.3 : 0)(x, y);
    }, 3);
    path(up.slice(3, -1).map(p => [p[0], p[1] + 3]), W, 1);
    // 完了の合図
    if (t > 0.57 && t < 0.9) {
      const q = Math.round(Math.sin((t - 0.57) / 0.33 * Math.PI) * 3);
      ell(122, 76, 13 + q, 13 + q, W, 3);
      ell(122, 76, 10 + q, 10 + q, T(0.1), 1);
      tube([[116, 76], [120, 81], [129, 70]], K, 3, 0);
      for (let i = 0; i < 8; i++) {
        const r = i / 8 * TAU;
        line(122 + Math.cos(r) * (19 + q), 76 + Math.sin(r) * (19 + q), 122 + Math.cos(r) * (22 + q), 76 + Math.sin(r) * (22 + q), K, 2);
      }
    }
    // 熱
    for (let i = 0; i < 3; i++) {
      const x = 106 + i * 13;
      const p = [];
      for (let k = 0; k <= 16; k += 2) p.push([x + Math.sin(k * 0.55 - a * 4 + i) * 3, 46 - k - (i === 1 ? 6 : 0)]);
      if (t <= 0.57 || t >= 0.9) tube(p, W, 2, 1);
    }
    spark(30, 40, 6 * flash(f, 20, 16));
    spark(134, 98, 5 * flash(f, 28, 14));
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
return biohazard_autoclave_bag_mono;
}
]);
