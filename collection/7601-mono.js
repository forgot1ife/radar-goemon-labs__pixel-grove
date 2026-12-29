window.pixelBatch("7601-mono",[
function(){
const tartan_wool_bolt_mono = (() => {
  // タータンチェックの反物　1bit 12fps 48コマ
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

  // 格子織り。u,v は布目の座標、sh は陰の足し分
  function plaid(u, v, sh, x, y) {
    const a = mod(u, 30), b = mod(v, 30);
    if ((a >= 20 && a < 22) || (b >= 20 && b < 22)) return sh > 0.25 ? 0.12 : "W";
    if ((a >= 26 && a < 27) || (b >= 26 && b < 27)) return "K";
    const da = a < 11, db = b < 11;
    if (da && db) return ((x + y) % 5 === 0) ? 0.5 : "K";
    if (da || db) return clamp((((x - y) % 3 + 3) % 3 === 0 ? 1 : 0.62) + sh * 0.5);
    return clamp(0.2 + sh + (((x + y) & 3) === 0 ? 0.12 : 0));
  }
  function roll() {
    const cy = 40;
    poly([[34, 16], [130, 16], [136, 24], [138, 40], [136, 56], [130, 64], [34, 64]], (x, y) => {
      const s = clamp((y - cy) / 24 * 0.5 + 0.5);
      const v = Math.asin(Math.max(-1, Math.min(1, (y - cy) / 25))) * 24;
      return plaid(x + 4, v + 6, s < 0.2 ? 0.05 : Math.abs(s - 0.3) * 0.7 - 0.08, x, y);
    }, 3);
    line([[40, 23], [126, 23]], "W", 1);
    ell(32, 40, 13, 24, lam(32, 40, 20, 34, 0.05, 0.55), 3);
    const sp = [];
    for (let i = 0; i <= 90; i++) {
      const a = i / 90 * TAU * 2.6, r = 1 - i / 100;
      sp.push([32 + Math.cos(a) * 11 * r, 40 + Math.sin(a) * 21 * r]);
    }
    line(sp, "K", 2);
    ell(32, 40, 2.5, 5, "K", 0);
  }
  function cloth(t) {
    const ph = t / 24 * TAU;
    const wave = y => Math.sin(y / 11 - ph) * 4.5 * clamp((y - 58) / 60);
    const lift = x => Math.sin(x / 15 - ph) * 3.5;
    const left = [], right = [], bot = [];
    for (let y = 56; y <= 116; y += 6) {
      left.push([40 + wave(y), y]);
      right.push([136 + wave(y + 8), y]);
    }
    for (let x = 40; x <= 136; x += 8) bot.push([x + wave(120), 122 + lift(x)]);
    // 端のふさ
    for (let x = 43; x <= 134; x += 6) {
      const bx = x + wave(120), by = 120 + lift(x), sw = Math.sin(ph + x / 9) * 2;
      line([[bx, by], [bx + sw * 0.5, by + 9], [bx + sw, by + 17]], "K", 5);
      line([[bx, by + 2], [bx + sw * 0.5, by + 9], [bx + sw, by + 14]], (x % 12 < 6) ? "W" : 0.4, 2);
    }
    poly(left.concat(bot, right.reverse()), (x, y) => {
      const u = x - wave(y), fold = Math.sin((u - 40) / 15 - ph * 1) * 0.16;
      const top = y < 70 ? (70 - y) / 14 * 0.4 : 0;
      return plaid(u - 2, y - lift(x) * clamp((y - 60) / 50) - 2, fold + top, x, y);
    }, 3);
  }
  function art(t) {
    bake("c" + t % 24, () => cloth(t % 24));
    bake("roll", roll);
    line([[41, 65], [133, 65]], "K", 2);
    twinkle(t, 6, 58, 22, 6);
    twinkle(t, 30, 112, 27, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tartan_wool_bolt_mono;
},
function(){
const daegeum_bamboo_flute_mono = (() => {
  // テグム　1bit 12fps 48コマ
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

  const A = [22, 127], B = [128, 25];
  const at = (s, off) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    return [A[0] + dx * s + (-dy / L) * (off || 0), A[1] + dy * s + (dx / L) * (off || 0)];
  };
  const TILT = Math.atan2(B[1] - A[1], B[0] - A[0]);
  function flute() {
    const shade = cyl(A[0], A[1], B[0], B[1], 11, 0, 0.75);
    cap(A[0], A[1], B[0], B[1], 11.5, 10, (x, y) => {
      const d = shade(x, y), u = (x - y), v = x + y;
      return d < 0.5 && hash(u >> 3, v >> 1) > 0.86 ? Math.max(0.4, d) : d + 0.08;
    }, 3);
    for (const s of [0.09, 0.3, 0.52, 0.93]) {
      const p = at(s, -11), q = at(s, 11), m = at(s, 0);
      line([p, at(s + 0.012, 0), q], "K", 4);
      line([at(s + 0.028, -9), at(s + 0.04, 0), at(s + 0.028, 9)], "W", 2);
      dot(m[0], m[1], "K");
    }
    for (const s of [0.16, 0.23, 0.37, 0.44]) {
      const p = at(s, -2);
      ell(p[0], p[1], 3.6, 2.8, "K", 0, TILT);
      line(arcPts(p[0], p[1], 4.5, 3.8, 0.1, 2.2), "W", 1);
    }
    // 清孔（膜を張った響き穴）
    const c = at(0.65, -1);
    ell(c[0], c[1], 11, 7, "W", 3, TILT);
    ell(c[0], c[1], 8.5, 4.8, (x, y) => ((x + y) % 4 === 0 || (x - y + 156) % 4 === 0 ? "K" : "W"), 0, TILT);
    for (const s of [0.57, 0.73]) line([at(s, -12), at(s, 11)], "K", 5), line([at(s, -9), at(s, 3)], "W", 1);
    const m = at(0.83, -2);
    ell(m[0], m[1], 6, 4.2, "K", 0, TILT);
    line(arcPts(m[0], m[1], 7, 5.5, 0, 2.4), "W", 2);
    line([at(0.02, 6), at(0.9, 6)], 0.85, 1);
  }
  function art(t) {
    const ph = t / 48 * TAU, c = at(0.65, -1), m = at(0.83, -2);
    bake("flute", flute);
    // 赤い房
    const k = at(0.05, 8), sw = Math.sin(ph) * 3;
    line([k, [k[0] + 9 + sw, k[1] + 4]], "K", 3);
    ell(k[0] + 11 + sw, k[1] + 6, 3.5, 3.5, 0.3, 2);
    poly([[k[0] + 8 + sw, k[1] + 9], [k[0] + 14 + sw, k[1] + 9], [k[0] + 17 + sw * 1.8, k[1] + 17], [k[0] + 8 + sw * 1.8, k[1] + 18]],
      (x, y) => ((x - Math.round(sw)) % 3 === 0 ? "K" : 0.35), 2);
    for (let i = 0; i < 2; i++) {
      const s = mod(t + i * 12, 24) / 24, r = 13 + s * 26;
      if (s < 0.9) {
        trace(arcPts(c[0], c[1], r, r, 3.55, 4.4 - s * 0.2), s < 0.6 ? 2 : 1);
        trace(arcPts(m[0], m[1], r * 0.82, r * 0.82, 5.15, 6.05 - s * 0.2), s < 0.6 ? 2 : 1);
      }
    }
    const note = (x, y) => {
      cap(x + 5, y - 12, x + 5, y + 2, 1.5, 1.5, "W", 2);
      cap(x + 6, y - 12, x + 12, y - 8, 1.5, 1.5, "W", 2);
      ell(x + 1, y + 3, 5, 3.6, "W", 2, -0.4);
    };
    note(34, 52 + Math.round(Math.sin(ph) * 4));
    note(112, 100 + Math.round(Math.sin(ph + 2.5) * 4));
    twinkle(t, 10, c[0] - 3, c[1] - 2, 6);
    twinkle(t, 34, 60, 30, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daegeum_bamboo_flute_mono;
},
function(){
const dice_tower_castle_mono = (() => {
  // ダイスタワー　1bit 12fps 48コマ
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

  function tray() {
    poly([[24, 116], [132, 116], [140, 134], [16, 134]], 0.15, 3);
    poly([[26, 119], [130, 119], [137, 131], [19, 131]], (x, y) => (hash(x, y) > 0.82 ? "K" : 0.55), 2);
    poly([[16, 134], [140, 134], [139, 142], [17, 142]], (x, y) => ((y - (hash(x >> 4, 1) * 3 | 0)) % 3 === 0 ? 0.9 : 0.4), 3);
    line([[18, 135], [138, 135]], "W", 1);
  }
  function tower() {
    const stone = (x0, x1, lo) => (x, y) => {
      const row = (y - 4) / 11 | 0, off = row % 2 ? 9 : 0;
      if ((y - 4) % 11 === 0 || (x + off) % 18 === 0) return "K";
      if ((y - 4) % 11 === 1) return "W";
      const u = (x - x0) / (x1 - x0);
      return clamp(lo + Math.max(0, u - 0.45) * 1.1 + (hash(x >> 1, y >> 1) > 0.9 ? 0.3 : 0));
    };
    box(30, 44, 56, 82, 1, stone(30, 86, 0.1), 3);
    poly([[24, 34], [92, 34], [92, 46], [86, 52], [30, 52], [24, 46]], stone(24, 92, 0.05), 3);
    for (const x of [24, 52, 79]) box(x, 20, 14, 15, 1, stone(x - 20, x + 16, 0.12), 3);
    line([[27, 36], [89, 36]], "W", 1);
    line([[27, 46], [89, 46]], "K", 2);
    box(52, 60, 13, 18, 6, "K", 2);
    line([[58, 62], [58, 77]], "W", 1); line([[53, 68], [64, 68]], "W", 1);
    // 下の門
    box(42, 90, 32, 36, 15, 0.25, 2);
    box(46, 94, 24, 32, 11, "K", 1);
    line([[50, 100], [50, 122]], 0.55, 1); line([[58, 96], [58, 112]], 0.55, 1); line([[66, 100], [66, 122]], 0.55, 1);
    poly([[46, 116], [70, 116], [78, 126], [38, 126]], (x, y) => (y % 4 === 0 ? "K" : 0.2), 2);
  }
  function die(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    poly([P(-10, -7), P(-7, -10), P(7, -10), P(10, -7), P(10, 7), P(7, 10), P(-7, 10), P(-10, 7)], 0.5, 3);
    line([P(-7, -8), P(7, -8)], "W", 2);
    line([P(-8, -7), P(-8, 6)], "W", 1);
    for (const [u, v] of [[-4, -4], [0, 0], [4, 4]]) { const q = P(u, v); ell(q[0], q[1], 2.2, 2.2, "W", 1); }
  }
  function art(t) {
    const ph = t / 48 * TAU;
    bake("tray", tray);
    if (t < 12) die(57, 23 + t * t * 0.18, t * 0.32);
    const shake = t >= 10 && t < 19 ? (t % 2 ? 1 : -1) : 0;
    bake("tower", tower, shake, 0);
    // 旗
    cap(104, 14, 104, 112, 1.5, 1.5, 0.3, 2);
    ell(104, 13, 3, 3, "W", 2);
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) {
      const w = Math.sin(i * 0.75 - ph * 3) * 3.5 * (i / 8);
      top.push([107 + i * 4, 18 + w + i * 0.5]);
      bot.push([107 + i * 4, 40 + w - i * 0.6]);
    }
    poly(top.concat(bot.reverse()), (x, y) => (Math.sin((x - 107) * 0.75 - ph * 3) > 0.3 ? 0.75 : 0.4), 3);
    ell(120, 29 + Math.sin(2.4 - ph * 3) * 1.5, 4.5, 4.5, "W", 1);
    if (shake) { trace([[20, 58], [15, 64], [20, 70]], 1); trace([[94, 76], [99, 82], [94, 88]], 1); }
    if (t >= 18) {
      const k = t - 18;
      let x = 58, y = 110, a = 0;
      if (k < 10) { const s = k / 10; x = 58 + 38 * s; y = 108 + 14 * s * s - 14 * Math.sin(s * Math.PI); a = s * Math.PI; }
      else if (k < 18) { const s = (k - 10) / 8; x = 96 + 20 * s; y = 122 - 12 * Math.sin(s * Math.PI); a = Math.PI + s * Math.PI / 2; }
      else { const s = clamp((k - 18) / 5); x = 116 + 7 * s; y = 122; a = Math.PI * 1.5 + s * Math.PI / 2; }
      if (k < 27) die(x, y, a);
      else spark(123, 121, (30 - k) * 4);
      if (k === 10 || k === 11 || k === 18 || k === 19) {
        const px = k < 15 ? 96 : 116;
        trace([[px - 13, 128], [px - 19, 125]], 1); trace([[px + 13, 128], [px + 19, 125]], 1);
      }
    }
    twinkle(t, 2, 33, 25, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dice_tower_castle_mono;
},
function(){
const electric_sake_warmer_mono = (() => {
  // 電気酒燗器　1bit 12fps 48コマ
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

  function pot() {
    ell(78, 122, 56, 18, "K", 3);
    poly([[22, 94], [134, 94], [134, 122], [22, 122]], (x, y) => {
      const u = (x - 22) / 112;
      return clamp(0.08 + Math.abs(u - 0.3) * 1.5);
    }, 3);
    ell(78, 121, 56, 17, (x, y) => (y > 121 ? clamp(0.1 + Math.abs((x - 22) / 112 - 0.3) * 1.5) : null), 0);
    line(arcPts(78, 112, 56, 18, 0.05, Math.PI - 0.05), "K", 3);
    line(arcPts(78, 116, 56, 18, 0.1, Math.PI - 0.1), "W", 1);
    ell(78, 94, 56, 19, lam(62, 86, 90, 46, 0.02, 0.5), 3);
    ell(78, 94, 47, 14, "K", 0);
  }
  function water(t) {
    ell(78, 95, 44, 12, (x, y) => {
      const d = Math.hypot((x - 78) / 44, (y - 95) / 12);
      const w = mod(d * 3.2 - t / 16, 1);
      return w < 0.16 && d > 0.5 ? "W" : 0.34;
    }, 0);
  }
  function bottle() {
    const body = lam(72, 66, 34, 42, 0, 0.62);
    poly([[69, 34], [87, 34], [86, 43], [90, 51], [101, 62], [104, 76], [101, 90], [95, 100], [61, 100], [55, 90], [52, 76], [55, 62], [66, 51], [70, 43]], body, 3);
    ell(78, 34, 12, 5, "W", 3);
    ell(78, 34, 7, 2.6, "K", 0);
    // 藍の帯もよう
    for (const [dy, w] of [[62, 2], [84, 2]]) line(arcPts(78, dy - 6, 27, 9, 0.35, Math.PI - 0.35), "K", w);
    for (let i = -3; i <= 3; i++) {
      const x = 78 + i * 7.5, y = 77 - Math.abs(i) * 1.1;
      line([[x - 3, y], [x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]], "K", 1);
      dot(x, y, "K");
    }
    line([[62, 62], [59, 70], [59, 80]], "W", 3);
    line([[72, 40], [72, 47]], "W", 2);
  }
  function art(t) {
    const ph = t / 48 * TAU;
    bake("pot", pot);
    water(t);
    bake("bottle", bottle);
    // 手前の水ぎわと縁
    line(arcPts(78, 93, 26, 8, 0.15, Math.PI - 0.15), "K", 3);
    line(arcPts(78, 96, 27 + Math.sin(ph * 2), 8, 0.3, Math.PI - 0.3), "W", 2);
    // 操作部
    ell(62, 123, 9, 9, lam(59, 120, 12, 12, 0, 0.6), 3);
    line([[62, 123], [62 + Math.cos(-2.2) * 8, 123 + Math.sin(-2.2) * 8]], "K", 2);
    box(86, 120, 20, 9, 4, "W", 2);
    if (mod(t, 16) < 10) box(89, 122, 7, 5, 2, "K", 0); else box(89, 122, 7, 5, 2, 0.4, 0);
    steam(78, 27, 19, t, 0);
    steam(40, 86, 40, t, 1);
    steam(118, 86, 40, t, 2);
    twinkle(t, 14, 96, 64, 5);
    twinkle(t, 36, 36, 116, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_sake_warmer_mono;
},
function(){
const paint_tube_wringer_mono = (() => {
  // 絵の具しぼり　1bit 12fps 48コマ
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

  function gear(cx, cy, a) {
    const p = [];
    for (let i = 0; i < 32; i++) {
      const q = a + i / 32 * TAU, r = (i % 4 < 2) ? 16 : 12;
      p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
    }
    poly(p, lam(cx, cy, 18, 18, 0, 0.7), 3);
    ell(cx, cy, 6, 6, "W", 2);
    line([[cx - Math.cos(a) * 4, cy - Math.sin(a) * 4], [cx + Math.cos(a) * 4, cy + Math.sin(a) * 4]], "K", 2);
  }
  function lower() {
    const skin = cyl(72, 90, 72, 140, 30, 0.3, 0.92);
    poly([[46, 92], [98, 92], [96, 118], [86, 128], [58, 128], [48, 118]], skin, 3);
    poly([[47, 103], [97, 103], [96, 116], [48, 116]], cyl(72, 90, 72, 140, 30, 0, 0.5), 2);
    ell(72, 110, 8, 4.5, 0.75, 1);
    line([[52, 122], [90, 122]], "W", 1);
    box(60, 128, 24, 6, 1, 0.3, 2);
    box(58, 133, 28, 10, 3, (x, y) => (x % 4 === 0 ? "K" : x % 4 === 1 ? "W" : cyl(72, 90, 72, 140, 16, 0, 0.6)(x, y)), 3);
  }
  function art(t) {
    const ph = t / 48 * TAU;
    bake("lower", lower);
    // 巻き上がる波形のチューブ
    const sh = mod(t / 2, 12);
    const L = [], R = [];
    for (let y = 62; y >= 16; y -= 3) {
      const w = 26 + Math.sin((y + sh) / 12 * TAU) * 5 * clamp((62 - y) / 8) - (y < 24 ? (24 - y) * 1.2 : 0);
      L.push([72 - w, y]); R.push([72 + w, y]);
    }
    poly(L.concat(R.reverse()), (x, y) => {
      const k = mod(y + sh, 12);
      const d = k < 2 ? 0 : k < 5 ? 0.3 : k < 9 ? 0.65 : 0.95;
      return clamp(d + (x > 84 ? 0.2 : x < 56 ? -0.1 : 0));
    }, 3);
    // 枠と二本のローラー
    for (const x of [30, 108]) box(x, 56, 12, 52, 4, cyl(x + 6, 0, x + 6, 156, 7, 0, 0.6), 3);
    for (const cy of [68, 90]) {
      box(40, cy - 9, 70, 19, 4, cyl(0, cy, 156, cy, 11, 0, 0.85), 3);
      for (let x = 46; x < 106; x += 8) line([[x + mod(cy > 80 ? -t / 3 : t / 3, 8), cy - 6], [x + mod(cy > 80 ? -t / 3 : t / 3, 8), cy + 7]], "K", 1);
    }
    gear(27, 68, ph * 2 / 8 * 4);
    gear(27, 96, -ph * 2 / 8 * 4 + 0.39);
    // 蝶形ハンドル
    box(120, 63, 10, 10, 2, 0.4, 2);
    const h = Math.cos(ph * 2), len = Math.round(19 * h);
    cap(133, 68, 133, 68 + len, 3, 3, 0.3, 2);
    cap(133, 68, 133, 68 - len, 3, 3, 0.3, 2);
    const wr = 6 + Math.abs(Math.sin(ph * 2)) * 3;
    ell(134, 68 - len, wr, 8, lam(132, 66 - len, 10, 10, 0, 0.55), 3);
    ell(134, 68 + len, wr, 8, lam(132, 66 + len, 10, 10, 0, 0.55), 3);
    ell(133, 68, 5, 5, "W", 2);
    dot(133, 68, "K");
    twinkle(t, 4, 50, 63, 5);
    twinkle(t, 28, 92, 85, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return paint_tube_wringer_mono;
},
function(){
const sewing_cabinet_foldout_mono = (() => {
  // 階段状の裁縫箱　1bit 12fps 48コマ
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

  function wood(lo) {
    return (x, y) => {
      const n = hash((x + (y >> 2)) >> 3, y >> 1);
      return clamp(lo + (mod(y + Math.sin(x / 9) * 2, 6) < 1 ? 0.35 : 0) + (n > 0.86 ? 0.25 : 0));
    };
  }
  function spool(x, y, d) {
    box(x - 5, y - 13, 11, 13, 1, (X, Y) => (mod(Y + (X >> 2), 3) === 0 ? "K" : clamp(d + (X > x + 1 ? 0.25 : X < x - 2 ? -0.2 : 0))), 2);
    box(x - 6, y - 16, 13, 3, 1, "W", 2);
    box(x - 6, y - 1, 13, 3, 1, "W", 2);
    dot(x, y - 15, "K");
  }
  function tray(x, y, w) {
    box(x, y, w, 17, 2, wood(0.18), 3);
    line([[x + 2, y + 2], [x + w - 3, y + 2]], "W", 2);
    line([[x + 2, y + 14], [x + w - 3, y + 14]], 0.8, 2);
    ell(x + w / 2, y + 9, 3, 2.5, "W", 2);
  }
  function legs() {
    for (const [a, b, c] of [[56, 46, 0.55], [100, 110, 0.55], [50, 36, 0.2], [106, 120, 0.2]]) {
      cap(a, 108, b, c > 0.4 ? 134 : 141, 3.5, 2, c, 2);
    }
    line([[46, 126], [110, 126]], "K", 3);
    cap(78, 26, 78, 88, 2.5, 2.5, 0.35, 2);
    ell(78, 20, 9, 8, lam(75, 17, 11, 10, 0, 0.8), 3);
    box(46, 86, 64, 25, 3, wood(0.3), 3);
    line([[49, 89], [106, 89]], "W", 2);
    box(56, 93, 44, 13, 2, wood(0.12), 2);
    ell(78, 99, 5, 3, "W", 2);
    dot(78, 99, "K"); dot(79, 99, "K");
  }
  function art(t) {
    const s = 0.5 - 0.5 * Math.cos(t / 48 * TAU), d = Math.round(6 * s), e = Math.round(4 * s);
    // 腕木
    for (const k of [-1, 1]) {
      const X = v => 78 + k * v;
      line([[X(12), 96], [X(24 + e), 76], [X(40 + d), 54]], "K", 5);
      line([[X(12), 96], [X(24 + e), 76], [X(40 + d), 54]], "W", 1);
    }
    bake("legs", legs);
    for (const k of [-1, 1]) {
      const mx = k < 0 ? 33 - e : 83 + e;
      spool(mx + (k < 0 ? 9 : 30), 66, k < 0 ? 0.55 : 0.1);
      spool(mx + (k < 0 ? 22 : 17), 66, k < 0 ? 0.15 : 0.75);
      tray(mx, 66, 40);
      const tx = k < 0 ? 22 - d : 93 + d;
      spool(tx + 8, 46, k < 0 ? 0.3 : 0.85);
      spool(tx + 21, 46, k < 0 ? 0.8 : 0.4);
      spool(tx + 33, 46, k < 0 ? 0 : 0.25);
      tray(tx, 46, 41);
      // たれた糸
      const sx = k < 0 ? tx + 3 : tx + 38;
      const sw = Math.sin(t / 48 * TAU * 2 + k) * 2;
      line([[sx, 63], [sx + sw, 84], [sx + sw * 0.5, 102]], "K", 2);
      ell(sx + sw * 0.5, 105, 3, 4, k < 0 ? 0.6 : "W", 2);
    }
    // 針山
    ell(78, 78, 15, 10, (x, y) => {
      const a = Math.atan2(y - 90, x - 78);
      return Math.abs(mod(a * 5, 1) - 0.5) < 0.09 ? "K" : lam(74, 74, 18, 13, 0.05, 0.75)(x, y);
    }, 3);
    for (const [px, py] of [[70, 62], [85, 64], [89, 72]]) {
      line([[px, py], [78 + (px - 78) * 0.5, 74]], "K", 1);
      ell(px, py - 1, 2.5, 2.5, "W", 1);
    }
    twinkle(t, 18, 24, 24, 6);
    twinkle(t, 30, 132, 30, 6);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sewing_cabinet_foldout_mono;
},
function(){
const digital_multimeter_yellow_mono = (() => {
  // 黄色いテスター　1bit 12fps 48コマ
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

  function meter() {
    box(40, 12, 76, 118, 14, (x, y) => {
      const d = x < 46 ? 0 : x > 108 ? 0.55 : 0.14;
      return clamp(d + (y > 122 ? 0.25 : 0));
    }, 3);
    box(47, 18, 62, 105, 8, "K", 0);
    box(49, 20, 58, 101, 7, (x, y) => (((x + y) & 3) === 0 ? "W" : 0.75), 0);
    line([[43, 26], [43, 112]], "W", 2);
    for (let y = 56; y <= 100; y += 6) { line([[111, y], [115, y]], "K", 2); line([[41, y], [45, y]], 0.5, 1); }
    box(52, 23, 52, 34, 3, "W", 2);
    line([[55, 26], [101, 26]], 0.3, 2);
    // ダイヤル目盛り
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.83 + i * 0.167);
      ell(78 + Math.cos(a) * 24, 84 + Math.sin(a) * 23, 2, 2, "W", 1);
    }
    for (const [x, d] of [[62, "K"], [78, "W"], [94, 0.45]]) {
      ell(x, 112, 6, 6, d === "K" ? "W" : d, 2);
      ell(x, 112, 3, 3, "K", 0);
    }
  }
  function probe(x, d) {
    cap(x, 26, x, 50, 1, 2.2, "W", 2);
    poly([[x - 3, 50], [x + 3, 50], [x + 4, 58], [x - 4, 58]], d, 2);
    box(x - 8, 58, 17, 6, 2, d, 2);
    box(x - 6, 65, 13, 38, 5, cyl(x, 0, x, 156, 7, d === 0.5 ? 0.1 : 0.55, d === 0.5 ? 0.75 : 1), 2);
    for (let y = 80; y <= 98; y += 5) line([[x - 5, y], [x + 5, y]], "K", 1);
    line([[x - 3, 68], [x - 3, 76]], "W", 2);
  }
  function art(t) {
    const ph = t / 48 * TAU;
    // コード
    const left = [[62, 114], [58, 134], [44, 142], [26, 138], [19, 120], [20, 102]];
    const right = [[94, 114], [99, 134], [113, 142], [131, 138], [138, 120], [136, 102]];
    bake("meter", meter);
    line(left, "K", 7); line(left, "W", 1);
    line(right, "K", 7); line(right, 0.5, 3);
    probe(20, "K");
    probe(136, 0.5);
    // 画面の棒グラフと波
    for (let i = 0; i < 9; i++) {
      const h = Math.round(5 + 4 * Math.sin(ph * 2 + i * 0.8) + i * 0.8 + 1.5 * Math.sin(ph * 4 - i * 2));
      box(56 + i * 5, 46 - h, 4, h + 1, 0, i % 3 === 2 ? 0.5 : "K", 0);
    }
    for (let i = 0; i < 12; i++) box(56 + i * 4, 50, 3, 4, 0, i <= 6 + Math.round(4 * Math.sin(ph * 2)) ? "K" : 0.2, 0);
    // ダイヤル
    const a = -Math.PI / 2 + Math.round(Math.sin(ph) * 1.4) * 0.52;
    ell(78, 84, 17, 17, lam(72, 78, 22, 22, 0, 0.6), 3);
    ell(78, 84, 12, 12, lam(74, 80, 16, 16, 0.15, 0.9), 2);
    cap(78 - Math.cos(a) * 9, 84 - Math.sin(a) * 9, 78 + Math.cos(a) * 13, 84 + Math.sin(a) * 13, 3.5, 3.5, "W", 2);
    ell(78 + Math.cos(a) * 11, 84 + Math.sin(a) * 11, 1.8, 1.8, "K", 0);
    twinkle(t, 8, 78 + Math.cos(a) * 16, 84 + Math.sin(a) * 16, 7);
    twinkle(t, 30, 101, 27, 5);
    twinkle(t, 18, 20, 28, 5);
    twinkle(t, 42, 136, 28, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return digital_multimeter_yellow_mono;
},
function(){
const pascal_hydraulic_press_mono = (() => {
  // パスカルの水圧器　1bit 12fps 48コマ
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

  function stand() {
    box(14, 132, 128, 11, 3, (x, y) => (mod(y + Math.sin(x / 13) * 1.5, 4) < 1 ? 0.85 : 0.3), 3);
    line([[17, 134], [138, 134]], "W", 1);
  }
  function liquid(t, top, x0, x1) {
    return (x, y) => {
      const w = Math.sin((x + t * 2) / 24 * TAU) * 1.2;
      if (y < top + w) return "W";
      if (y < top + w + 2) return "K";
      const u = (x - x0) / (x1 - x0);
      return u > 0.12 && u < 0.2 ? "W" : u > 0.78 ? 0.7 : 0.45;
    };
  }
  function art(t) {
    const k = t < 16 ? (1 - Math.cos(t / 16 * Math.PI)) / 2 : t < 28 ? 1 : t < 46 ? (1 + Math.cos((t - 28) / 18 * Math.PI)) / 2 : 0;
    const ly = Math.round(60 + 34 * k), ry = Math.round(86 - 14 * k);
    bake("stand", stand);
    // U字の容器
    poly([[22, 56], [44, 56], [44, 112], [68, 112], [68, 68], [134, 68], [134, 130], [22, 130]], "W", 3);
    const L = liquid(t, ly + 6, 24, 42), R = liquid(t, ry + 6, 70, 132), B = liquid(t, 0, 22, 134);
    poly([[25, ly + 4], [42, ly + 4], [42, 114], [70, 114], [70, ry + 4], [132, ry + 4], [132, 128], [25, 128]], (x, y) => {
      if (y > 116) return B(x, y) === "K" ? 0.45 : B(x, y);
      return x < 56 ? L(x, y) : R(x, y);
    }, 0);
    for (let i = 0; i < 4; i++) {
      const bx = mod(40 + i * 24 + (k * 36), 92) + 32;
      ell(bx, 122 - (i % 2) * 4, 2, 2, "W", 1);
    }
    line([[28, 108], [28, 124]], "W", 2);
    // 左の細いピストン
    cap(33, ly - 22, 33, ly, 3, 3, cyl(33, 0, 33, 156, 4, 0, 0.6), 2);
    box(25, ly - 2, 17, 8, 1, cyl(33, 0, 33, 156, 10, 0.2, 0.9), 2);
    box(20, ly - 30, 27, 8, 3, 0.4, 3);
    line([[23, ly - 28], [43, ly - 28]], "W", 2);
    // 右の太いピストンと鉄のおもり
    box(71, ry - 2, 61, 9, 1, cyl(101, 0, 101, 156, 34, 0.15, 0.85), 3);
    line([[74, ry], [128, ry]], "W", 1);
    ell(101, ry - 42, 9, 8, "K", 0);
    ell(101, ry - 42, 4, 4, "W", 0);
    poly([[87, ry - 38], [115, ry - 38], [126, ry - 6], [76, ry - 6]], cyl(101, 0, 101, 156, 28, 0.4, 0.95), 3);
    line([[89, ry - 35], [80, ry - 9]], "W", 2);
    line([[90, ry - 35], [111, ry - 35]], "W", 1);
    box(91, ry - 27, 20, 13, 2, "W", 2);
    for (let i = 0; i < 3; i++) box(94 + i * 6, ry - 24, 3, 7, 0, "K", 0);
    if (t > 1 && t < 17) {
      const ay = 26 + mod(t, 8);
      poly([[50, ay], [58, ay], [58, ay + 10], [63, ay + 10], [54, ay + 20], [45, ay + 10], [50, ay + 10]], "W", 2);
      const by = 40 - mod(t, 8);
      poly([[136, by - 14], [143, by - 4], [139, by - 4], [139, by + 6], [133, by + 6], [133, by - 4], [129, by - 4]], "W", 2);
    }
    twinkle(t, 18, 86, ry - 32, 8);
    twinkle(t, 34, 126, 108, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pascal_hydraulic_press_mono;
},
function(){
const ui_game_stealth_bush_mono = (() => {
  // 草むら隠れUI　1bit 12fps 48コマ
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

  function leaf(bx, by, a, len, w, d) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [bx + c * u - s * v, by + s * u + c * v];
    const L = [], R = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, h = Math.sin(Math.pow(u, 0.85) * Math.PI) * w * (i % 2 ? 1 : 0.88);
      L.push(P(u * len, -h)); R.push(P(u * len, h));
    }
    poly(L.concat(R.reverse()), (x, y) => {
      const v = -(x - bx) * s + (y - by) * c, u = (x - bx) * c + (y - by) * s;
      const vein = mod(u - Math.abs(v) * 0.8, 9) < 1.2 && Math.abs(v) < w * 0.75;
      if (vein) return d > 0.6 ? 0.25 : 0.85;
      return v * (c > 0 ? 1 : -1) < 0 ? clamp(d - 0.28) : d;
    }, 3);
    line([P(3, 0), P(len * 0.82, 0)], "W", w > 14 ? 2 : 1);
  }
  const sway = (t, k, a) => Math.sin(t / 24 * TAU + k) * (a || 0.055);
  function behind(t) {
    const sw = (k, a) => sway(t, k, a);
    leaf(70, 118, -2.55 + sw(0), 68, 20, 0.72);
    leaf(86, 118, -0.6 + sw(2), 68, 20, 0.72);
    leaf(78, 112, -1.571 + sw(4), 96, 27, 0.55);
    leaf(62, 126, -2.98 + sw(1), 50, 15, 0.5);
    leaf(94, 126, -0.17 + sw(3), 50, 15, 0.5);
  }
  function front(t) {
    const sw = (k, a) => sway(t, k, a);
    leaf(78, 140, -2.75 + sw(5, 0.07), 48, 13, 0.3);
    leaf(78, 140, -0.39 + sw(2.5, 0.07), 48, 13, 0.3);
    leaf(76, 143, -2.02 + sw(1.5, 0.08), 29, 11, 0.45);
    leaf(80, 143, -1.12 + sw(3.5, 0.08), 29, 11, 0.45);
  }
  function art(t) {
    bake("b" + (t % 24 >> 1), () => behind((t % 24 >> 1) * 2));
    // 奥の暗がりと瞳
    ell(78, 98, 34, 23, (x, y) => (Math.hypot((x - 78) / 34, (y - 98) / 23) > 0.85 ? 0.82 : "K"), 0);
    const k = mod(t - 28, 48);
    const open = k === 0 || k === 5 ? 0.55 : k === 1 || k === 4 ? 0.2 : k === 2 || k === 3 ? 0 : 1;
    const look = t > 6 && t < 18 ? -2 : t > 36 && t < 46 ? 2 : 0;
    for (const x of [64, 92]) {
      if (open < 0.1) { line([[x - 8, 96], [x, 99], [x + 8, 96]], "W", 2); continue; }
      ell(x, 96, 10, 11 * open, "W", 0);
      ell(x + look, 97, 4, 5.5 * open, "K", 0);
      ell(x + look - 1.5, 97 - 2.5 * open, 1.5, 1.5 * open, "W", 0);
    }
    bake("f" + (t % 24 >> 1), () => front((t % 24 >> 1) * 2));
    for (let i = 0; i < 2; i++) {
      const q = mod(t + i * 24, 48) / 48;
      const x = i ? 122 + Math.sin(q * 9) * 5 : 30 + Math.sin(q * 8) * 5, y = 26 + q * 62;
      ell(x, y, 5, 2.6, 0.35, 2, q * 7);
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
return ui_game_stealth_bush_mono;
},
function(){
const timber_log_truck_mono = (() => {
  // 丸太運搬車　1bit 12fps 48コマ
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

  function logs() {
    // 荷台の鉄柵と丸太束
    for (const [x0, x1, y] of [[68, 131, 87], [63, 127, 71], [70, 133, 55]]) {
      box(x0, y - 7, x1 - x0, 15, 6, (x, yy) => {
        const d = cyl(0, y, 156, y, 9, 0.3, 0.92)(x, yy);
        return hash(x >> 3, yy) > 0.8 ? clamp(d + 0.35) : d;
      }, 3);
      line([[x0 + 5, y - 4], [x1 - 9, y - 4]], "W", 1);
      ell(x1 - 1, y, 6, 7.6, "W", 3);
      line(arcPts(x1 - 1, y, 3.5, 4.5, 0, TAU), "K", 1);
      dot(x1 - 1, y, "K"); dot(x1, y, "K");
    }
    for (const x of [59, 98, 139]) {
      box(x - 2, x === 98 ? 42 : 40, 5, 58, 1, "K", 1);
      line([[x - 1, 43], [x - 1, 94]], "W", 1);
    }
  }
  function cab() {
    box(46, 34, 8, 30, 2, cyl(50, 0, 50, 156, 5, 0, 0.7), 3);
    poly([[22, 50], [50, 50], [54, 56], [54, 108], [13, 108], [13, 82], [16, 76]], (x, y) => (x > 44 ? 0.6 : y > 96 ? 0.55 : 0.3), 3);
    line([[24, 53], [48, 53]], "W", 2);
    poly([[24, 57], [44, 57], [44, 77], [17, 77]], "K", 1);
    poly([[26, 59], [42, 59], [42, 75], [21, 75]], (x, y) => (mod(x + y, 30) < 6 ? "W" : 0.18), 0);
    line([[31, 82], [31, 104], [49, 104], [49, 82], [31, 82]], "K", 1);
    box(34, 86, 8, 3, 1, "W", 1);
    box(13, 90, 7, 8, 2, "W", 2);
    for (let y = 88; y <= 100; y += 4) line([[19, y], [27, y]], "K", 2);
    box(11, 104, 19, 9, 3, 0.15, 3);
    box(31, 40, 10, 9, 3, 0.35, 2);
    box(52, 96, 89, 12, 2, (x, y) => (y < 100 ? 0.1 : mod(x, 12) < 2 ? "K" : 0.65), 3);
  }
  function wheel(x, a) {
    ell(x, 119, 16, 16, "K", 2);
    line(arcPts(x, 119, 13, 13, 0, TAU), 0.55, 2);
    ell(x, 119, 9, 9, lam(x - 3, 116, 12, 12, 0, 0.7), 1);
    for (let i = 0; i < 5; i++) {
      const q = a + i * TAU / 5;
      ell(x + Math.cos(q) * 5.5, 119 + Math.sin(q) * 5.5, 1.6, 1.6, "K", 0);
    }
    ell(x, 119, 2, 2, "W", 1);
  }
  function art(t) {
    const b = [0, -1, -2, -1][t % 4 | 0] > -1 ? 0 : -1;
    const bob = mod(t, 6) < 3 ? 0 : -1;
    bake("cab", cab, 0, bob);
    bake("logs", logs, 0, bob + b * 0);
    const a = t / 48 * TAU * 4;
    wheel(31, a); wheel(92, a); wheel(124, a);
    // 排気の煙と走る地面
    for (let i = 0; i < 3; i++) {
      const s = mod(t + i * 8, 24) / 24;
      beads([[50 + s * 36, 28 - s * 14 + bob, 2 + s * 4 - (s > 0.8 ? 2 : 0)]]);
    }
    for (let i = 0; i < 6; i++) {
      const x = mod(i * 22 + t * 22 / 8, 120) + 12;
      line([[x, 140], [Math.min(141, x + 9), 140]], "K", 3);
    }
    twinkle(t, 12, 38, 62, 5);
    twinkle(t, 34, 14, 93, 6);
  }

  return function(frame = 0) {
    g.fill(0);
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < N * N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return timber_log_truck_mono;
}
]);
