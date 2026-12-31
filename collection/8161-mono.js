window.pixelBatch("8161-mono",[
function(){
const origami_crane_haori_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn(x, y) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function ellRaw(cx, cy, rx, ry, fill, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y, fill);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, ol = 2, rot = 0) { ellRaw(cx, cy, rx, ry, fill, rot); done(ol); }
  function poly(p, fill, ol = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  function capRaw(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.3) add(x, y, fill);
      }
    }
  }
  function tube(p, r0, r1, fill, ol = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      capRaw(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, fill);
    }
    done(ol);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            dot(x + u, y + v, c);
          }
        }
      }
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  const cloth = tf((x, y) => 0.86 - cl((Math.sin(x * 0.19 + y * 0.03) - 0.55) * 2) * 0.42);
  function crane(x, y, s, flip) {
    const P = (u, v) => [x + u * s * flip, y + v * s];
    poly([P(-2, 1), P(3, -16), P(6, 0)], dz(0.3), 1.6);
    poly([P(-5, 0), P(-17, -12), P(-2, 5)], W, 1.6);
    poly([P(4, 0), P(13, -11), P(18, -10), P(21, -6), P(15, -8), P(7, 4)], W, 1.6);
    poly([P(-6, 0), P(0, 7), P(8, 1)], W, 1.6);
    poly([P(-5, 1), P(-11, -15), P(4, 0)], W, 1.6);
    line([P(-5, 1), P(1, 4), P(7, 1)], K);
    line([P(-4, 0), P(-9, -10)], K);
  }
  function scene(f, t) {
    const s = Math.sin(t) * 3, s2 = Math.sin(t - 1.2) * 3;
    for (const m of [-1, 1]) {
      const X = d => 78 + m * d;
      const sway = m < 0 ? s : -s2;
      poly([[X(20), 30], [X(48), 38], [X(66 + sway * 0.4), 84 + sway], [X(62 + sway * 0.4), 90 + sway], [X(44), 94 - sway], [X(30), 66]], cloth, 2.5);
      line([[X(27), 37], [X(47), 44], [X(60), 78]], W);
      for (let k = 0; k < 3; k++) line([[X(45), 88 - sway - k * 6], [X(63), 82 + sway - k * 6]], k === 1 ? W : K, k === 1 ? 1 : 2);
      line([[X(31), 58], [X(34), 68]], K, 2);
    }
    const hem = x => 136 + Math.sin(x * 0.11 - t * 2) * 3;
    const body = [[56, 26], [100, 26], [110, 34], [106, 66], [118 + s, hem(118)]];
    for (let x = 108; x >= 48; x -= 10) body.push([x, hem(x)]);
    body.push([38 + s, hem(38)], [50, 66], [46, 34]);
    poly(body, cloth, 2.5);
    for (const m of [-1, 1]) {
      line([[78 + m * 27, 70], [78 + m * (34 + 0), hem(78 + m * 34) - 6]], W);
      line([[78 + m * 24, 40], [78 + m * 27, 66]], K, 2);
    }
    for (const [y, a] of [[99, 0]]) {
      const p = [];
      for (let x = 42 + (130 - y) * 0.3; x <= 114 - (130 - y) * 0.3; x += 4) p.push([x, y + Math.sin(x * 0.17 + a) * 4 + (y > 120 ? Math.sin(x * 0.11 - t * 2) * 2 : 0)]);
      tube(p, 2.5, 2.5, tf((x, v) => (((x + f / 2) | 0) % 6 < 2 ? 0.6 : 0.05)), 1);
    }
    poly([[64, 24], [72, 22], [81, 62], [80, 130], [70, 132], [70, 64]], W, 2);
    poly([[92, 24], [84, 22], [75, 62], [76, 130], [86, 132], [86, 64]], W, 2);
    for (let y = 70; y < 128; y += 8) {
      line([[72, y], [75, y + 3], [78, y]], K);
      line([[81, y + 3], [83, y + 6], [85, y + 3]], K);
    }
    line([[68, 28], [77, 56]], K); line([[88, 28], [79, 56]], K);
    ell(78, 74, 6, 4, dz(0.55), 2);
    line([[76, 78], [72, 92 + s * 0.5]], K, 3); line([[80, 78], [85, 90 - s * 0.5]], K, 3);
    crane(55, 122, 1.1, -1);
    crane(101, 122, 1.1, 1);
    twinkle(f, 0, 46, 112, 7);
    twinkle(f, 16, 111, 106, 8);
    twinkle(f, 32, 62, 128, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_crane_haori_mono;
},
function(){
const black_bat_flower_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.965, MX = x => 78 + (x - 78) * Z, MY = y => 78 + (y - 78.5) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 78, (y - 78) / Z + 78.5) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const orb = (cx, cy, rx, ry, lo, hi) => tf((x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  });
  const cyl = (x0, x1, lo, hi) => tf(x => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.75));
  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function ellRaw(cx, cy, rx, ry, fill, rot) {
    cx = MX(cx); cy = MY(cy); rx *= Z; ry *= Z;
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y, fill);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, ol = 2, rot = 0) { ellRaw(cx, cy, rx, ry, fill, rot); done(ol); }
  function poly(p, fill, ol = 2) {
    p = p.map(M);
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  function capRaw(x0, y0, x1, y1, r0, r1, fill) {
    [x0, y0] = M([x0, y0]); [x1, y1] = M([x1, y1]); r0 *= Z; r1 *= Z;
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.3) add(x, y, fill);
      }
    }
  }
  function tube(p, r0, r1, fill, ol = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      capRaw(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, fill);
    }
    done(ol);
  }
  function dot(x, y, c) { pix(MX(x), MY(y), c); }
  function pix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    p = p.map(M);
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            pix(x + u, y + v, c);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([
        s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return p;
  }
  function star(x, y, r) {
    x = Math.round(MX(x)); y = Math.round(MY(y)); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  function wing(m, lift) {
    const X = d => 78 + m * d;
    const P = (d, y) => [X(d), y - lift * (d / 66)];
    const shape = [P(4, 56), P(12, 30), P(28, 16), P(48, 14), P(66, 24), P(60, 30), P(68, 46), P(57, 47), P(58, 66), P(45, 60), P(38, 74), P(27, 64), P(12, 70)];
    poly(shape, tf((x, y) => 0.95 - cl(1 - Math.hypot(x - X(34), y - 34 + lift * 0.5) / 34) * 0.5), 2.5);
    for (const [d, y] of [[63, 25], [65, 45], [56, 63], [39, 71], [26, 30]]) {
      const v = bez(P(8, 58), P(d * 0.4, y * 0.4 + 16), P(d * 0.7, y * 0.7 + 8), P(d - 3, y), 16);
      line(v, W);
      line([v[9], [v[9][0] + m * 3, v[9][1] + 7]], W);
    }
    line(shape.slice(1, 5).map(p => [p[0], p[1] + 3]), W);
  }
  function scene(f, t) {
    const lift = Math.sin(t) * 6;
    wing(-1, lift); wing(1, lift);
    tube(bez([78, 70], [82, 96], [74, 120], [78, 144]), 3.5, 3, cyl(73, 83, 0.1, 0.8), 2);
    for (let i = 0; i < 18; i++) {
      const m = i & 1 ? 1 : -1, k = i >> 1;
      const sx = 78 + m * (3 + k), ex = 78 + m * (8 + k * 6.6) + Math.sin(t + k * 0.7 + (m > 0 ? 1 : 0)) * 6;
      const ey = 144 - k * 5.5 - (k % 3) * 6 + Math.sin(t * 2 + i) * 2;
      const p = bez([sx, 66], [78 + m * (20 + k * 7), 60 + k * 2], [ex - m * 6 + Math.sin(t * 2 + i) * 5, 98], [ex, ey], 20);
      line(p, W, 3);
      line(p, K, k % 3 === 0 ? 2 : 1);
      if (i % 3 === 0) ell(ex, ey, 1.5, 2.5, K, 0);
    }
    for (const [x, y, r] of [[64, 66, 7], [92, 66, 7], [70, 76, 7], [87, 77, 7], [78, 81, 7], [78, 62, 12]]) {
      ell(x, y, r, r, orb(x, y, r, r, 0.15, 0.95), 1.8);
      line([[x - r * 0.5, y - r * 0.3], [x - r * 0.15, y - r * 0.6]], W, 2);
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      line([[78, 62], [78 + Math.cos(a) * 10, 62 + Math.sin(a) * 10]], K);
    }
    ell(78, 62, 4, 4, W, 1.5);
    dot(78, 62, K); dot(79, 62, K);
    twinkle(f, 6, 24, 90, 7);
    twinkle(f, 28, 132, 84, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return black_bat_flower_mono;
},
function(){
const mon_thimble_sewing_gnome_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.965, MX = x => 78 + (x - 76.5) * Z, MY = y => 78 + (y - 77.5) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 76.5, (y - 78) / Z + 77.5) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return tf((x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L));
  };
  const cyl = (x0, x1, lo, hi) => tf(x => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.75));
  const cylY = (y0, y1, lo, hi) => tf((x, y) => lo + (hi - lo) * cl(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.75));
  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function ellRaw(cx, cy, rx, ry, fill, rot) {
    cx = MX(cx); cy = MY(cy); rx *= Z; ry *= Z;
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y, fill);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, ol = 2, rot = 0) { ellRaw(cx, cy, rx, ry, fill, rot); done(ol); }
  function poly(p, fill, ol = 2) {
    p = p.map(M);
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  const rect = (x, y, w, h, fill, ol = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], fill, ol);
  function capRaw(x0, y0, x1, y1, r0, r1, fill) {
    [x0, y0] = M([x0, y0]); [x1, y1] = M([x1, y1]); r0 *= Z; r1 *= Z;
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.3) add(x, y, fill);
      }
    }
  }
  function tube(p, r0, r1, fill, ol = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      capRaw(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, fill);
    }
    done(ol);
  }
  function dot(x, y, c) { pix(MX(x), MY(y), c); }
  function pix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    p = p.map(M);
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            pix(x + u, y + v, c);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([
        s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    line(p, c, w);
  }
  function star(x, y, r) {
    x = Math.round(MX(x)); y = Math.round(MY(y)); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  function scene(f, t) {
    const hop = Math.round(Math.abs(Math.sin(t * 2)) * 4);
    const tail = [];
    for (let i = 0; i <= 26; i++) tail.push([50 - i * 1.5 + Math.sin(i * 0.4) * 2, 118 + Math.sin(i * 0.42 - t * 2) * (3 + i * 0.35) + i * 0.45]);
    tube(tail, 2.2, 1.6, dz(0.3), 2);
    poly([[56, 82], [38, 92], [30, 120], [36, 132], [62, 126]], dz(0.6), 2);
    for (let y = 92; y < 128; y += 5) line([[34 + Math.max(0, 100 - y) * 0.4, y], [58, y - 3]], (y % 10) ? K : W, 1);
    ell(38, 106, 6, 17, cyl(32, 45, 0.1, 0.7), 2, 0.25);
    for (const [x, dx] of [[65, -3], [87, 3]]) {
      tube([[x, 122], [x + dx, 136]], 6, 5, dz(0.55), 2);
      ell(x + dx * 2, 139, 9, 5, dz(0.85), 2);
      line([[x + dx * 2 - 5, 137], [x + dx * 2 + 1, 136]], W, 2);
    }
    poly([[62, 86], [90, 86], [100, 124], [52, 124]], grad(52, 90, 100, 124, 0.18, 0.72), 2.5);
    for (let x = 56; x < 100; x += 8) line([[x, 122], [x + 4, 117], [x + 8, 122]], K);
    rect(57, 108, 39, 6, K, 1);
    rect(72, 107, 9, 8, W, 1.5); dot(76, 110, K); dot(76, 111, K);
    poly([[63, 86], [76, 96], [89, 86], [83, 84], [70, 84]], W, 1.5);
    const h = -hop * 0.5;
    ell(76, 70 + h, 23, 19, grad(60, 62, 100, 92, -0.15, 0.3), 2.5);
    ell(53, 72 + h, 4, 6, dz(0.15), 1.5); ell(99, 72 + h, 4, 6, dz(0.2), 1.5);
    const blink = f > 38 && f < 42;
    for (const x of [67, 85]) {
      if (blink) line([[x - 3, 71 + h], [x + 3, 71 + h]], K, 2);
      else { ell(x, 71 + h, 3.5, 5, K, 0); rect(x - 2, 68 + h, 2, 3, W, 0); }
      for (let i = -3; i <= 3; i += 3) line([[x + i, 80 + h], [x + i - 2, 82 + h]], K);
    }
    ell(76, 78 + h, 3, 2, W, 1);
    line([[71, 83 + h], [74, 85 + h], [78, 85 + h], [81, 83 + h]], K, 2);
    const y = -hop;
    poly([[46, 62 + y], [50, 32 + y], [58, 18 + y], [66, 14 + y], [86, 14 + y], [94, 18 + y], [102, 32 + y], [106, 62 + y]], cyl(46, 106, 0.0, 0.72), 2.5);
    for (let r = 0; r < 5; r++) {
      const cy = 23 + r * 7 + y, half = 15 + r * 3.6;
      for (let x = 76 - half + (r & 1) * 4; x <= 76 + half; x += 8) {
        ell(x, cy, 2.6, 2.4, dz(0.75), 0);
        arc(x, cy, 3, 3, 0.2, 2.6, W);
        arc(x, cy, 3, 3, 3.5, 5.6, K);
      }
    }
    line([[64, 17 + y], [86, 17 + y]], W, 2);
    tube([[45, 63 + y], [60, 60 + y], [76, 59 + y], [92, 60 + y], [107, 63 + y]], 4, 4, cylY(57 + y, 68 + y, 0.05, 0.85), 2);
    line([[57, 40 + y], [54, 56 + y]], W, 2);
    tube([[134, 16], [126, 142]], 1.6, 3.6, cyl(124, 134, 0.0, 0.6), 2);
    ell(133, 26, 1.2, 6, K, 0, 0.07);
    const th = bez([133, 27], [152 + Math.sin(t) * 2, 34], [144, 76], [130 + Math.sin(t * 2) * 3, 100], 24);
    line(th, W, 4); line(th, K, 2);
    tube([[90, 92], [106, 104], [124, 98 - hop * 0.5]], 5, 4, dz(0.45), 2);
    ell(127, 96 - hop * 0.5, 6, 6, W, 2);
    line([[126, 95 - hop * 0.5], [131, 95 - hop * 0.5]], K);
    tube([[62, 92], [50, 104], [50, 112]], 5, 4, dz(0.45), 2);
    ell(50, 115, 5, 5, W, 2);
    twinkle(f, 4, 40, 34, 8);
    twinkle(f, 28, 112, 26, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_thimble_sewing_gnome_mono;
},
function(){
const rugby_kicking_tee_red_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const tf = fn => (x, y) => (fn(x, y) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return tf((x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L));
  };
  const cyl = (x0, x1, lo, hi) => tf(x => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.75));
  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function poly(p, fill, ol = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  function capRaw(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.3) add(x, y, fill);
      }
    }
  }
  function tube(p, r0, r1, fill, ol = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      capRaw(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, fill);
    }
    done(ol);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            dot(x + u, y + v, c);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([
        s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return p;
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const idx = [];
    for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (dx || dy) dot((i % N) + dx, ((i / N) | 0) + dy, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const turf = layer(() => {
    poly([[14, 126], [28, 120], [128, 120], [142, 126], [144, 134], [132, 142], [24, 142], [12, 134]], dz(0.55), 2);
    for (let i = 0; i < 70; i++) {
      const x = 18 + hash(i, 1) * 118, y = 124 + hash(i, 2) * 15;
      line([[x - 2, y - 3], [x, y], [x + 1, y - 4]], i & 1 ? K : W);
    }
  });
  function blade(x, y, h, a, t) {
    const sw = Math.sin(t + a) * 2.5;
    poly([[x - 3, y], [x + sw, y - h], [x + 3, y]], (a | 0) & 1 ? W : dz(0.5), 1.6);
  }
  function scene(f, t) {
    put(turf);
    for (let i = 0; i < 15; i++) blade(18 + i * 8.6, 127 + (i % 3), 10 + hash(i, 7) * 7, i, t);
    poly([[44, 128], [112, 128], [104, 116], [52, 116]], grad(44, 116, 112, 128, 0.25, 0.75), 2.5);
    for (const [x, tx] of [[50, 43], [106, 113]]) poly([[x - 6, 120], [tx - 3, 100], [tx + 3, 98], [x + 7, 118]], cyl(tx - 6, tx + 8, 0.2, 0.75), 2);
    const a = 0.34 + Math.sin(t * 2) * 0.045, c = Math.cos(a), s = Math.sin(a);
    const cx = 82 + Math.sin(a) * 6, cy = 62;
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const ball = [];
    for (let i = 0; i < 48; i++) {
      const b = i / 48 * TAU, sn = Math.sin(b), cs = Math.cos(b);
      ball.push(P(34 * cs * (1 - 0.06 * sn * sn), 52 * sn * (0.9 + 0.1 * Math.abs(sn))));
    }
    poly(ball, tf((x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / 34, v = (-(x - cx) * s + (y - cy) * c) / 52;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), l = cl(-0.55 * u - 0.5 * v + 0.6 * z);
      return cl(0.9 - l * 0.75 + (hash(x, y) > 0.86 ? 0.22 : 0));
    }), 3);
    for (const k of [-0.62, 0.62]) line(bez(P(k * 24, -38), P(k * 58, -16), P(k * 58, 16), P(k * 24, 38), 20), K, 2);
    line(bez(P(-6, -50), P(10, -20), P(10, 20), P(-6, 50), 20), K);
    line(bez(P(-12, -46), P(-34, -20), P(-33, 8), P(-25, 28), 16), W, 2);
    const seam = v => 6 - (v / 50) * (v / 50) * 12;
    tube([P(seam(-24), -24), P(seam(0), 0), P(seam(24), 24)], 1.6, 1.6, W, 1.5);
    for (let v = -20; v <= 20; v += 8) tube([P(seam(v) - 6, v), P(seam(v) + 6, v)], 1.3, 1.3, W, 1.4);
    for (const [x, tx] of [[62, 56], [94, 100]]) poly([[x - 7, 122], [tx - 4, 104], [tx + 2, 100], [x + 7, 122]], cyl(tx - 7, tx + 8, 0.15, 0.7), 2);
    poly([[50, 120], [106, 120], [110, 130], [46, 130]], dz(0.6), 2.5);
    line([[52, 122], [103, 122]], W, 2);
    for (let i = 0; i < 6; i++) blade(22 + i * 22, 141, 8, i + 1, t * 2);
    if (f % 24 < 14) {
      const d = (f % 24) * 0.25;
      for (const [x, y, dx, dy] of [[36, 44, -1, -0.5], [32, 66, -1, 0.1], [128, 46, 1, -0.6], [130, 72, 1, 0.1]]) {
        line([[x + dx * d, y + dy * d], [x + dx * (d + 9), y + dy * (d + 9)]], K, 3);
      }
    }
    twinkle(f, 30, 80, 26, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rugby_kicking_tee_red_mono;
},
function(){
const swiss_edelweiss_shirt_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.915, MX = x => 78 + (x - 78) * Z, MY = y => 78 + (y - 79) * Z, M = p => [MX(p[0]), MY(p[1])];
  const tf = fn => (x, y) => (fn((x - 78) / Z + 78, (y - 78) / Z + 79) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function ellRaw(cx, cy, rx, ry, fill, rot) {
    cx = MX(cx); cy = MY(cy); rx *= Z; ry *= Z;
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y, fill);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, ol = 2, rot = 0) { ellRaw(cx, cy, rx, ry, fill, rot); done(ol); }
  function poly(p, fill, ol = 2) {
    p = p.map(M);
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  const rect = (x, y, w, h, fill, ol = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], fill, ol);
  function dot(x, y, c) { pix(MX(x), MY(y), c); }
  function pix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    p = p.map(M);
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            pix(x + u, y + v, c);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([
        s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return p;
  }
  function star(x, y, r) {
    x = Math.round(MX(x)); y = Math.round(MY(y)); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  const cloth = dz(0.6);
  function bloom(x, y, r, a) {
    for (let i = 0; i < 6; i++) {
      const b = a + i * TAU / 6, c = Math.cos(b), s = Math.sin(b);
      poly([[x - s * 2.6, y + c * 2.6], [x + c * (r + 1), y + s * (r + 1)], [x + s * 2.6, y - c * 2.6]], W, 1.6);
    }
    ell(x, y, 2.8, 2.8, W, 0);
    dot(x, y, K); dot(x + 1, y + 1, K); dot(x - 1, y + 1, K);
  }
  function scene(f, t) {
    for (const m of [-1, 1]) {
      const X = d => 78 + m * d, sw = Math.sin(t + (m > 0 ? 1.8 : 0)) * 4;
      poly([[X(26), 30], [X(46), 37], [X(60 + sw * 0.5), 80], [X(67 + sw), 114], [X(50 + sw), 120], [X(42 + sw * 0.4), 86], [X(32), 62]], cloth, 2.5);
      line([[X(32), 40], [X(46), 46], [X(56 + sw * 0.4), 80]], W, 2);
      line([[X(44 + sw * 0.4), 82], [X(52 + sw * 0.5), 86]], K);
      poly([[X(49 + sw), 111], [X(66 + sw), 105], [X(69 + sw), 114], [X(51 + sw), 121]], W, 2);
      ell(X(58 + sw), 113, 2, 2, K, 0);
      bloom(X(46), 52, 7, 0.2);
      bloom(X(54 + sw * 0.6), 94, 6, 0.7);
    }
    const hem = x => 138 + Math.sin(x * 0.09 - t) * 2.5;
    const body = [[58, 22], [98, 22], [116, 30], [106, 62], [112, hem(112)]];
    for (let x = 102; x >= 54; x -= 8) body.push([x, hem(x) + (x === 78 ? -2 : 1)]);
    body.push([44, hem(44)], [50, 62], [40, 30]);
    poly(body, cloth, 2.5);
    for (const m of [-1, 1]) {
      line([[78 + m * 27, 62], [78 + m * 33, 134]], W);
      line([[78 + m * 26, 34], [78 + m * 28, 60]], K, 2);
    }
    for (const [x, y, a] of [[60, 56, 0], [96, 56, 0.5], [62, 86, 0.9], [96, 86, 0.1], [58, 118, 0.4], [98, 118, 0.8]]) bloom(x, y, 8, a);
    for (const [x, y] of [[62, 40], [95, 40], [60, 72], [98, 72], [61, 103], [96, 103], [66, 130], [90, 130]]) {
      line([[x - 2, y], [x + 2, y]], W); line([[x, y - 2], [x, y + 2]], W);
    }
    rect(72, 34, 13, 105, W, 2);
    line([[75, 36], [75, 136]], K); line([[81, 36], [81, 136]], K);
    for (let y = 48; y < 134; y += 17) {
      ell(78, y, 4, 4, dz(0.65), 1.5);
      dot(77, y, K); dot(79, y, K); dot(77, y - 2, W); dot(76, y - 1, W);
    }
    poly([[60, 18], [78, 34], [68, 44], [52, 24]], W, 2.5);
    poly([[96, 18], [78, 34], [88, 44], [104, 24]], W, 2.5);
    line([[58, 24], [69, 38]], K); line([[98, 24], [87, 38]], K);
    poly([[64, 17], [92, 17], [78, 30]], dz(0.8), 2);
    twinkle(f, 8, 80, 65, 7);
    twinkle(f, 32, 76, 116, 6);
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 24) % 48) / 48;
      if (p < 0.7) {
        const x = 8 + p * 40, y = 134 + i * 6 - Math.sin(p * 4) * 4;
        line(bez([x, y], [x + 4, y - 4], [x + 8, y + 3], [x + 13, y - 1], 8), K, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swiss_edelweiss_shirt_mono;
},
function(){
const korean_omija_berry_tea_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn(x, y) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return tf((x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L));
  };
  const orb = (cx, cy, rx, ry, lo, hi) => tf((x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  });
  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function ellRaw(cx, cy, rx, ry, fill, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y, fill);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, ol = 2, rot = 0) { ellRaw(cx, cy, rx, ry, fill, rot); done(ol); }
  function ring(cx, cy, rx, ry, th, fill, ol = 2) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = x - cx, v = y - cy;
        if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 <= 1 && (u / (rx - th)) ** 2 + (v / (ry - th)) ** 2 > 1) add(x, y, fill);
      }
    }
    done(ol);
  }
  function poly(p, fill, ol = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            dot(x + u, y + v, c);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([
        s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    line(p, c, w);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const idx = [];
    for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (dx || dy) dot((i % N) + dx, ((i / N) | 0) + dy, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const saucer = layer(() => {
    ell(78, 121, 66, 18, dz(0.6), 2.5);
    ell(78, 117, 65, 17, grad(14, 105, 142, 132, 0.1, 0.55), 2);
    for (const r of [56, 46, 36]) arc(78, 117, r, r * 0.25, 0, TAU, K);
    arc(78, 117, 61, 15, 3.3, 4.6, W, 2);
    ell(80, 120, 40, 9, dz(0.75), 0);
  });
  const bowl = [[22, 48], [134, 48], [130, 74], [119, 97], [103, 112], [92, 116], [64, 116], [53, 112], [37, 97], [26, 74]];
  function scene(f, t) {
    put(saucer);
    ell(78, 116, 22, 6, W, 2);
    poly(bowl, W, 3);
    const surf = x => 70 + Math.sin(x * 0.13 - t * 2) * 1.8;
    const liquid = [];
    for (let x = 28; x <= 128; x += 5) liquid.push([x, surf(x)]);
    liquid.push([125, 76], [114, 94], [100, 107], [88, 111], [68, 111], [56, 107], [42, 94], [31, 76]);
    poly(liquid, tf((x, y) => {
      const d = Math.hypot((x - 62) / 46, (y - 82) / 30);
      return cl(0.5 + d * 0.45);
    }), 1.6);
    ell(78, 70, 50, 9, dz(0.42), 1.6);
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      arc(78, 70, 10 + p * 36, 2 + p * 6, 0, TAU, p < 0.8 ? W : dz(0.5)(k, 0), 1);
    }
    const items = [[0, "berry"], [Math.PI, "berry"], [Math.PI * 0.5, "nut"], [Math.PI * 1.5, "nut"]]
      .map(([ph, kind]) => ({ x: 78 + Math.cos(t + ph) * 31, y: 70 + Math.sin(t + ph) * 5, a: t * 2 + ph, kind }))
      .sort((a, b) => a.y - b.y);
    for (const o of items) {
      if (o.kind === "berry") {
        ell(o.x, o.y - 2, 9.5, 9, W, 1.5);
        ell(o.x, o.y - 2, 7.5, 7, orb(o.x, o.y - 2, 7.5, 7, 0.3, 1), 0);
        ell(o.x - 2.5, o.y - 5, 2, 1.6, W, 0);
      } else {
        ell(o.x, o.y, 9.5, 4.5, W, 2, Math.sin(o.a) * 0.7);
        line([[o.x - 4, o.y + 1], [o.x + 4, o.y]], K);
      }
    }
    arc(78, 48, 56, 11, 0, Math.PI, K, 2);
    ring(78, 48, 57, 12, 3, W, 1.8);
    line(bez([29, 66], [34, 90], [44, 102], [56, 110]), W, 3);
    line(bez([37, 68], [40, 80], [44, 88], [49, 93]), W);
    line(bez([127, 66], [123, 84], [116, 96], [108, 103]), W, 2);
    for (let i = 0; i < 3; i++) {
      const x = 58 + i * 20, p = ((f + i * 16) % 48) / 48;
      const path = [];
      for (let k = 0; k <= 8; k++) path.push([x + Math.sin(k * 0.8 - t * 2 + i) * 4, 33 - p * 8 - k * 2.2]);
      const h = path.slice(0, 3 + Math.round(Math.sin(p * Math.PI) * 6));
      line(h, K, 4); line(h, W, 2);
    }
    twinkle(f, 12, 38, 74, 7);
    twinkle(f, 34, 116, 58, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return korean_omija_berry_tea_mono;
},
function(){
const cardboard_toy_periscope_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn(x, y) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return tf((x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L));
  };
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => ((((x * a + y * b) % gap) + gap) % gap < w ? fg : bg);

  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function ellRaw(cx, cy, rx, ry, fill, rot) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y, fill);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, ol = 2, rot = 0) { ellRaw(cx, cy, rx, ry, fill, rot); done(ol); }
  function poly(p, fill, ol = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  const rect = (x, y, w, h, fill, ol = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], fill, ol);
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            dot(x + u, y + v, c);
          }
        }
      }
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const idx = [];
    for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (dx || dy) dot((i % N) + dx, ((i / N) | 0) + dy, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const blue = dz(0.38), yellow = dz(0.07);
  function starMark(x, y, r, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.45 : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    poly(p, c, 1);
  }
  function tape(x0, y, x1) {
    rect(x0, y, x1 - x0, 9, hatch(6, 1, 1, 3), 1.6);
    line([[x0 + 1, y + 1], [x1 - 2, y + 1]], W);
  }
  function mirror(x, y, f) {
    ell(x, y, 10, 15, dz(0.55), 2.5);
    ell(x, y, 7, 12, grad(x - 7, y - 12, x + 7, y + 12, 0, 0.6), 1.5);
    const g2 = (f % 24) - 6;
    for (let k = -10; k <= 10; k++) {
      if (Math.abs(k) < 9) {
        const px = x + Math.round(-k * 0.45) + Math.round((g2 - 6) * 0.6);
        if (Math.abs(px - x) < 6) { dot(px, y + k, W); dot(px + 1, y + k, W); }
      }
    }
    line([[x - 4, y - 3], [x + 1, y - 8]], W, 2);
  }
  const lower = layer(() => {
    poly([[90, 52], [104, 44], [104, 108], [90, 116]], dz(0.72), 2.5);
    rect(56, 52, 35, 66, yellow, 2.5);
    for (const [x, y, r] of [[65, 66, 5], [81, 76, 6], [66, 88, 6], [80, 99, 5]]) starMark(x, y, r, dz(0.55));
    poly([[40, 112], [54, 104], [118, 104], [104, 112]], W, 2.5);
    poly([[104, 112], [118, 104], [118, 134], [104, 144]], dz(0.72), 2.5);
    rect(40, 112, 65, 32, blue, 2.5);
    for (const [x, y, r] of [[52, 124, 5], [70, 134, 4], [86, 123, 6], [97, 137, 3]]) starMark(x, y, r, W);
    mirror(38, 128, 0);
    tape(54, 108, 93);
  });
  function scene(f, t) {
    put(lower);
    mirror(38, 128, (f + 12) % 48);
    const dx = Math.round(Math.sin(t) * 3), dy = Math.round(Math.cos(t * 2) * 1);
    poly([[46 + dx, 24 + dy], [60 + dx, 13 + dy], [124 + dx, 13 + dy], [110 + dx, 24 + dy]], W, 2.5);
    poly([[110 + dx, 24 + dy], [124 + dx, 13 + dy], [124 + dx, 46 + dy], [110 + dx, 58 + dy]], dz(0.72), 2.5);
    rect(46 + dx, 24 + dy, 65, 35, blue, 2.5);
    for (const [x, y, r] of [[57, 36, 5], [73, 46, 4], [88, 35, 6], [102, 48, 4]]) starMark(x + dx, y + dy, r, W);
    mirror(122 + dx, 35 + dy, f);
    tape(54 + dx, 55 + dy, 93 + dx);
    twinkle(f, 4, 126 + dx, 24 + dy, 10);
    twinkle(f, 28, 28, 120, 7);
    if (f % 24 < 12) {
      const d = (f % 24) * 0.4;
      for (const [y, s] of [[22, -0.5], [36, 0], [50, 0.5]]) line([[137 + d, y + s * d], [143 + d * 0.4, y + s * (d + 6)]], K, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cardboard_toy_periscope_mono;
},
function(){
const brass_key_tassel_charm_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.915, MX = x => 78 + (x - 75.5) * Z, MY = y => 78 + (y - 82) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 75.5, (y - 78) / Z + 82) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  const orb = (cx, cy, rx, ry, lo, hi) => tf((x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  });
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => ((((x * a + y * b) % gap) + gap) % gap < w ? fg : bg);

  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function ellRaw(cx, cy, rx, ry, fill, rot) {
    cx = MX(cx); cy = MY(cy); rx *= Z; ry *= Z;
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y, fill);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, ol = 2, rot = 0) { ellRaw(cx, cy, rx, ry, fill, rot); done(ol); }
  function ring(cx, cy, rx, ry, th, fill, ol = 2) {
    cx = MX(cx); cy = MY(cy); rx *= Z; ry *= Z; th *= Z;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = x - cx, v = y - cy;
        if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 <= 1 && (u / (rx - th)) ** 2 + (v / (ry - th)) ** 2 > 1) add(x, y, fill);
      }
    }
    done(ol);
  }
  function poly(p, fill, ol = 2) {
    p = p.map(M);
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  function capRaw(x0, y0, x1, y1, r0, r1, fill) {
    [x0, y0] = M([x0, y0]); [x1, y1] = M([x1, y1]); r0 *= Z; r1 *= Z;
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.3) add(x, y, fill);
      }
    }
  }
  function tube(p, r0, r1, fill, ol = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      capRaw(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, fill);
    }
    done(ol);
  }
  function dot(x, y, c) { pix(MX(x), MY(y), c); }
  function pix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    p = p.map(M);
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            pix(x + u, y + v, c);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([
        s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0],
        s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    line(p, c, w);
  }
  function star(x, y, r) {
    x = Math.round(MX(x)); y = Math.round(MY(y)); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }

  function scene(f, t) {
    const a = Math.sin(t) * 0.13, c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [86 + u * c - v * s, 16 + u * s + v * c];
    const brass = tf((x, y) => {
      const u = (x - 86) * c + (y - 16) * s;
      return u < -8 ? 0.3 : u < -1 ? 0.04 : u < 8 ? 0.28 : 0.6;
    });
    ring(86, 18, 9, 9, 3, W, 2);
    const bow = [[0, 29], [-18, 45], [18, 45], [0, 55]];
    for (const [u, v] of bow) ell(...P(u, v), 14, 14, brass, 2.5);
    for (const [u, v] of bow) {
      ell(...P(u, v), 7, 7, K, 0);
      ell(...P(u, v), 4.5, 4.5, 0, 0);
      const [x, y] = P(u, v);
      for (let b = -4; b <= 4; b++) for (let d = -4; d <= 4; d++) if (b * b + d * d <= 20) dot(x + d, y + b, dz(0.7)(Math.round(x + d), Math.round(y + b)));
      arc(x, y, 10.5, 10.5, 3.4, 4.6, W, 2);
    }
    ell(...P(0, 43), 8, 8, orb(...P(0, 43), 8, 8, 0.1, 0.95), 2);
    ell(...P(-2, 41), 1.8, 1.8, W, 0);
    tube([P(0, 68), P(0, 118)], 6, 6, brass, 2.5);
    for (const v of [70, 77, 104]) tube([P(-10, v), P(10, v)], 3, 3, brass, 2);
    line([P(-2, 82), P(-2, 100)], W, 2);
    poly([P(5, 94), P(27, 94), P(27, 103), P(17, 103), P(17, 108), P(27, 108), P(27, 120), P(19, 120), P(19, 115), P(5, 115)], brass, 2.5);
    line([P(8, 97), P(24, 97)], W);
    ell(...P(0, 120), 7, 7, brass, 2.5);
    const k = P(-26, 53), sw = Math.sin(t - 0.9) * 6;
    const knot = [k[0] - 10 + sw * 0.5, k[1] + 30];
    const cord = bez(k, [k[0] - 20, k[1] + 4], [knot[0] + 3, knot[1] - 20], knot, 18);
    tube(cord, 2, 2, hatch(4, 1, 1, 2), 1.6);
    ell(knot[0], knot[1] + 4, 9, 8, orb(knot[0], knot[1] + 4, 9, 8, 0.2, 0.95), 2);
    const [x, y] = knot, w = Math.sin(t - 1.8) * 6;
    const skirt = [[x - 8, y + 10], [x + 8, y + 10], [x + 12 + w * 0.4, y + 26], [x + 17 + w, y + 46]];
    for (let i = 4; i >= -4; i--) skirt.push([x + i * 4.6 + w, y + 46 + (i & 1 ? 7 : 2)]);
    skirt.push([x - 17 + w, y + 45], [x - 12 + w * 0.4, y + 26]);
    poly(skirt, tf((px, py) => cl(0.62 + (px - x) / 60)), 2.5);
    for (let i = -3; i <= 3; i++) {
      line(bez([x + i * 2, y + 14], [x + i * 3, y + 22], [x + i * 3.5 + w * 0.5 + Math.sin(t * 2 + i) * 2, y + 33], [x + i * 4.6 + w, y + 46], 14), i < 1 ? W : K);
    }
    tube([[x - 9, y + 12], [x + 9, y + 12]], 3.5, 3.5, W, 2);
    line([[x - 7, y + 13], [x + 7, y + 13]], K);
    twinkle(f, 6, ...P(-12, 22), 9);
    twinkle(f, 22, ...P(3, 84), 7);
    twinkle(f, 36, ...P(26, 100), 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_key_tassel_charm_mono;
},
function(){
const raw_wulfenite_orange_blades_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const tf = fn => (x, y) => (fn(x, y) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function poly(p, fill, ol = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            dot(x + u, y + v, c);
          }
        }
      }
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const idx = [];
    for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (dx || dy) dot((i % N) + dx, ((i / N) | 0) + dy, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function blade(p, d, f, k) {
    const [a, b, c, e] = p;
    const off = q => [q[0] + d[0], q[1] + d[1]];
    poly([a, b, c, e].map(off), dz(0.55), 2);
    poly([b, off(b), off(c), c], dz(0.7), 1.5);
    poly([a, off(a), off(b), b], W, 1.5);
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + Math.max(...ys) - y0;
    const sweep = ((f + k * 9) % 48) / 48 * (w + 90) - 20;
    poly(p, (x, y) => {
      const q = x - x0 + y - y0;
      if (Math.abs(q - sweep) < 4) return W;
      return dz(cl(0.08 + q / w * 0.4))(x, y);
    }, 2.5);
    const m = [(a[0] + b[0] + c[0] + e[0]) / 4, (a[1] + b[1] + c[1] + e[1]) / 4];
    const inner = p.map(q => [q[0] + (m[0] - q[0]) * 0.24, q[1] + (m[1] - q[1]) * 0.24]);
    line([inner[0], inner[1], inner[2], inner[3], inner[0]], K);
    line([inner[3], inner[0], inner[1]], W);
    line([p[0], inner[0]], W); line([p[2], inner[2]], K);
  }
  const rockBase = layer(() => {
    poly([[12, 122], [24, 104], [44, 110], [62, 100], [88, 108], [108, 98], [130, 106], [144, 120], [138, 136], [116, 144], [70, 140], [36, 144], [18, 136]], dz(0.55), 2.5);
    const facets = [
      [[[14, 122], [24, 106], [44, 112], [38, 126]], 0.18], [[[44, 112], [62, 102], [70, 122], [38, 126]], 0.55],
      [[[62, 102], [88, 110], [92, 128], [70, 122]], 0.3], [[[88, 110], [108, 100], [116, 122], [92, 128]], 0.62],
      [[[108, 100], [130, 108], [142, 120], [116, 122]], 0.28], [[[38, 126], [70, 122], [70, 138], [36, 142]], 0.78],
      [[[92, 128], [116, 122], [116, 142], [72, 138]], 0.8], [[[14, 122], [38, 126], [36, 142], [20, 134]], 0.65]
    ];
    for (const [p, d] of facets) poly(p, tf((x, y) => d + (hash(x >> 1, y >> 1) - 0.5) * 0.7), 1);
    for (const [x, y] of [[22, 119], [30, 113], [78, 112], [122, 111], [55, 110]]) line([[x, y], [x + 7, y - 2]], W, 2);
  });
  const rim = layer(() => {
    for (const [x, y, r] of [[36, 118, 9], [60, 122, 10], [86, 124, 9], [108, 120, 10], [127, 122, 7]]) {
      poly([[x - r, y + 3], [x - r * 0.5, y - r * 0.6], [x + r * 0.3, y - r * 0.7], [x + r, y + 1], [x + r * 0.4, y + r * 0.7], [x - r * 0.5, y + r * 0.7]], tf((px, py) => 0.3 + (py - y) / 24 + (hash(px, py) - 0.5) * 0.5), 2);
      line([[x - r * 0.5, y - r * 0.4], [x + r * 0.2, y - r * 0.5]], W, 2);
    }
  });
  function scene(f, t) {
    put(rockBase);
    blade([[16, 58], [44, 42], [66, 108], [38, 122]], [5, -4], f, 1);
    blade([[104, 30], [138, 54], [110, 114], [78, 94]], [5, -4], f, 3);
    blade([[50, 22], [92, 14], [98, 108], [58, 114]], [5, -4], f, 0);
    blade([[26, 86], [58, 72], [74, 112], [44, 126]], [4, -3], f, 2);
    blade([[102, 70], [138, 88], [122, 122], [88, 108]], [4, -3], f, 4);
    put(rim);
    twinkle(f, 2, 58, 26, 11);
    twinkle(f, 18, 128, 52, 9);
    twinkle(f, 30, 24, 60, 8);
    twinkle(f, 40, 100, 80, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_wulfenite_orange_blades_mono;
},
function(){
const japanese_tsuridaiko_drum_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.94, MX = x => 78 + (x - 77) * Z, MY = y => 78 + (y - 71.5) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 77, (y - 78) / Z + 71.5) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return tf((x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L));
  };
  const orb = (cx, cy, rx, ry, lo, hi) => tf((x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  });
  const cyl = (x0, x1, lo, hi) => tf(x => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.75));
  const cylY = (y0, y1, lo, hi) => tf((x, y) => lo + (hi - lo) * cl(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.75));
  function commit(n, ol) {
    if (ol > 0) {
      const r = Math.ceil(ol), lim = ol * ol + 0.6;
      for (let k = 0; k < n; k++) {
        const i = IDX[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let b = -r; b <= r; b++) {
          for (let a = -r; a <= r; a++) {
            const X = x + a, Y = y + b;
            if (a * a + b * b <= lim && X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && !msk[Y * N + X]) g[Y * N + X] = K;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) { g[IDX[k]] = VAL[k]; msk[IDX[k]] = 0; }
  }
  let cnt = 0;
  function add(x, y, fill) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (msk[i]) return;
    const v = typeof fill === "function" ? fill(x, y) : fill;
    if (!v) return;
    msk[i] = 1; IDX[cnt] = i; VAL[cnt] = v; cnt++;
  }
  function done(ol) { commit(cnt, ol); cnt = 0; }

  function ellRaw(cx, cy, rx, ry, fill, rot) {
    cx = MX(cx); cy = MY(cy); rx *= Z; ry *= Z;
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / (rx + 0.3), v = (dy * c - dx * s) / (ry + 0.3);
        if (u * u + v * v <= 1) add(x, y, fill);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, ol = 2, rot = 0) { ellRaw(cx, cy, rx, ry, fill, rot); done(ol); }
  function ring(cx, cy, rx, ry, th, fill, ol = 2) {
    cx = MX(cx); cy = MY(cy); rx *= Z; ry *= Z; th *= Z;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const u = x - cx, v = y - cy;
        if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 <= 1 && (u / (rx - th)) ** 2 + (v / (ry - th)) ** 2 > 1) add(x, y, fill);
      }
    }
    done(ol);
  }
  function poly(p, fill, ol = 2) {
    p = p.map(M);
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) add(x, y, fill);
      }
    }
    done(ol);
  }
  const rect = (x, y, w, h, fill, ol = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], fill, ol);
  function capRaw(x0, y0, x1, y1, r0, r1, fill) {
    [x0, y0] = M([x0, y0]); [x1, y1] = M([x1, y1]); r0 *= Z; r1 *= Z;
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = cl(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.3) add(x, y, fill);
      }
    }
  }
  function tube(p, r0, r1, fill, ol = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      capRaw(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, fill);
    }
    done(ol);
  }
  function pix(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function line(p, c = K, w = 1) {
    const h = (w - 1) / 2;
    p = p.map(M);
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - h), y = Math.round(a[1] + (b[1] - a[1]) * k / n - h);
        for (let v = 0; v < w; v++) {
          for (let u = 0; u < w; u++) {
            if (w > 2 && (u === 0 || u === w - 1) && (v === 0 || v === w - 1)) continue;
            pix(x + u, y + v, c);
          }
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    line(p, c, w);
  }
  function star(x, y, r) {
    x = Math.round(MX(x)); y = Math.round(MY(y)); r = Math.round(r);
    if (r < 2) return;
    const k = Math.floor(r / 3);
    for (let i = -r; i <= r; i++) { add(x + i, y, W); add(x, y + i, W); }
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) add(x + a, y + b, W);
    done(1.5);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, R * Math.sin((t + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = g;
    g = new Uint8Array(N * N);
    fn();
    const idx = [];
    for (let i = 0; i < N * N; i++) if (g[i]) idx.push(i);
    const L = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
    g = prev;
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    dx = Math.round(dx * Z); dy = Math.round(dy * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (dx || dy) pix((i % N) + dx, ((i / N) | 0) + dy, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const cx = 74, cy = 68;
  const stand = layer(() => {
    for (const x of [30, 118]) {
      tube([[x, 56], [x, 134]], 4, 5, cyl(x - 5, x + 5, 0.15, 0.85), 2);
      ell(x, 52, 6, 6, orb(x, 52, 6, 6, 0, 0.6), 2);
      poly([[x - 12, 142], [x - 7, 133], [x + 7, 133], [x + 12, 142]], dz(0.65), 2);
    }
    rect(24, 128, 101, 9, cylY(128, 136, 0.2, 0.8), 2);
    for (let x = 40; x < 112; x += 9) ell(x, 132, 1.6, 1.6, W, 1);
  });
  function flame(a, len, f) {
    const P = (r, da) => [cx + Math.cos(a + da) * r, cy + Math.sin(a + da) * r];
    poly([P(44, -0.2), P(50, -0.12), P(44 + len * 0.75, -0.16), P(52, 0.02), P(46 + len, 0.14), P(50, 0.12), P(43, 0.2)], dz(0.2), 1.8);
    line([P(44, -0.04), P(49, 0.02), P(46 + len * 0.6, 0.08)], K);
  }
  function scene(f, t) {
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 12) % 24) / 24;
      if (p < 0.9) {
        for (const [a0, a1] of [[-0.5, 0.35], [Math.PI - 0.35, Math.PI + 0.5]]) arc(cx, cy, 55 + p * 15, 55 + p * 15, a0, a1, K, p < 0.5 ? 3 : 2);
      }
    }
    put(stand);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.5;
      flame(a, 13 + (i === 4 ? 6 : 0) + Math.sin(t * 3 + i * 1.7) * 3, f);
    }
    ring(cx, cy, 46, 46, 9, orb(cx, cy, 46, 46, 0.05, 0.8), 2.5);
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU;
      ell(cx + Math.cos(a) * 41.5, cy + Math.sin(a) * 41.5, 2, 2, W, 1.4);
    }
    const beat = f % 24, pop = beat < 6 ? [3, 2, -1, 1, 0, 0][beat] : 0;
    ell(cx, cy, 35, 35, dz(0.7), 2.5);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      ell(cx + Math.cos(a) * 33, cy + Math.sin(a) * 33, 1.4, 1.4, W, 0);
    }
    const R = 29 + pop;
    ell(cx, cy, R, R, grad(cx - 20, cy - 20, cx + 24, cy + 24, -0.1, 0.35), 2);
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 + 0.5, p = [];
      for (let k = 0; k <= 10; k++) {
        const q = k / 10, b = a + q * 2.3, r = 9 + q * 8;
        p.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r]);
      }
      tube(p, 7, 0.6, i === 0 ? K : i === 1 ? dz(0.55) : dz(0.8), 1);
      ell(p[0][0], p[0][1], 2, 2, W, 0);
    }
    ring(cx, cy, 23, 23, 1, K, 0);
    tube([[cx, 18], [cx, 24]], 2, 2, K, 1);
    const hit = beat < 4;
    for (const [x, d] of [[138, 0], [146, 1]]) {
      const tip = hit && d === 0 ? [cx + 34, cy + 14] : [x - 4, 86 + d * 8];
      tube([[x - 2, 132], tip], 2, 2, W, 2);
      ell(tip[0], tip[1], 5.5, 5.5, d ? dz(0.6) : W, 2);
    }
    if (hit) star(cx + 27, cy + 8, 9 - beat * 2);
    twinkle(f, 14, 46, 34, 7);
    twinkle(f, 34, 104, 96, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < out.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_tsuridaiko_drum_mono;
}
]);
