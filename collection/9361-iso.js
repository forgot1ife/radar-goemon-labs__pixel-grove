window.pixelBatch("9361-iso",[
function(){
const sport_golf_ball_tee_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [52, 22, 58], L = [255, 250, 238];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLOW = hx("#ffdf5a");
  const ballMain = [hx("#7880a4"), hx("#a9b0cd"), hx("#e3e8f4"), hx("#f7f9ff"), hx("#ffffff")];
  const ballDimple = [hx("#545c82"), hx("#7780a4"), hx("#b0b9d6"), hx("#cbd3ea"), hx("#e6ecfa")];
  const teeRed = ramp("#e03c3b", 0.55);
  const teeRim = ramp("#ff6b5b", 0.48);

  const OX = 40, OY = 38, K = 1.04;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot) {
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]),
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]),
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addCone(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addBall(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  // Golf ball dimple test in ball-local normal space (fast latitude rings)
  const rings = [
    [0.96, 1, 0],
    [0.76, 6, 0.2],
    [0.48, 10, 0.5],
    [0.16, 12, 0.1],
    [-0.18, 12, 0.36],
    [-0.50, 10, 0.05],
    [-0.78, 6, 0.4],
    [-0.96, 1, 0]
  ];
  function dimpleAt(nx, ny, nz) {
    const phi = Math.atan2(ny, nx);
    for (let i = 0; i < rings.length; i++) {
      const [sz, count, off] = rings[i];
      if (Math.abs(nz - sz) > 0.13) continue;
      if (count === 1) {
        if (Math.hypot(nx, ny) < 0.12) return true;
        continue;
      }
      const step = Math.PI * 2 / count;
      const rel = ((phi - off) % step + step) % step;
      const dphi = Math.min(rel, step - rel) * Math.sqrt(Math.max(0.05, 1 - sz * sz));
      if (dphi * dphi + (nz - sz) * (nz - sz) < 0.0105) return true;
    }
    return false;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const teeTilt = Rx(Math.sin(ph) * 0.045);

    // Classic red wooden golf tee (revolved profile with cup lip, waist, tapered tip)
    rot(teeTilt, [0, 0, -28]);
    grp(() => {
      addCone(0, 0, -29, -23, 0.6, 2.0, teeRed);
      addCone(0, 0, -23, -10, 2.0, 3.0, teeRed);
      addCone(0, 0, -10, -5.5, 3.0, 5.2, teeRed);
      addCone(0, 0, -5.5, -1.8, 5.2, 9.6, teeRed, (x, y, z) => z > -2.8 ? teeRim : teeRed);
      addCone(0, 0, -1.8, -0.2, 9.6, 10.4, teeRim);
    }, true);
    end();

    // Crisp white golf ball resting snugly in the tee cup with gentle rock
    const wobble = mul(Rx(Math.sin(ph) * 0.09), Ry(Math.cos(ph) * 0.08));
    const ballM = mul(wobble, Rz(Math.sin(ph) * 0.25));
    rot(ballM, [0, 0, -2.5]);
    const bcZ = 12.2;
    addBall(0, 0, bcZ, 15.2, 15.2, 15.2, ballMain, (x, y, z) => {
      const dx = x, dy = y, dz = z - bcZ, inv = 1 / 15.2;
      return dimpleAt(dx * inv, dy * inv, dz * inv) ? ballDimple : ballMain;
    });

    // Subtle crisp glossy highlight glint moving across the ball crown
    const gx = -5.5 + Math.sin(ph) * 2.5, gy = 7.5 + Math.cos(ph) * 1.4, gz = bcZ + 11.2;
    const gpos = scr(gx, gy, gz);
    end();

    // Two twinkling white sparkle stars
    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][(t + 4) % 16] || 0;
    const s2 = [0, 1, 2, 3, 2, 1, 0, 0][(t + 12) % 16] || 0;
    if (s1 > 0) { const p = scr(-14, 10, bcZ + 10); sparks.push([p[0] - 4, p[1] - 4, s1, GLOW]); }
    if (s2 > 0) { const p = scr(12, -10, bcZ + 12); sparks.push([p[0] + 4, p[1] - 2, s2, WHITE]); }
    sparks.push([gpos[0], gpos[1], 1, WHITE, true]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
      if (q[4]) {
        put(q[0], q[1], WHITE); put(q[0] + 1, q[1], WHITE);
        put(q[0], q[1] + 1, WHITE); put(q[0] + 1, q[1] + 1, WHITE);
        continue;
      }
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
return sport_golf_ball_tee_iso;
},
function(){
const sport_bowling_strike_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 24, 62], L = [255, 252, 242];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.3), mix(b, L, 0.7)].map(pack);
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe985");
  const pinWhite = [hx("#787ea4"), hx("#aeb5d2"), hx("#e8ecf7"), hx("#f9fbff"), hx("#ffffff")];
  const pinRed = ramp("#df3238", 0.52);

  const OX = 40, OY = 56, K = 0.96;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot) {
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]),
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]),
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addCone(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addBall(cx, cy, cz, r, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [r, r, r], r, mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function pin(cx, cy, ph, t) {
    const tilt = mul(Rx(Math.sin(ph) * 0.085), Ry(Math.cos(ph * 2) * 0.04));
    const sheenZ = 4 + ((t + Math.floor(ph * 4)) % 24) * 1.4;
    const stripe = (x, y, z) => {
      if ((z > 24.0 && z < 26.8) || (z > 29.0 && z < 31.6)) return pinRed;
      if (Math.abs(z - sheenZ) < 1.3 && y > x * 0.3) return [pinWhite[2], pinWhite[3], pinWhite[4], pinWhite[4], pinWhite[4]];
      return pinWhite;
    };
    rot(tilt, [cx, cy, 0]);
    grp(() => {
      addCone(cx, cy, 0, 5.5, 4.8, 7.6, pinWhite, stripe);
      addCone(cx, cy, 5.5, 13.5, 7.6, 8.2, pinWhite, stripe);
      addCone(cx, cy, 13.5, 21.5, 8.2, 5.4, pinWhite, stripe);
      addCone(cx, cy, 21.5, 26.5, 5.4, 3.8, pinWhite, stripe);
      addCone(cx, cy, 26.5, 33.5, 3.8, 4.4, pinWhite, stripe);
      addBall(cx, cy, 36.2, 5.1, pinWhite, stripe);
    }, true);
    end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const base = t / N * Math.PI * 2;
    // Triangle formation of three glossy bowling pins in true 2:1 isometric depth
    pin(-11.0, -11.0, base + 0.0, t);
    pin(-10.5, 8.5, base + Math.PI * 2 / 3, t);
    pin(8.5, -10.5, base + Math.PI * 4 / 3, t);

    const p1 = [0, 1, 2, 3, 2, 1, 0][(t + 3) % 24] || 0;
    const p2 = [0, 1, 2, 3, 2, 1, 0][(t + 15) % 24] || 0;
    if (p1 > 0) { const s = scr(8.5, -10.5, 42); sparks.push([s[0] + 5, s[1] - 2, p1, GOLD]); }
    if (p2 > 0) { const s = scr(-10.5, 8.5, 42); sparks.push([s[0] - 6, s[1] - 1, p2, WHITE]); }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
return sport_bowling_strike_iso;
},
function(){
const sport_boxing_gloves_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 16, 46], L = [255, 240, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe66b");
  const leather = ramp("#d92b32", 0.56);
  const leatherHi = ramp("#ff5a4d", 0.45);
  const leatherDk = ramp("#9a1b28", 0.55);
  const lace = ramp("#ead4b5", 0.44);
  const cuffTrim = ramp("#f7f0e6", 0.42);

  const OX = 40, OY = 41, K = 0.88;
  const LX = -0.30, LY = 0.55, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot, move) {
    const v = move || [0, 0, 0];
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]) + v[0],
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]) + v[1],
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function addCone(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function glove(side, swing, sway, pivot) {
    // side = -1 (left-back), +1 (right-front)
    const dir = side;
    const M = mul(Rz(dir * 0.24 + sway), Rx(swing * dir * 0.45));
    const tilt = mul(Ry(swing * 0.58 * dir), M);
    const ox = -dir * 7.6, oy = dir * 7.6;
    rot(tilt, pivot, [ox, oy, 0]);
    const bodyPat = (x, y, z) => {
      if (z < -17.5 && Math.abs(x) < 3.2 && y > 0) return cuffTrim;
      if (z < -11 && z > -15) return leatherDk;
      if (z > -2 && x < -1.5 && y > 2) return leatherHi;
      return leather;
    };
    grp(() => {
      // Wrist cuff
      addCone(0, 0, 0, 10.5, 6.2, 7.2, leather, (x, y, z) => z < 2.2 ? cuffTrim : (Math.abs(x - y) < 2.2 && z < 8.5 ? lace : leather));
      // Padded main fist hanging downward
      addEll(0, 1.5, -6.5, 9.8, 10.4, 11.4, leather, bodyPat);
      addEll(dir * 1.4, 5.2, -13.0, 9.0, 7.6, 8.2, leather, bodyPat);
      // Tucked inner thumb lobe facing partner glove
      addEll(-dir * 7.8, 4.2, -8.5, 4.6, 4.8, 6.6, leatherHi);
      // Soft glossy highlight knuckle cushion
      addEll(0.0, 6.8, -4.5, 5.2, 4.2, 5.6, leatherHi);
    }, true);
    const cuffAttach = world(0, 0, 10.0);
    end();
    return cuffAttach;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const raw = Math.abs(Math.sin(ph));
    const swing = 0.03 + 0.16 * raw;
    const sway = Math.sin(ph) * 0.09;
    const knock = raw < 0.14;

    const aL = glove(-1, swing, sway, [0, 0, 12]);
    const aR = glove(1, swing, sway, [0, 0, 12]);

    // Cream braided lace loop holding the pair together from top knot
    const knot = [0, 0, 26];
    const loopPts = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * 2 * i / 16;
      loopPts.push([Math.cos(a) * 6.5, -Math.cos(a) * 6.5, 29.0 + Math.sin(a) * 6.2]);
    }
    grp(() => {
      chain(loopPts, 1.65, lace);
      addEll(knot[0], knot[1], knot[2] - 2.2, 2.8, 2.8, 2.2, lace);
      // Connecting cords down to each cuff
      chain([knot, [(aL[0] + knot[0]) * 0.5 - 1.5, (aL[1] + knot[1]) * 0.5 + 1.5, 19.5], aL], 1.5, lace);
      chain([knot, [(aR[0] + knot[0]) * 0.5 + 1.5, (aR[1] + knot[1]) * 0.5 - 1.5, 19.5], aR], 1.5, lace);
      // Dangling bow tie tips
      chain([[0, 0, 23], [-5.2, 4.0, 18.5]], 1.25, lace);
      chain([[0, 0, 23], [5.2, -4.0, 18.5]], 1.25, lace);
    }, true);

    if (knock) {
      const p = scr(0, 0, -10);
      sparks.push([p[0], p[1] - 2, 3, SPARK]);
      sparks.push([p[0], p[1] + 9, 2, WHITE]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
return sport_boxing_gloves_iso;
},
function(){
const sport_kickboard_swim_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [28, 36, 86], L = [245, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.68)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), DROP = hx("#baf4ff");
  const foam = ramp("#3ea7f5", 0.48);
  const foamEdge = ramp("#72d0ff", 0.44);
  const stripeW = ramp("#f0fbff", 0.34);
  const waveDeep = ramp("#1159c4", 0.56);
  const waveTop = ramp("#2996f5", 0.44);
  const froth = ramp("#dff8ff", 0.34);

  const OX = 41, OY = 42, K = 0.96;
  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot, move) {
    const v = move || [0, 0, 0];
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]) + v[0],
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]) + v[1],
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function polyPlanesY(pts, y0, y1) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      const a = ez, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, 0, b, d]);
    }
    out.push([0, 1, 0, y1], [0, -1, 0, -y0]);
    return out;
  }
  function addPrismY(y0, y1, pts, mat, pat) {
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    prims.push({ k: 0, pl: polyPlanesY(pts, y0, y1).flat(), c, r, mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(c[0], c[1], c[2]) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  // Rounded kickboard outline in local xz (ccw looking down +y)
  const boardPts = [
    [-16.5, -16], [16.5, -16], [17.8, -10], [16.8, 12],
    [13.5, 20.5], [7.5, 24.5], [-7.5, 24.5], [-13.5, 20.5],
    [-16.8, 12], [-17.8, -10]
  ];
  const boardHole = (x, y, z) => {
    // True carved grip hole slot near top of kickboard
    const hx0 = x / 6.2, hz0 = (z - 15.0) / 2.6;
    if (Math.abs(hx0) < 0.72 && Math.abs(hz0) < 0.78) return null;
    if (y > 2.4 && Math.abs(hx0) < 1.0 && Math.abs(hz0) < 1.0) return foamEdge;
    if (y < 2.4 && y > -2.4) return foamEdge;
    // Wavy white stripes across the front face
    const w1 = Math.sin(x * 0.23) * 2.2;
    if (Math.abs(z - (5.5 + w1)) < 2.1 || Math.abs(z - (-2.5 + w1)) < 2.0) return stripeW;
    return foam;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bobZ = Math.sin(ph) * 2.2;
    const pitch = Rx(-0.18 + Math.sin(ph + 0.6) * 0.08);
    const roll = Ry(Math.cos(ph) * 0.06);

    // Kickboard tilted upright in isometric space
    rot(mul(Rz(-0.22), mul(pitch, roll)), [0, 0, -4], [0, -1, bobZ]);
    addPrismY(-3.6, 3.6, boardPts, foam, boardHole);
    end();

    // Sculpted 3D blue swimming pool waves cradling the bottom
    grp(() => {
      for (let i = 0; i < 11; i++) {
        const u = (i / 10) * 2 - 1;
        const wx = u * 21.0;
        const wy = 4.5 + Math.sin(u * 2.2) * 2.0;
        const wz = -13.5 + Math.sin(u * Math.PI * 2.1 - ph) * 3.0;
        const crest = (x, y, z) => z > wz + 3.0 ? froth : (z > wz + 0.5 ? waveTop : waveDeep);
        addEll(wx, wy, wz, 5.2, 6.2, 4.6, waveDeep, crest);
      }
      // Back splash wave crest on the right-rear edge
      for (let i = 0; i < 8; i++) {
        const u = (i / 7) * 2 - 1;
        const wx = u * 18.0;
        const wy = -6.0;
        const wz = -10.0 + Math.cos(u * Math.PI * 1.8 - ph) * 2.4;
        addEll(wx, wy, wz, 4.8, 4.2, 4.2, waveTop, (x, y, z) => z > wz + 2.8 ? froth : waveTop);
      }
    }, true);

    // Flying sparkling water droplets arcing off wave crests
    const d1 = ((t / N) * 2) % 1;
    const d2 = ((t / N) * 2 + 0.5) % 1;
    const p1 = scr(-22 + d1 * 4, 2, -6 + Math.sin(d1 * Math.PI) * 14);
    const p2 = scr(20 - d2 * 5, 4, -4 + Math.sin(d2 * Math.PI) * 15);
    const s1 = [0, 1, 2, 3, 2, 1, 0][(t + 2) % 16] || 0;
    const s2 = [0, 1, 2, 3, 2, 1, 0][(t + 10) % 16] || 0;
    sparks.push([p1[0], p1[1], 1, DROP, true]);
    sparks.push([p2[0], p2[1], 1, DROP, true]);
    if (s1 > 0) sparks.push([p1[0] - 2, p1[1] - 4, s1, WHITE]);
    if (s2 > 0) sparks.push([p2[0] + 2, p2[1] - 3, s2, DROP]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
      if (q[4]) {
        const x = q[0], y = q[1];
        put(x, y, WHITE); put(x + 1, y, DROP); put(x, y + 1, DROP); put(x + 1, y + 1, waveTop[2]);
        put(x, y - 1, OUT); put(x - 1, y, OUT); put(x + 2, y, OUT); put(x, y + 2, OUT);
        continue;
      }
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
return sport_kickboard_swim_iso;
},
function(){
const sport_skate_board_blue_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 22, 62], L = [255, 252, 238];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffdf5a");
  const deckBlue = ramp("#1d7ae5", 0.52);
  const deckStripe = ramp("#6bc6ff", 0.42);
  const deckWood = ramp("#d9a468", 0.48);
  const truckMetal = ramp("#95a2b8", 0.52);
  const wheelY = ramp("#ffca28", 0.46);
  const wheelDark = ramp("#c77810", 0.46);
  const hubC = ramp("#4f5870", 0.46);

  const OX = 40, OY = 40, K = 0.89;
  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], sparks = [], streaks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addBox(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function addCylZ(cx, cy, z0, z1, r, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r], r: Math.hypot(r, (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addCylY(cx, y0, y1, cz, r, mat, pat) {
    prims.push({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, (y0 + y1) / 2, cz) });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const q = p.q, ux = ox - q[0], uz = oz - q[3], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[1] - oy) / dy, yb = (q[2] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        hs = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, z = uz + hs * dz, l = Math.hypot(x, z) || 1;
        hnx = x / l; hny = 0; hnz = z / l;
      }
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; streaks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bounce = Math.sin(ph) * 2.2 + Math.abs(Math.sin(ph)) * 1.8;
    const pitch = Math.sin(ph) * 0.085;
    const spin = ph * 2;
    const deckM = mul(Rz(-0.14), Ry(pitch));
    const T = [0, 0, bounce + 2.5];

    const deckPat = (x, y, z) => {
      if (z > 0.35) return Math.abs(y) < 1.8 ? deckStripe : deckBlue;
      return deckWood;
    };

    // Main vibrant blue deck + smoothly joined curved rounded nose and tail kicktails
    grp(() => {
      rot(deckM, T);
      addBox(0, 0, 0, 15.5, 8.2, 1.45, deckBlue, deckPat);

      for (const sgn of [-1, 1]) {
        const localAng = -sgn * 0.32;
        const km = mul(deckM, Ry(localAng));
        const anchor = [sgn * 14.5, 0, 0];
        const wa = [
          deckM[0] * anchor[0] + T[0],
          deckM[3] * anchor[0] + T[1],
          deckM[6] * anchor[0] + T[2]
        ];
        rot(km, wa);
        addBox(sgn * 3.8, 0, 0, 4.4, 8.0, 1.4, deckBlue, deckPat);
        addCylZ(sgn * 7.5, 0, -1.4, 1.4, 8.0, deckBlue, deckPat);
      }
    }, true);

    // Metallic silver trucks + 4 spinning yellow urethane wheels
    rot(deckM, T);
    for (const ax of [-12.0, 12.0]) {
      grp(() => {
        addBox(ax, 0, -2.5, 2.4, 3.6, 1.5, truckMetal);
        addBox(ax, 0, -5.2, 1.4, 9.6, 1.35, truckMetal);
      }, true);
      for (const side of [-1, 1]) {
        const y0 = side > 0 ? 7.6 : -12.0, y1 = side > 0 ? 12.0 : -7.6;
        addCylY(ax, y0, y1, -6.6, 4.7, wheelY, (x, y, z) => {
          const rx = x - ax, rz = z + 6.6, d = Math.hypot(rx, rz);
          const ang = Math.atan2(rz, rx) + spin;
          if (Math.abs(y - (side > 0 ? y1 : y0)) < 0.35) {
            if (d < 1.5) return hubC;
            if (Math.sin(ang * 4) > 0.35 && d > 2.2) return wheelDark;
            return wheelY;
          }
          return Math.sin(ang * 6) > 0.6 ? wheelDark : wheelY;
        });
      }
    }
    end();

    for (let j = 0; j < 2; j++) {
      const u = ((t / N) * 2 + j * 0.5) % 1;
      const sx = Math.round(13 - u * 7), sy = Math.round(47 + j * 6 - u * 2);
      streaks.push([sx, sy, Math.round(6 - u * 3)]);
    }
    const s1 = [0, 1, 2, 3, 2, 1, 0][(t + 4) % 16] || 0;
    if (s1 > 0) { const p = scr(22, -6, 12); sparks.push([p[0] + 1, p[1] - 4, s1, GOLD]); }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    for (const st of streaks) {
      for (let k = 0; k < st[2]; k++) {
        if (!buf[st[1] * size + st[0] + k]) put(st[0] + k, st[1], k < 2 ? deckStripe[3] : WHITE);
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
return sport_skate_board_blue_iso;
},
function(){
const sport_whistle_silver_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 26, 56], L = [255, 252, 245];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.72)].map(pack);
  }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), WAVE = hx("#bceeff");
  const silver = [hx("#4e5676"), hx("#7b88a8"), hx("#b8c4d9"), hx("#e3eaf5"), hx("#ffffff")];
  const cavity = [hx("#20182b"), hx("#281e36"), hx("#362b4a"), hx("#403558"), hx("#4e4268")];
  const brass = ramp("#f0ba3e", 0.50);
  const strapRed = ramp("#d92c34", 0.54);
  const strapHi = ramp("#ff5a54", 0.46);

  const OX = 36, OY = 38, K = 1.00;
  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.89 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], waves = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addBox(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function addCylY(cx, y0, y1, cz, r, mat, pat) {
    prims.push({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, (y0 + y1) / 2, cz) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat, pat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uz = oz - q[3], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[1] - oy) / dy, yb = (q[2] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        hs = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, z = uz + hs * dz, l = Math.hypot(x, z) || 1;
        hnx = x / l; hny = 0; hnz = z / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; waves = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const tilt = Math.sin(ph * 2) * 0.08;
    const wM = mul(Rz(-0.14), Ry(-0.12 + tilt));
    const T = [-2, 0, 11 + Math.sin(ph * 2) * 1.4];

    rot(wM, T);
    grp(() => {
      // Main rounded silver pea-whistle chamber
      addCylY(-3.5, -7.2, 7.2, 0, 11.4, silver, (x, y, z) => {
        // Side engraved ring bevel & recessed top-right dark pea hole
        if (x > 2 && z > 6.5 && Math.abs(y) < 4.5) return cavity;
        if (Math.abs(Math.hypot(x + 3.5, z) - 9.2) < 0.9 && Math.abs(y) > 6.8) return [silver[0], silver[0], silver[1], silver[2], silver[3]];
        return silver;
      });
      // Rectangular mouthpiece barrel extending toward upper-right
      addBox(9.2, 0, 5.2, 8.0, 5.6, 4.4, silver, (x, y, z) => {
        if (x > 16.4 && Math.abs(y) < 3.6 && Math.abs(z - 5.2) < 2.1) return cavity;
        if (x > 1.5 && x < 7.0 && z > 8.8 && Math.abs(y) < 4.0) return cavity;
        return silver;
      });
      // Thick lip rim around mouthpiece tip
      addBox(16.0, 0, 5.2, 1.4, 6.2, 5.0, silver, (x, y, z) => x > 16.8 && Math.abs(y) < 4.0 && Math.abs(z - 5.2) < 2.4 ? cavity : silver);
      // Center pea-dot decorative dimple on front cheek
      addEll(-3.5, 7.2, 0, 3.0, 1.4, 3.0, silver);
    }, true);

    // Rear brass split-ring attachment lug
    const lugPts = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * 2 * i / 12;
      lugPts.push([-14.5 + Math.cos(a) * 3.8, 0, -2.5 + Math.sin(a) * 4.4]);
    }
    chain(lugPts, 1.7, brass);
    const ringWorld = world(-17.8, 0, -5.2);
    const tipWorld = scr(18.0, 0, 6.5);
    end();

    // Red braided neck lanyard cord hanging gracefully underneath the whistle
    const sway = Math.sin(ph) * 2.2;
    const strapPts = [];
    for (let i = 0; i <= 22; i++) {
      const a = Math.PI * 2 * i / 22;
      strapPts.push([
        ringWorld[0] + 10.5 + Math.cos(a) * 10.5 + (Math.sin(a) < 0 ? sway : 0),
        ringWorld[1] + 1.5 + Math.cos(a) * 4.0,
        ringWorld[2] - 11.5 + Math.sin(a) * 12.2
      ]);
    }
    chain(strapPts, 2.55, strapRed, (x, y, z) => (Math.floor((x + y + z) * 0.7) & 1) ? strapHi : strapRed);

    // Expanding crisp white sound waves radiating from the whistle mouthpiece/notch
    for (let k = 0; k < 3; k++) {
      const u = ((t / N) * 2 + k / 3) % 1;
      waves.push([tipWorld[0] + 3 + Math.round(u * 13), tipWorld[1] - Math.round(u * 2), 3 + Math.round(u * 8), u < 0.65]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    // Crisp outlined white-aqua sound wave arcs
    for (const [cx, cy, rad, bright] of waves) {
      const steps = rad * 4;
      for (let j = -steps; j <= steps; j++) {
        const a = j / steps * 0.98;
        const x = Math.round(cx + Math.cos(a) * rad * 0.68);
        const y = Math.round(cy + Math.sin(a) * rad);
        if (x < 3 || x > size - 4 || y < 3 || y > size - 4) continue;
        if (!bright && (j & 1)) continue;
        if (!buf[y * size + x]) {
          put(x, y, WHITE);
          if (bright && !buf[y * size + x + 1]) put(x + 1, y, WAVE);
        }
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
return sport_whistle_silver_iso;
},
function(){
const sport_stopwatch_gold_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [56, 26, 44], L = [255, 250, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.70)].map(pack);
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#fff09c");
  const gold = ramp("#efb635", 0.55);
  const goldBright = ramp("#ffe070", 0.44);
  const dialW = [hx("#a3a8c4"), hx("#cfd5ea"), hx("#eff2fa"), hx("#fafcff"), hx("#ffffff")];
  const dialTick = [hx("#281a2e"), hx("#34243c"), hx("#44304c"), hx("#563e60"), hx("#684e72")];
  const dialHand = [hx("#1d1224"), hx("#26182f"), hx("#352240"), hx("#483056"), hx("#5e4270")];
  const btnRed = ramp("#e33238", 0.52);

  const OX = 40, OY = 46, K = 0.98;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.89 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addCylY(cx, y0, y1, cz, r, mat, pat) {
    prims.push({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, (y0 + y1) / 2, cz) });
  }
  function addConeZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uz = oz - q[3], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[1] - oy) / dy, yb = (q[2] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        hs = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, z = uz + hs * dz, l = Math.hypot(x, z) || 1;
        hnx = x / l; hny = 0; hnz = z / l;
      }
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const handA = Math.PI / 2 - ph; // Sweeps smoothly full 360 clockwise
    const hxD = Math.cos(handA), hzD = Math.sin(handA);
    const click = Math.max(0, Math.sin(ph * 2 - 0.3));
    const press = click > 0.85 ? (click - 0.85) * 14.0 : 0;
    const bob = Math.sin(ph * 2) * 1.1;

    const baseM = Rz(-0.34);
    const T = [0, 0, -2 + bob];
    rot(baseM, T);

    const dialPat = (x, y, z) => {
      if (y < 4.5) return gold;
      const r = Math.hypot(x, z);
      if (r > 15.6) return goldBright;
      if (r > 14.3) return gold;
      // Center pin
      if (r < 1.9) return gold;
      // Sweeping main black second hand with red tip
      const proj = x * hxD + z * hzD;
      const perp = Math.abs(x * hzD - z * hxD);
      if (proj > -2.5 && proj < 13.0 && perp < 1.15) return proj > 9.5 ? btnRed : dialHand;
      // Tiny lower sub-dial ring
      const sr = Math.hypot(x, z + 5.8);
      if (sr > 3.0 && sr < 3.9) return dialTick;
      if (sr < 3.0) {
        const sa = -ph * 2 + Math.PI / 2;
        const sp = x * Math.cos(sa) + (z + 5.8) * Math.sin(sa);
        const sq = Math.abs(x * Math.sin(sa) - (z + 5.8) * Math.cos(sa));
        if (sp > -0.5 && sp < 2.6 && sq < 0.7) return dialHand;
      }
      // 12 crisp hour/second tick marks (no numbers/text)
      if (r > 11.4 && r < 14.0) {
        const a = Math.atan2(z, x);
        const s = Math.PI / 6;
        const rem = ((a % s) + s) % s;
        const d = Math.min(rem, s - rem) * r;
        const cardinal = Math.abs(Math.sin(a * 2)) < 0.2;
        if (d < (cardinal ? 1.15 : 0.7)) return dialTick;
      }
      return dialW;
    };

    grp(() => {
      // Thick gleaming golden stopwatch body
      addCylY(0, -5.2, 5.2, 0, 19.2, gold, dialPat);
      addCylY(0, -6.2, -4.2, 0, 17.5, gold);
      // Top winding stem and fluted knob
      addConeZ(0, 0, 18.8, 22.8, 3.6, 3.0, gold);
      addCylY(0, -4.2, 4.2, 24.4, 4.8, goldBright);
      // Top gold bow ring (clearly open above crown)
      const bow = [];
      for (let i = 0; i <= 14; i++) {
        const a = -0.3 + (Math.PI + 0.6) * i / 14;
        bow.push([Math.cos(a) * 8.2, 0, 26.8 + Math.sin(a) * 8.2]);
      }
      chain(bow, 1.35, goldBright);
    }, true);

    // Angled red start/stop pusher button bouncing on click
    const btnM = mul(baseM, Ry(0.76));
    rot(btnM, T);
    grp(() => {
      addConeZ(0, 0, 18.2, 22.0 - press * 0.5, 2.5, 2.5, gold);
      addConeZ(0, 0, 21.8 - press, 25.0 - press, 4.2, 3.8, btnRed);
    }, true);

    rot(baseM, T);
    const s1 = [0, 1, 2, 3, 2, 1, 0][(t + 2) % 16] || 0;
    const s2 = [0, 1, 2, 3, 2, 1, 0][(t + 10) % 16] || 0;
    if (s1 > 0) { const p = scr(-17, 6, 15); sparks.push([p[0] - 2, p[1] - 2, s1, SPARK]); }
    if (s2 > 0) { const p = scr(16, 4, -14); sparks.push([p[0] + 2, p[1] + 2, s2, WHITE]); }
    end();

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
return sport_stopwatch_gold_iso;
},
function(){
const sport_ski_poles_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [42, 22, 54], L = [255, 250, 242];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.72)].map(pack);
  }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE = hx("#c8f0ff");
  const skiRed = ramp("#e0343a", 0.52);
  const skiWhite = [hx("#939cb8"), hx("#c4cce0"), hx("#eef2fa"), hx("#fafcff"), hx("#ffffff")];
  const sheen = [hx("#d8e8ff"), hx("#eaf4ff"), hx("#ffffff"), hx("#ffffff"), hx("#ffffff")];
  const skiSide = ramp("#3b3f58", 0.50);
  const poleMetal = ramp("#a4b4cf", 0.52);
  const gripDark = ramp("#3e415e", 0.54);

  const OX = 40, OY = 41, K = 1.03;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.89 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addBox(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function addCylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const sweep = -28 + (t % 24) * 2.5;
    const base = Rz(-0.22);

    const skiPat = (x, y, z) => {
      if (y < 0.7) return skiSide;
      if (Math.abs(z - sweep) < 2.2) return sheen;
      // Crisp red & white carving chevron stripes
      const v = z + Math.abs(x) * 0.9;
      if (z > 13 || z < -13) return ((Math.floor((v + 40) / 5.5) & 1) ? skiWhite : skiRed);
      return skiRed;
    };

    // Two crossed red-and-white carving skis separated cleanly in depth
    for (const sgn of [-1, 1]) {
      const sm = mul(base, Ry(sgn * 0.34));
      rot(sm, [0, sgn * 3.2, 0]);
      grp(() => {
        addBox(0, 0, 0, 4.1, 1.4, 24.0, skiRed, skiPat);
        addEll(0, 0, 24.5, 4.1, 1.4, 4.4, skiRed, skiPat);
        addBox(0, 0, -24.5, 3.8, 1.35, 1.8, skiSide);
        // Step-in ski binding mounted right at the center waist
        addBox(0, 2.2, 0, 3.1, 2.0, 5.2, gripDark);
        addBox(0, 3.4, 0, 2.3, 1.2, 2.2, skiRed);
      }, true);
    }

    // Two crossed sleek silver ski poles flanking behind the skis
    for (const sgn of [-1, 1]) {
      const pm = mul(base, Ry(sgn * 0.62));
      rot(pm, [0, -4.2 + sgn * 0.6, 0]);
      grp(() => {
        addCylZ(0, 0, -26, -21, 0.5, 1.2, gripDark);
        // Flared round snow basket
        addCylZ(0, 0, -21.5, -19.8, 4.2, 4.2, gripDark);
        addCylZ(0, 0, -20.5, 16.5, 1.15, 1.15, poleMetal);
        // Ergonomic rubber grip handle
        addCylZ(0, 0, 16.5, 25.0, 1.9, 2.1, gripDark);
        addEll(0, 0, 25.2, 2.4, 2.2, 1.8, gripDark);
      }, true);
    }
    end();

    // Animated drifting snow crystals and bright star glints
    const pts = [
      [17, 18, 0], [63, 21, 16], [19, 54, 32], [60, 48, 8], [39, 13, 24]
    ];
    for (const [bx, by, off] of pts) {
      const u = ((t + off) % 48) / 48;
      const r = u < 0.16 ? Math.round(u / 0.16 * 3) : u < 0.34 ? Math.round((0.34 - u) / 0.18 * 3) : 0;
      const y = Math.round(by + Math.sin(u * Math.PI * 2) * 3);
      if (r > 0) sparks.push([bx, y, r, off % 16 === 0 ? WHITE : ICE]);
      else sparks.push([bx, y, 0, WHITE, true]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
      if (q[4]) { if (!buf[q[1] * size + q[0]]) put(q[0], q[1], ICE); continue; }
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
return sport_ski_poles_iso;
},
function(){
const toy_plush_bear_white_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [58, 42, 78], L = [255, 252, 248];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), EYE = hx("#251728"), BLUSH = hx("#ffa6b8");
  const fur = [hx("#9490b3"), hx("#c4c1d9"), hx("#edeaf5"), hx("#f9f8fd"), hx("#ffffff")];
  const muzzle = [hx("#b8b3cf"), hx("#dcd8ea"), hx("#f7f4fc"), hx("#ffffff"), hx("#ffffff")];
  const pawPink = ramp("#ffa6bc", 0.44);
  const bowBlue = ramp("#2eb0ff", 0.48);

  const OX = 40, OY = 45, K = 0.91;
  const LX = -0.30, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], dots = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function rot(M, pivot, move) {
    const v = move || [0, 0, 0];
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]) + v[0],
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]) + v[1],
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }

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
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const breath = Math.sin(ph) * 0.9;
    const waveA = Math.sin(ph) * 0.36;
    const earL = Math.max(0, Math.sin(ph - 0.4)) * 0.22;
    const earR = Math.max(0, Math.sin(ph + 2.5)) * 0.22;
    const faceM = Rz(-0.24); // Bear faces charmingly toward front-left/front

    rot(faceM, [0, 0, 0]);
    // Plump sitting white plush torso + round hind paws
    grp(() => {
      addEll(0, -1, -3, 12.2, 11.4, 12.5, fur);
      addEll(0, 6.2, -5.5, 8.2, 6.0, 8.0, muzzle);
      // Cute fluffy round tail behind
      addEll(0, -11.5, -10, 4.2, 4.2, 4.2, fur);
    }, true);

    // Chunky sitting legs sticking forward showing pink paw pads
    for (const sgn of [-1, 1]) {
      grp(() => {
        addEll(sgn * 10.5, 6.8, -11.5, 6.0, 7.6, 5.8, fur);
        addEll(sgn * 10.8, 12.8, -11.5, 4.1, 2.2, 4.0, pawPink);
      }, true);
    }

    // Left resting arm
    grp(() => {
      addEll(-13.8, 2.5, 0.5, 5.2, 4.8, 7.8, fur);
    }, true);

    // Right raised waving arm
    rot(mul(faceM, Ry(-0.35 + waveA)), [10.0, 1.5, 3.0]);
    grp(() => {
      addEll(15.2, 2.5, 7.2, 5.0, 4.6, 8.2, fur);
      addEll(16.2, 5.6, 12.5, 3.8, 2.6, 3.6, pawPink);
    }, true);

    // Sky-blue satin bow ribbon tied around the bear's neck
    rot(faceM, [0, 0, 0], [0, 0, breath * 0.4]);
    grp(() => {
      addEll(0, 10.4, 6.2, 2.8, 2.4, 2.4, bowBlue);
      addEll(-5.6, 9.8, 6.6, 5.2, 2.4, 3.6, bowBlue);
      addEll(5.6, 9.8, 6.6, 5.2, 2.4, 3.6, bowBlue);
      addEll(-3.2, 10.0, 2.0, 2.0, 1.6, 4.2, bowBlue);
      addEll(3.2, 10.0, 2.0, 2.0, 1.6, 4.2, bowBlue);
    }, true);

    // Fluffy round head bobbing softly
    const headT = [0, 0, breath];
    rot(faceM, [0, 0, 18], headT);
    grp(() => {
      addEll(0, 0, 18.8, 14.5, 13.0, 13.2, fur);
      // Soft cheek puffs
      addEll(-8.5, 5.5, 15.2, 6.0, 5.2, 5.4, fur);
      addEll(8.5, 5.5, 15.2, 6.0, 5.2, 5.4, fur);
      // Plump snout muzzle
      addEll(0, 11.4, 15.2, 5.6, 4.2, 4.4, muzzle);
    }, true);

    // Twitching cute round ears with soft pink inner pads
    rot(mul(faceM, Ry(-earL)), [-10, -1, 27], headT);
    grp(() => {
      addEll(-10.8, -1.5, 29.0, 5.4, 4.4, 5.2, fur);
      addEll(-10.8, 2.0, 28.8, 3.0, 1.8, 3.0, pawPink);
    }, true);
    rot(mul(faceM, Ry(earR)), [10, -1, 27], headT);
    grp(() => {
      addEll(10.8, -1.5, 29.0, 5.4, 4.4, 5.2, fur);
      addEll(10.8, 2.0, 28.8, 3.0, 1.8, 3.0, pawPink);
    }, true);

    // Face features (eyes, shiny catchlights, blush, dark nose) projected in 3D
    rot(faceM, [0, 0, 18], headT);
    const eL = scr(-4.8, 12.2, 19.2), eR = scr(4.8, 12.2, 19.2);
    const nose = scr(0, 15.2, 15.8);
    const bL = scr(-8.6, 11.4, 15.8), bR = scr(8.6, 11.4, 15.8);
    dots.push([eL, EYE, 2], [eR, EYE, 2], [nose, EYE, 2], [bL, BLUSH, 1], [bR, BLUSH, 1]);
    end();

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    // Crisp cute facial stamps
    for (let idx = 0; idx < dots.length; idx++) {
      const [pt, c, kind] = dots[idx];
      const [cx, cy] = pt;
      if (kind === 2) {
        if (idx < 2) {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (Math.abs(dx) + Math.abs(dy) < 2) put(cx + dx, cy + dy, c);
          }
          put(cx, cy - 1, c); put(cx - 1, cy, c); put(cx, cy, c); put(cx + 1, cy, c);
          put(cx - 1, cy + 1, c); put(cx, cy + 1, c); put(cx + 1, cy + 1, c);
          put(cx - 1, cy - 1, WHITE);
        } else {
          put(cx - 1, cy, c); put(cx, cy, c); put(cx + 1, cy, c); put(cx, cy + 1, c);
        }
      } else {
        put(cx - 1, cy, c); put(cx, cy, c); put(cx + 1, cy, c);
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
return toy_plush_bear_white_iso;
},
function(){
const toy_rubik_cube_mini_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 22, 56], L = [255, 252, 244];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe77a");
  const body = [hx("#231c30"), hx("#2e2640"), hx("#3d3554"), hx("#4e466a"), hx("#5f567d")];
  const STICK = [
    ramp("#eb3842", 0.50), // 0 red
    ramp("#2578f2", 0.50), // 1 blue
    ramp("#ffd233", 0.45), // 2 yellow
    ramp("#24b856", 0.50), // 3 green
    ramp("#f6f8ff", 0.36), // 4 white
    ramp("#ff7e21", 0.48)  // 5 orange
  ];

  // Classic scrambled sticker patterns per face [row][col]
  const F_TOP = [[4, 2, 1], [5, 2, 4], [2, 0, 3]];
  const F_YP = [[0, 1, 4], [3, 0, 2], [1, 5, 0]]; // +y left-front face
  const F_XP = [[2, 5, 3], [1, 3, 4], [0, 2, 5]]; // +x right-front face
  const F_YN = [[3, 0, 5], [4, 1, 2], [2, 3, 1]]; // -y back-right face
  const F_XN = [[5, 4, 0], [0, 5, 1], [3, 4, 2]]; // -x back-left face

  const H = 16.5, G = H * 2 / 3;
  const OX = 40, OY = 41, K = 0.96;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function addBox(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: [cx, cy, cz] });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function cellIdx(v) { return Math.max(0, Math.min(2, Math.floor((v + H) / G))); }
  function cellPad(v) {
    const u = ((v + H) % G + G) % G;
    return u > 1.35 && u < G - 1.35;
  }
  function stickerPat(x, y, z, nx, ny, nz, sh) {
    const row = 2 - cellIdx(z);
    if (nz > 0.5) {
      if (!cellPad(x) || !cellPad(y)) return body;
      const s = STICK[F_TOP[cellIdx(y)][cellIdx(x)]];
      if (Math.abs((x + y) - sh) < 2.6) return [s[3], s[3], s[4], s[4], s[4]];
      return s;
    }
    if (!cellPad(z)) return body;
    if (ny > 0.5) { return cellPad(x) ? STICK[F_YP[row][cellIdx(x)]] : body; }
    if (nx > 0.5) { return cellPad(y) ? STICK[F_XP[row][2 - cellIdx(y)]] : body; }
    if (ny < -0.5) { return cellPad(x) ? STICK[F_YN[row][2 - cellIdx(x)]] : body; }
    if (nx < -0.5) { return cellPad(y) ? STICK[F_XN[row][cellIdx(y)]] : body; }
    return body;
  }

  function ease(u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = true;
    // 4 snappy 90-degree rotations around vertical Z-axis over 48 frames (exact 360 loop)
    const seg = Math.floor(t / 12);
    const localT = t % 12;
    const stepFrac = localT < 2 ? 0 : localT > 10 ? 1 : ease((localT - 2) / 8);
    const topAng = (seg + stepFrac) * Math.PI * 0.5;
    const sh = -32 + (t % 24) * 2.8;
    const bob = Math.sin(t / N * Math.PI * 4) * 1.1;

    // Lower two fixed 3x3 layers
    rot(null, [0, 0, bob]);
    addBox(0, 0, -H / 3 + bob, H, H, H * 2 / 3, body, (x, y, z, nx, ny, nz) => stickerPat(x, y, z - bob, nx, ny, nz, sh));

    // Rotating top 3x3 layer
    rot(Rz(topAng), [0, 0, bob]);
    addBox(0, 0, H * 2 / 3, H, H, H / 3, body, (x, y, z, nx, ny, nz) => stickerPat(x, y, z, nx, ny, nz, sh));
    end();

    const s1 = [0, 1, 2, 3, 2, 1, 0][(t + 1) % 12] || 0;
    if (s1 > 0) sparks.push([60, 18, s1, SPARK]);
    const s2 = [0, 1, 2, 3, 2, 1, 0][(t + 7) % 12] || 0;
    if (s2 > 0) sparks.push([18, 22, s2, WHITE]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.26 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.85;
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
          const r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
          dep[i] = dv; oid[i] = p.id; hard[i] = 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.6) { c = lin[j]; break; }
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
return toy_rubik_cube_mini_iso;
}
]);
