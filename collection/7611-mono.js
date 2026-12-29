window.pixelBatch("7611-mono",[
function(){
const swiss_granary_stilt_barn_mono = (() => {
  // ネズミ返し付き穀物倉　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function box(x, y, w, h, r, tone, ln) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function lam(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx * 0.55 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.abs(s - 0.42) / 1.25);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function barn() {
    // 高床の柱と石盤
    for (const x of [34, 63, 93, 122]) {
      poly([[x - 6, 112], [x + 6, 112], [x + 9, 134], [x - 9, 134]], cyl(x, 0, x, 156, 9, 0.1, 0.8), 3);
      line([[x - 7, 123], [x + 6, 123]], "K", 1);
      ell(x, 108, 14, 6, lam(x - 4, 105, 18, 9, 0, 0.55), 3);
      line(arcPts(x, 107, 10, 3, 3.5, 5.6), "W", 1);
    }
    box(12, 135, 132, 7, 3, (x, y) => (hash(x, y >> 1) > 0.6 ? "K" : 0.3), 2);
    // 丸太壁
    box(26, 54, 104, 44, 1, (x, y) => {
      const k = mod(y - 54, 9);
      if (k === 0) return "K";
      if (k === 1) return "W";
      return clamp((k < 4 ? 0.35 : k < 7 ? 0.65 : 0.85) - (hash(x >> 2, y) > 0.9 ? 0.3 : 0));
    }, 3);
    for (const x of [26, 129]) for (let y = 58; y < 98; y += 9) {
      ell(x, y + 1, 4.5, 4.5, "W", 2);
      ell(x, y + 1, 1.5, 1.5, "K", 0);
    }
    box(22, 96, 112, 9, 2, (x, y) => (y < 99 ? 0.1 : 0.5), 3);
    box(66, 64, 24, 32, 2, "W", 2);
    box(69, 67, 18, 29, 1, (x, y) => (mod(x - 69, 6) === 0 ? "K" : 0.3), 1);
    line([[69, 73], [87, 73]], "K", 3); line([[69, 90], [87, 90]], "K", 3);
    ell(82, 82, 2, 2, "W", 1);
    for (const x of [40, 104]) {
      box(x, 68, 13, 13, 1, "K", 2);
      line([[x + 6, 69], [x + 6, 80]], "W", 1); line([[x + 1, 74], [x + 11, 74]], "W", 1);
    }
    // 板屋根
    poly([[78, 14], [144, 55], [138, 61], [78, 27], [18, 61], [12, 55]], 0.2, 3);
    poly([[78, 26], [126, 54], [30, 54]], (x, y) => (mod(x, 8) === 0 ? "K" : 0.45), 2);
    ell(78, 41, 8, 8, "W", 2);
    ell(78, 41, 5, 5, "K", 0);
    line([[78, 17], [141, 56]], "W", 2);
    line([[78, 17], [15, 56]], "W", 2);
    for (let i = 1; i < 7; i++) {
      const u = i / 7;
      line([[78 + u * 61, 16 + u * 39], [78 + u * 57, 24 + u * 36]], "K", 2);
      line([[78 - u * 61, 16 + u * 39], [78 - u * 57, 24 + u * 36]], "K", 2);
    }
    for (const [x, y] of [[50, 30], [108, 31], [128, 44]]) ell(x, y, 8, 5, lam(x - 3, y - 2, 10, 7, 0.1, 0.8), 2);
  }
  function art(t) {
    bake("barn", barn);
    for (const [x, k] of [[24, 0], [132, 2]]) {
      const s = Math.round(Math.sin(t / 48 * TAU * 2 + k) * 3);
      line([[x, 59], [x + s, 78]], "K", 2);
      for (const [dx, dy] of [[-6, 74], [1, 70], [7, 75]]) {
        ell(x + s + dx, dy, 4, 4, "W", 2);
        dot(x + s + dx, dy, "K"); dot(x + s + dx + 1, dy, "K");
      }
      poly([[x + s - 8, 78], [x + s + 8, 78], [x + s + 5, 89], [x + s - 5, 89]], (X, Y) => (Y < 81 ? "W" : 0.6), 2);
    }
    twinkle(t, 6, 41, 22, 5);
    twinkle(t, 30, 110, 104, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return swiss_granary_stilt_barn_mono;
},
function(){
const nautilus_shell_buckler_mono = (() => {
  // オウムガイの盾　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function lam(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function beads(list) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        for (const o of disc(pass ? r : r + 1.5)) pix(Math.round(x) + o[0], Math.round(y) + o[1], pass ? 2 : 1);
      }
    }
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const CX = 78, CY = 78, SX = 87, SY = 84, K = 0.19;
  const spiral = a => {
    const th = a * TAU, r = 3 * Math.exp(K * th);
    return [SX + Math.cos(th - 0.6) * r, SY + Math.sin(th - 0.6) * r];
  };
  function shield() {
    ell(CX, CY, 65, 65, lam(CX - 8, CY - 10, 76, 76, 0, 0.8), 3);
    ell(CX, CY, 56, 56, "K", 0);
    ell(CX, CY, 53, 53, (x, y) => {
      const dx = x - SX, dy = y - SY, r = Math.hypot(dx, dy);
      const th = mod(Math.atan2(dy, dx) + 0.6, TAU);
      const turn = (Math.log(Math.max(1, r) / 3) / K - th) / TAU;
      const f = mod(turn, 1), idx = Math.floor(turn);
      const whole = idx + th / TAU;
      if (f < 0.07 || f > 0.96) return "K";
      if (f < 0.16) return "W";
      const bow = whole * 19 + f * 3.2 + Math.sin(f * 6) * 0.7;
      const stripe = mod(bow, 2.2) < 0.85 && f > 0.34;
      const rim = clamp((Math.hypot(x - 66, y - 62) - 34) / 55);
      if (stripe) return clamp(0.55 + rim * 0.4 - (f > 0.85 ? 0.2 : 0));
      return rim * 0.6;
    }, 0);
    ell(SX, SY, 3.5, 3.5, "K", 0);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + 0.13, x = CX + Math.cos(a) * 60, y = CY + Math.sin(a) * 60;
      ell(x, y, 3, 3, "W", 2);
      dot(x + 1, y + 1, "K");
    }
    line(arcPts(CX, CY, 64, 64, 3.3, 4.5), "W", 2);
    line(arcPts(CX, CY, 56, 56, 0.3, 1.6), "W", 1);
  }
  function art(t) {
    bake("shield", shield);
    // 螺旋の溝を内から外へ走る真珠色の光
    const head = 0.35 + t / 48 * 2.5;
    const trail = [];
    for (let i = 0; i < 26; i++) {
      const a = head - i * 0.012;
      if (a < 0.2) break;
      const p = spiral(a);
      if (Math.hypot(p[0] - CX, p[1] - CY) > 51) continue;
      trail.push([p[0], p[1], i < 6 ? 2.5 : i < 15 ? 1.5 : 0.8]);
    }
    beads(trail);
    const p = spiral(head);
    if (Math.hypot(p[0] - CX, p[1] - CY) <= 52) spark(p[0], p[1], 3 + 6 * Math.sin(t / 48 * Math.PI));
    const a = t / 48 * TAU - 2.4;
    twinkle(t, 0, CX + Math.cos(-2.4) * 60, CY + Math.sin(-2.4) * 60, 8);
    twinkle(t, 24, CX + Math.cos(0.7) * 60, CY + Math.sin(0.7) * 60, 7);
    line(arcPts(CX, CY, 60, 60, a, a + 0.22), "W", 3);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nautilus_shell_buckler_mono;
},
function(){
const blue_quandong_fruit_mono = (() => {
  // 青い木の実の枝　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function lam(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function leaf(bx, by, ex, ey, w, bend, d) {
    const dx = ex - bx, dy = ey - by, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    const mid = u => [bx + dx * u + nx * Math.sin(u * Math.PI) * bend, by + dy * u + ny * Math.sin(u * Math.PI) * bend];
    const L = [], R = [], M = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, m = mid(u), h = Math.sin(Math.pow(u, 0.8) * Math.PI) * w;
      L.push([m[0] + nx * h, m[1] + ny * h]); R.push([m[0] - nx * h, m[1] - ny * h]);
      if (i > 0 && i < 13) M.push(m);
    }
    poly(L.concat(R.reverse()), (x, y) => {
      const s = (x - bx) * nx + (y - by) * ny - bend * Math.sin(clamp(((x - bx) * dx + (y - by) * dy) / (len * len)) * Math.PI);
      const u = ((x - bx) * dx + (y - by) * dy) / len;
      if (mod(u - Math.abs(s), 8) < 1) return d > 0.6 ? 0.35 : 0.8;
      return s > 0 ? d : clamp(d - 0.3);
    }, 3);
    line(M, "W", 1);
  }
  function berry(x, y, r, t) {
    ell(x, y, r, r, lam(x - 2, y - 2, r * 1.15, r * 1.15, 0.22, 1), 3);
    line(arcPts(x, y, r - 4, r - 4, 0.35, 1.7), "W", 2);
    const s = Math.sin(t / 48 * TAU);
    ell(x - r * 0.38 + s * 2.5, y - r * 0.4 - s, 5, 3.6, "W", 0, -0.7);
    ell(x - r * 0.62 + s * 2, y - r * 0.02, 1.7, 1.7, "W", 0);
    ell(x, y - r + 2, 5, 2.4, "K", 0);
    dot(x - 2, y - r + 2, "W"); dot(x + 2, y - r + 2, "W");
  }
  function branch() {
    leaf(34, 33, 20, 90, 11, 6, 0.55);
    leaf(52, 34, 38, 14, 8, -3, 0.45);
    leaf(66, 36, 56, 88, 9, -5, 0.8);
    leaf(96, 33, 98, 80, 9, 5, 0.7);
    leaf(108, 30, 124, 11, 8, 3, 0.45);
    leaf(120, 29, 136, 84, 11, -6, 0.55);
    const b = [[19, 31], [36, 34], [64, 36], [94, 33], [120, 28], [137, 25]];
    line(b, "K", 10);
    line(b, (x, y) => (hash(x >> 1, y) > 0.7 ? "K" : 0.35), 5);
    line(b.map(p => [p[0], p[1] - 2]), "W", 1);
  }
  function art(t) {
    const ph = t / 48 * TAU;
    bake("branch", branch);
    for (const [sx, sy, x, y, r, k] of [[46, 35, 44, 90, 21, 0], [112, 30, 114, 86, 20, 4], [78, 36, 79, 115, 23, 2]]) {
      const ox = Math.sin(ph + k) * 4, oy = Math.abs(Math.cos(ph + k)) * -1.5;
      const stem = [[sx, sy], [(sx + x) / 2 + ox * 0.35, (sy + y - r) / 2 + 3], [x + ox, y - r + oy]];
      line(stem, "K", 6);
      line(stem, 0.3, 2);
      berry(Math.round(x + ox), Math.round(y + oy), r, mod(t + k * 6, 48));
    }
    twinkle(t, 6, 36, 78, 6);
    twinkle(t, 22, 70, 101, 7);
    twinkle(t, 38, 108, 74, 6);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return blue_quandong_fruit_mono;
},
function(){
const luthier_peg_shaver_mono = (() => {
  // 糸巻き削り　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, ln) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, tone, ln);
  }
  function box(x, y, w, h, r, tone, ln) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function lam(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx * 0.55 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.abs(s - 0.42) / 1.25);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function beads(list) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        for (const o of disc(pass ? r : r + 1.5)) pix(Math.round(x) + o[0], Math.round(y) + o[1], pass ? 2 : 1);
      }
    }
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function block() {
    // 黒檀の本体と真鍮の板
    poly([[16, 66], [40, 48], [124, 48], [100, 66]], (x, y) => (mod(x + y * 2, 11) < 2 ? "W" : 0.35), 3);
    poly([[100, 66], [124, 48], [124, 108], [100, 130]], (x, y) => (mod(x + y, 9) < 1 ? 0.55 : "K"), 3);
    box(16, 66, 85, 65, 2, (x, y) => (mod(y + Math.sin(x / 11) * 3, 7) < 1 ? 0.6 : 0.93), 3);
    line([[18, 68], [98, 68]], "W", 1);
    for (const x of [18, 88]) {
      box(x, 70, 11, 57, 2, cyl(x + 5, 0, x + 5, 156, 7, 0, 0.65), 2);
      for (const y of [76, 120]) {
        ell(x + 5, y, 3.5, 3.5, "W", 1);
        line([[x + 3, y + 2], [x + 7, y - 2]], "K", 1);
      }
    }
    // 円錐穴
    ell(59, 99, 27, 27, lam(52, 92, 34, 34, 0, 0.6), 3);
    ell(59, 99, 20, 20, (x, y) => (mod(Math.hypot(x - 62, y - 101), 4) < 1 ? "W" : clamp(0.5 + (59 - x + 99 - y) / 60)), 2);
    ell(62, 101, 10, 10, "K", 0);
    line(arcPts(59, 99, 23, 23, 0.1, 1.5), "W", 2);
    // 調整刃
    poly([[48, 46], [94, 40], [102, 50], [56, 60]], (x, y) => (mod(x - y * 2, 17) < 4 ? "W" : 0.25), 3);
    line([[57, 58], [100, 50]], "K", 2);
    for (const [x, y] of [[62, 52], [88, 48]]) {
      ell(x, y - 3, 6, 4, lam(x - 2, y - 5, 8, 6, 0, 0.7), 2);
      line([[x - 3, y - 2], [x + 3, y - 4]], "K", 1);
    }
    // 糸巻き
    cap(30, 141, 88, 138, 3, 4.5, cyl(30, 141, 88, 138, 5, 0.3, 0.9), 3);
    box(88, 133, 6, 11, 1, "W", 2);
    ell(105, 138, 11, 6.5, lam(101, 135, 14, 9, 0.35, 1), 3);
    line(arcPts(105, 138, 7, 3.5, 3.4, 4.6), "W", 1);
  }
  function curl(x, y, r, spin, w) {
    const p = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, a = spin + u * TAU * 1.7, q = r * (1 - u * 0.68);
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    p.unshift([x + Math.cos(spin) * r - Math.sin(spin) * -r, y + Math.sin(spin) * r + Math.cos(spin) * -r]);
    line(p, "K", w + 4);
    line(p, "W", w);
    line(p.slice(6, 30), (X, Y) => ((X + Y) % 3 === 0 ? "K" : "W"), 1);
  }
  function art(t) {
    bake("block", block);
    for (let i = 0; i < 2; i++) {
      const s = mod(t + i * 24, 48) / 48;
      const x = 66 + s * 60 + Math.sin(s * 8) * 6, y = 92 - s * 70;
      const r = Math.sin(clamp(s * 1.08 + 0.04) * Math.PI) * 7 + 4;
      curl(x, y, r, s * TAU * 2, s > 0.92 ? 1 : 3);
    }
    for (let i = 0; i < 6; i++) {
      const s = mod(t * 2 + i * 16, 96) / 96;
      if (s < 0.7) beads([[60 + s * (i * 9 - 24), 112 + s * s * 36, 1]]);
    }
    twinkle(t, 8, 23, 74, 6);
    twinkle(t, 26, 94, 45, 7);
    twinkle(t, 40, 77, 88, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return luthier_peg_shaver_mono;
},
function(){
const public_shoe_shine_stand_mono = (() => {
  // 靴磨き台　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function box(x, y, w, h, r, tone, ln) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function lam(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx * 0.55 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.abs(s - 0.42) / 1.25);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function wood(d) {
    return (x, y) => clamp(d + (mod(y + Math.sin(x / 8) * 2.5, 7) < 1 ? 0.4 : 0) + (hash(x >> 2, y) > 0.92 ? 0.2 : 0));
  }
  function chair() {
    // 背もたれ
    for (const x of [22, 72]) {
      box(x, 26, 9, 70, 3, cyl(x + 4, 0, x + 4, 156, 6, 0.1, 0.8), 3);
      ell(x + 4, 22, 6.5, 6.5, lam(x + 2, 20, 8, 8, 0, 0.75), 3);
    }
    poly([[30, 24], [40, 14], [62, 14], [72, 24], [72, 34], [30, 34]], wood(0.2), 3);
    ell(51, 23, 6, 4, "W", 2);
    dot(51, 23, "K"); dot(52, 23, "K");
    box(33, 37, 37, 34, 7, lam(44, 48, 34, 34, 0.35, 0.92), 3);
    for (const [x, y] of [[43, 47], [59, 47], [51, 55], [43, 63], [59, 63]]) {
      ell(x, y, 2, 2, "K", 0); dot(x - 1, y - 1, "W");
    }
    // 肘かけと座面
    for (const x of [18, 80]) box(x, 68, 8, 16, 2, wood(0.45), 2);
    box(14, 64, 17, 9, 4, wood(0.15), 3);
    box(72, 64, 18, 9, 4, wood(0.15), 3);
    box(22, 79, 62, 13, 5, lam(44, 80, 50, 18, 0.3, 0.85), 3);
    line([[28, 82], [62, 82]], "W", 2);
    box(20, 94, 66, 46, 3, wood(0.3), 3);
    line([[22, 96], [83, 96]], "W", 2);
    box(27, 103, 52, 15, 2, wood(0.12), 3);
    box(46, 108, 14, 5, 2, "W", 2);
    box(27, 124, 52, 11, 2, wood(0.5), 2);
  }
  function rest(x, y) {
    // 靴底形の真鍮足置き
    box(x + 9, y + 9, 9, 14, 2, cyl(x + 13, 0, x + 13, 156, 6, 0, 0.8), 2);
    box(x + 4, y + 21, 19, 5, 2, 0.3, 2);
    poly([[x, y + 1], [x + 6, y - 5], [x + 11, y - 1], [x + 20, y + 2], [x + 30, y - 1], [x + 33, y + 4], [x + 28, y + 10], [x + 6, y + 10], [x + 1, y + 7]], (X, Y) => {
      if (Y < y + 4) return 0.08;
      return mod(X - x, 14) < 4 ? 0.15 : 0.6;
    }, 3);
    line([[x + 3, y + 5], [x + 30, y + 5]], "K", 1);
  }
  function step() {
    box(88, 122, 56, 20, 3, wood(0.35), 3);
    line([[90, 124], [141, 124]], "W", 2);
    box(94, 129, 44, 8, 2, wood(0.6), 2);
  }
  function brushes() {
    box(116, 52, 24, 9, 4, wood(0.2), 3);
    for (let x = 118; x <= 137; x += 3) line([[x, 63], [x, 70]], "K", 2);
    ell(104, 66, 9, 4, "W", 3);
    box(95, 66, 19, 9, 3, cyl(104, 0, 104, 156, 11, 0.3, 0.9), 3);
    ell(104, 66, 9, 4, 0.2, 1);
    line([[92, 77], [145, 77]], "K", 3);
    line([[93, 76], [144, 76]], "W", 1);
  }
  function art(t) {
    bake("chair", chair);
    bake("step", step);
    bake("rest1", () => rest(84, 96));
    bake("rest2", () => rest(112, 92));
    brushes();
    // 真鍮を走る光
    const sx = mod(t, 24) * 5 + 66;
    for (const [x, y] of [[84, 96], [112, 92]]) {
      for (let k = 0; k < 14; k++) {
        const X = Math.round(sx - k * 0.7), Y = y - 3 + k;
        if (X >= x + 2 && X <= x + 30) for (let i = 0; i < 4; i++) if (g[Y * N + X + i]) pix(X + i, Y, 2);
      }
    }
    twinkle(t, 2, 90, 93, 8);
    twinkle(t, 18, 140, 92, 8);
    twinkle(t, 30, 26, 20, 5);
    twinkle(t, 40, 126, 54, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return public_shoe_shine_stand_mono;
},
function(){
const stalactite_curtain_drape_mono = (() => {
  // 鍾乳石のカーテン　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, ln) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function lam(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function beads(list) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        for (const o of disc(pass ? r : r + 1.5)) pix(Math.round(x) + o[0], Math.round(y) + o[1], pass ? 2 : 1);
      }
    }
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const EDGE = [[14, 62], [20, 84], [27, 68], [36, 76], [46, 108], [54, 82], [64, 78], [76, 96], [88, 118], [96, 90], [106, 74], [118, 98], [126, 80], [134, 66], [142, 72]];
  function curtain() {
    poly([[14, 30]].concat(EDGE, [[142, 30]]), (x, y) => {
      const u = x + Math.sin(y / 13) * 6;
      const fold = Math.sin(u / 20 * TAU);
      const band = mod(y + Math.sin(u / 7) * 5 + u * 0.15, 19);
      let d = 0.36 - fold * 0.34;
      if (band < 5) d += 0.38;
      else if (band < 6.4) d = 0;
      if (fold < -0.9) return "K";
      return clamp(d + (y < 38 ? 0.3 : 0));
    }, 3);
    line(EDGE.map(p => [p[0], p[1] - 3]), "W", 1);
    for (const x of [25, 45, 85, 125]) {
      const p = [];
      for (let y = 40; y <= 66; y += 4) p.push([x - Math.sin(y / 13) * 6, y]);
      line(p, "W", 2);
    }
    poly([[14, 12], [142, 12], [139, 22], [142, 30], [132, 36], [116, 31], [98, 38], [78, 32], [60, 39], [40, 32], [24, 37], [14, 30]], (x, y) => {
      const n = hash(x >> 3, y >> 2);
      return n > 0.7 ? 0.35 : n < 0.25 ? 0.95 : 0.68;
    }, 3);
    for (const [x, y] of [[20, 17], [46, 20], [70, 16], [100, 21], [128, 17]]) line([[x, y + 4], [x + 6, y], [x + 13, y + 2]], "W", 1);
    // 受け皿の岩と水たまり
    poly([[48, 142], [58, 134], [74, 137], [104, 133], [122, 137], [128, 142]], lam(80, 134, 50, 16, 0.2, 0.85), 3);
    ell(88, 137, 17, 4, "W", 2);
  }
  function art(t) {
    bake("curtain", curtain);
    const x = 88;
    if (t < 24) {
      const r = 1.5 + t / 24 * 3;
      ell(x, 120 + r * 0.6, r * 0.85, r, "W", 2);
      dot(x + 1, 121 + r, "K");
    } else if (t < 32) {
      const s = (t - 24) / 8, y = 123 + s * s * 11;
      cap(x, y - 6 * s - 2, x, y, 1, 3, "W", 2);
    } else {
      const s = (t - 32) / 16;
      line(arcPts(x, 137, 6 + s * 24, 2 + s * 5, 0, TAU), "K", 3);
      line(arcPts(x, 137, 6 + s * 24, 2 + s * 5, 0, TAU), "W", 1);
      for (const k of [-1, 1]) if (s < 0.6) beads([[x + k * (4 + s * 22), 134 - Math.sin(s / 0.6 * Math.PI) * 10, 1]]);
    }
    twinkle(t, 4, 46, 104, 7);
    twinkle(t, 20, 118, 93, 6);
    twinkle(t, 34, 60, 48, 6);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stalactite_curtain_drape_mono;
},
function(){
const bg_wind_turbine_meadow_mono = (() => {
  // 風車の丘　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function box(x, y, w, h, r, tone, ln) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx * 0.55 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.abs(s - 0.42) / 1.25);
    };
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const inside = (x, y) => x >= 14 && x <= 141 && y >= 18 && y <= 139;
  function sky() {
    box(14, 18, 128, 122, 3, (x, y) => {
      const d = 0.42 - (y - 18) / 150;
      return d > 0.03 ? d : "W";
    }, 4);
    ell(122, 36, 9, 9, "W", 2);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      line([[122 + Math.cos(a) * 13, 36 + Math.sin(a) * 13], [122 + Math.cos(a) * 16, 36 + Math.sin(a) * 16]], "K", 2);
    }
  }
  function cloud(x, y, s) {
    const list = [[0, 0, 6], [8, -4, 8], [17, -1, 6], [24, 1, 4]];
    for (let pass = 0; pass < 2; pass++) {
      for (const [dx, dy, r] of list) {
        for (const o of disc(Math.round(r * s) + (pass ? 0 : 2))) {
          const X = Math.round(x + dx * s) + o[0], Y = Math.round(y + dy * s) + o[1];
          if (inside(X, Y) && (!pass || Y <= y + 4)) pix(X, Y, pass ? 2 : 1);
        }
      }
    }
  }
  function hills() {
    const far = [[14, 98]], near = [[14, 118]];
    for (let x = 14; x <= 141; x += 6) far.push([x, 94 + Math.sin(x / 19) * 8]);
    for (let x = 14; x <= 141; x += 6) near.push([x, 117 + Math.sin(x / 27 + 2.4) * 9]);
    far.push([141, 94 + Math.sin(141 / 19) * 8], [141, 138], [14, 138]);
    near.push([141, 117 + Math.sin(141 / 27 + 2.4) * 9], [141, 139], [14, 139]);
    poly(far.slice(1), (x, y) => (mod(x + y * 2, 9) === 0 ? "K" : 0.12), 2);
    poly(near.slice(1), (x, y) => clamp(0.34 + (y - 112) / 90), 2);
  }
  function turbine(x, y, base, len, a) {
    poly([[x - 2, y], [x + 2, y], [x + len * 0.13, base], [x - len * 0.13, base]], cyl(x, 0, x, 156, len * 0.14, 0, 0.55), 2);
    for (let i = 0; i < 3; i++) {
      const q = a + i * TAU / 3, c = Math.cos(q), s = Math.sin(q);
      const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
      poly([P(2, -2), P(len * 0.3, -len * 0.13), P(len, -1), P(len, 1), P(len * 0.3, 2)], "W", 2);
      line([P(5, 0), P(len * 0.85, 0)], 0.35, 1);
    }
    ell(x, y, 3.5, 3.5, "W", 2);
    dot(x, y, "K");
  }
  function art(t) {
    const a = t / 48 * TAU * 2 / 3;
    bake("sky", sky);
    const drift = Math.sin(t / 48 * TAU) * 6;
    cloud(32 + drift, 37, 1);
    cloud(86 - drift, 71, 0.75);
    bake("hills", hills);
    turbine(40, 70, 103, 26, a + 0.3);
    turbine(115, 68, 108, 29, a + 1.1);
    turbine(78, 58, 119, 39, a - 1.571);
    // そよぐ草と花
    for (let i = 0; i < 17; i++) {
      const x = 19 + i * 7 + (i % 3), y = 134 - (i * 5) % 11;
      const s = Math.sin(t / 48 * TAU * 2 - i * 0.6) * 2.5;
      line([[x - 2, y], [x - 3 + s, y - 5]], "K", 1);
      line([[x, y + 1], [x + s * 1.3, y - 8]], "K", 2);
      line([[x + 2, y], [x + 4 + s, y - 5]], "K", 1);
      if (i % 4 === 1) ell(x + s * 1.3, y - 10, 2, 2, "W", 2);
    }
    line([[13, 141], [142, 141]], "K", 2);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_wind_turbine_meadow_mono;
},
function(){
const mon_stained_glass_fish_mono = (() => {
  // ステンドグラスの魚　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function beads(list) {
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, y, r] of list) {
        for (const o of disc(pass ? r : r + 1.5)) pix(Math.round(x) + o[0], Math.round(y) + o[1], pass ? 2 : 1);
      }
    }
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const BODY = [[140, 78], [132, 64], [116, 52], [96, 46], [76, 50], [58, 62], [44, 74], [44, 82], [58, 96], [76, 108], [96, 112], [116, 106], [132, 92]];
  const SEEDS = [[52, 78, 0], [66, 64, 1], [66, 90, 2], [80, 54, 3], [82, 74, 4], [80, 98, 5], [94, 62, 2], [96, 86, 0], [95, 105, 1], [108, 72, 5], [108, 98, 3], [102, 51, 4]];
  const GLASS = [
    (x, y) => ((x + y) % 4 === 0 ? "K" : "W"),
    (x, y) => 0.5,
    (x, y) => (x % 4 === 0 && y % 4 === 0 ? "K" : "W"),
    (x, y) => (mod(x - y, 4) < 2 ? "K" : "W"),
    (x, y) => (y % 3 === 0 ? "K" : 0.12),
    (x, y) => (((x + y) % 6 === 0 || mod(x - y, 6) === 0) ? "W" : 0.82)
  ];
  function glass(x, y, seeds) {
    let a = 1e9, b = 1e9, s = null, s2 = null;
    for (const q of seeds) {
      const d = Math.hypot(x - q[0], y - q[1]);
      if (d < a) { b = a; s2 = s; a = d; s = q; }
      else if (d < b) { b = d; s2 = q; }
    }
    if (b - a < 2.6) return "K";
    if (a < 8 && x - s[0] + (y - s[1]) < -5 && a > 5) return "W";
    return GLASS[s[2]](x, y);
  }
  function fishBody() {
    poly([[66, 58], [70, 30], [88, 22], [108, 30], [112, 52]], (x, y) => (mod(Math.atan2(y - 66, x - 90) * 9, 1) < 0.22 ? "K" : y < 38 ? 0.15 : 0.55), 4);
    poly([[76, 104], [70, 126], [86, 132], [100, 110]], (x, y) => (mod(x - y, 7) < 2 ? "K" : 0.2), 4);
    poly(BODY, (x, y) => (x > 118 ? ((x + y * 2) % 7 === 0 ? 0.4 : "W") : glass(x, y, SEEDS)), 4);
    line([[118, 55], [113, 66], [112, 80], [115, 94], [119, 104]], "K", 4);
    ell(127, 72, 8, 8, "W", 3);
    ell(128, 73, 4, 4.5, "K", 0);
    dot(126, 71, "W"); dot(127, 71, "W"); dot(126, 72, "W");
    line([[140, 80], [131, 84], [126, 83]], "K", 2);
    line([[124, 59], [132, 68]], "K", 1);
    // 胸びれの鉛枠
    poly([[101, 86], [86, 90], [82, 100], [96, 99]], "W", 3);
    line([[100, 88], [85, 98]], "K", 1); line([[99, 89], [84, 92]], "K", 1);
  }
  function art(t) {
    const ph = t / 48 * TAU;
    const bob = Math.round(Math.sin(ph) * 4);
    const sw = Math.sin(ph * 2) * 0.28;
    const rot = (u, v) => [49 + u * Math.cos(sw) - v * Math.sin(sw), 78 + bob + u * Math.sin(sw) + v * Math.cos(sw)];
    const fan = [rot(2, -5), rot(-14, -22), rot(-30, -34), rot(-24, -14), rot(-30, 0), rot(-24, 14), rot(-30, 34), rot(-14, 22), rot(2, 5)];
    poly(fan, (x, y) => {
      const u = (x - 49) * Math.cos(sw) + (y - 78 - bob) * Math.sin(sw);
      const v = -(x - 49) * Math.sin(sw) + (y - 78 - bob) * Math.cos(sw);
      const a = Math.atan2(v, -u), r = Math.hypot(u, v);
      const k = Math.floor((a + 1.2) / 0.48);
      if (mod(a + 1.2, 0.48) < 2 / Math.max(6, r) || Math.abs(r - 20) < 1.4) return "K";
      return GLASS[mod(k * 2 + (r > 20 ? 1 : 3), 6)](x, y);
    }, 4);
    bake("body", fishBody, 0, bob);
    twinkle(t, 2, 80, 62 + bob, 8);
    twinkle(t, 18, 108, 92 + bob, 7);
    twinkle(t, 32, 84, 32 + bob, 6);
    for (let i = 0; i < 3; i++) {
      const s = mod(t + i * 16, 48) / 48;
      beads([[140 - i * 5 + Math.sin(s * 9) * 3, 56 - s * 40, 1 + (i === 1 ? 1 : 0)]]);
    }
    for (const [x, y, k] of [[24, 34, 8], [126, 126, 30], [30, 128, 40]]) twinkle(t, k, x, y, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_stained_glass_fish_mono;
},
function(){
const rooster_red_comb_mono = (() => {
  // ニワトリの鶏冠　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, ln) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function trace(p, w) { line(p, "K", w + 3); line(p, "W", w); }
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function lam(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function head() {
    // 首の羽毛
    poly([[36, 88], [56, 76], [94, 78], [110, 98], [104, 124], [108, 139], [96, 133], [88, 140], [76, 133], [64, 140], [54, 133], [40, 139], [42, 124], [32, 110]], lam(62, 96, 62, 56, 0, 0.7), 3);
    for (const [x, y] of [[50, 120], [64, 128], [78, 122], [56, 106], [92, 126], [44, 132], [72, 112]]) {
      line([[x - 3, y - 5], [x, y + 4], [x + 5, y + 7]], "K", 2);
    }
    // くちばし
    poly([[102, 88], [122, 92], [141, 102], [124, 103], [106, 101]], (x, y) => (y < 95 ? 0.05 : 0.3), 3);
    poly([[105, 104], [128, 105], [112, 114], [103, 110]], 0.55, 3);
    dot(114, 95, "K"); dot(115, 95, "K"); dot(116, 96, "K");
    // 顔の赤い皮膚
    ell(88, 96, 18, 15, (x, y) => (hash(x, y) > 0.86 ? "K" : 0.36), 2);
    ell(91, 92, 9, 9, "W", 2);
    ell(92, 92, 5.5, 5.5, "K", 0);
    dot(90, 90, "W"); dot(91, 90, "W"); dot(90, 91, "W");
    line([[80, 82], [92, 80], [102, 86]], "K", 3);
    ell(72, 105, 7, 9, "W", 3);
    line(arcPts(73, 106, 3, 5, 0.3, 3.6), "K", 1);
  }
  function art(t) {
    const ph = t / 48 * TAU;
    const jig = (k, a) => Math.sin(ph * 3 - k) * a;
    // 肉ひげ
    for (const [x, y, r, k] of [[96, 124, 9, 2.4], [110, 126, 10, 1.6]]) {
      const s = jig(k, 3.5);
      cap(x - 2, 109, x + s, y, 4, r, lam(x + s - 3, y - 3, r * 1.4, r * 1.8, 0.2, 0.95), 3);
      ell(x + s - 4, y - 3, 1.8, 3.5, "W", 0);
    }
    // ひとつながりの五つ山の鶏冠
    const peaks = [[27, 40, 5, -0.85], [43, 19, 6, -0.45], [69, 11, 6.5, -0.04], [97, 19, 6, 0.42], [116, 39, 5, 0.85]]
      .map(([x, y, r, lean], i) => [x + jig(i * 0.7, 4), y + Math.abs(jig(i * 0.7, 2)), r, lean]);
    const valleys = [[45, 47], [57, 39], [83, 39], [98, 48]].map(([x, y], i) => [x + jig(i * 0.7 + 0.35, 2), y]);
    const shape = [[46, 90], [34, 68]];
    peaks.forEach(([x, y, r, lean], i) => {
      shape.push(...arcPts(x, y + r, r, r, Math.PI + lean - 0.15, TAU + lean + 0.15));
      if (i < 4) shape.push(valleys[i]);
    });
    shape.push([115, 66], [106, 88]);
    poly(shape, (x, y) => clamp(0.54 + (x - 70) / 190 + (y - 46) / 150), 3);
    valleys.forEach(([x, y], i) => {
      line([[x, y + 1], [x + (76 - x) * 0.2, y + 14]], "K", 2);
      line([[x + 4, y + 5], [x + 4 + (76 - x) * 0.15, y + 14]], i < 2 ? "W" : 0.3, 1);
    });
    for (const [x, y, r] of peaks) {
      line([[x - r * 0.4, y + r * 1.1], [x - r * 0.1, y + r * 0.45], [x + r * 0.3, y + r * 0.45]], "W", 3);
      line([[x + (76 - x) * 0.12 - 3, y + 17], [x + (76 - x) * 0.25 - 3, y + 27]], "W", 2);
    }
    bake("head", head);
    twinkle(t, 4, 64, 20, 6);
    twinkle(t, 26, 108, 42, 5);
    if (mod(t, 16) < 8) {
      trace(arcPts(30, 46, 17, 17, 2.7, 3.6), 1);
      trace(arcPts(114, 45, 18, 18, -0.6, 0.3), 1);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rooster_red_comb_mono;
},
function(){
const physical_therapy_putty_mono = (() => {
  // リハビリ粘土　1bit 12fps 48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const msk = new Uint8Array(N * N), layers = {}, discs = {};
  let g = new Uint8Array(N * N); // 0 透明 1 黒 2 白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function pix(x, y, v) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = v; }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    const v = ink(t, x, y);
    if (v) pix(x, y, v);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.8) o.push([a, b]);
    return (discs[r] = o);
  }
  function commit(idx, val, ln) {
    if (ln > 0) {
      const d = disc(ln);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, ln) {
    const idx = [], val = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(N - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(N - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (test && !test(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function poly(p, tone, ln) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const idx = [], val = [];
    for (let y = Math.max(1, Math.round(lo)); y <= Math.min(N - 2, Math.round(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(tone, x, y);
          if (!v) continue;
          idx.push(y * N + x); val.push(v); msk[y * N + x] = 1;
        }
      }
    }
    commit(idx, val, ln === undefined ? 2 : ln);
  }
  function ell(cx, cy, rx, ry, tone, ln, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry);
    const a = rx + 0.35, b = ry + 0.35;
    area(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / a, v = ((y - cy) * c - (x - cx) * s) / b;
      return u * u + v * v <= 1;
    }, tone, ln);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, ln) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, tone, ln);
  }
  function box(x, y, w, h, r, tone, ln) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      if (X < x - 0.5 || Y < y - 0.5 || X > x + w - 0.5 || Y > y + h - 0.5) return false;
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ln);
  }
  function line(p, tone, w) {
    w = w || 1;
    const d = disc((w - 1) / 2);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        if (w === 2) { dot(x, y, tone); dot(x + 1, y, tone); dot(x, y + 1, tone); dot(x + 1, y + 1, tone); }
        else for (const o of d) dot(x + o[0], y + o[1], tone);
      }
    }
  }
  function trace(p, w) { line(p, "K", w + 3); line(p, "W", w); }
  function arcPts(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function lam(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function cyl(x0, y0, x1, y1, r, lo, hi) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    if (nx * 0.55 + ny * 0.85 > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return lo + (hi - lo) * clamp(Math.abs(s - 0.42) / 1.25);
    };
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { pix(x + i, y + j, 1); pix(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { pix(x + i, y, 2); pix(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) pix(x + a, y + b, 2);
  }
  function twinkle(t, at, x, y, r, P) {
    const k = mod(t - at, P || 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI));
  }
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N); fn();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) pix((i % N) + mx, ((i / N) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function lid() {
    ell(108, 48, 34, 34, lam(98, 38, 44, 44, 0, 0.55), 3);
    ell(108, 48, 27, 27, (x, y) => (mod(Math.hypot(x - 108, y - 48), 9) < 1.5 ? 0.7 : clamp((x - 90 + y - 30) / 110)), 2);
    ell(108, 48, 9, 9, "W", 2);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      line([[108 + Math.cos(a) * 30, 48 + Math.sin(a) * 30], [108 + Math.cos(a) * 33, 48 + Math.sin(a) * 33]], "K", 1);
    }
  }
  function canBack() {
    poly([[10, 104], [134, 104], [132, 126], [118, 135], [96, 139], [48, 139], [26, 135], [12, 128]], cyl(72, 0, 72, 156, 66, 0, 0.75), 3);
    ell(72, 104, 62, 21, "W", 3);
    ell(72, 104, 55, 17, "K", 0);
  }
  function canFront() {
    line(arcPts(72, 108, 61, 20, 0.12, Math.PI - 0.12), "K", 2);
    line(arcPts(72, 118, 61, 20, 0.2, Math.PI - 0.2), "K", 1);
    box(48, 125, 48, 11, 4, (x, y) => (mod(x + y, 6) < 3 ? 0.6 : 0.1), 2);
  }
  function art(t) {
    const ph = t / 48 * TAU;
    let k = 0, fy = 0;
    if (t < 6) fy = 0;
    else if (t < 14) { fy = (t - 6) / 8; }
    else if (t < 22) fy = 1;
    else if (t < 30) fy = 1 - (t - 22) / 8;
    if (t >= 10 && t < 14) k = (t - 9) / 5;
    else if (t >= 14 && t < 23) k = 1;
    else if (t >= 23 && t < 47) { const s = (t - 23) / 24; k = Math.cos(s * Math.PI * 3) * (1 - s) * (1 - s); }
    bake("lid", lid);
    bake("canBack", canBack);
    const top = [];
    for (let i = 0; i <= 32; i++) {
      const u = i / 16 - 1, x = 72 + u * 52;
      const dome = 103 - Math.pow(Math.max(0, 1 - u * u), 0.55) * 38;
      const dent = Math.exp(-Math.pow((x - 66) / 17, 2)) * 22 * k;
      const bulge = Math.exp(-Math.pow((Math.abs(x - 66) - 30) / 11, 2)) * 4 * k;
      top.push([x, dome + dent - bulge]);
    }
    poly(top.concat(arcPts(72, 103, 52, 15, 0, Math.PI)), (x, y) => {
      const u = (x - 66) / 62, v = (y - 82) / 34;
      const d = 0.05 + Math.max(0, u * 0.5 + v * 0.55) * 0.9;
      const hollow = Math.hypot((x - 66) / 17, (y - 65 - 22 * k) / 8);
      if (k > 0.2 && hollow < 1) return clamp(0.6 - hollow * 0.35) * k;
      return d;
    }, 3);
    line([[31, 87], [36, 79], [44, 74]], "W", 3);
    line([[90, 74], [100, 79]], "W", 2);
    bake("front", canFront);
    if (fy > 0) {
      const y = 52 + fy * 30;
      const s = Math.round(fy * 4);
      cap(36 + s, y - 30, 66, y - 4, 10, 9.5, lam(46, y - 24, 30, 36, 0, 0.6), 3);
      ell(65, y - 5, 5, 3.6, "W", 2, 0.8);
      line([[43 + s, y - 15], [52, y - 24]], "K", 1);
      line([[46 + s, y - 12], [54, y - 20]], "K", 1);
    }
    if (t >= 12 && t < 22) {
      trace([[34, 70], [24, 66]], 1); trace([[38, 60], [31, 52]], 1);
      trace([[96, 68], [104, 62]], 1); trace([[100, 79], [111, 77]], 1);
    }
    twinkle(t, 30, 92, 80, 7);
    twinkle(t, 42, 124, 30, 6);
    twinkle(t, 16, 22, 116, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return physical_therapy_putty_mono;
}
]);
