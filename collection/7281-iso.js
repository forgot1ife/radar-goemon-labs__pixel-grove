window.pixelBatch("7281-iso",[
function(){
const dried_indigo_seed_pod_iso = (() => {
  // 藍の種が詰まった乾いた小房束　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 66;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 18, 44], L = [255, 240, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SEED_HI = hx("#d4b8e8");

  const stem = ramp("#a88254", 0.52);
  const stemDk = ramp("#7a5832", 0.55);
  const twine = ramp("#c9a66b", 0.46);
  const indigo = ramp("#6d3f6a", 0.54);
  const indigoDk = ramp("#4a2548", 0.58);
  const indigoLt = ramp("#9a608d", 0.44);
  const russet = ramp("#8b5346", 0.52);
  const seed = ramp("#271d2c", 0.55);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; },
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
    if (p.k === 1) {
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

  function spikePat(cx, cy) {
    return (x, y, z) => {
      const a = Math.atan2(y - cy, x - cx);
      const bump = Math.sin(z * 1.45 + a * 2.0) + Math.cos(a * 3.0 - z * 0.85);
      if (bump > 1.25) return seed;
      if (bump > 0.65) return russet;
      if (bump > -0.25) return indigoLt;
      if (bump > -1.0) return indigo;
      return indigoDk;
    };
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.085;

    // Static flared bundle of dried tan stems resting cleanly on the ground
    S.grp(() => {
      S.cyl(0, 0, 1.5, 19.5, 9.8, 5.2, stem, (x, y, z, nz) => {
        if (nz > 0.6) return stemDk;
        const a = Math.atan2(y, x);
        return Math.sin(a * 7 + z * 0.1) > 0.45 ? stemDk : stem;
      });
    }, true);

    // Hemp twine collar & front bow knot binding the sheaf waist
    S.grp(() => {
      S.cyl(0, 0, 18.2, 23.0, 5.8, 6.4, twine, (x, y, z) => {
        return Math.abs(Math.sin(z * 2.4)) > 0.72 ? stemDk : twine;
      });
      S.ell(-2.5, 6.6, 20.6, 2.2, 1.6, 1.5, twine);
      S.ell(2.5, 6.6, 20.6, 2.2, 1.6, 1.5, twine);
    }, true);

    // Upper swaying sheaf of 5 lush dried indigo seed spikes
    const spikes = [
      { ax: -0.34, ay: 0.28, r: 5.0, h: 30, dx: -11.0, dy: 9.0, dz: 34, seedAt: 4 },
      { ax: -0.14, ay: -0.20, r: 5.2, h: 32, dx: -4.5, dy: -6.5, dz: 38, seedAt: 16 },
      { ax: 0.02, ay: 0.02, r: 5.5, h: 34, dx: 0.0, dy: 0.0, dz: 41, seedAt: 24 },
      { ax: 0.28, ay: 0.16, r: 5.0, h: 31, dx: 9.2, dy: 5.0, dz: 36, seedAt: 34 },
      { ax: 0.20, ay: -0.28, r: 4.8, h: 29, dx: 7.0, dy: -9.5, dz: 35, seedAt: 42 }
    ];

    // Small dry flaring bract leaves tucked under the spikes
    S.rot(mul(Ry(sway), Rx(sway * 0.4)), [0, 0, 20], [0, 0, 0]);
    S.grp(() => {
      S.ell(-9.5, 2.0, 25.5, 5.2, 2.2, 1.8, indigoDk);
      S.ell(9.5, 2.0, 25.5, 5.2, 2.2, 1.8, indigoDk);
    });
    S.end();

    for (let i = 0; i < spikes.length; i++) {
      const sp = spikes[i];
      const locSway = sway + Math.sin(ph + i * 0.8) * 0.035;
      S.rot(mul(Ry(sp.ax + locSway), Rx(sp.ay + locSway * 0.35)), [0, 0, 20], [0, 0, 0]);
      S.grp(() => {
        // Stem neck from tie up into pod
        S.cyl(0, 0, 21.0, 26.5, 2.3, 3.0, stem);
        // Sculpted plump bumpy indigo seed spike
        S.ell(0, 0, 38.0, sp.r, sp.r, 14.2, indigo, spikePat(0, 0));
        // Crown nub
        S.ell(0, 0, 50.5, sp.r * 0.62, sp.r * 0.62, 3.6, indigoLt, spikePat(0, 0));
        // Glossy dark seed peeking out on front face
        S.ball([-1.2, sp.r * 0.88, 39.0 + (i % 3) * 3.5], 1.55, seed);
      }, true);

      // Subtle animated glint on peeking dark obsidian seed
      const k = (t - sp.seedAt + N) % N;
      if (k < 6) {
        const pS = [-1.4, sp.r + 0.8, 39.4 + (i % 3) * 3.5];
        S.glint(pS, k < 3 ? WHITE : SEED_HI);
        if (k === 1 || k === 2) {
          S.glint([-2.2, sp.r + 0.8, 39.4 + (i % 3) * 3.5], SEED_HI);
          S.glint([-0.6, sp.r + 0.8, 39.4 + (i % 3) * 3.5], SEED_HI);
        }
      }
      S.end();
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
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dried_indigo_seed_pod_iso;
},
function(){
const acupressure_hand_roller_iso = (() => {
  // 手のひらをほぐす突起ローラー　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [32, 20, 56], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#b8e6ff");

  const wood = ramp("#c68850", 0.50);
  const woodDk = ramp("#8b562e", 0.54);
  const chrome = ramp("#c8d6e6", 0.48);
  const chromeDk = ramp("#7d8fa8", 0.54);
  const blue = ramp("#3482d6", 0.52);
  const blueLite = ramp("#6db8ff", 0.42);
  const blueDeep = ramp("#205294", 0.58);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; },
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
    // Constant smooth wheel rotation around its axle over 24 frames
    const spin = (t / N) * Math.PI * 2;
    // Diagonal isometric posture: wooden handle bold toward lower-left, spiked wheel upper-right!
    const pose = mul(Rz(-0.55), mul(Ry(0.88), Rx(-0.18)));

    // 1. Turned beechwood handle & metallic chrome yoke
    S.rot(pose, [0, 0, 0], [-4, 4, -2]);
    S.grp(() => {
      // Rounded pommel cap + gently tapered wooden handle along local z (-29..-2)
      S.ball([0, 0, -28.5], 4.6, wood);
      S.cyl(0, 0, -28.0, -3.5, 4.5, 3.5, wood, (x, y, z) => {
        return Math.sin(z * 0.8 + x * 0.6) > 0.65 ? woodDk : wood;
      });
      // Chrome ferrule collar
      S.cyl(0, 0, -3.5, 1.0, 3.7, 2.9, chrome);
      // U-shaped chrome fork arms rising toward roller axle at local z = +15.0
      S.box(0, 0, 2.4, 2.2, 2.2, 2.2, chromeDk);
      S.box(-6.0, 0, 3.4, 5.8, 1.7, 1.7, chrome);
      S.box(6.0, 0, 3.4, 5.8, 1.7, 1.7, chrome);
      S.box(-10.8, 0, 10.2, 1.7, 1.7, 6.2, chrome);
      S.box(10.8, 0, 10.2, 1.7, 1.7, 6.2, chrome);
    }, true);
    S.end();

    // 2. Rotating blue acupressure massage wheel with TRUE 3D protruding rounded nubs!
    const wc = [pose[2] * 15.0 - 4, pose[5] * 15.0 + 4, pose[8] * 15.0 - 2];

    // Transform wheel cylinder cleanly via pose * Ry(pi/2) with origin at wc
    const cylM = mul(pose, Ry(Math.PI / 2));
    S.rot(cylM, [0, 0, 0], wc);
    S.grp(() => {
      // Hub caps & steel axle ends
      S.cyl(0, 0, -12.6, 12.6, 2.7, 2.7, chromeDk);
      // Main rotating grooved blue rubber roller drum
      S.cyl(0, 0, -9.0, 9.0, 10.2, 10.2, blue, (x, y, z, nz) => {
        if (Math.abs(nz) > 0.7) {
          const r = Math.hypot(x, y);
          return r < 4.5 ? chromeDk : (r < 8.0 ? blueDeep : blue);
        }
        const ang = Math.atan2(y, x) + spin;
        const stripe = Math.sin(ang * 8) * Math.cos(z * 0.55);
        if (stripe > 0.48) return blueLite;
        if (stripe < -0.45) return blueDeep;
        return blue;
      });
    }, true);

    // 3 rings × 8 protruding rounded 3D nub studs spinning continuously around axle!
    const rings = [-5.6, 0, 5.6];
    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const az = rings[rIdx];
      const off = rIdx === 1 ? Math.PI / 8 : 0;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + off + spin;
        const nx = Math.cos(a) * 11.2;
        const ny = Math.sin(a) * 11.2;
        S.ball([nx, ny, az], 2.7, (i + rIdx) & 1 ? blueLite : blue);
      }
    }
    S.end();

    // Crisp kinetic shine sparkles flashing as nub rows crest the wheel
    const kt = t % 8;
    if (kt < 4) {
      const pTop = [wc[0] - 8, wc[1] + 2, wc[2] + 13.5];
      S.glint(pTop, kt < 2 ? WHITE : SPARK);
      S.glint([pTop[0] - 1, pTop[1], pTop[2] + 1], SPARK);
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
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return acupressure_hand_roller_iso;
},
function(){
const star_anise_branch_pod_iso = (() => {
  // 八角形の実が成るトウシキミの枝　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 20, 40], L = [255, 246, 212];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.26), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SEED_HI = hx("#ffdfa8");

  const twig = ramp("#6d442b", 0.54);
  const leaf = ramp("#2f8446", 0.52);
  const leafLite = ramp("#5ab458", 0.42);
  const leafDk = ramp("#1e5634", 0.56);
  const pod = ramp("#aa4d24", 0.54);
  const podRim = ramp("#d97b3a", 0.44);
  const podDk = ramp("#6c2a14", 0.58);
  const seed = ramp("#3a1b14", 0.56);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; },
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
    if (p.k === 1) {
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

  function addLeaf(pos, rotM, rx, ry) {
    S.rot(rotM, [0, 0, 0], pos);
    S.grp(() => {
      S.ell(0, 0, 0, rx, ry, 1.5, leaf, (x, y, z) => {
        if (Math.abs(y) < 0.7 && z > 0.3) return leafLite;
        if (y < -ry * 0.45) return leafDk;
        if (Math.abs(x - 1.5) < 3.0 && y > 0.8 && z > 0.7) return leafLite;
        return leaf;
      });
    }, true);
    S.end();
  }

  function addStarPod(pos, rotM, sc, glintSeed) {
    S.rot(rotM, [0, 0, 0], pos);
    S.grp(() => {
      // Central dark calyx core
      S.ell(0, 0, 0, 3.8 * sc, 3.8 * sc, 2.8 * sc, podDk);
      // 8 sculpted boat-shaped radiating carpels with cleft pockets & glossy seeds!
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px0 = ca * 6.5 * sc, py0 = sa * 6.5 * sc;
        S.rot(mul(rotM, Rz(a)), [0, 0, 0], [pos[0] + rotM[0] * px0 + rotM[1] * py0, pos[1] + rotM[3] * px0 + rotM[4] * py0, pos[2] + rotM[6] * px0 + rotM[7] * py0]);
        S.ell(0, 0, 0, 5.2 * sc, 2.7 * sc, 2.8 * sc, pod, (x, y, z) => {
          if (Math.abs(y) < 0.7 * sc && z > 1.1 * sc) return podDk;
          if (Math.abs(y) < 1.3 * sc && z > 0.6 * sc) return podRim;
          return pod;
        });
        if (i % 2 === 0 || sc > 0.85) {
          S.ball([0.4 * sc, 0, 1.5 * sc], 1.5 * sc, seed);
        }
      }
    }, true);
    if (glintSeed) {
      S.rot(rotM, [0, 0, 0], pos);
      S.glint([6.2 * sc, 0, 3.2 * sc], WHITE);
      S.glint([6.9 * sc, 0, 3.2 * sc], SEED_HI);
    }
    S.end();
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.06;
    const baseM = mul(Rz(sway), Rx(0.05));
    // Face-on isometric orientation so BOTH 8-pointed star anise faces & leaves read unmistakably!
    const faceM = mul(baseM, mul(Rz(0.78), Ry(0.72)));

    // Sturdy angled woody twig sweeping behind leaves & connecting both pods cleanly!
    S.rot(mul(faceM, Ry(Math.PI / 2)), [0, 0, 0], [-1, 1, 1]);
    S.grp(() => {
      S.cyl(0, 0, -24, 21, 2.3, 1.5, twig);
    }, true);
    S.end();

    // 3 broad glossy deep-green star-anise leaves attached straight onto the twig
    addLeaf([-11, -3, 12], mul(faceM, Rz(2.4)), 10.8, 5.8);
    addLeaf([7, -9, 13], mul(faceM, Rz(0.65)), 10.2, 5.4);
    addLeaf([2, 12, -10], mul(faceM, Rz(-1.15)), 10.0, 5.4);

    // Hero large 8-pointed star anise pod facing straight toward isometric viewer!
    const g1 = (t >= 8 && t < 16);
    addStarPod([-3.0, 4.5, -2.5], mul(faceM, Rz(0.22)), 1.08, g1);

    // Secondary smaller 8-pointed star anise pod higher right on the same branch
    const g2 = (t >= 30 && t < 38);
    addStarPod([10.5, -2.5, 4.5], mul(faceM, Rz(-0.35)), 0.78, g2);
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
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return star_anise_branch_pod_iso;
},
function(){
const wireless_tally_light_iso = (() => {
  // カメラ上の赤緑タリーランプ機器　12fps・45コマ（アイソメトリック立体）
  const size = 80, N = 45;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 61;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [22, 18, 34], L = [235, 242, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const body = ramp("#3b4254", 0.56);
  const bodyDk = ramp("#242838", 0.58);
  const bezel = ramp("#4a5369", 0.50);
  const metal = ramp("#b4c0d2", 0.48);
  const metalDk = ramp("#6b788e", 0.54);
  const antenna = ramp("#2f3545", 0.56);
  const screw = ramp("#8b98ae", 0.46);

  const RED_CORE = rgb("#ff9c98"), RED_MID = rgb("#ff2c3c"), RED_DK = rgb("#9e1424");
  const GRN_CORE = rgb("#b8ffce"), GRN_MID = rgb("#28e468"), GRN_DK = rgb("#127c3c");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3]; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = oz + s;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;

    // Smooth red -> amber -> green -> red tally cycle (starts on vivid broadcast RED!)
    let gMix = 0;
    if (t < 15) gMix = 0;
    else if (t < 22) gMix = (t - 15) / 7;
    else if (t < 37) gMix = 1;
    else gMix = 1 - (t - 37) / 8;
    const pulse = 0.88 + 0.12 * Math.sin((t / N) * Math.PI * 6);
    const lCore = pack(mix(RED_CORE, GRN_CORE, gMix));
    const lMid = pack(mix(RED_MID, GRN_MID, gMix));
    const lDk = pack(mix(RED_DK, GRN_DK, gMix));
    const lampMat = [lDk, lDk, lMid, lCore, WHITE];
    const pipCol = gMix < 0.5 ? pack(RED_MID) : pack(GRN_MID);

    // 1. Metallic camera hot-shoe base plate & knurled locking thumb-wheel
    S.grp(() => {
      S.box(0, 0, 2.0, 8.6, 8.6, 1.7, metalDk, (x, y, z, nz) => nz > 0.6 ? metal : metalDk);
      S.cyl(0, 0, 3.7, 7.2, 4.2, 4.2, metal);
      S.cyl(0, 0, 7.2, 10.8, 9.0, 9.0, metalDk, (x, y, z, nz) => {
        if (nz > 0.6) return metal;
        const a = Math.atan2(y, x);
        return Math.sin(a * 16) > 0.1 ? metal : metalDk;
      });
      S.cyl(0, 0, 10.8, 14.4, 4.0, 4.4, metal);
    }, true);

    // 2. Main matte dark-slate cube tally housing
    S.grp(() => {
      S.box(0, 0, 27.2, 13.6, 13.0, 12.8, body, (x, y, z, nz) => {
        // Right side (+x) ventilation louver slits & subtle corner screws
        if (x > 13.2 && Math.abs(z - 27.2) < 6.8 && Math.abs(y) < 8.0) {
          if (((Math.floor(z * 0.9)) & 1) === 0) return bodyDk;
        }
        // Subtle bevel corners on top face
        if (nz > 0.6) {
          if (Math.abs(x) > 11.8 || Math.abs(y) > 11.0) return bezel;
          if (Math.abs(x) > 9.8 && Math.abs(y) > 8.8) return screw;
        }
        return body;
      });
    }, true);

    // 3. Stepped front bezel & glowing diffuser tally lens on left-front (+y) face
    S.grp(() => {
      S.box(0, 13.5, 27.2, 11.0, 1.3, 10.0, bezel);
      S.box(0, 14.7, 27.2, 9.1, 0.9, 8.2, lampMat, (x, y, z) => {
        if (Math.abs((x + (z - 27.2)) + 4.5) < 0.95) return [lCore, lCore, WHITE, WHITE, WHITE];
        const d = Math.hypot(x / 9.1, (z - 27.2) / 8.2);
        if (d < 0.34 * pulse) return [WHITE, WHITE, WHITE, WHITE, WHITE];
        if (d < 0.64) return [lMid, lMid, lCore, lCore, WHITE];
        if (d < 0.88) return [lDk, lMid, lMid, lCore, lCore];
        return [lDk, lDk, lDk, lMid, lMid];
      });
    }, true);

    // 4. Tiny glowing top status LED & stubby vertical wireless antenna
    S.grp(() => {
      S.cyl(-5.4, -4.6, 40.0, 42.2, 2.0, 2.0, bezel);
      S.cyl(-5.4, -4.6, 42.2, 49.8, 1.4, 1.1, antenna);
      S.box(6.0, 5.6, 40.6, 1.7, 1.7, 0.85, lampMat);
    }, true);

    // Tiny blinking broadcast signal ticks around the tally cube edge
    const bOn = (t % 15) < 7;
    if (bOn) {
      sparks.push([19, 32, pipCol], [18, 35, pipCol], [19, 38, pipCol]);
      sparks.push([60, 32, pipCol], [61, 35, pipCol], [60, 38, pipCol]);
      sparks.push([46, 13, WHITE], [49, 12, pipCol]);
    }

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
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return wireless_tally_light_iso;
},
function(){
const sand_pendulum_trace_iso = (() => {
  // 砂に模様を描く振り子遊び　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const baseCol = new Uint32Array(len), baseDep = new Float32Array(len);
  const baseOid = new Int16Array(len), baseLin = new Uint32Array(len), baseHard = new Uint8Array(len);
  const OX = 40, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 22, 46], L = [255, 248, 220];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_HI = hx("#fff2a8"), CORD = hx("#32222b");

  const wood = ramp("#9a6234", 0.54);
  const woodDk = ramp("#6b3f20", 0.58);
  const sand = ramp("#efe0be", 0.28);
  const groove = ramp("#c6ab7d", 0.42);
  const brass = ramp("#e8b848", 0.48);

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(p0, p1, r, mat) {
      const n = 26;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
        }
      }, true);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;

  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = oz + s;
    return true;
  }

  function bakeStatic() {
    prims = []; nid = 0; gid = 0; strong = false;
    // Wooden sandbox tray with geometric Lissajous/rosette grooves in pale sand!
    S.tube(0, 0, 0, 7.2, 21.0, 21.5, 2.2, 5.2, wood, (x, y, z, inner, nz) => {
      if (inner && nz > 0.6) {
        const r = Math.hypot(x, y), a = Math.atan2(y, x);
        // Crisp spiral + 4-lobe rosette trace carved into sand bed
        const g1 = Math.abs(r - (9.2 + Math.sin(a * 4) * 4.4));
        const g2 = Math.abs(r - (5.0 + Math.cos(a * 4) * 2.2));
        const g3 = Math.abs(r - 15.2);
        if (g1 < 1.05 || g2 < 0.85 || g3 < 0.75) return groove;
        return sand;
      }
      if (inner) return woodDk;
      return wood;
    });

    // Smooth angled wooden tripod legs framing an open central stage for the swinging cone!
    const apex = [0, 0, 46.5];
    S.chain([-17.8, 9.8, 6.2], apex, 1.85, wood);
    S.chain([-7.5, -18.2, 6.2], apex, 1.85, wood);
    S.chain([17.5, -8.5, 6.2], apex, 1.85, woodDk);
    // Gleaming brass apex collar cap
    S.cyl(0, 0, 44.5, 49.0, 4.4, 3.5, brass);
    S.ell(0, 0, 49.0, 3.0, 3.0, 2.0, brass);

    baseCol.fill(0); baseDep.fill(-1e9); baseOid.fill(0); baseHard.fill(0); baseLin.fill(0);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          baseDep[idx] = dv; baseOid[idx] = p.id; baseHard[idx] = p.s ? 1 : 0;
          baseCol[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          baseLin[idx] = r[0];
        }
      }
    }
  }
  bakeStatic();

  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    const ph = (t / N) * Math.PI * 2 + 2.1;
    // Graceful rosette-like circular orbit for the brass pendulum cup
    const cx0 = Math.cos(ph) * 6.2 + Math.sin(ph * 3) * 1.4;
    const cy0 = Math.sin(ph) * 6.2 - Math.cos(ph * 3) * 1.4;
    const cupZ = 15.2 + (cx0 * cx0 + cy0 * cy0) * 0.025;

    col.set(baseCol); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); lin.set(baseLin);
    buf.fill(0);

    // Dynamic swinging brass conical cup + top rim (bold & unmistakable in center stage!)
    prims = []; nid = 100; gid = 0; strong = true;
    S.grp(() => {
      S.cyl(cx0, cy0, cupZ, cupZ + 12.6, 0.85, 6.2, brass);
      S.cyl(cx0, cy0, cupZ + 12.2, cupZ + 13.8, 6.5, 6.5, brass);
    }, true);

    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = 1;
          col[idx] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = p.mat[0];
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

    // Fine dark suspension cord from apex hub down to brass cone rim
    const aS = scr(0, 0, 44.8), bS = scr(cx0, cy0, cupZ + 12.2);
    const steps = Math.max(Math.abs(bS[0] - aS[0]), Math.abs(bS[1] - aS[1]), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(aS[0] + (bS[0] - aS[0]) * k / steps);
      const y = Math.round(aS[1] + (bS[1] - aS[1]) * k / steps);
      put(x, y, CORD);
    }

    // Fine stream of shimmering sand dropping from tip onto sand bed + groove glints
    const tipS = scr(cx0, cy0, cupZ), bedS = scr(cx0, cy0, 5.4);
    for (let y = tipS[1]; y <= bedS[1]; y++) {
      if ((y + t) % 2 === 0) put(tipS[0], y, GOLD_HI);
    }
    put(bedS[0], bedS[1], WHITE);
    if ((t % 12) < 5) {
      const g1 = scr(9.2 * Math.cos(ph - 0.8), 9.2 * Math.sin(ph - 0.8), 6.0);
      put(g1[0], g1[1], WHITE); put(g1[0] - 1, g1[1], GOLD_HI); put(g1[0] + 1, g1[1], GOLD_HI);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return sand_pendulum_trace_iso;
},
function(){
const forest_log_skidder_iso = (() => {
  // 丸太を運ぶ黄色い林業作業重機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 22, 42], L = [255, 250, 222];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SMOKE = hx("#eef2f8"), SMOKE_SH = hx("#a5b0c2");

  const yellow = ramp("#f0b020", 0.50);
  const yellowLt = ramp("#ffd652", 0.40);
  const chassis = ramp("#3b3e4c", 0.58);
  const steel = ramp("#646b7d", 0.52);
  const glass = ramp("#6ab2de", 0.44);
  const tire = ramp("#2e303c", 0.60);
  const tread = ramp("#4a5064", 0.52);
  const bark = ramp("#7d4e2e", 0.54);
  const barkDk = ramp("#56321b", 0.58);
  const heart = ramp("#e6bf82", 0.34);
  const lamp = [hx("#ffe680"), hx("#ffe680"), hx("#fff4b0"), WHITE, WHITE];

  let prims = [], puffs = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    scr(x, y, z) { const w = world(x, y, z); return [OX + (w[0] - w[1]), OY + (w[0] + w[1]) * 0.5 - w[2]]; }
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

  function drawPuff(cx, cy, r) {
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        if (d2 <= r * r) put(x, y, dx + dy < -r * 0.25 ? WHITE : (dx + dy > r * 0.45 ? SMOKE_SH : SMOKE));
        else if (d2 <= (r + 1) * (r + 1) && !col[y * size + x]) put(x, y, OUT);
      }
    }
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const wheelSpin = (t / 16) * Math.PI * 2;
    const chug = Math.sin(ph * 4) * 0.55;
    const logSway = Math.sin(ph * 2) * 1.1;

    // 4 massive blocky off-road forestry tires (axles along x, front at +y, rear at -y)
    const wheelMat = (x, y, z, nz) => {
      if (Math.abs(nz) > 0.72) {
        const r = Math.hypot(x, y);
        if (r < 2.2) return chassis;
        if (r < 4.5) return yellow;
        return tire;
      }
      const a = Math.atan2(y, x) + wheelSpin;
      return Math.sin(a * 10) > 0.2 ? tread : tire;
    };
    const wPos = [[-9.8, 10.5], [9.8, 10.5], [-9.8, -8.5], [9.8, -8.5]];
    for (const wp of wPos) {
      S.rot(Ry(Math.PI / 2), [0, 0, 0], [wp[0], wp[1], 8.2]);
      S.grp(() => { S.cyl(0, 0, -3.5, 3.5, 8.2, 8.2, tire, wheelMat); }, true);
      S.end();
    }

    // Chassis bed, front engine hood, radiator grille & headlights (gentle engine bounce!)
    S.rot([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], [0, 0, chug]);
    S.grp(() => {
      S.box(0, 1.0, 9.2, 7.6, 15.8, 3.0, chassis);
      // Yellow front engine hood
      S.box(0, 10.6, 16.0, 6.8, 7.2, 4.6, yellow, (x, y, z, nz) => {
        if (y > 17.5 && Math.abs(x) < 4.6 && z > 12.2 && z < 18.8) {
          return (Math.floor(z * 1.4) & 1) ? chassis : steel;
        }
        if (nz > 0.6 && Math.abs(x) < 4.2 && y > 6.5) return yellowLt;
        return yellow;
      });
      // Twin front headlights
      S.box(-4.8, 17.8, 15.6, 1.2, 0.5, 1.2, lamp);
      S.box(4.8, 17.8, 15.6, 1.2, 0.5, 1.2, lamp);

      // Small yellow front dozer blade low at front (+y)
      S.box(0, 19.6, 6.8, 8.8, 1.2, 3.2, yellow, (x, y, z) => z < 5.0 ? steel : yellow);

      // Enclosed forestry rollover cab with reflective cyan glass windows
      S.box(0, -1.5, 22.8, 7.2, 6.2, 7.2, yellow, (x, y, z, nz) => {
        if (nz > 0.6) return yellowLt;
        if (z > 19.2 && z < 27.6) {
          if (y > 4.2 && Math.abs(x) < 5.5) return glass;
          if (Math.abs(x) > 6.8 && Math.abs(y + 1.5) < 4.5) return glass;
        }
        return yellow;
      });
      S.box(0, -1.5, 30.6, 7.8, 6.8, 1.0, chassis);

      // Vertical exhaust stack rising from engine hood
      S.cyl(4.8, 11.5, 20.0, 29.2, 1.1, 1.0, chassis);
    }, true);

    // Rear steel grapple boom reaching back (-y)
    S.grp(() => {
      S.box(0, -11.5, 17.5, 2.2, 5.8, 2.2, chassis);
      S.box(0, -16.8, 14.5, 2.4, 2.0, 4.8, steel);
    }, true);
    S.end();

    // Two heavy bark-brown cut timber logs held by the grapple (swaying gently!)
    const logPat = (x, y, z, nz) => {
      if (Math.abs(nz) > 0.72) {
        const r = Math.hypot(x, y);
        return (Math.floor(r * 1.4) & 1) ? barkDk : heart;
      }
      return Math.sin(z * 0.9 + x * 0.8) > 0.5 ? barkDk : bark;
    };
    const lM = Rx(0.18 + logSway * 0.04);
    S.rot(lM, [0, -17, 10], [-2.5, -19.5, 7.8 + logSway * 0.5]);
    S.grp(() => {
      S.cyl(0, 0, -9.5, 9.5, 3.6, 3.4, bark, logPat);
    }, true);
    S.rot(lM, [0, -17, 10], [3.5, -20.0, 5.2 + logSway * 0.5]);
    S.grp(() => {
      S.cyl(0, 0, -8.5, 8.5, 3.3, 3.1, bark, logPat);
    }, true);
    S.end();

    // Exhaust smoke puffs drifting upward from the hood stack
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      const sx0 = 4.8 - u * 4.5 + Math.sin(u * 6) * 1.0;
      const sy0 = 11.5 - u * 2.5;
      const sz0 = 31.8 + u * 10.5;
      puffs.push([S.scr(sx0, sy0, sz0), 1.4 + Math.sin(u * Math.PI) * 2.0]);
    }
  }

  function render(t) {
    prims = []; puffs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
    for (const pf of puffs) drawPuff(pf[0][0], pf[0][1], pf[1]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return forest_log_skidder_iso;
},
function(){
const snow_depth_measure_pole_iso = (() => {
  // 雪の深さを測る赤白の積雪標柱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const baseCol = new Uint32Array(len), baseDep = new Float32Array(len), baseBuf = new Uint32Array(len);
  const oid = new Int16Array(len), hard = new Uint8Array(len), lin = new Uint32Array(len);
  const buf = new Uint32Array(len);
  const OX = 40, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [36, 30, 56], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), FLAKE_LT = hx("#c8ebff"), FLAKE_OUT = hx("#5d84b0");

  const snow = ramp("#edf6ff", 0.34);
  const snowSh = ramp("#bcd8f2", 0.38);
  const red = ramp("#df303c", 0.50);
  const whiteP = ramp("#f4f8ff", 0.32);
  const tick = ramp("#282c38", 0.5);

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = oz + s;
    return true;
  }

  function bakeStatic() {
    prims = []; nid = 0; gid = 0; strong = false;

    // Plump sculpted 3D snowdrift mound anchoring the pole
    S.grp(() => {
      S.ell(0, 0, 2.0, 17.5, 16.5, 6.2, snow, (x, y, z) => z < 1.2 ? snowSh : snow);
      S.ell(-9.5, 5.5, 1.8, 10.0, 8.8, 4.6, snow);
      S.ell(10.0, -3.5, 1.8, 9.2, 8.2, 4.2, snowSh);
      S.ell(0, 0, 6.8, 9.0, 8.5, 4.2, snow);
    });

    // Tall crisp red-and-white striped snow measurement pole
    S.grp(() => {
      S.box(0, 0, 27.6, 4.4, 4.4, 20.4, whiteP, (x, y, z) => {
        const band = Math.floor((z - 8.0) / 5.2);
        // Dark crisp graduation tick marks along front-left (+y) edge
        if (y > 4.0 && x < -1.0 && Math.abs(((z - 8.0) % 2.6) - 0.35) < 0.45) return tick;
        if (x > 4.0 && y > 1.0 && Math.abs(((z - 8.0) % 5.2) - 0.35) < 0.45) return tick;
        return (band & 1) ? whiteP : red;
      });
    }, true);

    // Side projecting snow gauge pennant marker near upper right (+x)
    S.grp(() => {
      S.box(7.6, 0, 39.2, 3.4, 1.2, 2.5, whiteP, (x, y, z) => {
        if (x > 8.4 && z > 38.2) return red;
        if (Math.abs(z - 39.2) < 0.5 && x < 7.6) return tick;
        return whiteP;
      });
    }, true);

    // Rounded finial red cap topped with a cute puff of fresh snow
    S.grp(() => {
      S.box(0, 0, 48.8, 5.0, 5.0, 1.25, red);
      S.ell(0, 0, 50.8, 4.6, 4.6, 1.85, snow);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          baseDep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          baseCol[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function flake(x, y, big) {
    const xi = Math.round(x), yi = Math.round(y);
    if (big) {
      put(xi, yi - 1, FLAKE_LT); put(xi, yi + 1, FLAKE_LT);
      put(xi - 1, yi, FLAKE_LT); put(xi + 1, yi, FLAKE_LT);
      put(xi, yi, WHITE);
    } else {
      if (xi >= 2 && yi >= 2 && xi < size - 2 && yi < size - 2 && !baseCol[yi * size + xi]) {
        put(xi + 1, yi, FLAKE_OUT);
      }
      put(xi, yi, WHITE);
    }
  }

  const flakes = [
    [22, 16, 0.0, true], [57, 18, 0.25, false], [26, 28, 0.5, false],
    [54, 31, 0.72, true], [22, 42, 0.14, false], [56, 43, 0.38, false],
    [28, 20, 0.85, false], [52, 24, 0.60, false]
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    buf.set(baseBuf);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const u = ((t / N) + f[2]) % 1;
      const fx = f[0] + Math.sin(u * Math.PI * 2 + i) * 2.5;
      const fy = 15 + ((f[1] - 15 + u * 40) % 40);
      flake(fx, fy, f[3]);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snow_depth_measure_pole_iso;
},
function(){
const paper_fastener_brads_iso = (() => {
  // 割りピンが詰まった小さな丸缶　12fps・27コマ（アイソメトリック立体）
  const size = 80, N = 27;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 22, 46], L = [255, 250, 226];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLINT = hx("#fff4aa");

  const tin = ramp("#b4c4d8", 0.50);
  const tinDk = ramp("#667690", 0.56);
  const tinIn = ramp("#3b302a", 0.60);
  const glassHi = [hx("#dff2ff"), hx("#dff2ff"), hx("#eef8ff"), WHITE, WHITE];
  const brass = ramp("#e8b638", 0.48);
  const brassDk = ramp("#b87d1e", 0.56);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; },
    glint(p, c) { const s = S.scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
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
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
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

  // Helper to draw a chunky 3D golden brass split-pin brad with animated splaying twin prongs!
  function addBrad(pos, rotM, splayAng) {
    S.rot(rotM, [0, 0, 0], pos);
    S.grp(() => {
      // Plump rounded dome brass head
      S.ell(0, 0, 0, 6.3, 6.3, 3.8, brass);
    }, true);
    // Clean individual prong placement from exact world head center
    for (const sgn of [-1, 1]) {
      const pm = mul(rotM, Ry(sgn * splayAng));
      S.rot(pm, [0, 0, 0], pos);
      S.grp(() => {
        S.box(sgn * 1.4, 0, -10.5, 1.4, 1.85, 8.8, sgn > 0 ? brass : brassDk);
      }, true);
    }
    S.end();
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const splay = 0.10 + Math.max(0, Math.sin(ph)) * 0.56;

    // 1. Round brushed-tin canister packed with gleaming golden brass brad heads (back-left)
    S.grp(() => {
      S.tube(-11.5, -7.2, 0, 15.2, 16.5, 16.8, 2.6, 11.2, tin, (x, y, z, inner, nz) => {
        if (inner && nz > 0.6) {
          // Subtle clear-lid glass specular streaks crossing over heaped brass heads
          if (Math.abs((x + 11.5) + (y + 7.2) * 0.8 - 2.4) < 1.35) return glassHi;
          return tinIn;
        }
        if (inner) return tinDk;
        if (z > 12.2 && z < 14.0) return tinDk;
        return tin;
      });
    }, true);

    // Heap of gleaming tiny brass brad dome heads visible inside the clear lid
    const hPos = [
      [-15.2, -10.8], [-7.8, -10.8], [-11.5, -7.2], [-17.2, -4.6],
      [-6.2, -4.0], [-14.0, -1.8], [-9.0, -2.0], [-11.5, -12.4]
    ];
    for (let i = 0; i < hPos.length; i++) {
      S.ell(hPos[i][0], hPos[i][1], 11.8 + (i % 2) * 1.0, 3.3, 3.1, 2.3, i % 3 === 0 ? brassDk : brass);
    }

    // 2. Hero upright foreground golden brad whose twin prongs splay open & shut!
    addBrad([2.8, 16.0, 16.0], mul(Rz(-0.2), Rx(-0.18)), splay);

    // 3. Second tilted golden brad at upper-right also splaying smoothly!
    addBrad([16.8, -5.8, 18.8], mul(Rz(0.75), Rx(0.82)), splay * 0.85);

    // Animated brass sparkles glinting off the round dome heads
    if (t < 8) S.glint([1.8, 16.0, 20.6], t < 4 ? WHITE : GLINT);
    if (t >= 13 && t < 20) S.glint([16.0, -5.8, 23.0], t < 16 ? WHITE : GLINT);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, nz); if (!r) continue; }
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
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return paper_fastener_brads_iso;
},
function(){
const wooden_jar_opener_wrench_iso = (() => {
  // 固い瓶蓋を開ける木製オープナー　12fps・44コマ（アイソメトリック立体）
  const size = 80, N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 44;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [46, 20, 42], L = [255, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.28), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe79e");

  const wood = ramp("#c6864a", 0.50);
  const woodGrain = ramp("#9a5e2d", 0.56);
  const hole = ramp("#2c1b24", 0.6);
  const steel = ramp("#d2deec", 0.46);
  const steelDk = ramp("#606e84", 0.56);
  const brass = ramp("#e8b84a", 0.48);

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
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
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
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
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

  // Convex wooden handle & two angled V-jaw arms (CCW in xy)
  const handlePts = [[-21, -4.3], [-2, -5.2], [-2, 5.2], [-21, 4.3]];
  const armTopPts = [[-3.2, 0.7], [16.8, 10.6], [15.0, 15.0], [-4.2, 5.7]];
  const armBotPts = [[-4.2, -5.7], [15.0, -15.0], [16.8, -10.6], [-3.2, -0.7]];
  // Embedded serrated metal jaw strips lining the inside of the V-notch
  const bladeTopPts = [[-0.5, 0.0], [16.2, 8.2], [15.2, 11.0], [-1.5, 2.6]];
  const bladeBotPts = [[-1.5, -2.6], [15.2, -11.0], [16.2, -8.2], [-0.5, 0.0]];

  const woodPat = (x, y, z, nz) => {
    if (nz > 0.6 && Math.hypot(x + 17.2, y) < 2.0) return hole;
    if (Math.sin(y * 1.15 + Math.sin(x * 0.25) * 1.5) > 0.55) return woodGrain;
    return wood;
  };
  const bladePat = (x, y, z, nz) => {
    const tooth = Math.sin(x * 2.1);
    if (nz > 0.5) return tooth > 0.25 ? steel : steelDk;
    return tooth > 0.15 ? steelDk : steel;
  };

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    // Twisting torque wrench oscillation pivoting around the V-jaw throat!
    const torque = Math.sin(ph) * 0.18;
    const baseAngle = -0.68 + torque;

    S.rot(Rz(baseAngle), [5, 0, 0], [0, 0, 3]);
    S.grp(() => {
      // Rounded hanging handle tail
      S.cyl(-20.5, 0, 0, 7.2, 4.4, 4.4, wood, woodPat);
      // Tapered sturdy wooden handle shaft
      S.vpr(0, 7.2, handlePts, wood, woodPat);
      // Forked V-jaw arms
      S.vpr(0, 7.4, armTopPts, wood, woodPat);
      S.vpr(0, 7.4, armBotPts, wood, woodPat);
    }, true);

    // Embedded gleaming serrated steel strips inside the V-notch
    S.grp(() => {
      S.vpr(1.0, 6.8, bladeTopPts, steel, bladePat);
      S.vpr(1.0, 6.8, bladeBotPts, steel, bladePat);
    }, true);

    // Brass rivets securing the serrated metal jaws onto the wooden top
    S.cyl(2.2, 5.7, 7.3, 8.2, 1.2, 1.2, brass);
    S.cyl(10.5, 9.7, 7.3, 8.2, 1.2, 1.2, brass);
    S.cyl(2.2, -5.7, 7.3, 8.2, 1.2, 1.2, brass);
    S.cyl(10.5, -9.7, 7.3, 8.2, 1.2, 1.2, brass);

    // Tiny effort motion arc ticks near jaw tips at peak twist
    if (Math.abs(torque) > 0.12) {
      const s1 = S.scr(19, 16, 6), s2 = S.scr(19, -16, 6);
      sparks.push([s1[0], s1[1] - 3, WHITE], [s1[0] + 2, s1[1] - 1, SPARK]);
      sparks.push([s2[0], s2[1] + 3, WHITE], [s2[0] + 2, s2[1] + 1, SPARK]);
    }
    S.end();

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
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return wooden_jar_opener_wrench_iso;
},
function(){
const offline_cache_cloud_ui_iso = (() => {
  // オフライン保存の雲チェックUI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [30, 32, 68], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SHEEN = hx("#f2fcff"), MINT_HI = hx("#c4ffda");

  const cloud = ramp("#6bc6f7", 0.46);
  const sheenMat = [SHEEN, SHEEN, WHITE, WHITE, WHITE];
  const green = ramp("#219e58", 0.50);
  const greenEdge = ramp("#167342", 0.55);
  const checkW = ramp("#ffffff", 0.24);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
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

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const sweep = ((t % 48) / 48) * 62 - 31;

    // Puffy 3D cumulus cloud angled 3/4 face-on in true 2:1 isometric space!
    const cloudRot = Rz(-0.56);
    const sheenPat = (x, y, z) => {
      const d = (x + z * 0.65) - sweep;
      if (d > -2.5 && d < 2.2) return sheenMat;
      return cloud;
    };
    S.rot(cloudRot, [0, 0, 0], [0, 0, bob + 2]);
    S.grp(() => {
      // Base pillow slab & 4 overlapping fluffy cumulus domes
      S.ell(0, 0, -4.5, 19.5, 8.8, 7.8, cloud, sheenPat);
      S.ell(-11.2, 0, -0.5, 9.2, 8.0, 8.4, cloud, sheenPat);
      S.ell(-2.0, 0, 6.8, 11.4, 8.8, 11.0, cloud, sheenPat);
      S.ell(9.2, 0, 1.6, 9.2, 8.2, 8.8, cloud, sheenPat);
      S.ell(14.0, 0, -4.2, 7.4, 7.4, 6.8, cloud, sheenPat);
    }, true);

    // Chunky beveled emerald-green circular UI badge coin seated cleanly on lower-right front!
    const badgeM = mul(cloudRot, Rx(-Math.PI / 2));
    const bx = 10.5 * cloudRot[0] + 9.2 * cloudRot[1];
    const by = 10.5 * cloudRot[3] + 9.2 * cloudRot[4];
    const bz = -6.8 + bob;
    S.rot(badgeM, [0, 0, 0], [bx, by, bz]);
    S.grp(() => {
      S.cyl(0, 0, -2.5, 2.2, 10.6, 10.6, green, (x, y, z, nz) => {
        if (Math.abs(nz) < 0.6) return greenEdge;
        if (Math.hypot(x, y) > 8.8) return greenEdge;
        return green;
      });
    }, true);

    // Crisp raised 3D white checkmark floating cleanly on the badge face!
    const cx0 = bx + badgeM[2] * 3.0;
    const cy0 = by + badgeM[5] * 3.0;
    const cz0 = bz + badgeM[8] * 3.0;
    S.rot(mul(badgeM, Rz(0.75)), [0, 0, 0], [cx0 - 2.6 * cloudRot[0], cy0 - 2.6 * cloudRot[3], cz0 - 0.6]);
    S.grp(() => {
      S.box(0, 0, 0, 3.3, 1.65, 1.25, checkW);
    }, true);
    S.rot(mul(badgeM, Rz(-0.78)), [0, 0, 0], [cx0 + 2.2 * cloudRot[0], cy0 + 2.2 * cloudRot[3], cz0 + 0.6]);
    S.grp(() => {
      S.box(0, 0, 0, 5.4, 1.65, 1.25, checkW);
    }, true);

    // Crisp sparkle when sheen kisses the check badge
    if (t >= 20 && t < 28) {
      const s = S.scr(0, -1.5, 2.2);
      sparks.push([s[0], s[1], WHITE], [s[0] - 1, s[1], MINT_HI], [s[0] + 1, s[1], MINT_HI]);
    }
    S.end();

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
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return offline_cache_cloud_ui_iso;
}
]);
