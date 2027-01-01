window.pixelBatch("9381-iso",[
function(){
const play_hanafuda_card_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 18, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1e1322"), WHITE = hx("#ffffff");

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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function star(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  // Crisp hanafuda crane motif mapped onto card-local coordinates
  const tsuru = [
    "..............KKK....",
    ".............KWWBK...",
    "............KWWBBBK..",
    "....KK.....KWWWWBBK..",
    "...KWWK...KWWWWWWBK..",
    "..KWWWWK.KWWWWWWBBK..",
    ".KWWWWWWKWWWWWWBBBK..",
    ".KRBWWWWWWWWWWWBBK...",
    "YKBBWWWWWWWWWWBBK....",
    ".KWWKWWWWWWWWwKK.....",
    "..KK.KWWwwWWwWK......",
    "......KKwwWWWWK......",
    ".......KBBKWWBK......",
    "........KK.KBBBK.KK..",
    "............KKKKK..K."
  ];

  // Pine needle fan clusters (local card coords x in [-16..16], y in [-22..22])
  const pineFans = [
    [-10, 11, 6.2, Math.PI * 0.95, Math.PI * 2.02],
    [-2, 7.5, 6.8, Math.PI * 0.98, Math.PI * 2.04],
    [7.5, 7, 6.2, Math.PI * 0.95, Math.PI * 2.06],
    [-4, 15.5, 6.0, Math.PI * 1.0, Math.PI * 2.0],
    [5.5, 14.5, 6.8, Math.PI * 1.0, Math.PI * 2.0],
    [11.5, 12, 5.2, Math.PI * 1.0, Math.PI * 1.75]
  ];

  function segDist(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const u = Math.max(0, Math.min(1, ((px0 - ax) * dx + (py0 - ay) * dy) / L));
    return Math.hypot(px0 - (ax + u * dx), py0 - (ay + u * dy));
  }

  const blk = ramp("#282133", 0.55);
  const edge = ramp("#ccb89f", 0.35);
  const sky = ramp("#f6e7c8", 0.16);
  const skyHi = flat("#fff8e8");
  const halo1 = flat("#f9c396");
  const halo2 = flat("#fde4c2");
  const sunR = ramp("#d91b28", 0.48);
  const sunG = flat("#ff6947");
  const sunHot = flat("#ffe48a");
  const bark = ramp("#6e3d28", 0.5);
  const pine0 = flat("#133b2b");
  const pine1 = ramp("#2c7d44", 0.5);
  const pineHi = flat("#8ad15e");
  const crW = ramp("#f4f7fc", 0.25);
  const crW0 = ramp("#c8d2e2", 0.25);
  const crB = flat("#1c1828");
  const crS = flat("#eb2630");
  const crY = flat("#f0b844");
  const rimEdge = ramp("#1d1626", 0.55);

  function sampleFace(x, y, pulse, shine) {
    // 1. Glossy black hanafuda folded paper border (raised look via crisp inner bevel)
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax > 15.8 || ay > 21.8) return rimEdge;
    if (ax > 14.5 || ay > 20.5) return blk;
    const isSheen = Math.abs((x + y * 0.55) - shine) < 1.8;

    // 2. Crane soaring in mid-right toward red sun
    const cx = Math.round(x + 6), cy = Math.round(y + 7);
    if (cy >= 0 && cy < 15 && cx >= 0 && cx < 21) {
      const ch = tsuru[cy][cx];
      if (ch === "K" || ch === "B") return crB;
      if (ch === "W") return crW;
      if (ch === "w") return crW0;
      if (ch === "R") return crS;
      if (ch === "Y") return crY;
    }

    // 3. Dark rolling mound along bottom
    const mound = 17.5 - Math.sin((x + 12) * 0.16) * 2.1 - Math.cos((x + 4) * 0.2) * 1.4;
    if (y > mound) return y - mound < 1.2 ? pine0 : blk;

    // 4. Radiating pine needle fans
    if (y > 0.5) {
      for (let i = 0; i < pineFans.length; i++) {
        const f = pineFans[i];
        const dx = x - f[0], dy = y - f[1];
        if (Math.abs(dx) > f[2] || dy > 0.8 || dy < -f[2]) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 <= f[2] * f[2]) {
          const d = Math.sqrt(d2);
          const ang = Math.atan2(dy, dx);
          const aNorm = ang < -0.1 ? ang + Math.PI * 2 : ang;
          if (aNorm >= f[3] - 0.15 && aNorm <= f[4] + 0.15) {
            const spike = Math.sin(aNorm * 16 + i);
            if (d < f[2] - 0.7 + spike * 0.8) {
              if (d > f[2] - 2.3 && dy < -1.0 && spike > 0.15) return isSheen ? skyHi : pineHi;
              if (d < 2.2) return pine0;
              return pine1;
            }
          }
        }
      }
      // 5. Gnarled pine trunk & branches
      if (segDist(x, y, -12, 20, -8, 12) < 1.9 ||
          segDist(x, y, -8, 13, -1, 8.5) < 1.5 ||
          segDist(x, y, -1, 8.5, 9.5, 6.5) < 1.2 ||
          segDist(x, y, -7, 15, 3, 14) < 1.3 ||
          segDist(x, y, 2, 14.5, 11, 13) < 1.1) {
        return bark;
      }
    }

    // 6. Radiant red sun & glowing warm halo (upper-left)
    const sx = x + 5.8, sy = y + 10.5;
    const sd2 = sx * sx + sy * sy;
    const haloRad = 9.8 + pulse * 1.4;
    if (sd2 < haloRad * haloRad) {
      const sd = Math.sqrt(sd2);
      const sunRad = 6.2 + pulse * 0.3;
      if (sd < sunRad) {
        if (sd < 2.2 && pulse > 0.55) return sunHot;
        if (sx + sy < -2.8) return sunG;
        return sunR;
      }
      if (sd < 7.8 + pulse * 0.6) return halo1;
      return ((Math.floor(x + 20) + Math.floor(y + 20)) & 1) ? halo2 : sky;
    }

    // 7. Cream washi sky background
    if (isSheen) return skyHi;
    if (ax > 13.3 || ay > 19.3) return edge;
    return sky;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const shine = ((t % N) / N) * 64 - 30;
    const swayZ = Math.sin(ph) * 0.08;
    const tiltX = 0.68 + Math.sin(ph * 2) * 0.05;
    const bob = Math.sin(ph * 2) * 1.5;

    // True 3D isometric card transformation: angled cleanly in 3/4 view with visible thick edges
    const M = mul(Rz(-Math.PI * 0.25 + 0.28 + swayZ), mul(Ry(-0.08 * Math.cos(ph)), Rx(-tiltX)));
    rot(M, [0, 0, 0], [0, 0, 2 + bob]);

    // 1. Thick laminated hanafuda card body (single crisp slab with cream paper core visible on sides!)
    strong = true;
    box(0, 0, 0.0, 17.4, 23.4, 1.55, blk, (x, y, z, i, nz) => {
      if (nz > 0.5) return sampleFace(x, y, pulse, shine);
      if (nz < -0.5) return blk;
      if (z > -0.65 && z < 0.7) return edge;
      return blk;
    });
    // 2. Slightly raised embossed red sun disc for true 3D glint
    cyl(-5.8, -10.5, 1.55, 1.85 + pulse * 0.18, 5.7, 5.2, sunR, (x, y, z, i, nz) => {
      if (nz > 0.5) {
        const dx = x + 5.8, dy = y + 10.5;
        if (dx * dx + dy * dy < 4.8 && pulse > 0.5) return sunHot;
        if (dx + dy < -2.4) return sunG;
      }
      return sunR;
    });
    strong = false;

    // Subtle warm sun twinkle sparks in 3D space
    const s1 = scr(-11, -13, 4.5);
    const s2 = scr(14, -17, 4.0);
    const r1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 4) % 48) / 6)];
    const r2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 26) % 48) / 6)];
    if (r1 > 0) star(s1[0], s1[1], r1, hx("#ffe478"));
    if (r2 > 0) star(s2[0], s2[1], r2, hx("#ffd966"));

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_hanafuda_card_iso;
},
function(){
const play_karuta_cards_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 22, 44], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1e1a28"), WHITE = hx("#ffffff");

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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function star(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const green = ramp("#2e8c52", 0.52);
  const paper = ramp("#f4f6ee", 0.22);
  const edge = ramp("#d2dad4", 0.3);
  const peach = ramp("#ef6682", 0.45);
  const peachCrease = ramp("#b83558", 0.35);
  const peachHi = flat("#ffd6de");
  const leaf = ramp("#4ea84f", 0.45);
  const twig = ramp("#70412c", 0.45);
  const bird = ramp("#78b038", 0.45);
  const belly = ramp("#f5efd2", 0.2);
  const beak = flat("#f2b638");
  const blsm = flat("#ff8fb5");
  const lineC = flat("#b8c8be");
  const eyeK = flat("#1e1a28");
  const shdC = ramp("#bcc8c0", 0.35);

  function segDist(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const u = Math.max(0, Math.min(1, ((px0 - ax) * dx + (py0 - ay) * dy) / L));
    return Math.hypot(px0 - (ax + u * dx), py0 - (ay + u * dy));
  }

  function peachFace(x, y, shAmt) {
    if (Math.abs(x) > 10.6 || Math.abs(y) > 14.2) return green;
    if (Math.abs(Math.abs(x) - 9.2) < 0.45 && Math.abs(y) < 12.8) return lineC;
    if (Math.abs(Math.abs(y) - 12.7) < 0.45 && Math.abs(x) < 9.2) return lineC;
    if (shAmt > 0 && x > 1.5 && y > 0 && x + y > 6.5) return shdC;
    if (Math.abs(y + 9.0) < 0.7 && x > -7 && x < -1) return lineC;
    if (Math.abs(y - 9.0) < 0.7 && x > 1 && x < 7) return lineC;
    if (Math.hypot((x + 2.8) / 3.4, (y + 4.5) / 1.6) < 1 || Math.hypot((x - 2.8) / 3.6, (y + 5.0) / 1.7) < 1) return leaf;
    if (segDist(x, y, 0, -4.0, 0, -6.5) < 0.8) return twig;
    const pd = Math.hypot(x / 5.8, (y - 1.1) / 5.3);
    if (pd < 1.0) {
      if (Math.hypot(x + 2.2, y + 0.9) < 1.4) return peachHi;
      if (Math.abs(x - 0.5 * Math.sin(y * 0.45)) < 0.55 && y > -2.5 && y < 4.5) return peachCrease;
      return peach;
    }
    return paper;
  }

  function birdFace(x, y) {
    if (Math.abs(x) > 10.6 || Math.abs(y) > 14.2) return green;
    if (Math.abs(Math.abs(x) - 9.2) < 0.45 && Math.abs(y) < 12.8) return lineC;
    if (Math.abs(Math.abs(y) - 12.7) < 0.45 && Math.abs(x) < 9.2) return lineC;
    if (Math.abs(y + 8.8) < 0.7 && x > -7 && x < 2) return lineC;
    if (Math.hypot(x - 2.2, y + 2.8) < 1.0) return eyeK;
    if (x > 4.0 && x < 6.6 && Math.abs(y + 2.2) < 1.0) return beak;
    const bx = 4.9, by = 3.0;
    if (Math.hypot(x - bx, y - by) < 1.0) return beak;
    for (const [ox, oy] of [[-1.4, 0], [1.4, 0], [0, -1.4], [0, 1.4]]) {
      if (Math.hypot(x - (bx + ox), y - (by + oy)) < 1.2) return blsm;
    }
    if (Math.hypot((x - 1.3) / 3.0, (y + 2.2) / 2.6) < 1.0) return bird;
    if (Math.hypot((x + 0.9) / 4.2, (y - 1.8) / 3.6) < 1.0) {
      if (y > 1.9 && x > -1.3) return belly;
      return bird;
    }
    if (segDist(x, y, -4.0, 2.2, -7.5, 4.0) < 1.25) return bird;
    if (segDist(x, y, -7.6, 8.0, 7.2, 4.2) < 1.1) return twig;
    return paper;
  }

  function buildCard(drawFace) {
    box(0, 0, -0.7, 12.4, 16.0, 0.7, edge);
    box(0, 0, 0.35, 12.7, 16.3, 0.45, green, (x, y, z, i, nz) => nz > 0.5 ? drawFace(x, y) : green);
    strong = true;
    box(0, -15.2, 0.9, 12.7, 1.05, 0.25, green);
    box(0, 15.2, 0.9, 12.7, 1.05, 0.25, green);
    box(-11.6, 0, 0.9, 1.05, 16.3, 0.25, green);
    box(11.6, 0, 0.9, 1.05, 16.3, 0.25, green);
    strong = false;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;

    let hop = 0, tilt = 0, pop = 0;
    if (t >= 8 && t < 24) {
      const u = (t - 8) / 16;
      if (u < 0.16) { hop = -0.6 * (u / 0.16); tilt = -0.05; }
      else if (u < 0.52) {
        const s = (u - 0.16) / 0.36;
        hop = Math.sin(s * Math.PI * 0.5) * 9.5;
        tilt = Math.sin(s * Math.PI) * 0.16;
        pop = s > 0.18 && s < 0.85 ? 1 : 0;
      } else {
        const s = (u - 0.52) / 0.48;
        hop = 9.5 * (1 - s) + Math.sin(s * Math.PI * 2) * 1.4 * (1 - s);
        tilt = 0.08 * (1 - s);
      }
    } else if (t >= 30 && t < 40) {
      const u = (t - 30) / 10;
      hop = Math.sin(u * Math.PI) * 3.5;
      tilt = Math.sin(u * Math.PI) * 0.06;
    }

    // Back-left peach card lying flat on the isometric plane
    const backM = mul(Rz(-0.34 + Math.sin(ph) * 0.02), Rx(0.0));
    rot(backM, [0, 0, 0], [-11, -7, 1]);
    buildCard((x, y) => peachFace(x, y, hop < 2 ? 1 : 0));

    if (hop > 1.2) {
      rot(Rz(0.24), [0, 0, 0], [8.5, 6, 1.0]);
      box(0, 0, 0, Math.max(7, 12.0 - hop * 0.25), Math.max(9.5, 15.2 - hop * 0.25), 0.15, shdC);
    }

    // Front-right songbird card lying tilted slightly and bouncing UP in +Z!
    const frontM = mul(Rz(0.24), mul(Rx(-tilt * 0.9), Ry(tilt * 0.6)));
    rot(frontM, [0, 0, 0], [9, 6, 3.6 + hop]);
    buildCard(birdFace);

    if (pop) {
      const s1 = scr(12, -16, 6);
      const s2 = scr(-12, -13, 5);
      star(s1[0], s1[1], 3, hx("#ffe46b"));
      star(s2[0], s2[1], 2, hx("#ffd24d"));
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_karuta_cards_iso;
},
function(){
const play_claw_machine_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 20, 48], L = [255, 250, 238];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c182a"), WHITE = hx("#ffffff");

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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = Math.max(1.1, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function star(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const steel = ramp("#95aac9", 0.54);
  const darkM = ramp("#3b4258", 0.48);
  const rub = ramp("#3c2336", 0.45);
  const pink = ramp("#eb5a98", 0.48);
  const dome = ramp("#b4d6f5", 0.28);
  const seam = flat("#f2eff5");
  const toyG = flat("#ffcf52");
  const ledOn = flat("#fff09c");
  const ledOff = flat("#ff9d2b");
  const shineW = flat("#ffffff");

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.2;
    const swing = Math.sin(ph + 0.6) * 0.08;
    const squeeze = 0.5 + 0.5 * Math.sin(ph - 0.6);
    const spread = (1 - squeeze) * 2.2;

    // 1. Top stationary pulley ceiling anchor (sleek & compact!)
    cyl(0, 0, 32.5, 35.5, 4.6, 4.6, darkM);
    cyl(0, 0, 30.8, 32.8, 2.4, 2.4, steel);

    // Pivot claw assembly from top cable anchor
    const M = mul(Rx(swing * 0.7), Ry(-swing));
    rot(M, [0, 0, 31], [0, 0, 0]);

    const hubZ = 13.0 + bob;
    // Braided steel cable cylinder
    cyl(0, 0, hubZ + 8, 31.0, 1.15, 1.15, steel);

    // 2. Cylindrical chrome crane motor housing
    cyl(0, 0, hubZ + 4, hubZ + 8.8, 4.2, 4.0, steel);
    cyl(0, 0, hubZ + 2.5, hubZ + 4.2, 5.8, 5.8, darkM);
    strong = true;
    cyl(0, 0, hubZ - 4.0, hubZ + 2.8, 7.2, 7.2, steel);
    strong = false;

    // Glowing amber LED on visible front face of hub
    const ledC = Math.sin(ph * 2) > 0 ? ledOn : ledOff;
    ell(5.1, 5.1, hubZ - 0.6, 1.65, 1.65, 1.65, ledC);

    // 3. Cute pink & clear two-piece prize capsule gripped tightly inside claws
    const capZ = hubZ - 17.5 + squeeze * 0.7;
    const rxy = 10.6 + squeeze * 0.4;
    const rz = 10.2 - squeeze * 0.3;
    ell(0, 0, capZ, rxy, rxy, rz, pink, (x, y, z) => {
      const dz = z - capZ;
      if (Math.abs(dz - 1.6) < 1.15) return seam;
      if (dz > 1.6) {
        if (Math.hypot(x - 1, y - 1) < 4.2 && dz < 6.4 && dz > 2.8) return toyG;
        if (x < -1.5 && y > 1.5 && dz > 4.2 && dz < 7.8) return shineW;
        return dome;
      }
      return pink;
    });

    // 4. THREE true 120-degree articulated silver claw arms embracing the capsule!
    const angles = [0.22, 0.22 + (Math.PI * 2) / 3, 0.22 + (Math.PI * 4) / 3];
    for (let i = 0; i < 3; i++) {
      const a = angles[i];
      const ca = Math.cos(a), sa = Math.sin(a);
      const p0 = [ca * 6.0, sa * 6.0, hubZ - 2.0];
      const p1 = [ca * (15.4 + spread), sa * (15.4 + spread), hubZ - 9.0 + spread * 0.4];
      const p2 = [ca * (16.4 + spread), sa * (16.4 + spread), hubZ - 19.0];
      const p3 = [ca * (9.9 + spread * 0.6), sa * (9.9 + spread * 0.6), capZ - 4.4];
      strong = true;
      chain([p0, p1, p2, p3], 1.65, 1.45, steel);
      strong = false;
      ell(p1[0], p1[1], p1[2], 1.75, 1.75, 1.75, darkM);
      ell(p2[0], p2[1], p2[2], 1.55, 1.55, 1.55, darkM);
      ell(p3[0], p3[1], p3[2], 2.0, 2.0, 1.8, rub);
    }

    const sp1 = Math.max(0, Math.round(squeeze * 3 - 0.3));
    if (sp1 > 0) {
      const sA = scr(13, -6, capZ + 4);
      const sB = scr(-11, 9, capZ + 2);
      star(sA[0], sA[1], sp1, hx("#ffe875"));
      if (sp1 >= 2) star(sB[0], sB[1], sp1 - 1, hx("#ffe875"));
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_claw_machine_iso;
},
function(){
const play_arcade_button_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [30, 14, 38], L = [255, 245, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#181322"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], rays = [], nid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const bezel = ramp("#3c405c", 0.54);
  const barrel = ramp("#473b4f", 0.5);
  const well = flat("#150e1c");
  const brass = ramp("#cc9630", 0.48);
  const red = ramp("#e82e36", 0.54);
  const redLit = ramp("#ff5a4a", 0.35);
  const redGlow = flat("#ffd566");
  const rimGlow = flat("#ff8a48");
  const shine = flat("#fff4e0");

  function render(t) {
    prims = []; sparks = []; rays = []; nid = 0; strong = false;
    let press = 0, glow = 0;
    if (t >= 12 && t < 18) {
      const u = (t - 12) / 6;
      press = u * u; glow = u;
    } else if (t >= 18 && t < 28) {
      press = 1.0; glow = 0.8 + 0.2 * Math.sin((t - 18) * 1.1);
    } else if (t >= 28 && t < 38) {
      const u = (t - 28) / 10;
      press = (1 - u) * Math.cos(u * Math.PI * 1.3);
      if (press < -0.15) press = -0.15;
      glow = Math.max(0, 1 - u * 1.25);
    } else {
      glow = 0.08 + 0.08 * Math.sin((t / N) * Math.PI * 2);
    }

    // 1. Underside mounting barrel collar with subtle thread grooves + brass terminals
    cyl(0, 0, -10.5, 0.5, 16.5, 18.2, barrel, (x, y, z) => (Math.abs(z + 4) < 0.8 || Math.abs(z + 7.5) < 0.8) ? well : barrel);
    box(-6, 6, -11.5, 1.8, 1.1, 2.2, brass);
    box(6, -6, -11.5, 1.8, 1.1, 2.2, brass);

    // 2. Chunky glossy black outer snap-in bezel collar (hollow tube!)
    strong = true;
    tube(0, 0, 0.2, 8.2, 23.2, 23.0, 5.8, 1.2, bezel, (x, y, z, i, nz) => {
      if (i && nz > 0.5) return well;
      if (glow > 0.45 && nz > 0.5 && Math.hypot(x, y) < 19.6) return rimGlow;
      return bezel;
    });
    strong = false;

    // 3. Bright red plunger cylinder + convex glossy dome face
    const pDrop = press * 5.8;
    const capZ = 15.8 - pDrop;
    const rMat = glow > 0.48 ? redLit : red;
    cyl(0, 0, 3.0, capZ, 16.2, 16.2, rMat, (x, y, z) => {
      if (glow > 0.5 && z < 8.5) return rimGlow;
      return rMat;
    });
    strong = true;
    ell(0, 0, capZ, 16.2, 16.2, 5.2, rMat, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (r > 12.2 && r < 13.6) return glow > 0.5 ? redGlow : red;
      if (glow > 0.72 && r < 8.5) return redGlow;
      if (x < -1.5 && y > 1.5 && r > 6.5 && r < 10.6) return shine;
      return rMat;
    });
    strong = false;

    // Crisp burst rays & sparkles when button lights up!
    if (glow > 0.45) {
      const sc = scr(0, 0, capZ + 6);
      const ln = glow > 0.75 ? 7 : 4;
      const rc = glow > 0.75 ? hx("#fff3b0") : hx("#ffc25c");
      for (const a of [-Math.PI * 0.8, -Math.PI * 0.5, -Math.PI * 0.2]) {
        rays.push([sc[0] + Math.cos(a) * 14, sc[1] + Math.sin(a) * 9, a, ln, rc]);
      }
      sparks.push([sc[0] + 22, sc[1] - 6, glow > 0.75 ? 3 : 2, hx("#ffd85e")]);
      sparks.push([sc[0] - 22, sc[1] - 4, glow > 0.75 ? 2 : 1, hx("#ffd85e")]);
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [rx, ry, ang, ln, rc] of rays) {
      for (let k = 0; k < ln; k++) {
        put(Math.round(rx + Math.cos(ang) * k), Math.round(ry + Math.sin(ang) * k * 0.8), k === 0 ? WHITE : rc);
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_arcade_button_iso;
},
function(){
const med_medical_chart_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 22, 46], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#171b2b"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function star(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const blue = ramp("#2c6bc0", 0.52);
  const paper = ramp("#f0f5fa", 0.2);
  const paperSh = ramp("#c2d0de", 0.25);
  const steel = ramp("#9fb2cf", 0.5);
  const red = ramp("#e03140", 0.45);
  const redHi = flat("#ffc2b8");
  const ecg = flat("#2c84bf");
  const lineC = flat("#96abc2");
  const green = ramp("#2e9960", 0.5);
  const chkG = flat("#2d9c61");
  const penTip = ramp("#dce6f2", 0.4);
  const penRing = flat("#f5f8fc");

  function segDist(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const u = Math.max(0, Math.min(1, ((px0 - ax) * dx + (py0 - ay) * dy) / L));
    return Math.hypot(px0 - (ax + u * dx), py0 - (ay + u * dy));
  }

  function sheetFace(x, y, curlSz, shine) {
    // Cut corner shadow fold
    const fromBR = (13.8 - x) + (18.8 - y);
    if (fromBR < curlSz) return paperSh;
    if (fromBR < curlSz + 1.8) return paperSh;
    // Red cross glow highlight
    const cy = y + 8.5;
    if ((Math.abs(x) < 2.2 && Math.abs(cy) < 5.2) || (Math.abs(cy) < 2.2 && Math.abs(x) < 5.2)) {
      if (Math.abs((x + cy) - shine) < 2.0) return redHi;
      return red;
    }
    // ECG heartbeat zigzag line (no text)
    if (segDist(x, y, -10.5, 2.0, -5.5, 2.0) < 0.7 ||
        segDist(x, y, -5.5, 2.0, -3.5, -1.0) < 0.7 ||
        segDist(x, y, -3.5, -1.0, -1.5, 5.0) < 0.7 ||
        segDist(x, y, -1.5, 5.0, 0.5, 0.0) < 0.7 ||
        segDist(x, y, 0.5, 0.0, 2.5, 2.0) < 0.7 ||
        segDist(x, y, 2.5, 2.0, 10.5, 2.0) < 0.7) {
      return ecg;
    }
    // Blank checkboxes + data bars (no text)
    for (let i = 0; i < 3; i++) {
      const ry = 8.2 + i * 3.6;
      const inBox = x > -10.5 && x < -7.5 && Math.abs(y - ry) < 1.3;
      if (inBox) {
        if (i === 0 && Math.abs(x + 9.0) < 0.9 && Math.abs(y - ry) < 0.8) return chkG;
        if (x < -9.9 || x > -8.1 || Math.abs(y - ry) > 0.7) return lineC;
        return paper;
      }
      const wEnd = i === 2 ? 3.0 : 9.8;
      if (x > -5.5 && x < wEnd && Math.abs(y - ry) < 0.65) return lineC;
    }
    return paper;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const curl = 5.2 + Math.sin(ph) * 2.8;
    const shine = ((t % N) / N) * 22 - 11;
    const penGleam = ((t % N) / N) * 26 - 13;

    const M = mul(Rz(-Math.PI * 0.25 + 0.3), Rx(-0.62));
    rot(M, [0, 0, 0], [-1, 0, 1]);

    // 1. Blue rounded plastic backing board
    box(0, 0, -0.8, 17.8, 22.8, 1.3, blue);
    // 2. Under-sheet peeking slightly
    box(-0.7, 0.7, 0.65, 13.9, 18.6, 0.45, paperSh);
    // 3. Main top white medical sheet with red cross, ECG & checkboxes
    strong = true;
    box(0, 0, 1.25, 13.8, 18.8, 0.45, paper, (x, y, z, i, nz) => nz > 0.5 ? sheetFace(x, y, curl, shine) : paper);
    // Animated curled corner lifting gently upward in 3D!
    const flapM = mul(M, mul(Rz(Math.PI * 0.25), Rx(-0.55 - Math.sin(ph) * 0.25)));
    rot(flapM, [10.8, 15.8, 1.9], [-2.5, -1.5, 2.2]);
    box(10.8, 15.8, 1.9, curl * 0.45, curl * 0.32, 0.35, paper);
    strong = false;

    // 4. Metallic chrome spring clip at top center
    rot(M, [0, 0, 0], [-1, 0, 1]);
    strong = true;
    box(0, -19.2, 2.5, 8.8, 3.2, 1.1, steel);
    box(0, -23.0, 2.1, 4.4, 1.8, 0.9, steel);
    box(-6.0, -19.2, 3.7, 1.0, 1.0, 0.4, penTip);
    box(6.0, -19.2, 3.7, 1.0, 1.0, 0.4, penTip);
    strong = false;

    // 5. Green medical pen clipped cleanly along the right edge!
    const penM = mul(M, Rx(Math.PI * 0.5));
    rot(penM, [20.2, 0, 2.2], [-1, 0, 1]);
    strong = true;
    cyl(20.2, 0, -12.0, 12.0, 2.35, 2.35, green, (x, y, z) => {
      if (Math.abs(z - 7.5) < 1.1 || Math.abs(z - 4.8) < 0.8) return penRing;
      if (Math.abs(z - penGleam) < 1.6 && x < 20.5) return penRing;
      return green;
    });
    cyl(20.2, 0, 12.0, 16.2, 2.2, 0.55, penTip);
    cyl(20.2, 0, -15.2, -12.0, 1.6, 1.6, steel);
    strong = false;
    // Chrome pocket clip overlapping right board edge
    rot(M, [0, 0, 0], [-1, 0, 1]);
    box(18.0, -4.5, 2.8, 1.5, 6.2, 0.55, steel);

    const spR = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 6) % 48) / 6)];
    if (spR > 0) {
      const s = scr(5.2, -12.5, 4.5);
      star(s[0], s[1], spR, hx("#ffe875"));
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_medical_chart_iso;
},
function(){
const med_eye_drops_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 32, 62], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#162133"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, strong = false;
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
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function star(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glass = ramp("#a8def5", 0.36);
  const liquid = ramp("#2492e0", 0.48);
  const liqTop = flat("#d4f7ff");
  const label = ramp("#f4f9fc", 0.16);
  const dropEm = flat("#1e6ec4");
  const capB = ramp("#2468bf", 0.52);
  const capIn = flat("#0e254d");
  const nozzle = ramp("#b4d2ec", 0.38);
  const dropL = ramp("#4dc4f7", 0.42);
  const shine = flat("#ffffff");

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 2.08 + Math.sin(ph) * 0.05;
    const bob = Math.sin(ph) * 1.1;

    // 1. Detached open ribbed blue screw cap sitting bottom-left!
    strong = true;
    cyl(-12.5, 8.5, -10.5, -8.8, 7.2, 6.7, capB);
    tube(-12.5, 8.5, -8.8, 0.8, 6.4, 6.4, 1.7, -6.8, capB, (x, y, z, i, nz) => {
      if (i) return capIn;
      const a = Math.atan2(y - 8.5, x + 12.5);
      if (Math.sin(a * 12) > 0.65 && nz < 0.3) return liquid;
      return capB;
    });
    strong = false;

    // 2. Square translucent light-blue eye drops bottle tilted pouring toward front-right!
    const M = mul(Rz(-0.22), Ry(tilt));
    rot(M, [0, 0, 0], [1.5, -3.5, 16.5 + bob]);

    strong = true;
    box(0, 0, -2.0, 8.4, 10.2, 11.4, glass, (x, y, z) => {
      const w = world(x, y, z);
      // Only bevel the 12 outer frame edges, leaving face interiors crystal-clear!
      const ex = Math.abs(x) > 7.1 ? 1 : 0;
      const ey = Math.abs(y) > 8.9 ? 1 : 0;
      const ez = (z < -12.0 || z > 8.0) ? 1 : 0;
      if (ex + ey + ez >= 2) return (x < -2.0 && z > -8.0) ? shine : glass;
      // Clean white label band across middle front face (facing camera on -X side!)
      if (x < -8.0 && Math.abs(z + 1.8) < 4.5 && Math.abs(y) < 6.0) {
        const d = Math.hypot(y / 2.0, (z + 1.8) / 2.5);
        if (d < 1.0 && z > -4.3) return dropEm;
        if (Math.abs(z + 1.8) > 3.7) return dropEm;
        return label;
      }
      // Crisp bright glass specular streak along upper lit wall
      if (y > 9.8 && Math.abs(x) < 2.2 && z > -9.0 && z < 6.0) return shine;
      // World-horizontal sloshing aqua liquid meniscus filling lower half!
      const wave = Math.sin(w[0] * 0.25 + ph * 2) * 0.45;
      const liqZ = 16.5 + wave;
      if (Math.abs(w[2] - liqZ) < 1.1) return liqTop;
      if (w[2] < liqZ) return liquid;
      return glass;
    });
    // Tapered white shoulder collar + fine dropper nozzle tip pointing downward-right!
    cyl(0, 0, 9.4, 12.8, 5.1, 4.7, nozzle);
    cyl(0, 0, 12.8, 19.6, 3.5, 1.75, nozzle, (x, y, z) => z > 17.5 ? dropL : nozzle);
    strong = false;

    const tip = world(0, 0, 20.2);
    curM = null; curT = null;

    // 3. Crystal falling drop cycle from nozzle tip!
    const cyc = t % 24;
    if (cyc < 10) {
      const g = cyc / 10;
      const r = 1.5 + g * 1.8;
      ell(tip[0], tip[1], tip[2] - r * 1.1, r * 0.9, r * 0.9, r * 1.25, dropL, (x, y, z) => (x < tip[0] - 0.5 && z > tip[2] - r) ? shine : dropL);
    } else if (cyc < 20) {
      const u = (cyc - 10) / 10;
      const dropZ = tip[2] - 3.6 - u * u * 16.5;
      const st = 1.0 + Math.sin(u * Math.PI) * 0.32;
      ell(tip[0], tip[1], dropZ, 2.5 / Math.sqrt(st), 2.5 / Math.sqrt(st), 3.4 * st, dropL, (x, y, z) => (x < tip[0] - 0.4 && z > dropZ + 0.5) ? shine : dropL);
      if (cyc > 13) ell(tip[0], tip[1], tip[2] - 1.0, 1.2, 1.2, 1.2, liqTop);
    } else {
      const u = (cyc - 20) / 4;
      const spS = scr(tip[0], tip[1], tip[2] - 20.0);
      star(spS[0], spS[1], u < 0.6 ? 3 : 2, hx("#a8f0ff"));
      star(spS[0] - 5, spS[1] + 2, 1, hx("#6ad8ff"));
      star(spS[0] + 5, spS[1] + 2, 1, hx("#6ad8ff"));
    }

    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 4) % 48) / 6)];
    if (sp1 > 0) {
      const s = scr(-12, -8, 28);
      star(s[0], s[1], sp1, hx("#dcf7ff"));
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_eye_drops_iso;
},
function(){
const med_cotton_swab_jar_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [36, 48, 72], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1f2838"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function stick(x0, y0, z0, x1, y1, z1, r, mat) {
    const n = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2.2));
    grp(() => {
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        ell(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, r, r, r, mat);
      }
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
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
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glass = ramp("#a5d4ed", 0.42);
  const aqua = ramp("#6bc3dc", 0.38);
  const stem = ramp("#dfd4be", 0.34);
  const cotton = ramp("#f4f8fc", 0.24);
  const glassHi = flat("#ffffff");
  const jarInner = ramp("#8ab8d4", 0.38);

  // Tightly packed concentric cotton tips visible at top opening of clear cylindrical jar
  const ringPts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ringPts.push([Math.cos(a) * 10.6, Math.sin(a) * 10.6]);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    ringPts.push([Math.cos(a) * 5.2, Math.sin(a) * 5.2]);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const lift = Math.sin(ph * 2) * 1.2;

    // 1. Thick clear acrylic cylindrical jar with visible packed stems & cotton bands!
    cyl(0, 0, -6.5, -2.5, 16.5, 16.5, aqua);
    strong = true;
    tube(0, 0, -2.5, 18.0, 16.6, 16.6, 1.8, 12.5, glass, (x, y, z, i, nz) => {
      if (i) return jarInner;
      if (nz > 0.5) return (x < 0 && y > 0) ? glassHi : aqua;
      // Aqua cleanliness accent band
      if (z > 4.0 && z < 6.4) return aqua;
      // Thick vertical acrylic sheen ribbons
      const a = Math.atan2(y, x);
      if (a > 1.75 && a < 2.15) return glassHi;
      if (a > 0.15 && a < 0.38) return glassHi;
      // Packed cotton swab tips seen at the very bottom glass wall
      if (z < 1.2) return ((Math.floor((a + 4) * 5.5) & 1) ? cotton : stem);
      // Densely packed vertical beige stems seen through clear cylinder walls
      if (z > 1.2 && z < 16.2) return ((Math.floor((a + 4) * 7.5) & 1) ? stem : cotton);
      return glass;
    });
    strong = false;

    // 2. Dense crown of white cotton tips inside the mouth of the jar
    for (let i = 0; i < ringPts.length; i++) {
      const p = ringPts[i];
      ell(p[0], p[1], 14.5 + ((i % 3) * 1.2), 2.7, 2.7, 3.2, cotton);
    }

    // 3. Four peeking cotton swabs standing cleanly above the jar rim!
    const heroes = [
      [-6.5, -3.0, -9.0, -5.0, 29.0],
      [6.0, -2.0, 8.2, -3.2, 30.5],
      [-2.0, 5.5, -3.0, 7.0, 32.0]
    ];
    for (const [x0, y0, x1, y1, z1] of heroes) {
      stick(x0, y0, 14.5, x1, y1, z1, 1.15, stem);
      strong = true;
      ell(x1, y1, z1 + 1.5, 2.7, 2.7, 3.8, cotton);
      strong = false;
    }

    // 4. Tallest hero swab gently swaying & rising cleanly!
    const tx = 2.8 + sway, ty = 1.6 - sway * 0.4, tz = 35.5 + lift;
    stick(1.2, 1.0, 14.5, tx, ty, tz, 1.2, stem);
    strong = true;
    ell(tx, ty, tz + 1.8, 2.9, 2.9, 4.1, cotton);
    strong = false;

    // Crisp clean sparkles around the swaying hero swab
    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 2) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 2, 1, 0, 0][Math.floor(((t + 24) % 48) / 6)];
    if (sp1 > 0) {
      const s1 = scr(tx + 5, ty - 4, tz + 3);
      sparks.push([s1[0], s1[1], sp1, hx("#fff4b3")]);
    }
    if (sp2 > 0) {
      const s2 = scr(-13, 6, 22);
      sparks.push([s2[0], s2[1], sp2, hx("#d4f6ff")]);
    }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_cotton_swab_jar_iso;
},
function(){
const med_hand_sanitizer_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [22, 42, 62], L = [248, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#162433"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glass = ramp("#a8def2", 0.36);
  const gel = ramp("#3cb2cc", 0.44);
  const meniscus = flat("#dff9ff");
  const label = ramp("#eff6fa", 0.16);
  const cross = flat("#249c88");
  const collar = ramp("#2e8aa8", 0.48);
  const pump = ramp("#e6f0f7", 0.32);
  const dropG = ramp("#72e0f5", 0.35);
  const shine = flat("#ffffff");

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    let press = 0;
    if (t >= 8 && t < 15) { const u = (t - 8) / 7; press = u * u * 3.8; }
    else if (t >= 15 && t < 24) press = 3.8;
    else if (t >= 24 && t < 34) press = 3.8 * (1 - (t - 24) / 10);

    // 1. Translucent rounded aqua bottle body + gel fill + blank label with teal cross!
    cyl(0, 0, -6.5, 19.5, 12.8, 12.8, gel, (x, y, z, i, nz) => {
      if (nz > 0.5) return glass;
      const a = Math.atan2(y, x);
      const wave = 14.5 + Math.sin(x * 0.25 + ph * 2) * 0.6;
      if (z > wave + 0.9) return (a > 1.7 && a < 2.1) ? shine : glass;
      if (Math.abs(z - wave) < 1.0) return meniscus;
      // White label panel facing front-left (+Y) with tiny teal medical cross (NO text)
      if (a > 0.65 && a < 2.35 && z > 1.0 && z < 11.2) {
        const da = a - 1.5;
        if ((Math.abs(da) < 0.14 && Math.abs(z - 6.1) < 3.0) || (Math.abs(z - 6.1) < 1.15 && Math.abs(da) < 0.36)) return cross;
        return label;
      }
      // Vertical bright glass reflection streak
      if (a > 1.95 && a < 2.2) return shine;
      // Faint inner dip tube glint along center
      if (Math.abs(x - y) < 1.1 && z < 14.5 && z > -4.0) return meniscus;
      return gel;
    });
    // Smooth tapered bottle shoulder rounding into screw collar
    cyl(0, 0, 19.5, 24.5, 12.6, 6.2, glass, (x, y, z) => (x < -2 && y > 2) ? shine : glass);

    // 2. Ribbed teal screw collar neck
    strong = true;
    cyl(0, 0, 24.2, 29.8, 5.4, 5.4, collar, (x, y, z) => {
      const a = Math.atan2(y, x);
      return Math.sin(a * 14) > 0.6 ? gel : collar;
    });
    strong = false;

    // 3. Sliding white pump shaft + dome + long curved right dispensing spout!
    const pZ = 34.5 - press;
    cyl(0, 0, 28.5, pZ, 2.3, 2.3, pump);
    strong = true;
    grp(() => {
      cyl(0, 0, pZ - 0.5, pZ + 4.2, 5.0, 4.6, pump);
      box(7.2, -4.2, pZ + 2.0, 7.6, 1.85, 1.55, pump);
      cyl(14.0, -8.2, pZ - 1.6, pZ + 3.2, 1.65, 1.85, pump);
    });
    strong = false;

    // 4. Crystal gel droplet emerging & dropping from spout tip!
    const tipX = 14.0, tipY = -8.2, tipZ = pZ - 2.2;
    if (t >= 12 && t < 38) {
      if (t < 20) {
        const g = (t - 12) / 8;
        ell(tipX, tipY, tipZ - g * 1.8, 1.5 + g * 1.2, 1.5 + g * 1.2, 1.8 + g * 1.5, dropG, (x, y, z) => (x < tipX - 0.3 && z > tipZ - 1.5) ? shine : dropG);
      } else {
        const u = (t - 20) / 18;
        const dz = 3.0 + u * u * 22.0;
        ell(tipX, tipY, tipZ - dz, 2.4, 2.4, 3.1, dropG, (x, y, z) => (x < tipX - 0.4 && z > tipZ - dz + 0.5) ? shine : dropG);
      }
    }

    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 36) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(((t + 20) % 48) / 6)];
    if (sp1 > 0) { const s = scr(18, -11, pZ); sparks.push([s[0], s[1], sp1, hx("#fff4b3")]); }
    if (sp2 > 0) { const s = scr(16, -9, 14); sparks.push([s[0], s[1], sp2, hx("#d6f9ff")]); }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_hand_sanitizer_iso;
},
function(){
const med_ointment_tube_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 45, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 38, 32], L = [250, 255, 248];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#16261f"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (curM) {
      const m = curM;
      o.dx = m[0] + m[3] + m[6]; o.dy = m[1] + m[4] + m[7]; o.dz = m[2] + m[5] + m[8];
    } else { o.dx = 1; o.dy = 1; o.dz = 1; }
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = p.dx, dy = p.dy, dz = p.dz, M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const bodyW = ramp("#ecf4f5", 0.28);
  const green = ramp("#2c965c", 0.5);
  const greenHi = flat("#9ee8ab");
  const metal = ramp("#9eb2c7", 0.48);
  const darkM = flat("#485668");
  const capW = ramp("#e8eff2", 0.34);
  const capIn = flat("#2c3840");
  const cream = ramp("#eef7fa", 0.28);

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const squeeze = 0.5 + 0.5 * Math.sin(ph);
    const tilt = 2.02 + Math.sin(ph) * 0.05;
    const shine = ((t % N) / N) * 16 - 8;

    // 1. Detached ribbed white open screw cap sitting front-left!
    strong = true;
    cyl(-12.5, 8.5, -10.5, -9.0, 6.4, 6.0, capW);
    tube(-12.5, 8.5, -9.0, 0.2, 5.8, 5.8, 1.4, -7.2, capW, (x, y, z, i, nz) => {
      if (i) return capIn;
      const a = Math.atan2(y - 8.5, x + 12.5);
      return Math.sin(a * 12) > 0.65 && nz < 0.3 ? metal : capW;
    });
    strong = false;

    // 2. White & green tapered ointment tube angled diagonally pointing down-right!
    const M = mul(Rz(-0.35), Ry(tilt));
    rot(M, [0, 0, 0], [0.5, -3.0, 11.5]);

    // Wide flat crimped silver foil tail with ridge grooves
    strong = true;
    box(0, 0, -18.5, 1.75, 9.4, 2.5, metal, (x, y, z) => (Math.floor((y + 12) * 1.1) & 1) ? darkM : metal);
    // Main white & green laminate body cylinder (tapered cone!)
    cyl(0, 0, -16.0, 8.6, 8.6, 6.8 - squeeze * 0.3, bodyW, (x, y, z) => {
      if ((z > -15.3 && z < -10.8) || (z > 4.0 && z < 7.4)) return green;
      if (Math.abs(z + 9.6) < 0.6 || Math.abs(z - 2.8) < 0.6) return green;
      // Glowing green medical cross facing camera side (angle ~ 2.75 rad in rotated tube frame!)
      const a = Math.atan2(y, x);
      const da = a - 2.75;
      const cz = z + 3.4;
      if ((Math.abs(da) < 0.22 && Math.abs(cz) < 4.2) || (Math.abs(cz) < 1.55 && Math.abs(da) < 0.54)) {
        if (Math.abs((da * 6 + cz) - shine) < 2.2) return greenHi;
        return green;
      }
      return bodyW;
    });
    // Tapered metallic silver shoulder cone & threaded nozzle neck
    cyl(0, 0, 8.6, 12.6, 6.6, 2.9, metal);
    cyl(0, 0, 12.6, 16.5, 2.65, 2.65, metal, (x, y, z) => ((Math.floor(z * 1.6) & 1) ? darkM : metal));
    strong = false;

    const tip = world(0, 0, 17.2);
    curM = null; curT = null;

    // 3. Soft glossy white cream swirl emerging from nozzle tip!
    const s = 1.0 + squeeze * 0.14;
    grp(() => {
      ell(tip[0] + 0.8, tip[1], tip[2] - 1.2, 3.1 * s, 2.9 * s, 2.8 * s, cream);
      ell(tip[0] + 3.5 * s, tip[1] - 0.5, tip[2] - 3.0 * s, 2.5 * s, 2.3 * s, 2.1 * s, cream);
      ell(tip[0] + 5.8 * s, tip[1] - 1.0, tip[2] - 4.4 * s, 1.4 * s, 1.4 * s, 1.3 * s, cream);
    });

    // Crisp sparkles near cross & cream swirl
    const sp1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 4) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 2, 1, 0, 0][Math.floor(((t + 26) % 48) / 6)];
    if (sp1 > 0) { const p1 = scr(10, -14, 21); sparks.push([p1[0], p1[1], sp1, hx("#fff4b3")]); }
    if (sp2 > 0) { const p2 = scr(tip[0] + 8.5, tip[1], tip[2] - 0.5); sparks.push([p2[0], p2[1], sp2, hx("#d8f6ff")]); }

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const pm = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (pm) { nx = pm[0] * hnx + pm[1] * hny + pm[2] * hnz; ny = pm[3] * hnx + pm[4] * hny + pm[5] * hnz; nz = pm[6] * hnx + pm[7] * hny + pm[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_ointment_tube_iso;
},
function(){
const med_wheelchair_blue_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [24, 24, 48], L = [248, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#171c2b"), WHITE = hx("#ffffff");

  let prims = [], lines = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function tubeSeg(a, b, r, mat) {
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2.2));
    grp(() => {
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
      }
    });
  }
  // True 3D ring in XZ plane (wheels facing ±Y) using exact depth-sorted torus segment hits
  function wheel3D(cx, cy, cz, R, thick, rot, nSpokes, tireMat, rimMat, hubMat, glintA) {
    // Draw tire & rim via crisp depth-buffered 3D arcs
    const steps = R > 9 ? 56 : 28;
    for (let i = 0; i < steps; i++) {
      const a0 = (i / steps) * Math.PI * 2;
      const a1 = ((i + 1) / steps) * Math.PI * 2;
      const x0 = cx + Math.cos(a0) * R, z0 = cz + Math.sin(a0) * R;
      const x1 = cx + Math.cos(a1) * R, z1 = cz + Math.sin(a1) * R;
      lines.push([scr(x0, cy, z0), scr(x1, cy, z1), Math.sin(a0) > 0.2 ? tireMat[2] : tireMat[0], thick, true]);
      const rR = R - (R > 9 ? 3.2 : 1.7);
      const rx0 = cx + Math.cos(a0) * rR, rz0 = cz + Math.sin(a0) * rR;
      const rx1 = cx + Math.cos(a1) * rR, rz1 = cz + Math.sin(a1) * rR;
      const diff = Math.abs(Math.sin((a0 - glintA) * 0.5));
      const rc = diff < 0.2 ? WHITE : diff < 0.45 ? rimMat[3] : Math.sin(a0) > 0 ? rimMat[2] : rimMat[1];
      lines.push([scr(rx0, cy + (cy > 0 ? 1.2 : -1.2), rz0), scr(rx1, cy + (cy > 0 ? 1.2 : -1.2), rz1), rc, 1.3, false]);
    }
    const rS = R - (R > 9 ? 3.6 : 2.0);
    for (let s = 0; s < nSpokes; s++) {
      const a = rot + (s / nSpokes) * Math.PI * 2;
      const lit = Math.sin(a - glintA) > 0.3;
      lines.push([scr(cx, cy, cz), scr(cx + Math.cos(a) * rS, cy, cz + Math.sin(a) * rS), lit ? rimMat[3] : rimMat[1], 1.0, false]);
    }
    strong = true;
    ell(cx, cy, cz, R > 9 ? 2.6 : 1.7, 2.0, R > 9 ? 2.6 : 1.7, hubMat);
    strong = false;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  const blue = ramp("#2b74cc", 0.5);
  const blueFold = ramp("#164380", 0.45);
  const steel = ramp("#a4b8d4", 0.5);
  const dark = ramp("#3c4054", 0.5);
  const tire = ramp("#2d3145", 0.5);

  function render(t) {
    prims = []; lines = []; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.5;

    // 1. Far-side large wheel & front caster (depth-sorted cleanly behind seat!)
    wheel3D(-6, -12.5, 13.5, 12.6, 2.2, ph, 8, tire, steel, steel, ph);
    wheel3D(15.5, -10.0, 5.2, 4.8, 1.5, ph * 2.4, 5, tire, steel, steel, ph);

    // 2. Royal blue fabric padded backrest, seat cushion & front hanging panel!
    strong = true;
    box(-10.5, 0, 29.0 + bob, 1.6, 9.6, 9.6, blue, (x, y, z) => (Math.abs(z - 25.5 - bob) < 0.8 || Math.abs(z - 32.5 - bob) < 0.8) ? blueFold : blue);
    box(0.5, 0, 18.8 + bob, 10.5, 9.6, 1.8, blue);
    box(11.0, 0, 13.0 + bob, 1.2, 9.2, 4.4, blue);
    strong = false;

    // 3. Silver tubular metal frame, rear push handles, armrests, cross-brace & footrests!
    for (const s of [-1, 1]) {
      const sy = s * 10.2;
      // Rear push bar & upright post
      tubeSeg([-11.2, sy, 40.5 + bob], [-10.0, sy, 14.0 + bob], 1.4, steel);
      tubeSeg([-18.2, sy, 41.2 + bob], [-11.2, sy, 40.5 + bob], 1.65, dark);
      // Horizontal seat rail & lower frame rail
      tubeSeg([-10.0, sy, 18.2 + bob], [11.2, sy, 18.2 + bob], 1.35, steel);
      tubeSeg([-6.0, sy, 11.2 + bob], [14.5, sy, 11.2 + bob], 1.2, steel);
      // Front angled leg hanger & flat footrest plate
      tubeSeg([11.2, sy, 18.2 + bob], [17.8, sy, 5.5 + bob], 1.25, steel);
      box(20.6, s * 6.5, 5.0 + bob, 3.4, 3.2, 0.9, dark);
      // Armrest bar & front upright support
      tubeSeg([-9.8, sy, 26.5 + bob], [9.5, sy, 26.5 + bob], 1.6, dark);
      tubeSeg([9.0, sy, 26.5 + bob], [9.0, sy, 18.2 + bob], 1.2, steel);
      // Front caster fork arm
      tubeSeg([14.5, sy, 11.2 + bob], [15.5, s * 10.0, 5.2], 1.2, steel);
    }
    // Cross-brace bars beneath seat
    tubeSeg([-2.0, -9.5, 11.2 + bob], [4.0, 9.5, 17.8 + bob], 1.1, steel);
    tubeSeg([-2.0, 9.5, 11.2 + bob], [4.0, -9.5, 17.8 + bob], 1.1, steel);

    // 4. Near-side large spoked wheel & front caster wheel!
    wheel3D(-6, 12.5, 13.5, 12.6, 2.5, ph, 8, tire, steel, steel, ph);
    wheel3D(15.5, 10.0, 5.2, 4.8, 1.6, ph * 2.4, 5, tire, steel, steel, ph);

    const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // Depth-buffered 3D wheel tires, rims & rotating spokes!
    for (const [a, b, c, rad] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const rInt = Math.floor(rad);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const cx0 = Math.round(a[0] + (b[0] - a[0]) * u);
        const cy0 = Math.round(a[1] + (b[1] - a[1]) * u);
        const dv = a[2] + (b[2] - a[2]) * u;
        for (let dy = -rInt; dy <= rInt; dy++) {
          for (let dx = -rInt; dx <= rInt; dx++) {
            if (dx * dx + dy * dy > rad * rad) continue;
            const x = cx0 + dx, y = cy0 + dy;
            if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
            const i = y * size + x;
            if (dv > dep[i]) {
              dep[i] = dv;
              col[i] = c;
              lin[i] = tire[0];
              oid[i] = 900;
            }
          }
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] < 900) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return med_wheelchair_blue_iso;
}
]);
