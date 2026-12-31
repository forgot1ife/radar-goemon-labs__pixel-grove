window.pixelBatch("8711-mono",[
function(){
const terr_badlands_hoodoo_stripes_mono = (() => {
  // 橙と白の縞層が削り出された悪地の岩丘　12fps・48コマ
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

  function strata(x, y) {
    const h = y + Math.sin(x * 0.09) * 2.2 + Math.sin(x * 0.31) * 0.8;
    const k = ((Math.floor(h / 8) % 5) + 5) % 5, r = h - Math.floor(h / 8) * 8;
    if (r < 1.3) return 1;
    if (k === 0) return 0.02;
    if (k === 1) return 0.5;
    if (k === 2) return (x + y * 2) % 6 < 2 ? 0.95 : 0.12;
    if (k === 3) return 0.78;
    return hash(x, y) > 0.82 ? 1 : 0.2;
  }
  const shaded = (cx, w) => (x, y) => {
    const s = strata(x, y), u = (x - cx) / w;
    return s >= 1 ? 1 : clamp(s + (u > 0.3 ? 0.28 : u < -0.45 ? -0.18 : 0));
  };
  function spire(cx, top, w, capw) {
    const pts = [];
    for (let y = top + 8; y <= 112; y += 8) {
      const t = (y - top) / (112 - top);
      pts.push([cx - w * (0.55 + t * 0.55) - (Math.floor(y / 8) % 2 ? 2.5 : -0.5), y]);
    }
    const rs = pts.map(q => [2 * cx - q[0] + (Math.floor(q[1] / 8) % 2 ? -1 : 1), q[1]]).reverse();
    poly(pts.concat(rs), shaded(cx, w), 2);
    for (let y = top + 16; y < 112; y += 23) {
      line([[cx - w * 0.3, y], [cx - w * 0.36, y + 9], [cx - w * 0.26, y + 17]], 1, 1);
      line([[cx + w * 0.35, y + 6], [cx + w * 0.4, y + 20]], 2, 1);
    }
    // 硬い笠岩
    poly([[cx - capw, top + 9], [cx - capw * 0.8, top + 1], [cx - 2, top - 2], [cx + capw * 0.75, top], [cx + capw, top + 7], [cx + capw * 0.4, top + 11], [cx - capw * 0.5, top + 11]],
      lin(cx - capw, top, cx + capw, top + 11, 0.05, 0.85), 2);
  }
  const land = bake(() => {
    spire(42, 44, 13, 13);
    spire(77, 17, 15, 14);
    spire(112, 38, 14, 16);
    const mesa = [[16, 108], [24, 98], [33, 101], [46, 88], [58, 100], [66, 94], [76, 106], [90, 90], [99, 98], [108, 94], [122, 104], [132, 96], [140, 110], [144, 126], [12, 126]];
    poly(mesa, shaded(78, 80), 3);
    for (const [x, y] of [[30, 103], [47, 92], [68, 98], [91, 94], [110, 98], [132, 101]]) {
      line([[x, y], [x - 3, y + 10], [x - 2, y + 23]], 2, 1);
      line([[x + 2, y + 2], [x - 1, y + 10], [x, y + 20]], 1, 2);
      line([[x + 2, y + 12], [x + 6, y + 23]], 1, 1);
    }
    poly([[12, 126], [144, 126], [138, 141], [19, 141]], (x, y) => (hash(x >> 1, y >> 1) > 0.7 ? 0.95 : 0.65), 3);
    for (const [x, y, r] of [[27, 126, 6], [56, 128, 4], [103, 127, 7], [128, 128, 4]]) ell(x, y, r, r * 0.7, ball(x, y, r, r * 0.7, 0, 0.8), 2);
  });
  function scene(f) {
    put(land);
    for (let i = 0; i < 14; i++) {
      const u = ((f + i * 24 / 7) % 48) / 48;
      const x = 16 + ((i * 41) % 60) + u * 68;
      const y = 26 + (i * 23) % 70 - u * 14 + Math.sin(u * TAU + i) * 3;
      if (u < 0.92) beads([[x, y, i % 3 ? 0.8 : 1.5]], 1.1);
    }
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48, x = 14 + u * 92, y = k ? 30 : 74;
      if (u > 0.08 && u < 0.85) {
        const p = bez([x, y], [x + 8, y - 6], [x + 16, y + 3], [x + 26, y - 3]);
        line(p, 3, 1); line(p, 1, 2);
      }
    }
    twinkle(f, 12, 72, 20, 6);
    twinkle(f, 36, 36, 48, 5);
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
return terr_badlands_hoodoo_stripes_mono;
},
function(){
const bg_lighthouse_storm_waves_mono = (() => {
  // 荒波と稲光に立ち向かう岬の白灯台の夜景　12fps・48コマ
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

  const frameP = [[18, 14], [138, 14], [143, 19], [143, 137], [138, 142], [18, 142], [13, 137], [13, 19]];
  const sky = bake(() => {
    poly(frameP, (x, y) => {
      const n = Math.sin(x * 0.07 + y * 0.03) + Math.sin(x * 0.031 - y * 0.11) + Math.sin((x + y) * 0.13) * 0.4;
      return y < 62 && n > 0.75 ? (n > 1.5 ? 0.55 : 0.78) : 0.96;
    }, 2);
    for (const [x, y] of [[24, 68], [33, 82], [126, 66], [117, 78], [134, 88], [22, 94]]) px(x, y, 2);
  });
  const tower = bake(() => {
    // 黒岩の岬
    const rock = [[13, 139], [22, 112], [34, 108], [42, 96], [54, 93], [76, 95], [84, 104], [94, 108], [99, 124], [110, 139]];
    poly(rock, lin(30, 95, 100, 139, 0.55, 1), 1);
    line(rock, 1, 2);
    for (const p of [[[42, 98], [36, 112], [40, 124]], [[58, 96], [52, 108], [57, 120], [50, 134]], [[76, 98], [72, 112], [82, 126]], [[30, 111], [25, 126]]]) line(p, 1, 2);
    // 灯台
    poly([[53, 96], [57, 48], [73, 48], [78, 96]], cyl(52, 80, 0, 0.75), 2);
    poly([[55.5, 66], [74.5, 66], [75.5, 76], [54.5, 76]], cyl(52, 80, 0.75, 1), 0);
    poly([[60, 96], [60, 86], [65, 82], [70, 86], [70, 96]], 0.95, 1);
    for (const y of [56, 71]) poly([[63, y - 2], [68, y - 2], [68, y + 4], [63, y + 4]], y === 71 ? 0 : 1, 1);
    poly([[51, 44], [79, 44], [79, 49], [51, 49]], 0.15, 2);
    for (let x = 54; x < 79; x += 5) line([[x, 45], [x, 48]], 1, 1);
    poly([[57, 31], [73, 31], [73, 43], [57, 43]], 0, 2);
    line([[62, 31], [62, 43]], 1, 1); line([[68, 31], [68, 43]], 1, 1);
    poly([[54, 31], [65, 20], [76, 31]], lin(54, 20, 76, 31, 0.3, 0.9), 2);
    line([[56, 29], [65, 21]], 1, 2);
    line([[65, 20], [65, 17]], 2, 2);
  });
  function scene(f) {
    put(sky);
    // 回る光条
    const a = f / 48 * TAU, cx = Math.cos(a), front = Math.sin(a);
    for (const s of [1, -1]) {
      const reach = cx * s * 90, half = 5 + Math.abs(cx) * 9;
      if (Math.abs(reach) < 8) continue;
      const tx = 65 + reach, ty = 37 + front * s * 10;
      const cone = [[65, 35], [tx, ty - half], [tx, ty + half], [65, 39]];
      poly(cone, (x, y) => {
        if (x < 16 || x > 140 || y < 17) return null;
        const d = Math.abs(x - 65) / 90;
        return Math.min(0.9, d * 0.85 + Math.abs(y - (37 + (ty - 37) * d * 90 / Math.abs(reach))) / (half + 2) * d * 0.3);
      }, "in");
    }
    // 稲光
    if (f < 3 || (f >= 5 && f < 8) || (f >= 27 && f < 30)) {
      const b = f >= 27 ? [[34, 17], [27, 34], [35, 36], [24, 58], [30, 59], [22, 74]] : [[118, 17], [107, 35], [117, 38], [101, 60], [109, 61], [97, 80]];
      line(b, 5, 2); line(b.slice(2, 4).concat([[b[3][0] + 14, b[3][1] + 8]]), 2, 2);
    }
    put(tower);
    if (front > 0.6) spark(65, 37, Math.round((front - 0.6) * 24));
    // 荒波
    const ph = f / 48 * TAU;
    for (const [base, amp, len, sp, tone] of [[113, 5, 36, 1, 0.55], [125, 6, 46, -1, 0.7], [135, 3, 30, 1, 0.45]]) {
      const top = [];
      for (let x = 15; x <= 141; x += 3) {
        const t = x / len * TAU + ph * sp * 2 + base;
        let y = base - Math.pow(Math.abs(Math.sin(t / 2)), 2.2) * amp * 1.7;
        if (base === 113 && x < 92) y += 17 * clamp((92 - x) / 14);
        top.push([x, y]);
      }
      const body = tone + 0.25, shift = Math.round(ph * sp * 6);
      for (let i = 1; i < top.length; i++) {
        const [x0, y0] = top[i - 1], [x1, y1] = top[i];
        for (let x = x0; x < x1; x++) {
          for (let y = Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)); y <= 140; y++) {
            px(x, y, y % 4 === 0 && (x + Math.floor(y / 3) * 5 + shift + 34) % 17 < 6 ? 2 : ink(body, x, y));
          }
        }
      }
      line(top, 3, 2);
      line(top.map(q => [q[0], q[1] + 4]), 1, 2);
    }
    // 岩に砕ける白波
    const u = (f % 24) / 24;
    for (let i = 0; i < 15; i++) {
      const an = -2.5 + i * 0.16, d = 5 + u * (18 + (i * 7) % 13);
      const x = 99 + Math.cos(an + 0.7) * d, y = 120 + Math.sin(an) * d + u * u * 14;
      const r = (1 - u) * (i % 3 ? 2 : 3.4);
      if (r > 0.6) beads([[x, y, r]], 0.9);
    }
    line(frameP.concat([frameP[0]]), 3, 1);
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
return bg_lighthouse_storm_waves_mono;
},
function(){
const sport_swimming_hand_paddles_mono = (() => {
  // 水を掴む穴あき青い水泳トレーニングパドル　12fps・48コマ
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

  function paddle(cx, cy, s) {
    const X = v => cx + v * s, Y = v => cy + v;
    const shape = [[-22, 44], [-28, 24], [-27, -4], [-38, -12], [-40, -23], [-31, -24], [-25, -17], [-23, -40], [-17, -46], [-11, -41], [-9, -36], [-6, -50], [1, -54], [7, -49], [9, -38], [12, -47], [19, -48], [23, -41], [25, -26], [27, 2], [25, 28], [17, 45], [-2, 49]].map(q => [X(q[0]), Y(q[1])]);
    poly(shape.map(q => [q[0] + 3 * s, q[1] + 3]), 0.95, 2);
    poly(shape, ball(cx, cy, 44, 58, 0.12, 0.72), 3);
    line(shape.slice(9, 15).map(q => [q[0], q[1] + 4]), 2, 2);
    // 通水穴
    for (const [x, y, r] of [[-16, -34, 3.5], [0, -40, 4], [15, -34, 3.5], [-13, -20, 4], [3, -23, 4.5], [17, -18, 3.5], [-31, -19, 2.6], [-15, 10, 4.5], [2, 9, 5], [17, 8, 4], [-13, 39, 3], [10, 37, 3.5]]) {
      ell(X(x), Y(y), r, r, 0.96, 1);
      line(arcP(X(x), Y(y), r - 1, r - 1, 0.1, 1.7), 1, 2);
    }
    // 指と手首のシリコンバンド
    for (const [y, w] of [[-9, 25], [26, 24]]) {
      const band = bez([X(-w - 2), Y(y)], [X(-9), Y(y - 7)], [X(9), Y(y - 7)], [X(w + 2), Y(y)], 10);
      tube(band, 4.2, (a, b) => ((a + b * 2) % 7 < 2 ? 0.55 : 0), 2);
      line(band.map(q => [q[0], q[1] - 2]), 1, 2);
    }
  }
  const left = bake(() => paddle(46, 72, 0.86));
  const right = bake(() => paddle(110, 80, -0.86));
  function scene(f) {
    const d = 6 * wave(f, 2);
    put(left, 0, d);
    put(right, 0, -d);
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 16 / 3) % 24) / 24;
      const x = [13, 143, 78, 20, 136, 77, 45, 108, 80][i] + (i % 2 ? 1 : -1) * u * 3;
      const y = [52, 46, 36, 112, 116, 90, 134, 22, 120][i] + u * u * 14 - (i === 6 ? 8 : 0);
      if (u < 0.85) beads([[x, y, 2.2 - u * 1.4], [x, y - 3, 0.8]], 1.3);
    }
    twinkle(f, 6, 28, 46 + d, 8);
    twinkle(f, 30, 124, 54 - d, 8);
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
return sport_swimming_hand_paddles_mono;
},
function(){
const cloth_indian_mojari_shoes_mono = (() => {
  // 金糸と鏡粒の刺繍が輝く紅色の反りつま先靴　12fps・48コマ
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

  function flower(x, y, r) {
    for (let k = 0; k < 5; k++) {
      const a = TAU * k / 5 - 1.57;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.55, r * 0.55, 0, 1);
    }
    ell(x, y, 1.6, 1.6, 0, 1);
  }
  function shoe(dx, dy) {
    const T = pts => pts.map(q => [q[0] + dx, q[1] + dy]);
    const curl = T(bez([36, 46], [8, 46], [2, 12], [22, 8]).concat(bez([22, 8], [38, 5], [40, 24], [27, 25]).slice(1)));
    const upper = T(bez([20, 39], [28, 46], [40, 38], [54, 37]).concat(bez([66, 37], [72, 52], [96, 50], [104, 30]).slice(1), [[115, 34], [119, 52], [116, 63]], bez([116, 63], [86, 70], [40, 69], [20, 52]).slice(1)));
    tube(curl, 5, (x, y, u) => (u > 0.45 ? 0.95 : 0.65), 2);
    line(curl.map(q => [q[0], q[1] - 1]), 1, 2);
    poly(upper, ball(76 + dx, 46 + dy, 56, 30, 0.55, 0.95), 3);
    // 履き口
    poly(T(bez([54, 39], [66, 51], [94, 50], [104, 32]).concat(bez([104, 32], [94, 40], [70, 41], [54, 39]).slice(1))), lin(60 + dx, 0, 104 + dx, 0, 0.1, 0.45), 2);
    // 靴底
    const sole = T(bez([21, 55], [40, 71], [88, 74], [117, 65]));
    tube(sole.concat(T([[118, 66]])), 3.5, 0.08, 2);
    for (let x = 0; x < sole.length - 1; x += 2) line([sole[x], [sole[x][0] + 1, sole[x][1] + 2]], 1, 1);
    // 金糸の刺繍と鏡粒
    const trim = T(bez([24, 46], [42, 66], [86, 68], [113, 58], 30));
    for (let i = 0; i < trim.length; i += 2) ell(trim[i][0], trim[i][1], 1.3, 1.3, 0, 0);
    const vine = T(bez([22, 41], [40, 58], [56, 42], [70, 55], 24));
    for (let i = 0; i < vine.length - 1; i += 2) line([vine[i], vine[i + 1]], 1, 2);
    flower(45 + dx, 53 + dy, 4.5);
    flower(73 + dx, 57 + dy, 5);
    flower(101 + dx, 49 + dy, 5.5);
    for (const [x, y] of [[59, 58], [87, 60], [110, 38], [33, 47]]) {
      ell(x + dx, y + dy, 3, 3, 0, 1);
      ell(x + dx + 1, y + dy + 1, 1.2, 1.2, 1, 0);
    }
    line(T([[106, 33], [113, 36]]), 2, 2);
  }
  const back = bake(() => shoe(21, 14));
  const front = bake(() => shoe(5, 68));
  function scene(f) {
    const a = Math.round(1.4 * wave(f, 2)), b = Math.round(1.4 * wave(f, 2, 2.2));
    put(back, 0, a);
    put(front, 0, b);
    twinkle(f, 0, 41, 27 + a, 8);
    twinkle(f, 24, 25, 81 + b, 8);
    twinkle(f, 12, 122, 63 + a, 6);
    twinkle(f, 36, 106, 117 + b, 6);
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
return cloth_indian_mojari_shoes_mono;
},
function(){
const drink_italian_chinotto_soda_mono = (() => {
  // 苦み柑橘と氷が香る深い琥珀のキノット杯　12fps・48コマ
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

  const inW = y => 35 - (y - 36) * 0.085;
  const glass = bake(() => {
    const out = [[35, 32], [113, 32], [104, 139], [99, 143], [49, 143], [44, 139]];
    poly(out, 0.04, 3);
    // 琥珀色の液
    const liq = [];
    for (let y = 54; y <= 126; y += 12) liq.push([74 - inW(y) + 2, y]);
    for (let y = 126; y >= 54; y -= 12) liq.push([74 + inW(y) - 2, y]);
    poly(liq, (x, y) => {
      const u = (x - 74) / inW(y);
      return 0.93 - Math.max(0, 1 - Math.abs(u + 0.45) * 2.4) * 0.45 - Math.max(0, 1 - Math.abs(u - 0.6) * 4) * 0.25 + (y > 110 ? 0.06 : 0);
    }, 1);
    // 切子模様と厚い底
    for (let x = 48; x <= 94; x += 13) {
      line([[x, 127], [x + 7, 112], [x + 13, 127]], 1, 2);
      line([[x + 3, 127], [x + 7, 119], [x + 10, 127]], 1, 2);
    }
    line([[47, 128], [101, 128]], 2, 2);
    poly([[48, 132], [100, 132], [97, 139], [51, 139]], lin(48, 0, 100, 0, 0.1, 0.6), 1);
    line([[55, 135], [70, 135]], 2, 2);
  });
  function cube(x, y, a, s) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s;
    const p = [[x - c + d, y - d - c], [x + c + d, y + d - c], [x + c - d, y + d + c], [x - c - d, y - d + c]];
    poly(p, lin(x - s, y - s, x + s, y + s, 0.05, 0.6), 2);
    line([[p[0][0] + 2, p[0][1] + 3], [p[1][0] - 3, p[1][1] + 3], [p[2][0] - 3, p[2][1] - 2]], 1, 2);
    line([[p[0][0] + 3, p[0][1] + 6], [p[0][0] + 3, p[0][1] + 10]], 2, 2);
  }
  const garnish = bake(() => {
    // 緑の柑橘輪切り
    ell(106, 37, 27, 27, 0.92, 3);
    ell(106, 37, 22, 22, 0.02, 1);
    for (let k = 0; k < 8; k++) {
      const a = TAU * k / 8 + 0.2, b = a + TAU / 8 - 0.16;
      poly([[106 + Math.cos(a + 0.08) * 4, 37 + Math.sin(a + 0.08) * 4], [106 + Math.cos(a) * 18, 37 + Math.sin(a) * 18], [106 + Math.cos((a + b) / 2) * 20, 37 + Math.sin((a + b) / 2) * 20], [106 + Math.cos(b) * 18, 37 + Math.sin(b) * 18]],
        (x, y) => (hash(x, y) > 0.8 ? 0.8 : 0.28), 1);
    }
    ell(106, 37, 3, 3, 0, 1);
    // ミントの葉
    for (const [cx, cy, rot, rx] of [[47, 25, 0.55, 17], [62, 19, -0.5, 14]]) {
      ell(cx, cy, rx, 8.5, ball(cx, cy, rx, 10, 0.25, 0.85), 2, rot);
      const c = Math.cos(rot), s = Math.sin(rot);
      line([[cx - c * rx * 0.8, cy - s * rx * 0.8], [cx + c * rx * 0.8, cy + s * rx * 0.8]], 1, 2);
      for (let k = -1; k <= 1; k++) line([[cx + c * k * 6, cy + s * k * 6], [cx + c * (k * 6 + 4) - s * 5, cy + s * (k * 6 + 4) + c * 5]], 1, 2);
    }
  });
  function scene(f) {
    put(glass);
    const b = 1.8 * wave(f, 2);
    cube(61, 63 + b, 0.3 + 0.05 * wave(f, 1), 12);
    cube(86, 70 - b, -0.45, 11);
    cube(70, 88 + b * 0.6, 0.75, 10);
    line([[41, 54], [58, 52], [74, 55], [90, 52], [107, 54]], 3, 2);
    line([[42, 57], [106, 57]], 1, 1);
    for (let i = 0; i < 17; i++) {
      const u = ((f * (i % 3 === 0 ? 2 : 1) + i * 13) % 48) / 48;
      const y = 124 - u * 68;
      const x = 74 + ((i * 37) % 54 - 27) * (0.85 + u * 0.1) + Math.sin(u * 14 + i) * 1.5;
      beads([[x, y, i % 4 === 0 ? 1.6 : 0.6]], 0.8);
    }
    line([[39, 38], [46, 122]], 3, 2);
    line([[44, 38], [45, 48]], 1, 2);
    put(garnish);
    line([[35, 32], [80, 32]], 2, 1);
    twinkle(f, 10, 44, 66, 7);
    twinkle(f, 34, 96, 112, 6);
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
return drink_italian_chinotto_soda_mono;
},
function(){
const toy_wooden_castle_blocks_mono = (() => {
  // 赤青の三角屋根が映える木製の城積み木セット　12fps・48コマ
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

  const wood = (x0, x1) => {
    const s = cyl(x0, x1, 0, 0.62);
    return (x, y) => clamp(s(x) + (Math.sin(y * 0.55 + Math.sin(x * 0.17) * 3) > 0.93 ? 0.45 : 0));
  };
  const flat = (x, y) => (Math.sin(y * 0.7 + Math.sin(x * 0.09) * 4) > 0.94 ? 0.6 : hash(x, y) > 0.97 ? 0.5 : 0.04);
  function arch(x, y, w, h, d) {
    poly([[x - w, y + h], [x - w, y]].concat(arcP(x, y, w, w, Math.PI, TAU, 10), [[x + w, y + h]]), d, 2);
  }
  function cone(cx, y, w, h, t) {
    poly([[cx - w, y], [cx, y - h], [cx + w, y]].concat(arcP(cx, y, w, 6, 0, Math.PI, 10)), t, 3);
    line([[cx - w * 0.55, y - 2], [cx - 2, y - h + 8]], 2, 2);
    line(arcP(cx, y - 1, w - 2, 5, 0.2, 2.9), 1, 2);
    ell(cx, y - h - 2, 3.5, 3.5, ball(cx, y - h - 2, 3.5, 3.5, 0, 0.7), 2);
  }
  const castle = bake(() => {
    // 中央の門
    poly([[48, 72], [108, 72], [108, 128], [48, 128]], flat, 3);
    for (let x = 48; x < 108; x += 16) poly([[x, 63], [x + 10, 63], [x + 10, 72], [x, 72]], flat, 2);
    line([[49, 92], [107, 92]], 2, 1); line([[49, 94], [107, 94]], 1, 2);
    arch(78, 110, 13, 18, 0.93);
    line(arcP(78, 110, 16, 16, Math.PI, TAU, 14), 2, 1);
    line([[78, 99], [78, 126]], 1, 2); line([[71, 102], [71, 126]], 1, 2); line([[85, 102], [85, 126]], 1, 2);
    px(75, 115, 2); px(81, 115, 2);
    arch(63, 81, 3.5, 6, 0.95); arch(93, 81, 3.5, 6, 0.95);
    // 中央の屋根
    cone(78, 62, 23, 28, lin(56, 0, 100, 0, 0.55, 1));
    for (const [cx, hi] of [[34, true], [122, false]]) {
      poly([[cx - 17, 67], [cx + 17, 67], [cx + 17, 125]].concat(arcP(cx, 125, 17, 5, 0, Math.PI, 8), [[cx - 17, 125]]), wood(cx - 17, cx + 17), 3);
      line(arcP(cx, 74, 17, 4, 0.1, 3.04), 1, 1);
      line(arcP(cx, 112, 17, 4, 0.1, 3.04), 1, 1);
      arch(cx, 86, 5, 9, 0.95);
      line([[cx, 82], [cx, 94]], 1, 2); line([[cx - 4, 89], [cx + 4, 89]], 1, 2);
      cone(cx, 67, 22, 36, hi ? (x, y) => ((x + y) % 6 < 3 ? 0.9 : 0.15) : (x, y) => (y % 7 < 1 || (x + (Math.floor(y / 7) % 2) * 4) % 8 < 1 ? 1 : x > cx + 5 ? 0.6 : 0.22));
    }
    // 手前の土台積み木
    for (const [x0, x1, t] of [[13, 45, 0.6], [48, 62, 0.02], [94, 108, 0.3], [111, 143, 0.02]]) {
      poly([[x0, 130], [x1, 130], [x1, 143], [x0, 143]], t, 2);
      line([[x0 + 2, 132], [x1 - 2, 132]], 1, 2);
      ell((x0 + x1) / 2, 137, 2.5, 2.5, t > 0.5 ? 0 : 1, 0);
    }
  });
  function scene(f) {
    put(castle);
    line([[78, 33], [78, 14]], 3, 1);
    const top = [], bot = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6, w = Math.sin(u * 5.5 - f / 48 * TAU * 4) * 2.6 * u;
      top.push([79 + u * 27, 14 + w + u * 2]);
      bot.push([79 + u * 27, 26 + w - u * 3]);
    }
    poly(top.concat(bot.reverse()), (x, y) => ((x - y + 200) % 6 < 2 ? 0.2 : 0.95), 2);
    twinkle(f, 6, 26, 50, 7);
    twinkle(f, 22, 118, 48, 6);
    twinkle(f, 36, 90, 76, 5);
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
return toy_wooden_castle_blocks_mono;
},
function(){
const deco_mexican_tin_heart_milagro_mono = (() => {
  // 炎と翼が彫られた鮮やかな赤のブリキハート飾り　12fps・48コマ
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

  const heart = (s, cy) => {
    const p = [];
    for (let i = 0; i < 40; i++) {
      const t = TAU * i / 40, c = Math.cos(t);
      p.push([78 + 16 * Math.pow(Math.sin(t), 3) * s, cy - (13 * c - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s]);
    }
    return p;
  };
  const wings = bake(() => {
    for (const s of [-1, 1]) {
      const X = v => 78 + s * v;
      for (const [y0, len, drop] of [[61, 61, -13], [72, 59, -5], [83, 53, 3], [93, 45, 10]]) {
        tube([[X(30), y0 + 4], [X(52), y0 + drop * 0.4], [X(len), y0 + drop]], 6, (x, y, u) => (u > 0.6 ? 0.35 : 0.04), 2);
        line([[X(36), y0 + 3], [X(52), y0 + drop * 0.4], [X(len - 4), y0 + drop]], 1, 1);
        for (let k = 44; k < len - 6; k += 7) px(X(k), y0 + drop * (k / len) + 3, 1);
      }
    }
  });
  const body = bake(() => {
    const outer = heart(2.75, 80);
    poly(outer, ball(78, 80, 46, 46, 0.45, 0.95), 3);
    line(heart(2.3, 80).concat([heart(2.3, 80)[0]]), 2, 2);
    const dots = heart(2.53, 80);
    for (let i = 1; i < 40; i += 2) ell(dots[i][0], dots[i][1], 1.3, 1.3, 0, 1);
    line(heart(2.05, 80).concat([heart(2.05, 80)[0]]), 1, 1);
    for (const s of [-1, 1]) line(bez([78 + s * 10, 66], [78 + s * 34, 56], [78 + s * 30, 84], [78 + s * 18, 80]), 2, 2);
    // 中央の花と石
    for (let k = 0; k < 8; k++) {
      const a = TAU * k / 8;
      ell(78 + Math.cos(a) * 12, 84 + Math.sin(a) * 12, 6, 3.6, 0.05, 1, a);
      line([[78 + Math.cos(a) * 9, 84 + Math.sin(a) * 9], [78 + Math.cos(a) * 14, 84 + Math.sin(a) * 14]], 1, 1);
    }
    ell(78, 84, 8, 8, ball(78, 84, 8, 8, 0.1, 0.95), 2);
    line([[74, 82], [76, 80]], 2, 2);
    // 下の吊り飾り
    line([[78, 120], [78, 128]], 4, 1); line([[78, 121], [78, 127]], 1, 2);
    ell(78, 134, 7, 7, ball(78, 134, 7, 7, 0, 0.75), 2);
    ell(78, 134, 2.5, 2.5, 1, 0);
  });
  function scene(f) {
    put(wings);
    // 黄金の炎
    const tongue = (x, y, w, h, ph, lean) => {
      const s = Math.sin(f / 48 * TAU * 4 + ph) * 3 + lean;
      const p = bez([x - w, y], [x - w * 1.3, y - h * 0.45], [x + s, y - h * 0.5], [x + s * 1.3, y - h], 10)
        .concat(bez([x + s * 1.3, y - h], [x + w * 0.6, y - h * 0.55], [x + w * 1.4, y - h * 0.4], [x + w, y], 10));
      poly(p, 0, 3);
      poly(p.map(q => [x + (q[0] - x) * 0.45, y - 2 + (q[1] - y) * 0.55]), 0.4, 1);
    };
    tongue(63, 50, 8, 28, 1.8, -9);
    tongue(93, 50, 8, 28, 4, 9);
    tongue(78, 50, 11, 36, 0, 3);
    put(body);
    tube([[62, 47], [70, 52], [86, 52], [94, 47]], 3.5, (x, y) => ((x % 5) < 2 ? 0.8 : 0.05), 2);
    twinkle(f, 0, 75, 26, 8);
    twinkle(f, 12, 22, 55, 8);
    twinkle(f, 24, 56, 68, 7);
    twinkle(f, 36, 134, 55, 8);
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
return deco_mexican_tin_heart_milagro_mono;
},
function(){
const mat_raw_indigo_sashiko_skein_mono = (() => {
  // 刺し子用の生成りと藍の太綿糸の綛二束　12fps・48コマ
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

  function skein(a, b, dark) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const P = (s, o) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o];
    const half = s => 13 + 10 * Math.sin(Math.PI * s / L) - 6 * Math.exp(-Math.pow((s - L / 2) / 12, 2));
    const pts = [], other = [];
    for (let i = 0; i <= 24; i++) {
      const s = L * i / 24;
      pts.push(P(s, half(s)));
      other.push(P(s, -half(s)));
    }
    const shape = pts.concat([P(L + 7, 7), P(L + 9, 0), P(L + 7, -7)], other.reverse(), [P(-7, -7), P(-9, 0), P(-7, 7)]);
    poly(shape, (x, y) => {
      const s = (x - a[0]) * ux + (y - a[1]) * uy, o = -(x - a[0]) * uy + (y - a[1]) * ux;
      const h = half(clamp(s / L) * L), v = o / h;
      const strand = (((o + Math.sin(s / L * 7) * 5 + s * 0.22) % 6) + 6) % 6;
      const shade = Math.max(0, v * 0.5) + Math.abs(v) * 0.18;
      if (dark) return strand < 1.4 ? 0.3 + shade * 0.8 : strand < 2.4 ? 1 : 0.78 + shade;
      return strand < 1.2 ? 0.85 : strand < 2.2 ? 0.02 : 0.04 + shade * 0.75;
    }, 3);
    for (const s of [2, L - 2]) line([P(s, half(s) * 0.8), P(s + 3, 0), P(s, -half(s) * 0.8)], 1, dark ? 2 : 1);
    return P;
  }
  const bundle = bake(() => {
    skein([122, 30], [34, 118], false);
    const P = skein([33, 33], [119, 119], true);
    const L = Math.hypot(86, 86);
    // 帯紙
    poly([P(L / 2 - 13, 19), P(L / 2 + 13, 19), P(L / 2 + 13, -19), P(L / 2 - 13, -19)], lin(60, 96, 96, 60, 0.3, 0.02), 3);
    line([P(L / 2 - 10, 17), P(L / 2 - 10, -17)], 1, 1);
    line([P(L / 2 + 10, 17), P(L / 2 + 10, -17)], 1, 1);
    for (const o of [-9, 0, 9]) {
      line([P(L / 2 - 4, o), P(L / 2 + 4, o)], 2, 1);
      line([P(L / 2, o - 4), P(L / 2, o + 4)], 2, 1);
    }
  });
  function scene(f) {
    put(bundle);
    // ゆれる糸端と針
    const s = 5 * wave(f, 2);
    const thread = bez([121, 121], [142, 128 + s], [110, 146 - s], [84, 137 + s * 0.4], 30);
    tube(thread, 2, 0.02, 1.5);
    tube([[20, 139], [60, 134]], 1.6, 0.05, 1.5);
    line([[52, 135], [57, 134]], 1, 1);
    line(bez([56, 134], [66, 126 - s * 0.5], [74, 144], [84, 137 + s * 0.4]), 1, 1);
    // 糸を走る艶
    const u = (f % 24) / 24;
    if (u < 0.75) {
      spark(46 + u * 80, 40 + u * 80, Math.round(3 + 4 * Math.sin(u / 0.75 * Math.PI)));
    }
    twinkle(f, 14, 117, 40, 7);
    twinkle(f, 38, 46, 111, 7);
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
return mat_raw_indigo_sashiko_skein_mono;
},
function(){
const inst_baroque_glass_armonica_mono = (() => {
  // 大小の硝子椀が横軸で回るグラスアルモニカ　12fps・48コマ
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

  const bowls = [[37, 36], [49, 33], [61, 30], [73, 27], [85, 24], [97, 21], [108, 18], [118, 15]];
  const AY = 76;
  const box = bake(() => {
    // 木箱
    poly([[14, 100], [142, 100], [134, 128], [22, 128]], lin(14, 100, 120, 128, 0.25, 0.7), 3);
    poly([[14, 92], [142, 92], [142, 101], [14, 101]], (x, y) => (hash(x >> 3, y) > 0.7 ? 0.5 : 0.08), 3);
    for (let y = 106; y < 126; y += 5) for (let x = 24; x < 132; x += 2) {
      if (hash(x >> 3, y) > 0.35) px(x, y + Math.round(Math.sin(x * 0.11 + y) * 1.4), 1);
    }
    poly([[60, 108], [96, 108], [96, 119], [60, 119]], 0.04, 2);
    line([[66, 113], [90, 113]], 2, 1);
    for (const x of [66, 90]) ell(x, 113, 1.5, 1.5, 1, 0);
    poly([[18, 128], [138, 128], [138, 134], [18, 134]], 0.9, 2);
    for (const x of [26, 130]) poly([[x - 7, 134], [x + 7, 134], [x + 4, 142], [x - 4, 142]], cyl(x - 7, x + 7, 0.1, 0.9), 2);
    // 横軸の支柱
    for (const x of [19, 136]) poly([[x - 4, 72], [x + 4, 72], [x + 5, 93], [x - 5, 93]], cyl(x - 5, x + 5, 0.1, 0.8), 2);
    tube([[14, AY], [141, AY]], 3, (x, y) => (y < AY ? 0.05 : 0.7), 2);
  });
  const stack = bake(() => {
    for (const [x, r] of bowls) {
      // 椀の胴と開いた口
      ell(x - 4, AY, 9, r - 2, lin(x, AY - r, x, AY + r, 0.02, 0.62), 2);
      ell(x + 2, AY, 7.5, r, (a, b, u) => {
        if (u > 0.82) return 0;
        const t = (b - AY) / r;
        return u > 0.68 ? 0.75 : 0.16 + Math.max(0, t) * 0.5;
      }, 2);
      line(arcP(x + 2, AY, 4, r * 0.62, 2.2, 4.1), 2, 2);
    }
    for (const x of [17, 138]) ell(x, AY, 6, 8, ball(x, AY, 6, 8, 0, 0.75), 2);
  });
  function scene(f) {
    put(box);
    put(stack);
    bowls.forEach(([x, r], i) => {
      for (let k = 0; k < 2; k++) {
        const a = f / 48 * TAU * 2 + i * 0.55 + k * Math.PI;
        if (Math.cos(a) < -0.15) continue;
        const gx = x + 2 + Math.cos(a) * 6.6, gy = AY + Math.sin(a) * (r - 1.5);
        line([[gx, gy - 1.5], [gx, gy + 1.5]], 3, 1);
        px(gx, gy, 2); px(gx, gy - 1, 2);
      }
    });
    // 昇る光の輪
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const cx = [46, 82, 110][k] + Math.sin(u * 5 + k) * 3, cy = [36, 46, 54][k] - u * 24;
      const rx = 7 + u * 9, ry = 2.5 + u * 2.6;
      const ring = arcP(cx, cy, rx, ry, 0, TAU, 28);
      if (u < 0.9) { line(ring, u < 0.65 ? 4 : 3, 1); line(ring, u < 0.65 ? 2 : 1, 2); }
    }
    twinkle(f, 8, 39, 52, 7);
    twinkle(f, 24, 88, 62, 6);
    twinkle(f, 40, 118, 42, 6);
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
return inst_baroque_glass_armonica_mono;
},
function(){
const ui_waveform_trim_handles_mono = (() => {
  // 音の波形を左右の黄色い枠で切り抜く編集UI　12fps・48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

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

  const panel = bake(() => {
    poly([[20, 36], [142, 36], [148, 42], [148, 126], [142, 130], [20, 130], [16, 126], [16, 42]].map(q => [q[0] - 3, q[1] + 4]), 0.55, 2);
    poly([[17, 30], [139, 30], [144, 35], [144, 121], [139, 126], [17, 126], [12, 121], [12, 35]], 0.94, 3);
    line([[17, 32], [139, 32]], 1, 2);
    for (let x = 18; x < 140; x += 8) for (let y = 40; y < 120; y += 8) px(x, y, 2);
    line([[17, 78], [139, 78]], 1, 1);
    for (let x = 20; x < 140; x += 10) line([[x, 122], [x, x % 20 ? 123 : 120]], 1, 2);
  });
  function handle(x, dir) {
    poly([[x - 7, 24], [x + 7, 24], [x + 9, 27], [x + 9, 129], [x + 7, 132], [x - 7, 132], [x - 9, 129], [x - 9, 27]], cyl(x - 9, x + 9, 0.0, 0.55), 3);
    for (const [a, b] of [[30, 58], [98, 126]]) {
      for (let y = a; y < b; y += 6) line([[x - 6, y + 4], [x + 6, y - 2]], 2, 1);
    }
    // つまみの矢印
    poly([[x - 5, 64], [x + 5, 64], [x + 5, 92], [x - 5, 92]], 0.95, 1);
    line([[x - 2 * dir, 72], [x + 2 * dir, 78], [x - 2 * dir, 84]], 2, 2);
  }
  function scene(f) {
    put(panel);
    const cyc = f < 8 ? 0 : f < 22 ? (f - 8) / 14 : f < 36 ? 1 : 1 - (f - 36) / 12;
    const k = cyc * cyc * (3 - 2 * cyc);
    const L = Math.round(29 + 10 * k), R = Math.round(127 - 10 * k);
    for (let i = 0; i < 21; i++) {
      const x = 18 + i * 6;
      const env = [8, 15, 25, 13, 31, 20, 11, 27, 37, 22, 34, 16, 29, 36, 14, 24, 9, 30, 18, 12, 7][i];
      const h = Math.round(env * 0.82 + 3 * Math.sin(f / 48 * TAU * 3 + i * 1.7));
      const on = x > L + 9 && x + 2 < R - 9;
      for (let y = 78 - h; y <= 78 + h; y++) for (let a = 0; a < 3; a++) {
        px(x + a, y, on ? (a === 2 ? ink(0.35, x + a, y) : 2) : ink(0.48, x + a, y));
      }
      if (on && k > 0.6) { px(x + 1, 78 - h - 3, 2); px(x + 2, 78 - h - 3, 2); px(x + 1, 78 + h + 3, 2); px(x + 2, 78 + h + 3, 2); }
    }
    line([[L + 8, 36], [R - 8, 36]], 2, 2);
    line([[L + 8, 117], [R - 8, 117]], 2, 2);
    const ph = L + 12 + ((f % 24) / 24) * (R - L - 24);
    line([[ph, 40], [ph, 115]], 4, 1);
    line([[ph, 40], [ph, 115]], 2, 2);
    poly([[ph - 4, 37], [ph + 5, 37], [ph + 1, 44]], 0, 1);
    handle(L, 1);
    handle(R, -1);
    twinkle(f, 24, L - 4, 30, 7);
    twinkle(f, 30, R + 4, 118, 7);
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
return ui_waveform_trim_handles_mono;
}
]);
