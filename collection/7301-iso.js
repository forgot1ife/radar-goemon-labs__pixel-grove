window.pixelBatch("7301-iso",[
function(){
const brass_cable_stripper_iso = (() => {
  // 被覆を剥く赤いワイヤーストリッパー　12fps・48コマ（真2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 36], L = [255, 246, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#241422"), WHITE = hx("#ffffff");
  const redGrip = ramp("#dc3b38", 0.52);
  const redDark = ramp("#a4232a", 0.56);
  const steel = ramp("#9ea8bd", 0.48);
  const steelHi = ramp("#cfd8e8", 0.36);
  const brass = ramp("#e8b23c", 0.50);
  const copper = ramp("#e07c36", 0.44);
  const wireIns = ramp("#d93c36", 0.52);

  const OX = 40, OY = 42;
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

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
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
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

  function flushPrims() {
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    // Crisp snapping jaw animation: open -> snap shut -> hold -> release
    let pinch = 0;
    if (t < 10) pinch = (t / 10) * 0.24;
    else if (t < 22) pinch = 0.24;
    else if (t < 32) pinch = 0.24 * (1 - (t - 22) / 10);
    else pinch = 0;

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims = []; nid = 0; gid = 0; strong = true;

    // Camera-facing 3/4 isometric tilt with notched silver jaws UP and red grip handles DOWN!
    const standM = mul(Rz(-Math.PI / 4), mul(Rx(-0.98), Rz(Math.PI)));
    const jawPos = (side) => mul(standM, Rz(side * (0.28 - pinch)));

    // Red electrical wire resting across the steel jaw stripping notches!
    S.rot(standM, [0, 0, 0]);
    S.box(-12.5, 13.0, 2.2, 8.6, 1.55, 1.55, wireIns);
    S.box(12.5, 13.0, 2.2, 8.6, 1.55, 1.55, wireIns);
    S.box(0, 13.0, 2.2, 4.8, 0.85, 0.85, copper);

    // Stripped red sleeve chip popping playfully upward right after snap!
    if (t >= 10 && t <= 36) {
      const popU = (t - 10) / 26;
      const chipX = 4.8 + popU * 12.0;
      const chipZ = 3.8 + Math.sin(popU * Math.PI) * 12.5;
      S.rot(mul(standM, Rz(popU * 3.8)), [chipX, 15.5, chipZ]);
      S.box(chipX, 15.5, chipZ, 2.8, 1.75, 1.75, redGrip);
    }

    // Center brass pivot hinge bolt & collar plate
    S.rot(standM, [0, 0, 0]);
    S.cyl(0, 0, -2.0, 4.2, 4.5, 4.5, brass, (x, y, z) => {
      return z > 3.6 && Math.hypot(x, y) < 1.9 ? steelHi : brass;
    });

    // Two articulated halves (notched brushed-steel jaw UP + red non-slip grip handle DOWN!)
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.rot(jawPos(side), [0, 0, 0]);
        S.box(side * 2.5, 9.8, 1.0, 1.95, 8.6, 1.65, steel, (x, y, z) => {
          if (Math.abs(x - side * 0.8) < 1.05) {
            if (Math.abs(y - 8.2) < 1.15 || Math.abs(y - 12.6) < 1.3 || Math.abs(y - 16.2) < 1.0) return null;
          }
          return z > 2.0 ? steelHi : steel;
        });
        S.box(side * 4.0, -13.0, 1.0, 2.85, 11.8, 2.35, redGrip, (x, y, z) => {
          if (y > -3.6) return steel;
          if (Math.abs(y % 3.6) < 0.72) return redDark;
          return redGrip;
        });
        S.ell(side * 4.9, -24.2, 1.0, 3.1, 3.1, 2.35, redGrip);
      }, true);
    }
    S.end();

    flushPrims();

    // Internal depth-based dark edges
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) {
            c = lin[j];
            break;
          }
        }
        buf[i] = c;
      }
    }

    // Outer 1px crisp dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Crisp metallic snap spark right when jaws snip the wire!
    if (t >= 9 && t <= 14) {
      const r = [0, 2, 3, 2, 1, 0][t - 9];
      put(40, 28, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? hx("#ffe86e") : WHITE;
        put(40 - k, 28, c); put(40 + k, 28, c); put(40, 28 - k, c); put(40, 28 + k, c);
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
return brass_cable_stripper_iso;
},
function(){
const wooden_gears_board_toy_iso = (() => {
  // 噛み合って回る虹色歯車ボード　12fps・48コマ（真2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const baseCol = new Uint32Array(len), baseLin = new Uint32Array(len);
  const baseDep = new Float32Array(len), baseOid = new Int16Array(len), baseHard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 24, 34], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#281a24");
  const woodTop = ramp("#e8c896", 0.36);
  const woodGrain = ramp("#d6ae76", 0.42);
  const woodEdge = ramp("#b47c48", 0.50);
  const pegWood = ramp("#d49c60", 0.48);

  const redG = ramp("#e84c4c", 0.50);
  const yelG = ramp("#f5c238", 0.46);
  const grnG = ramp("#48be58", 0.48);
  const bluG = ramp("#4288e8", 0.50);

  const OX = 40, OY = 46;
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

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
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function flushPrims(targetCol, targetLin, targetDep, targetOid, targetHard) {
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
          const i = y * size + x;
          if (targetDep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= targetDep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          targetDep[i] = dv; targetOid[i] = p.id; targetHard[i] = p.s ? 1 : 0;
          targetCol[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          targetLin[i] = r[0];
        }
      }
    }
  }

  // Bake static light-birch wooden board slab with wood grain & corner peg studs
  const H = 15.6;
  function bake() {
    prims = []; nid = 0; gid = 0; strong = true;
    S.box(0, 0, -2.5, H, H, 3.8, woodEdge, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const g = Math.sin(x * 0.9 + Math.sin(y * 0.25) * 1.4);
        return g > 0.45 ? woodGrain : woodTop;
      }
      return woodEdge;
    });
    baseCol.fill(0); baseDep.fill(-1e9); baseOid.fill(0); baseHard.fill(0);
    flushPrims(baseCol, baseLin, baseDep, baseOid, baseHard);
  }
  bake();

  // Four interlocking rainbow wooden gears positioned symmetrically to mesh!
  const gears = [
    { cx: -6.8, cy: -5.2, r: 5.5, teeth: 8, dir:  1, off: 0.0,  mat: redG },
    { cx:  2.2, cy: -0.2, r: 4.4, teeth: 6, dir: -1, off: 0.52, mat: yelG },
    { cx: -1.8, cy:  6.4, r: 4.8, teeth: 7, dir:  1, off: 0.22, mat: grnG },
    { cx:  8.4, cy:  4.6, r: 4.2, teeth: 6, dir: -1, off: 0.35, mat: bluG }
  ];

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);

    prims = []; nid = 10; gid = 0; strong = true;
    for (let gIdx = 0; gIdx < gears.length; gIdx++) {
      const g = gears[gIdx];
      const spin = g.off + g.dir * phase * (6 / g.teeth);
      S.grp(() => {
        S.rot(Rz(spin), [g.cx, g.cy, 3.0]);
        // Main painted wooden gear disc body with decorative inner recessed ring pattern
        S.cyl(g.cx, g.cy, 1.4, 4.4, g.r, g.r, g.mat, (x, y) => {
          const d = Math.hypot(x - g.cx, y - g.cy);
          if (d < 1.8) return pegWood;
          // 4 subtle painted spoke cutouts to make rotation unmistakable!
          if (d > 2.3 && d < g.r - 1.1) {
            const a = ((Math.atan2(y - g.cy, x - g.cx) + Math.PI * 2) % (Math.PI / 2));
            if (Math.abs(a - Math.PI / 4) < 0.35) return woodTop;
          }
          return g.mat;
        });
        // Chunky rounded wooden teeth interlocking around rim
        for (let k = 0; k < g.teeth; k++) {
          const a = k * (Math.PI * 2 / g.teeth);
          S.rot(Rz(spin + a), [g.cx, g.cy, 3.0]);
          S.box(g.cx + g.r + 0.85, g.cy, 2.9, 1.25, 1.15, 1.45, g.mat);
        }
        S.end();
      }, true);
      // Raised natural wood center axle peg button
      S.cyl(g.cx, g.cy, 4.4, 5.9, 1.65, 1.5, pegWood);
    }
    flushPrims(col, lin, dep, oid, hard);

    // Internal depth-based dark edges
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) {
            c = lin[j];
            break;
          }
        }
        buf[i] = c;
      }
    }

    // Crisp outer 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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
