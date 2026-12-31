window.pixelBatch("8721-mono",[
function(){
const ani_picasso_bug_mono = (() => {
  // 虹色の幾何学模様を背負うピカソ甲虫　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 黒の濃度 d(0..1) を網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // test が値を返す画素を塗り、外側に黒い輪郭を付ける。lw="in" は既存の面の内側のみ
  function area(x0, y0, x1, y1, test, lw) {
    const clip = lw === "in", w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const d = test(x, y);
      if (d === null) continue;
      idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
    }
    if (w > 0) {
      const r = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tv = (t, x, y, u) => (typeof t === "function" ? t(x, y, u) : t);
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function bounds(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, t, lw) {
    const b = bounds(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => (inside(p, x, y) ? tv(t, x, y) : null), lw);
  }
  function ell(cx, cy, rx, ry, t, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      return d <= 1.02 ? tv(t, x, y, Math.sqrt(d)) : null;
    }, lw);
  }
  // 太い折れ線の管。濃度関数には中心からの距離比 u も渡す
  function tube(p, r, t, lw) {
    const b = bounds(p, r + 1);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      let best = 1e9;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
        const ex = x - ax - dx * k, ey = y - ay - dy * k, d = ex * ex + ey * ey;
        if (d < best) best = d;
      }
      return best <= r * r + 0.3 ? tv(t, x, y, Math.sqrt(best) / r) : null;
    }, lw);
  }
  // 線。v は 1=黒 2=白
  function line(p, w, v) {
    const r = disc((w || 1) / 2 - 0.3);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if ((w || 1) <= 1) px(x, y, v);
        else if (w === 2) { px(x, y, v); px(x + 1, y, v); px(x, y + 1, v); px(x + 1, y + 1, v); }
        else for (const o of r) px(x + o[0], y + o[1], v);
      }
    }
  }
  function arcP(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, d, n) {
    const p = [], m = n || 18;
    for (let i = 0; i <= m; i++) {
      const t = i / m, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      p.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return p;
  }
  // 左上光源の球面陰影 (lo=明部の濃度, hi=影の濃度)
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (g[k]) { i.push(k); c.push(g[k]); }
    g = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + mx, y = ((i / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[i + o] = L.c[k];
    }
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) { px(x + a, y + b, 2); px(x + 2 * a, y + 2 * b, 1); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, Math.round((R || 6) * [0.35, 0.55, 0.75, 0.9, 1, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  const wave = (f, k, ph) => Math.sin(f / 48 * TAU * k + (ph || 0));

  const shellTone = ball(78, 87, 45, 50, 0.0, 0.66);
  const shell = bake(() => {
    ell(78, 87, 44, 49, shellTone, 3);
    // 幾何学模様
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      poly([[X(4), 58], [X(20), 49], [X(34), 60], [X(19), 68]], (x, y) => ((x + y) % 4 < 2 ? 0.95 : 0.1), 2);
      poly([[X(32), 100], [X(43), 92], [X(40), 111], [X(31), 118]], 0.93, 1);
      line([[X(3), 72], [X(10), 78], [X(3), 84]], 2, 1);
      line([[X(8), 116], [X(18), 124], [X(6), 131]], 2, 1);
      for (const [dx, dy, r] of [[20, 82, 10.5], [27, 107, 8], [12, 101, 7], [36, 76, 6]]) {
        const x = X(dx);
        ell(x, dy, r, r, 1, 0);
        ell(x, dy, r - 2.6, r - 2.6, 0, 0);
        ell(x, dy, r - 4.8, r - 4.8, (a, b) => (r > 9 ? ((a + b) % 2 ? 1 : 0.5) : 0.95), 0);
        if (r > 6.5) px(x - 1, dy - 1, 2);
        line(arcP(x, dy, r + 2, r + 2, 0.4, 2.2), 1, 1);
      }
    }
    line([[39, 68], [58, 71], [78, 66], [98, 71], [117, 68]], 3, 1);
    line([[41, 71], [58, 74], [78, 70], [98, 74], [115, 71]], 1, 2);
    line([[78, 66], [78, 135]], 3, 1);
    line([[80, 70], [80, 132]], 1, 2);
    line(arcP(78, 87, 38, 43, 3.5, 4.4), 3, 2);
  });
  function scene(f) {
    // 脚
    let i = 0;
    for (const [sx, sy, kx, ky, ex, ey] of [[44, 66, 26, 56, 20, 41], [37, 89, 21, 88, 16, 103], [44, 112, 30, 122, 27, 138]]) {
      for (const s of [1, -1]) {
        const d = 2.6 * wave(f, 3, i * 2.1 + (s > 0 ? 0 : Math.PI));
        const M = x => (s > 0 ? x : 156 - x);
        tube([[M(sx), sy], [M(kx), ky + d * 0.4], [M(ex), ey + d]], 4, (x, y, u) => (u > 0.5 ? 0.98 : 0.6), 2);
        ell(M(kx), ky + d * 0.4, 3.5, 3.5, 0.3, 1);
        line([[M(ex), ey + d], [M(ex - 4), ey + d + (ey > 90 ? 2 : -3)]], 3, 1);
      }
      i++;
    }
    // 頭と触角
    const tw = 3 * wave(f, 2);
    for (const s of [-1, 1]) {
      const p = bez([78 + s * 12, 30], [78 + s * 16, 16], [78 + s * 28, 14], [78 + s * 37, 20 + tw * s]);
      tube(p, 2, 0.95, 1.5);
      ell(78 + s * 38, 20 + tw * s, 5, 4, ball(78 + s * 38, 20 + tw * s, 5, 4, 0.1, 0.9), 2);
    }
    ell(78, 40, 22, 15, ball(78, 40, 22, 15, 0.45, 1), 3);
    line(arcP(78, 41, 15, 9, 3.6, 4.5), 2, 2);
    for (const s of [-1, 1]) {
      ell(78 + s * 15, 37, 7, 8, ball(78 + s * 15, 37, 7, 8, 0.6, 1), 2);
      ell(78 + s * 15 - 2, 34, 2, 2.4, 0, 0);
    }
    put(shell);
    // 背を渡る光の帯
    const u = f / 36;
    if (u < 1) {
      const c = 70 + u * 120;
      for (let y = 40; y < 136; y++) for (let x = 36; x < 122; x++) {
        const d = x + y * 0.7 - c - 20;
        if (d < -7 || d > 7) continue;
        const ex = (x - 78) / 42, ey = (y - 87) / 47;
        if (ex * ex + ey * ey > 0.94) continue;
        const k = y * S + x;
        if (Math.abs(d) < 2.5 || (d > 4 && d < 6)) g[k] = g[k] === 1 ? ink(0.5, x, y) : 2;
        else if (BM[(y & 3) * 4 + (x & 3)] < 5) g[k] = 2;
      }
    }
    twinkle(f, 10, 55, 58, 8);
    twinkle(f, 28, 103, 74, 7);
    twinkle(f, 42, 66, 118, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_picasso_bug_mono;
},
function(){
const food_mexican_elote_corn_mono = (() => {
  // チーズと赤い香辛料を塗った串刺し焼き玉蜀黍　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃度 d(0..1) を網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // test が値を返す画素を塗り、外側に黒い輪郭を付ける。lw="in" は既存の面の内側のみ
  function area(x0, y0, x1, y1, test, lw) {
    const clip = lw === "in", w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const d = test(x, y);
      if (d === null) continue;
      idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
    }
    if (w > 0) {
      const r = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tv = (t, x, y, u) => (typeof t === "function" ? t(x, y, u) : t);
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function bounds(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, t, lw) {
    const b = bounds(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => (inside(p, x, y) ? tv(t, x, y) : null), lw);
  }
  // 太い折れ線の管。濃度関数には中心からの距離比 u も渡す
  function tube(p, r, t, lw) {
    const b = bounds(p, r + 1);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      let best = 1e9;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
        const ex = x - ax - dx * k, ey = y - ay - dy * k, d = ex * ex + ey * ey;
        if (d < best) best = d;
      }
      return best <= r * r + 0.3 ? tv(t, x, y, Math.sqrt(best) / r) : null;
    }, lw);
  }
  // 線。v は 1=黒 2=白
  function line(p, w, v) {
    const r = disc((w || 1) / 2 - 0.3);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if ((w || 1) <= 1) px(x, y, v);
        else if (w === 2) { px(x, y, v); px(x + 1, y, v); px(x, y + 1, v); px(x + 1, y + 1, v); }
        else for (const o of r) px(x + o[0], y + o[1], v);
      }
    }
  }
  function arcP(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影 (lo=明部の濃度, hi=影の濃度)
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (g[k]) { i.push(k); c.push(g[k]); }
    g = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + mx, y = ((i / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[i + o] = L.c[k];
    }
  }
  // 黒ふち付きの白い粒（湯気・泡・しずく） [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const X = Math.round(q[0]), Y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) px(X + o[0], Y + o[1], pass ? 2 : 1);
    }
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) { px(x + a, y + b, 2); px(x + 2 * a, y + 2 * b, 1); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, Math.round((R || 6) * [0.35, 0.55, 0.75, 0.9, 1, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  const C = [86, 66], Ux = 0.64, Uy = -0.768;
  const P = (s, o) => [C[0] + Ux * s - Uy * o, C[1] + Uy * s + Ux * o];
  const half = s => 24 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(s + 4) / 56, 2.4))) * (s > 10 ? 1 - (s - 10) / 130 : 1);
  const corn = bake(() => {
    // 串
    tube([P(-48, 0), P(-86, 0)], 4.5, (x, y, u) => (u > 0.4 ? 0.55 : 0.08), 2);
    // 皮の葉
    for (const [o, w, len] of [[20, 9, 34], [-21, 8, 28], [4, 7, 40]]) {
      const leaf = [P(-46, 0), P(-45, o * 0.9 + w), P(-58 + (len > 34 ? -6 : 0), o + (o > 0 ? 12 : -9)), P(-40, o * 1.2), P(-52 + len, o * 0.95)];
      poly(leaf, lin(leaf[0][0], leaf[0][1], leaf[2][0], leaf[2][1], 0.15, 0.75), 2);
      line([P(-46, o * 0.3), P(-56, o + (o > 0 ? 9 : -7))], 1, 1);
    }
    const top = [], bot = [];
    for (let s = -50; s <= 52; s += 3) { top.push(P(s, half(s))); bot.push(P(s, -half(s))); }
    poly(top.concat(bot.reverse()), (x, y) => {
      const s = (x - C[0]) * Ux + (y - C[1]) * Uy, o = -(x - C[0]) * Uy + (y - C[1]) * Ux;
      const h = half(s) || 1, v = Math.asin(Math.max(-1, Math.min(1, o / h))) * 3.3;
      const col = Math.floor(v + 20), a = v + 20 - col;
      const b = (((s + (col % 2) * 4) / 8) % 1 + 1) % 1;
      if (a < 0.2 || b < 0.17) return 0.97;
      const n = hash(col, Math.floor((s + (col % 2) * 4) / 8));
      const shade = Math.max(0, o / h) * 0.5 + Math.pow(Math.abs(o / h), 3) * 0.2;
      if (n > 0.85) return 0.55 + shade * 0.4;
      if (a < 0.65 && b > 0.45) return 0;
      return 0.09 + shade;
    }, 3);
    // 白いクリーム
    const drip = [];
    for (let i = 0; i <= 6; i++) drip.push(P(-32 + i * 13, (i % 2 ? 1 : -1) * half(-32 + i * 13) * 0.66));
    tube(drip, 2, 0, 1.5);

    // 粉チーズとチリ粉
    for (let i = 0; i < 15; i++) {
      const s = -36 + hash(i, 1) * 78, o = (hash(i, 2) - 0.5) * 1.6 * half(s);
      const q = P(s, o);
      if (i % 3 === 0) { line([[q[0], q[1]], [q[0] + 1, q[1]]], 3, 1); px(q[0], q[1], 2); }
      else if (i % 3 === 1) { line([[q[0], q[1]], [q[0] + 1, q[1] + 1]], 2, 1); }
      else beads([[q[0], q[1], 1]], 1);
    }
  });
  const lime = bake(() => {
    const cx = 108, cy = 108;
    poly(arcP(cx, cy, 34, 33, 0, Math.PI, 20), ball(cx, cy, 36, 36, 0.35, 0.95), 3);
    poly(arcP(cx, cy, 29, 27, 0, Math.PI, 18), 0.02, 1);
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI / 5 + 0.07, b = (k + 1) * Math.PI / 5 - 0.07;
      poly([[cx + Math.cos((a + b) / 2) * 6, cy + 3], [cx + Math.cos(a) * 25, cy + 2 + Math.sin(a) * 22], [cx + Math.cos((a + b) / 2) * 26, cy + 2 + Math.sin((a + b) / 2) * 24], [cx + Math.cos(b) * 25, cy + 2 + Math.sin(b) * 22]],
        (x, y) => (hash(x, y >> 1) > 0.72 ? 0.85 : 0.22), 1);
    }
  });
  function scene(f) {
    // 湯気
    for (let k = 0; k < 3; k++) {
      const bx = [34, 56, 126][k], by = [68, 42, 70][k];
      const list = [];
      for (let j = 0; j < 22; j++) {
        if (((j - f / 2 + k * 5 + 48) % 12) >= 8) continue;
        list.push([bx + Math.sin(j * 0.34 - f / 48 * TAU * 2 + k) * 3.5, by - j * 1.6, j > 17 ? 0.6 : 1.4]);
      }
      beads(list, 1.2);
    }
    put(corn);
    put(lime);
    twinkle(f, 8, P(20, -10)[0], P(20, -10)[1], 7);
    twinkle(f, 26, 118, 118, 7);
    twinkle(f, 38, P(-22, 8)[0], P(-22, 8)[1], 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_mexican_elote_corn_mono;
},
function(){
const tool_hat_block_wooden_mono = (() => {
  // 優雅な丸頭を形作る帽子職人の木製ハット型　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 黒の濃度 d(0..1) を網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // test が値を返す画素を塗り、外側に黒い輪郭を付ける。lw="in" は既存の面の内側のみ
  function area(x0, y0, x1, y1, test, lw) {
    const clip = lw === "in", w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const d = test(x, y);
      if (d === null) continue;
      idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
    }
    if (w > 0) {
      const r = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tv = (t, x, y, u) => (typeof t === "function" ? t(x, y, u) : t);
  function bounds(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, t, lw) {
    const b = bounds(p, 0);
    let row = null, cuts = [];
    area(b[0], b[1], b[2], b[3], (x, y) => {
      if (y !== row) {
        row = y; cuts = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) cuts.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let hit = false;
      for (const c of cuts) if (x < c) hit = !hit;
      return hit ? tv(t, x, y) : null;
    }, lw);
  }
  function ell(cx, cy, rx, ry, t, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      return d <= 1.02 ? tv(t, x, y, Math.sqrt(d)) : null;
    }, lw);
  }
  // 線。v は 1=黒 2=白
  function line(p, w, v) {
    const r = disc((w || 1) / 2 - 0.3);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if ((w || 1) <= 1) px(x, y, v);
        else if (w === 2) { px(x, y, v); px(x + 1, y, v); px(x, y + 1, v); px(x + 1, y + 1, v); }
        else for (const o of r) px(x + o[0], y + o[1], v);
      }
    }
  }
  function arcP(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影 (lo=明部の濃度, hi=影の濃度)
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return hi - (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.2));
    };
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (g[k]) { i.push(k); c.push(g[k]); }
    g = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + mx, y = ((i / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[i + o] = L.c[k];
    }
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) { px(x + a, y + b, 2); px(x + 2 * a, y + 2 * b, 1); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, Math.round((R || 6) * [0.35, 0.55, 0.75, 0.9, 1, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  const wave = (f, k, ph) => Math.sin(f / 48 * TAU * k + (ph || 0));

  const halfW = y => (y < 76 ? 52 * Math.sqrt(Math.max(0, 1 - Math.pow((76 - y) / 60, 2.2))) : 52 + (y - 76) * 0.09);
  const stand = bake(() => {
    ell(78, 135, 38, 8, ball(78, 133, 40, 10, 0.3, 0.9), 3);
    poly([[68, 116], [88, 116], [92, 133], [64, 133]], cyl(64, 92, 0.2, 0.9), 2);
    ell(78, 126, 16, 3, 0.4, 1);
  });
  const dome = [];
  for (let y = 16; y <= 116; y += 4) dome.push([78 - halfW(y), y]);
  for (let y = 116; y >= 16; y -= 4) dome.push([78 + halfW(y), y]);
  const wood = bake(() => {
    const light = cyl(24, 132, 0, 0.6), top = ball(78, 70, 58, 58, 0, 0.4);
    poly(dome, (x, y) => clamp(light(x) * 0.65 + top(x, y) * 0.5), 3);
  });
  function scene(f) {
    put(stand);
    put(wood);
    // 回転する木目
    const rot = 0.34 * wave(f, 1);
    for (let y = 19; y < 115; y++) {
      const h = halfW(y) - 2;
      if (h < 4) continue;
      for (let x = Math.ceil(78 - h); x <= 78 + h; x++) {
        const lon = Math.asin((x - 78) / h) + rot;
        const v = y * 0.115 + Math.sin(lon * 2.3) * 2.1 + Math.sin(lon * 5.1 + y * 0.05) * 0.55;
        const knot = Math.hypot((lon - 0.5) * 30, (y - 52) * 0.75);
        const t = knot < 9 ? (knot % 3.2 < 1) : (((v % 1.45) + 1.45) % 1.45 < 0.13);
        if (t) g[y * S + x] = 1;
        else if (knot >= 9 && ((v % 1.45) + 1.45) % 1.45 < 0.26 && x < 100) g[y * S + x] = 2;
      }
    }
    // 艶
    line(arcP(78, 72, 40, 46, 3.45, 4.35), 5, 2);
    line(arcP(78, 72, 40, 46, 4.5, 4.68), 4, 2);
    line(arcP(78, 72, 32, 37, 3.4, 3.8), 2, 2);
    // 赤い採寸リボン
    const band = [], under = [];
    for (let x = 23; x <= 133; x += 5) {
      const d = 6 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 78) / 57, 2)));
      band.push([x, 90 + d]); under.push([x, 108 + d]);
    }
    poly(band.concat(under.reverse()), cyl(20, 136, 0.45, 0.98), 3);
    line(band.map(q => [q[0], q[1] + 3]), 1, 2);
    for (let i = -14; i <= 14; i++) {
      const a = i * 0.2 + rot;
      if (Math.abs(a) > 1.45) continue;
      const x = 78 + Math.sin(a) * 54, d = 6 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 78) / 57, 2)));
      line([[x, 95 + d], [x, (i % 5 === 0 ? 103 : 99) + d]], 2, 2);
    }
    const kx = 78 + Math.sin(rot + 0.75) * 54, s = 2.5 * wave(f, 2);
    poly([[kx - 3, 102], [kx + 5, 102], [kx + 11 + s, 128], [kx + 4 + s, 125], [kx + s, 130]], 0.7, 2);
    line([[kx + 1, 106], [kx + 5 + s, 123]], 1, 2);
    ell(kx + 1, 102, 6.5, 5, ball(kx + 1, 102, 7, 6, 0.3, 0.9), 2);
    twinkle(f, 6, 50, 44, 8);
    twinkle(f, 30, 99, 30, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_hat_block_wooden_mono;
},
function(){
const bld_japanese_tea_roasting_shop_mono = (() => {
  // 軒先で焙じ茶を煎る香り豊かな木造のお茶屋　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃度 d(0..1) を網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // test が値を返す画素を塗り、外側に黒い輪郭を付ける。lw="in" は既存の面の内側のみ
  function area(x0, y0, x1, y1, test, lw) {
    const clip = lw === "in", w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const d = test(x, y);
      if (d === null) continue;
      idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
    }
    if (w > 0) {
      const r = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tv = (t, x, y, u) => (typeof t === "function" ? t(x, y, u) : t);
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function bounds(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, t, lw) {
    const b = bounds(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => (inside(p, x, y) ? tv(t, x, y) : null), lw);
  }
  function ell(cx, cy, rx, ry, t, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      return d <= 1.02 ? tv(t, x, y, Math.sqrt(d)) : null;
    }, lw);
  }
  // 太い折れ線の管。濃度関数には中心からの距離比 u も渡す
  function tube(p, r, t, lw) {
    const b = bounds(p, r + 1);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      let best = 1e9;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
        const ex = x - ax - dx * k, ey = y - ay - dy * k, d = ex * ex + ey * ey;
        if (d < best) best = d;
      }
      return best <= r * r + 0.3 ? tv(t, x, y, Math.sqrt(best) / r) : null;
    }, lw);
  }
  // 線。v は 1=黒 2=白
  function line(p, w, v) {
    const r = disc((w || 1) / 2 - 0.3);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if ((w || 1) <= 1) px(x, y, v);
        else if (w === 2) { px(x, y, v); px(x + 1, y, v); px(x, y + 1, v); px(x + 1, y + 1, v); }
        else for (const o of r) px(x + o[0], y + o[1], v);
      }
    }
  }
  function arcP(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || 20;
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の球面陰影 (lo=明部の濃度, hi=影の濃度)
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return hi - (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.2));
    };
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (g[k]) { i.push(k); c.push(g[k]); }
    g = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + mx, y = ((i / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[i + o] = L.c[k];
    }
  }
  // 黒ふち付きの白い粒（湯気・泡・しずく） [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const X = Math.round(q[0]), Y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) px(X + o[0], Y + o[1], pass ? 2 : 1);
    }
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) { px(x + a, y + b, 2); px(x + 2 * a, y + 2 * b, 1); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, Math.round((R || 6) * [0.35, 0.55, 0.75, 0.9, 1, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }
  const wave = (f, k, ph) => Math.sin(f / 48 * TAU * k + (ph || 0));

  function roof(y0, y1, a, b) {
    poly([[78 - a, y0], [78 + a, y0], [78 + b, y1], [78 - b, y1]], 0.8, 3);
    for (let y = y0 + 4; y < y1 - 1; y += 6) {
      const w = a + (b - a) * (y - y0) / (y1 - y0);
      for (let x = 78 - w + 5; x < 78 + w - 5; x += 8) line(arcP(x + ((y - y0) / 6 % 2) * 4, y - 1, 3.5, 3, 0.2, 2.9, 6), 1, 2);
    }
    tube([[78 - b, y1], [78 + b, y1]], 2.5, 0.15, 2);
    for (let x = 78 - b + 3; x < 78 + b; x += 7) ell(x, y1 + 1, 2, 2, 0, 1);
  }
  const house = bake(() => {
    // 二階
    poly([[36, 34], [118, 34], [118, 58], [36, 58]], 0.08, 3);
    for (let x = 41; x < 116; x += 6) line([[x, 37], [x, 55]], 2, 1);
    line([[37, 45], [117, 45]], 2, 1);
    roof(16, 34, 38, 54);
    tube([[40, 14], [116, 14]], 3.5, (x, y) => (y < 14 ? 0.15 : 0.85), 2);
    for (const x of [38, 118]) ell(x, 13, 4, 5, ball(x, 13, 4, 5, 0.2, 0.9), 2);
    // 一階と格子戸
    poly([[22, 70], [134, 70], [134, 132], [22, 132]], 0.3, 3);
    poly([[26, 74], [92, 74], [92, 130], [26, 130]], 0.9, 2);
    for (let x = 31; x < 90; x += 7) { line([[x, 76], [x, 128]], 2, 2); }
    line([[28, 108], [90, 108]], 2, 2); line([[59, 76], [59, 128]], 4, 1);
    for (const y of [86, 120]) line([[96, y], [130, y]], 1, 1);
    roof(56, 70, 52, 66);
    // 土台の石
    poly([[16, 132], [140, 132], [142, 142], [14, 142]], (x, y) => (hash(x >> 3, y >> 3) > 0.5 ? 0.45 : 0.2), 2);
    for (let x = 24; x < 138; x += 17) line([[x, 133], [x + 2, 141]], 1, 1);
  });
  const roaster = bake(() => {
    // 火鉢と焙煎かご
    poly([[94, 117], [134, 117], [129, 141], [99, 141]], cyl(92, 136, 0.15, 0.95), 3);
    poly([[106, 127], [122, 127], [120, 136], [108, 136]], 1, 1);
    for (let x = 109; x < 121; x += 4) line([[x, 134], [x + 1, 130], [x, 128]], 2, 2);
    ell(114, 115, 24, 9, (x, y) => (((x + y * 2) % 7 < 2 || (x - y * 2 + 700) % 7 < 2) ? 0.85 : 0.12), 3);
    ell(114, 112, 17, 5, (x, y) => (hash(x, y) > 0.5 ? 0.95 : 0.35), 1);
    line(arcP(114, 115, 24, 9, 0, Math.PI), 3, 1);
  });
  function scene(f) {
    put(house);
    // そよぐ緑の暖簾
    line([[24, 75], [94, 75]], 4, 1);
    for (let k = 0; k < 3; k++) {
      const x = 27 + k * 22, s = 3.2 * wave(f, 2, -k * 1.1);
      poly([[x, 76], [x + 20, 76], [x + 20 + s, 101], [x + 10 + s * 0.9, 100 + s * 0.4], [x + s, 101]], (a, b) => (((a - x) % 20) < 4 ? 0.55 : 0.82), 2);
      const lx = x + 10 + s * 0.45, ly = 87;
      if (k === 1) {
        ell(lx, ly, 8, 8, 0, 1);
        ell(lx, ly, 6, 3, 0.9, 0, -0.7);
        line([[lx - 4, ly + 4], [lx + 4, ly - 4]], 1, 2);
      } else {
        line([[lx - 4, ly + 4], [lx + 4, ly - 4]], 2, 2);
        ell(lx - 2, ly - 2, 3.5, 1.8, 0, 0, 0.7); ell(lx + 3, ly + 2, 3.5, 1.8, 0, 0, 0.7);
      }
    }
    put(roaster);
    // 焙じ茶の煙
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const x = 114 + Math.sin(u * 6 + i) * 5 + u * 14, y = 105 - u * 70;
      const r = u < 0.65 ? 2 + u * 7 : 6.5 - (u - 0.65) * 16;
      if (r > 1) beads([[x, y, r], [x + r * 0.8, y + r * 0.4, r * 0.6], [x - r * 0.7, y + r * 0.5, r * 0.5]], 1.3);
    }
    twinkle(f, 14, 40, 24, 6);
    twinkle(f, 34, 104, 114, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_japanese_tea_roasting_shop_mono;
},
function(){
const eq_brass_compass_greaves_mono = (() => {
  // 膝に羅針盤が輝く冒険航海士の革すね当て　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃度 d(0..1) を網点にする
  const ink = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);

  function px(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // test が値を返す画素を塗り、外側に黒い輪郭を付ける。lw="in" は既存の面の内側のみ
  function area(x0, y0, x1, y1, test, lw) {
    const clip = lw === "in", w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (clip && !g[i]) continue;
      const d = test(x, y);
      if (d === null) continue;
      idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
    }
    if (w > 0) {
      const r = disc(w);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  const tv = (t, x, y, u) => (typeof t === "function" ? t(x, y, u) : t);
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function bounds(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, t, lw) {
    const b = bounds(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => (inside(p, x, y) ? tv(t, x, y) : null), lw);
  }
  function ell(cx, cy, rx, ry, t, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      return d <= 1.02 ? tv(t, x, y, Math.sqrt(d)) : null;
    }, lw);
  }
  // 線。v は 1=黒 2=白
  function line(p, w, v) {
    const r = disc((w || 1) / 2 - 0.3);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if ((w || 1) <= 1) px(x, y, v);
        else if (w === 2) { px(x, y, v); px(x + 1, y, v); px(x, y + 1, v); px(x + 1, y + 1, v); }
        else for (const o of r) px(x + o[0], y + o[1], v);
      }
    }
  }
  // 左上光源の球面陰影 (lo=明部の濃度, hi=影の濃度)
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return hi - (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.2));
    };
  }
  function lin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function bake(fn) {
    const prev = g;
    g = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (g[k]) { i.push(k); c.push(g[k]); }
    g = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + mx, y = ((i / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[i + o] = L.c[k];
    }
  }
  function spark(x, y, r) {
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) { px(x + a, y + b, 2); px(x + 2 * a, y + 2 * b, 1); }
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, Math.round((R || 6) * [0.35, 0.55, 0.75, 0.9, 1, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.35][t]));
  }

  function greave(cx) {
    const shin = [[cx - 27, 48], [cx + 27, 48], [cx + 24, 74], [cx + 18, 106], [cx + 17, 128], [cx + 22, 137], [cx + 17, 142], [cx - 17, 142], [cx - 22, 137], [cx - 17, 128], [cx - 18, 106], [cx - 24, 74]];
    const lth = cyl(cx - 28, cx + 28, 0.55, 0.98);
    poly(shin, (x, y) => clamp(lth(x) + (hash(x, y) > 0.88 ? 0.3 : 0)), 3);
    // 真鍮板
    poly([[cx - 11, 70], [cx + 11, 70], [cx + 8, 130], [cx, 137], [cx - 8, 130]], cyl(cx - 13, cx + 13, 0, 0.62), 2);
    line([[cx, 76], [cx, 130]], 1, 1);
    for (let y = 77; y < 128; y += 8) { px(cx - 6, y, 1); px(cx + 6, y, 1); px(cx - 6, y + 1, 1); px(cx + 6, y + 1, 1); }
    // 革帯と尾錠
    for (const [y, w] of [[85, 23], [113, 19]]) {
      poly([[cx - w, y - 4], [cx + w, y - 4], [cx + w, y + 5], [cx - w, y + 5]], lin(cx - w, y, cx + w, y, 0.55, 0.92), 2);
      line([[cx - w + 2, y - 2], [cx + w - 2, y - 2]], 1, 2);
      poly([[cx + 6, y - 6], [cx + 18, y - 6], [cx + 18, y + 7], [cx + 6, y + 7]], 0.1, 2);
      poly([[cx + 9, y - 3], [cx + 15, y - 3], [cx + 15, y + 4], [cx + 9, y + 4]], 0.9, 1);
      line([[cx + 9, y], [cx + 14, y]], 2, 2);
    }
    for (const x of [cx - 13, cx + 13]) ell(x, 133, 2.5, 2.5, 0, 1);
    line(shin.slice(8).concat([shin[0]]).map(q => [q[0] + 3, q[1]]), 1, 2);
    // 膝当てと羅針盤
    ell(cx, 43, 31, 31, ball(cx, 43, 31, 31, 0, 0.78), 3);
    for (let k = 0; k < 12; k++) {
      const a = TAU * k / 12;
      ell(cx + Math.cos(a) * 27, 43 + Math.sin(a) * 27, 1.5, 1.5, 1, 0);
    }
    ell(cx, 43, 23, 23, (x, y, u) => (u > 0.88 ? 0.7 : 0), 2);
    for (let k = 0; k < 16; k++) {
      const a = TAU * k / 16, r = k % 4 === 0 ? 13 : 17;
      line([[cx + Math.cos(a) * r, 43 + Math.sin(a) * r], [cx + Math.cos(a) * 19, 43 + Math.sin(a) * 19]], k % 4 === 0 ? 2 : 1, 1);
    }
    // 北を示す N
    line([[cx - 2, 29], [cx - 2, 24], [cx + 2, 29], [cx + 2, 24]], 1, 1);
  }
  const pair = bake(() => { greave(43); greave(113); });
  function scene(f) {
    put(pair);
    const t = clamp(f / 30);
    const spin = (1 - Math.pow(1 - t, 3)) * TAU;
    const wob = f >= 30 ? Math.sin((f - 30) * 0.9) * 0.3 * Math.exp(-(f - 30) / 6) : 0;
    for (const cx of [43, 113]) {
      const a = -Math.PI / 2 + spin + wob, c = Math.cos(a), s = Math.sin(a);
      // 北側は濃く、南側は白い針
      poly([[cx + c * 17, 43 + s * 17], [cx - s * 5, 43 + c * 5], [cx + s * 5, 43 - c * 5]], 0.96, 1.5);
      poly([[cx - c * 15, 43 - s * 15], [cx - s * 5, 43 + c * 5], [cx + s * 5, 43 - c * 5]], 0.12, 1.5);
      line([[cx, 43], [cx + c * 12, 43 + s * 12]], 1, 2);
      ell(cx, 43, 3.5, 3.5, ball(cx, 43, 3.5, 3.5, 0, 0.8), 1.5);
    }
    twinkle(f, 30, 43, 24, 6);
    twinkle(f, 34, 113, 24, 6);
    twinkle(f, 12, 26, 30, 7);
    twinkle(f, 20, 116, 98, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eq_brass_compass_greaves_mono;
},
function(){
const nat_sea_palm_kelp_mono = (() => {
  // 波しぶきに耐えて立つヤシ形の海藻ウミヤシ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  // 葉房の一本。先端ほど細く垂れ下がる
  function frond(cx, cy, dx, up, drop, sway, tone) {
    const p = curve([cx, cy], [cx + dx * 0.62 + sway * 0.4, cy - up], [cx + dx + sway, cy + drop], 7);
    for (let i = 1; i < p.length; i++) {
      const u = i / p.length;
      cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 4.4 - u * 3, 4.2 - u * 3, tone, 1);
    }
    for (let i = 2; i < 6; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 0.05, 1);
  }
  function crown(x, y, k, f, ph) {
    const s = i => wave(f, 48, ph - i * 0.45) * 5 * k;
    const big = k > 0.8;
    frond(x, y, -20 * k, 22 * k, 2 * k, s(0), [0.05, 0.45]);
    frond(x, y, 21 * k, 22 * k, 4 * k, s(1), [0.05, 0.45]);
    if (big) frond(x, y, -4 * k, 30 * k, -12 * k, s(2), [0.1, 0.5]);
    frond(x, y, -44 * k, 17 * k, 30 * k, s(1.5), [0.2, 0.95]);
    frond(x, y, 44 * k, 17 * k, 32 * k, s(2.5), [0.15, 0.85]);
    frond(x, y, 15 * k, 33 * k, -8 * k, s(1), [0.3, 1]);
    frond(x, y, -30 * k, 28 * k, 40 * k, s(3), [0.3, 1]);
    frond(x, y, 31 * k, 28 * k, 42 * k, s(3.5), [0.2, 0.9]);
    if (big) frond(x, y, -13 * k, 14 * k, 36 * k, s(2), [0.35, 1.05]);
    if (big) frond(x, y, 15 * k, 14 * k, 33 * k, s(3), [0.25, 0.9]);
    ell(x, y, 6 * k, 5 * k, [0.15, 0.95], 1);
  }
  function stipe(bx, by, tx, ty, r) {
    const p = curve([bx, by], [bx - 2, (by + ty) / 2], [tx, ty], 10);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r - 0.3, [0.05, 0.9], i === 1 ? 2 : 1);
    for (let i = 2; i < p.length - 1; i += 2) seg(p[i][0] - r + 1, p[i][1], p[i][0] + r - 1, p[i][1] + 2, 0.02, 1);
  }
  function rock() {
    poly([[14, 141], [20, 126], [34, 119], [50, 122], [66, 111], [92, 112], [104, 119], [122, 116], [136, 128], [142, 141]], [0.02, 0.62], 2);
    poly([[22, 126], [34, 121], [46, 124], [33, 130]], [0.55, 0.9], 0);
    poly([[68, 113], [89, 114], [97, 120], [76, 122]], [0.55, 0.95], 0);
    poly([[108, 120], [121, 118], [132, 127], [117, 126]], [0.4, 0.8], 0);
    path([[50, 123], [58, 130], [55, 138]], 0, 2);
    path([[98, 120], [96, 129], [103, 137]], 0, 2);
    path([[24, 133], [32, 135]], 0, 1);
    for (let i = 0; i < 60; i++) {
      const x = 18 + hash(i, 3) * 120, y = 124 + hash(i, 7) * 14;
      if (g[Math.round(y) * S + Math.round(x)]) dot(x, y, i % 3 ? 1 : 2);
    }
    for (const [x, y] of [[62, 112], [70, 112], [85, 112]]) ell(x, y, 6, 3, [0.3, 0.9], 1);
    for (const [x, y] of [[39, 131], [44, 134], [121, 131], [115, 135]]) { ell(x, y, 3, 2.5, 1, 1); dot(x, y, 1); }
  }
  function sea(f) {
    const top = x => 136 + wave(x * 0.55 - f, 12) * 3;
    shape(9, 132, 147, 147, (x, y) => (x >= 9 && x <= 147 && y >= top(x) ? 0.5 : -1), (x, y) => {
      if (y - top(x) < 2.5) return 1;
      return y % 4 < 2 && (x + f * 2 + (y >> 2) * 7) % 16 < 8 ? 1 : 0.12;
    }, 2);
  }
  function splash(f, x, y, dir, ph) {
    const a = (f + ph) % 24;
    if (a > 15) return;
    const u = a / 15;
    for (let i = 0; i < 3; i++) {
      const X = x + dir * u * (6 + i * 5), Y = y - Math.sin(u * Math.PI) * (16 - i * 4);
      ell(X, Y, 2.6 - i * 0.5 - u, 3 - i * 0.5 - u, 1, 1);
    }
  }
  Z = 0.94;
  function scene(f) {
    const sway = wave(f, 48) * 5;
    stipe(50, 116, 38 + sway * 0.6, 79, 3.4);
    crown(38 + sway * 0.6, 79, 0.56, f, 1.3);
    stipe(80, 115, 82 + sway, 45, 6);
    crown(82 + sway, 45, 1, f, 0);
    bake("rock", rock);
    sea(f);
    splash(f, 24, 131, -1, 0);
    splash(f, 130, 130, 1, 11);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_sea_palm_kelp_mono;
},
function(){
const mon_teru_teru_cloud_imp_mono = (() => {
  // 雨粒の尾を引いて宙を泳ぐ白い照る照る精　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  function drop(x, y, r) {
    poly([[x, y - r * 2.4], [x + r * 0.9, y - r * 0.4], [x - r * 0.9, y - r * 0.4]], 0.5, 1);
    ell(x, y, r, r, [0.25, 0.8], 1);
    dot(x - 1, y - 1, 2);
  }
  Z = 0.92;
  function scene(f) {
    const b = Math.round(wave(f, 48) * 4);
    const hem = f * Math.PI / 12;
    for (let i = 0; i < 5; i++) {
      const a = (f + i * 9.6) % 48;
      drop(52 - a * 0.65 - (i % 2) * 6, 112 + b + a * 0.62, 4.4 - a * 0.045);
    }
    // 吊り紐
    path(curve([72, 22 + b], [60, 3 + b], [75, 11 + b], 10), 1, 2, 1);
    path(curve([75, 11 + b], [92, 3 + b], [80, 22 + b], 10), 1, 2, 1);
    // ちいさな手
    const arm = wave(f, 24) * 5;
    cap(50, 94 + b, 31, 88 + b - arm, 8, 5.5, [0.5, 1.15]);
    cap(102, 94 + b, 121, 88 + b - arm, 8, 5.5, [0.4, 1.05]);
    // 布の胴
    const p = [[58, 76 + b], [94, 76 + b]];
    for (let i = 0; i <= 8; i++) {
      const x = 119 - i * 10.8;
      p.push([x + Math.sin(hem + i) * 2.5, (i % 2 ? 116 : 128) + b + Math.sin(hem + i * 1.4) * 3 - Math.abs(i - 4) * 1.8]);
    }
    poly(p, (x, y) => {
      const t = (x - 30) / 92;
      const fold = Math.max(0, Math.sin((x - 76) / (6 + (y - 76) * 0.11)));
      return 1.3 - t * 0.55 - fold * fold * 0.42 * clamp((y - 88 - b) / 22);
    }, 2);
    path(curve([64, 94 + b], [54, 106 + b], [53, 118 + b]), 0, 1);
    path(curve([80, 99 + b], [83, 110 + b], [80, 122 + b]), 0, 1);
    path(curve([95, 96 + b], [103, 105 + b], [106, 115 + b]), 0, 1);
    // 頭
    ell(76, 49 + b, 33, 31, (x, y, l) => 0.42 + l * 0.85, 2);
    // 雨雲の襟
    const puffs = [[49, 79, 10], [103, 79, 10], [62, 83, 12], [90, 83, 12], [76, 85, 13]];
    for (const [x, y, r] of puffs) ell(x, y + b, r, r * 0.82, [0.02, 0.72], 2);
    for (const [x, y] of [[46, 74], [58, 76], [72, 77], [86, 76], [99, 74]]) seg(x, y + b, x + 4, y - 1 + b, 1, 2);
    // 顔
    const blink = f >= 32 && f < 36;
    for (const x of [63, 89]) {
      if (blink) path([[x - 5, 49 + b], [x, 52 + b], [x + 5, 49 + b]], 0, 3);
      else {
        ell(x, 48 + b, 4.6, 6.4, 0, 0);
        ell(x - 1.4, 45.5 + b, 2, 2.4, 1, 0);
        dot(x + 2, 51 + b, 2);
      }
    }
    for (const x of [54, 98]) for (let i = -1; i <= 1; i++) seg(x + i * 4 + 1, 56 + b, x + i * 4 - 1, 61 + b, 0, 1);
    poly([[68, 57 + b], [84, 57 + b], [82, 63 + b], [79, 66 + b], [73, 66 + b], [70, 63 + b]], 0, 1);
    ell(76, 64 + b, 4.5, 2.4, 0.55, 0);
    path([[65, 55 + b], [68, 58 + b], [76, 57 + b], [84, 58 + b], [87, 55 + b]], 0, 2);
    path(curve([52, 39 + b], [55, 28 + b], [67, 23 + b]), 1, 3);
    // 弾ける太陽星粒
    const a = (f + 12) % 48;
    if (a < 34) {
      const sx = 108 + a * 0.6, sy = 56 - a * 1.1;
      const r = a < 4 ? 5 : a < 28 ? 8 : 5;
      for (let i = 0; i < 8; i++) {
        const t = i * TAU / 8 + (a % 8 < 4 ? 0 : TAU / 16);
        seg(sx + Math.cos(t) * (r + 2), sy + Math.sin(t) * (r + 2), sx + Math.cos(t) * (r + 6), sy + Math.sin(t) * (r + 6), 1, 2, 1);
      }
      ell(sx, sy, r, r, [0.45, 1.2], 2);
    }
    twinkle(f, 20, 27, 45 + b, 7);
    twinkle(f, 2, 125, 112, 6);
    twinkle(f, 34, 30, 68, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_teru_teru_cloud_imp_mono;
},
function(){
const char_copper_kettle_smith_mono = (() => {
  // 丸槌で赤銅の板を打ち出す鎚起銅器の職人　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const APRON = [0, 0.3], SKINT = [0.45, 1.1], WOOD = [0.12, 0.65], IRON = [0.02, 0.6];
  // あぐらの脚・胴・台
  function body() {
    cap(30, 125, 76, 136, 13, 10, APRON);
    cap(68, 122, 32, 138, 10, 9, APRON);
    ell(78, 138, 9, 5, SKINT);
    path([[30, 118], [55, 126], [72, 132]], 1, 1);
    poly([[28, 76], [40, 66], [60, 66], [72, 80], [72, 122], [22, 122]], [0.55, 1.15]);
    path([[33, 84], [29, 100], [31, 114]], 0, 1);
    poly([[37, 82], [65, 82], [75, 126], [30, 126]], APRON);
    seg(40, 82, 33, 68, 0.3, 4, 1); seg(61, 82, 66, 70, 0.3, 4, 1);
    seg(37, 93, 68, 93, 1, 2);
    path([[42, 100], [60, 100], [59, 113], [43, 113], [42, 100]], 0.65, 1);
    for (const x of [40, 52, 64]) { seg(x, 118, x - 3, 122, 1, 1); seg(x, 118, x + 3, 122, 1, 1); seg(x, 118, x, 123, 1, 1); }
    // 台木と当て金
    cap(110, 103, 110, 128, 6, 7, IRON);
    poly([[90, 123], [132, 123], [129, 143], [93, 143]], WOOD);
    ell(111, 123, 21, 5, [0.55, 0.9]);
    ell(111, 123, 12, 2.4, 0.3, 0);
    for (const x of [97, 108, 119, 126]) path([[x, 130], [x + 1, 135], [x - 1, 141]], 0, 1);
    cap(110, 116, 110, 124, 5.5, 5.5, IRON, 1);
  }
  // 伏せた赤銅の器
  function pot() {
    const dome = (x, y) => {
      const w = y < 96 ? Math.sqrt(Math.max(0, 1 - ((96 - y) / 26) ** 2)) * 27 : 27;
      return Math.abs(x - 112) <= w && y >= 70 && y <= 105;
    };
    shape(84, 70, 140, 105, (x, y) => {
      if (!dome(x, y)) return -1;
      const u = (x - 112) / 29, v = (y - 101) / 33;
      return clamp(-0.55 * u - 0.55 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) - 0.12);
    }, (x, y, l) => l * 1.05 + 0.04, 2);
    cap(86, 105, 138, 105, 3.4, 3.4, [0.1, 0.95]);
    // 鎚目
    for (const [x, y] of [[101, 82], [111, 79], [121, 83], [95, 91], [105, 89], [115, 92], [127, 93], [100, 98], [122, 99], [111, 99], [133, 100]]) {
      path([[x - 3, y], [x - 1, y - 2], [x + 2, y - 2]], 1, 1);
      path([[x - 1, y + 2], [x + 2, y + 2], [x + 3, y]], 0, 1);
    }
  }
  function head(n) {
    ell(49, 49 + n, 20, 21, SKINT);
    ell(29, 53 + n, 5, 6, [0.4, 0.95]);
    path([[28, 51 + n], [30, 55 + n]], 0, 1);
    // あご髭
    poly([[33, 61 + n], [40, 63 + n], [50, 60 + n], [68, 60 + n], [66, 69 + n], [57, 76 + n], [43, 73 + n]], [0.62, 1.2]);
    for (let x = 41; x <= 62; x += 5) seg(x, 66 + n, x - 1, 71 + n, 0, 1);
    seg(50, 63 + n, 63, 62 + n, 0, 2);
    // 手ぬぐい鉢巻
    poly([[27, 44 + n], [29, 32 + n], [40, 25 + n], [58, 25 + n], [69, 33 + n], [71, 41 + n], [49, 39 + n]], [0.7, 1.2]);
    cap(26, 41 + n, 16, 49 + n, 3.4, 2, [0.6, 1.1]);
    cap(26, 41 + n, 17, 35 + n, 3, 2, [0.6, 1.1]);
    path([[29, 41 + n], [49, 36 + n], [70, 38 + n]], 0, 3);
    path([[32, 34 + n], [49, 31 + n], [66, 32 + n]], 0.4, 2);
    seg(53, 45 + n, 61, 43 + n, 0, 3);
    ell(58, 50 + n, 2.4, 2.8, 0, 0); dot(57, 49 + n, 2);
    path([[66, 46 + n], [72, 55 + n], [66, 57 + n]], 0, 2);
    seg(52, 57 + n, 56, 57 + n, 0.3, 2);
  }
  function scene(f) {
    const k = f % 12;
    // 0 が打撃。振り上げてから打ち下ろす
    const ang = [0.3, 0.08, -0.2, -0.48, -0.75, -0.98, -1.14, -1.24, -1.27, -1.16, -0.7, -0.15][k];
    bake("body", body);
    head(k < 2 ? 2 : 0);
    bake("pot", pot);
    // 器を押さえる手
    cap(40, 78, 58, 96, 8, 7, [0.45, 1.1]);
    cap(60, 97, 81, 95, 5.5, 5, SKINT);
    ell(86, 95, 6.5, 6.5, SKINT);
    for (const y of [92, 96]) seg(86, y, 92, y, 0, 1);
    // 槌を持つ腕
    const hx = 82 + ang * 2, hy = 62 + ang * 8;
    cap(58, 72, 65, 84, 9, 7.5, [0.5, 1.15]);
    cap(65, 84, hx, hy, 6.5, 4.8, SKINT);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = hx + ca * 25, ty = hy + sa * 25;
    cap(hx - ca * 5, hy - sa * 5, tx, ty, 2.8, 2.8, WOOD);
    cap(tx + sa * 8, ty - ca * 8, tx - sa * 7, ty + ca * 7, 5.5, 5.5, [0.05, 1], 2);
    ell(hx, hy, 6.5, 6.5, SKINT);
    seg(hx - 2, hy - 2, hx + 4, hy - 1, 0, 1); seg(hx - 2, hy + 2, hx + 4, hy + 3, 0, 1);
    if (k < 4) {
      spark(114, 66, 8 - k * 2);
      for (const [u, v] of [[-0.6, -1], [1, -0.7], [1.3, 0.1], [0.3, -1.3]]) {
        const d = 11 + k * 5;
        seg(114 + u * d, 66 + v * d, 114 + u * (d + 5 - k), 66 + v * (d + 5 - k), 1, 2, 1);
      }
    }
    // 銅面を走る光
    const gl = f * 2 % 48;
    if (gl < 30) shape(86, 72, 138, 101, (x, y) => (Math.abs(x + (y - 72) * 0.6 - 92 - gl * 1.7) < 2.4 ? 1 : -1), 1, "in");
    twinkle(f, 18, 129, 80, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_copper_kettle_smith_mono;
},
function(){
const daily_metal_egg_topper_mono = (() => {
  // ゆで卵の殻を丸く切り抜く銀の卵カッター　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  // 鏡面の銀。縦の帯で金属を表す
  const chrome = (x0, w) => (x, y) => {
    const u = (x - x0) / w;
    return u < 0.1 ? 0.45 : u < 0.3 ? 1 : u < 0.42 ? 0.75 : u < 0.56 ? 0.12 : u < 0.72 ? 0.45 : u < 0.88 ? 0.85 : 0.2;
  };
  function cup() {
    // 台座
    ell(78, 141, 27, 6, chrome(51, 54));
    poly([[69, 128], [87, 128], [91, 141], [65, 141]], chrome(65, 26));
    ell(78, 141, 15, 3, [0.3, 0.9], 1);
    // ゆで卵
    ell(78, 105, 26, 28, (x, y, l) => 0.3 + l * 0.95, 2);
    for (let i = 0; i < 70; i++) {
      const x = 58 + hash(i, 11) * 40, y = 90 + hash(i, 5) * 34;
      if ((x - 78) ** 2 / 576 + (y - 105) ** 2 / 676 < 0.8 && x + y > 182) dot(x, y, 1);
    }
    // 卵立ての受け
    poly([[50, 115], [106, 115], [100, 123], [90, 130], [66, 130], [56, 123]], chrome(50, 56));
    seg(51, 116, 105, 116, 1, 2);
    seg(57, 123, 99, 123, 0, 1);
  }
  Z = 0.95;
  function scene(f) {
    let y = 46;
    if (f >= 8 && f < 26) y = 46 - 22 * (1 - Math.pow(1 - (f - 8) / 18, 2));
    else if (f >= 26 && f < 34) y = 24;
    else if (f >= 34 && f < 38) y = 24 + 22 * Math.pow((f - 34) / 4, 2);
    y = Math.round(y);
    const j = f >= 38 && f < 41 ? 2 : 0;
    bake("cup", cup);
    // 割れ目
    if (f >= 38 || f < 6) {
      path([[53, 98], [59, 95], [64, 101], [71, 94], [78, 99], [85, 94], [91, 101], [97, 95], [103, 98]], 0, 2);
      path([[71, 101], [68, 108], [73, 112]], 0, 1);
      path([[91, 103], [93, 110]], 0, 1);
    }
    // 棒
    cap(78, 17, 78, 62, 3, 3, chrome(75, 6));
    ell(78, 15, 6.5, 5, [0.1, 1.2]);
    // 鐘型カップ
    poly([[72, 59 + j], [84, 59 + j], [94, 65 + j], [99, 73 + j], [101, 84 + j], [104, 90 + j], [52, 90 + j], [55, 84 + j], [57, 73 + j], [62, 65 + j]], chrome(52, 52));
    cap(54, 90 + j, 102, 90 + j, 3, 3, chrome(52, 52), 1);
    path([[58, 84 + j], [98, 84 + j]], 0, 1);
    ell(78, 61 + j, 9, 3, [0.3, 1.1], 1);
    // 重り玉
    ell(78, y, 14, 13, (x, yy, l) => (yy > y + 3 && yy < y + 7 ? 0.1 : l * l * 1.5 + 0.08), 2);
    ell(72, y - 6, 3.4, 2.6, 1, 0, -0.6);
    seg(70, y + 10, 86, y + 10, 1, 1);
    // 衝撃線
    if (f >= 37 && f < 46) {
      const d = f - 37;
      for (const s of [-1, 1]) {
        seg(78 + s * (31 + d * 2), 77 - d, 78 + s * (37 + d * 2), 71 - d * 1.5, 1, 3, 1);
        seg(78 + s * (33 + d * 2), 89, 78 + s * (41 + d * 2), 89, 1, 3, 1);
        seg(78 + s * (31 + d * 2), 99 + d, 78 + s * (37 + d * 2), 104 + d * 1.5, 1, 3, 1);
      }
    }
    twinkle(f, 22, 46, 36, 8);
    twinkle(f, 29, 113, 33, 6);
    twinkle(f, 2, 111, 56, 7);
    twinkle(f, 12, 42, 101, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_metal_egg_topper_mono;
},
function(){
const fx_retro_pixel_explosion_mono = (() => {
  // 橙と黄の四角粒が弾け飛ぶ古典ドット爆風　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  // 4px単位の角ばった粒で描く古典爆風
  function block(cx, cy, s, tone) {
    const x = Math.round((cx - s / 2) / 4) * 4, y = Math.round((cy - s / 2) / 4) * 4;
    rect(x, y, s, s, tone, 1);
    if (s >= 8) { rect(x, y, s - 2, 2, 1, 0); rect(x, y, 2, s - 2, 1, 0); }
  }
  // 半径 r の角ばった火球
  function ball(cx, cy, r, tone, seed, line) {
    shape(cx - r - 8, cy - r - 8, cx + r + 8, cy + r + 8, (x, y) => {
      const X = Math.floor(x / 4) * 4 + 2, Y = Math.floor(y / 4) * 4 + 2;
      const d = Math.hypot(X - cx, Y - cy);
      const a = Math.floor((Math.atan2(Y - cy, X - cx) / TAU + 0.5) * 14);
      return d < r + (hash(a, seed) - 0.5) * 12 ? 1 : -1;
    }, tone, line);
  }
  function scene(f) {
    const t = (f + 14) % 48;
    const c = 78;
    if (t < 4) {
      // 閃光
      const r = 12 + t * 8;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8;
        poly([[c + Math.cos(a - 0.28) * r * 0.6, c + Math.sin(a - 0.28) * r * 0.6], [c + Math.cos(a) * (r + 15), c + Math.sin(a) * (r + 15)], [c + Math.cos(a + 0.28) * r * 0.6, c + Math.sin(a + 0.28) * r * 0.6]], 1, 2);
      }
      ball(c, c, r, 1, 3, 2);
      ball(c, c, r * 0.45, 1, 4, 1);
      return;
    }
    const u = clamp((t - 4) / 30);
    const e = 1 - (1 - u) * (1 - u);
    // 煙
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + 0.35, d = 15 + e * 31 + hash(i, 2) * 5;
      const s = Math.round((t < 30 ? 6 + u * 12 : 22 - (t - 24) * 0.8) / 4) * 4;
      if (t > 10 && s >= 4) block(c + Math.cos(a) * d, c + Math.sin(a) * d - u * 8, s, [0.2, 0.7]);
    }
    // 火球
    if (t < 34) {
      const r = 22 + e * 26;
      const hole = clamp((t - 18) / 16);
      ball(c, c, r * (1 - hole * 0.2), 0.3, 5, 2);
      ball(c - 1, c - 1, r * 0.74, 0.62, 7, 1);
      ball(c - 2, c - 2, r * 0.5, t < 22 ? 1 : 0.82, 9, 1);
      if (t < 18) ball(c - 3, c - 3, r * 0.3, 1, 11, 0);
      if (hole > 0) ball(c, c, r * hole * 0.85, t % 2 ? 0.12 : 0.18, 13, 2);
    } else {
      const k = t - 34;
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12, d = 26 + k * 1.1 + hash(i, 8) * 6;
        const s = k < 5 ? 12 : k < 10 ? 8 : 4;
        block(c + Math.cos(a) * d, c + Math.sin(a) * d + k * k * 0.05, s, i % 2 ? 0.3 : 0.75);
      }
      if (k < 8) ball(c, c, 16 - k * 2, 0.6, 15, 2);
    }
    // 飛び散る四角粒
    for (let i = 0; i < 18; i++) {
      const a = i * TAU / 18 + hash(i, 4) * 0.3;
      const d = 14 + e * (28 + hash(i, 6) * 10);
      const s = t > 36 ? 4 : i % 3 ? 4 : 8;
      if (t > 40 && i % 2) continue;
      block(c + Math.cos(a) * d, c + Math.sin(a) * d + u * u * 4, s, i % 3 ? 1 : 0.62);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_retro_pixel_explosion_mono;
}
]);
