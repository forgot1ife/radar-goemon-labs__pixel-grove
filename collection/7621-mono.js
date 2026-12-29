window.pixelBatch("7621-mono",[
function(){
const gravy_boat_porcelain_mono = (() => {
  // 白磁のソースポット　1bit 12fps 48コマ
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
  function steam(x, y, h, t, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - t * 0.75 + seed * 7, 18) >= 12) continue;
      list.push([x + Math.sin(k * 0.22 - t / 48 * TAU * 2 + seed) * 3.2, y - k, k < h - 6 && k > 3 ? 1.5 : 0.8]);
    }
    beads(list);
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

  function dish() {
    ell(78, 123, 66, 18, "W", 3);
    ell(78, 122, 57, 13, (x, y) => (y > 122 ? 0.25 : 0.06), 0);
    line(arcPts(78, 122, 57, 13, 0, TAU), "K", 1);
    line(arcPts(78, 123, 63, 16, 0, TAU), (x, y) => (mod(x, 5) < 3 ? "K" : "W"), 2);
    line(arcPts(78, 125, 66, 17, 0.3, Math.PI - 0.3), 0.6, 2);
    ell(78, 122, 33, 7, 0.55, 0);
  }
  function boat() {
    // 持ち手
    line([[112, 74], [128, 66], [140, 74], [139, 88], [128, 98], [113, 100]], "K", 11);
    line([[112, 74], [128, 66], [140, 74], [139, 88], [128, 98], [113, 100]], "W", 5);
    line([[130, 70], [137, 77], [136, 87], [128, 95]], 0.4, 2);
    poly([[60, 108], [96, 108], [102, 122], [54, 122]], cyl(78, 0, 78, 156, 26, 0, 0.6), 3);
    poly([[10, 56], [22, 57], [36, 66], [56, 72], [84, 74], [108, 71], [122, 66], [121, 82], [114, 96], [102, 108], [88, 113], [66, 113], [50, 106], [38, 92], [28, 72]], lam(66, 82, 70, 46, 0, 0.62), 3);
    // 金の飾り
    line([[34, 80], [52, 87], [80, 90], [104, 87], [118, 80]], "K", 4);
    line([[34, 80], [52, 87], [80, 90], [104, 87], [118, 80]], (x, y) => (mod(x, 4) < 2 ? "W" : "K"), 2);
    for (const x of [56, 76, 96]) {
      for (const [dx, dy] of [[0, -3], [-3, 0], [3, 0], [0, 3]]) ell(x + dx, 99 + dy, 1.6, 1.6, "K", 0);
      dot(x, 99, "W");
    }
    line([[36, 72], [42, 86], [52, 97]], "W", 3);
    // ふちとソース
    const rim = [[10, 56], [26, 54], [46, 60], [70, 57], [96, 58], [122, 66], [106, 74], [80, 78], [54, 75], [34, 68]];
    poly(rim, "W", 3);
    poly([[20, 59], [34, 60], [50, 64], [72, 62], [96, 63], [111, 67], [98, 72], [78, 74], [56, 72], [38, 66]], (x, y) => (y < 64 ? "K" : 0.8), 1);
    line([[10, 56], [26, 54], [46, 60], [70, 57], [96, 58], [122, 66]], (x, y) => (mod(x, 6) < 4 ? "K" : "W"), 1);
  }
  function art(t) {
    const ph = t / 48 * TAU;
    bake("dish", dish);
    bake("boat", boat);
    // ソースのつや
    const s = Math.sin(ph) * 5;
    line([[62 + s, 68], [76 + s, 69], [86 + s, 68]], "W", 2);
    ell(95 + s * 0.6, 67, 2.5, 1.2, "W", 0);
    steam(50, 49, 29, t, 0);
    steam(73, 46, 36, t, 1);
    steam(96, 49, 29, t, 2);
    twinkle(t, 10, 45, 78, 7);
    twinkle(t, 26, 128, 68, 6);
    twinkle(t, 40, 34, 125, 6);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gravy_boat_porcelain_mono;
},
function(){
const fx_rainbow_meteor_drop_mono = (() => {
  // 七色の流星撃　1bit 12fps 48コマ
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

  const HIT = [78, 116];
  const PAT = [
    (x, y) => ((x + y) & 1 ? "K" : 0.75),
    (x, y) => (hash(x, y) > 0.85 ? "K" : "W"),
    (x, y) => (mod(x - y, 4) < 2 ? "K" : "W"),
    (x, y) => (x % 4 === 0 && y % 4 === 0 ? "W" : "K"),
    (x, y) => (y % 3 === 0 ? "K" : 0.15)
  ];
  const FROM = [[20, 66], [134, 30], [56, 17], [138, 74], [24, 27]];
  function star(x, y, r, ri, a, tone, ln) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a + i * TAU / 10, d = i % 2 ? ri : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, tone, ln);
  }
  function circle() {
    ell(78, 126, 62, 16, "K", 2);
    line(arcPts(78, 126, 57, 13, 0, TAU), "W", 2);
    line(arcPts(78, 126, 42, 9, 0, TAU), "W", 1);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, x = 78 + Math.cos(a) * 49.5, y = 126 + Math.sin(a) * 11;
      if (i % 2) { dot(x, y, "W"); dot(x + 1, y, "W"); }
      else line([[x, y - 2], [x + 2, y], [x, y + 2], [x - 2, y], [x, y - 2]], "W", 1);
    }
  }
  function art(t) {
    bake("circle", circle);
    const pulse = mod(t, 48 / 5);
    for (let k = 0; k < 2; k++) {
      const s = mod(t + k * 8, 16) / 16;
      const R = 10 + s * 44;
      line(arcPts(HIT[0], HIT[1] + 6, R, R * 0.3, 0, TAU), "K", s < 0.6 ? 5 : 3);
      line(arcPts(HIT[0], HIT[1] + 6, R, R * 0.3, 0, TAU), "W", s < 0.6 ? 2 : 1);
    }
    for (let i = 0; i < 5; i++) {
      const s = mod(t + i * 24 / 5 * 1, 24) / 24;
      const [fx, fy] = FROM[i];
      const u = 0.12 + s * s * 0.3 + s * 0.55;
      const x = fx + (HIT[0] - fx) * u, y = fy + (HIT[1] - 8 - fy) * u;
      const dx = fx - HIT[0], dy = fy - HIT[1] + 8, L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L, len = Math.min(36, u * L);
      poly([[x - uy * 7, y + ux * 7], [x + ux * len, y + uy * len], [x + uy * 7, y - ux * 7]], PAT[i], 2);
      line([[x + ux * 9, y + uy * 9], [x + ux * len * 0.7, y + uy * len * 0.7]], "W", 1);
      star(x, y, 12, 5.5, s * TAU * 2 / 5 - 1.571, PAT[i], 3);
      star(x, y, 5, 2.4, s * TAU * 2 / 5 - 1.571, "W", 1);
    }
    const b = mod(t, 8) / 8;
    star(HIT[0], HIT[1], 13 + b * 9, 6 + b * 3, -1.571, "W", 3);
    star(HIT[0], HIT[1], 6 + b * 3, 3, -0.94, 0.5, 1);
    for (let i = 0; i < 8; i++) {
      const a = Math.PI + i / 7 * Math.PI, r = 22 + b * 22;
      beads([[HIT[0] + Math.cos(a) * r * 1.4, HIT[1] + Math.sin(a) * r * 0.8, b < 0.5 ? 1.5 : 0.8]]);
    }
    twinkle(t, 0, 78, 45, 6, 24);
    twinkle(t, 8, 24, 100, 5, 24);
    twinkle(t, 16, 134, 102, 5, 24);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_rainbow_meteor_drop_mono;
},
function(){
const ui_web_focus_blur_lens_mono = (() => {
  // 焦点合わせUI　1bit 12fps 48コマ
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

  function lens(focus, t) {
    ell(78, 78, 41, 41, lam(64, 62, 52, 52, 0, 0.85), 3);
    ell(78, 78, 34, 34, "K", 0);
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * TAU + focus * 0.5;
      line([[78 + Math.cos(a) * 35, 78 + Math.sin(a) * 35], [78 + Math.cos(a) * 39, 78 + Math.sin(a) * 39]], "K", 1);
    }
    line(arcPts(78, 78, 31, 31, 0, TAU), "W", 1);
    const soft = 1 - focus;
    ell(78, 78, 27, 27, (x, y) => {
      // 中の景色：山と太陽。ピントが外れるほど砂目に
      const jx = x + Math.round((hash(x, y) - 0.5) * soft * 9), jy = y + Math.round((hash(y, x) - 0.5) * soft * 9);
      const m = Math.min(Math.abs(jx - 70) * 0.9 + 72, Math.abs(jx - 90) * 0.8 + 80);
      if (Math.hypot(jx - 91, jy - 64) < 6) return "W";
      if (jy > 92) return 0.8;
      if (jy > m) return jy < m + 5 ? "W" : 0.62;
      return 0.1 + (jy - 52) / 200;
    }, 1);
    line(arcPts(78, 78, 22, 22, 3.5, 4.5), "W", 3);
    dot(58, 87, "W"); dot(59, 89, "W");
  }
  function art(t) {
    const focus = t < 16 ? (1 - Math.cos(t / 16 * Math.PI)) / 2 : t < 34 ? 1 : t < 46 ? (1 + Math.cos((t - 34) / 12 * Math.PI)) / 2 : 0;
    lens(focus, t);
    const d = Math.round(66 - focus * 10);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const P = (u, v) => [78 + sx * (d - u), 78 + sy * (d - v)];
      poly([P(0, 0), P(27, 0), P(27, 9), P(9, 9), P(9, 27), P(0, 27)], (x, y) => (mod(x + y, 7) < 3 ? 0.75 : 0.25), 3);
      line([P(2, 24), P(2, 2), P(24, 2)], "W", 2);
    }
    // 周辺のぼけ玉（合焦で消える）
    const r = (1 - focus) * 7;
    if (r > 1) {
      for (const [x, y, k] of [[78, 22, 1], [134, 78, 0.8], [78, 134, 0.9], [22, 78, 0.7]]) {
        ell(x, y, r * k + 1, r * k + 1, 0.3, 2);
        ell(x - 1, y - 1, r * k * 0.4, r * k * 0.4, "W", 0);
      }
    } else {
      for (const [x0, y0, x1, y1] of [[78, 28, 78, 36], [78, 120, 78, 128], [28, 78, 36, 78], [120, 78, 128, 78]]) trace([[x0, y0], [x1, y1]], 2);
    }
    // 中心の照準点
    ell(78, 78, 4, 4, focus > 0.9 ? "W" : 0.5, 2);
    line(arcPts(78, 78, 10, 10, 0, TAU), "K", 3);
    line(arcPts(78, 78, 10, 10, 0, TAU), "W", 1);
    if (focus > 0.9) spark(78, 78, 5 + 7 * Math.max(0, Math.sin((t - 16) / 18 * Math.PI)));
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_focus_blur_lens_mono;
},
function(){
const magnetic_sand_hourglass_toy_mono = (() => {
  // 磁気砂時計　1bit 12fps 48コマ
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

  const WIDTH = [[24, 30], [30, 36], [40, 35], [50, 28], [58, 14], [64, 5], [70, 13], [80, 30], [92, 40], [104, 42], [114, 37]];
  function outline(inset) {
    const L = [], R = [];
    for (const [y, w] of WIDTH) { L.push([78 - Math.max(2, w - inset), y]); R.push([78 + Math.max(2, w - inset), y]); }
    return L.concat(R.reverse());
  }
  function glass() {
    poly(outline(0), "W", 3);
    line(outline(4).slice(6, 11), 0.35, 2);
    line(outline(4).slice(11, 16), 0.35, 2);
  }
  function frame() {
    box(38, 12, 80, 13, 4, (x, y) => (mod(y + Math.sin(x / 7), 4) < 1 ? 0.75 : 0.25), 3);
    line([[42, 14], [112, 14]], "W", 1);
    box(26, 115, 104, 27, 5, (x, y) => (mod(y + Math.sin(x / 11) * 2, 5) < 1 ? 0.85 : x > 108 ? 0.6 : 0.3), 3);
    line([[31, 118], [124, 118]], "W", 2);
    box(56, 124, 22, 12, 2, (x, y) => (((x + y) & 1) ? "K" : 0.7), 3);
    box(78, 124, 22, 12, 2, "W", 3);
    line([[77, 124], [77, 136]], "K", 2);
    for (const x of [36, 119]) { ell(x, 129, 3, 3, "W", 1); dot(x, 129, "K"); }
  }
  function art(t) {
    const ph = t / 48 * TAU;
    bake("glass", glass);
    // 上の砂
    const s = [[49, 42]];
    for (let x = 49; x <= 107; x += 6) s.push([x, 41 + Math.exp(-Math.pow((x - 78) / 11, 2)) * 9 + Math.sin(x / 7 + ph * 2)]);
    s.push([107, 42], [103, 50], [89, 57], [83, 63], [73, 63], [67, 57], [53, 50]);
    poly(s, (x, y) => (hash(x, y - (t >> 1)) > 0.92 ? "W" : "K"), 0);
    // 落ちる砂
    for (let i = 0; i < 26; i++) {
      const y = 62 + mod(i * 7 + t * 3.5, 36);
      const x = 78 + Math.round((hash(i, 3) - 0.5) * (1 + (y - 62) / 12));
      dot(x, y, "K"); dot(x, y + 1, "K"); if (i % 3 === 0) dot(x + 1, y, "K");
    }
    // 磁力で立つ針山
    const base = [[40, 114]];
    for (let x = 40; x <= 116; x += 4) base.push([x, 113 - Math.max(0, 1 - Math.pow((x - 78) / 38, 2)) * 14]);
    base.push([116, 114]);
    poly(base, "K", 0);
    for (let i = 0; i < 11; i++) {
      const u = (i - 5) / 5.3, x = 78 + u * 34, y = 112 - (1 - u * u) * 12;
      const h = (1 - Math.abs(u) * 0.55) * 19 * (1 + 0.28 * Math.sin(ph * 3 + i * 1.9));
      const a = -Math.PI / 2 + u * 0.95 + Math.sin(ph * 2 + i) * 0.07;
      const tx = x + Math.cos(a) * h, ty = y + Math.sin(a) * h;
      poly([[x - 4, y + 2], [tx, ty], [x + 4, y + 2]], "K", 0);
      line([[x - 1, y - 1], [x + (tx - x) * 0.55 - 1, y + (ty - y) * 0.55]], "W", 1);
      dot(tx, ty, "K");
    }
    for (let i = 0; i < 16; i++) dot(48 + hash(i, 9) * 60, 105 + hash(i, 5) * 8, "W");
    bake("frame", frame);
    line([[50, 29], [46, 38], [47, 46]], "W", 1);
    line([[51, 30], [48, 38]], 0.3, 1);
    line([[44, 88], [41, 98], [42, 108]], 0.45, 2);
    twinkle(t, 6, 57, 31, 6);
    twinkle(t, 28, 106, 90, 6);
    twinkle(t, 40, 100, 126, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_sand_hourglass_toy_mono;
},
function(){
const snowshoe_racing_pair_mono = (() => {
  // 競技スノーシュー　1bit 12fps 48コマ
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

  function shoe(cx) {
    const ring = [], deck = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU, c = Math.cos(a), s = Math.sin(a);
      const w = 27 * (s > 0 ? 1 - s * s * 0.38 : 1);
      ring.push([cx + c * w, 72 + s * 54]);
      deck.push([cx + c * (w - 8), 72 + s * 45]);
    }
    // 滑り止め爪
    for (const y of [42, 58, 90, 104]) {
      const w = y > 72 ? 24 : 26;
      for (const k of [-1, 1]) poly([[cx + k * w, y - 6], [cx + k * (w + 5), y], [cx + k * w, y + 5]], "W", 2);
    }
    poly(ring, (x, y) => {
      const u = (x - cx) / 27, v = (y - 72) / 54;
      return clamp(0.42 + u * 0.3 + v * 0.22);
    }, 3);
    line(ring.slice(17, 34).map(p => [cx + (p[0] - cx) * 0.86, 72 + (p[1] - 72) * 0.92]), "W", 2);
    poly(deck, "K", 2);
    poly(deck, (x, y) => (((x + y) & 3) === 0 && y % 2 === 0 ? "W" : "K"), 0);
    for (const y of [32, 104]) {
      line([[cx - 13, y], [cx, y + 10], [cx + 13, y]], "W", 2);
      line([[cx - 13, y + 10], [cx, y], [cx + 13, y + 10]], "W", 2);
    }
    // 固定ベルト
    box(cx - 13, 48, 27, 52, 9, lam(cx - 6, 62, 24, 42, 0.05, 0.65), 3);
    for (const y of [56, 74]) {
      box(cx - 20, y, 41, 8, 3, (x, yy) => (yy < y + 3 ? "W" : 0.5), 2);
      box(cx - 4, y + 1, 9, 6, 1, "W", 2);
      dot(cx, y + 4, "K");
    }
    box(cx - 8, 90, 17, 9, 4, "K", 1);
    line([[cx - 5, 93], [cx + 5, 93]], "W", 1);
    ell(cx, 46, 8, 5, 0.75, 2);
  }
  function art(t) {
    const ph = t / 48 * TAU * 2;
    for (const [cx, k] of [[45, 0], [111, Math.PI]]) {
      const s = Math.sin(ph + k), lift = Math.max(0, s) * 11;
      ell(cx, 136, 28 - lift * 0.7, 6 - lift * 0.25, (x, y) => (y > 136 ? 0.45 : 0.15), 2);
      bake("shoe" + cx, () => shoe(cx), 0, 3 - lift);
      // 踏みこみの雪けむり
      const q = mod(t - (k ? 0 : 12), 24) / 24;
      if (q < 0.65) {
        const list = [];
        for (let i = 0; i < 4; i++) {
          const side = i % 2 ? 1 : -1, v = 12 + (i > 1 ? 9 : 0);
          list.push([cx + side * (16 + q * v * 1.2), 134 - Math.sin(q / 0.65 * Math.PI) * (v - 2), q < 0.35 ? 3 - (i > 1 ? 1 : 0) : 1]);
        }
        beads(list);
      }
    }
    for (let i = 0; i < 7; i++) {
      const s = mod(t + i * 7, 48) / 48;
      const x = 16 + mod(i * 47, 124), y = 12 + s * 40 + (i % 3) * 22;
      if (Math.abs(x - 45) > 34 && Math.abs(x - 111) > 34) beads([[x + Math.sin(s * TAU) * 3, y, 1.5]]);
    }
    beads([[78, 14 + mod(t, 48) * 2.2, 1.5], [78 + Math.sin(ph) * 3, 14 + mod(t + 24, 48) * 2.2, 1]]);
    twinkle(t, 6, 24, 40, 6);
    twinkle(t, 30, 134, 50, 6);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return snowshoe_racing_pair_mono;
},
function(){
const striped_boatneck_shirt_mono = (() => {
  // 白地に紺縞の爽やかなバスクシャツ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  const hatch = (gap, dx, dy, w = 1, on = 1, off = 0) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? on : off);
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const sway = Math.sin(p), flap = y => Math.max(0, y - 46) / 84;
    const bend = (x, y) => Math.sin(p - y * 0.05) * 4.5 * flap(y);
    const lift = x => Math.sin(p * 2 - x * 0.085) * 2;
    // 紺の横縞。右側と折り目は網点で陰を付ける
    const cloth = (shade, off) => (x, y) => {
      const yy = y + off(x, y);
      const band = ((Math.round(yy) % 13) + 13) % 13;
      const s = shade(x, y);
      if (yy > 44 && band < 6) return s < 0.05 && band === 1 ? 0.75 : 1;
      return s;
    };
    for (const k of [-1, 1]) {
      const m = x => 78 + k * x;
      const dx = sway * 3.5 + k * Math.cos(p) * 1.5, dy = Math.sin(p + k) * 2;
      const sleeve = [[m(28), 29], [m(42), 34], [m(52) + dx * 0.5, 62], [m(61) + dx, 104 + dy], [m(46) + dx, 111 + dy], [m(39) + dx * 0.5, 76], [m(27), 57]];
      poly(sleeve, cloth((x, y) => (k < 0 ? 0 : 0.14) + (Math.abs(x - m(40 + (y - 30) * 0.14)) > 6 && x * k > (m(40 + (y - 30) * 0.14)) * k ? 0.2 : 0), (x, y) => -k * (x - 78) * 0.34 + 18), 2);
      poly([[m(61) + dx, 104 + dy], [m(46) + dx, 111 + dy], [m(48) + dx, 119 + dy], [m(62) + dx, 113 + dy]], hatch(3, 1, 0, 1, 0.9, k < 0 ? 0 : 0.15), 2);
      stroke([[m(46) + dx * 0.6, 66], [m(52) + dx * 0.7, 75]], 1, 2);
    }
    const hem = [];
    for (let i = 0; i <= 12; i++) {
      const x = 110 - i * 64 / 12;
      hem.push([x + bend(x, 128), 128 + lift(x)]);
    }
    const body = [[46, 28], [55, 23], [63, 28], [72, 31], [84, 31], [93, 28], [101, 23], [110, 28], [106, 57], [105 + bend(105, 90), 92], ...hem, [51 + bend(51, 90), 92], [50, 57]];
    poly(body, cloth((x, y) => {
      const u = x - bend(x, y);
      if (u > 96 + Math.sin(y * 0.07) * 3) return 0.3;
      if (u > 88 && y > 50) return 0.12;
      if (Math.abs(u - 66 - (y - 60) * 0.22) < 2.5 && y > 62 && y < 112) return 0.3;
      return 0;
    }, (x, y) => Math.sin(p - x * 0.07) * 1.5 * flap(y)), 2);
    // 襟ぐりの内側
    poly([[55, 23], [66, 20], [90, 20], [101, 23], [93, 28], [84, 31], [72, 31], [63, 28]], hatch(3, 1, 1, 1, 1, 0.3), 2);
    stroke(bez([57, 25], [68, 35], [88, 35], [99, 25]), 0, 2);
    stroke(bez([56, 27], [68, 39], [88, 39], [100, 27]), 1, 1);
    stroke([[50, 33], [53, 57]], 1, 1); stroke([[106, 33], [103, 57]], 1, 1);
    stroke(hem.map(q => [q[0], q[1] - 5]), 1, 1);
    stroke([[73, 95], [79 + bend(80, 112), 115]], 1, 1);
    twinkle(t, 6, 124, 24, 6);
    twinkle(t, 30, 30, 132, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return striped_boatneck_shirt_mono;
},
function(){
const guarana_berry_soda_mono = (() => {
  // 赤い実の泡が弾ける南米ガラナソーダ杯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  function grad(ax, ay, bx, by, t0, t1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    // グラス
    const glass = [[34, 44], [108, 44], [99, 132], [94, 138], [48, 138], [43, 132]];
    poly(glass, (x, y) => (x < 46 + (y - 44) * 0.09 ? 0.12 : 0), 2);
    const surf = x => 59 + Math.sin(p * 2 + x * 0.14) * 1.6;
    const liquid = [];
    for (let x = 39; x <= 103; x += 4) liquid.push([x, surf(x)]);
    liquid.push([96, 128], [92, 132], [50, 132], [46, 128]);
    poly(liquid, (x, y) => {
      const u = (x - 71) / 33;
      let d = 0.36 + 0.34 * clamp((u + 0.2)) + 0.2 * clamp((y - 88) / 44);
      if (u < -0.45 && u > -0.7) d = 0.12;
      if (u > 0.78) d = 0.3;
      return d;
    }, 1);
    stroke(liquid.slice(0, 17), 1, 2);
    for (let x = 41; x < 101; x += 7) ell(x + 2, surf(x) - 3 - (x % 3), 3.5, 3, 0, 1);
    // 炭酸の泡
    for (let i = 0; i < 17; i++) {
      const u = ((t + i * 17) % 24) / 24;
      const x = 48 + (i * 23) % 46 + Math.sin(u * TAU + i) * 2, y = 128 - u * 66;
      const r = 1.2 + (i % 3) * 0.8 + u * 0.8;
      ell(x, y, r, r, 0, 1);
      if (r > 2.4) px(x + 1, y + 1, 1);
    }
    // 氷とガラスの反射
    poly([[52, 68], [68, 65], [71, 80], [56, 83]], (x, y) => ((x + y) % 7 < 2 ? 0 : 0.2), 1);
    stroke([[55, 71], [65, 69]], 0, 2);
    stroke([[41, 50], [48, 126]], 0, 3);
    stroke([[52, 112], [53, 125]], 0, 2);
    stroke([[101, 51], [95, 118]], 0, 1);
    ell(71, 44, 37, 4.5, (x, y) => (y > 44 ? null : 0), 2);
    stroke(arc(71, 44, 37, 4.5, 0, Math.PI), 1, 2);
    stroke(arc(71, 139, 25, 3, 0.1, Math.PI - 0.1), 1, 2);
    // 水面で弾ける泡
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % 24, x = 46 + i * 16;
      if (u < 10) {
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI * (0.1 + k * 0.2), r = 3 + u * 0.9;
          ell(x + Math.cos(a) * r, 46 + Math.sin(a) * r * 1.5, u < 6 ? 1.4 : 0.8, u < 6 ? 1.4 : 0.8, 0, 1);
        }
      }
    }
    // 縁のガラナの実
    const bob = Math.round(Math.sin(p) * 1.2);
    wire(bez([104, 45], [112, 30], [116, 20], [130, 16]), 2, 0.7);
    poly([[118, 21], [128, 11], [143, 13], [135, 24], [124, 26]], grad(120, 24, 140, 12, 0.3, 0.75), 2);
    stroke([[119, 21], [140, 14]], 0, 1);
    const fruit = (x, y, r) => {
      ell(x, y, r, r, sph(x, y, r, r, 0.3, 1), 2);
      ell(x - 1, y + 1, r * 0.66, r * 0.58, sph(x - 1, y + 1, r * 0.66, r * 0.58, 0, 0.4), 1);
      ell(x - 2, y + 2, r * 0.33, r * 0.33, 1, 0);
      px(x - 3, y + 1, 0); px(x - 2, y + 1, 0);
      ell(x - r * 0.5, y - r * 0.62, 1.6, 1, 0, 0);
    };
    fruit(110, 43 + bob, 11);
    fruit(127, 36 - bob, 9);
    fruit(123, 56 + bob, 9);
    twinkle(t, 10, 30, 30, 6);
    twinkle(t, 34, 120, 98, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return guarana_berry_soda_mono;
},
function(){
const beaded_curtain_arch_mono = (() => {
  // 虹色の木玉が揺れる入り口のビーズのれん　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  const rect = (x, y, w, h, tone, lw = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  const cylX = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.85);
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => {
    const f = cylX(y0, y1, lo, hi);
    return (x, y) => f(y);
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const tones = [
      (cx, cy) => sph(cx, cy, 5, 5, 0.45, 1),
      (cx, cy) => (x, y) => (y - cy + x - cx > 2 ? 0.5 : (x + y * 2) % 4 === 0 ? 1 : 0.1),
      (cx, cy) => sph(cx, cy, 5, 5, 0, 0.3),
      (cx, cy) => (x, y) => ((y + 100) % 3 === 0 ? 1 : x - cx > 1 ? 0.45 : 0),
      (cx, cy) => sph(cx, cy, 5, 5, 0.15, 0.75)
    ];
    for (let i = 0; i < 11; i++) {
      const x0 = 28 + i * 10;
      const a = Math.abs(i - 5) / 5;
      const n = Math.round(4 + Math.pow(a, 1.7) * 6.4);
      const pos = d => [x0 + Math.sin(p - i * 0.55 + d * 0.022) * 4.5 * Math.pow(d / 112, 1.2), 28 + d];
      const s = [];
      for (let d = 0; d <= n * 10.4; d += 5) s.push(pos(d));
      stroke(s, 1, 2);
      for (let j = 0; j < n; j++) {
        const q = pos(8 + j * 10.4), cx = Math.round(q[0]), cy = Math.round(q[1]);
        const k = (j + Math.abs(i - 5)) % 5;
        ell(cx, cy, 4.6, 4.8, tones[k](cx, cy), 1);
        px(cx - 2, cy - 2, 0); px(cx - 1, cy - 2, 0); px(cx - 2, cy - 1, 0);
      }
      const e = pos(8 + n * 10.4 - 3);
      poly([[e[0] - 1, e[1]], [e[0] + 1, e[1]], [e[0] + 3, e[1] + 6], [e[0] - 3, e[1] + 6]], 1, 0);
    }
    // 木の横桟
    rect(18, 15, 120, 12, cylY(15, 27, 0.15, 0.9), 2);
    for (const [a, b, y] of [[24, 52, 19], [60, 76, 23], [70, 118, 18], [104, 132, 22]]) stroke(bez([a, y], [a + 10, y - 2], [b - 10, y + 2], [b, y]), 1, 1);
    for (const x of [19, 137]) {
      ell(x, 21, 5, 9, sph(x, 21, 5, 9, 0.1, 0.8), 2);
      ell(x, 21, 1.5, 3, 1, 0);
    }
    for (let i = 0; i < 11; i++) ell(28 + i * 10, 27, 2, 1.6, 0, 1);
    twinkle(t, 4, 38, 100, 5);
    twinkle(t, 28, 111, 60, 5);
    twinkle(t, 16, 78, 118, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return beaded_curtain_arch_mono;
},
function(){
const quilt_batting_roll_mono = (() => {
  // ふんわり真っ白な中綿キルト芯のロール　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function put(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = layers[key] = g;
      g = prev;
    }
    const fx = typeof ox === "function", fy = typeof oy === "function";
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const X = x - Math.round(fx ? ox(x, y) : ox), Y = y - Math.round(fy ? oy(x, y) : oy);
        const v = L[Y * S + X];
        if (v) g[y * S + x] = v;
      }
    }
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const br = Math.sin(p);
    // めくれた端のシート
    const tip = Math.sin(p - 0.8) * 3;
    const flap = [[44, 108], [118, 90], [132, 106], [144, 120 + tip], [136, 124 + tip * 1.4], [100, 134 + tip * 0.5], [62, 141], [40, 130]];
    poly(flap, (x, y) => (y < 112 - (x - 44) * 0.24 + 6 ? 0.45 : 0.04 + 0.14 * clamp((x - 70) / 70)), 2);
    stroke(bez([44, 133], [72, 139], [110, 128], [141, 120 + tip]), 1, 1);
    for (let i = 0; i < 70; i++) {
      const x = 52 + hash(i, 3) * 80, y = 118 + hash(i, 9) * 18 - (x - 52) * 0.2;
      stroke([[x, y], [x + 2, y - 1]], 1, 1);
    }
    put("roll", roll, 0, x => Math.sin(p + x * 0.05) * 1.6);
    twinkle(t, 8, 134, 22, 6);
    twinkle(t, 32, 20, 32, 5);
  }
  // ロール本体（綿の凹凸を輪郭→塗りの順で描く）
  function roll() {
    const br = 0, bumps = [];
    for (let i = 0; i <= 8; i++) {
      const x = 44 + i * 10.4, w = Math.sin(i * 2.1) * 1.1;
      bumps.push([x, 46 - i * 1.9 - w, 11], [x + 3, 102 - i * 2.3 + w, 11]);
    }
    const trunk = [[40, 45], [126, 28 - br], [134, 40], [136, 70], [130, 86 + br], [44, 112]];
    for (const b of bumps) ell(b[0], b[1], b[2], b[2], 1, 2);
    poly(trunk, 1, 2);
    const shade = (x, y) => {
      const v = (y - (74 - (x - 40) * 0.2)) / 40;
      return clamp((v - 0.05) * 0.85) + (v < -0.75 ? 0.08 : 0);
    };
    for (const b of bumps) ell(b[0], b[1], b[2], b[2], shade, 0);
    poly(trunk, shade, 0);
    for (let i = 0; i < 5; i++) {
      const y = 52 + i * 12;
      stroke(bez([58, y + 3], [78, y - 6 + br], [100, y - 2], [126, y - 20 + i]), (x, yy) => ((x + yy) % 3 ? 0 : 1), 1);
    }
    for (let i = 0; i < 9; i++) {
      const x = 56 + i * 8.5, y = 41 - i * 1.7 + (i % 3) * 3;
      stroke(arc(x, y, 5, 4, 0.3, 2.4, 8), 1, 1);
      stroke(arc(x + 4, y + 47 - i * 0.5, 6, 4, 0.4, 2.5, 8), 1, 1);
    }
    // 渦巻きの断面
    const cx = 42, cy = 79, R = 33 + br * 0.8;
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * TAU;
      ell(cx + Math.cos(a) * 21, cy + Math.sin(a) * (R - 7), 8, 8, 1, 2);
    }
    ell(cx, cy, 23, R - 4, 1, 2);
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * TAU;
      ell(cx + Math.cos(a) * 21, cy + Math.sin(a) * (R - 7), 8, 8, 0, 0);
    }
    ell(cx, cy, 23, R - 4, 0, 0);
    const sp = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, a = u * TAU * 2.6 + 1.2, r = 2 + u * 23;
      sp.push([cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 1.15]);
    }
    stroke(sp.map(q => [q[0] + 2, q[1] + 2]), 0.45, 4);
    stroke(sp, 1, 2);
    ell(cx - 1, cy, 3, 4, 0.8, 0);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return quilt_batting_roll_mono;
},
function(){
const kokyu_bowed_lute_mono = (() => {
  // 弓で弾く日本唯一の擦弦楽器胡弓　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(N), list = new Int32Array(N), discs = {}, layers = {};
  let count = 0, clip = false;

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 濃さ d（0=白, 1=黒）を網点へ
  const ink = (d, x, y) => (d > BM[(y & 3) * 4 + (x & 3)] ? 1 : 2);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function px(x, y, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = ink(d, x, y);
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
    return (discs[r] = o);
  }
  function add(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (msk[i] || (clip && !g[i])) return;
    msk[i] = 1; list[count++] = i;
  }
  function flush(tone, lw) {
    if (lw > 0) {
      const r = disc(lw);
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let n = 0; n < r.length; n++) {
          const X = x + r[n][0], Y = y + r[n][1];
          if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    const f = typeof tone === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0, d = f ? tone(x, y) : tone;
      if (d !== null) g[i] = ink(d, x, y);
      msk[i] = 0;
    }
    count = 0;
  }
  function poly(p, tone, lw = 2) {
    clip = lw === "in";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  const rect = (x, y, w, h, tone, lw = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], tone, lw);
  function ell(cx, cy, rx, ry, tone, lw = 2, a = 0) {
    clip = lw === "in";
    const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.35), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.35);
        if (u * u + v * v <= 1) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, lw = 2) {
    clip = lw === "in";
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
    flush(tone, clip ? 0 : lw);
  }
  function stroke(p, tone = 1, w = 1) {
    const r = w >= 3 ? disc((w - 1) / 2) : w === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        for (let j = 0; j < r.length; j++) px(x + r[j][0], y + r[j][1], tone);
      }
    }
  }
  function wire(p, w, tone = 0) { stroke(p, 1, w + 2); stroke(p, tone, w); }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
      p.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const cylX = (x0, x1, lo = 0, hi = 0.8) => x => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.85);
  };
  const cylY = (y0, y1, lo = 0, hi = 0.8) => {
    const f = cylX(y0, y1, lo, hi);
    return (x, y) => f(y);
  };
  function grad(ax, ay, bx, by, t0, t1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => t0 + (t1 - t0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  const hatch = (gap, dx, dy, w = 1, on = 1, off = 0) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? on : off);
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1); px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1); px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 0); px(x, y + i, 0); }
    if (r > 3) { px(x - 1, y - 1, 0); px(x + 1, y - 1, 0); px(x - 1, y + 1, 0); px(x + 1, y + 1, 0); }
  }
  function twinkle(t, at, x, y, r = 5) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.55, 0.4, 0.25][d]);
  }
  function show() {
    for (let i = S; i < N - S; i++) {
      if (!g[i] && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) g[i] = 1;
    }
    for (let i = 0; i < N; i++) screen[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(image, 0, 0);
  }

  function art(t, p) {
    const shift = Math.sin(p) * 8;
    // 中子先
    cap(72, 130, 72, 143, 3, 2, cylX(69, 76, 0, 0.8), 2);
    ell(72, 143, 3, 2, 1, 1);
    // 胴
    const bodyPts = [[52, 78], [62, 75], [83, 75], [93, 78], [97, 90], [97, 119], [93, 129], [83, 132], [62, 132], [52, 129], [48, 119], [48, 90]];
    poly(bodyPts, hatch(4, 1, 1, 2, 0.85, 0.55), 3);
    poly([[56, 81], [65, 79], [80, 79], [89, 81], [92, 91], [92, 117], [89, 125], [80, 128], [65, 128], [56, 125], [53, 117], [53, 91]], grad(56, 82, 92, 128, 0, 0.28), 2);
    for (const [x, y] of [[50, 84], [50, 124], [94, 84], [94, 124]]) ell(x, y, 1.5, 1.5, 0, 0);
    // 棹
    poly([[68, 27], [77, 27], [76, 82], [69, 82]], (x, y) => (x === 70 ? 0 : 1), 2);
    // 天神と糸巻
    poly([[67, 29], [67, 17], [71, 11], [80, 9], [85, 13], [79, 15], [78, 29]], (x, y) => (x + y < 90 && x < 72 ? 0.4 : 1), 2);
    for (const [y, k] of [[18, -1], [24, 1], [31, -1], [37, 1]]) {
      cap(72 + k * 5, y, 72 + k * 17, y - 2, 2, 3.5, cylY(y - 5, y + 3, 0.1, 1), 2);
      ell(72 + k * 18, y - 2, 2, 3.5, 0.2, 1);
    }
    rect(69, 111, 9, 3, 0, 1);
    // 弦
    const vib = y => Math.sin((y - 34) / 80 * Math.PI) * Math.sin(p * 8) * 1.4;
    for (const x of [70, 73, 76]) {
      const s = [];
      for (let y = 30; y <= 112; y += 4) s.push([x + vib(y) * (x === 73 ? -1 : 1), y]);
      s.push([x, 114]);
      wire(s, 1, 0);
    }
    poly([[68, 122], [79, 122], [74, 131]], 1, 1);
    stroke([[69, 114], [72, 122]], 1, 1); stroke([[77, 114], [75, 122]], 1, 1);
    // 弓
    const bx = 22 + shift, by = 107;
    const hairY = u => by - u * 24;
    const hair = [[bx + 8, hairY(0.05)], [bx + 103, hairY(1)]];
    wire(hair, 3, (x, y) => ((x - shift * 1 + 200) % 5 === 0 ? 0.6 : 0));
    const stick = bez([bx, by - 9], [bx + 33, by - 29], [bx + 70, by - 40], [bx + 107, hairY(1) - 6], 30);
    wire(stick, 3, 1);
    stroke(stick.slice(2, 28).map(q => [q[0], q[1] - 1]), 0.3, 1);
    wire([hair[1], [bx + 108, hairY(1) - 7]], 3, 0.7);
    cap(bx + 1, by - 7, bx + 14, by - 4, 3.5, 3.5, hatch(3, 1, 0, 1, 1, 0), 2);
    for (let k = 0; k < 3; k++) wire([[bx + 6, by + 1], [bx + 1 + k * 3, by + 10 + Math.sin(p + k) * 2]], 1, 0.3);
    // 響き
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48, r = 8 + u * 22;
      if (u < 0.8) {
        wire(arc(100, 104, r + 4, r, -0.55, 0.55, 10), 1, 0);
        wire(arc(46, 56, r, r, Math.PI - 0.5, Math.PI + 0.5, 10), 1, 0);
      }
    }
    twinkle(t, 14, 100, 30, 6);
    twinkle(t, 38, 34, 130, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t, t / 48 * TAU);
    show();
    return canvas;
  };
})();
return kokyu_bowed_lute_mono;
}
]);
