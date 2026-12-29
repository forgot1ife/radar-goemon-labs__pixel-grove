window.pixelBatch("7271-iso",[
function(){
const hippo_wide_jaw_iso = (() => {
  // 大きな臼歯が並ぶカバの顎　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 20, 48], L = [255, 248, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffef8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c]); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 41; OX = 39; K = 1.02;
  const skin = ramp("#9d8ba8", 0.54);
  const skinDk = ramp("#72617d", 0.54);
  const mouth = ramp("#db6c88", 0.54);
  const throat = ramp("#661d34", 0.40);
  const tongue = ramp("#f57a94", 0.42);
  const tooth = ramp("#f5f0f8", 0.25);
  const nostril = ramp("#2b1c30", 0.35);
  const M_BASE = Rz(-0.58);

  function build(t, S) {
    // Relaxed lazy open-and-close hippo yawn loop (frame 0 starts proudly wide open!)
    const ph = (t / N) * Math.PI * 2;
    const raw = (1 + Math.cos(ph)) * 0.5;
    const open = Math.pow(raw, 0.85);
    const tWig = Math.sin(ph * 2) * 0.8;

    S.rot(M_BASE, [0, 0, 0], [0, 0, 0]);

    // Draw front teeth & jaws first for fast early depth rejection, rear throat cavern last!
    const M_LOW = mul(M_BASE, Rx(-open * 0.46));
    S.rot(M_LOW, [0, -11.0, -1.5], [0, 0, 0]);
    S.line_(() => {
      S.box(-10.5, 10.5, 2.8, 2.4, 2.4, 4.2, tooth);
      S.box(10.5, 10.5, 2.8, 2.4, 2.4, 4.2, tooth);
      S.box(-4.2, 12.5, 2.0, 2.5, 2.0, 3.0, tooth);
      S.box(4.2, 12.5, 2.0, 2.5, 2.0, 3.0, tooth);
      S.box(-12.5, 3.5, 1.5, 2.1, 2.4, 2.2, tooth);
      S.box(12.5, 3.5, 1.5, 2.1, 2.4, 2.2, tooth);
      S.grp(() => {
        S.ell(0, 1.0, 0.5 + tWig * 0.4, 8.8, 10.2, 3.0, tongue);
        S.ell(0, 2.5, -1.2, 13.8, 12.2, 2.8, mouth);
        S.ell(0, 1.8, -5.8, 17.5, 15.2, 6.5, skin, (x, y, z) => (z > -2.5 ? mouth : skin));
      }, true);
    });
    S.end();

    const M_UP = mul(M_BASE, Rx(open * 0.34));
    S.rot(M_UP, [0, -11.0, 2.0], [0, 0, 0]);
    S.line_(() => {
      S.box(-9.8, 11.5, 1.0, 2.2, 2.0, 2.5, tooth);
      S.box(9.8, 11.5, 1.0, 2.2, 2.0, 2.5, tooth);
      S.box(-3.6, 13.5, 1.2, 2.2, 1.8, 2.2, tooth);
      S.box(3.6, 13.5, 1.2, 2.2, 1.8, 2.2, tooth);
      S.grp(() => {
        for (const sx of [-1, 1]) {
          S.ell(sx * 8.5, 13.4, 12.0, 2.0, 1.2, 1.6, nostril);
          S.ell(sx * 8.5, 11.2, 12.0, 4.2, 3.4, 3.0, skin);
        }
        S.ell(0, 2.2, 6.8, 18.8, 16.0, 7.6, skin, (x, y, z) => (z < 2.2 ? mouth : skin));
        S.ell(0, 2.5, 2.6, 13.5, 11.5, 2.0, mouth);
      }, true);
    });
    S.end();

    S.rot(M_BASE, [0, 0, 0], [0, 0, 0]);
    S.grp(() => {
      S.ell(0, -10.0, 0.0, 15.2, 10.2, 11.2 + open * 3.0, throat);
      S.ell(-14.6, -6.5, 0.0, 4.8, 6.8, 7.5 + open * 2.8, skinDk);
      S.ell(14.6, -6.5, 0.0, 4.8, 6.8, 7.5 + open * 2.8, skinDk);
    });
    if (t >= 20 && t <= 30) {
      const u = t - 20;
      S.dot([16 + u * 0.4, 14 + u * 0.5, 2 + u * 0.5], hx("#e8f2ff"));
    }
    if (t >= 41 && t <= 45) {
      S.star([-10.5, 12, 2.2], [0, 1, 2, 1, 0][t - 41], WHITE);
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hippo_wide_jaw_iso;
},
function(){
const japanese_kane_hand_gong_iso = (() => {
  // 撞木で打つ小さな祭りの摺り鉦　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 37, OY = 43, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [46, 20, 44], L = [255, 250, 220];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          const r = r0 + (r1 - r0) * i / Math.max(1, pts.length - 1);
          S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        }
      });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.2;
          }
        }
      } else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 44; OX = 38; K = 0.94;
  const brass = ramp("#d9a226", 0.56);
  const brassLt = ramp("#f0c240", 0.48);
  const brassDk = ramp("#966016", 0.52);
  const cord = ramp("#e03a38", 0.48);
  const wood = ramp("#9e6230", 0.52);
  const antler = ramp("#e3d6c2", 0.36);
  const hole = flat("#251728");
  const rGoldA = flat("#fff4a8"), rGoldB = flat("#ffe054");

  const M_GONG = mul(Rz(-0.56), Rx(-0.46));

  function build(t, S) {
    // Double strike per 48-frame loop (at local === 5 -> f=5 and f=29)
    const local = t % 24;
    let swing = 0;
    if (local < 5) swing = 1 - local / 4;
    else if (local === 5) swing = -0.15;
    else if (local < 12) swing = (local - 5) / 7 * 0.8;
    else swing = 0.8 + Math.sin(((local - 12) / 12) * Math.PI) * 0.2;
    const hitF = (local >= 5 && local <= 6);
    const vib = hitF ? (local === 5 ? -0.9 : 0.9) : 0;
    const rt = (local >= 5 && local <= 22) ? (local - 5) / 17 : -1;
    const rad1 = rt >= 0 ? 2.8 + rt * 19.5 : -99;
    const rad2 = rt > 0.24 ? 2.0 + ((rt - 0.24) / 0.76) * 12.5 : -99;

    // Shallow circular spun-brass festival gong tilted toward camera in 3D iso!
    S.rot(M_GONG, [0, 0, 0], [-2 + vib, 0, -4]);
    S.tube(0, 0, -3.5, 4.8, 19.8, 20.6, 3.2, 0.2, brass, (x, y, z, inside, nz) => {
      if (!inside && nz > 0.5) {
        // Two dark cord tie holes drilled into upper rim flange (local -y maps UP under Rx(-0.46)!)
        if (y < -16.5 && (Math.abs(x - 3.6) < 1.3 || Math.abs(x + 3.6) < 1.3)) return hole;
        return brassLt;
      }
      if (inside && nz > 0.5) {
        // Golden expanding sound-wave ripples bursting from strike point (8.5, 2.5)!
        const dr = Math.hypot(x - 8.5, y - 2.5);
        if (rad1 > 0 && Math.abs(dr - rad1) < 1.25 && (rt < 0.7 || Math.sin(Math.atan2(y - 2.5, x - 8.5) * 6) > 0)) return rt < 0.3 ? rGoldA : rGoldB;
        if (rad2 > 0 && Math.abs(dr - rad2) < 1.15) return rGoldB;
        // Concentric spun-lathe luster rings!
        const r = Math.hypot(x, y);
        return Math.sin(r * 1.45) > 0.25 ? brassLt : brass;
      }
      return inside ? brassDk : brass;
    });

    // Vermilion hanging cord loop tied cleanly through TOP flange holes (local -y = UP!)
    S.line_(() => {
      S.chain([
        [-3.6, -18.2, 4.8], [-3.1, -21.8, 6.2], [-2.0, -25.2, 7.6], [0, -27.8, 8.8],
        [2.0, -25.2, 7.6], [3.1, -21.8, 6.2], [3.6, -18.2, 4.8]
      ], 1.45, 1.45, cord);
      S.ell(0, -23.8, 7.2, 2.7, 2.1, 2.0, cord);
    });

    // Impact golden sparkle flash on inner brass rim
    if (hitF) {
      S.star([8.5, 2.5, 2.2], local === 5 ? 4 : 2, hx("#ffe366"));
    }
    S.end();

    // Slender dark-wood festival mallet (shumoku) with cream T-shaped deer-antler tip!
    const pivot = [24, -10, 14];
    const head = [6.5 + swing * 8.5, 3.0 - swing * 2.5, -1.5 + swing * 12.0];
    S.line_(() => {
      const pts = [];
      for (let i = 0; i <= 15; i++) {
        const u = i / 15;
        pts.push([pivot[0] + (head[0] - pivot[0]) * u, pivot[1] + (head[1] - pivot[1]) * u, pivot[2] + (head[2] - pivot[2]) * u]);
      }
      S.chain(pts, 1.8, 1.45, wood);
      S.ell(pivot[0], pivot[1], pivot[2], 2.3, 2.3, 2.3, wood);
      // Perpendicular cream deer-antler hammer head!
      S.chain([
        [head[0] - 3.6, head[1] + 3.0, head[2] - 1.2],
        [head[0] - 1.8, head[1] + 1.5, head[2] - 0.6],
        [head[0], head[1], head[2]],
        [head[0] + 1.8, head[1] - 1.5, head[2] + 0.6],
        [head[0] + 3.4, head[1] - 2.8, head[2] + 1.0]
      ], 2.15, 2.15, antler);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return japanese_kane_hand_gong_iso;
},
function(){
const oystercatcher_bird_iso = (() => {
  // 橙のくちばしのミヤコドリ　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 22, 42], L = [255, 250, 238];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#181321"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          const r = r0 + (r1 - r0) * i / Math.max(1, pts.length - 1);
          S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 47; OX = 38; K = 1.04;
  const blk = ramp("#2c324e", 0.56);
  const blkHi = ramp("#4a5580", 0.48);
  const wht = ramp("#edf4ff", 0.30);
  const bill = ramp("#ff7a18", 0.46);
  const leg = ramp("#e88496", 0.44);
  const eyePal = { R: hx("#ff4a24"), K: OUT, W: WHITE };
  const sandA = hx("#f0d6a8"), sandB = hx("#c9a474");
  const M_BIRD = Rz(-0.26);

  function build(t, S) {
    let peck = 0, pebble = -1;
    if (t >= 14 && t < 22) {
      peck = Math.sin(((t - 14) / 7) * Math.PI);
      if (t >= 17 && t <= 20) pebble = t - 17;
    } else if (t >= 23 && t < 31) {
      peck = Math.sin(((t - 23) / 7) * Math.PI) * 1.05;
      if (t >= 26 && t <= 29) pebble = t - 26;
    }
    const breathe = Math.sin((t / N) * Math.PI * 4) * 0.55;
    const blink = (t === 6 || t === 7);

    S.rot(M_BIRD, [0, 0, 0], [0, 0, 0]);

    // Slender continuous coral-pink wading legs & 3-toed shorebird feet planted firmly!
    S.line_(() => {
      for (const side of [-1, 1]) {
        const y = side * 4.5;
        const legPts = [];
        for (let i = 0; i <= 9; i++) {
          const u = i / 9;
          legPts.push([-2.2 + Math.sin(u * Math.PI) * -0.4 + u * 0.6, y, -3.5 - u * 12.5]);
        }
        S.chain(legPts, 1.45, 1.35, leg);
        const toeA = [], toeB = [];
        for (let i = 0; i <= 4; i++) {
          const u = i / 4;
          toeA.push([-2.2 + u * 5.2, y - u * 0.6, -16.0]);
          toeB.push([-2.2 + u * 4.5, y + u * 2.2, -16.0]);
        }
        S.chain(toeA, 1.25, 0.95, leg);
        S.chain(toeB, 1.2, 0.9, leg);
      }
    });

    // Body tilts gently forward around hips during lively double peck!
    const M_TILT = mul(M_BIRD, Ry(peck * 0.24));
    S.rot(M_TILT, [-2, 0, 2], [0, 0, breathe]);

    // Plump snow-white belly + glossy blue-black folded wings with signature white wingbar!
    S.ell(-2.5, 0, 2.0, 12.2, 9.0, 8.6, wht, (x, y, z) => (z > 4.2 && x > -8 ? blk : wht));
    // Crisp black tail feathers & white rump wedge
    S.line_(() => {
      S.ell(-14.5, 0, 4.2, 7.2, 4.6, 2.6, blk);
      S.ell(-11.0, 0, 4.8, 3.6, 4.5, 2.6, wht);
      // Folded left & right glossy blue-black wings sweeping diagonally!
      for (const side of [-1, 1]) {
        S.ell(-4.5, side * 6.8, 4.2, 10.8, 3.6, 4.8, blkHi, (x, y, z) => (z > 2.2 && z < 4.0 && x > -11 && x < 2 ? wht : blkHi));
      }
    });

    // Glossy black neck & round head dipping down during peck
    const neckPts = [
      [5.5, 0, 5.2], [7.8 + peck * 3.2, 0, 11.2 - peck * 5.0], [9.5 + peck * 5.5, 0, 16.5 - peck * 11.0]
    ];
    S.line_(() => {
      S.chain(neckPts, 5.0, 4.5, blk);
      const hxPos = 9.8 + peck * 5.8;
      const hzPos = 17.5 - peck * 11.5;
      S.ell(hxPos, 0, hzPos, 6.4, 5.8, 5.8, blkHi);
      // Iconic long straight vivid tangerine-orange tapered bill!
      const bPts = [];
      const bAng = -0.05 - peck * 0.52;
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        bPts.push([hxPos + 4.8 + Math.cos(bAng) * u * 16.5, 0, hzPos - 0.5 + Math.sin(bAng) * u * 16.5]);
      }
      S.chain(bPts, 2.5, 0.9, bill);

      // Bright red-orange eye ring + sharp pupil glint
      if (blink) {
        S.stamp([hxPos + 2.2, 5.8, hzPos + 1.0], ["RRR"], eyePal, 10);
      } else {
        S.stamp([hxPos + 2.2, 5.8, hzPos + 1.2], [".RR.", "RWKR", "RKKR", ".RR."], eyePal, 10);
      }
    });
    S.end();

    // Bouncing tiny sand pebbles kicked up when bill pecks ground!
    S.rot(M_BIRD, [0, 0, 0], [0, 0, 0]);
    if (pebble >= 0) {
      S.dot([22 - pebble * 1.2, 1.5, -15 + Math.sin(pebble * 0.9) * 3.5], pebble <= 1 ? WHITE : sandA);
      S.dot([24 + pebble * 1.2, -1.0, -15 + Math.sin(pebble * 0.8) * 2.5], sandB);
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return oystercatcher_bird_iso;
},
function(){
const glowing_calcite_basin_iso = (() => {
  // 青い水が満ちる鍾乳石の段皿　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 0.98;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [52, 36, 48], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251b26"), WHITE = hx("#ffffff");

  let prims = [], sparks = [];
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, matFn) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          const u = i / Math.max(1, pts.length - 1);
          const r = r0 + (r1 - r0) * u;
          S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, typeof matFn === "function" ? matFn(u, i) : matFn);
        }
      });
    },
    dot(x, y, z, c) { const s = scr(x, y, z); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let s;
    hin = false;
    if (p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.2;
          }
        }
      } else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 51; OX = 40; K = 0.94;
  const stone = ramp("#e6d8c3", 0.46);
  const stoneDk = ramp("#b8a692", 0.50);
  const w0 = flat("#128ca6"), w1 = flat("#29c2cc"), w2 = flat("#76ecf0"), w3 = flat("#d4ffff");
  const waterRim = flat("#e0ffff");

  function poolPat(cx, cy, rMax, t, seed) {
    return (x, y, z, inside, nz) => {
      if (inside && nz > 0.5) {
        const r = Math.hypot(x - cx, y - cy) / rMax;
        const wave = Math.sin(r * 7.5 - (t / N) * Math.PI * 6 + seed) * 0.25;
        if (r + wave * 0.3 < 0.34) return w3;
        if (r + wave * 0.25 < 0.62) return w2;
        return r > 0.85 ? w0 : w1;
      }
      if (!inside && nz < 0.5) {
        // Fluted stalactite vertical ribs around creamy travertine basin skirt!
        const ang = Math.atan2(y - cy, x - cx);
        return Math.sin(ang * 14 + seed) > 0.32 ? stone : stoneDk;
      }
      return stone;
    };
  }

  function drawStream(S, x0, y0, z0, x1, y1, z1, t, seed) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u]);
    }
    S.chain(pts, 1.35, 1.55, (u, i) => (((i - Math.floor(t * 0.6) + seed * 3 + 48) % 4) < 2 ? w3 : w2));
    // Frothy splash ring at landing pool surface
    const sp = (t + seed * 9) % 12;
    const rad = 1.6 + sp * 0.28;
    for (let i = 0; i < 6; i++) {
      if (sp > 8 && i % 2 === 0) continue;
      const a = (i / 6) * Math.PI * 2;
      S.dot(x1 + Math.cos(a) * rad, y1 + Math.sin(a) * rad, z1 + 0.8, sp < 4 ? WHITE : waterRim[0]);
    }
  }

  function build(t, S) {
    // Mineral stalagmite travertine plinth anchoring all three staggered calcite bowls
    S.ell(0, 0, -6.5, 22.0, 21.0, 6.5, stoneDk);

    // Lower wide front crescent calcite basin
    S.tube(2.5, 4.5, -5.5, 4.2, 16.5, 20.5, 2.8, 3.0, stone, poolPat(2.5, 4.5, 17.5, t, 1));
    // Middle tier pool shifted back-right (+x, -y)
    S.tube(7.0, -7.5, 2.0, 13.8, 12.2, 15.2, 2.5, 12.6, stone, poolPat(7.0, -7.5, 12.8, t, 2));
    // Upper glowing crown pool shifted high back-left (-x, -y)
    S.tube(-9.5, -9.5, 11.5, 23.2, 10.5, 13.5, 2.3, 22.0, stone, poolPat(-9.5, -9.5, 11.2, t, 3));

    // Silky cascading water ribbons flowing smoothly from upper -> middle -> lower!
    drawStream(S, -1.0, -9.0, 22.2, 2.5, -8.0, 13.5, t, 1);
    drawStream(S, -4.5, 1.5, 22.0, -2.5, 3.8, 4.0, t, 2);
    drawStream(S, 7.5, 4.5, 12.8, 8.2, 7.2, 4.0, t, 3);

    // Subtle mineral drip sparkles off the lowest front rim
    const d1 = t % 10;
    if (d1 < 7) S.dot(14.5, 15.5, -3.5 - d1 * 1.1, d1 < 2 ? WHITE : w3[0]);
    const d2 = (t + 5) % 10;
    if (d2 < 7) S.dot(-8.5, 17.5, -3.5 - d2 * 1.1, d2 < 2 ? WHITE : w3[0]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glowing_calcite_basin_iso;
},
function(){
const wooden_quilt_ladder_rack_iso = (() => {
  // 布を掛けるはしご型キルト掛け　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 43, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [46, 24, 42], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 43; OX = 40; K = 1.04;
  const wood = ramp("#c9a06e", 0.46);
  const woodDk = ramp("#9e7348", 0.48);
  const redQ = ramp("#d94545", 0.50);
  const bluQ = ramp("#4b82d6", 0.50);
  const cream = ramp("#f0e1c4", 0.30);
  const stitchR = ramp("#f5b8a8", 0.30);
  const stitchB = ramp("#a8d0f8", 0.30);
  // True 3/4 isometric leaning blanket ladder tilted back slightly!
  const M_LAD = mul(Rz(-0.52), Rx(-0.16));

  function quiltPat(x0, zTop, cell, qMat, stMat) {
    const ic = 1 / cell;
    return (x, y, z) => {
      const ix = Math.floor((x - x0) * ic);
      const iz = Math.floor((zTop - z) * ic);
      return ((ix + iz) & 1) ? cream : qMat;
    };
  }

  function drawQuilt(S, cx, rungZ, hw, hFront, hBack, qMat, stMat, sway) {
    const qp = quiltPat(cx - hw, rungZ, 4.6, qMat, stMat);
    // Back drape peeking softly behind rung
    const M_BACK = mul(M_LAD, Rx(-0.10 + sway * 0.08));
    S.rot(M_BACK, [cx, -1.6, rungZ], [0, 0, 0]);
    S.box(cx, -2.2, rungZ - hBack / 2, hw - 0.5, 0.9, hBack / 2, qMat, qp);
    S.end();

    // Soft rounded cloth fold wrapping over top of the wooden rung
    S.rot(M_LAD, [0, 0, 0], [0, 0, 0]);
    S.box(cx, 0, rungZ + 0.5, hw, 2.5, 1.6, qMat, qp);

    // Front draped patchwork quilt fluttering gently outward in indoor breeze!
    const M_FR = mul(M_LAD, Rx(0.18 + sway * 0.14));
    S.rot(M_FR, [cx, 1.8, rungZ], [0, 0, 0]);
    S.box(cx, 2.1, rungZ - hFront / 2, hw, 1.15, hFront / 2, qMat, qp);
    S.end();
  }

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const swayR = Math.sin(ph);
    const swayB = Math.sin(ph - 1.15);

    S.rot(M_LAD, [0, 0, 0], [0, 0, 0]);

    // Pale-wood side rails split into tight half-boxes so bounding spheres are super compact & fast!
    S.grp(() => {
      S.box(-14.5, 0, 13.75, 2.2, 2.3, 13.75, wood);
      S.box(-14.5, 0, -13.75, 2.2, 2.3, 13.75, wood);
      S.box(14.5, 0, 13.75, 2.2, 2.3, 13.75, wood);
      S.box(14.5, 0, -13.75, 2.2, 2.3, 13.75, wood);
    }, true);

    // 4 horizontal wooden rungs joining the rails!
    for (const rz of [17.5, 6.0, -5.5, -17.0]) {
      S.box(0, 0, rz, 13.0, 1.4, 1.4, woodDk);
    }
    S.end();

    // Cozy upper-left RED patchwork quilt draped over top rung!
    drawQuilt(S, -4.5, 17.5, 7.6, 17.5, 11.5, redQ, stitchR, swayR);

    // Cozy lower-right BLUE patchwork quilt draped over second rung!
    drawQuilt(S, 4.5, 6.0, 7.8, 19.0, 12.5, bluQ, stitchB, swayB);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_quilt_ladder_rack_iso;
},
function(){
const squeaky_rubber_octopus_iso = (() => {
  // ぴゅっと鳴る桃色のお風呂タコ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [58, 16, 52], L = [255, 240, 246];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), EYE_INK = hx("#1b1022"), CHEEK = hx("#ff8eb8");
  const MOUTH_IN = hx("#751a43"), WATER_HI = hx("#effaff"), WATER_MID = hx("#9cd8ff");

  const pink = ramp("#f45b98", 0.52);
  const pinkLite = ramp("#ff8cc0", 0.42);
  const pinkDeep = ramp("#d93e7c", 0.55);
  const eyeMat = [hx("#160e1d"), hx("#160e1d"), hx("#20142a"), hx("#2e1e3c"), hx("#433058")];
  const dropMat = [hx("#78b4e6"), hx("#a4d8ff"), hx("#d6f0ff"), hx("#f0faff"), WHITE];

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = S.scr(p[0], p[1], p[2]);
      stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]);
    },
    glint(x, y, c) { sparks.push([Math.round(x), Math.round(y), c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3]; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = oz + s;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function build(t) {
    // Rhythmic squishy squeeze twice per 48f loop
    const ph = ((t % 24) / 24);
    let sq = 0;
    if (ph < 0.22) sq = Math.sin((ph / 0.22) * Math.PI * 0.5);
    else if (ph < 0.42) sq = Math.cos(((ph - 0.22) / 0.20) * Math.PI * 0.5);
    else if (ph < 0.56) sq = -0.28 * Math.sin(((ph - 0.42) / 0.14) * Math.PI);
    const bulge = 1 + sq * 0.14;
    const flatZ = 1 - sq * 0.24;
    const headR = 13.0 * bulge;
    const headRz = 12.2 * flatZ;
    const headZ = 15.2 - sq * 2.4;

    // 8 plump short tentacles radiating in true 3D around the base
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + Math.PI / 8;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const lift = (Math.sin(t * Math.PI / 12 + i * 0.9) * 0.5 + 0.5) * 1.0 + sq * 1.1;
      const spread = 1 + sq * 0.06;
      S.grp(() => {
        S.ell(ca * 9.8 * spread, sa * 9.8 * spread, 5.0, 4.8, 4.8, 4.0, pink);
        S.ell(ca * 14.8 * spread, sa * 14.8 * spread, 3.8 + lift * 0.45, 4.3, 4.3, 3.3, pinkLite);
        S.ell(ca * 18.2 * spread, sa * 18.2 * spread, 4.2 + lift * 0.9, 3.2, 3.2, 2.8, pinkLite, (x, y, z, nz) => {
          return z < 3.4 ? pinkDeep : pinkLite;
        });
      }, true);
    }

    // Plump rubber collar ring uniting tentacles under head
    S.cyl(0, 0, 4.2, 9.2, 11.4 * bulge, 12.0 * bulge, pinkDeep);

    // Big glossy round rubber head with soft top dimple when squeezed
    const headPat = (x, y, z) => {
      const r2 = x * x + y * y;
      // Subtle shiny specular highlight patch on upper-left dome
      const hx0 = x + 4.5, hy0 = y - 5.2, hz0 = z - (headZ + 7.2 * flatZ);
      if (hx0 * hx0 + hy0 * hy0 + hz0 * hz0 < 12) return [pink[3], pink[3], pink[4], pink[4], WHITE];
      // Slight dimple tint on crown during squash
      if (sq > 0.35 && r2 < 38 && z > headZ + headRz * 0.6) return pinkDeep;
      return pink;
    };
    S.ell(0, 0, headZ, headR, headR, headRz, pink, headPat);

    // Soft glossy oval eyes facing viewer (+x, +y side)
    const eyeOut = headR * 0.94;
    const eyZ = headZ - 0.6;
    const eL = [eyeOut * 0.43, eyeOut * 0.90, eyZ];
    const eR = [eyeOut * 0.90, eyeOut * 0.43, eyZ];
    S.grp(() => {
      S.ball(eL, 3.35, eyeMat);
      S.ball(eR, 3.35, eyeMat);
    }, true);

    // Crisp white specular dots on the eyes + tiny rosy cheeks + cute pouty 'o' spout mouth
    S.stamp(eL, ["WW.", "WW.", "..."], { W: WHITE }, 8, -1, -1);
    S.stamp(eR, ["WW.", "WW.", "..."], { W: WHITE }, 8, -1, -1);
    S.stamp([eyeOut * 0.24, eyeOut * 0.97, eyZ - 3.6], ["CCC", "CCC"], { C: CHEEK }, 8, 0, 0);
    S.stamp([eyeOut * 0.97, eyeOut * 0.24, eyZ - 3.6], ["CCC", "CCC"], { C: CHEEK }, 8, 0, 0);
    S.stamp([eyeOut * 0.72, eyeOut * 0.72, eyZ - 2.6], [".MM.", "MKKM", "MKKM", ".MM."], { M: pinkDeep[1], K: MOUTH_IN }, 9, 0, 0);

    // Cute rubber water droplets popping from crown/mouth during squeeze
    const dSpecs = [
      { delay: 3, vx: -9.0, vy: -1.8, h: 13.5, r: 2.0 },
      { delay: 6, vx: 2.5, vy: -9.5, h: 12.0, r: 1.9 },
      { delay: 4, vx: 9.5, vy: 7.0, h: 10.5, r: 1.8 },
      { delay: 8, vx: -4.5, vy: 8.0, h: 9.5, r: 1.6 }
    ];
    for (let i = 0; i < dSpecs.length; i++) {
      const ds = dSpecs[i];
      const u = (ph * 24 - ds.delay) / 14;
      if (u > 0 && u < 1) {
        const px0 = ds.vx * u;
        const py0 = ds.vy * u;
        const pz0 = headZ + headRz + 0.5 + ds.h * 4 * u * (1 - u);
        const rr = ds.r * (1 - u * 0.45);
        S.ball([px0, py0, pz0], Math.max(1.3, rr), dropMat);
        const sp = S.scr(px0, py0, pz0);
        S.glint(sp[0] - 1, sp[1] - 1, WATER_HI);
      }
    }
    // Extra tiny side sparkle when peak squeeze hits
    if (ph > 0.16 && ph < 0.34) {
      S.glint(40, 12, WATER_HI);
      S.glint(38, 12, WATER_MID);
      S.glint(42, 12, WATER_MID);
      S.glint(40, 10, WHITE);
      S.glint(40, 14, WATER_MID);
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return squeaky_rubber_octopus_iso;
},
function(){
const stone_ice_cellar_mound_iso = (() => {
  // 草屋根の半地下石造り氷貯蔵庫　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const baseBuf = new Uint32Array(len), baseCol = new Uint32Array(len), baseDep = new Float32Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 26, 52], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const MIST = hx("#f2f9ff"), MIST_MID = hx("#cce6ff"), MIST_LINE = hx("#7da4c9");

  const grass = ramp("#55ac38", 0.50);
  const grassDark = ramp("#3b822a", 0.54);
  const grassLite = ramp("#83d44c", 0.38);
  const dirt = ramp("#7a5a3a", 0.52);
  const stone = ramp("#959fae", 0.50);
  const stoneDark = ramp("#667082", 0.54);
  const stoneLite = ramp("#bcc6d4", 0.38);
  const wood = ramp("#9a6034", 0.52);
  const woodDark = ramp("#663c20", 0.55);
  const iron = ramp("#4a5364", 0.55);
  const flue = ramp("#1d202b", 0.6);

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clipZ) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clipZ });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3]; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const hz = oz + s;
      if (p.clipZ !== undefined && hz < p.clipZ) return false;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = oz + s;
    return true;
  }

  // Build static 3D mound, recessed stone arch, wooden door & chimney once
  function bakeStatic() {
    prims = []; nid = 0; gid = 0; strong = false;

    // Ground stone-and-earth base platform
    S.cyl(0, -1, -1, 2.2, 22.0, 21.6, dirt, (x, y, z, nz) => {
      if (nz > 0.6) return grassDark;
      const a = Math.atan2(y, x);
      return ((Math.floor(a * 4) + Math.floor(z)) & 1) ? stoneDark : dirt;
    });

    // Front stone landing apron below doorway (+y side)
    S.box(0, 17.8, 1.3, 10.2, 5.2, 1.4, stone, (x, y, z, nz) => {
      if (nz > 0.6) {
        if (Math.abs(x) < 0.5 || Math.abs(y - 18.0) < 0.5) return stoneDark;
        return stoneLite;
      }
      return stoneDark;
    });

    // Lush domed grassy mound pulled slightly back so arched stonework projects boldly!
    S.ell(0, -3.8, 1.5, 20.5, 17.2, 23.0, grass, (x, y, z) => {
      if (z < 5.0) return grassDark;
      const n = Math.sin(x * 0.55) * Math.cos(y * 0.55) + Math.sin(z * 0.7);
      if (z > 14 && n > 0.9) return grassLite;
      if (n < -0.95) return grassDark;
      if (Math.hypot(x + 6, y + 6) < 8 && z > 18) return grassLite;
      return grass;
    }, 1.5);

    // Extra cute grass tufts hugging the dome crest
    S.grp(() => {
      S.ell(-11, -6, 14.5, 4.8, 4.2, 3.8, grassLite);
      S.ell(9, -8, 16.0, 5.0, 4.0, 3.6, grass);
      S.ell(-3, -13, 18.8, 4.6, 4.2, 3.4, grassLite);
    });

    // Recessed wooden plank arched door (CCW in xz so all half-space normals point outward!)
    const doorPts = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI;
      doorPts.push([Math.cos(a) * 8.0, 9.8 + Math.sin(a) * 8.4]);
    }
    doorPts.push([-8.0, 2.2], [8.0, 2.2]);

    S.grp(() => {
      S.ypr(8.0, 18.0, doorPts, wood, (x, y, z) => {
        // Horizontal wrought iron hinge bands across the planks
        if (Math.abs(z - 12.6) < 0.9 || Math.abs(z - 6.0) < 0.9) {
          if (x < 4.5) return iron;
        }
        // Subtle vertical door plank seams
        if (Math.abs(((x + 12) % 3.2) - 0.15) < 0.35) return woodDark;
        // Dark cold seam gap right along the stone step
        if (z < 3.0) return flue;
        return wood;
      });
      // Chunky wrought-iron ring handle on right side of wooden door
      S.box(4.6, 18.4, 9.2, 1.2, 0.55, 1.5, iron);
    }, true);

    // Real arched tunnel frame constructed from individual cut stone voussoir blocks!
    S.grp(() => {
      // Side stone door jamb pillars protruding past the door surface (to y = 20.0)
      for (const sgn of [-1, 1]) {
        S.box(sgn * 9.6, 14.5, 6.2, 2.1, 5.6, 4.0, stone, (x, y, z) => {
          return (Math.abs(z - 5.0) < 0.45 || Math.abs(z - 8.2) < 0.45) ? stoneDark : (y > 18.8 ? stoneLite : stone);
        });
      }
      // 9 arched cut stone keystone blocks curving cleanly over the wooden doorway
      for (let i = 0; i < 9; i++) {
        const a = Math.PI - (i + 0.5) * (Math.PI / 9);
        const bx = Math.cos(a) * 9.7;
        const bz = 9.8 + Math.sin(a) * 10.1;
        S.box(bx, 14.6, bz, 2.15, 5.6, 2.05, (i === 4 || (i & 1) === 0) ? stoneLite : stone, (x, y, z, nz) => {
          if (nz > 0.6) return grassDark;
          if (i === 4) return stoneLite;
          return (i & 1) ? stone : stoneLite;
        });
      }
    }, true);

    // Little stone ventilation chimney on upper right slope
    S.grp(() => {
      S.box(8.5, -5.5, 25.5, 3.6, 3.6, 5.2, stone, (x, y, z, nz) => {
        if (nz > 0.6) return flue;
        if (Math.abs(z - 25.0) < 0.45 || Math.abs(z - 28.0) < 0.45) return stoneDark;
        return (Math.floor(x + y + z) & 2) ? stoneLite : stone;
      });
      S.box(8.5, -5.5, 31.2, 4.4, 4.4, 1.0, stoneLite);
    }, true);

    baseCol.fill(0); baseDep.fill(-1e9); oid.fill(0); hard.fill(0); baseBuf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (baseDep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= baseDep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          baseDep[idx] = dv; baseCol[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          oid[idx] = p.id; hard[idx] = p.s ? 1 : 0; lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!baseCol[i]) continue;
        let c = baseCol[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (baseCol[j] && oid[j] !== oid[i] && baseDep[j] > baseDep[i] + (hard[j] ? 0.9 : 5.5)) { c = lin[j]; break; }
        }
        baseBuf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (baseCol[i]) continue;
        if ((x > 0 && baseCol[i - 1]) || (x < size - 1 && baseCol[i + 1]) || (y > 0 && baseCol[i - size]) || (y < size - 1 && baseCol[i + size])) baseBuf[i] = OUT;
      }
    }
  }
  bakeStatic();

  function drawPuff(cx, cy, r) {
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (d2 <= r * r) {
          buf[i] = (dx + dy < -r * 0.3) ? WHITE : (dx + dy > r * 0.45 ? MIST_MID : MIST);
        } else if (d2 <= (r + 1) * (r + 1) && !baseCol[i]) {
          buf[i] = MIST_LINE;
        }
      }
    }
  }

  function scr(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.set(baseBuf);

    // Chilly frosty vapor clouds leaking out from under the wooden door
    for (let k = 0; k < 5; k++) {
      const u = ((t + k * 9.6) % N) / N;
      const wx = -4.2 + (k % 3) * 4.0 + Math.sin(u * Math.PI * 2 + k) * 2.0;
      const wy = 19.8 + u * 6.5;
      const wz = 2.6 + Math.sin(u * Math.PI) * 3.0;
      const r = 1.4 + Math.sin(u * Math.PI) * 2.1;
      const s = scr(wx, wy, wz);
      drawPuff(s[0], s[1], r);
    }

    // Soft cool mist wisps rising lazily from the stone chimney vent
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      const s = scr(8.5 + Math.sin(u * Math.PI * 2 + k) * 1.5, -5.5, 32.8 + u * 6.8);
      const r = 1.0 + Math.sin(u * Math.PI) * 1.4;
      if (r > 1.05) drawPuff(s[0], s[1], r);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_ice_cellar_mound_iso;
},
function(){
const ski_wax_iron_brush_iso = (() => {
  // 滑走面を整えるスキーワックス具　12fps・45コマ（アイソメトリック立体）
  const size = 80, N = 45;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 20, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE = hx("#7fd2ff"), ICE_LT = hx("#dbf4ff");

  const red = ramp("#df3038", 0.50);
  const redLite = ramp("#f5585e", 0.42);
  const darkGrip = ramp("#373848", 0.55);
  const metal = ramp("#cfdbe8", 0.46);
  const wood = ramp("#bd7f48", 0.50);
  const woodDark = ramp("#8b5228", 0.55);
  const bristle = ramp("#52423d", 0.56);
  const bristleLite = ramp("#745f55", 0.48);
  const wax = ramp("#e8f4fc", 0.34);
  const waxBlue = ramp("#b4d5f2", 0.42);
  const led = [hx("#3cff80"), hx("#3cff80"), hx("#62ffa0"), hx("#c8ffdb"), WHITE];

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; },
    star(p, r, c) { const s = S.scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  // Pointed iron soleplate & body polygons (CCW in xy)
  const solePts = [[-12, -6.8], [9.5, -6.8], [14.0, 0], [9.5, 6.8], [-12, 6.8]];
  const bodyPts = [[-10.6, -5.8], [8.0, -5.8], [11.5, 0], [8.0, 5.8], [-10.6, 5.8]];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const glide = Math.sin(ph) * 2.8;

    // 1. Wooden horsehair brush (front-left foreground)
    S.rot(Rz(0.18), [-7, 11, 0], [0, 0, 0]);
    S.grp(() => {
      // Dense horsehair bristles
      S.box(-7, 11, 3.0, 9.4, 4.8, 3.2, bristle, (x, y, z) => {
        if (z < 1.0) return bristle;
        return ((Math.floor((x + y) * 1.4)) & 1) ? bristleLite : bristle;
      });
      // Beveled wooden handle block with grip groove
      S.box(-7, 11, 7.9, 10.0, 5.3, 2.0, wood, (x, y, z, nz) => {
        if (nz > 0.6) return Math.sin(x * 0.8 + y * 0.3) > 0.55 ? woodDark : wood;
        if (Math.abs(z - 7.9) < 0.7) return woodDark;
        return wood;
      });
    }, true);
    S.end();

    // 2. White solid ski wax bar (front-right foreground)
    S.rot(Rz(-0.42), [13, 8, 0], [0, 0, 0]);
    S.grp(() => {
      S.box(13, 8, 3.8, 5.6, 4.2, 3.9, wax, (x, y, z, nz) => {
        if (nz > 0.6) return wax;
        return waxBlue;
      });
    }, true);
    S.end();

    // 3. Red mini ski waxing iron (back-top, gliding gently along its sole axis!)
    const gx = glide * Math.cos(-0.62), gy = glide * Math.sin(-0.62);
    S.rot(Rz(-0.62), [-4, -8, 9.5], [gx, gy, 9.5]);
    S.grp(() => {
      // Thick gleaming silver soleplate
      S.vpr(0, 2.8, solePts, metal);
      // Red sloped heat body
      S.vpr(2.8, 8.2, bodyPts, red, (x, y, z, nz) => nz > 0.6 ? redLite : red);
      // Top handle risers & dark ergonomic grip bridge
      S.box(-8.5, 0, 12.2, 2.6, 2.6, 4.4, red);
      S.box(6.0, 0, 11.4, 2.4, 2.4, 3.6, red);
      S.box(-1.2, 0, 16.0, 9.8, 2.5, 2.1, darkGrip);
      // Temperature dial & tiny green power LED
      S.cyl(0.5, 0, 8.2, 10.2, 2.7, 2.7, darkGrip);
      S.box(-7.5, 4.2, 6.2, 0.9, 0.9, 0.9, led);
    }, true);
    S.end();

    // Crisp icy-white snowflake glints drifting off the gliding iron
    const stSpecs = [
      { at: 2, p: [-18, -4, 15], c: ICE_LT },
      { at: 15, p: [14, -10, 17], c: ICE },
      { at: 28, p: [-6, 8, 18], c: ICE_LT },
      { at: 36, p: [19, 4, 11], c: ICE }
    ];
    for (const sp of stSpecs) {
      const k = (t - sp.at + N) % N;
      if (k < 10) {
        const r = [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][k];
        if (r > 0) S.star([sp.p[0], sp.p[1], sp.p[2] + k * 0.45], r, sp.c);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ski_wax_iron_brush_iso;
},
function(){
const amoeboid_pseudopod_iso = (() => {
  // 形を変えて進むアメーバ細胞　12fps・48コマ（アイソメトリック立体）
  // 滑らかな3Dメタボール陰関数で、ぷるんと盛り上がった半透明ゼリー細胞を直接2:1アイソメ投影する。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 43;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const RIM_W = hx("#f2fbff");
  const RIM_HI = hx("#c8eeff");
  const CYTO_LT = hx("#9ad9fb");
  const CYTO_MD = hx("#69bcee");
  const CYTO_DK = hx("#3e88c2");
  const CYTO_SH = hx("#2b6399");
  const VAC = hx("#dff4ff");
  const NUC_LT = hx("#6cb8f5");
  const NUC_MD = hx("#2d66b0");
  const NUC_DK = hx("#183c75");
  const WHITE = hx("#ffffff");

  const LX = -0.28, LY = 0.48, LZ = 0.83;
  const LL = Math.hypot(LX, LY, LZ);

  // Smooth 3D metaball dome field anchored on the ground plane z=0
  function evalField(x, y, z, lobes) {
    let f = 0;
    for (let i = 0; i < lobes.length; i++) {
      const b = lobes[i];
      const dx = x - b[0], dy = y - b[1], dz = (z - b[2]) / b[4];
      const d2 = dx * dx + dy * dy + dz * dz + 0.01;
      f += b[3] / d2;
    }
    return f;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const crawl = Math.sin(ph) * 2.5;
    const squish = Math.cos(ph) * 1.8;

    // Central plump dome + 5 undulating pseudopod lobes reaching across the isometric plane
    const lobes = [
      [crawl * 0.4, squish * 0.3, 0.5, 118, 0.68],
      [-14.0 + Math.sin(ph + 0.2) * 3.8, -6.2 + Math.cos(ph) * 1.8, 0.5, 58, 0.58],
      [14.0 - Math.sin(ph + 0.5) * 3.2, 7.2 + Math.sin(ph) * 2.2, 0.5, 62, 0.58],
      [10.8 + Math.cos(ph) * 2.5, -11.8 + Math.sin(ph * 2) * 1.8, 0.5, 52, 0.55],
      [-9.5 - Math.cos(ph + 0.6) * 2.2, 13.0 - Math.sin(ph) * 2.0, 0.5, 56, 0.56],
      [-16.2 - Math.sin(ph) * 2.0, 4.5 + Math.cos(ph * 2) * 1.4, 0.5, 42, 0.52]
    ];

    // Internal dark blue nucleus gently wobbling inside the translucent dome
    const nx0 = crawl * 0.65 - 1.2;
    const ny0 = squish * 0.55 + 0.6;
    const nz0 = 4.6;
    const nr = 4.6;

    // Internal bright tiny vacuoles drifting with protoplasm flow
    const vacs = [
      [-8.5 + Math.sin(ph) * 1.5, -2.5, 3.2, 2.2],
      [7.8 + Math.cos(ph) * 1.2, 4.5, 2.9, 1.9],
      [-4.2, 7.6 + Math.sin(ph + 1.4) * 1.0, 2.6, 1.7],
      [5.5, -5.5 + Math.cos(ph + 1.2) * 1.1, 2.8, 1.5]
    ];

    col.fill(0); buf.fill(0);
    const thresh = 1.24;

    // Raymarch from z=10.8 downward along exact 2:1 isometric ray (1,1,1)
    for (let py = 18; py < 64; py++) {
      const sy = py + 0.5 - OY;
      for (let px0 = 7; px0 < 73; px0++) {
        const sx = px0 + 0.5 - OX;
        const X0 = sy + sx * 0.5;
        const Y0 = sy - sx * 0.5;

        // Fast coarse search from top z=10.8 down to ground z=0
        let hitZ = -1;
        for (let z = 10.8; z >= 0; z -= 2.2) {
          const val = evalField(X0 + z, Y0 + z, z, lobes);
          if (val >= thresh) {
            // Refine interval with 3 binary steps
            let lo = z, hi = z + 2.2;
            for (let b = 0; b < 3; b++) {
              const mid = (lo + hi) * 0.5;
              if (evalField(X0 + mid, Y0 + mid, mid, lobes) >= thresh) lo = mid;
              else hi = mid;
            }
            hitZ = (lo + hi) * 0.5;
            break;
          }
        }
        if (hitZ < 0) continue;

        const wx = X0 + hitZ, wy = Y0 + hitZ, wz = hitZ;
        // Finite-difference 3D surface normal
        const e = 0.35;
        const gx = evalField(wx - e, wy, wz, lobes) - evalField(wx + e, wy, wz, lobes);
        const gy = evalField(wx, wy - e, wz, lobes) - evalField(wx, wy + e, wz, lobes);
        const gz = evalField(wx, wy, wz - e, lobes) - evalField(wx, wy, wz + e, lobes);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nrmx = gx / gl, nrmy = gy / gl, nrmz = gz / gl;
        const lum = (nrmx * LX + nrmy * LY + nrmz * LZ) / LL;

        // Check ray intersection with suspended 3D nucleus sphere inside the jelly
        const dxN = X0 - nx0, dyN = Y0 - ny0, dzN = -nz0;
        const BN = dxN + dyN + dzN;
        const CN = dxN * dxN + dyN * dyN + dzN * dzN - nr * nr;
        const DN = BN * BN - 3 * CN;

        let c;
        if (DN >= 0 && hitZ > 1.8) {
          const sN = (-BN + Math.sqrt(DN)) / 3;
          const nxx = (dxN + sN) / nr, nyy = (dyN + sN) / nr, nzz = (dzN + sN) / nr;
          const nl = (nxx * LX + nyy * LY + nzz * LZ) / LL;
          if (nl > 0.88) c = WHITE;
          else if (nl > 0.56) c = NUC_LT;
          else if (nl > 0.08) c = NUC_MD;
          else c = NUC_DK;
        } else {
          // Check translucent inner vacuoles
          let inVac = false;
          for (let v = 0; v < vacs.length; v++) {
            const vc = vacs[v];
            const vx = X0 - vc[0], vy = Y0 - vc[1], vz = -vc[2];
            const bv = vx + vy + vz, cv = vx * vx + vy * vy + vz * vz - vc[3] * vc[3];
            if (bv * bv - 3 * cv >= 0 && hitZ > 1.4) { inVac = true; break; }
          }
          if (inVac) {
            c = lum > 0.45 ? WHITE : VAC;
          } else if (hitZ < 2.2) {
            // Crisp icy white rim along outer skirt membrane
            c = lum > 0.0 ? RIM_HI : CYTO_SH;
          } else if (lum > 0.88) {
            c = RIM_W;
          } else if (lum > 0.65) {
            c = RIM_HI;
          } else if (lum > 0.35) {
            c = CYTO_LT;
          } else if (lum > 0.05) {
            c = CYTO_MD;
          } else if (lum > -0.35) {
            c = CYTO_DK;
          } else {
            c = CYTO_SH;
          }
        }
        col[py * size + px0] = c;
      }
    }

    // Crisp bright inner membrane highlight edge & dark outer silhouette outline
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let onEdge = false;
          for (let k = 0; k < 4; k++) if (!col[i + near[k]]) { onEdge = true; break; }
          if (onEdge && col[i] !== CYTO_SH) buf[i] = RIM_W;
          else buf[i] = col[i];
        } else {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
        }
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amoeboid_pseudopod_iso;
},
function(){
const violin_luthier_craft_iso = (() => {
  // バイオリンの板を削る弦楽器職人　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 22, 48], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), EYE = hx("#241521"), CHEEK = hx("#ff9ea6"), CURL = hx("#fae09b");
  const GOLD = hx("#ffe98e");

  const skin = ramp("#ffc9a8", 0.36);
  const hair = ramp("#6b3c22", 0.54);
  const shirt = ramp("#f4f2ee", 0.30);
  const apron = ramp("#804b2b", 0.54);
  const apronDk = ramp("#5b331d", 0.56);
  const boot = ramp("#3c303e", 0.55);
  const spruce = ramp("#dd9442", 0.48);
  const spruceDk = ramp("#a65a1e", 0.54);
  const neckW = ramp("#945828", 0.52);
  const brass = ramp("#e8bd4c", 0.48);

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = S.scr(p[0], p[1], p[2]);
      stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]);
    },
    glint(p, c) { const s = S.scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const stroke = Math.sin(ph * 2) * 3.8;
    const headBob = Math.sin(ph * 2) * 0.6;

    // Work boots & planted stance facing front-left (+y)
    S.grp(() => {
      S.box(-4.8, 0.2, 3.8, 3.7, 4.8, 3.8, boot);
      S.box(4.8, 0.2, 3.8, 3.7, 4.8, 3.8, boot);
    }, true);

    // Craftsman torso: white shirt covered by sturdy long brown leather apron
    S.grp(() => {
      S.cyl(0, 0, 6.6, 26.2, 10.2, 8.8, apron, (x, y, z) => {
        if (y < 1.8 && z > 19.2) return shirt;
        if (z > 23.0 && Math.abs(x) < 5.2 && y > 1.8) return apron;
        if (z > 13 && z < 17.0 && Math.abs(x) < 6.2 && y > 5.2) return apronDk;
        if (Math.abs(x) > 5.8 && y > -1.2 && z > 18.8) return shirt;
        return apron;
      });
    }, true);

    // Rolled crisp white shirt sleeves
    S.ball([-10.2, 1.8, 22.4], 4.6, shirt);
    S.ball([10.2, 2.5, 22.4], 4.6, shirt);

    // Cute rounded chibi head facing front-left (+y)
    const hz = 35.8 + headBob;
    S.grp(() => {
      S.ell(0, 0, hz, 11.4, 11.0, 10.8, skin);
      // Warm chestnut hair cap & smooth rounded bangs framing forehead
      S.ell(-0.4, -2.2, hz + 3.2, 12.2, 11.3, 9.4, hair);
      S.ell(0.0, 4.4, hz + 6.2, 10.6, 5.8, 4.2, hair);
    }, true);

    // Rosy cheeks & crisp dark dot eyes with specular glint
    S.stamp([-4.2, 9.8, hz - 0.6], ["E", "E"], { E: EYE }, 11, 0, 0);
    S.stamp([4.2, 9.8, hz - 0.6], ["E", "E"], { E: EYE }, 11, 0, 0);
    S.stamp([-7.2, 8.8, hz - 3.0], ["CC"], { C: CHEEK }, 11, 0, 0);
    S.stamp([7.2, 8.8, hz - 3.0], ["CC"], { C: CHEEK }, 11, 0, 0);

    // Hourglass wooden violin body being cradled across front (+y,+x)
    const shinePos = (t % 24) * 1.0 - 11;
    const vPat = (x, y, z) => {
      const d = x - shinePos;
      if (d > -1.0 && d < 1.0 && y > 0) return [spruce[3], spruce[3], spruce[4], spruce[4], WHITE];
      if (Math.sin(x * 1.4) > 0.65) return spruceDk;
      return spruce;
    };
    S.rot(mul(Rz(-0.55), Rx(0.32)), [2, 11.0, 19.2], [0, 0, 0]);
    S.grp(() => {
      // Lower bout, waist, upper bout
      S.ell(-5.6, 12.0, 18.4, 7.1, 3.2, 6.7, spruce, vPat);
      S.ell(1.2, 12.0, 19.1, 4.1, 2.8, 4.6, spruceDk);
      S.ell(6.3, 12.0, 19.8, 5.5, 3.0, 5.3, spruce, vPat);
      // Neck & carved scroll extending to the right
      S.box(14.0, 12.0, 20.6, 6.6, 1.5, 1.5, neckW);
      S.ball([21.2, 12.0, 21.2], 2.3, neckW);
    }, true);

    // Left hand supporting violin bout
    S.ball([-8.4, 9.5, 17.6], 3.1, skin);

    // Right hand gliding a tiny gleaming brass thumb plane across the arched wood belly
    const px0 = 1.8 + stroke * 0.82;
    S.grp(() => {
      S.ell(px0, 15.8, 21.0 + stroke * 0.16, 3.0, 2.4, 2.0, brass);
      S.ball([px0 - 1.7, 15.2, 23.0 + stroke * 0.16], 3.0, skin);
    }, true);

    // Tiny curled golden wood shaving popping free as the plane glides
    if (Math.sin(ph * 2) > -0.2) {
      S.glint([px0 + 3.0, 17.2, 24.4 + Math.abs(stroke) * 0.35], CURL);
      S.glint([px0 + 3.8, 17.4, 25.4 + Math.abs(stroke) * 0.35], WHITE);
    }
    S.end();

    // Subtle sheen sparkle on polished violin belly
    const tk = t % 24;
    if (tk > 10 && tk < 18) {
      S.glint([-1.4, 16.8, 21.5], GOLD);
      S.glint([-1.4, 16.8, 22.6], WHITE);
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return violin_luthier_craft_iso;
}
]);
