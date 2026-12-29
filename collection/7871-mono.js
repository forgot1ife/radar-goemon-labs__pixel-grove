window.pixelBatch("7871-mono",[
function(){
const trilobite_strata_core_mono = (() => {
  // 地層をくり抜いた円柱状の地質コア標本　12fps・48コマ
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

  const X0 = 44, X1 = 112;
  const bow = x => Math.sqrt(Math.max(0, 1 - ((x - 78) / 34) ** 2)) * 10;
  // 地層の境目（平らな状態の y）
  const EDGE = [30, 48, 62, 80, 94, 112, 134];
  const ROCK = [
    (x, y) => (hash(x >> 1, y >> 1) < 0.14 ? "K" : 0.05),
    (x, y) => (mod(x + y * 2, 7) < 2 ? "K" : 0.4),
    (x, y) => (x % 4 === 0 && y % 3 === 0 ? "K" : mod(x, 4) === 2 && y % 3 === 1 ? 0.6 : 0.12),
    (x, y) => (mod(y + Math.sin(x * 0.2) * 2, 4) < 1 ? "W" : 0.82),
    (x, y) => (hash(x >> 1, y >> 1) < 0.2 ? "W" : hash(y, x) < 0.2 ? "K" : 0.5),
    (x, y) => (mod(x - y, 6) < 2 ? "K" : 0.68)];
  function body() {
    // 台座
    ell(78, 138, 50, 8, 0.75, 3);
    ell(78, 135, 50, 7, (x, y) => (y < 133 ? 0.1 : 0.4), 2);
    const wave = (x, k) => (k === 0 || k === 6 ? 0 : Math.sin(x * 0.15 + k * 2.1) * 2.4 + Math.sin(x * 0.41 + k) * 1.1);
    area(X0, 22, X1, 145, (x, y) => y >= 30 - bow(x) && y <= 128 + bow(x), (x, y) => {
      const yy = y - bow(x);
      let k = 0;
      while (k < 5 && yy > EDGE[k + 1] + wave(x, k + 1) - 4) k++;
      if (k > 0 && yy - (EDGE[k] + wave(x, k) - 4) < 1.4) return "K";
      const base = val(ROCK[k], x, y);
      const u = (x - 78) / 34;
      if (u > 0.55 && dz(clamp((u - 0.55) * 1.8), x, y) === 1) return "K";
      if (u < -0.82 && (x + y) % 2 === 0) return "K";
      return base === 1 ? "K" : "W";
    }, 3);
    // 上の切り口
    ell(78, 30, 34, 10, (x, y) => {
      const r = Math.hypot((x - 78) / 34, (y - 30) / 10);
      if (hash(x >> 1, y) < 0.07) return "K";
      return mod(r * 4 + Math.sin(x * 0.3) * 0.4, 1) < 0.16 ? 0.6 : 0.03;
    }, 2);
    // 三葉虫の化石
    const cx = 77, cy = 90;
    ell(cx, cy + 3, 19, 28, 0.55, 2);
    ell(cx, cy - 14, 17, 12, ball(cx - 3, cy - 17, 20, 15, 0, 0.55), 2);
    for (const s of [-1, 1]) {
      ell(cx + s * 9, cy - 14, 3.5, 4.5, "K", 0, s * 0.4); dot(cx + s * 9 - 1, cy - 16, "W");
      line(cx + s * 16, cy - 11, cx + s * 20, cy + 6, "K", 3);
    }
    ell(cx, cy - 17, 5, 7, ball(cx - 2, cy - 20, 7, 9, 0, 0.6), 1);
    for (let i = 0; i < 7; i++) {
      const y = cy - 1 + i * 3.8, w = 17 - i * 1.9;
      path([[cx - w, y + 3], [cx - 5, y], [cx + 5, y], [cx + w, y + 3]], "K", 2);
      path([[cx - w + 1, y + 1], [cx - 6, y - 2]], "W", 1); path([[cx + 6, y - 2], [cx + w - 1, y + 1]], "W", 1);
      ell(cx, y, 4, 1.8, "W", 1);
    }
  }
  function scene(f, t) {
    bake("body", body);
    // 回るように横切る光沢
    const a = mod(f / 48, 1) * Math.PI - Math.PI / 2;
    const sx = 78 + Math.sin(a) * 34, w = Math.max(1, Math.round(Math.cos(a) * 7));
    for (let y = 24; y < 140; y++) {
      for (let k = -w; k <= w; k++) {
        const x = Math.round(sx) + k;
        if (x <= X0 + 1 || x >= X1 - 1 || y < 31 + bow(x) || y > 127 + bow(x)) continue;
        if (Math.abs(k) < w * 0.45) put(x, y, (x + y) % 4 ? 2 : g[y * S + x]);
        else if ((x + y) % 2 === 0 && y % 2 === 0) put(x, y, 2);
      }
    }
    spark(56, 38, 7 * pulse(f, 6, 11, 13, 19));
    spark(90, 74, 6 * pulse(f, 22, 27, 29, 35));
    spark(122, 62, 6 * pulse(f, 34, 39, 41, 47));
    spark(30, 108, 6 * pulse(f, 14, 19, 21, 27));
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
return trilobite_strata_core_mono;
},
function(){
const toy_stamp_roller_animals_mono = (() => {
  // 転がすと足跡が連なる木製スタンプ車　12fps・48コマ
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

  function paw(cx, cy, sy, v, rim) {
    const h = Math.max(0.5, 5 * sy);
    const k = rim ? 1.25 : 1;
    ell(cx, cy + 3 * sy * k, 5.5 * k, h * k, v, rim ? 1 : 0);
    for (const [dx, dy] of [[-7, -3], [-2.6, -7.5], [2.6, -7.5], [7, -3]]) ell(cx + dx * k, cy + dy * sy * k, 2.2 * k, Math.max(0.5, 2.6 * sy * k), v, rim ? 1 : 0);
  }
  function fork() {
    path([[116, 70], [127, 68], [129, 50], [103, 42]], "K", 8);
    path([[116, 70], [127, 68], [129, 50], [103, 42]], "W", 3);
    cap(104, 42, 92, 37, 7, 7, ball(98, 36, 12, 10, 0, 0.8), 2);
    cap(108, 41, 133, 21, 8, 9, (x, y) => {
      const v = (x - 108) * 0.65 + (y - 41) * 0.76;
      return v < -5 ? 0.3 : v < -2.5 ? "W" : v > 4 ? "K" : 0.72;
    }, 3);
    for (const k of [0.45, 0.62, 0.79]) line(108 + 25 * k - 5, 41 - 20 * k - 6, 108 + 25 * k + 5, 41 - 20 * k + 6, "K", 2);
  }
  function scene(f) {
    // 紙
    poly([[14, 118], [142, 118], [146, 144], [10, 144]], "W", 2);
    line(12, 141, 144, 141, 0.5, 2);
    // 連なる足跡（左へ送られる）
    const shift = f / 48 * 76;
    for (let i = -1; i < 6; i++) {
      const x = 118 - i * 38 - shift + 38;
      if (x > 22 && x < 134) paw(x > 0 ? x : 0, 131 + (mod(i, 2) ? 3 : -2), 0.7, 1);
    }
    bake("fork", fork);
    // ゴムローラー
    const top = 66, mid = 94, r = 27;
    box(30, top, 88, r * 2 + 2, (x, y) => {
      const q = (y - mid) / (r + 1);
      if (q < -0.72) return 0.42;
      if (q < -0.48) return 0.1;
      if (q < -0.38) return "W";
      return clamp(0.4 + Math.max(0, q) * 0.55, 0, 0.95);
    }, 3, 9);
    const roll = f / 48 * TAU * 2;
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 - roll, c = Math.cos(a);
      if (c < 0.22) continue;
      paw(i % 2 ? 91 : 56, mid + Math.sin(a) * 19, c, "W", "K");
    }
    // 側面のふた
    ell(118, mid, 8, r + 1, cyl(110, 126, 0.05, 0.8), 3);
    ell(118, mid, 3, 8, "K", 1);
    ell(30, mid, 6, r + 1, 0.7, 2);
    path([[118, mid], [128, 92], [127, 68]], "K", 7);
    path([[118, mid], [128, 92], [127, 68]], "W", 3);
    ell(119, mid, 4, 4, "W", 2);
    spark(44, 76, 7 * pulse(f, 4, 9, 11, 17));
    spark(104, 112, 5 * pulse(f, 26, 31, 33, 39));
    spark(132, 24, 5 * pulse(f, 36, 40, 42, 47));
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
return toy_stamp_roller_animals_mono;
},
function(){
const velodrome_track_bike_mono = (() => {
  // 円盤後輪が回る競技場のトラック自転車　12fps・48コマ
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

  const RW = [43, 106], FW = [114, 106], R = 29;
  function tube(a, b, r) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    cap(a[0], a[1], b[0], b[1], r, r, (x, y) => {
      let v = (x - a[0]) * nx + (y - a[1]) * ny;
      if (ny > 0) v = -v;
      return v > r * 0.45 ? "W" : v < -r * 0.3 ? 0.88 : 0.55;
    }, 2);
  }
  function frame() {
    const bb = [74, 108], seat = [62, 66], head = [100, 67], low = [103, 80];
    tube(bb, RW, 2.5); tube(seat, RW, 2);
    tube(bb, seat, 3.5); tube(seat, head, 3.5); tube(bb, low, 4.5);
    tube(head, low, 4); tube(low, FW, 2.5);
    // サドル
    cap(62, 66, 59, 56, 2.5, 2.5, cyl(58, 66, 0, 0.7), 2);
    poly([[45, 53], [56, 50], [72, 52], [74, 55], [58, 57], [46, 57]], "K", 1);
    line(49, 53, 68, 53, "W", 1);
    // ドロップハンドル
    path([[100, 67], [99, 57], [108, 54]], "K", 7); path([[100, 66], [99, 57], [108, 54]], "W", 2);
    const bar = [[106, 54], [118, 54], [124, 60], [123, 68], [117, 72], [111, 70]];
    path(bar, "K", 6); path([[108, 53], [118, 53], [122, 58]], "W", 1);
  }
  function scene(f, t) {
    // バンク走路
    box(12, 137, 132, 10, (x, y) => (y < 139 ? "W" : 0.35), 2);
    for (let x = 12 - mod(f * 4, 24); x < 143; x += 24) {
      for (let k = 0; k < 11; k++) if (x + k > 13 && x + k < 142) { put(x + k, 141, 2); put(x + k, 142, 2); put(x + k, 143, 1); }
    }
    const spin = f / 48 * TAU * 4;
    // 円盤後輪
    ell(RW[0], RW[1], R, R, (x, y) => {
      const d = Math.hypot(x - RW[0], y - RW[1]), a = Math.atan2(y - RW[1], x - RW[0]);
      if (d > R - 5) return d > R - 2 ? "K" : d > R - 3.2 ? "W" : "K";
      const q = mod(a - spin, Math.PI);
      if (q < 0.34 && d > 7) return q < 0.2 || (x + y) % 2 ? "W" : "K";
      if (q > 0.5 && q < 0.62 && d > 13) return "W";
      return hash(x, y) < 0.04 ? "W" : "K";
    }, 2);
    // 三本スポークの前輪
    area(FW[0] - R - 1, FW[1] - R - 1, FW[0] + R + 1, FW[1] + R + 1, (x, y) => {
      const d = Math.hypot(x - FW[0], y - FW[1]);
      return d <= R + 0.3 && d >= R - 6;
    }, (x, y) => {
      const d = Math.hypot(x - FW[0], y - FW[1]);
      return d > R - 3 ? "K" : d > R - 4.5 ? "W" : 0.35;
    }, 2);
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 + spin / 1.5 * 1;
      const ex = FW[0] + Math.cos(a) * (R - 6), ey = FW[1] + Math.sin(a) * (R - 6);
      cap(FW[0], FW[1], ex, ey, 4.5, 2, 0.12, 2);
      line(FW[0], FW[1], ex, ey, 0.6);
    }
    bake("frame", frame);
    for (const [x, y] of [RW, FW]) { ell(x, y, 5, 5, ball(x, y, 5, 5, 0, 0.9), 2); dot(x, y); }
    // チェーンとクランク
    line(RW[0], RW[1] - 5, 74, 98, "K", 2); line(RW[0], RW[1] + 5, 74, 118, "K", 2);
    for (let i = 0; i < 6; i++) { const u = mod(i / 6 + f / 24, 1); put(RW[0] + (74 - RW[0]) * u, RW[1] - 5 + (103 - RW[1]) * u, 2); }
    const ca = f / 48 * TAU * 3;
    ell(74, 108, 11, 11, (x, y) => (Math.hypot(x - 74, y - 108) > 8 ? ((x + y) % 2 ? "K" : "W") : 0.15), 2);
    for (let i = 0; i < 5; i++) line(74, 108, 74 + Math.cos(ca + i * TAU / 5) * 7, 108 + Math.sin(ca + i * TAU / 5) * 7, "K", 2);
    for (const s of [0, Math.PI]) {
      const x = 74 + Math.cos(ca + s) * 16, y = 108 + Math.sin(ca + s) * 16;
      line(74, 108, x, y, "K", 5); line(74, 108, x, y, "W", 1);
      box(Math.round(x) - 5, Math.round(y) - 2, 11, 5, "K", 1);
      line(x - 3, y - 1, x + 3, y - 1, "W");
    }
    ell(74, 108, 3, 3, "W", 2);
    // 風を切る線
    for (const [y, lag, len] of [[40, 0, 22], [62, 9, 16], [74, 17, 24], [48, 26, 14], [32, 34, 18]]) {
      const k = mod(f + lag, 24), x = 58 - k * 1.8 - (y > 60 ? 4 : 0);
      if (k < 20 && x > 16) { line(x, y, Math.min(x + len, x + k * 3 + 2), y, "K", 3); line(x + 2, y, x + len * 0.6, y, "W", 1); }
    }
    spark(92, 74, 6 * pulse(f, 14, 19, 21, 27));
    spark(30, 92, 6 * pulse(f, 32, 37, 39, 45));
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
return velodrome_track_bike_mono;
},
function(){
const irish_flat_cap_tweed_mono = (() => {
  // 杉綾織りの落ち着いた茶色ハンチング帽　12fps・48コマ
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

  function hat(a) {
    const c = Math.cos(a), s = Math.sin(a), M = rot(79, 92, a), R = (x, y) => M(x * 0.95, y * 0.95);
    const P = pts => pts.map(p => R(p[0], p[1]));
    const local = (x, y) => [((x - 79) * c + (y - 92) * s) / 0.95, ((y - 92) * c - (x - 79) * s) / 0.95];
    // 杉綾織り。shade を足して立体感を出す
    const tweed = shade => (x, y) => {
      const [u, v] = local(x, y);
      const U = Math.round(u + 100), V = Math.round(v + 100 + u * 0.1);
      const col = Math.floor(U / 9), rest = U - col * 9;
      const d = col % 2 ? mod(V + rest, 5) : mod(V - rest, 5);
      const k = clamp(shade(u, v));
      if (rest === 0) return k > 0.3 ? "K" : 0.5;
      if (d < 2) return k < 0.12 && d === 1 ? "W" : "K";
      return clamp(k - 0.12 + (hash(U, V) < 0.08 ? 0.5 : 0));
    };
    // 裏側と後ろの縁
    poly(P([[-34, 18], [20, 22], [52, 16], [62, 8], [58, 26], [38, 33], [-10, 32]]), tweed(() => 0.8), 3);
    // つば
    poly(P([[-70, 14], [-62, 7], [-36, 8], [-6, 18], [-12, 28], [-34, 32], [-58, 28], [-69, 21]]), tweed((u, v) => 0.2 + (v - 12) / 30), 3);
    path(P([[-68, 18], [-57, 25], [-34, 29], [-13, 25]]), "K", 3);
    path(P([[-66, 15], [-56, 22], [-35, 26], [-14, 22]]), "W", 1);
    // ふくらんだ天
    const crown = P([[-55, 10], [-52, -4], [-40, -19], [-20, -31], [4, -37], [28, -35], [48, -26], [62, -11], [66, 4], [62, 14], [46, 20], [22, 22], [-4, 18], [-30, 8]]);
    poly(crown, tweed((u, v) => 0.12 + (u + 20) / 220 + (v + 14) / 72), 3);
    // 縫い目
    const seam = pts => { path(P(pts), "K", 2); path(P(pts.map(p => [p[0], p[1] + 2])), 0.15, 1); };
    seam([[4, -36], [-18, -20], [-36, -4], [-44, 8]]);
    seam([[4, -36], [26, -14], [38, 4], [40, 20]]);
    seam([[-55, 10], [-32, 6], [-4, 16], [24, 20], [48, 17], [64, 8]]);
    path(P([[-44, -12], [-26, -26], [-4, -33]]), "W", 2);
    // くるみボタン
    const b = R(4, -38);
    ell(b[0], b[1] - 2, 9, 5.5, ball(b[0] - 2, b[1] - 4, 11, 8, 0, 0.85), 2, a);
    // つば元の留め具
    const q = R(-33, 9);
    ell(q[0], q[1], 3.5, 3.5, "W", 2); dot(q[0], q[1]);
  }
  function scene(f, t) {
    // 傾きは9段階に区切って描き置きする
    const step = Math.round(Math.sin(t) * 4), a = -0.05 + step / 4 * 0.07;
    bake("hat" + step, () => hat(a));
    // 影
    ell(80, 134, 54 - step * 0.75, 4, (x, y) => ((x + y) % 2 === 0 && y % 2 === 0 ? "K" : null), 0);
    const M = rot(79, 92, a), gl = M(-28 + pulse(f, 6, 30, 30, 31) * 57, -23);
    spark(gl[0], gl[1], 7 * pulse(f, 6, 12, 24, 30));
    spark(128, 54, 6 * pulse(f, 32, 37, 39, 45));
    spark(28, 70, 5 * pulse(f, 0, 4, 6, 12));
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
return irish_flat_cap_tweed_mono;
},
function(){
const peach_bellini_flute_mono = (() => {
  // 細長い杯に桃の泡が昇る桃のベリーニ　12fps・48コマ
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

  const half = y => {
    if (y < 16 || y > 104) return 0;
    if (y < 66) return 23 - (y - 16) * 0.04;
    return 21 * Math.sqrt(Math.max(0, 1 - ((y - 66) / 39) ** 2)) * 0.82 + 3.5;
  };
  const CX = 66;
  function glass() {
    area(CX - 26, 16, CX + 26, 104, (x, y) => Math.abs(x - CX) <= half(y), "W", 3);
    // 桃色のスパークリング
    area(CX - 22, 38, CX + 22, 100, (x, y) => y >= 39 && Math.abs(x - CX) <= half(y) - 4, (x, y) => {
      const u = (x - CX) / Math.max(1, half(y) - 4);
      return clamp(0.14 + (y - 40) / 190 + (u > 0.45 ? 0.28 : u < -0.7 ? 0.14 : 0));
    }, 1);
    // 脚と台
    box(CX - 3, 105, 7, 32, cyl(CX - 3, CX + 3, 0, 0.75), 2);
    ell(CX, 140, 26, 5, (x, y) => (y > 141 ? 0.55 : x < CX - 6 ? "W" : 0.2), 2);
    poly([[CX - 8, 138], [CX - 3, 132], [CX + 3, 132], [CX + 8, 138]], 0.15, 1);
  }
  function scene(f, t) {
    bake("glass", glass);
    // 一列に昇る泡
    for (let i = 0; i < 6; i++) {
      const y = 96 - mod(f * 1.25 + i * 10, 60), x = CX + Math.round(Math.sin(y * 0.22) * 2);
      const r = y > 76 ? 1 : 2;
      ell(x, y, r, r, "W", 1);
    }
    for (const [x, lag, y0] of [[CX - 10, 0, 70], [CX + 9, 17, 82], [CX - 5, 31, 90]]) {
      const k = mod(f + lag, 48), y = y0 - k * 0.6;
      if (y > 44) { arc(x, y, 1.6, 1.6, 0, TAU, "K"); dot(x, y, "W"); }
    }
    // 泡立つ水面
    for (let i = 0; i < 10; i++) {
      const x = CX - 17 + i * 3.8;
      ell(x, 39 + Math.round(Math.sin(t * 2 + i * 2.3)), 1.8, 1.8, "W", 1);
    }
    for (let y = 22; y < 88; y++) { const x = Math.round(CX - half(y) + 4); dot(x, y, "W"); dot(x + 1, y, "W"); if (y < 70) dot(x + 2, y, "W"); }
    line(CX + 17, 22, CX + 17, 34, "K", 1);
    // 縁の白桃一切れ（半月のくし切り）
    const R = rot(91, 26, 0.42 + Math.sin(t) * 0.03), skin = [], core = [];
    for (let i = 0; i <= 16; i++) {
      const q = i / 16 * Math.PI;
      skin.push(R(Math.cos(q) * 21, Math.sin(q) * 19 - 5));
    }
    for (let i = 0; i <= 8; i++) {
      const q = i / 8 * Math.PI;
      core.push(R(Math.cos(q) * 9, Math.sin(q) * 7 - 5));
    }
    poly(skin, "W", 3);
    path(skin.slice(1, 16).map((p, i) => [p[0], p[1] - 1]), 0.7, 4);
    poly(core, (x, y) => ((x + y) % 4 < 2 && x % 2 === 0 ? "K" : 0.35), 1);
    for (let i = 1; i < 8; i++) {
      const q = i / 8 * Math.PI;
      line(...R(Math.cos(q) * 11, Math.sin(q) * 9 - 5), ...R(Math.cos(q) * 14, Math.sin(q) * 12 - 5), 0.6);
    }
    // 丸ごとの白桃
    const px = 118, py = 122;
    ell(px, py, 21, 20, ball(px - 3, py - 4, 24, 23, 0, 0.78), 3);
    arc(px + 12, py - 1, 19, 22, 2.35, 3.9, "K", 1);
    arc(px - 8, py - 6, 8, 8, 3.4, 4.5, "W", 2);
    cap(px - 2, py - 19, px - 1, py - 25, 2, 2, "K", 0);
    poly([[px, py - 23], [px + 8, py - 32], [px + 19, py - 31], [px + 13, py - 23], [px + 6, py - 21]], 0.6, 2);
    line(px + 2, py - 23, px + 15, py - 29, "W", 1);
    spark(51, 50, 6 * pulse(f, 6, 11, 13, 19));
    spark(112, 114, 7 * pulse(f, 22, 27, 29, 35));
    spark(32, 30, 6 * pulse(f, 34, 39, 41, 47));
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
return peach_bellini_flute_mono;
},
function(){
const mosaic_gazing_ball_mono = (() => {
  // モザイクの庭園ボール　1-bit 12fps 48コマ
  const P = 48;
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  let g = new Uint8Array(N * N), depth = 0, dirty0 = N, dirty1 = 0;
  const pool = [], baked = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // d は黒の密度（0=白, 1=黒）
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(d, x, y);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (y < dirty0) dirty0 = y;
    if (y > dirty1) dirty1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ax, v = ((y - cy) * ca - (x - cx) * sa) / ay;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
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
  // 太さが r0 から r1 へ変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層に描き、外側へ太さ o の輪郭を付けて重ねる
  function layer(fn, o = 2, edge = K) {
    const main = g;
    const t = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    const t0 = dirty0, b0 = dirty1;
    t.fill(0); depth++; g = t; dirty0 = N; dirty1 = 0; fn(); g = main; depth--;
    const R = Math.ceil(o), from = dirty0 * N, to = Math.min(N, dirty1 + 1) * N;
    dirty0 = Math.min(t0, dirty0 - R); dirty1 = Math.max(b0, dirty1 + R);
    for (let i = from; i < to; i++) {
      if (!t[i]) continue;
      main[i] = t[i];
      if (!o || (t[i - 1] && t[i + 1] && t[i - N] && t[i + N])) continue;
      for (let b = -R; b <= R; b++) {
        for (let a = -R; a <= R; a++) {
          if (a * a + b * b > o * o + 0.3) continue;
          const j = i + b * N + a;
          if (j >= 0 && j < t.length && !t[j]) main[j] = edge;
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let b = baked[key];
    if (!b) {
      const main = g, saved = depth;
      g = new Uint8Array(N * N); depth = saved + 1; fn(); depth = saved;
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      b = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = main;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < b.i.length; k++) {
      const j = b.i[k] + off;
      if (j >= 0 && j < g.length) g[j] = b.c[k];
    }
  }
  // 球の陰影（左上から光）
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * clamp(l * 1.25), x, y);
    };
  }
  // 軸 (x0,y0)-(x1,y1) を持つ円筒の陰影。半径 r
  function tube(x0, y0, x1, y1, r, lo = 0, hi = 0.8) {
    const ax = x1 - x0, ay = y1 - y0, L = Math.hypot(ax, ay) || 1;
    let nx = -ay / L, ny = ax / L;
    if (nx + ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1);
      return dz(lo + (hi - lo) * clamp(Math.abs(s + 0.4) * 0.8), x, y);
    };
  }
  const grad = (y0, y1, d0, d1) => (x, y) => dz(d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)), x, y);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    layer(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = r >> 1;
      for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) px(x + a, y + b, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r, P) {
    const d = (t - at + P) % P;
    if (d < 10) spark(x, y, r * Math.sin((d + 1) / 11 * Math.PI));
  }
  // 黒ふち付きの白い粒（泡・光粒・湯気）
  function bead(x, y, r, o = 1) {
    layer(() => ell(x, y, r, r, W), o);
  }

  const CX = 78, CY = 63, R = 49;
  function stand() {
    // 草
    for (const [x, s] of [[36, -1], [44, -1], [112, 1], [120, 1]]) {
      layer(() => {
        poly([[x - 4, 143], [x + s * 9, 123], [x + 3, 143]], W);
        line(x, 142, x + s * 7, 128, K);
      }, 1);
    }
    layer(() => {
      poly([[66, 108], [90, 108], [95, 128], [61, 128]], tube(78, 100, 78, 140, 18, 0.05, 0.75));
      line(63, 124, 93, 124, K);
    });
    layer(() => ell(78, 109, 22, 5, tube(78, 90, 78, 130, 24, 0, 0.7)));
    layer(() => {
      poly([[52, 130], [104, 130], [108, 143], [48, 143]], (x, y) => dz(0.12 + (x > 90 ? 0.4 : 0) + (hash(x >> 1, y >> 1) > 0.82 ? 0.35 : 0), x, y));
      line(50, 135, 106, 135, K);
      line(51, 137, 105, 137, W);
    });
  }
  function art(t) {
    bake("stand", stand);
    layer(() => {
      for (let y = CY - R; y <= CY + R; y++) {
        for (let x = CX - R; x <= CX + R; x++) {
          const u = (x - CX) / R, v = (y - CY) / R, q = u * u + v * v;
          if (q > 1) continue;
          const z = Math.sqrt(1 - q);
          // 球面の緯度経度で鏡片を区切る
          const lat = Math.asin(v) / 0.2 + 20, lon = Math.asin(clamp(u / Math.sqrt(1 - v * v), -1, 1)) / 0.22 + 20 + (Math.floor(lat) & 1) * 0.5;
          const fa = lat - Math.floor(lat), fo = lon - Math.floor(lon);
          if (fa < 0.14 || fo < 0.13) { px(x, y, q > 0.72 || u + v > 0.45 ? K : dz(0.8, x, y)); continue; }
          const id = hash(Math.floor(lon), Math.floor(lat));
          const light = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
          let d = [0, 0.2, 0.45, 0.72][Math.floor(id * 4)] + (0.5 - light) * 0.7;
          const wave = (Math.floor(id * 97) * 7 + 48 - t) % 48;
          if (wave < 6) d = wave === 2 || wave === 3 ? 0 : d - 0.35;
          if (fa < 0.34 && fo < 0.5 && light > 0.35) d = 0;
          px(x, y, dz(clamp(d), x, y));
        }
      }
    }, 2);
    twinkle(t, 2, 58, 38, 9, P);
    twinkle(t, 14, 96, 52, 7, P);
    twinkle(t, 26, 70, 76, 6, P);
    twinkle(t, 36, 110, 30, 8, P);
    twinkle(t, 20, 30, 62, 6, P);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    art(t, t / P * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mosaic_gazing_ball_mono;
},
function(){
const carded_wool_roving_mono = (() => {
  // 虹色の羊毛スライバー　1-bit 12fps 48コマ
  const P = 48;
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  let g = new Uint8Array(N * N), depth = 0, dirty0 = N, dirty1 = 0;
  const pool = [], baked = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // d は黒の密度（0=白, 1=黒）
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(d, x, y);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (y < dirty0) dirty0 = y;
    if (y > dirty1) dirty1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ax, v = ((y - cy) * ca - (x - cx) * sa) / ay;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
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
  // 太さが r0 から r1 へ変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層に描き、外側へ太さ o の輪郭を付けて重ねる
  function layer(fn, o = 2, edge = K) {
    const main = g;
    const t = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    const t0 = dirty0, b0 = dirty1;
    t.fill(0); depth++; g = t; dirty0 = N; dirty1 = 0; fn(); g = main; depth--;
    const R = Math.ceil(o), from = dirty0 * N, to = Math.min(N, dirty1 + 1) * N;
    dirty0 = Math.min(t0, dirty0 - R); dirty1 = Math.max(b0, dirty1 + R);
    for (let i = from; i < to; i++) {
      if (!t[i]) continue;
      main[i] = t[i];
      if (!o || (t[i - 1] && t[i + 1] && t[i - N] && t[i + N])) continue;
      for (let b = -R; b <= R; b++) {
        for (let a = -R; a <= R; a++) {
          if (a * a + b * b > o * o + 0.3) continue;
          const j = i + b * N + a;
          if (j >= 0 && j < t.length && !t[j]) main[j] = edge;
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let b = baked[key];
    if (!b) {
      const main = g, saved = depth;
      g = new Uint8Array(N * N); depth = saved + 1; fn(); depth = saved;
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      b = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = main;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < b.i.length; k++) {
      const j = b.i[k] + off;
      if (j >= 0 && j < g.length) g[j] = b.c[k];
    }
  }
  // 球の陰影（左上から光）
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * clamp(l * 1.25), x, y);
    };
  }
  // 軸 (x0,y0)-(x1,y1) を持つ円筒の陰影。半径 r
  function tube(x0, y0, x1, y1, r, lo = 0, hi = 0.8) {
    const ax = x1 - x0, ay = y1 - y0, L = Math.hypot(ax, ay) || 1;
    let nx = -ay / L, ny = ax / L;
    if (nx + ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1);
      return dz(lo + (hi - lo) * clamp(Math.abs(s + 0.4) * 0.8), x, y);
    };
  }
  const grad = (y0, y1, d0, d1) => (x, y) => dz(d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)), x, y);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    layer(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = r >> 1;
      for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) px(x + a, y + b, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r, P) {
    const d = (t - at + P) % P;
    if (d < 10) spark(x, y, r * Math.sin((d + 1) / 11 * Math.PI));
  }
  // 黒ふち付きの白い粒（泡・光粒・湯気）
  function bead(x, y, r, o = 1) {
    layer(() => ell(x, y, r, r, W), o);
  }

  const SP = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    SP.push([76 + u * 4 + Math.sin(u * TAU) * 34 - (1 - u) * 20 + u * 16, 126 - u * 98]);
  }
  // 各画素に最も近い芯の位置（一度だけ計算）
  const near = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let best = 1e9;
      for (let i = 0; i <= 60; i++) {
        const d = (x - SP[i][0]) ** 2 + (y - SP[i][1]) ** 2;
        if (d < best) { best = d; near[y * N + x] = i; }
      }
    }
  }
  function art(t, a) {
    const R = [];
    for (let i = 0; i <= 60; i++) R[i] = (7.5 + 9.5 * Math.pow(Math.sin(Math.PI * (i + 4) / 68), 0.7)) * (1 + 0.08 * Math.sin(a - i * 0.13));
    const rad = i => R[i];
    const side2 = (i, s, d) => {
      const j = Math.min(59, i), tx = SP[j + 1][0] - SP[j][0], ty = SP[j + 1][1] - SP[j][1], l = Math.hypot(tx, ty);
      return [SP[i][0] - ty / l * s * d, SP[i][1] + tx / l * s * d, tx / l, ty / l];
    };
    // はみ出す細い繊維
    for (let i = 1; i < 60; i += 3) {
      for (const s of [-1, 1]) {
        const r = rad(i), sway = Math.sin(a + i) * 2;
        const [x0, y0, tx, ty] = side2(i, s, r);
        const [x1, y1] = side2(i, s, r + 6 + (i % 4));
        path([[x0, y0], [x1 + tx * 3 + sway, y1 + ty * 3], [x1 + tx * 7 + sway * 2, y1 + ty * 7]], K);
      }
    }
    layer(() => {
      for (let i = 0; i <= 60; i += 2) ell(SP[i][0], SP[i][1], rad(i), rad(i), W);
      for (let i = 2; i < 60; i += 6) {
        for (const s of [-1, 1]) {
          const [x, y] = side2(Math.min(60, i + (s > 0 ? 3 : 0)), s, rad(i) * 0.72);
          ell(x, y, rad(i) * 0.42, rad(i) * 0.42, W);
        }
      }
      for (let y = 8; y < 148; y++) {
        for (let x = 12; x < 148; x++) {
          if (g[y * N + x] !== W) continue;
          const k = near[y * N + x], j = Math.min(59, k);
          const tx = SP[j + 1][0] - SP[j][0], ty = SP[j + 1][1] - SP[j][1], l = Math.sqrt(tx * tx + ty * ty);
          const side = ((x - SP[k][0]) * -ty + (y - SP[k][1]) * tx) / l / rad(k);
          const along = k + ((x - SP[k][0]) * tx + (y - SP[k][1]) * ty) / l * 0.55;
          const band = [0.04, 0.3, 0.12, 0.48, 0.68][Math.floor(clamp((along + side * 2) / 61, 0, 0.99) * 5)];
          const twist = (along * 0.34 + side * 2.6 + Math.sin(side * 5 + along * 0.2) * 0.35 + 40) % 2.4;
          let d = band + clamp(side * 0.3 + 0.04, -0.1, 0.32);
          if (twist < 0.22) d = 1;
          else if (twist < 0.75) d = 0;
          else if (twist > 2) d += 0.22;
          g[y * N + x] = dz(clamp(d), x, y);
        }
      }
    }, 2);
    for (let n = 0; n < 4; n++) {
      const f = (t + n * 12) % 48;
      const bx = [24, 124, 46, 128][n] + Math.sin(f / 7) * 3, by = [62, 82, 36, 130][n] - f * 0.35;
      if (f < 40) { path([[bx - 6, by + 2], [bx - 2, by - 1], [bx + 3, by], [bx + 6, by - 4]], K); }
    }
    twinkle(t, 8, 100, 40, 7, P);
    twinkle(t, 30, 56, 106, 7, P);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    art(t, t / P * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return carded_wool_roving_mono;
},
function(){
const gemshorn_animal_flute_mono = (() => {
  // 角笛ゲムスホルン　1-bit 12fps 48コマ
  const P = 48;
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  let g = new Uint8Array(N * N), depth = 0, dirty0 = N, dirty1 = 0;
  const pool = [], baked = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // d は黒の密度（0=白, 1=黒）
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(d, x, y);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (y < dirty0) dirty0 = y;
    if (y > dirty1) dirty1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ax, v = ((y - cy) * ca - (x - cx) * sa) / ay;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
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
  // 太さが r0 から r1 へ変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層に描き、外側へ太さ o の輪郭を付けて重ねる
  function layer(fn, o = 2, edge = K) {
    const main = g;
    const t = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    const t0 = dirty0, b0 = dirty1;
    t.fill(0); depth++; g = t; dirty0 = N; dirty1 = 0; fn(); g = main; depth--;
    const R = Math.ceil(o), from = dirty0 * N, to = Math.min(N, dirty1 + 1) * N;
    dirty0 = Math.min(t0, dirty0 - R); dirty1 = Math.max(b0, dirty1 + R);
    for (let i = from; i < to; i++) {
      if (!t[i]) continue;
      main[i] = t[i];
      if (!o || (t[i - 1] && t[i + 1] && t[i - N] && t[i + N])) continue;
      for (let b = -R; b <= R; b++) {
        for (let a = -R; a <= R; a++) {
          if (a * a + b * b > o * o + 0.3) continue;
          const j = i + b * N + a;
          if (j >= 0 && j < t.length && !t[j]) main[j] = edge;
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let b = baked[key];
    if (!b) {
      const main = g, saved = depth;
      g = new Uint8Array(N * N); depth = saved + 1; fn(); depth = saved;
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      b = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = main;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < b.i.length; k++) {
      const j = b.i[k] + off;
      if (j >= 0 && j < g.length) g[j] = b.c[k];
    }
  }
  // 球の陰影（左上から光）
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * clamp(l * 1.25), x, y);
    };
  }
  // 軸 (x0,y0)-(x1,y1) を持つ円筒の陰影。半径 r
  function tube(x0, y0, x1, y1, r, lo = 0, hi = 0.8) {
    const ax = x1 - x0, ay = y1 - y0, L = Math.hypot(ax, ay) || 1;
    let nx = -ay / L, ny = ax / L;
    if (nx + ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1);
      return dz(lo + (hi - lo) * clamp(Math.abs(s + 0.4) * 0.8), x, y);
    };
  }
  const grad = (y0, y1, d0, d1) => (x, y) => dz(d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)), x, y);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    layer(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = r >> 1;
      for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) px(x + a, y + b, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r, P) {
    const d = (t - at + P) % P;
    if (d < 10) spark(x, y, r * Math.sin((d + 1) / 11 * Math.PI));
  }
  // 黒ふち付きの白い粒（泡・光粒・湯気）
  function bead(x, y, r, o = 1) {
    layer(() => ell(x, y, r, r, W), o);
  }

  // 吹き口（左の太い端）から先端（右上の細い端）へ
  function bez(u) {
    const a = [36, 105], b = [86, 146], c = [128, 112], d = [116, 55], v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  const radius = u => 25 * (1 - u) + 4.5 * u;
  function horn() {
    layer(() => {
      const n = 110;
      for (let i = n; i >= 0; i--) {
        const u = i / n, p = bez(u), q = bez(Math.min(1, u + 0.02)), o = bez(Math.max(0, u - 0.02));
        const tx = q[0] - o[0], ty = q[1] - o[1], l = Math.hypot(tx, ty), r = radius(u);
        for (let s = -r; s <= r; s += 0.5) {
          const x = p[0] - ty / l * s, y = p[1] + tx / l * s, side = s / r;
          let d = (u < 0.62 ? 0.72 - u * 0.45 : 0.3 - (u - 0.62) * 0.5) + side * 0.3;
          if (side > -0.55 && side < -0.25) d -= 0.45;
          if (Math.floor(u * 42 + side * 1.2) % 6 === 0) d += 0.2;
          px(x, y, dz(clamp(d), Math.round(x), Math.round(y)));
        }
      }
      for (const u of [0.13, 0.17]) {
        const p = bez(u), q = bez(u + 0.02), l = Math.hypot(q[0] - p[0], q[1] - p[1]), r = radius(u);
        const nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
        line(p[0] - nx * r, p[1] - ny * r, p[0] + nx * r, p[1] + ny * r, u < 0.15 ? K : W, 2);
      }
    });
    // 吹き口の木栓
    layer(() => ell(34, 103, 13, 25, ball(34, 103, 15, 28, 0, 0.6), -0.85));
    layer(() => {
      ell(31, 100, 8, 17, (x, y) => dz((Math.hypot(x - 31, y - 100) | 0) % 4 === 0 ? 0.85 : 0.25, x, y), -0.85);
      cap(24, 92, 32, 102, 2.5, 2.5, K);
    }, 1);
    // 指孔
    for (const u of [0.28, 0.40, 0.52, 0.64]) {
      const p = bez(u);
      ell(p[0] - 1, p[1] - 3, 4.2 - u * 2, 4.2 - u * 2, W);
      ell(p[0] - 1, p[1] - 3, 3 - u * 2 + 0.4, 3 - u * 2 + 0.4, K);
    }
  }
  function note(x, y) {
    layer(() => {
      ell(x, y, 5.5, 4, K, -0.4);
      rect(x + 4, y - 17, 2, 17, K);
      path([[x + 5, y - 17], [x + 11, y - 12], [x + 9, y - 7]], K, 2);
    }, 2, W);
  }
  function art(t) {
    bake("horn", horn);
    for (let n = 0; n < 3; n++) {
      const f = (t + n * 16) % 48, k = f / 48;
      const x = 116 - k * 26 + Math.sin(k * 6) * 3, y = 47 - k * 28, rx = 7 + k * 20, ry = 2.5 + k * 5;
      if (f < 42) layer(() => {
        for (let i = 0; i < 64; i++) {
          if (k > 0.6 && i % 8 > 3) continue;
          const q = i / 64 * TAU;
          rect(x + Math.cos(q) * rx, y + Math.sin(q) * ry, 2, 2, W);
        }
      }, 1);
    }
    const b = Math.sin(t / 48 * TAU * 2);
    note(34, 45 + b * 4);
    note(64, 30 - b * 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    art(t, t / P * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gemshorn_animal_flute_mono;
},
function(){
const human_elbow_hinge_mono = (() => {
  // 肘の蝶番関節　1-bit 12fps 48コマ
  const P = 48;
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  let g = new Uint8Array(N * N), depth = 0, dirty0 = N, dirty1 = 0;
  const pool = [], baked = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // d は黒の密度（0=白, 1=黒）
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(d, x, y);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (y < dirty0) dirty0 = y;
    if (y > dirty1) dirty1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ax, v = ((y - cy) * ca - (x - cx) * sa) / ay;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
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
  // 太さが r0 から r1 へ変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層に描き、外側へ太さ o の輪郭を付けて重ねる
  function layer(fn, o = 2, edge = K) {
    const main = g;
    const t = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    const t0 = dirty0, b0 = dirty1;
    t.fill(0); depth++; g = t; dirty0 = N; dirty1 = 0; fn(); g = main; depth--;
    const R = Math.ceil(o), from = dirty0 * N, to = Math.min(N, dirty1 + 1) * N;
    dirty0 = Math.min(t0, dirty0 - R); dirty1 = Math.max(b0, dirty1 + R);
    for (let i = from; i < to; i++) {
      if (!t[i]) continue;
      main[i] = t[i];
      if (!o || (t[i - 1] && t[i + 1] && t[i - N] && t[i + N])) continue;
      for (let b = -R; b <= R; b++) {
        for (let a = -R; a <= R; a++) {
          if (a * a + b * b > o * o + 0.3) continue;
          const j = i + b * N + a;
          if (j >= 0 && j < t.length && !t[j]) main[j] = edge;
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let b = baked[key];
    if (!b) {
      const main = g, saved = depth;
      g = new Uint8Array(N * N); depth = saved + 1; fn(); depth = saved;
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      b = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = main;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < b.i.length; k++) {
      const j = b.i[k] + off;
      if (j >= 0 && j < g.length) g[j] = b.c[k];
    }
  }
  // 球の陰影（左上から光）
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * clamp(l * 1.25), x, y);
    };
  }
  // 軸 (x0,y0)-(x1,y1) を持つ円筒の陰影。半径 r
  function tube(x0, y0, x1, y1, r, lo = 0, hi = 0.8) {
    const ax = x1 - x0, ay = y1 - y0, L = Math.hypot(ax, ay) || 1;
    let nx = -ay / L, ny = ax / L;
    if (nx + ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1);
      return dz(lo + (hi - lo) * clamp(Math.abs(s + 0.4) * 0.8), x, y);
    };
  }
  const grad = (y0, y1, d0, d1) => (x, y) => dz(d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)), x, y);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    layer(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = r >> 1;
      for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) px(x + a, y + b, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r, P) {
    const d = (t - at + P) % P;
    if (d < 10) spark(x, y, r * Math.sin((d + 1) / 11 * Math.PI));
  }
  // 黒ふち付きの白い粒（泡・光粒・湯気）
  function bead(x, y, r, o = 1) {
    layer(() => ell(x, y, r, r, W), o);
  }

  function bone(x0, y0, x1, y1, r, rm) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, sh = tube(x0, y0, x1, y1, r * 1.3, 0, 0.62);
    layer(() => {
      cap(x0, y0, mx, my, r, rm, sh);
      cap(mx, my, x1, y1, rm, r, sh);
      for (let i = 0; i < 26; i++) {
        const u = 0.14 + 0.72 * hash(i, 3), v = (hash(i, 7) - 0.3) * rm;
        const L = Math.hypot(x1 - x0, y1 - y0);
        px(x0 + (x1 - x0) * u - (y1 - y0) / L * v, y0 + (y1 - y0) * u + (x1 - x0) / L * v, K);
      }
    });
  }
  function upper() {
    bone(41, 26, 45, 108, 12, 8);
    layer(() => {
      ell(32, 24, 14, 14, ball(32, 24, 15, 15, 0, 0.7));
      ell(48, 27, 10, 11, ball(48, 27, 11, 12, 0, 0.7));
    });
    arc(33, 26, 9, 9, 1.0, 2.7, K);
  }
  function art(t, a) {
    const bend = (1 - Math.cos(a)) / 2;
    const th = 0.14 - bend * 0.95;
    const jx = 52, jy = 115;
    const P2 = (d, o) => [jx + Math.cos(th) * d - Math.sin(th) * o, jy + Math.sin(th) * d + Math.cos(th) * o];
    // 尺骨（手前）と橈骨（奥）
    const r0 = P2(10, -9), r1 = P2(86, -12), u0 = P2(-9, 9), u1 = P2(84, 9);
    bone(r0[0], r0[1], r1[0], r1[1], 7.5, 4.5);
    bake("upper", upper);
    bone(u0[0], u0[1], u1[0], u1[1], 9, 5);
    layer(() => ell(r1[0], r1[1], 8, 8, ball(r1[0], r1[1], 9, 9, 0, 0.65)));
    layer(() => ell(u1[0], u1[1], 7, 7, ball(u1[0], u1[1], 8, 8, 0, 0.65)));
    layer(() => ell(48, 113, 17, 15, ball(48, 113, 18, 16, 0, 0.75)));
    layer(() => ell(jx, jy, 8, 8, W), 2);
    arc(jx, jy, 5, 5, 0, TAU, K);
    ell(jx, jy, 2, 2, K);
    // 曲がる向きを示す弧
    const e = 0.14 - 0.95 * 0.5;
    for (let i = 0; i < 14; i++) {
      const q = e - 0.5 + i / 13;
      if ((i + Math.floor(t / 4)) % 3 === 0) continue;
      bead(jx + Math.cos(q) * 92, jy + Math.sin(q) * 92, 1, 1);
    }
    twinkle(t, 4, 30, 18, 7, P);
    twinkle(t, 26, 56, 108, 6, P);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    art(t, t / P * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return human_elbow_hinge_mono;
},
function(){
const hospital_foot_stool_mono = (() => {
  // 二段の医療踏み台　1-bit 12fps 48コマ
  const P = 48;
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  let g = new Uint8Array(N * N), depth = 0, dirty0 = N, dirty1 = 0;
  const pool = [], baked = {};
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  // d は黒の密度（0=白, 1=黒）
  const dz = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const tone = d => (x, y) => dz(d, x, y);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    g[y * N + x] = v;
    if (y < dirty0) dirty0 = y;
    if (y > dirty1) dirty1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / ax, v = ((y - cy) * ca - (x - cx) * sa) / ay;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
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
  // 太さが r0 から r1 へ変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2;
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c = K, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, (w - 1) / 2, (w - 1) / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c = K, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層に描き、外側へ太さ o の輪郭を付けて重ねる
  function layer(fn, o = 2, edge = K) {
    const main = g;
    const t = pool[depth] || (pool[depth] = new Uint8Array(N * N));
    const t0 = dirty0, b0 = dirty1;
    t.fill(0); depth++; g = t; dirty0 = N; dirty1 = 0; fn(); g = main; depth--;
    const R = Math.ceil(o), from = dirty0 * N, to = Math.min(N, dirty1 + 1) * N;
    dirty0 = Math.min(t0, dirty0 - R); dirty1 = Math.max(b0, dirty1 + R);
    for (let i = from; i < to; i++) {
      if (!t[i]) continue;
      main[i] = t[i];
      if (!o || (t[i - 1] && t[i + 1] && t[i - N] && t[i + N])) continue;
      for (let b = -R; b <= R; b++) {
        for (let a = -R; a <= R; a++) {
          if (a * a + b * b > o * o + 0.3) continue;
          const j = i + b * N + a;
          if (j >= 0 && j < t.length && !t[j]) main[j] = edge;
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let b = baked[key];
    if (!b) {
      const main = g, saved = depth;
      g = new Uint8Array(N * N); depth = saved + 1; fn(); depth = saved;
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      b = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = main;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < b.i.length; k++) {
      const j = b.i[k] + off;
      if (j >= 0 && j < g.length) g[j] = b.c[k];
    }
  }
  // 球の陰影（左上から光）
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * clamp(l * 1.25), x, y);
    };
  }
  // 軸 (x0,y0)-(x1,y1) を持つ円筒の陰影。半径 r
  function tube(x0, y0, x1, y1, r, lo = 0, hi = 0.8) {
    const ax = x1 - x0, ay = y1 - y0, L = Math.hypot(ax, ay) || 1;
    let nx = -ay / L, ny = ax / L;
    if (nx + ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = clamp(((x - x0) * nx + (y - y0) * ny) / r, -1, 1);
      return dz(lo + (hi - lo) * clamp(Math.abs(s + 0.4) * 0.8), x, y);
    };
  }
  const grad = (y0, y1, d0, d1) => (x, y) => dz(d0 + (d1 - d0) * clamp((y - y0) / (y1 - y0)), x, y);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    layer(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = r >> 1;
      for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) px(x + a, y + b, W);
    }, 1);
  }
  function twinkle(t, at, x, y, r, P) {
    const d = (t - at + P) % P;
    if (d < 10) spark(x, y, r * Math.sin((d + 1) / 11 * Math.PI));
  }
  // 黒ふち付きの白い粒（泡・光粒・湯気）
  function bead(x, y, r, o = 1) {
    layer(() => ell(x, y, r, r, W), o);
  }

  function pipe(x0, y0, x1, y1) {
    layer(() => {
      cap(x0, y0, x1, y1, 4, 4, tube(x0, y0, x1, y1, 4.5, 0, 0.9));
      line(x0 - 1, y0, x1 - 1, y1, W);
    });
  }
  function foot(x, y) {
    layer(() => {
      poly([[x - 6, y], [x + 6, y], [x + 8, y + 9], [x - 8, y + 9]], K);
      line(x - 5, y + 3, x + 4, y + 3, W);
    }, 1);
  }
  function step(x0, x1, yb, yf) {
    // 天板（黒ゴム）と金属の縁
    layer(() => {
      poly([[x0 + 10, yb], [x1 - 6, yb], [x1 + 2, yf], [x0, yf]], tone(0.15));
      poly([[x0 + 13, yb + 3], [x1 - 9, yb + 3], [x1 - 3, yf - 3], [x0 + 6, yf - 3]], K);
      for (let y = yb + 5; y < yf - 4; y += 4) {
        for (let x = x0 + 12 + ((y >> 2) & 1) * 3; x < x1 - 7; x += 6) { px(x, y, W); px(x + 1, y, W); }
      }
    });
    layer(() => {
      poly([[x0, yf], [x1 + 2, yf], [x1 + 2, yf + 10], [x0, yf + 10]], grad(yf, yf + 10, 0, 0.8));
      line(x0, yf + 2, x1 + 2, yf + 2, W, 2);
      line(x0, yf + 7, x1 + 2, yf + 7, K);
    });
  }
  function upperStep() {
    pipe(64, 58, 64, 100);
    pipe(132, 58, 132, 100);
    pipe(64, 80, 132, 80);
    step(52, 134, 28, 50);
  }
  function lowerStep() {
    pipe(30, 100, 26, 134);
    pipe(114, 100, 118, 134);
    pipe(134, 74, 138, 126);
    pipe(27, 120, 117, 120);
    pipe(117, 120, 137, 108);
    foot(26, 132);
    foot(118, 132);
    foot(138, 124);
    step(14, 120, 76, 100);
  }
  function shine(t, x0, x1, y) {
    const s = x0 - 20 + (t % 24) * 9;
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 11; i++) {
        const x = s + i - j, yy = y + j;
        if (x < x0 + 1 || x > x1) continue;
        px(x, yy, i < 2 || i > 8 ? K : W);
      }
    }
  }
  function art(t) {
    bake("up", upperStep);
    shine(t, 52, 135, 51);
    bake("low", lowerStep);
    shine((t + 8) % 48, 14, 121, 101);
    twinkle(t, 6, 60, 52, 8, P);
    twinkle(t, 20, 112, 103, 8, P);
    twinkle(t, 34, 27, 104, 6, P);
    const b = Math.round(Math.sin(t / 48 * TAU * 2) * 2);
    layer(() => {
      rect(27, 30 + b, 8, 24, K);
      rect(19, 38 + b, 24, 8, K);
    }, 2, W);
    layer(() => {
      rect(29, 32 + b, 4, 20, W);
      rect(21, 40 + b, 20, 4, W);
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    art(t, t / P * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hospital_foot_stool_mono;
}
]);
