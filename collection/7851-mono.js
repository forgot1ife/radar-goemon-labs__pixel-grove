window.pixelBatch("7851-mono",[
function(){
const diving_weight_belt_mono = (() => {
  // 青い鉛ブロックが並ぶ素潜り用ウェイト帯　12fps・48コマ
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

  const wy = (x, t) => 82 + Math.sin(x * 0.045 - t) * 6;
  function strap(x0, x1, t) {
    ribbon(u => { const x = x0 + (x1 - x0) * u; return [x, wy(x, t)]; }, () => 9,
      (u, v, x, y) => (Math.abs(v) > 0.82 ? "K" : v < -0.55 && v > -0.75 ? "W" : Math.abs(v - 0.5) < 0.09 && x % 6 < 3 ? "W" : "K"), 1);
  }
  function block(cx, t) {
    const y = Math.round(wy(cx, t));
    poly([[cx - 10, y - 24], [cx - 5, y - 30], [cx + 13, y - 30], [cx + 8, y - 24]], 0.12, 2);
    poly([[cx + 8, y - 24], [cx + 13, y - 30], [cx + 13, y + 20], [cx + 8, y + 26]], 0.8, 2);
    box(cx - 10, y - 24, 19, 51, cyl(cx - 10, cx + 8, 0.12, 0.75), 2, 2);
    line(cx - 6, y - 21, cx - 6, y - 13, "W", 2);
    line(cx - 6, y + 14, cx - 6, y + 22, "W", 2);
    line(cx - 9, y + 24, cx + 7, y + 24, "K");
    box(cx - 11, y - 11, 21, 22, "K", 1);
    line(cx - 10, y - 8, cx + 8, y - 8, "W"); line(cx - 10, y + 7, cx + 8, y + 7, "W");
    box(cx - 3, y - 3, 5, 5, "W", 0);
    dot(cx - 1, y - 1); dot(cx, y);
  }
  function scene(f, t) {
    strap(16, 143, t);
    for (const cx of [58, 82, 106, 130]) block(cx, t);
    const by = Math.round(wy(28, t));
    box(12, by - 19, 28, 38, grad(by - 19, by + 19, 0.04, 0.55), 2, 5);
    box(20, by - 11, 12, 22, "K", 0, 2);
    line(15, by - 14, 15, by + 8, "W", 2);
    box(26, by - 3, 19, 7, 0.08, 2, 2);
    line(15, by + 16, 35, by + 16);
    const bub = [[30, 0, 4], [66, 17, 3], [96, 31, 5], [128, 8, 3], [112, 40, 2], [46, 27, 2]];
    for (const [x, lag, r] of bub) {
      const k = mod(f + lag, 48), y = 52 - k * 0.8, bx = x + Math.sin(k * 0.4 + lag) * 3;
      ell(bx, y, r + 1, r + 1, "W", 1);
      if (r > 2) { arc(bx, y, r - 1, r - 1, 0.1, 1.5, "K"); dot(bx - 1, y - 1, "K"); }
    }
    for (const [x, lag] of [[52, 12], [90, 0], [122, 29]]) {
      const k = mod(f + lag, 48);
      bead(x + Math.sin(k * 0.5) * 2, 142 - k * 0.6, k % 24 < 12 ? 2 : 1);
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
return diving_weight_belt_mono;
},
function(){
const thai_chut_thai_sash_mono = (() => {
  // 肩から金織布を斜めに掛けるタイ礼装布　12fps・48コマ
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

  const bez = (p, u) => {
    const v = 1 - u;
    return [0, 1].map(k => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]);
  };
  function scene(f, t) {
    const sway = u => Math.sin(u * 5 - t) * 3 * u;
    const tail = u => { const p = bez([[108, 28], [134, 44], [122, 84], [128, 124]], u); return [p[0] + sway(u), p[1]]; };
    const tw = u => 9 + u * 6;
    const gold = (u, v, x, y, len) => {
      const a = u * len, b = v * 3.2;
      const glint = Math.abs(mod(u * 100 - f * 100 / 48 + v * 8, 100) - 50) < 6;
      if (Math.abs(v) > 0.86) return "K";
      if (Math.abs(v) > 0.68) return mod(Math.floor(a / 2), 2) ? "K" : "W";
      if (Math.abs(v) > 0.55) return "K";
      const d = Math.abs(mod(a, 16) - 8) + Math.abs(mod(b * 4 + 8, 16) - 8);
      if (d < 2.5 || (d > 5.5 && d < 7.6)) return "W";
      if (glint) return (x + y) % 2 ? "W" : "K";
      return d > 10 ? ((x % 3 === 0 && y % 3 === 0) ? "W" : "K") : 0.86;
    };
    // 背中へ垂れる端
    ribbon(tail, tw, (u, v, x, y) => (v > 0.35 && u > 0.12 ? (v > 0.55 ? 0.92 : "K") : gold(u, v, x, y, 110)), 2, 165);
    const end = tail(1);
    box(end[0] - 15, end[1] - 4, 31, 9, (x, y) => ((x + y) % 4 < 2 ? "K" : "W"), 2);
    for (let i = -14; i <= 14; i += 4) {
      const s = Math.round(Math.sin(t + i * 0.3) * 1.6);
      line(end[0] + i, end[1] + 5, end[0] + i + s, end[1] + 17, "K", 3);
      line(end[0] + i, end[1] + 6, end[0] + i + s, end[1] + 14, "W", 1);
    }
    // 肩から斜めに流れる本体
    const main = u => {
      const p = bez([[110, 28], [78, 36], [78, 88], [34, 112]], u), s = Math.sin(u * 7 - t) * 2.5 * Math.sin(u * Math.PI);
      return [p[0] + s * 0.6, p[1] + s];
    };
    const mw = u => 11 + 10 * Math.sin(u * 2.6 + 0.25);
    ribbon(main, mw, (u, v, x, y) => gold(u, v, x, y, 118), 2, 170);
    for (const v of [-0.3, 0.32]) {
      const p = [];
      for (let i = 2; i <= 17; i++) {
        const u = i / 20, a = main(u), b = main(u + 0.01), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        p.push([a[0] - (b[1] - a[1]) / l * v * mw(u), a[1] + (b[0] - a[0]) / l * v * mw(u)]);
      }
      path(p, "K", 1);
    }
    const e = main(1), e2 = main(0.93), dx = (e[0] - e2[0]), dy = (e[1] - e2[1]), l = Math.hypot(dx, dy);
    for (let k = -3; k <= 3; k++) {
      const x = e[0] + dy / l * k * 4, y = e[1] - dx / l * k * 4, s = Math.sin(t + k * 0.7) * 1.5;
      line(x, y, x + dx / l * 13 + s, y + dy / l * 13, "K", 3);
      line(x + dx / l * 2, y + dy / l * 2, x + dx / l * 10 + s, y + dy / l * 10, "W");
    }
    // 肩のブローチ
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      ell(110 + Math.cos(a) * 10, 28 + Math.sin(a) * 10, 4, 4, "W", 2);
    }
    ell(110, 28, 9, 9, ball(110, 28, 9, 9, 0, 0.6), 2);
    ell(110, 28, 4, 4, "K", 0); dot(108, 26, "W"); dot(109, 26, "W"); dot(108, 27, "W");
    spark(64, 66, 7 * pulse(f, 4, 9, 11, 17));
    spark(118, 70, 6 * pulse(f, 20, 25, 27, 33));
    spark(48, 108, 6 * pulse(f, 32, 37, 39, 45));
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
return thai_chut_thai_sash_mono;
},
function(){
const pineapple_mint_cooler_mono = (() => {
  // 輪切りパインが映える常夏ミント水杯　12fps・48コマ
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

  function leaf(x, y, a, len, w) {
    const R = rot(x, y, a);
    poly([R(0, 0), R(len * 0.25, -w * 0.8), R(len * 0.55, -w), R(len * 0.82, -w * 0.6), R(len, 0), R(len * 0.78, w * 0.7), R(len * 0.5, w), R(len * 0.22, w * 0.7)],
      (X, Y) => { const v = -(X - x) * Math.sin(a) + (Y - y) * Math.cos(a); return v > 0 ? 0.72 : 0.3; }, 2);
    path([R(1, 0), R(len * 0.85, 0)], "W");
    for (let i = 1; i < 4; i++) { path([R(len * i * 0.2, 0), R(len * (i * 0.2 + 0.16), -w * 0.6)], "K"); path([R(len * i * 0.2, 0), R(len * (i * 0.2 + 0.16), w * 0.6)], "W"); }
  }
  function ice(x, y, a, s) {
    const R = rot(x, y, a);
    poly([R(-s, -s + 3), R(-s + 3, -s), R(s - 3, -s), R(s, -s + 3), R(s, s - 3), R(s - 3, s), R(-s + 3, s), R(-s, s - 3)], 0.04, 1);
    path([R(-s + 3, s - 3), R(s - 3, s - 3), R(s - 3, -s + 3)], 0.6);
    path([R(-s + 3, -s + 6), R(-s + 3, -s + 3), R(-s + 7, -s + 3)], "K");
  }
  function glassBase() {
    poly([[49, 50], [125, 50], [114, 140], [109, 144], [65, 144], [60, 140]], 0.02, 3);
    poly([[53, 66], [121, 66], [113, 132], [109, 135], [65, 135], [61, 132]], (x, y) => {
      const u = (x - 87) / 34;
      return u < -0.55 ? 0.1 : u > 0.6 ? 0.55 : 0.14 + (y - 66) / 240;
    }, 1);
    line(62, 139, 112, 139, 0.7, 3);
  }
  function scene(f, t) {
    // ストロー
    cap(100, 92, 126, 14, 3.5, 3.5, (x, y) => (mod(y + x * 0.4, 12) < 6 ? "K" : "W"), 2);
    leaf(100, 49, -1.45 + Math.sin(t) * 0.04, 34, 11);
    leaf(104, 50, -0.55 + Math.sin(t + 1) * 0.05, 36, 12);
    leaf(108, 52, 0.12 + Math.sin(t + 2) * 0.05, 30, 9);
    bake("glass", glassBase);
    const b = k => Math.sin(t + k) * 2.5;
    ice(75, 82 + b(0), 0.3 + Math.sin(t) * 0.08, 13);
    ice(98, 96 + b(2), -0.4 + Math.sin(t + 2) * 0.08, 13);
    ice(77, 114 + b(4), 0.65, 11);
    for (const [x, lag] of [[68, 0], [86, 14], [104, 27], [92, 38], [72, 31], [108, 7]]) {
      const k = mod(f + lag, 48), y = 130 - k * 1.25, bx = Math.round(x + Math.sin(k * 0.45 + lag) * 2);
      if (lag % 2) bead(bx, y, 2);
      else { arc(bx, y, 2, 2, 0, TAU, "K"); dot(bx - 1, y - 1, "W"); }
    }
    line(56, 68, 63, 128, "W", 3);
    line(118, 70, 112, 118, "W", 1);
    arc(87, 66, 33, 3, 0.05, Math.PI - 0.05, "K", 1);
    // 輪切りパイン
    const cx = 45, cy = 45;
    ell(cx, cy, 31, 31, (x, y) => ((x + y) % 7 < 2 || mod(x - y, 7) < 2 ? "K" : 0.35), 3);
    ell(cx, cy, 25, 25, ball(cx, cy, 30, 30, 0, 0.3), 1);
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + 0.1;
      line(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, i % 2 ? "K" : 0.55);
      dot(cx + Math.cos(a + 0.2) * 17, cy + Math.sin(a + 0.2) * 17);
    }
    ell(cx, cy, 6, 6, "W", 1);
    ell(cx, cy, 3, 3, 0.75, 1);
    spark(58, 33, 6 * pulse(f, 6, 11, 13, 19));
    spark(114, 76, 7 * pulse(f, 22, 27, 29, 35));
    spark(70, 124, 5 * pulse(f, 36, 40, 42, 47));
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
return pineapple_mint_cooler_mono;
},
function(){
const brass_sundial_ring_charm_mono = (() => {
  // 太陽で時刻を読む真鍮の日時計リング飾り　12fps・48コマ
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

  const CX = 72, CY = 91;
  function ringBase() {
    // 吊り下げ輪
    area(58, 9, 88, 40, (x, y) => { const d = Math.hypot(x - 72, y - 24); return d <= 13.5 && d >= 6.5; },
      (x, y) => { const d = Math.hypot(x - 72, y - 24); return Math.abs(d - 10) < 1.5 && x < 72 && y < 26 ? "W" : clamp((x - 62) / 26 + 0.1); }, 2);
    area(CX - 53, CY - 53, CX + 53, CY + 53, (x, y) => {
      const d = Math.hypot(x - CX, y - CY), di = Math.hypot(x - CX - 3, y - CY + 2);
      return d <= 52.4 && di >= 35;
    }, (x, y) => {
      const d = Math.hypot(x - CX, y - CY), a = Math.atan2(y - CY, x - CX);
      const di = Math.hypot(x - CX - 3, y - CY + 2);
      const m = clamp((d - 35) / (d - 35 + 52 - d + Math.max(0, 35 - di) + 0.01));
      if (d > 49) return Math.cos(a - 0.8) > 0.2 ? 0.95 : 0.4;
      if (di < 39) return Math.cos(a - 0.8) > 0 ? 0.08 : 0.85;
      if (Math.abs(d - 45) < 1.4 && a > 2.9) return "W";
      if (Math.abs(d - 45) < 1.4 && a < -1.9) return "W";
      return 0.12 + 0.62 * clamp(0.5 - Math.cos(a + 2.25) * 0.5) + Math.abs(m - 0.5) * 0.25;
    }, 3);
    for (let i = 0; i <= 14; i++) {
      const a = 0.25 + i * 0.165, r = i % 7 === 0 ? 46 : i % 2 ? 41 : 43;
      line(CX + Math.cos(a) * 37, CY + Math.sin(a) * 37, CX + Math.cos(a) * r, CY + Math.sin(a) * r, "K", i % 7 === 0 ? 2 : 1);
    }
    box(65, 33, 15, 11, cyl(65, 79, 0.05, 0.8), 2, 2);
    line(66, 36, 78, 36); line(66, 40, 78, 40);
  }
  function scene(f, t) {
    bake("ring", ringBase);
    // 小穴を抜ける光
    const hx = 107, hy = 61;
    poly([[141, 14], [146, 19], [hx + 2, hy + 1], [hx - 1, hy - 2]], "W", 1);
    ell(hx, hy, 4, 4, "K", 1);
    ell(hx, hy, 1.6, 1.6, "W", 0);
    const tx = 59, ty = 122;
    poly([[hx - 4, hy + 2], [hx - 2, hy + 4], [tx, ty + 1], [tx - 2, ty - 1]], "W", 1);
    const k = f / 48;
    for (let j = 0; j < 3; j++) {
      const u = mod(k * 2 + j / 3, 1);
      const x = 143 + (hx - 143) * Math.min(1, u * 2.2), y = 16 + (hy - 16) * Math.min(1, u * 2.2);
      if (u < 0.45) ell(x, y, 2, 2, "W", 1);
      else {
        const v = (u - 0.45) / 0.55;
        ell(hx - 3 + (tx - hx + 2) * v, hy + 3 + (ty - hy - 3) * v, 2, 2, "W", 1);
      }
    }
    const p = 0.5 + 0.5 * Math.sin(t * 2);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.2;
      line(tx + Math.cos(a) * 5, ty + Math.sin(a) * 5, tx + Math.cos(a) * (8 + p * 4), ty + Math.sin(a) * (8 + p * 4), "K", 1);
    }
    spark(tx, ty, 4 + 4 * p);
    spark(34, 66, 7 * pulse(f, 14, 20, 22, 28));
    spark(122, 108, 5 * pulse(f, 32, 36, 38, 44));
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
return brass_sundial_ring_charm_mono;
},
function(){
const glass_seed_beads_vial_mono = (() => {
  // 虹色の極小シードビーズが詰まった小瓶　12fps・48コマ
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
    const a = Math.sin(t) * 0.11, c = Math.cos(a), s = Math.sin(a), R = rot(72, 82, a);
    const local = (x, y) => [(x - 72) * c + (y - 82) * s, (y - 82) * c - (x - 72) * s];
    const P = pts => pts.map(p => R(p[0], p[1]));
    // 瓶
    poly(P([[-17, -48], [17, -48], [17, -41], [28, -32], [28, 49], [22, 56], [-22, 56], [-28, 49], [-28, -32], [-17, -41]]), 0.02, 3);
    // 七層のビーズ
    poly(P([[-24, -28], [24, -28], [24, 49], [19, 52], [-19, 52], [-24, 49]]), (x, y) => {
      const [u, v] = local(x, y);
      const row = Math.floor((v + 28) / 5.6), col = Math.floor((u + 40 + (row % 2) * 3) / 6);
      const du = u + 40 + (row % 2) * 3 - col * 6 - 3, dv = v + 28 - row * 5.6 - 2.8;
      const layer = clamp(Math.floor((v + 28 + Math.sin(u * 0.12) * 1.5) / 12.2), 0, 6);
      const r = du * du + dv * dv;
      if (r > 8) return "K";
      const hi = du < 0 && dv < 0 && r < 5 && r > 0.6;
      const side = u > 15 ? 0.2 : 0;
      switch (layer) {
        case 0: return r > 5 && du + dv > 0 ? 0.5 : side;
        case 1: return hi ? "W" : 0.7 + side;
        case 2: return r < 1.6 ? "K" : side;
        case 3: return hi ? "W" : "K";
        case 4: return hi ? "W" : 0.4 + side;
        case 5: return du > -0.5 && du < 1 ? "K" : side;
        default: return hi ? "W" : 0.82;
      }
    }, 1);
    path(P([[-22, -31], [-22, 44]]), "W", 3);
    path(P([[-18, -38], [-13, -44]]), "K");
    path(P([[21, -30], [24, -26], [24, -10]]), "W", 1);
    // 口とコルク
    poly(P([[-21, -55], [21, -55], [21, -47], [-21, -47]]), (x, y) => { const [u] = local(x, y); return u < -10 ? 0 : u > 12 ? 0.6 : 0.15; }, 2);
    poly(P([[-18, -68], [18, -68], [15, -56], [-15, -56]]), (x, y) => {
      const [u, v] = local(x, y);
      return hash(Math.floor(u / 3 + 20), Math.floor(v / 3 + 40)) < 0.22 ? "K" : 0.28 + clamp(u / 30) * 0.5;
    }, 2);
    path(P([[-15, -66], [12, -66]]), "W", 2);
    // こぼれた粒
    for (const [x, y, d] of [[24, 136, 0], [36, 139, 0.6], [119, 138, 0.3], [130, 134, 0.85], [134, 141, 0.1]]) {
      ell(x, y, 5, 5, d, 2); dot(x, y, "K"); dot(x + 1, y, "K"); dot(x - 2, y - 2, "W"); dot(x - 3, y - 1, "W");
    }
    const tw = [[-14, -20, 0], [12, -4, 8], [-6, 14, 16], [16, 30, 24], [-16, 40, 32], [4, 48, 40], [8, -16, 28]];
    for (const [u, v, at] of tw) { const p = R(u, v); spark(p[0], p[1], 7 * pulse(mod(f - at, 48), 0, 4, 5, 11)); }
    spark(122, 50, 7 * pulse(f, 10, 16, 18, 24));
    spark(28, 70, 5 * pulse(f, 30, 35, 37, 43));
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
return glass_seed_beads_vial_mono;
},
function(){
const clavichord_table_keys_mono = (() => {
  // 繊細な鍵盤が並ぶ卓上型の古楽器クラヴィコード　12fps・48コマ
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
    // 脚
    for (const x of [22, 122]) { poly([[x, 126], [x + 12, 126], [x + 9, 143], [x + 3, 143]], cyl(x, x + 12, 0.2, 0.9), 2); }
    // 開いた蓋と風景画
    poly([[24, 20], [132, 20], [136, 68], [20, 68]], (x, y) => (mod(y + Math.sin(x * 0.13) * 3, 5) < 1 ? 0.9 : 0.55), 3);
    box(31, 27, 95, 35, grad(27, 62, 0.45, 0.02), 1);
    ell(105, 37, 6, 6, "W", 1);
    poly([[31, 55], [46, 44], [58, 50], [74, 38], [96, 56], [110, 49], [125, 57], [125, 61], [31, 61]], (x, y) => ((x * 2 + y) % 5 < 2 ? "K" : 0.2), 1);
    poly([[31, 57], [52, 52], [80, 58], [104, 54], [125, 59], [125, 61], [31, 61]], 0.75, 1);
    for (const [x, y] of [[44, 34], [62, 31]]) { ell(x, y, 8, 2, "W", 0); ell(x + 5, y - 2, 4, 2, "W", 0); }
    // 胴と響板
    poly([[18, 68], [138, 68], [142, 118], [14, 118]], 0.6, 3);
    poly([[24, 73], [132, 73], [134, 95], [22, 95]], (x, y) => (mod(x + Math.sin(y * 0.3) * 2, 9) < 1 ? 0.5 : 0.1), 2);
    // ばら形の響孔
    ell(39, 84, 8, 7, "K", 1);
    for (let i = 0; i < 6; i++) ell(39 + Math.cos(i * TAU / 6) * 4, 84 + Math.sin(i * TAU / 6) * 3.5, 1.5, 1.5, "W", 0);
    // 駒とピン
    path([[104, 74], [112, 94]], "K", 3);
    for (let x = 118; x < 131; x += 4) for (const y of [77, 84, 91]) { dot(x, y); dot(x + 1, y); }
    // 斜めに張った弦
    for (let i = 0; i < 7; i++) { line(50 + i * 9, 94, 76 + i * 9, 74, "K"); line(51 + i * 9, 94, 77 + i * 9, 74, "W"); }
    // 前板
    box(14, 116, 129, 12, (x, y) => (y < 118 ? "W" : mod(x, 13) < 1 ? 0.9 : 0.42), 2);
    for (let x = 24; x < 140; x += 18) { poly([[x, 119], [x + 4, 122], [x, 125], [x - 4, 122]], "W", 1); dot(x, 122); }
  }
  function scene(f, t) {
    bake("body", body);
    const press = [[2, 0], [6, 8], [4, 16], [9, 24], [11, 32], [7, 40]];
    const down = i => press.some(([k, at]) => k === i && mod(f - at, 48) < 7);
    box(20, 97, 117, 18, "K", 2);
    for (let i = 0; i < 14; i++) {
      const x = 22 + i * 8, d = down(i) ? 3 : 0;
      box(x, 98 + d, 7, 16, d ? 0.45 : (X, Y) => (Y > 110 ? 0.25 : "W"), 0);
      if (!d) line(x, 115, x + 6, 115, 0.5);
      line(x + 7, 98, x + 7, 114, "K");
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]) {
      const x = 27 + i * 8;
      box(x, 98, 6, 10, "K", 1);
      line(x + 1, 99, x + 1, 105, "W");
    }
    for (const [k, at] of press) {
      const p = mod(f - at, 48);
      if (p >= 14) continue;
      const s = Math.min(6, k % 7);
      const u = p / 14, x = 50 + s * 9 + 26 * u, y = 94 - 20 * u;
      line(x - 4, y + 3, x + 4, y - 3, "W", 3);
      spark(x, y, 5 * pulse(p, 0, 4, 6, 13));
    }
    // 音符
    for (const [x, lag] of [[14, 0], [140, 24]]) {
      const k = mod(f + lag, 48);
      if (k < 36) {
        const y = 58 - k, nx = x + Math.round(Math.sin(k * 0.25) * 2);
        ell(nx - 1, y + 6, 3, 2, "K", 1);
        line(nx + 2, y - 4, nx + 2, y + 6, "K", 2);
        line(nx + 2, y - 4, nx + 5, y - 1, "K", 2);
      }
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
return clavichord_table_keys_mono;
},
function(){
const food_brioche_a_tete_mono = (() => {
  // 小さな頭がちょこんと乗る黄金のブリオッシュ　12fps・48コマ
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
    // 波型の焼き型跡
    const base = [[26, 94], [130, 94], [114, 137], [108, 142], [48, 142], [42, 137]];
    poly(base, "W", 3);
    for (let i = 0; i < 9; i++) {
      const x0 = 27 + i * 11.4, x1 = x0 + 11.4, b0 = 42 + i * 8, b1 = b0 + 8, d = 0.18 + i * 0.075;
      poly([[x0, 96], [x0 + 6, 96], [b0 + 4, 141], [b0, 141]], d * 0.35, 0);
      poly([[x0 + 6, 96], [x1, 96], [b1, 141], [b0 + 4, 141]], d + 0.18, 0);
      line(x1, 96, b1, 141, "K", 2);
      line(x0 + 2, 100, b0 + 2, 136, "W");
    }
    // ふくらんだ胴
    for (const [x, y, rx, ry] of [[41, 88, 19, 15], [115, 88, 19, 15]])
      ell(x, y, rx, ry, ball(x - 3, y - 2, rx * 1.15, ry * 1.2, 0, 0.78), 2);
    for (const [x, y, rx, ry] of [[62, 85, 24, 19], [96, 85, 23, 18]])
      ell(x, y, rx, ry, ball(x - 3, y - 2, rx * 1.15, ry * 1.2, 0, 0.78), 2);
    // くびれの影
    ell(78, 66, 23, 7, 0.8, 1);
    // 頭
    ell(78, 48, 24, 22, ball(76, 46, 26, 24, 0, 0.82), 3);
    // 艶
    arc(76, 49, 17, 15, 3.5, 4.5, "W", 3);
    ell(62, 55, 1.5, 1.5, "W", 0);
    arc(58, 84, 16, 11, 3.6, 4.6, "W", 3);
    arc(96, 86, 16, 11, 4.2, 4.9, "W", 2);
    arc(38, 88, 12, 9, 3.4, 4.3, "W", 2);
    for (let i = 0; i < 70; i++) {
      const x = 34 + Math.floor(hash(i, 3) * 90), y = 72 + Math.floor(hash(i, 7) * 22);
      if (g[y * S + x] && g[y * S + x - 3] && g[y * S + x + 3]) { dot(x, y); if (i % 3 === 0) dot(x + 1, y); }
    }
  }
  function steam(x0, y0, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1) {
      const q = mod(k - f * 0.5 + seed, 24);
      if (q > 17) continue;
      list.push([x0 + Math.sin(k * 0.17 - f * TAU / 48 + seed) * 4, y0 - k, q < 3 || q > 14 || k > h - 7 ? 0.6 : 1.6]);
    }
    smoke(list);
  }
  function scene(f, t) {
    bake("body", body);
    steam(36, 62, 42, f, 0);
    steam(116, 64, 46, f, 9);
    steam(130, 68, 30, f, 17);
    const u = mod(f, 48) / 48, x = 30 + u * 120;
    if (f < 30) for (let y = 74; y < 100; y++) {
      const X = Math.round(x - (y - 74) * 0.4);
      for (let w = 0; w < 6; w++) if (g[y * S + X + w] === 1 && g[y * S + X + w - 3] && g[y * S + X + w + 3] && (X + w + y) % 2 === 0) put(X + w, y, 2);
    }
    spark(68, 36, 7 * pulse(f, 4, 10, 14, 20));
    spark(104, 80, 6 * pulse(f, 22, 27, 29, 35));
    spark(50, 116, 5 * pulse(f, 34, 39, 41, 46));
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
return food_brioche_a_tete_mono;
},
function(){
const firefly_glowing_abdomen_mono = (() => {
  // 淡く明滅するホタルの発光腹部　12fps・48コマ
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

  const AX = 0.80, AY = 0.60;
  const at = (d, w) => [48 + AX * d - AY * w, 46 + AY * d + AX * w];
  function upper() {
    // 脚
    for (const p of [[[46, 52], [26, 62], [20, 80], [12, 85]], [[58, 64], [44, 84], [46, 102], [38, 110]], [[70, 76], [62, 96], [68, 116], [60, 124]]]) {
      path(p, "K", 6); path([p[0], p[1], p[2]], "W", 1);
      ell(p[1][0], p[1][1], 3.5, 3.5, "K", 1);
    }
    // 触角
    path([[32, 28], [26, 16], [16, 12], [10, 14]], "K", 3);
    path([[42, 24], [46, 12], [56, 8 + 3]], "K", 3);
    // 頭と胸
    ell(34, 35, 14, 13, (x, y) => (hash(x >> 1, y >> 1) < 0.1 ? 0.7 : "K"), 2);
    ell(30, 36, 7, 7, ball(30, 36, 7, 7, 0.1, 0.9), 2);
    dot(28, 33, "W"); dot(29, 33, "W"); dot(28, 34, "W");
    ell(50, 46, 16, 19, (x, y) => (Math.hypot(x - 46, y - 40) < 8 ? ball(46, 40, 9, 9, 0.45, 1)(x, y) : "K"), 2, -0.93);
    arc(50, 46, 12, 15, 3.6, 4.8, "W", 2);
  }
  function wing() {
    const P = pts => pts.map(p => at(p[0], p[1]));
    poly(P([[10, -18], [24, -33], [50, -40], [76, -38], [90, -32], [66, -27], [34, -19]]), (x, y) => (mod(x - y * 0.4, 9) < 1 ? 0.55 : (x + y) % 4 === 0 && x % 2 === 0 ? 0.9 : "K"), 3);
    path(P([[20, -26], [46, -35], [74, -35]]), "W", 2);
    path(P([[26, -23], [54, -30], [82, -32]]), "W", 1);
  }
  function scene(f, t) {
    const glow = 0.5 - 0.5 * Math.cos(t);
    // 腹の節（付け根側から）
    bake("upper", upper);
    const breath = 1 + glow * 0.07;
    const seg = (d, rx, ry, tone) => {
      const c = at(d, 0);
      ell(c[0], c[1], rx, ry * breath, tone, 2, Math.atan2(AY, AX));
    };
    const lit = k => (x, y) => {
      const c = at(k.d, -5), r = Math.hypot(x - c[0], y - c[1]) / 24;
      return clamp((0.62 - glow * 0.66) * r + (r > 0.55 ? 0.2 * (1 - glow) : 0));
    };
    seg(89, 17, 21, lit({ d: 86 }));
    seg(73, 17, 25, lit({ d: 71 }));
    seg(57, 16, 27, lit({ d: 58 }));
    for (const [d, r] of [[42, 26], [28, 22]]) {
      seg(d, 14, r, (x, y) => (hash(x, y) < 0.06 ? "W" : "K"));
      const a = at(d + 7, -r * 0.6), b = at(d + 11, 0), c = at(d + 7, r * 0.65);
      path([a, b, c], "W", 2);
    }
    for (const d of [65, 81]) {
      const p = [];
      for (let i = -4; i <= 4; i++) p.push(at(d + 4 - i * i * 0.3, i * 4.6 * breath));
      path(p, glow > 0.6 ? 0.4 : "K", 1);
    }
    const h = at(66, -10);
    arc(h[0], h[1], 9, 9, 3.5, 4.8, "W", 3);
    wing();
    // 光の輪
    const c = at(74, 0);
    for (let i = 0; i < 18; i++) {
      const a = i * TAU / 18, ca = Math.cos(a), sa = Math.sin(a);
      const w = at(74, 0), rx = 33 + glow * 9;
      const x = w[0] + ca * rx, y = w[1] + sa * rx;
      const x2 = w[0] + ca * (rx + 3 + glow * (i % 2 ? 4 : 8)), y2 = w[1] + sa * (rx + 3 + glow * (i % 2 ? 4 : 8));
      if (x2 > 144 || y2 > 144 || g[Math.round(y) * S + Math.round(x)] || x < 70 && y < 84) continue;
      if (glow > 0.25) { line(x, y, x2, y2, "K", 3); line(x, y, x2, y2, "W", 1); }
      else if (i % 2 === 0) bead(x, y, 1);
    }
    spark(c[0] - 6, c[1] - 6, 8 * pulse(f, 18, 23, 26, 32));
    spark(30, 130, 5 * pulse(f, 24, 28, 30, 36));
    spark(128, 36, 5 * pulse(f, 4, 9, 11, 16));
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
return firefly_glowing_abdomen_mono;
},
function(){
const moxa_burner_box_mono = (() => {
  // 温熱が広がる木箱型の箱灸セット　12fps・48コマ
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

  const HOLES = [[52, 80], [84, 77], [66, 91], [100, 87]];
  function body() {
    // 真鍮の金網
    poly([[20, 119], [108, 119], [108, 143], [20, 143]], (x, y) => (mod(x + y, 6) < 2 || mod(x - y, 6) < 2 ? "K" : 0.12), 3);
    poly([[108, 119], [138, 101], [138, 125], [108, 143]], (x, y) => (mod(x + y, 5) < 2 || mod(x - y, 5) < 2 ? "K" : 0.5), 3);
    box(20, 119, 89, 3, 0.2, 1); box(20, 140, 89, 3, 0.55, 1);
    // 木箱
    poly([[20, 94], [108, 94], [108, 119], [20, 119]], (x, y) => {
      const w = y + Math.sin(x * 0.07) * 3 + Math.sin(x * 0.23) * 1.2;
      return mod(w, 8) < 1.1 ? 0.85 : 0.18 + hash(x >> 2, y) * 0.08;
    }, 3);
    poly([[108, 94], [138, 76], [138, 101], [108, 119]], (x, y) => (mod(y + (x - 108) * 0.6, 7) < 1.2 ? "K" : 0.58), 3);
    poly([[20, 94], [50, 70], [138, 76], [108, 94]], (x, y) => {
      const w = y - x * 0.05 + Math.sin(x * 0.09) * 2;
      return mod(w, 6) < 1 ? 0.5 : 0.03;
    }, 3);
    line(22, 95, 107, 95, "W", 2);
    // 角の組み継ぎ
    for (let y = 98; y < 116; y += 7) { box(21, y, 6, 3, 0.75, 1); box(101, y, 6, 3, 0.75, 1); }
    ell(64, 107, 9, 7, "W", 1); ell(64, 107, 6, 4, 0.75, 1); ell(64, 107, 2, 1.5, "W", 0);
  }
  function scene(f, t) {
    bake("body", body);
    HOLES.forEach(([x, y], i) => {
      ell(x, y, 8, 4, "K", 1);
      const p = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      ell(x, y + 0.5, 3 + p * 2, 1.5 + p * 0.7, (X, Y) => ((X + Y) % 2 ? "W" : p > 0.5 ? "W" : "K"), 0);
    });
    [[52, 76, 56, 0], [84, 73, 60, 11], [100, 83, 52, 27], [66, 87, 36, 37]].forEach(([x, y, h, seed], n) => {
      const list = [];
      for (let k = 0; k < h; k += 1) {
        const q = mod(k - f * 0.75 + seed, 36);
        if (q > 25) continue;
        const r = q < 4 || q > 21 || k > h - 6 ? 0.6 : 1.6;
        list.push([x + Math.sin(k * 0.14 - t + n * 2) * (1.5 + k / h * 7), y - k, r]);
      }
      smoke(list);
    });
    spark(32, 100, 6 * pulse(f, 6, 11, 13, 18));
    spark(128, 112, 6 * pulse(f, 28, 33, 35, 41));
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
return moxa_burner_box_mono;
},
function(){
const person_harbor_pilot_mono = (() => {
  // 黄色い雨合羽で船を導く港の水先案内人　12fps・48コマ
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

  function legs() {
    for (const x of [52, 76]) {
      box(x + 2, 118, 13, 18, cyl(x, x + 16, 0.6, 1), 2);
      poly([[x, 132], [x + 17, 132], [x + 19, 143], [x - 2, 143]], "K", 2);
      path([[x + 2, 134], [x + 12, 134]], "W", 2);
      line(x, 141, x + 17, 141, 0.4);
    }
  }
  function scene(f, t) {
    bake("legs", legs);
    const fl = Math.sin(t * 2) * 3, fl2 = Math.sin(t * 2 - 1.2) * 4;
    // 合羽の裾
    poly([[55, 62], [90, 62], [99, 92], [106 + fl2, 122], [92, 126 + fl * 0.4], [74, 122], [56, 127 - fl * 0.4], [40 - fl, 123], [46, 90]],
      (x, y) => {
        const u = (x - 73) / 34, fold = Math.abs(mod((x - 73) / (1 + (y - 62) / 90) + 70, 16) - 8) < 1.2 && y > 92;
        return fold ? 0.55 : clamp(u * 0.45 + 0.1 + (y - 62) / 400, 0, 0.6);
      }, 3);
    line(73, 70, 73, 122, "K", 2);
    for (const y of [100, 111]) { ell(78, y, 2, 2, "K", 0); dot(77, y - 1, "W"); }
    box(52, 103, 15, 3, "K", 0); box(84, 103, 13, 3, "K", 0);
    // 左腕と双眼鏡
    cap(56, 68, 48, 90, 7, 6, cyl(42, 62, 0, 0.45), 3);
    path([[62, 64], [66, 84]], "K", 2); path([[84, 64], [82, 84]], "K", 2);
    for (const x of [65, 84]) {
      cap(x, 82, x, 95, 7, 8, "K", 0);
      line(x - 4, 82, x - 4, 93, "W", 2);
      arc(x, 96, 6, 2, 0, Math.PI, "W", 1);
      line(x - 5, 86, x + 5, 86, "W");
    }
    line(74, 80, 74, 100, "W", 2);
    box(71, 84, 8, 5, "K", 1);
    cap(48, 90, 60, 93, 6, 5, 0.15, 2);
    ell(61, 93, 5, 5, 0.1, 2);
    // 襟
    poly([[57, 61], [73, 72], [66, 78], [53, 66]], 0.08, 2);
    poly([[89, 61], [73, 72], [81, 78], [93, 66]], 0.3, 2);
    // 顔
    ell(52, 45, 6, 10, (x, y) => ((x + y * 2) % 4 < 2 ? "K" : 0.7), 2);
    ell(94, 45, 6, 10, (x, y) => ((x + y * 2) % 4 < 2 ? "K" : 0.7), 2);
    ell(73, 45, 20, 18, (x, y) => (x > 86 && (x + y) % 2 === 0 && y % 2 === 0 ? "K" : "W"), 3);
    poly([[53, 34], [93, 34], [93, 41], [84, 37], [76, 40], [68, 36], [58, 41], [53, 44]], "K", 1);
    const blink = f >= 30 && f < 33;
    for (const x of [64, 81]) {
      if (blink) line(x - 3, 47, x + 3, 47, "K", 2);
      else { ell(x, 47, 2.5, 3.5, "K", 0); dot(x - 1, 45, "W"); }
      line(x - 4, 42, x + 3, 41);
      for (let i = -3; i <= 3; i += 3) line(x + i + (x < 73 ? -2 : 2), 55, x + i + (x < 73 ? -3 : 1), 53, "K");
    }
    path([[69, 56], [72, 58], [76, 58], [79, 55]], "K", 2);
    // 制帽
    poly([[48, 30], [52, 17], [62, 12], [86, 12], [96, 17], [99, 30]], (x, y) => (x > 86 ? 0.25 : "W"), 3);
    box(51, 27, 46, 8, "K", 2);
    poly([[55, 34], [91, 34], [86, 39], [60, 39]], (x, y) => (y === 36 && x < 76 ? "W" : "K"), 1);
    ell(73, 28, 5, 5, "W", 2); ell(73, 28, 2, 2, 0.6, 0);
    // 手旗を振る右腕
    const sw = Math.sin(t * 2), hx = 112 + sw * 5, hy = 70 - Math.abs(sw) * 3;
    cap(90, 68, 101, 84, 7, 6.5, cyl(84, 108, 0.05, 0.5), 3);
    cap(101, 84, hx, hy + 3, 6.5, 5.5, 0.18, 2);
    const a = -1.45 + sw * 0.3, tx = hx + Math.cos(a) * 50, ty = hy + Math.sin(a) * 50;
    line(hx - Math.cos(a) * 8, hy - Math.sin(a) * 8, tx, ty, "K", 4);
    line(hx, hy, tx, ty, "W", 1);
    const F = [];
    for (let i = 0; i <= 8; i++) F.push([tx + i * 3.3 - sw * i * 0.4, ty - 1 + Math.sin(i * 0.8 - t * 4) * 2.4 * i / 8]);
    for (let i = 8; i >= 0; i--) F.push([tx - Math.cos(a) * 21 + i * 3.3 - sw * i * 0.4, ty - Math.sin(a) * 21 + Math.sin(i * 0.8 - t * 4) * 2.4 * i / 8]);
    poly(F, (x, y) => ((x - y) % 8 === 0 ? "W" : 0.82), 2);
    ell(hx, hy, 5.5, 5.5, "W", 2);
    line(hx - 3, hy, hx + 3, hy);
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
return person_harbor_pilot_mono;
}
]);
