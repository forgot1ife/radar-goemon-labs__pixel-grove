window.pixelBatch("8101-mono",[
function(){
const bg_poppy_meadow_stone_wall_mono = (() => {
  // 赤いヒナゲシが一面に揺れる丘の景　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  function bez(p0, p1, p2, p3, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const t = i / (n || 20), s = 1 - t;
      p.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
        s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return p;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  const frameShape = [[19, 15], [137, 15], [141, 18], [143, 23], [143, 134], [140, 139], [135, 141], [21, 141], [16, 139], [13, 134], [13, 23], [15, 18]];
  const hillFar = x => 66 - 13 * Math.exp(-((x - 100) * (x - 100)) / 1400) + 3 * Math.sin(x / 19);
  const hillNear = x => 78 - 9 * Math.exp(-((x - 30) * (x - 30)) / 900) + 2 * Math.sin(x / 13 + 2);

  function land() {
    poly(frameShape, (x, y) => {
      if (y < hillFar(x)) return dith(0.42 + (y - 12) / 62, x, y);
      if (y < hillNear(x)) {
        if (y - hillFar(x) < 2) return 1;
        return mod(x - y * 2, 7) < 1 && hash(x >> 1, y >> 1) > 0.35 ? 1 : dith(0.72, x, y);
      }
      if (y - hillNear(x) < 2) return 1;
      return mod(x * 2 + y, 9) < 1 && hash(x, y >> 2) > 0.5 ? 1 : dith(1.02 - (y - 78) / 170, x, y);
    }, 3);
    // 遠くの木立
    for (const [x, r] of [[104, 6], [113, 8], [122, 5]]) ell(x, hillFar(x) - 2, r, r, [0.05, 0.6], 1.5);
  }
  function cloud(x, y, s) {
    ell(x - 10 * s, y + 3 * s, 9 * s, 6 * s, "W", 1.6);
    ell(x + 10 * s, y + 3 * s, 10 * s, 6 * s, "W", 1.6);
    ell(x, y - 2 * s, 11 * s, 10 * s, "W", 1.6);
    ell(x - 5 * s, y + 4 * s, 12 * s, 5 * s, "W", 0);
    ell(x + 6 * s, y + 4 * s, 11 * s, 5 * s, "W", 0);
    path([[x - 14 * s, y + 7 * s], [x + 14 * s, y + 7 * s]], 0.6, 2);
  }
  function poppy(x, y, r, lean) {
    path([[x - lean, y + r * 2.6], [x - lean * 0.3, y + r * 1.2], [x, y]], "K", r > 5 ? 2 : 1.4);
    const petal = (dx, dy, rx, ry) => ell(x + dx, y + dy, rx, ry, "K", 1.2);
    petal(-r * 0.52, -r * 0.12, r * 0.72, r * 0.7);
    petal(r * 0.52, -r * 0.12, r * 0.72, r * 0.7);
    petal(0, r * 0.25, r, r * 0.6);
    arc(x - r * 0.52, y - r * 0.12, r * 0.45, r * 0.45, 3.2, 4.9, "W", 1.4);
    arc(x + r * 0.52, y - r * 0.12, r * 0.45, r * 0.45, 4.5, 6.1, "W", 1.4);
    arc(x, y + r * 0.15, r * 0.72, r * 0.45, 0.5, 2.6, "W", 1.2);
    ell(x, y - r * 0.08, r * 0.34, r * 0.28, "W", 0);
    ell(x, y - r * 0.08, r * 0.16, r * 0.14, "K", 0);
  }
  const flowers = [];
  for (let row = 0; row < 4; row++) {
    const y = 82 + row * 8.5 + row * row * 0.9, r = 3.4 + row * 1.55, step = 15 + row * 6.5;
    for (let x = 21 + (row % 2) * step * 0.5; x < 139 - r; x += step) {
      flowers.push([x + (hash(x | 0, row) - 0.5) * 5, y + (hash(row, x | 0) - 0.5) * 6, r]);
    }
  }
  function wall() {
    poly([[14, 119], [142, 119], [142, 134], [139, 138], [135, 140], [21, 140], [16, 138], [14, 134]], 0.12, 2);
    const rows = [[121, 129, [14, 31, 46, 68, 84, 102, 123, 143]], [131, 139, [14, 23, 42, 58, 77, 95, 113, 130, 143]]];
    for (const [top, bottom, xs] of rows) {
      for (let i = 0; i + 1 < xs.length; i++) {
        const a = xs[i] + 1, b = xs[i + 1] - 2, wob = (i % 3) - 1;
        poly([[a + 2, top], [b - 2, top + wob], [b, top + 3], [b - 1, bottom - 1], [a + 2, bottom], [a, bottom - 3], [a, top + 2]],
          (x, y) => (hash(x, y) > 0.92 ? 1 : dith(1.02 - (y - top) / (bottom - top) * 0.55 - (x - a) / (b - a) * 0.12, x, y)), 0);
        seg(a + 2, top + 1.5, b - 3, top + 1.5 + wob, "W", 1.5);
      }
    }
    // 塀の上の笠石
    poly([[13, 114], [143, 114], [143, 119], [13, 119]], (x, y) => (mod(x, 23) < 1.5 ? 1 : y < 117 ? 2 : dith(0.7, x, y)), 2);
  }
  function scene(f, t) {
    bake("land", land);
    cloud(42 + 3 * Math.sin(t * TAU), 32, 1);
    cloud(108 - 3 * Math.sin(t * TAU), 26, 0.75);
    for (const [x, y, r] of flowers) {
      const gust = Math.sin(t * TAU - x * 0.055 - y * 0.03);
      const lean = gust * (1.2 + r * 0.55);
      poppy(Math.min(135 - r, Math.max(21 + r, x + lean)), y + Math.abs(gust) * 1.2, r, lean);
    }
    // 風の筋
    for (let k = 0; k < 2; k++) {
      const u = mod(t + k * 0.5, 1), x = 20 + u * 90;
      const len = 26 * Math.sin(u * Math.PI);
      if (len > 5) path(bez([x, 49 + k * 9], [x + len * 0.3, 45 + k * 9], [x + len * 0.7, 52 + k * 9], [x + len, 47 + k * 9], 10), "W", 2, 1);
    }
    bake("wall", wall);
    twinkle(f, 48, 10, 63, 119, 4);
    twinkle(f, 48, 34, 117, 133, 3.5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_poppy_meadow_stone_wall_mono;
},
function(){
const owl_facial_feathers_mono = (() => {
  // 音を集めるフクロウの顔盤羽　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  function bez(p0, p1, p2, p3, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const t = i / (n || 20), s = 1 - t;
      p.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
        s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return p;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  function pulse(f) {
    const a = mod(f - 6, 24);
    return a < 14 ? Math.sin(a / 14 * Math.PI) : 0;
  }
  function face(s) {
    const k = 1 + 0.055 * s, cx = 78, cy = 82;
    // 耳羽
    for (const d of [-1, 1]) {
      const lift = 3 * s;
      poly([[cx + d * 22, 32], [cx + d * 40, 20], [cx + d * 57, 14 - lift], [cx + d * 55, 26], [cx + d * 60, 26], [cx + d * 55, 36], [cx + d * 58, 40], [cx + d * 48, 52]],
        (x, y) => (mod(x * d + y, 6) < 2 ? 1 : dith(0.38, x, y)), 2.5);
      path([[cx + d * 30, 32], [cx + d * 44, 23], [cx + d * 54, 17 - lift]], "W", 1.6);
      path([[cx + d * 40, 34], [cx + d * 52, 27]], "W", 1.4);
    }
    // 外側の焦げ茶の羽
    area(10, 16, 146, 148, (x, y) => {
      const dx = x - cx, dy = y - cy, a = Math.atan2(dy, dx);
      const tooth = Math.abs(mod(a * 46 / TAU, 1) - 0.5) * 2;
      const r = (55 + tooth * 4) * k;
      const d = Math.sqrt((dx) ** 2 + (dy * 1.03) ** 2);
      if (d > r) return null;
      const layer = mod(d / 7 + (Math.floor(a * 30 / TAU) % 2) * 0.5, 1);
      if (layer > 0.82) return 1;
      if (hash(x >> 1, y >> 1) > 0.93) return 2;
      return dith(0.16 + layer * 0.34 + (-dx - dy) * 0.0016, x, y);
    }, 2.5);
    // 顔盤（左右の同心円羽）
    const eyes = [[54, 76], [102, 76]];
    area(14, 24, 142, 140, (x, y) => {
      const i = x < cx ? 0 : 1, ex = eyes[i][0], ey = eyes[i][1] + 3;
      const dx = x - ex, dy = y - ey, a = Math.atan2(dy, dx), d = Math.sqrt((dx) ** 2 + (dy) ** 2);
      const R = (34 + Math.abs(mod(a * 30 / TAU, 1) - 0.5) * 3) * k;
      if (d > R) return null;
      if (d > R - 3.2) return mod(a * 60 / TAU, 1) < 0.34 ? 2 : 1;
      if (d > R - 6) return dith(0.55, x, y);
      const ring = mod(d - s * 2, 6);
      const ray = mod(a * (d > 24 ? 34 : 22) / TAU + Math.floor((d - s * 2) / 6) * 0.5, 1);
      if (d > 18 && ray < 0.2) return ring < 4.5 ? 1 : dith(0.7, x, y);
      return dith(1.04 - (d - 18) * 0.017 - (ring < 1.2 ? 0.28 : 0), x, y);
    }, 2);
  }
  function front() {
    const cx = 78;
    // 中央の羽の境目
    poly([[cx - 2, 40], [cx + 2, 40], [cx + 9, 56], [cx + 3, 66], [cx - 3, 66], [cx - 9, 56]], (x, y) => (mod(y - Math.abs(x - cx), 5) < 2 ? 1 : dith(0.45, x, y)), 1.5);
    path([[cx, 25], [cx, 48]], "W", 2, 1);
    for (const d of [-1, 1]) {
      path(bez([cx + d * 4, 56], [cx + d * 12, 40], [cx + d * 30, 40], [cx + d * 46, 52]), "K", 4);
      path(bez([cx + d * 7, 55], [cx + d * 16, 45], [cx + d * 30, 45], [cx + d * 41, 53]), "W", 2, 1);
    }
  }
  function scene(f, t) {
    const s = pulse(f), q = Math.round(s * 4);
    const cx = 78;
    bake("disc" + q, () => face(q / 4));
    bake("front", front);
    eyesAndSound(f, s);
  }
  function eyesAndSound(f, s) {
    const cx = 78;
    const eyes = [[54, 76], [102, 76]];
    // 瞳
    const blink = mod(f, 48);
    for (const [ex, ey] of eyes) {
      ell(ex, ey, 18, 18, "K", 2);
      ell(ex, ey, 15.5, 15.5, (x, y) => {
        const d = Math.sqrt((x - ex) ** 2 + (y - ey) ** 2), a = Math.atan2(y - ey, x - ex);
        if (d > 13 && mod(a * 26 / TAU, 1) < 0.4) return dith(0.45, x, y);
        return dith(1.08 - d * 0.022 - (y < ey - 8 ? 0.35 : 0), x, y);
      }, 0);
      const pr = 8.6 + 1.4 * s;
      ell(ex, ey + 0.5, pr, pr, "K", 0);
      ell(ex - 4, ey - 4, 3.4, 3.4, "W", 0);
      ell(ex + 3.5, ey + 4, 1.4, 1.4, "W", 0);
      if (blink === 40 || blink === 43) {
        poly([[ex - 17, ey - 16], [ex + 17, ey - 16], [ex + 17, ey - 3], [ex, ey + 1], [ex - 17, ey - 3]], (x, y) => dith(0.55, x, y), "in");
        arc(ex, ey - 12, 18, 13, 0.3, 2.84, "K", 2.5);
      } else if (blink === 41 || blink === 42) {
        ell(ex, ey, 17, 17, 0.6, 0);
        arc(ex, ey - 9, 16, 12, 0.3, 2.84, "K", 3.5);
      }
    }
    // くちばし
    poly([[71, 82], [78, 78], [85, 82], [84, 94], [79, 108], [77, 108], [72, 94]], (x, y) => dith(x < 78 ? 0.85 - (y - 80) / 60 : 0.3 - (y - 80) / 110, x, y), 2.5);
    path([[76, 84], [75.5, 94], [77.5, 102]], "W", 2);
    put(74, 86, "K"); put(75, 86, "K"); put(81, 86, "K"); put(82, 86, "K");
    // 胸元の羽
    for (let j = 0; j < 2; j++) {
      for (let i = -2 + j; i <= 2; i++) {
        const x = cx + i * 9 - j * 4.5, y = 120 + j * 8;
        path([[x - 4, y], [x, y + 4], [x + 4, y]], "W", 2, 1);
      }
    }
    // 集まってくる音の波
    const w = mod(f, 24) / 24;
    for (const d of [-1, 1]) {
      const r = 11 - 7 * w;
      if (w < 0.85) {
        const x = cx + d * (65 - w * 5);
        arc(x - d * r + d * 2, 86, r, r * 1.3, d > 0 ? -0.85 : Math.PI - 0.85, d > 0 ? 0.85 : Math.PI + 0.85, "W", 2.2, 1.4);
      }
    }
    twinkle(f, 48, 14, 48, 70, 4);
    twinkle(f, 48, 30, 107, 70, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return owl_facial_feathers_mono;
},
function(){
const swimming_lane_buoy_line_mono = (() => {
  // プールを仕切る赤白青の波消し浮き線　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 黒ふち付きの白い丸粒
  function bead(x, y, r) { ell(x, y, r, r, "W", 1.5); }

  const P = 48;
  const ax = 0.866, ay = -0.5; // 線の向き
  const at = (u, v) => [78 + u * ax * 0.96 - v * ay, 80 + u * ay + v * ax];
  function water(f, t) {
    const shape = [at(-64, -28), at(52, -34), at(70, -22), at(66, 26), at(-52, 36), at(-70, 22)];
    poly(shape, (x, y) => {
      const u = (x - 78) * ax + (y - 80) * ay, v = -(x - 78) * ay + (y - 80) * ax;
      const w = mod(v + 3.2 * Math.sin(u / 7 - t * TAU * 2), 11);
      if (w < 1.6 && mod(u + v * 1.7 - f * 1.5, 36) < 22) return 2;
      if (w > 6 && w < 7 && mod(u - v + f * 0.75, 18) < 7) return 1;
      return dith(0.62 - v * 0.004, x, y);
    }, 2);
  }
  function float(c, i, step) {
    const R = 19, half = 2.4;
    const paint = [
      (x, y, l) => dith(l > 0.8 ? 0.3 : 0.03, x, y),
      (x, y, l) => dith(0.8 + l * 0.35, x, y),
      (x, y, l) => (mod(x + y, 4) < 2 ? 1 : dith(0.55 + l * 0.6, x, y))
    ][mod(i, 3)];
    // 胴（円盤の厚み）
    const face = (off, fn, line) => ell(c[0] + ax * off, c[1] + ay * off, R * 0.28, R, fn, line, -Math.PI / 6);
    face(-half, paint, 2);
    area(c[0] - 24, c[1] - 24, c[0] + 24, c[1] + 24, (x, y) => {
      const uu = (x - c[0]) * ax + (y - c[1]) * ay, v = (-(x - c[0]) * ay + (y - c[1]) * ax) / R;
      if (v * v > 1) return null;
      const e = R * 0.28 * Math.sqrt(1 - v * v);
      return uu < -e - half || uu > e + half ? null : val(paint, x, y, clamp(0.55 - v * 0.6));
    }, 2);
    area(c[0] - 24, c[1] - 24, c[0] + 24, c[1] + 24, (x, y) => {
      const uu = (x - c[0]) * ax + (y - c[1]) * ay, v = -(x - c[0]) * ay + (y - c[1]) * ax;
      if (Math.abs(uu) > half + 1 || Math.abs(v) > R - 1) return null;
      const spin = mod(Math.asin(clamp(v / R * 0.5 + 0.5) * 2 - 1) * 2.6 - step / 6 * 1.55, 1.55);
      if (spin < 0.34) return mod(i, 3) === 0 ? 2 : 1;
      return null;
    }, "in");
    const fx = c[0] + ax * half, fy = c[1] + ay * half;
    face(half, paint, 1.6);
    ell(fx, fy, R * 0.16, R * 0.66, mod(i, 3) === 1 ? 0.75 : "W", 1.2, -Math.PI / 6);
    for (let k = 0; k < 6; k++) {
      const a = (k + step / 6 * (i % 2 ? 1 : -1)) * TAU / 6;
      const px = Math.cos(a) * R * 0.15, py = Math.sin(a) * R * 0.57;
      seg(fx, fy, fx + px * ax - py * ay, fy + px * ay + py * ax, "K", 1.6);
    }
    ell(fx, fy, 2, 2.6, "K", 0);
    arc(c[0] - ax * 1.5, c[1] - ay * 1.5, R * 0.28, R - 3, Math.PI * 1.15, Math.PI * 1.45, "W", 1.5);
  }
  function scene(f, t) {
    water(f, t);
    seg(...at(-70, 2), ...at(70, 2), "K", 5);
    seg(...at(-70, 1), ...at(70, 1), "W", 1.5);
    for (let i = 0; i < 7; i++) {
      // 浮きは色と回転位相ごとに一度だけ描き、波に合わせて移動する
      const step = mod(f + i, 6), tone = mod(i, 3), dir = i % 2;
      const c = at(-52.5 + i * 17.5, Math.sin(t * TAU * 2 - i * 0.85) * 3);
      bake("float" + tone + dir + step, () => float([78, 80], tone + 3 * dir, step), c[0] - 78, c[1] - 80);
    }
    // 端の固定金具
    for (const u of [-68, 66]) {
      const c = at(u, 1);
      ell(c[0], c[1], 5.5, 5.5, [0.2, 1], 2);
      ell(c[0], c[1], 2, 2, "K", 0);
    }
    // 水しぶき
    for (const [u, v, d] of [[-36, 27, 0], [-4, 25, 17], [30, 23, 33], [-20, -26, 8], [16, -28, 26]]) {
      const a = mod(f - d, 48);
      if (a < 14) {
        const h = Math.sin(a / 14 * Math.PI) * 8, c = at(u, v - (v < 0 ? h * 0.3 : -h * 0.1));
        for (const s of [-1, 1]) bead(c[0] + s * a * 0.6, c[1] - h, a < 8 ? 2 : 1.2);
        spark(c[0], c[1] - h * 0.5, 4 * Math.sin((a + 0.5) / 15 * Math.PI));
      }
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swimming_lane_buoy_line_mono;
},
function(){
const moroccan_babouche_slippers_mono = (() => {
  // 尖ったつま先の鮮やかな黄革バブーシュ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  function bez(p0, p1, p2, p3, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const t = i / (n || 20), s = 1 - t;
      p.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
        s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return p;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  function slipper(ox, oy, lift) {
    const q = (x, y) => [ox + x, oy + y - (x < 34 ? lift * (1 - x / 34) : 0)];
    const c = (a, b, d, e, n) => bez(q(a[0], a[1]), q(b[0], b[1]), q(d[0], d[1]), q(e[0], e[1]), n || 14);
    // 靴底
    const sole = [].concat(
      c([2, 16], [14, 34], [28, 50], [56, 52]),
      c([56, 52], [80, 55], [108, 50], [112, 34]),
      c([112, 34], [100, 46], [60, 50], [2, 16]));
    poly(sole, (x, y) => dith(0.16, x, y), 2.5);
    // 甲の革
    const body = [].concat(
      c([0, 9], [18, 14], [30, 2], [52, -3]),
      c([52, -3], [72, -8], [104, -2], [113, 18]),
      c([113, 18], [118, 30], [112, 36], [108, 39]),
      c([108, 39], [90, 49], [62, 50], [50, 48]),
      c([50, 48], [28, 45], [14, 30], [0, 9]));
    poly(body, (x, y) => {
      const u = x - ox, v = y - oy;
      let l = 1.08 - Math.max(0, v - 14) * 0.017 - Math.max(0, u - 80) * 0.006 - Math.max(0, 8 - v) * 0.004;
      if (hash(x, y) > 0.975) l -= 0.5;
      return dith(l, x, y);
    }, 2.5);
    // 履き口（奥の闇と折り返したかかと）
    const open = [].concat(
      c([52, 8], [62, -3], [98, -2], [108, 17]),
      c([108, 17], [96, 27], [62, 24], [52, 8]));
    poly(open, (x, y) => dith(0.04 + Math.max(0, y - oy - 10) * 0.018, x, y), 2.5);
    path(c([49, 9], [62, 29], [96, 31], [111, 19]), "K", 7);
    path(c([49, 9], [62, 29], [96, 31], [111, 19]), "W", 3);
    path(c([57, 9], [70, -1], [96, 1], [104, 14]), "W", 1.5);
    // 甲の金糸刺繍
    const stitch = (pts, gap) => {
      for (let i = 0; i < pts.length; i += gap || 2) put(pts[i][0], pts[i][1], "K"), put(pts[i][0] + 1, pts[i][1], "K");
    };
    stitch(c([12, 17], [28, 17], [40, 6], [52, 14], 26));
    stitch(c([52, 14], [62, 34], [84, 36], [106, 30], 30));
    stitch(c([20, 28], [36, 44], [70, 46], [104, 37], 40));
    path(c([10, 13], [22, 12], [32, 4], [45, 2]), "K", 1.4);
    const [mx, my] = q(37, 24);
    poly([[mx, my - 11], [mx + 9, my], [mx, my + 11], [mx - 9, my]], "W", 1.6);
    poly([[mx, my - 6], [mx + 5, my], [mx, my + 6], [mx - 5, my]], (x, y) => dith(0.4, x, y), 1.2);
    put(mx, my, "W"); put(mx - 1, my, "W"); put(mx, my - 1, "W");
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4;
      ell(mx + Math.cos(a) * 12, my + Math.sin(a) * 12, 2.2, 2.2, "K", 0);
      put(mx + Math.cos(a) * 12, my + Math.sin(a) * 12, "W");
    }
    for (let k = 0; k < 4; k++) {
      const [sx, sy] = q(62 + k * 12, 37 + Math.sin(k * 1.05) * 2);
      path([[sx - 3, sy], [sx, sy - 3], [sx + 3, sy], [sx, sy + 3], [sx - 3, sy]], "K", 1.3);
    }
    // つま先の先端と房
    const [tx, ty] = q(3, 11);
    ell(tx, ty, 3.6, 3.6, [0.1, 1], 1.5);
    path(c([8, 14], [22, 20], [30, 14], [40, 8]), "W", 2);
  }
  function scene(f, t) {
    const a = Math.sin(t * TAU * 2), b = Math.sin(t * TAU * 2 - 2.2);
    const l1 = Math.max(0, a) * 7, l2 = Math.max(0, b) * 7;
    // 床の影
    ell(96, 72, 40, 5, (x, y) => (mod(x + y * 2, 4) < 1 ? 1 : null), 0);
    ell(68, 134, 44, 6, (x, y) => (mod(x + y * 2, 4) < 1 ? 1 : null), 0);
    slipper(30, 24 - Math.round(l1 * 0.35), l1);
    slipper(13, 82 - Math.round(l2 * 0.35), l2);
    twinkle(f, 24, 4, 50, 103, 6);
    twinkle(f, 24, 16, 67, 46, 6);
    twinkle(f, 48, 30, 101, 119, 5);
    twinkle(f, 48, 40, 118, 60, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moroccan_babouche_slippers_mono;
},
function(){
const ethiopian_jebena_coffee_mono = (() => {
  // 長い首の黒い土壺から注ぐ珈琲杯　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  // 太さの変わる丸棒。l は横断面の明るさ
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  function bez(p0, p1, p2, p3, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const t = i / (n || 20), s = 1 - t;
      p.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
        s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return p;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }
  // 黒ふち付きの白い丸粒
  function bead(x, y, r) { ell(x, y, r, r, "W", 1.5); }
  // ゆらぐ湯気・煙
  function steam(x, y, h, f, P, seed, r) {
    for (let k = 0; k < 3; k++) {
      const t = mod(f / P + k / 3 + (seed || 0), 1);
      const p = [];
      for (let j = 0; j <= 6; j++) {
        const q = t * 0.75 + j * 0.042;
        p.push([x + Math.sin(q * 9 + (seed || 0) * 7 + k * 2) * (r || 4), y - q * h]);
      }
      const w = 3.6 * Math.sin(t * Math.PI);
      if (w >= 1) path(p, "W", w, 1.4);
    }
  }

  const P = 48;
  const clay = (x, y, l) => dith(l > 0.86 ? (l - 0.86) * 6 : 0.02 + Math.max(0, l - 0.5) * 0.3, x, y);
  function tray() {
    ell(63, 135, 50, 10, (x, y) => (mod(x, 5) < 1 || mod(y, 4) < 1 ? 1 : 2), 2.5);
    // 編み敷き
    ell(115, 122, 31, 11, (x, y) => {
      const r = Math.sqrt(((x - 115) / 31) ** 2 + ((y - 122) / 11) ** 2), a = Math.atan2((y - 122) * 2.8, x - 115);
      if (mod(r * 5 + 0.2, 1) < 0.25) return 1;
      return dith(mod(Math.floor(r * 5) + Math.floor(a * 14 / TAU), 2) ? 0.85 : 0.4, x, y);
    }, 2.5);
  }
  function pot(dy) {
    const y = v => v + dy;
    // 取っ手
    path(bez([98, y(26)], [132, y(4)], [152, y(34)], [134, y(50)]), "K", 9);
    path(bez([102, y(24)], [130, y(9)], [146, y(32)], [136, y(47)]), "W", 1.4);
    // 首
    cap(116, y(52), 78, y(33), 11, 6.5, clay, 2.5);
    ell(77, y(32.5), 4.5, 8, "K", 2, -1.1);
    arc(77, y(32.5), 4, 7.5, 1.9, 4.6, "W", 1.5);
    // 丸い胴
    ell(118, y(56), 27, 26, clay, 2.5);
    arc(118, y(56), 22, 21, 3.3, 4.35, "W", 4);
    arc(118, y(56), 22, 21, 4.55, 4.75, "W", 3);
    arc(118, y(56), 24, 23, 0.35, 1.35, "W", 1.3);
    // 帯の飾り
    path(bez([104, y(77)], [100, y(62)], [106, y(46)], [126, y(31)]), "W", 1.2);
    path(bez([111, y(80)], [108, y(64)], [113, y(50)], [134, y(36)]), "W", 1.2);
    for (let k = 0; k < 7; k++) {
      const u = k / 6;
      const x = 107 + u * u * 22, yy = 76 - u * 40;
      ell(x, y(yy), 1.6, 1.6, "W", 0);
    }
    path([[92, y(36)], [86, y(48)]], "W", 1.5, 1);
    path([[96, y(38)], [91, y(49)]], "W", 1.5, 1);
    arc(118, y(78), 14, 5, 0.2, 2.9, "K", 4);
  }
  function cup() {
    ell(52, 130, 33, 8.5, [0.45, 1.15], 2.5);
    ell(52, 129, 22, 4.5, 0.7, 1);
    arc(79, 103, 9, 10, -1.6, 1.8, "K", 7);
    arc(79, 103, 9, 10, -1.6, 1.8, "W", 3);
    poly([[25, 94], [79, 94], [76, 112], [69, 124], [62, 129], [42, 129], [35, 124], [28, 112]],
      (x, y) => dith(1.12 - Math.pow(Math.max(0, x - 42) / 40, 1.4) - (y > 120 ? 0.2 : 0), x, y), 2.5);
    // 青い縁模様
    path([[28, 108], [52, 111], [76, 108]], "K", 1.4);
    path([[31, 118], [52, 121], [73, 118]], "K", 1.4);
    for (let x = 33; x <= 71; x += 7.5) {
      const y = 114.5 + 1.5 * (1 - Math.pow((x - 52) / 22, 2));
      poly([[x, y - 3], [x + 2.8, y], [x, y + 3], [x - 2.8, y]], 0.2, 0);
    }
    ell(52, 94, 27, 7, "W", 2.5);
    ell(52, 95, 23, 5, "K", 0);
    ell(52, 96, 20, 3.4, 0.2, 0);
    seg(32, 101, 35, 115, "W", 2.5);
  }
  function scene(f, t) {
    bake("tray", tray);
    bake("cup", cup);
    const dy = Math.round(Math.sin(t * TAU) * 1.5);
    pot(dy);
    // 注がれる珈琲
    const stream = bez([75, 34 + dy], [60, 36 + dy], [55, 56], [54, 95], 30);
    path(stream, "W", 7.5, 1);
    path(stream, "K", 4.5);
    for (let i = 0; i < stream.length - 2; i++) {
      if (mod(i * 2.2 - f * 1.5, 12) < 3.5) seg(stream[i][0] - 0.8, stream[i][1], stream[i + 1][0] - 0.8, stream[i + 1][1], "W", 1);
    }
    // しずくの波紋
    const w = mod(f, 12) / 12;
    arc(54, 96, 5 + 13 * w, 1.4 + 2.4 * w, 0, TAU, "W", 1.2);
    for (const s of [-1, 1]) {
      const h = Math.sin(w * Math.PI) * 6;
      bead(54 + s * (4 + w * 9), 92 - h, 1.3);
    }
    steam(31, 88, 54, f, 24, 0.1, 5);
    steam(72, 86, 40, f, 24, 0.55, 3.5);
    twinkle(f, 48, 8, 105, 45 + dy, 6);
    twinkle(f, 48, 32, 38, 104, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ethiopian_jebena_coffee_mono;
},
function(){
const tin_clown_unicycle_wire_mono = (() => {
  // 糸の上を一輪車で進むブリキ道化師　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  // 太さの変わる丸棒。l は横断面の明るさ
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  const WY = 132;
  function posts() {
    for (const x of [18, 138]) {
      rect(x - 4, 121, 9, 19, (X, Y) => (mod(Y, 6) < 1.5 ? 1 : dith(X < x ? 0.95 : 0.45, X, Y)), 2);
      ell(x, 120, 6, 4.5, [0.2, 1.1], 2);
      ell(x, 140, 8, 3, 0.3, 1.5);
    }
    path([[21, WY], [135, WY]], "K", 4.4);
    for (let x = 23; x < 134; x += 2) put(x, WY - (mod(x, 6) < 3 ? 1 : 0), "W");
  }
  function wheel(cx, rot) {
    const cy = WY - 18;
    ell(cx, cy, 17, 17, "K", 1.5);
    ell(cx, cy, 13.5, 13.5, (x, y, l) => dith(0.7 + l * 0.4, x, y), 0);
    ell(cx, cy, 11, 11, "W", 0);
    for (let k = 0; k < 8; k++) {
      const a = rot + k * TAU / 8;
      seg(cx, cy, cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, "K", 1.3);
    }
    arc(cx, cy, 15.3, 15.3, 3.5, 4.5, "W", 1.6);
    ell(cx, cy, 4, 4, [0.1, 1], 1.5);
    // ペダル
    for (const s of [0, Math.PI]) {
      const x = cx + Math.cos(rot + s) * 8, y = cy + Math.sin(rot + s) * 8;
      seg(cx, cy, x, y, "K", 2.6);
      rect(x - 4, y - 1.5, 9, 4, "W", 1.6);
    }
    return cy;
  }
  function scene(f, t) {
    const dx = Math.round(Math.sin(t * TAU) * 16), cx = 78 + dx;
    const tilt = Math.sin(t * TAU * 2) * 0.13;
    bake("posts", posts);
    const rot = Math.sin(t * TAU) * 16 / 17;
    const cy = wheel(cx, rot);
    // フォークとサドル
    seg(cx - 3, cy, cx - 3, cy - 30, "K", 4.5);
    seg(cx - 3.5, cy, cx - 3.5, cy - 30, "W", 1.4);
    ell(cx, cy - 31, 12, 3.5, 0.2, 1.8);
    // 脚
    for (const [s, ph] of [[-1, 0], [1, Math.PI]]) {
      const fx = cx + Math.cos(rot + ph) * 8, fy = cy + Math.sin(rot + ph) * 8 - 3;
      const kx = cx + s * 15 + (fx - cx) * 0.3, ky = (cy - 30 + fy) / 2 - 1;
      cap(cx + s * 6, cy - 34, kx, ky, 5, 4.5, s < 0 ? (x, y) => (mod(x + y, 6) < 3 ? 1 : 2) : (x, y) => dith(0.45, x, y), 1.8);
      cap(kx, ky, fx, fy, 4.5, 3.5, s < 0 ? (x, y) => (mod(x + y, 6) < 3 ? 1 : 2) : (x, y) => dith(0.45, x, y), 1.8);
      ell(fx + s * 3, fy, 7, 3.6, "K", 1.2);
      arc(fx + s * 3, fy, 5, 2, 3.6, 4.8, "W", 1.2);
    }
    // 胴（左右で色ちがいの衣装）
    const hx = cx + Math.round(tilt * 20);
    poly([[hx - 9, cy - 60], [hx + 9, cy - 60], [cx + 13, cy - 34], [cx - 13, cy - 34]], (x, y) => {
      const left = x < (hx + cx) / 2;
      if (left) return dith(0.92, x, y);
      return dith(0.3, x, y);
    }, 2);
    seg(hx, cy - 58, cx, cy - 35, "K", 1.6);
    for (let k = 0; k < 3; k++) ell(hx - 4 + (cx - hx) * k / 3, cy - 54 + k * 7, 2.4, 2.4, "K", 0);
    for (let k = 0; k < 3; k++) ell(hx + 5 + (cx - hx) * k / 3, cy - 52 + k * 7, 2.2, 2.2, "W", 0);
    // バランス棒と腕
    const bx = hx, by = cy - 48;
    const ex = Math.cos(tilt) * 42, ey = Math.sin(tilt) * 42;
    seg(bx - ex, by - ey, bx + ex, by + ey, "K", 5);
    seg(bx - ex, by - ey - 1, bx + ex, by + ey - 1, "W", 1.8);
    for (const s of [-1, 1]) {
      ell(bx + s * ex, by + s * ey, 6, 6, (x, y, l) => dith(l * l, x, y), 2);
      put(bx + s * ex - 2, by + s * ey - 3, "W"); put(bx + s * ex - 3, by + s * ey - 2, "W");
      const gx = bx + s * ex * 0.5, gy = by + s * ey * 0.5;
      cap(hx + s * 8, cy - 56, hx + s * 17, cy - 45, 4.5, 4, s < 0 ? 0.92 : 0.35, 1.8);
      cap(hx + s * 17, cy - 45, gx, gy, 4, 3, s < 0 ? 0.92 : 0.35, 1.8);
      ell(gx, gy, 4.2, 4.2, "W", 1.8);
    }
    // えり飾り
    const ny = cy - 60;
    for (let k = -3; k <= 3; k++) ell(hx + k * 4.4, ny + 2 - Math.abs(k) * 0.3, 3.4, 4, mod(k, 2) ? 0.55 : "W", 1.6);
    // 顔
    const fx = hx + Math.round(tilt * 8), fy = cy - 73;
    for (const s of [-1, 1]) {
      for (const [a, b, r] of [[14, -3, 6], [15.5, 4, 5], [11, -9, 5]]) {
        ell(fx + s * a, fy + b, r, r, (x, y) => (hash(x >> 1, y >> 1) > 0.55 ? 2 : 1), 1.5);
      }
    }
    ell(fx, fy, 13, 12.5, (x, y, l) => dith(0.82 + l * 0.35, x, y), 2.2);
    const blink = f === 20 || f === 21 || f === 44;
    for (const s of [-1, 1]) {
      if (blink) seg(fx + s * 5 - 2, fy - 2, fx + s * 5 + 2, fy - 2, "K", 1.6);
      else {
        ell(fx + s * 5, fy - 2.5, 1.8, 2.6, "K", 0);
        put(fx + s * 5 - 1, fy - 4, "W");
      }
      seg(fx + s * 5, fy - 9, fx + s * 5, fy - 7, "K", 1.4);
      ell(fx + s * 8, fy + 3, 2.6, 1.8, (x, y) => (mod(x + y, 2) ? 1 : 2), 0);
    }
    ell(fx, fy + 2, 3.4, 3.4, "K", 1);
    put(fx - 1, fy + 1, "W"); put(fx - 2, fy + 1, "W");
    arc(fx, fy + 3, 7, 5.5, 0.45, 2.7, "K", 2);
    // とんがり帽子
    const tipx = fx + Math.round(Math.sin(t * TAU * 2 - 1) * 4), tipy = fy - 29;
    poly([[fx - 11, fy - 9], [tipx - 1, tipy], [tipx + 1, tipy], [fx + 11, fy - 9]],
      (x, y) => (mod(y * 1.0 + (x - fx) * 0.45, 9) < 4.5 ? dith(0.15, x, y) : dith(x < fx ? 1 : 0.8, x, y)), 2.2);
    path([[fx - 12, fy - 9], [fx, fy - 12], [fx + 12, fy - 9]], "K", 4);
    path([[fx - 11, fy - 9], [fx, fy - 12], [fx + 11, fy - 9]], "W", 1.6);
    ell(tipx, tipy - 1, 4.2, 4.2, "W", 1.8);
    twinkle(f, 24, 3, tipx + 1, tipy - 1, 4);
    twinkle(f, 24, 14, cx - 10, cy - 8, 4.5);
    // 進む向きの風
    const v = Math.cos(t * TAU);
    if (Math.abs(v) > 0.7) {
      const s = v > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) seg(cx + s * 24, cy - 6 + k * 7, cx + s * (31 + k % 2 * 4), cy - 6 + k * 7, "K", 1.6);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_clown_unicycle_wire_mono;
},
function(){
const stained_lighthouse_panel_mono = (() => {
  // 窓辺で光るステンドグラスの小灯台　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  const LX = 78, LY = 56;
  const rim = (() => {
    const p = [[34, 139]];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + i / 24 * Math.PI;
      p.push([78 + Math.cos(a) * 44, 66 + Math.sin(a) * 44]);
    }
    p.push([122, 139]);
    return p;
  })();
  const lead = pts => path(pts, "K", 2.6);
  function panes() {
    // 空のガラス（放射状に切り分け、色ガラスごとに濃さを変える）
    poly(rim, (x, y) => {
      const a = Math.atan2(y - LY, x - LX), sec = Math.floor((a + Math.PI) / (Math.PI / 6));
      const tone = [0.52, 0.34, 0.58, 0.3, 0.44, 0.62, 0.3, 0.56, 0.4, 0.5, 0.34, 0.6][mod(sec, 12)];
      return hash(x >> 2, y >> 2) > 0.86 ? dith(tone + 0.2, x, y) : dith(tone, x, y);
    }, 4);
    for (let k = 0; k < 12; k++) {
      const a = -Math.PI + k * Math.PI / 6 + 0.001;
      for (let r = 16; r < 62; r += 1) {
        const x = Math.round(LX + Math.cos(a) * r), y = Math.round(LY + Math.sin(a) * r);
        if ((x - 78) ** 2 + (y - 66) ** 2 < 1600 && y < 139) { put(x, y, "K"); put(x + 1, y, "K"); }
      }
    }
    // 黄金の光束
    for (const s of [-1, 1]) {
      poly([[LX + s * 8, LY - 3], [LX + s * 41, LY - 24], [LX + s * 42, LY - 4]], (x, y) => dith(1.05 - Math.abs(x - LX) * 0.004, x, y), 2.4);
      poly([[LX + s * 8, LY + 2], [LX + s * 42, LY + 6], [LX + s * 39, LY + 22]], (x, y) => dith(0.95 - Math.abs(x - LX) * 0.005, x, y), 2.4);
    }
    // 海の波ガラス
    const bands = [[104, 0.72], [117, 0.42], [130, 0.2]];
    bands.forEach(([top, tone], n) => {
      const p = [];
      for (let x = 35; x <= 121; x += 4) p.push([x, top + Math.sin(x / 9 + n * 2.4) * 4]);
      p.push([121, 138], [35, 138]);
      poly(p, (x, y) => (mod(y - Math.sin(x / 9 + n * 2.4) * 4, 6) < 1 && hash(x >> 3, y) > 0.45 ? 2 : dith(tone, x, y)), 2.4);
    });
    for (const x of [52, 98]) lead([[x, 108], [x - 5, 138]]);
    // 岩
    poly([[50, 128], [59, 112], [70, 115], [78, 108], [91, 114], [98, 111], [108, 129], [112, 137], [48, 137]], 0.55, 2.5);
    lead([[70, 115], [66, 128], [74, 136]]);
    lead([[91, 114], [88, 126], [96, 136]]);
    lead([[66, 128], [88, 126]]);
    poly([[60, 115], [69, 117], [64, 127], [55, 127]], 0.85, 1.6);
    // 灯台の塔（赤白の縞）
    const tower = [[68, 66], [88, 66], [94, 113], [62, 113]];
    poly(tower, (x, y) => {
      const u = (x - 78) / (10 + (y - 66) * 0.13);
      const red = mod(y - 66, 24) >= 12;
      return red ? dith(u > 0.3 ? 0.02 : 0.22, x, y) : dith(u > 0.3 ? 0.62 : 1, x, y);
    }, 3);
    for (const y of [78, 90, 102]) lead([[64, y], [92, y]]);
    rect(75, 80, 7, 9, 0.1, 1.8);
    rect(77, 82, 2, 5, "W", 0);
    poly([[73, 113], [73, 102], [78, 99], [83, 102], [83, 113]], 0.08, 1.8);
    // 灯室
    rect(64, 63, 29, 4, "K", 1.5);
    rect(69, 49, 19, 14, "W", 2.5);
    for (const x of [75, 82]) lead([[x, 49], [x, 62]]);
    poly([[66, 49], [78, 35], [90, 49]], (x, y) => dith(x < 76 ? 0.4 : 0.1, x, y), 2.5);
    ell(78, 34, 3, 3, "W", 2);
  }
  function frame() {
    // 黒鉛の枠と吊り鎖
    for (let i = 0; i < rim.length; i++) {
      const a = rim[i], b = rim[(i + 1) % rim.length];
      seg(a[0], a[1], b[0], b[1], "K", 9);
    }
    for (let i = 0; i < rim.length; i++) {
      const a = rim[i], b = rim[(i + 1) % rim.length];
      seg(a[0], a[1], b[0], b[1], (x, y) => dith(0.55 - (x - 78) * 0.006, x, y), 2.6);
    }
    for (const [x, y] of [[34, 139], [122, 139], [34, 66], [122, 66], [78, 22]]) {
      ell(x, y, 4.5, 4.5, [0.2, 1.1], 1.8);
    }
    for (const [x, y, v] of [[78, 18, 0], [78, 12, 1]]) {
      ell(x, y, v ? 2.4 : 5, v ? 5 : 4, "K", 0);
      ell(x, y, v ? 0.8 : 2.4, v ? 2.6 : 1.8, "W", 0);
    }
  }
  function scene(f, t) {
    bake("panes", panes);
    // 灯りの輪
    const glow = 0.5 - 0.5 * Math.cos(t * TAU * 2);
    ell(LX, 56, 4 + 3 * glow, 4 + 3 * glow, "W", 1.8);
    ell(LX, 56, 2, 2, (x, y) => dith(0.35 + 0.65 * glow, x, y), 0);
    // ガラスを走る斜めの光沢
    const c = 30 + mod(f, 48) * 6.4;
    area(36, 24, 120, 141, (x, y) => {
      const d = x + y * 0.7 - c;
      if ((d > 0 && d < 7) || (d > 11 && d < 14)) return g[y * S + x] === 1 && g[y * S + x + 1] === 2 && g[y * S + x - 1] === 2 ? 1 : mod(x + y, 2) ? 2 : g[y * S + x];
      return null;
    }, "in");
    bake("frame", frame);
    twinkle(f, 48, 4, 97, 44, 7, 12);
    twinkle(f, 48, 18, 55, 40, 6, 12);
    twinkle(f, 48, 30, 100, 75, 6, 12);
    twinkle(f, 48, 40, 50, 92, 5, 8);
    if (glow > 0.6) {
      const r = (glow - 0.6) * 24;
      spark(78, 56, r);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_lighthouse_panel_mono;
},
function(){
const raw_dioptase_emerald_ore_mono = (() => {
  // 深い翠の小結晶が輝く翠銅鉱の原石　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  function crystal(bx, by, w, h, lean, shift) {
    const k = shift || 0;
    const up = (x, y) => [bx + x + lean * y, by - y];
    const a = up(-w, 0), b = up(-w, h * 0.68), c = up(-w * 0.15, h * 0.56), d = up(-w * 0.15, -w * 0.35);
    const e = up(w, h * 0.74), fw = up(w, 0), top = up(w * 0.12, h);
    poly([a, b, c, d], (x, y) => dith(clamp(0.34 + k - (y - b[1]) / h * 0.2 + (mod(x * 2 + y, 13) < 2 ? 0.28 : 0)), x, y), 2.2);
    poly([d, c, e, fw], (x, y) => dith(clamp(0.1 + k + (mod(x - y * 2, 17) < 3 ? 0.3 : 0) - (y - e[1]) / h * 0.05), x, y), 2.2);
    poly([b, top, e, c], (x, y) => dith(clamp(0.8 + k - (x - b[0]) / (w * 5)), x, y), 2.2);
    // 稜線の白いハイライト
    path([b, c, e], "W", 1.5);
    path([c, d], "W", 1.5);
    path([[a[0] + 2, a[1] - 2], [b[0] + 2, b[1] + 2]], "W", 1.2);
    path([[b[0] + 3, b[1] - 1], [top[0], top[1] + 2]], "W", 1.2);
    if (w > 9) {
      const g1 = up(-w * 0.62, h * 0.45), g2 = up(-w * 0.62, h * 0.15);
      path([g1, g2], "W", 2);
      put(g2[0], g2[1] + 4, "W"); put(g2[0] + 1, g2[1] + 4, "W");
    }
  }
  function rockBase() {
    const outline = [[13, 122], [21, 108], [31, 103], [44, 92], [62, 97], [78, 90], [96, 97], [113, 92], [128, 104], [138, 107], [143, 121], [135, 137], [116, 145], [86, 141], [63, 146], [38, 141], [22, 137]];
    poly(outline, (x, y) => (hash(x, y) > 0.95 ? 1 : dith(0.86 - (y - 100) / 110 - (x - 78) / 420, x, y)), 3);
    // 方解石の割れ面
    const facets = [
      [[[21, 110], [34, 106], [40, 121], [22, 128]], 1],
      [[[40, 121], [58, 112], [68, 130], [48, 139]], 0.72],
      [[[68, 130], [86, 116], [99, 129], [86, 139]], 0.95],
      [[[99, 129], [116, 114], [130, 124], [117, 141]], 0.62],
      [[[116, 114], [128, 106], [140, 119], [130, 124]], 1],
      [[[58, 112], [74, 101], [86, 116], [68, 130]], 0.5],
      [[[22, 128], [40, 121], [48, 139], [30, 136]], 0.45]
    ];
    for (const [pts, tone] of facets) {
      poly(pts, (x, y) => (mod(x + y * 2, 19) < 1 ? 1 : dith(tone, x, y)), 1.3);
      seg(pts[0][0] + 2, pts[0][1] + 1, pts[1][0] - 2, pts[1][1] + 1, "W", 1.6);
    }
  }
  function cluster() {
    crystal(84, 100, 17, 80, 0.04, 0);
    crystal(56, 103, 14, 58, -0.16, 0.06);
    crystal(111, 104, 13, 58, 0.2, -0.02);
    crystal(34, 112, 10, 34, -0.34, 0.02);
    crystal(132, 115, 8, 28, 0.42, 0.06);
    crystal(72, 113, 11, 33, -0.08, 0.1);
    crystal(99, 115, 10, 30, 0.14, 0.04);
    crystal(52, 119, 7, 19, -0.22, 0);
    crystal(116, 122, 6, 17, 0.3, 0.08);
    // 根元の小粒
    for (const [x, y, s] of [[63, 119, 4], [84, 119, 5], [90, 124, 3], [42, 117, 3.5], [125, 118, 3]]) {
      poly([[x, y - s * 1.5], [x + s, y - s * 0.3], [x + s * 0.3, y + s], [x - s, y]], 0.22, 1.5);
      seg(x - s * 0.5, y - s * 0.3, x, y - s, "W", 1.4);
    }
  }
  function scene(f, t) {
    bake("rock", rockBase);
    bake("gems", cluster);
    const shine = [[79, 34, 9], [44, 59, 7], [122, 62, 7], [97, 27, 5], [66, 87, 6], [27, 87, 5.5], [140, 93, 5], [101, 93, 6]];
    shine.forEach(([x, y, r], i) => twinkle(f, 48, i * 6, x, y, r, 12));
    twinkle(f, 24, 9, 27, 120, 4);
    twinkle(f, 24, 20, 108, 134, 4);
    // 面を滑る光
    const c = 40 + mod(f * 2, 48) * 4.6;
    area(24, 18, 142, 112, (x, y) => (Math.abs(x + y - c - 30) < 3 && g[y * S + x] === 1 && mod(x + y, 2) === 0 && g[y * S + x - 2] !== 0 ? 2 : null), "in");
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_dioptase_emerald_ore_mono;
},
function(){
const swiss_schwyzerorgeli_mono = (() => {
  // 花彫刻が可愛いスイスの小型蛇腹楽器　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  // 太さの変わる丸棒。l は横断面の明るさ
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(p0, p1, p2, p3, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const t = i / (n || 20), s = 1 - t;
      p.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
        s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return p;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  function woodBox(x0, x1, y0, y1) {
    poly([[x0 + 4, y0], [x1 - 4, y0], [x1, y0 + 4], [x1, y1 - 4], [x1 - 4, y1], [x0 + 4, y1], [x0, y1 - 4], [x0, y0 + 4]], (x, y) => {
      const v = x - x0 + Math.sin(y / 9 + x / 17) * 2.5;
      if (mod(v, 7) < 1.2) return 1;
      return dith(0.62 - (x - x0) / (x1 - x0) * 0.22 - (y - y0) / (y1 - y0) * 0.18, x, y);
    }, 3);
    // 金具の縁取り
    path([[x0 + 4, y0 + 4], [x1 - 4, y0 + 4], [x1 - 4, y1 - 4], [x0 + 4, y1 - 4], [x0 + 4, y0 + 4]], "K", 3);
    path([[x0 + 4, y0 + 4], [x1 - 4, y0 + 4], [x1 - 4, y1 - 4], [x0 + 4, y1 - 4], [x0 + 4, y0 + 4]], "W", 1.2);
    for (const x of [x0 + 4, x1 - 4]) for (const y of [y0 + 4, y1 - 4]) ell(x, y, 2.6, 2.6, "W", 1.5);
  }
  function edelweiss(cx, cy, r) {
    for (let k = 0; k < 9; k++) {
      const a = k * TAU / 9 - Math.PI / 2, len = r * (k % 2 ? 0.78 : 1);
      cap(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, r * 0.24, 0.8, "W", 1.6);
      seg(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3, cx + Math.cos(a) * len * 0.68, cy + Math.sin(a) * len * 0.68, 0.5, 1);
    }
    ell(cx, cy, r * 0.34, r * 0.34, "W", 1.5);
    for (const [a, b] of [[0, 0], [-2, -1], [2, -1], [-1, 2], [2, 2]]) ell(cx + a * r / 11, cy + b * r / 11, 1.1, 1.1, "K", 0);
  }
  function leftEnd() {
    woodBox(13, 48, 50, 140);
    edelweiss(29.5, 86, 17);
    // 葉
    for (const s of [-1, 1]) {
      ell(29.5 + s * 9, 113, 8, 3.8, "W", 1.5, s * -0.5);
      seg(29.5 + s * 4, 115, 29.5 + s * 14, 111, "K", 1);
    }
    path(bez([29, 104], [29, 110], [31, 120], [29, 130]), "W", 1.6, 1);
    // 肩ひも
    path(bez([19, 49], [15, 34], [30, 30], [40, 49]), "K", 7);
    path(bez([19, 49], [15, 34], [30, 30], [40, 49]), 0.4, 3);
  }
  function rightEnd() {
    woodBox(40, 73, 50, 140);
    // 小さな丸ボタン
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 7; row++) {
        const x = 49 + col * 9, y = 64 + row * 10.4 + (col % 2) * 4;
        if (y > 132) continue;
        ell(x, y, 3.3, 3.3, "K", 0);
        ell(x - 0.3, y - 0.3, 2.2, 2.2, "W", 0);
        put(x + 1, y + 1, "K");
      }
    }
  }
  function note(x, y, s) {
    ell(x - 4 * s, y + 8 * s, 4 * s, 3 * s, "K", 0, -0.4);
    seg(x - 0.8 * s, y + 8 * s, x - 0.8 * s, y - 7 * s, "K", 2);
    path(bez([x, y - 7 * s], [x + 3 * s, y - 2 * s], [x + 8 * s, y - 3 * s], [x + 6 * s, y + 3 * s], 8), "K", 2.4);
  }
  function scene(f, t) {
    const e = Math.sin(t * TAU * 2);
    const x1 = Math.round(105 + e * 8);
    const skew = Math.cos(t * TAU * 2) * 2;
    const x0 = 47;
    // じゃばら
    const folds = 7, w = (x1 - x0) / folds;
    for (let i = 0; i < folds; i++) {
      const a = x0 + i * w, m = a + w / 2, b = a + w;
      const dy = skew * i / folds;
      poly([[a, 58 + dy], [m, 52 + dy], [m, 138 + dy], [a, 132 + dy]], (x, y) => {
        if (mod(y - dy - 58, 37) < 6) return mod(x + y, 4) < 2 ? 1 : 2;
        return dith(0.96, x, y);
      }, 1.8);
      poly([[m, 52 + dy], [b, 58 + dy], [b, 132 + dy], [m, 138 + dy]], (x, y) => dith(mod(y - dy - 58, 37) < 6 ? 0.55 : 0.14, x, y), 1.8);
      poly([[a + 1, 57 + dy], [m, 51 + dy], [b - 1, 57 + dy], [m, 62 + dy]], 0.75, 1.3);
    }
    bake("left", leftEnd);
    bake("right", rightEnd, x1 - 41, skew);
    // 押されているボタン
    const press = Math.floor(f / 4);
    const col = press % 3, row = (press * 3) % 6;
    const px = 49 + col * 9 + x1 - 41, py = 64 + row * 10.4 + (col % 2) * 4 + Math.round(skew);
    ell(px, py, 3.8, 3.8, "K", 1);
    put(px - 1, py - 1, "W");
    // 弾み出る音符
    for (let i = 0; i < 3; i++) {
      const u = mod(f / 48 * 2 + i / 3, 1);
      const x = 57 + i * 22 + Math.sin(u * 7 + i) * 4, y = 39 - u * 19;
      const s = u < 0.15 ? u / 0.15 : u > 0.85 ? (1 - u) / 0.15 : 1;
      if (s > 0.35) {
        ell(x - 4 * s, y + 8 * s, 4.8 * s, 3.8 * s, "W", 0);
        note(x, y, s);
      }
    }
    twinkle(f, 24, 5, 38, 72, 5);
    twinkle(f, 24, 17, x1 + 27, 58, 4.5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swiss_schwyzerorgeli_mono;
},
function(){
const web_color_pipette_pick_mono = (() => {
  // 色を吸い上げて丸輪に示すスポイトUI　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  // 太さの変わる丸棒。l は横断面の明るさ
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  // 1bitの「色」は6種類の模様で表す
  const swatch = [
    (x, y) => (mod(x, 6) < 3 && mod(y, 6) < 3 ? 2 : 1),
    (x, y) => (mod(x + y, 7) < 3 ? 1 : 2),
    (x, y) => (mod(x, 6) < 2 && mod(y, 6) < 2 ? 1 : 2),
    (x, y) => (mod(y + Math.round(Math.sin(x / 3) * 2), 7) < 3 ? 1 : 2),
    (x, y) => ((Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? 1 : 2),
    (x, y) => (mod(x - y, 5) < 1 || mod(x + y, 5) < 1 ? 1 : dith(0.6, x, y))
  ];
  const WX = 70, WY = 126, AIM = -0.4;
  // 虹色のドット（6色を模様で分けた丸）。選んだ色が先端の下へ回ってくる
  function wheel(turn) {
    ell(WX, WY, 20, 20, (x, y) => swatch[mod(Math.floor((Math.atan2(y - WY, x - WX) - AIM + Math.PI / 6 - turn) / (TAU / 6)), 6)](x, y), 3);
    for (let k = 0; k < 6; k++) {
      const a = AIM + turn - Math.PI / 6 + k * TAU / 6;
      seg(WX, WY, WX + Math.cos(a) * 20, WY + Math.sin(a) * 20, "K", 4);
      seg(WX, WY, WX + Math.cos(a) * 19, WY + Math.sin(a) * 19, "W", 1.4);
    }
    ell(WX, WY, 4.5, 4.5, "W", 2);
    arc(WX, WY, 18, 18, 3.4, 4.4, "W", 2);
  }
  function ring() {
    ell(58, 53, 41, 41, (x, y, l) => dith(0.72 + l * 0.4, x, y), 3);
    ell(58, 53, 35, 35, "W", 0);
    ell(58, 53, 31, 31, "K", 0);
    arc(58, 53, 38, 38, 3.45, 4.55, "W", 2.4);
    arc(58, 53, 38, 38, 0.4, 1.2, "K", 1.2);
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24;
      put(58 + Math.cos(a) * 33, 53 + Math.sin(a) * 33, "K");
    }
  }
  function pipette(x, y, fill, sel) {
    // 先端(x, y)から右上へ伸びる
    const ux = 0.56, uy = -0.83;
    const q = (d, w) => [x + ux * d - uy * w, y + uy * d + ux * w];
    poly([q(0, 0), q(10, -2.4), q(16, -6), q(48, -6), q(48, 6), q(16, 6), q(10, 2.4)], (X, Y) => {
      const w = -(X - x) * uy + (Y - y) * ux, d = (X - x) * ux + (Y - y) * uy;
      if (d < fill && Math.abs(w) < 4) return swatch[sel](X, Y);
      if (w < -2.5) return 2;
      return dith(w > 3 ? 0.55 : 0.96, X, Y);
    }, 2.6);
    path([q(19, -3), q(44, -3)], "W", 1.4);
    for (let d = 22; d < 44; d += 6) path([q(d, 6), q(d, 2)], "K", 1.3);
    poly([q(46, -11), q(53, -11), q(53, 11), q(46, 11)], (X, Y) => dith(0.35, X, Y), 2.5);
    path([q(48, -9), q(48, 8)], "W", 1.3);
    const c = q(65, 0);
    cap(q(53, 0)[0], q(53, 0)[1], c[0], c[1], 6, 10.5, (X, Y, l) => dith(l * l * 0.9, X, Y), 2.6);
    arc(c[0], c[1], 6.5, 6.5, 3.2, 4.5, "W", 2.2);
  }
  function scene(f, t) {
    const phase = f % 8, sel = Math.floor(f / 8), prev = (sel + 5) % 6;
    bake("ring", ring);
    // プレビュー輪の中身は新しい模様が中心から広がる
    const grow = phase < 3 ? 0 : Math.min(1, (phase - 2) / 3);
    ell(58, 53, 28, 28, swatch[prev], 0);
    if (grow > 0) {
      ell(58, 53, 28 * grow, 28 * grow, swatch[sel], 0);
      if (grow < 1) arc(58, 53, 28 * grow, 28 * grow, 0, TAU, "W", 2.6, 1);
    }
    arc(58, 53, 24, 24, 3.5, 4.4, "W", 3, 1);
    ell(71, 69, 2.4, 2.4, "W", 1.2);
    // 虹色のドットは一段ずつ回る
    const step = phase < 3 ? (phase + 1) / 3 : 1;
    wheel(-(prev + (sel === prev ? 0 : step)) * TAU / 6);
    // スポイトが軽く上下して先で触れる
    const hop = [6, 9, 5, 0, 0, 0, 2, 4][phase];
    const tipx = 89 + Math.round(hop * 0.55), tipy = 118 - Math.round(hop * 0.83);
    pipette(tipx, tipy, phase < 3 ? 0 : (phase - 2) * 7, sel);
    if (phase >= 3 && phase <= 5) {
      const r = 4 + (phase - 3) * 3;
      arc(89, 119, r, r * 0.6, 0, TAU, "W", 1.6, 1);
    }
    if (phase >= 5) spark(100, 24, phase === 6 ? 6 : phase === 5 ? 5 : 3);
    twinkle(f, 24, 12, 122, 60, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return web_color_pipette_pick_mono;
}
]);