return wooden_gears_board_toy_iso;
},
function(){
const cloud_whale_calf_iso = (() => {
  // 綿雲を潮に吹く小さな空クジラ　12fps・48コマ（真2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [38, 34, 72], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#24223b"), WHITE = hx("#ffffff"), EYE = hx("#1e1a2e"), CHEEK = hx("#ff9eb0");
  const skyBody = ramp("#8ad2ff", 0.46);
  const skyBack = ramp("#64b4f0", 0.48);
  const belly = ramp("#eff8ff", 0.30);
  const bellyLine = ramp("#b8dcf2", 0.36);
  const cloudM = ramp("#f5f9ff", 0.30);

  const OX = 40, OY = 52;
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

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
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hs = s; hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function flushPrims() {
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.sin(phase) * 2.2;
    const flap = Math.sin(phase) * 0.42;
    const tailWag = Math.sin(phase - 0.8) * 1.8;

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims = []; nid = 0; gid = 0; strong = true;

    const whaleM = Rz(-0.72);
    S.rot(whaleM, [0, 0, 5], [0, 0, bob]);

    // Plump adorable sky-blue baby whale head & torso with cream pleated belly!
    S.grp(() => {
      S.ell(-6.2, 0, 5.8, 12.2, 10.0, 9.8, skyBody, (x, y, z) => {
        if (z < 2.2 + Math.sin((x + 6.2) * 0.22) * 1.1) {
          return Math.abs(Math.sin(y * 1.4)) < 0.22 ? bellyLine : belly;
        }
        return z > 10.8 ? skyBack : skyBody;
      });
      S.ell(5.6, 0, 5.8, 10.0, 7.0, 7.0, skyBody, (x, y, z) => z < 2.8 ? belly : skyBody);
      S.ell(13.6, 0, 6.4 + tailWag * 0.35, 7.0, 4.3, 4.5, skyBack);
      S.ell(19.0, 0, 9.0 + tailWag * 0.8, 4.5, 2.5, 3.2, skyBack);
      S.ell(20.8, -5.4, 10.8 + tailWag, 4.0, 5.4, 1.5, skyBody);
      S.ell(20.8, 5.4, 10.8 + tailWag, 4.0, 5.4, 1.5, skyBody);
    }, true);

    S.grp(() => {
      S.rot(mul(whaleM, Rx(0.32 + flap)), [-3.8, 7.8, 2.6], [0, 0, bob]);
      S.ell(-3.5, 13.0, 2.0, 4.3, 6.6, 1.5, skyBody);
    }, true);

    S.grp(() => {
      S.rot(mul(whaleM, Rx(-0.32 - flap)), [-3.8, -7.8, 2.6], [0, 0, bob]);
      S.ell(-3.5, -13.0, 2.0, 4.3, 6.6, 1.5, skyBack);
    }, true);

    // Airy organic cotton-cloud spout billowing up and outward from blowhole!
    S.rot(whaleM, [0, 0, 5], [0, 0, bob]);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      const cz = 16.5 + u * 18.0;
      const rad = 1.8 + Math.sin(u * Math.PI) * 3.6;
      const spreadX = -7.6 + (k - 1) * (1.8 + u * 2.6) + Math.sin(u * Math.PI * 2 + k) * 1.6;
      const spreadY = (k === 1 ? -1 : 1) * (1.2 + u * 1.8);
      S.grp(() => {
        S.ell(spreadX, spreadY, cz, rad * 1.15, rad * 0.9, rad * 0.85, cloudM);
        if (u > 0.25 && u < 0.78) {
          S.ell(spreadX - rad * 0.55, spreadY + 0.6, cz + rad * 0.35, rad * 0.65, rad * 0.6, rad * 0.58, cloudM);
        }
      }, false);
    }
    S.end();

    flushPrims();

    // Internal depth-based dark edges
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 5)) {
            c = lin[j];
            break;
          }
        }
        buf[i] = c;
      }
    }

    // Crisp outer 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Expressive cute baby whale eye + white twinkle + rosy blush dot on front cheek!
    const eyeW = [
      Math.cos(-0.72) * (-12.5) - Math.sin(-0.72) * 8.2,
      Math.sin(-0.72) * (-12.5) + Math.cos(-0.72) * 8.2,
      5.2 + bob
    ];
    const ep = scr(eyeW[0], eyeW[1], eyeW[2]);
    put(ep[0], ep[1], EYE); put(ep[0] + 1, ep[1], EYE);
    put(ep[0], ep[1] + 1, EYE); put(ep[0] + 1, ep[1] + 1, EYE);
    put(ep[0], ep[1], WHITE);

    const cheekW = [
      Math.cos(-0.72) * (-9.4) - Math.sin(-0.72) * 9.5,
      Math.sin(-0.72) * (-9.4) + Math.cos(-0.72) * 9.5,
      3.0 + bob
    ];
    const cp = scr(cheekW[0], cheekW[1], cheekW[2]);
    put(cp[0], cp[1], CHEEK); put(cp[0] + 1, cp[1], CHEEK);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cloud_whale_calf_iso;
},
function(){
const medical_penlight_iso = (() => {
  // 瞳孔を確認する銀のペンライト　12fps・48コマ（真2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 36, 58], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function blendPx(dst, src, a) {
    const dr = dst & 255, dg = (dst >> 8) & 255, db = (dst >> 16) & 255;
    const sr = src & 255, sg = (src >> 8) & 255, sb = (src >> 16) & 255;
    const ia = 1 - a;
    return (0xff000000 | (Math.round(db * ia + sb * a) << 16) | (Math.round(dg * ia + sg * a) << 8) | Math.round(dr * ia + sr * a)) >>> 0;
  }

  const OUT = hx("#202236"), WHITE = hx("#ffffff");
  const silver = ramp("#bcc8dc", 0.50);
  const silverDk = ramp("#7d89a6", 0.54);
  const chrome = ramp("#e0e9f8", 0.36);
  const redBtn = ramp("#d94c4c", 0.46);
  const lensOff = ramp("#a5cde8", 0.40);
  const lensOn = flat("#ffffff");
  const beamCore = hx("#ffffff");
  const beamMid = hx("#ccf0ff");
  const beamEdge = hx("#92d4f8");

  const OX = 34, OY = 40;
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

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
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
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

  function flushPrims() {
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  // Diagonal clinical angle pointing smoothly toward bottom-right!
  const penM = mul(Rz(-0.26), Ry(2.18));

  function penWorld(lx, ly, lz) {
    const m = penM;
    return [m[0] * lx + m[1] * ly + m[2] * lz, m[3] * lx + m[4] * ly + m[5] * lz, m[6] * lx + m[7] * ly + m[8] * lz];
  }
  function scr(w) {
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    const beamStrength = 0.25 + (Math.sin(phase) * 0.5 + 0.5) * 0.9;
    const isLit = beamStrength > 0.22;
    const glintPos = -14 + ((t / N) * 24);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims = []; nid = 0; gid = 0; strong = true;

    S.rot(penM, [0, 0, 0]);

    // Rear tail-cap click button
    S.cyl(0, 0, -18.5, -15.5, 2.2, 2.2, silverDk);
    // Main slender brushed-aluminum cylindrical body with rolling sheen & grip rings!
    S.cyl(0, 0, -15.5, 9.2, 3.4, 3.4, silver, (x, y, z) => {
      if (Math.abs(z - glintPos) < 1.3 && y > 0.2) return chrome;
      if (z > 0 && z < 5.5 && x > 1.5 && Math.abs(z % 2.1) < 0.45) return silverDk;
      if (z < -9 && Math.abs(z % 2.0) < 0.45) return silverDk;
      if (z > 6.2 && z < 7.8) return redBtn;
      return silver;
    });

    // Pocket clip hugging the upper-right barrel side!
    S.grp(() => {
      S.box(0, 4.7, -7.8, 1.0, 0.85, 7.6, chrome);
      S.box(0, 3.8, -14.4, 1.0, 1.4, 1.3, chrome);
      S.ell(0, 4.9, -0.6, 1.05, 1.05, 1.05, chrome);
    }, true);

    // Front stepped chrome lens bezel
    S.cyl(0, 0, 9.2, 12.6, 3.7, 3.2, chrome);

    // Glowing convex medical tip lens
    S.ell(0, 0, 12.8, 2.6, 2.6, 1.6, isLit ? lensOn : lensOff);
    S.end();

    flushPrims();

    // Internal depth-based dark edges
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) {
            c = lin[j];
            break;
          }
        }
        buf[i] = c;
      }
    }

    // Outer 1px crisp dark silhouette outline for the metallic penlight body
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Luminous crisp white-to-sky-blue faceted light cone emerging from lens tip!
    if (isLit) {
      const tipS = scr(penWorld(0, 0, 13.5));
      const coneLen = Math.round(10 + Math.min(1, beamStrength) * 9);
      const tx = tipS[0], ty = tipS[1];
      for (let d = 1; d <= coneLen; d++) {
        const cx = tx + d * 0.92;
        const cy = ty + d * 0.85;
        const halfW = 1.6 + d * 0.42;
        for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w++) {
          const px2 = Math.round(cx + w * 0.68);
          const py2 = Math.round(cy - w * 0.72);
          if (px2 < 2 || py2 < 2 || px2 >= size - 2 || py2 >= size - 2) continue;
          if (buf[py2 * size + px2]) continue;
          const r = Math.abs(w) / halfW;
          const tail = d / coneLen;
          // Crisp pixelated stipple fade toward outer beam edge (strictly opaque alpha 255!)
          if (tail > 0.78 && ((px2 + py2) & 1) === 0) continue;
          if (r > 0.88 && ((px2 + py2 + t) & 1) === 0) continue;
          const c = (tail < 0.42 && r < 0.52) ? beamCore : (r < 0.72 ? beamMid : beamEdge);
          put(px2, py2, c);
        }
      }
      // Subtle lens flare glint cross at tip
      put(tx, ty, WHITE);
      if (beamStrength > 0.55) {
        put(tx - 1, ty, WHITE); put(tx + 1, ty, WHITE);
        put(tx, ty - 1, WHITE); put(tx, ty + 1, WHITE);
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
return medical_penlight_iso;
},
function(){
const chaos_magnet_pendulum_iso = (() => {
  // 磁石の上で踊るカオス振り子　12fps・48コマ（真2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const baseCol = new Uint32Array(len), baseLin = new Uint32Array(len);
  const baseDep = new Float32Array(len), baseOid = new Int16Array(len), baseHard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 22, 42], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#241828"), WHITE = hx("#ffffff"), CORD = hx("#cbd5e6"), SPARK = hx("#ffe885");
  const wood = ramp("#7d4f32", 0.54);
  const woodTop = ramp("#9a6644", 0.44);
  const brass = ramp("#e8b642", 0.50);
  const brassHi = ramp("#f7d46c", 0.40);
  const magRed = ramp("#e04646", 0.50);
  const magGrn = ramp("#3eb862", 0.48);
  const magBlu = ramp("#3b84e6", 0.50);
  const steelBob = ramp("#c0cde2", 0.48);

  const OX = 40, OY = 56;
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function flushPrims(targetCol, targetLin, targetDep, targetOid, targetHard) {
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (targetDep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= targetDep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          targetDep[i] = dv; targetOid[i] = p.id; targetHard[i] = p.s ? 1 : 0;
          targetCol[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          targetLin[i] = r[0];
        }
      }
    }
  }

  // Three colorful disc magnets arranged in equilateral triangle on walnut pedestal!
  const mags = [
    [-7.5, 4.5, magRed],
    [ 0.0, -7.8, magGrn],
    [ 7.5, 4.5, magBlu]
  ];
  const apex = [0, 0, 38.5];

  function bake() {
    prims = []; nid = 0; gid = 0; strong = true;
    // Heavy circular walnut wood base pedestal
    S.cyl(0, 0, -4.2, 1.2, 18.2, 17.5, wood, (x, y, z, nx, ny, nz) => {
      return nz > 0.5 ? woodTop : wood;
    });
    // Subtle recessed metallic brass base rim ring
    S.cyl(0, 0, 1.0, 1.8, 16.5, 16.0, brass);
    S.cyl(0, 0, 1.8, 2.2, 14.8, 14.8, woodTop);

    // Three glossy disc magnets!
    for (const [mx, my, mat] of mags) {
      S.grp(() => {
        S.cyl(mx, my, 2.2, 4.8, 4.6, 4.5, mat, (x, y, z, nx, ny, nz) => {
          return nz < 0.5 && z < 3.0 ? steelBob : mat;
        });
      }, true);
    }

    // Smooth sleek A-frame gantry brass rods converging sharply to apex hub ring!
    for (const [lx, ly] of [[-13.5, -6.5], [13.5, -6.5]]) {
      S.grp(() => {
        for (let k = 0; k <= 28; k++) {
          const u = k / 28;
          const x = lx * (1 - u) + apex[0] * u;
          const y = ly * (1 - u) + apex[1] * u;
          const z = 1.8 * (1 - u) + apex[2] * u;
          S.ell(x, y, z, 1.35, 1.35, 1.35, (k === 0 || k === 28) ? brassHi : brass);
        }
      }, true);
    }
    // Ornate apex pivot dome ring
    S.ell(apex[0], apex[1], apex[2] + 0.6, 3.2, 3.2, 2.8, brassHi);

    baseCol.fill(0); baseDep.fill(-1e9); baseOid.fill(0); baseHard.fill(0);
    flushPrims(baseCol, baseLin, baseDep, baseOid, baseHard);
  }
  bake();

  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    // Closed chaotic-feeling looping orbital curve swooping dynamically between all 3 magnets!
    const bx = Math.sin(phase) * 7.8 + Math.sin(phase * 3) * 3.2;
    const by = Math.cos(phase * 2) * 7.2 + Math.cos(phase * 3) * 2.4;
    const dist = Math.hypot(bx, by);
    const bz = 10.6 + (dist * dist) * 0.055; // realistic pendulum arc rise at extremes

    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);

    // Draw glossy silver suspended bob sphere first
    prims = []; nid = 50; gid = 0; strong = true;
    S.ell(bx, by, bz, 3.6, 3.6, 3.6, steelBob);
    flushPrims(col, lin, dep, oid, hard);

    // Internal depth-based dark edges
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) {
            c = lin[j];
            break;
          }
        }
        buf[i] = c;
      }
    }

    // Crisp outer 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Crisp taut steel pendulum cord from apex down to swinging silver bob!
    const pa = scr(apex[0], apex[1], apex[2] - 1.5);
    const pb = scr(bx, by, bz + 3.0);
    const steps = Math.max(Math.abs(pb[0] - pa[0]), Math.abs(pb[1] - pa[1]), 1);
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const sx = Math.round(pa[0] + (pb[0] - pa[0]) * u);
      const sy = Math.round(pa[1] + (pb[1] - pa[1]) * u);
      if (sx >= 2 && sy >= 2 && sx < size - 2 && sy < size - 2) {
        put(sx, sy, k % 2 === 0 ? WHITE : CORD);
      }
    }

    // Gleaming specular twinkle when bob swings directly over a magnet!
    for (const [mx, my] of mags) {
      if (Math.hypot(bx - mx, by - my) < 5.0) {
        const gp = scr(bx, by, bz + 3.8);
        put(gp[0], gp[1], WHITE);
        put(gp[0] - 1, gp[1], SPARK); put(gp[0] + 1, gp[1], SPARK);
        put(gp[0], gp[1] - 1, SPARK); put(gp[0], gp[1] + 1, SPARK);
        break;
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
return chaos_magnet_pendulum_iso;
},
function(){
const cycling_water_bidon_iso = (() => {
  // 自転車ケージの競技用ボトル (12fps / 24 frames, true 2:1 isometric 3D)
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 58, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [42, 20, 56], lc = L || [248, 250, 255];
    return [mix(b, dc, d), mix(b, dc, d * 0.45), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#23172b"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    torus(cx, cy, cz, R, r, mat, pat) { add(4, { c: [cx, cy, cz], q: [cx, cy, cz, R, r], r: R + r, mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.4, Math.min(r0, r1) * 0.9), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      // Skip unused torus branch for crisp speed
      return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const bCol = new Uint32Array(len), bLin = new Uint32Array(len);
  const bDep = new Float32Array(len), bOid = new Int16Array(len), bHard = new Uint8Array(len);
  const bAng = new Float32Array(len), bShine = new Uint8Array(len);
  const GLINT_PX = hx("#e8fbff");
  let baseReady = false, bakeShine = false, baseNid = 0, baseMinX = 80, baseMaxX = 0, baseMinY = 80, baseMaxY = 0;

  function rasterPrims(list) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (xa < baseMinX) baseMinX = xa; if (xb > baseMaxX) baseMaxX = xb;
      if (ya < baseMinY) baseMinY = ya; if (yb > baseMaxY) baseMaxY = yb;
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
          if (bakeShine) {
            if (p.sh && hlz > 2 && hlz < 26 && hlx < 4) {
              bShine[i] = 1;
              bAng[i] = Math.atan2(hly, hlx);
            } else {
              bShine[i] = 0;
            }
          }
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!baseReady) {
      prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); bShine.fill(0);
      bakeShine = true;
      buildStatic(S);
      rasterPrims(prims);
      bakeShine = false;
      bCol.set(col); bLin.set(lin); bDep.set(dep); bOid.set(oid); bHard.set(hard);
      baseNid = nid;
      baseReady = true;
    }
    prims = []; sparks = []; curM = null; curT = null; nid = baseNid; gid = 0; strong = false;
    col.set(bCol); lin.set(bLin); dep.set(bDep); oid.set(bOid); hard.set(bHard); buf.fill(0);
    const shinePos = (t / N) * 1.4 - 0.2;
    const shCenter = 1.8 + shinePos * 0.4;
    for (let y = baseMinY; y <= baseMaxY; y++) {
      const row = y * size;
      for (let x = baseMinX; x <= baseMaxX; x++) {
        const i = row + x;
        if (bShine[i] && Math.abs(bAng[i] - shCenter) < 0.14) col[i] = GLINT_PX;
      }
    }
    buildDynamic(t, S);
    rasterPrims(prims);
    const near = [-1, 1, -size, size];
    const x0 = Math.max(1, baseMinX - 1), x1 = Math.min(size - 2, baseMaxX + 1);
    const y0 = Math.max(1, baseMinY - 1), y1 = Math.min(size - 2, baseMaxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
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

  const cageMat = ramp("#4a5368", 0.56, [28, 18, 38], [190, 208, 240]);
  const boltMat = ramp("#9cb0c9", 0.45, [48, 42, 70], [255, 255, 255]);
  const blueMat = ramp("#1d7ef0", 0.52, [20, 22, 74], [190, 242, 255]);
  const cyanMat = ramp("#4fd0ff", 0.42, [22, 68, 130], [255, 255, 255]);
  const whiteMat = ramp("#eaf3ff", 0.34, [82, 98, 140], [255, 255, 255]);
  const orangeMat = ramp("#f58b22", 0.48, [96, 28, 32], [255, 240, 175]);
  const capMat = ramp("#2b3650", 0.58, [18, 12, 32], [150, 172, 214]);
  const dropMat = ramp("#8de9ff", 0.25, [36, 118, 188], [255, 255, 255]);
  const glintC = flat("#e8fbff");

  // Slight dynamic frame-tube tilt (like mounted on bicycle downtube)
  const TILT = mul(Rz(-0.26), Rx(-0.28));

  function buildStatic(S) {
    S.rot(TILT, [0, 0, 12], [-2, -2, 0]);

    // Back spine plate of aluminum cage (mounted behind bottle along -x/+y)
    S.line_(() => {
      S.grp(() => {
        S.box(0, -11.8, 11.5, 3.2, 1.5, 16.5, cageMat);
        // Frame mounting bolts
        S.cyl(0, -13.1, 4.5, 6.3, 1.5, 1.5, boltMat);
        S.cyl(0, -13.1, 16.5, 18.3, 1.5, 1.5, boltMat);
      });
    });

    // Bottom support lip / base shelf of cage
    S.line_(() => {
      S.grp(() => {
        S.box(0, -3.5, -5.2, 9.2, 9.2, 1.6, cageMat);
        S.box(0, 6.2, -3.0, 4.5, 1.6, 3.2, cageMat);
      });
    });

    // Vibrant blue cycling bidon body with grip waist & racing stripes
    const bottlePat = (x, y, z) => {
      if (z > 10.2 && z < 13.4) return orangeMat;
      if (z > 7.4 && z < 10.2) return whiteMat;
      if (z > 18.2 && z < 21.8) return cyanMat;
      return blueMat;
    };
    const markStart = prims.length;
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, -3.2, 14.5, 9.4, 9.9, blueMat, bottlePat);
        S.cyl(0, 0, 14.5, 18.2, 9.9, 8.7, blueMat, bottlePat);
        S.cyl(0, 0, 18.2, 22.8, 8.7, 9.8, blueMat, bottlePat);
        S.cyl(0, 0, 22.8, 28.0, 9.8, 8.0, blueMat, bottlePat);
        S.cyl(0, 0, -3.9, -2.6, 8.2, 9.3, blueMat);
      });
    });
    for (let k = markStart; k < prims.length - 1; k++) prims[k].sh = 1;

    // Dark navy screw cap with knurled ridge + pull nozzle
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, 28.0, 32.8, 9.0, 8.5, capMat, (x, y, z) => {
          if (z > 28.7 && z < 32.1 && Math.sin(Math.atan2(y, x) * 14) > 0.3) return cageMat;
          return capMat;
        });
        S.cyl(0, 0, 32.8, 34.4, 8.4, 5.2, capMat);
        // Pull-open cyan/white valve nozzle
        S.cyl(0, 0, 34.4, 37.8, 2.7, 2.4, cyanMat);
        S.cyl(0, 0, 37.8, 39.2, 3.0, 2.4, whiteMat);
      });
    });

    // Wrap-around aluminum cage side arms hugging the bottle waist
    S.line_(() => {
      const leftArm = [
        [0, -11.5, 18.5], [-9.2, -5.8, 15.8], [-10.8, 3.6, 11.4], [-4.8, 10.4, 8.6], [0, 11.2, 8.2]
      ];
      const rightArm = [
        [0, -11.5, 18.5], [9.2, -5.8, 15.8], [10.8, 3.6, 11.4], [4.8, 10.4, 8.6], [0, 11.2, 8.2]
      ];
      S.chain(leftArm, 1.65, 1.65, cageMat, null, 1.65);
      S.chain(rightArm, 1.65, 1.65, cageMat, null, 1.65);
      // Lower diagonal struts tying base shelf to rear spine
      S.chain([[0, -11.2, -3.5], [-10.5, 1.8, 4.2]], 1.5, 1.45, cageMat, null, 2.0);
      S.chain([[0, -11.2, -3.5], [10.5, 1.8, 4.2]], 1.5, 1.45, cageMat, null, 2.0);
      // Upper retention tab behind shoulder
      S.box(0, -11.1, 26.5, 2.8, 1.2, 1.4, cageMat);
    });
    S.end();
  }

  function buildDynamic(t, S) {
    S.rot(TILT, [0, 0, 12], [-2, -2, 0]);
    // Animated water splash droplets hopping neatly from the pull nozzle
    const u1 = ((t + 2) % N) / N;
    const u2 = ((t + 9) % N) / N;
    const u3 = ((t + 16) % N) / N;
    for (const [u, vx, vy, vh, baseR] of [
      [u1, -2.2, 2.8, 8.5, 2.1],
      [u2, 3.0, -1.6, 6.2, 1.7],
      [u3, -0.5, -2.8, 5.0, 1.4]
    ]) {
      if (u < 0.72) {
        const s = u / 0.72;
        const arc = 4 * s * (1 - s);
        const r = baseR * (0.65 + 0.45 * Math.sin(s * Math.PI));
        S.ball([vx * s, vy * s, 39.2 + arc * vh], r, dropMat);
      }
    }
    // Crisp twinkle glint on high-water moment & bottle edge
    if (t >= 3 && t <= 9) {
      const sp = S.scr(-7.2, 7.2, 22.5);
      S.spark(sp[0], sp[1], t === 6 ? 2 : 1, hx("#9eeeff"));
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cycling_water_bidon_iso;
},
function(){
const porcelain_slip_pitcher_iso = (() => {
  // 磁器土の真っ白な泥漿ピッチャー (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 55, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [42, 26, 56], lc = L || [255, 253, 246];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.28), mix(b, lc, 0.58)].map(pack);
  }
  const OUT = hx("#251a2b");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    }
  };

  const LX = -0.28, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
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
        }
      } else {
        if (sb < lo) return false;
        s = sb;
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

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const glaze = ramp("#7d9bb0", 0.52, [34, 34, 62], [220, 238, 252]);
  const glazeLite = ramp("#a5becf", 0.42, [46, 52, 82], [248, 253, 255]);
  const clay = ramp("#c9986d", 0.50, [68, 34, 28], [252, 224, 188]);
  const slip = ramp("#eef4fb", 0.28, [130, 148, 182], [255, 255, 255]);
  const slipGloss = ramp("#ffffff", 0.14, [175, 194, 222], [255, 255, 255]);

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    const wave = Math.sin(phase * 2) * 0.9;
    const cx = -3, cy = -3;

    // Warm unglazed raw-clay foot base
    S.grp(() => {
      S.cyl(cx, cy, -1.5, 4.2, 12.6, 14.5, clay);
    });

    // Glazed rounded porcelain pitcher belly + tapering neck + hollow mouth
    const bodyPat = (x, y, z, inn) => {
      if (inn) return z < 26.8 ? slip : glaze;
      if (z > 27.6) return glazeLite;
      if (z > 4.2 && z < 5.6) return glazeLite;
      return glaze;
    };
    S.grp(() => {
      // Lower curved belly
      S.cyl(cx, cy, 4.2, 13.5, 14.5, 17.6, glaze, bodyPat);
      S.cyl(cx, cy, 13.5, 22.0, 17.6, 15.8, glaze, bodyPat);
      // Hollow upper neck opening revealing glossy white slip inside
      S.tube(cx, cy, 21.8, 30.2, 15.8, 14.2, 2.3, 26.2 + wave * 0.45, glaze, bodyPat);
      // Gentle sloshing white porcelain slip surface slightly tilted
      S.ell(cx + 1.0, cy - 0.5, 26.4 + wave * 0.4, 12.3, 12.0, 1.8 + wave * 0.25, slipGloss);
    });

    // Glossy ceramic handle curving gracefully from back-left rim to belly
    S.line_(() => {
      const handlePts = [
        [cx - 12.6, cy + 5.8, 28.0],
        [cx - 21.0, cy + 9.2, 26.8],
        [cx - 23.8, cy + 10.2, 19.5],
        [cx - 21.8, cy + 9.5, 11.8],
        [cx - 14.5, cy + 6.5, 9.2]
      ];
      S.chain(handlePts, 2.55, 2.35, glaze, (x, y, z) => (x < cx - 19 ? glazeLite : glaze));
    });

    // Pinched pouring spout projecting forward-right (+x, -y -> screen right)
    S.line_(() => {
      S.grp(() => {
        S.chain([
          [cx + 11.2, cy - 4.0, 26.8],
          [cx + 15.8, cy - 5.2, 27.6],
          [cx + 19.6, cy - 6.0, 26.6]
        ], 4.6, 2.9, glazeLite);
        // Thick glossy white porcelain slip overflowing from the spout lip
        const slipLip = [
          [cx + 10.2, cy - 3.6, 27.6 + wave * 0.2],
          [cx + 14.8, cy - 4.8, 28.4],
          [cx + 18.8, cy - 5.8, 27.2],
          [cx + 21.0, cy - 6.2, 24.5]
        ];
        S.chain(slipLip, 3.6, 2.55, slipGloss);
      });
    });

    // Elongating hanging teardrop & falling droplet cycle
    const u = (t % N) / N;
    const tipX = cx + 21.2, tipY = cy - 6.2;
    if (u < 0.58) {
      // Growing & stretching thick viscous bead dangling off the spout
      const g = u / 0.58;
      const hang = 2.0 + g * 8.5;
      S.chain([
        [tipX, tipY, 24.6],
        [tipX, tipY, 24.6 - hang * 0.55],
        [tipX, tipY, 24.6 - hang]
      ], 2.2 - g * 0.65, 1.8 + g * 1.15, slipGloss);
    } else {
      // Pinch-off residual bead on spout + falling glossy droplet
      const f = (u - 0.58) / 0.42;
      S.ell(tipX, tipY, 23.4, 2.1, 2.1, 2.4 * (1 - f * 0.3), slipGloss);
      const dropZ = 15.5 - f * f * 17.5;
      if (dropZ > -0.8) {
        S.ell(tipX, tipY, dropZ, 2.35 - f * 0.25, 2.35 - f * 0.25, 3.2 + f * 0.7, slipGloss);
      }
    }

    // Smooth glossy pooling white slip puddle resting flat on isometric floor
    const ripple = (u >= 0.72) ? Math.sin(((u - 0.72) / 0.28) * Math.PI) * 1.4 : 0;
    S.line_(() => {
      S.grp(() => {
        S.ell(cx + 21.4, cy - 5.4, -0.5, 10.2 + ripple * 0.55, 8.6 + ripple * 0.45, 1.55, slip);
        S.ell(cx + 21.4, cy - 5.4, 0.25, 6.2 + ripple * 0.3, 5.2 + ripple * 0.25, 1.15, slipGloss);
      });
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return porcelain_slip_pitcher_iso;
},
function(){
const jade_ribbon_chakram_iso = (() => {
  // 翡翠輪と赤い房の舞踏戦輪 (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 40, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [24, 24, 48], lc = L || [238, 255, 248];
    return [mix(b, dc, d), mix(b, dc, d * 0.45), b, mix(b, lc, 0.3), mix(b, lc, 0.65)].map(pack);
  }
  const OUT = hx("#1e1a26"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    torus(cx, cy, cz, R, r, mat, pat, flatZ) { add(4, { c: [cx, cy, cz], q: [cx, cy, cz, R, r, flatZ || 1], r: R + r, mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.25, Math.min(r0, r1) * 0.92), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
        }
      });
    },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
    if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      // Sculpted flat-bladed jade torus SDF along ray
      const q = p.q, cx = q[0], cy = q[1], cz = q[2], R = q[3], r = q[4], fz = q[5];
      const bx = ox - cx, by = oy - cy, bz = oz - cz;
      const A = dx * dx + dy * dy + dz * dz;
      const B = bx * dx + by * dy + bz * dz;
      const rad = R + r + 0.5;
      const C = bx * bx + by * by + bz * bz - rad * rad;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const sMax = (-B + sq) / A, sMin = (-B - sq) / A;
      let cur = sMax, hitOk = false;
      for (let it = 0; it < 8; it++) {
        const px = bx + cur * dx, py = by + cur * dy, pz = (bz + cur * dz) * fz;
        const xy = Math.hypot(px, py);
        const d = Math.hypot(xy - R, pz) - r;
        if (d < 0.14) { hitOk = true; break; }
        cur -= d * 0.62 / Math.max(1, fz);
        if (cur < sMin) break;
      }
      if (!hitOk) return false;
      s = cur;
      const px = bx + s * dx, py = by + s * dy, pz = (bz + s * dz) * fz;
      const xy = Math.hypot(px, py) || 1, qd = xy - R;
      const nx = px * qd / xy, ny = py * qd / xy, nz = pz * fz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const jade = ramp("#28aa86", 0.54, [16, 42, 46], [190, 255, 224]);
  const jadeBright = ramp("#5cdca8", 0.40, [20, 74, 62], [242, 255, 248]);
  const gold = ramp("#ebb94a", 0.48, [94, 48, 22], [255, 248, 198]);
  const silk = ramp("#db313a", 0.52, [68, 12, 28], [255, 198, 190]);
  const silkLit = ramp("#f56256", 0.42, [96, 18, 34], [255, 224, 214]);

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    const hover = Math.sin(phase) * 1.4;
    // Tilt the chakram upright-ish in true 3D iso so circular blade + hollow ring shine boldly
    const swayX = Math.sin(phase) * 0.14;
    const baseRot = mul(Rz(-0.56 + swayX), Rx(1.36));
    const spin = phase; // Full smooth spin of the jade ring engraved bands!

    S.rot(mul(baseRot, Rz(spin)), [0, 0, 0], [-4, 1, 8 + hover]);
    const ringPat = (x, y) => {
      const a = Math.atan2(y, x);
      const r = Math.hypot(x, y);
      // Four ornate golden collar clamps spaced 90 deg apart
      const modA = Math.abs((((a + Math.PI * 2) % (Math.PI / 2))) - Math.PI / 4);
      if (modA > Math.PI / 4 - 0.17) return gold;
      // Sharp outer blade sheen rim
      if (r > 20.6) return jadeBright;
      return jade;
    };
    S.line_(() => {
      S.torus(0, 0, 0, 17.5, 4.9, jade, ringPat, 1.45);
    });
    S.end();

    // Knot & flowing red silk ribbon attached to lower-right outer rim (in base frame, gently fluttering)
    S.rot(baseRot, [0, 0, 0], [-4, 1, 8 + hover]);
    const tieX = 14.5, tieY = -12.0, tieZ = 0;
    S.line_(() => {
      S.grp(() => {
        S.ball([tieX, tieY, tieZ], 3.4, silk);
        S.ball([tieX + 2.2, tieY - 1.5, tieZ + 1.0], 2.1, gold);
      });
    });
    S.end();

    // Compute world-space knot anchor for natural world-gravity silk tails
    const knotW = [
      baseRot[0] * tieX + baseRot[1] * tieY - 4,
      baseRot[3] * tieX + baseRot[4] * tieY + 1,
      baseRot[6] * tieX + baseRot[7] * tieY + 8 + hover
    ];
    // Twin silky crimson ribbon streamers trailing gracefully down-right in 3D space
    S.line_(() => {
      const tail1 = [], tail2 = [];
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        const w1 = Math.sin(phase * 2 - u * 4.2) * (1.2 + u * 3.8);
        const w2 = Math.cos(phase * 2 - u * 3.6 + 0.6) * (0.9 + u * 2.8);
        tail1.push([knotW[0] + u * 16.5 + w2 * 0.4, knotW[1] + u * 1.5 + w1, knotW[2] - u * 18.5 + w1 * 0.5]);
        tail2.push([knotW[0] + u * 12.0 - w2 * 0.6, knotW[1] - u * 5.8 + w2, knotW[2] - u * 22.0 + w1 * 0.3]);
      }
      S.chain(tail1, 2.6, 1.4, silk, (x, y, z) => (z > knotW[2] - 8 ? silkLit : silk), 2.3);
      S.chain(tail2, 2.3, 1.2, silk, null, 2.3);
    });

    // Subtle floating jade sparkle accents near upper rim
    for (const [at, x, y] of [[6, 18, 22], [22, 54, 18], [36, 22, 56]]) {
      const d = (t - at + N) % N;
      if (d < 8) S.spark(x, y, [0, 1, 2, 2, 2, 1, 1, 0][d], hx("#7cffcb"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return jade_ribbon_chakram_iso;
},
function(){
const tin_can_pyramid_toss_iso = (() => {
  // 積み上げた空き缶倒しゲーム (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 54, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [42, 20, 48], lc = L || [255, 250, 232];
    return [mix(b, dc, d), mix(b, dc, d * 0.45), b, mix(b, lc, 0.28), mix(b, lc, 0.62)].map(pack);
  }
  const OUT = hx("#231826"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#9a5c36", 0.52, [46, 20, 26], [238, 198, 146]);
  const woodDark = ramp("#6d3b22", 0.56, [34, 14, 22], [186, 138, 96]);
  const tin = ramp("#c2ccd9", 0.44, [52, 58, 86], [255, 255, 255]);
  const red = ramp("#df3838", 0.50, [68, 14, 30], [255, 192, 186]);
  const blue = ramp("#2c7ee0", 0.50, [20, 28, 76], [190, 232, 255]);
  const yellow = ramp("#f0c12c", 0.46, [98, 52, 18], [255, 250, 198]);
  const stripe = ramp("#f4f6fc", 0.30, [94, 102, 132], [255, 255, 255]);
  const ballRed = ramp("#e83333", 0.46, [74, 12, 32], [255, 210, 204]);

  function drawCan(cx, cy, z0, labelMat, tiltX, tiltY, liftZ) {
    const H = 10.6, R = 4.9;
    const base = [cx, cy, z0];
    if (tiltX || tiltY || liftZ) {
      S.rot(mul(Ry(tiltY), Rx(tiltX)), base, [0, 0, liftZ || 0]);
    }
    const pat = (x, y, z, nz) => {
      if (nz > 0.7 || z > z0 + H - 1.3 || z < z0 + 1.2) return tin;
      if (z > z0 + H * 0.42 && z < z0 + H * 0.56) return stripe;
      return labelMat;
    };
    S.line_(() => {
      S.grp(() => {
        S.cyl(cx, cy, z0, z0 + H, R, R, labelMat, pat);
        // Slightly raised metallic lid lip
        S.cyl(cx, cy, z0 + H - 0.9, z0 + H + 0.5, R + 0.35, R + 0.35, tin);
        S.cyl(cx, cy, z0, z0 + 1.0, R + 0.25, R + 0.25, tin);
      });
    });
    if (tiltX || tiltY || liftZ) S.end();
  }

  function build(t, S) {
    // Rotate pyramid shelf slightly so all 6 cans read boldly along diagonal
    const u = (t % N) / N;

    // Impact timing: ball strikes middle-left blue can around t=16
    let imp = 0;
    if (t >= 15 && t <= 38) {
      const k = (t - 15) / 23;
      imp = Math.exp(-k * 3.8) * Math.sin(k * Math.PI * 5.0);
    }
    const topHop = (t >= 15 && t <= 32) ? Math.sin(((t - 15) / 17) * Math.PI) * 3.8 : 0;

    // Wooden carnival stand shelf (thick slab resting horizontally along X axis)
    S.rot(Rz(-0.28), [0, 0, 0], [1, 0, 0]);
    S.line_(() => {
      S.grp(() => {
        S.box(2, 0, 2.0, 20.0, 7.6, 2.0, wood, (x, y, z) => (z < 1.1 ? woodDark : wood));
        // Subtle front lip trim
        S.box(2, 7.2, 1.4, 20.0, 0.8, 1.4, woodDark);
      });
    });

    // Bottom row: 3 cans (red, yellow, blue)
    const H = 10.6;
    drawCan(-8.8, 0, 4.0, red, 0, -imp * 0.04, 0);
    drawCan(2.0, 0, 4.0, yellow, imp * 0.03, 0, 0);
    drawCan(12.8, 0, 4.0, blue, 0, imp * 0.04, 0);

    // Middle row: 2 cans (blue, red) — rock visibly on hit
    drawCan(-3.4, 0, 4.0 + H, blue, 0, -imp * 0.24, Math.abs(imp) * 0.6);
    drawCan(7.4, 0, 4.0 + H, red, imp * 0.14, imp * 0.18, Math.abs(imp) * 0.35);

    // Top row: 1 yellow can — hops and rattles dramatically
    drawCan(2.0, 0, 4.0 + H * 2, yellow, imp * 0.3, -imp * 0.44, topHop);

    // Glossy red ball arcing in from the left, hitting middle-left can at t=15, bouncing back
    let bx, by, bz;
    if (t < 15) {
      const k = t / 15;
      bx = -22.5 + k * 14.5;
      by = 12.0 - k * 9.0;
      bz = 15.0 + Math.sin(k * Math.PI) * 5.2;
    } else if (t < 33) {
      const k = (t - 15) / 18;
      bx = -8.0 - k * 14.5;
      by = 3.0 + k * 9.0;
      bz = 15.0 + Math.sin(k * Math.PI) * 5.8 - k * 3.0;
    } else {
      const k = (t - 33) / 15;
      bx = -22.5;
      by = 12.0;
      bz = 12.0 + k * 3.0 + Math.sin(k * Math.PI * 2) * 0.8;
    }
    S.line_(() => {
      S.ball([bx, by, bz], 4.8, ballRed);
    });

    // Crisp impact burst star right at contact
    if (t >= 14 && t <= 19) {
      const sp = S.scr(-7.8, 3.0, 17.5);
      S.spark(sp[0], sp[1], t === 16 ? 3 : 2, hx("#ffe866"));
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tin_can_pyramid_toss_iso;
},
function(){
const relic_socket_slot_ui_iso = (() => {
  // 遺物を嵌める三連宝石ソケットUI (12fps / 48 frames, true 2:1 isometric 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(Math.max(0, Math.min(255, c[2]))) << 16) | (Math.round(Math.max(0, Math.min(255, c[1]))) << 8) | Math.round(Math.max(0, Math.min(255, c[0])))) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, D, L) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const dc = D || [32, 26, 54], lc = L || [248, 252, 255];
    return [mix(b, dc, d), mix(b, dc, d * 0.44), b, mix(b, lc, 0.30), mix(b, lc, 0.65)].map(pack);
  }
  const OUT = hx("#1e1828"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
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
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      add(0, { pl: polyPlanes(pts, 0).concat(cap).flat(), c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    scr(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); }
  };

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
    } else if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
            hnx = -wx / l; hny = -wy / l; hnz = 0.25;
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const bCol = new Uint32Array(len), bLin = new Uint32Array(len);
  const bDep = new Float32Array(len), bOid = new Int16Array(len), bHard = new Uint8Array(len);
  let baseReady = false, baseNid = 0, baseMinX = 80, baseMaxX = 0, baseMinY = 80, baseMaxY = 0;

  function rasterPrims(list) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (xa < baseMinX) baseMinX = xa; if (xb > baseMaxX) baseMaxX = xb;
      if (ya < baseMinY) baseMinY = ya; if (yb > baseMaxY) baseMaxY = yb;
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  function render(t) {
    if (!baseReady) {
      prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      buildStatic(S);
      rasterPrims(prims);
      bCol.set(col); bLin.set(lin); bDep.set(dep); bOid.set(oid); bHard.set(hard);
      baseNid = nid;
      baseReady = true;
    }
    prims = []; sparks = []; curM = null; curT = null; nid = baseNid; gid = 0; strong = false;
    col.set(bCol); lin.set(bLin); dep.set(bDep); oid.set(bOid); hard.set(bHard); buf.fill(0);
    buildDynamic(t, S);
    rasterPrims(prims);
    const near = [-1, 1, -size, size];
    const x0 = Math.max(1, baseMinX - 1), x1 = Math.min(size - 2, baseMaxX + 1);
    const y0 = Math.max(1, baseMinY - 1), y1 = Math.min(size - 2, baseMaxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.55 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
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

  const silver = ramp("#93a4bc", 0.52, [34, 30, 56], [244, 250, 255]);
  const gunmetal = ramp("#55637a", 0.56, [24, 20, 42], [176, 194, 224]);
  const wellDark = ramp("#2b3248", 0.50, [18, 14, 30], [92, 102, 136]);
  const ruby = ramp("#e02848", 0.52, [68, 10, 32], [255, 190, 208]);
  const sapphire = ramp("#2474f0", 0.50, [16, 24, 78], [190, 238, 255]);
  const goldDim = ramp("#cfa02c", 0.48, [74, 42, 16], [255, 240, 178]);
  const goldBright = ramp("#ffe05c", 0.34, [132, 74, 20], [255, 255, 238]);
  const gemGloss = [hx("#ffc8dc"), hx("#ff99b8"), hx("#ffdde8"), hx("#ffffff"), hx("#ffffff")];
  const blueGloss = [hx("#99ddff"), hx("#77ccff"), hx("#c8eeff"), hx("#ffffff"), hx("#ffffff")];

  // Chunky angled 3D silver tray tilted TOWARD the viewer (+x, +y, +z) so all 3 sockets & glowing domes face camera!
  const TILT = mul(Rz(-0.18), mul(Ry(0.24), Rx(-0.56)));

  function buildStatic(S) {
    S.rot(TILT, [0, 0, 2], [-1, 0, 0]);

    // Lower gunmetal armor backing slab + chamfered chunky silver bezel tray + wing crests
    S.line_(() => {
      S.grp(() => {
        S.vpr(-3.6, 1.4, [[-25, -9.2], [25, -9.2], [28.6, 0], [25, 9.2], [-25, 9.2], [-28.6, 0]], gunmetal);
        // Thick bright silver raised tray plate with chamfered corners
        S.vpr(1.4, 5.4, [[-23.5, -8.5], [23.5, -8.5], [27.0, 0], [23.5, 8.5], [-23.5, 8.5], [-27.0, 0]], silver);
        // Top & bottom ornate diamond/triangle relic wing crests extending prominently
        S.vpr(-1.2, 4.4, [[-7.6, -8.2], [7.6, -8.2], [0, -19.2]], silver, (x, y) => (y < -13.5 ? goldDim : silver));
        S.vpr(-1.2, 4.4, [[0, 19.2], [7.6, 8.2], [-7.6, 8.2]], silver, (x, y) => (y > 13.5 ? gunmetal : silver));
        // Left & right side ear lugs
        S.box(-27.2, 0, 2.2, 2.4, 4.4, 2.8, silver);
        S.box(27.2, 0, 2.2, 2.4, 4.4, 2.8, silver);
      });
    });

    // Socket 1 (Left): deep sunken silver bezel + glowing faceted ruby dome
    S.line_(() => {
      S.grp(() => {
        S.tube(-15.0, 0, 4.4, 7.9, 7.8, 7.4, 1.9, 5.0, silver, (x, y, z, inn) => (inn ? wellDark : silver));
        S.ell(-15.0, 0, 7.5, 5.5, 5.5, 4.8, ruby, (x, y, z) => {
          const d = Math.hypot(x + 16.6, y - 1.5);
          if (z > 9.6 && d < 1.8) return gemGloss;
          return ruby;
        });
      });
    });

    // Socket 2 (Center): deep sunken silver bezel + glowing vivid sapphire dome
    S.line_(() => {
      S.grp(() => {
        S.tube(0, 0, 4.4, 7.9, 7.8, 7.4, 1.9, 5.0, silver, (x, y, z, inn) => (inn ? wellDark : silver));
        S.ell(0, 0, 7.5, 5.5, 5.5, 4.8, sapphire, (x, y, z) => {
          const d = Math.hypot(x + 1.6, y - 1.5);
          if (z > 9.6 && d < 1.8) return blueGloss;
          return sapphire;
        });
      });
    });
    S.end();
  }

  function buildDynamic(t, S) {
    const phase = (t / N) * Math.PI * 2;
    const pulse = (Math.sin(phase * 2) + 1) * 0.5;
    const goldMat = pulse > 0.45 ? goldBright : goldDim;
    const hover = Math.sin(phase * 2) * 1.6;

    S.rot(TILT, [0, 0, 2], [-1, 0, 0]);

    // Socket 3 (Right): pulsing empty golden circular socket with raised '+' cross emblem inside
    S.line_(() => {
      S.grp(() => {
        S.tube(15.0, 0, 4.4, 8.2, 8.0, 7.6, 2.0, 5.0, goldMat, (x, y, z, inn) => (inn ? (z < 5.6 ? wellDark : goldDim) : goldMat));
        // Inner golden '+' reticle encouraging relic insertion
        S.box(15.0, 0, 6.0, 3.6, 1.0, 0.9, goldMat);
        S.box(15.0, 0, 6.0, 1.0, 3.6, 0.9, goldMat);
      });
    });

    // Floating golden indicator diamond bobbing above the empty right slot
    S.line_(() => {
      S.vpr(14.0 + hover, 16.8 + hover, [[15.0, -3.6], [18.5, 0], [15.0, 3.6], [11.5, 0]], goldBright);
    });

    // Subtle specular glints on ruby, sapphire & pulsing golden socket
    const p1 = S.scr(-16.6, 2.0, 11.6);
    const p2 = S.scr(-1.6, 2.0, 11.6);
    const p3 = S.scr(15.0, -2.5, 18.8 + hover);
    if (t % 24 >= 2 && t % 24 <= 8) S.spark(p1[0], p1[1], t % 24 === 5 ? 2 : 1, hx("#ffb5cb"));
    if ((t + 12) % 24 >= 2 && (t + 12) % 24 <= 8) S.spark(p2[0], p2[1], (t + 12) % 24 === 5 ? 2 : 1, hx("#a8e6ff"));
    if (pulse > 0.65) S.spark(p3[0], p3[1], pulse > 0.88 ? 2 : 1, hx("#fff299"));

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return relic_socket_slot_ui_iso;
}
]);
