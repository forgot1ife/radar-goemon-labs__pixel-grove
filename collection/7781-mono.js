window.pixelBatch("7781-mono",[
function(){
const food_khao_soi_noodle_mono = (() => {
  // パリパリ揚げ麺が山盛りの黄金カオソーイ麺　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  function bowl() {
    ell(78, 135, 27, 7, den(0.4), 2);
    const p = bez([14, 90], [20, 122], [46, 138], [78, 138], 20).concat(bez([78, 138], [110, 138], [136, 122], [142, 90], 20).slice(1));
    poly(p, tube(14, 0, 142, 0, 0, 0.6), 2);
    path(bez([20, 107], [48, 130], [108, 130], [136, 107]), K, 2);
    path(bez([25, 116], [52, 136], [104, 136], [131, 116]), K, 1);
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9, x = 24 + u * 108, y = 108 + Math.sin(u * Math.PI) * 17;
      ell(x, y, 3, 3, K, 0); put(Math.round(x), Math.round(y), W);
    }
    ell(78, 90, 64, 23, den(0.85), 2);
    arc(78, 90, 61, 21, 0, TAU, W, 1);
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI + 0.02;
      ell(78 + Math.cos(a) * 59.5, 90 + Math.sin(a) * 19.5, 1.3, 1.3, W, 0);
    }
    ell(78, 90, 54, 16, (x, y) => {
      const s = Math.sin(x * 0.13 + 3 * Math.sin(y * 0.2));
      return s > 0.82 ? W : bay(x, y) < 0.42 ? K : W;
    }, 2);
  }
  function strand(p, tone) {
    path(p, K, 6);
    path(p, tone, 3);
  }
  function topping() {
    for (let i = 0; i < 54; i++) {
      const t = i / 54, spread = 40 * (1 - t * 0.7);
      const cx = 74 + (hash(i, 3) - 0.5) * spread * 1.6, cy = 87 - t * 48 + (hash(i, 5) - 0.5) * 6;
      const a = (hash(i, 9) - 0.5) * 2.2, len = 12 + hash(i, 11) * 9;
      const dx = Math.cos(a) * len, dy = Math.sin(a) * len * 0.6, bend = (hash(i, 13) - 0.5) * 16;
      strand(bez([cx - dx, cy - dy], [cx - dx * 0.3, cy - bend], [cx + dx * 0.3, cy + bend], [cx + dx, cy + dy], 12), i % 4 === 1 ? den(0.3) : W);
    }
    for (const [x, y, r, a0] of [[58, 70, 11, 3.0], [72, 82, 10, 2.7], [92, 66, 8, 3.4]]) {
      arc(x, y, r, r * 0.7, a0, a0 + 3.4, K, 7);
      arc(x, y, r, r * 0.7, a0, a0 + 3.4, den(0.62), 4);
      arc(x, y, r, r * 0.7, a0 + 0.3, a0 + 3, W, 1);
    }
    const rind = [], flesh = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + i / 16 * Math.PI;
      rind.push([116 + Math.cos(a) * 22, 85 + Math.sin(a) * 23 + Math.cos(a) * 6]);
      flesh.push([116 + Math.cos(a) * 17, 82 + Math.sin(a) * 17 + Math.cos(a) * 5]);
    }
    poly(rind, den(0.55), 2);
    poly(flesh, den(0.14), 1);
    for (let i = 2; i <= 14; i += 3) line(116, 81, flesh[i][0], flesh[i][1] + 1, W, 2);
    for (let i = 3; i <= 13; i += 5) line(116 + (flesh[i][0] - 116) * 0.5, 82 + (flesh[i][1] - 82) * 0.6, 116 + (flesh[i][0] - 116) * 0.72, 82 + (flesh[i][1] - 82) * 0.8, K, 1);
    for (const [x, y] of [[40, 90], [99, 93], [86, 97], [50, 96]]) {
      poly([[x, y], [x + 5, y - 4], [x + 11, y - 1], [x + 7, y + 2]], K, 1);
      line(x + 3, y - 1, x + 7, y - 2, W, 1);
    }
  }
  function scene(f) {
    bake("bowl", bowl);
    bake("topping", topping);
    path([[30, 96], [40, 101], [54, 103]], W, 1);
    steam(38, 62, 40, f, 0.4);
    steam(79, 28, 17, f, 2.2);
    steam(116, 56, 36, f, 4.1);
    twinkle(f, 6, 70, 56, 6);
    twinkle(f, 28, 96, 72, 5);
    twinkle(f, 18, 27, 115, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_khao_soi_noodle_mono;
},
function(){
const outdoor_pingpong_stone_mono = (() => {
  // 鉄網ネットが付いた公園の石製卓球台　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  function table() {
    poly([[14, 128], [142, 128], [136, 142], [20, 142]], stip(0.35), 2);
    for (let i = 0; i < 34; i++) {
      const x = 19 + i * 3.6, h = 3 + hash(i, 2) * 6;
      line(x, 130, x + (hash(i, 5) - 0.5) * 5, 130 - h, K, 1);
    }
    for (const x of [34, 104]) {
      poly([[x, 107], [x + 18, 107], [x + 16, 134], [x + 2, 134]], tube(x, 0, x + 18, 0, 0.18, 0.8), 2);
      for (let y = 114; y < 132; y += 7) line(x + 3, y, x + 8, y + 1, K, 1);
      rrect(x - 3, 132, 24, 5, 2, den(0.45), 2);
    }
    poly([[33, 66], [123, 66], [144, 101], [12, 101]], (x, y) => (hash(x, y) > 0.93 ? K : bay(x, y) < 0.1 + (x - 30) * 0.0018 ? K : W), 2);
    poly([[12, 101], [144, 101], [142, 110], [14, 110]], (x, y) => (hash(x >> 1, y >> 1) > 0.8 ? K : bay(x, y) < 0.5 ? K : W), 2);
    line(14, 103, 142, 103, W, 1);
    for (const p of [[[37, 70], [119, 70]], [[119, 70], [135, 97]], [[135, 97], [21, 97]], [[21, 97], [37, 70]], [[29, 83], [127, 83]]]) {
      path(p, K, 4); path(p, W, 2);
    }
  }
  function net() {
    const top = [[93, 46], [62, 77]], bottom = [[93, 66], [62, 101]];
    poly([top[0], top[1], bottom[1], bottom[0]], (x, y) => {
      const u = x - 62, v = y - Math.round(77 - u) ;
      const hx = ((u % 6) + 6) % 6, hy = (((v + (Math.floor(u / 6) % 2) * 3) % 6) + 6) % 6;
      return hx >= 1 && hx <= 3 && hy >= 1 && hy <= 3 ? (hx === 1 || hy === 1 ? K : W) : bay(x, y) < 0.82 ? K : W;
    }, 2);
    path(top, K, 6); path(top, W, 2);
    for (const [x, y, h] of [[93, 46, 21], [62, 77, 26]]) {
      rrect(x - 3, y - 2, 7, h + 2, 1, tube(x - 3, 0, x + 4, 0, 0.1, 0.85), 2);
      ell(x, y - 2, 4, 2.5, W, 1);
    }
  }
  // 玉の軌道：左で一度、右で一度はねて往復
  function ballAt(f) {
    const right = f < 24, t = (f % 24) / 24;
    const u = right ? t : 1 - t;
    const x = 36 + u * 84, ground = 86 + (right ? -1 : 1) * Math.sin(t * Math.PI) * 5;
    const h = t < 0.72 ? 52 * Math.sin((t / 0.72) * Math.PI * 0.86 + 0.1) : 18 * Math.sin((t - 0.72) / 0.28 * Math.PI * 0.5);
    return [x, ground, Math.max(0, h)];
  }
  function scene(f) {
    bake("table", table);
    const [x, gy, h] = ballAt(f);
    const behind = x < 78;
    ell(x, gy + 3, 7 - h * 0.06, 3 - h * 0.025, den(0.8), 0);
    if (behind) bake("net", net);
    for (let k = 3; k >= 1; k--) {
      const [tx, tg, th] = ballAt((f - k + 48) % 48);
      if ((f % 24) >= k) ell(tx, tg - th - 4, 4 - k * 0.8, 4 - k * 0.8, den(0.5), 1);
    }
    if (!behind) bake("net", net);
    ell(x, gy - h - 4, 7, 7, ball(x, gy - h - 4, 7, 7, 0, 0.55), 2);
    put(Math.round(x) - 2, Math.round(gy - h - 7), W);
    if (h < 6) for (const d of [-1, 1]) { line(x + d * 10, gy, x + d * 15, gy - 3, K, 2); line(x + d * 11, gy + 4, x + d * 16, gy + 5, K, 2); }
    twinkle(f, 10, 44, 74, 6);
    twinkle(f, 34, 116, 92, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return outdoor_pingpong_stone_mono;
},
function(){
const amber_honeycomb_wall_mono = (() => {
  // 黄金の蜜が滴る六角巣房の洞窟壁タイル　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  const CW = 25, RH = 21.6, R = 12.5;
  const cellAt = (c, r) => [24 + c * CW + (r % 2) * 12.5, 27 + r * RH];
  function cells() {
    const list = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) list.push([c, r, ...cellAt(c, r)]);
    return list;
  }
  function wall() {
    rrect(15, 16, 126, 112, 9, W, 3);
    const list = cells();
    for (let y = 19; y < 125; y++) {
      for (let x = 18; x < 138; x++) {
        let best = null, bd = 1e9;
        for (const cell of list) {
          const dx = x - cell[2], dy = y - cell[3];
          if (dx > 16 || dx < -16 || dy > 16 || dy < -16) continue;
          const d = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dy) * 0.866);
          if (d < bd) { bd = d; best = cell; }
        }
        if (!best || bd > 12.2) {
          put(x, y, bay(x, y) < 0.3 + (x + y - 140) * 0.0025 ? K : W);
          continue;
        }
        if (bd > 10.2) { put(x, y, K); continue; }
        const [c, r, cx, cy] = best, dx = x - cx, dy = y - cy;
        const kind = Math.floor(hash(c + 3, r + 11) * 5);
        let v;
        if (kind === 0) v = dy > 3 && bd > 7.6 ? W : bay(x, y) < 0.9 - Math.max(0, dy) * 0.03 ? K : W;
        else if (kind === 1) v = bd > 8 ? (dx + dy < 0 ? K : W) : bay(x, y) < 0.04 + clamp((dx + dy) / 18) * 0.35 ? K : W;
        else if (bd > 8.6) v = dy < -2 ? K : bay(x, y) < 0.4 ? K : W;
        else v = bay(x, y) < 0.55 - (dx + dy) * 0.028 ? K : W;
        put(x, y, v);
        if (kind >= 2) {
          const d = Math.hypot(dx, dy);
          if (d > 4.6 && d < 6.6 && dx + dy < -4) put(x, y, W);
          if (Math.hypot(dx - 3, dy - 4) < 1.4) put(x, y, W);
        }
        if (bd > 9.2 && dy > 4) put(x, y, W);
      }
    }
  }
  function drip(x, y, len, t) {
    // t: 0〜1 で伸びてから一滴落ちる
    const grow = t < 0.6 ? t / 0.6 : 1 - (t - 0.6) / 0.4 * 0.55;
    const l = 4 + len * grow, br = 2.8 + 2.4 * Math.min(1, grow);
    group(() => {
      ell(x, y, 10.5, 6, W, 0);
      cap(x, y, x, y + l, 5.6, 4.2, W, 0);
      ell(x, y + l + 1, br + 2.4, br + 3.4, W, 0);
    }, 2);
    group(() => {
      ell(x, y, 8, 3.5, den(0.55), 0);
      cap(x, y, x, y + l, 3.2, 1.8, den(0.55), 0);
      ell(x, y + l + 1, br, br + 1, ball(x, y + l + 1, br + 1, br + 2, 0.25, 1), 0);
    }, 1);
    line(x - 1, y + 2, x - 1, y + l - 2, W, 1);
    put(Math.round(x) - 2, Math.round(y + l), W); put(Math.round(x) - 2, Math.round(y + l + 1), W);
    if (t >= 0.6) {
      const k = (t - 0.6) / 0.4, dy = y + 6 + len + k * k * 26;
      if (dy < 138) poly([[x, dy - 6], [x + 3.6, dy + 1], [x + 2, dy + 4], [x - 2, dy + 4], [x - 3.6, dy + 1]], den(0.55), 2);
      if (dy < 138) put(Math.round(x) - 1, Math.round(dy), W);
    }
  }
  function scene(f) {
    bake("wall", wall);
    drip(48.5, 56, 18, (f % 48) / 48);
    drip(99, 80, 22, ((f + 18) % 48) / 48);
    drip(61, 120, 9, ((f + 32) % 48) / 48);
    const band = f * 6 - 40;
    for (let y = 20; y < 124; y++) {
      for (let k = 0; k < 7; k++) {
        const x = band + 70 - y + k;
        if (x > 18 && x < 138 && (k < 2 ? (x + y) % 2 === 0 : k === 5 && y % 2 === 0)) put(x, y, W);
      }
    }
    twinkle(f, 4, 36, 40, 7);
    twinkle(f, 20, 112, 49, 6);
    twinkle(f, 34, 74, 92, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_honeycomb_wall_mono;
},
function(){
const bg_salt_cave_lamp_hall_mono = (() => {
  // 淡い桃色の岩塩壁が温かく灯る洞窟広間　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  // 入口アーチの内側かどうか（正なら内側の深さ）
  function arch(x, y) {
    if (y > 116) return -1;
    if (y >= 76) return 31 - Math.abs(x - 78);
    return 31 - Math.hypot(x - 78, (y - 76) * 0.95);
  }
  function walls() {
    const outline = [[12, 138], [14, 100], [11, 88], [18, 66], [17, 54], [30, 40], [36, 28], [50, 27], [61, 17], [76, 19], [90, 14], [104, 25], [119, 27], [125, 42], [138, 52], [137, 68], [145, 86], [141, 104], [144, 138]];
    poly(outline, W, 3);
    const seeds = [];
    for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) seeds.push([6 + i * 16 + (j % 2) * 8 + (hash(i, j) - 0.5) * 9, 12 + j * 15 + (hash(j + 40, i) - 0.5) * 9, hash(i + 9, j + 23)]);
    for (let y = 12; y < 140; y++) {
      for (let x = 10; x < 147; x++) {
        if (g[y * S + x] !== W) continue;
        let a = 1e9, b = 1e9, s = seeds[0];
        for (const q of seeds) {
          const dx = x - q[0], dy = y - q[1];
          if (dx > 28 || dx < -28 || dy > 28 || dy < -28) continue;
          const d = Math.sqrt(dx * dx + dy * dy * 1.3);
          if (d < a) { b = a; a = d; s = q; } else if (d < b) b = d;
        }
        const far = clamp((Math.hypot(x - 78, y - 88) - 30) / 46);
        const slope = ((x - s[0]) * (s[2] - 0.5) + (y - s[1]) * 0.6) * 0.022;
        const d = 0.06 + far * 0.55 + (s[2] - 0.5) * 0.36 + slope;
        if (b - a < 1.5) put(x, y, d > 0.62 ? W : K);
        else put(x, y, bay(x, y) < d ? K : W);
      }
    }
  }
  function floor_() {
    poly([[14, 118], [40, 114], [116, 114], [142, 118], [143, 140], [13, 140]], (x, y) => {
      if ((y - 114) % 7 === 0 && hash(x >> 3, y) > 0.3) return K;
      const d = clamp(Math.abs(x - 78) / 66);
      return bay(x, y) < 0.04 + d * 0.55 ? K : W;
    }, 2);
    for (const [x, w] of [[36, 11], [120, 10], [78, 17]]) ell(x, 134, w + 3, 4, den(0.75), 0);
  }
  function lamp(x, y, w, h, glow) {
    rrect(x - w + 1, y, w * 2 - 2, 7, 2, hatch(4, 1, 0, 2, den(0.2)), 2);
    const p = [[x - w, y], [x - w + 2, y - h * 0.5], [x - w * 0.5, y - h * 0.62], [x - w * 0.3, y - h], [x + w * 0.25, y - h * 0.82], [x + w * 0.55, y - h * 0.9], [x + w - 1, y - h * 0.42], [x + w, y]];
    poly(p, (X, Y) => (bay(X, Y) < clamp(Math.hypot((X - x) / w, (Y - y + h * 0.35) / (h * 0.75)) - 0.3 - glow) * 1.05 ? K : W), 3);
    path([[x - w * 0.3, y - h + 2], [x - w * 0.2, y - h * 0.4], [x - w + 2, y - h * 0.3]], K, 1);
    path([[x - w * 0.2, y - h * 0.4], [x + w * 0.4, y - h * 0.25], [x + w - 2, y - h * 0.4]], K, 1);
    path([[x + w * 0.4, y - h * 0.25], [x + w * 0.5, y - 2]], K, 1);
  }
  function scene(f) {
    bake("walls", walls);
    const glow = wave(f, 48), q = wave(f, 24, 1);
    for (let y = 40; y <= 118; y++) {
      for (let x = 43; x <= 113; x++) {
        const d = arch(x, y);
        if (d < -5) continue;
        if (d < -3) put(x, y, K);
        else if (d < 0) put(x, y, bay(x, y) < 0.12 ? K : W);
        else if (d < 3) put(x, y, K);
        else {
          const r = Math.hypot((x - 78) * 1.15, y - 98);
          const ring = d > 8 && d < 9.5 ? 0.35 : 0;
          put(x, y, bay(x, y) < clamp((r - 17 - glow * 5) / 34) * 0.92 + ring ? K : W);
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = Math.PI + (i + 0.5) / 12 * Math.PI;
      line(78 + Math.cos(a) * 33, 76 + Math.sin(a) * 34, 78 + Math.cos(a) * 41, 76 + Math.sin(a) * 43, K, 1);
    }
    bake("floor", floor_);
    for (const [x, y, r, n0, ph] of [[36, 110, 19, 7, q], [120, 111, 17, 7, -q], [78, 104, 27, 9, glow]]) {
      for (let i = 0; i < n0; i++) {
        const a = Math.PI + (i + 0.5) / n0 * Math.PI, r1 = r + ph * 2;
        line(x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * (r1 + 5), y + Math.sin(a) * (r1 + 5), K, 4);
        line(x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * (r1 + 5), y + Math.sin(a) * (r1 + 5), W, 2);
      }
    }
    lamp(36, 125, 13, 27, q * 0.12);
    lamp(120, 126, 12, 24, -q * 0.12);
    lamp(78, 125, 19, 38, glow * 0.15);
    for (let i = 0; i < 9; i++) {
      const k = (f + i * 17) % 48;
      const x = 28 + (i * 41) % 101 + Math.sin(k / 7 + i) * 4, y = 104 - (i * 13) % 50 - k * 0.8;
      const r = k < 8 ? 0.8 : k > 38 ? 0.8 : 1.8;
      puffs([[x, y, r]], 1.4);
    }
    twinkle(f, 3, 46, 46, 7);
    twinkle(f, 19, 118, 62, 6);
    twinkle(f, 35, 27, 82, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_salt_cave_lamp_hall_mono;
},
function(){
const ui_game_emote_wheel_mono = (() => {
  // 四つの感情絵が並ぶエモート選択リングUI　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  function sector(q, R0, R1, grow) {
    const mid = -Math.PI / 2 + q * Math.PI / 2, p = [];
    const ox = Math.cos(mid) * grow, oy = Math.sin(mid) * grow;
    for (let i = 0; i <= 14; i++) {
      const a = mid - Math.PI / 4 + 0.045 + i / 14 * (Math.PI / 2 - 0.09);
      p.push([78 + ox + Math.cos(a) * R1, 78 + oy + Math.sin(a) * R1]);
    }
    for (let i = 14; i >= 0; i--) {
      const a = mid - Math.PI / 4 + 0.11 + i / 14 * (Math.PI / 2 - 0.22);
      p.push([78 + ox + Math.cos(a) * R0, 78 + oy + Math.sin(a) * R0]);
    }
    return p;
  }
  function face(x, y, s) {
    ell(x, y, 13 * s, 13 * s, ball(x, y, 15 * s, 15 * s, 0, 0.45), 2);
    for (const d of [-1, 1]) {
      ell(x + d * 4.5 * s, y - 3.5 * s, 2 * s, 3 * s, K, 0);
      ell(x + d * 9 * s, y + 2 * s, 2 * s, 1.2 * s, den(0.5), 0);
    }
    poly([[x - 7 * s, y + 2 * s], [x + 7 * s, y + 2 * s], [x + 4 * s, y + 8 * s], [x, y + 9.5 * s], [x - 4 * s, y + 8 * s]], K, 1);
    line(x - 3 * s, y + 7 * s, x + 3 * s, y + 7 * s, W, 2);
  }
  function heart(x, y, s) {
    const p = [];
    for (let i = 0; i < 32; i++) {
      const t = i / 32 * TAU;
      p.push([x + 0.82 * s * 16 * Math.pow(Math.sin(t), 3), y - 1 - 0.82 * s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]);
    }
    poly(p, ball(x, y, 15 * s, 14 * s, 0, 0.4), 2);
    arc(x - 6 * s, y - 4 * s, 4 * s, 4 * s, 3.2, 4.8, W, 2);
  }
  function star(x, y, s) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 7 : 15) * s;
      p.push([x + Math.cos(a) * r, y + 1 + Math.sin(a) * r]);
    }
    poly(p, W, 2);
    for (let i = 1; i < 10; i += 2) poly([[x, y + 1], p[i], p[(i + 1) % 10]], den(0.4), 0);
    for (let i = 0; i < 10; i += 2) line(x, y + 1, p[i][0], p[i][1], K, 1);
  }
  function note(x, y, s) {
    group(() => {
      ell(x - 7 * s, y + 8 * s, 5 * s, 3.8 * s, W, 0, -0.4);
      ell(x + 7 * s, y + 5 * s, 5 * s, 3.8 * s, W, 0, -0.4);
      line(x - 3 * s, y + 8 * s, x - 3 * s, y - 9 * s, W, 3);
      line(x + 11 * s, y + 5 * s, x + 11 * s, y - 12 * s, W, 3);
      poly([[x - 4 * s, y - 10 * s], [x + 12.5 * s, y - 13 * s], [x + 12.5 * s, y - 7 * s], [x - 4 * s, y - 4 * s]], W, 0);
    }, 2);
    line(x - 2 * s, y - 6 * s, x + 9 * s, y - 8 * s, den(0.5), 1);
  }
  const ICONS = [face, heart, star, note];
  function scene(f) {
    const sel = Math.floor(f / 12), t = f % 12;
    ell(78, 78, 63, 63, (x, y) => (hash(x, y) < 0.3 ? W : K), 2);
    for (let q = 0; q < 4; q++) {
      const on = q === sel;
      const grow = on ? (t < 2 ? 3 : t < 4 ? 5 : 4) : 0;
      const p = sector(q, 25, 61, grow);
      if (on) {
        poly(p, (x, y) => (bay(x, y) < clamp((34 - Math.hypot(x - 78, y - 78)) / 18) * 0.5 ? K : W), 3);
        const inner = sector(q, 29, 57, grow);
        inner.push(inner[0]);
        path(inner, K, 1);
      } else {
        poly(p, q === (sel + 3) % 4 && t < 5 ? den(0.55) : den(0.8), 2);
        const inner = sector(q, 28, 58, 0);
        path(inner.slice(0, 15), W, 1);
      }
      const a = -Math.PI / 2 + q * Math.PI / 2, r = 43 + grow;
      const x = Math.round(78 + Math.cos(a) * r), y = Math.round(78 + Math.sin(a) * r);
      ICONS[q](x, y - (on && t >= 4 && t < 8 ? 1 : 0), on ? (t < 2 ? 0.95 : t < 4 ? 1.18 : 1.08) : 0.88);
    }
    ell(78, 78, 20, 20, ball(78, 78, 20, 20, 0.05, 0.8), 3);
    ell(78, 78, 13, 13, den(0.85), 1);
    const step = t < 4 ? (4 - t) / 4 * Math.PI / 2 : 0;
    const a = -Math.PI / 2 + sel * Math.PI / 2 - step;
    const c = Math.cos(a), s = Math.sin(a);
    poly([[78 + c * 19, 78 + s * 19], [78 - s * 7 + c * 2, 78 + c * 7 + s * 2], [78 + s * 7 + c * 2, 78 - c * 7 + s * 2]], W, 2);
    ell(78, 78, 4.5, 4.5, W, 1);
    const sx = [[52, 24], [130, 52], [104, 132], [26, 104]][sel];
    if (t >= 2 && t < 11) spark(sx[0], sx[1], [3, 5, 7, 7, 6, 5, 4, 3, 2][t - 2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_emote_wheel_mono;
},
function(){
const vintage_wooden_speed_boat_mono = (() => {
  // 艶やかなマホガニー木目の古典モーター艇　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  function boat() {
    // 座席
    for (const x of [46, 66]) {
      rrect(x, 62, 17, 28, 7, ball(x + 8, 70, 16, 24, 0, 0.55), 2);
      for (let k = 5; k < 14; k += 4) line(x + k, 68, x + k, 84, K, 1);
    }
    // 風防とハンドル
    poly([[88, 84], [93, 60], [101, 56], [118, 84]], (x, y) => (((x + y) % 17) < 3 ? W : bay(x, y) < 0.22 ? K : W), 2);
    path([[89, 82], [94, 61], [101, 57], [117, 83]], K, 2);
    line(103, 61, 106, 83, K, 2);
    ell(86, 78, 4, 7, W, 3, 0.4);
    // 甲板
    poly([[18, 90], [34, 80], [112, 80], [144, 87], [132, 92], [18, 94]], (x, y) => (y % 4 === 0 ? K : bay(x, y) < 0.3 ? K : W), 2);
    path([[37, 82], [111, 82], [138, 87]], W, 1);
    path([[19, 93], [132, 91], [144, 87]], K, 4);
    // 船体
    const hull = [[18, 93], [132, 91], [145, 87]].concat(bez([145, 87], [136, 108], [118, 117], [92, 118], 14).slice(1), [[34, 118], [22, 112]]);
    poly(hull, (x, y) => {
      const grain = y + Math.round(2.2 * Math.sin(x * 0.055 + (y >> 3)) + Math.sin(x * 0.17));
      if (grain % 6 === 0) return hash(x >> 3, y) > 0.55 ? W : K;
      return bay(x, y) < 0.8 + (y - 100) * 0.008 ? K : W;
    }, 3);
    path(bez([20, 96], [60, 97], [110, 96], [140, 90], 24), W, 3);
    path(bez([22, 109], [60, 112], [100, 112], [128, 105], 24), W, 2);
    path(bez([22, 112], [60, 115], [100, 115], [126, 108], 24), K, 1);
    for (let x = 30; x < 126; x += 12) { put(x, 101, W); put(x + 1, 101, W); put(x, 102, K); put(x + 1, 102, K); }
    path(bez([44, 101], [64, 100], [88, 103], [108, 99], 20), W, 1);
    ell(128, 93, 3, 2.5, W, 2);
    line(122, 85, 122, 79, K, 2); ell(122, 77, 3, 3, W, 2);
  }
  function flag(f, dy) {
    line(27, 88 + dy, 22, 50 + dy, K, 4);
    line(26, 87 + dy, 22, 52 + dy, W, 1);
    ell(22, 48 + dy, 2.5, 2.5, W, 2);
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) {
      const x = 24 + i * 3.4, w = wave(f, 16, -i * 0.8) * i * 0.36;
      top.push([x, 52 + dy + w + i * 0.3]);
      bot.push([x + 2, 67 + dy + w - i * 0.4]);
    }
    poly(top.concat(bot.reverse()), (x, y) => (Math.floor((x - 24) / 7) % 2 === 0 ? (bay(x, y) < 0.75 ? K : W) : W), 2);
  }
  function water(f) {
    const off = f % 24;
    const front = [[12, 116]];
    for (let x = 12; x <= 144; x += 4) front.push([x, 114 + Math.sin((x + off * 2) / 24 * TAU) * 3.6]);
    front.push([144, 118], [138, 132], [124, 138], [34, 138], [16, 130]);
    poly(front, (x, y) => {
      const d = y - 116 - Math.sin((x + off * 2) / 24 * TAU) * 3.6;
      if (d < 3) return W;
      return bay(x, y) < 0.15 + (y - 114) * 0.022 ? K : W;
    }, 2);
    for (let row = 0; row < 3; row++) {
      for (let i = -1; i < 6; i++) {
        const x = i * 27 + ((off * 27 / 24 * (row + 1)) % 27) * -1 + 30 + row * 9, y = 122 + row * 6;
        if (x < 18 || x > 130) continue;
        path([[x, y], [x + 4, y - 2], [x + 9, y - 2], [x + 13, y]], W, 2);
        path([[x + 2, y + 1], [x + 7, y]], K, 1);
      }
    }
  }
  function scene(f) {
    const bob = Math.round(2 * wave(f, 24));
    flag(f, bob);
    bake("boat", boat, 0, bob);
    const sh = ((f % 24) * 6) + 20;
    for (let k = 0; k < 9; k++) {
      const x = sh - k * 0.7, y = 96 + k * 1.6 + bob;
      if (x > 22 && x < 134) { put(Math.round(x), Math.round(y), W); put(Math.round(x) + 1, Math.round(y), W); }
    }
    water(f);
    const list = [];
    for (let i = 0; i < 12; i++) {
      const k = (f + i * 6) % 24;
      const x = 33 - k * 0.8 - (i % 3) * 2, y = 113 - Math.sin(k / 24 * Math.PI) * (8 + (i % 4) * 4);
      list.push([x, y + 2, Math.max(0.6, 2.8 - k * 0.11)]);
    }
    puffs(list, 1.6);
    puffs([[137, 114 + wave(f, 12) * 2, 3], [142, 119, 1.6], [129, 112 - wave(f, 12), 1.8]], 1.6);
    twinkle(f, 7, 104, 68, 7);
    twinkle(f, 31, 56, 105 + bob, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_wooden_speed_boat_mono;
},
function(){
const salt_pan_windmill_hut_mono = (() => {
  // 帆布羽根が回る地中海の海塩汲み上げ風車　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  function ground() {
    poly([[22, 120], [134, 120], [145, 141], [11, 141]], den(0.3), 2);
    for (const [x0, x1, x2, x3] of [[24, 48, 42, 14], [108, 132, 142, 114]]) {
      poly([[x0 + 2, 123], [x1 - 2, 123], [x2 - 3, 137], [x3 + 4, 137]], (x, y) => (y % 4 === 0 && hash(x >> 2, y) > 0.4 ? K : W), 2);
    }
    for (const [x, y, w] of [[29, 134, 9], [42, 129, 6], [127, 134, 10], [115, 128, 6]]) {
      poly([[x - w, y], [x, y - w * 1.25], [x + w, y]], tube(x - w, 0, x + w, 0, 0, 0.6), 2);
    }
  }
  function tower() {
    poly([[59, 66], [97, 66], [104, 133], [52, 133]], tube(52, 0, 104, 0, 0, 0.62), 2);
    for (let i = 0; i < 26; i++) {
      const x = 60 + hash(i, 1) * 34, y = 72 + hash(i, 2) * 56;
      line(x, y, x + 3, y, K, 1);
    }
    rrect(50, 130, 57, 7, 2, hatch(8, 1, 0, 1, den(0.25)), 2);
    // 扉と窓
    rrect(70, 108, 16, 24, 7, den(0.75), 2);
    line(78, 109, 78, 131, K, 2);
    line(74, 112, 74, 130, W, 1);
    put(81, 121, W); put(82, 121, W);
    rrect(84, 86, 9, 11, 4, K, 2);
    line(88, 87, 88, 96, W, 1); line(85, 91, 92, 91, W, 1);
    path([[82, 99], [95, 99]], K, 2);
    // 円すい屋根
    poly([[54, 68], [78, 40], [102, 68]], tube(54, 0, 102, 0, 0.2, 0.88), 2);
    for (const x of [62, 70, 78, 86, 94]) line(78, 42, x, 67, K, 1);
    rrect(53, 66, 50, 6, 2, W, 2);
    line(56, 69, 100, 69, den(0.5), 2);
  }
  function sails(f) {
    const base = f / 48 * TAU / 4, hx = 78, hy = 62;
    const at = (a, r) => [hx + Math.cos(a) * r, hy + Math.sin(a) * r];
    for (let i = 0; i < 8; i++) {
      const a = base + i * TAU / 8;
      const tip = at(a, 50), inner = at(a, 17), trail = at(a + 0.52, 41);
      poly([inner, tip, trail], (x, y) => {
        const d = Math.hypot(x - hx, y - hy);
        if (d > 29 && d < 30.6) return K;
        const u = (x - hx) * -Math.sin(a) + (y - hy) * Math.cos(a);
        return bay(x, y) < clamp(u / 24) * 0.45 ? K : W;
      }, 2);
      line(inner[0], inner[1], trail[0], trail[1], K, 1);
    }
    for (let i = 0; i < 8; i++) {
      const a = base + i * TAU / 8, tip = at(a, 52);
      line(hx, hy, tip[0], tip[1], K, 3);
      ell(tip[0], tip[1], 1.6, 1.6, W, 1);
    }
    for (let i = 0; i < 8; i++) {
      const p = at(base + i * TAU / 8, 50), q = at(base + (i + 1) * TAU / 8, 50);
      line(p[0], p[1], q[0], q[1], K, 1);
    }
    ell(hx, hy, 9, 9, ball(hx, hy, 9, 9, 0.2, 0.9), 2);
    ell(hx, hy, 3, 3, W, 1);
  }
  function scene(f) {
    bake("ground", ground);
    bake("tower", tower);
    sails(f);
    twinkle(f, 4, 33, 127, 6);
    twinkle(f, 20, 127, 126, 7);
    twinkle(f, 34, 42, 123, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salt_pan_windmill_hut_mono;
},
function(){
const volcanic_basalt_maul_mono = (() => {
  // 割れ目から赤い溶岩が覗く六角柱の玄武戦槌　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  // 頭部の座標系：u は軸方向（右下へ）、v は右上へ
  const HX = 94, HY = 56;
  const P = (u, v) => [HX + (u + v) * 0.7071, HY + (u - v) * 0.7071];
  function handle() {
    cap(32, 122, 88, 66, 6, 6, tube(32, 114, 42, 124, 0.15, 0.85), 2);
    for (let i = 0; i < 8; i++) {
      const x = 36 + i * 4.6, y = 118 - i * 4.6;
      line(x - 4, y - 4, x + 5, y + 4, K, 3);
      line(x - 3, y - 5, x + 4, y + 2, W, 1);
    }
    ell(26, 128, 11, 11, ball(26, 128, 11, 11, 0, 0.85), 2);
    ell(26, 128, 4, 4, den(0.6), 1);
    cap(70, 77, 78, 85, 4, 4, W, 2);
  }
  function head() {
    const L = 34;
    // 六角柱の3面と端面
    poly([P(-L, 30), P(L, 30), P(L, 13), P(-L, 13)], (x, y) => (hash(x >> 1, y >> 1) > 0.82 ? K : bay(x, y) < 0.35 ? K : W), 2);
    poly([P(-L, 13), P(L, 13), P(L, -12), P(-L, -12)], (x, y) => (hash(x >> 1, y >> 1) > 0.9 ? W : bay(x, y) < 0.78 ? K : W), 2);
    poly([P(-L, -12), P(L, -12), P(L, -28), P(-L, -28)], (x, y) => (bay(x, y) < 0.93 ? K : W), 2);
    path([P(-L, 13), P(L, 13)], W, 1);
    path([P(-L, -12), P(L, -12)], den(0.4), 1);
    const end = [P(L, 30), P(L + 8, 14), P(L + 8, -13), P(L, -28), P(L - 2, -12), P(L - 2, 13)];
    poly(end, (x, y) => (bay(x, y) < 0.55 + (y - 80) * 0.012 ? K : W), 2);
    path([P(L, 13), P(L + 8, 3), P(L + 1, -10)], K, 2);
    for (const u of [-23, 23]) {
      poly([P(u - 6, 32), P(u + 6, 32), P(u + 6, -30), P(u - 6, -30)], tube(...P(u, 32), ...P(u, -30), 0.05, 0.75), 2);
      path([P(u - 3, 30), P(u - 3, -27)], K, 1);
      for (const v of [23, 1, -21]) {
        const [x, y] = P(u + 1, v);
        ell(x, y, 2.6, 2.6, W, 1);
        put(Math.round(x), Math.round(y), K);
      }
    }
  }
  const CRACKS = [
    [[-16, 28], [-10, 20], [-13, 13], [-4, 5], [-7, -3], [1, -12], [-3, -20], [3, -27]],
    [[-4, 5], [5, 7], [9, 1], [16, 3]],
    [[1, -12], [10, -10], [13, -19]],
    [[10, 29], [7, 21], [13, 15], [9, 7]]
  ];
  function magma(f) {
    const glow = 0.5 + 0.5 * wave(f, 24);
    const lines = CRACKS.map(c => c.map(q => P(q[0], q[1])));
    for (const p of lines) path(p, K, 6);
    for (const p of lines) path(p, den(0.6 - glow * 0.45), glow > 0.5 ? 4 : 3);
    for (const p of lines) path(p, W, glow > 0.7 ? 2 : 1);
    if (glow > 0.6) for (const [u, v] of [[-4, 5], [1, -12], [9, 1]]) { const [x, y] = P(u, v); ell(x, y, 2, 2, W, 1); }
  }
  function scene(f) {
    bake("handle", handle);
    bake("head", head);
    magma(f);
    const origin = [P(-10, 30), P(8, 32), P(20, 28), P(-22, 32), P(2, 30), P(32, 30), P(-31, 29)];
    for (let i = 0; i < 7; i++) {
      const k = (f + i * 7) % 24;
      const [x, y] = origin[i];
      const px = x + Math.sin(k / 4 + i) * 3 + k * 0.25, py = y - 3 - k * 1.25;
      if (py < 14 || px > 142) continue;
      if (k < 14) puffs([[px, py, k < 7 ? 1.6 : 0.8]], 1.6);
      else { put(Math.round(px), Math.round(py), K); put(Math.round(px), Math.round(py) + 1, K); }
    }
    twinkle(f, 12, 24, 125, 6);
    twinkle(f, 33, ...P(-23, 14), 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_basalt_maul_mono;
},
function(){
const frog_webbed_foot_mono = (() => {
  // 水かきが広がるカエルの後ろ足　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  const PX = 74, PY = 56;
  const skin = (x, y) => (hash(x >> 2, y >> 2) > 0.86 && bay(x, y) < 0.8 ? K : bay(x, y) < 0.42 ? K : W);
  function leg() {
    group(() => {
      cap(30, 27, 58, 28, 13, 12, tube(44, 12, 38, 38, 0.12, 0.8), 0);
      cap(58, 28, PX, PY, 12, 10, tube(78, 30, 56, 46, 0.12, 0.8), 0);
      ell(PX, PY + 1, 12, 11, ball(PX, PY, 16, 15, 0.1, 0.75), 0);
    }, 3);
    for (const [x, y, r] of [[32, 24, 3.5], [46, 31, 4], [56, 24, 2.5], [66, 41, 3]]) { ell(x, y, r, r * 0.75, den(0.75), 0); put(x - 1, y - 1, W); }
    path(bez([24, 20], [42, 15], [62, 17], [72, 32]), W, 2);
  }
  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f / 48 * TAU);
    const spread = (21 + open * 14) * Math.PI / 180;
    const LEN = [47, 65, 74, 67, 50];
    const toes = [], mids = [];
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 - 0.05 + (i - 2) * spread;
      const curl = (1 - open) * (2 - i) * 0.11;
      const mx = PX + Math.cos(a - curl) * LEN[i] * 0.55, my = PY + Math.sin(a - curl) * LEN[i] * 0.55;
      const tx = mx + Math.cos(a + curl) * LEN[i] * 0.45, ty = my + Math.sin(a + curl) * LEN[i] * 0.45;
      mids.push([mx, my]); toes.push([tx, ty]);
    }
    const toward = (p, k) => [PX + (p[0] - PX) * k, PY + (p[1] - PY) * k];
    for (let i = 0; i < 4; i++) {
      const a = toward(toes[i], 0.86), b = toward(toes[i + 1], 0.86);
      const c = [PX + ((a[0] + b[0]) / 2 - PX) * 0.64, PY + ((a[1] + b[1]) / 2 - PY) * 0.64];
      const edge = bez(a, c, c, b, 14);
      poly([[PX, PY]].concat(edge), (x, y) => {
        const d = Math.hypot(x - PX, y - PY);
        if (d % 17 < 1.2 && d > 20) return bay(x, y) < 0.6 ? K : W;
        return bay(x, y) < 0.16 ? K : W;
      }, 2);
      path(edge.map(q => toward(q, 0.95)), den(0.45), 1);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = toward(m, 0.62);
      line(PX, PY, e[0], e[1], den(0.6), 1);
    }
    for (let i = 0; i < 5; i++) {
      group(() => {
        cap(PX, PY + 2, mids[i][0], mids[i][1], 6.5, 4, skin, 0);
        cap(mids[i][0], mids[i][1], toes[i][0], toes[i][1], 4, 3.2, skin, 0);
        ell(toes[i][0], toes[i][1], 6.5, 6.5, ball(toes[i][0], toes[i][1], 7, 7, 0, 0.75), 0);
      }, 2);
      line(PX + (mids[i][0] - PX) * 0.25 - 1, PY + (mids[i][1] - PY) * 0.25, mids[i][0] - 1, mids[i][1], W, 2);
      ell(mids[i][0], mids[i][1], 4.5, 4, ball(mids[i][0], mids[i][1], 5, 5, 0.1, 0.6), 0);
      put(Math.round(toes[i][0]) - 3, Math.round(toes[i][1]) - 2, W); put(Math.round(toes[i][0]) - 2, Math.round(toes[i][1]) - 3, W);
    }
    bake("leg", leg);
    for (const k of [f % 24, (f + 12) % 24]) {
      const r = 12 + k * 1.5;
      for (let i = 0; i < 80; i++) {
        const a = i / 80 * TAU;
        const x = Math.round(88 + Math.cos(a) * (r + 6)), y = Math.round(132 + Math.sin(a) * r * 0.2);
        if (k > 16 && i % 4 < 2) continue;
        if (y < 128) continue;
        put(x, y, K); put(x, y + 1, K); put(x, y - 1, W); put(x, y + 2, W);
      }
    }
    const k = (f + 20) % 48;
    if (k < 22) {
      const x = 132, y = 62 + k * k * 0.14;
      poly([[x, y - 8], [x + 4.5, y], [x + 4, y + 3], [x, y + 5], [x - 4, y + 3], [x - 4.5, y]], ball(x, y, 6, 8, 0, 0.55), 2);
      put(x - 2, Math.round(y), W); put(x - 2, Math.round(y) + 1, W);
    }
    twinkle(f, 24, 126, 34, 7);
    twinkle(f, 2, 42, 27, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frog_webbed_foot_mono;
},
function(){
const optic_phoropter_lens_mono = (() => {
  // レンズが切り替わる眼科検眼マスク　1-bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(N), msk = new Uint8Array(N);
  const idx = new Int32Array(N), val = new Uint8Array(N);
  let n = 0;
  const store = {}, discs = [];
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 調子（d は黒の濃さ 0〜1）
  const den = d => (x, y) => (bay(x, y) < d ? K : W);
  const stip = d => (x, y) => (hash(x, y) < d ? K : W);
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L) ? K : W);
  }
  // 左上から光を受ける球
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return bay(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 円柱の陰影。軸に直交する方向 a→b で明るさが変わる
  function tube(ax, ay, bx, by, lo, hi) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / L);
      const k = Math.min(1, Math.abs(t - 0.3) * 1.55);
      return bay(x, y) < lo + (hi - lo) * k * k ? K : W;
    };
  }
  function hatch(p, a, b, th, base) {
    return (x, y) => ((((x * a + y * b) % p) + p) % p < (th || 1) ? K : typeof base === "function" ? base(x, y) : base || W);
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push(b * S + a);
    return (discs[r] = o);
  }
  function add(x, y, t) {
    if (x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    const i = y * S + x;
    if (msk[i]) return;
    const c = typeof t === "number" ? t : t(x, y);
    if (!c) return;
    idx[n] = i; val[n++] = c; msk[i] = 1;
  }
  // 形の外周に黒い輪郭（lw）を付けて書き込む
  function commit(lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!msk[i + d[j]]) g[i + d[j]] = K;
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    n = 0;
  }
  function poly(p, t, lw = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, y + 0.005);
      xs.length = 0;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, q) => m - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) add(x, y, t);
    }
    commit(lw);
  }
  function ell(cx, cy, rx, ry, t, lw = 2, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    const A = rx + 0.3, B = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(lw);
  }
  // 両端の太さが違うカプセル
  function cap(x0, y0, x1, y1, r0, r1, t, lw = 2) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k + 0.25;
        if (ex * ex + ey * ey <= w * w) add(x, y, t);
      }
    }
    commit(lw);
  }
  function rrect(x, y, w, h, r, t, lw = 2) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = dy ? Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))) : 0;
      for (let i = cut; i < w - cut; i++) add(x0 + i, y0 + j, t);
    }
    commit(lw);
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = typeof c === "number" ? c : c(x, y);
    if (v) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m;
      if (w <= 1) put(Math.round(x), Math.round(y), c);
      else {
        const ax = Math.round(x - h), ay = Math.round(y - h);
        for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(ax + a, ay + b, c);
        }
      }
    }
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, m = 20) {
    const r = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t;
      r.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]);
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const m = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 複数の形をひとまとまりにして外周へ輪郭を付ける
  function group(fn, lw = 2) {
    const prev = g;
    tmp.fill(0); g = tmp; fn(); g = prev;
    for (let i = 0; i < N; i++) if (tmp[i]) { idx[n] = i; val[n++] = tmp[i]; msk[i] = 1; }
    commit(lw);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const a = [];
      for (let i = 0; i < N; i++) if (g[i]) a.push(i);
      L = store[key] = { i: Int32Array.from(a), c: Uint8Array.from(a, i => g[i]) };
      g = prev;
    }
    const o = Math.round(oy) * S + Math.round(ox);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { put(x + i, y + j, K); put(x + j, y + i, K); }
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r, P = 48) {
    const t = (f - at + P) % P;
    if (t < 9) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35][t]);
  }
  // 黒ふち付きの白い粒（湯気・しぶき） list: [x, y, r]
  function puffs(list, edge = 2) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const r = pass ? q[2] : q[2] + edge, cx = Math.round(q[0]), cy = Math.round(q[1]), m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.6) put(cx + a, cy + b, pass ? W : K);
      }
    }
  }
  // 立ちのぼる湯気の筋
  function steam(x, y, h, f, seed, P = 48) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if ((((k - f * 24 / P + seed * 5) % 12) + 12) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.27 - f * TAU / P + seed) * 3.2, y - k, k < h - 7 ? 1.4 : 0.8]);
    }
    puffs(list, 1.4);
  }
  const wave = (f, P, ph = 0) => Math.sin(f / P * TAU + ph);

  function body() {
    rrect(70, 26, 17, 30, 2, tube(70, 0, 87, 0, 0.1, 0.85), 2);
    rrect(58, 16, 41, 15, 7, tube(0, 16, 0, 31, 0.08, 0.8), 2);
    for (let x = 66; x < 94; x += 6) line(x, 20, x, 27, K, 1);
    rrect(40, 38, 76, 15, 5, tube(0, 38, 0, 53, 0.1, 0.8), 2);
    for (let x = 46; x <= 110; x += 4) line(x, 47, x, x % 12 === 10 ? 51 : 49, K, 1);
    ell(78, 45, 5, 5, W, 2); line(75, 45, 81, 45, K, 1); line(78, 42, 78, 48, K, 1);
    group(() => {
      ell(49, 87, 34, 36, ball(49, 87, 38, 40, 0.3, 0.98), 0);
      ell(107, 87, 34, 36, ball(107, 87, 38, 40, 0.3, 0.98), 0);
      rrect(66, 68, 24, 30, 3, den(0.75), 0);
    }, 3);
    for (const cx of [49, 107]) {
      arc(cx, 87, 30, 32, 2.6, 4.6, W, 2);
      ell(cx, 87, 24, 24, W, 2);
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * TAU;
        line(cx + Math.cos(a) * 20, 87 + Math.sin(a) * 20, cx + Math.cos(a) * (i % 7 === 0 ? 17 : 19), 87 + Math.sin(a) * (i % 7 === 0 ? 17 : 19), K, 1);
      }
      ell(cx, 87, 16, 16, den(0.75), 2);
    }
    rrect(73, 72, 10, 22, 3, tube(73, 0, 83, 0, 0.1, 0.8), 1);
    poly([[68, 112], [78, 100], [88, 112], [84, 118], [78, 110], [72, 118]], den(0.35), 2);
    rrect(73, 120, 10, 12, 2, tube(73, 0, 83, 0, 0.1, 0.85), 2);
    ell(78, 134, 19, 5, tube(59, 0, 97, 0, 0.1, 0.85), 2);
    for (const cx of [19, 137]) rrect(cx < 78 ? 24 : 121, 103, 11, 9, 2, den(0.55), 2);
  }
  function lens(cx, cy, mode, flash) {
    ell(cx, cy, 13, 13, (x, y) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (flash) return d < 9 ? W : bay(x, y) < 0.2 ? K : W;
      if (mode === 0) return bay(x, y) < clamp(0.1 + (dx + dy) / 22 + 0.25) ? K : W;
      if (mode === 1) return (Math.floor(d / 3) % 2 === 0) ? K : W;
      if (mode === 2) return ((dx + dy + 40) % 6 < 3) ? K : bay(x, y) < 0.12 ? K : W;
      return ((Math.floor((dx + 16) / 5) + Math.floor((dy + 16) / 5)) % 2) ? K : W;
    }, 2);
    arc(cx, cy, 9, 9, 3.3, 4.5, mode === 1 ? K : W, 4);
    arc(cx, cy, 9, 9, 3.4, 4.4, W, 2);
    put(cx + 5, cy + 6, W); put(cx + 6, cy + 5, W);
  }
  function dial(cx, cy, turn) {
    ell(cx, cy, 12, 12, ball(cx, cy, 13, 13, 0, 0.75), 2);
    for (let i = 0; i < 10; i++) {
      const a = turn + i * TAU / 10;
      line(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, K, 2);
    }
    ell(cx, cy, 6, 6, W, 1);
    line(cx, cy, cx + Math.cos(turn) * 5, cy + Math.sin(turn) * 5, K, 2);
  }
  function scene(f) {
    bake("body", body);
    const step = Math.floor(f / 12), t = f % 12;
    lens(49, 87, step % 4, t === 0);
    lens(107, 87, (step + 2) % 4, t === 1);
    const turn = (step + Math.min(1, t / 4)) * TAU / 4;
    dial(26, 114, turn);
    dial(130, 114, -turn);
    for (const [i, cx] of [[0, 30], [1, 126]]) {
      for (let k = 0; k < 3; k++) {
        const x = cx + (i ? -1 : 1) * (k * 7 - 4), y = 63 - k * 4;
        ell(x, y, 3.5, 3.5, (step + k) % 3 === 0 ? W : den(0.8), 2);
        put(x - 1, y - 1, W);
      }
    }
    if (t >= 1 && t < 8) {
      spark(61, 76, [3, 5, 6, 5, 4, 3, 2][t - 1]);
      for (const d of [-1, 1]) { line(78 + d * 57, 49, 78 + d * 61, 45, K, 2); line(78 + d * 62, 57, 78 + d * 66, 55, K, 2); }
    }
    twinkle(f, 30, 66, 23, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return optic_phoropter_lens_mono;
}
]);
