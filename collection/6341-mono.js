window.pixelBatch("6341-mono",[
function(){
const lantern_river_canal_mono = (() => {
  // 提灯ともる石橋の運河　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const grad = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L) ? K : W);
  };
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function view() {
    rrect(10, 16, 136, 124, 12, K, 2);
    // 空
    rrect(13, 19, 130, 82, 9, grad(0, 24, 0, 84, 1.04, 0.38), 0);
    for (const [x, y] of [[24, 30], [46, 24], [66, 42], [92, 27], [104, 48], [136, 58], [20, 50]]) put(x, y, W);
    ell(129, 32, 8, 8, W, 0);
    ell(133, 29, 7, 7, K, 0);
    // 町並み
    const house = (x, w, y) => {
      poly([[x, 90], [x, y], [x + w / 2, y - 9], [x + w, y], [x + w, 90]], tone(0.84), 1);
      path([[x, y], [x + w / 2, y - 9], [x + w, y]], W, 1);
      for (let yy = y + 5; yy < 74; yy += 10) for (let xx = x + 4; xx < x + w - 4; xx += 8) rrect(xx, yy, 4, 5, 0, W, 0);
    };
    house(14, 24, 58);
    house(118, 24, 62);
    // 水面
    rrect(13, 96, 130, 41, 6, grad(0, 96, 0, 136, 0.5, 0.96), 0);
    // 石の太鼓橋
    const arch = x => 100 - 24 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 36) ** 2));
    const deck = x => 82 - 20 * Math.max(0, 1 - ((x - 78) / 66) ** 2);
    const stone = (x, y) => {
      const row = Math.floor((y - deck(x)) / 7);
      if (((y - deck(x)) % 7) < 1.2 || (x + (row & 1) * 7) % 14 === 0) return K;
      return bay(x, y) < 0.1 + clamp((y - deck(x)) / 50) * 0.45 ? K : W;
    };
    shape(13, 60, 143, 101, (x, y) => y >= deck(x) && y <= 101 && !(Math.abs(x - 78) < 36 && y > arch(x)), stone, 2);
    path(arc(78, 100, 39, 27, Math.PI, TAU, 40), K, 2);
    // 欄干
    const rail = Array.from({ length: 27 }, (_, i) => [13 + i * 5, deck(13 + i * 5) - 7]);
    path(rail, K, 4);
    path(rail, W, 1.5);
    for (let x = 18; x < 142; x += 13) rrect(x - 2, deck(x) - 10, 4, 11, 1, W, 1.5);
  }
  function lantern(x, y, f, a, i) {
    const sx = x + Math.sin(a + i * 2) * 3;
    seg(x, 19, sx, y - 12, W, 1);
    const lit = (f + i * 16) % 48 < 24 ? 12 : 14;
    shape(sx - 16, y - 16, sx + 16, y + 16, (px, py) => {
      const d = Math.hypot(px - sx, (py - y) * 0.9);
      return d > 9 && d <= lit;
    }, (px, py) => (bay(px, py) < 0.3 ? W : 0), 0);
    ell(sx, y, 10, 11, ball(sx - 1, y - 1, 11, 12, 0.12, 0.95), 2);
    path(arc(sx, y, 7, 8, 2.9, 4.3, 8), W, 2);
    for (const dy of [-4, 4]) seg(sx - 8, y + dy, sx + 8, y + dy, K, 1);
    rrect(sx - 5, y - 14, 11, 4, 1, K, 1);
    rrect(sx - 5, y + 10, 11, 4, 1, K, 1);
    seg(sx, y + 14, sx, y + 19, W, 1.5);
  }
  function scene(f, a) {
    bake("view", view);
    const lamps = [[40, 40], [76, 34], [108, 46]];
    // 水面の波紋と灯の映り込み
    for (let y = 104; y <= 133; y += 5) {
      const off = Math.round(Math.sin(a + y * 0.7) * 6);
      for (let x = 16; x < 134; x += 27) {
        const xx = x + ((y * 7) % 17) + off;
        if (xx > 14 && xx < 134) seg(xx, y, xx + 6, y, W, 1);
      }
      lamps.forEach(([x], i) => {
        const w = 3 + (y - 104) * 0.18 + Math.sin(a * 2 + y * 0.5 + i) * 3;
        const cx = x + Math.sin(a * 2 + y * 0.35 + i * 2) * 4;
        if (w > 1) seg(cx - w, y - 1, cx + w, y - 1, W, 2);
      });
    }
    lamps.forEach(([x, y], i) => lantern(x, y, f, a, i));
    // 小舟の灯籠
    const bx = 78 + Math.sin(a) * 10, by = 112 + Math.sin(a * 2) * 1;
    poly([[bx - 14, by], [bx + 14, by], [bx + 8, by + 7], [bx - 8, by + 7]], tone(0.3), 2);
    rrect(bx - 5, by - 10, 10, 11, 2, W, 2);
    seg(bx, by - 8, bx, by - 2, K, 1);
    twinkle(f, 6, 66, 25, 5);
    twinkle(f, 30, 134, 74, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lantern_river_canal_mono;
},
function(){
const mossy_rune_pillar_mono = (() => {
  // 苔むす光るルーン石柱　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  const speck = (x, y) => ((x * 37 + y * 91 + x * y) % 53) === 0;
  function moss(puffs) {
    const xs = puffs.map(p => p[0]), ys = puffs.map(p => p[1]);
    const has = (x, y) => puffs.some(p => (x - p[0]) ** 2 + (y - p[1]) ** 2 <= p[2] * p[2]);
    shape(Math.min(...xs) - 12, Math.min(...ys) - 12, Math.max(...xs) + 12, Math.max(...ys) + 12, has, (x, y) => {
      if (!has(x - 2, y - 3)) return (x + y) % 3 ? W : K;
      const n = (x * 13 + y * 29 + ((x * y) % 7)) % 9;
      return n < 1 ? W : n < 6 ? K : bay(x, y) < 0.5 ? K : W;
    }, 2);
  }
  function pillar() {
    // 台座
    poly([[22, 128], [44, 118], [136, 118], [118, 128]], tone(0.12), 2.5);
    poly([[22, 128], [118, 128], [118, 140], [22, 140]], (x, y) => (speck(x, y) ? K : tone(0.4)(x, y)), 2.5);
    poly([[118, 128], [136, 118], [136, 130], [118, 140]], tone(0.75), 2.5);
    // 柱
    poly([[47, 34], [95, 34], [97, 124], [45, 124]], (x, y) => (speck(x, y) ? K : bay(x, y) < 0.06 + clamp((x - 68) / 60) * 0.3 + clamp((y - 100) / 60) * 0.3 ? K : W), 2.5);
    poly([[95, 34], [112, 24], [113, 115], [97, 124]], (x, y) => (speck(x, y) ? W : tone(0.66)(x, y)), 2.5);
    poly([[47, 34], [64, 24], [112, 24], [95, 34]], tone(0.1), 2.5);
    poly([[53, 24], [72, 12], [98, 12], [102, 24], [92, 30], [62, 30]], tone(0.25), 2.5);
    for (const c of [[[97, 52], [103, 58], [100, 66], [106, 74]], [[47, 96], [53, 99], [51, 106]], [[95, 108], [88, 112], [90, 122]]]) path(c, K, 1.5);
    seg(49, 37, 49, 120, W, 2);
  }
  const RUNES = [
    [[[-8, -7], [0, 7], [8, -7]], [[0, -9], [0, 7]]],
    [[[-7, 8], [-7, -8], [7, 0], [-7, 3]], [[3, 4], [8, 9]]],
    [[[0, -9], [-8, 0], [0, 9], [8, 0], [0, -9]], [[-4, 0], [4, 0]]],
    [[[-7, -8], [7, -8], [-7, 8], [7, 8]], [[-4, 0], [4, 0]]]
  ];
  function scene(f, a) {
    bake("pillar", pillar);
    RUNES.forEach((rune, i) => {
      const y = 112 - i * 20, x = 71;
      const t = (f - i * 8 - 4 + 48) % 48;
      const lit = t < 18;
      if (lit) {
        rrect(x - 13, y - 10, 27, 21, 4, t < 2 || t > 15 ? tone(0.6) : K, 1.5);
        for (const s of rune) path(s.map(p => [x + p[0], y + p[1]]), W, 3);
        const r = 17 + Math.min(t, 12) * 1.2;
        for (let k = -1; k <= 1; k++) {
          for (const d of [-1, 1]) {
            seg(x + d * (r + 11), y + k * 9, x + d * (r + 15 + (k ? 0 : 4)), y + k * 11, K, 2);
          }
        }
        if (t < 8) spark(x + 12, y - 9, 7 - Math.abs(t - 3));
      } else {
        for (const s of rune) {
          path(s.map(p => [x + p[0] + 1, y + p[1] + 1]), tone(0.3), 2);
          path(s.map(p => [x + p[0], y + p[1]]), K, 2);
        }
      }
    });
    moss([[56, 24, 7], [65, 27, 8], [61, 35, 6], [52, 34, 6], [50, 43, 5], [49, 51, 3]]);
    moss([[94, 16, 6], [103, 23, 9], [111, 30, 6], [108, 40, 5], [110, 49, 3]]);
    moss([[40, 120, 8], [50, 122, 9], [59, 126, 6], [31, 125, 5], [47, 112, 5]]);
    moss([[106, 116, 6], [114, 118, 8], [123, 122, 5]]);
    // 垂れる蔦
    for (const [x, y, l, p] of [[105, 40, 28, 0], [54, 30, 20, 2]]) {
      const vine = Array.from({ length: 8 }, (_, i) => [x + Math.sin(i * 0.9 + a + p) * 2 * i / 7 * 2, y + i * l / 7]);
      path(vine, K, 2);
      for (let i = 2; i < 8; i += 2) ell(vine[i][0] + (i % 4 ? 3 : -3), vine[i][1], 3, 2, tone(0.45), 1.5);
    }
    // 舞い上がる光の粒
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      const x = (i % 2 ? 126 : 30) + Math.sin(t * TAU + i) * 6, y = 108 - t * 76 - (i % 3) * 4;
      if (t > 0.1 && t < 0.85) { rrect(x - 2, y - 2, 4, 4, 1, W, 1.5); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mossy_rune_pillar_mono;
},
function(){
const embroidered_denim_vest_mono = (() => {
  // 花刺繍のデニムベスト　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function flower(x, y, r) {
    ell(x, y, r + 2.5, r + 2.5, K, 0);
    for (let i = 0; i < 5; i++) {
      const t = -Math.PI / 2 + i * TAU / 5;
      tube([[x + Math.cos(t) * 3, y + Math.sin(t) * 3], [x + Math.cos(t) * r, y + Math.sin(t) * r]], 1, r * 0.36, W, 0);
    }
    ell(x, y, r * 0.34, r * 0.34, K, 0);
    put(x, y, W);
  }
  function vest() {
    const sw = () => 0;
    const denim = dark => (x, y) => {
      const xx = x;
      const tw = (xx + y) % 4 === 0;
      const d = dark + clamp((y - 100) / 70) * 0.18;
      if (tw) return (xx * 3 + y) % 7 < 2 ? K : W;
      return bay(xx, y) < d ? K : W;
    };
    const move = p => p.map(([x, y]) => [x + sw(y), y]);
    const mirror = p => p.map(([x, y]) => [156 - x, y]);
    // 背中の内側
    poly(move([[52, 20], [104, 20], [108, 70], [112, 128], [44, 128], [48, 70]]), (x, y) => (bay(x, y) < 0.9 ? K : W), 2);
    poly(move([[66, 22], [90, 22], [78, 36]]), tone(0.45), 1);
    rrect(73 + sw(36), 36, 10, 6, 1, W, 1);
    const left = [[46, 18], [63, 17], [66, 40], [74, 62], [74, 132], [68, 138], [34, 136], [30, 128], [35, 74], [47, 62], [50, 42]];
    for (const side of [0, 1]) {
      const p = side ? mirror(left) : left;
      poly(move(p), denim(side ? 0.86 : 0.72), 2.5);
    }
    // 襟
    for (const side of [0, 1]) {
      const c = [[58, 16], [70, 19], [77, 54], [66, 48], [69, 42], [56, 36]];
      poly(move(side ? mirror(c) : c), denim(side ? 0.5 : 0.3), 2);
    }
    // ステッチ
    const stitch = (p, c = W) => {
      const m = move(p);
      for (let i = 0; i < m.length - 1; i++) {
        const [ax, ay] = m[i], [bx, by] = m[i + 1];
        const n = Math.ceil(Math.hypot(bx - ax, by - ay));
        for (let k = 0; k <= n; k++) if ((k % 6) < 3) {
          const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n;
          put(x, y, c); put(x + 1, y, c);
        }
      }
    };
    for (const s of [0, 1]) {
      const m = p => (s ? mirror(p) : p);
      stitch(m([[70, 62], [70, 130]]));
      stitch(m([[35, 129], [70, 132]]));
      stitch(m([[51, 24], [54, 44], [50, 64], [39, 75]]));
      stitch(m([[37, 98], [50, 88], [68, 92]]));
      // ポケット
      path(move(m([[41, 106], [66, 108], [65, 116], [53, 120], [42, 114], [41, 106]])), K, 1.5);
      stitch(m([[43, 109], [64, 111]]));
    }
    // 刺繍の花と葉
    for (const [x, y, r] of [[52, 76, 10], [47, 95, 8], [104, 76, 10], [109, 95, 8], [101, 126, 8]]) {
      ell(x + r, y + r * 0.8, r * 0.6, r * 0.3, W, 1.5, 0.7);
      seg(x + r - 2, y + r * 0.8 - 2, x + r + 2, y + r * 0.8 + 2, K, 1);
      flower(x, y, r);
    }
    // 銀ボタン
    for (const y of [72, 90, 108, 124]) {
      const x = 78 + sw(y);
      ell(x - 4, y, 4.5, 4.5, ball(x - 4, y, 4.5, 4.5, 0, 0.55), 2);
      put(x - 5, y - 1, K); put(x - 3, y + 1, K);
      seg(x + 3, y, x + 7, y, K, 2);
    }
  }
  function scene(f, a) {
    bake("vest", vest);
    // 裾がふわりと揺れる（下の行ほど大きくずらす）
    for (let y = 64; y < N - 2; y++) {
      const off = Math.round(Math.sin(a - y * 0.025) * (y - 64) / 76 * 6);
      if (!off) continue;
      const row = g.slice(y * N, y * N + N);
      for (let x = 0; x < N; x++) g[y * N + x] = row[x - off] || 0;
    }
    twinkle(f, 4, 74, 72, 7);
    twinkle(f, 20, 74, 108, 6);
    twinkle(f, 36, 120, 30, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return embroidered_denim_vest_mono;
},
function(){
const hot_apple_cider_mug_mono = (() => {
  // シナモン香る林檎サイダー　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const grad = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L) ? K : W);
  };
  const cyl = (x0, x1, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.12) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  function steam(x, y, h, f, ph) {
    let run = [];
    for (let k = 0; k <= h + 1; k++) {
      const on = k <= h && ((k - f + ph * 7 + 96) % 24) < 17;
      if (on) run.push([x + Math.sin(k * 0.17 - f * TAU / 24 + ph) * 4.5, y - k]);
      else if (run.length > 3) { tube(run, 2, 1, W, 1.5); run = []; }
      else run = [];
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function handle() {
    const h = bez([108, 82], [146, 74], [146, 128], [106, 122], 30);
    path(h, K, 16);
    path(h, W, 11);
    path(h.map(p => [p[0] - 2, p[1] + 2]), tone(0.45), 4);
  }
  function mugBody() {
    const clay = cyl(28, 114, 0, 0.72);
    const body = (x, y) => y >= 72 && Math.abs(x - 71) <= 43 - Math.max(0, y - 120) * 0.4 && y <= 130 + 10 * Math.sqrt(Math.max(0, 1 - ((x - 71) / 36) ** 2));
    shape(26, 72, 116, 141, body, (x, y) => (((x * 31 + y * 57 + x * y) % 61) === 0 ? K : y > 126 && y < 130 ? K : clay(x, y)), 2.5);
    // 林檎の焼き絵
    ell(64, 108, 10, 11, tone(0.7), 1.5);
    ell(76, 108, 10, 11, tone(0.7), 1.5);
    ell(70, 109, 11, 11, tone(0.7), 0);
    seg(70, 100, 72, 91, K, 2.5);
    ell(79, 93, 7, 3.5, W, 1.5, -0.4);
    path(arc(63, 107, 6, 7, 2.8, 4.4, 8), W, 2);
    for (let y = 84; y < 124; y++) { put(36, y, W); put(37, y, W); }
  }
  function scene(f, a) {
    bake("handle", handle);
    bake("body", mugBody);
    ell(71, 73, 43, 13, W, 2.5);
    ell(71, 74, 37, 9.5, grad(71, 63, 71, 86, 0.92, 0.5), 1.5);
    const b = Math.sin(a * 2) * 1.5;
    // 輪切り林檎
    ell(55, 72 + b, 18, 9, tone(0.75), 2, -0.15);
    ell(55, 71 + b, 15.5, 7, W, 0, -0.15);
    for (let i = 0; i < 5; i++) {
      const t = i * TAU / 5 - 1.4;
      seg(55, 71 + b, 55 + Math.cos(t) * 6, 71 + b + Math.sin(t) * 3, K, 1.5);
    }
    ell(55, 71 + b, 2, 1.5, K, 0);
    // シナモンスティック
    const bark = (x, y) => (((x - y * 0.2) % 5 < 1) ? K : bay(x, y) < 0.55 + clamp((x + y - 165) / 30) * 0.3 ? K : W);
    tube([[82, 77 - b], [118, 40 - b]], 6, 6, bark, 2.5);
    seg(83, 72 - b, 114, 40 - b, W, 1.5);
    ell(118, 40 - b, 6, 5, W, 2, -0.8);
    path(arc(118, 40 - b, 3, 2.5, 0.5, 5.6, 12), K, 1);
    // 水面の輪
    path(arc(85, 76, 9 + Math.sin(a * 2) * 2, 3.5, 0.2, Math.PI - 0.2, 12), W, 1);
    path(arc(71, 73, 33, 7.5, 0.6, 1.7, 14), W, 1);
    steam(41, 56, 36, f, 0);
    steam(63, 55, 40, f, 2.2);
    steam(86, 56, 32, f, 4);
    twinkle(f, 12, 44, 92, 6);
    twinkle(f, 32, 132, 50, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_apple_cider_mug_mono;
},
function(){
const wooden_acrobat_toy_mono = (() => {
  // 糸押し木製サーカス人形　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー

  function stand(push) {
    // 押しボタン
    rrect(62, 134 - push, 32, 12 + push, 4, tone(0.55), 2);
    const wood = d => (x, y) => (Math.sin(y * 1.3 + Math.sin(x * 0.07) * 3) > 0.82 ? K : bay(x, y) < d + clamp((x - 70) / 100) ? K : W);
    shape(28, 118, 128, 138, (x, y) => ((x - 78) / 48) ** 2 + ((y - 128) / 9) ** 2 <= 1 || (Math.abs(x - 78) <= 48 && y >= 120 && y <= 128), wood(0.42), 2.5);
    ell(78, 119, 48, 8, wood(0.06), 2);
    path(arc(78, 119, 36, 5, 0, TAU, 36), K, 1);
  }
  function scene(f, a) {
    const e = v => v * v * (3 - 2 * v);
    const th = f < 10 ? 0 : f < 22 ? e((f - 10) / 12) * Math.PI : f < 34 ? Math.PI : f < 46 ? Math.PI + e((f - 34) / 12) * Math.PI : 0;
    const s = Math.sin(th);
    const hop = Math.abs(s) * 7;
    const push = (f >= 7 && f < 12) || (f >= 31 && f < 36) ? 0 : 4;
    stand(push);
    const up = 0.5 - 0.5 * Math.cos(th); // 0:立ち姿 1:逆立ち
    const cy = 68 - hop + (up === 0 ? Math.sin(a * 4) * 1 : 0);
    const c = Math.cos(th), sn = Math.sin(th);
    const R = (x, y) => [78 + x * c - y * sn, cy + x * sn + y * c];
    // 糸
    for (const s2 of [-1, 1]) {
      const foot = R(s2 * 17, 45);
      for (let t = 0; t <= 1; t += 0.035) {
        const x = 78 + s2 * 36 + (foot[0] - 78 - s2 * 36) * t, y = 119 + (foot[1] - 119) * t;
        if (y > 6) put(x, y, K);
      }
    }
    const wood = (x, y) => (bay(x, y) < 0.08 + clamp((x - 80) / 40) * 0.4 ? K : W);
    const red = (x, y) => (bay(x, y) < 0.62 + clamp((x - 78) / 40) * 0.3 ? K : W);
    const limb = (p, q, r, fill) => tube([R(p[0], p[1]), R(q[0], q[1])], r, r - 1, fill, 2);
    const joint = (p, r) => { const q = R(p[0], p[1]); ell(q[0], q[1], r, r, ball(q[0], q[1], r, r, 0, 0.6), 1.5); };
    const spread = Math.abs(s) * 9;
    for (const d of [-1, 1]) {
      // 脚
      const knee = [d * (11 + spread), 26 - spread * 0.6], foot = [d * (16 + spread), 42 - spread * 0.4];
      limb([d * 7, 13], knee, 6, red);
      limb(knee, foot, 5, red);
      joint(knee, 4);
      const sh = R(foot[0] + d * 2, foot[1] + 1);
      ell(sh[0], sh[1], 8, 5, tone(0.82), 2, th);
      // 腕（逆立ちでは頭の先へ伸びて体を支える）
      const lift = 0.25 + up * 0.75;
      const elbow = [d * (25 + spread * 0.5), -12 - lift * 14];
      const hand = [d * (25 - up * 7 + spread), -20 - lift * 24];
      limb([d * 9, -12], elbow, 5.5, red);
      limb(elbow, hand, 4.5, red);
      joint(elbow, 3.5);
      joint(hand, 5.5);
    }
    poly([R(-13, -17), R(13, -17), R(10, 15), R(-10, 15)], red, 2.5);
    for (const y of [-8, 0, 8]) { const q = R(0, y); ell(q[0], q[1], 2.5, 2.5, W, 1); }
    // ひだ襟
    for (let i = -2; i <= 2; i++) { const q = R(i * 5.5, -16 + Math.abs(i)); ell(q[0], q[1], 4, 4, W, 1.5); }
    const h = R(0, -28);
    ell(h[0], h[1], 13, 13, wood, 2.5);
    for (const d of [-1, 1]) {
      const eye = R(d * 5, -29);
      ell(eye[0], eye[1], 2, 2.5, K, 0, th);
      const ch = R(d * 8, -24);
      ell(ch[0], ch[1], 2.5, 1.5, tone(0.5), 0, th);
    }
    path([R(-4, -22), R(0, -20), R(4, -22)], K, 1.5);
    // とんがり帽子
    poly([R(-10, -38), R(10, -38), R(0, -49)], (x, y) => ((x + y) % 7 < 3 ? K : W), 2);
    const tip = R(0, -50);
    ell(tip[0], tip[1], 3.5, 3.5, W, 1.5);
    // 跳ねる勢い
    if (Math.abs(s) > 0.3) {
      path(arc(78, cy, 50, 46, th - 0.5, th + 0.3, 14), K, 2);
      path(arc(78, cy, 50, 46, th + Math.PI - 0.5, th + Math.PI + 0.3, 14), K, 2);
    }
    twinkle(f, 24, 124, 40, 7);
    twinkle(f, 27, 32, 48, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_acrobat_toy_mono;
},
function(){
const kayak_double_paddle_mono = (() => {
  // 二枚羽のカヤックパドル　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  function bubble(x, y, r) {
    ell(x, y, r, r, W, 1.5);
    if (r >= 4) {
      for (let a = 0.1; a < 1.5; a += 0.15) put(x + Math.cos(a) * (r - 1.8), y + Math.sin(a) * (r - 1.8), K);
    }
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー

  function scene(f, a) {
    const th = -0.12 - Math.sin(a) * 0.5;
    const c = Math.cos(th), s = Math.sin(th);
    // u: シャフト方向, v: 幅方向
    const R = (u, v) => [78 + u * c - v * s, 78 + u * s + v * c];
    const U = (x, y) => (x - 78) * c + (y - 78) * s;
    const V = (x, y) => -(x - 78) * s + (y - 78) * c;
    tube([R(-28, 0), R(28, 0)], 3, 3, (x, y) => {
      const v = V(x, y);
      return v < -0.7 ? W : v < 1 ? tone(0.45)(x, y) : K;
    }, 2.5);
    // グリップと水切りリング
    for (const d of [-1, 1]) {
      tube([R(d * 9, 0), R(d * 17, 0)], 4, 4, (x, y) => (((U(x, y) | 0) % 4 === 0) ? W : K), 1.5);
      tube([R(d * 22, -4.5), R(d * 22, 4.5)], 2, 2, W, 2);
    }
    // 根元が細く先が丸い羽（u, 上の幅, 下の幅）
    const profile = [[25, 2.5, 2.5], [31, 4, 3.5], [37, 9, 7], [44, 14, 11], [52, 17, 14], [59, 16, 14], [63, 13, 11], [66, 8, 7], [67, 2, 2]];
    for (const d of [-1, 1]) {
      const pts = profile.map(p => R(d * p[0], -d * p[1])).concat(profile.slice().reverse().map(p => R(d * p[0], d * p[2])));
      const fill = (x, y) => {
        const u = d * U(x, y), v = d * V(x, y);
        if (u > 61) return v < -6 ? W : tone(0.8)(x, y);
        if (d < 0) return v > 1 ? tone(0.72)(x, y) : bay(x, y) < 0.34 ? K : W;
        if (u > 45 && u < 50) return tone(0.8)(x, y);
        return bay(x, y) < (v > 1 ? 0.3 : 0.02) ? K : W;
      };
      poly(pts, fill, 2.5);
      path([R(d * 27, 0), R(d * 58, 0)], K, 2.5);
      path([R(d * 29, -d * 2), R(d * 54, -d * 3)], W, 1);
      path([R(d * 40, -d * 8), R(d * 49, -d * 13), R(d * 58, -d * 12)], W, 2);
    }
    // 下がった側の羽で水しぶきが弾ける
    for (const [d, start] of [[-1, 9], [1, 33]]) {
      const t = (f - start + 48) % 48;
      if (t >= 13) continue;
      const k = t / 13;
      const bx = d < 0 ? 34 : 122, by = 120;
      for (let i = 0; i < 7; i++) {
        const dir = -2.8 + i * 0.42;
        const dist = 17 + k * (20 + (i % 3) * 7);
        const x = bx + Math.cos(dir) * dist, y = by + 6 + Math.sin(dir) * dist * 0.8 + k * k * 36;
        const r = (i % 2 ? 2 : 3.5) * (1 - k * 0.5);
        if (r > 1.4 && y < 146 && x > 15 && x < 141) bubble(x, y, r);
      }
      path(arc(bx, by + 24, 10 + k * 14, 3 + k * 3, 0.1, Math.PI - 0.1, 14), K, 2);
    }
    twinkle(f, 2, ...R(52, -12), 7);
    twinkle(f, 26, ...R(-50, 10), 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kayak_double_paddle_mono;
},
function(){
const ceramic_owl_planter_mono = (() => {
  // フクロウ形の陶器鉢飾り　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const grad = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L) ? K : W);
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  const glazeW = (x, y) => {
    const u = (x - 78) / 46, v = (y - 93) / 46;
    return bay(x, y) < clamp(u * 0.55 + v * 0.45 - 0.12) * 0.75 ? K : W;
  };
  function owl() {
    // 足
    for (const x of [58, 98]) for (let i = -1; i <= 1; i++) ell(x + i * 7, 138, 4.5, 5, tone(0.4), 2);
    // 羽角
    poly([[35, 70], [32, 41], [60, 55]], tone(0.75), 2.5);
    poly([[121, 70], [124, 41], [96, 55]], tone(0.85), 2.5);
    ell(78, 93, 46, 44, glazeW, 3);
    // 口縁
    ell(78, 54, 29, 7, tone(0.3), 2.5);
    ell(78, 54, 24, 4, K, 0);
    // 翼の青い羽模様
    for (const d of [-1, 1]) {
      tube(bez([78 + d * 38, 77], [78 + d * 50, 92], [78 + d * 44, 115], [78 + d * 28, 124]), 8, 3, d < 0 ? tone(0.55) : tone(0.75), 2);
      for (let i = 0; i < 4; i++) {
        const x = 78 + d * (40 - i * 2.5), y = 87 + i * 9;
        path([[x - 5, y - 3], [x, y + 2], [x + 5, y - 3]], W, 1.5);
      }
    }
    // お腹のうろこ模様
    for (let row = 0; row < 3; row++) {
      const n = 4 - (row === 2 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const x = 78 + (i - (n - 1) / 2) * 13, y = 108 + row * 9;
        path(arc(x, y, 5.5, 6, 0.1, Math.PI - 0.1, 10), K, 2);
        ell(x, y + 1, 2, 2, tone(0.6), 0);
      }
    }
    // 顔の輪
    for (const x of [60, 96]) {
      ell(x, 78, 18, 18, W, 2);
      ell(x, 78, 14.5, 14.5, tone(0.55), 1);
      ell(x, 78, 11, 11, W, 1.5);
    }
    path(arc(44, 92, 13, 30, 3.4, 4.2, 10), W, 2);
  }
  function leaf(x, y, ang, len, w, dark) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const p = [
      [x - uy * w * 0.5, y + ux * w * 0.5],
      [x + ux * len * 0.55 - uy * w, y + uy * len * 0.55 + ux * w],
      [x + ux * len, y + uy * len],
      [x + ux * len * 0.55 + uy * w, y + uy * len * 0.55 - ux * w],
      [x + uy * w * 0.5, y - ux * w * 0.5]
    ];
    poly(p, grad(x, y, x + ux * len, y + uy * len, dark + 0.45, dark - 0.3), 2);
    seg(x + ux * 4, y + uy * 4, x + ux * len * 0.7, y + uy * len * 0.7, W, 1);
  }
  function scene(f, a) {
    bake("owl", owl);
    const sw = Math.sin(a) * 0.08;
    // 多肉植物
    for (const [ang, len, w, d] of [[-3.0, 30, 7, 0.45], [-0.14, 30, 7, 0.5], [-2.5, 33, 8, 0.35], [-0.64, 33, 8, 0.45], [-1.95, 36, 8, 0.25], [-1.19, 36, 8, 0.35], [-1.57, 40, 9, 0.2]]) {
      leaf(78, 52, ang + sw * (1 + Math.abs(ang + 1.57) * 0.3), len, w, d);
    }
    for (const [ang, len] of [[-2.3, 18], [-0.84, 18], [-1.57, 22]]) leaf(78, 55, ang + sw * 1.6, len, 7, 0.1);
    path(arc(78, 54, 27, 6.5, 0.15, Math.PI - 0.15, 24), K, 5);
    path(arc(78, 54, 27, 6.5, 0.15, Math.PI - 0.15, 24), W, 2.5);
    // 目
    const t = f % 48;
    const shut = t >= 36 && t < 40;
    for (const x of [60, 96]) {
      if (shut) path(arc(x, 76, 7, 5, 0.2, Math.PI - 0.2, 10), K, 3);
      else {
        ell(x, 78, 7.5, 7.5, K, 0);
        const g1 = (f + (x > 78 ? 3 : 0)) % 24;
        ell(x - 2.5, 75.5, 2.5, 2.5, W, 0);
        put(x + 3, 81, W); put(x + 2, 81, W);
        if (g1 < 6) spark(x - 2, 76, [3, 4, 6, 6, 4, 3][g1]);
      }
    }
    // くちばし
    poly([[71, 89], [85, 89], [78, 103]], (x, y) => (x < 78 ? tone(0.2)(x, y) : tone(0.7)(x, y)), 2.5);
    seg(74, 91, 77, 97, W, 1.5);
    twinkle(f, 8, 126, 100, 6);
    twinkle(f, 28, 32, 30, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_owl_planter_mono;
},
function(){
const wooden_clapper_blocks_mono = (() => {
  // 音程の違う二連ウッドブロック　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  const cyl = (x0, x1, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.12) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function standArt() {
    tube([[78, 98], [78, 134]], 5, 5, cyl(72, 84, 0.1, 0.8), 2.5);
    tube([[48, 100], [110, 98]], 3.5, 3.5, tone(0.5), 2);
    tube([[78, 128], [50, 140]], 4, 3, tone(0.6), 2);
    tube([[78, 128], [106, 140]], 4, 3, tone(0.75), 2);
    ell(78, 129, 9, 5, ball(78, 129, 9, 5, 0, 0.7), 2);
  }
  function block(cx, cy, w, h, dark) {
    const x0 = cx - w / 2, y0 = cy - h / 2;
    const grain = d => (x, y) => {
      const t = Math.sin((y - cy) * 0.85 + Math.sin((x - cx) * 0.1) * 3 + Math.hypot((x - cx) * 0.2, 0));
      return bay(x, y) < d + (t > 0.75 ? 0.45 : 0) + clamp((x - cx) / w) * 0.3 ? K : W;
    };
    rrect(x0, y0, w, h, 9, grain(dark + 0.2), 2.5);
    rrect(x0 + 3, y0 + 2, w - 6, h * 0.36, 5, grain(dark - 0.1), 0);
    seg(x0 + 7, y0 + 3, x0 + w - 9, y0 + 3, W, 1.5);
    // 共鳴の切れ込み
    rrect(x0 + 8, cy, w - 16, 7, 3, K, 0);
    seg(x0 + 11, cy + 8, x0 + w - 11, cy + 8, W, 1.5);
    ell(x0 + 9, cy + 3.5, 5, 5, K, 0);
  }
  function mallet(px, py, hx, hy, k) {
    // k: 0=打った瞬間, 1=振り上げ
    const dx = hx - px, dy = hy - py;
    const ang = Math.atan2(dy, dx) + (dx > 0 ? -1 : 1) * k * 0.62;
    const len = Math.hypot(dx, dy);
    const x = px + Math.cos(ang) * len, y = py + Math.sin(ang) * len;
    tube([[px, py], [x, y]], 3, 2.5, (X, Y) => ((X + Y) % 11 < 2 ? tone(0.6)(X, Y) : W), 2);
    ell(x, y, 9, 9, ball(x, y, 9, 9, 0.05, 0.9), 2.5);
    path(arc(x, y, 6, 6, 3.4, 4.6, 8), W, 2);
  }
  function scene(f, a) {
    const since = at => (f - at + 24) % 24;
    const hitL = since(6), hitR = since(18);
    const dip = t => (t < 2 ? 3 : t < 4 ? 1 : 0);
    const swing = at => {
      const t = since(at);
      if (t < 2) return 0;
      if (t < 10) return (t - 1) / 9;
      if (t < 19) return 1;
      return (24 - t) / 6;
    };
    bake("stand", standArt);
    block(47, 93 + dip(hitL), 66, 36, 0.28);
    block(112, 93 + dip(hitR), 52, 29, 0.14);
    mallet(16, 40, 46, 67, swing(6));
    mallet(140, 40, 112, 70, swing(18));
    // 打った瞬間の音の輪
    for (const [t, x, y] of [[hitL, 46, 74], [hitR, 112, 77]]) {
      if (t >= 10) continue;
      const r = 11 + t * 2.4;
      const w = t < 4 ? 3 : 2;
      for (let i = 0; i < 6; i++) {
        const s = -Math.PI + i * Math.PI / 5 - 0.18;
        path(arc(x, y, r, r * 0.85, s, s + (t < 6 ? 0.36 : 0.18), 5), K, w, t < 4 ? 1 : 0);
      }
      if (t < 4) spark(x, y + 3, 9 - t * 2);
    }
    // 音符
    for (const [at, x, d] of [[6, 56, -1], [18, 100, 1]]) {
      const t = (f - at + 48) % 24;
      if (t > 2 && t < 20) {
        const nx = x + d * t * 0.4, ny = 46 - t * 1.4 + Math.sin(t * 0.6) * 2;
        ell(nx, ny, 4, 3.2, K, 1, -0.4);
        path([[nx + 3, ny], [nx + 3, ny - 12], [nx + 8, ny - 8]], K, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_clapper_blocks_mono;
},
function(){
const polished_tiger_eye_mono = (() => {
  // 縞模様の虎目石原石　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  const OUT = [[14, 82], [22, 54], [44, 42], [58, 20], [90, 24], [106, 42], [132, 46], [142, 74], [130, 88], [136, 108], [110, 130], [78, 128], [56, 138], [30, 122], [28, 100]];
  let cells;
  // 縞と陰影は一度だけ計算し、毎コマは光の帯だけを動かす
  function prepare() {
    cells = [];
    for (let y = 20; y <= 138; y++) {
      for (let x = 14; x <= 142; x++) {
        if (!inpoly(OUT, x, y)) continue;
        const bend = y + Math.sin(x * 0.055) * 9 + Math.sin(x * 0.19 + y * 0.03) * 2.5 - (x - 78) * 0.22;
        const band = Math.sin(bend * 0.34) + Math.sin(bend * 0.83 + 1.7) * 0.5;
        const u = (x - 78) / 62, v = (y - 78) / 58;
        const edge = clamp((u * u + v * v - 0.4) * 0.9) * clamp(u * 0.6 + v * 0.8 + 0.5);
        cells.push({
          i: y * N + x, x, y, band, b: bay(x, y),
          d: (band > 0.45 ? 0.97 : band > -0.15 ? 0.8 : band > -0.8 ? 0.55 : 0.3) + edge * 0.35,
          dx: x - 78 + (y - 78) * 0.34 + Math.sin(y * 0.55) * 2.5,
          fibre: ((x * 5 + Math.floor(y / 3) * 7) % 11) < 2
        });
      }
    }
  }
  function scene(f, a) {
    // 台座の影
    shape(30, 134, 128, 148, (x, y) => ((x - 77) / 47) ** 2 + ((y - 140) / 6) ** 2 <= 1, tone(0.45), 0);
    bake("rim", () => poly(OUT, K, 3));
    if (!cells) prepare();
    const shift = Math.sin(a) * 40;
    for (const p of cells) {
      const glow = 1 - Math.abs(p.dx - shift) / 26;
      let c;
      if (glow > 0.68) c = p.band > 0.45 && p.b < 0.3 ? K : W;
      else if (glow > 0) c = p.b < p.d - glow * 1.15 - (p.fibre ? 0.15 : 0) ? K : W;
      else c = p.b < p.d ? K : W;
      g[p.i] = c;
    }
    // 原石の面の稜線と照り返し
    path([[23, 55], [44, 45], [58, 24], [88, 27]], W, 1.5);
    path([[44, 43], [56, 58], [106, 42]], K, 1);
    path([[45, 45], [56, 60], [105, 44]], W, 1);
    path([[56, 58], [28, 100]], K, 1);
    path([[106, 43], [130, 88]], K, 1);
    path([[29, 100], [52, 108], [78, 128]], K, 1);
    path([[30, 98], [52, 106], [77, 125]], W, 1);
    path([[61, 27], [52, 40], [46, 47], [31, 55]], W, 3);
    path([[110, 126], [130, 110]], W, 2);
    twinkle(f, 0, 56, 56, 9);
    twinkle(f, 16, 122, 58, 7);
    twinkle(f, 32, 76, 112, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polished_tiger_eye_mono;
},
function(){
const bamboo_soap_dish_mono = (() => {
  // すのこ型の竹製石けん置き　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  function bubble(x, y, r) {
    ell(x, y, r, r, W, 1.5);
    if (r >= 4) {
      for (let a = 0.1; a < 1.5; a += 0.15) put(x + Math.cos(a) * (r - 1.8), y + Math.sin(a) * (r - 1.8), K);
    }
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function dish() {
    const bamboo = d => (x, y) => (((x * 3 + y * 17 + x * y) % 43) === 0 ? K : bay(x, y) < d + clamp((x - 90) / 120) ? K : W);
    // 脚
    for (const x of [22, 116]) {
      rrect(x, 128, 18, 17, 3, bamboo(0.45), 2.5);
      seg(x + 4, 131, x + 4, 141, W, 1.5);
    }
    // 下の受け皿の影
    rrect(27, 122, 102, 12, 2, tone(0.82), 2);
    // すのこの上面（奥行きのある竹の棒）
    poly([[28, 100], [128, 100], [142, 126], [14, 126]], K, 2.5);
    for (let i = 0; i < 6; i++) {
      const tl = 29 + i * 17, bl = 16 + i * 21.4;
      poly([[tl, 101], [tl + 12, 101], [bl + 16, 125], [bl, 125]], bamboo(0.06 + i * 0.035), 1);
      seg(tl + 3, 103, bl + 4, 123, W, 2);
      for (const k of [0.3, 0.78]) {
        const xa = tl + (bl - tl) * k, y = 101 + 24 * k;
        seg(xa + 1, y, xa + 12 + 4 * k, y, K, 1.5);
      }
    }
    // 前の横棒
    rrect(12, 125, 132, 10, 4, bamboo(0.26), 2.5);
    seg(16, 127, 138, 127, W, 1.5);
    for (const x of [46, 104]) { seg(x, 126, x, 134, K, 2); seg(x + 3, 126, x + 3, 134, W, 1); }
  }
  function scene(f, a) {
    bake("dish", dish);
    // 丸石けん
    ell(79, 110, 41, 7, tone(0.8), 0);
    const body = (x, y) => {
      const u = (x - 78) / 45, v = (y - 89) / 24;
      return Math.abs(u) ** 2.4 + Math.abs(v) ** 2.2 <= 1;
    };
    shape(33, 64, 123, 114, body, ball(70, 86, 52, 30, 0, 0.68), 2.5);
    // 上面と刻印
    ell(76, 80, 32, 11, (x, y) => (bay(x, y) < 0.04 + clamp((x - 80) / 80) ? K : W), 0);
    path(arc(76, 80, 32, 11, 0.15, Math.PI - 0.15, 30), tone(0.65), 2);
    path(bez([66, 80], [70, 72], [80, 72], [80, 80]), K, 2);
    path(bez([80, 80], [82, 88], [92, 86], [90, 80]), K, 2);
    path(arc(77, 80, 19, 7, 0, TAU, 36), tone(0.5), 1);
    path(bez([39, 89], [40, 78], [48, 72], [56, 70]), W, 3);
    // 石けんの根元の泡
    for (const [x, y, r] of [[37, 104, 6], [46, 109, 4.5], [115, 106, 5], [123, 101, 3.5]]) bubble(x, y, r + (Math.sin(a * 2 + x) > 0.5 ? 1 : 0));
    // ぽわんと浮かぶシャボン
    const list = [[48, 9, 0], [104, 11, 12], [70, 7, 24], [92, 6, 36], [60, 5, 6], [112, 5, 30]];
    for (const [x, r, at] of list) {
      const t = (f - at + 48) % 48;
      const y = 68 - t;
      const xx = x + Math.sin(t * 0.2 + at) * 4;
      if (t < 40) {
        const rr = r * Math.min(1, 0.35 + t / 12);
        ell(xx, y, rr, rr, (px, py) => {
          const d = Math.hypot(px - xx, py - y);
          return d > rr - 2.5 && (px - xx) + (py - y) > 0 && bay(px, py) < 0.5 ? K : W;
        }, 1.5);
        if (rr > 3) { path(arc(xx, y, rr - 2.5, rr - 2.5, 3.4, 4.5, 6), K, 1.5); }
      } else if (t < 44) {
        for (let i = 0; i < 6; i++) {
          const th = i * TAU / 6, d = r + (t - 40) * 2;
          seg(xx + Math.cos(th) * d, y + Math.sin(th) * d, xx + Math.cos(th) * (d + 3), y + Math.sin(th) * (d + 3), K, 1.5);
        }
      }
    }
    twinkle(f, 14, 44, 82, 7);
    twinkle(f, 38, 108, 90, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_soap_dish_mono;
}
]);
