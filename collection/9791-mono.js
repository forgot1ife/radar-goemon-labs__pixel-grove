window.pixelBatch("9791-mono",[
function(){
const ui_close_circle_mono = (() => {
  // 赤い閉じる丸　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 78, CY = 75;
  const cross = (w, tone, lw, dy) => {
    path([[CX - 21, CY - 21 + dy], [CX + 21, CY + 21 + dy]], w, tone, lw);
    path([[CX + 21, CY - 21 + dy], [CX - 21, CY + 21 + dy]], w, tone, lw);
  };
  function badge() {
    // 縁の厚み
    ell(CX, CY + 7, 52, 52, (x, y) => (y > CY + 50 ? 0 : (x - CX) < -26 ? 0.35 : 0.1), 3);
    ell(CX, CY, 52, 52, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / (r || 1);
      if (r > 47.5) return n > 0.3 ? 0.9 : n > -0.3 ? 0.45 : 0.15;
      if (r > 45.5) return 0;
      return clamp(0.3 + n * 0.3 * (r / 45) - Math.max(0, dx + dy) / 420);
    }, 3);
    path(arcPts(CX, CY, 40, 40, Math.PI * 1.08, Math.PI * 1.42, 14), 4, 1, -1);
    path(arcPts(CX, CY, 40, 40, Math.PI * 0.95, Math.PI * 1.0, 4), 4, 1, -1);
    path(arcPts(CX, CY, 41, 41, Math.PI * 0.12, Math.PI * 0.4, 10), 2, 0.75, -1);
    // 太いバツ印
    cross(20, 0, 2, 4);
    path([[CX - 21, CY - 21], [CX + 21, CY + 21]], 17, 1, 3);
    cross(17, 1, 3, 0);
    cross(17, (x, y) => (y > CY + 15 ? 0.7 : 1), 0, 0);
  }
  const layer = () => bake("badge", badge);
  function scene(f) {
    const L = layer();
    const k = f % 24;
    const s = [1, 1, 1, 1, 1, 1, 0.94, 0.9, 1.02, 1.1, 1.12, 1.08, 1.03, 0.97, 0.99, 1.01][k] || 1;
    const sx = s < 1 ? 2 - s : s, sy = s;
    // ぽんと弾む
    for (let y = 1; y < S - 1; y++) {
      const v = Math.round(CY + (y - CY) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 1; x < S - 1; x++) {
        const u = Math.round(CX + (x - CX) / sx);
        if (u >= 0 && u < S && L.g[v * S + u]) g[y * S + x] = L.g[v * S + u];
      }
    }
    // バツ印を走る光(縁取りした斜めの帯)
    const g0 = ((f + 12) % 24) * 8 + 92;
    gleam(g0, 4, 1, 1, (x, y) => {
      const u = (x - CX) / sx, v = (y - CY) / sy;
      return Math.abs(Math.abs(u) - Math.abs(v)) < 9.5 && Math.abs(u) < 25;
    });
    for (let i = 0; i < 2; i++) {
      const d = (f + 36 + i * 3) % 24;
      if (d < 10) {
        const a = g0 - 80;
        spark(CX - 22 + i * 44, CY - 22, i ? 0 : [3, 5, 7, 9, 9, 8, 6, 5, 4, 3][d]);
      }
    }
    if (k >= 9 && k < 15) {
      const o = k - 9;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), n = Math.sin(a);
        path([[CX + c * (63 + o), CY + n * (63 + o)], [CX + c * (70 + o), CY + n * (70 + o)]], 3, 0, 1, 2);
      }
    }
    twinkle(f, 14, 128, 26, 10);
    twinkle(f, 34, 26, 128, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_close_circle_mono;
},
function(){
const ui_plus_circle_mono = (() => {
  // 緑の追加プラス　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 78, CY = 75;
  // 彫り線の濃淡: l が大きいほど黒線が細くなる
  const engrave = (x, y, l) => {
    const p = ((Math.round(x + y) % 5) + 5) % 5;
    return p < Math.round((1 - clamp(l)) * 5) ? 0 : 1;
  };
  function button() {
    ell(CX, CY + 8, 52, 52, (x, y) => (y > CY + 52 ? 0 : ((x + y) & 1) && x < CX - 14 ? 1 : 0), 3);
    ell(CX, CY, 52, 52, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / (r || 1);
      if (r > 47) return n > 0.25 ? 1 : n > -0.35 ? 0.62 : 0.3;
      if (r > 45) return 0;
      return engrave(x, y, 0.5 + n * 0.42 * (r / 45) - Math.max(0, dx + dy) / 500);
    }, 3);
    path(arcPts(CX, CY, 39, 39, Math.PI * 1.07, Math.PI * 1.4, 14), 4.5, 1, 1);
    path(arcPts(CX, CY, 39, 39, Math.PI * 0.93, Math.PI * 0.99, 4), 4.5, 1, 1);
  }
  const plus = (grow, dy) => {
    const a = 10 + grow, b = 30 + grow, y = CY + dy;
    return [[CX - a, y - b], [CX + a, y - b], [CX + a, y - a], [CX + b, y - a], [CX + b, y + a], [CX + a, y + a],
      [CX + a, y + b], [CX - a, y + b], [CX - a, y + a], [CX - b, y + a], [CX - b, y - a], [CX - a, y - a]];
  };
  function scene(f) {
    const k = f % 24;
    const env = Math.max(0, 1 - k / 18);
    const q = Math.sin(k * Math.PI / 3) * env * 0.085;
    const lit = k < 8;
    // ぷるんと弾む
    view(squash(CX, 135, 1 + q, 1 - q, 0), () => {
      const L = bake("button", button);
      if (q === 0) stamp(L);
      else {
        for (let y = 1; y < S - 1; y++) {
          const v = Math.round(135 + (y - 135) / (1 - q));
          if (v < 0 || v >= S) continue;
          for (let x = 1; x < S - 1; x++) {
            const u = Math.round(CX + (x - CX) / (1 + q));
            if (u >= 0 && u < S && L.g[v * S + u]) g[y * S + x] = L.g[v * S + u];
          }
        }
      }
      shape(plus(1, 5), 0, 2);
      shape(plus(0, 0), (x, y) => (y > CY + 24 || (y > CY + 6 && Math.abs(x - CX) > 11) ? 0.75 : 1), 3);
      if (lit) shape(plus(-5, 0), (x, y) => (k < 4 ? 1 : 0.9), 1);
    });
    // 中央の光が広がる
    if (lit) {
      spark(CX, CY, [4, 8, 13, 17, 14, 10, 7, 4][k]);
      const o = k * 1.2;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
        path([[CX + c * (62 + o), CY + s * (62 + o)], [CX + c * (69 + o), CY + s * (69 + o)]], 3, 1, 2);
      }
    }
    // まわりの小さな十字
    for (const [x, y, at] of [[131, 25, 10], [24, 31, 26], [132, 124, 38]]) {
      const d = (f - at + 48) % 48;
      if (d >= 14) continue;
      const r = [2, 4, 5, 6, 7, 7, 7, 6, 6, 5, 4, 4, 3, 2][d], w = Math.max(1.5, r * 0.55);
      path([[x - r, y], [x + r, y]], w, 1, 2);
      path([[x, y - r], [x, y + r]], w, 1, 2);
      path([[x - r, y], [x + r, y]], w, 1, 0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_plus_circle_mono;
},
function(){
const ui_edit_pencil_mono = (() => {
  // 鉛筆の編集印　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const R = Math.SQRT1_2;
  function sheet() {
    rr(23, 25, 86, 118, 5, 0.3, 3);
    shape([[19, 18], [86, 18], [106, 38], [106, 137], [19, 137]], (x, y) => {
      if (x > 101 || y > 132) return 0.72;
      return x + y > 200 && hash(x, y) > 0.9 ? 0.6 : 1;
    }, 3);
    shape([[86, 18], [86, 38], [106, 38]], (x, y) => (x - 86 + (38 - y) < 9 ? 0.85 : 0.5), 2);
    shape([[87, 39], [106, 39], [106, 45], [92, 43]], 0.6, 0);
    pen([[24, 24], [24, 130]], 1);
    pen([[24, 24], [80, 24]], 1);
  }
  function pencil() {
    // 削った木と芯
    shape([[0, 0], [27, -13.5], [27, 13.5]], (u, v) => (v < -3 ? 1 : v < 4 ? 0.82 : 0.45), 3);
    shape([[0, 0], [10, -5], [9, 0], [10, 5]], (u, v) => (v < -1.5 && u > 4 ? 0.5 : 0), 1);
    pen([[13, -3], [23, -8]], 1);
    pen([[13, 3], [23, 8]], 1);
    // 六角の軸
    shape([[27, -13.5], [88, -13.5], [88, 13.5], [27, 13.5], [22, 9], [27, 4.5], [22, 0], [27, -4.5], [22, -9]], (u, v) => {
      if (v < -4.5) return v < -10.5 ? 0.55 : v < -7.5 ? 1 : 0.68;
      if (v < 4.5) return 0.34;
      return v > 10.5 ? 0.3 : 0.1;
    }, 3);
    pen([[27, -4.5], [88, -4.5]], 2);
    pen([[27, 4.5], [88, 4.5]], 1);
    // 金具
    shape([[87, -14.5], [101, -14.5], [101, 14.5], [87, 14.5]], (u, v) => {
      if (Math.abs(u - 91) < 1.3 || Math.abs(u - 97) < 1.3) return 0;
      return v < -9 ? 0.7 : v < -3 ? 1 : v < 6 ? 0.55 : 0.25;
    }, 2);
    // 消しゴム
    shape([[101, -13.5], [110, -13.5], [115, -9], [115, 9], [110, 13.5], [101, 13.5]], (u, v) => (v < -7 ? 1 : v < 3 ? 0.8 : v < 8 ? 0.58 : 0.4), 3);
  }
  function scene(f) {
    stamp(bake("sheet", sheet));
    const ph = f * TAU / 12;
    const jig = 3.6 * Math.sin(ph), lift = 1.2 * Math.abs(Math.cos(ph));
    // 下の横線と走る光
    path([[34, 122], [96, 122]], 7, 0, 0);
    pen([[34, 127], [96, 127]], 1);
    const s = 28 + (f % 24) * 4;
    if (s < 98) {
      const a = Math.max(34, s), b = Math.min(96, s + 13);
      if (b > a) path([[a, 121.5], [b, 121.5]], 3, 1, 0);
    }
    // 書き跡
    const pts = [];
    for (let x = 34; x <= 56 + jig; x += 3) pts.push([x, 104 + Math.round(2.4 * Math.sin((x - 34) * 0.55))]);
    path(pts, 2.6, 0, 0);
    const tx = 56 + jig, ty = 104 - lift;
    view([R, -R, R, R, Math.round(tx), Math.round(ty)], pencil);
    const k = f % 24;
    if (k >= 4 && k < 14) spark(34 + (k - 4) * 6.5, 122, [3, 5, 7, 8, 9, 9, 8, 7, 5, 3][k - 4]);
    twinkle(f, 5, 136, 66, 9);
    twinkle(f, 27, 126, 121, 10);
    twinkle(f, 40, 56, 44, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_edit_pencil_mono;
},
function(){
const ui_trash_can_red_mono = (() => {
  // 赤い削除ゴミ箱　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function bin() {
    const BODY = [[35, 58], [121, 58], [113, 133], [107, 139], [49, 139], [43, 133]];
    shape(BODY, (x, y) => {
      const u = (x - 78) / (43 - (y - 58) * 0.09);
      let l = u < -0.82 ? 0.5 : u < -0.6 ? 0.95 : u < -0.2 ? 0.62 : u < 0.4 ? 0.42 : u < 0.72 ? 0.26 : u < 0.88 ? 0.12 : 0.4;
      if (y < 66) l -= 0.2;
      return clamp(l);
    }, 3);
    // 縦の溝
    for (const [a, b] of [[56, 59], [78, 78], [100, 97]]) {
      cap(a, 73, b, 123, 5.5, 5, (x, y) => {
        const q = x - a - (b - a) * (y - 73) / 50;
        return q < -1.5 ? 0 : q < 2 ? 0.22 : 1;
      }, 2);
    }
    path([[50, 132], [106, 132]], 2.4, 0, -1);
    pen([[51, 135], [105, 135]], 2);
  }
  function lid() {
    // 取っ手
    const h = [[58, 45], [58, 32], [65, 27], [91, 27], [98, 32], [98, 45]];
    path(h, 8, 0, 3);
    path(h, 4, (x) => (x < 80 ? 0.9 : 0.45), 0);
    pen([[62, 30], [78, 27]], 2);
    rr(24, 41, 108, 17, 7, (x, y) => {
      const k = (y - 41) / 17;
      if (k < 0.24) return x < 96 ? 1 : 0.7;
      return k < 0.55 ? 0.55 : k < 0.75 ? 0.32 : 0.14;
    }, 3);
    path([[31, 52], [125, 52]], 1.6, 0, 0);
    path([[33, 46], [58, 46]], 3, 1, 0);
    ell(125, 50, 3.5, 3.5, 1, 2);
  }
  function scene(f) {
    const k = f % 24;
    const angle = [0.12, 0.18, 0.215, 0.23, 0.22, 0.21, 0.215, 0.21, 0.17, 0.11, 0.05, 0, -0.012, 0, 0, 0, 0, 0, 0, 0, 0, 0.005, 0.02, 0.06][k];
    // 開いた口
    ell(78, 58, 43, 7, (x, y) => (y > 61 ? 0.4 : 0), 3);
    // 紙くずが飛び込む
    if (k < 9) {
      const x = 14 + k * 6.5, y = 30 - Math.sin(k / 8 * Math.PI) * 9 + k * k * 0.42;
      if (y < 56) {
        const a = k * 0.8;
        const p = [];
        for (let i = 0; i < 7; i++) {
          const t = a + i * TAU / 7, r = i % 2 ? 6 : 8.5;
          p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]);
        }
        shape(p, (u, v) => (u - x + v - y > 1 ? 0.55 : 1), 2);
        pen([[x - 3, y - 1], [x + 1, y + 1], [x + 3, y - 3]], 1);
      }
    }
    stamp(bake("bin", bin));
    view(turn(130, 54, angle, 0, 0), lid);
    // 胴を走る光
    const s = k * 9 + 10;
    gleam(s, 5, 1, 0.5, (x, y) => y > 70 && y < 128 && x > 40 && x < 116);
    if (k >= 11 && k < 16) {
      const o = k - 11;
      path([[21 - o / 2, 44 - o], [16 - o / 2, 40 - o]], 3, 0, 1, 2);
      path([[21 - o / 2, 60 + o / 2], [15 - o / 2, 62 + o / 2]], 3, 0, 1, 2);
      path([[135 + o / 2, 62 + o / 2], [141 + o / 2, 65 + o / 2]], 3, 0, 1, 2);
    }
    twinkle(f, 12, 130, 24, 10);
    twinkle(f, 28, 128, 122, 9);
    twinkle(f, 40, 27, 112, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_trash_can_red_mono;
},
function(){
const ui_bell_muted_mono = (() => {
  // 通知オフのベル　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const BELL = [[69, 27], [87, 27], [97, 32], [104, 40], [108, 50], [110, 62], [111, 82], [113, 93], [118, 101], [127, 109], [29, 109], [38, 101], [43, 93], [45, 82], [46, 62], [48, 50], [52, 40], [59, 32]];
  function bell() {
    // 吊り輪
    ell(78, 24, 10, 10, (x, y) => (x + y < 100 ? 1 : 0.4), 3);
    ell(78, 24, 4, 4, 0, 0);
    shape(BELL, (x, y) => {
      const half = y < 44 ? 9 + (y - 27) * 1.3 : y < 90 ? 32 : 32 + (y - 90) * 0.9;
      const u = clamp((x - 78) / half * 0.5 + 0.5) * 2 - 1;
      let l = 0.06 + 0.86 * Math.max(0, Math.cos((u + 0.45) * 1.2));
      if (u > 0.86) l = 0.45;
      return l;
    }, 3);
    path([[57, 80], [57, 56], [61, 45], [69, 37]], 4.5, 1, 0);
    path([[57, 87], [57, 89]], 4.5, 1, 0);
    path([[47, 92], [78, 96], [109, 92]], 2, 0, -1);
    pen([[46, 95], [78, 99], [110, 95]], 2);
  }
  function rim() {
    rr(24, 106, 108, 16, 8, (x, y) => {
      if (y < 110) return x < 90 ? 1 : 0.65;
      return y > 117 ? 0.14 : x < 56 ? 0.7 : x < 100 ? 0.42 : 0.24;
    }, 3);
  }
  function scene(f) {
    const sway = 0.09 * Math.sin(f * TAU / 24);
    const lag = -9 * Math.sin(f * TAU / 24 - 1);
    view(turn(78, 18, sway, 0, 0), () => {
      ell(78 + lag, 126, 13, 12, (x, y) => {
        const d = (x - 78 - lag) * 0.6 + (y - 126) * 0.8;
        return d < -5 ? 0.85 : d < 2 ? 0.45 : 0.15;
      }, 3);
      bell();
      rim();
    });
    // 取り消し線
    cap(28, 23, 129, 130, 10.5, 10.5, 1, 3);
    cap(28, 23, 129, 130, 6.5, 6.5, 0, 0);
    path([[29, 22], [128, 127]], 2.6, (x, y) => 0.5, 0);
    // 線を走るきらめき
    const k = f % 24;
    if (k < 16) {
      const t = k / 15;
      const x = 28 + 101 * t, y = 23 + 107 * t;
      path([[Math.max(28, x - 14), Math.max(23, y - 14.8)], [x, y]], 7, 1, 0);
      spark(x, y, [5, 7, 9, 10, 11, 11, 10, 11, 11, 10, 11, 10, 9, 8, 6, 4][k]);
    }
    // 鳴らないことを示す小さな休止の揺れ跡
    if (k >= 6 && k < 18) {
      const left = k < 12;
      const x = left ? 28 : 128, d = left ? -1 : 1, y = left ? 78 : 62;
      path(arcPts(x, y, 10, 13, left ? Math.PI * 0.78 : -Math.PI * 0.22, left ? Math.PI * 1.22 : Math.PI * 0.22, 6), 2.4, 0, 1, 2);
      path(arcPts(x + d * 7, y, 10, 17, left ? Math.PI * 0.8 : -Math.PI * 0.2, left ? Math.PI * 1.2 : Math.PI * 0.2, 6), 2.4, 0, 1, 2);
    }
    twinkle(f, 14, 130, 30, 10);
    twinkle(f, 36, 26, 126, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_bell_muted_mono;
},
function(){
const ui_cloud_save_mono = (() => {
  // クラウド保存雲　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const PUFFS = [[45, 84, 25], [72, 62, 34], [106, 72, 28], [122, 91, 20]];
  function cloud() {
    const tone = (x, y) => {
      const inside = (px, py) => PUFFS.some(b => Math.hypot(px - b[0], py - b[1]) <= b[2]) || (px >= 44 && px <= 123 && py >= 82 && py <= 111);
      if (!inside(x - 3, y - 5)) return 1;
      if (!inside(x, y + 4)) return 0.16;
      if (!inside(x + 4, y + 9)) return 0.34;
      return clamp(0.78 - (y - 28) / 130);
    };
    const all = (lw) => {
      for (const [x, y, r] of PUFFS) ell(x, y, r, r, tone, lw);
      rr(36, 80, 98, 31, 12, tone, lw);
    };
    all(3);
    all(0);
    path(arcPts(72, 62, 26, 26, Math.PI * 1.1, Math.PI * 1.44, 12), 4, 1, 0);
    path(arcPts(45, 84, 18, 18, Math.PI * 1.02, Math.PI * 1.3, 8), 3.4, 1, 0);
    path(arcPts(72, 62, 31, 31, Math.PI * 1.72, Math.PI * 2.05, 10), 1.6, 0, 0);
    path(arcPts(45, 84, 22, 22, Math.PI * 1.55, Math.PI * 1.75, 6), 1.6, 0, 0);
  }
  function arrow(y, pad) {
    return [[78, y - pad * 1.4], [105 + pad * 1.6, y + 27 + pad * 0.6], [90 + pad, y + 27 + pad * 0.6],
      [90 + pad, y + 49 + pad], [66 - pad, y + 49 + pad], [66 - pad, y + 27 + pad * 0.6], [51 - pad * 1.6, y + 27 + pad * 0.6]];
  }
  const temp = new Uint8Array(N);
  function scene(f) {
    const bob = Math.round(1.6 * Math.sin(f * TAU / 24 - 0.4));
    const L = bake("cloud", cloud);
    stamp(L, 0, bob);
    const k = f % 24;
    const off = [34, 27, 20, 14, 9, 5, 2, 0, -1, 0, 0, 0, 0, 0, 0, -1, -4, -9, -15, -22, -30, -39, 48, 41][k];
    const ay = 52 + off + bob;
    // 矢印は下から現れて雲の中へ昇る
    if (off < 40) {
      const main = g;
      temp.fill(0); g = temp;
      shape(arrow(ay, 0), (x, y) => (y > ay + 43 ? 0.6 : x > 80 && y > ay + 28 ? 0.82 : 1), 3);
      g = main;
      const o = bob * S;
      for (let i = 0; i < N; i++) {
        if (temp[i] && (off >= -2 || L.g[i - o])) g[i] = temp[i];
      }
    }
    // 雲の輪郭を残して消える
    if (off < -2) {
      for (let i = S; i < N - S; i++) {
        if (L.g[i - bob * S] === 1 && !L.g[i - bob * S - S]) g[i] = 1;
      }
    }
    // 昇るデータ粒
    for (let i = 0; i < 6; i++) {
      const d = (f + i * 4) % 24;
      const x = [32, 122, 48, 108, 24, 134][i], y = 142 - d * 1.2;
      if (d > 18 || (Math.abs(x - 78) < 30 && off > 4)) continue;
      const r = d < 12 ? 3 : 2;
      rr(x - r, y - r, r * 2 + 1, r * 2 + 1, 1, i % 2 ? 1 : 0.5, 2);
    }
    if (k >= 8 && k < 16) {
      const o = k - 8;
      for (const d of [-1, 1]) path([[78 + d * (34 + o), 44 + bob - o], [78 + d * (39 + o), 38 + bob - o]], 2.6, 1, 0);
    }
    twinkle(f, 4, 126, 38, 11);
    twinkle(f, 28, 27, 40, 10);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_cloud_save_mono;
},
function(){
const ui_link_chain_mono = (() => {
  // リンク鎖マーク　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const R = Math.SQRT1_2;
  // 斜め45度の楕円形リングを一枚の層に描く
  function ring(cx, cy) {
    const h = 15 * R, x0 = cx - h, y0 = cy + h, x1 = cx + h, y1 = cy - h;
    cap(x0, y0, x1, y1, 28, 28, (x, y) => {
      const s = clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2));
      const dx = x - x0 - s * (x1 - x0), dy = y - y0 - s * (y1 - y0), d = Math.hypot(dx, dy) || 1;
      const m = (d - 20.5) / 7.5;
      const n = -(dx * 0.6 + dy * 0.8) / d;
      if (Math.abs(m - (n > 0 ? 0.3 : -0.35)) < 0.17 && Math.abs(n) > 0.72) return 1;
      return clamp(0.4 + n * m * 0.55 + (1 - m * m) * 0.14);
    }, 3);
    cap(x0, y0, x1, y1, 13, 13, ERASE, 3);
  }
  function scene(f) {
    const gap = Math.round(2.2 * Math.max(0, Math.sin(f * TAU / 24)));
    const hop = Math.round(2 * Math.sin(f * TAU / 12));
    const A = bake("a", () => ring(59, 97)), B = bake("b", () => ring(97, 59));
    const ax = -gap, ay = gap + hop, bx = gap, by = -gap + hop;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const u = x - ax, v = y - ay, p = x - bx, q = y - by;
        const a = u >= 0 && v >= 0 && u < S && v < S ? A.g[v * S + u] : 0;
        const b = p >= 0 && q >= 0 && p < S && q < S ? B.g[q * S + p] : 0;
        const c = x + y - hop < 156 ? a || b : b || a;
        if (c) g[y * S + x] = c;
      }
    }
    // 輪をなめる光
    const s = (f % 24) * 11 - 10;
    gleam(s, 6, R, R, () => true);
    // 結び目のきらめき
    twinkle(f, 6, 63, 65 + hop, 11);
    twinkle(f, 18, 94, 91 + hop, 11);
    const k = f % 24;
    if (k < 6) {
      for (const [x, y, dx, dy] of [[48, 46, -1, -1], [108, 110, 1, 1]]) {
        const o = k * 1.2;
        path([[x + dx * o, y + dy * o], [x + dx * (o + 7), y + dy * (o + 7)]], 3, 0, 1, 2);
        path([[x + 12 * -dx + dx * o, y + dy * o - 2 * -dy], [x + 12 * -dx + dx * o, y + dy * (o + 8)]], 3, 0, 1, 2);
        path([[x + dx * o, y + 12 * -dy + dy * o], [x + dx * (o + 8), y + 12 * -dy + dy * o]], 3, 0, 1, 2);
      }
    }
    twinkle(f, 30, 124, 128, 9);
    twinkle(f, 42, 30, 28, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_link_chain_mono;
},
function(){
const ui_pin_location_mono = (() => {
  // 赤い地図ピン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 78, CY = 59;
  const PIN = arcPts(CX, CY, 41, 41, Math.PI * 0.8, Math.PI * 2.2, 40).concat([[97, 101], [82, 123], [78, 127], [74, 123], [59, 101]]);
  function pin() {
    shape(PIN, (x, y) => {
      const dx = x - CX, dy = y - CY;
      const half = y < CY ? 41 : y < 84 ? Math.sqrt(Math.max(1, 1681 - dy * dy)) : Math.max(4, (127 - y) * 0.74);
      const u = clamp(dx / half * 0.5 + 0.5) * 2 - 1;
      const v = Math.max(0, dy) / 68;
      const lit = -(u * 0.62) - (dy / 60) * 0.5;
      if (u > 0.84) return 0.42;
      return clamp(0.3 + lit * 0.42 - v * 0.08);
    }, 3);
    path(arcPts(CX, CY, 33, 33, Math.PI * 1.05, Math.PI * 1.42, 14), 5, 1, 0);
    path(arcPts(CX, CY, 33, 33, Math.PI * 0.91, Math.PI * 0.97, 4), 5, 1, 0);
    pen([[57, 93], [70, 113]], 2);
    ell(CX, CY, 18.5, 18.5, (x, y) => ((x - CX) + (y - CY) < 0 ? 0 : 0.9), 1);
    ell(CX, CY, 15.5, 15.5, (x, y) => {
      const d = (x - CX) + (y - CY);
      return d < -12 ? 0.45 : d < -7 ? 0.75 : 1;
    }, 2);
  }
  function scene(f) {
    const k = f % 24;
    const lift = [0, 3, 5, 7, 8, 9, 8, 6, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][k];
    const sq = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2.6, 3.4, 2, 0.8][k] || 0;
    // 着地の波紋
    if (k >= 10 && k < 20) {
      const o = k - 10, rx = 30 + o * 3, ry = 7 + o * 0.6;
      const arc = arcPts(78, 134, rx, ry, 0, TAU, 40);
      for (let i = 0; i < 40; i++) {
        if (o > 5 && i % 2) continue;
        path([arc[i], arc[i + 1]], o < 5 ? 2.6 : 1.6, 0, o < 5 ? 1 : 0, 2);
      }
    }
    shade(78, 134, 32 - lift * 1.8, 8 - lift * 0.3);
    const L = bake("pin", pin);
    const sx = 1 + sq * 0.028, sy = 1 - sq * 0.03;
    for (let y = 1; y < S - 1; y++) {
      const v = Math.round(127 + (y + lift - 127) / sy);
      if (v < 0 || v >= S) continue;
      for (let x = 1; x < S - 1; x++) {
        const u = Math.round(CX + (x - CX) / sx);
        if (u >= 0 && u < S && L.g[v * S + u]) g[y * S + x] = L.g[v * S + u];
      }
    }
    // 表面を走る光
    const s = ((f + 8) % 24) * 9 + 40;
    // 網点を明るくするだけの、やわらかい光沢
    for (let y = 16 - lift; y < 120 - lift; y++) {
      for (let x = 34; x < 123; x++) {
        const d = x + y * 0.8 - s;
        if (d >= 0 && d < 13 && g[y * S + x] && ((x + y) & 1) === 0 && Math.hypot(x - CX, y - CY + lift) > 21 && Math.hypot(x - CX, y - CY + lift) < 37) g[y * S + x] = 2;
      }
    }
    twinkle(f, 2, 128, 27, 11);
    twinkle(f, 26, 28, 92, 9);
    twinkle(f, 38, 124, 98, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_pin_location_mono;
},
function(){
const ui_calendar_month_mono = (() => {
  // 月間カレンダー　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const cellX = i => 27 + i * 21, cellY = j => 67 + j * 16;
  const ORDER = [6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18];
  function card() {
    // 重なった紙の厚み
    rr(23, 38, 114, 104, 9, 0.5, 3);
    pen([[28, 139], [132, 139]], 1);
    rr(20, 32, 116, 105, 9, (x, y) => (x > 131 || y > 132 ? 0.7 : 1), 3);
    // 上の帯
    shape([[21, 41], [23, 36], [28, 33], [127, 33], [133, 36], [135, 41], [135, 59], [21, 59]], (x, y) => {
      if (y < 37) return 0.85;
      if (y > 55) return 0.08;
      return clamp(0.5 - (y - 37) * 0.016 - (x - 21) * 0.0014);
    }, 2);
    path([[20, 60], [136, 60]], 2.4, 0, 0);
    for (let x = 30; x < 128; x += 7) pen([[x, 53], [x + 3, 53]], 2);
    // 右下のめくれ
    shape([[136, 120], [118, 137], [119, 123]], (x, y) => 0.95 - (x - 118) * 0.02, 2);
  }
  function rings() {
    for (const x of [46, 110]) {
      ell(x, 43, 8, 5.5, 0, 1, 2);
      cap(x, 22, x, 42, 5.5, 5.5, (u) => (u < x - 2 ? 1 : u < x + 1 ? 0.75 : u < x + 3 ? 0.45 : 0.15), 3);
      pen([[x - 3, 22], [x - 3, 36]], 2);
    }
  }
  function days(past) {
    for (let i = 0; i < 20; i++) {
      const col = i % 5, x = cellX(col), y = cellY((i / 5) | 0);
      const done = i < past;
      rr(x, y, 17, 12, 2, (u, v) => {
        if (col === 0) return (u + v) % 4 < 2 ? 0 : 1;
        if (done) return 0.45;
        return v > y + 8 ? 0.72 : 0.9;
      }, 1);
      if (col !== 0 && !done) pen([[x + 3, y + 3], [x + 8, y + 3]], 1);
    }
  }
  function scene(f) {
    stamp(bake("card", card));
    const step = Math.floor(f / 4), k = f % 4;
    const at = ORDER[step];
    stamp(bake("days" + step, () => days(at)));
    // 注目の日が順に光る
    const x = cellX(at % 5), y = cellY((at / 5) | 0), grow = k < 2 ? 3 : 2;
    rr(x - grow, y - grow, 17 + grow * 2, 12 + grow * 2, 4, 0, 2, 2);
    rr(x - grow + 2.5, y - grow + 2.5, 12 + grow * 2, 7 + grow * 2, 2, (u, v) => (v < y + 5 ? 0.75 : 0.45), 1, 2);
    ell(x + 8.5, y + 6, k < 2 ? 3.6 : 2.8, k < 2 ? 3.6 : 2.8, 1, 1);
    stamp(bake("rings", rings));
    if (k === 1 || k === 2) spark(x + 19, y - 2, k === 1 ? 9 : 7);
    // 帯を走る光
    gleam((f % 24) * 10 - 10, 5, 1, 0.6, (u, v) => v > 34 && v < 52 && u > 22 && u < 134 && Math.abs(u - 46) > 9 && Math.abs(u - 110) > 9);
    twinkle(f, 8, 78, 26, 10);
    twinkle(f, 24, 136, 24, 9);
    twinkle(f, 38, 18, 140, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_calendar_month_mono;
},
function(){
const ui_clock_time_mono = (() => {
  // 青い時計アイコン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ERASE = -9, I = [1, 0, 0, 1, 0, 0];
  let g = new Uint8Array(N), M = I; // g: 0 透明 1 黒 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, store = {};
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 多角形を塗る。tone は 0(黒)〜1(白) の網点。lw は外周の輪郭幅、-1 は描画済みの面だけ
  function shape(pts, tone, lw, lc) {
    const m = M, n = pts.length, P = new Array(n);
    let lo = 1e9, hi = -1e9, cnt = 0;
    for (let i = 0; i < n; i++) {
      const u = pts[i][0], v = pts[i][1];
      const y = m[1] * u + m[3] * v + m[5];
      P[i] = [m[0] * u + m[2] * v + m[4], y];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    for (let Y = Math.max(1, Math.ceil(lo)); Y <= Math.min(S - 2, Math.floor(hi)); Y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const end = Math.min(S - 2, Math.floor(xs[k + 1]));
        for (let X = Math.max(1, Math.ceil(xs[k])); X <= end; X++) { list[cnt] = Y * S + X; msk[Y * S + X] = 1; cnt++; }
      }
    }
    if (lw > 0) {
      const d = disc(lw), edge = lc || 1;
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const X = x + d[q][0], Y = y + d[q][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = edge;
        }
      }
    }
    const det = m[0] * m[3] - m[1] * m[2];
    const still = m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;
    const sx = still ? Math.round(m[4]) : 0, sy = still ? Math.round(m[5]) : 0;
    const isFn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      msk[i] = 0;
      if (lw === -1 && !g[i]) continue;
      if (tone === ERASE) { g[i] = 0; continue; }
      const X = i % S, Y = (i / S) | 0;
      let t = tone;
      if (isFn) {
        const a = X - m[4], b = Y - m[5];
        t = tone((m[3] * a - m[2] * b) / det, (m[0] * b - m[1] * a) / det, X, Y);
        if (t === null) continue;
      }
      g[i] = t >= 1 ? 2 : t <= 0 ? 1 : t * 16 > BM[((Y - sy) & 3) * 4 + ((X - sx) & 3)] + 0.5 ? 2 : 1;
    }
  }
  function view(m, fn) { const p = M; M = m; fn(); M = p; }
  const move = (dx, dy) => [1, 0, 0, 1, dx, dy];
  // (cx,cy) を中心に回転して (dx,dy) ずらす
  function turn(cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)];
  }
  // (cx,cy) を支点に伸び縮み
  const squash = (cx, cy, sx, sy, dy) => [sx, 0, 0, sy, cx - cx * sx, cy - cy * sy + (dy || 0)];
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function ell(cx, cy, rx, ry, tone, lw, lc) {
    const r = Math.max(rx, ry);
    shape(arcPts(cx, cy, rx, ry, 0, TAU, r < 6 ? 14 : r < 16 ? 28 : 60).slice(1), tone, lw, lc);
  }
  function capPts(x0, y0, x1, y1, r0, r1) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.PI / 2;
    return arcPts(x1, y1, r1, r1, a - h, a + h, 12).concat(arcPts(x0, y0, r0, r0, a + h, a + 3 * h, 12));
  }
  const cap = (x0, y0, x1, y1, r0, r1, tone, lw, lc) => shape(capPts(x0, y0, x1, y1, r0, r1), tone, lw, lc);
  function rr(x, y, w, h, r, tone, lw, lc) {
    const q = Math.PI / 2;
    shape(arcPts(x + w - r, y + r, r, r, -q, 0, 8).concat(
      arcPts(x + w - r, y + h - r, r, r, 0, q, 8),
      arcPts(x + r, y + h - r, r, r, q, 2 * q, 8),
      arcPts(x + r, y + r, r, r, 2 * q, 3 * q, 8)), tone, lw, lc);
  }
  // 太さ w の折れ線
  function path(p, w, tone, lw, lc) {
    const h = w / 2;
    if (lw > 0) for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw, lc);
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], h, h, tone, lw === -1 ? -1 : 0);
  }
  // 1px の彫り線
  function pen(p, c) {
    const m = M;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const x0 = m[0] * a[0] + m[2] * a[1] + m[4], y0 = m[1] * a[0] + m[3] * a[1] + m[5];
      const x1 = m[0] * b[0] + m[2] * b[1] + m[4], y1 = m[1] * b[0] + m[3] * b[1] + m[5];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
  }
  // 接地影(黒の網点だけを置く)
  function shade(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, (u, v, X, Y) => (BM[(Y & 3) * 4 + (X & 3)] < 10 - 7 * Math.hypot((u - cx) / rx, (v - cy) / ry) ? 0 : null), 0);
  }
  // 白い四方星
  function spark(x, y, r) {
    if (r < 2) return;
    const k = Math.max(1.3, r * 0.26);
    view(I, () => shape([[x, y - r - 0.5], [x + k, y - k], [x + r + 0.5, y], [x + k, y + k],
      [x, y + r + 0.5], [x - k, y + k], [x - r - 0.5, y], [x - k, y - k]], 1, 2));
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t]));
  }
  // 斜めに走る光の帯（ax,ay 方向の位置 pos から幅 w）
  function gleam(pos, w, ax, ay, test) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const d = x * ax + y * ay - pos;
        if (d < -1.5 || d >= w + 1.5) continue;
        const i = y * S + x;
        // 外周の輪郭は光らせずに残す
        if (g[i] && g[i - 3] && g[i + 3] && g[i - 3 * S] && g[i + 3 * S] && test(x, y)) g[i] = d >= 0 && d < w ? 2 : 1;
      }
    }
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g, pm = M;
      g = new Uint8Array(N); M = I; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]), g: g };
      g = prev; M = pm;
    }
    return L;
  }
  function stamp(L, dx, dy) {
    const o = (dy || 0) * S + (dx || 0);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const CX = 78, CY = 78;
  function dial() {
    ell(CX, CY, 62, 62, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / (r || 1);
      const m = (r - 54.5) / 7;
      if (r > 59) return n > 0.3 ? 0.6 : 0.1;
      if (Math.abs(m + (n > 0 ? 0.15 : -0.25)) < 0.15 && Math.abs(n) > 0.8) return 1;
      return clamp(0.36 + n * 0.32 - m * m * 0.12);
    }, 3);
    ell(CX, CY, 48, 48, (x, y) => ((x - CX) * 0.6 + (y - CY) * 0.8 > 0 ? 1 : 0), 2);
    ell(CX, CY, 44, 44, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (r > 38 && dx + dy < -8) return 0.66;
      return r > 40 && dx + dy > 20 ? 0.86 : 1;
    }, 2);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, s = Math.sin(a), c = -Math.cos(a);
      const big = i % 3 === 0;
      path([[CX + s * (big ? 31 : 36), CY + c * (big ? 31 : 36)], [CX + s * 40, CY + c * 40]], big ? 5 : 2.6, 0, 0);
    }
  }
  function scene(f) {
    stamp(bake("dial", dial));
    const a = (f + 8) * TAU / 48, s = Math.sin(a), c = -Math.cos(a);
    // 長針の残像
    for (let i = 1; i <= 7; i++) {
      const b = a - i * 0.085;
      const r = i < 4 ? 1 : 0;
      for (const [x, y] of disc(r)) dot(CX + Math.sin(b) * 31 + x, CY - Math.cos(b) * 31 + y, 1);
    }
    // 時針
    const h = -Math.PI / 3 + f * TAU / 48 / 48;
    cap(CX, CY, CX + Math.sin(-Math.PI / 3) * 22, CY - Math.cos(-Math.PI / 3) * 22, 4.2, 2.6, 0, 1, 2);
    // 長針はなめらかに一周
    shape([[CX + s * 37, CY + c * 37], [CX - c * 4.2, CY + s * 4.2], [CX - s * 11 - c * 3.4, CY - c * 11 + s * 3.4], [CX - s * 11 + c * 3.4, CY - c * 11 - s * 3.4], [CX + c * 4.2, CY - s * 4.2]], 0, 1, 2);
    pen([[CX, CY], [CX + s * 29, CY + c * 29]], 2);
    ell(CX, CY, 7, 7, 0, 2, 2);
    ell(CX, CY, 3, 3, (x, y) => (x + y < CX + CY ? 1 : 0.5), 0);
    // 枠を回る光
    const g0 = -Math.PI + f * TAU / 48;
    for (const off of [0, Math.PI]) {
      const mid = g0 + off;
      path(arcPts(CX, CY, 54.5, 54.5, mid - 0.2, mid + 0.2, 8), 6, 1, 1);
    }
    twinkle(f, 10, 130, 27, 11);
    twinkle(f, 34, 27, 130, 10);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0); M = I;
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_clock_time_mono;
}
]);
