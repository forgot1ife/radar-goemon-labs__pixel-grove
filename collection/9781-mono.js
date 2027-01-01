window.pixelBatch("9781-mono",[
function(){
const tool_map_open_mono = (() => {
  // 広げた世界地図　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const PARCH = [[14, 31], [30, 28], [44, 30], [58, 27], [78, 30], [98, 27], [114, 30], [128, 27], [143, 31], [140, 48],
    [143, 64], [141, 82], [143, 101], [140, 115], [143, 127], [128, 130], [112, 127], [98, 129], [78, 126], [58, 129],
    [44, 127], [28, 130], [13, 127], [16, 108], [13, 92], [15, 74], [13, 58], [16, 45]];
  const LANDS = [
    [[29, 44], [37, 41], [46, 43], [55, 42], [57, 47], [51, 49], [53, 54], [45, 56], [42, 61], [47, 65], [55, 68], [54, 74], [50, 78], [49, 85], [44, 93], [40, 96], [39, 87], [36, 80], [37, 72], [41, 68], [34, 63], [33, 56], [27, 51]],
    [[66, 45], [74, 40], [82, 43], [90, 39], [101, 42], [112, 40], [122, 45], [129, 50], [122, 54], [127, 61], [121, 66], [115, 61], [111, 65], [108, 72], [103, 66], [97, 62], [92, 68], [87, 61], [80, 63], [73, 60], [68, 62], [63, 56], [68, 51]],
    [[66, 70], [74, 67], [82, 70], [90, 73], [86, 79], [84, 86], [79, 89], [76, 97], [72, 95], [71, 87], [66, 82], [63, 75]],
    [[98, 83], [103, 78], [108, 80], [114, 77], [120, 83], [119, 90], [112, 92], [107, 89], [100, 90]]
  ];
  const ROUTE = [[44, 51], [55, 56], [61, 65], [58, 80], [56, 96], [62, 106], [76, 108], [88, 102], [92, 90], [94, 76], [104, 73], [112, 84]];

  function chart() {
    shape(PARCH, (x, y) => {
      const d = Math.min(x - 14, 142 - x, y - 28, 129 - y);
      if (d < 7) return 0.42 + d * 0.075 - (hash(x >> 1, y >> 1) > 0.8 ? 0.3 : 0);
      return hash(x >> 1, y >> 1) > 0.93 ? 0.7 : 1;
    }, 3);
    rr(21, 35, 115, 87, 3, 1, 2);
    rr(24, 38, 109, 81, 2, (x, y) => {
      const yy = y + Math.round(1.4 * Math.sin(x * 0.42));
      if (yy % 4 === 0) return (x + (yy >> 2) * 9) % 23 < 17 ? 0 : 0.6;
      return yy % 4 === 2 ? 0.8 : 0.62;
    }, 1);
    for (const p of LANDS) {
      shape(p, 1, 5, 1);
      shape(p, 1, 4, 2);
      shape(p, (x, y) => (hash(x, y) > 0.95 ? 0 : 1), 2, 1);
      // 海岸の右下に影
      shape(p, (x, y) => {
        const e = LANDSHADE(p, x, y);
        return e ? 0.4 : null;
      }, -1);
    }
    for (const [x, y] of [[40, 50], [47, 49], [84, 50], [92, 49], [100, 52], [96, 47], [77, 77]]) {
      shape([[x - 4, y + 4], [x, y - 3], [x + 4, y + 4]], (u, v) => (u > x ? 0.25 : 1), 1);
      pen([[x - 2, y], [x - 1, y + 1], [x, y], [x + 1, y + 1]], 1);
    }
    for (const [x, y] of [[45, 73], [43, 80], [116, 47], [110, 52], [72, 73], [107, 84], [113, 86], [72, 53]]) {
      ell(x, y, 2.3, 2.3, (u, v) => (u - x + v - y > 0 ? 0.1 : 0.7), 1);
      dot(x, y + 4, 1); dot(x, y + 3, 1);
    }
    // 帆船
    shape([[28, 108], [46, 108], [42, 113], [32, 113]], (u, v) => (v < 110 ? 1 : 0.15), 2, 2);
    shape([[28, 108], [46, 108], [42, 113], [32, 113]], (u, v) => (v < 110 ? 0.7 : 0.15), 1);
    path([[37, 108], [37, 92]], 1, 0, 1, 2);
    shape([[39, 93], [46, 100], [45, 105], [39, 105]], 1, 2);
    shape([[35, 95], [29, 105], [35, 105]], (u) => (u > 32 ? 0.6 : 1), 2);
    shape([[37, 90], [42, 92], [37, 94]], 0, 1);
    // 羅針盤
    const cx = 116, cy = 104;
    ell(cx, cy, 14, 14, 1, 2);
    ell(cx, cy, 11, 11, 1, 1);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      shape([[cx + c * 11, cy + s * 11], [cx - s * 3, cy + c * 3], [cx + s * 3, cy - c * 3]], 0.3, 1);
    }
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), L = i === 0 ? 18 : 15;
      const tip = [cx + c * L, cy + s * L];
      shape([tip, [cx - s * 4, cy + c * 4], [cx, cy]], 1, 1);
      shape([tip, [cx + s * 4, cy - c * 4], [cx, cy]], 0, 1);
    }
    ell(cx, cy, 2, 2, 1, 1);
    // 折り目
    for (const fx of [59, 99]) {
      for (let y = 31; y < 127; y++) {
        dot(fx, y, y % 5 === 0 ? 1 : 2);
        dot(fx - 1, y, 2);
        if (y % 2 === 0) dot(fx + 1, y, 1);
        if (y % 4 === 1) dot(fx + 2, y, 1);
      }
    }
    // 四隅の巻き返し
    shape([[125, 27], [143, 31], [141, 47], [130, 41]], (x, y) => 0.95 - (x - 125) * 0.022 - (y < 33 ? 0.1 : 0), 2);
    pen([[127, 29], [131, 39], [139, 44]], 2);
    shape([[13, 110], [24, 115], [29, 130], [13, 127]], (x, y) => 0.4 + (x - 13) * 0.035, 2);
    pen([[15, 113], [22, 117], [26, 127]], 2);
  }
  // 陸の右下の縁だけを判定する
  function LANDSHADE(p, x, y) {
    return !inPoly(p, x + 3, y + 3);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }

  const flat = new Uint8Array(N), ampT = new Float32Array(N);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = Math.min(1, Math.abs(x - 78) / 65), v = (y - 78) / 52;
      ampT[y * S + x] = 4.6 * u * u * u * (0.35 + 0.65 * Math.min(1, v * v));
    }
  }
  function scene(f) {
    const L = bake("chart", chart);
    stamp(L);
    // 行進する点線の航路
    let n = 0;
    const march = (f % 48) / 4;
    const dots = [];
    for (let i = 1; i < ROUTE.length; i++) {
      const a = ROUTE[i - 1], b = ROUTE[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = 0; k < len; k++, n++) {
        if ((((n - march * 1) % 6) + 6) % 6 < 3.5) dots.push([a[0] + (b[0] - a[0]) * k / len, a[1] + (b[1] - a[1]) * k / len]);
      }
    }
    for (const [r, c] of [[2.4, 2], [1, 1]]) {
      for (const [x, y] of dots) for (const [a, b] of disc(r)) dot(x + a, y + b, c);
    }
    ell(44, 51, 4.5, 4.5, 1, 2);
    ell(44, 51, 2, 2, 0, 0);
    path([[108, 80], [117, 89]], 4, 0, 2, 2);
    path([[117, 80], [108, 89]], 4, 0, 2, 2);
    // 四隅が波打つ
    flat.set(g);
    g.fill(0);
    const ph = f * TAU / 24;
    for (let y = 1; y < S - 1; y++) {
      const a = ph + (y - 78) / 52 * 1.6, left = Math.sin(a), right = Math.sin(a + 2.3);
      for (let x = 1; x < S - 1; x++) {
        const sy = y - Math.round(ampT[y * S + x] * (x < 78 ? left : right));
        if (sy > 0 && sy < S - 1) g[y * S + x] = flat[sy * S + x];
      }
    }
    twinkle(f, 6, 130, 23, 9);
    twinkle(f, 30, 24, 134, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_map_open_mono;
},
function(){
const tool_sleeping_bag_mono = (() => {
  // 丸めた寝袋　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const bendOf = y => 9 * Math.sqrt(Math.max(0, 1 - ((y - 81) / 36) ** 2));
  const body = [[46, 45]].concat(arcPts(122, 81, 18, 36, -Math.PI / 2, Math.PI / 2, 30), [[46, 117]]);
  function fabric(x, y) {
    const v = Math.max(-1, Math.min(1, (y - 81) / 36));
    const u = x - bendOf(y);
    const end = Math.max(0, (x - 122) / 18);
    let l = 0.5 - 0.62 * v + 0.45 * Math.sqrt(1 - v * v) - end * end * 0.55;
    // ふっくらした段
    const p = ((y - 45) % 18) / 18;
    l += Math.sin(p * Math.PI) * 0.22 - 0.12;
    if (u > 92) {
      // 青い側は濃いめの斜線
      const h = ((x + y) % 5 + 5) % 5;
      return l > 0.9 ? (h === 0 ? 0 : 1) : h < 2 ? (l > 0.55 ? 0.3 : 0) : l * 0.85;
    }
    return l * 1.12;
  }
  function roll() {
    // 持ち手
    const loop = [[70, 50], [75, 37], [84, 33], [97, 33], [105, 37], [110, 50]];
    path(loop, 6, 0, 2);
    path(loop, 2, (x) => (x < 92 ? 1 : 0.5), 0);
    shape(body, fabric, 3);
    // キルトの縫い目
    for (const sy of [63, 81, 99]) {
      const seam = [];
      for (let x = 50; x <= 136; x += 4) seam.push([x, sy + Math.sin((x - 46) / 90 * Math.PI) * (sy - 81) * 0.08]);
      path(seam, 2.2, 0, -1);
      pen(seam.map(q => [q[0], q[1] + 2]), 2);
      for (let x = 54; x < 132; x += 5) pen([[x, sy - 3], [x + 1, sy - 3]], x < 97 ? 1 : 2);
    }
    // しわ
    pen([[132, 58], [137, 68], [138, 80]], 1);
    pen([[133, 100], [128, 108]], 1);
    pen([[52, 54], [60, 50], [66, 50]], 2);
    pen([[84, 50], [96, 49]], 2);
    pen([[116, 50], [126, 54]], 2);
    // 黒ベルト
    for (const x0 of [61, 101]) {
      const L = [], R = [];
      for (let y = 43; y <= 119; y += 4) { L.push([x0 - 1 + bendOf(y), y]); R.push([x0 + 12 + bendOf(y), y]); }
      shape(L.concat(R.slice().reverse()), (x, y) => {
        const q = x - x0 - bendOf(y);
        if (q >= 1 && q < 2.2 && y < 96) return 1;
        return y < 54 && q > 4 ? 0.3 : 0;
      }, 2);
      for (let y = 48; y < 114; y += 7) pen([[x0 + 7 + bendOf(y), y], [x0 + 7 + bendOf(y + 2), y + 2]], 2);
      // バックル
      const bx = x0 + 9;
      rr(bx - 9, 72, 19, 18, 3, (x, y) => (x + y < bx + 78 ? 1 : 0.55), 2);
      rr(bx - 5, 76, 11, 10, 1, 0, 0);
      rr(bx - 5, 79, 13, 4, 1, (x, y) => (y < 81 ? 1 : 0.6), 1);
    }
    // 左の巻き口
    ell(46, 81, 24, 36, (x, y) => {
      const u = (x - 46) / 24, v = (y - 81) / 36, r = Math.hypot(u, v);
      const s = r * 3.5 - (Math.atan2(v, u) / TAU + 0.5);
      const ring = Math.floor(s), p = s - ring, lit = -u * 0.6 - v;
      if (r > 0.88) return lit > -0.1 ? 0.95 - (r - 0.88) * 2 : 0.3;
      if (p < 0.2) return 0;
      if (p > 0.85) return 0.25;
      if (ring % 2) return (lit > 0 ? 0.62 : 0.4) + (p < 0.4 ? 0.2 : 0);
      return lit > -0.3 ? 1 : 0.7;
    }, 3);
    ell(46, 81, 2.5, 4, 0, 1);
  }
  function scene(f) {
    const L = bake("roll", roll);
    const k = f % 24;
    const lift = [0, 2, 4, 6, 7, 7, 6, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][k];
    const sq = k >= 9 && k < 14 ? [2, 3.4, 2.6, 1.6, 0.7][k - 9] : k >= 22 ? -0.5 : 0;
    shade(84, 128, 56 - lift * 2.5, 7 - lift * 0.3);
    // 伸び縮みしながら軽く弾む
    const sx = 1 + sq * 0.012, sy = 1 - sq * 0.022;
    for (let y = 1; y < S - 1; y++) {
      const v = Math.round(120 + (y + lift - 120) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 1; x < S - 1; x++) {
        const u = Math.round(80 + (x - 80) / sx);
        if (u < 0 || u >= S) continue;
        const c = L.g[v * S + u];
        if (c) g[y * S + x] = c;
      }
    }
    if (k >= 9 && k < 14) {
      const o = (k - 9) * 2;
      path([[22 - o / 2, 120], [16 - o / 2, 117 - o / 2]], 2, 0, 1, 2);
      path([[139 + o * 0.4, 118], [143 + o * 0.4, 115 - o / 2]], 2, 0, 1, 2);
    }
    gleam((f % 24) * 9 - 30, 5, 1, 0.5, (x, y) => y > 52 - lift && y < 60 - lift && x > 70 && x < 134 && !(x > 68 && x < 84) && !(x > 108 && x < 124));
    twinkle(f, 3, 130, 30, 10);
    twinkle(f, 19, 24, 34, 8);
    twinkle(f, 34, 138, 50, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_sleeping_bag_mono;
},
function(){
const tool_axe_woodcutter_mono = (() => {
  // 薪割り斧　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const HP = [[31, 133], [66, 122], [62, 80], [102, 38]];
  const spine = [], nrm = [];
  for (let i = 0; i <= 40; i++) {
    const s = i / 40, r = 1 - s, w = [r * r * r, 3 * r * r * s, 3 * r * s * s, s * s * s];
    spine.push([0, 1].map(k => w[0] * HP[0][k] + w[1] * HP[1][k] + w[2] * HP[2][k] + w[3] * HP[3][k]));
  }
  for (let i = 0; i <= 40; i++) {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(40, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    nrm.push([(a[1] - b[1]) / l, (b[0] - a[0]) / l]);
  }
  const wid = i => (i < 3 ? 9 : i < 6 ? 9 - (i - 2) * 0.9 : i < 14 ? 6.2 : 6.6);
  const along = (i, q) => [spine[i][0] + nrm[i][0] * q, spine[i][1] + nrm[i][1] * q];
  const band = (i0, i1, q0, q1) => {
    const a = [], b = [];
    for (let i = i0; i <= i1; i++) { a.push(along(i, q0 * wid(i))); b.push(along(i, q1 * wid(i))); }
    return a.concat(b.reverse());
  };
  // 頭部の座標: u は柄の先へ、v は刃の側へ
  const AX = 0.66, AY = -0.75, BX = 0.75, BY = 0.66, CX = 100, CY = 42;
  const HEAD = [CX, CY];
  const headM = [AX, AY, BX, BY, CX, CY];
  const BLADE = [[-13, -19], [-4, -21], [11, -19], [12, -6], [15, 6], [21, 17], [28, 29], [19, 34], [6, 38], [-8, 39], [-21, 35], [-31, 27], [-21, 19], [-15, 9], [-13, -5]];
  const edgeV = u => 39 - 0.0135 * (u + 1) ** 2;

  function handle() {
    const all = band(0, 40, -1, 1);
    shape(all, 0.8, 3);
    shape(band(0, 40, -1, -0.45), 1, 0);
    shape(band(0, 40, 0.1, 0.55), 0.55, 0);
    shape(band(0, 40, 0.55, 1), 0.25, 0);
    // 木目
    for (const q of [-0.55, -0.1, 0.35]) {
      for (let i = 14; i < 38; i += 1) {
        if ((i + Math.round(q * 20)) % 9 < 6) pen([along(i, q * wid(i)), along(i + 1, q * wid(i + 1) + (i % 4 === 0 ? 0.8 : 0))], 1);
      }
    }
    // 革巻きの握り
    shape(band(5, 15, -1.15, 1.15), 0.12, 2);
    for (let i = 5; i < 14; i += 2) {
      path([along(i, -7), along(i + 2, 7)], 2.4, 1, -1);
      pen([along(i + 1, -7), along(i + 3, 7)], 1);
    }
    path([along(5, -7.5), along(5, 7.5)], 3, 0.8, 1);
    path([along(16, -7.5), along(16, 7.5)], 3, 0.8, 1);
  }
  function head() {
    view(headM, () => {
      // 柄の頭
      rr(9, -8, 10, 14, 3, (u, v) => (v < -2 ? 1 : 0.5), 2);
      pen([[13, -5], [18, -3]], 1); pen([[12, 1], [18, 2]], 1);
      shape(BLADE, (u, v) => {
        const e = edgeV(u);
        if (v > e - 4) return 1;
        if (v > e - 8) return u > -2 ? 0.8 : 0.55;
        if (v > e - 10) return 0;
        if (v < -12) return u > 0 ? 0.55 : 0.3;
        if (v < -10) return 0;
        const s = u - v * 0.28;
        if (s > 7 && s < 9.5) return 0.85;
        if (s > 4 && s < 5.2) return 0.5;
        return clamp(0.16 + u * 0.013 - v * 0.004 + (hash(u * 1.5, v * 1.5) > 0.9 ? 0.18 : 0));
      }, 3);
      pen([[11, -9], [11, 4], [15, 13], [20, 22]], 2);
      pen([[-11, -8], [-13, 8], [-19, 19], [-26, 26]], 2);
      // 鍛造の打ち跡
      for (const [u, v] of [[-5, 15], [4, 21], [-10, 24], [9, 14], [-3, 8]]) {
        pen([[u, v], [u + 1.5, v + 1.5]], 2); pen([[u + 2, v - 1], [u + 2.5, v]], 2);
      }
      ell(-1, -2, 5.5, 5.5, (u, v) => (u - v > 1 ? 1 : 0.45), 2);
      ell(-1, -2, 1.5, 1.5, 0, 0);
      pen([[-13, -15], [11, -15]], 2);
    });
  }
  function axe() { handle(); head(); }
  function scene(f) {
    const L = bake("axe", axe);
    const dy = Math.round(2.2 * Math.sin(f * TAU / 24));
    stamp(L, 0, dy);
    const k = f % 24;
    // 鉄刃を走る反射
    view([AX, AY, BX, BY, CX, CY + dy], () => {
      if (k >= 2 && k < 18) {
        const s = -30 + (k - 2) * 3.8;
        shape([[s - 2, -9], [s + 4, -9], [s + 10, 27], [s + 4, 27]], (u, v) => (v < edgeV(u) - 10 && u > -14 - Math.max(0, v - 9) && u < 12 + Math.max(0, v - 6) * 0.8 ? 1 : null), -1);
      }
    });
    if (k >= 4 && k < 18) {
      const u = -24 + (k - 4) * 3.6, v = edgeV(u) - 1;
      const x = CX + AX * u + BX * v, y = CY + AY * u + BY * v + dy;
      spark(x, y, [4, 6, 8, 9, 10, 10, 9, 10, 10, 9, 8, 7, 5, 3][k - 4]);
    }
    twinkle(f, 30, 40, 36, 10);
    twinkle(f, 40, 118, 118, 8);
    twinkle(f, 22, 62, 58, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_axe_woodcutter_mono;
},
function(){
const tool_handsaw_wood_mono = (() => {
  // 大工ののこぎり　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  // u は刃先から持ち手へ、v は歯の側へ
  const C = 0.927, W_ = 0.375, sawM = [C, -W_, W_, C, 23, 103];
  const botV = u => 8 + u * 13 / 80;
  const topV = u => -9 - u * 15 / 80;
  const GRIP = [[68, -28], [78, -31], [88, -32], [101, -29], [111, -21], [112, -11], [108, -2], [110, 6], [117, 15], [116, 24], [108, 30], [98, 31], [92, 27], [88, 21], [80, 24], [70, 23], [67, 15], [73, 6], [72, -10]];
  const HOLE = [[83, -14], [90, -17], [99, -13], [102, -7], [99, 2], [99, 9], [94, 14], [88, 12], [85, 3], [82, -6]];
  function saw() {
    view(sawM, () => {
      // 歯: 左面は明るく右面は暗い
      for (let u = 2; u < 68; u += 7.4) {
        const v = botV(u) - 1;
        shape([[u, v], [u + 7.4, v + 1.2], [u + 1.6, v + 10]], (x, y) => (x - u < 1.6 + (v + 10 - y) * 0.14 ? 1 : 0.35), 2);
      }
      const blade = [[0, -9], [4, -11], [80, -24], [82, 21], [2, 8.5], [-1, 2]];
      shape(blade, (u, v) => {
        const k = (v - topV(u)) / (botV(u) - topV(u));
        if (k < 0.1) return 0.3;
        if (k < 0.18) return 0;
        if (k < 0.34) return 1;
        let l = 0.93 - (k - 0.34) * 0.55;
        const s = (u + v * 1.3) % 34;
        if (s > 6 && s < 12) l = 1;
        else if (s > 15 && s < 17) l = 1;
        if (k > 0.86) l = 1;
        return l;
      }, 3);
      pen([[3, -5], [70, -17]], 1);
      pen([[3, 6], [70, 17]], 1);
      // 刻印の丸
      ell(52, -1, 7, 7, 1, 1);
      ell(52, -1, 5, 5, 0.55, 1);
      shape([[52, -5], [53.5, -2.5], [56, -1], [53.5, 0.5], [52, 3], [50.5, 0.5], [48, -1], [50.5, -2.5]], 1, 1);
      ell(8, -1, 2.2, 2.2, 0, 0);
      // 木の握り
      shape(GRIP, (u, v) => {
        const lit = -(u - 92) * 0.3 - v;
        const wave = v + Math.sin(u * 0.13) * 3 + Math.sin(u * 0.31) * 1.2;
        const grain = ((wave % 7) + 7) % 7;
        if (grain < 1) return 0;
        let l = lit > 14 ? 0.95 : lit > 2 ? 0.66 : lit > -14 ? 0.46 : 0.24;
        if (grain < 2) l += 0.25;
        return l;
      }, 3);
      pen([[71, -26], [80, -29], [89, -29.5], [100, -26.5], [108, -20]], 2);
      pen([[71, -24], [80, -27], [89, -27.5]], 2);
      pen([[111, 16], [111, 23], [105, 27], [98, 28]], 1);
      shape(HOLE, ERASE, 3);
      pen([[81, -7], [84, -16], [91, -20], [101, -15], [105, -7]], 2);
      for (const [u, v] of [[76, -19], [76, 14], [104, 22]]) {
        ell(u, v, 4.6, 4.6, (x, y) => (x - u + y - v < 1 ? 1 : 0.4), 2);
        path([[u - 2.4, v + 2.4], [u + 2.4, v - 2.4]], 1.5, 0, 0);
      }
    });
  }
  const toScreen = (u, v, dx, dy) => [C * u + W_ * v + 23 + dx, -W_ * u + C * v + 103 + dy];
  function scene(f) {
    const L = bake("saw", saw);
    const slide = 3.6 * Math.sin(f * TAU / 12);
    const dx = Math.round(slide * C), dy = Math.round(-slide * W_);
    stamp(L, dx, dy);
    // 銀歯に沿って走る光沢
    const k = f % 24;
    view([C, -W_, W_, C, 23 + dx, 103 + dy], () => {
      const s = k * 5 - 14;
      if (s < 76) {
        shape([[s, -28], [s + 7, -28], [s - 5, 30], [s - 12, 30]], (u, v) => (u > 1 && u < 66 && v > topV(u) + 4 && v < botV(u) - 1 ? (u - s + (v + 28) * 0.2 < 1 ? 0 : 1) : null), -1);
      }
    });
    if (k < 15) {
      const u = 4 + k * 4.6, p = toScreen(u, botV(u) + 7, dx, dy);
      spark(p[0], p[1], [3, 5, 7, 8, 9, 9, 8, 9, 9, 8, 7, 6, 5, 4, 3][k]);
    }
    // おがくず
    for (let i = 0; i < 5; i++) {
      const d = (f + i * 5) % 24;
      if (d > 16) continue;
      const x = 34 + i * 15 + Math.round(d * (i - 2) * 0.3), y = 116 - i * 5 + Math.round(d * 1.05 + d * d * 0.025);
      const r = d < 8 ? 2.4 : 1.6;
      shape([[x - r, y], [x, y - r], [x + r + 1, y], [x, y + r]], (u, v) => (i % 2 ? 1 : 0.5), 1);
    }
    twinkle(f, 8, 112, 30, 10);
    twinkle(f, 32, 36, 58, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_handsaw_wood_mono;
},
function(){
const tool_magnifying_blue_mono = (() => {
  // 青い虫眼鏡　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 61, CY = 61;
  function glass() {
    // 白い持ち手
    cap(102, 102, 124, 124, 10.5, 11, (x, y) => {
      const q = (y - x) * 0.707;
      return q < -4 ? 1 : q < 3 ? 0.92 : q < 7 ? 0.62 : 0.34;
    }, 3);
    for (const t of [111, 116, 121]) {
      path([[t - 8, t + 8], [t, t], [t + 8, t - 8]].map(p => [p[0], p[1]]), 1.6, 0, -1);
      pen([[t - 7, t + 9], [t + 9, t - 7]], 2);
    }
    // 青い石突き
    cap(125, 125, 128, 128, 11.5, 11.5, (x, y) => {
      const d = Math.hypot(x - 122, y - 122);
      return d < 3.5 ? 1 : d < 6 ? 0.5 : 0.18;
    }, 3);
    // 金具
    cap(94, 94, 102, 102, 13, 13, (x, y) => {
      const q = (y - x) * 0.707, s = (x + y) * 0.707;
      if (Math.abs(s - 137) < 1.2 || Math.abs(s - 144) < 1.2) return 0;
      return q < -7 ? 0.6 : q < -2 ? 1 : q < 5 ? 0.55 : 0.2;
    }, 3);
    // 青い枠
    ell(CX, CY, 46, 46, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / r;
      const m = (r - 40.5) / 6.5;
      if (r > 44.5) return n > 0.35 ? 0.55 : 0.08;
      if (Math.abs(m - 0.05) < 0.22 && n > 0.72) return 1;
      if (r < 36.5) return n < -0.4 ? 0.9 : 0.1;
      return clamp(0.26 + n * 0.3 - Math.abs(m) * 0.12);
    }, 3);
    ell(CX, CY, 34, 34, lensTone, 3);
  }
  function lensTone(x, y) {
    const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), d = (dx + dy) / 68;
    if (r > 31 && dx + dy < -8) return 0.45;
    if (r > 29 && dx + dy > 14) return 1;
    return clamp(0.9 - Math.max(0, d) * 0.6 - Math.max(0, r - 22) * 0.012);
  }
  function glare() {
    path(arcPts(CX, CY, 27, 27, Math.PI * 1.07, Math.PI * 1.42, 10), 5, 1, 1);
    path(arcPts(CX, CY, 27, 27, Math.PI * 0.9, Math.PI * 0.98, 4), 5, 1, 1);
    path(arcPts(CX, CY, 24, 24, Math.PI * 0.13, Math.PI * 0.36, 8), 2.4, 1, 1);
    pen([[CX - 16, CY - 8], [CX - 8, CY - 16]], 1);
  }
  function scene(f) {
    const L = bake("glass", glass);
    const dy = Math.round(2.6 * Math.sin(f * TAU / 48)), dx = Math.round(1.6 * Math.sin(f * TAU / 24));
    stamp(L, dx, dy);
    view(move(dx, dy), () => {
      // レンズを斜めに滑る光の帯
      const s = (f % 24) * 6 + 66;
      for (const [o, w] of [[0, 12], [16, 4]]) {
        const a = s + o;
        shape([[a - 10, 10], [a - 10 + w, 10], [a - 114 + w, 114], [a - 114, 114]], (x, y) => {
          if (Math.hypot(x - CX, y - CY) > 31.5) return null;
          const q = x + y - a;
          return q < -8.5 || q > w - 11.5 ? 0 : 1;
        }, -1);
      }
      glare();
    });
    twinkle(f, 4, 117, 30, 10);
    twinkle(f, 22, 30, 119, 9);
    twinkle(f, 36, 96, 18, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_magnifying_blue_mono;
},
function(){
const tool_brass_candlestick_mono = (() => {
  // 真鍮の燭台灯り　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  // 円柱状の真鍮: 縦に走る明暗の縞
  const brass = (x0, x1, dim) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    const l = u < -0.82 ? 0.45 : u < -0.66 ? 0.8 : u < -0.4 ? 1 : u < -0.2 ? 0.7 : u < 0.12 ? 0.4 : u < 0.34 ? 0.12 : u < 0.6 ? 0.45 : u < 0.76 ? 0.85 : 0.2;
    return l * (dim || 1);
  };
  const CX = 70;
  function stand() {
    // 持ち手の輪
    ell(121, 108, 19, 18, (x, y) => (x - 121) * 0.5 + (y - 108) < -8 ? 1 : (x - 121) + (y - 108) > 14 ? 0.15 : 0.5, 3);
    ell(121, 108, 9, 8.5, ERASE, 3);
    pen(arcPts(121, 108, 14.5, 13.5, Math.PI * 1.15, Math.PI * 1.75, 10), 2);
    rr(108, 96, 18, 7, 3, (x, y) => (y < 99 ? 1 : 0.4), 2);
    // 受け皿
    shape([[21, 116]].concat(arcPts(CX, 122, 49, 15, Math.PI, 0, 30), [[119, 116]]), brass(21, 119, 0.85), 3);
    ell(CX, 116, 50, 14, brass(20, 120), 3);
    ell(CX, 116, 42, 10, (x, y) => {
      const u = (x - CX) / 42, v = (y - 116) / 10;
      if (v < -0.45) return 0.18;
      const r = Math.hypot((x - CX) / 30, (y - 118) / 6.5);
      if (r > 0.9 && r < 1.1) return 0.9;
      return 0.62 - u * 0.3 + v * 0.14;
    }, 2);
    pen(arcPts(CX, 116, 47, 12, Math.PI * 0.6, Math.PI * 0.95, 14), 2);
    pen(arcPts(CX, 116, 46, 11.5, Math.PI * 1.1, Math.PI * 1.35, 10), 2);
    // ろうそく立て
    ell(CX, 114, 23, 7, brass(47, 93, 0.8), 2);
    shape([[50, 100], [90, 100], [85, 108], [86, 114], [54, 114], [55, 108]], brass(50, 90), 3);
    ell(CX, 100, 21, 5.5, brass(49, 91), 2);
    ell(CX, 99, 16, 3.5, 0.2, 1);
    pen([[56, 108], [84, 108]], 1);
    // ろう
    shape([[56, 58], [84, 58], [84, 99], [80, 101], [62, 101], [56, 99]], (x) => {
      const u = (x - CX) / 14;
      return u < -0.45 ? 1 : u < 0.15 ? 0.93 : u < 0.55 ? 0.74 : u < 0.82 ? 0.55 : 0.75;
    }, 3);
    ell(CX, 58, 14, 4.5, 1, 2);
    ell(CX, 58.5, 9, 2.4, 0.6, 1);
    // ろうだれ
    cap(60, 60, 60, 79, 3.4, 4, 1, 1);
    cap(66, 60, 66, 68, 3, 3, 1, 1);
    cap(78, 60, 78, 72, 2.6, 3.2, (x) => (x < 78 ? 1 : 0.6), 1);
    cap(60, 61, 68, 61, 3, 3, 1, 0);
    pen([[58, 68], [58, 78]], 2);
    path([[CX, 58], [CX + 1, 50]], 2.6, 0, 1);
  }
  function scene(f) {
    const ph = f * TAU / 48;
    const sway = 2.6 * Math.sin(ph * 3) + 1.1 * Math.sin(ph * 8 + 1.3);
    const tip = 17 + Math.round(2.4 * Math.sin(ph * 4 + 0.6) + 1.6 * Math.sin(ph * 7));
    // 温かい光の輪
    const glow = 0.5 + 0.5 * Math.sin(ph * 4);
    for (let ring = 0; ring < 2; ring++) {
      const R = 25 + ring * 7 + glow * 3, n = 14 + ring * 6;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n + ring * 0.2 + ph * (ring ? -1 : 1) * TAU / n / TAU * 4;
        const x = CX + Math.cos(a) * R, y = 36 + Math.sin(a) * R * 0.92;
        if (y > 52 && Math.abs(x - CX) < 22) continue;
        ell(x, y, ring ? 1 : 1.6, ring ? 1 : 1.6, ring ? 0 : 1, ring ? 0 : 1);
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.39, r0 = 20 + glow * 2, r1 = 23 + glow * 6;
      if (Math.sin(a) > 0.75) continue;
      path([[CX + Math.cos(a) * r0, 36 + Math.sin(a) * r0], [CX + Math.cos(a) * r1, 36 + Math.sin(a) * r1]], 1.6, 0, 1, 2);
    }
    stamp(bake("stand", stand));
    // 炎
    const flame = (top, base, wide) => {
      const l = [], r = [];
      for (let i = 0; i <= 14; i++) {
        const k = i / 14, y = top + (base - top) * k;
        const w = wide * (k < 0.66 ? Math.pow(k / 0.66, 0.85) : Math.sqrt(Math.max(0, 1 - ((k - 0.66) / 0.37) ** 2)));
        const x = CX + 0.6 + sway * (1 - k) ** 1.4;
        l.push([x - w, y]); r.push([x + w, y]);
      }
      return l.concat(r.reverse());
    };
    shape(flame(tip, 52, 13), (x, y) => clamp(0.5 + (y - tip) * 0.006), 3);
    shape(flame(tip + 7, 50, 9), 0.88, 0);
    shape(flame(tip + 13, 49, 6), 1, 0);
    shape(flame(tip + 27, 49, 2.6), 0.5, 0);
    path([[CX, 55], [CX + 1, 47]], 2.2, 0, 0);
    // 火の粉
    for (let i = 0; i < 3; i++) {
      const d = (f + i * 16) % 48;
      if (d > 22) continue;
      const x = [50, 92, 58][i] + Math.round(Math.sin(d * 0.4 + i) * 3), y = [42, 36, 26][i] - Math.round(d * 0.8);
      if (y > 8) ell(x, y, d < 12 ? 1.6 : 1, d < 12 ? 2 : 1, 1, 2);
    }
    twinkle(f, 20, 32, 113, 9);
    twinkle(f, 42, 111, 120, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_brass_candlestick_mono;
},
function(){
const tool_stopwatch_red_mono = (() => {
  // 赤いタイマー　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 78, CY = 87;
  function side(x, y, a) {
    // 斜めの小ボタン
    const c = Math.cos(a), s = Math.sin(a);
    cap(x + c * 40, y + s * 40, x + c * 56, y + s * 56, 5, 5, 0.3, 3);
    cap(x + c * 54, y + s * 54, x + c * 58, y + s * 58, 8, 8, (u, v) => (u - x + (v - y) < c * 110 + s * 56 - 20 ? 0.85 : 0.25), 3);
  }
  function body() {
    ell(CX, CY, 50, 50, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / r;
      if (r > 47) return n < -0.2 ? 0.4 : 0.1;
      return clamp(0.27 + n * 0.3 - Math.abs(r - 44.5) * 0.02);
    }, 3);
    path(arcPts(CX, CY, 44.5, 44.5, Math.PI * 1.08, Math.PI * 1.45, 16), 3.4, 1, -1);
    path(arcPts(CX, CY, 44.5, 44.5, Math.PI * 0.96, Math.PI * 1.01, 4), 3.4, 1, -1);
    path(arcPts(CX, CY, 46, 46, Math.PI * 0.15, Math.PI * 0.38, 10), 1.6, 1, -1);
    ell(CX, CY, 40, 40, (x, y) => ((x - CX) * 0.6 + (y - CY) * 0.8 > 0 ? 0.9 : 0.05), 2);
    ell(CX, CY, 36, 36, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      return r > 31 && dx + dy < -6 ? 0.68 : 1;
    }, 2);
    for (let i = 0; i < 60; i++) {
      const a = i * TAU / 60, s = Math.sin(a), c = -Math.cos(a);
      if (i % 5 === 0) {
        const big = i % 15 === 0;
        path([[CX + s * (big ? 26 : 29), CY + c * (big ? 26 : 29)], [CX + s * 33, CY + c * 33]], big ? 3.4 : 1.8, 0, 0);
      } else dot(CX + s * 32.5, CY + c * 32.5, 1);
    }
    ell(CX, CY + 17, 10, 10, 0.9, 1);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      dot(CX + Math.sin(a) * 7.6, CY + 17 - Math.cos(a) * 7.6, 1);
    }
  }
  function scene(f) {
    const k = (f + 2) % 24;
    const press = k < 2 ? 5 : k < 4 ? 3 : k < 5 ? 1 : 0;
    side(CX, CY, -Math.PI * 0.75);
    side(CX, CY, -Math.PI * 0.25);
    // 上の竜頭
    rr(70, 27 + press * 0.6, 16, 16, 2, (x) => (x < 74 ? 1 : x < 78 ? 0.7 : x < 82 ? 0.3 : 0.6), 3);
    view(move(0, press), () => {
      rr(63, 14, 30, 15, 5, (x, y) => (y < 17 ? 0.85 : x < 70 ? 0.6 : x < 86 ? 0.3 : 0.12), 3);
      for (let x = 69; x < 90; x += 5) { pen([[x, 19], [x, 26]], 1); pen([[x + 1, 19], [x + 1, 26]], 2); }
    });
    stamp(bake("body", body));
    // 小針
    const b = f * TAU / 12;
    path([[CX, CY + 17], [CX + Math.sin(b) * 7, CY + 17 - Math.cos(b) * 7]], 2, 0, 0);
    ell(CX, CY + 17, 2, 2, 0, 0);
    // 4コマごとにカチッと進む秒針
    const step = Math.floor(f / 4) + 1;
    const a = step * TAU / 12 + (f % 4 === 0 ? 0.09 : f % 4 === 1 ? -0.035 : 0);
    const s = Math.sin(a), c = -Math.cos(a);
    shape([[CX + s * 30, CY + c * 30], [CX - c * 3.2, CY + s * 3.2], [CX - s * 11 - c * 2, CY - c * 11 + s * 2], [CX - s * 11 + c * 2, CY - c * 11 - s * 2], [CX + c * 3.2, CY - s * 3.2]], 0, 1, 2);
    ell(CX, CY, 5.5, 5.5, 0, 1, 2);
    ell(CX, CY, 2, 2, 0.8, 0);
    // ガラスの反射
    gleam((f % 24) * 9 + 20, 6, 1, 1, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      return r < 49 && r > 41;
    });
    if (press) {
      const o = 5 - press;
      for (const d of [-1, 1]) {
        path([[CX + d * (22 + o), 20], [CX + d * (30 + o), 17]], 2.4, 0, 1, 2);
        path([[CX + d * (21 + o), 13], [CX + d * (27 + o), 8]], 2.4, 0, 1, 2);
      }
    }
    twinkle(f, 12, 126, 126, 9);
    twinkle(f, 34, 28, 128, 8);
    twinkle(f, 26, 52, 62, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_stopwatch_red_mono;
},
function(){
const tool_mail_letter_mono = (() => {
  // 赤い封蝋の手紙　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 78, CY = 78;
  const seal = [];
  for (let i = 0; i < 48; i++) {
    const a = i * TAU / 48, r = 21 + 1.8 * Math.sin(a * 3 + 1) + 1.1 * Math.sin(a * 7);
    seal.push([CX + Math.cos(a) * r, 86 + Math.sin(a) * r]);
  }
  const HEART = [];
  for (let i = 0; i < 30; i++) {
    const t = i * TAU / 30, s = Math.sin(t);
    HEART.push([CX + 16 * s * s * s * 0.56, 85.5 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.56]);
  }
  function letter() {
    rr(16, 40, 124, 80, 7, (x, y) => (hash(x, y) > 0.975 ? 0 : 1), 3);
    // 左右の折り返し
    shape([[18, 45], [70, 80], [18, 116]], (x, y) => 0.9 - Math.max(0, y - 80) * 0.004 - (x - 18) * 0.005, 1);
    shape([[138, 45], [86, 80], [138, 116]], (x, y) => 0.62 + (y - 45) * 0.002 + (x - 100) * 0.002, 1);
    // 下の折り返し
    shape([[20, 119], [68, 82], [78, 77], [88, 82], [136, 119]], (x, y) => (y > 112 ? 0.82 : x > 100 ? 0.93 : 1), 2);
    pen([[26, 116], [70, 83], [77, 80]], 1);
    pen([[60, 112], [96, 112]], 1);
    // 上ぶたの落ち影
    shape([[18, 45], [138, 45], [86, 92], [78, 95], [70, 92]], 0.45, 0);
    shape([[17, 41], [139, 41], [86, 85], [78, 89], [70, 85]], (x, y) => {
      if (y < 45) return 1;
      const e = Math.min(y - 41, (x - 17) * 0.66 - (y - 41) * 0.77, (139 - x) * 0.66 - (y - 41) * 0.77);
      if (x > 92 && e < 9) return 0.72;
      return hash(x, y) > 0.98 ? 0 : 1;
    }, 2);
    pen([[24, 45], [72, 82], [78, 84], [84, 82], [132, 45]], 1);
    // 宛名の飾り角
    pen([[24, 106], [24, 112], [30, 112]], 1);
    pen([[132, 106], [132, 112], [126, 112]], 1);
    // 封蝋
    shape(seal.map(p => [p[0] + 2, p[1] + 3]), 0.3, 0);
    cap(62, 98, 61, 103, 5, 4, 0.12, 2);
    shape(seal, (x, y) => {
      const dx = x - CX, dy = y - 86, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / (r || 1);
      return clamp(0.16 + (r > 16 ? n * 0.36 : n * 0.06));
    }, 3);
    ell(CX, 86, 15, 15, (x, y) => ((x - CX) + (y - 86) < 0 ? 0 : 0.9), 0);
    ell(CX, 86, 13, 13, (x, y) => clamp(0.2 - (x - CX + y - 86) * 0.008), 0);
    shape(HEART.map(p => [p[0] + 1.5, p[1] + 1.5]), 0, 0);
    shape(HEART, (x, y) => ((x - CX) + (y - 86) * 1.4 < 5 ? 1 : 0.65), 1);
    path(arcPts(CX, 86, 18, 18, Math.PI * 1.08, Math.PI * 1.38, 8), 2.6, 1, -1);
    dot(CX - 16, 91, 2); dot(CX - 16, 90, 2);
  }
  function scene(f) {
    const ph = f * TAU / 24;
    const bob = Math.round(4 * Math.sin(ph));
    const tilt = 0.055 * Math.sin(ph + 1.7);
    const w = 46 + bob * 2;
    shade(CX, 137, w + 3, 5);
    const k = f % 24;
    const L = bake("letter", letter);
    // 封蝋を横切る光
    const a = 120 + k * 7;
    // 列ごとの縦ずれで軽く傾ける
    for (let i = 0; i < L.i.length; i++) {
      const at = L.i[i], x = at % S, y = (at / S) | 0;
      let c = L.c[i];
      if (k < 12 && (x - CX) * (x - CX) + (y - 86) * (y - 86) < 400) {
        const q = x + y - a - 60;
        if (q >= 0 && q < 7) c = q < 1.5 ? 1 : 2;
      }
      g[at + (bob - 1 + Math.round((x - CX) * tilt)) * S] = c;
    }
    // そよ風の線
    for (let i = 0; i < 3; i++) {
      const d = (f + i * 8) % 24;
      if (d > 13) continue;
      const x = 18 + d * 4 + i * 26, y = [27, 21, 29][i] + Math.round(Math.sin(d * 0.5) * 2);
      const n = d < 3 || d > 10 ? 3 : 5;
      path([[x, y + 1], [x + 5, y - 1], [x + 11, y], [x + 16, y - 2], [x + 18, y - 5], [x + 15, y - 6]].slice(0, n + 1), 2, 0, 1, 2);
    }
    twinkle(f, 7, 92, 74 + bob, 9);
    twinkle(f, 20, 134, 26, 10);
    twinkle(f, 36, 20, 128, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_mail_letter_mono;
},
function(){
const ui_search_blue_mono = (() => {
  // 青い虫眼鏡検索　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 66, CY = 66;
  function icon() {
    // 厚みの影
    ell(CX + 3, CY + 5, 47, 47, 0, 2);
    cap(104, 106, 129, 131, 12, 12, 0, 2);
    // 持ち手
    cap(93, 93, 103, 103, 8, 8, (x, y) => ((y - x) < -4 ? 1 : (y - x) < 5 ? 0.6 : 0.25), 3);
    cap(105, 105, 128, 128, 12.5, 12.5, (x, y) => {
      const q = (y - x) * 0.707;
      return q < -7 ? 0.55 : q < -3 ? 1 : q < 2 ? 0.45 : q < 7 ? 0.2 : 0.06;
    }, 3);
    pen([[106, 101], [129, 124]], 2);
    // 丸い枠
    ell(CX, CY, 48, 48, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / r;
      if (r > 44.5) return n > 0.15 ? 1 : 0.35;
      if (r > 42.5) return 0;
      if (r < 35) return n < -0.3 ? 1 : 0.15;
      return clamp(0.4 + n * 0.34);
    }, 3);
    ell(CX, CY, 31.5, 31.5, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (r > 27 && dx + dy < -6) return 0.4;
      return clamp(0.8 - (dx + dy) / 170);
    }, 3);
  }
  function scene(f) {
    const L = bake("icon", icon);
    const dy = Math.round(2.4 * Math.sin(f * TAU / 24)), dx = -Math.round(1.2 * Math.sin(f * TAU / 24));
    stamp(L, dx, dy);
    view(move(dx, dy), () => {
      // レンズ内を走る白い光線
      const k = f % 24, s = 68 + k * 5.6;
      for (const [o, w] of [[0, 11], [17, 4]]) {
        const a = s + o;
        shape([[a - 20, 20], [a - 20 + w, 20], [a - 112 + w, 112], [a - 112, 112]], (x, y) => {
          if (Math.hypot(x - CX, y - CY) > 29.5) return null;
          const q = x + y - a;
          return q < -8.5 || q > w - 11 ? 0.2 : 1;
        }, -1);
      }
      path(arcPts(CX, CY, 24, 24, Math.PI * 1.08, Math.PI * 1.45, 10), 4.5, 1, 1);
      ell(CX - 24, CY + 7, 2.6, 2.6, 1, 1);
      // 枠の光沢
      path(arcPts(CX, CY, 39, 39, Math.PI * 1.12, Math.PI * 1.4, 10), 2.6, 1, -1);
      path(arcPts(CX, CY, 39, 39, Math.PI * 0.18, Math.PI * 0.32, 6), 1.4, 1, -1);
    });
    twinkle(f, 3, 120, 28, 11);
    twinkle(f, 21, 27, 121, 10);
    twinkle(f, 35, 135, 68, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_search_blue_mono;
},
function(){
const ui_menu_hamburger_mono = (() => {
  // 三本線メニュー　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function bar(y, lit, grow, sink, glint) {
    const x = 22 - grow, w = 106 + grow * 2, h = 23;
    // 側面の厚み
    rr(x, y + 7 - sink, w, h, 11, (u, v) => (v > y + h + 3 - sink ? 0 : 0.18), 3);
    rr(x, y, w, h, 11, (u, v) => {
      const k = (v - y) / h;
      if (k < 0.14) return lit ? 1 : 0.85;
      if (lit) return k > 0.74 ? 0.55 : k > 0.5 ? 0.82 : 1;
      return k > 0.74 ? 0.2 : k > 0.48 ? 0.36 : 0.56;
    }, 3);
    path([[x + 10, y + 5], [x + 44, y + 5]], 2.6, 1, 0);
    path([[x + 51, y + 5], [x + 57, y + 5]], 2.6, 1, 0);
    path([[x + 9, y + h - 4], [x + w - 10, y + h - 4]], 1.6, lit ? 0.3 : 0.75, 0);
    ell(x + w - 12, y + 9, 3, 3, 1, lit ? 2 : 1);
    if (glint >= 0) {
      const a = x + glint * 17 - 8;
      shape([[a + 14, y + 1], [a + 26, y + 1], [a + 12, y + h - 1], [a, y + h - 1]], (u, v) => {
        const q = u - a - 14 + (v - y - 1) * 0.65;
        return q < 1.6 || q > 10 ? 0 : 1;
      }, -1);
    }
  }
  function scene(f) {
    const k = f % 24;
    const curve = [2, 5, 7, 7, 5, 2, 0, -2, -1];
    for (let i = 2; i >= 0; i--) {
      const d = (k - i * 5 + 24) % 24;
      const lift = curve[d] || 0;
      const y = 27 + i * 38 - Math.max(0, lift) - Math.min(0, lift);
      bar(y, d < 6, lift > 2 ? 2 : lift !== 0 ? 1 : 0, Math.min(0, lift) < 0 ? 2 : 0, d < 8 ? d : -1);
    }
    // 弾んだ瞬間の光
    for (let i = 0; i < 3; i++) {
      const d = (k - i * 5 + 24) % 24;
      if (d < 7) spark(134, 24 + i * 38, [5, 7, 9, 9, 7, 5, 3][d]);
      if (d >= 1 && d < 5) {
        const y = 36 + i * 38 - 5;
        path([[17 - d, y - 7], [14 - d, y - 10]], 2.4, 0, 1, 2);
        path([[16 - d, y + 2], [13 - d, y + 2]], 2.4, 0, 1, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_menu_hamburger_mono;
}
]);
