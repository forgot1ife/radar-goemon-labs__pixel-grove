window.pixelBatch("8151-mono",[
function(){
const victorian_fainting_couch_mono = (() => {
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

  const velvet = (d0, d1) => grad(40, 30, 120, 120, d0, d1);
  function legs(x, dir) {
    tube(bez([x, 114], [x + 12 * dir, 122], [x - 4 * dir, 128], [x + 5 * dir, 138]), 7, 3.5, dz(0.7));
    ell(x + 7 * dir, 139, 7, 4, dz(0.55));
    line([[x + 4 * dir, 140], [x + 4 * dir, 143]], K);
    line([[x + 9 * dir, 139], [x + 9 * dir, 142]], K);
    line(bez([x - 1, 115], [x + 8 * dir, 121], [x - 5 * dir, 127], [x + 2 * dir, 134]), W);
  }
  const body = layer(() => {
    legs(34, -1); legs(126, 1);
    poly([[18, 104], [144, 100], [146, 108], [136, 118], [24, 119], [18, 112]], dz(0.72), 2);
    line([[22, 107], [142, 104]], W, 2);
    for (let x = 30; x < 140; x += 12) { ell(x, 112, 2, 2, W, 1); dot(x, 112, K); }
    poly([[22, 88], [134, 84], [145, 88], [146, 99], [138, 102], [22, 105]], velvet(0.45, 0.85), 2);
    poly([[24, 88], [132, 84], [142, 88], [132, 91], [28, 94]], velvet(0.18, 0.5), 1);
    poly([[20, 100], [18, 68], [20, 44], [30, 30], [46, 26], [60, 32], [63, 44], [56, 52], [52, 64], [56, 78], [68, 88], [58, 94], [24, 96]], velvet(0.3, 0.8), 3);
    line(bez([24, 92], [22, 60], [24, 36], [46, 30]), W, 2);
    ell(44, 45, 14, 14, orb(44, 45, 14, 14, 0.15, 0.85), 2);
    let p = [];
    for (let a = 0; a < 11; a += 0.3) p.push([44 + Math.cos(a) * (12 - a), 45 + Math.sin(a) * (12 - a)]);
    line(p, K, 2);
    ell(44, 45, 2.5, 2.5, W, 1);
    for (const [x, y] of [[30, 66], [42, 74], [30, 82], [44, 60]]) {
      line([[x - 6, y - 5], [x, y], [x + 6, y - 5]], K);
      line([[x - 6, y + 5], [x, y], [x + 6, y + 5]], K);
      ell(x, y, 2, 2, W, 1);
    }
    line(bez([60, 40], [50, 54], [46, 70], [64, 87]), K, 2);
  });
  function scene(f, t) {
    put(body);
    const sx = (f / 48) * 150 - 20;
    for (let x = 30; x < 140; x++) {
      const y = 98 + Math.round(Math.sin(x * 0.16 - t) * 2);
      if (Math.abs(x - sx) < 16) { dot(x, y, W); dot(x, y + 1, (x & 1) ? W : K); }
      else if ((x & 3) === 0) dot(x, y, W);
    }
    const b = Math.max(0, Math.sin(t * 2)), ry = 13 - b * 2, cy = 77 - b * 1 + 2 - (13 - ry) * -0.5;
    tube([[66, cy], [100, cy - 2]], ry, ry, cylY(cy - ry, cy + ry, 0.12, 0.85), 2);
    line([[64, cy - ry + 4], [98, cy - ry + 2]], W, 2);
    for (const x of [70, 96]) line(bez([x, cy - ry], [x + 5, cy - 6], [x + 5, cy + 6], [x, cy + ry - 1]), K, 2);
    ell(102, cy - 2, 7, ry, dz(0.35), 2);
    ell(102, cy - 2, 4, ry * 0.6, W, 1);
    ell(102, cy - 2, 1.5, 2, K, 0);
    twinkle(f, 4, 116, 64, 8);
    twinkle(f, 28, 30, 24, 7);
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
return victorian_fainting_couch_mono;
},
function(){
const studio_audio_patchbay_mono = (() => {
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

  const top = [44, 66, 88, 110];
  const rows = [58, 82];
  const xs = [38, 55, 72, 89, 106, 123];
  const panel = layer(() => {
    poly([[24, 30], [132, 30], [144, 42], [12, 42]], grad(20, 30, 130, 42, 0.3, 0.75), 2);
    for (let x = 34; x < 126; x += 10) line([[x, 34], [x + 5, 34]], K, 2);
    rect(12, 43, 133, 57, dz(0.86), 2);
    line([[13, 44], [143, 44]], W);
    for (const x of [12, 134]) {
      rect(x, 43, 11, 57, cyl(x, x + 11, 0.05, 0.6), 2);
      for (const y of [51, 91]) { ell(x + 5, y, 3, 4, K, 0); line([[x + 4, y - 1], [x + 6, y - 1]], W); }
    }
    for (const y of rows) {
      for (const x of xs) {
        ell(x, y, 7, 7, orb(x, y, 7, 7, 0, 0.7), 2);
        ell(x, y, 3.5, 3.5, K, 0);
        dot(x - 1, y - 1, W);
      }
      for (let x = 30; x < 134; x += 4) dot(x, y + 11, W);
    }
  });
  function plug(x, y, tone) {
    ell(x, y, 6, 6, W, 2);
    rect(x - 4, y - 1, 9, 13, tone, 2);
    line([[x - 2, y + 1], [x - 2, y + 10]], W);
    line([[x - 4, y + 4], [x + 4, y + 4]], K);
  }
  function cable(ax, ay, bx, by, sag, tone, stripe) {
    const p = bez([ax, ay + 12], [ax - 2, ay + sag], [bx + 2, by + sag], [bx, by + 12], 28);
    tube(p, 3.6, 3.6, tone, 2);
    if (stripe) for (let i = 2; i < p.length - 2; i += 3) line([p[i], p[i + 1]], W, 2);
    else line(p.slice(1, -1).map(q => [q[0] - 1, q[1] - 1]), K);
  }
  function scene(f, t) {
    put(panel);
    const sw = Math.sin(t) * 4, sw2 = Math.sin(t + 2) * 4;
    cable(38, 58, 89, 82, 56 + sw, dz(0.75), true);
    cable(72, 82, 123, 58, 66 + sw2, dz(0.08), false);
    plug(38, 58, dz(0.7)); plug(89, 82, dz(0.7));
    plug(72, 82, dz(0.1)); plug(123, 58, dz(0.1));
    const lamps = [[47, 49], [98, 73], [81, 73], [131, 49]];
    lamps.forEach(([x, y], k) => {
      const on = ((f - k * 8 + 48) % 48) < 24;
      ell(x, y, 3, 3, on ? W : dz(0.75), 1.6);
      if (on && ((f - k * 8 + 48) % 48) < 8) {
        for (const [a, b] of [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0]]) line([[x + a * 6, y + b * 6], [x + a * 8, y + b * 8]], W);
      }
    });
    twinkle(f, 34, 136, 32, 7);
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
return studio_audio_patchbay_mono;
},
function(){
const port_fog_bell_tower_post_mono = (() => {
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
  const orb = (cx, cy, rx, ry, lo, hi) => tf((x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  });
  const cyl = (x0, x1, lo, hi) => tf(x => lo + (hi - lo) * cl(Math.abs((x - x0) / (x1 - x0) * 2 - 0.65) * 0.75));
  const cylY = (y0, y1, lo, hi) => tf((x, y) => lo + (hi - lo) * cl(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.75));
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
  function arc(cx, cy, rx, ry, a0, a1, c = K, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    line(p, c, w);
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

  const red = hatch(4, 1, 1, 2);
  const tower = layer(() => {
    for (const [a, b] of [[[56, 44], [45, 130]], [[100, 44], [111, 130]]]) tube([a, b], 4, 5, dz(0.55), 2);
    for (const [y0, y1] of [[62, 92], [94, 126]]) {
      const l0 = 56 - (y0 - 44) * 0.128, l1 = 56 - (y1 - 44) * 0.128;
      tube([[l0, y0], [156 - l1, y1]], 2.2, 2.2, red, 1.5);
      tube([[156 - l0, y0], [l1, y1]], 2.2, 2.2, red, 1.5);
      tube([[l1, y1], [156 - l1, y1]], 2.6, 2.6, dz(0.4), 1.5);
      ell(78, (y0 + y1) / 2, 4, 4, W, 2);
    }
    line([[54, 46], [43, 126]], W); line([[98, 46], [109, 126]], W);
    rect(46, 36, 65, 10, cylY(36, 46, 0.2, 0.8), 2);
    for (let x = 52; x < 108; x += 11) { dot(x, 41, K); dot(x + 1, 41, K); dot(x, 40, W); }
    poly([[62, 35], [70, 28], [86, 28], [94, 35]], dz(0.65), 2);
    poly([[34, 130], [122, 130], [130, 138], [26, 138]], dz(0.2), 2);
    rect(26, 138, 105, 6, dz(0.55), 2);
    for (const x of [45, 111]) rect(x - 8, 126, 17, 7, cyl(x - 8, x + 9, 0.1, 0.7), 2);
  });
  function puff(x, y, r) {
    ell(x - r, y + 2, r * 0.8, r * 0.6, W, 1.5);
    ell(x + r, y + 1, r * 0.9, r * 0.65, W, 1.5);
    ell(x, y - 1, r, r * 0.85, W, 1.5);
    ell(x, y + 3, r * 1.5, r * 0.45, W, 0);
    for (let i = -r; i < r; i += 2) dot(x + i, y + 4, K);
  }
  function scene(f, t) {
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24, r = 30 + p * 30;
      for (const [a0, a1] of [[-0.45, 0.45], [Math.PI - 0.45, Math.PI + 0.45]]) {
        if (p < 0.65) arc(78, 68, r, r * 0.85, a0, a1, K, 4);
        arc(78, 68, r, r * 0.85, a0, a1, p < 0.65 ? W : K, p < 0.65 ? 2 : 1);
      }
    }
    put(tower);
    const a = Math.sin(t * 2) * 0.22, c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [78 + u * c - v * s, 47 + u * s + v * c];
    tube([P(0, 0), P(0, 8)], 3, 3, dz(0.6), 2);
    const clap = Math.sin(t * 2 - 1) * 9;
    tube([P(0, 36), P(clap, 52)], 1.5, 1.5, K, 1);
    ell(...P(clap, 53), 4.5, 4.5, dz(0.45), 2);
    const shell = [[-7, 8], [7, 8], [13, 14], [15, 28], [18, 37], [25, 43], [24, 47], [-24, 47], [-25, 43], [-18, 37], [-15, 28], [-13, 14]].map(q => P(...q));
    poly(shell, tf((x, y) => {
      const u = ((x - 78) * c + (y - 47) * s) / 24;
      return 0.04 + 0.75 * cl(Math.abs(u + 0.35) - 0.1);
    }), 2.5);
    line([P(-19, 37), P(19, 37)], K, 2);
    line([P(-22, 43), P(22, 43)], K);
    line([P(-14, 17), P(14, 17)], K);
    line([P(-8, 13), P(-12, 30), P(-17, 40)], W, 3);
    const on = (f % 24) < 12;
    ell(78, 22, 7, 7, on ? orb(78, 22, 7, 7, 0, 0.35) : dz(0.7), 2);
    rect(69, 26, 19, 4, W, 2);
    line([[74, 19], [76, 17]], W, 2);
    if (on) for (const an of [-2.7, -2.1, -1.57, -1.04, -0.44]) line([[78 + Math.cos(an) * 12, 22 + Math.sin(an) * 10], [78 + Math.cos(an) * 14, 22 + Math.sin(an) * 14]], K, 2);
    const d = Math.sin(t) * 5;
    puff(30 + d, 133, 9);
    puff(126 - d, 136, 8);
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
return port_fog_bell_tower_post_mono;
},
function(){
const dinoflagellate_biolum_mono = (() => {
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

  const hull = [[79, 20], [84, 38], [98, 48], [113, 62], [115, 70], [108, 84], [112, 108], [115, 122], [101, 111], [90, 104], [78, 110], [68, 106], [57, 117], [52, 121], [52, 106], [50, 88], [40, 72], [44, 62], [60, 48], [74, 36]];
  function scene(f, t) {
    const glow = Math.pow(Math.max(0, Math.sin(t)), 0.7);
    const bob = Math.round(Math.sin(t) * 3);
    const M = (x, y) => [x, y + bob];
    for (let k = 0; k < 2; k++) {
      const y = 130 + k * 7;
      const p = [];
      for (let x = 24 + k * 12; x <= 132 - k * 12; x += 3) p.push([x, y + Math.sin(x * 0.14 - t * 2 + k * 2) * 2.5]);
      line(p, K, 2);
    }
    if (glow > 0.15) {
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU + 0.2, r = 49 + glow * 8 + (i & 1) * 4;
        line([[78 + Math.cos(a) * r, 74 + bob + Math.sin(a) * r], [78 + Math.cos(a) * (r + 3 + glow * 5), 74 + bob + Math.sin(a) * (r + 3 + glow * 5)]], K, 2);
      }
      ring(78, 73 + bob, 46, 50, 2, tf(() => glow * 0.45), 0);
    }
    const whip = [];
    for (let i = 0; i <= 24; i++) whip.push([92 + i * 1.5 + Math.sin(i * 0.5 - t * 3) * i * 0.25, 98 + bob + i * 1.0 - Math.sin(i * 0.5 - t * 3) * i * 0.2]);
    tube(whip, 1.8, 0.6, W, 1.6);
    poly(hull.map(q => M(...q)), tf((x, y) => {
      const u = (x - 78) / 40, v = (y - bob - 76) / 44, r = Math.sqrt(u * u + v * v);
      return cl(0.02 + r * 0.55 + (u + v) * 0.22 - glow * (1.05 - r) * 1.1);
    }), 3);
    const spin = (f % 16) / 16;
    for (let k = 0; k < 6; k++) {
      const a = ((k + spin) / 6) * Math.PI - Math.PI / 2, x = Math.sin(a) * 34;
      line(bez(M(79 + x * 0.1, 36), M(78 + x * 0.8, 50), M(78 + x, 64), M(78 + x, 68)), K);
      line(bez(M(78 + x, 82), M(78 + x, 92), M(78 + x * 0.7, 102), M(78 + x * 0.5, 107)), K);
      ell(78 + Math.sin(a + 0.25) * 25, 56 + bob, 1.6, 1.6, glow > 0.4 ? W : K, 1);
      ell(78 + Math.sin(a + 0.25) * 26, 94 + bob, 1.6, 1.6, glow > 0.4 ? W : K, 1);
    }
    poly([M(40, 70), M(78, 78), M(116, 68), M(115, 76), M(78, 87), M(42, 78)], dz(0.85 - glow * 0.3), 1.5);
    const fl = [];
    for (let x = 36; x <= 120; x += 2) fl.push([x, 77 + bob + Math.sin((x - 78) / 40) * -1 + (1 - ((x - 78) / 42) ** 2) * 5 + Math.sin(x * 0.35 - t * 4) * 3]);
    tube(fl, 1.4, 1.4, W, 1.4);
    ell(78, 62 + bob, 6 + glow * 5, 6 + glow * 5, W, glow > 0.3 ? 0 : 1.5);
    ell(78, 62 + bob, 3, 3, dz(0.5), 1);
    line([M(52, 64), M(62, 52), M(73, 42), M(77, 24)], W, 2);
    twinkle(f, 8, 34, 42, 9);
    twinkle(f, 14, 122, 44, 7);
    twinkle(f, 20, 30, 100, 6);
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
return dinoflagellate_biolum_mono;
},
function(){
const tidal_bore_river_step_mono = (() => {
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

  function tree(x, y, r) {
    rect(x - 1, y + r - 2, 4, 6, K, 0);
    const leaf = orb(x, y, r, r + 1, 0.1, 0.85);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU + x;
      ell(x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.7, r * 0.48, r * 0.48, leaf, 1.6);
    }
    ell(x, y, r * 0.75, r * 0.8, leaf, 0);
    for (let i = 0; i < 9; i++) {
      const a = hash(x + i, y) * TAU, d = hash(i, x) * r * 0.7;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      line([[px - 2, py + 1], [px, py - 1], [px + 2, py + 1]], py < y ? K : W);
    }
  }
  const banks = layer(() => {
    poly([[14, 118], [142, 118], [142, 134], [130, 144], [26, 144], [14, 134]], dz(0.55), 2);
    for (let y = 122; y < 142; y += 7) {
      line([[16, y], [140, y]], K);
      for (let x = 20 + ((y / 7) & 1) * 8; x < 138; x += 17) line([[x, y], [x, y + 6]], K);
      for (let x = 24; x < 134; x += 17) line([[x, y + 2], [x + 6, y + 2]], W);
    }
    poly([[50, 24], [106, 24], [128, 120], [28, 120]], grad(78, 24, 78, 120, 0.82, 0.62), 2);
    for (const m of [0, 1]) {
      const X = x => (m ? 156 - x : x);
      poly([[X(36), 26], [X(50), 24], [X(28), 120], [X(14), 118], [X(14), 92]], grad(14, 24, 60, 120, 0.0, 0.3), 2);
      line([[X(48), 28], [X(27), 116]], W, 2);
      line([[X(51), 26], [X(30), 118]], K, 2);
      for (let i = 0; i < 26; i++) {
        const y = 40 + hash(i, m) * 74, w = 48 - (y - 24) * 0.23, x = X(16 + hash(m + 3, i) * (w - 18));
        line([[x - 2, y - 2], [x, y + 1], [x + 2, y - 3]], K);
      }
    }
    tree(38, 32, 10); tree(28, 54, 11); tree(21, 82, 10);
    tree(119, 30, 10); tree(128, 53, 12); tree(134, 84, 9);
  });
  function scene(f, t) {
    put(banks);
    const front = 72 + Math.sin(t) * 5;
    for (let k = 0; k < 9; k++) {
      const y = 27 + ((k * 11 - f * 11 / 12) % 99 + 99) % 99;
      if (y > 116) continue;
      const half = 25 + (y - 24) * 0.21;
      for (let j = 0; j < 3; j++) {
        const x = 78 - half + 6 + ((j * 0.34 + hash(k, j) * 0.2) * (half * 2 - 18));
        if (y > front + 8) { line([[x, y], [x + 9, y]], W, y > 98 ? 2 : 1); line([[x + 2, y + 3], [x + 7, y + 3]], K); }
        else if (y < front - 14) line([[x, y], [x + 4, y - 1], [x + 8, y]], W);
      }
    }
    const half = 25 + (front - 24) * 0.21;
    for (let x = 78 - half; x <= 78 + half; x += 2) {
      const lip = front - 8 + Math.sin(x * 0.2 + t * 2) * 2;
      rect(x, lip, 3, 17 + Math.sin(x * 0.13 - t * 2) * 3, x % 8 < 2 ? dz(0.3) : W, 0);
    }
    line([[78 - half, front + 11], [78 + half, front + 11]], K, 2);
    for (let i = 0; i < 9; i++) {
      const x = 78 - half + 4 + i * (half * 2 - 8) / 8;
      ell(x, front - 7 + Math.sin(t * 3 + i * 2.1) * 3, 5 + (i % 3), 4 + ((i + 1) % 2), W, 1.6);
      arc(x, front - 6 + Math.sin(t * 3 + i * 2.1) * 3, 3, 2.5, 0.3, 2, K);
      ell(x + 3, front + 10 + Math.sin(t * 4 + i) * 2, 4, 3, W, 1.2);
    }
    for (let i = 0; i < 12; i++) {
      const p = ((f + i * 7) % 16) / 16;
      const x = 78 - half + 6 + hash(i, 5) * (half * 2 - 12) + (hash(i, 9) - 0.5) * 12 * p;
      const y = front - 9 - Math.sin(p * Math.PI) * (10 + hash(i, 2) * 12);
      if (p < 0.85) ell(x, y, p < 0.5 ? 1.6 : 1, p < 0.5 ? 1.6 : 1, W, 1.4);
    }
    twinkle(f, 6, 64, 36, 6);
    twinkle(f, 30, 94, 104, 7);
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
return tidal_bore_river_step_mono;
},
function(){
const bg_vietnam_limestone_bay_mono = (() => {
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

  function karst(p, d0, d1, leaf) {
    poly(p, tf((x, y) => cl(d0 + (d1 - d0) * ((x % 9) < 3 ? 1 : 0.35) + hash(x >> 1, y >> 2) * 0.16)), 1.6);
    if (!leaf) return;
    for (const [x, y, r] of leaf) {
      ell(x, y, r, r * 0.7, dz(0.8), 1);
      for (let i = 0; i < r; i++) {
        const u = x - r + 2 + hash(x, i) * (2 * r - 4), v = y - r * 0.5 + hash(i, y) * r * 0.8;
        line([[u - 1, v], [u, v - 1], [u + 1, v]], W);
      }
    }
  }
  const sky = layer(() => {
    poly([[18, 20], [138, 20], [144, 26], [144, 130], [138, 136], [18, 136], [12, 130], [12, 26]], grad(78, 20, 78, 84, 0.3, 0.02), 3);
    ell(42, 40, 11, 11, W, 1.5);
    karst([[14, 90], [20, 62], [28, 54], [34, 66], [40, 90]], 0.15, 0.3);
    karst([[62, 90], [68, 58], [74, 50], [80, 62], [86, 90]], 0.15, 0.3);
    karst([[124, 90], [130, 60], [137, 56], [143, 68], [143, 90]], 0.15, 0.3);
    rect(13, 87, 131, 47, grad(78, 87, 78, 134, 0.22, 0.72), 0);
    line([[13, 87], [143, 87]], K);
  });
  const isles = layer(() => {
    karst([[88, 96], [92, 70], [90, 56], [97, 38], [108, 32], [119, 40], [122, 58], [128, 72], [130, 96]], 0.3, 0.8, [[107, 36, 13], [96, 52, 7], [120, 62, 7], [100, 92, 12], [122, 93, 10]]);
    karst([[18, 108], [22, 86], [27, 72], [36, 68], [44, 78], [44, 92], [52, 108]], 0.35, 0.85, [[34, 70, 11], [23, 90, 6], [45, 104, 9], [27, 106, 9]]);
    line([[86, 98], [132, 98]], W, 2);
    line([[15, 110], [55, 110]], W, 2);
  });
  function boat(x, y) {
    const sail = (p, tone) => {
      poly(p, tone, 2);
    };
    tube([[x + 8, y - 2], [x + 8, y - 44]], 1.2, 1.2, K, 0.8);
    sail([[x - 6, y - 8], [x - 10, y - 24], [x - 4, y - 34], [x + 5, y - 38], [x + 3, y - 8]], dz(0.55));
    sail([[x + 11, y - 9], [x + 11, y - 42], [x + 20, y - 36], [x + 24, y - 22], [x + 22, y - 9]], dz(0.55));
    for (let k = 0; k < 4; k++) {
      line([[x - 8, y - 13 - k * 6], [x + 3, y - 16 - k * 6]], W);
      line([[x + 11, y - 15 - k * 7], [x + 23, y - 12 - k * 6]], W);
    }
    poly([[x - 22, y - 10], [x - 12, y - 6], [x + 22, y - 7], [x + 30, y - 13], [x + 24, y + 3], [x - 14, y + 3]], dz(0.8), 2);
    line([[x - 18, y - 6], [x + 27, y - 9]], W);
    for (let k = -9; k < 20; k += 7) rect(x + k, y - 3, 3, 3, W, 0);
    line([[x + 8, y - 44], [x + 16, y - 46], [x + 14, y - 42], [x + 8, y - 41]], K);
  }
  function scene(f, t) {
    put(sky);
    for (const [bx, by, ph] of [[58, 34, 0], [70, 28, 2]]) {
      const w = Math.sin(t * 2 + ph) * 2.5;
      line([[bx - 5, by - w], [bx, by], [bx + 5, by - w]], K);
    }
    put(isles);
    for (let i = 0; i < 26; i++) {
      const y = 91 + ((i * 17) % 41), x = 16 + hash(i, 3) * 108 + Math.sin(t + i) * 4, w = 4 + (i % 4) * 2;
      line([[x, y], [x + w, y]], y > 112 ? W : (i & 1 ? K : W));
    }
    const bob = Math.round(Math.sin(t) * 1.6);
    boat(76, 119 + bob);
    for (let k = -18; k < 24; k += 3) line([[76 + k, 125 + (k & 1)], [76 + k + Math.sin(t * 2 + k) * 2 + 2, 125 + (k & 1)]], W);
    for (const [y, sp, w, ph] of [[82, 1, 19, 0], [100, -1, 13, 2.4], [62, 1, 11, 4]]) {
      const cx = 78 + Math.sin(t * sp + ph) * 34;
      for (let dy = -3; dy <= 3; dy++) {
        const half = w * Math.sqrt(1 - (dy / 4) ** 2) + Math.sin(dy * 2 + ph) * 6;
        for (let x = Math.round(cx - half); x <= cx + half; x++) {
          if (x < 14 || x > 142) continue;
          const edge = Math.abs(dy) > 1 || Math.abs(x - cx) > half - 6;
          if (!edge || ((x + dy) & 1) === 0) dot(x, y + dy, W);
        }
      }
    }
    twinkle(f, 12, 124, 116, 5);
    twinkle(f, 34, 42, 40, 6);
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
return bg_vietnam_limestone_bay_mono;
},
function(){
const surgical_bone_rongeur_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.91, MX = x => 78 + (x - 73.5) * Z, MY = y => 78 + (y - 81.5) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 73.5, (y - 78) / Z + 81.5) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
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

  // 軸方向 u、直交方向 v の座標で斜めに置く
  const ax = 0.655, ay = -0.756;
  const P = (u, v) => [27 + u * ax - v * ay, 136 + u * ay + v * ax];
  const steel = (off, wide) => tf((x, y) => {
    const v = -(x - 27) * ay + (y - 136) * ax - off;
    const k = v / wide;
    return k < -0.45 ? 0.45 : k < 0.05 ? 0.02 : k < 0.5 ? 0.28 : 0.68;
  });
  const path = q => q.map(p => P(...p));
  function scene(f, t) {
    const c = f % 24;
    const bite = c < 8 ? 0 : c < 13 ? (c - 8) / 5 : c < 18 ? 1 : 1 - (c - 18) / 6;
    const o = 1 - bite;
    for (const s of [-1, 1]) {
      const spread = 17 + o * 8;
      const h = path(bez([76, s * 5], [56, s * 8], [30, s * (spread + 6)], [4, s * spread], 20));
      tube(h, 6, 5.5, dz(0.25), 2.5);
      line(h.map(p => [p[0] - 1, p[1] - 2]), W, 2);
      line(h.slice(8).map(p => [p[0] + 2, p[1] + 2]), K);
      for (let u = 12; u < 36; u += 5) line(path([[u, s * (spread - 4)], [u + 2, s * (spread + 6)]]), K);
      ell(...P(5, s * spread), 7, 7, orb(...P(5, s * spread), 7, 7, 0, 0.7), 2);
      const spring = path(bez([40, s * (spread - 2)], [52, s * 3], [56, 0], [58, -s * 1.5], 14));
      tube(spring, 1.6, 1.6, W, 1.6);
    }
    for (const s of [-1, 1]) {
      const g2 = o * 9;
      const arm = path([[72, -s * 4], [90, s * 6], [106, s * 4], [122, s * (4 + g2 * 0.6)]]);
      tube(arm, 5.5, 4.5, steel(s * 4, 6), 2);
      tube(path([[118, s * (4 + g2 * 0.6)], [134, s * (6 + g2)]]), 4.5, 3.5, steel(s * 5, 5), 2);
      const [jx, jy] = P(141, s * (8.5 + g2));
      ell(jx, jy, 12, 8, orb(jx, jy, 12, 8, 0, 0.65), 2, Math.atan2(ay, ax));
      ell(...P(141, s * (6.5 + g2)), 7.5, 3.5, dz(0.82), 1.2, Math.atan2(ay, ax));
      line(path([[136, s * (12.5 + g2)], [146, s * (12 + g2)]]), W, 2);
    }
    for (const u of [80, 100]) {
      const [x, y] = P(u, 0);
      ell(x, y, 7, 7, orb(x, y, 7, 7, 0, 0.75), 2);
      line([[x - 3, y + 3], [x + 3, y - 3]], K, 2);
    }
    if (bite > 0.9) star(...P(150, 0), 9);
    twinkle(f, 2, 46, 92, 8);
    twinkle(f, 20, 118, 66, 6);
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
return surgical_bone_rongeur_mono;
},
function(){
const ui_dialogue_branch_tree_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.96, MX = x => 78 + (x - 77.5) * Z, MY = y => 78 + (y - 77.5) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 77.5, (y - 78) / Z + 77.5) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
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

  const ys = [34, 78, 122];
  const paths = ys.map(y => (y === 78 ? [[62, 78], [106, 78]] : bez([62, 78], [88, 78], [78, y], [106, y], 24)));
  const base = layer(() => {
    for (const k of [0, 2]) tube(paths[k], 3, 3, dz(0.5), 2);
    poly([[18, 50], [54, 50], [62, 58], [62, 96], [54, 104], [36, 104], [22, 118], [26, 104], [18, 104], [10, 96], [10, 58]], W, 3);
    poly([[55, 53], [59, 59], [59, 95], [53, 101], [20, 101], [52, 97], [56, 90]], dz(0.25), 0);
    ell(36, 70, 11, 11, W, 2);
    poly([[25, 69], [26, 61], [33, 57], [43, 58], [48, 66], [47, 71], [40, 64], [33, 68]], dz(0.85), 1.5);
    rect(31, 71, 3, 4, K, 0); rect(40, 71, 3, 4, K, 0);
    line([[33, 78], [36, 79], [40, 78]], K);
    poly([[24, 92], [28, 84], [36, 82], [45, 84], [49, 92]], hatch(4, 1, 1, 2), 2);
  });
  function card(k, lift, sel) {
    const y = ys[k] - lift, x = 106;
    rect(x + 3, ys[k] - 14, 38, 32, dz(0.5), 0);
    poly([[x + 3, y - 17], [x + 35, y - 17], [x + 39, y - 13], [x + 39, y + 13], [x + 35, y + 17], [x + 3, y + 17], [x, y + 13], [x, y - 13]], [dz(0.12), dz(0.75), dz(0.45)][k], 2.5);
    line([[x + 3, y - 14], [x + 33, y - 14]], W, 2);
    ell(x + 20, y + 1, 12, 12, W, 2);
    const cx = x + 20, cy = y + 1;
    if (k === 0) {
      poly([[cx, cy + 8], [cx - 8, cy], [cx - 8, cy - 4], [cx - 5, cy - 7], [cx - 2, cy - 6], [cx, cy - 3], [cx + 2, cy - 6], [cx + 5, cy - 7], [cx + 8, cy - 4], [cx + 8, cy]], K, 0);
      line([[cx - 5, cy - 3], [cx - 3, cy - 5]], W, 2);
    } else if (k === 1) {
      for (const s of [-1, 1]) {
        line([[cx - s * 7, cy + 7], [cx + s * 7, cy - 7]], K, 3);
        line([[cx - s * 7, cy + 2], [cx - s * 2, cy + 7]], K, 2);
      }
    } else {
      poly([[cx - 7, cy + 6], [cx - 8, cy - 1], [cx - 3, cy - 6], [cx + 9, cy - 9], [cx + 7, cy + 2], [cx + 2, cy + 7], [cx - 3, cy + 7]], K, 0);
      line([[cx - 9, cy + 9], [cx + 5, cy - 5]], W);
      line([[cx - 9, cy + 9], [cx - 7, cy + 7]], K, 2);
      line([[cx - 2, cy + 2], [cx - 3, cy - 3]], W);
      line([[cx - 1, cy + 1], [cx + 4, cy + 2]], W);
    }
    if (sel) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const px = x + 19 + a * 22, py = y + b * 20;
      line([[px, py - b * 7], [px, py], [px - a * 7, py]], K, 3);
    }
  }
  function scene(f, t) {
    put(base);
    tube(paths[1], 5, 5, K, 2);
    for (let x = 66; x < 104; x += 7) line([[x - ((f % 8) >> 1) + 4, 76], [x - ((f % 8) >> 1) + 6, 78]], W);
    const p = (f % 24) / 24, hit = f % 24 > 17;
    card(0, Math.round(Math.sin(t) * 1.5), false);
    card(1, hit ? 3 : 0, true);
    card(2, Math.round(Math.sin(t + Math.PI) * 1.5), false);
    const x = 62 + p * 42;
    ell(x, 78, 5, 5, W, 2);
    line([[x - 12, 78], [x - 8, 78]], W, 3);
    if (hit) star(106, 78, 11 - (f % 24 - 18));
    for (let i = 0; i < 3; i++) ell(27 + i * 9, 112 + 18 - (((f + 48 - i * 4) % 16) < 4 ? 3 : 0), 3, 3, W, 2);
    twinkle(f, 14, 70, 30, 7);
    twinkle(f, 38, 80, 128, 6);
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
return ui_dialogue_branch_tree_mono;
},
function(){
const swiss_yellow_postbus_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.95, MX = x => 78 + (x - 77) * Z, MY = y => 78 + (y - 75) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 77, (y - 78) / Z + 75) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
  const grad = (x0, y0, x1, y1, d0, d1) => {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return tf((x, y) => d0 + (d1 - d0) * cl(((x - x0) * ax + (y - y0) * ay) / L));
  };
  const orb = (cx, cy, rx, ry, lo, hi) => tf((x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return hi - (hi - lo) * cl((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  });
  const cylY = (y0, y1, lo, hi) => tf((x, y) => lo + (hi - lo) * cl(Math.abs((y - y0) / (y1 - y0) * 2 - 0.65) * 0.75));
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

  const bodyTone = tf((x, y) => (y < 80 ? 0.07 : y < 96 ? 0.2 : 0.36));
  const bus = layer(() => {
    poly([[18, 52], [26, 42], [120, 42], [136, 50], [142, 76], [146, 82], [146, 110], [140, 116], [16, 116], [12, 110], [12, 62]], bodyTone, 3);
    poly([[18, 53], [26, 44], [119, 44], [134, 51], [135, 55], [18, 57]], W, 1);
    line([[22, 56], [133, 54]], K, 2);
    for (const x of [20, 43, 66]) {
      rect(x, 61, 20, 22, grad(x, 61, x + 20, 83, 0.82, 0.3), 2);
      line([[x + 3, 72], [x + 11, 63]], W, 2);
      ell(x + 11, 74, 4.5, 4.5, W, 1);
      poly([[x + 4, 82], [x + 7, 78], [x + 15, 78], [x + 18, 82]], W, 1);
      dot(x + 10, 74, K); dot(x + 13, 74, K);
      line([[x + 7, 69], [x + 15, 69]], K, 3);
    }
    rect(90, 61, 16, 50, dz(0.6), 2);
    line([[98, 62], [98, 109]], W, 2);
    line([[92, 80], [96, 66]], W);
    poly([[110, 60], [130, 60], [137, 68], [140, 84], [110, 84]], grad(110, 60, 140, 84, 0.25, 0.8), 2);
    line([[114, 78], [126, 64]], W, 2);
    line([[120, 80], [130, 69]], W);
    rect(13, 89, 77, 9, hatch(3, 1, 1, 2), 1);
    rect(107, 89, 39, 9, hatch(3, 1, 1, 2), 1);
    ell(139, 103, 5, 6, W, 2); ell(139, 103, 2, 3, dz(0.3), 0);
    rect(13, 100, 4, 9, K, 1);
    rect(10, 112, 138, 6, cylY(112, 118, 0.3, 0.9), 2);
    for (const cx of [40, 116]) ell(cx, 115, 20, 20, K, 0);
  });
  function wheel(cx, a) {
    ell(cx, 117, 17, 17, K, 1);
    ring(cx, 117, 15, 15, 2, dz(0.4), 0);
    ell(cx, 117, 10, 10, orb(cx, 117, 10, 10, 0, 0.55), 1.5);
    for (let i = 0; i < 4; i++) {
      const b = a + i * Math.PI / 2;
      ell(cx + Math.cos(b) * 6, 117 + Math.sin(b) * 6, 1.8, 1.8, K, 0);
    }
    ell(cx, 117, 2.5, 2.5, W, 1);
  }
  function scene(f, t) {
    const bob = (f % 12) < 6 ? 0 : -1;
    put(bus, 0, bob);
    rect(62, 17 + bob, 34, 23, dz(0.7), 2);
    rect(65, 20 + bob, 28, 17, W, 0);
    rect(68, 39 + bob, 4, 4, K, 0); rect(86, 39 + bob, 4, 4, K, 0);
    arc(77, 28 + bob, 7, 6, 0, TAU, K, 2);
    poly([[82, 25 + bob], [91, 21 + bob], [91, 34 + bob], [82, 31 + bob]], K, 0);
    line([[68, 28 + bob], [71, 28 + bob]], K, 2);
    wheel(40, f * TAU / 24);
    wheel(116, f * TAU / 24);
    for (let x = 8 - ((f * 2) % 24); x < 150; x += 24) {
      const a = Math.max(8, x), b = Math.min(148, x + 13);
      if (b > a) line([[a, 141], [b, 141]], K, 3);
    }
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 12) % 24) / 24;
      ell(14 - p * 4, 128 - p * 8, 2 + p * 3, 2 + p * 2.5, W, 1.5);
    }
    twinkle(f, 6, 100, 18, 9);
    twinkle(f, 28, 56, 22, 7);
    twinkle(f, 18, 134, 46, 6);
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
return swiss_yellow_postbus_mono;
},
function(){
const nordic_fish_smokehouse_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.95, MX = x => 78 + (x - 78) * Z, MY = y => 78 + (y - 78) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 78, (y - 78) / Z + 78) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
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

  const house = layer(() => {
    poly([[10, 130], [146, 130], [140, 140], [16, 140]], dz(0.45), 2);
    for (let x = 22; x < 140; x += 14) line([[x, 131], [x - 1, 139]], K);
    for (const x of [18, 50, 102, 134]) rect(x, 138, 6, 7, dz(0.75), 2);
    rect(24, 88, 108, 43, tf(x => (x % 7 < 1 ? 1 : x % 7 < 3 ? 0.35 : 0.68)), 2);
    poly([[62, 45], [86, 45], [94, 72], [54, 72]], grad(54, 50, 94, 50, 0.0, 0.5), 2.5);
    line([[67, 48], [62, 70]], K); line([[81, 48], [85, 70]], K);
    rect(58, 39, 32, 8, cyl(58, 90, 0.2, 0.8), 2);
    poly([[40, 70], [116, 70], [148, 92], [8, 92]], dz(0.72), 2.5);
    for (let y = 74; y < 92; y += 5) {
      const l = 40 - (y - 70) * 1.45, r = 116 + (y - 70) * 1.45;
      line([[l, y], [r, y]], K);
      for (let x = l + 4 + (y % 2) * 4; x < r - 2; x += 8) line([[x, y + 1], [x, y + 3]], W);
    }
    line([[41, 70], [115, 70]], W, 2);
    line([[8, 93], [148, 93]], W, 2);
    line([[8, 95], [148, 95]], K, 2);
    rect(68, 55, 20, 15, W, 2);
    line([[78, 56], [78, 68]], K, 2); line([[69, 62], [86, 62]], K, 2);
    rect(100, 103, 19, 28, dz(0.12), 2);
    for (const x of [105, 110, 115]) line([[x, 104], [x, 129]], K);
    ell(104, 117, 2, 2, K, 0);
    ell(130, 122, 9, 11, cyl(121, 139, 0.05, 0.85), 2);
    for (const y of [116, 128]) line([[122, y], [138, y]], K, 2);
    ell(130, 112, 7, 2.5, dz(0.4), 1.5);
    line([[28, 101], [94, 101]], K, 3);
    line([[28, 100], [94, 100]], W);
  });
  function fish(x, a) {
    const c = Math.sin(a) * 0.2;
    const P = v => [x + Math.sin(c) * v, 101 + v];
    line([P(0), P(4)], K, 1);
    const [bx, by] = P(13);
    ell(bx, by, 4.5, 10, cyl(bx - 5, bx + 5, 0, 0.7), 2, -c);
    poly([P(21), [P(28)[0] - 5, P(28)[1]], P(25), [P(28)[0] + 5, P(28)[1]]], dz(0.2), 1.5);
    const [ex, ey] = P(7);
    ell(ex, ey, 1.2, 1.2, K, 0);
    line([P(11), [P(14)[0] - 3, P(14)[1]]], K);
  }
  function scene(f, t) {
    put(house);
    [34, 47, 60, 73, 86].forEach((x, i) => fish(x, t + i * 1.3));
    for (let i = 5; i >= 0; i--) {
      const p = ((f + i * 8) % 48) / 48;
      const x = 74 + Math.sin(p * 7 + 1) * (3 + p * 9) + p * 36, y = 37 - p * 24;
      const r = 4 + Math.sin(Math.min(1, p * 1.25) * Math.PI) * 7;
      if (p < 0.93) {
        ell(x, y, r, r * 0.8, p > 0.65 ? dz(0.1) : W, 2);
        arc(x, y, r * 0.55, r * 0.45, p * 9, p * 9 + 3, K);
      }
    }
    twinkle(f, 10, 114, 110, 5);
    twinkle(f, 30, 80, 57, 6);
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
return nordic_fish_smokehouse_mono;
}
]);
