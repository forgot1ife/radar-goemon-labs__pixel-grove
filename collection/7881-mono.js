window.pixelBatch("7881-mono",[
function(){
const ui_game_combo_fever_gauge_mono = (() => {
  // フィーバーゲージUI　1-bit 12fps 48コマ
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

  function capsule(x0, x1, y, r, c) { cap(x0, y, x1, y, r, r, c); }
  function art(t, a) {
    layer(() => capsule(52, 120, 80, 23, (x, y) => dz(y < 66 ? 0 : y > 92 ? 0.75 : 0.35, x, y)), 3);
    layer(() => capsule(52, 120, 80, 17, K), 1, W);
    // 七種の模様の帯が右へ流れる
    for (let y = 65; y <= 95; y++) {
      for (let x = 50; x <= 135; x++) {
        if (x > 120 && Math.hypot(x - 120, y - 80) > 14) continue;
        const u = x + Math.round(Math.sin(y / 6 + a * 2) * 2) - t * 2;
        const m = ((u % 96) + 96) % 96, band = Math.floor(m / 12), s = m % 12;
        let v;
        switch (band) {
          case 0: v = W; break;
          case 1: v = dz(0.25, x, y); break;
          case 2: v = (x + y) % 4 < 2 ? K : W; break;
          case 3: v = dz(0.5, x, y); break;
          case 4: v = (y & 3) < 2 ? W : K; break;
          case 5: v = dz(0.75, x, y); break;
          case 6: v = (x % 4 < 2 && y % 4 < 2) ? K : W; break;
          default: v = dz(0.12, x, y);
        }
        if (s === 0) v = K;
        if (s === 1) v = W;
        if (y < 70) v = y === 69 ? v : W;
        if (y > 91) v = dz(0.8, x, y);
        px(x, y, v);
      }
    }
    // 炎と菱形
    for (const [x, ph, h] of [[70, 0, 24], [94, 2, 30], [116, 4, 22]]) {
      const k = h + Math.sin(a * 3 + ph) * 5, s = Math.sin(a * 2 + ph) * 3;
      layer(() => {
        poly([[x + s, 52 - k], [x + 4, 52 - k * 0.55], [x + 10, 41], [x + 8, 49], [x, 53], [x - 8, 49], [x - 9, 40], [x - 3, 52 - k * 0.6]], tone(0.6));
        poly([[x + s * 0.4, 36], [x + 4, 45], [x, 50], [x - 4, 45]], W);
      }, 2);
    }
    for (let n = 0; n < 6; n++) {
      const f = (t + n * 8) % 48;
      const x = 56 + n * 15 + Math.sin(f / 6 + n) * 3, y = 108 + f * 0.6, r = 5 - f / 14;
      if (r > 1.5) layer(() => poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], W), 1);
    }
    // 弾んで回る星
    const bounce = Math.round(-Math.abs(Math.sin(a * 2)) * 4);
    const rot = -Math.PI / 2 + Math.sin(a) * 0.28;
    const sx = 41, sy = 80 + bounce, pts = [], inner = [];
    for (let i = 0; i < 10; i++) {
      const q = rot + i * Math.PI / 5, r = i % 2 ? 16 : 31, r2 = i % 2 ? 10 : 22;
      pts.push([sx + Math.cos(q) * r, sy + Math.sin(q) * r]);
      inner.push([sx + Math.cos(q) * r2, sy + Math.sin(q) * r2]);
    }
    layer(() => {
      poly(pts, (x, y) => dz(clamp(0.2 + (x - sx + y - sy) / 70), x, y));
      poly(inner, (x, y) => dz(clamp((x - sx + y - sy) / 90), x, y));
    }, 3);
    for (const ex of [-8, 8]) {
      layer(() => ell(sx + ex, sy - 1, 3, 5, K), 0);
      rect(sx + ex - 1, sy - 4, 2, 2, W);
    }
    arc(sx, sy + 6, 6, 4, 0.35, Math.PI - 0.35, K, 2);
    twinkle(t, 0, 24, 54, 8, P);
    twinkle(t, 16, 130, 56, 7, P);
    twinkle(t, 32, 60, 118, 6, P);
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
return ui_game_combo_fever_gauge_mono;
},
function(){
const pedicab_canopy_cycle_mono = (() => {
  // 日除け付き観光自転車タクシー　1-bit 12fps 48コマ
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

  function wheel(x, y, r, t) {
    layer(() => {
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const d = Math.hypot(i, j);
          if (d <= r && d > r - 6) px(x + i, y + j, d > r - 1.5 ? K : (d > r - 3.5 ? dz(0.7, x + i, y + j) : W));
        }
      }
      for (let k = 0; k < 8; k++) {
        const q = k / 8 * TAU + t / 48 * TAU;
        line(x, y, x + Math.cos(q) * (r - 6), y + Math.sin(q) * (r - 6), K, k % 2 ? 1 : 2);
      }
      ell(x, y, 5, 5, W);
      ell(x, y, 2.5, 2.5, K);
    }, 1);
  }
  function tubeLine(p) {
    layer(() => path(p, K, 5), 1, W);
    path(p.map(q => [q[0], q[1] - 1]), W);
  }
  function seatBody() {
    // 二人掛けの座席と背もたれ
    layer(() => {
      poly([[84, 72], [92, 68], [132, 68], [136, 100], [84, 100]], (x, y) => dz((x - 84) % 8 < 2 ? 0.85 : 0.4, x, y));
      line(86, 71, 132, 71, W, 2);
    });
    layer(() => {
      poly([[72, 96], [140, 96], [144, 106], [136, 114], [78, 114], [70, 104]], grad(96, 114, 0, 0.75));
      line(73, 101, 141, 101, K, 2);
    });
  }
  function art(t, a) {
    // 支柱
    for (const [x0, x1] of [[84, 82], [134, 136]]) tubeLine([[x0, 98], [x1, 44]]);
    bake("seat", seatBody);
    tubeLine([[76, 110], [56, 116], [42, 82], [44, 68]]);
    tubeLine([[56, 116], [68, 90], [76, 108]]);
    tubeLine([[68, 90], [46, 92]]);
    wheel(32, 116, 22, t);
    tubeLine([[32, 116], [42, 82]]);
    // ハンドル
    layer(() => { path([[52, 66], [44, 68], [34, 66], [32, 72]], K, 4); ell(32, 73, 3, 3, K); }, 1, W);
    // サドルとペダル
    layer(() => poly([[60, 84], [78, 84], [76, 90], [66, 89]], K), 1, W);
    const q = a * 2, cx = 57, cy = 115;
    const p1 = [cx + Math.cos(q) * 10, cy + Math.sin(q) * 10], p2 = [cx - Math.cos(q) * 10, cy - Math.sin(q) * 10];
    tubeLine([p1, p2]);
    layer(() => { rect(p1[0] - 5, p1[1] - 1, 11, 4, K); rect(p2[0] - 5, p2[1] - 1, 11, 4, K); }, 1, W);
    layer(() => ell(cx, cy, 5, 5, W), 1);
    wheel(114, 117, 24, t);
    arc(114, 117, 28, 28, Math.PI * 1.08, Math.PI * 1.92, K, 5);
    arc(114, 117, 27, 27, Math.PI * 1.12, Math.PI * 1.7, W);
    // 縞の屋根
    const sw = Math.round(Math.sin(a * 2) * 1.5);
    layer(() => {
      for (let y = 18; y <= 42; y++) {
        const v = (y - 18) / 24, half = 18 + 18 * Math.sqrt(v);
        for (let x = Math.round(109 - half); x <= 109 + half; x++) {
          const s = Math.floor((x - 109) / (half / 3.5) + 10);
          px(x, y, s % 2 ? dz(x > 130 ? 0.95 : 0.78, x, y) : dz(x > 128 ? 0.3 : 0, x, y));
        }
      }
    });
    for (let i = 0; i < 6; i++) {
      const x = 79 + i * 12, f = Math.round(Math.sin(a * 3 + i * 0.9) * 2);
      layer(() => poly([[x - 6, 43], [x + 6, 43], [x + 5 + f * 0.4, 48 + f], [x + f * 0.6, 52 + f], [x - 5 + f * 0.4, 48 + f]], i % 2 ? tone(0.8) : W), 1);
    }
    layer(() => line(109, 18, 109, 9 + sw, K, 2), 1, W);
    layer(() => poly([[110, 8 + sw], [124, 11 - sw], [110, 15]], tone(0.5)), 1);
    line(12, 142, 144, 142, K);
    for (let i = 0; i < 6; i++) {
      const x = 14 + ((i * 24 - t * 2.5) % 120 + 120) % 120;
      line(x, 145, x + 8, 145, K);
    }
    twinkle(t, 10, 44, 100, 6, P);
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
return pedicab_canopy_cycle_mono;
},
function(){
const cider_press_orchard_barn_mono = (() => {
  // 果樹園のサイダー圧搾小屋　1-bit 12fps 48コマ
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

  function apple(x, y, r, d) {
    layer(() => {
      ell(x, y, r, r * 0.92, ball(x, y, r, r, d - 0.35, d + 0.3));
      arc(x, y, r - 2.5, r - 2.5, 3.4, 4.4, W, 2);
    }, 1);
    line(x, y - r + 1, x + 1, y - r - 2, K);
  }
  function basket(x, y) {
    for (const [dx, dy] of [[-9, -2], [1, -4], [10, -1], [-4, -9], [6, -9]]) apple(x + dx, y + dy, 7, 0.75);
    layer(() => {
      poly([[x - 16, y], [x + 17, y], [x + 12, y + 17], [x - 11, y + 17]], (px0, py0) => ((((px0 >> 2) + (py0 >> 2)) & 1) ? dz(0.3, px0, py0) : W));
      line(x - 16, y + 1, x + 17, y + 1, W, 2);
      line(x - 16, y + 3, x + 17, y + 3, K);
    }, 1);
  }
  function barn() {
    // 煙突
    layer(() => {
      rect(106, 26, 15, 30, (x, y) => (y % 5 === 0 || (x + (Math.floor(y / 5) & 1) * 4) % 8 === 0 ? W : dz(0.75, x, y)));
      rect(104, 23, 19, 5, tone(0.2));
    });
    // 壁
    layer(() => poly([[26, 62], [130, 62], [130, 136], [26, 136]], (x, y) => ((x - 26) % 9 === 0 ? K : dz(y < 74 ? 0.75 : (x > 118 ? 0.6 : 0.16), x, y))));
    // 屋根
    layer(() => {
      poly([[16, 66], [78, 20], [140, 66], [132, 70], [78, 32], [24, 70]], tone(0.1));
      poly([[24, 68], [78, 29], [132, 68]], (x, y) => ((y % 6 === 0 || (x + (Math.floor(y / 6) & 1) * 5) % 10 === 0) ? K : dz(x > 78 ? 0.55 : 0.2, x, y)));
      path([[18, 65], [78, 21], [138, 65]], W, 2);
    });
    layer(() => ell(78, 52, 9, 9, W));
    line(69, 52, 87, 52, K); line(78, 43, 78, 61, K);
    // 圧搾機
    layer(() => rect(82, 74, 44, 62, K), 1);
    layer(() => { rect(84, 76, 6, 60, tone(0.15)); rect(118, 76, 6, 60, tone(0.3)); rect(84, 76, 40, 7, tone(0.1)); }, 1);
    layer(() => {
      rect(94, 104, 20, 24, (x, y) => (x % 4 === 0 ? K : dz(x > 108 ? 0.55 : 0.15, x, y)));
      rect(93, 108, 22, 3, W); rect(93, 110, 22, 1, K); rect(93, 120, 22, 3, W); rect(93, 122, 22, 1, K);
    }, 1);
    layer(() => rect(90, 128, 28, 7, tone(0.25)), 1);
    layer(() => rect(14, 136, 128, 6, (x, y) => dz(hash(x >> 1, y) > 0.7 ? 0.8 : 0.3, x, y)), 1);
  }
  function art(t, a) {
    bake("barn", barn);
    // ねじ軸と回転棒
    const press = Math.round((1 - Math.cos(a)) * 3);
    layer(() => rect(101, 83, 6, 15 + press, (x, y) => ((y + t) % 4 < 2 ? W : K)), 1);
    layer(() => rect(94, 98 + press, 20, 6, W), 1);
    const arm = Math.cos(a * 2) * 16;
    layer(() => { line(104 - arm, 90, 104 + arm, 90, W, 3); ell(104 - arm, 90, 3, 3, W); ell(104 + arm, 90, 3, 3, W); }, 1);
    // 軒の飾り
    const sw = Math.sin(a * 2) * 3;
    path([[28, 68], [53, 74], [80, 69]], K);
    for (let i = 0; i < 4; i++) {
      const x = 34 + i * 13, y = 71 + (i === 1 || i === 2 ? 2 : 0);
      layer(() => poly([[x - 5, y], [x + 5, y], [x + sw, y + 11]], i % 2 ? tone(0.4) : W), 1);
    }
    basket(40, 106);
    basket(68, 123);
    basket(32, 126);
    apple(91, 136, 6, 0.75);
    for (let n = 0; n < 3; n++) {
      const f = (t + n * 16) % 48, k = f / 48;
      const x = 114 + k * 18 + Math.sin(k * 8 + n) * 3, y = 19 - k * 9, r = 3 + Math.sin(k * Math.PI) * 4;
      bead(x, y, r, 1.5);
    }
    twinkle(t, 12, 92, 116, 6, P);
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
return cider_press_orchard_barn_mono;
},
function(){
const celestial_compass_pauldrons_mono = (() => {
  // 星の方位紋の肩当て　1-bit 12fps 48コマ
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

  function star8(x, y, r, r2, c) {
    const p = [];
    for (let i = 0; i < 16; i++) {
      const q = i * Math.PI / 8, rr = i % 2 ? r2 : (i % 4 ? r * 0.62 : r);
      p.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr]);
    }
    poly(p, c);
  }
  function side(s) {
    const X = v => 78 + s * v * 0.95;
    const lit = s < 0 ? 0 : 0.14;
    const plate = (pts, d0, d1, y0, y1) => {
      layer(() => {
        poly(pts.map(p => [X(p[0]), p[1]]), grad(y0, y1, d0, d1));
      }, 3);
    };
    const rim = pts => path(pts.map(p => [X(p[0]), p[1]]), W, 3);
    // 下の二層
    plate([[16, 100], [62, 92], [58, 118], [40, 132], [22, 120]], 0.55 + lit, 0.95, 94, 132);
    rim([[21, 117], [40, 128], [57, 116]]);
    plate([[12, 80], [66, 76], [64, 102], [40, 114], [16, 104]], 0.45 + lit, 0.92, 78, 114);
    rim([[16, 101], [40, 110], [62, 100]]);
    // 上層の丸い肩甲
    plate([[10, 90], [10, 62], [18, 44], [32, 34], [48, 32], [60, 40], [68, 56], [68, 82], [42, 94], [20, 92]], 0.2 + lit, 0.95, 34, 94);
    rim([[11, 88], [21, 89], [42, 91], [66, 80]]);
    rim([[12, 72], [13, 60], [21, 46], [33, 37], [48, 35], [58, 42], [65, 56]]);
    path([[X(15), 84], [X(42), 86], [X(64), 74]], K);
    for (const [u, v] of [[16, 80], [27, 84], [55, 80], [63, 70], [22, 108], [58, 106]]) {
      layer(() => ell(X(u), v, 2, 2, W), 1);
    }
    layer(() => star8(X(39), 62, 19, 5, W), 1);
    star8(X(39), 62, 12, 3, (x, y) => dz((x - X(39)) * (y - 62) > 0 ? 0.5 : 0, x, y));
    ell(X(39), 62, 2.5, 2.5, K);
    // 翼の角
    layer(() => poly([[X(30), 35], [X(44), 16], [X(46), 28], [X(60), 22], [X(54), 38]], grad(16, 38, 0, 0.4)), 2);
  }
  function art(t, a) {
    bake("l", () => side(-1));
    bake("r", () => side(1));
    const glow = 1 + 0.12 * Math.sin(a * 2);
    layer(() => ell(78, 78, 13, 13, tone(0.55)), 2);
    layer(() => star8(78, 78, 25 * glow, 6, W), 2);
    for (let i = 0; i < 4; i++) {
      const q = i * Math.PI / 2 - Math.PI / 2;
      line(78 + Math.cos(q) * 8, 78 + Math.sin(q) * 8, 78 + Math.cos(q) * 16, 78 + Math.sin(q) * 16, K);
    }
    layer(() => ell(78, 78, 6, 6, ball(78, 78, 6, 6, 0, 0.6)), 1);
    for (let n = 0; n < 8; n++) {
      const q = n / 8 * TAU + 0.4, d = (t + n * 11) % 48;
      const x = 78 + Math.cos(q) * (50 + n % 3 * 7), y = 74 + Math.sin(q) * (56 + n % 2 * 6);
      if (d < 12) spark(x, y, 5 * Math.sin((d + 1) / 13 * Math.PI) + 1);
      else if (d < 30) bead(x, y, 0.6, 1);
    }
    twinkle(t, 6, 78, 78, 14, P);
    twinkle(t, 26, 40, 46, 6, P);
    twinkle(t, 38, 116, 46, 6, P);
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
return celestial_compass_pauldrons_mono;
},
function(){
const night_blooming_jasmine_mono = (() => {
  // 夜香木の小枝　1-bit 12fps 48コマ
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

  function leaf(x, y, len, w, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const at = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];
    layer(() => {
      const p = [], q = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12, h = Math.sin(Math.PI * Math.pow(u, 0.8)) * w;
        p.push(at(u * len, -h)); q.unshift(at(u * len, h));
      }
      poly(p.concat(q), (xx, yy) => {
        const s = -(xx - x) * sa + (yy - y) * ca;
        return dz(s < 0 ? 0.45 : 0.82, xx, yy);
      });
      path([at(2, 0), at(len * 0.5, -1), at(len - 4, 0)], W);
      for (let i = 1; i < 4; i++) {
        const u = len * i / 5;
        path([at(u, 0), at(u + 6, -w * 0.45)], W);
        path([at(u, 0), at(u + 6, w * 0.45)], K);
      }
    });
  }
  function blossom(x, y, ang, open) {
    // 細い筒と五弁の星
    const bx = x - Math.cos(ang) * 17, by = y - Math.sin(ang) * 17;
    layer(() => cap(bx, by, x, y, 1.2, 2.8, tube(bx, by, x, y, 3, 0, 0.5)), 1);
    layer(() => {
      const p = [], R = 4 + 7.5 * open;
      for (let i = 0; i < 10; i++) {
        const q = ang + i * Math.PI / 5;
        p.push([x + Math.cos(q) * (i % 2 ? 3.4 : R), y + Math.sin(q) * (i % 2 ? 3.4 : R)]);
      }
      poly(p, W);
      for (let i = 0; i < 5; i++) {
        const q = ang + i * TAU / 5;
        line(x, y, x + Math.cos(q) * R * 0.6, y + Math.sin(q) * R * 0.6, tone(0.4));
      }
      rect(x - 1, y - 1, 3, 3, K); px(x, y, W);
    }, 1.5);
  }
  function branch() {
    layer(() => {
      cap(20, 144, 58, 108, 5, 4, K);
      cap(58, 108, 80, 72, 4, 3, K);
      cap(80, 72, 104, 40, 3, 2, K);
      cap(58, 108, 104, 92, 2.5, 1.5, K);
      cap(80, 72, 46, 48, 2.5, 1.5, K);
      path([[22, 141], [56, 108], [79, 72], [102, 41]], W);
    }, 1, W);
    leaf(38, 126, 46, 14, 0.05);
    leaf(44, 120, 42, 13, -2.0);
    leaf(70, 88, 44, 14, -2.85);
    leaf(98, 93, 44, 14, 0.25);
    leaf(84, 66, 40, 12, 0.02);
    leaf(58, 56, 42, 13, -2.35);
  }
  function art(t, a) {
    bake("branch", branch);
    const F = [
      [112, 31, -0.95, 0], [96, 24, -1.7, 5], [126, 46, -0.25, 10], [106, 50, 0.45, 15],
      [42, 40, -2.3, 20], [60, 28, -1.4, 25], [112, 92, -0.2, 30], [100, 110, 0.9, 35], [90, 34, -2.6, 40]
    ];
    for (const [x, y, ang, lag] of F) {
      const open = 0.55 + 0.45 * Math.sin((t - lag * 0.5) / 48 * TAU);
      blossom(x, y, ang, open);
    }
    for (let n = 0; n < 9; n++) {
      const f = (t + n * 16) % 48;
      const x = [124, 26, 80, 138, 30, 64, 130, 116, 20][n] + Math.sin(f / 8 + n) * 3;
      const y = [78, 62, 20, 100, 90, 16, 130, 68, 32][n] - f * 0.2 + 5;
      if (f < 14) spark(x, y, 4.5 * Math.sin((f + 1) / 15 * Math.PI) + 0.8);
      else if (f < 40) bead(x, y, 0.8, 1);
    }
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
return night_blooming_jasmine_mono;
},
function(){
const watchmaker_case_knife_mono = (() => {
  // 時計の裏蓋こじ開け　1-bit 12fps 48コマ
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

  function handle() {
    // 赤い丸柄は濃い網点で
    layer(() => {
      cap(29, 128, 60, 98, 15, 11, tube(29, 128, 60, 98, 15, 0.25, 1));
      path([[20, 123], [30, 112], [56, 89]], W, 3);
      line(27, 116, 33, 110, W, 4);
    }, 3);
    layer(() => {
      cap(61, 96, 70, 87, 10, 9, tube(61, 96, 70, 87, 10, 0, 0.8));
      line(56, 90, 68, 102, K, 2);
      line(64, 82, 76, 94, K, 2);
    });
    layer(() => cap(70, 87, 82, 75, 6, 5, tube(70, 87, 82, 75, 6, 0, 0.75)));
    // 丸みのあるへら刃
    layer(() => {
      poly([[76, 76], [88, 54], [103, 36], [118, 27], [128, 28], [131, 38], [123, 52], [108, 66], [86, 84]],
        (x, y) => dz((x - 80) * 0.66 + (y - 80) * 0.75 < 0 ? 0.06 : 0.5, x, y));
      path([[81, 80], [106, 55], [123, 35]], W, 2);
      path([[82, 81], [107, 56], [124, 36]], K);
    }, 3);
  }
  function watch(t) {
    const cx = 110, cy = 108;
    layer(() => { ell(120, 74, 7, 7, K); ell(120, 74, 4, 4, W); }, 1, W);
    layer(() => rect(114, 76, 9, 10, (x, y) => (x % 3 === 0 ? K : W)), 2);
    layer(() => ell(cx, cy, 29, 29, ball(cx, cy, 31, 31, 0, 0.85)), 3);
    arc(cx, cy, 24, 24, 0, TAU, K);
    arc(cx, cy, 23, 23, 2.8, 4.9, W, 2);
    layer(() => ell(cx, cy, 19, 19, W), 1);
    for (let i = 0; i < 12; i++) {
      const q = i * TAU / 12;
      line(cx + Math.cos(q) * 15, cy + Math.sin(q) * 15, cx + Math.cos(q) * 17, cy + Math.sin(q) * 17, K, i % 3 ? 1 : 2);
    }
    // テンプがゆれる中の機械
    const s = Math.sin(t / 48 * TAU * 4) * 0.8;
    arc(cx - 3, cy + 3, 7, 7, 0, TAU, K, 2);
    for (let i = 0; i < 3; i++) {
      const q = s + i * TAU / 3;
      line(cx - 3, cy + 3, cx - 3 + Math.cos(q) * 6, cy + 3 + Math.sin(q) * 6, K);
    }
    layer(() => ell(cx + 6, cy - 7, 4, 4, tone(0.5)), 1);
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 + t / 48 * TAU / 2;
      px(cx + 6 + Math.cos(q) * 5.6, cy - 7 + Math.sin(q) * 5.6, K);
    }
  }
  function art(t) {
    watch(t);
    bake("handle", handle);
    // 刃先を走る光
    const s = (t % 24) * 4;
    if (s < 64) {
      for (let j = -7; j <= 7; j++) {
        for (let i = -3; i <= 3; i++) {
          const x = 80 + s * 0.74 + j * 0.7 + i, y = 80 - s * 0.74 + j * 0.7;
          const xi = Math.round(x), yi = Math.round(y);
          if (xi > 84 && xi < 129 && yi > 30 && yi < 82 && Math.abs(j) < 8 - Math.max(0, xi - 112) * 0.3) {
            const k = yi * N + xi;
            if (g[k] && g[k - 3] && g[k + 3] && g[k - 3 * N] && g[k + 3 * N]) g[k] = Math.abs(i) > 2 ? K : W;
          }
        }
      }
    }
    twinkle(t, 14, 127, 29, 11, P);
    twinkle(t, 34, 24, 114, 6, P);
    twinkle(t, 40, 90, 120, 6, P);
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
return watchmaker_case_knife_mono;
},
function(){
const mon_marimo_moss_sprite_mono = (() => {
  // 笑顔のマリモ妖精　1-bit 12fps 48コマ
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

  function art(t, a) {
    const bob = Math.round(Math.sin(a) * 5);
    const sq = Math.cos(a) * 1.5;
    const cx = 76, cy = 86 - bob, rx = 48 + sq, ry = 45 - sq;
    // 水面の影
    const w = 34 + bob;
    for (let i = -w; i <= w; i++) if (((i + t) & 7) < 5) { px(76 + i, 141, K); if (Math.abs(i) < w - 14) px(76 + i, 144, K); }
    layer(() => {
      const p = [];
      for (let i = 0; i < 90; i++) {
        const q = i / 90 * TAU, f = i % 2 ? 1.06 : 0.96 + hash(i, 5) * 0.03;
        p.push([cx + Math.cos(q) * rx * f, cy + Math.sin(q) * ry * f]);
      }
      poly(p, ball(cx, cy, rx * 1.05, ry * 1.05, 0.22, 0.95));
      // ふさふさの毛
      for (let i = 0; i < 230; i++) {
        const r = Math.sqrt(hash(i, 11)) * 0.92, q = hash(i, 23) * TAU;
        const x = cx + Math.cos(q) * r * rx, y = cy + Math.sin(q) * r * ry;
        const lit = (x - cx) / rx + (y - cy) / ry < -0.15;
        const dx = Math.cos(q) * 3, dy = Math.sin(q) * 3;
        const c = lit ? (i % 3 ? W : K) : (i % 3 ? K : W);
        path([[x - dy * 0.5, y + dx * 0.5], [x + dx, y + dy], [x + dy * 0.5, y - dx * 0.5]], c);
      }
    }, 2);
    // 顔
    const blink = t >= 34 && t < 38;
    layer(() => ell(cx - 2, cy + 6, 29, 18, W), 0);
    for (let i = 0; i < 60; i++) {
      const q = i / 60 * TAU;
      px(cx - 2 + Math.cos(q) * 30, cy + 6 + Math.sin(q) * 19, i % 2 ? W : K);
    }
    for (const s of [-1, 1]) {
      const ex = cx - 2 + s * 13, ey = cy;
      if (blink) arc(ex, ey + 2, 5, 4, Math.PI + 0.3, TAU - 0.3, K, 2);
      else { ell(ex, ey, 5, 7, K); rect(ex - 3, ey - 4, 3, 3, W); px(ex + 2, ey + 3, W); }
      for (let i = 0; i < 3; i++) line(ex + s * 6 + i * 3 - 4, cy + 14, ex + s * 6 + i * 3 - 2, cy + 10, K);
    }
    poly([[cx - 9, cy + 11], [cx + 5, cy + 11], [cx + 2, cy + 17], [cx - 2, cy + 19], [cx - 6, cy + 17]], K);
    ell(cx - 2, cy + 17, 3.5, 1.5, tone(0.3));
    // 若葉
    const sw = Math.sin(a * 2) * 3;
    const tx = cx + 8, ty = cy - ry - 2;
    layer(() => path([[tx - 4, ty + 6], [tx - 2, ty - 6], [tx + 2, ty - 11]], K, 3), 1, W);
    layer(() => {
      poly([[tx + 2, ty - 11], [tx + 10 + sw, ty - 22], [tx + 24 + sw, ty - 22 + sw], [tx + 17 + sw, ty - 11], [tx + 8, ty - 8]], tone(0.12));
      line(tx + 3, ty - 11, tx + 19 + sw, ty - 19 + sw * 0.6, K);
    }, 2);
    // 酸素の泡
    for (const [x, y, r, ph] of [[-42, -20, 6, 0], [40, 10, 7, 2], [28, -34, 4, 4], [-32, 32, 5, 1], [22, 36, 3, 3]]) {
      const bx = cx + x, by = cy + y + Math.sin(a * 2 + ph) * 2;
      layer(() => ell(bx, by, r, r, W), 1.5);
      arc(bx, by, r - 2, r - 2, -0.2, 1.7, tone(0.6));
    }
    for (let n = 0; n < 4; n++) {
      const f = (t + n * 12) % 48;
      const x = [18, 136, 28, 130][n] + Math.sin(f / 5) * 2, y = 120 - f * 2;
      layer(() => ell(x, y, 2 + (n % 2), 2 + (n % 2), W), 1);
    }
    twinkle(t, 10, 40, 46 - bob, 7, P);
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
return mon_marimo_moss_sprite_mono;
},
function(){
const bus_shelter_glass_bench_mono = (() => {
  // ガラス屋根のバス待合　1-bit 12fps 48コマ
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

  function roofY(x) { return 22 + Math.pow((x - 74) / 66, 2) * 16; }
  function shelter() {
    // 歩道
    layer(() => {
      poly([[14, 132], [142, 132], [146, 144], [10, 144]], (x, y) => dz((y > 138 ? 0.45 : 0.2) + (((x + (y > 138 ? 8 : 0)) % 18 === 0 || y === 138) ? 0.7 : 0), x, y));
    });
    // 背面ガラス
    layer(() => rect(24, 38, 80, 74, (x, y) => dz((x + y) % 46 < 6 || (x + y + 13) % 46 < 2 ? 0 : 0.14, x, y)), 1);
    // 鉄骨
    for (const x of [21, 61, 101]) {
      layer(() => { rect(x, 34, 6, 98, K); line(x + 1, 35, x + 1, 130, W); }, 1, W);
    }
    layer(() => { rect(21, 40, 86, 4, K); rect(21, 108, 86, 4, K); }, 1);
    // ベンチ
    for (const x of [34, 92]) layer(() => { rect(x, 100, 5, 33, K); }, 1, W);
    for (const y of [86, 95]) {
      layer(() => {
        rect(28, y, 72, 7, (xx, yy) => ((yy - y === 3 && xx % 11 < 7) ? K : dz(0.3, xx, yy)));
        line(28, y, 99, y, W);
      });
    }
    layer(() => {
      poly([[28, 108], [102, 108], [106, 115], [26, 115]], tone(0.12));
      rect(26, 115, 81, 4, tone(0.65));
    });
  }
  function art(t, a) {
    bake("shelter", shelter);
    const glow = (1 + Math.sin(a * 2)) / 2;
    // 路線灯
    layer(() => { rect(108, 42, 30, 82, K); rect(120, 124, 6, 12, K); }, 2);
    layer(() => rect(112, 46, 22, 72, (x, y) => dz(Math.max(0, Math.hypot((x - 123) / 14, (y - 82) / 42) - 0.55 - glow * 0.5) * 0.9, x, y)), 0);
    path([[117, 54], [117, 70], [128, 82], [128, 108]], K, 3);
    path([[127, 54], [127, 64], [117, 78], [117, 104]], tone(0.55), 2);
    for (const [x, y] of [[117, 54], [117, 66], [123, 77], [128, 92], [128, 108]]) {
      layer(() => ell(x, y, 2.5, 2.5, W), 1);
    }
    const stop = Math.floor(t / 12) % 4;
    ell(...[[117, 54], [117, 66], [128, 92], [128, 108]][stop], 1.5, 1.5, K);
    for (let i = 0; i < 7; i++) {
      if ((i + Math.floor(t / 4)) % 3 === 0) continue;
      const q = -0.6 + i * 0.2;
      line(139 + Math.cos(q) * 2, 82 + Math.sin(q) * 34, 139 + Math.cos(q) * (5 + glow * 4), 82 + Math.sin(q) * 38, K);
    }
    // 弧を描く透明屋根
    layer(() => {
      for (let x = 10; x <= 144; x++) {
        const y0 = Math.round(roofY(x)), s = (x - t * 3 + 480) % 72;
        for (let y = y0; y < y0 + 16; y++) {
          const q = y - y0;
          let c;
          if (q < 3) c = W;
          else if (q < 5 || q > 12) c = K;
          else c = (s + q) % 72 < 10 ? W : ((s + q) % 72 >= 16 && (s + q) % 72 < 20 ? W : dz(0.38, x, y));
          if (x % 27 === 20 && q < 13) c = K;
          px(x, y, c);
        }
      }
    }, 2);
    twinkle(t, 8, 46, 27, 8, P);
    twinkle(t, 28, 100, 25, 7, P);
    twinkle(t, 18, 134, 48, 6, P);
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
return bus_shelter_glass_bench_mono;
},
function(){
const boulder_scree_slope_mono = (() => {
  // 山のガレ場　1-bit 12fps 48コマ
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

  function rock(x, y, r, id) {
    const p = [], n = 5 + Math.floor(hash(id, 2) * 3);
    for (let i = 0; i < n; i++) {
      const q = i / n * TAU + hash(id, i + 9) * 0.6 + hash(id, 1) * 3;
      const rr = r * (0.8 + hash(id, i + 20) * 0.45);
      p.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.85]);
    }
    const kind = [0.08, 0.3, 0.55, 0.2][Math.floor(hash(id, 33) * 4)];
    layer(() => {
      poly(p, (xx, yy) => {
        const u = (xx - x) / r, v = (yy - y) / r;
        let d = kind + (u * 0.7 + v > 0.15 ? 0.4 : 0) + (u * -0.4 + v > 0.55 ? 0.2 : 0) - (u + v < -0.7 ? 0.25 : 0);
        if (hash(xx + id, yy) > 0.93) d += 0.45;
        return dz(clamp(d), xx, yy);
      });
      // 割れ目の稜線
      path([[p[0][0], p[0][1]], [x + r * 0.1, y - r * 0.05], [p[2][0], p[2][1]]], u => W);
      path([[x + r * 0.1, y - r * 0.05], [p[3][0], p[3][1]]], K);
    }, 2);
  }
  const top = x => 140 - clamp((x - 14) / 116) * 114;
  function slope() {
    poly([[10, 142], [40, 116], [132, 24], [142, 34], [142, 142]], tone(0.7));
    let id = 1;
    for (let row = 0; row < 12; row++) {
      const y = 36 + row * 9.3;
      for (let x = 14; x < 142; x += 14) {
        const xx = x + (row % 2) * 7 + (hash(id, 70) - 0.5) * 6;
        const yy = y + (hash(id, 71) - 0.5) * 6;
        const r = 6 + hash(id, 72) * 4 + row * 0.25;
        id++;
        if (yy - r * 0.4 < top(xx) || xx > 138 - r * 0.4 || yy + r > 147) continue;
        rock(xx, yy, r, id);
      }
    }
    rock(128, 30, 9, 501);
    rock(20, 139, 7, 502);
    // 岩陰の高山植物
    for (const [x, y] of [[62, 90], [98, 61], [116, 130]]) {
      layer(() => {
        for (const s of [-6, -2, 3, 7]) line(x, y, x + s, y - 8 + Math.abs(s) * 0.4, W, 2);
        for (let i = 0; i < 5; i++) ell(x + 2 + Math.cos(i * TAU / 5 - 1.57) * 4, y - 11 + Math.sin(i * TAU / 5 - 1.57) * 4, 2, 2, W);
      }, 1.5);
      ell(x + 2, y - 11, 1.3, 1.3, K);
    }
  }
  function art(t) {
    bake("slope", slope);
    // 転がり落ちる小石
    if (t < 40) {
      const u = t / 40, e = u * u * 0.55 + u * 0.45;
      const x = 112 - e * 92, hop = Math.abs(Math.sin(e * Math.PI * 4)) * (11 - e * 4);
      const y = top(x) - 7 - hop;
      const q = -t * 0.55;
      layer(() => {
        const p = [];
        for (let i = 0; i < 5; i++) p.push([x + Math.cos(q + i * TAU / 5) * (i % 2 ? 6 : 8), y + Math.sin(q + i * TAU / 5) * (i % 2 ? 6 : 8)]);
        poly(p, tone(0.15));
        poly([p[0], p[1], p[2], [x, y]], tone(0.6));
      }, 2.5);
      for (let i = 1; i <= 3; i++) line(x + 8 + i * 4, y - i * 4 - 2, x + 11 + i * 4, y - i * 5 - 2, K);
    }
    // 砂埃
    for (const [s, x] of [[9, 92], [19, 68], [29, 44], [39, 22]]) {
      const d = (t - s + 48) % 48;
      if (d < 11) {
        for (let i = -1; i <= 1; i++) {
          const r = 4.5 - d * 0.3 + (i ? -1 : 0);
          if (r > 1) bead(x + i * (5 + d), top(x + i * 6) - 5 - d * 0.7 + Math.abs(i) * 2, r, 1);
        }
      }
    }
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
return boulder_scree_slope_mono;
},
function(){
const bg_papermaking_stream_yard_mono = (() => {
  // 和紙を干す清流の里　1-bit 12fps 48コマ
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

  function scene() {
    const inside = (x, y) => {
      const dx = Math.max(0, Math.abs(x - 78) - 46), dy = Math.max(0, Math.abs(y - 79) - 42);
      return dx * dx + dy * dy <= 20 * 20;
    };
    layer(() => {
      for (let y = 17; y <= 141; y++) {
        for (let x = 8; x <= 148; x++) {
          if (!inside(x, y)) continue;
          let c = dz(clamp(0.22 - (y - 17) / 200), x, y);
          const far = 56 - 22 * Math.max(0, 1 - Math.abs(x - 98) / 52) - 12 * Math.max(0, 1 - Math.abs(x - 40) / 40);
          if (y > far) c = y < far + 4 && x < 98 ? W : dz(0.5, x, y);
          const hill = 68 + Math.sin(x / 17 + 1) * 6;
          if (y > hill) c = dz(0.72, x, y);
          if (y > 80) c = hash(x, y >> 1) > 0.86 ? K : W;
          px(x, y, c);
        }
      }
    }, 3);
    // 農家
    layer(() => { rect(22, 68, 28, 16, W); rect(27, 72, 8, 12, K); rect(39, 72, 8, 6, tone(0.5)); }, 1);
    layer(() => poly([[15, 70], [25, 55], [47, 55], [57, 70]], (x, y) => ((x * 2 + y) % 6 < 2 ? K : dz(0.3, x, y))), 1.5);
    // 木立
    for (const [x, y, r] of [[62, 72, 9], [73, 76, 7], [126, 68, 11], [138, 77, 8], [15, 80, 7]]) {
      layer(() => ell(x, y, r, r * 1.1, ball(x, y, r, r, 0.15, 0.95)), 1.5);
    }
    // 和紙を貼った干し板
    for (const [x, y, w, h, s] of [[20, 85, 31, 33, -3], [61, 80, 33, 36, 0], [104, 86, 31, 33, 3]]) {
      layer(() => { line(x + 4, y + h - 2, x - 1, y + h + 9, K, 3); line(x + w - 4, y + h - 2, x + w + 1, y + h + 9, K, 3); }, 1, W);
      layer(() => poly([[x + s, y], [x + w + s, y], [x + w, y + h], [x, y + h]], (xx, yy) => ((xx + yy) % 5 === 0 ? K : dz(0.45, xx, yy))), 2);
      layer(() => {
        poly([[x + s + 3, y + 3], [x + w + s - 3, y + 3], [x + w - 3, y + h - 3], [x + 3, y + h - 3]], W);
      }, 1);
      for (let i = 0; i < 14; i++) line(x + 6 + hash(i, x) * (w - 14), y + 7 + hash(i, y) * (h - 14), x + 8 + hash(i, x) * (w - 14), y + 7 + hash(i, y) * (h - 14), tone(0.5));
    }
    // 岸辺
    layer(() => {
      for (let x = 8; x <= 148; x++) {
        const top = 122 + Math.sin(x / 13) * 3;
        for (let y = Math.round(top); y <= 141; y++) if (inside(x, y)) px(x, y, dz(y < top + 3 ? 0 : 0.55, x, y));
      }
    }, 2);
  }
  function art(t, a) {
    bake("scene", scene);
    // 流れる水面
    for (let y = 127; y <= 138; y++) {
      for (let x = 12; x <= 144; x++) {
        const k = y * N + x;
        if (!g[k] || !g[k + 3 * N] || !g[k - 6] || !g[k + 6]) continue;
        const row = (y - 127) >> 2, m = (x - t * (row + 1) + row * 17 + 960) % 24;
        g[k] = (y - 127) % 4 < 2 && m < 12 ? W : ((y - 127) % 4 === 3 ? K : dz(0.55, x, y));
      }
    }
    for (const [x, y] of [[30, 135], [112, 131], [128, 136]]) {
      layer(() => ell(x, y, 7, 5, ball(x, y, 8, 6, 0, 0.75)), 2);
    }
    // 太陽と雲
    layer(() => ell(124, 32, 9, 9, W), 1.5);
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 + t / 48 * TAU / 8;
      line(124 + Math.cos(q) * 12, 32 + Math.sin(q) * 12, 124 + Math.cos(q) * 15, 32 + Math.sin(q) * 15, K);
    }
    const cx = 50 + Math.round(Math.sin(a) * 5);
    layer(() => { ell(cx, 32, 11, 7, W); ell(cx - 11, 35, 8, 5, W); ell(cx + 12, 35, 9, 5, W); rect(cx - 12, 34, 26, 6, W); }, 1.5);
    twinkle(t, 2, 46, 92, 7, P);
    twinkle(t, 16, 86, 89, 8, P);
    twinkle(t, 30, 128, 95, 7, P);
    twinkle(t, 38, 70, 133, 5, P);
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
return bg_papermaking_stream_yard_mono;
}
]);
