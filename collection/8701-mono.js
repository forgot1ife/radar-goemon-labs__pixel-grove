window.pixelBatch("8701-mono",[
function(){
const veh_micro_bubble_car_mono = (() => {
  // 正面扉が開く丸い水色のレトロ三輪バブルカー　12fps・48コマ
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

  function wheel(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (x, y, u) => (u > 0.82 ? 1 : u > 0.72 ? 0.55 : 0.93), 2);
    ell(cx - 1, cy, rx * 0.5, ry * 0.5, ball(cx - 1, cy, rx * 0.5, ry * 0.5, 0, 0.7), 1);
    ell(cx - 1, cy, 2.5, 2.5, 1, 0);
    line(arcP(cx, cy, rx - 3, ry - 3, 3.5, 4.4), 1, 2);
  }
  const rear = bake(() => wheel(125, 116, 12, 16));
  const body = bake(() => {
    const skin = ball(80, 72, 62, 56, 0.0, 0.62);
    ell(80, 72, 58, 50, skin, 3);
    poly([[24, 90], [138, 88], [132, 112], [112, 120], [42, 120], [28, 110]], lin(0, 92, 0, 120, 0.18, 0.72), 2);
    ell(80, 72, 58, 46, (x, y) => (y < 100 ? skin(x, y) : null), 0);
    // 曲面の大窓
    ell(63, 59, 35, 29, ball(63, 59, 35, 29, 0, 0.5), 2);
    ell(63, 59, 30, 24, lin(45, 40, 85, 80, 0.42, 0.9), 2);
    line(arcP(63, 59, 24, 18, 3.35, 4.55), 4, 2);
    line(arcP(63, 59, 18, 13, 3.4, 4.0), 2, 2);
    line([[80, 72], [88, 60]], 3, 2); line([[85, 74], [89, 68]], 2, 2);
    // ハンドルと座席
    poly([[62, 66], [78, 66], [82, 82], [60, 82]], 0.95, 0);
    line(arcP(63, 78, 15, 7, 3.2, 6.2), 3, 2);
    line([[63, 72], [63, 82]], 2, 2);
    // 横窓
    poly([[105, 38], [119, 45], [130, 58], [132, 70], [107, 72]], lin(105, 40, 132, 72, 0.5, 0.88), 2);
    line([[110, 47], [125, 62]], 3, 2); line([[110, 57], [117, 64]], 1, 2);
    // 扉の合わせ目と取っ手
    line([[99, 29], [103, 50], [103, 96], [94, 107], [34, 107]], 2, 1);
    line([[101, 31], [106, 50], [106, 97], [96, 110]], 1, 2);
    tube([[88, 93], [97, 92]], 2.5, 0.1, 1);
    line(arcP(80, 72, 51, 43, 3.75, 4.65), 4, 2);
    line(arcP(80, 72, 51, 43, 4.8, 5.0), 3, 2);
    // バンパー
    tube([[32, 116], [60, 119], [90, 116]], 3.5, (x, y, u) => (u > 0.4 ? 0.35 : 0), 2);
    for (const [cx, cy] of [[35, 96], [86, 99]]) {
      ell(cx, cy, 13, 13, ball(cx, cy, 13, 13, 0, 0.75), 2);
      ell(cx, cy, 8, 8, (x, y, u) => (u > 0.75 ? 1 : 0), 1);
      line(arcP(cx, cy, 4, 4, 0.2, 1.7), 1, 1);
      for (let k = -2; k <= 2; k += 2) line([[cx + k, cy + 2], [cx + k + 2, cy + 4]], 1, 1);
    }
    for (let k = 0; k < 5; k++) line([[53 + k * 5, 97], [52 + k * 5, 104]], 2, 1);
  });
  const front = bake(() => {
    wheel(33, 124, 15, 16);
    wheel(99, 124, 15, 16);
    poly([[14, 112], [20, 102], [42, 102], [53, 113], [45, 114], [34, 109], [22, 113]], ball(32, 106, 24, 12, 0, 0.6), 2);
    poly([[79, 113], [88, 102], [110, 102], [121, 115], [111, 114], [99, 109], [86, 114]], ball(98, 106, 24, 12, 0, 0.6), 2);
  });
  function scene(f) {
    const dy = -Math.round(1.5 + 1.5 * wave(f, 3));
    for (let x = 26; x < 132; x += 2) { px(x, 142, 1); if (x % 4 === 2) px(x + 1, 143, 1); }
    put(rear);
    put(body, 0, dy);
    put(front, 0, dy > -2 ? 0 : -1);
    twinkle(f, 2, 31, 91 + dy, 9);
    twinkle(f, 26, 82, 94 + dy, 9);
    twinkle(f, 14, 117, 32 + dy, 6);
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
return veh_micro_bubble_car_mono;
},
function(){
const med_nasal_cannula_mono = (() => {
  // 鼻へ酸素を届ける透明チューブ管　12fps・48コマ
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

  const loopL = bez([66, 37], [22, 26], [6, 68], [28, 92]).concat(bez([28, 92], [42, 108], [62, 100], [77, 108]).slice(1));
  const loopR = bez([90, 37], [134, 26], [150, 68], [128, 92]).concat(bez([128, 92], [114, 108], [94, 100], [79, 108]).slice(1));
  const tail = bez([78, 112], [80, 142], [54, 136], [34, 126]);
  const clear = (x, y, u) => (u > 0.72 ? 0.55 : u > 0.45 ? 0.2 : 0);
  const base = bake(() => {
    tube(tail, 6, clear, 2);
    tube(loopL, 6, clear, 2);
    tube(loopR, 6, clear, 2);
    for (const p of [loopL, loopR, tail]) line(p.map(q => [q[0] - 1, q[1] - 3]), 1, 2);
    // 鼻当てと二つの突起
    for (const s of [-1, 1]) {
      tube([[78 + s * 8, 34], [78 + s * 9, 22], [78 + s * 7, 17]], 4.5, (x, y, u) => (u > 0.6 ? 0.45 : 0.02), 2);
      ell(78 + s * 7, 17, 2, 1.5, 1, 0);
    }
    tube([[61, 38], [70, 36], [86, 36], [95, 38]], 7.5, ball(78, 34, 22, 11, 0, 0.55), 2);
    line([[66, 33], [90, 33]], 2, 2);
    // 左下の接続口
    tube([[37, 127], [20, 119]], 9.5, (x, y) => ((x * 2 + y * -1 + 400) % 8 < 3 ? 0.95 : 0.35), 2);
    tube([[19, 119], [16, 117]], 6, 0.15, 2);
    ell(16, 117, 2.5, 4, 1, 0, -0.45);
    line([[34, 119], [22, 113]], 2, 2);
    // 調節スライダー
    tube([[78, 90], [78, 110]], 12.5, ball(78, 98, 16, 24, 0.12, 0.85), 3);
    for (let y = 91; y <= 111; y += 5) { line([[71, y], [85, y]], 2, 1); line([[72, y + 2], [84, y + 2]], 1, 2); }
    line([[70, 92], [70, 104]], 2, 2);
  });
  function along(p, k) {
    const s = k * (p.length - 1), i = Math.min(p.length - 2, Math.floor(s)), r = s - i;
    return [p[i][0] + (p[i + 1][0] - p[i][0]) * r, p[i][1] + (p[i + 1][1] - p[i][1]) * r];
  }
  const flowL = loopL.slice().reverse(), flowR = loopR.slice().reverse();
  function scene(f) {
    put(base);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      for (const p of [flowL, flowR]) {
        const q = along(p, u);
        beads([[q[0], q[1], 1.8]], 1.3);
      }
      const t = along(tail.slice().reverse(), u);
      if (u < 0.92 && t[1] > 117) beads([[t[0], t[1], 1.8]], 1.3);
    }
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12 + (s > 0 ? 4 : 0)) % 24) / 24;
      if (u < 0.75) beads([[78 + s * (9 + u * 9), 12 - u * 4, 1.4 - u]], 1.2);
    }
    twinkle(f, 6, 30, 46, 7);
    twinkle(f, 30, 131, 56, 7);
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
return med_nasal_cannula_mono;
},
function(){
const body_fish_swim_bladder_mono = (() => {
  // 浮力を操る魚の銀白色の浮き袋　12fps・48コマ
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
  const wave = (f, k, ph) => Math.sin(f / 48 * TAU * k + (ph || 0));

  const fish = bake(() => {
    const skin = (x, y) => {
      const u = (x - 68) / 56, v = (y - 80) / 39, d = u * u + v * v;
      return d > 0.8 ? 0.45 : d > 0.62 ? 0.22 : (x % 6 === 0 && y % 6 === 0) || (x % 6 === 3 && y % 6 === 3) ? 1 : 0;
    };
    // 尾びれ・背びれ・腹びれ
    poly([[114, 74], [141, 48], [134, 80], [142, 112], [114, 88]], lin(114, 80, 142, 80, 0.3, 0.05), 2);
    for (let k = -3; k <= 3; k++) line([[120, 81 + k * 2], [137, 81 + k * 9]], 1, 1);
    poly([[50, 46], [68, 26], [92, 33], [100, 51]], 0.18, 2);
    for (let k = 0; k < 5; k++) line([[58 + k * 8, 45], [66 + k * 7, 29 + k * 2]], 1, 1);
    poly([[66, 114], [72, 132], [92, 126], [90, 111]], 0.18, 2);
    for (let k = 0; k < 3; k++) line([[72 + k * 7, 115], [75 + k * 6, 129 - k]], 1, 1);
    const hull = bez([12, 82], [28, 40], [86, 32], [118, 75]).concat(bez([118, 89], [88, 128], [30, 124], [12, 82]));
    poly(hull, skin, 3);
    line(bez([44, 55], [56, 68], [56, 94], [44, 108]), 2, 1);
    ell(30, 74, 9, 9, 0, 2);
    ell(31, 75, 5, 5, 1, 0);
    ell(29, 72, 2, 2, 0, 0);
    line([[13, 85], [22, 88]], 2, 1);
    // 背骨
    line(bez([47, 58], [64, 50], [95, 56], [116, 80]), 1, 1);
    for (let x = 56; x < 110; x += 9) line([[x, 52 + Math.round((x - 80) * (x - 80) / 110)], [x + 3, 60 + Math.round((x - 80) * (x - 80) / 110)]], 1, 1);
  });
  function scene(f) {
    const dy = Math.round(3.4 * wave(f, 1));
    const k = 1 + 0.11 * wave(f, 2);
    put(fish, 0, dy);
    const shade = (cx, cy, rx, ry) => {
      const s = ball(cx, cy, rx, ry, 0, 0.82);
      return (x, y, u) => (u > 0.93 ? 0.3 : s(x, y));
    };
    const r1x = 14 * k, r1y = 14 * k, r2x = 25 * k, r2y = 19 * k;
    tube([[64, 82 + dy], [82, 85 + dy]], 7, 0.35, 2);
    ell(62, 81 + dy, r1x, r1y, shade(62, 81 + dy, r1x, r1y), 3);
    ell(91, 86 + dy, r2x, r2y, shade(91, 86 + dy, r2x, r2y), 3, 0.08);
    ell(77, 84 + dy, 4, 6 * k, 0.15, 0);
    line(arcP(62, 81 + dy, r1x * 0.68, r1y * 0.68, 3.4, 4.6), 3, 2);
    line(arcP(91, 86 + dy, r2x * 0.7, r2y * 0.68, 3.5, 4.55), 3, 2);
    line(arcP(91, 86 + dy, r2x * 0.72, r2y * 0.72, 0.5, 1.5), 1, 2);
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      beads([[15 + 4 * Math.sin(u * 9 + i) + i, 70 + dy - u * 52, 1 + u * 2.2]], 1.4);
    }
    twinkle(f, 8, 82, 76 + dy, 7);
    twinkle(f, 30, 57, 74 + dy, 5);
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
return body_fish_swim_bladder_mono;
},
function(){
const play_hex_connection_board_mono = (() => {
  // 赤と青の六角駒を繋ぐ菱形ヘックス盤　12fps・48コマ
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

  const W = 17.2, H = 16.5;
  const cell = (i, j) => [34 + i * W + j * W / 2, 45 + j * H];
  const hexPts = (x, y, r) => {
    const p = [];
    for (let k = 0; k < 6; k++) {
      const a = TAU * k / 6 + TAU / 12;
      p.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.97]);
    }
    return p;
  };
  function stone(cx, cy, dark) {
    ell(cx, cy + 2, 7.2, 6.2, 1, 0);
    if (dark) {
      ell(cx, cy - 1, 7, 6.5, ball(cx, cy - 1, 7, 6.5, 0.45, 1), 1);
      line([[cx - 4, cy - 2], [cx - 2, cy - 4], [cx, cy - 5]], 2, 2);
    } else {
      ell(cx, cy - 1, 7, 6.5, ball(cx, cy - 1, 7, 6.5, 0, 0.5), 1);
      line(arcP(cx, cy - 1, 3.6, 3.2, 0, TAU), 1, 1);
    }
  }
  const board = bake(() => {
    const rim = [[17, 34], [106, 34], [142, 122], [53, 122]];
    poly(rim.map(q => [q[0], q[1] + 9]), lin(20, 0, 140, 0, 0.55, 0.85), 3);
    poly(rim, 0.05, 2);
    // 上下の辺（黒の駒の陣地）と左右の辺（白の駒の陣地）
    poly([[17, 34], [106, 34], [103, 39], [22, 39]], 0.95, 1);
    poly([[53, 122], [142, 122], [139, 117], [55, 117]], 0.95, 1);
    const side = (x, y) => ((x + y) % 5 < 2 ? 1 : 0);
    poly([[17, 34], [22, 39], [56, 119], [53, 122]], side, 1);
    poly([[106, 34], [142, 122], [137, 117], [103, 39]], side, 1);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      const c = cell(i, j);
      poly(hexPts(c[0], c[1], 10), lin(c[0] - 6, c[1] - 7, c[0] + 7, c[1] + 8, 0, 0.3), 1);
      line([[c[0] - 5, c[1] + 6], [c[0], c[1] + 8], [c[0] + 6, c[1] + 5]], 1, 1);
    }
    for (const [i, j] of [[2, 0], [2, 1], [1, 3], [1, 4], [3, 3]]) { const c = cell(i, j); stone(c[0], c[1], true); }
    for (const [i, j] of [[0, 2], [1, 2], [3, 2], [4, 2], [3, 0], [0, 4]]) { const c = cell(i, j); stone(c[0], c[1], false); }
  });
  const piece = bake(() => stone(78, 78, false));
  const goal = cell(2, 2);
  function scene(f) {
    put(board);
    let lift = 0;
    if (f < 10) lift = Math.round(34 * (1 - (f / 10) * (f / 10)));
    else if (f < 16) lift = [0, 4, 6, 4, 1, 0][f - 10];
    else if (f > 40) lift = Math.round((f - 40) * (f - 40) * 0.7);
    if (lift > 3) ell(goal[0], goal[1] + 2, Math.max(3, 8 - lift / 8), Math.max(2, 5 - lift / 10), 0.5, 0);
    put(piece, goal[0] - 78, goal[1] - 78 - lift);
    if (f >= 10 && f < 17) {
      const r = 9 + (f - 10) * 2.4;
      for (let k = 0; k < 8; k++) {
        const a = TAU * k / 8 + 0.3;
        beads([[goal[0] + Math.cos(a) * r, goal[1] + Math.sin(a) * r * 0.8, f < 14 ? 1.5 : 0.8]], 1.2);
      }
    }
    if (f >= 16 && f < 40) {
      const i = Math.floor((f - 16) / 4);
      const chain = [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]];
      for (let k = 0; k <= Math.min(4, i); k++) {
        const c = cell(chain[k][0], chain[k][1]);
        line(arcP(c[0], c[1] - 1, 9.5, 9, 0, TAU), 3, 1);
        line(arcP(c[0], c[1] - 1, 9.5, 9, 0, TAU), 1, 2);
      }
      const c = cell(chain[Math.min(4, i)][0], 2);
      spark(c[0] - 3, c[1] - 4, 6);
    }
    twinkle(f, 40, 134, 46, 6);
    twinkle(f, 4, 22, 112, 6);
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
return play_hex_connection_board_mono;
},
function(){
const appl_electric_garment_closet_mono = (() => {
  // 吊るした服を蒸気で整える縦長衣類ケア庫　12fps・48コマ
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
  const wave = (f, k, ph) => Math.sin(f / 48 * TAU * k + (ph || 0));

  const cab = bake(() => {
    // 側面と本体
    poly([[108, 18], [124, 25], [124, 133], [108, 140]], lin(108, 0, 124, 0, 0.55, 0.92), 2);
    for (let y = 40; y < 122; y += 6) line([[113, y], [120, y + 2]], 1, 1);
    poly([[34, 18], [37, 14], [105, 14], [108, 18], [108, 140], [34, 140]], lin(34, 14, 108, 140, 0, 0.42), 3);
    line([[36, 34], [106, 34]], 2, 1);
    // 操作パネル
    poly([[48, 19], [94, 19], [94, 30], [48, 30]], 0.93, 1);
    for (let x = 62; x <= 82; x += 5) line([[x, 23], [x, 26]], 2, 2);
    line(arcP(54, 25, 3, 3, -1, 4.2), 1, 2); line([[54, 20], [54, 24]], 1, 2);
    // 半透明の扉窓
    poly([[44, 40], [98, 40], [98, 128], [44, 128]], lin(44, 40, 98, 128, 0.72, 0.9), 3);
    line([[46, 42], [96, 42]], 1, 2); line([[46, 42], [46, 126]], 1, 2);
    line([[48, 49], [94, 49]], 3, 2); line([[48, 52], [94, 52]], 1, 1);
    poly([[50, 119], [92, 119], [92, 125], [50, 125]], 0.3, 1);
    for (let x = 54; x < 90; x += 5) line([[x, 121], [x + 2, 121]], 2, 1);
    // 鏡面の反射と取っ手
    line([[37, 70], [42, 60]], 2, 2); line([[36, 98], [42, 85]], 3, 2);
    tube([[103, 66], [103, 98]], 2.5, 0, 1);
    line([[104, 68], [104, 96]], 1, 1);
    tube([[42, 142], [48, 142]], 2, 0.9, 1);
    tube([[96, 142], [102, 142]], 2, 0.9, 1);
  });
  function scene(f) {
    put(cab);
    const s = 3.2 * wave(f, 2);
    // ハンガーと服
    line([[71, 49], [71, 54], [75, 56], [73, 60], [71 + s * 0.3, 62]], 2, 2);
    const hem = s;
    const shirt = [[65 + s * 0.4, 62], [71 + s * 0.4, 67], [77 + s * 0.4, 62], [89 + s * 0.5, 68], [94 + s, 88], [85 + s, 90], [83 + s * 0.7, 80], [84 + hem, 108], [72 + hem, 111], [58 + hem, 108], [59 + s * 0.7, 80], [57 + s, 90], [48 + s, 88], [53 + s * 0.5, 68]];
    poly(shirt, lin(50, 62, 92, 110, 0, 0.45), 2);
    line([[60 + s * 0.4, 64], [71 + s * 0.3, 60], [82 + s * 0.4, 64]], 1, 2);
    line([[71 + s * 0.5, 69], [71 + hem, 108]], 1, 1);
    for (let y = 74; y < 106; y += 8) ell(74 + s * (y - 60) / 50, y, 1.2, 1.2, 1, 0);
    line([[59 + s * 0.7, 80], [61 + s * 0.6, 70]], 1, 1);
    line([[83 + s * 0.7, 80], [81 + s * 0.6, 70]], 1, 1);
    line([[62 + hem * 0.9, 98], [66 + hem, 106]], 1, 1);
    // 下から舞い上がる蒸気
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 4) % 24) / 24;
      const x = 52 + (k * 17) % 39 + Math.sin(u * 7 + k) * 3;
      const y = 116 - u * 56 - (k % 3) * 3;
      const r = u < 0.6 ? 1.4 + u * 4 : 3.8 - (u - 0.6) * 8;
      if (r > 0.6) beads([[x, y, r], [x + r, y + 2, r * 0.6]], 1.1);
    }
    if (Math.floor(f / 6) % 2 === 0) { ell(89, 24.5, 2.2, 2.2, 0, 0); } else { ell(89, 24.5, 1, 1, 0, 0); }
    twinkle(f, 10, 41, 45, 7);
    twinkle(f, 34, 97, 20, 6);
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
return appl_electric_garment_closet_mono;
},
function(){
const stat_eraser_sleeve_pen_mono = (() => {
  // ノックで細芯が出るペン型ホルダー消しゴム　12fps・48コマ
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

  const O = [34, 119], U = [0.71, -0.704], Nn = [-0.704, -0.71];
  const P = (s, o) => [O[0] + U[0] * s + Nn[0] * o, O[1] + U[1] * s + Nn[1] * o];
  const quad = (s0, s1, w0, w1) => [P(s0, w0), P(s1, w1), P(s1, -w1), P(s0, -w0)];
  const round = (w, lo, hi) => (x, y) => {
    const o = ((x - O[0]) * Nn[0] + (y - O[1]) * Nn[1]) / w;
    return hi - (hi - lo) * Math.max(0, Math.cos((o - 0.45) * 1.25));
  };
  const barrel = bake(() => {
    poly(quad(20, 106, 12, 12), round(12, 0.05, 0.92), 3);
    // 握り部分
    poly(quad(24, 52, 13, 13), round(13, 0.35, 1), 2);
    for (let s = 28; s <= 48; s += 5) line([P(s, 12), P(s, -12)], 1, 2);
    poly(quad(52, 58, 13, 13), round(13, 0, 0.55), 2);
    line([P(60, 6), P(100, 6)], 3, 2);
    line([P(62, -7), P(92, -7)], 1, 1);
    // 先端の金具
    poly(quad(8, 21, 6, 12), round(11, 0, 0.8), 2);
    poly(quad(0, 8, 5.5, 5.5), round(5.5, 0, 0.7), 2);
    line([P(12, 8), P(12, -8)], 1, 1);
    // 銀色のクリップ
    poly(quad(98, 104, 18, 18), round(18, 0, 0.6), 2);
    tube([P(101, 18), P(68, 19), P(63, 15)], 3.6, (x, y, u) => (u > 0.55 ? 0.3 : 0), 2);
    line([P(98, 19), P(70, 20)], 1, 1);
    poly(quad(106, 112, 12, 12), round(12, 0, 0.7), 2);
  });
  function scene(f) {
    let e, k;
    if (f < 6) { e = 7; k = 0; }
    else if (f < 10) { e = 7; k = [2, 5, 7, 7][f - 6]; }
    else if (f < 14) { e = [8, 10, 11, 12][f - 10]; k = [5, 2, 0, 0][f - 10]; }
    else if (f < 20) { e = 12; k = 0; }
    else if (f < 24) { e = 12; k = [2, 5, 7, 7][f - 20]; }
    else if (f < 28) { e = [13, 15, 16, 17][f - 24]; k = [5, 2, 0, 0][f - 24]; }
    else if (f < 40) { e = 17; k = 0; }
    else { e = Math.round(17 - (f - 39) * 1.25); k = 0; }
    // ノックボタン
    poly(quad(108, 126 - k, 7.5, 7.5), round(7.5, 0, 0.75), 2);
    ell(P(126 - k, 0)[0], P(126 - k, 0)[1], 7, 7, ball(P(126 - k, 0)[0], P(126 - k, 0)[1], 7, 7, 0, 0.6), 1);
    put(barrel);
    // 細い丸消しゴム
    poly(quad(-e, -1, 4, 4), round(4, 0, 0.3), 2);
    const tip = P(-e, 0);
    ell(tip[0], tip[1], 4, 4, 0, 2);
    if ((f >= 8 && f < 13) || (f >= 22 && f < 27)) {
      line([P(132, 10), P(139, 15)], 3, 1); line([P(134, 0), P(143, 0)], 3, 1); line([P(132, -10), P(139, -15)], 3, 1);
    }
    for (const [x, y, a, r] of [[50, 136, 0.3, 4], [66, 130, -0.5, 3], [80, 137, 0.1, 3.5]]) {
      ell(x, y, r + 2, r - 1, 0.05, 1.5, a);
      line([[x - 2, y], [x + 2, y - 1]], 1, 1);
    }
    twinkle(f, 14, P(80, 6)[0], P(80, 6)[1], 7);
    twinkle(f, 32, 24, 100, 6);
    twinkle(f, 2, 112, 92, 6);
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
return stat_eraser_sleeve_pen_mono;
},
function(){
const furn_window_cat_perch_mono = (() => {
  // 吸盤で窓辺に張る猫用のハンモック棚　12fps・48コマ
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
  function bounds(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  // 上下の折れ線（x=20から4px刻み）に挟まれた帯を、列ごとの判定で塗る
  function band(top, bot, t) {
    const at = (p, x) => {
      const k = (x - 20) >> 2;
      return p[k][1] + (p[k + 1][1] - p[k][1]) * (x - p[k][0]) / 4 - 0.01;
    };
    area(20, bounds(top, 0)[1], 135, bounds(bot, 0)[3], (x, y) => (y >= at(top, x) && y < at(bot, x) ? t(x, y) : null), 2);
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

  const cups = bake(() => {
    for (const x of [33, 123]) {
      ell(x, 33, 18, 18, (a, b, u) => (u > 0.86 ? 0.45 : u > 0.6 ? 0.05 : u > 0.5 ? 0.6 : 0.1), 2);
      line(arcP(x, 33, 13, 13, 3.3, 4.6), 3, 2);
      line(arcP(x, 33, 14, 14, 0.3, 1.4), 1, 1);
      ell(x, 33, 6, 6, ball(x, 33, 6, 6, 0, 0.8), 2);
      tube([[x, 15], [x + 1, 12]], 2.5, 0.2, 1);
    }
  });
  const posts = bake(() => {
    for (const x of [33, 123]) {
      tube([[x, 38], [x, 108]], 4, (a, b, u) => (a < x ? 0.1 : u > 0.5 ? 0.9 : 0.55), 2);
      for (let y = 46; y < 104; y += 9) line([[x - 3, y + 3], [x + 3, y]], 1, 1);
      ell(x, 38, 5.5, 5.5, ball(x, 38, 5.5, 5.5, 0, 0.7), 2);
    }
  });
  function paw(x, y, s) {
    ell(x, y + 2 * s, 5 * s, 3.8 * s, 0, 1);
    for (const [dx, dy] of [[-6, -2], [-2.5, -5], [2.5, -5], [6, -2]]) ell(x + dx * s, y + dy * s, 1.9 * s, 2.2 * s, 0, 1);
  }
  function scene(f) {
    put(cups);
    const sag = 7 + 3.6 * wave(f, 2);
    const bow = x => sag * Math.max(0, 1 - ((x - 78) / 58) * ((x - 78) / 58));
    const back = [], front = [], lip = [];
    for (let x = 20; x <= 136; x += 4) {
      back.push([x, 91 + bow(x) * 0.7 - (x - 78) * (x - 78) / 2000]);
      front.push([x, 114 + bow(x) * 1.15]);
      lip.push([x, 124 + bow(x) * 1.2]);
    }
    // 支え紐
    line([[33, 44], [62, 93 + bow(62) * 0.7]], 4, 1); line([[34, 44], [62, 92 + bow(62) * 0.7]], 1, 2);
    line([[123, 44], [94, 93 + bow(94) * 0.7]], 4, 1); line([[122, 44], [93, 92 + bow(94) * 0.7]], 1, 2);
    put(posts);
    band(front, lip, (x, y) => (y > 123 + bow(x) * 1.1 ? 0.95 : 0.72), 2);
    band(back, front, (x, y) => {
      const t = (y - 91 - bow(x) * 0.9) / 24;
      return 0.3 + t * 0.35 + (hash(x >> 1, y >> 1) > 0.8 ? 0.25 : 0);
    }, 2);
    for (let x = 24; x < 132; x += 7) {
      line([[x, 119 + bow(x) * 1.17], [x + 3, 119 + bow(x + 3) * 1.17]], 1, 2);
      line([[x, 95 + bow(x) * 0.75], [x + 3, 95 + bow(x + 3) * 0.75]], 1, 2);
    }
    paw(78, 103 + bow(78) * 0.9, 1);
    for (const x of [21, 135]) tube([[x, 90], [x, 122]], 5.5, (a, b, u) => (a < x - 1 ? 0.05 : 0.6), 2);
    // ぶら下がる玉
    const sw = 7 * wave(f, 1), bx = 98 + sw, by = 141 - Math.abs(sw) * 0.15;
    line([[98, 123 + bow(98) * 1.2], [bx, by - 6]], 2, 1);
    ell(bx, by - 1, 6, 6, ball(bx, by - 1, 6, 6, 0, 0.9), 2);
    line([[bx - 4, by - 1], [bx + 4, by + 1]], 1, 1);
    twinkle(f, 8, 25, 25, 7);
    twinkle(f, 32, 131, 27, 7);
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
return furn_window_cat_perch_mono;
},
function(){
const dev_credit_card_imprinter_mono = (() => {
  // カードを挟んで手引きで写す古典決済機　12fps・48コマ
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

  const bed = bake(() => {
    // 台座
    poly([[18, 68], [132, 68], [145, 108], [11, 108]], lin(18, 68, 145, 108, 0.35, 0.75), 3);
    poly([[11, 108], [145, 108], [143, 128], [13, 128]], lin(0, 108, 0, 128, 0.8, 0.96), 3);
    line([[13, 110], [143, 110]], 2, 2);
    poly([[46, 114], [112, 114], [112, 123], [46, 123]], 0.12, 1);
    for (let x = 50; x < 108; x += 6) line([[x, 117], [x + 3, 117]], 2, 1);
    for (const x of [23, 133]) { ell(x, 118, 4, 4, ball(x, 118, 4, 4, 0, 0.8), 2); line([[x - 2, 119], [x + 2, 117]], 1, 1); }
    tube([[18, 132], [30, 132]], 3, 0.9, 1); tube([[126, 132], [138, 132]], 3, 0.9, 1);
    // カード
    poly([[34, 76], [84, 76], [88, 103], [30, 103]], lin(34, 76, 88, 103, 0.25, 0.62), 2);
    poly([[40, 81], [51, 81], [51, 88], [39, 88]], 0.05, 1);
    line([[40, 84], [50, 84]], 1, 1); line([[45, 82], [45, 87]], 1, 1);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) line([[36 + k * 12 + j * 2.6, 93], [36 + k * 12 + j * 2.6, 96]], 1, 2);
    line([[36, 99], [58, 99]], 2, 2);
    // 伝票
    poly([[89, 73], [128, 73], [137, 103], [94, 103]], 0.0, 2);
    for (let y = 79; y < 100; y += 5) line([[94 + (y - 73) * 0.25, y], [118 + (y % 10) + (y - 73) * 0.25, y]], 1, 1);
    line([[92, 75], [126, 75]], 3, 1);
  });
  const roller = bake(() => {
    // 奥行きいっぱいの黒いローラーと握り
    poly([[36, 62], [44, 56], [64, 56], [72, 62], [74, 110], [66, 116], [46, 116], [38, 110]], cyl(34, 76, 0.55, 1), 3);
    ell(55, 110, 16, 6, ball(55, 108, 16, 7, 0.3, 0.9), 2);
    ell(55, 110, 6, 2.5, 0.1, 1);
    line([[43, 64], [45, 104]], 4, 2); line([[51, 61], [52, 78]], 1, 2);
    line([[67, 66], [69, 104]], 1, 2);
    for (const x of [45, 63]) tube([[x, 64], [x, 38]], 3.5, (a, b) => (a < x ? 0.2 : 0.8), 2);
    tube([[37, 34], [71, 34]], 8, (a, b) => (b < 30 ? 0.35 : 0.92), 3);
    line([[41, 30], [62, 30]], 2, 2);
  });
  function scene(f) {
    const e = t => t * t * (3 - 2 * t);
    let x;
    if (f < 6) x = 0;
    else if (f < 22) x = e((f - 6) / 16);
    else if (f < 28) x = 1;
    else if (f < 44) x = 1 - e((f - 28) / 16);
    else x = 0;
    put(bed);
    const dx = -18 + x * 74;
    put(roller, dx, 0);
    if (f > 9 && f < 21) for (let k = 0; k < 3; k++) line([[20 + dx - k, 50 + k * 14], [32 + dx - k, 50 + k * 14]], 2, 1);
    if (f > 31 && f < 43) for (let k = 0; k < 3; k++) line([[76 + dx + k, 50 + k * 14], [90 + dx + k, 50 + k * 14]], 2, 1);
    twinkle(f, 24, 126, 62, 8);
    twinkle(f, 0, 80, 72, 6);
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
return dev_credit_card_imprinter_mono;
},
function(){
const street_park_acoustic_dish_mono = (() => {
  // 声を遠くへ届ける公園の巨大な石の集音盤　12fps・48コマ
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

  const dish = bake(() => {
    // 脚と芝
    poly([[58, 108], [98, 108], [106, 134], [50, 134]], cyl(48, 108, 0.1, 0.85), 3);
    poly([[40, 132], [116, 132], [119, 141], [37, 141]], lin(37, 0, 119, 0, 0.1, 0.65), 2);
    for (let x = 18; x <= 138; x += 4) {
      if (x > 38 && x < 118) continue;
      const h = 6 + hash(x, 3) * 10;
      tube([[x, 141], [x + (hash(x, 7) - 0.5) * 8, 141 - h]], 1.6, 0.55, 1);
    }
    // 椀型の反響盤
    ell(82, 66, 58, 57, lin(30, 20, 140, 120, 0.45, 0.9), 3);
    ell(76, 65, 56, 56, ball(76, 65, 56, 56, 0, 0.5), 2);
    ell(76, 65, 47, 47, (x, y) => {
      const u = (x - 76) / 47, v = (y - 65) / 47;
      const d = 0.34 - (u * 0.5 + v * 0.6) * 0.42 + (u * u + v * v) * 0.05;
      return d + (hash(x, y) > 0.95 ? 0.4 : 0);
    }, 2);
    line(arcP(76, 65, 44, 44, 0.2, 1.6), 3, 2);
    line(arcP(76, 65, 52, 52, 3.4, 4.5), 3, 2);
    for (const a of [0.9, 2.4, 3.9, 5.5]) ell(76 + Math.cos(a) * 52, 65 + Math.sin(a) * 52, 1.5, 1.5, 1, 0);
  });
  const focus = bake(() => {
    ell(76, 65, 9, 9, ball(76, 65, 9, 9, 0.35, 1), 3);
    ell(76, 65, 5, 5, 0, 1);
    ell(76, 65, 2.5, 2.5, 1, 0);
  });
  function scene(f) {
    put(dish);
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24, r = 12 + u * 33;
      const ring = arcP(76, 65, r, r, 0, TAU, 60);
      line(ring, u < 0.7 ? 4 : 3, 1);
      line(ring, u < 0.7 ? 2 : 1, 2);
    }
    put(focus);
    const u = (f % 24) / 24;
    for (let k = 0; k < 2; k++) {
      const r = 62 + k * 6 + u * 6;
      if (r < 72) line(arcP(76, 65, r, r, -0.35 - 0.1 * k, 0.25 + 0.1 * k), 2, 1);
    }
    twinkle(f, 6, 36, 34, 7);
    twinkle(f, 30, 115, 96, 6);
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
return street_park_acoustic_dish_mono;
},
function(){
const sci_bioluminescence_flask_mono = (() => {
  // 振ると蒼く光る発光バクテリアの三角培養瓶　12fps・48コマ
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
  function lin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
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

  function scene(f) {
    const a = 0.085 * wave(f, 2), ca = Math.cos(a), sa = Math.sin(a);
    const R = (x, y) => [78 + (x - 78) * ca - (y - 136) * sa, 136 + (x - 78) * sa + (y - 136) * ca];
    const M = pts => pts.map(q => R(q[0], q[1]));
    const glow = 0.5 + 0.5 * wave(f, 4);
    const body = M([[66, 30], [90, 30], [90, 62], [124, 120], [126, 130], [119, 137], [37, 137], [30, 130], [32, 120], [66, 62]]);
    // 広がる光の波
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24, c = R(78, 106), r = 50 + u * 17;
      for (let i = 0; i < 26; i++) {
        const t = TAU * i / 26 + k * 0.12;
        const x = c[0] + Math.cos(t) * r, y = c[1] + Math.sin(t) * r * 0.72;
        if (y < 140) beads([[x, y, u < 0.6 ? 1.4 : 0.8]], 1.1);
      }
    }
    poly(body, (x, y) => (hash(x, y) > 0.985 ? 1 : 0.04), 3);
    // 発光する培養液
    const c = R(78, 108);
    const liquid = [];
    for (let i = 0; i <= 7; i++) {
      const u = i / 7, x = 50 + u * 56;
      liquid.push(R(x, 87 + Math.sin(u * 7 + f / 48 * TAU * 2) * 2.4 - (u - 0.5) * 60 * a));
    }
    liquid.push(R(121, 121), R(122, 130), R(117, 133), R(39, 133), R(34, 130), R(35, 121));
    const rr = 30 + glow * 13;
    poly(liquid, (x, y) => {
      const d = Math.hypot((x - c[0]) / 1.25, y - c[1]) / rr;
      const swirl = Math.sin((x + y) * 0.17 + d * 6 - f / 48 * TAU) * 0.13;
      return clamp((d + swirl - 0.3) * 1.45);
    }, 1);
    line(liquid.slice(0, 8), 3, 1);
    line(liquid.slice(0, 8).map(q => [q[0], q[1] + 3]), 1, 2);
    // 光る菌の粒
    for (let i = 0; i < 12; i++) {
      const u = ((f + i * 4) % 48) / 48;
      const q = R(48 + (i * 29) % 60 + Math.sin(u * TAU + i) * 3, 130 - u * 36);
      beads([[q[0], q[1], i % 3 === 0 ? 1.6 : 0.8]], 1);
    }
    line(M([[68, 64], [40, 119]]), 3, 2);
    line(M([[70, 36], [70, 56]]), 3, 2);
    line(M([[38, 124], [40, 129]]), 3, 2);
    for (let y = 97; y < 125; y += 9) line(M([[112, y], [104, y]]), 1, 2);
    // 口とコルク栓
    tube(M([[65, 31], [91, 31]]), 4, (x, y, u) => (u > 0.5 ? 0.35 : 0), 2);
    poly(M([[68, 14], [88, 14], [86, 27], [70, 27]]), lin(68, 0, 88, 0, 0.25, 0.75), 2);
    for (const [x, y] of [[73, 18], [80, 22], [83, 17], [76, 24]]) line(M([[x, y], [x + 1, y]]), 2, 1);
    twinkle(f, 4, c[0] - 8, c[1] - 6, 9);
    twinkle(f, 28, c[0] + 16, c[1] + 10, 7);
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
return sci_bioluminescence_flask_mono;
}
]);
