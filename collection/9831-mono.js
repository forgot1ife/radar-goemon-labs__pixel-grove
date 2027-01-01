window.pixelBatch("9831-mono",[
function(){
const bld_watchtower_wood_mono = (() => {
  // 木のやぐら塔　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return mix(hi - (hi - lo) * Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  // 丸太。左上側に明かり、反対側に影と木目
  function log(x0, y0, x1, y1, w, dim) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / w;
      const u = ((x - x0) * dx + (y - y0) * dy) / L;
      if (s > 0.16) return dim ? mix(0.38, x, y) : W;
      if (s < -0.2) return mix(0.8, x, y);
      if (((u + (s > -0.02 ? 5 : 0)) % 13 + 13) % 13 < 2) return K;
      return mix(dim ? 0.62 : 0.25, x, y);
    }, 1.8);
  }
  function rope(x, y) {
    rect(x - 4, y - 4, 9, 9, (X, Y) => ((X + Y) % 4 < 1 ? K : W), 1.5);
  }
  function tower() {
    // 奥の脚と筋交い
    log(60, 70, 54, 133, 7, true);
    log(96, 70, 102, 133, 7, true);
    log(57, 88, 100, 122, 4, true);
    log(99, 88, 56, 122, 4, true);
    // 手前の脚
    log(46, 72, 27, 137, 10);
    log(110, 72, 129, 137, 10);
    log(42, 84, 119, 116, 4.5);
    log(114, 84, 37, 116, 4.5);
    rope(42, 85);
    rope(114, 85);
    rope(37, 114);
    rope(119, 114);
    // はしご
    for (let y = 82; y < 137; y += 8) line(69, y, 87, y, 3.4, W, 1.5);
    log(69, 74, 69, 138, 4.5);
    log(87, 74, 87, 138, 4.5);
    // 屋根の柱と手すり
    log(39, 44, 39, 66, 7);
    log(117, 44, 117, 66, 7);
    for (let x = 51; x <= 105; x += 13) log(x, 53, x, 66, 4);
    log(25, 52, 131, 52, 6);
    log(27, 52, 27, 66, 5);
    log(129, 52, 129, 66, 5);
    // 床板
    rect(21, 66, 115, 9, (x, y) => {
      if ((x - 21) % 14 === 0) return K;
      if (y < 68) return W;
      return mix(y > 72 ? 0.62 : 0.25, x, y);
    }, 2);
    for (let x = 28; x < 134; x += 14) ell(x, 71, 1.2, 1.2, K, 0);
    rect(30, 76, 97, 4, tone(0.75), 2);
    // かやぶき屋根
    poly([[78, 21], [141, 45], [134, 51], [22, 51], [15, 45]], (x, y) => {
      const a = Math.atan2(y - 10, x - 78) * 26;
      const band = (y - 21) % 11;
      if (band === 10) return K;
      if (((a % 3) + 3) % 3 < 0.9) return K;
      if (band < 2) return W;
      return mix(x > 96 ? 0.5 : x > 60 ? 0.25 : 0.08, x, y);
    }, 2);
    line(18, 45, 78, 21, 3, W, 1.5);
    line(78, 21, 138, 45, 3, tone(0.25), 1.5);
    // 樽
    ell(22, 127, 10, 13, (x, y) => {
      if (y === 120 || y === 121 || y === 133 || y === 134) return mix(0.88, x, y);
      if ((x - 12) % 5 === 0) return K;
      return cyl(12, 32, 0, 0.7)(x, y);
    }, 2);
    ell(22, 117, 8, 3, grad(14, 114, 30, 120, 0, 0.5), 1);
    // 草むら
    blob([[127, 137, 5], [134, 133, 7], [139, 138, 4]], ball(132, 131, 12, 10, 0, 0.75), 2);
    for (let x = 12; x < 146; x += 6) line(x, 143, x + (x % 5) - 2, 139 - (x % 3), 1.5, K, 0);
    line(13, 143, 143, 143, 1.6, K, 0);
  }
  function scene(t) {
    // はためく赤い旗
    const wave = i => Math.round(Math.sin(t / 24 * TAU * 2 - i * 0.22) * Math.min(3, i * 0.16));
    line(78, 10, 78, 24, 3, W, 1.4);
    for (let i = 0; i <= 34; i++) {
      for (let j = 0; j < 14; j++) {
        if (i > 26 && Math.abs(j - 6.5) < (i - 26) * 0.75) continue;
        add(80 + i, 10 + j + wave(i));
      }
    }
    commit((x, y) => {
      const i = x - 80, j = y - 10 - wave(i);
      if (Math.hypot(i - 13, j - 6.5) < 4) return Math.hypot(i - 13, j - 6.5) < 1.7 ? K : W;
      if (j < 2) return mix(0.25, x, y);
      return mix(Math.sin(t / 24 * TAU * 2 - i * 0.22) > 0.35 ? 0.88 : 0.66, x, y);
    }, 2);
    layer("tower", tower);
    // 揺れる吊りランタン
    const a = Math.sin(t / 24 * TAU) * 0.2;
    const lx = 133 + Math.sin(a) * 18, ly = 48 + Math.cos(a) * 26;
    line(133, 48, lx, ly - 7, 1.4, W, 1);
    poly([[lx - 6, ly - 6], [lx, ly - 11], [lx + 6, ly - 6]], tone(0.75), 1.5);
    ell(lx, ly + 1, 6, 7, (x, y) => mix(Math.hypot(x - lx, y - ly - 1) > (t % 8 < 4 ? 3.5 : 4.5) ? 0.25 : 0, x, y), 2);
    rect(Math.round(lx), Math.round(ly) - 4, 1, 11, K, 0);
    rect(Math.round(lx) - 5, Math.round(ly) + 8, 11, 2, K, 0);
    if (t % 16 < 8) {
      for (const q of [0.35, 1.25, 1.9, 2.8]) {
        line(lx + Math.cos(q) * 9, ly + 1 + Math.sin(q) * 10, lx + Math.cos(q) * 10.5, ly + 1 + Math.sin(q) * 12, 1.5, K, 0);
      }
    }
    twinkle(t, 8, 30, 22, 7);
    twinkle(t, 32, 136, 100, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_watchtower_wood_mono;
},
function(){
const bld_farm_silo_red_mono = (() => {
  // 赤い牧場サイロ　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return mix(hi - (hi - lo) * Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  const DX = 70, DY = 50;
  function silo() {
    // 赤い胴
    rect(41, 50, 59, 87, (x, y) => {
      if ((x - 41) % 9 === 4) return x < 66 ? W : K;
      if ((x - 41) % 9 === 5) return K;
      return cyl(41, 100, 0.4, 1)(x, y);
    }, 2);
    for (const y of [68, 100]) {
      rect(38, y, 65, 7, (x, Y) => (x % 11 === 3 && Y === y + 3 ? K : cyl(38, 103, 0, 0.75)(x, Y)), 2);
    }
    rect(38, 134, 65, 8, (x, y) => ((x + (y > 137 ? 7 : 0)) % 14 === 0 ? K : cyl(38, 103, 0.06, 0.7)(x, y)), 2);
    // 扉
    rect(49, 108, 30, 27, W, 2);
    rect(52, 111, 24, 24, tone(0.69), 1.5);
    line(52, 111, 75, 134, 2.6, W, 0);
    line(75, 111, 52, 134, 2.6, W, 0);
    rect(63, 111, 2, 24, W, 0);
    ell(60, 123, 1.5, 1.5, W, 1);
    // 小窓
    ell(62, 86, 7, 7, W, 2);
    ell(62, 86, 4, 4, tone(0.8), 1);
    rect(62, 82, 1, 9, W, 0);
    rect(58, 86, 9, 1, W, 0);
    // 干し草の俵
    poly([[104, 112], [110, 106], [144, 106], [138, 112]], (x, y) => ((x + y * 3) % 5 === 0 ? K : W), 2);
    poly([[138, 112], [144, 106], [144, 134], [138, 140]], (x, y) => ((x * 3 + y) % 5 < 2 ? K : mix(0.38, x, y)), 2);
    rect(104, 112, 34, 29, (x, y) => {
      const s = (x * 7 + Math.floor(y / 3) * 5) % 11;
      if (y % 3 === 0 && s < 6) return K;
      if (y % 3 === 1 && s < 4) return W;
      return mix(clamp((y - 112) / 50), x, y);
    }, 2);
    for (const x of [112, 128]) rect(x, 112, 4, 29, tone(0.75), 1);
    // 牧場の柵
    for (const y of [114, 128]) rect(11, y, 30, 6, (x, Y) => (Y > y + 3 ? mix(0.5, x, Y) : x % 13 === 0 ? K : W), 2);
    for (const x of [14, 29]) {
      poly([[x, 106], [x + 4, 101], [x + 8, 106], [x + 8, 141], [x, 141]], (X, y) => (X > x + 4 ? mix(0.5, X, y) : y % 11 === 0 ? K : W), 2);
    }
  }
  function scene(t) {
    layer("silo", silo);
    // はしご
    for (let y = 59; y < 134; y += 8) line(86, y, 96, y, 2.4, W, 1.4);
    line(85, 53, 85, 136, 3, W, 1.4);
    line(97, 53, 97, 136, 3, W, 1.4);
    // 銀のドームと滑る光沢
    const sweep = (t % 24) * 4.5 + 18;
    addPoly([[DX - 32, DY], [DX + 32, DY]]);
    for (let y = DY - 31; y <= DY; y++) {
      const w = 32.5 * Math.sqrt(Math.max(0, 1 - ((DY - y) / 31.5) ** 2));
      for (let x = Math.round(DX - w); x <= Math.round(DX + w); x++) add(x, y);
    }
    commit((x, y) => {
      const u = (x - DX) / 33, v = (y - DY) / 32;
      const rim = Math.sqrt(Math.max(0, 1 - v * v));
      const lon = rim > 0.05 ? Math.asin(clamp((u / rim + 1) / 2) * 2 - 1) : 0;
      const d = x + (y - 20) * 0.55 - sweep;
      if (d >= 0 && d < 7) return W;
      if (d >= 11 && d < 13) return W;
      if (Math.abs(((lon * 3.6) % 1 + 1) % 1 - 0.5) > 0.44 && v > -0.9) return K;
      return ball(DX, DY - 4, 36, 36, 0.06, 0.8)(x, y);
    }, 2);
    rect(35, 49, 71, 6, cyl(35, 106, 0, 0.7), 2);
    // 頂上の通気口と回る風見
    rect(63, 15, 15, 7, cyl(63, 78, 0, 0.75), 2);
    line(70, 7, 70, 15, 2, W, 1.4);
    const c = Math.cos(t / 48 * TAU), len = (c >= 0 ? 1 : -1) * (5 + 11 * Math.abs(c));
    line(70 - len, 9, 70 + len, 9, 2.4, W, 1.4);
    const d = len > 0 ? 1 : -1;
    poly([[70 + len + d * 4, 9], [70 + len - d, 5], [70 + len - d, 13]], W, 1.5);
    poly([[70 - len, 9], [70 - len - d * 4, 5], [70 - len + d, 5], [70 - len + d * 4, 9]], tone(0.5), 1.4);
    // そよぐ草
    const sw = Math.round(Math.sin(t / 24 * TAU) * 2);
    for (const x of [41, 100]) {
      for (const [dx, h] of [[-5, 8], [0, 12], [5, 9]]) line(x, 143, x + dx + sw, 143 - h, 1.8, W, 1.2);
    }
    // 干し草の上のニワトリ
    const peck = t % 24 >= 14 && t % 24 < 20 ? 5 : 0;
    line(119, 100, 119, 106, 1.6, W, 1); line(126, 100, 126, 106, 1.6, W, 1);
    poly([[128, 91], [137, 82], [136, 97]], tone(0.38), 1.8);
    ell(122, 95, 10, 8, ball(121, 93, 12, 10, 0, 0.44), 2);
    ell(114, 86 + peck, 6, 6, W, 2);
    blob([[113, 79 + peck, 2], [116, 80 + peck, 2]], tone(0.75), 1.4);
    poly([[108, 86 + peck], [103, 89 + peck], [109, 90 + peck]], tone(0.25), 1.4);
    rect(112, 84 + peck, 2, 2, K, 0);
    path([[120, 94], [126, 98], [132, 94]], 1.5, K, 0);
    twinkle(t, 4, 30, 34, 7);
    twinkle(t, 28, 116, 30, 8);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_farm_silo_red_mono;
},
function(){
const bld_ice_cream_stand_mono = (() => {
  // アイス屋さんの屋台　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  function ring(cx, cy, rx, ry, th, fill, ow) {
    const ix = Math.max(0.5, rx - th), iy = Math.max(0.5, ry - th);
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        const p = (x - cx) / (ix + 0.35), q = (y - cy) / (iy + 0.35);
        if (p * p + q * q <= 1) continue;
        add(x, y);
      }
    }
    commit(fill, ow);
  }
  function cone(x, y, w, h) {
    poly([[x - w, y], [x + w, y], [x, y + h]], (X, Y) => {
      if ((X + Y) % 6 === 0 || (X - Y + 600) % 6 === 0) return K;
      return mix(X > x + 2 ? 0.44 : 0.12, X, Y);
    }, 2);
    rect(x - w - 1, y - 1, w * 2 + 3, 3, grad(x - w, y, x + w, y, 0, 0.5), 1.5);
  }
  function scoop(x, y, fill) {
    blob([[x, y, 9], [x - 6, y + 5, 3.5], [x, y + 6, 4], [x + 6, y + 5, 3.5]], fill, 2);
    ell(x - 3.5, y - 3.5, 2.4, 1.8, W, 0);
  }
  function stand() {
    // 奥の壁
    rect(30, 78, 97, 30, (x, y) => (y < 84 ? K : (x % 12 < 6 ? mix(0.88, x, y) : mix(0.75, x, y))), 2);
    // 4種類のアイス
    scoop(46, 96, ball(44, 93, 12, 12, 0, 0.38));
    scoop(68, 96, (x, y) => ((x * 3 + y * 5) % 13 === 0 ? K : mix(0.19, x, y)));
    scoop(90, 96, ball(88, 93, 12, 12, 0.38, 0.75));
    scoop(112, 96, (x, y) => ((x + (y % 8 < 4 ? 0 : 3)) % 6 === 0 && y % 4 === 1 ? K : W));
    // 柱
    for (const x of [22, 126]) {
      rect(x, 76, 8, 24, (X, y) => (((y + X) % 10) < 4 ? mix(0.5, X, y) : W), 2);
    }
    // 台
    rect(21, 106, 115, 25, (x, y) => {
      const s = Math.floor((x - 21) / 11.5) % 2;
      if (y > 125) return mix(s ? 0.62 : 0.25, x, y);
      if (s) return mix((x - 21) % 11 < 2 ? 0.25 : 0.5, x, y);
      return W;
    }, 2);
    rect(16, 103, 125, 7, (x, y) => (y < 106 ? W : (x * 3 + y) % 17 === 0 ? K : mix(0.25, x, y)), 2);
    // 丸い看板
    ell(78, 119, 10, 10, W, 2);
    ring(78, 119, 8, 8, 1, tone(0.5), 0);
    poly([[74, 119], [82, 119], [78, 126]], (x, y) => ((x + y) % 3 === 0 ? K : W), 1.5);
    blob([[76, 116, 3], [80, 116, 3], [78, 113.5, 3]], tone(0.25), 1.4);
    // 車輪
    for (const x of [39, 117]) {
      ell(x, 132, 11, 11, tone(0.88), 2);
      ell(x, 132, 8, 8, W, 1);
      for (let k = 0; k < 6; k++) line(x, 132, x + Math.cos(k * TAU / 6 + 0.3) * 8, 132 + Math.sin(k * TAU / 6 + 0.3) * 8, 1.5, K, 0);
      ell(x, 132, 2.5, 2.5, W, 1.5);
    }
    // 持ち手
    path([[137, 112], [144, 112], [144, 122]], 3, W, 1.5);
  }
  function roof(t) {
    poly([[36, 55], [120, 55], [142, 75], [14, 75]], (x, y) => {
      const k = (y - 55) / 20, l = 36 - 22 * k, r = 120 + 22 * k;
      const s = Math.min(8, Math.floor((x - l) / (r - l + 0.01) * 9));
      if (y < 58) return W;
      return s % 2 ? mix(x > 110 ? 0.19 : 0, x, y) : mix(x > 110 ? 0.75 : 0.5, x, y);
    }, 2);
    // 風になびくフリル
    for (let s = 0; s < 9; s++) {
      const x0 = 14 + s * 128 / 9, x1 = 14 + (s + 1) * 128 / 9;
      const d = Math.sin(t / 24 * TAU - s * 0.75) * 2.4;
      const cx = (x0 + x1) / 2;
      addPoly([[x0, 76], [x1, 76], [x1, 80], [x0, 80]]);
      addEll(cx + d * 0.5, 80 + d * 0.4, (x1 - x0) / 2 - 0.5, 6);
      commit((x, y) => (s % 2 ? mix(y > 82 + d * 0.4 ? 0.19 : 0, x, y) : mix(y > 82 + d * 0.4 ? 0.69 : 0.5, x, y)), 2);
    }
  }
  function softCream(t) {
    const sway = Math.sin(t / 24 * TAU) * 3.2;
    cone(78, 40, 13, 19);
    const tier = (cx, cy, rx, ry) => {
      ell(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const swirl = v - u * 0.45;
        if (swirl > 0.12 && swirl < 0.34) return mix(0.5, x, y);
        return mix(u > 0.55 || v > 0.55 ? 0.25 : 0, x, y);
      }, 2);
    };
    tier(78 + sway * 0.15, 37, 19, 7);
    tier(78 + sway * 0.4, 29, 15, 6.5);
    tier(78 + sway * 0.7, 21.5, 10, 5.5);
    poly([[72 + sway, 18], [84 + sway, 18], [82 + sway * 1.3, 13], [79 + sway * 2, 9]], W, 2);
    line(76 + sway, 17, 81 + sway * 1.4, 13, 1.5, tone(0.5), 0);
  }
  function scene(t) {
    layer("stand", stand);
    roof(t);
    softCream(t);
    // 看板の両脇の旗
    const sw = Math.sin(t / 24 * TAU + 1.5);
    for (const [x, d] of [[37, -1], [119, 1]]) {
      line(x, 38, x, 54, 2, W, 1.4);
      poly([[x, 39], [x + d * 14, 43 + sw * 2.5], [x, 47]], tone(d > 0 ? 0.5 : 0.25), 1.8);
      ell(x, 36, 2, 2, W, 1.4);
    }
    twinkle(t, 0, 112, 24, 8);
    twinkle(t, 16, 46, 20, 7);
    twinkle(t, 32, 134, 88, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_ice_cream_stand_mono;
},
function(){
const bld_japanese_house_mono = (() => {
  // 瓦屋根の和風民家　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  // 縦に並ぶ丸瓦。中心から裾へ少し開く
  function kawara(spread, top, h) {
    return (x, y) => {
      const u = (x - 78) / (1 + spread * (y - top) / h);
      const p = ((Math.round(u) % 8) + 8) % 8;
      const lap = (y - top) % 7 === 6;
      if (p === 0) return K;
      if (p === 2 || p === 3) return lap ? K : p === 2 ? W : mix(0.25, x, y);
      if (lap) return K;
      return mix(p === 7 || p === 6 ? 0.88 : 0.62, x, y);
    };
  }
  function house() {
    // 漆喰の壁
    rect(19, 80, 118, 43, (x, y) => {
      if (y < 88) return mix(0.5, x, y);
      if (y < 91) return mix(0.25, x, y);
      return (x * 7 + y * 11) % 19 === 0 ? K : W;
    }, 2);
    // 大屋根
    poly([[45, 30], [111, 30], [133, 60], [23, 60]], kawara(0.42, 30, 30), 2);
    rect(39, 23, 79, 9, (x, y) => (y === 26 || y === 29 ? K : y === 23 || y === 27 ? W : mix(0.5, x, y)), 2);
    for (let x = 47; x < 112; x += 8) ell(x, 30, 2, 2, W, 1);
    for (const [x, d] of [[39, -1], [117, 1]]) {
      ell(x, 26, 7, 9, ball(x, 26, 8, 10, 0, 0.75), 2);
      ell(x, 27, 3, 3, tone(0.25), 1);
      poly([[x - 3, 19], [x + d * 5, 12], [x + 3, 19]], tone(0.5), 1.8);
    }
    // 下の庇
    poly([[23, 62], [133, 62], [145, 78], [11, 78]], kawara(0.16, 62, 16), 2);
    rect(23, 60, 111, 3, W, 1);
    for (let x = 14; x < 143; x += 8) {
      ell(x, 79, 3.4, 3.4, ball(x, 79, 4, 4, 0, 0.6), 1.5);
      ell(x, 79, 1, 1, K, 0);
    }
    // 柱
    for (const x of [19, 44, 96, 131]) {
      rect(x, 84, 6, 39, (X, y) => (X === x ? W : (y + X * 3) % 11 === 0 ? K : mix(0.69, X, y)), 1.5);
    }
    rect(19, 111, 25, 3, tone(0.75), 1.5);
    rect(102, 118, 29, 3, tone(0.75), 1.5);
    // 窓と戸の木枠
    rect(25, 91, 18, 16, tone(0.75), 2);
    rect(51, 89, 44, 34, tone(0.75), 2);
    rect(100, 93, 20, 22, tone(0.75), 2);
    // 縁側
    rect(12, 123, 133, 8, (x, y) => {
      if (y < 125) return W;
      if (y > 128) return mix(0.75, x, y);
      return (x - 12) % 19 === 0 ? K : mix((x * 3 + y * 5) % 11 === 0 ? 1 : 0.25, x, y);
    }, 2);
    for (const x of [20, 49, 99, 132]) {
      rect(x, 133, 6, 6, tone(0.62), 1.5);
      ell(x + 3, 140, 6, 2.5, ball(x + 2, 139, 7, 4, 0, 0.6), 1.5);
    }
    ell(73, 139, 19, 5, (x, y) => ((x * 5 + y * 9) % 17 === 0 ? K : ball(69, 136, 24, 9, 0, 0.62)(x, y)), 2);
    // 盆栽
    poly([[21, 116], [39, 116], [36, 123], [24, 123]], grad(21, 116, 39, 123, 0.25, 0.75), 2);
    rect(20, 115, 21, 3, W, 1.5);
    path([[30, 115], [28, 111], [31, 109]], 3, W, 1.5);
    for (const [x, y, r] of [[23, 110, 4.5], [37, 111, 4], [32, 107, 4.5]]) {
      blob([[x - r * 0.6, y + 1, r * 0.75], [x, y - 1, r * 0.85], [x + r * 0.6, y + 1, r * 0.75]], (X, Y) => {
        if ((X + Y * 2) % 5 === 0) return K;
        return mix(clamp(0.3 + (Y - y) / r * 0.5), X, Y);
      }, 2);
    }
  }
  function scene(t) {
    layer("house", house);
    const glow = (Math.sin(t / 24 * TAU) + 1) / 2;
    const paper = (x0, y0, w, h) => rect(x0, y0, w, h, (x, y) => {
      const d = Math.hypot((x - x0 - w / 2) / w, (y - y0 - h / 2) / h) * 2;
      return mix(clamp((d - 0.35) * (0.7 - glow * 0.55)), x, y);
    }, 1);
    // 障子と格子戸
    paper(27, 93, 14, 12);
    for (const x of [31, 36]) rect(x, 93, 1, 12, K, 0);
    rect(27, 99, 14, 1, K, 0);
    paper(54, 92, 38, 29);
    for (let x = 60; x < 90; x += 7) rect(x, 92, 1, 29, K, 0);
    for (let y = 99; y < 120; y += 7) rect(54, y, 38, 1, K, 0);
    rect(71, 92, 4, 29, (x, y) => (x === 71 || x === 74 ? K : mix(0.75, x, y)), 0);
    rect(69, 106, 1, 4, K, 0);
    rect(76, 106, 1, 4, K, 0);
    paper(102, 95, 16, 18);
    for (let x = 105; x < 117; x += 5) rect(x, 95, 2, 18, (X, y) => (X === x ? K : mix(0.75, X, y)), 0);
    rect(102, 103, 16, 2, K, 0);
    // 風鈴と短冊
    const a = Math.sin(t / 24 * TAU) * 0.3;
    const at = d => [128 + Math.sin(a) * d, 80 + Math.cos(a) * d];
    const bell = at(11);
    line(128, 81, bell[0], bell[1] - 5, 1.4, W, 1);
    addPoly([[bell[0] - 7, bell[1] + 4], [bell[0] + 7, bell[1] + 4], [bell[0] + 5, bell[1] - 1], [bell[0] - 5, bell[1] - 1]]);
    addEll(bell[0], bell[1] - 1, 5.5, 5);
    commit(ball(bell[0], bell[1], 9, 8, 0, 0.44), 2);
    line(bell[0] - 7, bell[1] + 3, bell[0] + 7, bell[1] + 3, 1.4, K, 0);
    ell(bell[0] - 2, bell[1] - 2, 1.4, 1.8, W, 0);
    const sway = a * 1.8 + Math.sin(t / 12 * TAU) * 0.12;
    const tx = bell[0] + Math.sin(sway) * 14, ty = bell[1] + 5 + Math.cos(sway) * 14;
    line(bell[0], bell[1] + 5, tx, ty - 6, 1.4, W, 1);
    const c = Math.cos(-sway), s = Math.sin(-sway);
    const p = [[-4, -7], [4, -7], [4, 8], [-4, 8]].map(q => [tx + q[0] * c - q[1] * s, ty + q[0] * s + q[1] * c]);
    poly(p, W, 2);
    line(tx + s * 3, ty - c * 3, tx - s * 4, ty + c * 4, 2, tone(0.75), 0);
    twinkle(t, 6, 133, 24, 7);
    twinkle(t, 30, 20, 40, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_japanese_house_mono;
},
function(){
const bld_apartment_small_mono = (() => {
  // 小さなアパート　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return mix(hi - (hi - lo) * Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  function door(x, y, h) {
    rect(x - 2, y - 2, 22, h + 2, W, 1.8);
    rect(x, y, 18, h, (X, Y) => {
      if (X === x + 2 || X === x + 15) return K;
      return mix(X < x + 9 ? 0.62 : 0.75, X, Y);
    }, 1.2);
    rect(x + 6, y + 5, 7, 9, grad(x + 6, y + 5, x + 13, y + 14, 0, 0.38), 1.2);
    rect(x + 13, y + 20, 2, 4, W, 1);
  }
  function building() {
    // 壁
    rect(14, 37, 102, 103, (x, y) => {
      if (x > 110) return mix(0.38, x, y);
      return (x % 6 === 0 && y % 6 === 0) || (x % 6 === 3 && y % 6 === 3) ? K : W;
    }, 2);
    // 屋上
    rect(10, 30, 110, 9, (x, y) => (y < 33 ? W : y === 33 ? K : mix(0.62, x, y)), 2);
    for (const x of [25, 45]) rect(x, 23, 3, 7, tone(0.75), 1.4);
    rect(21, 11, 30, 14, (x, y) => (y === 15 || y === 20 ? K : cyl(21, 51, 0, 0.7)(x, y)), 2);
    ell(36, 11, 14, 2.5, W, 1.5);
    // 一階の庇
    rect(10, 91, 110, 6, (x, y) => (y > 94 ? mix(0.62, x, y) : W), 2);
    door(22, 50, 37);
    door(70, 50, 37);
    door(22, 101, 38);
    door(70, 101, 38);
    for (const x of [46, 92]) {
      for (const y of [55, 104]) rect(x, y, 19, 20, tone(0.5), 2);
      rect(x - 2, 125, 23, 4, W, 1.5);
    }
    rect(11, 140, 134, 4, grad(11, 140, 11, 144, 0, 0.5), 2);
  }
  function stairs() {
    for (let i = 0; i < 7; i++) {
      const x = 117 + Math.round(i * 3.6), y = 91 + i * 7;
      rect(x, y, 4, 141 - y, (X, Y) => (Y < y + 3 ? W : X === x ? K : mix(0.5, X, Y)), 1.5);
    }
    for (const i of [0, 3, 6]) line(119 + i * 3.6, 72 + i * 7, 119 + i * 3.6, 90 + i * 7, 2.4, W, 1.2);
    line(115, 70, 142, 122, 4, W, 1.5);
  }
  function scene(t) {
    // アンテナ
    line(96, 10, 96, 30, 2.4, W, 1.4);
    for (const [y, w] of [[12, 11], [18, 8], [24, 5]]) line(96 - w, y, 96 + w, y, 1.8, W, 1.2);
    layer("building", building);
    // 瞬く窓明かり
    [[46, 55, 0], [92, 55, 2.1], [46, 104, 4.2], [92, 104, 1.2]].forEach(([x, y, ph]) => {
      const g2 = (Math.sin(t / 24 * TAU + ph) + 1) / 2;
      rect(x + 2, y + 2, 15, 16, (X, Y) => {
        const d = Math.hypot(X - x - 9, Y - y - 10) / 10;
        return mix(clamp((d - 0.2) * (1 - g2 * 0.85)), X, Y);
      }, 1);
      rect(x + 9, y + 2, 1, 16, K, 0);
      rect(x + 2, y + 9, 15, 1, K, 0);
      poly([[x + 2, y + 2], [x + 7, y + 2], [x + 2, y + 12]], tone(0.5), 0);
    });
    // 二階の通路と手すり
    rect(10, 86, 108, 5, (x, y) => (y < 88 ? W : mix(0.5, x, y)), 2);
    for (let x = 13; x <= 115; x += 8) line(x, 74, x, 85, 2, W, 1.2);
    rect(10, 71, 108, 4, W, 1.8);
    // 風に揺れる洗濯物
    const sw = Math.sin(t / 24 * TAU) * 3;
    poly([[46, 73], [52, 73], [55, 77], [58, 77], [61, 73], [67, 73], [73, 80], [68, 85], [65, 82], [65 + sw, 97], [48 + sw, 97], [48, 82], [45, 85], [40, 80]],
      W, 2);
    path([[52, 74], [55, 78], [58, 78], [61, 74]], 1.4, K, 0);
    poly([[51, 83], [54, 81], [56, 84], [59, 81], [62, 83], [56 + sw * 0.4, 91]], tone(0.62), 0);
    poly([[93, 73], [107, 73], [107 - sw * 0.7, 89], [93 - sw * 0.7, 89]], (x, y) => ((x + y) % 6 < 2 ? mix(0.5, x, y) : W), 2);
    for (const x of [48, 63, 96, 104]) rect(x, 70, 2, 5, W, 1.2);
    stairs();
    // 足元の植木
    for (const [x, r] of [[18, 7], [62, 5]]) {
      blob([[x - r * 0.6, 137, r * 0.75], [x, 133, r], [x + r * 0.6, 137, r * 0.75]], (X, y) => ((X + y * 2) % 6 === 0 ? K : ball(x - 1, 133, r * 1.8, r * 1.5, 0, 0.8)(X, y)), 2);
    }
    // 屋上の小鳥
    const hop = t >= 30 && t < 38 ? Math.round(Math.sin((t - 30) / 8 * Math.PI) * 5) : 0;
    ell(68, 24 - hop, 6, 5, ball(68, 23 - hop, 7, 6, 0, 0.6), 2);
    ell(73, 19 - hop, 4, 4, W, 1.8);
    poly([[76, 18 - hop], [82, 20 - hop], [76, 22 - hop]], W, 1.5);
    px(74, 18 - hop, K);
    line(63, 23 - hop, 57, 18 - hop, 3, W, 1.4);
    twinkle(t, 4, 128, 44, 7);
    twinkle(t, 28, 135, 20, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_apartment_small_mono;
},
function(){
const bld_dog_house_red_mono = (() => {
  // 赤い犬小屋　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return mix(hi - (hi - lo) * Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  const store = {};
  // 動かない部分は一度だけ描いて使い回す
  function layer(key, fn, dx, dy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const off = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + off] = L.c[k];
  }
  // 横張りの木の板
  function board(base) {
    return (x, y) => {
      const row = Math.floor(y / 11), ry = y - row * 11;
      if (ry === 0) return K;
      if (ry === 1) return mix(base * 0.3, x, y);
      const grain = (x + row * 29) % 37;
      if ((ry === 5 && grain < 9) || (ry === 7 && grain > 14 && grain < 19)) return K;
      return mix(base, x, y);
    };
  }
  function doghouse() {
    // 側面
    poly([[94, 74], [132, 72], [132, 124], [94, 133]], board(0.5), 2);
    // 屋根の斜面
    poly([[60, 24], [112, 24], [144, 74], [100, 81]], (x, y) => {
      const row = Math.floor((y - 24) / 10), ry = y - 24 - row * 10;
      if (ry === 9) return K;
      if (ry === 0) return W;
      if ((x - Math.floor(y * 0.6) + row * 7 + 200) % 14 === 0) return K;
      return mix(ry > 6 ? 0.8 : 0.62, x, y);
    }, 2);
    line(62, 25, 111, 25, 3, W, 1);
    // 正面
    poly([[26, 72], [60, 36], [94, 72], [94, 133], [26, 133]], board(0.19), 2);
    for (const [x, y] of [[31, 78], [89, 78], [31, 127], [89, 127]]) ell(x, y, 2, 2, W, 1.5);
    // 屋根の縁
    poly([[12, 77], [60, 22], [108, 77], [99, 85], [60, 41], [21, 85]], (x, y) => {
      const top = 22 + Math.abs(x - 60) * 1.146;
      if (y - top < 2) return mix(0.5, x, y);
      if (y - top < 5) return W;
      return mix(y - top > 13 ? 0.88 : 0.72, x, y);
    }, 2);
    // 入り口
    addEll(60, 103, 25, 23); addPoly([[35, 103], [85, 103], [85, 133], [35, 133]]);
    commit((x, y) => {
      const a = Math.atan2(y - 103, x - 60) * 180 / Math.PI;
      if (y < 104 && Math.abs(((a % 30) + 30) % 30 - 15) > 13) return K;
      return mix(x > 68 ? 0.5 : 0.25, x, y);
    }, 2);
    addEll(60, 104, 19, 18); addPoly([[41, 104], [79, 104], [79, 133], [41, 133]]);
    commit((x, y) => {
      const d = Math.hypot((x - 64) / 19, (y - 112) / 24);
      return d < 0.7 ? K : mix(d < 0.95 ? 0.88 : 0.75, x, y);
    }, 2);
    // 寝わら
    for (let i = 0; i < 26; i++) {
      const x = 42 + (i * 13) % 35, y = 126 + (i * 5) % 7;
      line(x, y, x + (i % 2 ? 5 : -4), y + (i % 3) - 2, 1.5, i % 4 ? W : tone(0.25), 0);
    }
    // 地面
    rect(12, 133, 133, 7, (x, y) => (y === 133 ? W : (x * 3 + y * 5) % 8 === 0 ? K : mix(0.31, x, y)), 2);
  }
  function bone(cx, cy, w, fill) {
    addPoly([[cx - w, cy - 4], [cx + w, cy - 4], [cx + w, cy + 4], [cx - w, cy + 4]]);
    for (const dx of [-w, w]) for (const dy of [-4, 4]) addEll(cx + dx, cy + dy, 4.5, 4.5);
    commit(fill, 2);
  }
  function scene(t) {
    layer("doghouse", doghouse);
    // 骨の名札と滑る光
    const v = (t % 24) * 3 - 14;
    bone(60, 66, 13, (x, y) => {
      const d = x - 47 + (y - 66) * 0.7 - v;
      if (y > 68) return mix(0.25, x, y);
      return d > -7 && d < 0 ? K : W;
    });
    line(50, 66, 70, 66, 1, tone(0.5), 0);
    // 皿の上のごはん
    blob([[110, 129, 4], [117, 126, 5], [125, 127, 5], [131, 130, 4]], (x, y) => ((x * 2 + y * 3) % 7 < 3 ? K : mix(0.25, x, y)), 2);
    poly([[104, 130], [138, 130], [143, 144], [99, 144]], (x, y) => {
      if (y < 133) return W;
      return cyl(99, 143, 0.06, 0.75)(x, y);
    }, 2);
    bone(121, 138, 7, W);
    // 花と草
    const sw = Math.sin(t / 24 * TAU) * 2.5;
    for (const [x, y] of [[22, 110], [31, 120]]) {
      path([[x, 134], [x + sw * 0.4, y + 12], [x + sw, y]], 2, W, 1.2);
      ell(x - 4 + sw * 0.4, y + 14, 4, 2, tone(0.5), 1.5);
      const fx = x + sw;
      for (let k = 0; k < 5; k++) {
        const q = k * TAU / 5 - TAU / 4;
        addEll(fx + Math.cos(q) * 4.6, y + Math.sin(q) * 4.6, 3.2, 3.2);
      }
      commit(W, 1.8);
      ell(fx, y, 2.4, 2.4, tone(0.62), 1);
    }
    // ひらひら舞うちょうちょ
    const q = t / 48 * TAU, bx = 128 + Math.sin(q) * 4, by = 28 + Math.sin(q * 2) * 5;
    const open = 0.42 + Math.abs(Math.sin(t / 8 * Math.PI)) * 0.58;
    for (const d of [-1, 1]) {
      const at = (u, v) => [bx + d * u * open, by + v];
      poly([at(1, -2), at(6, -11), at(12, -13), at(15, -9), at(13, -2), at(7, 1), at(1, 1)], W, 1.8);
      poly([at(1, 2), at(8, 2), at(11, 6), at(8, 11), at(4, 10)], tone(0.44), 1.8);
      ell(bx + d * 10.5 * open, by - 8, 2.6 * open, 2.6, tone(0.75), 0);
      path([[bx, by - 5], [bx + d * 3, by - 11], [bx + d * 6, by - 13]], 1.2, K, 0);
    }
    ell(bx, by + 1, 1.4, 7, K, 1);
    twinkle(t, 6, 76, 62, 8);
    twinkle(t, 30, 28, 34, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_dog_house_red_mono;
},
function(){
const veh_green_sedan_mono = (() => {
  // 緑のファミリーカー　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  function wheel(cx, cy, r, a, spokes) {
    ell(cx, cy, r, r, K, 1.5);
    ring(cx, cy, r - 2, r - 2, 1, tone(0.75), 0);
    for (let k = 0; k < spokes * 2; k++) {
      const q = a + k * TAU / (spokes * 2);
      line(cx + Math.cos(q) * (r - 4), cy + Math.sin(q) * (r - 4), cx + Math.cos(q + 0.16) * (r - 1.5), cy + Math.sin(q + 0.16) * (r - 1.5), 1, W, 0);
    }
    const h = Math.round(r * 0.6);
    ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, 0, 0.6), 0);
    ring(cx, cy, h - 1.5, h - 1.5, 1, K, 0);
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes + TAU / spokes / 2;
      ell(cx + Math.cos(q) * h * 0.52, cy + Math.sin(q) * h * 0.52, h * 0.19, h * 0.19, K, 0);
    }
    ell(cx, cy, r * 0.17, r * 0.17, W, 1.5);
    px(cx, cy, K);
  }
  function ring(cx, cy, rx, ry, th, fill, ow) {
    const ix = Math.max(0.5, rx - th), iy = Math.max(0.5, ry - th);
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        const p = (x - cx) / (ix + 0.35), q = (y - cy) / (iy + 0.35);
        if (p * p + q * q <= 1) continue;
        add(x, y);
      }
    }
    commit(fill, ow);
  }
  const BODY = [[14, 95], [12, 84], [14, 73], [21, 67], [35, 63], [45, 48], [54, 39], [65, 35], [86, 35], [96, 39], [104, 48], [116, 63], [133, 68], [142, 76], [145, 87], [143, 96], [136, 101], [19, 101]];
  // 緑は中間の網点で表し、面の向きで濃さを変える
  function paint(dy) {
    return (x, y) => {
      const v = y - dy;
      if (v < 39) return W;
      if (v < 43) return mix(0.25, x, y);
      if (v >= 96) return mix(0.88, x, y);
      if (v >= 90) return mix(0.69, x, y);
      if (v >= 70 && v < 73) return W;
      if (v >= 73 && v < 75) return K;
      if (v < 70) return mix(x > 112 && v < 70 ? 0.19 : 0.38, x, y);
      return mix(x < 20 ? 0.31 : 0.5, x, y);
    };
  }
  function glass(p, dy) {
    const q = p.map(v => [v[0], v[1] + dy]);
    poly(q, (x, y) => {
      const d = (x + (y - dy)) % 44;
      if (d < 5 || (d > 8 && d < 11)) return W;
      return mix(0.75 - (y - dy - 40) * 0.012, x, y);
    }, 2);
  }
  function scene(t) {
    const dy = -Math.round(Math.abs(Math.sin(t * Math.PI / 8)) * 2.4);
    const a = t * TAU / 40;
    // 後ろの砂ぼこり
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 12) % 24) / 24;
      const x = 21 - u * 7, y = 118 - u * 18, r = 5.5 - u * 3.2;
      blob([[x, y, r], [x - r * 0.75, y + r * 0.35, r * 0.65]], ball(x - 1, y - 1, r * 2, r * 1.5, 0, 0.4), 1.6);
    }
    poly(BODY.map(p => [p[0], p[1] + dy]), paint(dy), 2.5);
    // 屋根の照り
    line(60, 38 + dy, 80, 38 + dy, 2, W, 0);
    glass([[50, 52], [58, 43], [72, 42], [72, 63], [43, 63]], dy);
    glass([[78, 42], [89, 42], [95, 45], [108, 63], [78, 63]], dy);
    // ドアの線と取っ手
    for (const x of [46, 75, 111]) {
      line(x, (x === 75 ? 40 : 65) + dy, x, 95 + dy, 1.6, K, 0);
      line(x + 2, 67 + dy, x + 2, 88 + dy, 1, W, 0);
    }
    for (const x of [62, 94]) rect(x, 77 + dy, 9, 3, W, 1.5);
    // サイドミラー
    ell(111, 63 + dy, 6, 4.5, ball(110, 61 + dy, 7, 6, 0, 0.62), 2);
    // ライトとバンパー
    ell(140, 78 + dy, 3.6, 5.5, W, 2);
    ell(141, 79 + dy, 1.4, 2.4, tone(0.38), 0);
    poly([[13, 74 + dy], [18, 73 + dy], [19, 84 + dy], [13, 85 + dy]], (x, y) => ((y - dy) % 4 === 0 ? W : mix(0.75, x, y)), 1.8);
    rect(133, 93 + dy, 13, 8, grad(133, 93 + dy, 133, 101 + dy, 0, 0.5), 2);
    rect(10, 93 + dy, 12, 8, grad(10, 93 + dy, 10, 101 + dy, 0, 0.62), 2);
    rect(139, 86 + dy, 6, 2, K, 0);
    // タイヤハウスと車輪
    for (const x of [43, 114]) {
      ell(x, 100 + dy, 21, 20, (X, y) => (y < 103 + dy ? K : 0), 0);
      wheel(x, 103, 17, a, 5);
    }
    // 流れる路面
    for (let x = 12; x < 146; x++) {
      if ((x + t * 2) % 16 < 9) { px(x, 124, K); px(x, 125, K); }
    }
    twinkle(t, 6, 58, 41 + dy, 7);
    twinkle(t, 30, 131, 70 + dy, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_green_sedan_mono;
},
function(){
const veh_white_minivan_mono = (() => {
  // 白いミニバン　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  function wheel(cx, cy, r, a, spokes) {
    ell(cx, cy, r, r, K, 1.5);
    ring(cx, cy, r - 2, r - 2, 1, tone(0.75), 0);
    for (let k = 0; k < spokes * 2; k++) {
      const q = a + k * TAU / (spokes * 2);
      line(cx + Math.cos(q) * (r - 4), cy + Math.sin(q) * (r - 4), cx + Math.cos(q + 0.16) * (r - 1.5), cy + Math.sin(q + 0.16) * (r - 1.5), 1, W, 0);
    }
    const h = Math.round(r * 0.6);
    ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, 0, 0.6), 0);
    ring(cx, cy, h - 1.5, h - 1.5, 1, K, 0);
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes + TAU / spokes / 2;
      ell(cx + Math.cos(q) * h * 0.52, cy + Math.sin(q) * h * 0.52, h * 0.19, h * 0.19, K, 0);
    }
    ell(cx, cy, r * 0.17, r * 0.17, W, 1.5);
    px(cx, cy, K);
  }
  function ring(cx, cy, rx, ry, th, fill, ow) {
    const ix = Math.max(0.5, rx - th), iy = Math.max(0.5, ry - th);
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        const p = (x - cx) / (ix + 0.35), q = (y - cy) / (iy + 0.35);
        if (p * p + q * q <= 1) continue;
        add(x, y);
      }
    }
    commit(fill, ow);
  }
  const BODY = [[15, 105], [14, 52], [18, 44], [27, 39], [88, 39], [99, 43], [119, 67], [135, 72], [142, 80], [143, 98], [139, 107], [20, 108]];
  function glass(p, dy) {
    poly(p.map(v => [v[0], v[1] + dy]), (x, y) => {
      const d = (x + (y - dy) * 1.2) % 40;
      if (d < 6 || (d > 9 && d < 12)) return W;
      return mix(0.72 - (y - dy - 46) * 0.014, x, y);
    }, 2);
  }
  function scene(t) {
    const dy = (t % 12) < 6 ? 0 : -1;
    const a = t * TAU / 48;
    // 屋根の荷台と旅行かばん
    rect(30, 18 + dy, 30, 18, (x, y) => {
      if (x === 36 || x === 37 || x === 52 || x === 53) return W;
      if (y - dy < 21) return mix(0.25, x, y);
      return mix(0.72, x, y);
    }, 2);
    path([[40, 18 + dy], [41, 14 + dy], [49, 14 + dy], [50, 18 + dy]], 2.4, W, 1.4);
    ell(76, 29 + dy, 14, 8.5, ball(73, 25 + dy, 18, 13, 0, 0.62), 2);
    line(69, 22 + dy, 69, 36 + dy, 2.4, tone(0.75), 0);
    line(83, 22 + dy, 83, 36 + dy, 2.4, tone(0.75), 0);
    rect(23, 34 + dy, 70, 3, W, 1.5);
    for (const x of [27, 57, 86]) rect(x, 36 + dy, 3, 4, tone(0.5), 1.4);
    // 白い車体
    poly(BODY.map(p => [p[0], p[1] + dy]), (x, y) => {
      const v = y - dy;
      if (v >= 101) return mix(0.62, x, y);
      if (v >= 95) return mix(0.31, x, y);
      if (v >= 82 && v < 85) return mix(0.5, x, y);
      if (v >= 85) return mix(0.12, x, y);
      if (x > 136 && v < 86) return mix(0.19, x, y);
      return W;
    }, 2.5);
    glass([[21, 49], [26, 46], [43, 46], [43, 68], [21, 68]], dy);
    glass([[50, 46], [81, 46], [81, 68], [50, 68]], dy);
    glass([[88, 46], [97, 47], [114, 68], [88, 68]], dy);
    // スライドドアの線とレール
    for (const x of [46, 85]) line(x, 43 + dy, x, 100 + dy, 1.6, K, 0);
    line(18, 74 + dy, 45, 74 + dy, 2, tone(0.75), 0);
    line(16, 76 + dy, 45, 76 + dy, 1, K, 0);
    for (const x of [72, 90]) rect(x, 75 + dy, 9, 3, tone(0.38), 1.5);
    poly([[113, 65 + dy], [121, 66 + dy], [121, 73 + dy], [115, 73 + dy]], grad(113, 65, 121, 73, 0, 0.5), 2);
    // ヘッドライトと尾灯
    const on = (t % 24) < 16;
    poly([[133, 77 + dy], [141, 81 + dy], [142, 89 + dy], [134, 87 + dy]], on ? W : tone(0.25), 2);
    ell(137, 82 + dy, 2, 2, on ? W : K, on ? 1 : 0);
    rect(15, 75 + dy, 5, 14, (x, y) => ((y - dy) % 4 === 0 ? W : mix(0.75, x, y)), 1.8);
    rect(132, 96 + dy, 12, 7, grad(132, 96, 132, 103, 0, 0.44), 2);
    rect(12, 97 + dy, 10, 7, grad(12, 97, 12, 104, 0, 0.44), 2);
    rect(142, 92 + dy, 2, 3, K, 0);
    // 車輪
    for (const x of [41, 113]) {
      ell(x, 103 + dy, 21, 20, (X, y) => (y < 108 + dy ? K : 0), 0);
      wheel(x, 108, 17, a, 6);
    }
    // 点滅するヘッドライトの光
    if (on) {
      const len = [3, 4, 5, 6][Math.floor(t / 2) % 4];
      for (const [y0, y1] of [[75, 70], [83, 83], [90, 95]]) {
        line(146, y0 + dy, 146 + len * 0.5, y0 + (y1 - y0) * len / 6 + dy, 1.6, K, 0);
      }
    }
    for (let x = 12; x < 148; x++) {
      if ((x + t * 2) % 16 < 9) { px(x, 129, K); px(x, 130, K); }
    }
    twinkle(t, 10, 55, 53 + dy, 7);
    twinkle(t, 34, 100, 88 + dy, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_white_minivan_mono;
},
function(){
const veh_red_sports_car_mono = (() => {
  // 赤いスポーツカー　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return (x, y) => mix(d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L), x, y);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function path(p, w, fill, ow) {
    for (let i = 1; i < p.length; i++) addSeg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w);
    commit(fill, ow);
  }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  function wheel(cx, cy, r, a, spokes) {
    ell(cx, cy, r, r, K, 1.5);
    ring(cx, cy, r - 2, r - 2, 1, tone(0.75), 0);
    for (let k = 0; k < spokes * 2; k++) {
      const q = a + k * TAU / (spokes * 2);
      line(cx + Math.cos(q) * (r - 4), cy + Math.sin(q) * (r - 4), cx + Math.cos(q + 0.16) * (r - 1.5), cy + Math.sin(q + 0.16) * (r - 1.5), 1, W, 0);
    }
    const h = Math.round(r * 0.6);
    ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, 0, 0.6), 0);
    ring(cx, cy, h - 1.5, h - 1.5, 1, K, 0);
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes + TAU / spokes / 2;
      ell(cx + Math.cos(q) * h * 0.52, cy + Math.sin(q) * h * 0.52, h * 0.19, h * 0.19, K, 0);
    }
    ell(cx, cy, r * 0.17, r * 0.17, W, 1.5);
    px(cx, cy, K);
  }
  function ring(cx, cy, rx, ry, th, fill, ow) {
    const ix = Math.max(0.5, rx - th), iy = Math.max(0.5, ry - th);
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        const p = (x - cx) / (ix + 0.35), q = (y - cy) / (iy + 0.35);
        if (p * p + q * q <= 1) continue;
        add(x, y);
      }
    }
    commit(fill, ow);
  }
  const BODY = [[17, 99], [14, 84], [18, 76], [40, 72], [56, 60], [68, 55], [86, 55], [97, 61], [108, 73], [130, 78], [142, 86], [146, 95], [143, 102], [22, 104]];
  function scene(t) {
    const dy = (t % 4) < 2 ? 0 : 1;
    const a = t * TAU / 20;
    const sweep = (t % 24) * 9 - 30;
    // 流れる速度線
    for (const [y, len, ph] of [[38, 30, 0], [48, 22, 7], [58, 16, 3]]) {
      const u = ((t + ph) % 12) / 12;
      const x = 44 - u * 30;
      const end = x + len * (1 - u * 0.4);
      line(x + 9, y, end, y, 2, K, 0);
      line(x, y, x + 5, y, 1.4, K, 0);
    }
    // リアウイング
    for (const x of [20, 32]) line(x, 66 + dy, x + 2, 78 + dy, 4, tone(0.75), 1.8);
    poly([[12, 60 + dy], [40, 64 + dy], [41, 69 + dy], [15, 68 + dy]], (x, y) => (y - dy - (x - 12) * 0.14 < 62.5 ? W : mix(0.81, x, y)), 2);
    poly([[11, 56 + dy], [16, 57 + dy], [17, 71 + dy], [12, 70 + dy]], tone(0.75), 2);
    // 深い赤の車体。光の帯が走る
    poly(BODY.map(p => [p[0], p[1] + dy]), (x, y) => {
      const v = y - dy;
      const d = x + (v - 60) * 0.9 - sweep * 1.4;
      if (v >= 100) return K;
      if (d >= 0 && d < 7) return mix(0.12, x, y);
      if (d >= 11 && d < 13) return mix(0.25, x, y);
      if (v >= 95) return mix(0.94, x, y);
      return mix(v < 77 ? 0.69 : v < 88 ? 0.8 : 0.88, x, y);
    }, 2.5);
    // 稜線のハイライト
    const hl = p => path(p.map(q => [q[0], q[1] + dy]), 1.8, W, 0);
    hl([[19, 79], [40, 75], [57, 63], [69, 58], [85, 58], [95, 63]]);
    hl([[106, 77], [128, 81], [140, 88]]);
    hl([[66, 85], [84, 84], [94, 81]]);
    // 窓
    poly([[59, 72 + dy], [70, 60 + dy], [84, 60 + dy], [94, 65 + dy], [101, 75 + dy]], (x, y) => {
      const d = (x + (y - dy)) % 34;
      if (d < 4 || (d > 7 && d < 9)) return W;
      return mix(0.38, x, y);
    }, 2);
    line(80, 60 + dy, 78, 74 + dy, 2.4, K, 0);
    // 吸気口とドアの線
    poly([[62, 82 + dy], [74, 82 + dy], [70, 94 + dy], [64, 94 + dy]], K, 0);
    for (let y = 85; y < 93; y += 3) line(64, y + dy, 72 - (y - 85) * 0.3, y + dy, 1, W, 0);
    line(76, 77 + dy, 74, 98 + dy, 1.4, K, 0);
    line(100, 78 + dy, 95, 98 + dy, 1.4, K, 0);
    rect(82, 80 + dy, 8, 2, W, 1.2);
    // ライト
    poly([[127, 80 + dy], [139, 86 + dy], [141, 90 + dy], [129, 87 + dy]], W, 2);
    rect(15, 80 + dy, 7, 6, (x, y) => (x % 3 === 0 ? K : W), 1.8);
    rect(10, 94 + dy, 9, 4, grad(10, 94, 10, 98, 0, 0.5), 1.8);
    line(133, 99 + dy, 145, 97 + dy, 2, W, 1.4);
    // 銀色の大きなホイール
    for (const x of [43, 117]) {
      ell(x, 101 + dy, 22, 21, (X, y) => (y < 106 + dy ? K : 0), 0);
      ring(x, 101 + dy, 22, 21, 1.2, (X, y) => (y < 94 + dy ? W : 0), 0);
      wheel(x, 105, 18, a, 5);
      // 銀色の五本スポーク
      ell(x, 105, 12, 12, ball(x, 105, 13, 13, 0, 0.38), 1.5);
      for (let k = 0; k < 5; k++) {
        const s = a + k * TAU / 5;
        const at = (d, o) => [x + Math.cos(s + o) * d, 105 + Math.sin(s + o) * d];
        poly([at(3.5, 0), at(10, -0.4), at(10.5, 0), at(10, 0.4)], K, 0);
      }
      ell(x, 105, 2.8, 2.8, W, 1.2);
      px(x, 105, K);
      // 回転の残像
      for (let q = 0; q < 1.4; q += 0.07) {
        for (const o of [0, Math.PI]) px(x + Math.cos(q + o - a * 2) * 15, 105 + Math.sin(q + o - a * 2) * 15, W);
      }
    }
    // 速く流れる路面
    for (let x = 10; x < 148; x++) {
      if ((x + t * 4) % 16 < 10) { px(x, 127, K); px(x, 128, K); }
    }
    twinkle(t, 14, 88, 58 + dy, 8);
    twinkle(t, 38, 136, 78 + dy, 7);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_red_sports_car_mono;
},
function(){
const veh_dump_truck_yellow_mono = (() => {
  // 黄色いダンプカー　1bit 12fps 48コマ
  const S = 156, N = S * S, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N), discs = {};
  let n = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 黒の割合 d(0..1) の網点
  const mix = (d, x, y) => (BM[((y & 3) << 2) | (x & 3)] < d * 16 ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function add(x, y) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[n++] = i; }
    }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], m = Math.ceil(r);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + r * 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  // 集めた画素を塗る。ow は外側の黒い輪郭の太さ
  function commit(fill, ow) {
    if (ow) {
      const off = disc(ow);
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < off.length; j++) {
          const X = x + off[j][0], Y = y + off[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < n; k++) {
      const i = list[k];
      mask[i] = 0;
      const v = fn ? fill(i % S, (i / S) | 0) : fill;
      if (v) g[i] = v;
    }
    n = 0;
  }
  function tone(d) { return (x, y) => mix(d, x, y); }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return mix(hi - (hi - lo) * l, x, y);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return mix(hi - (hi - lo) * Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y);
    };
  }
  function addPoly(p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, k) => m - k);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
  }
  function poly(p, fill, ow) { addPoly(p); commit(fill, ow); }
  function addEll(cx, cy, rx, ry) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) add(x, y);
    }
  }
  function ell(cx, cy, rx, ry, fill, ow) { addEll(cx, cy, rx, ry); commit(fill, ow); }
  function rect(x, y, w, h, fill, ow) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(x + i, y + j);
    commit(fill, ow);
  }
  function addSeg(x0, y0, x1, y1, w) {
    const r = w / 2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
        if (ex * ex + ey * ey <= r * r + 0.01) add(x, y);
      }
    }
  }
  function line(x0, y0, x1, y1, w, fill, ow) { addSeg(x0, y0, x1, y1, w); commit(fill, ow); }
  function blob(circles, fill, ow) {
    for (const q of circles) addEll(q[0], q[1], q[2], q[2]);
    commit(fill, ow);
  }
  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r; i <= r; i++) { add(x + i, y); add(x, y + i); }
    const k = Math.floor(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) add(x + i, y + j);
    commit(W, 1.5);
  }
  function twinkle(t, at, x, y, r) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.4, 0.65, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][d]);
  }
  function wheel(cx, cy, r, a, spokes) {
    ell(cx, cy, r, r, K, 1.5);
    ring(cx, cy, r - 2, r - 2, 1, tone(0.75), 0);
    for (let k = 0; k < spokes * 2; k++) {
      const q = a + k * TAU / (spokes * 2);
      line(cx + Math.cos(q) * (r - 4), cy + Math.sin(q) * (r - 4), cx + Math.cos(q + 0.16) * (r - 1.5), cy + Math.sin(q + 0.16) * (r - 1.5), 1, W, 0);
    }
    const h = Math.round(r * 0.6);
    ell(cx, cy, h, h, ball(cx, cy, h + 1, h + 1, 0, 0.6), 0);
    ring(cx, cy, h - 1.5, h - 1.5, 1, K, 0);
    for (let k = 0; k < spokes; k++) {
      const q = a + k * TAU / spokes + TAU / spokes / 2;
      ell(cx + Math.cos(q) * h * 0.52, cy + Math.sin(q) * h * 0.52, h * 0.19, h * 0.19, K, 0);
    }
    ell(cx, cy, r * 0.17, r * 0.17, W, 1.5);
    px(cx, cy, K);
  }
  function ring(cx, cy, rx, ry, th, fill, ow) {
    const ix = Math.max(0.5, rx - th), iy = Math.max(0.5, ry - th);
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        const p = (x - cx) / (ix + 0.35), q = (y - cy) / (iy + 0.35);
        if (p * p + q * q <= 1) continue;
        add(x, y);
      }
    }
    commit(fill, ow);
  }
  // [横位置, 高さ, 半径, 濃さ]
  const ROCKS = [[27, 49, 8, 0.75], [39, 40, 10, 0.5], [55, 35, 11, 0.62], [72, 39, 10, 0.75], [84, 48, 8, 0.5], [31, 51, 8, 0.38], [48, 47, 9, 0.88], [64, 48, 9, 0.44], [76, 52, 7, 0.69]];
  function scene(t) {
    const lift = (1 - Math.cos(t / 24 * TAU)) / 2;
    const q = -0.085 * lift, c = Math.cos(q), s = Math.sin(q);
    const dy = (t % 8) < 4 ? 0 : 1;
    const a = t * TAU / 40;
    // 荷台を後ろの軸まわりに傾ける
    const tip = (x, y) => [24 + (x - 24) * c - (y - 92) * s, 92 + dy + (x - 24) * s + (y - 92) * c];
    const bed = p => p.map(v => tip(v[0], v[1]));
    // 排気の煙と煙突
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 12) % 24) / 24;
      const x = 97 - u * 9, y = 24 - u * 9, r = 3 + u * 3;
      blob([[x, y, r], [x - r * 0.8, y + 1, r * 0.6]], ball(x - 1, y - 1, r * 2, r * 1.5, 0, 0.44), 1.6);
    }
    rect(94, 32 + dy, 6, 66, cyl(94, 99, 0, 0.8), 2);
    rect(92, 29 + dy, 10, 4, tone(0.75), 1.5);
    // 車台と油圧シリンダー
    rect(16, 94 + dy, 124, 10, (x, y) => (y < 96 + dy ? mix(0.25, x, y) : mix(0.88, x, y)), 2);
    const joint = tip(62, 88);
    line(62, 100 + dy, joint[0], joint[1], 6, W, 2);
    // 砂利
    ROCKS.forEach(([x, y, r, d], i) => {
      const p = tip(x, y), X = p[0], Y = p[1];
      poly([[X - r, Y + r * 0.3], [X - r * 0.55, Y - r * 0.7], [X + r * 0.2, Y - r], [X + r * 0.9, Y - r * 0.35], [X + r * 0.85, Y + r * 0.6], [X - r * 0.1, Y + r * 0.95]],
        (u, v) => {
          const side = (u - X) * 0.6 + (v - Y) * 0.8;
          return side < -r * 0.35 ? mix(d * 0.25, u, v) : side > r * 0.3 ? mix(Math.min(0.94, d + 0.2), u, v) : mix(d * 0.7, u, v);
        }, 2);
      if (i % 2 === 0) line(X - r * 0.4, Y - r * 0.45, X + r * 0.1, Y - r * 0.65, 1.4, W, 0);
    });
    // 黄色い荷台
    poly(bed([[18, 55], [90, 55], [86, 91], [26, 91]]), (x, y) => {
      const u = (x - 24) * c + (y - 92 - dy) * s + 24, v = -(x - 24) * s + (y - 92 - dy) * c + 92;
      if (v > 85) return mix(0.5, x, y);
      const rib = ((u - 27) % 17 + 17) % 17;
      if (rib < 4) return W;
      if (rib < 6) return mix(0.75, x, y);
      return mix(0.25, x, y);
    }, 2.5);
    poly(bed([[15, 51], [93, 51], [93, 58], [15, 58]]), (x, y) => {
      const v = -(x - 24) * s + (y - 92 - dy) * c + 92;
      return v < 54 ? W : mix(0.25, x, y);
    }, 2);
    for (let x = 22; x < 90; x += 14) { const p = tip(x, 55); ell(p[0], p[1], 1.2, 1.2, K, 0); }
    // 運転席
    poly([[102, 44], [108, 38], [127, 38], [133, 43], [139, 64], [146, 70], [146, 103], [102, 103]].map(v => [v[0], v[1] + dy]), (x, y) => {
      const v = y - dy;
      if (v < 43) return W;
      if (v >= 97) return mix(0.62, x, y);
      if (v >= 73 && v < 76) return W;
      return mix(x < 106 ? 0.06 : x > 138 ? 0.5 : 0.25, x, y);
    }, 2.5);
    poly([[108, 46 + dy], [125, 46 + dy], [133, 66 + dy], [108, 66 + dy]], (x, y) => {
      const d = x + (y - dy) * 0.9;
      if ((d > 163 && d < 170) || (d > 173 && d < 176)) return W;
      return mix(0.72 - (y - dy - 46) * 0.018, x, y);
    }, 2.2);
    // ドア
    line(106, 70 + dy, 106, 94 + dy, 1.5, K, 0);
    line(134, 70 + dy, 134, 94 + dy, 1.5, K, 0);
    line(106, 94 + dy, 134, 94 + dy, 1.5, K, 0);
    rect(109, 78 + dy, 9, 3, W, 1.5);
    // 回転灯
    const flash = (t % 12) < 6;
    addEll(117, 35 + dy, 6, 6);
    commit((x, y) => (y > 36 + dy ? 0 : mix(flash ? 0.06 : 0.69, x, y)), 1.8);
    rect(110, 36 + dy, 15, 3, tone(0.75), 1.5);
    if (flash) {
      for (const [x0, y0, x1, y1] of [[107, 33, 103, 31], [111, 25, 109, 20], [123, 25, 125, 20], [127, 33, 132, 31]]) {
        line(x0, y0 + dy, x1, y1 + dy, 1.8, K, 0);
      }
    }
    // ライトと縞模様のバンパー
    rect(141, 78 + dy, 4, 8, W, 2);
    rect(132, 94 + dy, 14, 11, (x, y) => ((x + y - dy) % 8 < 4 ? K : W), 2);
    rect(12, 91 + dy, 8, 9, (x, y) => ((y - dy) % 4 < 2 ? W : mix(0.75, x, y)), 1.8);
    // 大きな三つの車輪
    for (const x of [35, 70, 121]) {
      ell(x, 108 + dy, 19, 18, (X, y) => (y < 112 + dy ? K : 0), 0);
      wheel(x, 112, 16, a, 5);
    }
    for (let x = 12; x < 148; x++) {
      if ((x + t * 2) % 16 < 9) { px(x, 132, K); px(x, 133, K); }
    }
    twinkle(t, 4, 57, 27, 7);
    twinkle(t, 27, 124, 52 + dy, 6);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_dump_truck_yellow_mono;
}
]);
