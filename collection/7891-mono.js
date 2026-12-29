window.pixelBatch("7891-mono",[
function(){
const mastermind_color_pegs_mono = (() => {
  // 色ピンの暗号ゲーム盤　1-bit 12fps 48コマ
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

  function board() {
    layer(() => {
      poly([[22, 16], [134, 16], [144, 26], [144, 136], [134, 144], [22, 144], [12, 136], [12, 26]], (x, y) => {
        const gr = Math.sin(y * 0.7 + Math.sin(x * 0.11) * 2.5);
        return dz(gr > 0.75 ? 0.45 : 0.82, x, y);
      });
      path([[14, 27], [23, 18], [133, 18], [142, 27]], W, 2);
      line(14, 28, 14, 135, W);
    }, 2);
    layer(() => rect(20, 26, 90, 110, K), 1, W);
    layer(() => rect(115, 26, 23, 110, K), 1, W);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 31 + c * 22, y = 41 + r * 27;
        ell(x, y, 7, 7, tone(0.55));
        ell(x, y - 1, 5, 4, K);
      }
      for (let i = 0; i < 4; i++) ell(121 + (i % 2) * 10, 36 + r * 27 + (i >> 1) * 10, 3, 3, tone(0.6));
      line(22, 55 + r * 27, 108, 55 + r * 27, tone(0.5));
    }
  }
  // 模様で色を区別する丸ピン: 0 白 1 縦縞 2 点 3 黒
  function peg(x, y, kind, s) {
    const r = 9.5 * s;
    layer(() => {
      ell(x, y, r, r, (xx, yy) => {
        const l = ((xx - x) + (yy - y)) / (r * 2);
        if (kind === 0) return dz(clamp(l * 0.9 + 0.05), xx, yy);
        if (kind === 1) return (xx - x + 30) % 4 < 2 ? K : dz(clamp(l), xx, yy);
        if (kind === 2) return dz(clamp(l * 0.8 + 0.5), xx, yy);
        return dz(clamp(l * 0.6 + 0.9), xx, yy);
      });
    }, 2, W);
    ell(x - r * 0.35, y - r * 0.4, 2.2 * s, 1.8 * s, W);
    if (kind === 3) arc(x, y, r - 3, r - 3, 0.3, 1.3, W);
  }
  function art(t) {
    bake("board", board);
    const code = [[1, 0, 2, 3], [2, 3, 1, 0], [0, 1, 3, 2], [3, 2, 0, 1]];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 31 + c * 22, y = 41 + r * 27;
        if (r > 0) { peg(x, y - 1, code[r][c], 1); continue; }
        // いちばん上の列は順に差し込まれる
        const d = t - 4 - c * 5;
        if (d < 0 || t > 43) continue;
        if (d < 4) peg(x, y - 13 + d * 3, code[0][c], 1.05);
        else peg(x, y - (d === 5 ? 3 : 1), code[0][c], d === 4 ? 1.15 : 1);
      }
      const res = [[1, 1, 1, 2], [1, 1, 2, 2], [1, 2, 2, 0], [2, 2, 0, 0]][r];
      for (let i = 0; i < 4; i++) {
        const x = 121 + (i % 2) * 10, y = 36 + r * 27 + (i >> 1) * 10;
        if (!res[i] || (r === 0 && (t < 26 + i * 3 || t > 43))) continue;
        layer(() => ell(x, y, 3, 3, res[i] === 1 ? W : tone(0.5)), 1, res[i] === 1 ? K : W);
        if (r === 0 && t - 26 - i * 3 < 6) spark(x, y, 7 - (t - 26 - i * 3));
      }
    }
    for (let i = 0; i < 4; i++) twinkle(t, 6 + i * 11, [50, 94, 72, 28][i], [63, 92, 118, 90][i], 5, P);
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
return mastermind_color_pegs_mono;
},
function(){
const smart_pet_treat_tosser_mono = (() => {
  // おやつを飛ばすペット見守り機　1-bit 12fps 48コマ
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

  function bone(x, y, ang, s) {
    const ca = Math.cos(ang) * s, sa = Math.sin(ang) * s;
    layer(() => {
      cap(x - ca * 7, y - sa * 7, x + ca * 7, y + sa * 7, 3 * s, 3 * s, tone(0.45));
      for (const e of [-9, 9]) {
        for (const o of [-3.6, 3.6]) ell(x + ca * e - sa * o, y + sa * e + ca * o, 3.8 * s, 3.8 * s, tone(0.45));
      }
      line(x - ca * 7, y - sa * 7 - 1, x + ca * 7, y + sa * 7 - 1, W);
    }, 2, K);
  }
  function device() {
    layer(() => ell(62, 137, 40, 7, tone(0.8)), 2);
    // 白い円筒の本体
    layer(() => {
      rect(24, 42, 77, 90, tube(62, 0, 62, 100, 42, 0, 0.85));
      ell(62, 132, 38.5, 7, tube(62, 0, 62, 100, 42, 0, 0.85));
    }, 3);
    arc(62, 126, 38, 7, 0.1, Math.PI - 0.1, K);
    // 竹の蓋
    layer(() => {
      rect(24, 29, 77, 14, (x, y) => (hash(x >> 1, 3) > 0.62 ? K : dz(x > 80 ? 0.6 : 0.3, x, y)));
      ell(62, 43, 38.5, 5, tone(0.35));
    }, 2);
    layer(() => ell(62, 29, 38.5, 9, (x, y) => dz((Math.floor(Math.hypot(x - 62, (y - 29) * 4)) % 9 < 2) ? 0.6 : 0.12, x, y)), 2);
    // 目のまわりと発射口
    layer(() => ell(62, 75, 20, 20, ball(62, 75, 23, 23, 0.55, 1)), 2);
    arc(62, 75, 17, 17, 3.3, 4.6, W, 2);
    layer(() => cap(48, 113, 76, 113, 8, 8, K), 2, W);
    layer(() => cap(49, 111, 75, 111, 3, 3, tone(0.75)), 0);
    line(48, 119, 76, 119, W);
  }
  function art(t, a) {
    bake("device", device);
    const look = Math.round(Math.sin(a) * 3);
    layer(() => ell(62 + look, 75, 11, 11, K), 1, W);
    const blink = t >= 40 && t < 43;
    if (!blink) { ell(58 + look, 71, 3.5, 3.5, W); px(67 + look, 80, W); px(68 + look, 79, W); }
    else line(53 + look, 75, 71 + look, 75, W, 2);
    // 状態ランプ
    layer(() => ell(62, 51, 3, 3, t % 16 < 9 ? W : K), 1, K);
    if (t % 16 < 9) for (const s of [-1, 1]) { line(62 + s * 6, 51, 62 + s * 9, 51, K); }
    // おやつが放物線で飛び出す
    const u = clamp((t - 8) / 22);
    if (t >= 8) {
      const x = 68 + u * 62, y = 112 - Math.sin(u * Math.PI) * 62 + u * u * 20;
      bone(x, Math.min(132, y), u * TAU * 1.5 + 0.2, t < 11 ? 0.6 + (t - 8) * 0.12 : 1);
      if (u < 1) {
        for (let i = 1; i <= 5; i++) {
          const v = u - i * 0.09;
          if (v > 0.1) bead(68 + v * 62, 112 - Math.sin(v * Math.PI) * 62 + v * v * 20, 1.2 - i * 0.15, 1);
        }
      }
    } else bone(130, 132, TAU * 1.5 + 0.2, 1);
    if (t >= 8 && t < 14) for (let i = 0; i < 5; i++) {
      const q = -1.2 + i * 0.4, r = 13 + (t - 8) * 2;
      line(72 + Math.cos(q) * r, 112 + Math.sin(q) * r, 72 + Math.cos(q) * (r + 5), 112 + Math.sin(q) * (r + 5), K, 2);
    }
    line(108, 141, 146, 141, K);
    twinkle(t, 30, 132, 116, 7, P);
    twinkle(t, 2, 36, 58, 6, P);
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
return smart_pet_treat_tosser_mono;
},
function(){
const folding_book_stand_wood_mono = (() => {
  // 三段階調整の木製読書台　1-bit 12fps 48コマ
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

  function wood(x, y, base) {
    const v = Math.sin(x * 0.42 + Math.sin(y * 0.07) * 3 + Math.sin(y * 0.19 + x * 0.05) * 1.5);
    return dz(clamp(base + (v > 0.82 ? 0.55 : v > 0.55 ? 0.2 : 0)), x, y);
  }
  function stand() {
    // 背面の支え枠
    for (const [x0, x1] of [[30, 14], [126, 142]]) {
      layer(() => { line(x0, 70, x1, 136, K, 8); line(x0, 70, x1, 136, tone(0.4), 4); }, 1, W);
    }
    layer(() => poly([[38, 24], [118, 24], [134, 112], [22, 112]], (x, y) => wood(x, y, x < 56 ? 0.1 : 0.22)), 3);
    path([[40, 27], [116, 27]], W, 2);
    path([[38, 28], [24, 109]], W, 2);
    path([[43, 30], [113, 30], [127, 106], [29, 106], [43, 30]], tone(0.75));
    // ハートの抜き
    layer(() => {
      ell(70, 49, 9, 9, K); ell(86, 49, 9, 9, K);
      poly([[61.5, 52], [94.5, 52], [78, 69]], K);
    }, 1, W);
    // 本を受ける棚
    layer(() => poly([[18, 108], [138, 108], [146, 120], [10, 120]], (x, y) => wood(y * 3, x, 0.1)), 2);
    layer(() => {
      rect(10, 121, 137, 11, (x, y) => wood(y * 3 + 9, x, 0.5));
      line(11, 122, 145, 122, W);
    }, 2);
    for (const x of [22, 134]) layer(() => { rect(x - 5, 133, 11, 9, tone(0.65)); line(x - 4, 134, x + 4, 134, W); }, 2);
    for (const x of [26, 130]) { layer(() => ell(x, 126, 2.5, 2.5, W), 1); px(x, 126, K); }
  }
  function art(t, a) {
    bake("stand", stand);
    // ページ押さえが左右へ開いて戻る
    const o = (1 - Math.cos(a)) / 2;
    for (const s of [-1, 1]) {
      const px0 = 78 + s * 14, py = 114;
      const ang = -Math.PI / 2 + s * (0.04 + o * 0.8);
      const mx = px0 + Math.cos(ang) * 30, my = py + Math.sin(ang) * 30;
      const ex = mx + Math.cos(ang + s * 0.45) * 17, ey = my + Math.sin(ang + s * 0.45) * 17;
      layer(() => path([[px0, py], [mx, my], [ex, ey]], W, 5), 2);
      path([[px0 + 1, py], [mx + 1, my], [ex + 1, ey]], tone(0.6));
      layer(() => ell(ex, ey, 6.5, 6.5, ball(ex, ey, 7, 7, 0.4, 1)), 2);
      rect(ex - 3, ey - 3, 2, 2, W);
      layer(() => ell(px0, py, 6, 6, ball(px0, py, 7, 7, 0, 0.7)), 2);
      line(px0 - 3, py, px0 + 3, py, K);
    }
    const sh = (t * 6) % 288;
    for (let y = 31; y < 105; y++) {
      for (let i = 0; i < 6; i++) {
        const x = sh - 60 + i + (105 - y) * 0.6;
        const k = y * N + Math.round(x);
        if (x > 24 && x < 132 && (i < 2 || i > 4) && g[k] === K && g[k - 2 * N] && x > 40 - (y - 24) * 0.17 && x < 115 + (y - 24) * 0.17) g[k] = W;
      }
    }
    twinkle(t, 12, 112, 36, 8, P);
    twinkle(t, 34, 38, 90, 6, P);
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
return folding_book_stand_wood_mono;
},
function(){
const vintage_icebox_oak_mono = (() => {
  // 真鍮留め金の氷冷蔵庫　1-bit 12fps 48コマ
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

  function oak(base) {
    return (x, y) => {
      const v = Math.sin(x * 0.55 + Math.sin(y * 0.09) * 3 + Math.sin(y * 0.23 + x * 0.04) * 1.4);
      return dz(clamp(base + (v > 0.84 ? 0.5 : v > 0.55 ? 0.18 : 0)), x, y);
    };
  }
  function brass(x, y, w, h) {
    layer(() => { rect(x, y, w, h, W); rect(x, y + h - 2, w, 2, tone(0.5)); }, 1.5);
    px(x + 2, y + (h >> 1), K); px(x + w - 3, y + (h >> 1), K);
  }
  function door(x, y, w, h) {
    layer(() => rect(x, y, w, h, oak(0.28)), 2);
    path([[x + 4, y + h - 5], [x + 4, y + 4], [x + w - 5, y + 4]], K, 2);
    path([[x + 5, y + h - 4], [x + w - 4, y + h - 4], [x + w - 4, y + 5]], W, 2);
    layer(() => rect(x + 8, y + 8, w - 16, h - 16, oak(0.16)), 1);
  }
  function cabinet() {
    for (const x of [28, 112]) layer(() => poly([[x, 132], [x + 16, 132], [x + 12, 144], [x + 2, 144]], oak(0.65)), 2);
    layer(() => rect(24, 24, 108, 110, oak(0.55)), 3);
    line(26, 27, 26, 131, W, 2);
    layer(() => rect(16, 14, 124, 11, oak(0.12)), 2);
    line(18, 16, 137, 16, W, 2);
    line(18, 22, 137, 22, K);
    door(31, 77, 45, 51);
    door(80, 77, 45, 51);
    for (const [x, y] of [[27, 82], [27, 114], [119, 82], [119, 114], [27, 38], [27, 60]]) brass(x, y, 11, 7);
    for (const x of [64, 82]) {
      brass(x, 96, 11, 9);
      layer(() => rect(x + 3, 102, 5, 13, W), 1.5);
    }
  }
  function art(t, a) {
    bake("cab", cabinet);
    // 上扉が少し開いて冷気がのぞく
    const o = Math.round(12 + 6 * (1 - Math.cos(a)) / 2);
    layer(() => rect(31, 31, 94, 40, K), 2);
    for (let i = 0; i < 3; i++) {
      const x = 95 + i * 8;
      layer(() => poly([[x, 58], [x + 7, 55], [x + 12, 59], [x + 12, 68], [x + 5, 71], [x, 68]], tone(0.1 + i * 0.08)), 1);
      line(x + 2, 60, x + 5, 67, W);
    }
    door(31, 31, 94 - o - 8, 40);
    brass(27, 36, 11, 7);
    brass(27, 59, 11, 7);
    brass(102 - o, 47, 13, 9);
    layer(() => rect(106 - o, 53, 5, 11, W), 1.5);
    for (let n = 0; n < 7; n++) {
      const f = (t + n * 7) % 48, k = f / 48;
      const x = 119 - o / 2 + k * 24 + Math.sin(k * 9 + n) * 3, y = 40 + n % 3 * 8 + k * 30;
      const r = 1.2 + Math.sin(k * Math.PI) * 3.6;
      if (f < 42) {
        bead(x, y, r, 1);
        if (r > 3) arc(x - 7, y - 3, 6, 4, 0.2, 2.4, W, 2);
      }
    }
    twinkle(t, 6, 44, 16, 7, P);
    twinkle(t, 22, 70, 99, 6, P);
    twinkle(t, 36, 88, 99, 6, P);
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
return vintage_icebox_oak_mono;
},
function(){
const braille_embosser_printer_mono = (() => {
  // 卓上の点字印刷機　1-bit 12fps 48コマ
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

  function body() {
    layer(() => ell(78, 141, 62, 4, tone(0.7)), 0);
    // 本体上面
    layer(() => poly([[26, 88], [130, 88], [143, 104], [13, 104]], grad(88, 104, 0.45, 0.1)), 3);
    layer(() => rect(34, 89, 88, 6, K), 1, W);
    // 前面
    layer(() => {
      poly([[13, 105], [143, 105], [143, 132], [135, 139], [21, 139], [13, 132]], (x, y) => dz(y < 116 ? (x > 128 ? 0.3 : 0.02) : (x > 128 ? 0.88 : 0.66), x, y));
      line(14, 116, 142, 116, K, 2);
      line(15, 119, 141, 119, W);
    }, 3);
    layer(() => rect(22, 123, 42, 11, K), 1, W);
    for (const x of [90, 108, 126]) {
      layer(() => ell(x, 128, 6, 6, ball(x, 128, 7, 7, 0, 0.6)), 2);
    }
  }
  function art(t) {
    // 一段ずつ送り出される厚紙
    const step = Math.floor(t / 12), u = Math.min(1, (t % 12) / 5);
    const feed = Math.round((step + u) * 14);
    const y0 = 16 + (t % 12 < 5 ? 4 - Math.round(u * 4) : 0);
    layer(() => {
      poly([[38, y0], [112, y0], [118, y0 + 6], [118, 92], [38, 92]], (x, y) => dz(x > 108 ? 0.22 : 0, x, y));
      for (let id = 0; id < 4; id++) {
        const y = y0 + 10 + (((id * 14 - feed) % 56) + 56) % 56;
        for (let c = 0; c < 6; c++) {
          for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 3; j++) {
              if (hash(c * 7 + i, id * 5 + j) < 0.45) continue;
              const x = 45 + c * 12 + i * 4, yy = y + j * 4;
              rect(x, yy, 3, 3, K);
              px(x, yy, W);
            }
          }
        }
      }
      line(40, y0 + 4, 40, 90, tone(0.3));
    }, 2.5);
    bake("body", body);
    // 青い動作灯と印字ヘッド
    const hx = 40 + Math.round((1 - Math.cos(t / 12 * TAU)) * 33);
    layer(() => { rect(hx, 84, 16, 9, tone(0.4)); line(hx + 1, 85, hx + 14, 85, W); }, 2);
    for (let i = 0; i < 5; i++) {
      const on = (i + Math.floor(t / 3)) % 5 < 2;
      rect(26 + i * 7, 126, 5, 5, on ? W : tone(0.75));
    }
    for (let i = 0; i < 3; i++) {
      if (Math.floor(t / 8) % 3 === i) spark(90 + i * 18, 126, 4);
    }
    if (t % 12 < 5) for (const s of [-1, 1]) {
      for (let i = 0; i < 2; i++) line(78 + s * (48 + i * 6), 40 + i * 14, 78 + s * (52 + i * 6), 34 + i * 14, K, 2);
    }
    twinkle(t, 30, 108, 24, 6, P);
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
return braille_embosser_printer_mono;
},
function(){
const mohs_hardness_kit_mono = (() => {
  // 硬さ十種の鉱物箱　1-bit 12fps 48コマ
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

  const POS = [];
  for (let i = 0; i < 10; i++) POS.push([30 + (i % 5) * 24, i < 5 ? 75 : 109]);
  function mineral(x, y, i) {
    const shapes = [
      [[-9, 6], [-8, -3], [0, -7], [8, -2], [9, 7]],
      [[-9, 8], [-7, -4], [-2, -10], [2, -3], [6, -8], [9, 8]],
      [[-6, -8], [10, -8], [6, 9], [-10, 9]],
      [[0, -11], [9, 0], [0, 11], [-9, 0]],
      [[-6, -9], [6, -9], [9, 9], [-9, 9]],
      [[-9, -4], [-3, -10], [7, -7], [9, 3], [2, 10], [-8, 6]],
      [[-8, 9], [-8, -2], [-4, -10], [0, -2], [4, -8], [8, 1], [8, 9]],
      [[0, -11], [7, -5], [7, 5], [0, 11], [-7, 5], [-7, -5]],
      [[-7, -9], [7, -9], [10, -3], [10, 3], [7, 9], [-7, 9], [-10, 3], [-10, -3]],
      [[-6, -8], [6, -8], [11, -2], [0, 11], [-11, -2]]
    ];
    const d = [0.05, 0.3, 0.55, 0.75, 0.4, 0.15, 0.02, 0.6, 0.85, 0][i];
    const p = shapes[i].map(q => [x + q[0], y + q[1]]);
    layer(() => {
      poly(p, (xx, yy) => dz(clamp(d + ((xx - x) + (yy - y) > 3 ? 0.35 : (xx - x) + (yy - y) < -5 ? -0.3 : 0)), xx, yy));
      for (let k = 0; k < p.length; k += 2) line(x - 1, y - 1, p[k][0], p[k][1], d > 0.45 ? W : tone(0.75));
    }, 2, W);
  }
  function box() {
    // 開いた蓋
    layer(() => poly([[18, 18], [138, 18], [142, 56], [14, 56]], (x, y) => dz(Math.sin(y * 0.8 + Math.sin(x * 0.1) * 2) > 0.7 ? 0.55 : 0.25, x, y)), 3);
    layer(() => poly([[25, 25], [131, 25], [133, 50], [23, 50]], tone(0.85)), 1, W);
    layer(() => rect(52, 30, 52, 14, W), 2);
    for (let i = 0; i < 6; i++) rect(61 + i * 6, 36, 3, 3, K);
    // 十マスの仕切り
    layer(() => poly([[14, 58], [142, 58], [145, 128], [11, 128]], tone(0.2)), 3);
    for (let i = 0; i < 10; i++) {
      const [x, y] = POS[i];
      layer(() => rect(x - 11, y - 14, 22, 29, grad(y - 14, y + 14, 0.95, 0.65)), 1);
    }
    for (let i = 0; i < 10; i++) mineral(POS[i][0], POS[i][1], i);
    layer(() => {
      rect(11, 129, 135, 13, (x, y) => dz(Math.sin(y * 1.3 + Math.sin(x * 0.09) * 2.5) > 0.6 ? 0.8 : 0.5, x, y));
      line(12, 130, 144, 130, W);
    }, 3);
    layer(() => { rect(68, 130, 20, 9, W); rect(75, 133, 6, 3, K); }, 1.5);
  }
  function art(t) {
    bake("box", box);
    for (let i = 0; i < 10; i++) {
      const d = t - 2 - i * 4;
      if (d < 0 || d > 8) continue;
      const [x, y] = POS[i];
      spark(x - 4, y - 5, 10 * Math.sin((d + 1) / 10 * Math.PI));
      if (d < 6) for (let k = -11; k <= 10; k++) { px(x + k, y - 16, W); px(x + k, y + 16, W); }
    }
    twinkle(t, 42, 130, 24, 7, P);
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
return mohs_hardness_kit_mono;
},
function(){
const magnetic_spice_tins_mono = (() => {
  // 磁石のスパイス缶三つ　1-bit 12fps 48コマ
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

  const TINS = [[110, 43, 2], [77, 78, 1], [44, 113, 0]], R = 28;
  function shell(x, y) {
    layer(() => cap(x + 9, y + 5, x, y, R - 1, R - 1, tube(x, y, x + 9, y + 5, R, 0.15, 0.95)), 3);
    layer(() => ell(x, y, R - 1, R - 1, (xx, yy) => dz(clamp(0.28 - Math.cos(Math.atan2(yy - y, xx - x) * 2 + 2.3) * 0.3), xx, yy)), 2);
    arc(x, y, R - 3, R - 3, 3.3, 4.6, W, 2);
  }
  function art(t, a) {
    const turn = Math.sin(a) * 0.45;
    for (const [x, y, kind] of TINS) {
      bake("tin" + kind, () => shell(x, y));
      layer(() => ell(x, y, 20, 20, kind === 0 ? tone(0.55) : kind === 1 ? tone(0.2) : tone(0.8)), 2);
      // 香辛料（中身は缶と一緒に回る）
      const n = kind === 0 ? 28 : kind === 1 ? 80 : 26;
      for (let i = 0; i < n; i++) {
        const r = Math.sqrt((i + 0.5) / n) * 16.5, q = i * 2.4 + turn * 1.4;
        const sx = x + Math.cos(q) * r, sy = y + Math.sin(q) * r, w = q + hash(i, kind) * 3;
        const c = Math.cos(w), s = Math.sin(w);
        if (kind === 0) {
          line(sx - c * 3, sy - s * 3, sx + c * 3, sy + s * 3, i % 3 ? K : W, 3);
          px(sx, sy, i % 3 ? W : K);
        } else if (kind === 1) {
          px(sx, sy, i % 4 ? K : W);
          if (i % 3 === 0) px(sx + 1, sy, K);
        } else {
          poly([[sx - c * 5, sy - s * 5], [sx - s * 2.5, sy + c * 2.5], [sx + c * 5, sy + s * 5], [sx + s * 2.5, sy - c * 2.5]], i % 3 ? W : K);
          line(sx - c * 3, sy - s * 3, sx + c * 3, sy + s * 3, i % 3 ? K : W);
        }
      }
      if (kind === 1) {
        // 粉を混ぜた渦の筋
        arc(x, y, 10, 9, turn * 2 + 0.4, turn * 2 + 3.4, K, 2);
        arc(x, y - 2, 10, 9, turn * 2 + 0.6, turn * 2 + 3.2, W);
        arc(x, y, 5, 4, turn * 2 + 3.6, turn * 2 + 6, K, 2);
      }
      // ガラスの艶
      arc(x, y, 16, 16, 3.5 + turn * 0.5, 4.4 + turn * 0.5, W, 3);
      arc(x, y, 16, 16, 0.5 + turn * 0.5, 0.8 + turn * 0.5, W, 2);
      for (let i = 0; i < 3; i++) {
        const q = turn + i * TAU / 3 - 0.3;
        layer(() => ell(x + Math.cos(q) * 23.5, y + Math.sin(q) * 23.5, 1.8, 1.8, W), 1);
      }
    }
    twinkle(t, 4, 95, 27, 8, P);
    twinkle(t, 18, 62, 63, 8, P);
    twinkle(t, 32, 29, 98, 8, P);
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
return magnetic_spice_tins_mono;
},
function(){
const fx_bubble_shield_pop_mono = (() => {
  // ぷるぷる弾む大泡の膜　1-bit 12fps 48コマ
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

  const ANG = new Float32Array(N * N), DIS = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) {
    const dx = i % N - 76, dy = ((i / N) | 0) - 80;
    ANG[i] = Math.atan2(dy, dx); DIS[i] = Math.sqrt(dx * dx + dy * dy);
  }
  function art(t, a) {
    const amp = t < 24 ? 1 : 1 - (t - 24) / 30;
    const w = Math.sin(a * 3) * 0.055 * amp;
    const cx = 76, cy = 80, R = 52;
    const rad = q => R * (1 + w * Math.cos(2 * q) + 0.02 * Math.sin(3 * q + a * 2));
    layer(() => {
      for (let y = cy - 62; y <= cy + 62; y++) {
        for (let x = cx - 62; x <= cx + 62; x++) {
          const i = y * N + x;
          if (DIS[i] > 57) continue;
          const q = ANG[i], r = DIS[i] / rad(q);
          if (r > 1) continue;
          let d = Math.sin((x * 0.7 + y) / 9 - a) > 0.88 && r > 0.2 ? 0.14 : 0;
          // 虹の干渉縞が膜の縁を巡る
          if (r > 0.62) {
            const band = Math.sin(q * 2 - a + r * 11);
            d = (r - 0.62) * 1.1 + (band > 0.45 ? 0.35 : band < -0.55 ? -0.3 : 0);
          }
          if (r > 0.955) d = 1;
          else if (r > 0.91) d = 0;
          px(x, y, dz(clamp(d), x, y));
        }
      }
    }, 2);
    const s = Math.sin(a) * 0.3;
    arc(cx, cy, 39, 39, 3.45 + s, 4.45 + s, K, 7);
    arc(cx, cy, 39, 39, 3.47 + s, 4.43 + s, W, 3);
    layer(() => ell(cx + Math.cos(4.75 + s) * 39, cy + Math.sin(4.75 + s) * 39, 3, 3, W), 2);
    arc(cx, cy, 40, 40, 0.45 - s, 1.15 - s, tone(0.7), 3);
    arc(cx + 2, cy + 4, 24, 20, 0.3 + s, 1.5 + s, tone(0.45), 2);
    for (const [x, y, r, ph] of [[132, 36, 11, 0], [24, 30, 9, 2], [134, 120, 10, 4], [22, 126, 7, 1], [76, 16, 5, 3], [140, 80, 5, 5]]) {
      const bx = x + Math.cos(a + ph) * 2, by = y + Math.sin(a * 2 + ph) * 3;
      layer(() => ell(bx, by, r, r, (xx, yy) => {
        const q = Math.hypot(xx - bx, yy - by) / r;
        return q > 0.65 ? dz((xx - bx) + (yy - by) > 0 ? 0.65 : 0.2, xx, yy) : W;
      }), 1.5);
      arc(bx, by, r * 0.55, r * 0.55, 3.4, 4.4, K);
    }
    twinkle(t, 6, 54, 54, 10, P);
    twinkle(t, 24, 106, 108, 7, P);
    twinkle(t, 38, 116, 56, 6, P);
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
return fx_bubble_shield_pop_mono;
},
function(){
const ui_web_smart_crop_corners_mono = (() => {
  // 自動で締まるトリミング枠　1-bit 12fps 48コマ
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

  function photo() {
    layer(() => rect(22, 30, 112, 96, W), 2);
    layer(() => {
      rect(28, 36, 100, 84, grad(36, 100, 0.4, 0.05));
    }, 1);
    layer(() => ell(102, 56, 10, 10, W), 1.5);
    layer(() => { ell(52, 54, 10, 6, W); ell(62, 57, 9, 5, W); ell(43, 58, 7, 4, W); }, 1.5);
    layer(() => {
      poly([[28, 100], [58, 66], [72, 82], [88, 70], [127, 106], [127, 119], [28, 119]], tone(0.55));
      poly([[50, 75], [58, 66], [67, 77], [62, 75], [58, 80], [55, 74]], W);
    }, 1.5);
    layer(() => poly([[28, 104], [50, 92], [78, 108], [106, 94], [127, 104], [127, 119], [28, 119]], tone(0.85)), 1.5);
  }
  function art(t, a) {
    bake("photo", photo);
    const s = pulse(t, 6, 18, 30, 44);
    const e = s * s * (3 - 2 * s);
    const inset = Math.round(14 * e - (t >= 18 && t < 22 ? [2, 3, 2, 1][t - 18] : 0));
    const x0 = 17 + inset, y0 = 25 + inset, x1 = 139 - inset, y1 = 131 - inset;
    // 切り落とされる外側を暗くする
    for (let y = 36; y < 120; y++) {
      for (let x = 28; x < 128; x++) {
        if ((x < x0 || x > x1 || y < y0 || y > y1) && ((x + y) & 3) === 0) g[y * N + x] = K;
      }
    }
    // 中央の点線格子
    for (let i = 1; i < 3; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / 3), y = Math.round(y0 + (y1 - y0) * i / 3);
      for (let k = y0 + 2; k < y1 - 1; k++) { const on = ((k + t) % 8) < 4; px(x, k, on ? K : W); px(x + 1, k, on ? K : W); }
      for (let k = x0 + 2; k < x1 - 1; k++) { const on = ((k + t) % 8) < 4; px(k, y, on ? K : W); px(k, y + 1, on ? K : W); }
    }
    for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      const L = [[x - sx * 4, y - sy * 4], [x + sx * 30, y - sy * 4], [x + sx * 30, y + sy * 6], [x + sx * 6, y + sy * 6], [x + sx * 6, y + sy * 30], [x - sx * 4, y + sy * 30]];
      layer(() => poly(L, tone(0.55)), 3);
      path([[x - sx * 2, y + sy * 27], [x - sx * 2, y - sy * 2], [x + sx * 27, y - sy * 2]], W, 3);
    }
    for (const [x, y, w, h] of [[78, y0, 14, 7], [78, y1, 14, 7], [x0, 78, 7, 14], [x1, 78, 7, 14]]) {
      layer(() => rect(x - (w >> 1), y - (h >> 1), w, h, tone(0.55)), 2);
      line(x - (w >> 1) + 2, y - (h >> 1) + 2, x + (w >> 1) - 3, y - (h >> 1) + 2, W);
    }
    if (t >= 18 && t < 28) {
      const r = 9 * Math.sin((t - 17) / 11 * Math.PI);
      for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) spark(x, y, r);
    }
    twinkle(t, 20, 102, 56, 9, P);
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
return ui_web_smart_crop_corners_mono;
},
function(){
const hand_wrist_bones_mono = (() => {
  // 八つの手根骨　1-bit 12fps 48コマ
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
    const th = Math.sin(a) * 0.075;
    const ox = 77, oy = 140, ca = Math.cos(th), sa = Math.sin(th);
    const R = (x, y) => [ox + (x - ox) * ca - (y - oy) * sa, oy + (x - ox) * sa + (y - oy) * ca];
    const shaft = (x0, y0, x1, y1, r0, r1, rm) => {
      const p = R(x0, y0), q = R(x1, y1), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      layer(() => {
        const sh = tube(p[0], p[1], q[0], q[1], Math.max(r0, r1), 0, 0.65);
        cap(p[0], p[1], m[0], m[1], r0, rm, sh);
        cap(m[0], m[1], q[0], q[1], rm, r1, sh);
      }, 2);
    };
    const nub = (x, y, rx, ry, ang, d) => {
      const c = R(x, y);
      layer(() => ell(c[0], c[1], rx, ry, ball(c[0], c[1], rx * 1.1, ry * 1.1, d, d + 0.65), ang + th), 2);
      arc(c[0], c[1], rx - 3, ry - 3, 3.4, 4.3, W);
      return c;
    };
    // 前腕の二本の骨
    layer(() => cap(58, 135, 61, 125, 10, 11, tube(58, 135, 61, 125, 12, 0, 0.7)), 2);
    layer(() => cap(98, 137, 96, 126, 8, 8, tube(98, 137, 96, 126, 9, 0, 0.7)), 2);
    // 中手骨
    shaft(52, 86, 20, 58, 7, 7, 4);
    shaft(62, 74, 53, 25, 6.5, 7, 3.5);
    shaft(76, 72, 77, 18, 6.5, 7, 3.5);
    shaft(91, 74, 100, 25, 6, 6.5, 3.5);
    shaft(104, 82, 128, 40, 6, 6.5, 3.2);
    // 遠位列
    const bones = [
      nub(53, 90, 10, 9, -0.5, 0),
      nub(67, 85, 8, 10, -0.1, 0.12),
      nub(82, 86, 10, 13, 0.1, 0),
      nub(99, 91, 10, 11, 0.45, 0.14),
      // 近位列
      nub(56, 110, 12, 10, 0.5, 0.1),
      nub(75, 108, 9, 12, 0.15, 0),
      nub(91, 111, 10, 9, -0.35, 0.18),
      nub(105, 107, 7, 7, 0, 0)
    ];
    // 順にきらめく輪郭
    const k = Math.floor(t / 6), c = bones[k];
    const d = t % 6;
    spark(c[0] - 3, c[1] - 4, [3, 5, 8, 8, 5, 3][d]);
    for (let i = 0; i < 16; i++) {
      if ((i + d) % 4 > 1) continue;
      const q = i / 16 * TAU;
      px(c[0] + Math.cos(q) * 7, c[1] + Math.sin(q) * 7, W);
    }
    // 傾きを示す弧
    for (const s of [-1, 1]) {
      const x = 78 + s * 54;
      arc(x - s * 12, 112, 18, 20, s > 0 ? -0.8 : Math.PI - 0.8, s > 0 ? 0.8 : Math.PI + 0.8, K, 2);
      line(x + s * 6, 98, x + s * 1, 97, K, 2);
      line(x + s * 6, 98, x + s * 6, 103, K, 2);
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
return hand_wrist_bones_mono;
}
]);
