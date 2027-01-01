window.pixelBatch("9871-mono",[
function(){
const bg_cyber_city_neon_mono = (() => {
  // ネオンの未来都市　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 角丸の風景パネル（内側マスクと額縁）
  const inner = new Uint8Array(N * N);
  for (let y = 13; y <= 140; y++) {
    for (let x = 13; x <= 142; x++) {
      const cx = Math.max(23, Math.min(132, x)), cy = Math.max(23, Math.min(130, y));
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 108) inner[y * N + x] = 1;
    }
  }
  const border = bake(() => {
    const near = (x, y, r) => {
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (a * a + b * b <= r * r + 1 && inner[(y + b) * N + x + a]) return true;
      }
      return false;
    };
    for (let y = 8; y <= 147; y++) {
      for (let x = 8; x <= 147; x++) {
        const i = y * N + x;
        if (inner[i]) {
          if (!inner[i - 1] || !inner[i + 1] || !inner[i - N] || !inner[i + N]) g[i] = W;
        } else if (near(x, y, 3) || near(x, y - 2, 3)) g[i] = K;
      }
    }
  });

  const night = bake(() => {
    clip = inner;
    rect(13, 13, 130, 128, (x, y) => (bay(x, y) < 15.6 - Math.max(0, y - 30) / 60 * 8 ? K : W));
    for (let i = 0; i < 44; i++) dot(15 + rnd(i, 111) * 124, 15 + rnd(i, 112) * 48, W);
    clip = null;
  });

  // 奥のビル群
  const skyline = bake(() => {
    clip = inner;
    for (const [x, top, w] of [[13, 60, 15], [27, 46, 11], [49, 58, 13], [61, 34, 14], [74, 52, 12], [106, 62, 14], [130, 50, 13]]) {
      obj(() => rect(x, top, w, 122 - top, T(13)), 1, T(5));
      for (let y = top + 4; y < 112; y += 5) for (let i = x + 2; i < x + w - 2; i += 4) if (rnd(i, y) < 0.35) rect(i, y, 2, 1, W);
    }
    line(67, 22, 67, 33, W); line(33, 38, 33, 45, W);
    clip = null;
  });

  // 手前のビル
  function tower(x, top, w, seed) {
    obj(() => rect(x, top, w, 123 - top, K), 1, W);
    line(x + 2, top + 2, x + w - 3, top + 2, T(8));
    for (let y = top + 6; y < 117; y += 6) {
      for (let i = x + 3; i < x + w - 3; i += 5) {
        const r = rnd(i + seed, y);
        if (r < 0.32) rect(i, y, 3, 3, W);
        else if (r < 0.55) rect(i, y, 3, 3, T(11));
      }
    }
  }
  const front = bake(() => {
    clip = inner;
    tower(15, 49, 27, 1);
    tower(43, 72, 22, 2);
    tower(64, 60, 29, 3);
    tower(95, 76, 17, 4);
    tower(111, 55, 30, 5);
    // 道路
    rect(13, 122, 130, 20, K);
    line(13, 122, 142, 122, W);
    line(13, 124, 142, 124, T(8));
    clip = null;
  });

  const GLYPHS = [
    ["#######", "...#...", ".#####.", ".#.#.#.", ".#####.", "...#...", "..#.#.."],
    ["..#....", "#######", "..#..#.", ".##.#..", "#.##...", "..#.#..", "..#..##"],
    [".#####.", ".......", "#######", "...#...", "..##.#.", ".#.#..#", "#..#..."],
    ["#..####", ".#....#", "...###.", "#.....#", ".#.###.", "#..#.#.", "#.....#"],
    ["..###..", ".#...#.", "#..#..#", "#.###.#", "#..#..#", ".#...#.", "..###.."]
  ];
  function glyph(n, x, y, c, s = 1) {
    GLYPHS[n].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "#") rect(x + i * s, y + j * s, s, s, c);
    });
  }

  // 点滅する看板（lit: 白地に黒文字 / 消灯: 黒地に白文字）
  function sign(x, y, w, h, list, lit) {
    if (lit) {
      for (let k = 2; k <= 5; k++) {
        const t = (px, py) => (bay(px, py) < 9 - k * 1.5 ? W : 0);
        line(x - k, y - k + 2, x - k, y + h + k - 3, t); line(x + w + k - 1, y - k + 2, x + w + k - 1, y + h + k - 3, t);
        line(x - k + 2, y - k, x + w + k - 3, y - k, t); line(x - k + 2, y + h + k - 1, x + w + k - 3, y + h + k - 1, t);
      }
    }
    obj(() => rect(x, y, w, h, lit ? W : K), 1, K);
    const ink = lit ? K : W;
    line(x + 1, y + 1, x + w - 2, y + 1, ink); line(x + 1, y + h - 2, x + w - 2, y + h - 2, ink);
    line(x + 1, y + 1, x + 1, y + h - 2, ink); line(x + w - 2, y + 1, x + w - 2, y + h - 2, ink);
    const vertical = h > w;
    list.forEach((n, i) => glyph(n, vertical ? x + 4 : x + 4 + i * 10, vertical ? y + 4 + i * 10 : y + 4, ink));
  }

  // 飛行車（尾を引いて横切る）
  function car(x, y, dir) {
    const P = (u, v) => [x + u * dir, y + v];
    obj(() => {
      poly([P(-11, -1), P(-6, -2), P(9, -2), P(14, 1), P(11, 3), P(-11, 3)], W);
      poly([P(-3, -2), P(0, -6), P(5, -6), P(9, -2)], W);
      poly([P(-12, -5), P(-9, -5), P(-7, -1), P(-12, -1)], W);
    }, 2);
    poly([P(-1, -2), P(1, -5), P(4, -5), P(7, -2)], K);
    line(...P(-9, 1), ...P(10, 1), T(9));
    for (const u of [-7, 6]) { obj(() => rect(x + u * dir - 2, y + 4, 4, 1, W), 1); dot(x + u * dir, y + 6, W); }
    obj(() => {
      line(...P(-15, 0), ...P(-23, 0), W);
      line(...P(-15, 2), ...P(-19, 2), W);
      line(...P(-26, 0), ...P(-29, 0), W);
    }, 1);
  }

  function scene(f, ph) {
    clip = inner;
    stamp(night);
    // 縞の月
    const beat = Math.sin(ph * 2) * 1.5;
    ell(100, 38, 27, 27, (x, y) => {
      const d = Math.hypot(x - 100, y - 38);
      return d > 21 && bay(x, y) < (27 + beat - d) ? W : 0;
    });
    const roll = Math.floor(f / 8);
    ell(100, 38, 19, 19, (x, y) => {
      const v = y - 19;
      const cut = v > 14 && (v - roll + 60) % 6 < 1 + (v - 14) / 8;
      return cut ? K : W;
    });
    stamp(skyline);
    stamp(front);
    sign(20, 57, 15, 45, [0, 1, 2, 3], f % 24 < 14);
    sign(47, 79, 14, 25, [3, 4], (f + 8) % 16 < 9);
    sign(68, 66, 21, 16, [4], false);
    sign(66, 91, 25, 15, [2, 0], f % 12 < 8);
    sign(119, 61, 15, 35, [1, 4, 0], (f + 12) % 24 < 14);
    // 中央の看板を回る光
    const ring = 72 * f / 48;
    for (let k = 0; k < 18; k++) {
      const p = (k * 4 + ring) % 72;
      const x = p < 25 ? 66 + p : p < 36 ? 91 : p < 61 ? 91 - (p - 36) : 66;
      const y = p < 25 ? 63 : p < 36 ? 63 + (p - 25) * 1.9 : p < 61 ? 84 : 84 - (p - 61) * 1.9;
      rect(x, y, 2, 2, k % 2 ? W : K);
    }
    obj(() => ell(78.5, 74, 5 + Math.sin(ph * 4), 5 + Math.sin(ph * 4), (x, y) => (Math.hypot(x - 78.5, y - 74) > 3 ? W : K)), 0);
    // 屋上の航空灯
    for (const [x, y, k] of [[28, 44, 0], [125, 50, 1], [78, 55, 2]]) {
      line(x, y, x, y + 5, W);
      if ((f + k * 8) % 24 < 12) spark(x, y - 1, 3); else rect(x - 1, y - 1, 2, 2, W);
    }
    sign(99, 105, 38, 14, [3, 0, 2], (f + 4) % 48 < 36);
    car(-32 + ((f + 14) % 48) * 4.5, 28, 1);
    car(186 - ((f + 30) % 48) * 4.5, 50, -1);
    // 濡れた路面の映り込み
    for (const [x, w, at] of [[27, 13, 0], [54, 12, 2], [78, 22, 4], [126, 12, 1], [108, 10, 3]]) {
      for (let y = 127; y < 141; y += 3) {
        const half = w / 2 - (y - 127) * 0.18 + Math.sin(ph * 3 + y + at) * 2;
        const o = Math.round(Math.sin(ph * 2 + y * 0.7 + at) * 2);
        line(x - half + o, y, x + half + o, y, y < 132 ? W : (px) => (px % 3 ? W : K));
      }
    }
    clip = null;
    stamp(border);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cyber_city_neon_mono;
},
function(){
const bg_cozy_bedroom_mono = (() => {
  // 温かな夜の寝室　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 角丸の風景パネル（内側マスクと額縁）
  const inner = new Uint8Array(N * N);
  for (let y = 13; y <= 140; y++) {
    for (let x = 13; x <= 142; x++) {
      const cx = Math.max(23, Math.min(132, x)), cy = Math.max(23, Math.min(130, y));
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 108) inner[y * N + x] = 1;
    }
  }
  const border = bake(() => {
    const near = (x, y, r) => {
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (a * a + b * b <= r * r + 1 && inner[(y + b) * N + x + a]) return true;
      }
      return false;
    };
    for (let y = 8; y <= 147; y++) {
      for (let x = 8; x <= 147; x++) {
        const i = y * N + x;
        if (inner[i]) {
          if (!inner[i - 1] || !inner[i + 1] || !inner[i - N] || !inner[i + N]) g[i] = W;
        } else if (near(x, y, 3) || near(x, y - 2, 3)) g[i] = K;
      }
    }
  });

  const LX = 32, LY = 74;
  const room = bake(() => {
    clip = inner;
    // 床板
    rect(13, 112, 130, 30, T(8));
    line(13, 112, 142, 112, K, 2);
    for (const y of [119, 128]) line(13, y, 142, y, K);
    for (const [x, y0, y1] of [[34, 113, 119], [88, 113, 119], [55, 120, 128], [116, 120, 128], [40, 129, 141], [96, 129, 141]]) line(x, y0, x, y1, K);
    for (const y of [114, 121, 130]) line(16, y, 140, y, (x) => (rnd(x >> 3, y) < 0.35 ? W : 0));
    obj(() => ell(70, 130, 38, 8, (x, y) => ((x + y * 2) % 6 < 3 ? W : T(5)(x, y))), 1);
    // 額の絵
    obj(() => rect(26, 24, 24, 20, W), 2);
    rect(29, 27, 18, 14, T(3));
    poly([[29, 40], [35, 31], [39, 36], [42, 33], [46, 40]], K);
    ell(42, 30, 2, 2, W); dot(42, 30, K);
    line(34, 32, 36, 32, W);
    clip = null;
  });

  // 夜空の見える窓まわり
  const pane = bake(() => {
    clip = inner;
    obj(() => rect(68, 23, 50, 48, W), 2);
    rect(72, 27, 42, 40, T(15));
    rect(91, 27, 4, 40, W); rect(72, 45, 42, 4, W);
    for (const x of [91, 94]) line(x, 27, x, 66, K);
    line(72, 45, 90, 45, K); line(95, 45, 113, 45, K); line(72, 48, 90, 48, K); line(95, 48, 113, 48, K);
    obj(() => rect(64, 70, 58, 5, T(2)), 2);
    line(60, 19, 126, 19, K, 3);
    ell(60, 19, 3, 3, K); ell(126, 19, 3, 3, K);
    clip = null;
  });

  function curtain(x, s) {
    const P = (dx, y) => [x + dx * s, y];
    obj(() => poly([P(0, 21), P(15, 21), P(12, 40), P(7, 54), P(11, 64), P(13, 80), P(-2, 80), P(-1, 40)],
      (px, py) => {
        const v = ((px - x) * s + Math.round(Math.sin(py * 0.12) * 2) + 40) % 6;
        return bay(px, py) < (v < 2 ? 3 : v < 4 ? 9 : 13) ? K : W;
      }), 2);
    obj(() => poly([P(-2, 52), P(9, 52), P(9, 57), P(-2, 57)], W), 1);
  }
  const drapes = bake(() => {
    clip = inner;
    curtain(60, 1);
    curtain(126, -1);
    clip = null;
  });

  // ベッドとサイドテーブル
  const furniture = bake(() => {
    clip = inner;
    obj(() => poly([[128, 74], [133, 70], [141, 72], [141, 130], [134, 130], [134, 124], [128, 124]], T(9)), 2);
    line(131, 74, 131, 120, W); line(136, 76, 136, 124, (x, y) => (y % 4 ? K : W));
    obj(() => poly([[62, 109], [133, 109], [133, 122], [62, 122]], T(10)), 2);
    line(62, 111, 132, 111, W);
    for (const x of [64, 126]) obj(() => rect(x, 122, 5, 8, T(12)), 1);
    obj(() => poly([[64, 99], [131, 97], [132, 109], [62, 110]], W), 2);
    obj(() => ell(117, 93, 13, 7, W), 2);
    ell(119, 96, 9, 3, T(3)); path([[108, 92], [113, 95], [120, 94]], T(8));
    // サイドテーブル
    obj(() => rect(17, 96, 34, 5, T(3)), 2);
    obj(() => rect(20, 102, 28, 20, T(8)), 2);
    line(21, 110, 46, 110, K); line(21, 111, 46, 111, W);
    for (const y of [105, 117]) { rect(31, y, 6, 3, K); rect(32, y, 4, 1, W); }
    for (const x of [20, 44]) obj(() => rect(x, 123, 4, 7, K), 1, W);
    // ランプの脚
    obj(() => { ell(LX, 95, 8, 2.4, W); ell(LX, 89, 4, 5, W); rect(LX - 1, 80, 3, 5, W); }, 1);
    line(LX + 2, 87, LX + 2, 92, T(8), 2);
    obj(() => rect(43, 89, 6, 7, T(4)), 1);
    line(49, 91, 51, 91, K); line(51, 91, 51, 93, K); line(49, 94, 51, 94, K);
    clip = null;
  });

  function scene(f, ph) {
    clip = inner;
    const flick = Math.sin(ph * 3) * 2 + Math.sin(ph * 7 + 1);
    // 壁：ランプから離れるほど暗い
    rect(13, 13, 130, 99, (x, y) => {
      const r = Math.hypot(x - LX, (y - LY) * 1.1) - flick;
      let d = r < 24 ? 3 : r < 38 ? 6 : r < 54 ? 9 : r < 74 ? 11 : 13;
      if (x % 10 < 2) d += 2;
      return bay(x, y) < d ? K : W;
    });
    stamp(room);
    stamp(pane);
    // 月と星
    obj(() => ell(82, 35, 6, 6, W), 0);
    ell(85, 33, 5, 5, K);
    for (const [x, y, at] of [[101, 31, 0], [108, 39, 13], [103, 60, 26], [77, 57, 37], [84, 64, 8], [110, 53, 20]]) {
      const r = pulse(f, at, 20) * 2.6;
      dot(x, y, W);
      if (r >= 1) { line(x - r, y, x + r, y, W); line(x, y - r, x, y + r, W); }
    }
    stamp(drapes);
    stamp(furniture);
    // 掛け布団と眠る猫
    const breathe = Math.sin(ph * 2);
    obj(() => poly([[60, 97], [68, 93], [84, 91 - breathe], [100, 92], [108, 99], [110, 114], [104, 117], [97, 113], [90, 118], [82, 114], [74, 118], [66, 114], [59, 116]],
      (x, y) => {
        if ((x + y) % 12 < 2 || (x - y + 240) % 12 < 2) return W;
        return bay(x, y) < (y > 108 ? 11 : 7) ? K : W;
      }), 2);
    line(62, 98, 106, 98, W, 2); line(62, 100, 107, 100, K);
    const cy = Math.round(87 - breathe);
    obj(() => {
      ell(86, cy, 14, 7 + breathe * 0.8, K);
      ell(73, 88, 7, 6, K);
      poly([[67, 86], [68, 77], [73, 83]], K);
      poly([[74, 83], [80, 78], [79, 87]], K);
    }, 1, W);
    obj(() => path([[97, cy + 3], [92, 94], [82, 94], [78, 92]], K, 4), 1, W);
    line(69, 88, 71, 89, W); line(71, 89, 73, 88, W); line(76, 88, 78, 89, W);
    dot(74, 91, W);
    line(68, 91, 64, 90, W); line(68, 93, 65, 94, W);
    path([[85, cy - 5], [90, cy - 4], [95, cy - 2]], W);
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 24) % 48;
      if (t < 40) {
        const x = Math.round(66 - t * 0.16), y = Math.round(72 - t * 0.5), s = 2 + Math.floor(t / 14);
        obj(() => { line(x, y, x + s, y, W); line(x + s, y, x, y + s, W); line(x, y + s, x + s, y + s, W); }, 1);
      }
    }
    // ランプの笠
    obj(() => poly([[LX - 8, 62], [LX + 8, 62], [LX + 14, 80], [LX - 14, 80]], (x, y) => {
      const u = Math.abs(x - LX) / 14;
      return bay(x, y) < u * 6 - 1 + flick * 0.5 ? K : W;
    }), 2);
    line(LX - 13, 77, LX + 13, 77, K);
    for (const dx of [-7, 0, 7]) line(LX + dx * 0.6, 64, LX + dx, 75, T(5));
    for (let x = LX - 12; x <= LX + 12; x += 4) dot(x + (f % 12 < 6 ? 0 : 1), 83 + Math.round(flick * 0.4), W);
    clip = null;
    stamp(border);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cozy_bedroom_mono;
},
function(){
const furn_study_desk_set_mono = (() => {
  // 机と椅子のセット　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 木目（明るい地に流れる線）
  const wood = (d, seed) => (x, y) => {
    const v = y + Math.round(Math.sin(x * 0.11 + seed) * 2 + Math.sin(x * 0.043 + seed * 3) * 3);
    if ((v + seed) % 5 === 0 && rnd(x >> 3, v) < 0.75) return K;
    return bay(x, y) < d ? K : W;
  };
  const grain = (x0, d) => (x, y) => {
    if ((x - x0) % 4 === 2 && rnd(x, y >> 3) < 0.7) return K;
    return bay(x, y) < d ? K : W;
  };

  const set = bake(() => {
    // 床の影
    ell(82, 137, 66, 5, (x, y) => (bay(x, y) < 5 ? K : 0));
    // 奥の脚と背板
    obj(() => rect(62, 84, 6, 44, T(11)), 1);
    obj(() => rect(56, 84, 50, 18, wood(8, 4)), 2);
    // 手前の左脚
    obj(() => rect(51, 82, 8, 54, grain(51, 4)), 2);
    // 引き出し側
    obj(() => rect(103, 82, 38, 52, grain(103, 3)), 2);
    rect(133, 84, 7, 49, T(9));
    for (const y of [87, 108]) {
      obj(() => rect(106, y, 27, 17, wood(2, y)), 1);
      obj(() => rect(114, y + 6, 11, 4, W), 1);
      line(115, y + 9, 123, y + 9, T(8));
    }
    for (const x of [104, 135]) obj(() => rect(x, 134, 6, 4, T(12)), 1);
    // 天板
    obj(() => poly([[54, 66], [139, 66], [146, 77], [44, 77]], wood(1, 2)), 2);
    obj(() => rect(44, 78, 103, 5, T(7)), 2);
    line(45, 78, 145, 78, W);
    // 椅子（左）
    obj(() => rect(36, 104, 5, 30, T(11)), 1);
    obj(() => poly([[13, 52], [19, 51], [21, 138], [15, 138]], grain(13, 4)), 2);
    obj(() => poly([[17, 56], [22, 55], [25, 62], [26, 71], [25, 79], [20, 81]], (x, y) => (x > 22 ? T(9)(x, y) : T(2)(x, y))), 2);
    obj(() => rect(16, 100, 34, 6, wood(5, 7)), 2);
    obj(() => poly([[20, 95], [24, 92], [46, 92], [49, 96], [48, 99], [20, 99]], (x, y) => (y < 95 ? T(3)(x, y) : T(9)(x, y))), 2);
    line(25, 93, 44, 93, W);
    obj(() => rect(43, 107, 6, 31, grain(43, 4)), 2);
    obj(() => rect(21, 122, 22, 4, T(6)), 1);
    obj(() => ell(16, 50, 4, 3, T(3)), 1);
  });

  const props = bake(() => {
    // 本の積み重ね
    const book = (x, y, w, tone) => {
      obj(() => rect(x, y, w, 6, tone), 1);
      rect(x + w - 4, y + 1, 4, 4, W);
      line(x + w - 4, y + 3, x + w - 1, y + 3, T(8));
      line(x + 3, y + 1, x + 3, y + 4, tone === K ? W : K);
    };
    book(50, 66, 20, K);
    book(52, 59, 18, T(3));
    book(51, 52, 16, T(10));
    obj(() => ell(59, 46, 5, 5, T(5)), 1);
    dot(57, 44, W); dot(58, 44, W); dot(57, 45, W);
    line(59, 41, 60, 38, K, 2); poly([[61, 40], [65, 37], [64, 40]], K);
    // 鉛筆立て
    for (const [x0, x1, top, tone] of [[124, 118, 38, T(2)], [129, 130, 33, T(10)], [134, 141, 39, K]]) {
      obj(() => line(x0, 58, x1, top, tone, 4), 1);
      const dx = (x1 - x0) / (58 - top);
      obj(() => poly([[x1 - 2, top - 1], [x1 + dx * 8, top - 8], [x1 + 2, top - 1]], T(4)), 1);
      rect(x1 + dx * 7, top - 8, 2, 2, K);
      line(x0, 52, x1, top + 2, (px, py) => (tone === K ? W : g[py * N + px] === W ? K : W));
    }
    obj(() => { rect(120, 51, 18, 20, W); ell(128.5, 71, 9, 2, W); }, 1);
    ell(128.5, 51, 9, 2.4, K);
    for (let y = 55; y < 70; y += 5) line(121, y, 137, y, T(9));
    rect(122, 53, 3, 17, W);
  });

  function scene(f, ph) {
    stamp(set);
    stamp(props);
    // 開いたノート
    obj(() => {
      poly([[74, 61], [93, 63], [92, 75], [69, 72]], W);
      poly([[93, 63], [111, 61], [117, 72], [92, 75]], W);
    }, 2);
    line(93, 63, 92, 75, K, 2);
    for (let k = 0; k < 3; k++) {
      line(76 - k, 64 + k * 3, 89 - k, 65 + k * 3, T(9));
      line(96 + k, 65 + k * 3, 108 + k * 2, 63 + k * 3, T(9));
    }
    line(70, 74, 91, 77, K, 2); line(93, 77, 116, 74, K, 2);
    // 浮き上がるページ
    const lift = (1 - Math.cos(ph * 2)) / 2;
    const tx = 113 - lift * 10, ty = 61 - lift * 15;
    obj(() => poly([[93, 63], [100, 61 - lift * 9], [tx, ty], [tx + 4, ty + 10 + lift * 2], [103, 74 - lift * 5], [92, 75]], W), 1);
    for (let k = 0; k < 3; k++) {
      line(97 + k, 64 + k * 3 - lift * (7 - k), tx - 3 + k, ty + 3 + k * 3, T(8));
    }
    // 天板の照りと壁ぎわの粒
    const gx = 48 + f * 3;
    if (gx < 100) line(gx, 76, gx + 4, 68, (x, y) => (g[y * N + x] === W ? 0 : W));
    for (const [x, y, at] of [[82, 40, 4], [103, 49, 20], [39, 78, 34]]) spark(x, y, pulse(f, at, 16) * 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_study_desk_set_mono;
},
function(){
const furn_sofa_blue_mono = (() => {
  // 青い二人掛けソファ　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // デニム地（斜めの綾織りと白い糸の粒）
  const denim = d => (x, y) => {
    let v = d;
    if ((x + y) % 4 === 0) v += 4;
    if (rnd(x, y) < 0.07) v -= 7;
    return bay(x, y) < v ? K : W;
  };
  function box(x, y, w, h, r, tone, e) {
    obj(() => {
      rect(x + r, y, w - r * 2, h, tone); rect(x, y + r, w, h - r * 2, tone);
      for (const [cx, cy] of [[x + r, y + r], [x + w - r - 1, y + r], [x + r, y + h - r - 1], [x + w - r - 1, y + h - r - 1]]) ell(cx, cy, r, r, tone);
    }, e === undefined ? 2 : e);
  }
  const stitch = (x0, y0, x1, y1) => line(x0, y0, x1, y1, (x, y) => ((x + y) % 5 < 3 ? W : K));

  const sofa = bake(() => {
    ell(78, 138, 66, 5, (x, y) => (bay(x, y) < 5 ? K : 0));
    // 脚
    for (const [x, lean] of [[23, -1], [128, 1]]) {
      obj(() => poly([[x, 124], [x + 7, 124], [x + 5 + lean * 2, 139], [x + 2 + lean * 2, 139]], (px, py) => (px % 3 === 0 ? K : T(5)(px, py))), 2);
    }
    // 背もたれ
    box(25, 38, 107, 60, 9, denim(9));
    box(30, 43, 47, 53, 7, denim(7), 1);
    box(80, 43, 47, 53, 7, denim(7), 1);
    for (const x of [30, 80]) {
      stitch(x + 8, 47, x + 38, 47); stitch(x + 4, 51, x + 4, 88); stitch(x + 42, 51, x + 42, 88);
      line(x + 9, 44, x + 37, 44, T(3));
    }
    // 台座
    box(19, 105, 119, 21, 4, denim(11));
    line(23, 117, 133, 117, K); line(23, 118, 133, 118, T(6));
    // 座面
    for (const x of [31, 79]) {
      box(x, 92, 47, 17, 5, denim(8));
      obj(() => poly([[x + 5, 93], [x + 41, 93], [x + 45, 100], [x + 1, 100]], denim(3)), 0);
      line(x + 2, 100, x + 44, 100, K);
      stitch(x + 5, 105, x + 41, 105);
    }
    // ひじ掛け
    for (const [x, lit] of [[12, true], [124, false]]) {
      box(x, 68, 21, 58, 9, denim(lit ? 7 : 11));
      box(x + 2, 69, 17, 15, 7, denim(lit ? 2 : 5), 1);
      line(x + 6, 72, x + 13, 71, W);
      stitch(x + 5, 88, x + 5, 120); stitch(x + 15, 88, x + 15, 120);
    }
  });

  // ぽよんと弾む丸クッション
  function cushion(cx, s, side) {
    const rx = 17 - s * 2, ry = 16 + s * 2.5, bottom = 101 - Math.max(0, s) * 3;
    const cy = bottom - ry;
    obj(() => ell(cx, cy, rx, ry, W), 2);
    ell(cx, cy, rx, ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * 0.5 + v * 0.75;
      if (u * u + v * v < 0.3) return 0;
      if (d > 0.55) return bay(x, y) < 8 ? K : 0;
      if (d > 0.22) return bay(x, y) < 3 ? K : 0;
      return 0;
    });
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + 0.75 + side * 0.15;
      path([[cx + Math.cos(a) * 2, cy + Math.sin(a) * 2], [cx + Math.cos(a + 0.18) * rx * 0.4, cy + Math.sin(a + 0.18) * ry * 0.4], [cx + Math.cos(a) * rx * 0.62, cy + Math.sin(a) * ry * 0.62]], K);
    }
    obj(() => ell(cx, cy, 2, 2, T(6)), 1);
  }

  function scene(f, ph) {
    stamp(sofa);
    const a = Math.sin(ph * 2), b = Math.sin(ph * 2 + Math.PI);
    cushion(54, a, -1);
    cushion(103, b, 1);
    for (const [x, s] of [[54, a], [103, b]]) {
      if (s > 0.6) {
        const k = Math.round((s - 0.6) * 10);
        line(x - 20 - k, 64, x - 23 - k, 60, W, 2); line(x + 20 + k, 64, x + 23 + k, 60, W, 2);
      }
    }
    for (const [x, y, at] of [[20, 45, 6], [139, 52, 22], [79, 27, 36]]) spark(x, y, pulse(f, at, 16) * 4.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_sofa_blue_mono;
},
function(){
const furn_dining_set_mono = (() => {
  // 小さな食卓セット　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  const grain = (x0, d) => (x, y) => {
    if (Math.abs(x - x0) % 4 === 2 && rnd(x, y >> 3) < 0.7) return K;
    return bay(x, y) < d ? K : W;
  };
  // 向かい合う椅子（s = 1: 左, -1: 右）
  function chair(edge, s) {
    const X = u => edge + u * s;
    const P = (u, y) => [X(u), y];
    obj(() => poly([P(27, 104), P(31, 104), P(30, 130), P(27, 130)], T(12)), 1);
    obj(() => poly([P(1, 42), P(7, 41), P(11, 100), P(12, 140), P(6, 140), P(6, 102)], grain(X(4), s > 0 ? 4 : 7)), 2);
    obj(() => poly([P(5, 46), P(9, 45), P(12, 53), P(13, 64), P(12, 75), P(8, 78)], (x, y) => ((x - edge) * s > 10 ? T(10)(x, y) : T(2)(x, y))), 2);
    obj(() => ell(X(4), 40, 3.5, 3, T(3)), 1);
    obj(() => poly([P(6, 101), P(35, 101), P(35, 108), P(7, 108)], T(6)), 2);
    obj(() => poly([P(9, 96), P(13, 93), P(31, 93), P(36, 98), P(35, 100), P(9, 100)], (x, y) => (y < 97 ? T(2)(x, y) : T(10)(x, y))), 2);
    line(X(14), 94, X(29), 94, W);
    obj(() => poly([P(29, 109), P(35, 109), P(36, 140), P(31, 140)], grain(X(32), s > 0 ? 4 : 7)), 2);
    obj(() => poly([P(11, 122), P(30, 122), P(30, 126), P(11, 126)], T(6)), 1);
  }

  const set = bake(() => {
    ell(78, 139, 60, 4, (x, y) => (bay(x, y) < 5 ? K : 0));
    chair(11, 1);
    chair(144, -1);
    // 中央の脚
    const turned = (x, y) => {
      const u = (x - 70) / 16;
      return bay(x, y) < (u < 0.25 ? 5 : u < 0.5 ? 1 : u < 0.75 ? 7 : 12) ? K : W;
    };
    obj(() => {
      rect(74, 90, 9, 40, turned);
      ell(78, 100, 7, 4, turned); ell(78, 117, 8, 6, turned);
      poly([[74, 124], [82, 124], [98, 136], [98, 139], [91, 139], [78, 132], [65, 139], [58, 139], [58, 136]], turned);
    }, 2);
    line(74, 106, 82, 106, K); line(73, 124, 83, 124, K, 2);
    // 天板
    obj(() => { ell(78, 91, 43, 11, T(9)); ell(78, 86, 43, 11, T(9)); rect(35, 86, 87, 5, T(9)); }, 2);
    obj(() => ell(78, 85, 43, 11, (x, y) => {
      const r = Math.hypot((x - 70) / 43, (y - 82) / 11);
      if (Math.abs((r * 9) % 3 - 1.5) < 0.18 && rnd(x >> 2, y) < 0.8) return K;
      return bay(x, y) < 1 + Math.max(0, x - 88) / 12 ? K : W;
    }), 1);
    for (let x = 40; x < 118; x += 5) dot(x, 85 + Math.sqrt(Math.max(0, 1 - ((x - 78) / 43) ** 2)) * 11 + 3, W);
  });

  const tableware = bake(() => {
    // 花びん
    obj(() => poly([[74, 66], [83, 66], [81, 71], [87, 78], [85, 88], [72, 88], [70, 78], [76, 71]], (x, y) => {
      const u = (x - 70) / 17;
      return bay(x, y) < (u < 0.2 ? 6 : u < 0.4 ? 1 : u < 0.75 ? 8 : 13) ? K : W;
    }), 2);
    line(74, 66, 83, 66, W); line(74, 77, 74, 83, W, 2);
    // 茶碗と受け皿
    for (const [x, s, tone] of [[55, 1, T(1)], [102, -1, T(9)]]) {
      obj(() => ell(x, 87, 11, 3, W), 1);
      obj(() => { poly([[x - 7, 76], [x + 7, 76], [x + 5, 87], [x - 5, 87]], tone); }, 1);
      obj(() => { path([[x - s * 7, 78], [x - s * 11, 79], [x - s * 10, 83], [x - s * 6, 84]], W, 2); }, 1);
      ell(x, 76, 7, 2, W); ell(x, 76, 5, 1, T(12));
      line(x - 5, 82, x + 5, 82, W);
    }
  });

  function bloom(x, y, n, tone) {
    obj(() => {
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 - Math.PI / 2 + n;
        ell(x + Math.cos(a) * 4.2, y + Math.sin(a) * 4.2, 3, 3, tone);
      }
    }, 1);
    obj(() => ell(x, y, 2.4, 2.4, T(8)), 1);
  }

  function scene(f, ph) {
    stamp(set);
    // 花がそよぐ
    const s = Math.sin(ph * 2);
    const heads = [[79 + s, 43, 0, W], [66 + s * 1.5, 55, 0.6, T(4)], [91 + s * 1.5, 54, 0.2, T(9)]];
    for (const [x, y] of heads) obj(() => path([[78, 66], [(78 + x) / 2, (66 + y) / 2 + 1], [x, y]], K, 2), 1, W);
    obj(() => poly([[76, 62], [68, 64], [65, 69], [73, 67]], T(11)), 1, W);
    obj(() => poly([[81, 61], [88, 59], [93, 63], [85, 65]], T(11)), 1, W);
    for (const [x, y, n, tone] of heads) bloom(Math.round(x), y, n, tone);
    stamp(tableware);
    // 湯気
    for (const [x, off] of [[55, 0], [102, 11]]) {
      for (let k = 0; k < 2; k++) {
        const t = (f + off + k * 12) % 24;
        const y = 72 - t * 1.1;
        const px = x + Math.sin(t * 0.4 + k * 2) * 3;
        obj(() => path([[px, y], [px + 2, y - 3], [px, y - 6]], W, t < 16 ? 2 : 1), 1);
      }
    }
    // 天板の艶
    const gx = 20 + f * 3;
    for (const [o, len] of [[0, 7], [6, 4]]) {
      line(gx + o, 93, gx + o + len, 79, (x, y) => (Math.hypot((x - 78) / 41, (y - 85) / 10) < 1 && g[y * N + x] === W && y > 88 ? T(8)(x, y) : 0), 2);
    }
    for (const [x, y, at] of [[44, 82, 3], [114, 84, 19], [93, 92, 33], [120, 34, 11], [34, 58, 27]]) spark(x, y, pulse(f, at, 14) * 3.6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_dining_set_mono;
},
function(){
const furn_bed_pink_mono = (() => {
  // ピンクのシングルベッド　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  const frameBack = bake(() => {
    ell(80, 136, 67, 5, (x, y) => (bay(x, y) < 5 ? K : 0));
    // 頭側の板（アーチと縦の桟）
    obj(() => {
      rect(15, 56, 30, 58, W);
      ell(30, 57, 15, 14, (x, y) => (y <= 57 ? W : 0));
    }, 2);
    obj(() => {
      rect(20, 58, 20, 34, T(2));
      ell(30, 58, 10, 9, (x, y) => (y <= 58 ? T(2)(x, y) : 0));
    }, 1);
    for (const x of [24, 30, 36]) { line(x, 54, x, 90, K); line(x + 1, 54, x + 1, 90, W); line(x + 2, 55, x + 2, 90, T(7)); }
    for (const x of [13, 43]) {
      obj(() => rect(x, 48, 6, 90, (px) => (px > x + 3 ? T(6)(px, 0) : W)), 2);
      obj(() => ell(x + 3, 44, 4.5, 4.5, (px, py) => (px + py > x + 49 ? T(8)(px, py) : W)), 2);
      dot(x + 1, 42, W);
    }
  });

  const bedBody = bake(() => {
    // 枠の側板
    obj(() => rect(18, 111, 118, 12, W), 2);
    line(20, 118, 134, 118, T(8));
    rect(19, 120, 116, 3, T(5));
    // マットレス
    obj(() => poly([[19, 94], [136, 94], [136, 110], [19, 110]], W), 2);
    for (let x = 24; x < 60; x += 7) { dot(x, 103, K); dot(x + 1, 103, K); dot(x + 3, 107, T(8)); }
    line(20, 99, 60, 99, T(6));
    // 足側の板
    obj(() => {
      rect(132, 78, 13, 46, W);
      ell(138, 79, 6, 6, W);
    }, 2);
    line(136, 82, 136, 118, T(9)); line(141, 82, 141, 118, T(9));
    for (const x of [134, 143]) obj(() => ell(x - 0.5, 72, 2.6, 3, W), 1);
    for (const x of [15, 135]) obj(() => poly([[x, 123], [x + 8, 123], [x + 6, 136], [x + 2, 136]], (px) => (px > x + 4 ? T(8)(px, 1) : W)), 2);
  });

  function heart(x, y) {
    x = Math.round(x); y = Math.round(y);
    const rows = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
    rows.forEach((row, j) => {
      for (let i = 0; i < 7; i++) if (row[i] === "#") put(x + i - 3, y + j - 2, j > 3 || i > 4 ? K : T(9));
    });
    put(x - 2, y - 1, W);
  }

  function scene(f, ph) {
    stamp(frameBack);
    stamp(bedBody);
    // ふわふわ枕
    const puff = Math.sin(ph * 2);
    obj(() => {
      ell(38, 84, 14, 10, W); ell(49, 87, 14, 9, W); ell(33, 90, 11, 6, W); ell(52, 91, 12, 5, W);
    }, 2);
    ell(45, 91, 17, 4, (x, y) => (bay(x, y) < 4 ? K : 0));
    path([[31, 80], [36, 84], [35, 89]], T(9));
    path([[55, 80], [52, 85], [57, 90]], T(9));
    // くまのぬいぐるみ
    const bob = Math.round(Math.sin(ph * 2 - 0.6) * 0.8);
    for (const dx of [-8, 8]) {
      obj(() => ell(43 + dx, 65 + bob, 4.5, 4.5, T(8)), 1);
      ell(43 + dx, 65 + bob, 2, 2, T(2));
    }
    obj(() => ell(43, 74 + bob, 11, 10, T(6)), 2, K);
    ell(43, 79 + bob, 5.5, 4, W);
    rect(42, 76 + bob, 3, 2, K); line(43, 78 + bob, 43, 80 + bob, K);
    path([[40, 81 + bob], [43, 80 + bob], [46, 81 + bob]], K);
    for (const x of [38, 47]) { rect(x, 71 + bob, 2, 3, K); dot(x, 71 + bob, W); }
    // 掛け布団
    const top = [];
    for (let x = 58; x <= 133; x += 5) {
      const u = (x - 58) / 75;
      top.push([x, 87 - Math.sin(u * Math.PI) * (4 + puff * 2.5) - Math.sin(u * 14 + ph * 2) * 1.2]);
    }
    const hem = [[136, 91], [138, 113]];
    for (let x = 133; x >= 63; x -= 10) hem.push([x - 4, 119 + puff * 0.8], [x - 9, 114]);
    obj(() => poly(top.concat(hem, [[57, 112], [55, 96]]), (x, y) => {
      const d = y > 103 ? 4.5 : 2.4;
      return bay(x, y) < d ? K : W;
    }), 2);
    for (const [x, y] of [[76, 93], [96, 91], [116, 93], [86, 104], [106, 104], [126, 103]]) {
      heart(x + Math.sin(ph * 2 + x) * 0.7, y - puff * (y < 98 ? 1.8 : 0.8));
    }
    path([[59, 100], [80, 98 - puff], [104, 99 - puff], [135, 97]], T(8));
    for (const x of [71, 92, 112, 128]) path([[x, 111], [x + 2, 106], [x + 1, 101]], T(7));
    // 折り返し
    obj(() => poly([[55, 89 - puff], [63, 83 - puff], [70, 85 - puff], [68, 113], [57, 112]], W), 2);
    line(66, 87 - puff, 64, 111, T(8)); line(60, 88 - puff, 58, 109, T(4));
    for (const [x, y, at] of [[66, 58, 2], [98, 66, 18], [121, 52, 32]]) {
      const r = pulse(f, at, 20);
      if (r > 0.15) {
        const s = Math.round(r * 3);
        obj(() => { ell(x - s, y - r * 5, s + 0.5, s, W); ell(x + s, y - r * 5, s + 0.5, s, W); poly([[x - s * 2, y - r * 5], [x + s * 2, y - r * 5], [x, y - r * 5 + s * 2.5]], W); }, 1);
      }
    }
    spark(138, 45, pulse(f, 10, 16) * 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_bed_pink_mono;
},
function(){
const furn_tall_lamp_mono = (() => {
  // 白いスタンドライト　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  const CX = 76, TOP = 29, BOT = 70;
  const halfAt = y => 22 + (y - TOP) / (BOT - TOP) * 13;

  const stand = bake(() => {
    ell(CX, 140, 38, 4, (x, y) => (bay(x, y) < 5 ? K : 0));
    const metal = (x0, w) => (x, y) => {
      const u = (x - x0) / w;
      return bay(x, y) < (u < 0.18 ? 5 : u < 0.45 ? 0 : u < 0.72 ? 4 : 11) ? K : W;
    };
    // 丸い台座
    obj(() => { ell(CX, 137, 25, 5, T(10)); ell(CX, 133, 25, 5, T(10)); rect(CX - 25, 133, 51, 4, T(10)); }, 2);
    obj(() => ell(CX, 133, 25, 5, (x, y) => (bay(x, y) < Math.max(0, (x - CX) / 4 + (y - 133)) ? K : W)), 1);
    ell(CX - 8, 131, 9, 1, W);
    obj(() => ell(CX, 131, 8, 2.5, T(4)), 1);
    // 支柱と節
    obj(() => rect(CX - 3, 66, 7, 65, metal(CX - 3, 6)), 2);
    for (const y of [86, 113]) {
      obj(() => rect(CX - 5, y, 11, 4, metal(CX - 5, 10)), 1);
      line(CX - 4, y + 4, CX + 4, y + 4, K);
    }
    obj(() => ell(CX, 99, 5, 4, metal(CX - 5, 10)), 1);
  });

  function scene(f, ph) {
    stamp(stand);
    const beat = (1 - Math.cos(ph * 2)) / 2; // 0→1 の脈打ち
    // 放射する光
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * 0.88 + i / 10 * Math.PI * 1.24;
      const wave = (1 + Math.sin(ph * 2 - i % 2 * Math.PI)) / 2;
      const r0 = 41 + beat * 2, r1 = r0 + 3 + wave * 7;
      const c = Math.cos(a), s = Math.sin(a);
      const x0 = CX + c * r0 * 1.16, y0 = 50 + s * r0 * 0.82;
      const x1 = CX + c * r1 * 1.16, y1 = 50 + s * r1 * 0.82;
      obj(() => line(x0, y0, x1, y1, W, i % 2 ? 1 : 2), 1);
    }
    // 下へこぼれる灯り
    for (const s of [-1, 1]) {
      for (let k = 0; k < 13; k++) {
        const t = (k * 4 + f / 3) % 52;
        const x = CX + s * (36 + t * 0.42), y = BOT + 6 + t;
        if (t < 20 + beat * 30) rect(x, y, t < 24 ? 2 : 1, t < 24 ? 2 : 1, K);
      }
    }
    // 布シェード
    const shade = [[CX - 22, TOP], [CX + 22, TOP], [CX + 35, BOT], [CX - 35, BOT]];
    obj(() => {
      poly(shade, W);
      ell(CX, TOP, 22, 4.5, W);
      ell(CX, BOT, 35, 6, W);
    }, 2);
    const glow = (x, y) => {
      const u = (x - CX) / halfAt(Math.max(TOP, Math.min(BOT, y))), v = (y - 52) / 24;
      const d = Math.hypot(u * 0.95, v * 0.8);
      const dens = (d - 0.42 - beat * 0.3) * 11;
      return bay(x, y) < dens ? K : W;
    };
    poly(shade, glow);
    // ひだ
    for (let k = -3; k <= 3; k++) {
      const u = Math.sin(k * 0.45) * 0.98;
      line(CX + u * 22, TOP + 5, CX + u * 35, BOT + 2, (x, y) => (Math.abs(k) > 1 || (y % 3 === 0 && beat < 0.5) ? K : (y % 4 === 0 ? K : 0)));
    }
    // ふちのテープ
    for (const [y, r, ry] of [[TOP, 22, 4.5], [BOT, 35, 6]]) {
      for (let a = 0; a <= Math.PI; a += 0.012) {
        const x = CX + Math.cos(a) * r, yy = y + Math.sin(a) * ry;
        dot(x, yy, K); dot(x, yy - 1, W); dot(x, yy - 2, W); dot(x, yy - 3, T(8));
      }
    }
    obj(() => ell(CX, TOP, 20, 3, T(6)), 1);
    ell(CX, TOP + 1, 15, 1.5, T(2));
    obj(() => { rect(CX - 2, TOP - 8, 5, 4, T(5)); ell(CX, TOP - 10, 3, 3, W); }, 1);
    // 引きひも
    const swing = Math.sin(ph * 2) * 3;
    const px = CX + 21 + swing, py = 93;
    obj(() => {
      for (let k = 0; k <= 6; k++) {
        const u = k / 6;
        rect(CX + 20 + swing * u * u, BOT + 6 + u * (py - BOT - 8), 1, 2, K);
      }
    }, 1, W);
    obj(() => poly([[px - 1, py - 2], [px + 2, py - 2], [px + 4, py + 4], [px - 3, py + 4]], T(5)), 1);
    dot(px - 1, py + 1, W);
    for (const [x, y, at] of [[22, 22, 0], [131, 27, 16], [25, 82, 30], [127, 89, 40], [112, 11, 22]]) spark(x, y, pulse(f, at, 18) * 4.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_tall_lamp_mono;
},
function(){
const furn_bookshelf_tall_mono = (() => {
  // 背の高い本棚　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 濃いウォールナット（黒地に白い木目）
  const walnut = seed => (x, y) => {
    const v = x + Math.round(Math.sin(y * 0.09 + seed) * 2);
    if (v % 5 === 0 && rnd(x >> 1, y >> 2) < 0.65) return W;
    return rnd(x, y) < 0.035 ? W : K;
  };
  const board = (x, y) => (rnd(x >> 3, y) < 0.3 && x % 7 < 5 ? W : K);

  // 一冊の本。style で装丁を変える
  function book(x, floor, w, h, style) {
    const y = floor - h;
    const tones = [W, K, T(8), T(3), T(12)];
    const tone = tones[style % 5];
    obj(() => rect(x, y, w, h, tone), 1, style % 5 === 1 || style % 5 === 4 ? W : K);
    const ink = style % 5 === 1 || style % 5 === 4 ? W : K;
    if (style % 3 === 0) { line(x, y + 3, x + w - 1, y + 3, ink); line(x, y + 5, x + w - 1, y + 5, ink); line(x, floor - 4, x + w - 1, floor - 4, ink); }
    else if (style % 3 === 1) { rect(x + 1, y + 4, w - 2, 6, ink); if (w > 4) line(x + 2, y + 7, x + w - 3, y + 7, ink === K ? W : K); line(x, floor - 3, x + w - 1, floor - 3, ink); }
    else { for (let k = y + 3; k < floor - 2; k += 3) if (w > 3) rect(x + (w >> 1), k, 1, 2, ink); line(x, y + 2, x + w - 1, y + 2, ink); }
    if (style % 5 !== 0) line(x, y + 1, x, floor - 2, (px, py) => (py % 2 ? W : 0));
  }
  function row(x0, x1, floor, seed) {
    let x = x0, i = seed;
    while (x < x1 - 4) {
      const w = 4 + Math.floor(rnd(i, 5) * 4), h = 13 + Math.floor(rnd(i, 9) * 6);
      if (x + w > x1) break;
      book(x, floor, w, h, i * 3 + Math.floor(rnd(i, 2) * 2));
      x += w + 1;
      i++;
    }
  }
  function leaning(x, floor, h, tone, slope) {
    obj(() => poly([[x, floor - 1], [x + 5, floor - 1], [x + 5 + slope, floor - h], [x + slope, floor - h]], tone), 1, W);
    line(x + slope * 0.75 + 1, floor - h * 0.75, x + slope * 0.75 + 4, floor - h * 0.75, tone === W ? K : W);
  }

  const FLOORS = [43, 64, 85, 107, 129];
  const shelf = bake(() => {
    ell(78, 141, 58, 4, (x, y) => (bay(x, y) < 6 ? K : 0));
    obj(() => rect(29, 20, 99, 114, walnut(1)), 2);
    rect(36, 23, 85, 108, T(13));
    for (let x = 41; x < 121; x += 11) line(x, 23, x, 130, K);
    // 側板の面取り
    line(30, 22, 30, 132, W); line(35, 23, 35, 130, W); line(122, 23, 122, 130, (x, y) => (y % 3 ? W : K));
    FLOORS.forEach((floor, i) => {
      rect(36, floor - 20, 85, 3, (x, y) => (bay(x, y) < 12 ? K : 0));
      obj(() => rect(35, floor, 87, 4, board), 1);
      line(36, floor, 120, floor, W);
      line(36, floor + 1, 120, floor + 1, T(6));
    });
    // 天飾りと台輪
    obj(() => rect(25, 13, 107, 7, walnut(3)), 2);
    line(26, 14, 130, 14, W); line(27, 18, 129, 18, T(5));
    obj(() => rect(28, 20, 101, 3, K), 1);
    line(29, 20, 127, 20, W);
    obj(() => rect(25, 132, 107, 7, walnut(2)), 2);
    line(26, 133, 130, 133, W);
    for (const x of [25, 122]) obj(() => rect(x, 139, 10, 3, K), 1);
    // 本
    row(37, 106, FLOORS[0], 11);
    leaning(107, FLOORS[0], 16, W, 7);
    row(37, 66, FLOORS[1], 31);
    leaning(68, FLOORS[1], 15, T(7), 8);
    row(110, 122, FLOORS[1], 46);
    row(37, 82, FLOORS[2], 53);
    row(54, 121, FLOORS[3], 71);
    row(37, 88, FLOORS[4], 97);
    // 植木鉢
    obj(() => poly([[40, 97], [49, 97], [48, 106], [42, 106]], T(3)), 1, W);
    obj(() => { for (const [x, y] of [[41, 93], [45, 90], [49, 93], [43, 95], [47, 95]]) ell(x, y, 2.6, 2.2, W); }, 1);
    for (const [x, y] of [[41, 93], [45, 90], [49, 93]]) dot(x, y, K);
    // 積んだ本
    [[92, 123, 27, W], [94, 118, 23, T(9)], [91, 113, 25, T(3)]].forEach(([x, y, w, t]) => {
      obj(() => rect(x, y, w, 5, t), 1);
      line(x + 4, y + 1, x + 4, y + 3, K); line(x + w - 5, y + 1, x + w - 5, y + 3, K);
    });
    // 砂時計
    obj(() => { rect(99, 99, 11, 2, W); rect(99, 111, 11, 2, W); poly([[101, 101], [108, 101], [105, 106], [108, 111], [101, 111], [104, 106]], W); }, 1);
    poly([[102, 102], [107, 102], [104, 105]], K); poly([[102, 110], [107, 110], [105, 108]], K);
  });

  // 回る地球儀
  function globe(cx, cy, r, turn) {
    const land = [
      "....##..........#.......",
      "..#####........###......",
      ".#######......#####..#..",
      "..#####........###......",
      "....###...##....#.......",
      ".....##..#####.......##.",
      ".....#....####......####",
      "...........##........##."
    ];
    obj(() => ell(cx, cy, r, r, W), 2);
    ell(cx, cy, r, r, (x, y) => {
      const u = (x - cx) / (r + 0.35), v = (y - cy) / (r + 0.35);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lon = Math.atan2(u, z) / TAU * 24;
      const lat = Math.max(0, Math.min(7, Math.floor((v + 1) * 4)));
      const solid = land[lat][((Math.floor(lon + turn) % 24) + 24) % 24] === "#";
      const edge = u * 0.55 + v * 0.65;
      if (solid) return K;
      return bay(x, y) < 2 + Math.max(0, edge) * 9 ? K : W;
    });
  }

  function scene(f, ph) {
    stamp(shelf);
    // 置き時計（棚3段目、秒針がひと回り）
    obj(() => { rect(93, 81, 4, 4, W); rect(107, 81, 4, 4, W); ell(102, 75, 10, 10, T(5)); }, 2);
    obj(() => ell(102, 75, 7, 7, W), 1);
    for (let k = 0; k < 4; k++) dot(102 + Math.cos(k * TAU / 4) * 5.5, 75 + Math.sin(k * TAU / 4) * 5.5, K);
    line(102, 75, 102 + Math.cos(ph - TAU / 4) * 5, 75 + Math.sin(ph - TAU / 4) * 5, K);
    line(102, 75, 105, 77, K, 2);
    // 地球儀（棚2段目の右側）
    obj(() => { poly([[88, 63], [102, 63], [99, 61], [91, 61]], W); rect(94, 59, 3, 3, W); }, 1);
    obj(() => {
      for (let a = -0.9; a <= 1.75; a += 0.04) rect(95 + Math.cos(a) * 9, 52 + Math.sin(a) * 8, 2, 2, W);
    }, 1);
    globe(95, 52, 7, f / 2);
    dot(92, 49, W); dot(93, 48, W); dot(93, 49, W);
    spark(92, 48, pulse(f, 6, 12) * 3.6);
    spark(60, 72, pulse(f, 22, 12) * 3.4);
    spark(112, 99, pulse(f, 38, 10) * 3);
    // 漂う光の粒
    for (const [x, y, off] of [[18, 118, 0], [139, 92, 19], [17, 52, 33], [140, 40, 9]]) {
      const t = (f + off) % 48;
      spark(x + Math.sin(ph + off) * 2, y - t * 0.4, Math.sin((t + 1) / 49 * Math.PI) * 3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_bookshelf_tall_mono;
},
function(){
const furn_drawer_white_mono = (() => {
  // 白い整理タンス　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  const chest = bake(() => {
    ell(78, 141, 66, 4, (x, y) => (bay(x, y) < 5 ? K : 0));
    // 脚
    for (const [x, s] of [[24, -1], [124, 1]]) {
      obj(() => poly([[x, 130], [x + 9, 130], [x + 7 + s, 141], [x + 2 + s, 141]], (px) => (px > x + 5 ? T(9)(px, 2) : W)), 2);
    }
    // 本体
    obj(() => rect(20, 77, 117, 55, W), 2);
    rect(128, 78, 8, 53, T(5));
    line(127, 78, 127, 131, K);
    // 四段の引き出し
    for (let i = 0; i < 4; i++) {
      const y = 80 + i * 13;
      obj(() => rect(24, y, 100, 10, W), 1);
      line(25, y + 9, 123, y + 9, T(5));
      line(123, y + 1, 123, y + 9, T(6));
      line(24, y + 11, 124, y + 11, T(3));
      // 丸い木の取っ手
      for (const x of [48, 100]) {
        ell(x + 1.5, y + 6, 4.5, 3.6, T(5));
        obj(() => ell(x, y + 4.5, 4, 3.8, (px, py) => {
          const d = (px - x) * 0.6 + (py - y - 4.5);
          return bay(px, py) < (d > 1.5 ? 13 : d > -1.5 ? 8 : 3) ? K : W;
        }), 1);
        dot(x - 2, y + 3, W); dot(x - 1, y + 3, W);
      }
    }
    // 天板
    obj(() => poly([[25, 66], [132, 66], [142, 74], [15, 74]], (x, y) => (y > 70 && rnd(x >> 3, y) < 0.25 ? T(5)(x, y) : W)), 2);
    obj(() => rect(15, 74, 128, 4, T(4)), 2);
    line(16, 74, 142, 74, W);
  });

  const frameStand = bake(() => {
    ell(56, 69, 27, 3, T(5));
    obj(() => poly([[74, 55], [82, 69], [77, 69]], T(11)), 1);
    obj(() => rect(30, 25, 50, 43, (x, y) => {
      const v = y + Math.round(Math.sin(x * 0.2) * 1.4);
      return v % 4 === 0 ? K : bay(x, y) < 6 ? K : W;
    }), 2);
    line(31, 26, 78, 26, W); line(31, 26, 31, 66, W);
    obj(() => rect(36, 31, 38, 31, W), 2);
    // 写真：空と山と太陽
    rect(38, 33, 34, 27, (x, y) => (bay(x, y) < 7 - (y - 33) / 4 ? K : W));
    obj(() => ell(63, 39, 3.5, 3.5, W), 1);
    poly([[38, 55], [49, 41], [55, 49], [60, 44], [71, 55], [71, 59], [38, 59]], T(12));
    poly([[49, 41], [53, 46], [50, 45], [48, 48], [45, 46]], W);
    poly([[60, 44], [63, 47], [60, 46], [58, 47]], W);
    poly([[38, 54], [52, 50], [71, 56], [71, 59], [38, 59]], K);
    line(40, 57, 52, 54, W); line(55, 55, 66, 58, W);
  });

  function leafPair(x, y, a, len) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    obj(() => poly([P(0, 0), P(len * 0.35, -len * 0.32), P(len * 0.75, -len * 0.25), P(len, 0), P(len * 0.75, len * 0.25), P(len * 0.35, len * 0.32)], T(3)), 1);
    line(...P(2, 0), ...P(len - 3, 0), T(11));
  }

  function scene(f, ph) {
    stamp(chest);
    stamp(frameStand);
    // 鉢植え
    const sway = Math.sin(ph * 2) * 0.09;
    for (const [a, len, y] of [[-2.9, 17, 52], [-0.25, 17, 52], [-2.4, 19, 50], [-0.75, 19, 50], [-1.9, 21, 49], [-1.25, 20, 49], [-1.58, 23, 48]]) {
      leafPair(111, y, a + sway * (a < -1.57 ? 0.7 : 1.1), len);
    }
    obj(() => poly([[99, 54], [123, 54], [120, 69], [102, 69]], (x, y) => {
      const u = (x - 99) / 24;
      return bay(x, y) < (u < 0.2 ? 7 : u < 0.4 ? 4 : u < 0.7 ? 8 : 13) ? K : W;
    }), 2);
    obj(() => rect(97, 51, 28, 5, T(5)), 2);
    line(98, 52, 123, 52, W);
    // ガラス面を横切るきらめき
    const sweep = -30 + f * 3.2;
    rect(38, 33, 34, 27, (x, y) => {
      const u = x - 38 + (y - 33) - sweep;
      return (u >= 0 && u < 5) || (u >= 8 && u < 10) ? W : 0;
    });
    spark(70, 35, pulse(f, 20, 14) * 5);
    for (const [x, y, at] of [[21, 38, 4], [136, 45, 30], [90, 30, 40], [139, 105, 14], [17, 112, 24]]) spark(x, y, pulse(f, at, 16) * 4.2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_drawer_white_mono;
},
function(){
const furn_carpet_green_mono = (() => {
  // 緑の四角ラグ　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 奥行きのある四角いラグ（v: 0=奥 1=手前）
  const Y0 = 47, Y1 = 118;
  const halfW = v => 43 + v * 19;
  const at = (u, v) => [78 + (u * 2 - 1) * halfW(v), Y0 + (Y1 - Y0) * v];
  const quad = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];

  const under = bake(() => {
    ell(78, 133, 63, 5, (x, y) => (bay(x, y) < 5 ? K : 0));
    obj(() => poly([at(0, 0), at(1, 0), at(1, 1), [140, Y1 + 9], [16, Y1 + 9], at(0, 1)], T(8)), 2);
    // 手前の厚み（長い毛足）
    for (let x = 18; x <= 138; x += 2) {
      const h = 5 + Math.floor(rnd(x, 121) * 4);
      line(x, Y1, x + (rnd(x, 122) < 0.5 ? -1 : 1), Y1 + h, x % 6 === 0 ? W : K, 2);
      line(x + 1, Y1 + 1, x + 1, Y1 + h - 3, T(4));
    }
  });

  // 毛束の位置
  const tufts = [];
  for (let row = 0; row < 18; row++) {
    const v = (row + 0.5) / 18;
    const n = 30;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 + (row % 2) * 0.5 - 0.25 + (rnd(i, row) - 0.5) * 0.5) / n;
      const [x, y] = at(Math.max(0.01, Math.min(0.99, u)), Math.max(0.01, Math.min(0.99, v + (rnd(row, i) - 0.5) * 0.02)));
      if ((u > 0.07 && u < 0.93 && v > 0.09 && v < 0.91) && !(u > 0.18 && u < 0.82 && v > 0.25 && v < 0.75)) continue;
      tufts.push([Math.round(x), Math.round(y), rnd(i + 7, row + 3)]);
    }
  }

  // ふちのぎざぎざ
  const edgeTufts = [];
  for (let i = 0; i <= 26; i++) edgeTufts.push([...at(i / 26, 0), 0, -1]);
  for (let i = 1; i < 16; i++) { edgeTufts.push([...at(0, i / 16), -1, -0.2]); edgeTufts.push([...at(1, i / 16), 1, -0.2]); }

  function scene(f, ph) {
    stamp(under);
    edgeTufts.forEach(([x, y, dx, dy], i) => {
      const wig = Math.sin(ph * 2 + i * 0.8);
      const len = 4 + rnd(i, 131) * 3;
      obj(() => poly([[x - 3 * Math.abs(dy) - 0.5, y - 3 * Math.abs(dx)], [x + dx * len + wig * Math.abs(dy), y + dy * len + wig * Math.abs(dx) * 0.6], [x + 3 * Math.abs(dy) + 0.5, y + 3 * Math.abs(dx)]], i % 3 ? T(6) : T(2)), 1);
    });
    // 地の毛並み
    poly(quad(0, 0, 1, 1), T(9));
    const shift = f * 64 / 48;
    // 柔らかな光の波が斜めに流れる
    const glow = (x, y) => {
      const d = (((x + (y - Y0) * 0.9 - shift) % 64) + 64) % 64;
      return Math.max(0, Math.cos((d - 32) / 32 * Math.PI));
    };
    poly(quad(0, 0, 1, 1), (x, y) => (bay(x, y) < 10.5 - glow(x, y) * 5 ? K : W));
    for (const [x, y, r] of tufts) {
      const lit = glow(x, y);
      const bend = Math.round(Math.sin(ph * 2 + x * 0.09 + y * 0.05) * 0.8);
      const lean = (r < 0.5 ? -1 : 1);
      if (r < lit * 0.85) {
        line(x, y + 1, x + lean + bend, y - 2, W);
        dot(x + 1, y + 1, K);
      } else {
        line(x, y + 1, x + lean + bend, y - 2, K);
        if (r > 0.72) dot(x - 1, y, W);
      }
    }
    // 内側の飾り枠
    const band = (x, y) => (bay(x, y) < 3 - glow(x, y) * 3 ? K : W);
    for (const [u0, v0, u1, v1] of [[0.08, 0.1, 0.92, 0.23], [0.08, 0.77, 0.92, 0.9], [0.08, 0.23, 0.17, 0.77], [0.83, 0.23, 0.92, 0.77]]) {
      poly(quad(u0, v0, u1, v1), band);
    }
    for (const [u0, v0, u1, v1] of [[0.08, 0.1, 0.92, 0.9], [0.17, 0.23, 0.83, 0.77]]) {
      const q = quad(u0, v0, u1, v1);
      path(q.concat([q[0]]), K, 2);
    }
    for (let i = 0; i < 12; i++) {
      for (const v of [0.165, 0.835]) {
        const [x, y] = at(0.13 + i * 0.067, v);
        obj(() => { rect(x - 1, y, 3, 1, K); rect(x, y - 1, 1, 3, K); }, 0);
      }
    }
    // 中央の小さな葉の模様
    const leafAt = (cx, cy, dir) => {
      obj(() => poly([[cx, cy], [cx + 6 * dir, cy - 6], [cx + 14 * dir, cy - 5], [cx + 11 * dir, cy], [cx + 5 * dir, cy + 2]], W), 1);
      line(cx + dir * 2, cy - 1, cx + dir * 11, cy - 4, K);
    };
    leafAt(77, 85, -1);
    leafAt(79, 85, 1);
    line(78, 85, 78, 92, W, 2);
    for (const [x, y, k] of [[42, 62, 0], [112, 74, 16], [58, 104, 30], [128, 100, 40], [30, 34, 10], [128, 36, 26]]) spark(x, y, pulse(f, k, 18) * 4.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_carpet_green_mono;
}
]);
