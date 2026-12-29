window.pixelBatch("7861-mono",[
function(){
const bamboo_tea_whisk_stand_mono = (() => {
  // 茶筅の形を美しく保つ青磁のくせ直し立て　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  // 回転体の半幅（y 座標ごと）
  const PROF = [[15, 8], [18, 17], [24, 26], [34, 33], [46, 35], [58, 32], [68, 25], [76, 17], [84, 15], [92, 18], [102, 26], [112, 35], [122, 44], [130, 49], [136, 50], [142, 45]];
  function half(y) {
    for (let i = 1; i < PROF.length; i++) {
      const [y0, w0] = PROF[i - 1], [y1, w1] = PROF[i];
      if (y <= y1) return y < y0 ? 0 : w0 + (w1 - w0) * (y - y0) / (y1 - y0);
    }
    return 0;
  }
  const shade = (x, y) => {
    const w = half(y) || 1, u = (x - 78) / w;
    let d = 0.04 + clamp(Math.abs(u + 0.38) - 0.12) * 0.58;
    if (y > 56 && y < 98) d += 0.2 * (1 - Math.abs(y - 77) / 21);
    if (y > 130) d += 0.16;
    return clamp(d);
  };
  function body() {
    area(26, 15, 130, 142, (x, y) => Math.abs(x - 78) <= half(y), shade, 3);
    // 貫入（ひび模様）
    const seeds = [];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++)
      seeds.push([30 + i * 17 + hash(i, j) * 14 - (j % 2) * 7, 14 + j * 16 + hash(j + 9, i) * 13]);
    for (let y = 19; y < 137; y++) for (let x = 30; x < 127; x++) {
      if (Math.abs(x - 78) > half(y) - 2) continue;
      let a = 1e9, b = 1e9;
      for (const [sx, sy] of seeds) {
        const d = Math.hypot(x - sx, y - sy);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      if (b - a < 0.9 && hash(x >> 3, y >> 3) > 0.12) dot(x, y, (x + y) % 7 === 0 ? 0.3 : "K");
    }
    // 高台の帯
    for (let x = 30; x < 127; x++) {
      const y = 130 + Math.round(Math.sqrt(Math.max(0, 1 - ((x - 78) / 49) ** 2)) * 5);
      if (Math.abs(x - 78) <= half(y) - 1) { dot(x, y); dot(x, y - 1); dot(x, y + 2, "W"); }
    }
  }
  function scene(f, t) {
    bake("body", body);
    // 曲面をすべる光沢線
    const sx = -0.72 + 0.3 * Math.sin(t);
    for (let y = 20; y < 128; y++) {
      if (y > 62 && y < 68 || y > 92 && y < 96) continue;
      const w = half(y);
      const x = Math.round(78 + w * sx);
      const n = y < 62 ? 4 : y > 100 ? 3 : 2;
      dot(x - 1, y, 0.6);
      for (let k = 0; k < n; k++) dot(x + k, y, "W");
    }
    const g2 = mod(f * 2.4, 115.2);
    for (let y = 18; y < 140; y++) {
      const w = half(y), x = Math.round(78 - w + g2 * 1.3 - (y - 70) * 0.3);
      for (let k = 0; k < 4; k++) if (Math.abs(x + k - 78) < w - 2 && (k < 2 || (x + k + y) % 2 === 0)) dot(x + k, y, "W");
    }
    arc(68, 34, 16, 13, 3.4, 4.5, "W", 3);
    spark(56, 40, 8 * pulse(f, 6, 12, 15, 21));
    spark(100, 112, 7 * pulse(f, 26, 31, 33, 39));
    spark(128, 46, 7 * pulse(f, 16, 22, 24, 31));
    spark(28, 96, 6 * pulse(f, 34, 39, 41, 47));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bamboo_tea_whisk_stand_mono;
},
function(){
const fx_aurora_ribbon_halo_mono = (() => {
  // 緑と紫の極光帯が八の字に踊る神秘オーラ　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  function scene(f, t) {
    const curve = q => {
      const a = q * TAU;
      return [78 + 51 * Math.sin(a), 76 + 31 * Math.sin(a * 2) + Math.sin(a * 3 + t) * 4];
    };
    const hw = q => 11 + 4 * Math.sin(q * TAU * 3 - t);
    // 垂れ下がる光のひだ
    for (let i = 0; i < 64; i++) {
      const q = i / 64, p = curve(q), len = 12 + 15 * (0.5 + 0.5 * Math.sin(i * 1.7 + t * 2)) * (0.5 + 0.5 * Math.sin(i * 0.4 - t));
      const x = Math.round(p[0]), y = Math.round(p[1]);
      if (i % 2) continue;
      for (let k = 0; k < len; k++) if (k < len * 0.5 || k % 3 === 0) { dot(x, y + hw(q) * 0.6 + k); if (k < len * 0.3) dot(x + 1, y + hw(q) * 0.6 + k); }
    }
    const tone = (from, green) => (u, v, x, y) => {
      const q = from + u * 0.5;
      const fold = Math.sin(q * TAU * 13 - t * 2 + v * 1.3);
      if (v < -0.82) return "W";
      if (v < -0.64) return "K";
      if (green) return fold > 0.55 ? "K" : fold < -0.35 ? "W" : clamp(0.12 + (v + 0.6) * 0.3);
      return fold > 0.6 ? "W" : fold < -0.3 ? "K" : clamp(0.45 + v * 0.3);
    };
    const half = (from, green) => ribbon(u => curve(from + u * 0.5), u => hw(from + u * 0.5), tone(from, green), 2, 220);
    half(0.5, false);
    half(0, true);
    for (const [x, y, at, r] of [[30, 26, 0, 9], [126, 130, 12, 9], [120, 24, 24, 7], [34, 128, 36, 7], [78, 36, 8, 6], [76, 122, 30, 6]]) {
      const p = pulse(mod(f - at, 48), 0, 7, 9, 20);
      if (p > 0.25) spark(x, y, r * p); else bead(x, y, 1);
    }
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14 + t / 14, x = 78 + Math.cos(a) * 58, y = 76 + Math.sin(a) * 56;
      if ((f + i * 7) % 24 < 14) bead(x, y, i % 3 === 0 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_aurora_ribbon_halo_mono;
},
function(){
const fire_hose_cabinet_red_mono = (() => {
  // 赤いガラス扉の中に巻かれた屋内消火栓箱　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  function body() {
    // 本体と側面・上面
    poly([[28, 42], [40, 31], [132, 31], [120, 42]], 0.3, 3);
    poly([[120, 42], [132, 31], [132, 125], [120, 136]], (x, y) => (mod(x + y, 4) === 0 ? 0.35 : 0.95), 3);
    box(28, 42, 93, 95, (x, y) => (x < 32 ? 0.35 : 0.68), 3);
    line(30, 43, 118, 43, "W", 2);
    for (const x of [34, 106]) box(x, 139, 10, 3, "K", 1);
    // 扉の小窓
    box(37, 52, 72, 76, "K", 1, 4);
    box(41, 56, 64, 68, (x, y) => (y > 116 ? 0.75 : 0.9), 0, 2);
    // 平巻きホース
    const cx = 69, cy = 90;
    ell(cx, cy, 27, 27, "W", 2);
    for (let r = 22; r > 6; r -= 5) {
      arc(cx, cy, r, r, 0, TAU, "K", 1);
      arc(cx, cy, r - 1, r - 1, 0.1, 1.6, 0.5, 2);
    }
    ell(cx, cy, 5, 5, "K", 1); ell(cx, cy, 2, 2, "W", 0);
    // ホースの端と真鍮ノズル
    poly([[88, 72], [101, 74], [101, 98], [91, 96]], (x, y) => (mod(x, 4) === 0 ? 0.6 : "W"), 2);
    poly([[91, 96], [101, 98], [99, 118], [94, 118]], cyl(90, 102, 0, 0.75), 2);
    box(91, 100, 11, 3, "K", 0); box(94, 115, 6, 7, cyl(94, 100, 0.2, 0.9), 2);
    // 取っ手
    box(112, 82, 6, 20, cyl(112, 118, 0, 0.6), 2, 2);
    // 窓ガラスの反射
    for (let i = 0; i < 20; i++) { dot(44 + i, 80 - i, "W"); if (i < 14) dot(44 + i, 88 - i, "W"); }
    // ランプ台
    box(62, 25, 30, 8, cyl(62, 92, 0, 0.8), 2);
  }
  function scene(f, t) {
    bake("body", body);
    const p = 0.5 - 0.5 * Math.cos(t * 2);
    area(64, 10, 90, 25, (x, y) => Math.hypot((x - 77) / 12.5, (y - 25) / 14) <= 1,
      (x, y) => clamp(Math.hypot(x - 73, y - 18) / 14 * (1.1 - p) + (p > 0.5 ? 0 : 0.35)), 3);
    line(70, 17, 73, 14, "W", 2);
    if (p > 0.3) {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1.08 + i * 0.21), r0 = 19, r1 = 21 + p * 9;
        if (i === 2) continue;
        const x0 = 77 + Math.cos(a) * r0 * 1.25, y0 = 25 + Math.sin(a) * r0 * 0.8, x1 = 77 + Math.cos(a) * r1 * 1.35, y1 = 25 + Math.sin(a) * r1 * 0.8;
        line(x0, y0, x1, y1, "K", 4); line(x0, y0, x1, y1, "W", 2);
      }
      line(77, 10, 77, 8, "K", 3);
    }
    const s = mod(f, 48) * 3;
    for (let y = 58; y < 126; y++) {
      const x = 30 + s - (y - 58) * 0.45;
      for (let k = 0; k < 4; k++) if (x + k > 41 && x + k < 105 && (k + y) % 2 === 0) dot(x + k, y, "W");
    }
    spark(115, 85, 6 * pulse(f, 20, 25, 27, 33));
    spark(95, 106, 5 * pulse(f, 36, 40, 42, 47));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fire_hose_cabinet_red_mono;
},
function(){
const oyster_reef_shoal_mono = (() => {
  // 白い貝殻がびっしり重なる干潟の牡蠣礁　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  // [中心x, 中心y, 長さ, 幅, 角度, 明るさ]
  const SHELLS = [
    [58, 46, 24, 11, -1.25, 0.25], [92, 40, 27, 12, -1.75, 0.1], [116, 62, 25, 11, -0.85, 0.3], [38, 72, 25, 12, -2.3, 0.2],
    [72, 62, 26, 12, -1.9, 0.35], [100, 70, 27, 13, -1.15, 0.05], [54, 86, 27, 12, -0.7, 0.12], [124, 94, 19, 10, 0.3, 0.2],
    [30, 102, 19, 10, -0.2, 0.32], [82, 88, 28, 13, -1.45, 0.02], [104, 102, 26, 12, 0.45, 0.28], [52, 108, 26, 12, 0.3, 0.05],
    [80, 112, 24, 11, -0.35, 0.22], [112, 118, 20, 9, -0.2, 0.05], [44, 123, 18, 8, -0.4, 0.3]];
  function shell(cx, cy, L, W, a, d) {
    const R = rot(cx, cy, a), c = Math.cos(a), s = Math.sin(a), pts = [];
    for (let i = 0; i < 24; i++) {
      const q = i * TAU / 24, k = 1 + (i % 2) * 0.13 + (hash(i, cx) - 0.5) * 0.2;
      pts.push(R(Math.cos(q) * L * k, Math.sin(q) * W * k * (0.75 + 0.25 * Math.cos(q))));
    }
    poly(pts, (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
      const hinge = u + L * 1.1, r = Math.hypot(hinge, v * 1.6);
      const ring = mod(r + Math.sin(Math.atan2(v, hinge) * 9) * 1.8, 7);
      const lit = clamp(((x - cx) * 0.6 + (y - cy) * 0.8) / W * 0.45 + 0.4);
      if (ring < 1.1 && r > 8) return lit > 0.25 ? "K" : 0.45;
      if (ring > 5.4) return "W";
      return clamp(d + (lit - 0.4) * 0.8);
    }, 2);
    path([R(-L * 0.8, 0), R(-L * 0.2, -W * 0.25), R(L * 0.35, -W * 0.3)], "W", 2);
  }
  function reef() { for (const s of SHELLS) shell(...s); }
  function scene(f, t) {
    // 潮だまり
    area(9, 96, 147, 146, (x, y) => ((x - 78) / 68) ** 2 + ((y - 122) / (23 + Math.sin(x * 0.14 + t) * 1.5)) ** 2 <= 1,
      (x, y) => {
        const w = mod(y + Math.sin(x * 0.11 - t) * 3, 8);
        return w < 1.3 && mod(x + y * 3 - f, 24) < 15 ? "W" : 0.5 + (y - 122) / 100;
      }, 2);
    bake("reef", reef);
    // 手前の波
    for (const [x0, y0, len, ph] of [[20, 126, 34, 0], [62, 133, 40, 2], [100, 128, 34, 4], [46, 141, 28, 1], [94, 141, 30, 5]]) {
      const dx = Math.sin(t + ph) * 6;
      for (let i = 0; i < len; i++) {
        const x = Math.round(x0 + dx + i), y = Math.round(y0 + Math.sin(i * 0.28 + t * 2 + ph) * 2);
        dot(x, y - 1); dot(x, y, "W"); dot(x, y + 1, "W"); dot(x, y + 2);
      }
    }
    spark(46, 58, 7 * pulse(f, 2, 7, 9, 15));
    spark(108, 46, 7 * pulse(f, 14, 19, 21, 27));
    spark(96, 90, 6 * pulse(f, 26, 31, 33, 39));
    spark(30, 96, 6 * pulse(f, 36, 41, 43, 47));
    spark(126, 108, 5 * pulse(f, 8, 12, 14, 20));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return oyster_reef_shoal_mono;
},
function(){
const bg_cloud_sea_cable_tower_mono = (() => {
  // 白い雲海を突き抜ける山頂の赤い電波塔　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  const inFrame = (x, y) => {
    if (x < 14 || y < 14 || x > 141 || y > 141) return false;
    const dx = Math.max(24 - x, x - 131, 0), dy = Math.max(24 - y, y - 131, 0);
    return dx * dx + dy * dy <= 105;
  };
  function sky() {
    area(14, 14, 141, 141, inFrame, (x, y) => {
      const r = Math.hypot(x - 41, y - 70);
      let d = 0.82 - (y - 14) / 100;
      if (r < 30) d *= r / 30 * 0.7;
      return clamp(d, 0.03, 0.85);
    }, 4);
    ell(41, 70, 13, 13, "W", 1);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + i * Math.PI / 8;
      line(41 + Math.cos(a) * 17, 70 + Math.sin(a) * 17, 41 + Math.cos(a) * 23, 70 + Math.sin(a) * 23, "W", 2);
    }
    for (const [x, y, w] of [[62, 56, 26], [22, 46, 20], [112, 72, 26]]) { box(x, y, w, 2, "W", 0); box(x + 6, y + 3, w, 2, "W", 0); }
    // 岩峰
    poly([[14, 112], [26, 88], [33, 94], [40, 82], [52, 104], [60, 112]], 0.7, 2);
    poly([[40, 82], [52, 104], [60, 112], [44, 112]], 0.95, 1);
    path([[27, 90], [33, 96], [40, 85]], "W", 2);
    poly([[68, 122], [80, 98], [90, 94], [97, 80], [106, 92], [116, 88], [128, 108], [138, 122]], 0.72, 2);
    poly([[97, 80], [106, 92], [116, 88], [128, 108], [138, 122], [108, 122]], (x, y) => ((x * 2 - y) % 6 < 2 ? 0.6 : "K"), 1);
    path([[82, 99], [90, 96], [97, 83]], "W", 2);
    // 赤い鉄塔
    const top = 34, base = 90, L = y => 97 - 3 - (y - top) * 0.25, R = y => 97 + 3 + (y - top) * 0.25;
    for (let y = top; y < base - 4; y += 11) {
      const y1 = Math.min(base, y + 11);
      line(L(y), y, R(y1), y1, "K", 2); line(R(y), y, L(y1), y1, "K", 2);
      line(L(y1), y1, R(y1), y1, "K", 3);
    }
    for (const F of [L, R]) { line(F(top), top, F(base), base, "K", 4); line(F(top), top + 2, F(base), base - 2, "W"); }
    for (const y of [45, 67]) { box(L(y) - 4, y, R(y) - L(y) + 9, 4, "K", 1); line(L(y) - 3, y + 1, R(y) + 3, y + 1, "W"); }
    ell(L(56) - 4, 56, 4, 4, "W", 2); ell(L(56) - 4, 56, 1, 1, "K", 0);
    box(94, 30, 7, 5, "K", 1);
  }
  function clouds(f, y0, speed, period, r, shade) {
    const off = mod(f / 48 * period * speed, period);
    const list = [];
    for (let k = -1; k * period < 156; k++) {
      for (let i = 0; i < 4; i++) {
        const x = k * period + off + i * period / 4;
        list.push([x, y0 + [0, -5, 2, -3][i], r * [1, 1.35, 0.9, 1.15][i]]);
      }
    }
    const top = new Float32Array(156).fill(y0 + 3);
    for (const [cx, cy, cr] of list) {
      for (let x = Math.max(14, Math.ceil(cx - cr)); x <= Math.min(141, cx + cr); x++) {
        const y = cy - Math.sqrt(cr * cr - (x - cx) * (x - cx));
        if (y < top[x]) top[x] = y;
      }
    }
    area(14, y0 - r * 2, 141, 141, (x, y) => y >= top[x] && inFrame(x, y),
      (x, y) => (y - top[x] < 6 ? "W" : clamp((y - top[x] - 5) / 30, 0, shade)), 1);
  }
  function scene(f) {
    bake("sky", sky);
    const lit = mod(f, 24) < 12;
    if (lit) {
      const r = 6 + pulse(mod(f, 24), 0, 4, 7, 12) * 4;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8;
        line(97 + Math.cos(a) * 7, 27 + Math.sin(a) * 7, 97 + Math.cos(a) * (r + 4), 27 + Math.sin(a) * (r + 4), "W", 2);
      }
    }
    ell(97, 27, 4, 4, lit ? "W" : 0.75, 2);
    clouds(f, 113, 1, 48, 9, 0.2);
    clouds(f, 125, 1, 64, 10, 0.35);
    clouds(f, 137, 2, 56, 8, 0.5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_cloud_sea_cable_tower_mono;
},
function(){
const tower_of_hanoi_rings_mono = (() => {
  // 三本の棒で輪を移すハノイの塔盤　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  const PEG = [36, 78, 120];
  function body() {
    poly([[14, 126], [24, 114], [132, 114], [142, 126]], (x, y) => (mod(y + Math.sin(x * 0.08) * 2, 5) < 1 ? 0.55 : 0.08), 3);
    box(14, 126, 129, 15, (x, y) => (mod(y + Math.sin(x * 0.06) * 3 + Math.sin(x * 0.19), 5) < 1 ? 0.9 : 0.35), 3, 2);
    line(16, 127, 140, 127, "W", 2);
    for (const x of [20, 126]) box(x, 143, 10, 3, "K", 1);
    for (const x of PEG) {
      ell(x, 120, 7, 3, 0.75, 1);
      box(x - 3, 40, 7, 81, cyl(x - 3, x + 3, 0.05, 0.85), 2);
      ell(x, 38, 5, 5, ball(x, 38, 5, 5, 0, 0.8), 2);
    }
  }
  // 段ごとに模様で色を分ける
  const SKIN = [
    (x, y) => ((x + y) % 4 < 2 && y % 2 === 0 ? "K" : "K"),
    (x, y) => ((x + y) % 6 < 3 ? "K" : "W"),
    () => 0.5,
    (x, y) => (x % 4 === 0 && y % 4 === 0 ? "K" : "W"),
    (x, y) => ((x - y + 200) % 5 < 1 ? "W" : 0.82)];
  function disk(cx, y, level) {
    const w = [21, 17, 14, 11, 9][4 - level];
    const size = [9, 11.5, 14, 17, 20.5][level];
    const h = 12;
    box(Math.round(cx - size), Math.round(y), Math.round(size * 2) + 1, h, SKIN[[4, 3, 2, 1, 0][level]], 2, 5);
    const X = Math.round(cx), Y = Math.round(y);
    line(X - size + 4, Y + 2, X - size + Math.min(w, size), Y + 2, "W", 2);
    line(X - size + 3, Y + h - 2, X + size - 3, Y + h - 2, "K");
  }
  function scene(f) {
    bake("body", body);
    // 左の棒: level 4 が一番下、0 が一番上
    for (let lv = 4; lv >= 1; lv--) disk(PEG[0], 56 + (lv - 1) * 14.5, lv);
    const home = [PEG[0], 42], away = [PEG[1], 101];
    const ease = u => u * u * (3 - 2 * u);
    const move = (a, b, u) => {
      if (u < 0.35) return [a[0], a[1] + (19 - a[1]) * ease(u / 0.35)];
      if (u < 0.65) return [a[0] + (b[0] - a[0]) * ease((u - 0.35) / 0.3), 19 - Math.sin((u - 0.35) / 0.3 * Math.PI) * 4];
      return [b[0], 19 + (b[1] - 19) * ease((u - 0.65) / 0.35)];
    };
    let p = home;
    if (f >= 4 && f < 22) p = move(home, away, (f - 4) / 18);
    else if (f >= 22 && f < 28) p = away;
    else if (f >= 28 && f < 46) p = move(away, home, (f - 28) / 18);
    disk(p[0], p[1], 0);
    if (f >= 22 && f < 28) {
      const k = f - 22;
      for (const s of [-1, 1]) line(PEG[1] + s * (14 + k * 2), 112, PEG[1] + s * (18 + k * 2.5), 108 - k, "K", 2);
    }
    spark(58, 122, 6 * pulse(f, 22, 25, 27, 32));
    spark(120, 38, 6 * pulse(f, 8, 13, 15, 21));
    spark(78, 38, 5 * pulse(f, 36, 41, 43, 47));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tower_of_hanoi_rings_mono;
},
function(){
const electric_slushie_maker_mono = (() => {
  // 螺旋羽根が回るフローズンドリンク機　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  function machine() {
    // 本体
    box(18, 90, 112, 46, grad(90, 136, 0.04, 0.55), 3, 5);
    line(21, 93, 126, 93, "W", 2);
    box(20, 97, 108, 3, "K", 0);
    box(28, 106, 52, 22, "K", 1, 3);
    box(31, 109, 46, 16, 0.55, 0);
    for (let i = 0; i < 3; i++) { box(36 + i * 13, 112, 9, 9, "W", 1, 2); dot(40 + i * 13, 116); dot(41 + i * 13, 116); }
    for (let x = 90; x < 118; x += 6) box(x, 106, 3, 22, "K", 0, 1);
    for (const x of [26, 108]) box(x, 138, 16, 6, "K", 1, 2);
    // 蛇口
    box(130, 66, 9, 10, cyl(130, 139, 0.05, 0.8), 2);
    box(132, 75, 7, 14, cyl(132, 139, 0.1, 0.85), 2);
    cap(136, 66, 139, 52, 3, 4, "K", 1);
    dot(137, 54, "W"); dot(137, 55, "W");
    // タンク下の受け
    box(22, 84, 104, 7, 0.65, 2);
    // ふた
    box(28, 21, 92, 9, cyl(28, 120, 0.3, 0.95), 2, 3);
    box(58, 14, 32, 8, "K", 2, 3);
    line(62, 17, 78, 17, "W", 2);
  }
  function scene(f) {
    bake("machine", machine);
    box(22, 31, 104, 52, "W", 3, 10);
    // 苺フローズン
    const top = x => 42 + Math.sin(x * 0.13 + f * TAU / 48 * 2) * 2.2;
    area(24, 38, 123, 81, (x, y) => y >= top(x) && !((x < 30 || x > 117) && y > 76), (x, y) => {
      // 螺旋の白い羽根
      const cy = 62, u = x - f * 24 / 48 * 2, v = (y - cy) / 17;
      if (Math.abs(v) < 1) {
        const q = mod(u + Math.asin(v) * 9, 24);
        if (q < 6) return "W";
        if (q < 8) return "K";
      }
      if (y - top(x) < 3) return "W";
      return y > 70 ? 0.78 : 0.56;
    }, 1);
    line(25, 62, 122, 62, "K", 1);
    // 氷の粒
    for (let i = 0; i < 38; i++) {
      const x = 26 + mod(hash(i, 1) * 96 + f * (i % 2 ? 2 : -2), 96), y = 47 + hash(i, 2) * 30;
      if (i % 3) { dot(x, y, "W"); dot(x + 1, y, "W"); dot(x, y + 1, "W"); dot(x + 1, y + 1, "K"); }
      else { dot(x, y - 1, "W"); dot(x - 1, y, "W"); dot(x, y, "W"); dot(x + 1, y, "W"); dot(x, y + 1, "W"); }
    }
    line(27, 38, 27, 70, "W", 3);
    line(33, 34, 54, 34, "W", 2);
    line(120, 40, 120, 56, "W", 2);
    ell(119, 114, 1, 1, "K", 0);
    ell(122, 102, 4, 4, f % 16 < 8 ? "W" : 0.6, 1);
    spark(46, 52, 7 * pulse(f, 2, 7, 9, 15));
    spark(92, 70, 6 * pulse(f, 18, 23, 25, 31));
    spark(108, 46, 6 * pulse(f, 32, 37, 39, 45));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_slushie_maker_mono;
},
function(){
const map_measuring_opisometer_mono = (() => {
  // 地図の曲線を転がして測るキルビメータ　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  const CX = 78, CY = 58;
  function body() {
    // 吊り環
    area(64, 6, 92, 28, (x, y) => { const d = Math.hypot(x - CX, y - 18); return d <= 9.5 && d >= 4.5; }, (x, y) => (x < CX && y < 19 ? 0.05 : 0.6), 2);
    box(72, 22, 13, 8, cyl(72, 84, 0.05, 0.85), 2);
    // 外枠と文字盤
    ell(CX, CY, 37, 37, (x, y) => {
      const d = Math.hypot(x - CX, y - CY), a = Math.atan2(y - CY, x - CX);
      if (d > 34) return 0.45 - Math.cos(a + 2.3) * 0.4;
      return clamp(0.5 + Math.cos(a + 2.3) * -0.45);
    }, 3);
    ell(CX, CY, 29, 29, (x, y) => ((x - CX) * 0.6 + (y - CY) * 0.8 > 21 && (x + y) % 2 === 0 ? 0.6 : "W"), 2);
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40 - Math.PI / 2, r = i % 5 === 0 ? 21 : 25;
      line(CX + Math.cos(a) * r, CY + Math.sin(a) * r, CX + Math.cos(a) * 27, CY + Math.sin(a) * 27, "K", i % 10 === 0 ? 2 : 1);
    }
    arc(CX, CY, 16, 16, 0.8, 2.35, 0.55, 3);
    // 軸と二又
    box(70, 96, 17, 7, cyl(70, 87, 0.05, 0.85), 2, 2);
    box(74, 102, 9, 9, cyl(74, 83, 0.05, 0.9), 2);
  }
  function scene(f, t) {
    // 地図の曲線（送られていく点線）
    const route = x => 138 + Math.sin((x + f * 2) * TAU / 96) * 4;
    for (let x = 12; x < 145; x++) {
      const y = Math.round(route(x));
      if (mod(x + f * 2, 12) < 8) { for (let k = -2; k <= 3; k++) dot(x, y + k + 2, k === -2 || k === 3 ? "K" : mod(x, 2) ? "K" : 0.5); }
    }
    bake("body", body);
    // 赤い針
    const a = -Math.PI / 2 + Math.sin(t) * 1.15 + Math.sin(t * 4) * 0.08;
    const tx = CX + Math.cos(a) * 24, ty = CY + Math.sin(a) * 24;
    poly([[tx, ty], [CX + Math.cos(a + 1.57) * 3.5, CY + Math.sin(a + 1.57) * 3.5], [CX - Math.cos(a) * 9, CY - Math.sin(a) * 9], [CX + Math.cos(a - 1.57) * 3.5, CY + Math.sin(a - 1.57) * 3.5]], 0.82, 1);
    ell(CX, CY, 4, 4, ball(CX, CY, 4, 4, 0, 0.9), 2);
    // ガラスの反射
    arc(CX, CY, 24, 24, 3.5, 4.2, 0.35, 2);
    // 転がり車輪
    const wx = 78, wy = 122 + Math.round((route(78) - 138) * 0.5), ang = f / 48 * TAU * 2;
    for (const s of [-1, 1]) cap(78 + s * 3, 109, wx + s * 13, wy, 3, 3, 0.35, 2);
    const teeth = [];
    for (let i = 0; i < 36; i++) {
      const q = i * TAU / 36 + ang / 3, r = i % 2 ? 14 : 12;
      teeth.push([wx + Math.cos(q) * r, wy + Math.sin(q) * r]);
    }
    poly(teeth, ball(wx, wy, 15, 15, 0.05, 0.8), 2);
    ell(wx, wy, 8, 8, "K", 0);
    for (let i = 0; i < 4; i++) {
      const q = i * TAU / 4 + ang;
      line(wx, wy, wx + Math.cos(q) * 8, wy + Math.sin(q) * 8, "W", 2);
    }
    ell(wx, wy, 3, 3, "W", 1); dot(wx, wy);
    for (let k = 0; k < 3; k++) {
      const u = mod(f + k * 8, 24);
      if (u < 14) line(wx + 18 + u, wy + k * 4 - 2, wx + 24 + u, wy + k * 4 - 2, "K", 2);
    }
    spark(56, 40, 7 * pulse(f, 6, 11, 13, 19));
    spark(108, 82, 6 * pulse(f, 28, 33, 35, 41));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return map_measuring_opisometer_mono;
},
function(){
const fireplace_bellows_stand_mono = (() => {
  // 火かき棒とほうきが掛かる暖炉用具立て　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  function stand() {
    // 丸台座
    ell(78, 134, 56, 8, 0.85, 3);
    ell(78, 130, 56, 8, (x, y) => (y < 127 ? 0.6 : 0.88), 2);
    arc(78, 130, 51, 6, 0.3, 2.4, "W", 1);
    arc(78, 130, 51, 6, 3.6, 4.4, "W", 2);
    // 支柱
    box(74, 30, 9, 100, cyl(74, 82, 0.35, 1), 2);
    line(76, 33, 76, 123, "W", 2);
    for (const y of [45, 114, 123]) box(71, y, 15, 5, cyl(71, 85, 0.1, 0.95), 2, 2);
    // 先端の輪
    area(62, 8, 94, 34, (x, y) => { const d = Math.hypot(x - 78, y - 20); return d <= 10.5 && d >= 5; }, (x, y) => (x < 78 && y < 21 ? 0.1 : 0.8), 2);
    // 横棒
    box(20, 36, 117, 7, (x, y) => (y < 39 ? 0.15 : 0.85), 2, 3);
    for (const x of [20, 136]) ell(x, 39, 6, 6, ball(x, 39, 6, 6, 0, 0.8), 2);
  }
  function scene(f, t) {
    bake("stand", stand);
    const tool = (hx, k, head) => {
      const a = Math.sin(t + k * 1.6) * 0.055, R = rot(hx, 42, a);
      arc(hx, 44, 4, 6, 0, TAU, "K", 2);
      // 真鍮の持ち手
      cap(...R(0, 10), ...R(0, 30), 5, 4, (x) => clamp(0.02 + Math.abs(x - R(0, 20)[0] + 2) * 0.13), 2);
      for (const y of [13, 27]) line(...R(-4, y), ...R(4, y), "K", 2);
      line(...R(-2, 16), ...R(-2, 23), "W", 2);
      head(R);
      const g0 = mod(f - k * 11, 48);
      if (g0 < 10) spark(...R(-2, 18), 6 * pulse(g0, 0, 3, 5, 10));
    };
    const rod = (R, x0, y0, x1, y1) => { line(...R(x0, y0), ...R(x1, y1), "K", 5); line(...R(x0 - 1, y0), ...R(x1 - 1, y1), "W", 1); };
    // 火かき棒
    tool(36, 0, R => { rod(R, 0, 32, 0, 82); line(...R(0, 74), ...R(-10, 72), "K", 5); line(...R(-10, 72), ...R(-11, 65), "K", 4); line(...R(0, 80), ...R(0, 86), "K", 3); });
    // トング
    tool(60, 1, R => {
      ell(...R(0, 36), 4, 4, "K", 0);
      rod(R, -2, 36, -8, 58); rod(R, -8, 58, -3, 84);
      rod(R, 2, 36, 8, 58); rod(R, 8, 58, 3, 84);
      ell(...R(0, 52), 3, 3, "W", 2);
    });
    // ちりとり
    tool(97, 2, R => {
      rod(R, 0, 32, 0, 60);
      poly([R(-6, 58), R(6, 58), R(11, 84), R(-11, 84)], (x, y) => (mod(x + y, 6) < 1 ? "W" : 0.75), 2);
      line(...R(-10, 80), ...R(10, 80), "W", 2);
      line(...R(-5, 61), ...R(5, 61), "W", 1);
    });
    // ほうき
    tool(121, 3, R => {
      rod(R, 0, 32, 0, 58);
      poly([R(-6, 62), R(6, 62), R(11, 84), R(-11, 84)], "W", 2);
      for (let i = -5; i <= 5; i++) line(...R(i, 63), ...R(i * 2, 82 + (i & 1) * 3), i % 2 ? "K" : 0.5);
      poly([R(-7, 57), R(7, 57), R(8, 65), R(-8, 65)], "K", 1);
      line(...R(-7, 61), ...R(7, 61), "W");
    });
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fireplace_bellows_stand_mono;
},
function(){
const coin_sorter_counter_mono = (() => {
  // 硬貨が筒ごとに落ちる卓上の硬貨選別機　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), layers = {}, discs = [];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ 0(白)〜1(黒) を4x4の網点にする
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function val(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t === null ? 0 : dz(t, x, y);
  }
  function put(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  const dot = (x, y, t = "K") => put(x, y, val(t, Math.round(x), Math.round(y)));
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を塗り、外側に黒い輪郭を回す
  function commit(idx, vals, lw) {
    if (lw > 0) {
      const d = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of d) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) {
      if (vals[k]) g[idx[k]] = vals[k];
      msk[idx[k]] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, tone, lw = 2) {
    const idx = [], vals = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!test(x, y)) continue;
        const i = y * S + x;
        idx.push(i); vals.push(val(tone, x, y)); msk[i] = 1;
      }
    }
    commit(idx, vals, lw);
  }
  function ell(cx, cy, rx, ry, tone, lw, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => inside(p, x, y), tone, lw);
  }
  function box(x, y, w, h, tone, lw, r = 0) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      if (!r) return true;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.5;
    }, tone, lw);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w + w * 0.3;
    }, tone, lw);
  }
  // 中心線 fn(u) と半幅 hw(u) から帯を作る。tone(u, v, x, y) の v は -1〜1
  function ribbon(fn, hw, tone, lw = 2, n = 200) {
    const idx = [], vals = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = fn(u), a = fn(Math.max(0, u - 0.004)), b = fn(Math.min(1, u + 0.004));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(u);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(p[0] + nx * s), y = Math.round(p[1] + ny * s);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || msk[y * S + x]) continue;
        const k = y * S + x;
        msk[k] = 1; idx.push(k); vals.push(val(tone(u, s / (w || 1), x, y), x, y));
      }
    }
    commit(idx, vals, lw);
  }
  function line(x0, y0, x1, y1, t = "K", w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a - (w >> 1), y + b - (w >> 1), t);
    }
  }
  function path(p, t, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, t, w);
  }
  const rot = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  // 左上からの光を当てた球の陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * (1 - clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15));
  };
  // 縦向き円柱の陰影
  const cyl = (x0, x1, lo, hi) => (x) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp(Math.abs(u + 0.4) * 0.85);
  };
  const grad = (y0, y1, d0, d1) => (x, y) => d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let k = -1; k <= 1; k++) { put(x + i, y + k, Math.abs(i) <= r || !k ? 1 : 0); put(x + k, y + i, Math.abs(i) <= r || !k ? 1 : 0); }
    }
    for (let i = -r + 1; i <= r - 1; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) { put(x + a, y - 1, 2); put(x + a, y + 1, 2); }
  }
  // 黒ふち付きの白い粒（泡・湯気・しずく）
  const bead = (x, y, r) => ell(Math.round(x), Math.round(y), r, r, "W", 1);
  // 一度だけ描いて使い回す静止レイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }
  // ひと続きの湯気・煙。list: [x, y, 半径]
  function smoke(list) {
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r + 1, r + 1, "K", 0);
    for (const [x, y, r] of list) ell(Math.round(x), Math.round(y), r, r, "W", 0);
  }

  const TUBE = [27, 61, 95, 129];
  function body() {
    // 上部の皿
    poly([[24, 16], [132, 16], [144, 34], [12, 34]], (x, y) => (y < 20 ? "K" : 0.82), 3);
    box(12, 34, 133, 12, (x, y) => (y < 36 ? 0.1 : 0.9), 3, 2);
    for (const x of TUBE) { box(x - 9, 41, 19, 4, "K", 0); line(x - 6, 41, x + 6, 41, 0.3); }
    // 土台
    box(12, 119, 133, 23, grad(119, 142, 0.6, 0.98), 3, 4);
    line(15, 121, 141, 121, "W", 2);
    box(52, 126, 52, 11, "K", 0);
    line(52, 137, 103, 137, "W"); line(103, 126, 103, 137, "W");
    for (const x of [28, 128]) { ell(x, 132, 6, 5, "W", 2); ell(x, 133, 3, 2, 0.6, 0); }
    for (const x of [20, 126]) box(x, 143, 12, 3, "K", 1);
  }
  function coin(x, y, gold) {
    box(x - 11, y, 23, 7, gold ? (X) => (X < x - 7 ? 0.2 : X < x - 3 ? "W" : X > x + 6 ? 0.85 : 0.5) : (X) => (X > x + 6 ? 0.5 : "W"), 1, 2);
    if (!gold) line(x - 9, y + 4, x + 9, y + 4, 0.35);
  }
  function scene(f) {
    bake("body", body);
    // 皿の硬貨
    for (let i = 0; i < 6; i++) {
      const x = 33 + i * 18, y = 25 + (i % 2) * 4;
      ell(x, y, 9, 4, i % 2 ? "W" : 0.45, 2);
      arc(x, y, 5, 2, 0, TAU, "K");
    }
    TUBE.forEach((x, n) => {
      box(x - 13, 48, 27, 68, "W", 2);
      const u = mod(f + n * 12, 48) / 24, phase = u % 1;
      const sink = phase > 0.55 ? (phase - 0.55) / 0.45 : 0;
      const count = [6, 4, 5, 3][n], top = 114 - count * 8;
      for (let i = 0; i < count; i++) {
        const y = 114 - 7 - i * 8 + Math.round(sink * 8);
        if (i === 0 && sink > 0) { if (y < 111) coin(x, y, n % 2 === 0); continue; }
        coin(x, y, n % 2 === 0);
      }
      // 落ちてくる硬貨
      const land = top - 7;
      if (phase <= 0.55) {
        const k = phase / 0.55, y = Math.round(46 + (land - 46) * k * k);
        coin(x, y, n % 2 === 0);
        for (const dx of [-6, 6]) line(x + dx, y - 9 * k - 1, x + dx, y - 3, "K");
      } else {
        coin(x, land + Math.round(sink * 8), n % 2 === 0);
        if (sink < 0.45) for (const s of [-1, 1]) { line(x + s * 7, land - 4, x + s * 10, land - 8 - sink * 6, "K", 2); }
      }
      box(x - 13, 114, 27, 4, 0.7, 1);
      line(x - 10, 50, x - 10, 80, "W", 2);
    });
    // 表示ランプ
    for (let i = 0; i < 4; i++) {
      const on = Math.floor(f / 6) % 4 >= i;
      box(58 + i * 11, 129, 8, 5, on ? "W" : 0.75, 0);
    }
    spark(22, 26, 6 * pulse(f, 8, 13, 15, 21));
    spark(134, 130, 5 * pulse(f, 30, 35, 37, 43));
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return coin_sorter_counter_mono;
}
]);
