window.pixelBatch("8081-mono",[
function(){
const mantis_raptorial_claw_mono = (() => {
  // 鋭い棘が並ぶカマキリの鎌前脚　1bit 12fps 36コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  function limb(x0, y0, x1, y1, r0, rm, r1) {
    const mx = x0 + (x1 - x0) * 0.42, my = y0 + (y1 - y0) * 0.42;
    const tone = cyl(x0, y0, x1, y1, rm, 0.14, 0.98);
    const paint = (x, y) => clamp(tone(x, y) + (hash(x >> 1, y >> 1) > 0.9 ? -0.3 : 0));
    cap(x0, y0, mx, my, r0, rm, paint, 3);
    cap(mx, my, x1, y1, rm, r1, paint, 3);
    cap(mx, my, x1, y1, rm, r1, paint, 0);
    cap(x0, y0, mx, my, r0, rm, paint, 0);
  }
  function thorns(x0, y0, x1, y1, side, n, off, len) {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * side, ny = ux * side;
    for (let k = 0; k < n; k++) {
      const t = L * (0.16 + 0.68 * k / (n - 1)), h = len * (k % 2 ? 0.65 : 1);
      const bx = x0 + ux * t + nx * off, by = y0 + uy * t + ny * off;
      poly([[bx - ux * 4, by - uy * 4], [bx + nx * h + ux * 3, by + ny * h + uy * 3], [bx + ux * 4, by + uy * 4]], "W", 2);
      dot(bx + nx * h + ux * 3, by + ny * h + uy * 3, 1);
    }
  }
  function joint(x, y, r) {
    ell(x, y, r * 0.72, r * 0.72, sph(x, y, r, r, 0.2, 1), 2);
    line(curve([x - r * 0.5, y + 1], [x, y + r * 0.6], [x + r * 0.55, y - 1], 8), "K", 1);
    dot(x - 2, y - 3, 2); dot(x - 1, y - 3, 2);
  }
  function scene(f) {
    const p = f < 8 ? 0 : f < 12 ? (f - 8) / 4 : f < 18 ? 1 : f < 30 ? 1 - (f - 18) / 12 : 0;
    const e = p * p * (3 - 2 * p);
    const breathe = Math.sin(f / 36 * TAU) * 1.5;
    const A = [25, 133], B = [46, 96 + breathe], C = [101 + e * 6, 83 + breathe - e * 3];
    const th = (-116 + e * 62) * Math.PI / 180;
    const D = [C[0] + Math.cos(th) * 50, C[1] + Math.sin(th) * 50];
    // 付け根の節
    limb(A[0], A[1], B[0], B[1], 8, 11, 9);
    joint(A[0], A[1], 9);
    // 腿節と内側の棘
    thorns(B[0], B[1], C[0], C[1], -1, 7, 11, 13);
    limb(B[0], B[1], C[0], C[1], 10, 15, 8);
    line([[B[0] + 8, B[1] - 6], [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2 - 10], [C[0] - 10, C[1] - 4]], "W", 2);
    line([[B[0] + 8, B[1] + 4], [C[0] - 8, C[1] + 5]], "K", 1);
    joint(B[0], B[1], 10);
    // 脛節の鎌
    const side = -1;
    thorns(C[0], C[1], D[0], D[1], side, 5, 5, 9);
    limb(C[0], C[1], D[0], D[1], 8, 7.5, 4.5);
    line([[C[0] + (D[0] - C[0]) * 0.2, C[1] + (D[1] - C[1]) * 0.2 - 2], [C[0] + (D[0] - C[0]) * 0.75, C[1] + (D[1] - C[1]) * 0.75 - 2]], "W", 1);
    // 先端のかぎ爪と跗節
    const hx = D[0] + Math.cos(th - 0.9) * 11, hy = D[1] + Math.sin(th - 0.9) * 11;
    const tx = D[0] + Math.cos(th - 1.9) * 21, ty = D[1] + Math.sin(th - 1.9) * 21;
    const hook = curve(D, [hx, hy], [tx, ty], 10);
    for (let i = 0; i < hook.length - 1; i++) cap(hook[i][0], hook[i][1], hook[i + 1][0], hook[i + 1][1], 4.2 - i * 0.32, 3.9 - i * 0.32, "K", 1);
    line([hook[1], hook[4]], "W", 1);
    joint(C[0], C[1], 9);
    // 振り出しの残像
    if (f >= 9 && f < 14) {
      for (let k = 0; k < 3; k++) {
        const r = 27 + k * 10, arc = [];
        for (let i = 0; i <= 8; i++) {
          const t = th - 0.3 - i * 0.07;
          arc.push([C[0] + Math.cos(t) * r, C[1] + Math.sin(t) * r]);
        }
        line(arc, "K", 2);
      }
    }
    twinkle(f, 13, D[0] + 2, D[1] - 6, 6, 36);
    twinkle(f, 28, B[0] + 30, B[1] - 16, 4, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    g.fill(0);
    scene(f, f / 36 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mantis_raptorial_claw_mono;
},
function(){
const fx_origami_star_confetti_mono = (() => {
  // 立体星折り紙が舞うカラフル祝福効果　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  const TONES = [[1, 0.6], [0.5, 0.06], [0.94, 0.3], [1, 0.75], [0.22, 0]];
  function star(x, y, r, rot, kind) {
    const P = [];
    for (let k = 0; k < 10; k++) {
      const a = rot + k * TAU / 10 - TAU / 4, q = k % 2 ? r * 0.52 : r;
      P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    poly(P, TONES[kind][0], r > 9 ? 3 : 2);
    const [hi, lo] = TONES[kind];
    for (let k = 0; k < 10; k += 2) {
      poly([[x, y], P[k], P[(k + 1) % 10]], lo, 0);
      if (r > 10 || hi < 0.5) line([[x, y], P[k]], hi < 0.5 ? "W" : "K", 1);
      if (r > 9) line([[x, y], P[(k + 1) % 10]], hi < 0.5 ? "W" : "K", 1);
    }
    if (r > 7) { ell(x - r * 0.12, y - r * 0.16, r * 0.14, r * 0.12, "W", 1); }
  }
  function scene(f, a) {
    // 中央の弾ける光
    for (let k = 0; k < 8; k++) {
      const t = k * TAU / 8 + 0.39, p = ((f + k * 6) % 24) / 24;
      const r0 = 22 + p * 8, r1 = 30 + p * 16;
      line([[78 + Math.cos(t) * r0, 80 + Math.sin(t) * r0], [78 + Math.cos(t) * r1, 80 + Math.sin(t) * r1]], "K", p < 0.6 ? 2 : 1);
    }
    for (let k = 0; k < 9; k++) {
      const p = ((f / 48) + k * 4 / 9) % 1, t = k * TAU / 9 - 1.2;
      const d = 20 + 38 * Math.sin(p * Math.PI / 2);
      const x = 78 + Math.cos(t) * d, y = 78 + Math.sin(t) * d * 0.96 + p * p * 9;
      const r = p < 0.2 ? 5 + p * 40 : 13 - (p - 0.2) * 9;
      star(x, y, r, a * (k % 2 ? 1 : -1) + k, k % 5);
    }
    for (let k = 0; k < 16; k++) {
      const p = ((f / 48) * 2 + hash(k, 3)) % 1, t = k * TAU / 16 + 0.1;
      const d = 14 + p * 48, x = 78 + Math.cos(t) * d, y = 78 + Math.sin(t) * d + p * p * 8;
      if (p > 0.9) continue;
      if (k % 3 === 0) ell(x, y, 2, 2, "W", 1);
      else if (k % 3 === 1) line([[x - 2, y - 2], [x + 2, y + 2]], "K", 2);
      else rect(Math.round(x) - 1, Math.round(y) - 1, 4, 3, "K");
    }
    const beat = 1 + Math.sin(a * 2) * 0.07;
    star(78, 80, 27 * beat, Math.sin(a) * 0.22, 0);
    twinkle(f, 6, 69, 68, 6, 48);
    twinkle(f, 22, 116, 50, 5, 48);
    twinkle(f, 37, 42, 104, 5, 48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_origami_star_confetti_mono;
},
function(){
const glass_ointment_slab_mono = (() => {
  // 軟膏を練るガラスの調剤練板　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  const slab = layer(() => {
    // 天板と厚み
    poly([[15, 106], [45, 66], [141, 66], [141, 82], [113, 124], [113, 130], [15, 124]], "K", 3);
    poly([[15, 106], [113, 106], [113, 123], [15, 123]], (x, y) => (y < 109 ? 0.95 : y > 119 ? 0.75 : 0.42 + ((x + y) % 37 < 6 ? 0.35 : 0)), 1);
    poly([[113, 106], [141, 66], [141, 82], [113, 123]], grad(113, 120, 141, 70, 0.18, 0.5), 1);
    poly([[15, 106], [45, 66], [141, 66], [113, 106]], (x, y) => {
      const s = x + y * 0.75;
      if ((s > 112 && s < 122) || (s > 126 && s < 129)) return 1;
      if ((s > 184 && s < 196)) return 1;
      return 0.88 - (y - 66) / 320;
    }, 2);
    line([[17, 106], [112, 106]], "W", 2);
    line([[18, 112], [70, 112]], "W", 1);
  });
  function paste(f, shift) {
    const pts = [[36, 98], [48, 91], [60, 96], [74, 90], [86, 94], [99, 84], [112, 82]];
    const rad = [5, 9, 8, 10, 9, 8, 5];
    for (let i = 0; i < pts.length - 1; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rad[i], rad[i + 1], "K", 3);
    for (let i = 0; i < pts.length - 1; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rad[i], rad[i + 1], "W", 0);
    for (let i = 0; i < pts.length - 1; i++) {
      cap(pts[i][0] + 2, pts[i][1] + rad[i] * 0.55, pts[i + 1][0] + 2, pts[i + 1][1] + rad[i + 1] * 0.55, 2.5, 2.5, 0.68, "in");
    }
    // へらが作る艶すじ
    const c = 70 + shift;
    for (let k = 0; k < 3; k++) {
      line(curve([c - 24, 94 + k * 4 - 4], [c - 8, 85 + k * 4 - 4], [c + 8, 91 + k * 4 - 6], 10), k === 1 ? 0.3 : 0.55, 1);
    }
  }
  function scene(f, a) {
    put(slab);
    const s = Math.round(Math.sin(a) * 12);
    paste(f, s);
    // へら
    const bx = 68 + s, by = 92 - Math.round(s * 0.12);
    ell(bx + 4, by + 7, 18, 3, (x, y) => ((x + y) % 2 ? "K" : null), "in", -0.5);
    cap(bx, by, bx + 40, by - 37, 6.5, 3.5, cyl(bx, by, bx + 40, by - 37, 6, 0.35, 1), 3);
    line([[bx + 1, by - 3], [bx + 36, by - 36]], "W", 1);
    line([[bx + 4, by + 1], [bx + 38, by - 31]], 0.3, 1);
    cap(bx + 40, by - 37, bx + 45, by - 41, 5.5, 5.5, cyl(bx + 40, by - 37, bx + 45, by - 41, 6, 0.4, 1), 2);
    cap(bx + 47, by - 43, bx + 57, by - 52, 6, 7.5, cyl(bx + 47, by - 43, bx + 57, by - 52, 8, 0, 0.45), 3);
    line([[bx + 46, by - 46], [bx + 54, by - 54]], "W", 2);
    ell(bx + 53, by - 48, 1.8, 1.8, "W", 1);
    // へら先の盛り上がり
    ell(bx - 4, by + 3, 9, 5, "W", 2, -0.4);
    line([[bx - 9, by + 5], [bx - 1, by + 1]], 0.55, 1);
    twinkle(f, 4, 122, 72, 5, 48);
    twinkle(f, 20, 44, 88, 5, 48);
    twinkle(f, 32, bx + 22, by - 22, 6, 48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_ointment_slab_mono;
},
function(){
const ceramic_katakuchi_bowl_mono = (() => {
  // 注ぎ口が付いた黒釉の片口抹茶鉢　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  function glaze(x, y) {
    const u = (x - 88) / 47, v = (y - 70) / 66;
    if (u > -0.78 && u < -0.6 && v > 0.14 && v < 0.62) return 0.92;
    if (u > -0.52 && u < -0.46 && v > 0.22 && v < 0.5) return 0.8;
    if (u > 0.72 && v < 0.6) return 0.3;
    const h = hash(x >> 1, y >> 1);
    return h > 0.95 ? 0.7 : 0.06 + Math.max(0, -u) * 0.18;
  }
  const bowl = layer(() => {
    ell(89, 135, 26, 6, grad(64, 130, 114, 140, 0.55, 0.15), 3);
    // 注ぎ口
    poly([[124, 72], [140, 63], [143, 69], [133, 86], [124, 88]], grad(124, 70, 140, 86, 0.35, 0.05), 3);
    line([[126, 73], [139, 65]], "W", 2);
    poly([[42, 74], [136, 74], [133, 94], [124, 112], [110, 126], [100, 132], [78, 132], [68, 126], [54, 112], [45, 94]], glaze, 3);
    line(curve([60, 116], [89, 128], [118, 116], 14), 0.5, 1);
    ell(89, 72, 48, 17, grad(45, 60, 130, 86, 0.55, 0.12), 3);
    line(curve([43, 75], [89, 101], [135, 75], 24), "W", 1);
    ell(89, 72, 42, 13, "K", 0);
  });
  const stand = layer(() => {
    // 茶筅の柄
    poly([[17, 104], [41, 104], [42, 136], [16, 136]], cyl(29, 100, 29, 140, 13, 0.35, 1.05), 3);
    ell(29, 136, 13, 3, 0.4, 2);
    line([[17, 116], [41, 116]], "K", 2);
    line([[17, 119], [41, 119]], "W", 1);
    line([[22, 106], [22, 133]], "W", 2);
  });
  function scene(f, a) {
    put(bowl);
    // 抹茶の水面と泡
    ell(89, 75, 40, 10.5, (x, y) => {
      const w = Math.sin((x - 89) * 0.16 + a * 2) + Math.cos((y - 75) * 0.5 - a);
      return 0.56 + w * 0.1;
    }, 0);
    const foam = [[66, 74], [74, 70], [82, 77], [91, 71], [100, 76], [108, 72], [115, 76], [87, 81], [97, 81], [73, 80], [58, 76], [105, 79]];
    for (let k = 0; k < foam.length; k++) {
      const r = 1.6 + 1.5 * Math.max(0, Math.sin(a * 2 + k * 1.9));
      ell(foam[k][0], foam[k][1], r + 0.6, r, "W", 1);
      if (r > 2.2) dot(foam[k][0] + 1, foam[k][1] + 1, 1);
    }
    put(stand, 3, 0);
    // 穂先
    for (let k = -5; k <= 5; k++) {
      const tip = [32 + k * 3.6, 70 + Math.abs(k) * 1.4];
      const p = curve([32 + k * 1.6, 104], [32 + k * 5.4, 86], tip, 10);
      line(p, "K", 4);
      line(p, k % 2 ? 0.7 : "W", 2);
    }
    for (let k = -2; k <= 2; k++) {
      const p = curve([32 + k * 2, 100], [32 + k * 3, 84], [32 + k * 1.5, 76], 8);
      line(p, "K", 3);
      line(p, "W", 1);
    }
    line([[22, 101], [42, 101]], "K", 5);
    line([[23, 101], [41, 101]], "W", 1);
    // 湯気
    for (let k = 0; k < 2; k++) {
      const x = 76 + k * 30, p = ((f / 48) + k * 0.5) % 1;
      for (let j = 0; j < 9; j++) {
        const t = j / 9 * 0.6 + p * 0.55;
        if (t > 0.95) continue;
        const yy = 62 - t * 40;
        ell(x + Math.sin(t * 9 + a) * 4, yy, t > 0.7 ? 1 : 1.8, t > 0.7 ? 1 : 1.8, "W", 1);
      }
    }
    twinkle(f, 8, 56, 100, 6, 48);
    twinkle(f, 30, 120, 66, 4, 48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_katakuchi_bowl_mono;
},
function(){
const japanese_tatara_iron_hut_mono = (() => {
  // 火花が舞う日本古来のたたら製鉄小屋　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  function thatch(x, y) {
    const c = Math.floor((x + (y * (x - 78)) / 90) / 3), row = Math.floor((y + hash(c, 9) * 7) / 14);
    const m = ((y + Math.floor(hash(c, 9) * 7)) % 14 + 14) % 14;
    const light = 0.95 - (x - 14) / 190;
    if (m > 11) return 0.08;
    return hash(c, row) > 0.62 ? light - 0.55 : hash(x, y >> 2) > 0.8 ? light - 0.3 : light;
  }
  const hut = layer(() => {
    // 土台と地面
    poly([[20, 132], [136, 132], [141, 139], [15, 139]], (x, y) => (hash(x >> 2, y >> 1) > 0.6 ? 0.75 : 0.3), 2);
    // 土壁と柱
    rect(27, 88, 102, 45, (x, y) => (hash(x >> 1, y >> 1) > 0.88 ? 0.55 : 0.16), 3);
    for (const x of [27, 46, 105, 123]) {
      rect(x, 90, 6, 43, cyl(x + 3, 90, x + 3, 133, 4, 0.2, 0.9), 2);
    }
    rect(33, 104, 13, 4, 0.7, 1); rect(111, 104, 12, 4, 0.6, 1);
    // 炉口の石組み
    ell(78, 116, 23, 23, (x, y) => (y > 133 ? null : 0.62), 3);
    for (let k = 0; k <= 6; k++) {
      const t = Math.PI + k * Math.PI / 6;
      line([[78 + Math.cos(t) * 15, 116 + Math.sin(t) * 15], [78 + Math.cos(t) * 23, 116 + Math.sin(t) * 23]], "K", 2);
    }
    rect(55, 117, 9, 16, 0.62, 2); rect(92, 117, 9, 16, 0.42, 2);
    line([[55, 124], [63, 124]], "K", 1); line([[92, 124], [100, 124]], "K", 1);
    // 茅葺き屋根
    poly([[12, 94], [32, 72], [56, 52], [100, 52], [124, 72], [144, 94], [134, 97], [22, 97]], thatch, 3);
    line([[16, 94], [140, 94]], "K", 3);
    for (let x = 18; x < 139; x += 4) line([[x, 95], [x, 98 + (x % 3)]], "K", 2);
    // 棟
    rect(52, 50, 52, 7, cyl(52, 53, 104, 53, 5, 0.2, 0.85), 2);
    for (let x = 58; x < 104; x += 11) rect(x, 49, 3, 9, "K");
    // 煙出し櫓
    rect(61, 34, 34, 17, 0.28, 3);
    for (let x = 65; x < 93; x += 6) rect(x, 37, 3, 11, "K");
    for (let x = 68; x < 93; x += 6) rect(x, 37, 1, 11, "W");
    poly([[52, 36], [68, 22], [88, 22], [104, 36]], thatch, 3);
    rect(68, 20, 20, 4, 0.45, 2);
  });
  function flame(x, y, w, h, t) {
    const p = [[x - w, y], [x - w * 0.8, y - h * 0.4], [x - w * 0.35 + Math.sin(t) * 2, y - h * 0.5], [x + Math.sin(t * 2) * 3, y - h],
      [x + w * 0.4, y - h * 0.48], [x + w * 0.75 + Math.cos(t) * 2, y - h * 0.68], [x + w, y]];
    poly(p, grad(x, y, x, y - h, 1, 0.62), 1);
  }
  function scene(f, a) {
    put(hut);
    ell(78, 116, 15, 15, (x, y) => (y > 131 ? null : clamp(0.55 - Math.hypot(x - 78, y - 126) / 40 + Math.sin(a * 3) * 0.08)), 0);
    flame(78, 132, 13, 24 + Math.sin(a * 4) * 3, a * 3);
    flame(78, 132, 6, 13 + Math.cos(a * 4) * 2, a * 3 + 2);
    rect(63, 130, 31, 3, "K");
    // 白煙
    const smoke = [];
    for (let k = 0; k < 4; k++) {
      const p = ((f / 48) + k / 4) % 1;
      const r = 3 + Math.sin(Math.min(1, p * 1.25) * Math.PI) * 4;
      smoke.push([87 + p * 38 + Math.sin(p * 8) * 3, 24 - Math.sin(p * Math.PI / 2) * 8, r * (p > 0.8 ? 0.6 : 1)]);
    }
    beads(smoke, 2);
    // 火の粉
    for (let k = 0; k < 10; k++) {
      const p = ((f / 48) * 2 + hash(k, 7)) % 1;
      const x = 66 - p * 34 * hash(k, 2) + Math.sin(p * 9 + k) * 3 + (k % 3) * 9, y = 26 - p * 17 + (k % 2) * 4;
      if (p > 0.85) continue;
      if (p < 0.4) { rect(Math.round(x) - 1, Math.round(y) - 1, 4, 4, "K"); rect(Math.round(x), Math.round(y), 2, 2, "W"); }
      else rect(Math.round(x), Math.round(y), 2, 2, "K");
    }
    for (let k = 0; k < 5; k++) {
      const p = ((f / 48) * 3 + k / 5) % 1;
      const x = 78 + (hash(k, 5) - 0.5) * 30 * p, y = 118 - p * 16;
      if (p < 0.8) rect(Math.round(x), Math.round(y), 2, 2, "W");
    }
    twinkle(f, 10, 34, 78, 4, 48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_tatara_iron_hut_mono;
},
function(){
const coral_pearl_buckler_mono = (() => {
  // 紅珊瑚と白真珠が映える海の騎士丸盾　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  const PEARLS = 16;
  const pearlAt = k => [78 + Math.cos(k * TAU / PEARLS - TAU / 4) * 55, 78 + Math.sin(k * TAU / PEARLS - TAU / 4) * 55];
  const shield = layer(() => {
    ell(78, 78, 63, 63, grad(30, 30, 126, 126, 0.85, 0.15), 3);
    ell(78, 78, 57, 57, 0.08, 1);
    // 海の面
    ell(78, 78, 47, 47, (x, y) => {
      const d = Math.hypot(x - 60, y - 58) / 80;
      const wave = Math.sin((y + Math.sin(x * 0.16) * 4) * 0.55);
      return clamp(0.34 - d * 0.28 + (wave > 0.82 ? 0.22 : 0));
    }, 2);
    // 珊瑚の浮き彫り
    const br = [
      [[78, 120], [77, 100], 8, 7], [[77, 100], [79, 74], 7, 5.5], [[79, 74], [76, 54], 5.5, 4], [[76, 54], [80, 38], 4, 3],
      [[77, 101], [61, 89], 6, 4.5], [[61, 89], [48, 87], 4.5, 3], [[61, 89], [54, 71], 4.5, 3.5], [[54, 71], [43, 64], 3.5, 2.8], [[54, 71], [58, 57], 3.5, 2.8],
      [[78, 95], [96, 84], 6, 4.5], [[96, 84], [110, 82], 4.5, 3], [[96, 84], [101, 64], 4.5, 3.5], [[101, 64], [112, 57], 3.5, 2.8], [[101, 64], [95, 49], 3.5, 2.8],
      [[79, 74], [66, 59], 4.5, 3.2], [[66, 59], [65, 45], 3.2, 2.6], [[78, 70], [89, 55], 4.5, 3], [[89, 55], [88, 43], 3, 2.6], [[76, 54], [69, 39], 3.2, 2.4]
    ];
    for (const [p, q, r0, r1] of br) cap(p[0], p[1], q[0], q[1], r0, r1, 0.9, 3);
    for (const [p, q, r0, r1] of br) cap(p[0], p[1], q[0], q[1], r0, r1, cyl(p[0], p[1], q[0], q[1], r0 + 1, 0.45, 1.15), 0);
    for (const [p, q] of br) {
      dot((p[0] + q[0]) / 2 + 1, (p[1] + q[1]) / 2 + 1, 1); dot((p[0] + q[0]) / 2 + 2, (p[1] + q[1]) / 2 + 1, 1);
      ell(q[0], q[1], 1.4, 1.4, "W", 0);
    }
    ell(78, 120, 17, 6, grad(62, 114, 94, 126, 0.75, 0.25), 2);
    for (let k = 0; k < PEARLS; k++) {
      const [x, y] = pearlAt(k);
      ell(x, y, 8.5, 8.5, sph(x, y, 8.5, 8.5, 0.35, 1.3), 2);
      ell(x - 3, y - 3, 1.8, 1.8, "W", 0);
    }
  });
  function scene(f, a) {
    put(shield);
    for (let k = 0; k < PEARLS; k++) {
      const [x, y] = pearlAt(k);
      twinkle(f, k * 3, x - 2, y - 2, 6, 48);
    }
    const bub = [[36, 112, 4, 0], [116, 110, 3.5, 0.35], [50, 118, 2.5, 0.6], [104, 122, 3, 0.8], [118, 92, 2.5, 0.15]];
    for (const [x, y, r, ph] of bub) {
      const p = (f / 48 + ph) % 1;
      const bx = x + Math.sin(p * TAU * 2 + ph * 9) * 4, by = y - p * 74;
      const rr = p > 0.88 ? r * 0.6 : r;
      ell(bx, by, rr, rr, "W", 2);
      if (rr > 2.4) { ell(bx + 0.5, by + 0.5, rr - 1.6, rr - 1.6, 0.3, 0); dot(bx - 1, by - 1, 2); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_pearl_buckler_mono;
},
function(){
const glass_gem_rainbow_corn_mono = (() => {
  // 七色の宝石粒が輝く虹色玉蜀黍の穂　1bit 12fps 36コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  const O = [44, 115], AX = [0.6, -0.8], NX = [0.8, 0.6];
  const at = (t, u) => [O[0] + AX[0] * t + NX[0] * u, O[1] + AX[1] * t + NX[1] * u];
  const half = t => (t < 12 ? 17 + t * 0.6 : t > 70 ? 24 * Math.sqrt(Math.max(0, 1 - ((t - 70) / 47) * ((t - 70) / 47))) : 24);
  const GEM = [0.05, 0.3, 0.55, 0.82, 1];
  function leaf(p, hi, lo, vein) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    poly(p, grad(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), hi, lo), 3);
    for (const v of vein) {
      line(curve(v[0], v[1], v[2], 14), "K", 1);
      line(curve([v[0][0] + 1, v[0][1] + 2], [v[1][0] + 1, v[1][1] + 2], [v[2][0] + 1, v[2][1] + 2], 14), "W", 1);
    }
  }
  const husk = layer(() => {
    leaf([[40, 112], [27, 98], [14, 74], [13, 54], [24, 68], [36, 76], [48, 90], [56, 108]], 1, 0.55, [[[16, 60], [26, 92], [42, 112]], [[24, 72], [38, 86], [49, 104]]]);
    poly([[32, 118], [44, 112], [52, 122], [30, 142], [21, 138], [33, 126]], grad(30, 114, 40, 142, 0.85, 0.35), 3);
  });
  const front = layer(() => {
    leaf([[37, 116], [62, 124], [90, 119], [118, 103], [143, 84], [128, 107], [106, 127], [78, 137], [52, 135], [38, 128]], 1, 0.45, [[[46, 124], [92, 135], [138, 89]], [[52, 130], [86, 133], [110, 118]]]);
  });
  // 芯と宝石粒（通常と光った状態を1度だけ描く）
  function cob(lit) {
    const edge = [];
    for (let t = 0; t <= 116; t += 6) edge.push(at(Math.min(t, 115), -half(Math.min(t, 115))));
    for (let t = 116; t >= 0; t -= 6) edge.push(at(Math.min(t, 115), half(Math.min(t, 115))));
    poly(edge, "K", 4);
    for (let row = 0; row < 14; row++) {
      const t = 6 + row * 8, h = half(t);
      if (h < 5) continue;
      const n = Math.max(2, Math.round(h * 2 / 9.5));
      for (let c = 0; c < n; c++) {
        const s = (c + 0.5) / n * 2 - 1, u = Math.sin(s * 1.25) / Math.sin(1.25) * (h - 3.5);
        const p = at(t + Math.abs(s) * -2.5 + (c % 2) * 1.5, u);
        const tone = GEM[Math.floor(hash(row * 3 + 1, c * 7 + 2) * 5)];
        const rx = 5.4 * (1 - Math.abs(s) * 0.3);
        ell(p[0], p[1], rx, 4.6, sph(p[0], p[1], rx, 4.6, lit ? clamp(tone + 0.45) : tone * 0.75, lit ? 1.3 : tone + 0.25), 1, -0.93 + Math.PI / 2);
        dot(p[0] - 2, p[1] - 2, 2); dot(p[0] - 1, p[1] - 2, 2); dot(p[0] - 2, p[1] - 1, 2);
      }
    }
  }
  const dull = layer(() => cob(false)), bright = layer(() => cob(true));
  function scene(f) {
    put(husk);
    put(dull);
    // 斜めに巡る光沢
    const sweep = (f / 36) * 210 - 35;
    for (let k = 0; k < bright.i.length; k++) {
      const i = bright.i[k], x = i % S - O[0], y = ((i / S) | 0) - O[1];
      const t = x * AX[0] + y * AX[1], u = x * NX[0] + y * NX[1];
      if (Math.abs(t + u * 0.9 - sweep) < 8) g[i] = bright.c[k];
    }
    put(front);
    const G = [at(84, -8), at(56, 6), at(30, -10), at(102, 3)];
    for (let k = 0; k < 4; k++) twinkle(f, k * 9 + 2, G[k][0], G[k][1], 7, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    g.fill(0);
    scene(f, f / 36 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_gem_rainbow_corn_mono;
},
function(){
const mon_snowglobe_penguin_mono = (() => {
  // 雪玉ドームの中に住む氷のペンギン精　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  const globe = layer(() => {
    // 木の台座
    poly([[36, 114], [120, 114], [130, 136], [124, 142], [32, 142], [26, 136]], "K", 3);
    poly([[37, 115], [119, 115], [126, 131], [30, 131]], (x, y) => clamp((Math.sin((y + Math.sin(x * 0.09) * 3) * 1.4) > 0.7 ? 0.12 : 0.5) + (x < 52 ? 0.3 : x > 104 ? -0.2 : 0)), 1);
    rect(29, 133, 99, 7, grad(30, 136, 126, 136, 0.55, 0.08), 1);
    line([[31, 133], [125, 133]], "W", 1);
    rect(60, 120, 36, 10, grad(60, 120, 96, 130, 1, 0.5), 2);
    line([[66, 125], [90, 125]], "K", 2);
    // ドーム
    ell(78, 66, 55, 55, (x, y) => {
      const d = Math.hypot(x - 78, y - 66) / 55;
      if (d > 0.9) return 0.9;
      return clamp(0.2 + (y - 12) / 150);
    }, 3);
    // 樅の木
    for (const [y, w] of [[94, 17], [81, 14], [68, 10]]) {
      poly([[47, y - 19], [47 + w, y + 4], [47 - w, y + 4]], grad(47 - w, y - 10, 47 + w, y, 0.5, 0.05), 2);
      line([[47 - w + 3, y + 2], [47, y - 15]], "W", 2);
    }
    rect(44, 96, 7, 9, 0.2, 2);
  });
  const ground = layer(() => {
    // 雪の地面
    shape(20, 98, 136, 122, (x, y) => Math.hypot(x - 78, y - 66) < 52 && y > 103 + Math.sin(x * 0.085) * 4, (x, y) => clamp(1.02 - (y - 103) / 40), 2);
    ell(78, 114, 45, 4, (x, y) => ((x + y * 2) % 4 ? "W" : "K"), "in");
  });
  function penguin(x, y, wave) {
    // 足
    ell(x - 10, y + 36, 8, 4, 0.45, 2); ell(x + 10, y + 36, 8, 4, 0.45, 2);
    // 体
    ell(x, y + 16, 20, 21, sph(x, y + 16, 20, 21, 0, 0.4), 3);
    ell(x + 1, y + 20, 13, 16, sph(x + 1, y + 20, 13, 16, 0.75, 1.3), 0);
    // 左の翼
    cap(x - 17, y + 10, x - 24, y + 27, 5, 3, "K", 2);
    line([[x - 18, y + 12], [x - 23, y + 24]], "W", 1);
    // 頭
    ell(x, y - 5, 18, 16, sph(x, y - 5, 18, 16, 0, 0.35), 3);
    ell(x - 6, y - 3, 8, 9, "W", 0); ell(x + 6, y - 3, 8, 9, "W", 0); ell(x, y + 2, 11, 6, "W", 0);
    for (const d of [-6, 6]) { ell(x + d, y - 4, 2.6, 3.4, "K", 0); dot(x + d - 1, y - 6, 2); dot(x + d - 1, y - 5, 2); }
    poly([[x - 4, y + 1], [x + 4, y + 1], [x, y + 6]], 0.35, 2);
    // 氷の冠
    poly([[x - 9, y - 19], [x - 9, y - 29], [x - 4, y - 23], [x, y - 32], [x + 4, y - 23], [x + 9, y - 29], [x + 9, y - 19]], grad(x - 9, y - 30, x + 9, y - 18, 1, 0.55), 2);
    // マフラー
    cap(x - 13, y + 9, x + 13, y + 9, 4.5, 4.5, (X, Y) => (((X + Y) % 8 + 8) % 8 < 3 ? 0.9 : 0.22), 2);
    cap(x + 8, y + 12, x + 12, y + 25, 4, 4.5, (X, Y) => (Y % 6 < 2 ? 0.9 : 0.22), 2);
    // 右の翼を振る
    const ex = x + 27 + Math.sin(wave) * 3, ey = y - 3 + Math.cos(wave) * 7;
    cap(x + 17, y + 9, ex, ey, 5.5, 3.5, "K", 2);
    line([[x + 18, y + 7], [ex - 1, ey - 1]], "W", 1);
  }
  function scene(f, a) {
    put(globe);
    put(ground);
    const hop = Math.round(Math.abs(Math.sin(a * 2)) * 6);
    ell(86, 110, 20 - hop, 3, 0.4, "in");
    penguin(86, 72 - hop, a * 4);
    // 舞う粉雪
    for (let k = 0; k < 24; k++) {
      const p = (f / 48 + hash(k, 1)) % 1;
      const y = 18 + p * 92, x = 78 + (hash(k, 2) - 0.5) * 92 + Math.sin(a * 2 + k) * 6;
      if (Math.hypot(x - 78, y - 66) > 49) continue;
      if (k % 4 === 0) ell(x, y, 2, 2, "W", 1);
      else { rect(Math.round(x) - 1, Math.round(y) - 1, 4, 4, "K"); rect(Math.round(x), Math.round(y), 2, 2, "W"); }
    }
    // ガラスの反射
    line(curve([31, 58], [36, 26], [66, 17], 18), "W", 4);
    line([[30, 68], [31, 72]], "W", 3);
    line(curve([124, 82], [118, 96], [108, 104], 10), "W", 2);
    twinkle(f, 5, 111, 37, 6, 48);
    twinkle(f, 29, 37, 45, 4, 48);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_snowglobe_penguin_mono;
},
function(){
const ui_party_formation_grid_mono = (() => {
  // 前衛と後衛を丸駒で示す隊列配置UI　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  const CELL = k => 41 + k * 37;
  const board = layer(() => {
    rect(14, 14, 128, 128, grad(14, 14, 142, 142, 0.95, 0.35), 3);
    line([[15, 15], [141, 15]], "W", 2); line([[15, 15], [15, 141]], "W", 2);
    rect(20, 20, 116, 116, "K");
    rect(22, 22, 112, 112, 0.22);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 3; i++) {
        const x = CELL(i) - 17, y = CELL(j) - 17;
        rect(x, y, 34, 34, "K");
        rect(x + 2, y + 2, 30, 30, grad(x, y, x + 34, y + 34, 0.3, 0.06));
        line([[x + 2, y + 31], [x + 31, y + 31], [x + 31, y + 2]], "W", 1);
      }
    }
    for (const [x, y] of [[17, 17], [139, 17], [17, 139], [139, 139]]) {
      ell(x, y, 6, 6, sph(x, y, 6, 6, 0.3, 1.2), 2);
      dot(x - 2, y - 2, 2);
    }
  });
  function shieldPiece(x, y, r) {
    ell(x, y, r, r, "W", 3);
    ell(x, y, r - 2, r - 2, sph(x, y, r, r, 0.45, 1.25), 1);
    poly([[x - 8, y - 8], [x + 8, y - 8], [x + 7, y + 3], [x, y + 10], [x - 7, y + 3]], "K", 0);
    line([[x, y - 6], [x, y + 6]], "W", 2);
    line([[x - 5, y - 2], [x + 5, y - 2]], "W", 2);
  }
  function staffPiece(x, y, r) {
    ell(x, y, r, r, "W", 3);
    ell(x, y, r - 2, r - 2, sph(x, y, r, r, 0, 0.55), 1);
    line([[x - 7, y + 9], [x + 4, y - 4]], "K", 6);
    line([[x - 7, y + 9], [x + 4, y - 4]], "W", 2);
    ell(x + 5, y - 5, 4.5, 4.5, "W", 2);
    dot(x + 6, y - 4, 1); dot(x + 5, y - 4, 1); dot(x + 6, y - 5, 1);
  }
  function ring(x, y, r, w) {
    shape(x - r - w, y - r - w, x + r + w, y + r + w, (X, Y) => Math.abs(Math.hypot(X - x, Y - y) - r) <= w / 2, "W", 0);
  }
  function scene(f, a) {
    put(board);
    // 中列の矢印
    const step = Math.floor(f / 6) % 4;
    for (let i = 0; i < 3; i++) {
      const x = CELL(i), y = CELL(1);
      for (let k = 0; k < 2; k++) {
        const yy = y - 7 + k * 10;
        const on = (step + k) % 2 === 0;
        line([[x - 9, yy + 6], [x, yy - 1], [x + 9, yy + 6]], on ? "W" : 0.55, on ? 3 : 2);
      }
    }
    const spots = [[0, 0, true], [2, 0, true], [0, 2, false], [2, 2, false]];
    const order = [0, 1, 3, 2];
    for (let k = 0; k < 4; k++) {
      const [i, j, front] = spots[order[k]];
      const t = ((f - k * 12) % 48 + 48) % 48;
      const pop = t < 10 ? Math.sin(t / 10 * Math.PI) : 0;
      const x = CELL(i), y = CELL(j) - Math.round(pop * 3);
      ell(x + 1, CELL(j) + 4, 13, 12, "K", 0);
      if (front) shieldPiece(x, y, 13 + pop * 1.5);
      else staffPiece(x, y, 13 + pop * 1.5);
      if (t >= 3 && t < 14) ring(CELL(i), CELL(j), 16 + (t - 3) * 0.7, t < 9 ? 2 : 1);
      if (t < 12) spark(x + 10, CELL(j) - 11, [2, 4, 6, 7, 7, 6, 5, 4, 3, 2, 2, 1][t]);
    }
    // 前衛と後衛をつなぐ光点
    const p = (f % 24) / 24;
    for (const x of [CELL(0) + 18, CELL(1) + 18]) {
      const y = 30 + p * 96;
      rect(x - 1, Math.round(y), 3, 5, "W");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_party_formation_grid_mono;
},
function(){
const rail_sail_draisine_mono = (() => {
  // 帆を張って線路を走る風力トロッコ　1bit 12fps 24コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const msk = new Uint8Array(N), discs = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 明るさ 0..1 を網点にする
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.97) return 2;
    if (t <= 0.03) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push(b * S + a);
    return (discs[r] = o);
  }
  // ol: 外側の黒輪郭(px) / "in": 描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, hit, paint, ol) {
    const clip = ol === "in", lw = ol === undefined ? 2 : clip ? 0 : ol;
    const xa = Math.max(4, Math.floor(x0)), xb = Math.min(S - 5, Math.ceil(x1));
    const ya = Math.max(4, Math.floor(y0)), yb = Math.min(S - 5, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        if (!hit(x, y)) continue;
        const t = typeof paint === "function" ? paint(x, y) : paint;
        if (t === null) continue;
        idx.push(i); val.push(ink(t, x, y)); msk[i] = 1;
      }
    }
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let k = 0; k < r.length; k++) if (!msk[i + r[k]]) g[i + r[k]] = 1;
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function ell(cx, cy, rx, ry, paint, ol, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      return u * u + v * v <= 1.02;
    }, paint, ol);
  }
  function poly(p, paint, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.01) r = !r;
      }
      return r;
    }, paint, ol);
  }
  function rect(x, y, w, h, paint, ol) {
    shape(x, y, x + w - 1, y + h - 1, (X, Y) => X >= x && X < x + w && Y >= y && Y < y + h, paint, ol === undefined ? 0 : ol);
  }
  function cap(x0, y0, x1, y1, r0, r1, paint, ol) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, paint, ol);
  }
  function line(p, paint, w, ol) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w / 2, w / 2, paint, ol || 0);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上からの光
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * z + 0.15) / 1.1);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.cos((u - 0.38) * 1.35));
    };
  }
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L);
  }
  function hatch(gap, dx, dy, w, a, b) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? a : b);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 3 && y > 3 && x < S - 4 && y < S - 4) g[y * S + x] = c;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R, P) {
    const t = (((f - at) % P) + P) % P;
    if (t < 10) spark(x, y, (R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]);
  }
  // 黒ふち付きの白い粒（湯気・雪・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    const e = edge === undefined ? 1.5 : edge;
    for (const q of list) ell(q[0], q[1], q[2], q[2], "W", e);
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const idx = [];
    for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }

  function wheel(x, y, r, ang) {
    ell(x, y, r, r, "K", 3);
    ell(x, y, r - 2, r - 2, sph(x, y, r, r, 0.3, 1.2), 0);
    ell(x, y, r - 5, r - 5, "K", 0);
    for (let k = 0; k < 6; k++) {
      const t = ang + k * TAU / 6;
      line([[x, y], [x + Math.cos(t) * (r - 4), y + Math.sin(t) * (r - 4)]], "W", 2);
    }
    ell(x, y, 3.5, 3.5, "W", 2);
    dot(x, y, 1);
  }
  function plank(x, y) {
    const c = Math.floor((y - 98) / 5), m = (y - 98) % 5;
    if (m === 4) return 0.05;
    if ((x + c * 31) % 47 === 0) return 0.1;
    return hash(x >> 3, y) > 0.85 ? 0.35 : 0.68 - c * 0.08;
  }
  function scene(f, a) {
    // 線路
    rect(14, 137, 128, 4, grad(14, 137, 14, 141, 1, 0.3), 2);
    for (let k = 0; k < 8; k++) {
      const x = 14 + ((k * 16 - f * 2) % 128 + 128) % 128;
      rect(x, 143, Math.min(8, 142 - x), 4, 0.3, 2);
    }
    const bob = f % 6 < 3 ? 0 : 1, gust = Math.sin(a * 2);
    const Y = v => v + bob;
    // 帆柱
    cap(72, Y(100), 72, Y(20), 3.5, 2.5, cyl(72, 100, 72, 20, 4, 0.2, 1), 2);
    // 帆
    const bulge = 26 + gust * 5;
    const sail = [[76, Y(26)]].concat(curve([76, Y(26)], [96 + bulge, Y(52)], [126 + gust * 2, Y(86)], 16))
      .concat(curve([126 + gust * 2, Y(86)], [102, Y(88 + gust * 3)], [76, Y(84)], 10));
    poly(sail, (x, y) => {
      const d = (x - 76) / (48 + gust * 5);
      if ((y - bob - Math.round(d * d * 6)) % 18 === 0) return 0.45;
      return clamp(1.12 - Math.abs(d - 0.35) * 0.3 - (d > 0.62 ? (d - 0.62) * 1.5 : 0) - (y > 74 ? (y - 74) / 45 : 0));
    }, 3);
    rect(96, Y(62), 11, 11, 0.7, 1);
    for (let x = 98; x < 106; x += 3) dot(x, Y(63), 1);
    cap(70, Y(86), 126 + gust * 2, Y(88), 2.5, 2.5, cyl(70, 87, 126, 89, 3, 0.2, 0.9), 2);
    line([[72, Y(22)], [22, Y(98)]], "K", 2);
    // 旗
    const flag = [];
    for (let i = 0; i <= 8; i++) flag.push([70 - i * 4.2, Y(12) + Math.sin(i * 0.9 - a * 3) * i * 0.45 + i * 0.5]);
    for (let i = 8; i >= 0; i--) flag.push([70 - i * 4.2, Y(27) + Math.sin(i * 0.9 - a * 3) * i * 0.45 - i * 0.55]);
    poly(flag, 0.3, 3);
    line([[68, Y(19)], [52, Y(19) + Math.sin(3.6 - a * 3) * 2]], "W", 2);
    ell(72, Y(17), 3, 3, "W", 2);
    // 台車と荷箱
    rect(25, Y(78), 26, 20, grad(25, 78, 51, 98, 0.9, 0.45), 3);
    line([[26, Y(79)], [49, Y(96)]], "K", 2); line([[26, Y(96)], [49, Y(79)]], "K", 2);
    rect(25, Y(78), 26, 3, "K"); rect(25, Y(95), 26, 2, "K");
    line([[27, Y(82)], [27, Y(93)]], "W", 1);
    rect(17, Y(98), 122, 15, plank, 3);
    for (const x of [20, 70, 132]) {
      rect(x, Y(98), 5, 15, 0.15, 1);
      dot(x + 2, Y(101), 2); dot(x + 2, Y(108), 2);
    }
    rect(30, Y(113), 96, 6, 0.12, 2);
    wheel(44, 123, 14, f / 24 * TAU / 3);
    wheel(112, 123, 14, f / 24 * TAU / 3);
    // 風の筋
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      const x = 14 + p * 30, y = 40 + k * 14;
      line(curve([x, y], [x + 8, y - 3], [x + 17, y], 8), "K", p < 0.75 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    g.fill(0);
    scene(f, f / 24 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rail_sail_draisine_mono;
}
]);
