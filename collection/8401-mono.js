window.pixelBatch("8401-mono",[
function(){
const electric_fruit_peeler_spin_mono = (() => {
  // 林檎を回して皮を剥く電動皮むき機　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - s * ax, ey = y - y0 - s * ay, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w + 0.2 ? paint(t, x, y) : 0;
    }, lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  // 縦向き円柱（x0→x1 の間で陰影）
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return dith(x, y, lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.7 - 0.12));
    };
  }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay;
    return (x, y) => dith(x, y, d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  function scene(f, a) {
    bake("stand", () => {
      // 土台
      poly([[16, 126], [30, 119], [132, 119], [142, 126], [142, 130], [16, 130]], tone(0.08));
      poly([[16, 130], [142, 130], [139, 142], [19, 142]], grad(0, 130, 0, 142, 0.2, 0.55));
      line([[20, 132], [138, 132]], W, 1);
      ell(32, 136, 6, 3.5, ball(32, 136, 6, 4, 0, 0.8), 1);
      for (let i = 0; i < 5; i++) line([[108 + i * 5, 135], [108 + i * 5, 139]], K, 2);
      // 支柱
      poly([[112, 34], [116, 28], [128, 28], [132, 34], [134, 122], [110, 122]], cyl(110, 134, 0, 0.6));
      line([[116, 36], [116, 116]], W, 2);
      ell(122, 24, 11, 10, ball(122, 24, 11, 10, 0.25, 0.95));
      ell(118, 20, 3, 2, W, 0);
      // 軸受け
      poly([[55, 107], [81, 107], [85, 122], [51, 122]], cyl(51, 85, 0.05, 0.75));
      cap(68, 92, 68, 108, 3, 3, cyl(65, 71, 0, 0.7));
      for (const x of [62, 68, 74]) line([[x, 98], [x, 106]], K, 2);
    });
    const cx = 66, cy = 63, rx = 38, ry = 36, turn = f / 48;
    ell(cx, cy, rx, ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lon = Math.atan2(u, z) / (Math.PI * 2) + turn;
      const edge = v * 36 - 2 - Math.sin(lon * Math.PI * 4) * 4 - u * 6;
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      if (edge > 1.5) {
        // 赤い皮（回転する縦すじと果点）
        const stripe = ((lon * 16) % 1 + 1) % 1;
        if (hash(Math.floor(lon * 40), y >> 2) > 0.9 && (y & 3) < 2) return W;
        return dith(x, y, 0.98 - l * 0.55 + (stripe < 0.25 ? 0.18 : 0));
      }
      if (edge > -1.5) return K;
      const groove = ((lon * 10) % 1 + 1) % 1;
      if (groove < 0.07 && edge < -5) return dith(x, y, 0.55);
      return dith(x, y, Math.max(0, 0.42 - l * 0.7));
    });
    line([[cx, 27], [cx + 2, 20], [cx + 6, 15]], K, 4);
    poly([[cx + 5, 21], [cx + 14, 13], [cx + 27, 12], [cx + 20, 22], [cx + 11, 25]], tone(0.55));
    line([[cx + 7, 21], [cx + 24, 14]], W, 1);
    ell(cx - 17, cy - 19, 7, 4, W, 0, -0.7);
    // 螺旋に垂れる皮リボン
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const s = i / 40;
      pts.push([99 - s * 22 + Math.sin(s * 13 - a * 2) * (3 + s * 12), 70 + s * 46]);
    }
    for (let i = 0; i < 40; i++) {
      const c = Math.cos((i + 0.5) / 40 * 13 - a * 2);
      line([pts[i], pts[i + 1]], c > 0 ? tone(0.8) : tone(0.15), 3 + Math.abs(c) * 6, 1.5);
    }
    // 刃アーム
    cap(122, 68, 104, 66, 5, 4, cyl(62, 74, 0, 0.6));
    poly([[106, 56], [99, 59], [96, 70], [101, 78], [108, 74]], grad(96, 56, 108, 78, 0, 0.7));
    line([[99, 62], [99, 72]], K, 2);
    line([[97, 60], [95, 69]], W, 2, 1);
    ell(123, 68, 6, 6, ball(123, 68, 6, 6, 0, 0.8), 1.5);
    line([[120, 68], [126, 68]], K, 2);
    twinkle(f, 6, 96, 60, 7, P);
    twinkle(f, 30, 36, 40, 7, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_fruit_peeler_spin_mono;
},
function(){
const watercolor_masking_pen_mono = (() => {
  // 絵の具を弾く青いマスキング液ペン　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  const ux = 0.7071, uy = -0.7071;
  const at = (s, w) => [30 + ux * s - uy * w, 116 + uy * s + ux * w];
  const rod = (s0, s1, w0, w1, t) => poly([at(s0, -w0), at(s1, -w1), at(s1, w1), at(s0, w0)], t, 2);
  // 軸に直交する方向の円柱陰影
  const sh = (R, lo, hi) => (x, y) => {
    const w = ((x - 30) * 0.7071 + (y - 116) * 0.7071) / R;
    return dith(x, y, lo + (hi - lo) * clamp(Math.abs(w + 0.35) * 0.9 - 0.08));
  };
  function scene(f) {
    bake("pen", () => {
      line([at(-3, 0), at(12, 0)], K, 3);
      line([at(-2, 0), at(12, 0)], W, 1);
      rod(11, 22, 3, 7, sh(7, 0, 0.8));
      rod(22, 30, 8, 9, sh(9, 0.3, 1));
      rod(30, 92, 11, 11, sh(11, 0, 0.55));
      for (let s = 34; s < 44; s += 4) line([at(s, -10), at(s, 10)], K, 1.5);
      // ラベルのしずく
      const d = at(64, 0);
      poly([at(74, 0), at(65, -6), at(58, -4), at(56, 0), at(58, 4), at(65, 6)], tone(0.55), 1.5);
      ell(d[0] - 3, d[1] - 1, 2, 2, W, 0);
      rod(92, 100, 12, 12, sh(12, 0.3, 1));
      rod(100, 132, 14, 14, sh(14, 0.15, 0.95));
      rod(132, 138, 14, 9, sh(14, 0.4, 1));
      line([at(104, -8), at(128, -8)], W, 3);
      line([at(106, -3), at(120, -3)], W, 1);
      rod(100, 126, 2.5, 2.5, W);
      line([at(94, -9), at(94, 9)], W, 1);
      line([at(32, -7), at(90, -7)], W, 2);
    });
    // 線を描いていく液と、ぽとりと落ちるしずく
    const grow = clamp((f - 12) / 26), fade = f > 42 ? (f - 42) / 6 : 0;
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const s = fade + (grow - fade) * i / 30;
      pts.push([28 + s * 98, 136 + Math.sin(s * 14) * 4]);
    }
    if (grow > fade) {
      line(pts, tone(0.2), 7, 1.8);
      line(pts.map(p => [p[0], p[1] - 1.5]), W, 1.5);
      const e = pts[30];
      ell(e[0], e[1], 4.5, 4.5, ball(e[0], e[1], 5, 5, 0, 0.6), 1.5);
    }
    if (f < 14) {
      const y = f < 8 ? 122 + f * 0.3 : 124 + (f - 8) * (f - 8) * 0.4;
      const r = f < 8 ? 1.5 + f * 0.5 : 5.5;
      const x = 27;
      poly([[x, y - r * 1.9], [x - r * 0.85, y - r * 0.3], [x + r * 0.85, y - r * 0.3]], tone(0.2), 1.5);
      ell(x, y, r, r, ball(x, y, r, r, 0, 0.7), 1.5);
      ell(x - r * 0.35, y - r * 0.25, 1, 1.3, W, 0);
    }
    twinkle(f, 16, 98, 40, 8, P);
    twinkle(f, 34, 134, 46, 6, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return watercolor_masking_pen_mono;
},
function(){
const revolving_lazy_susan_table_mono = (() => {
  // 中央に回転ガラス盤が乗る丸円卓　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - s * ax, ey = y - y0 - s * ay, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w + 0.2 ? paint(t, x, y) : 0;
    }, lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  // 縦向き円柱（x0→x1 の間で陰影）
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return dith(x, y, lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.7 - 0.12));
    };
  }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay;
    return (x, y) => dith(x, y, d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L));
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  const wood = (d) => (x, y) => {
    const s = Math.sin(y * 0.9 + Math.sin(x * 0.08) * 4 + Math.sin(x * 0.031 + y * 0.11) * 3);
    return dith(x, y, clamp(d + (s > 0.75 ? 0.3 : 0)));
  };
  function pot(x, y) {
    cap(x + 8, y - 8, x + 15, y - 14, 2.5, 1.5, W, 1.5);
    line([[x - 8, y - 11], [x - 14, y - 9], [x - 13, y - 3], [x - 8, y - 2]], W, 2, 1.5);
    ell(x, y - 7, 10, 8, ball(x, y - 7, 10, 8, 0, 0.75), 1.8);
    ell(x, y - 15, 5, 2, W, 1.5);
    ell(x, y - 18, 2, 2, K, 0);
    line([[x - 7, y - 6], [x, y - 4], [x + 7, y - 6]], K, 1);
  }
  function fruit(x, y) {
    ell(x, y - 1, 13, 5, W, 1.8);
    ell(x, y - 1, 8, 2.5, tone(0.3), 0);
    ell(x - 5, y - 5, 5, 5, ball(x - 5, y - 5, 5, 5, 0.1, 0.95), 1.5);
    ell(x + 5, y - 5, 5, 5, ball(x + 5, y - 5, 5, 5, 0, 0.6), 1.5);
    ell(x, y - 8, 5, 5, ball(x, y - 8, 5, 5, 0.2, 1), 1.5);
    dot(x - 2, y - 10, W);
  }
  function cup(x, y) {
    ell(x, y, 10, 3.5, W, 1.5);
    line([[x + 5, y - 7], [x + 10, y - 6], [x + 6, y - 2]], K, 2);
    poly([[x - 7, y - 10], [x + 7, y - 10], [x + 4, y - 1], [x - 4, y - 1]], cyl(x - 7, x + 7, 0, 0.55), 1.6);
    ell(x, y - 10, 7, 2.5, tone(0.75), 1.2);
    line([[x - 6, y - 6], [x + 6, y - 6]], K, 1);
  }
  function scene(f, a) {
    bake("table", () => {
      // 脚
      cap(70, 92, 34, 134, 6, 4, wood(0.72)); cap(34, 134, 24, 138, 4, 4, wood(0.72));
      cap(86, 92, 122, 134, 6, 4, wood(0.85)); cap(122, 134, 132, 138, 4, 4, wood(0.85));
      cap(78, 92, 78, 130, 9, 7, cyl(69, 87, 0.45, 0.95));
      cap(78, 130, 78, 141, 5, 6, cyl(70, 86, 0.45, 0.95));
      ell(78, 108, 13, 5, cyl(65, 91, 0.4, 0.95));
      line([[74, 114], [74, 127]], W, 1.5);
      // 天板
      ell(78, 77, 66, 31, cyl(12, 144, 0.5, 1));
      ell(78, 68, 66, 31, wood(0.62));
      for (let t = 0.1; t < 3.05; t += 0.03) dot(78 + Math.cos(t) * 63, 77 + Math.sin(t) * 29, W);
      for (let t = 3.3; t < 6.1; t += 0.02) dot(78 + Math.cos(t) * 62, 68 + Math.sin(t) * 28, W);
      ell(78, 68, 56, 24, wood(0.78), 1);
      ell(78, 66, 49, 20, tone(0.5), 1.5);
    });
    ell(78, 62, 49, 20, grad(40, 46, 116, 80, 0, 0.32), 1.8);
    for (let t = 0; t < 6.29; t += 0.02) dot(78 + Math.cos(t) * 45, 62 + Math.sin(t) * 17.5, K);
    // ガラス面の光（盤と一緒に回る）
    for (const [o, r, len] of [[0, 38, 0.8], [0.25, 30, 0.45], [3.14, 39, 0.7], [3.4, 31, 0.35]]) {
      for (let t = 0; t < len; t += 0.02) {
        const x = 78 + Math.cos(a + o + t) * r, y = 62 + Math.sin(a + o + t) * r * 0.39;
        dot(x, y, W); dot(x, y + 1, W); dot(x, y + 2, K);
      }
    }
    const items = [[pot, 0], [fruit, Math.PI * 2 / 3], [cup, Math.PI * 4 / 3]].map(([fn, o]) =>
      [fn, Math.round(78 + Math.cos(a + o) * 30), Math.round(64 + Math.sin(a + o) * 11)]);
    items.sort((p, q) => p[2] - q[2]);
    for (const [fn, x, y] of items) fn(x, y);
    twinkle(f, 4, 118, 60, 7, P);
    twinkle(f, 28, 42, 64, 6, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return revolving_lazy_susan_table_mono;
},
function(){
const fiber_optic_splicer_mono = (() => {
  // 蒼い放電で光線を繋ぐ光融着機　1-bit 12fps・24コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - s * ax, ey = y - y0 - s * ay, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w + 0.2 ? paint(t, x, y) : 0;
    }, lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay;
    return (x, y) => dith(x, y, d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L));
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 24;
  function scene(f, a) {
    bake("case", () => {
      // 蓋と画面
      poly([[30, 16], [126, 16], [132, 22], [130, 70], [26, 70], [24, 22]], tone(0.12));
      poly([[34, 21], [122, 21], [124, 65], [32, 65]], tone(0.92), 1.5);
      poly([[40, 26], [116, 26], [118, 60], [38, 60]], K, 0);
      line([[41, 27], [115, 27], [117, 59], [39, 59], [41, 27]], W, 1);
      for (const x of [28, 128]) for (let y = 24; y < 60; y += 9) line([[x - 2, y], [x + 2, y + 3]], K, 2);
      cap(44, 71, 56, 71, 4, 4, tone(0.7)); cap(100, 71, 112, 71, 4, 4, tone(0.7));
      // 本体
      poly([[18, 76], [138, 76], [146, 106], [10, 106]], tone(0.08));
      poly([[10, 106], [146, 106], [142, 138], [14, 138]], grad(0, 106, 0, 138, 0.05, 0.35));
      for (const x of [10, 130]) poly([[x + 2, 106], [x + 16, 106], [x + 16, 138], [x + 4, 138]], (px, py) => ((px + py) % 10 < 5 ? K : W), 1.5);
      poly([[26, 80], [130, 80], [134, 102], [22, 102]], tone(0.85), 1.5);
      // ホルダー
      for (const x of [30, 100]) {
        poly([[x, 82], [x + 26, 82], [x + 26, 99], [x, 99]], grad(x, 82, x + 26, 99, 0, 0.55), 2);
        for (let i = 5; i < 24; i += 5) line([[x + i, 84], [x + i, 87]], K, 1.5);
        ell(x + 13, 95, 3, 3, ball(x + 13, 95, 3, 3, 0, 1), 1);
      }
      for (const y of [79, 101]) poly([[72, y - 3], [84, y - 3], [80, y + (y < 90 ? 5 : 3)], [76, y + (y < 90 ? 5 : 3)]], tone(0.2), 1.5);
      // 操作部
      for (let i = 0; i < 4; i++) ell(38 + i * 15, 119, 6, 5.5, ball(38 + i * 15, 119, 6, 6, 0.4, 1), 2);
      for (let i = 0; i < 4; i++) dot(36 + i * 15, 116, W);
      ell(110, 119, 8, 7, ball(110, 119, 8, 7, 0.1, 0.85), 2);
      line([[106, 119], [114, 119]], K, 2);
      line([[30, 130], [122, 130]], K, 2);
    });
    const flash = f % 24 >= 10 && f % 24 < 18;
    const push = Math.round(clamp(f / 9) * 3 * (f < 20 ? 1 : 0));
    // 画面の拡大映像
    for (const s of [-1, 1]) {
      const x0 = 78 + s * 36, x1 = 78 + s * (f < 18 ? 8 - push * 2 : 2);
      line([[x0, 43], [x1, 43]], W, 7);
      line([[x0, 43], [x1, 43]], K, 1);
    }
    if (flash) spark(78, 43, f % 2 ? 9 : 6);
    for (let i = 0; i < 9; i++) if (i <= f / 2.6) line([[46 + i * 8, 54], [50 + i * 8, 54]], W, 2);
    line([[44, 33], [56, 33]], W, 1); line([[100, 33], [110, 33]], W, 1);
    // 光ファイバーと被覆
    for (const s of [-1, 1]) {
      line([[78 + s * 62, 96], [78 + s * 56, 90], [78 + s * 40, 90]], tone(0.45), 3, 1.5);
      line([[78 + s * 40, 90], [78 + s * (5 - push), 90]], W, 2, 1.3);
    }
    if (flash) {
      const r = [5, 9, 13, 11, 14, 10, 7, 4][f % 24 - 10];
      for (let i = 0; i < 8; i++) {
        const t = i * Math.PI / 4 + (f % 2) * 0.39, L = r + (i % 2 ? 2 : 7);
        const mx = 78 + Math.cos(t + 0.25) * L * 0.5, my = 90 + Math.sin(t + 0.25) * L * 0.5;
        line([[78, 90], [mx, my], [78 + Math.cos(t) * L, 90 + Math.sin(t) * L]], W, 1.5, 1.3);
      }
      ell(78, 90, r * 0.45, r * 0.45, W, 1.5);
    } else {
      ell(78, 90, 1.5, 1.5, W, 1);
    }
    // 状態ランプ
    ell(128, 119, 3, 3, f % 12 < 6 ? W : K, 1.5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fiber_optic_splicer_mono;
},
function(){
const tactile_bronze_city_map_mono = (() => {
  // 街並みが青銅で浮き立つ触れる立体地図　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  // 縦向き円柱（x0→x1 の間で陰影）
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return dith(x, y, lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.7 - 0.12));
    };
  }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay;
    return (x, y) => dith(x, y, d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  const bronze = (x, y) => (hash(x, y) > 0.93 ? W : dith(x, y, 0.5 + (x + y - 150) / 400));
  function house(x, y, w, h, d) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone(0.18), 1.6);
    poly([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], tone(0.92), 1.2);
    poly([[x - 1, y], [x + w / 2, y - 7], [x + w / 2 + d, y - d - 7], [x + w + d, y - d], [x + w, y]], grad(x, y - 12, x + w + d, y, 0, 0.45), 1.5);
    line([[x + w / 2, y - 7], [x + w, y]], K, 1);
    for (let i = 3; i < w - 2; i += 5) line([[x + i, y + 3], [x + i, y + h - 2]], K, 2);
  }
  const roofs = [[50, 40], [99, 45], [40, 60], [110, 68], [33, 82], [62, 90], [106, 93]];
  function scene(f) {
    bake("map", () => {
      // 石の台座
      poly([[60, 108], [96, 108], [92, 136], [64, 136]], cyl(60, 96, 0.05, 0.65));
      poly([[44, 134], [112, 134], [116, 143], [40, 143]], grad(0, 134, 0, 143, 0.1, 0.55));
      for (let i = 0; i < 40; i++) dot(64 + hash(i, 3) * 26, 112 + hash(i, 7) * 22, K);
      // 傾いた案内盤
      poly([[30, 20], [126, 20], [146, 106], [10, 106]], (x, y) => (hash(x, y) > 0.88 ? K : dith(x, y, 0.08)), 2.5);
      poly([[10, 106], [146, 106], [144, 115], [12, 115]], tone(0.5), 2);
      for (let x = 18; x < 144; x += 14) line([[x, 108], [x + 6, 113]], W, 1);
      poly([[36, 26], [120, 26], [137, 100], [19, 100]], bronze, 2);
      // 川と道
      const river = [[96, 27], [86, 40], [88, 52], [74, 62], [72, 74], [86, 84], [84, 99]];
      line(river, K, 11);
      line(river, tone(0.12), 7);
      line([[30, 70], [66, 71]], W, 1.5); line([[82, 70], [126, 58]], W, 1.5);
      line([[48, 46], [54, 98]], W, 1.5); line([[104, 74], [130, 82]], W, 1.5);
      // 橋
      line([[66, 71], [82, 70]], K, 8); line([[66, 71], [82, 70]], W, 4);
      house(42, 40, 12, 9, 5); house(104, 46, 9, 8, 4);
      house(31, 61, 13, 10, 5); house(114, 70, 9, 8, 4);
      // 時計塔
      poly([[57, 34], [68, 34], [68, 64], [57, 64]], tone(0.2), 1.8);
      poly([[68, 34], [73, 30], [73, 59], [68, 64]], tone(0.9), 1.5);
      poly([[56, 34], [63, 13], [73, 30], [69, 34]], grad(56, 13, 73, 34, 0.1, 0.8), 1.8);
      ell(62.5, 41, 3.5, 3.5, W, 1.5); line([[62, 41], [62, 39]], K, 1); line([[62, 41], [64, 41]], K, 1);
      line([[60, 50], [60, 58]], K, 2); line([[65, 50], [65, 58]], K, 2);
      house(25, 83, 14, 10, 5); house(56, 88, 11, 8, 4); house(98, 90, 15, 8, 5); house(94, 73, 10, 9, 4);
      for (const [x, y] of [[50, 78], [44, 90], [108, 42], [118, 90], [78, 34], [40, 74]]) {
        ell(x, y, 3.5, 3.5, ball(x, y, 4, 4, 0.2, 1), 1.5);
      }
    });
    // 斜光が屋根を順に照らす
    for (let i = 0; i < roofs.length; i++) twinkle(f, i * 6, roofs[i][0] - 2, roofs[i][1] - 6, 8, P);
    const sx = -30 + f * 4.2;
    for (let y = 28; y < 100; y++) {
      const x = Math.round(sx + (100 - y) * 0.5);
      const half = 17 * (y - 26) / 74;
      for (let k = 0; k < 3; k++) if (x + k > 36 - half && x + k < 120 + half && (x + k + y) % 2 === 0) dot(x + k, y, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tactile_bronze_city_map_mono;
},
function(){
const photoelectric_zinc_spark_mono = (() => {
  // 紫光で電子が飛び出す光電効果実験　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  function grad(x0, y0, x1, y1, d0, d1) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay;
    return (x, y) => dith(x, y, d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / L));
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  function scene(f, a) {
    bake("plate", () => {
      // 木の台
      poly([[24, 118], [130, 118], [126, 139], [30, 139]], (x, y) => dith(x, y, Math.sin(y * 1.2 + x * 0.06) > 0.6 ? 0.85 : 0.5));
      poly([[34, 112], [122, 112], [130, 118], [24, 118]], tone(0.25), 1.8);
      // 亜鉛板
      poly([[18, 92], [96, 76], [140, 96], [66, 114]], grad(30, 112, 130, 78, 0.42, 0));
      poly([[18, 92], [66, 114], [66, 122], [18, 100]], tone(0.75));
      poly([[66, 114], [140, 96], [140, 104], [66, 122]], tone(0.5));
      line([[20, 93], [66, 113], [137, 96]], W, 1.5);
      for (let i = 0; i < 5; i++) line([[44 + i * 17, 98 - i * 2], [56 + i * 17, 95 - i * 2]], W, 1);
    });
    // 紫の光束（照射口から広がる光と、流れ下る光の波）
    poly([[37, 40], [49, 29], [93, 93], [66, 100]], (x, y) => {
      const d = x * 0.55 + y * 0.83;
      const w = (((d - f * 1.5) % 12) + 12) % 12;
      return w < 3 ? dith(x, y, 0.5) : (x % 4 === 0 && y % 4 === 0) ? K : W;
    }, 0);
    for (let q = 0; q < 1; q += 0.09) {
      const s = q + (f % 8) / 8 * 0.09;
      if (s > 0.97) continue;
      for (const [x0, y0, x1, y1] of [[37, 40, 66, 100], [49, 29, 93, 93]]) dot(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, K), dot(x0 + (x1 - x0) * s + 1, y0 + (y1 - y0) * s + 1, K);
    }
    line([[45, 37], [77, 91]], W, 3);
    // 光源ランプ
    poly([[12, 27], [28, 11], [52, 26], [34, 45]], (x, y) => dith(x, y, clamp(0.5 + ((y - x * 0.75) - 4) * 0.04)), 2.8);
    line([[18, 20], [42, 36]], W, 2);
    for (const k of [0, 6]) line([[22 + k, 13 + k * 0.6], [14 + k, 23 + k * 0.6]], W, 1.5);
    ell(43, 35, 5.5, 14, tone(0.15), 2.5, -0.9);
    ell(43, 35, 2, 8, W, 1, -0.9);
    // 着弾点
    const pulse = 9 + Math.sin(a * 4) * 3;
    ell(79, 95, pulse * 1.3, pulse * 0.45, W, 1.5, -0.2);
    for (let i = 0; i < 7; i++) {
      const t = -0.3 - i * 0.42;
      line([[79 + Math.cos(t) * (pulse + 4), 94 + Math.sin(t) * (pulse * 0.5 + 3)], [79 + Math.cos(t) * (pulse + 9), 94 + Math.sin(t) * (pulse * 0.5 + 7)]], K, 2);
    }
    // 飛び出す電子
    const es = [[30, 76, 0], [58, 58, 12], [44, 92, 24], [16, 66, 36], [62, 30, 6], [40, 48, 30]];
    for (const [dx, h, lag] of es) {
      const s = ((f + lag) % 48) / 48;
      const x = 82 + dx * s * 1.02, y = 90 - 4 * h * s * (1 - s * 0.62);
      for (let k = 1; k <= 3; k++) {
        const q = s - k * 0.045;
        if (q > 0) ell(82 + dx * q * 1.02, 90 - 4 * h * q * (1 - q * 0.62), 2.6 - k * 0.6, 2.6 - k * 0.6, K, 0);
      }
      const r = s < 0.1 ? 3 + s * 25 : 5.5;
      ell(x, y, r, r, ball(x, y, r, r, 0.15, 0.95), 1.8);
      line([[x - 2, y], [x + 2, y]], W, 1.5);
      dot(x - 2, y - 3, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photoelectric_zinc_spark_mono;
},
function(){
const coral_microatoll_ring_mono = (() => {
  // ドーナツ状に育つ浅瀬の環状サンゴ床　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  function scene(f, a) {
    bake("reef", () => {
      // 側面の珊瑚塊
      ell(78, 92, 68, 40, tone(0.75), 2);
      for (let i = 0; i <= 20; i++) {
        const t = -0.15 + i / 20 * 3.44;
        const x = 78 + Math.cos(t) * 61, y = 90 + Math.sin(t) * 35;
        ell(x, y, 8, 11, ball(x, y - 2, 8, 12, i % 2 ? 0.02 : 0.3, 1), 1.8);
        for (let k = 0; k < 4; k++) dot(x - 3 + (k % 2) * 4, y - 3 + k * 2.4, i % 2 ? K : W);
      }
      ell(78, 76, 64, 39, tone(0.2), 2);
      // 上面の丸いこぶ
      for (let i = 0; i < 26; i++) {
        const t = i / 26 * Math.PI * 2;
        const x = 78 + Math.cos(t) * 52, y = 75 + Math.sin(t) * 30;
        ell(x, y, 8.5, 7, ball(x, y, 8.5, 7, 0, i % 3 ? 0.55 : 0.85), 1.6);
        if (i % 2) { dot(x, y, K); dot(x + 2, y + 2, K); dot(x - 3, y + 1, K); dot(x + 1, y - 3, K); }
        else line([[x - 3, y + 1], [x, y - 2], [x + 3, y + 1]], K, 1);
      }
      ell(78, 74, 42, 22, tone(0.9), 2);
    });
    ell(78, 76, 39, 19, (x, y) => {
      const d = Math.hypot((x - 78) / 39, (y - 76) / 19);
      const w = Math.sin(x * 0.28 + Math.sin(y * 0.5 + a) * 2 - a);
      if (w > 0.92 && d < 0.85 && y % 4 === 0) return W;
      return dith(x, y, 0.18 + d * d * 0.35);
    }, 1);
    // 内側へ寄せる白波
    for (let k = 0; k < 2; k++) {
      const s = ((f + k * 24) % 48) / 48, rx = 37 - s * 22, ry = 17.5 - s * 11;
      for (let t = 0; t < 6.28; t += 0.03) {
        if (Math.sin(t * 7 + k * 2) < -0.2 + s) continue;
        const x = 78 + Math.cos(t) * rx, y = 76 + Math.sin(t) * ry + Math.sin(t * 11) * 1.2;
        dot(x, y - 1, W); dot(x, y, W); dot(x, y + 1, K);
      }
    }
    // 小魚
    const fx = Math.round(78 + Math.cos(a) * 17), fy = Math.round(76 + Math.sin(a) * 6);
    const d = Math.sin(a) > 0 ? -1 : 1;
    poly([[fx - d * 6, fy], [fx - d * 12, fy - 5 + (f % 8 < 4 ? 1 : 0)], [fx - d * 12, fy + 5 - (f % 8 < 4 ? 1 : 0)]], W, 1.5);
    ell(fx, fy, 8, 4.5, W, 1.8);
    line([[fx - d, fy - 3], [fx - d, fy + 3]], K, 2);
    dot(fx + d * 4, fy - 1, K); dot(fx + d * 4, fy, K);
    // 枝珊瑚
    for (const [x, y, s] of [[30, 56, -1], [124, 54, 1], [108, 108, 1]]) {
      const sw = Math.round(Math.sin(a + x) * 1.5);
      line([[x, y], [x + s * 2 + sw, y - 14]], W, 4, 1.8);
      line([[x, y - 5], [x - s * 7 + sw, y - 11]], W, 3, 1.6);
      line([[x + s, y - 8], [x + s * 9 + sw, y - 15]], W, 3, 1.6);
    }
    twinkle(f, 8, 46, 44, 7, P);
    twinkle(f, 32, 126, 88, 7, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_microatoll_ring_mono;
},
function(){
const bg_moss_overgrown_greenhouse_mono = (() => {
  // 蔦と青い小花が鉄骨を覆う光差す廃温室　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  function leaf(x, y, s, t, dark) {
    const c = Math.cos(t), n = Math.sin(t), p = (u, v) => [x + (c * u - n * v) * s, y + (n * u + c * v) * s];
    poly([p(-1, 0), p(-0.45, -0.65), p(0.35, -0.55), p(1.25, 0), p(0.35, 0.55), p(-0.45, 0.65)], dark ? tone(0.82) : tone(0.14), 1.6);
    line([p(-0.8, 0), p(0.7, 0)], dark ? W : K, 1);
  }
  function flower(x, y, r) {
    for (let i = 0; i < 5; i++) {
      const t = i * 1.2566 - 1.57;
      ell(x + Math.cos(t) * r, y + Math.sin(t) * r, r * 0.75, r * 0.75, W, 1.3);
    }
    ell(x, y, r * 0.55, r * 0.55, K, 0);
    dot(x, y, W);
  }
  const arch = (r, base) => {
    const p = [[78 - r, base]];
    for (let i = 0; i <= 20; i++) p.push([78 - Math.cos(i / 20 * Math.PI) * r, 74 - Math.sin(i / 20 * Math.PI) * r]);
    p.push([78 + r, base]);
    return p;
  };
  function scene(f, a) {
    bake("house", () => {
      poly(arch(61, 133), W, 3);
      // ガラス越しの暗がりと奥の茂み
      poly(arch(55, 126), (x, y) => {
        const ray = ((x * 0.8 - y * 0.5 + 200) % 34 + 34) % 34;
        const bush = y > 100 + Math.sin(x * 0.19) * 7 + Math.sin(x * 0.47) * 3;
        if (bush) return dith(x, y, hash(x >> 1, y >> 1) > 0.6 ? 0.55 : 0.82);
        return dith(x, y, ray < 11 ? 0.06 : 0.3 + (y - 20) / 500);
      }, 1.5);
      // 鉄骨
      line(arch(59, 130), W, 4, 1.2);
      for (const x of [50, 78, 106]) line([[x, x === 78 ? 12 : 20], [x, 128]], W, 3, 1.2);
      for (const y of [48, 76, 102]) line([[20, y], [136, y]], W, 3, 1.2);
      line([[50, 20], [78, 48], [106, 20]], W, 2, 1);
      // ガラスの割れ目
      line([[86, 54], [93, 62], [90, 69], [99, 73]], K, 1); line([[93, 62], [101, 60]], K, 1);
      line([[57, 82], [63, 90], [58, 99]], K, 1); line([[63, 90], [72, 92]], K, 1);
      poly([[82, 30], [96, 36], [88, 42]], K, 0); line([[84, 31], [95, 36]], W, 1);
      // 床
      poly([[13, 130], [143, 130], [139, 140], [17, 140]], tone(0.22), 2);
      for (let x = 20; x < 140; x += 18) line([[x, 132], [x - 3, 139]], K, 1);
      line([[15, 136], [141, 136]], K, 1);
      // 蔦
      const vines = [
        [[18, 128], [22, 104], [15, 86], [20, 62], [30, 40], [46, 22], [66, 17]],
        [[138, 128], [134, 108], [142, 90], [136, 66], [124, 44], [112, 30]],
        [[22, 66], [36, 72], [42, 90]], [[126, 46], [112, 52], [108, 68]]
      ];
      for (const v of vines) for (const p of v) p[0] = 78 + (p[0] - 78) * 0.91;
      for (const v of vines) line(v, K, 2.5);
      let n = 0;
      for (const v of vines) {
        for (let i = 1; i < v.length; i++) {
          for (let s = 0; s < 1; s += 0.34) {
            const x = v[i - 1][0] + (v[i][0] - v[i - 1][0]) * s, y = v[i - 1][1] + (v[i][1] - v[i - 1][1]) * s;
            const side = n % 2 ? 1 : -1;
            leaf(x + side * 5, y + (hash(n, 4) - 0.5) * 6, 5 + hash(n, 9) * 2.5, hash(n, 2) * 6.28, n % 3 === 0);
            n++;
          }
        }
      }
      for (let i = 0; i < 9; i++) leaf(24 + i * 13.5, 128 + hash(i, 1) * 5, 7, -1.6 + (hash(i, 5) - 0.5) * 2, i % 2);
      for (const [x, y, r] of [[22, 100, 4], [24, 50, 4.5], [46, 24, 4], [132, 74, 4.5], [128, 112, 4], [40, 88, 3.5], [110, 66, 3.5], [56, 128, 4], [104, 126, 3.5]]) flower(78 + (x - 78) * 0.91, y, r);
    });
    // 舞い降りる花びらと光の粒
    for (let i = 0; i < 6; i++) {
      const s = ((f + i * 8) % 48) / 48;
      const x = 38 + i * 16 + Math.sin(s * 6.28 + i) * 6, y = 30 + s * 90;
      ell(x, y, 3.5, 2, W, 1.5, Math.sin(a * 2 + i));
    }
    for (let i = 0; i < 5; i++) twinkle(f, i * 10, [64, 94, 36, 116, 72][i], [36, 90, 62, 100, 64][i], 6, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_moss_overgrown_greenhouse_mono;
},
function(){
const printmaker_ink_brayer_mono = (() => {
  // 版木へインクを転がす赤いゴムローラー　1-bit 12fps・24コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - s * ax, ey = y - y0 - s * ay, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w + 0.2 ? paint(t, x, y) : 0;
    }, lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r, P) {
    const t = (f - at + P) % P;
    if (t < 10) spark(x, y, r * [0.4, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.5, 0.4][t]);
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 24;
  function scene(f, a) {
    const dx = Math.round(Math.sin(a) * 6), dy = Math.round(-Math.sin(a) * 1.5);
    bake("block", () => {
      // 版木
      poly([[22, 110], [134, 110], [146, 128], [10, 128]], tone(0.3), 2);
      poly([[10, 128], [146, 128], [144, 143], [12, 143]], (x, y) => dith(x, y, Math.sin(y * 1.4 + Math.sin(x * 0.07) * 3) > 0.5 ? 0.9 : 0.55), 2);
      poly([[34, 113], [122, 113], [130, 125], [26, 125]], tone(0.95), 1);
      for (let i = 0; i < 9; i++) line([[38 + i * 10, 115 + (i % 3)], [34 + i * 10, 122]], W, 1.5);
      line([[13, 130], [143, 130]], W, 1);
    });
    // インクの帯
    for (let i = 0; i < 24; i++) dot(40 + i * 3.6 + (i % 3), 118 + (i * 5) % 6, W);
    const x0 = 34 + dx, x1 = 112 + dx, cy = 91 + dy;
    // ローラー本体
    const roller = (x, y) => {
      const v = (y - cy) / 25;
      const ang = Math.asin(clamp((v + 1) / 2) * 2 - 1);
      const band = ((ang * 5 - dx * 0.55 - a * 3) % 6.283 + 6.283) % 6.283;
      let d = 0.42 + Math.abs(v + 0.25) * 0.55;
      if (v > 0.6) d = 0.95;
      if (band < 0.9) d -= 0.28;
      return dith(x, y, clamp(d));
    };
    poly([[x0, cy - 25], [x1, cy - 25], [x1, cy + 25], [x0, cy + 25]], roller, 0);
    ell(x0, cy, 9, 25, roller, 0);
    line([[x0, cy - 26], [x1, cy - 26]], K, 2.5); line([[x0, cy + 26], [x1, cy + 26]], K, 2.5);
    for (let t = 1.57; t < 4.72; t += 0.04) line([[x0 + Math.cos(t) * 10, cy + Math.sin(t) * 26], [x0 + Math.cos(t + 0.05) * 10, cy + Math.sin(t + 0.05) * 26]], K, 2.5);
    line([[x0 + 4, cy - 17], [x1 - 6, cy - 17]], W, 4);
    line([[x0 + 2, cy - 9], [x0 + 30, cy - 9]], W, 1.5);
    // 端面
    ell(x1, cy, 10, 25, tone(0.8), 2.5);
    ell(x1, cy, 6, 16, tone(0.35), 1);
    ell(x1, cy, 3.5, 7, W, 1.5);
    for (let k = 0; k < 3; k++) {
      const t = a * 2 + k * 2.094;
      line([[x1, cy], [x1 + Math.cos(t) * 5, cy + Math.sin(t) * 14]], K, 1.5);
    }
    // コの字金具
    const fork = [[x1 + 2, cy], [x1 + 20, cy - 3], [x1 + 18, cy - 36], [80 + dx, cy - 40], [92 + dx, cy - 52]];
    line(fork, W, 5, 2);
    line(fork.map(p => [p[0] + 1, p[1] + 1]), tone(0.4), 2);
    ell(x1 + 1, cy, 3.5, 4, ball(x1, cy, 4, 4, 0, 0.8), 1.8);
    // 柄
    cap(90 + dx, cy - 50, 101 + dx, cy - 56, 5, 6, W, 2);
    line([[93 + dx, cy - 57], [97 + dx, cy - 47]], K, 2);
    cap(103 + dx, cy - 58, 130 + dx, cy - 74, 9, 8, (x, y) => dith(x, y, ((x - dx) * 0.51 + (y - cy) * 0.86) < 3 ? 0.55 : 0.95), 2.5);
    line([[104 + dx, cy - 63], [128 + dx, cy - 77]], W, 2);
    ell(127 + dx, cy - 72, 2.5, 2.5, W, 1);
    twinkle(f, 3, x0 + 12, cy - 18, 8, P);
    twinkle(f, 15, x1 - 10, cy - 16, 6, P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return printmaker_ink_brayer_mono;
},
function(){
const char_canal_lock_keeper_mono = (() => {
  // 水門の歯車ハンドルを回す運河の水門守　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N * N);
  let g = new Uint8Array(N * N); // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y, d) => ((BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d ? K : W);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.4) o.push(a, b);
    return (discs[r] = o);
  }
  // 面の外周に黒い輪郭を付けてから塗りを書き込む
  function commit(idx, val, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < r.length; k += 2) {
          const X = x + r[k], Y = y + r[k + 1];
          if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && !msk[Y * N + X]) g[Y * N + X] = K;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, fn, lw) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function ell(cx, cy, rx, ry, t, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1 ? paint(t, x, y) : 0;
    }, lw);
  }
  function poly(p, t, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(2, Math.floor(b)); y <= Math.min(N - 3, Math.ceil(d)); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k])); x <= Math.min(N - 3, Math.ceil(xs[k + 1]) - 1); x++) {
          const v = paint(t, x, y);
          if (!v) continue;
          const i = y * N + x;
          idx.push(i); val.push(v); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw === undefined ? 2 : lw);
  }
  // 太さが r0→r1 に変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, t, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - s * ax, ey = y - y0 - s * ay, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w + 0.2 ? paint(t, x, y) : 0;
    }, lw);
  }
  // 折れ線（w=太さ、lw=黒ふち）
  function line(p, t, w, lw) {
    const h = (w || 1) / 2, idx = [], val = [];
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], ax = p[s][0] - x0, ay = p[s][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(N - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(N - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (msk[i]) continue;
          const q = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - q * ax, ey = y - y0 - q * ay;
          if (ex * ex + ey * ey > h * h + 0.1) continue;
          const c = paint(t, x, y);
          if (!c) continue;
          idx.push(i); val.push(c); msk[i] = 1;
        }
      }
    }
    commit(idx, val, lw || 0);
  }
  const tone = d => (x, y) => dith(x, y, d);
  // 左上光源の球面網点。lo=明部の黒密度 hi=影の黒密度
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.15);
      return dith(x, y, hi - (hi - lo) * l);
    };
  }
  // 縦向き円柱（x0→x1 の間で陰影）
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      return dith(x, y, lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.7 - 0.12));
    };
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 動かない部分は一度だけ描いて使い回す
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      L = store[key] = g;
      g = prev;
    }
    for (let i = 0; i < L.length; i++) if (L[i]) g[i] = L[i];
  }

  const P = 48;
  function scene(f, a) {
    const gx = 105, gy = 68;
    bake("lock", () => {
      // 石積み
      poly([[82, 112], [144, 112], [144, 140], [82, 140]], tone(0.25), 2.5);
      for (let y = 112; y < 140; y += 9) {
        line([[82, y], [144, y]], K, 1.5);
        for (let x = 88 + ((y / 9) % 2 ? 8 : 0); x < 144; x += 18) line([[x, y], [x, y + 9]], K, 1.5);
      }
      poly([[97, 76], [113, 76], [117, 112], [93, 112]], cyl(93, 117, 0.15, 0.85), 2);
      for (let y = 84; y < 110; y += 6) line([[99, y + 3], [111, y]], K, 1.5);
      poly([[88, 106], [122, 106], [122, 113], [88, 113]], tone(0.6), 2);
      // 脚と長靴
      cap(38, 98, 30, 128, 8, 6, tone(0.82));
      cap(52, 98, 60, 128, 8, 6, tone(0.9));
      line([[35, 104], [30, 122]], W, 1); line([[55, 104], [59, 122]], W, 1);
      for (const [x, d] of [[29, -1], [61, 1]]) {
        poly([[x - 7, 124], [x + 7, 124], [x + 7, 134], [x + 7 + (d > 0 ? 7 : 0), 137], [x + 9, 142], [x - 9, 142], [x - 7 - (d < 0 ? 7 : 0), 137], [x - 7, 134]], tone(0.95), 2);
        line([[x - 5, 127], [x + 5, 127]], W, 1.5); line([[x - 8, 139], [x + 8, 139]], W, 1);
      }
    });
    const lean = Math.round(Math.sin(a) * 2);
    // 胴（ボーダーシャツ）
    poly([[34 + lean, 56], [56 + lean, 56], [62 + lean, 68], [58, 100], [32, 100], [28 + lean, 68]],
      (x, y) => (y % 9 < 4 ? dith(x, y, 0.95) : dith(x, y, x > 52 ? 0.3 : 0)), 2.5);
    poly([[31, 96], [59, 96], [59, 102], [31, 102]], K, 1);
    ell(45, 99, 3, 2.5, W, 0);
    // 頭
    const hx = 46 + lean * 1.5, hy = 40;
    cap(hx, hy + 10, hx - 1, hy + 18, 6, 6, tone(0.2), 1.5);
    ell(hx, hy, 14, 15, ball(hx - 3, hy - 3, 20, 20, 0, 0.45), 2.5);
    poly([[hx - 14, hy + 3], [hx - 8, hy + 6], [hx + 2, hy + 8], [hx + 14, hy + 4], [hx + 12, hy + 14], [hx + 3, hy + 19], [hx - 9, hy + 14]], (x, y) => dith(x, y, (x + y) % 4 < 2 ? 0.95 : 0.55), 1.5);
    line([[hx + 2, hy + 9], [hx + 7, hy + 8], [hx + 12, hy + 10]], W, 1.5);
    ell(hx - 11, hy + 1, 3, 4, W, 1.2);
    if (f % 48 > 44) { line([[hx - 1, hy], [hx + 3, hy]], K, 1.5); line([[hx + 7, hy], [hx + 11, hy]], K, 1.5); }
    else { line([[hx + 1, hy - 1], [hx + 1, hy + 2]], K, 3); line([[hx + 9, hy - 1], [hx + 9, hy + 2]], K, 3); }
    ell(hx + 12, hy + 4, 3, 3, W, 1.2);
    // 帽子
    poly([[hx - 15, hy - 6], [hx - 17, hy - 20], [hx - 2, hy - 26], [hx + 15, hy - 20], [hx + 13, hy - 7]], tone(0.85), 2.5);
    poly([[hx - 15, hy - 11], [hx + 13, hy - 11], [hx + 13, hy - 5], [hx - 15, hy - 5]], K, 1);
    line([[hx + 3, hy - 6], [hx + 20, hy - 5]], K, 4);
    ell(hx + 4, hy - 16, 4, 4, W, 1.5); dot(hx + 4, hy - 16, K); line([[hx + 2, hy - 16], [hx + 6, hy - 16]], K, 1);
    // 歯車ハンドル
    for (let i = 0; i < 12; i++) {
      const t = a / 2 + i * Math.PI / 6;
      cap(gx + Math.cos(t) * 27, gy + Math.sin(t) * 27, gx + Math.cos(t) * 33, gy + Math.sin(t) * 33, 4, 3, tone(0.55), 1.8);
    }
    ell(gx, gy, 29, 29, (x, y) => {
      const d = Math.hypot(x - gx, y - gy);
      return d < 20 ? 0 : d < 22 ? K : dith(x, y, clamp(0.45 + (x - gx + y - gy) / 80));
    }, 2);
    for (let i = 0; i < 4; i++) {
      const t = a / 2 + i * Math.PI / 2;
      line([[gx, gy], [gx + Math.cos(t) * 23, gy + Math.sin(t) * 23]], W, 4, 1.8);
    }
    ell(gx, gy, 8, 8, ball(gx, gy, 8, 8, 0, 0.9), 2);
    ell(gx, gy, 2.5, 2.5, K, 0);
    // 腕と手（握りが円を描く）
    const h1 = [gx - 25 + Math.cos(a) * 5, gy - 9 + Math.sin(a) * 9];
    const h2 = [gx - 23 + Math.cos(a + 2.4) * 4, gy + 13 + Math.sin(a + 2.4) * 7];
    for (const [sx, sy, h] of [[52, 61, h1], [38, 70, h2]]) {
      const ex = (sx + h[0]) / 2 - 2, ey = (sy + h[1]) / 2 + 9;
      cap(sx + lean, sy, ex, ey, 6.5, 5, (x, y) => (y % 6 < 3 ? K : W), 2);
      cap(ex, ey, h[0], h[1], 4.5, 3.5, tone(0.15), 2);
      ell(h[0] + 1, h[1], 5, 5, W, 2);
      line([[h[0], h[1] - 2], [h[0] + 5, h[1] - 2]], K, 1); line([[h[0], h[1] + 1], [h[0] + 5, h[1] + 1]], K, 1);
    }
    // 水と飛沫
    const water = [];
    for (let x = 66; x <= 146; x += 8) water.push([x, 129 + Math.sin(x * 0.19 - a * 2) * 3]);
    water.push([146, 142], [66, 142]);
    poly(water, (x, y) => (Math.sin(x * 0.3 + y * 0.9 - a * 2) > 0.75 ? W : dith(x, y, 0.65)), 2);
    for (let i = 0; i < 9; i++) {
      const s = ((f + i * 11) % 24) / 24;
      const x = 76 + i * 7.5 + (i % 2 ? 6 : -6) * s, y = 130 - Math.sin(s * Math.PI) * (10 + (i % 3) * 5);
      if (s < 0.9) ell(x, y, 2.2 - s, 2.6 - s, W, 1.4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    scene(f, f / P * Math.PI * 2);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_canal_lock_keeper_mono;
}
]);
