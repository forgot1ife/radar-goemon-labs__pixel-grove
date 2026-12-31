window.pixelBatch("8091-mono",[
function(){
const iron_forge_tuyere_nozzle_mono = (() => {
  // 炉へ風を送り込む鍛冶屋の送風口筒　1bit 12fps 24コマ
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

  function iron(x0, y0, x1, y1, r) {
    const t = cyl(x0, y0, x1, y1, r, 0.02, 0.55), L = Math.hypot(x1 - x0, y1 - y0);
    const nx = (y1 - y0) / L, ny = -(x1 - x0) / L;
    return (x, y) => {
      const u = ((x - x0) * nx + (y - y0) * ny) / r;
      if (u > 0.42 && u < 0.6) return 0.95;
      if (u > 0.66 && u < 0.74) return 0.5;
      const h = hash(x >> 1, y >> 1);
      return h > 0.94 ? 0.6 : h < 0.12 ? 0 : t(x, y);
    };
  }
  const pipe = layer(() => {
    // 支え脚
    poly([[40, 70], [56, 80], [54, 128], [42, 128]], cyl(48, 70, 48, 130, 8, 0.08, 0.7), 3);
    rect(28, 127, 42, 11, grad(28, 127, 70, 138, 0.6, 0.1), 3);
    ell(33, 132, 2, 2, "W", 1); ell(63, 132, 2, 2, "W", 1);
    // 送風管
    cap(30, 41, 88, 79, 17, 17, iron(30, 41, 88, 79, 17), 3);
    ell(28, 40, 12, 20, grad(16, 24, 40, 56, 0.6, 0.1), 3, 0.58);
    ell(28, 40, 6, 13, "K", 1, 0.58);
    // 継ぎ輪
    for (const [x, y] of [[48, 53], [78, 72]]) {
      cap(x - 2, y - 1, x + 4, y + 3, 20, 20, iron(x - 2, y - 1, x + 4, y + 3, 20), 0);
      line([[x + 10, y - 17], [x - 12, y + 17]], "K", 2);
      line([[x + 6, y - 19], [x - 16, y + 15]], "W", 1);
      ell(x + 3, y - 8, 2.4, 2.4, "W", 1);
    }
    // 先細りの口
    poly([[94, 63], [116, 85], [103, 103], [79, 93]], iron(88, 79, 110, 94, 18), 3);
    ell(110, 94, 10, 14, grad(100, 82, 120, 106, 0.95, 0.3), 3, -0.98);
    ell(110, 94, 5.5, 9, "K", 1, -0.98);
  });
  function coal(x, y, r, glow, seed) {
    const p = [];
    for (let k = 0; k < 7; k++) {
      const t = k * TAU / 7, q = r * (0.75 + hash(k, seed) * 0.45);
      p.push([x + Math.cos(t) * q, y + Math.sin(t) * q * 0.75]);
    }
    poly(p, 0.1, 2);
    line([p[4], p[5], p[6]], "W", 1);
    if (glow > 0.2) {
      ell(x + 1, y + 1, r * 0.55, r * 0.38, sph(x + 1, y + 1, r * 0.6, r * 0.4, 0.35, 0.4 + glow * 0.9), 0);
      line([[x - r * 0.5, y], [x, y + 1], [x + r * 0.2, y - r * 0.35]], "K", 1);
    }
  }
  function flame(x, y, w, h, t) {
    poly([[x - w, y], [x - w * 0.7, y - h * 0.45], [x - w * 0.2 + Math.sin(t) * 2, y - h * 0.4], [x + Math.sin(t * 2) * 3, y - h],
      [x + w * 0.45, y - h * 0.5], [x + w * 0.8 + Math.cos(t) * 2, y - h * 0.7], [x + w, y]], grad(x, y, x, y - h, 1, 0.6), 2);
  }
  function scene(f, a) {
    put(pipe);
    const C = [[86, 130, 11], [104, 134, 12], [122, 130, 12], [134, 134, 8], [96, 123, 9], [112, 126, 11], [129, 123, 8], [74, 135, 8]];
    for (let k = 0; k < C.length; k++) coal(C[k][0], C[k][1], C[k][2], 0.5 + Math.sin(a * 2 + k * 2.3) * 0.5, k + 3);
    flame(126, 121, 9, 20 + Math.sin(a * 3) * 4, a * 2);
    flame(99, 121, 7, 13 + Math.cos(a * 3) * 3, a * 2 + 2);
    // 風の筋
    for (let k = 0; k < 4; k++) {
      const p = (f / 24 + k / 4) % 1, off = (k % 2 ? 1 : -1) * (4 + k * 2);
      const s = p * 22, e = s + 15;
      const at = d => [114 + d * 0.8 + off * 0.45 * (1 + d / 40), 97 + d * 0.52 - off * 0.65 * (1 + d / 40) + Math.sin(d * 0.2 + k) * 2];
      const q = [at(s), at((s + e) / 2), at(Math.min(e, 31))];
      line(q, "K", 6);
      line(q, "W", p < 0.7 ? 2 : 1);
    }
    // はじける火の粉
    for (let k = 0; k < 9; k++) {
      const p = (f / 24 + hash(k, 11)) % 1;
      const x = 112 + (hash(k, 3) - 0.3) * 38 * p + 8, y = 108 - p * 50 * (0.5 + hash(k, 4) * 0.5) + p * p * 14 - 6;
      if (p > 0.85 || x > 140) continue;
      if (p < 0.45) spark(x, y, 2);
      else { rect(Math.round(x) - 1, Math.round(y) - 1, 4, 4, "K"); rect(Math.round(x), Math.round(y), 2, 2, "W"); }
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
return iron_forge_tuyere_nozzle_mono;
},
function(){
const char_piano_tuner_hammer_mono = (() => {
  // 調律ハンマーでピアノ線を整える調律師　1bit 12fps 48コマ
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

  const tuner = layer(() => {
    // 脚と靴
    rect(61, 111, 15, 23, cyl(68, 111, 68, 134, 9, 0.05, 0.55), 3);
    rect(81, 111, 15, 23, cyl(88, 111, 88, 134, 9, 0.02, 0.45), 3);
    ell(65, 134, 13, 5.5, sph(65, 134, 13, 6, 0.05, 0.8), 3);
    ell(92, 134, 13, 5.5, sph(92, 134, 13, 6, 0.05, 0.8), 3);
    // シャツとベスト
    poly([[62, 76], [95, 76], [102, 88], [99, 115], [58, 115], [55, 88]], grad(56, 76, 100, 115, 1, 0.7), 3);
    poly([[60, 78], [70, 78], [78, 100], [87, 78], [97, 78], [101, 90], [98, 113], [83, 117], [78, 112], [73, 117], [59, 113], [56, 90]],
      (x, y) => ((x + y * 2) % 7 === 0 ? 0.55 : 0.1 + (x < 68 ? 0.15 : 0)), 2);
    for (const y of [101, 108]) { ell(78, y, 2, 2, "W", 1); }
    line([[62, 103], [70, 104]], "W", 1); line([[87, 104], [95, 103]], "W", 1);
    // 蝶ネクタイ
    poly([[78, 81], [66, 75], [66, 88]], "K", 2); poly([[78, 81], [90, 75], [90, 88]], "K", 2);
    line([[68, 78], [73, 80]], "W", 1); line([[88, 78], [83, 80]], "W", 1);
    ell(78, 81, 3.5, 4, 0.3, 2);
  });
  function head(bob, blink) {
    const y = v => v + bob;
    // 耳と顔
    ell(52, y(52), 5, 7, 0.82, 3); ell(104, y(52), 5, 7, 0.82, 3);
    ell(78, y(50), 26, 25, sph(78, y(50), 26, 25, 0.78, 1.25), 3);
    // 髪
    const hair = (x, yy) => ((x + Math.floor(Math.sin(yy * 0.3) * 3) + yy) % 7 === 0 ? 0.6 : hash(x >> 1, yy >> 1) > 0.9 ? 0.45 : 0.1);
    poly([[50, y(51)], [49, y(34)], [57, y(22)], [70, y(16)], [88, y(16)], [101, y(24)], [107, y(36)], [105, y(52)], [101, y(42)], [98, y(33)], [88, y(36)], [90, y(28)], [76, y(36)], [63, y(37)], [56, y(40)], [54, y(46)]], hair, 3);
    line(curve([60, y(26)], [72, y(19)], [86, y(21)], 10), "W", 2);
    // 眉
    line([[61, y(42)], [72, y(44)]], "K", 2); line([[95, y(42)], [84, y(44)]], "K", 2);
    // 丸眼鏡
    for (const cx of [66, 90]) {
      ell(cx, y(53), 10, 10, "K", 1);
      ell(cx, y(53), 8, 8, "W", 0);
      if (blink) line([[cx - 4, y(54)], [cx + 4, y(54)]], "K", 2);
      else { ell(cx + 1, y(54), 3, 3.6, "K", 0); dot(cx, y(52), 2); dot(cx, y(53), 2); }
      line([[cx - 6, y(50)], [cx - 3, y(47)]], 0.55, 1);
    }
    line([[76, y(51)], [80, y(51)]], "K", 2);
    line([[78, y(57)], [76, y(62)], [79, y(62)]], "K", 1);
    line([[73, y(68)], [78, y(69)], [83, y(67)]], "K", 2);
    dot(59, y(65), 1); dot(61, y(65), 1); dot(95, y(65), 1); dot(97, y(65), 1);
  }
  function sleeve(x0, y0, x1, y1, x2, y2) {
    const t = (x, y) => (hash(x >> 2, y >> 2) > 0.85 ? 0.75 : 0.96);
    cap(x0, y0, x1, y1, 8, 7, t, 3);
    cap(x1, y1, x2, y2, 7, 5.5, cyl(x1, y1, x2, y2, 7, 0.6, 1.1), 3);
  }
  function scene(f, a) {
    const bob = Math.round(Math.sin(a) * 1.2), turn = Math.sin(a * 2);
    put(tuner);
    head(bob, f > 40 && f < 44);
    // 左手の音叉
    const v = f % 2 ? 1 : -1, amp = f < 30 ? v : 0;
    cap(32, 71, 32, 88, 3.5, 3.5, cyl(32, 71, 32, 90, 4, 0.3, 1.2), 2);
    for (const d of [-1, 1]) {
      const x = 32 + d * 8 + d * Math.max(0, amp);
      line([[32, 71], [32 + d * 8, 66], [x, 31]], "K", 8);
      line([[32, 71], [32 + d * 8, 66], [x, 31]], 0.72, 4);
      line([[x - 1, 63], [x - 1, 34]], "W", 1);
    }
    ell(32, 92, 4, 4, "W", 2);
    sleeve(60, 82, 40, 98, 34, 84);
    ell(32, 80, 7, 6.5, sph(32, 80, 7, 7, 0.7, 1.2), 3);
    line([[29, 79], [36, 79]], "K", 1); line([[29, 83], [35, 83]], "K", 1);
    // 右手の調律ハンマー
    const hx = 121 + Math.round(turn * 3), hy = 52 - Math.round(turn * 2);
    cap(122, 97, hx, hy, 4.5, 3.5, cyl(122, 97, hx, hy, 5, 0.25, 1.15), 3);
    cap(121, 99, 123, 88, 6, 5.5, (x, y) => (y % 4 === 0 ? 0.7 : 0.2), 2);
    cap(hx, hy, hx + 14, hy - 4, 5, 5, cyl(hx, hy, hx + 14, hy - 4, 5, 0.2, 1.1), 3);
    cap(hx + 11, hy - 3, hx + 13, hy + 8, 4, 3, cyl(hx + 11, hy - 3, hx + 13, hy + 8, 4, 0.15, 0.9), 2);
    sleeve(96, 83, 113, 103, 121, 95);
    ell(121, 94, 7, 6.5, sph(121, 94, 7, 7, 0.7, 1.2), 3);
    line([[117, 92], [125, 93]], "K", 1); line([[117, 96], [124, 97]], "K", 1);
    // 澄んだ音粒
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 * 2 + k / 3) % 1;
      const x = 22 + k * 11 + Math.sin(p * TAU + k) * 4, y = 32 - p * 13;
      if (p > 0.85) continue;
      ell(x, y, 2.6, 2.2, "K", 0);
      line([[x + 2, y], [x + 2, y - 8], [x + 5, y - 5]], "K", 1);
      dot(x - 1, y - 1, 2);
    }
    for (let k = 0; k < 2; k++) {
      const r = 5 + ((f + k * 12) % 24) * 0.14;
      for (const d of [-1, 1]) line(curve([32 + d * (9 + r), 36], [32 + d * (12 + r), 45], [32 + d * (9 + r), 54], 8), "K", 1);
    }
    twinkle(f, 6, 40, 36, 6, 48);
    twinkle(f, 26, hx + 6, hy - 9, 5, 48);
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
return char_piano_tuner_hammer_mono;
},
function(){
const coconut_shy_carnival_mono = (() => {
  // ヤシの実を狙う縁日の球投げ台　1bit 12fps 36コマ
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

  const booth = layer(() => {
    // 奥の縞幕
    rect(24, 34, 108, 76, (x, y) => (Math.floor((x - 24) / 9) % 2 ? 0.93 : 0.55), 3);
    rect(24, 34, 108, 9, 0.15, 0);
    // 側柱
    for (const x of [17, 130]) {
      rect(x, 30, 9, 106, cyl(x + 4, 30, x + 4, 136, 5, 0.3, 1.1), 3);
    }
    // 屋根の縞テント
    const stripe = x => Math.floor((x - 12) / 12) % 2;
    poly([[24, 14], [132, 14], [144, 36], [12, 36]], (x, y) => (Math.floor((x - 78) * 40 / (y + 40) / 9 + 20) % 2 ? clamp(1.1 - (y - 14) / 90) : 0.14), 3);
    for (let k = 0; k < 11; k++) {
      const x = 18 + k * 12;
      ell(x, 37, 6, 6, k % 2 ? "W" : 0.14, 2);
    }
    rect(12, 30, 133, 7, (x, y) => (stripe(x) ? 1 : 0.14), 0);
    line([[13, 37], [143, 37]], "K", 1);
    line([[25, 16], [131, 16]], "W", 1);
    // 木のカウンター
    rect(14, 112, 128, 28, (x, y) => {
      if ((y - 112) % 9 === 8 || (x + Math.floor((y - 112) / 9) * 19) % 43 === 0) return 0.05;
      return hash(x >> 3, y) > 0.84 ? 0.4 : 0.7 - (y - 112) / 90;
    }, 3);
    rect(12, 108, 132, 8, grad(12, 108, 12, 116, 1, 0.55), 2);
    // 鉄輪の柱
    for (const x of [48, 78, 108]) {
      rect(x - 3, 84, 6, 25, cyl(x, 84, x, 110, 4, 0.1, 1), 2);
      ell(x, 107, 9, 3.5, 0.6, 2);
    }
  });
  function coconut(x, y, ang) {
    ell(x, y + 14, 10, 3.5, "W", 2);
    ell(x, y + 14, 6, 1.6, "K", 0);
    ell(x, y, 12.5, 14.5, sph(x, y, 13, 15, 0.02, 0.68), 3, ang);
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    for (let k = 0; k < 18; k++) {
      const u = (hash(k, 1) - 0.5) * 18, v = (hash(k, 2) - 0.5) * 22;
      line([P(u, v), P(u * 1.12, v + 4)], k % 3 ? "K" : "W", 1);
    }
    for (const [u, v] of [[-4, -5], [3, -6], [0, -1]]) { const p = P(u, v); ell(p[0], p[1], 1.8, 1.8, "K", 0); }
    for (let k = -2; k <= 2; k++) line([P(k * 2, -13), P(k * 4, -18 + Math.abs(k))], "K", 2);
  }
  function scene(f) {
    put(booth);
    const hit = 14, t = f - hit;
    const tilt = t >= 0 ? Math.sin(t * 0.7) * 0.6 * Math.max(0, 1 - t / 20) : 0;
    coconut(48, 70, 0);
    coconut(108, 70, 0);
    coconut(78 + Math.round(tilt * 14), 70 + Math.round(Math.abs(tilt) * 4), tilt);
    // 飛ぶ白球
    let bx, by;
    if (f < hit) {
      const p = f / hit;
      bx = 36 + 34 * p; by = 126 - 66 * p - Math.sin(p * Math.PI) * 14;
      for (let k = 1; k <= 3; k++) {
        const q = p - k * 0.09;
        if (q < 0) continue;
        ell(36 + 34 * q, 126 - 66 * q - Math.sin(q * Math.PI) * 14, 4 - k * 0.8, 4 - k * 0.8, "W", 1);
      }
    } else {
      const p = (f - hit) / (36 - hit);
      bx = 70 - 34 * p; by = 60 + p * p * 90 - p * 24;
    }
    by = Math.min(by, 126);
    ell(bx, by, 8.5, 8.5, sph(bx, by, 8.5, 8.5, 0.55, 1.3), 3);
    line(curve([bx - 6, by - 2], [bx, by + 3], [bx + 6, by - 2], 6), "K", 1);
    if (t >= 0 && t < 6) {
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8 + 0.4, r0 = 10 + t * 2, r1 = r0 + 9 - t;
        const l = [[72 + Math.cos(q) * r0, 62 + Math.sin(q) * r0], [72 + Math.cos(q) * r1, 62 + Math.sin(q) * r1]];
        line(l, "K", 5);
        line(l, "W", 2);
      }
      spark(70, 61, 9 - t);
    }
    twinkle(f, 24, 140, 20, 4, 36);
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
return coconut_shy_carnival_mono;
},
function(){
const electric_chestnut_roaster_mono = (() => {
  // ドラムが回る卓上の焼き栗焙煎機　1bit 12fps 24コマ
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

  const roaster = layer(() => {
    // 脚
    ell(36, 139, 8, 4, 0.2, 3); ell(120, 139, 8, 4, 0.2, 3);
    // ドーム台
    poly([[20, 104], [36, 96], [120, 96], [136, 104], [138, 134], [130, 139], [26, 139], [18, 134]], (x, y) => {
      if (y >= 105 && y <= 108 && x > 28 && x < 116) return 0.92;
      const u = (x - 78) / 60;
      return clamp(0.34 - u * 0.22 - (y - 108) / 130);
    }, 3);
    line([[22, 115], [22, 130]], "W", 2);
    rect(22, 132, 113, 3, 0.65, 0);
    // つまみと表示灯
    for (const x of [50, 104]) {
      ell(x, 121, 9, 9, sph(x, 121, 9, 9, 0.55, 1.3), 3);
      line([[x, 121], [x + (x < 78 ? -4 : 4), 115]], "K", 2);
    }
    rect(68, 116, 20, 10, "W", 2);
    for (let x = 71; x < 87; x += 4) rect(x, 118, 2, 6, "K");
    // ドラムの奥
    ell(78, 67, 43, 43, 0.1, 3);
    ell(78, 67, 36, 36, grad(50, 40, 104, 96, 0.04, 0.3), 0);
  });
  function nut(x, y, r, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const p = [P(0, -r * 1.15), P(r * 0.6, -r * 0.7), P(r * 1.05, 0), P(r * 0.8, r * 0.7), P(0, r * 0.85), P(-r * 0.8, r * 0.7), P(-r * 1.05, 0), P(-r * 0.6, -r * 0.7)];
    poly(p, sph(x, y, r * 1.1, r * 1.1, 0.12, 0.85), 3);
    poly([p[3], p[4], p[5], P(-r * 0.4, r * 0.35), P(r * 0.4, r * 0.35)], 0.9, 0);
    line([p[5], P(-r * 0.4, r * 0.35), P(r * 0.4, r * 0.35), p[3]], "K", 1);
    const g1 = P(-r * 0.35, -r * 0.35);
    dot(g1[0], g1[1], 2); dot(g1[0] + 1, g1[1], 2); dot(g1[0], g1[1] + 1, 2);
  }
  function scene(f, a) {
    put(roaster);
    const N7 = [[58, 82], [74, 89], [91, 85], [101, 72], [67, 72], [85, 70], [78, 54]];
    for (let k = 0; k < N7.length; k++) {
      const w = a * 2 + k * 1.8;
      const x = N7[k][0] + Math.cos(w) * 3.5, y = N7[k][1] + Math.sin(w) * 3.5 - (k === 6 ? Math.abs(Math.sin(a)) * 6 : 0);
      nut(x, y, 9.5, Math.sin(w) * 0.6 + k);
    }
    // 回る金網
    const off = (f % 10) * 2;
    shape(40, 29, 116, 105, (x, y) => {
      if (Math.hypot(x - 78, y - 67) > 37) return false;
      return (x + y + off) % 20 === 0 || (x - y + off + 160) % 20 === 0;
    }, "W", 0);
    shape(33, 22, 123, 112, (x, y) => {
      const d = Math.hypot(x - 78, y - 67);
      return d > 36 && d <= 43;
    }, (x, y) => ((x - 78) + (y - 67) < -30 ? 0.95 : (x - 78) + (y - 67) < 10 ? 0.55 : 0.2), 0);
    for (let k = 0; k < 8; k++) {
      const t = k * TAU / 8 + f / 24 * TAU / 4;
      ell(78 + Math.cos(t) * 39.5, 67 + Math.sin(t) * 39.5, 2.2, 2.2, "W", 1);
    }
    ell(78, 67, 4.5, 4.5, sph(78, 67, 5, 5, 0.4, 1.2), 2);
    // 湯気と香気の粒
    for (let k = 0; k < 3; k++) {
      const x0 = 52 + k * 27, pts = [];
      const p = (f / 24 + k / 3) % 1;
      for (let j = 0; j < 8; j++) {
        const y = 24 - j * 1.6 - p * 3;
        pts.push([x0 + Math.sin(j * 0.8 - a * 2 + k) * 4, y]);
      }
      line(pts, "K", 4);
      line(pts, "W", 2);
    }
    for (let k = 0; k < 7; k++) {
      const p = (f / 24 + hash(k, 8)) % 1;
      const x = (k % 2 ? 24 + hash(k, 1) * 18 : 114 + hash(k, 1) * 18), y = 66 - p * 46;
      if (p > 0.85) continue;
      if (k % 3) { rect(Math.round(x) - 1, Math.round(y) - 1, 4, 4, "K"); rect(Math.round(x), Math.round(y), 2, 2, "W"); }
      else ell(x, y, 2, 2, "W", 1);
    }
    twinkle(f, 3, 52, 40, 6, 24);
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
return electric_chestnut_roaster_mono;
},
function(){
const rotary_pattern_stamp_mono = (() => {
  // 十二種の絵柄が回る回転イラスト印　1bit 12fps 48コマ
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

  function motif(x, y, k, s, c) {
    if (k === 0) {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const t = i * TAU / 10 - TAU / 4, r = i % 2 ? s * 0.45 : s;
        p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]);
      }
      poly(p, c, 0);
    } else if (k === 1) {
      for (let i = 0; i < 5; i++) {
        const t = i * TAU / 5 - TAU / 4;
        ell(x + Math.cos(t) * s * 0.6, y + Math.sin(t) * s * 0.6, s * 0.4, s * 0.4, c, 0);
      }
      ell(x, y, s * 0.3, s * 0.3, c === "K" ? "W" : "K", 0);
    } else if (k === 2) {
      ell(x - s * 0.42, y - s * 0.3, s * 0.5, s * 0.5, c, 0);
      ell(x + s * 0.42, y - s * 0.3, s * 0.5, s * 0.5, c, 0);
      poly([[x - s * 0.9, y - s * 0.12], [x + s * 0.9, y - s * 0.12], [x, y + s * 0.95]], c, 0);
    } else {
      ell(x, y, s * 0.9, s * 0.9, c, 0);
      ell(x + s * 0.45, y - s * 0.35, s * 0.7, s * 0.7, c === "K" ? "W" : "K", 0);
    }
  }
  const stamp = layer(() => {
    // 持ち手
    cap(64, 44, 64, 62, 14, 17, cyl(64, 30, 64, 70, 20, 0.5, 1.15), 3);
    ell(64, 30, 26, 19, sph(64, 30, 26, 19, 0.45, 1.3), 3);
    ell(55, 23, 6, 3.5, "W", 0, -0.4);
    line(curve([42, 37], [64, 49], [86, 37], 14), 0.55, 1);
    // 本体
    poly([[36, 62], [92, 62], [100, 70], [100, 112], [28, 112], [28, 70]], grad(28, 62, 100, 112, 0.9, 0.3), 3);
    rect(30, 64, 68, 4, "W");
    rect(36, 72, 56, 37, 0.1, 2);
    // 印面の台
    rect(31, 130, 66, 9, grad(31, 130, 97, 139, 0.6, 0.1), 3);
  });
  function gear(x, y, r, ang) {
    const p = [];
    for (let k = 0; k < 32; k++) {
      const t = ang + k * TAU / 32, q = k % 4 < 2 ? r : r - 4;
      p.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
    }
    poly(p, sph(x, y, r, r, 0.35, 1.2), 2);
    ell(x, y, r * 0.4, r * 0.4, "K", 0);
    ell(x, y, r * 0.18, r * 0.18, "W", 0);
  }
  function scene(f, a) {
    put(stamp);
    const n = Math.floor(f / 12), t = f % 12;
    const turn = t < 4 ? t / 4 : 1;
    const idx = (n + 3) % 4;
    // 銀の歯車
    gear(52, 90, 15, (n - 1 + turn) * TAU / 8);
    gear(78, 84, 10, -(n - 1 + turn) * TAU / 5);
    // 回るゴム帯
    rect(27, 110, 74, 20, "K", 3);
    const shift = Math.round((n + turn) * 22);
    for (let k = 0; k < 6; k++) {
      const x = 27 + ((k * 22 + shift) % 132) - 11;
      if (x < 34 || x > 94) continue;
      motif(x, 119, ((k % 4) + 4) % 4, 6.5, "W");
    }
    for (let x = 30; x < 100; x += 5) { rect(x, 111, 2, 2, "W"); rect((x + shift) % 70 + 29, 127, 2, 2, "W"); }
    // 横のダイヤル
    const da = (n + turn) * TAU / 12;
    gear(106, 88, 17, da);
    ell(106, 88, 11, 11, "W", 2);
    line([[106, 88], [106 + Math.sin(da * 3) * 9, 88 - Math.cos(da * 3) * 9]], "K", 3);
    if (t < 5) {
      for (const d of [-0.5, 0, 0.5]) line([[106 + Math.cos(d - 0.9) * 21, 88 + Math.sin(d - 0.9) * 21], [106 + Math.cos(d - 0.9) * 27, 88 + Math.sin(d - 0.9) * 27]], "K", 2);
    }
    // 押した絵柄の見本
    rect(106, 110, 32, 30, "W", 3);
    rect(108, 112, 28, 26, (x, y) => ((x + y) % 2 === 0 && (x < 110 || x > 133 || y < 114 || y > 135) ? 0 : 1));
    motif(122, 125, (idx + Math.floor(t / 12) + (turn < 1 ? 0 : 1)) % 4, 6 + turn * 4, "K");
    twinkle(f, 6, 76, 22, 6, 48);
    twinkle(f, 28, 96, 68, 5, 48);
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
return rotary_pattern_stamp_mono;
},
function(){
const midcentury_slat_credenza_mono = (() => {
  // 縦格子引き戸の北欧サイドボード　1bit 12fps 48コマ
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

  function teak(x, y) {
    const w = Math.sin(y * 1.25 + Math.sin(x * 0.06) * 2.6 + Math.sin(x * 0.017) * 3);
    return w > 0.82 ? 0.22 : hash(x >> 3, y) > 0.86 ? 0.42 : 0.62 - (x - 16) / 620;
  }
  const cabinet = layer(() => {
    // 斜めの木脚
    for (const [x0, x1] of [[34, 24], [54, 49], [102, 107], [122, 132]]) cap(x0, 116, x1, 138, 5, 2.5, cyl(x0, 116, x1, 138, 5, 0.05, 0.85), 3);
    rect(26, 114, 104, 7, 0.12, 2);
    // 本体
    poly([[14, 70], [142, 70], [142, 115], [138, 119], [18, 119], [14, 115]], teak, 3);
    rect(12, 66, 132, 8, grad(12, 66, 144, 74, 1, 0.45), 3);
    line([[13, 74], [143, 74]], "K", 1);
    // 左の引き出し
    for (let k = 0; k < 3; k++) {
      const y = 77 + k * 13;
      rect(20, y, 34, 11, (x, yy) => teak(x, yy + k * 17) + 0.12, 2);
      line([[21, y + 1], [52, y + 1]], "W", 1);
      rect(30, y + 4, 14, 3, "K"); line([[31, y + 4], [42, y + 4]], "W", 1);
    }
    // 引き戸の奥（棚と器）
    rect(59, 77, 78, 37, 0.06, 2);
    rect(59, 95, 78, 3, 0.55, 0);
    ell(122, 91, 8, 4, sph(122, 91, 8, 4, 0.5, 1.2), 1);
    rect(115, 101, 5, 12, 0.8, 1); rect(122, 104, 5, 9, 0.45, 1); rect(129, 100, 5, 13, 1, 1);
  });
  function door(x, w) {
    rect(x, 77, w, 37, "K", 2);
    for (let i = 0; i < w - 2; i++) {
      const m = i % 5;
      if (m === 4) continue;
      rect(x + 1 + i, 78, 1, 35, m === 0 ? 1 : m === 1 ? 0.8 : m === 2 ? 0.45 : 0.22);
    }
    rect(x, 77, w, 3, 0.5); rect(x, 111, w, 3, 0.3);
    line([[x, 80], [x + w - 1, 80]], "K", 1); line([[x, 110], [x + w - 1, 110]], "K", 1);
  }
  const vase = layer(() => {
    ell(42, 55, 13, 12, sph(42, 55, 13, 12, 0.1, 1.15), 3);
    rect(38, 40, 9, 6, cyl(42, 40, 42, 46, 5, 0.2, 1), 2);
    ell(37, 51, 2.5, 3.5, "W", 0, 0.6);
  });
  const clock = layer(() => {
    rect(98, 60, 24, 5, 0.3, 2);
    ell(110, 46, 17, 17, sph(110, 46, 17, 17, 0.15, 0.8), 3);
    ell(110, 46, 12.5, 12.5, "W", 1);
    for (let k = 0; k < 12; k++) {
      const t = k * TAU / 12;
      dot(110 + Math.cos(t) * 10, 46 + Math.sin(t) * 10, 1);
      if (k % 3 === 0) dot(110 + Math.cos(t) * 9, 46 + Math.sin(t) * 9, 1);
    }
  });
  function leaf(x, y, len, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    cap(x, y, x + c * len * 0.3, y + s * len * 0.3, 1, 1, "K", 1);
    ell(x + c * len * 0.65, y + s * len * 0.65, len * 0.42, len * 0.22, sph(x + c * len * 0.65, y + s * len * 0.65, len * 0.42, len * 0.3, 0.15, 0.9), 2, ang);
    line([[x + c * len * 0.35, y + s * len * 0.35], [x + c * len * 0.9, y + s * len * 0.9]], "W", 1);
  }
  function scene(f, a) {
    put(cabinet);
    // 引き戸がすべる
    const p = f < 6 ? 0 : f < 20 ? (f - 6) / 14 : f < 28 ? 1 : f < 42 ? 1 - (f - 28) / 14 : 0;
    const s = Math.round(p * p * (3 - 2 * p) * 25);
    door(59, 40);
    door(98 - s, 39);
    line([[132 - s, 90], [132 - s, 101]], "K", 3); line([[131 - s, 91], [131 - s, 100]], "W", 1);
    line([[64, 90], [64, 101]], "K", 3); line([[63, 91], [63, 100]], "W", 1);
    put(vase);
    const sw = Math.sin(a) * 0.1;
    leaf(42, 41, 23, -2.75 + sw);
    leaf(43, 40, 26, -1.85 + sw);
    leaf(43, 41, 21, -0.95 - sw);
    leaf(42, 41, 16, -0.15 - sw);
    put(clock);
    const m = f / 48 * TAU;
    line([[110, 46], [110 + Math.sin(m) * 9, 46 - Math.cos(m) * 9]], "K", 1);
    line([[110, 46], [116, 48]], "K", 2);
    twinkle(f, 10, 130, 68, 5, 48);
    twinkle(f, 34, 34, 49, 4, 48);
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
return midcentury_slat_credenza_mono;
},
function(){
const handheld_vane_anemometer_mono = (() => {
  // 小さな羽根が回る携帯デジタル風速計　1bit 12fps 24コマ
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

  const meter = layer(() => {
    // 握り本体
    const yellow = (x, y) => clamp(1.12 - Math.max(0, x - 76) / 40 - Math.max(0, y - 118) / 80);
    poly([[58, 88], [102, 88], [106, 102], [100, 120], [102, 136], [94, 143], [66, 143], [58, 136], [60, 120], [54, 102]], yellow, 3);
    rect(72, 78, 16, 12, cyl(80, 78, 80, 90, 9, 0.3, 1), 3);
    line([[60, 94], [59, 102], [64, 116]], "W", 2);
    // 表示窓
    rect(63, 94, 34, 24, "K", 2);
    rect(66, 97, 28, 18, 0.78, 0);
    line([[66, 97], [93, 97]], "K", 1);
    // ボタン
    for (const [x, t] of [[70, 0.2], [90, 0.55]]) {
      ell(x, 127, 6, 5, sph(x, 127, 6, 5, t, t + 0.55), 2);
    }
    for (let y = 135; y <= 139; y += 3) line([[70, y], [90, y]], "K", 1);
    // 風車の保護枠
    ell(80, 45, 36, 36, sph(80, 45, 36, 36, 0.55, 1.3), 3);
    ell(80, 45, 28, 28, "K", 1);
    ell(80, 45, 25, 25, grad(60, 25, 100, 65, 0.98, 0.7), 0);
    for (let k = 0; k < 4; k++) {
      const t = k * TAU / 4 + TAU / 8;
      ell(80 + Math.cos(t) * 32, 45 + Math.sin(t) * 32, 2.2, 2.2, "W", 1);
    }
  });
  function scene(f, a) {
    put(meter);
    // 高速回転する羽根
    const th = f / 24 * TAU * 2 / 5 * 3;
    for (let k = 0; k < 5; k++) {
      const t = th + k * TAU / 5;
      const P = (r, d) => [80 + Math.cos(t + d) * r, 45 + Math.sin(t + d) * r];
      poly([P(5, -0.3), P(17, -0.28), P(24, -0.02), P(23, 0.5), P(14, 0.62), P(5, 0.5)], 0.14, 1);
      line([P(9, 0), P(20, 0.12)], "W", 1);
    }
    for (let k = 0; k < 3; k++) {
      const t0 = th * 0.5 + k * TAU / 3, arc = [];
      for (let i = 0; i <= 6; i++) arc.push([80 + Math.cos(t0 + i * 0.12) * 26, 45 + Math.sin(t0 + i * 0.12) * 26]);
      line(arc, "K", 1);
    }
    line([[80, 20], [80, 33]], "K", 1); line([[80, 57], [80, 70]], "K", 1);
    ell(80, 45, 6, 6, sph(80, 45, 6, 6, 0.4, 1.3), 2);
    dot(78, 43, 2);
    // 風速バー
    for (let k = 0; k < 5; k++) {
      const h = 4 + k * 2.4;
      const on = k <= 2 + Math.round(Math.sin(a * 2) * 2);
      rect(68 + k * 5, Math.round(113 - h), 4, Math.round(h), on ? "K" : 0.55);
    }
    // 風の筋
    for (let k = 0; k < 4; k++) {
      const p = (f / 24 + k / 4) % 1, y = 20 + k * 18;
      const right = k % 2;
      const x = right ? 112 + p * 18 : 14 + p * 18;
      const q = curve([x, y], [x + 8, y - 4], [x + 16, y], 8);
      if (p > 0.86) continue;
      line(q, "K", 5);
      line(q, "W", 2);
    }
    twinkle(f, 3, 58, 24, 6, 24);
    twinkle(f, 15, 98, 91, 4, 24);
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
return handheld_vane_anemometer_mono;
},
function(){
const street_bike_repair_stand_mono = (() => {
  // 工具が鎖で下がる街角の自転車修理柱　1bit 12fps 48コマ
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

  function steel(cx, r) { return cyl(cx, 0, cx, 150, r, 0.04, 0.82); }
  const stand = layer(() => {
    // 台座
    ell(78, 137, 38, 7, grad(40, 130, 116, 144, 0.8, 0.15), 3);
    for (const x of [50, 106]) ell(x, 137, 2.5, 2, "W", 1);
    // 支柱
    rect(68, 42, 20, 96, steel(77, 11), 3);
    line([[72, 46], [72, 132]], "W", 2);
    rect(65, 128, 26, 9, steel(77, 14), 2);
    rect(66, 70, 24, 6, steel(77, 13), 2);
    // 二本の腕と握り
    for (const d of [-1, 1]) {
      const x = v => 78 + d * v;
      cap(x(6), 40, x(34), 27, 7, 6, cyl(x(6), 40, x(34), 27, 7, 0.08, 0.9), 3);
      cap(x(34), 27, x(53), 22, 8.5, 8.5, (X, Y) => (X % 4 === 0 ? 0.45 : 0.08), 3);
      line([[x(37), 22], [x(50), 18]], "W", 1);
      ell(x(34), 27, 5, 8, "W", 1, d * -0.3);
    }
    ell(78, 39, 16, 13, sph(78, 39, 16, 13, 0.08, 1.05), 3);
    ell(72, 34, 4, 2.5, "W", 0, -0.5);
    // 差し込み工具
    rect(64, 76, 28, 12, 0.7, 2);
    for (const [x, t, len] of [[68, 0.95, 24], [76, 0.3, 28], [84, 0.65, 22]]) {
      rect(x, 88, 5, 7, t, 2);
      rect(x + 1, 95, 3, len - 10, "W", 2);
      line([[x, 90], [x + 4, 90]], "K", 1);
    }
    // 空気入れ
    rect(24, 80, 18, 50, cyl(33, 80, 33, 130, 10, 0.1, 1.1), 3);
    rect(18, 130, 30, 7, grad(18, 130, 48, 137, 0.75, 0.15), 3);
    rect(30, 62, 6, 18, cyl(33, 62, 33, 80, 4, 0.4, 1.2), 2);
    rect(20, 56, 26, 8, grad(20, 56, 20, 64, 0.6, 0.05), 3);
    line([[22, 57], [43, 57]], "W", 1);
    ell(33, 100, 8, 8, "W", 2);
    line([[33, 100], [37, 95]], "K", 2);
    for (let k = 0; k < 5; k++) { const t = Math.PI * (0.8 + k * 0.35); dot(33 + Math.cos(t) * 6, 100 + Math.sin(t) * 6, 1); }
    const hose = curve([40, 126], [62, 146], [68, 108], 20);
    line(hose, "K", 6);
    line(hose, 0.45, 2);
  });
  function chain(x0, y0, x1, y1) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6));
    for (let k = 0; k <= n; k++) {
      const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
      ell(x, y, k % 2 ? 2 : 3.6, 4, "W", 2);
      if (k % 2 === 0) ell(x, y, 1.2, 2, "K", 0);
    }
  }
  function spanner(x, y, a) {
    const s = Math.sin(a), c = Math.cos(a);
    const P = (u, v) => [x + u * c + v * s, y - u * s + v * c];
    const metal = (X, Y) => ((X - x) - (Y - y - 16) * s < -1 ? 1 : 0.55);
    cap(...P(0, 5), ...P(0, 27), 4, 4, metal, 3);
    ell(...P(0, 3), 7, 7, metal, 3);
    ell(...P(0, 3), 3, 3, "K", 0);
    ell(...P(0, 33), 10, 10, metal, 3);
    poly([P(-3.5, 33), P(3.5, 33), P(6, 46), P(-6, 46)], "K", 0);
    line([P(-1, 9), P(-1, 24)], "W", 1);
  }
  function scene(f, a) {
    put(stand);
    const sw = Math.sin(a) * 0.2, sw2 = Math.sin(a - 0.8) * 0.3;
    const hx = 117 + Math.sin(sw) * 40, hy = 32 + Math.cos(sw) * 40;
    chain(117, 33, hx, hy);
    spanner(hx, hy + 2, sw2);
    twinkle(f, 6, 84, 36, 6, 48);
    twinkle(f, 24, hx + 4, hy + 30, 6, 48);
    twinkle(f, 36, 38, 86, 4, 48);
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
return street_bike_repair_stand_mono;
},
function(){
const stroboscope_wheel_illusion_mono = (() => {
  // 点滅光で車輪が止まるストロボ実験　1bit 12fps 24コマ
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

  const rig = layer(() => {
    // 円盤の台
    poly([[53, 70], [69, 70], [72, 132], [50, 132]], cyl(61, 70, 61, 132, 12, 0.1, 0.95), 3);
    poly([[30, 130], [92, 130], [98, 141], [24, 141]], grad(24, 130, 98, 141, 0.85, 0.2), 3);
    // ストロボ灯の支柱
    rect(123, 76, 9, 58, cyl(127, 76, 127, 134, 5, 0.15, 1.05), 3);
    ell(127, 137, 16, 5, grad(111, 132, 143, 142, 0.8, 0.15), 3);
  });
  const faces = {};
  function face(f, lit) {
    const cx = 61, cy = 66;
    ell(cx, cy, 49, 49, sph(cx, cy, 49, 49, 0.25, 0.85), 3);
    const rot = f * (TAU / 8) / 6;
    shape(cx - 45, cy - 45, cx + 45, cy + 45, (x, y) => Math.hypot(x - cx, y - cy) <= 44, (x, y) => {
      const d = Math.hypot(x - cx, y - cy), t = Math.atan2(y - cy, x - cx);
      if (lit) {
        const s = Math.floor((t / TAU * 16) + 32 + (d > 27 ? 0 : 1));
        return s % 2 ? 1 : 0;
      }
      const s = Math.sin((t - rot) * 8 + (d > 27 ? 0 : Math.PI));
      return clamp(0.5 + s * 0.17);
    }, 1);
    shape(cx - 28, cy - 28, cx + 28, cy + 28, (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - 27) < 1.3, "K", 0);
  }
  function spinner(f, lit) {
    const cx = 61, cy = 66, rot = f * (TAU / 8) / 6, key = lit ? "lit" : f % 6;
    put(faces[key] || (faces[key] = layer(() => face(f % 6, lit))));
    // 回転の目印
    if (!lit) {
      for (let k = 0; k < 3; k++) {
        const arc = [], t0 = rot * 3 + k * TAU / 3, r = 17 + k * 9;
        for (let i = 0; i <= 10; i++) arc.push([cx + Math.cos(t0 + i * 0.1) * r, cy + Math.sin(t0 + i * 0.1) * r]);
        line(arc, "W", 2);
      }
    }
    ell(cx, cy, 8, 8, sph(cx, cy, 8, 8, 0.3, 1.3), 3);
    ell(cx, cy, 2.5, 2.5, "K", 0);
  }
  function scene(f) {
    const lit = f % 6 < 2;
    put(rig);
    spinner(f, lit);
    // 灯体
    poly([[120, 42], [141, 46], [141, 78], [120, 82]], cyl(130, 40, 130, 84, 22, 0.05, 0.7), 3);
    for (let y = 52; y <= 72; y += 5) { line([[127, y], [138, y]], "K", 2); line([[127, y + 2], [137, y + 2]], "W", 1); }
    ell(119, 62, 7, 21, lit ? "W" : grad(112, 41, 126, 83, 0.6, 0.2), 3);
    ell(118, 62, 3.5, 14, lit ? 0.9 : 0.15, 1);
    ell(134, 80, 3, 3, lit ? "W" : "K", 2);
    if (lit) {
      for (let k = -2; k <= 2; k++) {
        const t = Math.PI + k * 0.33, r = f % 6 === 0 ? 20 : 23;
        const l = [[118 + Math.cos(t) * 11, 62 + Math.sin(t) * 22], [118 + Math.cos(t) * r, 62 + Math.sin(t) * (r + 12)]];
        line(l, "K", 5);
        line(l, "W", 2);
      }
      spark(115, 46, f % 6 === 0 ? 7 : 5);
      spark(37, 35, f % 6 === 0 ? 5 : 3);
    }
    // 点滅周期の表示
    for (let k = 0; k < 4; k++) {
      ell(108 + k * 10, 24, 3.5, 3.5, k === Math.floor(f / 6) ? "W" : "K", 2);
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
return stroboscope_wheel_illusion_mono;
},
function(){
const glacial_erratic_boulder_mono = (() => {
  // 草原にぽつんと乗る巨大な氷河迷子石　1bit 12fps 48コマ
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

  function soil(x, y) {
    const h = hash(x >> 2, y >> 2);
    const lit = x < 78 ? 0.55 : 0.28;
    return h > 0.85 ? lit + 0.4 : h < 0.15 ? 0.05 : lit;
  }
  const tile = layer(() => {
    poly([[17, 110], [78, 134], [139, 110], [139, 119], [78, 144], [17, 119]], soil, 3);
    line([[18, 114], [78, 138], [138, 114]], "K", 1);
    poly([[17, 110], [78, 86], [139, 110], [78, 134]], (x, y) => {
      const h = hash(x, y >> 1);
      return h > 0.9 ? 0.2 : h < 0.07 ? 1 : 0.62 - (x - 78) / 400;
    }, 3);
    for (let k = 0; k < 40; k++) {
      const u = hash(k, 21), v = hash(k, 22);
      const x = 23 + (u + v) * 55, y = 110 + (v - u) * 21;
      line([[x - 2, y - 2], [x, y], [x + 2, y - 3]], "K", 1);
    }
    ell(86, 115, 47, 13, (x, y) => ((x + y) % 2 ? 0.15 : null), "in");
  });
  const ROCK = [[34, 108], [27, 84], [36, 52], [52, 29], [76, 17], [99, 23], [117, 42], [129, 72], [125, 104], [106, 119], [76, 123], [50, 119]];
  const rock = layer(() => {
    poly(ROCK, 0.8, 3);
    const face = (p, hi, lo) => poly(p, (x, y) => {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      const t = ((x - Math.min(...xs)) / (Math.max(...xs) - Math.min(...xs)) + (y - Math.min(...ys)) / (Math.max(...ys) - Math.min(...ys))) / 2;
      const h = hash(x >> 1, y >> 1);
      return clamp(hi + (lo - hi) * t + (h > 0.92 ? -0.35 : h < 0.06 ? 0.3 : 0));
    }, 0);
    face([[36, 52], [52, 29], [76, 17], [72, 48], [50, 62]], 1.1, 0.88);
    face([[76, 17], [99, 23], [117, 42], [92, 58], [72, 48]], 1, 0.72);
    face([[36, 52], [50, 62], [54, 98], [50, 119], [34, 108], [27, 84]], 0.85, 0.5);
    face([[50, 62], [72, 48], [92, 58], [86, 104], [54, 98]], 0.95, 0.62);
    face([[92, 58], [117, 42], [129, 72], [125, 104], [106, 119], [86, 104]], 0.55, 0.2);
    face([[54, 98], [86, 104], [106, 119], [76, 123], [50, 119]], 0.55, 0.3);
    const crack = (p, w) => { line(p, "K", w); line(p.map(q => [q[0] + 2, q[1] + 1]), "W", 1); };
    crack([[72, 48], [50, 62], [36, 52]], 1);
    crack([[72, 48], [92, 58], [117, 42]], 1);
    crack([[92, 58], [86, 104], [106, 119]], 2);
    crack([[50, 62], [54, 98], [50, 116]], 1);
    crack([[76, 20], [72, 34], [78, 42]], 2);
    crack([[102, 72], [112, 84], [108, 92]], 1);
    crack([[62, 74], [70, 80], [67, 90]], 1);
  });
  function tuft(x, y, h, sw) {
    for (const [dx, k] of [[-5, 0.65], [-2, 0.95], [2, 1], [5, 0.7]]) {
      const p = curve([x + dx * 0.5, y], [x + dx, y - h * k * 0.6], [x + dx * 1.6 + sw, y - h * k], 8);
      line(p, "K", 4);
      line(p, k > 0.9 ? "W" : 0.6, 1);
    }
  }
  function scene(f, a) {
    put(tile);
    put(rock);
    // 岩肌を滑る雲影
    const cx = -10 + f / 48 * 180;
    shape(cx - 26, 16, cx + 26, 124, (x, y) => {
      const e = (x - cx - (y - 70) * 0.25) / 17;
      return g[y * S + x] === 2 && Math.abs(e) < 1;
    }, (x, y) => {
      const e = Math.abs(x - cx - (y - 70) * 0.25) / 17;
      return y < 124 && ((x + y * 2) % 4 === 0 && (e < 0.7 || (x + y) % 2 === 0)) ? 0 : null;
    }, 0);
    const T = [[30, 116, 15, 0], [44, 122, 19, 0.8], [61, 126, 13, 1.6], [93, 127, 16, 2.4], [113, 122, 20, 3.1], [128, 114, 14, 4], [25, 111, 9, 5], [132, 110, 10, 5.6], [77, 131, 9, 2]];
    for (const [x, y, h, ph] of T) tuft(x, y, h, Math.round(Math.sin(a * 2 - ph) * 3));
    for (const [x, y] of [[52, 130], [104, 129], [24, 108]]) {
      ell(x, y, 3, 2.5, "W", 1);
      dot(x, y, 1);
    }
    twinkle(f, 8, 62, 30, 5, 48);
    twinkle(f, 30, 96, 66, 4, 48);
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
return glacial_erratic_boulder_mono;
}
]);
