window.pixelBatch("8171-mono",[
function(){
const stork_clattering_bill_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.915, MX = x => 78 + (x - 79) * Z, MY = y => 78 + (y - 87.5) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 79, (y - 78) / Z + 87.5) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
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
    const c = f % 12;
    const open = [0, 0.35, 0.8, 1, 0.9, 0.5, 0.1, 0, 0, 0, 0, 0][c] * (f < 40 ? 1 : 0.5);
    const nod = [0, 0, -1, -1, -1, 0, 1, 1, 0, 0, 0, 0][c];
    const neck = bez([30, 146], [16, 112], [56, 104], [46, 64 + nod], 20);
    poly([[10, 144], [14, 126], [28, 116], [46, 120], [62, 132], [66, 144], [56, 140], [50, 145], [40, 140], [30, 145], [20, 140]], grad(20, 120, 60, 146, 0.02, 0.45), 2.5);
    tube(neck, 15, 16, grad(24, 70, 66, 100, -0.1, 0.42), 2.5);
    for (const [x, y] of [[22, 128], [34, 124], [46, 130], [28, 112], [40, 100], [36, 88]]) line([[x - 4, y - 3], [x, y + 2], [x + 4, y - 3]], K);
    const piv = [64, 58 + nod];
    const rot = (p, a) => {
      const u = p[0] - piv[0], v = p[1] - piv[1];
      return [piv[0] + u * Math.cos(a) - v * Math.sin(a), piv[1] + u * Math.sin(a) + v * Math.cos(a)];
    };
    const n = p => p.map(q => [q[0], q[1] + nod]);
    const up = n([[62, 42], [94, 47], [122, 53], [146, 60], [145, 63], [120, 62], [92, 60], [62, 60]]).map(q => rot(q, -open * 0.2));
    const lo = n([[62, 61], [94, 61], [122, 63], [143, 64], [140, 67], [112, 70], [86, 72], [62, 74]]).map(q => rot(q, open * 0.25));
    if (open > 0.1) poly([piv, rot(n([[136, 62]])[0], -open * 0.2), rot(n([[132, 66]])[0], open * 0.25)], W, 0);
    poly(lo, grad(70, 60, 76, 76, 0.45, 0.85), 2.5);
    poly(up, grad(90, 42, 86, 62, 0.15, 0.7), 2.5);
    line([up[0], up[1], up[2], up[3]].map(q => [q[0], q[1] + 3]), W, 2);
    line([up[7], up[6], up[5]].map(q => [q[0], q[1] - 3]), K);
    line([lo[1], lo[2]].map(q => [q[0], q[1] + 3]), W);
    line([up[0], up[1]].map(q => [q[0] + 8, q[1] + 8]), K, 2);
    ell(46, 53 + nod, 22, 20, grad(36, 36, 64, 74, -0.2, 0.4), 2.5);
    for (let i = 0; i < 4; i++) tube([[34 + i * 2, 40 + nod + i * 4], [15 + i * 3, 31 + nod + i * 9 + Math.sin(t * 2 + i) * 2]], 4, 0.6, W, 1.6);
    poly(n([[50, 46], [66, 46], [68, 58], [56, 56]]), dz(0.82), 1);
    ell(52, 49 + nod, 6, 6, W, 2);
    ell(53, 49 + nod, 3.5, 3.5, K, 0);
    rect(51, 47 + nod, 2, 2, W, 0);
    line(n([[44, 42], [52, 39], [62, 43]]), K, 2);
    for (let i = 0; i < 4; i++) {
      const p = ((c + i * 3) % 12) / 12;
      const x = 112 + i * 9 + p * 4, y = i & 1 ? 82 + p * 22 + i * 3 : 40 - p * 20 - i * 2;
      if (p < 0.85) {
        const r = 3 + (i % 3);
        ell(x, y, r, r, W, 2);
        dot(x + 1, y + 1, K);
      }
    }
    if (c >= 7 && c < 10) for (const [dx, dy] of [[0, -1], [1, 0], [0.3, 1]]) line([[141 + dx * 2, 63 + dy * 6 + nod], [141 + dx * 8, 63 + dy * 13 + nod]], K, 2);
    twinkle(f, 18, 108, 118, 7);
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
return stork_clattering_bill_mono;
},
function(){
const cooper_hoop_driver_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.845, MX = x => 78 + (x - 73.5) * Z, MY = y => 78 + (y - 74) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const tf = fn => (x, y) => (fn((x - 78) / Z + 73.5, (y - 78) / Z + 74) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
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

  const barrel = layer(() => {
    const side = tf((x, y) => 0.2 + Math.abs((x - 70) / 58) * 0.55 + (hash(x, y >> 3) > 0.7 ? 0.18 : 0));
    poly([[14, 102], [126, 102], [132, 124], [128, 144], [12, 144], [8, 124]], side, 2.5);
    for (const d of [-46, -30, -12, 8, 28, 45]) line(bez([70 + d, 104], [70 + d * 1.12, 116], [70 + d * 1.12, 130], [70 + d, 143], 10), K);
    ell(70, 102, 57, 17, dz(0.3), 2.5);
    ell(70, 102, 49, 13, grad(30, 92, 110, 114, 0.35, 0.65), 1.5);
    for (const x of [44, 62, 82, 100]) line([[x, 90 + Math.abs(x - 72) * 0.08], [x, 114 - Math.abs(x - 72) * 0.08]], K);
    for (const r of [8, 18, 28, 38]) arc(66, 103, r, r * 0.26, 0.3, 2.6, K);
    for (const r of [13, 23, 33]) arc(74, 101, r, r * 0.24, 3.4, 5.6, W);
  });
  function hoop(y) {
    const p = bez([9, y], [12, y + 24], [128, y + 24], [131, y], 30);
    tube(p, 5, 5, tf(x => cl(Math.abs(x - 46) / 90)), 2);
    line(p.map(q => [q[0], q[1] - 2]), W);
    for (let i = 3; i < p.length - 2; i += 5) ell(p[i][0], p[i][1] + 1, 1.3, 1.3, K, 0);
  }
  function scene(f, t) {
    const c = f % 16;
    const lift = [0, 0, 0, 1, 3, 6, 9, 12, 14, 15, 15, 14, 11, 7, 3, 0][c];
    put(barrel);
    hoop(c < 3 ? 115 : 113);
    hoop(132);
    const y = -lift, x = Math.round(lift * 0.3);
    const P = (u, v) => [u + x, v + y];
    tube([P(94, 72), P(129, 20)], 7, 8.5, tf((px, py) => {
      const k = (px - x - 94) * 0.83 + (py - y - 72) * 0.56;
      return k < -3 ? 0.08 : k < 3 ? 0.28 : 0.62;
    }), 2.5);
    line([P(95, 63), P(124, 20)], K);
    line([P(101, 64), P(130, 22)], K);
    ell(...P(130, 18), 9, 7, dz(0.45), 2, 0.6);
    line([P(124, 14), P(135, 22)], K, 2);
    poly([P(84, 62), P(105, 76), P(102, 82), P(81, 68)], dz(0.75), 2.5);
    line([P(85, 65), P(102, 76)], W, 2);
    poly([P(81, 68), P(102, 82), P(98, 92), P(92, 120), P(84, 118), P(83, 112), P(64, 100), P(57, 101), P(70, 80)], grad(60 + x, 90 + y, 100 + x, 90 + y, 0.0, 0.7), 2.5);
    line([P(78, 74), P(68, 96)], W, 3);
    line([P(66, 98), P(88, 114)], K, 2);
    line([P(91, 82), P(87, 108)], K);
    ell(...P(86, 80), 3, 3, dz(0.6), 1.5);
    if (c < 6) {
      const d = c * 3;
      for (const [sx, sy, dx, dy] of [[54, 104, -1, -0.5], [58, 118, -1, 0.3], [100, 122, 1, -0.2], [62, 90, -0.6, -1]]) {
        line([[sx + dx * d, sy + dy * d], [sx + dx * (d + 6), sy + dy * (d + 6)]], W, 4);
        line([[sx + dx * d, sy + dy * d], [sx + dx * (d + 6), sy + dy * (d + 6)]], K, 2);
      }
      star(88, 122, 11 - c * 1.6);
    }
    twinkle(f, 8, 68 + x, 86 + y, 9);
    twinkle(f, 30, 30, 96, 6);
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
return cooper_hoop_driver_mono;
},
function(){
const char_globe_map_maker_mono = (() => {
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

  const gx = 106, gy = 70, R = 34;
  const land = [[0.4, 0.45, 0.75, 0.5], [1.0, -0.15, 0.45, 0.75], [2.6, 0.25, 0.65, 0.42], [3.3, -0.4, 0.5, 0.45], [4.5, 0.55, 0.9, 0.38], [5.2, -0.05, 0.4, 0.55]];
  function globe(f) {
    const spin = f / 48 * TAU;
    ell(gx, gy, R, R, (x, y) => {
      const u = (x - gx) / R, v = (y - gy) / R, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lon = Math.atan2(u, z) + spin, lat = -Math.asin(Math.max(-1, Math.min(1, v)));
      let on = false;
      for (const [a, b, ra, rb] of land) {
        const d = Math.atan2(Math.sin(lon - a), Math.cos(lon - a)) / ra, e = (lat - b) / rb;
        if (d * d + e * e + Math.sin(lon * 7 + lat * 9) * 0.22 < 1) { on = true; break; }
      }
      const shade = cl(0.55 - (-0.5 * u - 0.6 * v + 0.62 * z) * 0.6);
      return dz(on ? 0.55 + shade * 0.6 : shade * 0.55)(x, y);
    }, 2.5);
    for (let k = 0; k < 4; k++) {
      const a = ((k * Math.PI / 2 - spin) % TAU + TAU) % TAU;
      if (a < Math.PI) arc(gx, gy, Math.abs(Math.cos(a)) * R, R - 1, Math.cos(a) > 0 ? -1.5 : Math.PI - 1.64, Math.cos(a) > 0 ? 1.5 : Math.PI + 1.64, K);
    }
    line([[gx - R + 2, gy], [gx - 14, gy + 5], [gx + 14, gy + 5], [gx + R - 2, gy]], K);
    arc(gx - 4, gy - 4, R - 10, R - 10, 3.5, 4.5, W, 2);
  }
  function scene(f, t) {
    arc(gx, gy, 40, 40, -1.15, 1.95, K, 6);
    arc(gx, gy, 40, 40, -1.15, 1.95, W, 2);
    tube([[gx, gy + 38], [gx, gy + 60]], 4, 6, cyl(gx - 6, gx + 6, 0.1, 0.8), 2);
    ell(gx, 136, 27, 8, orb(gx, 136, 27, 8, 0.1, 0.8), 2.5);
    globe(f);
    ell(gx + 16, gy - 37, 4, 4, dz(0.3), 2);
    const nod = Math.round(Math.sin(t * 2) * 1.5), hand = Math.sin(t * 2) * 5;
    poly([[22, 72], [48, 68], [62, 80], [66, 108], [68, 144], [12, 144], [12, 96]], grad(14, 80, 68, 100, 0.0, 0.4), 2.5);
    line([[36, 78], [42, 100], [42, 142]], K, 2);
    poly([[30, 72], [40, 96], [46, 72]], dz(0.6), 2);
    poly([[37, 75], [43, 77], [40, 90]], K, 1);
    for (const y of [108, 122, 134]) ell(48, y, 2.2, 2.2, dz(0.5), 1.5);
    rect(19, 114, 16, 13, W, 1.6); line([[23, 114], [21, 104]], K, 3); line([[29, 114], [30, 107]], K, 2);
    const hy = 46 + nod;
    ell(38, hy, 19, 21, grad(26, hy - 16, 58, hy + 18, -0.05, 0.3), 2.5);
    for (const [x, y, r] of [[21, -8, 9], [19, 4, 9], [23, 15, 7], [28, -18, 9], [40, -22, 9], [51, -17, 7]]) {
      ell(x, hy + y, r, r, orb(x, hy + y, r, r, 0, 0.45), 1.6);
      arc(x, hy + y, r * 0.55, r * 0.55, 0.4, 2.4, K);
    }
    ell(27, hy + 3, 3.5, 5, dz(0.2), 1.5);
    for (const x of [41, 54]) {
      ell(x, hy - 1, 6, 6, W, 2);
      ell(x + 1.5, hy - 0.5, 1.8, 2.2, K, 0);
      line([[x - 5, hy - 10], [x + 4, hy - 9]], K, 2);
    }
    line([[46, hy - 2], [48, hy - 2]], K, 2); line([[35, hy - 3], [28, hy]], K);
    line([[57, hy + 2], [61, hy + 8], [55, hy + 10]], K, 2);
    tube([[37, hy + 15], [48, hy + 12], [57, hy + 16]], 4, 2, W, 1.8);
    line([[44, hy + 20], [52, hy + 20]], K, 2);
    const strip = bez([70, 76 + hand], [82, 50 + hand], [92, 44], [101, 38], 20);
    tube(strip, 5, 1.5, W, 1.8);
    for (let i = 3; i < 17; i += 4) line([[strip[i][0] - 2, strip[i][1] - 1], [strip[i][0] + 1, strip[i][1] + 2]], K);
    tube([[50, 82], [56, 100], [70, 80 + hand]], 7, 5, grad(46, 80, 72, 104, 0.05, 0.5), 2.5);
    ell(72, 77 + hand, 7, 6, W, 2);
    line([[72, 76 + hand], [79, 73 + hand]], K); line([[72, 80 + hand], [78, 78 + hand]], K);
    tube([[24, 80], [34, 112], [66, 112 - hand * 0.4]], 7, 5, grad(20, 90, 60, 118, 0.05, 0.45), 2.5);
    ell(71, 111 - hand * 0.4, 6, 6, W, 2);
    tube([[74, 109 - hand * 0.4], [88, 94 - hand * 0.4]], 2, 1.2, dz(0.6), 1.8);
    ell(88, 93 - hand * 0.4, 3, 4, K, 1, 0.7);
    twinkle(f, 10, 140, 32, 7);
    twinkle(f, 34, 92, 22, 6);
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
return char_globe_map_maker_mono;
},
function(){
const dental_amalgam_capsule_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.955, MX = x => 78 + (x - 78.5) * Z, MY = y => 78 + (y - 74.5) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 78.5, (y - 78) / Z + 74.5) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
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
    const sh = [0, 7, 0, -7][f % 4], mid = sh === 0;
    const a = -0.36 + (sh > 0 ? 0.035 : sh < 0 ? -0.035 : 0);
    const c = Math.cos(a), s = Math.sin(a);
    const cx = 78 + sh, cy = 68;
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const V = (x, y) => -(x - cx) * s + (y - cy) * c;
    const half = (u0, u1, base) => {
      const q = [];
      for (let i = 0; i <= 12; i++) {
        const b = -Math.PI / 2 + i / 12 * Math.PI;
        q.push(P(u1 + Math.cos(b) * 20 * Math.sign(u1), Math.sin(b) * 30));
      }
      q.push(P(u0, 30), P(u0, -30));
      poly(q, tf((x, y) => {
        const k = V(x, y) / 30;
        return k < -0.75 ? base + 0.2 : k < -0.35 ? base - 0.2 : k < 0.35 ? base + 0.05 : k < 0.7 ? base + 0.28 : base + 0.5;
      }), 3);
    };
    half(0, -34, 0.12);
    half(0, 34, 0.45);
    line([P(4, -18), P(46, -18)], W, 3);
    line([P(-46, -18), P(-28, -18)], W, 3);
    const win = [];
    for (let i = 0; i < 24; i++) {
      const b = i / 24 * TAU;
      win.push(P(-25 + Math.cos(b) * 19, 2 + Math.sin(b) * 21));
    }
    poly(win, dz(0.78), 2.5);
    for (let i = 0; i < 9; i++) {
      const bx = -25 + Math.cos(i * 2.4) * (i ? 10 : 0) + Math.sin(f * 1.9 + i * 2) * 3;
      const by = 2 + Math.sin(i * 2.4) * (i ? 12 : 0) + Math.cos(f * 2.3 + i) * 3;
      const [x, y] = P(bx, by);
      ell(x, y, 5, 5, orb(x, y, 5, 5, 0, 0.75), 1.5);
      dot(x - 2, y - 2, W);
    }
    arc(...P(-25, 2), 15, 17, 3.4, 4.3, W, 2);
    tube([P(-4, -31), P(-4, 31)], 5, 5, W, 2);
    tube([P(4, -31), P(4, 31)], 5, 5, dz(0.55), 2);
    for (let v = -24; v <= 24; v += 8) line([P(-7, v), P(-1, v)], K);
    for (const u of [20, 27, 34]) line([P(u, -6), P(u, 22)], K, 2);
    for (const u of [23, 30, 37]) line([P(u, -5), P(u, 21)], W);
    if (!mid) {
      const d = sh > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const x = 78 + d * (58 + k * 6);
        arc(x - d * 14, cy - d * 4, 15, 24 - k * 5, d > 0 ? -0.8 : Math.PI - 0.8, d > 0 ? 0.8 : Math.PI + 0.8, K, 3 - (k > 1));
      }
    }
    ell(78, 132, 36 + (mid ? 4 : 0), 5, tf((x, y) => 0.45), 0);
    for (let i = 0; i < 3; i++) {
      const x = 40 + i * 37 + sh;
      line([[x, 116], [x - sh * 0.8, 121]], K, 2);
    }
    twinkle(f, 0, 40, 30, 9);
    twinkle(f, 14, 118, 108, 10);
    twinkle(f, 28, 36, 106, 8);
    twinkle(f, 38, 112, 20, 7);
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
return dental_amalgam_capsule_mono;
},
function(){
const chuck_a_luck_cage_mono = (() => {
  const N = 156, TAU = Math.PI * 2, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N), IDX = new Int32Array(N * N), VAL = new Uint8Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const Z = 0.94, MX = x => 78 + (x - 78) * Z, MY = y => 78 + (y - 73) * Z, M = p => [MX(p[0]), MY(p[1])];
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tf = fn => (x, y) => (fn((x - 78) / Z + 78, (y - 78) / Z + 73) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  const dz = d => tf(() => d);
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

  const frame = layer(() => {
    poly([[12, 128], [144, 128], [148, 136], [140, 144], [16, 144], [8, 136]], cylY(128, 144, 0.2, 0.8), 2.5);
    line([[14, 131], [142, 131]], W, 2);
    for (let x = 24; x < 140; x += 12) ell(x, 138, 2, 2, W, 1);
    for (const x of [18, 138]) {
      tube([[x, 72], [x, 126]], 4.5, 4.5, cyl(x - 5, x + 5, 0.05, 0.75), 2);
      rect(x - 7, 121, 15, 7, dz(0.35), 2);
      ell(x, 68, 7, 7, orb(x, 68, 7, 7, 0, 0.65), 2);
      ell(x, 58, 4, 4, W, 2);
    }
  });
  function die(x, y, a, n, tone) {
    const c = Math.cos(a) * 9, s = Math.sin(a) * 9;
    poly([[x - c + s, y - s - c], [x + c + s, y + s - c], [x + c - s, y + s + c], [x - c - s, y - s + c]], tone, 2);
    const pips = [[[0, 0]], [[-0.45, -0.45], [0.45, 0.45]], [[-0.5, -0.5], [0, 0], [0.5, 0.5]], [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]][n];
    for (const [u, v] of pips) {
      const px = x + u * c - v * s, py = y + u * s + v * c;
      ell(px, py, 2.6, 2.6, K, 0);
      if (tone !== W) ell(px, py, 1.4, 1.4, W, 0);
    }
  }
  function scene(f, t) {
    const turn = f < 24 ? (1 - Math.cos(f / 24 * Math.PI)) / 2 : 1;
    const a = turn * TAU, c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [78 + u * c - v * s, 68 + u * s + v * c];
    put(frame);
    for (const m of [-1, 1]) {
      tube([[78 + m * 60, 68], [78, 68]], 2.5, 2.5, W, 2);
      for (let x = 14; x < 56; x += 7) line([[78 + m * x, 66], [78 + m * x + 2, 70]], K);
    }
    for (const v of [-52, 52]) {
      for (const u of [-34, -17, 0, 17, 34]) line([P(u, v), P(u * 0.24, 0)], K, 2);
      for (const u of [-25, -8, 8, 25]) line([P(u, v), P(u * 0.24, 0)], K);
      for (const k of [0.62, 0.34]) line([P(-34 * (0.24 + 0.76 * k), v * k), P(34 * (0.24 + 0.76 * k), v * k)], K);
    }
    const tumble = f < 24;
    for (let i = 0; i < 3; i++) {
      let x, y, rot;
      const rest = [[61, 106, -0.12], [80, 107, 0.08], [96, 104, 0.35]][i];
      if (tumble) {
        const q = f / 24, w = Math.sin(q * Math.PI);
        x = rest[0] + (78 + Math.cos(a + i * 2.1 + 1.2) * 20 - rest[0]) * w;
        y = rest[1] + (68 + Math.sin(a + i * 2.1 + 1.2) * 28 - rest[1]) * w;
        rot = rest[2] + q * TAU * (i === 1 ? -1 : 1);
      } else {
        const q = (f - 24) / 24, hop = Math.abs(Math.sin(q * Math.PI * (3 + i * 0.5))) * (1 - q) * (22 - i * 4);
        x = rest[0]; y = rest[1] - (q < 0.95 ? hop : 0);
        rot = rest[2] + (q < 0.7 ? Math.sin(q * 9 + i) * (0.7 - q) : 0);
      }
      die(x, y, rot, [2, 3, 1][i], [W, dz(0.3), W][i]);
    }
    for (const v of [-52, 52]) {
      tube([P(-34, v), P(34, v)], 4, 4, W, 2);
      line([P(-30, v + (v > 0 ? 2 : -2)), P(30, v + (v > 0 ? 2 : -2))], K);
      for (const u of [-34, 34]) ell(...P(u, v), 4.5, 4.5, dz(0.5), 2);
    }
    for (const m of [-1, 1]) {
      tube([P(m * 34, -52), P(m * 8, 0), P(m * 34, 52)], 2.2, 2.2, W, 1.8);
    }
    ell(78, 68, 9, 9, orb(78, 68, 9, 9, 0, 0.7), 2);
    line([[75, 71], [81, 65]], K, 2);
    if (f > 3 && f < 20) {
      for (const k of [0, Math.PI]) arc(78, 68, 61, 58, a + k - 2.3, a + k - 1.7, K, 3);
    }
    twinkle(f, 26, 40, 26, 8);
    twinkle(f, 36, 118, 38, 7);
    twinkle(f, 44, 106, 130, 6);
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
return chuck_a_luck_cage_mono;
},
function(){
const electric_salad_spinner_mono = (() => {
  // ボタンで野菜の水を切る電動水切り　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function leaf(x, y, r, seed) {
    part(() => {
      const p = [];
      for (let i = 0; i < 22; i++) {
        const a = i / 22 * TAU, m = r * (1 + (i % 2 ? 0.16 : -0.04) + 0.1 * hash(i, seed));
        p.push([x + Math.cos(a) * m, y + Math.sin(a) * m * 0.86]);
      }
      poly(p, ball(x - 3, y - 4, r * 1.2, r * 1.15, 0.08, 0.86));
    }, 1, 2);
    path(bez([x, y + r * 0.7], [x - 2, y + 2], [x + 2, y - 3], [x + (seed % 2 ? 5 : -5), y - r * 0.62]), 2, 2);
    for (let k = 0; k < 3; k++) {
      const vy = y + r * 0.34 - k * r * 0.34;
      line(x, vy, x - r * 0.46, vy - r * 0.24, 2);
      line(x, vy, x + r * 0.46, vy - r * 0.2, 2);
    }
  }
  function bowlShape() {
    return [[27, 68]].concat(bez([27, 68], [24, 122], [46, 138], [78, 138]), bez([78, 138], [110, 138], [132, 122], [129, 68]));
  }
  function art(t, a) {
    part(() => poly(bowlShape(), 2), 1, 3);
    const spin = a * 2;
    const items = [];
    for (let i = 0; i < 6; i++) {
      const ang = spin + i * TAU / 6;
      items.push([Math.cos(ang), 78 + Math.sin(ang) * 31, 91 + (i % 2) * 9 + Math.cos(ang) * 6, 17 + (i % 3) * 2, i + 3]);
    }
    items.sort((p, q) => p[0] - q[0]);
    for (const it of items) leaf(it[1], it[2], it[3], it[4]);
    // かごの縦桟（回転）
    for (let i = 0; i < 14; i++) {
      const ang = spin + i * TAU / 14;
      if (Math.cos(ang) < 0.05) continue;
      const s = Math.sin(ang);
      const bar = bez([78 + s * 44, 80], [78 + s * 45, 110], [78 + s * 30, 126], [78 + s * 14, 128]);
      path(bar, 2, 3);
      path(bar.map(q => [q[0] + 2, q[1]]), 1, 1);
    }
    part(() => { path(bez([34, 80], [50, 89], [106, 89], [122, 80]), 2, 3); }, 1, 1);
    part(() => oval(78, 128, 20, 4, tone(0.3)), 1, 1);
    // 透明ボウルの反射
    part(() => path(bez([34, 76], [32, 104], [42, 122], [58, 130]), 2, 3), 1, 1);
    line(41, 80, 40, 94, 2, 2);
    path(bez([122, 78], [123, 100], [116, 118], [102, 128]), 1, 1);
    // ふた
    const press = t % 24 < 5 ? 3 : 0;
    part(() => oval(78, 28 + press, 15, 9, ball(72, 24 + press, 18, 12, 0.05, 0.75)), 1, 2);
    part(() => rect(62, 28 + press, 32, 10 - press, cyl(62, 94, 0, 0.6)), 1, 2);
    part(() => {
      poly([[36, 46], [46, 37], [110, 37], [120, 46]], lin(46, 36, 112, 50, 0, 0.35));
      rect(30, 46, 97, 8, cyl(30, 126, 0, 0.55));
    }, 1, 2);
    part(() => rect(23, 55, 111, 10, cyl(23, 133, 0, 0.7)), 1, 2);
    line(30, 61, 126, 61, 1, 1);
    for (let x = 40; x <= 116; x += 19) rect(x, 49, 6, 2, 1);
    // はじける水滴
    const drops = [[20, 88, -1], [136, 96, 1], [22, 112, -1], [134, 76, 1], [136, 118, 1], [20, 72, -1]];
    drops.forEach((d, i) => {
      const u = ((t + i * 5) % 24) / 24;
      if (u > 0.7) return;
      const x = d[0] + d[2] * u * 9, y = d[1] + u * u * 14;
      part(() => { oval(x, y + 1, 2.6, 2.6, 2); poly([[x - 2, y], [x - d[2] * 2, y - 5], [x + 2, y]], 2); }, 1, 1);
    });
    glint(t, 2, 46, 100, 7);
    glint(t, 18, 110, 74, 6);
    glint(t, 32, 100, 118, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_salad_spinner_mono;
},
function(){
const wooden_pantograph_arm_mono = (() => {
  // 絵を拡大複写する菱形リンク写図器　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function slat(p, q) {
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const ex = dx / l * 6, ey = dy / l * 6, w = 5.5;
    part(() => {
      cap(p[0] - ex, p[1] - ey, q[0] + ex, q[1] + ey, w, w, 2);
    }, 1, 2);
    line(p[0] + nx * 3.5, p[1] + ny * 3.5, q[0] + nx * 3.5, q[1] + ny * 3.5, tone(0.55), 3);
    line(p[0] - nx * 1, p[1] - ny * 1, p[0] + dx * 0.42 - nx, p[1] + dy * 0.42 - ny, 1, 1);
    line(p[0] + dx * 0.56 - nx * 2, p[1] + dy * 0.56 - ny * 2, p[0] + dx * 0.9 - nx * 2, p[1] + dy * 0.9 - ny * 2, 1, 1);
    line(p[0] + dx * 0.3 + nx * 1, p[1] + dy * 0.3 + ny * 1, p[0] + dx * 0.66 + nx, p[1] + dy * 0.66 + ny, 1, 1);
  }
  function pin(p, r) {
    part(() => oval(p[0], p[1], r, r, ball(p[0] - 1, p[1] - 1, r + 1, r + 1, 0, 0.85)), 1, 2);
    line(p[0] - 2, p[1] + 1, p[0] + 2, p[1] - 1, 1, 1);
  }
  function art(t, a) {
    const phi = 0.66 + 0.14 * Math.sin(a), s = 42;
    const L = [23, 76], c = Math.cos(phi) * s, h = Math.sin(phi) * s;
    const T = [L[0] + c, L[1] - h], B = [L[0] + c, L[1] + h], R = [L[0] + 2 * c, L[1]];
    const E = [R[0] + c * 0.56, R[1] + h * 0.56], F = [R[0] + c * 0.46, R[1] - h * 0.46];
    // 描いた弧
    const trace = bez([74, 118], [94, 142], [122, 142], [140, 114], 30);
    for (let i = 0; i < trace.length - 1; i += 3) {
      part(() => line(trace[i][0], trace[i][1], trace[i + 1][0], trace[i + 1][1], 1, 2), 2, 1);
    }
    part(() => { oval(L[0], L[1] + 12, 13, 8, tone(0.82)); rect(L[0] - 13, L[1] + 4, 27, 8, cyl(10, 36, 0.45, 1)); }, 1, 2);
    part(() => oval(L[0], L[1] + 4, 13, 6, tone(0.7)), 1, 1);
    slat(L, T);
    slat(L, B);
    slat(T, E);
    slat(B, F);
    pin(T, 5); pin(B, 5); pin(R, 5); pin(L, 6); pin(F, 4);
    // 赤鉛筆
    const tip = [E[0] - 1, E[1] + 20], top = [E[0] + 15, E[1] - 46];
    const ux = (top[0] - tip[0]), uy = (top[1] - tip[1]), ul = Math.hypot(ux, uy);
    const at = (d, w) => [tip[0] + ux / ul * d - uy / ul * w, tip[1] + uy / ul * d + ux / ul * w];
    part(() => {
      poly([tip, at(13, 6), at(13, -6)], lin(tip[0] - 6, tip[1], tip[0] + 8, tip[1], 0.05, 0.4));
      poly([at(13, 6), at(ul - 8, 6), at(ul - 8, -6), at(13, -6)], tone(0.62));
      poly([at(ul - 8, 6), at(ul - 2, 5), at(ul - 2, -5), at(ul - 8, -6)], 2);
      oval(at(ul - 2, 0)[0], at(ul - 2, 0)[1], 5, 4, tone(0.8));
    }, 1, 2);
    poly([tip, at(5, 2.4), at(5, -2.4)], 1);
    line(at(14, 2)[0], at(14, 2)[1], at(ul - 9, 2)[0], at(ul - 9, 2)[1], 2, 2);
    line(at(13, -3)[0], at(13, -3)[1], at(ul - 9, -3)[0], at(ul - 9, -3)[1], 1, 1);
    line(at(ul - 8, 6)[0], at(ul - 8, 6)[1], at(ul - 8, -6)[0], at(ul - 8, -6)[1], 1, 2);
    pin(E, 4);
    glint(t, 4, T[0] + 3, T[1] - 4, 7);
    glint(t, 22, R[0], R[1] - 6, 7);
    glint(t, 36, at(30, 4)[0], at(30, 4)[1], 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_pantograph_arm_mono;
},
function(){
const vintage_luggage_rack_mono = (() => {
  // 宿で鞄を乗せる布帯の折りたたみ荷物台　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function legPair(dx, dy, dark) {
    const wood = dark ? tone(0.72) : tone(0.34);
    for (const s of [[[32, 66], [118, 134]], [[118, 66], [32, 134]]]) {
      const x0 = s[0][0] + dx, y0 = s[0][1] + dy, x1 = s[1][0] + dx, y1 = s[1][1] + dy;
      part(() => cap(x0, y0, x1, y1, 5, 5, wood), 1, 2);
      if (!dark) {
        line(x0, y0 - 3, x1, y1 - 3, 2, 2);
        path(bez([x0, y0 + 2], [x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.3 - 2], [x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.7 + 4], [x1, y1 + 1]), 1, 1);
      }
      part(() => oval(x1, y1 + 3, 7, 3.5, tone(0.9)), 1, 1);
    }
  }
  function brass(x, y) {
    part(() => oval(x, y, 3.5, 3.5, ball(x - 1, y - 1, 4, 4, 0, 0.8)), 1, 1);
    px(x - 1, y - 1, 2);
  }
  function art(t, a) {
    const sag = 7 + 2.5 * Math.sin(a);
    bake("back", () => {
      legPair(14, -20, true);
      part(() => rect(34, 34, 103, 9, tone(0.55)), 1, 2);
      line(36, 36, 134, 36, 2, 2);
    });
    for (const x of [40, 69, 98]) {
      const L = bez([x + 12, 38], [x + 8, 46 + sag], [x + 3, 56 + sag], [x - 3, 66], 16);
      const R = L.map((q, i) => [q[0] + 22, q[1]]);
      part(() => poly(L.concat(R.slice().reverse()), (X, Y) => dz(X, Y, Y < 46 ? 0.8 : Y < 54 + sag / 2 ? 0.68 : 0.5)), 1, 2);
      for (const off of [5, 15]) {
        path(L.map(q => [q[0] + off, q[1]]), 2, 3);
      }
      path(L.map(q => [q[0] + 10, q[1]]), 1, 2);
      path(L.map(q => [q[0] + 2, q[1]]), 1, 1);
    }
    bake("front", () => {
      legPair(0, 0, false);
      part(() => rect(22, 64, 104, 11, cyl(10, 190, 0.05, 0.6)), 1, 2);
      poly([[126, 64], [138, 45], [138, 54], [126, 75]], 1);
      poly([[127, 66], [136, 50], [136, 54], [127, 72]], tone(0.6));
      line(23, 66, 123, 66, 2, 2);
      path(bez([28, 71], [55, 68], [90, 75], [122, 70]), 1, 1);
      line(14, 45, 22, 64, 1, 3);
      pinAll();
    });
    function pinAll() {
      for (const x of [30, 55, 84, 113]) brass(x, 70);
      brass(75, 100);
      brass(43, 39); brass(130, 39);
    }
    glint(t, 0, 30, 70, 8);
    glint(t, 12, 55, 70, 7);
    glint(t, 24, 84, 70, 8);
    glint(t, 36, 113, 70, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_luggage_rack_mono;
},
function(){
const portable_ph_probe_meter_mono = (() => {
  // 細い棒センサーで測る携帯酸性度計　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function art(t, a) {
    const dip = (1 - Math.cos(a)) / 2;
    const py = Math.round(dip * 14);
    const level = clamp((dip - 0.25) * 1.5);
    const cord = bez([52, 40], [52, 8], [112, 2], [112, 30 + py], 40);
    part(() => path(cord, tone(0.85), 5), 1, 1);
    path(cord.map(q => [q[0], q[1] - 1]), 2, 1);
    bake("body", () => {
      part(() => rect(42, 33, 20, 10, cyl(42, 62, 0.3, 0.9)), 1, 2);
      part(() => {
        rect(24, 46, 56, 88, cyl(10, 100, 0.25, 0.9));
        rect(28, 42, 48, 4, tone(0.3));
        rect(28, 134, 48, 4, tone(0.8));
      }, 1, 3);
      line(28, 50, 28, 128, 2, 2);
      part(() => rect(31, 52, 42, 40, 1), 2, 2);
      line(34, 126, 70, 126, 1, 2);
      line(36, 130, 68, 130, 1, 1);
      for (const x of [38, 52, 66]) {
        part(() => oval(x, 104, 5, 5, ball(x - 1, 102, 6, 6, 0, 0.6)), 1, 2);
      }
      part(() => rect(36, 115, 32, 6, 2), 1, 1);
      line(40, 118, 62, 118, 1, 1);
    });
    for (let i = 0; i < 5; i++) {
      const on = level * 5 > i + 0.3;
      const h = 8 + i * 6, x = 35 + i * 7;
      if (on) rect(x, 87 - h, 5, h, 2);
      else { rect(x, 85, 5, 2, 2); px(x + 2, 87 - h, 2); }
    }
    rect(35, 55, 3 + Math.round(level * 31), 3, 2);
    // 雫の水たまり
    part(() => oval(112, 132, 27, 8, lin(100, 126, 126, 140, 0.1, 0.65)), 1, 2);
    path(bez([92, 130], [98, 126], [108, 125], [116, 126]), 2, 2);
    // 電極棒
    part(() => rect(104, 28 + py, 17, 18, cyl(104, 121, 0.2, 0.95)), 1, 2);
    part(() => { rect(106, 47 + py, 13, 56, cyl(106, 119, 0, 0.45)); oval(112, 106 + py, 8, 9, ball(109, 103 + py, 10, 11, 0, 0.55)); }, 1, 2);
    line(112, 50 + py, 112, 100 + py, 1, 1);
    line(109, 52 + py, 109, 94 + py, 2, 2);
    for (let y = 56; y <= 92; y += 9) line(114, y + py, 118, y + py, 1, 1);
    rect(104, 45 + py, 17, 3, 1);
    oval(112, 107 + py, 2.5, 2.5, 1);
    if (dip > 0.6) {
      part(() => oval(112, 127, 15, 4, tone(0.2)), 1, 1);
      const u = (t % 8) / 8;
      for (let k = -1; k <= 1; k += 2) {
        path(bez([112 + k * (17 + u * 7), 124], [112 + k * (20 + u * 8), 127], [112 + k * (20 + u * 8), 131], [112 + k * (17 + u * 7), 133]), 1, 1);
        part(() => oval(112 + k * (14 + u * 12), 119 - Math.sin(u * Math.PI) * 9, 2, 2, 2), 1, 1);
      }
    }
    glint(t, 20, 119, 110 + py, 8);
    glint(t, 30, 66, 58, 6);
    glint(t, 2, 98, 133, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return portable_ph_probe_meter_mono;
},
function(){
const pneumatic_trash_chute_mono = (() => {
  // 地下へ吸い込む銀色の街角ごみ投入柱　12fps・48コマ
  const N = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  // 層の値: 0=透明 1=黒 2=白
  let main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N), baked = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 塗り。n は黒の割合
  const dz = (x, y, n) => (th(x, y) < n ? 1 : 2);
  const tone = n => (x, y) => dz(x, y, n);
  function lin(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => dz(x, y, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l));
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.64 * z);
      return dz(x, y, hi - (hi - lo) * clamp(l * 1.2));
    };
  }
  // 円柱の陰影（横方向）。左寄りに光の筋
  function cyl(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return dz(x, y, lo + (hi - lo) * clamp(Math.abs(u + 0.42) * 0.85 - 0.08));
    };
  }
  function hatch(gap, ax, ay, w, c, bg) {
    return (x, y) => ((((x * ax + y * ay) % gap) + gap) % gap < (w || 1) ? (c || 1) : (bg === undefined ? 2 : bg));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0.3 || ry < 0.3) return;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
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
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 3次ベジェの点列
  function bez(a, b, c, d, n) {
    const out = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 両端の太さが違う棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
    }
  }
  const rot = (p, a, cx, cy) => p.map(q => [
    cx + (q[0] - cx) * Math.cos(a) - (q[1] - cy) * Math.sin(a),
    cy + (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a)
  ]);
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge, t) {
    const e = edge === 0 ? 0 : (t === undefined ? 2 : t);
    const ec = edge === undefined ? 1 : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
            (k < e && (temp[i - k - k * N] || temp[i + k - k * N] || temp[i - k + k * N] || temp[i + k + k * N]))) {
            main[i] = ec; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(key, draw) {
    let L = baked[key];
    if (!L) {
      const keep = main;
      main = cur = new Uint8Array(N * N);
      draw();
      const idx = [];
      for (let i = 0; i < N * N; i++) if (main[i]) idx.push(i);
      L = baked[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => main[i]) };
      main = cur = keep;
    }
    for (let k = 0; k < L.i.length; k++) main[L.i[k]] = L.c[k];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(x - k, y - k, 2 * k + 1, 2 * k + 1, 2);
    }, 1, 1);
  }
  // t が at から len コマの間だけ光る
  function glint(t, at, x, y, r, len, P) {
    P = P || 48; len = len || 12;
    const d = ((t - at) % P + P) % P;
    if (d < len) star(x, y, r * Math.sin(Math.PI * (d + 0.5) / len));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, P) {
    P = P || 48;
    part(() => {
      for (let k = 0; k <= h; k++) {
        const u = ((k / h) - t / (P / 2) + seed * 0.37 + 8) % 1;
        if (u > 0.72) continue;
        const sx = x + Math.sin(k * 0.19 - t / P * TAU * 2 + seed * 2) * (2 + k / h * 3.5);
        const r = Math.sin(Math.PI * u / 0.72) * 1.6 + 0.4;
        oval(sx, y - k, r, r, 2);
      }
    }, 1, 1);
  }

  function art(t, a) {
    bake("ground", () => {
      part(() => poly([[36, 116], [120, 116], [136, 134], [20, 134]], lin(30, 116, 30, 134, 0.3, 0.1)), 1, 2);
      part(() => rect(20, 134, 117, 8, tone(0.72)), 1, 2);
      for (let x = 38; x < 132; x += 26) line(x, 117, x + (x - 78) * 0.2, 133, 1, 1);
      line(28, 125, 128, 125, 1, 1);
      part(() => oval(80, 122, 36, 9, tone(0.85)), 1, 1);
    });
    const top = [70, 56], bot = [82, 118], r = 27;
    const dx = bot[0] - top[0], dy = bot[1] - top[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l;
    const at = (u, v) => [top[0] + dx * u + nx * v * r, top[1] + dy * u + ny * v * r];
    const shade = (X, Y) => {
      const v = ((X - top[0]) * nx + (Y - top[1]) * ny) / r;
      let n = clamp(Math.abs(v + 0.4) * 0.72 - 0.08);
      if (v > 0.72 && v < 0.86) n = 0.15;
      return dz(X, Y, n);
    };
    bake("tube", () => {
      part(() => {
        poly([at(0, -1), at(0, 1), at(1, 1), at(1, -1)], shade);
        oval(bot[0], bot[1], r, 11, shade);
      }, 1, 3);
      // 色分け帯（模様で区別）
      const band = (u0, u1, fill) => {
        const p = [], q = [];
        for (let i = 0; i <= 12; i++) {
          const v = i / 6 - 1, sag = Math.sqrt(Math.max(0, 1 - v * v)) * 0.14;
          p.push(at(u0 + sag, v)); q.push(at(u1 + sag, v));
        }
        part(() => poly(p.concat(q.reverse()), fill), 1, 1);
      };
      band(0.34, 0.46, tone(0.88));
      band(0.49, 0.6, hatch(5, 1, 1, 2));
      band(0.63, 0.72, tone(0.25));
      path([at(0.12, -0.55), at(0.3, -0.55)], 2, 3);
      path([at(0.76, -0.55), at(0.98, -0.55)], 2, 3);
    });
    // 投入口
    part(() => oval(top[0], top[1], r + 2, 14, cyl(41, 99, 0, 0.6)), 1, 3);
    oval(top[0], top[1] + 1, 21, 9, 1);
    path(bez([52, 60], [60, 70], [82, 70], [90, 59]), 2, 2);
    const open = clamp(Math.sin(a) * 1.7 + 0.5) * 0.82;
    const pulse = (t % 12) < 8;
    if (open > 0.4) {
      oval(68, 59, 8, 3, pulse ? 2 : tone(0.5));
      oval(68, 59, 3, 1, 2);
    }
    // ふた（奥の蝶番で開く）
    const hx = 94, hy = 52, ang = -open * 1.55;
    const lid = [];
    for (let i = 0; i < 24; i++) {
      const th2 = i / 24 * TAU;
      lid.push([hx - 22 + Math.cos(th2) * 22, hy + Math.sin(th2) * (11 - open * 3)]);
    }
    const lr = rot(lid, -ang, hx, hy);
    part(() => poly(lr, lin(50, 30, 100, 70, 0, 0.55)), 1, 3);
    const knob = rot([[60, 49], [74, 47]], -ang, hx, hy);
    path(knob, 1, 4);
    line(knob[0][0], knob[0][1] - 2, knob[1][0], knob[1][1] - 2, 2, 1);
    part(() => oval(95, 53, 4, 4, tone(0.5)), 1, 1);
    // 表示灯
    const lamp = at(0.2, 0.34);
    part(() => oval(lamp[0], lamp[1], 6, 6, pulse ? 2 : tone(0.6)), 1, 3);
    oval(lamp[0], lamp[1], 2, 2, pulse ? tone(0.4) : 1);
    if (pulse) for (let k = 0; k < 5; k++) {
      const q = -1.9 + k * 0.75;
      part(() => line(lamp[0] + Math.cos(q) * 10, lamp[1] + Math.sin(q) * 10, lamp[0] + Math.cos(q) * 13, lamp[1] + Math.sin(q) * 13, 2, 2), 1, 1);
    }
    // 吸い込まれる紙くず
    if (t < 20) {
      const u = t / 20;
      const x = 42 + u * 28, y = 34 - Math.sin(u * Math.PI) * 18 + u * u * 24, s = 9 * (1 - u * u * 0.75);
      part(() => poly([[x - s, y - s * 0.3], [x - s * 0.3, y - s], [x + s * 0.8, y - s * 0.7], [x + s, y + s * 0.3], [x + s * 0.2, y + s], [x - s * 0.8, y + s * 0.6]], lin(x - s, y - s, x + s, y + s, 0, 0.6)), 1, 2);
      path([[x - s * 0.5, y - s * 0.4], [x, y], [x + s * 0.6, y - s * 0.2]], 1, 1);
      line(x, y, x - s * 0.3, y + s * 0.6, 1, 1);
      for (let k = 1; k <= 2; k++) part(() => line(x - s - 1 - k * 3, y + k * 5 - 6, x - s - 1, y + k * 4 - 6, 2, 1), 1, 1);
    }
    glint(t, 30, 56, 96, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t, t / 48 * TAU);
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 1 ? INK : main[i] === 2 ? PAPER : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pneumatic_trash_chute_mono;
}
]);
