window.pixelBatch("7441-iso",[
function(){
const coral_bubble_heal_fx_iso = (() => {
  // 珊瑚色の優しい泡が昇る回復光　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, hi) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = [64, 24, 46], L = hi || [255, 245, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.42), mix(b, L, 0.78)].map(pack);
  }

  const OUT = hx("#381b2d"), OUT_SOFT = hx("#633045"), WHITE = hx("#fffefd");
  const coralMat = ramp("#f07c70", 0.48);
  const pinkMat = ramp("#f79a9d", 0.44);
  const pearlMat = ramp("#ffd0c4", 0.36);
  const crossMat = ramp("#ffe4d6", 0.38, [255, 254, 242]);
  const goldMat = ramp("#ffc68f", 0.38, [255, 252, 224]);
  const ribbonMat = ramp("#f3897b", 0.48);
  const rimGold = hx("#fff1c9"), glintC = hx("#ffece4");

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], sparks = [];
  function addPrim(o) { prims.push(o); }

  function hitBox(p, ox, oy, oz, dx, dy, dz) {
    const cx = p.c[0], cy = p.c[1], cz = p.c[2], a = p.a, b = p.b, c = p.h;
    const pl = [
      1, 0, 0, cx + a, -1, 0, 0, -(cx - a),
      0, 1, 0, cy + b, 0, -1, 0, -(cy - b),
      0, 0, 1, cz + c, 0, 0, -1, -(cz - c)
    ];
    let lo = -1e9, hi = 1e9, bi = -1;
    for (let i = 0; i < 24; i += 4) {
      const den = pl[i] * dx + pl[i + 1] * dy + pl[i + 2] * dz;
      const num = pl[i + 3] - (pl[i] * ox + pl[i + 1] * oy + pl[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return null;
      if (hi < lo) return null;
    }
    if (bi < 0) return null;
    return [hi, pl[bi], pl[bi + 1], pl[bi + 2]];
  }

  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = (ox - p.c[0]) / p.rx, y = (oy - p.c[1]) / p.ry, z = (oz - p.c[2]) / p.rz;
    const ex = dx / p.rx, ey = dy / p.ry, ez = dz / p.rz;
    const A = ex * ex + ey * ey + ez * ez;
    const B = x * ex + y * ey + z * ez;
    const C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return null;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / p.rx, ny = (y + s * ey) / p.ry, nz = (z + s * ez) / p.rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    return [s, nx / l, ny / l, nz / l];
  }

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function bubblePat(mat) {
    return (nx, ny, nz, l, sx, sy) => {
      const nv = Math.max(0, (nx + ny + nz) / 1.732);
      const spec = -nx * 0.45 + ny * 0.52 + nz * 0.72;
      if (spec > 0.89) return WHITE;
      if (spec > 0.74) return mat[4];
      if (nv < 0.28) return mat[1];
      if (nv < 0.45 && (nx * 0.5 - ny * 0.5 - nz * 0.7 > 0.15)) return mat[4];
      const dith = (BAYER[(sy & 3) * 4 + (sx & 3)] / 16 - 0.5) * 0.12;
      return mat[shade(l + dith + (1 - nv) * 0.18)];
    };
  }

  function buildCross(t, ph) {
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const lift = Math.sin(ph * 2) * 1.4;
    const arm = 9.6 + pulse * 1.3;
    const th = 2.6 + pulse * 0.4;
    const dp = 1.9 + pulse * 0.3;
    // Rotate + cross cleanly facing camera-front (+y/+x diagonal) so the "+" silhouette is unmistakable!
    const M = Rz(-Math.PI * 0.25 + Math.sin(ph) * 0.10);
    const cPos = [0, 0, 5 + lift];
    const crossCol = (nx, ny, nz, l, sx, sy, lx, ly, lz) => {
      const dist = Math.hypot(lx, ly, lz) / arm;
      if (dist < 0.30) return WHITE;
      if (dist < 0.52) return rimGold;
      if (l > 0.72) return WHITE;
      if (l > 0.40) return crossMat[4];
      if (l > 0.0) return crossMat[3];
      return crossMat[1];
    };
    // Horizontal bar (along local X = screen left-right) + vertical bar (local Z = screen up-down)
    addPrim({ k: 0, c: [0, 0, 0], a: arm, b: dp, h: th, M, t: cPos, r: Math.hypot(arm, dp, th), id: 10, hard: 1, mat: crossMat, pat: crossCol });
    addPrim({ k: 0, c: [0, 0, 0], a: th, b: dp, h: arm, M, t: cPos, r: Math.hypot(th, dp, arm), id: 10, hard: 1, mat: crossMat, pat: crossCol });
    // Center bright pearl jewel core
    addPrim({ k: 1, c: cPos, rx: 2.8 + pulse * 0.4, ry: 2.8 + pulse * 0.4, rz: 2.8 + pulse * 0.4, r: 3.4, id: 11, hard: 0, mat: goldMat, pat: (nx, ny, nz, l) => l > 0.25 ? WHITE : rimGold });
  }

  function addSwirlRing(ph) {
    // Rising elliptical 3D coral energy swirl ribbon below the cross
    const cnt = 28;
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + ph;
      const rad = 17.5 + Math.sin(a * 2 - ph * 2) * 1.6;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      const z = -12.5 + Math.sin(a * 3 + ph * 2) * 1.8;
      const rr = 1.9 + 0.5 * Math.sin(a * 2 + ph * 2);
      addPrim({
        k: 1, c: [x, y, z], rx: rr, ry: rr, rz: rr * 0.8, r: rr + 0.5, id: 20, hard: 0,
        mat: i % 3 === 0 ? goldMat : ribbonMat,
        pat: (nx, ny, nz, l) => {
          if (l > 0.78) return i % 3 === 0 ? WHITE : glintC;
          return (i % 3 === 0 ? goldMat : ribbonMat)[shade(l)];
        }
      });
    }
    // Inner ascending subtle halo beads orbiting mid-height
    for (let i = 0; i < 6; i++) {
      const a = ph + i * Math.PI / 3;
      const rx = 14.2 + Math.sin(ph * 2 + i) * 1.2;
      const x = Math.cos(a) * rx;
      const y = Math.sin(a) * rx;
      const z = 4.0 + Math.sin(a * 2 + ph * 2) * 3.5;
      addPrim({ k: 1, c: [x, y, z], rx: 1.7, ry: 1.7, rz: 1.7, r: 2, id: 30 + i, hard: 0, mat: i % 2 ? goldMat : pearlMat, pat: (nx, ny, nz, l) => l > 0.45 ? WHITE : rimGold });
    }
  }

  const BUBBLES = [
    { ang: 0.25, rad: 15.5, r: 5.2, off: 0.05, mat: coralMat },
    { ang: 2.35, rad: 16.5, r: 5.6, off: 0.24, mat: pinkMat },
    { ang: 4.10, rad: 14.8, r: 4.4, off: 0.42, mat: pearlMat },
    { ang: 1.25, rad: 16.2, r: 4.7, off: 0.61, mat: coralMat },
    { ang: 3.25, rad: 13.0, r: 4.0, off: 0.79, mat: pinkMat },
    { ang: 5.25, rad: 17.5, r: 3.6, off: 0.53, mat: pearlMat },
    { ang: 0.85, rad: 18.2, r: 3.4, off: 0.14, mat: pinkMat },
    { ang: 2.85, rad: 16.0, r: 3.7, off: 0.89, mat: coralMat },
    { ang: 4.75, rad: 12.2, r: 3.2, off: 0.34, mat: pearlMat }
  ];

  function addSpark(p, r, c) {
    const s = proj(p[0], p[1], p[2]);
    sparks.push([Math.round(s[0]), Math.round(s[1]), r, c]);
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    prims = []; sparks = [];
    addSwirlRing(ph);
    buildCross(t, ph);
    for (let i = 0; i < BUBBLES.length; i++) {
      const b = BUBBLES[i];
      const u = (t / N + b.off) % 1;
      const a = b.ang + Math.sin(u * Math.PI * 2) * 0.22;
      const x = Math.cos(a) * b.rad;
      const y = Math.sin(a) * b.rad;
      const z = -15 + u * 37;
      const sc = u < 0.12 ? 0.58 + u / 0.12 * 0.42 : u > 0.88 ? 1.0 - (u - 0.88) / 0.12 * 0.45 : 1.0;
      const rr = Math.max(2.1, b.r * sc);
      addPrim({ k: 1, c: [x, y, z], rx: rr, ry: rr, rz: rr, r: rr + 0.5, id: 50 + i, hard: 1, mat: b.mat, pat: bubblePat(b.mat) });
    }
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const sp1 = Math.max(0, Math.sin(ph * 2 + 0.5));
    const sp2 = Math.max(0, Math.sin(ph * 2 + 2.7));
    const sp3 = Math.max(0, Math.sin(ph * 2 + 4.5));
    if (sp1 > 0.25) addSpark([-13, -10, 18], Math.round(1 + sp1 * 2.2), rimGold);
    if (sp2 > 0.25) addSpark([14, -9, 17], Math.round(1 + sp2 * 2.0), glintC);
    if (sp3 > 0.25) addSpark([13, 12, -5], Math.round(1 + sp3 * 1.8), rimGold);
    addSpark([-4, -14, 24], 1 + Math.round(pulse), glintC);
    addSpark([4, 15, -14], 1 + Math.round(1 - pulse), rimGold);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bc = p.t ? p.t : p.c;
      const bx = OX + (bc[0] - bc[1]), by = OY + (bc[0] + bc[1]) * 0.5 - bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(S - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(S - 4, Math.ceil(by + ry));
      const far = bc[0] + bc[1] + bc[2] + p.r * 1.75;
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
          if (M) {
            const tx = p.t[0], ty = p.t[1], tz = p.t[2];
            const ax = X0 - tx, ay = Y0 - ty, az = -tz;
            ox = M[0] * ax + M[3] * ay + M[6] * az;
            oy = M[1] * ax + M[4] * ay + M[7] * az;
            oz = M[2] * ax + M[5] * ay + M[8] * az;
            dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
          }
          const h = p.k === 0 ? hitBox(p, ox, oy, oz, dx, dy, dz) : hitEll(p, ox, oy, oz, dx, dy, dz);
          if (!h) continue;
          const dv = X0 + Y0 + 3 * h[0];
          if (dv <= dep[i]) continue;
          let nx = h[1], ny = h[2], nz = h[3];
          const lx = ox + h[0] * dx, ly = oy + h[0] * dy, lz = oz + h[0] * dz;
          if (M) {
            const tx = nx, ty = ny, tz = nz;
            nx = M[0] * tx + M[1] * ty + M[2] * tz;
            ny = M[3] * tx + M[4] * ty + M[5] * tz;
            nz = M[6] * tx + M[7] * ty + M[8] * tz;
          }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.hard;
          col[i] = p.pat ? p.pat(nx, ny, nz, l, x, y, lx, ly, lz) : p.mat[shade(l)];
          lin[i] = p.id >= 50 ? OUT_SOFT : p.mat[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.5 : 8)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) continue;
      buf[sy * S + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        if (sx - k >= 2) buf[sy * S + sx - k] = cc;
        if (sx + k <= S - 3) buf[sy * S + sx + k] = cc;
        if (sy - k >= 2) buf[(sy - k) * S + sx] = cc;
        if (sy + k <= S - 3) buf[(sy + k) * S + sx] = cc;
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
return coral_bubble_heal_fx_iso;
},
function(){
const aurora_ice_halo_sun_iso = (() => {
  // 光の輪と十字が輝く氷晶の太陽　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#28284a"), OUT_ICE = hx("#404878"), WHITE = hx("#fffefd");
  const SUN = [hx("#d97b1e"), hx("#f5a623"), hx("#ffd14a"), hx("#ffec87"), hx("#fff9cc")];
  const ICE = [hx("#5aa8de"), hx("#6eb8e8"), hx("#9ee0f7"), hx("#d6f6ff"), WHITE];
  const RAINBOW = [rgb("#ffc79e"), rgb("#ffe08a"), rgb("#a8f0d8"), rgb("#9ee0f7"), rgb("#cdb4f6"), rgb("#ffb5c8")];
  const PINK = hx("#ffb5c8"), GOLD = hx("#ffe08a"), SKY = hx("#89d0f5"), SUN4 = hx("#fff9cc");
  const LX = -0.3, LY = 0.45, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);

  // Build orthonormal halo frame whose normal faces roughly toward camera (1,1,1), slightly tilted for 3D depth!
  function norm3(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  const hZ = norm3([0.78, 0.42, 0.46]); // slightly angled off-camera so ring displays clear 3D perspective & thickness
  const hX = norm3(cross3([0, 0, 1], hZ));
  const hY = cross3(hZ, hX);
  const HALO_M = [hX[0], hY[0], hZ[0], hX[1], hY[1], hZ[1], hX[2], hY[2], hZ[2]];

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }
  function toWorld(M, x, y, z) {
    return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];
  }

  let prims = [], sparks = [];
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = (ox - p.c[0]) / p.rx, y = (oy - p.c[1]) / p.ry, z = (oz - p.c[2]) / p.rz;
    const ex = dx / p.rx, ey = dy / p.ry, ez = dz / p.rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return null;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / p.rx, ny = (y + s * ey) / p.ry, nz = (z + s * ez) / p.rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    return [s, nx / l, ny / l, nz / l];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  const OCT = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) OCT.push(sx, sy, sz, 1);
  function hitOct(rx, ry, rz, ox, oy, oz, dx, dy, dz) {
    let lo = -1e9, hi = 1e9, bi = -1;
    const ix = ox / rx, iy = oy / ry, iz = oz / rz;
    const idx = dx / rx, idy = dy / ry, idz = dz / rz;
    for (let i = 0; i < 32; i += 4) {
      const den = OCT[i] * idx + OCT[i + 1] * idy + OCT[i + 2] * idz;
      const num = OCT[i + 3] - (OCT[i] * ix + OCT[i + 1] * iy + OCT[i + 2] * iz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    const nx = OCT[bi] / rx, ny = OCT[bi + 1] / ry, nz = OCT[bi + 2] / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = hi; hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  const RING_R = 17.5;
  const RING_N = 28;
  const RING_PTS = [];
  const RAINBOW_HI = RAINBOW.map(c => pack(mix(c, [255, 254, 253], 0.58)));
  const RAINBOW_MID = RAINBOW.map(pack);
  const RAINBOW_DK = RAINBOW.map(c => pack(mix(c, [64, 72, 120], 0.34)));
  for (let i = 0; i < RING_N; i++) {
    const a = (i / RING_N) * Math.PI * 2;
    RING_PTS.push([a, toWorld(HALO_M, Math.cos(a) * RING_R, Math.sin(a) * RING_R, 0)]);
  }

  function stampSphere(cx, cy, cz, r, id, hiC, midC, dkC, shim) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const xa = Math.max(3, Math.floor(bx - r * 1.42 - 1)), xb = Math.min(S - 4, Math.ceil(bx + r * 1.42 + 1));
    const ya = Math.max(3, Math.floor(by - r * 1.23 - 1)), yb = Math.min(S - 4, Math.ceil(by + r * 1.23 + 1));
    const far = cx + cy + cz + r * 1.75;
    const rr = r * r;
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.5 - OY, row = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ex = X0 - cx, ey = Y0 - cy, ez = -cz;
        const B = ex + ey + ez, C = ex * ex + ey * ey + ez * ez - rr;
        const D = B * B - 3 * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / 3;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const l = ((ex + s) * LX + (ey + s) * LY + (ez + s) * LZ) / (r * LL);
        dep[i] = dv; oid[i] = id;
        col[i] = (shim && l > 0.25) ? WHITE : l > 0.58 ? hiC : l > 0.05 ? midC : dkC;
        lin[i] = SKY;
      }
    }
  }

  function stampOct(rx, ry, rz, M, tpos, id, mode, tint) {
    const bx = OX + (tpos[0] - tpos[1]), by = OY + (tpos[0] + tpos[1]) * 0.5 - tpos[2];
    const rm = Math.max(rx, ry, rz) + 0.5;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42 - 1)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42 + 1));
    const ya = Math.max(3, Math.floor(by - rm * 1.23 - 1)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23 + 1));
    const far = tpos[0] + tpos[1] + tpos[2] + rm * 1.75;
    const dx = M ? M[0] + M[3] + M[6] : 1;
    const dy = M ? M[1] + M[4] + M[7] : 1;
    const dz = M ? M[2] + M[5] + M[8] : 1;
    const tx0 = tpos[0], ty0 = tpos[1], tz0 = tpos[2];
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.5 - OY, row = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let ox = X0 - tx0, oy = Y0 - ty0, oz = -tz0;
        if (M) {
          const ax = ox, ay = oy, az = oz;
          ox = M[0] * ax + M[3] * ay + M[6] * az;
          oy = M[1] * ax + M[4] * ay + M[7] * az;
          oz = M[2] * ax + M[5] * ay + M[8] * az;
        }
        if (!hitOct(rx, ry, rz, ox, oy, oz, dx, dy, dz)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) {
          const tx = nx, ty = ny, tz = nz;
          nx = M[0] * tx + M[1] * ty + M[2] * tz;
          ny = M[3] * tx + M[4] * ty + M[5] * tz;
          nz = M[6] * tx + M[7] * ty + M[8] * tz;
        }
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        dep[i] = dv; oid[i] = id;
        if (mode === 0) col[i] = l > 0.65 ? WHITE : l > 0.28 ? ICE[3] : l > -0.15 ? ICE[2] : ICE[1];
        else if (mode === 1) col[i] = l > 0.2 ? SUN4 : GOLD;
        else if (mode === 2) col[i] = l > 0.65 ? WHITE : l > 0.15 ? SUN4 : tint;
        else col[i] = l > 0.45 ? WHITE : l > -0.1 ? ICE[3] : ICE[1];
        lin[i] = OUT_ICE;
      }
    }
  }

  const M_PILLAR_H = mul(Rz(-Math.PI * 0.25), Rx(Math.PI * 0.5));
  const M_PILLAR_D1 = mul(Rz(Math.PI * 0.25), Ry(Math.PI * 0.25));
  const M_PILLAR_D2 = mul(Rz(-Math.PI * 0.25), Ry(-Math.PI * 0.25));
  const ORIGIN = [0, 0, 0];

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const pulse = Math.sin(ph * 2);
    sparks = [];
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 1. Angled circular 3D rainbow ice halo ring surrounding the sun
    for (let i = 0; i < RING_N; i++) {
      const a = RING_PTS[i][0], wp = RING_PTS[i][1];
      const shimmer = 0.5 + 0.5 * Math.sin(a * 8 - ph * 2);
      const hue = ((a + Math.PI) / (Math.PI * 2) * 3 + ph / (Math.PI * 2)) % 1;
      const idx = Math.floor(hue * 6 + 6) % 6;
      stampSphere(wp[0], wp[1], wp[2], 3.0 + (shimmer > 0.7 ? 0.25 : 0), 2, RAINBOW_HI[idx], RAINBOW_MID[idx], RAINBOW_DK[idx], shimmer > 0.75);
    }

    // 2. Central glowing golden sun sphere
    const sunR = 9.2 + pulse * 0.5;
    const sunRr = sunR * sunR;
    for (let y = 26; y <= 54; y++) {
      const sy = y + 0.5 - OY, row = y * S;
      for (let x = 26; x <= 54; x++) {
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const B = X0 + Y0, C = X0 * X0 + Y0 * Y0 - sunRr;
        const D = B * B - 3 * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / 3;
        const dv = X0 + Y0 + 3 * s;
        const i = row + x;
        if (dv <= dep[i]) continue;
        const nx = (X0 + s) / sunR, ny = (Y0 + s) / sunR, nz = s / sunR;
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        const nv = Math.max(0, (nx + ny + nz) / 1.732);
        const dvv = (1 - nv) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.14;
        dep[i] = dv; oid[i] = 1; lin[i] = SUN[0];
        col[i] = (dvv < 0.18 || (l > 0.85 && dvv < 0.45)) ? WHITE : dvv < 0.38 ? SUN[4] : dvv < 0.58 ? SUN[3] : dvv < 0.76 ? SUN[2] : dvv < 0.90 ? SUN[1] : SUN[0];
      }
    }

    // 3. Four crisp 3D cardinal & diagonal light-pillar crystal needles
    const pLen = 25.0 + pulse * 1.4, dLen = 15.5 + pulse * 1.0;
    stampOct(2.3, 2.3, pLen, null, ORIGIN, 3, 0, 0);
    stampOct(pLen, 2.2, 2.2, M_PILLAR_H, ORIGIN, 4, 0, 0);
    stampOct(dLen, 1.5, 1.5, M_PILLAR_D1, ORIGIN, 5, 1, 0);
    stampOct(dLen, 1.5, 1.5, M_PILLAR_D2, ORIGIN, 6, 1, 0);

    // 4. Four sundog diamond prism nodes anchored on the halo ring
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const wp = toWorld(HALO_M, Math.cos(a) * RING_R, Math.sin(a) * RING_R, 0);
      const nr = 3.5 + pulse * 0.4;
      stampOct(nr, nr, nr * 1.15, Rz(ph * 0.5 + i), wp, 10 + i, 2, i === 1 ? PINK : i === 3 ? GOLD : ICE[2]);
    }

    // 5. Eight spinning ice crystals orbiting along the halo ring
    for (let i = 0; i < 8; i++) {
      const a = ph + i * Math.PI / 4 + Math.PI / 8;
      const wp = toWorld(HALO_M, Math.cos(a) * RING_R, Math.sin(a) * RING_R, Math.sin(ph * 2 + i) * 1.4);
      const cr = (i % 2 === 0 ? 2.8 : 2.1) + Math.sin(ph * 3 + i * 1.2) * 0.4;
      stampOct(cr, cr, cr * 1.2, mul(Rz(ph * 2 + i), Rx(0.5)), wp, 20 + i, 3, 0);
      if (Math.sin(ph * 3 + i * 1.4) > 0.35) {
        const s = proj(wp[0], wp[1], wp[2]);
        sparks.push([Math.round(s[0]), Math.round(s[1]), 2, ICE[2]]);
      }
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      if (sx < 4 || sy < 4 || sx > S - 5 || sy > S - 5) continue;
      buf[sy * S + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
        buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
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
return aurora_ice_halo_sun_iso;
},
function(){
const wooden_spring_caterpillar_iso = (() => {
  // ばね胴体が揺れる木製いもむし　12fps・24コマ（2:1アイソメ3D）
  const S = 80, N = 24, OX = 40, OY = 43;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 20, 42], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }

  const OUT = hx("#261724"), WHITE = hx("#fffefd"), CHEEK = hx("#ff9ea8");
  const red = ramp("#e65045", 0.52);
  const yellow = ramp("#ffc438", 0.46);
  const green = ramp("#5cb85c", 0.50);
  const wood = ramp("#b87c52", 0.54);
  const metal = ramp("#9aa8bf", 0.55);
  const blue = ramp("#528cd4", 0.50);
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  let prims = [], stamps = [], lines = [];
  function sphere(cx, cy, cz, r, mat, id, h, grain) {
    prims.push({ k: 0, c: [cx, cy, cz], rx: r, ry: r, rz: r, r: r + 0.4, mat, id, hard: h ? 1 : 0, grain: !!grain });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, id, h) {
    prims.push({ k: 0, c: [cx, cy, cz], rx, ry, rz, r: Math.max(rx, ry, rz) + 0.4, mat, id, hard: h ? 1 : 0, grain: false });
  }

  function addSpring3D(a, b, coils, amp, id) {
    const steps = coils * 10;
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const ang = u * coils * Math.PI * 2;
      const x = a[0] + dx * u;
      const y = a[1] + dy * u + Math.cos(ang) * amp;
      const z = a[2] + dz * u + Math.sin(ang) * amp;
      sphere(x, y, z, 1.35, metal, id, 0, false);
    }
  }

  function addWheel(cx, cy, cz, r, id) {
    // Disc wheel aligned perpendicular to y axis (rolling along x axis!)
    for (const off of [-0.9, 0.9]) {
      ell(cx, cy + off, cz, r, 1.25, r, wood, id, 1);
    }
    ell(cx, cy, cz, r * 0.45, 2.3, r * 0.45, yellow, id + 1, 0);
  }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    // Energetic inching-wave bounce along isometric X axis with open visible gaps for metal springs!
    const wave = Math.sin(ph);
    const x0 = -18.5 + Math.cos(ph) * 1.4;
    const z0 = 2.0 + Math.sin(ph) * 4.5;
    const x1 = -4.2 + Math.cos(ph - 0.8) * 1.0;
    const z1 = 5.8 + Math.sin(ph - 1.2) * 5.0;
    const x2 = 9.8 - Math.cos(ph - 1.5) * 1.0;
    const z2 = 2.2 + Math.sin(ph - 2.3) * 5.0;
    const x3 = 22.0 - Math.cos(ph - 2.0) * 1.4;
    const z3 = 4.2 + Math.sin(ph - 3.2) * 4.0;

    const head = [x0, 0, z0];
    const b1 = [x1, 0, z1];
    const b2 = [x2, 0, z2];
    const tail = [x3, 0, z3];

    // Blue wooden tail knob
    sphere(tail[0] + 4.4, 0.2, tail[2] + 1.5, 2.0, blue, 41, 1, false);
    // Wooden antennae behind red head with yellow knobs
    const a1 = [head[0] - 2.0 - wave * 1.1, -2.8, head[2] + 12.6];
    const a2 = [head[0] + 1.5 + Math.cos(ph) * 0.9, 2.4, head[2] + 11.8];
    lines.push([proj(head[0] - 1, -1.8, head[2] + 5.0), proj(a1[0], a1[1], a1[2]), wood[1]]);
    lines.push([proj(head[0] + 1, 1.8, head[2] + 5.0), proj(a2[0], a2[1], a2[2]), wood[1]]);
    sphere(a1[0], a1[1], a1[2], 2.2, yellow, 51, 1, true);
    sphere(a2[0], a2[1], a2[2], 2.1, yellow, 52, 1, true);

    // 3D coiled metallic springs visibly bridging REAL open air gaps between colored wooden balls!
    addSpring3D([head[0] + 5.5, 0, head[2] - 0.2], [b1[0] - 4.0, 0, b1[2] - 0.2], 3, 2.9, 21);
    addSpring3D([b1[0] + 4.0, 0, b1[2] - 0.2], [b2[0] - 3.8, 0, b2[2] - 0.2], 3, 2.9, 22);
    addSpring3D([b2[0] + 3.8, 0, b2[2] - 0.2], [tail[0] - 3.4, 0, tail[2] - 0.2], 3, 2.6, 23);

    // Wooden segment spheres (compact enough that coiled springs shine between them!)
    sphere(head[0], 0, head[2], 6.8, red, 10, 1, true);
    sphere(b1[0], 0, b1[2], 4.8, yellow, 11, 1, true);
    sphere(b2[0], 0, b2[2], 4.6, green, 12, 1, true);
    sphere(tail[0], 0, tail[2], 4.2, red, 13, 1, true);

    // Little pull-bead nose knob on front-left of head
    sphere(head[0] - 7.4, 0.2, head[2] - 0.4, 1.8, yellow, 55, 1, false);

    // Wooden dowel struts and rolling wheels snugly underneath each body ball
    for (const [seg, br, wr, id] of [[head, 6.4, 2.7, 61], [b1, 4.5, 2.4, 63], [tail, 4.0, 2.3, 65]]) {
      ell(seg[0], 0, seg[2] - br - 1.5, 1.25, 1.25, 2.2, wood, id - 1, 0);
      addWheel(seg[0], 0, seg[2] - br - 3.8, wr, id);
    }

    // Smiling eyes & rosy cheeks stamped on the visible front-left (+y) face of the red head
    const blink = t === 11 || t === 12;
    const faceL = proj(head[0] - 2.0, 6.5, head[2] + 0.8);
    const faceR = proj(head[0] + 2.4, 6.2, head[2] + 0.5);
    const smile = proj(head[0] + 0.2, 6.7, head[2] - 1.8);
    const cheek = proj(head[0] - 3.8, 5.9, head[2] - 1.0);
    if (blink) {
      stamps.push([Math.round(faceL[0]), Math.round(faceL[1]), faceL[2] + 5, [".#.", "#.#"], { "#": OUT }]);
      stamps.push([Math.round(faceR[0]), Math.round(faceR[1]), faceR[2] + 5, [".#.", "#.#"], { "#": OUT }]);
    } else {
      stamps.push([Math.round(faceL[0]), Math.round(faceL[1]), faceL[2] + 5, ["W#", "##"], { "#": OUT, "W": WHITE }]);
      stamps.push([Math.round(faceR[0]), Math.round(faceR[1]), faceR[2] + 5, ["W#", "##"], { "#": OUT, "W": WHITE }]);
    }
    stamps.push([Math.round(smile[0]), Math.round(smile[1]), smile[2] + 5, ["#..#", ".##."], { "#": OUT }]);
    stamps.push([Math.round(cheek[0]), Math.round(cheek[1]), cheek[2] + 5, ["PP"], { "P": CHEEK }]);
  }

  function render(t) {
    prims = []; stamps = []; lines = [];
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(S - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(S - 4, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const ex = (X0 - p.c[0]) / p.rx, ey = (Y0 - p.c[1]) / p.ry, ez = -p.c[2] / p.rz;
          const ax = 1 / p.rx, ay = 1 / p.ry, az = 1 / p.rz;
          const A = ax * ax + ay * ay + az * az;
          const B = ex * ax + ey * ay + ez * az;
          const C = ex * ex + ey * ey + ez * ez - 1;
          const D = B * B - A * C;
          if (D < 0) continue;
          const s = (-B + Math.sqrt(D)) / A;
          const dv = X0 + Y0 + 3 * s;
          if (dv <= dep[i]) continue;
          const nx0 = (ex + s * ax) / p.rx, ny0 = (ey + s * ay) / p.ry, nz0 = (ez + s * az) / p.rz;
          const nl = Math.hypot(nx0, ny0, nz0) || 1;
          const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
          let l = (nx * LX + ny * LY + nz * LZ) / LL;
          if (p.grain) l += Math.sin((ny * 2.5 + nz * 4.5) * 2.2) * 0.06;
          l += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.09;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.hard;
          col[i] = p.mat[shade(l)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [a, b, c] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n);
        const y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const d = a[2] + (b[2] - a[2]) * k / n;
        if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
        const i = y * S + x;
        if (!col[i] || dep[i] <= d + 3) {
          buf[i] = c;
          if (!col[i + 1] && !buf[i + 1]) buf[i + 1] = OUT;
        }
      }
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
        const i = y * S + x;
        if (col[i] && dep[i] <= sd) buf[i] = pal[ch];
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
return wooden_spring_caterpillar_iso;
},
function(){
const herb_poultice_cloth_iso = (() => {
  // 薬草を包んだ温湿布ボール　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 47;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 34, 38], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#2d2224"), MIST_OUT = hx("#4f735c"), MIST_A = hx("#edfbf0"), MIST_B = hx("#c4ebd0"), WHITE = hx("#fffefd");
  const cloth = ramp("#d9c2a3", 0.46);
  const herbStain = ramp("#86ad6d", 0.44);
  const twine = ramp("#9e6b3b", 0.52);
  const leaf = ramp("#5da652", 0.50);
  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  let mist = [];
  function drawEll(cx, cy, cz, rx, ry, rz, mat, id, pat) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rm = Math.max(rx, ry, rz) + 1;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    const ax = 1 / rx, ay = 1 / ry, az = 1 / rz;
    const A = ax * ax + ay * ay + az * az;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ex = (X0 - cx) / rx, ey = (Y0 - cy) / ry, ez = -cz / rz;
        const B = ex * ax + ey * ay + ez * az;
        const C = ex * ex + ey * ey + ez * ez - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const nx0 = (ex + s * ax) / rx, ny0 = (ey + s * ay) / ry, nz0 = (ez + s * az) / rz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const lx = X0 + s, ly = Y0 + s, lz = s;
        let l = (nx * LX + ny * LY + nz * LZ) / LL;
        dep[i] = dv; oid[i] = id;
        col[i] = pat ? pat(lx, ly, lz, nx, ny, nz, l, x, y) : mat[shade(l)];
        lin[i] = mat[0];
      }
    }
  }

  function addLeaf3D(base, dir, side, lenL, wid, id) {
    const steps = 12;
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const w = Math.sin(u * Math.PI) * wid;
      const cx = base[0] + dir[0] * u * lenL;
      const cy = base[1] + dir[1] * u * lenL;
      const cz = base[2] + dir[2] * u * lenL + Math.sin(u * Math.PI) * 1.4;
      drawEll(cx, cy, cz, w * 0.9, w * 0.9, 1.4, leaf, id, (lx, ly, lz, nx, ny, nz, l) => {
        if (Math.abs((lx - cx) * side[0] + (ly - cy) * side[1]) < 0.85) return leaf[4];
        return leaf[shade(l)];
      });
    }
  }

  function addSteamWisp(bx, by, bz, h, phase, side, amp) {
    const base = proj(bx, by, bz);
    for (let k = 0; k < h; k++) {
      const u = k / h;
      const cyc = (u - phase + 10) % 1;
      if (Math.sin(cyc * Math.PI * 2) < -0.05) continue;
      const fade = Math.sin(cyc * Math.PI);
      const x = Math.round(base[0] + Math.sin(u * 5.2 - phase * Math.PI * 2) * amp + side * (Math.sin(u * Math.PI) * 5.5));
      const y = Math.round(base[1] - k);
      mist.push([x, y, u > 0.35 ? MIST_A : MIST_B]);
      if (fade > 0.38 && u > 0.1 && u < 0.9) {
        mist.push([x + 1, y, MIST_A]);
        if (fade > 0.72) mist.push([x - 1, y, MIST_B]);
      }
    }
  }

  function render(t) {
    const ph = t / N;
    const sway = Math.sin(ph * Math.PI * 2) * 0.7;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0); mist = [];

    // 1. Main plump pear-shaped unbleached linen herb poultice ball (3D ellipsoid + woven texture + herbal bottom stain)
    drawEll(0, 0, -2.5, 16.8, 16.8, 14.5, cloth, 1, (lx, ly, lz, nx, ny, nz, l, sx, sy) => {
      const ang = Math.atan2(ly, lx);
      const weave = ((sx + sy) & 1) ? 0.04 : -0.04;
      const pleat = lz > 3 ? Math.sin(ang * 10) * 0.14 * ((lz - 3) / 11) : 0;
      const stainEdge = lz + Math.sin(ang * 4 + 0.5) * 2.0;
      const d = l + weave + pleat + (BAYER[(sy & 3) * 4 + (sx & 3)] / 16 - 0.5) * 0.09;
      if (stainEdge < -6.5) return herbStain[shade(d)];
      return cloth[shade(d)];
    });

    // 2. Plump gathered neck collar transitioning into top frill
    drawEll(0, 0, 12.2, 7.6, 7.6, 4.6, cloth, 2, (lx, ly, lz, nx, ny, nz, l) => {
      const ang = Math.atan2(ly, lx);
      return cloth[shade(l + Math.sin(ang * 9) * 0.12)];
    });

    // 3. Fluted pleated cloth crown handle fanning upward in 3D
    const lobes = 7;
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + 0.35;
      const rx = Math.cos(a) * 8.4 + sway * 0.4;
      const ry = Math.sin(a) * 8.4;
      drawEll(rx * 0.85, ry * 0.85, 19.5 + (i % 2) * 1.4, 4.4, 4.4, 6.8, cloth, 3, (lx, ly, lz, nx, ny, nz, l) => {
        const fold = Math.sin((Math.atan2(ly, lx) - a) * 6) * 0.24;
        return cloth[shade(l + fold + (lz - 16) * 0.03)];
      });
    }

    // 4. Multi-turn hemp twine cord wrapped tightly around the neck
    for (const tz of [10.4, 12.6, 14.8]) {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        drawEll(Math.cos(a) * 8.0, Math.sin(a) * 8.0, tz, 1.85, 1.85, 1.5, twine, 10);
      }
    }
    // Twine knot & two hanging bow tails draping down front-left face
    drawEll(1.8, 8.8, 12.2, 2.2, 2.2, 2.2, twine, 11);
    for (let i = 1; i <= 5; i++) {
      drawEll(2.4 + i * 0.7, 9.1 + i * 0.6, 11.4 - i * 1.8, 1.35, 1.35, 1.35, twine, 12);
      drawEll(0.8 - i * 0.4, 9.4 + i * 0.5, 11.2 - i * 1.6, 1.3, 1.3, 1.3, twine, 13);
    }

    // 5. Two lush fresh green herb leaves tucked beside the twine tie
    addLeaf3D([5.5, 4.5, 13.8], [0.95, 0.25, 0.42 + sway * 0.05], [-0.25, 0.95], 14.0, 4.0, 20);
    addLeaf3D([-5.5, 3.5, 13.8], [-0.92, 0.30, 0.48 - sway * 0.05], [0.30, 0.92], 13.2, 3.8, 21);

    // 6. Soft billowing pale-green & white steam wisps curling up from both lower sides
    addSteamWisp(-16, 10, -10, 38, ph, -1, 3.0);
    addSteamWisp(16, -8, -10, 36, (ph + 0.5) % 1, 1, 3.0);
    addSteamWisp(-12, 16, -12, 26, (ph + 0.25) % 1, -0.7, 2.6);
    addSteamWisp(12, 12, -12, 26, (ph + 0.74) % 1, 0.7, 2.6);

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.2) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Airy warm green-white steam with soft sage outline drawn cleanly around edges
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + dx, y = my + dy;
        if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
        if (!buf[y * S + x]) buf[y * S + x] = MIST_OUT;
      }
    }
    for (const [mx, my, mc] of mist) {
      if (mx < 3 || my < 3 || mx > S - 4 || my > S - 4) continue;
      buf[my * S + mx] = mc;
    }
    // Tiny rising warmth beads gently tucked beneath lower sides
    const off1 = Math.floor(ph * 10) % 6;
    const off2 = (off1 + 3) % 6;
    const p1 = proj(-7, 13, -14 + off1 * 0.9);
    const p2 = proj(10, 9, -14 + off2 * 0.9);
    for (const [bx, by] of [[Math.round(p1[0]), Math.round(p1[1])], [Math.round(p2[0]), Math.round(p2[1])]]) {
      if (bx > 3 && by > 3 && bx < S - 4 && by < S - 4) {
        buf[by * S + bx] = WHITE;
        if (!buf[(by + 1) * S + bx]) buf[(by + 1) * S + bx] = MIST_OUT;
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
return herb_poultice_cloth_iso;
},
function(){
const pocket_star_tracker_iso = (() => {
  // 星を追尾する小型赤道儀ユニット　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 39, OY = 46;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 22, 42], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }

  const OUT = hx("#1d1626"), WHITE = hx("#fffefd");
  const red = ramp("#cf2d3d", 0.54);
  const blk = ramp("#34394f", 0.54);
  const sil = ramp("#adb8cf", 0.48);
  const wht = ramp("#e6ecf5", 0.36);
  const gold = ramp("#f0c450", 0.42);
  const ledOn = hx("#66e393"), ledOff = hx("#2c8a56"), sky = hx("#89d4ff"), starGold = hx("#ffe07d");
  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [];
  function hitBox(p, ox, oy, oz, dx, dy, dz) {
    const a = p.a, b = p.b, c = p.h;
    const pl = [
      1, 0, 0, a, -1, 0, 0, a,
      0, 1, 0, b, 0, -1, 0, b,
      0, 0, 1, c, 0, 0, -1, c
    ];
    let lo = -1e9, hi = 1e9, bi = -1;
    for (let i = 0; i < 24; i += 4) {
      const den = pl[i] * dx + pl[i + 1] * dy + pl[i + 2] * dz;
      const num = pl[i + 3] - (pl[i] * ox + pl[i + 1] * oy + pl[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return null;
      if (hi < lo) return null;
    }
    if (bi < 0) return null;
    return [hi, pl[bi], pl[bi + 1], pl[bi + 2]];
  }
  function hitCylZ(p, ox, oy, oz, dx, dy, dz) {
    const r = p.rad, z0 = -p.h, z1 = p.h;
    const A = dx * dx + dy * dy, B = ox * dx + oy * dy, C = ox * ox + oy * oy - r * r;
    if (A < 1e-9) return null;
    const D = B * B - A * C;
    if (D < 0) return null;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (z0 - oz) / dz, zb = (z1 - oz) / dz;
    if (za > zb) { const tmp = za; za = zb; zb = tmp; }
    const lo = sa > za ? sa : za;
    if (sb >= zb) {
      if (zb < lo) return null;
      return [zb, 0, 0, dz > 0 ? 1 : -1];
    }
    if (sb < lo) return null;
    const wx = ox + sb * dx, wy = oy + sb * dy;
    const l = Math.hypot(wx, wy) || 1;
    return [sb, wx / l, wy / l, 0];
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const ledB = Math.sin(ph * 4) > -0.2;
    prims = []; sparks = [];
    // 1. Machined silver dovetail tripod foot base
    prims.push({ k: 0, t: [0, 0, -14], a: 14, b: 11, h: 2.5, r: 19, id: 1, hard: 1, mat: sil });

    // 2. Main compact anodized crimson-red rectangular body
    prims.push({
      k: 0, t: [0, 0, -1], a: 14.5, b: 12.2, h: 11.5, r: 23, id: 2, hard: 1, mat: red,
      pat: (lx, ly, lz, nx, ny, nz, l) => {
        // Matte charcoal recessed front faceplate (+y side)
        if (ny > 0.5 && Math.abs(lx) < 11.2 && Math.abs(lz) < 8.5) {
          if (Math.abs(lx) > 9.0 && Math.abs(lz) > 6.2) return sil[3]; // corner bolts
          if (lx > -9.2 && lx < -6.2 && lz < -3.0 && lz > -6.0) return ledB ? ledOn : ledOff; // power LED
          if (lx > -8.6 && lx < -4.2 && lz > 2.2 && lz < 6.0) return Math.hypot(lx + 6.4, lz - 4.1) < 1.2 ? sky : blk[0]; // polar peephole
          if (lx > 4.5 && lx < 9.2 && lz < -2.6 && lz > -5.6) return lx > 6.8 ? red[3] : blk[0]; // slide switch
          return blk[shade(l)];
        }
        // Matte black rear corner trim (+x back accent)
        if (nx > 0.5 && lz < -7.5) return blk[shade(l)];
        return red[shade(l)];
      }
    });

    // 3. Matte black knurled side degree setting dial wheel protruding from right (+x) face!
    const dialM = Ry(Math.PI * 0.5);
    prims.push({
      k: 1, M: dialM, t: [15.5, 0, -1], rad: 9.8, h: 3.4, r: 11.5, id: 4, hard: 1, mat: blk,
      pat: (lx, ly, lz, nx, ny, nz, l) => {
        const ang = Math.atan2(ly, lx);
        const rad = Math.hypot(lx, ly);
        if (lz > 3.1) {
          // Silver degree scale ring with tick marks (strictly NO numbers!)
          if (rad < 2.8) return sil[shade(l + 0.2)];
          if (rad > 6.2 && rad < 8.8) return Math.abs(Math.sin(ang * 12)) > 0.88 ? WHITE : blk[0];
          return blk[shade(l)];
        }
        const knurl = Math.sin(ang * 16) > 0.25 ? 0.14 : -0.14;
        return blk[shade(l + knurl)];
      }
    });
    // Red pointer dot sitting right above the side degree wheel
    prims.push({ k: 0, t: [15.2, 0, 9.8], a: 1.4, b: 1.2, h: 1.2, r: 2.2, id: 5, hard: 1, mat: red });

    // 4. Stationary silver collar ring on TOP face supporting the white tracking shaft
    prims.push({ k: 1, t: [-1, 0, 11.2], rad: 10.6, h: 1.4, r: 11.2, id: 6, hard: 1, mat: sil });

    // 5. Smoothly rotating WHITE polar tracking flange & radial vanes (constant angular velocity!)
    const rotM = Rz(ph);
    prims.push({
      k: 1, M: rotM, t: [-1, 0, 14.0], rad: 9.2, h: 2.2, r: 10.0, id: 7, hard: 1, mat: wht,
      pat: (lx, ly, lz, nx, ny, nz, l) => {
        if (lz > 1.8) {
          const r = Math.hypot(lx, ly);
          const ang = Math.atan2(ly, lx);
          if (r > 2.8 && r < 8.6) {
            if (Math.abs(ang) < 0.22) return red[3]; // bold red index vane rotating smoothly!
            if (Math.abs(ang - Math.PI * 2 / 3) < 0.18 || Math.abs(ang + Math.PI * 2 / 3) < 0.18) return sil[1];
          }
        }
        return wht[shade(l)];
      }
    });

    // 6. Protruding central white rotating spindle shaft + brass alignment bolt orbiting flange
    prims.push({
      k: 1, M: rotM, t: [-1, 0, 18.8], rad: 4.3, h: 4.6, r: 6.8, id: 8, hard: 1, mat: wht,
      pat: (lx, ly, lz, nx, ny, nz, l) => {
        if (lz > 4.2 && lx > -0.6 && Math.abs(ly) < 0.9) return red[3];
        if (lz > 4.2 && Math.hypot(lx, ly) < 1.2) return blk[0];
        return wht[shade(l)];
      }
    });
    // Orbiting brass bolt & opposite silver bolt
    const bx = -1 + Math.cos(ph) * 6.8, by = Math.sin(ph) * 6.8;
    const bx2 = -1 - Math.cos(ph) * 6.8, by2 = -Math.sin(ph) * 6.8;
    prims.push({ k: 1, t: [bx, by, 16.5], rad: 1.7, h: 1.5, r: 2.5, id: 9, hard: 1, mat: gold });
    prims.push({ k: 1, t: [bx2, by2, 16.4], rad: 1.4, h: 1.2, r: 2.1, id: 10, hard: 1, mat: sil });

    // Subtle twinkling guiding stars tracked above the unit
    const tw1 = 0.5 + 0.5 * Math.sin(ph * 2);
    const tw2 = 0.5 + 0.5 * Math.cos(ph * 2 + 1.2);
    const s1 = proj(-18, 4, 24), s2 = proj(-2, -16, 26), s3 = proj(16, -12, 22);
    sparks.push([Math.round(s1[0]), Math.round(s1[1]), 1 + Math.round(tw1 * 1.8), starGold]);
    sparks.push([Math.round(s2[0]), Math.round(s2[1]), 1 + Math.round(tw2 * 1.5), sky]);
    sparks.push([Math.round(s3[0]), Math.round(s3[1]), 1 + Math.round(tw1 * 1.2), starGold]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx0 = OX + (p.t[0] - p.t[1]), by0 = OY + (p.t[0] + p.t[1]) * 0.5 - p.t[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx0 - rx)), xb = Math.min(S - 4, Math.ceil(bx0 + rx));
      const ya = Math.max(3, Math.floor(by0 - ry)), yb = Math.min(S - 4, Math.ceil(by0 + ry));
      const far = p.t[0] + p.t[1] + p.t[2] + p.r * 1.75;
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let ox = X0 - p.t[0], oy = Y0 - p.t[1], oz = -p.t[2], dx = 1, dy = 1, dz = 1;
          if (M) {
            const ax = ox, ay = oy, az = oz;
            ox = M[0] * ax + M[3] * ay + M[6] * az;
            oy = M[1] * ax + M[4] * ay + M[7] * az;
            oz = M[2] * ax + M[5] * ay + M[8] * az;
            dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
          }
          const h = p.k === 0 ? hitBox(p, ox, oy, oz, dx, dy, dz) : hitCylZ(p, ox, oy, oz, dx, dy, dz);
          if (!h) continue;
          const dv = X0 + Y0 + 3 * h[0];
          if (dv <= dep[i]) continue;
          let nx = h[1], ny = h[2], nz = h[3];
          const lx = ox + h[0] * dx, ly = oy + h[0] * dy, lz = oz + h[0] * dz;
          if (M) {
            const tx = nx, ty = ny, tz = nz;
            nx = M[0] * tx + M[1] * ty + M[2] * tz;
            ny = M[3] * tx + M[4] * ty + M[5] * tz;
            nz = M[6] * tx + M[7] * ty + M[8] * tz;
          }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.hard;
          col[i] = p.pat ? p.pat(lx, ly, lz, nx, ny, nz, l) : p.mat[shade(l)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.4) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      if (sx < 4 || sy < 4 || sx > S - 5 || sy > S - 5) continue;
      buf[sy * S + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
        buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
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
return pocket_star_tracker_iso;
},
function(){
const table_tennis_score_flip_iso = (() => {
  // めくる卓球の赤青得点フリップ（文字なし）　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 46;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [26, 20, 36], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }

  const OUT = hx("#1a1524"), WHITE = hx("#fffefd"), PAPER = hx("#dce3f0"), PAPER_DK = hx("#aeb8cc"), SPARK = hx("#ffe375");
  const stand = ramp("#323447", 0.50);
  const silver = ramp("#b8c4d9", 0.50);
  const redC = ramp("#d93d47", 0.48);
  const blueC = ramp("#3376db", 0.48);
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  let prims = [], sparks = [];
  function polyPlanesYZ(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ey = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ey, ez); ey /= l; ez /= l;
      const a = ez, b = -ey, d = a * p[0] + b * p[1];
      out.push(0, a, b, d);
    }
    return out;
  }
  function addBox(cx, cy, cz, a, b, c, M, t, mat, id, pat) {
    prims.push({ k: 0, cx, cy, cz, a, b, h: c, c: [cx, cy, cz], M, t, r: Math.hypot(a, b, c) + 0.4, mat, id, hard: 1, pat });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, id) {
    prims.push({ k: 1, c: [cx, cy, cz], rx, ry, rz, r: Math.max(rx, ry, rz) + 0.4, mat, id, hard: 1 });
  }
  function cardPat(rampCol) {
    // Clean border frame card design (STRICTLY NO text or digits!)
    return (lx, ly, lz, nx, ny, nz, l) => {
      if (ny > 0.5) {
        const u = Math.abs(lx) / 7.5, v = Math.abs(lz + 10.2) / 9.8;
        if (lz > -2.1 && (Math.abs(lx + 4.0) < 1.0 || Math.abs(lx - 4.0) < 1.0)) return stand[0]; // punch holes
        if (u > 0.85 || v > 0.85) return rampCol[0];
        if (Math.abs(u - 0.72) < 0.08 && v <= 0.76) return WHITE;
        if (Math.abs(v - 0.70) < 0.07 && u <= 0.76) return WHITE;
        return rampCol[shade(l)];
      }
      if (ny < -0.5) return PAPER;
      return PAPER_DK;
    };
  }
  const TILT_F = 0.42;
  const SLOPE_M = Rx(TILT_F);
  const PAPER_MAT = [PAPER_DK, PAPER, PAPER, WHITE, WHITE];
  const RED_PAT = cardPat(redC);
  const BLUE_PAT = cardPat(blueC);
  const FLIP_PAT = (lx, ly, lz, nx, ny, nz, l) => {
    if (ny > 0.5) return BLUE_PAT(lx, ly, lz, nx, ny, nz, l);
    if (ny < -0.5) {
      const u = Math.abs(lx) / 7.5, v = Math.abs(lz + 10.2) / 9.8;
      return (u > 0.84 || v > 0.84) ? PAPER_DK : PAPER;
    }
    return WHITE;
  };
  const PL_TRI = polyPlanesYZ([[-10.5, -11.5], [10.5, -11.5], [0, 12.0]]).concat([1, 0, 0, 18.5, -1, 0, 0, 18.5]);
  const TRI_DEN = new Float32Array(PL_TRI.length / 4);
  const TRI_NL = new Float32Array(PL_TRI.length / 4);
  for (let k = 0; k < PL_TRI.length; k += 4) {
    TRI_DEN[k >> 2] = PL_TRI[k] + PL_TRI[k + 1] + PL_TRI[k + 2];
    TRI_NL[k >> 2] = Math.hypot(PL_TRI[k], PL_TRI[k + 1], PL_TRI[k + 2]);
  }
  const RING_XS = [-13.2, -5.6, 5.6, 13.2];
  const RING_OFF = [];
  for (let i = 0; i < 6; i++) {
    const a = -0.25 + i / 5 * (Math.PI * 1.35);
    RING_OFF.push([Math.cos(a) * 2.5, Math.sin(a) * 2.5]);
  }

  function drawTri(tp0, tp1, tp2) {
    const bx = OX + (tp0 - tp1), by = OY + (tp0 + tp1) * 0.5 - (tp2 - 2);
    const xa = Math.max(3, Math.floor(bx - 35)), xb = Math.min(S - 4, Math.ceil(bx + 35));
    const ya = Math.max(3, Math.floor(by - 30)), yb = Math.min(S - 4, Math.ceil(by + 30));
    const linC = stand[0];
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.5 - OY, row = y * S;
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = X0 - tp0, oy = Y0 - tp1, oz = -tp2;
        let lo = -1e9, hi = 1e9, bi = -1;
        for (let k = 0; k < 20; k += 4) {
          const den = TRI_DEN[k >> 2];
          const num = PL_TRI[k + 3] - (PL_TRI[k] * ox + PL_TRI[k + 1] * oy + PL_TRI[k + 2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { bi = -1; break; }
          if (hi < lo) { bi = -1; break; }
        }
        if (bi < 0) continue;
        const dv = X0 + Y0 + 3 * hi, i = row + x;
        if (dv <= dep[i]) continue;
        const nl = TRI_NL[bi >> 2];
        const l = (PL_TRI[bi] * LX + PL_TRI[bi + 1] * LY + PL_TRI[bi + 2] * LZ) / (nl * LL);
        dep[i] = dv; oid[i] = 1; hard[i] = 1;
        col[i] = stand[shade(l)]; lin[i] = linC;
      }
    }
  }

  function drawBox(cx, cy, cz, a, b, h, M, tp0, tp1, tp2, mat, id, patMode) {
    const cx0 = M ? M[0] * cx + M[1] * cy + M[2] * cz + tp0 : cx + tp0;
    const cy0 = M ? M[3] * cx + M[4] * cy + M[5] * cz + tp1 : cy + tp1;
    const cz0 = M ? M[6] * cx + M[7] * cy + M[8] * cz + tp2 : cz + tp2;
    const r = Math.hypot(a, b, h) + 0.4;
    const bx = OX + (cx0 - cy0), by = OY + (cx0 + cy0) * 0.5 - cz0;
    const xa = Math.max(3, Math.floor(bx - r * 1.42 - 1)), xb = Math.min(S - 4, Math.ceil(bx + r * 1.42 + 1));
    const ya = Math.max(3, Math.floor(by - r * 1.23 - 1)), yb = Math.min(S - 4, Math.ceil(by + r * 1.23 + 1));
    const far = cx0 + cy0 + cz0 + r * 1.75;
    const dx = M ? M[0] + M[3] + M[6] : 1;
    const dy = M ? M[1] + M[4] + M[7] : 1;
    const dz = M ? M[2] + M[5] + M[8] : 1;
    const invDx = Math.abs(dx) > 1e-9 ? 1 / dx : 0;
    const invDy = Math.abs(dy) > 1e-9 ? 1 / dy : 0;
    const invDz = Math.abs(dz) > 1e-9 ? 1 / dz : 0;
    const linC = mat[0];
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.5 - OY, row = y * S;
      for (let x = xa; x <= xb; x++) {
        const i = row + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let ox = X0 - tp0, oy = Y0 - tp1, oz = -tp2;
        if (M) {
          const ax = ox, ay = oy, az = oz;
          ox = M[0] * ax + M[3] * ay + M[6] * az;
          oy = M[1] * ax + M[4] * ay + M[7] * az;
          oz = M[2] * ax + M[5] * ay + M[8] * az;
        }
        const ux = ox - cx, uy = oy - cy, uz = oz - cz;
        let lo = -1e9, hi = 1e9, bi = -1, sgn = 1;
        if (invDx) { const t0 = (-a - ux) * invDx, t1 = (a - ux) * invDx; const v0 = t0 < t1 ? t0 : t1, v1 = t0 < t1 ? t1 : t0; if (v0 > lo) lo = v0; if (v1 < hi) { hi = v1; bi = 0; sgn = invDx > 0 ? 1 : -1; } }
        else if (Math.abs(ux) > a) continue;
        if (invDy) { const t0 = (-b - uy) * invDy, t1 = (b - uy) * invDy; const v0 = t0 < t1 ? t0 : t1, v1 = t0 < t1 ? t1 : t0; if (v0 > lo) lo = v0; if (v1 < hi) { hi = v1; bi = 1; sgn = invDy > 0 ? 1 : -1; } }
        else if (Math.abs(uy) > b) continue;
        if (invDz) { const t0 = (-h - uz) * invDz, t1 = (h - uz) * invDz; const v0 = t0 < t1 ? t0 : t1, v1 = t0 < t1 ? t1 : t0; if (v0 > lo) lo = v0; if (v1 < hi) { hi = v1; bi = 2; sgn = invDz > 0 ? 1 : -1; } }
        else if (Math.abs(uz) > h) continue;
        if (hi < lo || bi < 0) continue;
        const dv = X0 + Y0 + 3 * hi;
        if (dv <= dep[i]) continue;
        const nx = bi === 0 ? sgn : 0, ny = bi === 1 ? sgn : 0, nz = bi === 2 ? sgn : 0;
        let wnx = nx, wny = ny, wnz = nz;
        if (M) {
          wnx = M[0] * nx + M[1] * ny + M[2] * nz;
          wny = M[3] * nx + M[4] * ny + M[5] * nz;
          wnz = M[6] * nx + M[7] * ny + M[8] * nz;
        }
        const l = (wnx * LX + wny * LY + wnz * LZ) / LL;
        let c;
        if (patMode === 0) c = mat[shade(l)];
        else if (ny > 0.5) {
          const lx = ox + hi * dx, lz = oz + hi * dz;
          const u = Math.abs(lx) / 7.5, v = Math.abs(lz + 10.2) / 9.8;
          if (lz > -2.1 && (Math.abs(lx + 4.0) < 1.0 || Math.abs(lx - 4.0) < 1.0)) c = stand[0];
          else if (u > 0.85 || v > 0.85) c = mat[0];
          else if ((Math.abs(u - 0.72) < 0.08 && v <= 0.76) || (Math.abs(v - 0.70) < 0.07 && u <= 0.76)) c = WHITE;
          else c = mat[shade(l)];
        } else if (ny < -0.5) {
          if (patMode === 2) {
            const lx = ox + hi * dx, lz = oz + hi * dz;
            const u = Math.abs(lx) / 7.5, v = Math.abs(lz + 10.2) / 9.8;
            c = (u > 0.84 || v > 0.84) ? PAPER_DK : PAPER;
          } else c = PAPER;
        } else c = patMode === 2 ? WHITE : PAPER_DK;
        dep[i] = dv; oid[i] = id; hard[i] = 1;
        col[i] = c; lin[i] = linC;
      }
    }
  }

  function render(t) {
    let flipAngle = 0, jolt = 0, snap = false;
    if (t >= 10 && t < 30) {
      const u = (t - 10) / 20;
      const eased = u < 0.35 ? (u / 0.35) * (u / 0.35) * 0.28 : 0.28 + Math.pow((u - 0.35) / 0.65, 1.8) * 0.72;
      flipAngle = eased * Math.PI;
    } else if (t >= 30 && t < 35) {
      flipAngle = Math.PI;
      jolt = t === 30 ? -1.4 : t === 31 ? -0.7 : t === 32 ? 0.5 : 0;
      snap = t <= 33;
    }

    sparks = [];
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // 1. Matte black triangular A-frame tabletop stand extruded along X (-18.5..+18.5)
    drawTri(0, 0, jolt);
    drawBox(0, 1.3, -10.2, 0.85, 1.3, 10.6, SLOPE_M, 0, 0, 11.8 + jolt, stand, 2, 0);
    drawBox(0, 0, -10.9, 19.5, 11.4, 1.4, null, 0, 0, jolt, stand, 3, 0);

    // 2. Left stack: RED cards flush on FRONT (+y) face (strictly NO text/digits!)
    drawBox(0, 1.2, -10.2, 7.6, 1.2, 10.0, SLOPE_M, -9.4, 0.2, 11.8 + jolt, PAPER_MAT, 10, 0);
    drawBox(0, 2.7, -10.2, 7.5, 0.55, 9.8, SLOPE_M, -9.4, 0.2, 11.8 + jolt, redC, 11, 1);

    // 3. Right stack: BLUE cards flush on FRONT (+y) face!
    drawBox(0, 1.2, -10.2, 7.6, 1.2, 10.0, SLOPE_M, 9.4, 0.2, 11.8 + jolt, PAPER_MAT, 20, 0);
    drawBox(0, 2.7, -10.2, 7.5, 0.55, 9.8, SLOPE_M, 9.4, 0.2, 11.8 + jolt, blueC, 21, 1);

    // 4. Real 3D flipping BLUE card swinging cleanly over top ridge forward onto front stack!
    if (t >= 10 && t < 35) {
      const ang = Math.PI - (flipAngle / Math.PI) * (Math.PI - TILT_F);
      drawBox(0, 3.0, -10.2, 7.5, 0.55, 9.8, Rx(ang), 9.4, 0.2, 11.8 + jolt, blueC, 25, 2);
    }

    if (snap) {
      const s1 = proj(17.5, 8.2, -4.5), s2 = proj(16.5, 8.8, 1.5), s3 = proj(1.5, 8.6, -3.5);
      sparks.push([Math.round(s1[0]), Math.round(s1[1]), 2, SPARK]);
      sparks.push([Math.round(s2[0]), Math.round(s2[1]), 2, WHITE]);
      sparks.push([Math.round(s3[0]), Math.round(s3[1]), 1, SPARK]);
    }
    const gl = 0.5 + 0.5 * Math.sin(t / N * Math.PI * 2);
    if (gl > 0.65) {
      const sg = proj(5.6, 2.0, 15.8 + jolt);
      sparks.push([Math.round(sg[0]), Math.round(sg[1]), 2, WHITE]);
    }
    // Fast 3D depth-sorted silver spiral binding rings arching around top hinge ridge
    for (let rIdx = 0; rIdx < 4; rIdx++) {
      const rx0 = RING_XS[rIdx];
      for (let m = 0; m < 6; m++) {
        const [ry0, rz0] = RING_OFF[m];
        const p = proj(rx0, ry0, 12.1 + jolt + rz0);
        const sx0 = Math.round(p[0]), sy0 = Math.round(p[1]), d = p[2] + 2.0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy > 1) continue;
          const x = sx0 + dx, y = sy0 + dy;
          if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
          const idx = y * S + x;
          if (d >= dep[idx]) { dep[idx] = d; oid[idx] = 30; col[idx] = m < 2 ? silver[4] : m < 4 ? silver[3] : silver[1]; lin[idx] = silver[0]; }
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      if (sx < 4 || sy < 4 || sx > S - 5 || sy > S - 5) continue;
      buf[sy * S + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
        buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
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
return table_tennis_score_flip_iso;
},
function(){
const bamboo_outrigger_canoe_iso = (() => {
  // 横木浮きが付いたアウトリガー舟　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 42, OY = 46;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [36, 22, 34], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }

  const OUT = hx("#241724"), WHITE = hx("#fffefd"), CORD = hx("#382112"), HOLLOW = hx("#422015");
  const teak = ramp("#9e5a33", 0.54);
  const bamboo = ramp("#d6bd5c", 0.48);
  const sail = ramp("#e6493e", 0.50);
  const sea = ramp("#2982c9", 0.48);
  const foam = hx("#d6f5ff");
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotSphere(cx, cy, cz, rx, ry, rz, mat, id, pat) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rm = Math.max(rx, ry, rz) + 1;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    const ax = 1 / rx, ay = 1 / ry, az = 1 / rz;
    const A = ax * ax + ay * ay + az * az;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ex = (X0 - cx) / rx, ey = (Y0 - cy) / ry, ez = -cz / rz;
        const B = ex * ax + ey * ay + ez * az;
        const C = ex * ex + ey * ey + ez * ez - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const nx0 = (ex + s * ax) / rx, ny0 = (ey + s * ay) / ry, nz0 = (ez + s * az) / rz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        dep[i] = dv; oid[i] = id;
        col[i] = pat ? pat(X0 + s, Y0 + s, s, nx, ny, nz, l) : mat[shade(l)];
        lin[i] = mat[0];
      }
    }
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.5;
    const billow = 4.2 + Math.sin(ph * 2) * 1.8;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 1. Sculpted 3D rolling blue ocean water slab beneath the canoe & float
    for (let y = 32; y < S - 4; y++) {
      for (let x = 5; x < S - 5; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        // Intersect ray with undulating ocean deck near z = -10.5
        const baseZ = -10.5;
        const s = baseZ;
        const wx = X0 + s, wy = Y0 + s;
        if (wx < -22 || wx > 24 || wy < -10 || wy > 22) continue;
        const waveZ = Math.sin(wx * 0.38 + ph * 2) * 1.4 + Math.cos(wy * 0.45 - ph * 2) * 0.9;
        const s2 = baseZ + waveZ;
        const wx2 = X0 + s2, wy2 = Y0 + s2;
        if (wx2 < -22 || wx2 > 24 || wy2 < -10 || wy2 > 22) continue;
        // Smooth rounded oval water patch silhouette
        const eu = (wx2 - 1) / 23.0, ev = (wy2 - 6) / 16.0;
        if (eu * eu + ev * ev > 1.0) continue;
        const dv = X0 + Y0 + 3 * s2;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const dzdx = Math.cos(wx2 * 0.38 + ph * 2) * 0.52;
        const dzdy = -Math.sin(wy2 * 0.45 - ph * 2) * 0.40;
        const l = (-dzdx * LX - dzdy * LY + LZ) / Math.hypot(dzdx, dzdy, 1) / LL;
        const crest = waveZ > 1.4 || eu * eu + ev * ev > 0.85;
        dep[i] = dv; oid[i] = 1;
        col[i] = crest ? (waveZ > 1.9 ? WHITE : foam) : sea[shade(l)];
        lin[i] = sea[0];
      }
    }
    // Thin extruded deep-blue wave front edge
    for (let u = -20; u <= 22; u += 1.4) {
      for (let v = -8; v <= 20; v += 1.4) {
        const eu = (u - 1) / 22.8, ev = (v - 6) / 15.8;
        const d = eu * eu + ev * ev;
        if (d < 0.84 || d > 1.0) continue;
        if (u < 2 && v < 4) continue;
        const wz = -12.6 + Math.sin(u * 0.38 + ph * 2) * 1.1;
        plotSphere(u, v, wz, 2.0, 2.0, 2.2, sea, 1);
      }
    }

    // 2. Carved teak-wood dugout canoe hull along X axis (-19..+21)
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const x = -19 + u * 40;
      const taper = Math.pow(Math.sin(u * Math.PI), 0.62);
      const ry = Math.max(1.2, taper * 4.4);
      const rz = 3.2 + (u > 0.8 ? (u - 0.8) * 14 : 0) + (u < 0.14 ? (0.14 - u) * 8 : 0);
      const zc = -7.0 + bob + (u > 0.82 ? (u - 0.82) * 16 : 0) + (u < 0.12 ? (0.12 - u) * 6 : 0);
      plotSphere(x, -2.5, zc, 2.1, ry, 2.8, teak, 10, (wx, wy, wz, nx, ny, nz, l) => {
        if (nz > 0.55 && u > 0.18 && u < 0.78 && Math.abs(wy + 2.5) < ry * 0.55) {
          // Cross-seat thwarts inside dark hollow cockpit
          if (Math.abs(wx + 6) < 1.2 || Math.abs(wx - 7) < 1.2) return teak[3];
          return HOLLOW;
        }
        if (u > 0.90) return nz > 0.2 ? sail[3] : bamboo[3];
        if (Math.abs(wz - (zc + 0.6)) < 0.8 && ny > 0.3) return bamboo[3];
        return teak[shade(l)];
      });
    }

    // 3. Two protruding bamboo outrigger arms (iako) reaching left-front (+y) with cord lashings
    for (const ax of [-8.0, 7.5]) {
      for (let k = 0; k <= 12; k++) {
        const v = k / 12;
        const y = -2.0 + v * 16.5;
        const z = -5.2 + bob - Math.pow(v, 1.5) * 2.4;
        const isLash = v < 0.14 || v > 0.88;
        plotSphere(ax, y, z, 1.25, 1.35, 1.25, isLash ? [CORD, CORD, CORD, CORD, CORD] : bamboo, 20);
      }
    }

    // 4. Foreground bamboo outrigger float (ama) gliding parallel along waves
    for (let i = 0; i <= 22; i++) {
      const u = i / 22;
      const x = -14.5 + u * 29;
      const taper = Math.pow(Math.sin(u * Math.PI), 0.42);
      const r = Math.max(1.0, taper * 2.1);
      const isNode = i % 5 === 0 && i > 0 && i < 22;
      plotSphere(x, 14.5, -8.2 + bob, 1.9, r, r, bamboo, 22, (wx, wy, wz, nx, ny, nz, l) => {
        return isNode ? bamboo[0] : bamboo[shade(l)];
      });
    }

    // 5. Slender wooden mast + fluttering red pennant flag
    for (let z = -6.0; z <= 27.0; z += 1.6) {
      plotSphere(0.0, -2.5, z + bob, 1.2, 1.2, 1.6, teak, 30);
    }
    for (let i = 0; i <= 6; i++) {
      const wx = -i * 1.6;
      const wy = -2.5 + Math.sin(ph * 3 + i * 0.8) * 1.4;
      plotSphere(wx, wy, 26.8 + bob, 1.2, 0.9, 1.1 - i * 0.08, sail, 31);
    }

    // 6. True 3D curved billowing RED triangular lateen sail!
    const rows = 20;
    for (let r = 0; r <= rows; r++) {
      const v = r / rows; // 0 top tip -> 1 bottom boom
      const z = 25.0 - v * 23.0 + bob;
      const span = 2.0 + v * 19.5;
      const cols = Math.max(2, Math.ceil(span / 1.4));
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const x = -0.5 + u * span - v * 4.5;
        const belly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * billow;
        const y = -2.5 + belly * 0.95 + u * 2.5;
        const seam = r % 5 === 0;
        plotSphere(x, y, z, 1.35, 1.35, 1.35, sail, 35, (wx, wy, wz, nx, ny, nz, l) => {
          if (seam) return sail[0];
          const swell = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
          if (swell > 0.65 && l > 0.25) return sail[4];
          return sail[shade(l)];
        });
      }
    }
    // Lower bamboo sail boom spar
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      plotSphere(-4.8 + u * 19.5, -2.2 + u * 2.8, 1.8 + bob, 1.0, 1.0, 1.0, bamboo, 36);
    }

    // Crisp stay rigging lines & animated white sea spray droplets at bow & float tip!
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Stay rigging line from mast tip to bow and stern
    const mastTop = proj(0, -2.5, 26.5 + bob);
    for (const endP of [proj(19, -2.5, -2.5 + bob), proj(-17, -2.5, -5.5 + bob)]) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(endP[0] - mastTop[0]), Math.abs(endP[1] - mastTop[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(mastTop[0] + (endP[0] - mastTop[0]) * k / n);
        const y = Math.round(mastTop[1] + (endP[1] - mastTop[1]) * k / n);
        const d = mastTop[2] + (endP[2] - mastTop[2]) * k / n;
        if (x > 3 && y > 3 && x < S - 4 && y < S - 4 && (!col[y * S + x] || dep[y * S + x] < d + 2)) {
          buf[y * S + x] = CORD;
        }
      }
    }
    // Animated white bow & outrigger float spray beads
    const s1 = (t % 12) / 12, s2 = ((t + 6) % 12) / 12;
    const spA = proj(21 + s1 * 4, -2.5 + s1 * 2, -8.5 + Math.sin(s1 * Math.PI) * 5.0);
    const spB = proj(15 + s2 * 4, 14.5 + s2 * 2, -8.0 + Math.sin(s2 * Math.PI) * 3.8);
    for (const [sx, sy] of [[Math.round(spA[0]), Math.round(spA[1])], [Math.round(spB[0]), Math.round(spB[1])]]) {
      if (sx > 4 && sy > 4 && sx < S - 5 && sy < S - 5) {
        buf[sy * S + sx] = WHITE; buf[sy * S + sx + 1] = foam;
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
return bamboo_outrigger_canoe_iso;
},
function(){
const hex_honeycomb_aluminum_iso = (() => {
  // 軽量な銀色のアルミハニカム材　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), cid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#1f2536"), WHITE = hx("#fffefd"), GLINT = hx("#b8e0ff");
  const TOP_RIM = hx("#dce6f5"), TOP_BRIGHT = hx("#f0f6ff");
  const WALL = [hx("#2b3347"), hx("#495670"), hx("#6d7b99"), hx("#97a6c2"), hx("#c2cfe3")];
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.08 ? 2 : l > -0.38 ? 1 : 0; }

  // 13-cell symmetric hexagonal aluminum honeycomb rosette sized cleanly inside ~81% of 80px canvas
  const R = 5.4;           // outer hex apothem (flat-to-flat half-width)
  const WALL_T = 0.88;     // crisp machined aluminum foil wall thickness
  const IN_R = R - WALL_T; // hollow cell inner apothem
  const H = 5.2;           // half height of honeycomb core slab (-H..+H)
  const RT3 = Math.sqrt(3);
  const PITCH = R * 2;
  const HDIRS = [];
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    HDIRS.push([Math.cos(a), Math.sin(a)]);
  }
  const CELLS = [];
  for (let q = -2; q <= 2; q++) {
    for (let r = -2; r <= 2; r++) {
      if (q * q + q * r + r * r > 3) continue; // symmetric 13-cell rosette (zero clipped corners!)
      const px0 = (q + r * 0.5) * PITCH;
      const py0 = (r * RT3 * 0.5) * PITCH;
      CELLS.push([px0, py0, q, r]);
    }
  }
  // Precompute exact 6 cell normals matching axial flat-edge neighbors:
  // Neighbor (+1, 0) is along (1, 0), neighbor (0, +1) along (0.5, sqrt(3)/2)
  // So hex wall normals are the 6 neighbor directions!
  function hitHex(ox, oy, oz, dx, dy, dz, cx, cy, rad, z0, z1) {
    let lo = -1e9, hi = 1e9, bn = -1, bnz = 0;
    const ux = ox - cx, uy = oy - cy;
    for (let i = 0; i < 6; i++) {
      const nx = HDIRS[i][0], ny = HDIRS[i][1];
      const den = nx * dx + ny * dy;
      const num = rad - (nx * ux + ny * uy);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bn = i; bnz = 0; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return null;
      if (hi < lo) return null;
    }
    const denz = dz;
    const v1 = (z1 - oz) / denz, v0 = (z0 - oz) / denz;
    if (v1 < hi) { hi = v1; bn = -2; bnz = 1; }
    if (v0 > lo) lo = v0;
    if (hi < lo || bn === -1) return null;
    if (bn === -2) return [hi, 0, 0, bnz];
    return [hi, HDIRS[bn][0], HDIRS[bn][1], 0];
  }

  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }

  function render(t) {
    // Diagonal metallic light sweep gliding top-left -> bottom-right across the silver rims
    const sweep = -28 + (t / N) * 140;
    col.fill(0); dep.fill(-1e9); cid.fill(0); buf.fill(0);

    for (let idx = 0; idx < CELLS.length; idx++) {
      const [cx, cy] = CELLS[idx];
      // Bounding box projection of this single hex cell prism
      const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5;
      const xa = Math.max(3, Math.floor(bx - 13)), xb = Math.min(S - 4, Math.ceil(bx + 13));
      const ya = Math.max(3, Math.floor(by - 15)), yb = Math.min(S - 4, Math.ceil(by + 15));
      const far = cx + cy + H + R * 2.1;
      const id = idx + 1;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          // 1. Intersect outer hex prism
          const h = hitHex(X0, Y0, 0, 1, 1, 1, cx, cy, R, -H, H);
          if (!h) continue;
          let s = h[0], nx = h[1], ny = h[2], nz = h[3], isRim = false, isFloor = false;
          if (nz > 0.5) {
            // Check if ray hits the hollow cavity inside the top rim!
            const tx = X0 + s - cx, ty = Y0 + s - cy;
            let inside = true;
            for (let k = 0; k < 6; k++) {
              if (HDIRS[k][0] * tx + HDIRS[k][1] * ty >= IN_R) { inside = false; break; }
            }
            if (inside) {
              // Ray dives into the hollow hex cell! Find which interior wall (or dark floor) it strikes first
              let sWall = -1e9, wnx = 0, wny = 0;
              for (let k = 0; k < 6; k++) {
                const hxN = HDIRS[k][0], hyN = HDIRS[k][1];
                const den = hxN + hyN;
                if (den < -1e-9) {
                  // Entering/exiting back-facing inner wall (den < 0 faces the camera ray!)
                  const sv = (IN_R - (hxN * (X0 - cx) + hyN * (Y0 - cy))) / den;
                  if (sv > sWall) { sWall = sv; wnx = -hxN; wny = -hyN; }
                }
              }
              const sFl = -H;
              if (sFl >= sWall) {
                s = sFl; nx = 0; ny = 0; nz = 1; isFloor = true;
              } else {
                s = sWall; nx = wnx; ny = wny; nz = 0;
              }
            } else {
              isRim = true;
            }
          }
          const dv = X0 + Y0 + 3 * s;
          if (dv <= dep[i]) continue;
          const dSw = Math.abs((x * 0.85 + y * 1.05) - sweep);
          let c;
          if (isFloor) {
            c = WALL[0];
          } else if (isRim) {
            c = dSw < 2.5 ? WHITE : dSw < 5.5 ? TOP_BRIGHT : dSw < 8.5 ? GLINT : TOP_RIM;
          } else {
            const l = (nx * LX + ny * LY + nz * LZ) / LL;
            const wz = s;
            const brushed = (((x + y) % 5 === 0) ? -0.06 : 0) + (wz > H - 1.2 ? 0.14 : wz < -H + 1.2 ? -0.14 : 0);
            c = WALL[shade(l + brushed)];
            if (dSw < 3.0) c = dSw < 1.3 ? WHITE : mixColor(c, GLINT);
          }
          dep[i] = dv; cid[i] = id;
          col[i] = c;
        }
      }
    }

    function mixColor(a, b) {
      const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
      const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
      return (0xff000000 | (((ab + bb) >> 1) << 16) | (((ag + bg) >> 1) << 8) | ((ar + br) >> 1)) >>> 0;
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && cid[j] !== cid[i] && dep[j] > dep[i] + 1.8) { c = WALL[0]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Crisp vertex metallic sparkle glints synced with diagonal sweep
    const spots = [
      [proj(-12, -10, H), 10],
      [proj(0, -14, H), 16],
      [proj(10, -2, H), 23],
      [proj(-6, 12, H), 29],
      [proj(14, 10, H), 34]
    ];
    for (const [[sx0, sy0], peak] of spots) {
      const dist = Math.min(Math.abs(t - peak), N - Math.abs(t - peak));
      if (dist <= 4) {
        const sx = Math.round(sx0), sy = Math.round(sy0), r = 3 - Math.floor(dist * 0.65);
        if (sx > 4 && sy > 4 && sx < S - 5 && sy < S - 5) {
          buf[sy * S + sx] = WHITE;
          for (let k = 1; k <= r; k++) {
            const cc = k === r ? GLINT : WHITE;
            buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
            buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
          }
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
return hex_honeycomb_aluminum_iso;
},
function(){
const electric_bottle_sterilizer_iso = (() => {
  // 哺乳瓶を蒸すドーム型除菌家電　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 49;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [34, 42, 62], L = [255, 254, 252];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#20293d"), WHITE = hx("#fffefd");
  const wht = ramp("#dce6f5", 0.42);
  const sky = ramp("#6db2e0", 0.46);
  const pink = ramp("#e68599", 0.42);
  const nip = ramp("#e0ae7a", 0.44);
  const glass = ramp("#c2e3f7", 0.36);
  const ledOn = hx("#63e6b4"), ledOff = hx("#288a68"), glassRim = hx("#e8f7ff"), glassEdge = hx("#7cb4d9");
  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  function proj(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z]; }

  function drawCyl(cx, cy, z0, z1, r0, r1, mat, id, pat) {
    const k = (r1 - r0) / (z1 - z0);
    const cz = (z0 + z1) * 0.5, rm = Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5) + 1;
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = X0 - cx, uy = Y0 - cy, w0 = r0 - k * z0;
        const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-9) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > z0 ? sa : z0;
        let s, nx, ny, nz;
        if (sb >= z1) {
          if (z1 < lo) continue;
          s = z1; nx = 0; ny = 0; nz = 1;
        } else {
          if (sb < lo) continue;
          s = sb;
          const r = r0 + k * (s - z0), px3 = ux + s, py3 = uy + s;
          const l = Math.hypot(px3, py3, k * r) || 1;
          nx = px3 / l; ny = py3 / l; nz = -k * r / l;
        }
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        dep[i] = dv; oid[i] = id;
        col[i] = pat ? pat(X0 + s - cx, Y0 + s - cy, s, nx, ny, nz, l) : mat[shade(l)];
        lin[i] = mat[0];
      }
    }
  }

  function drawEll(cx, cy, cz, rx, ry, rz, mat, id, pat) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rm = Math.max(rx, ry, rz) + 1;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    const ax = 1 / rx, ay = 1 / ry, az = 1 / rz;
    const A = ax * ax + ay * ay + az * az;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ex = (X0 - cx) / rx, ey = (Y0 - cy) / ry, ez = -cz / rz;
        const B = ex * ax + ey * ay + ez * az;
        const C = ex * ex + ey * ey + ez * ez - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const nx0 = (ex + s * ax) / rx, ny0 = (ey + s * ay) / ry, nz0 = (ez + s * az) / rz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        dep[i] = dv; oid[i] = id;
        col[i] = pat ? pat(X0 + s, Y0 + s, s, nx, ny, nz, l) : mat[shade(l)];
        lin[i] = mat[0];
      }
    }
  }

  function drawBottle(cx, cy, collarMat, id) {
    // Clear glass baby bottle body with horizontal measurement tick marks (no numbers!)
    drawCyl(cx, cy, 4.0, 17.5, 4.2, 4.2, glass, id, (lx, ly, lz, nx, ny, nz, l) => {
      if (lz > 6.5 && lz < 15.0 && (Math.abs(lz - 8.5) < 0.55 || Math.abs(lz - 11.5) < 0.55 || Math.abs(lz - 14.2) < 0.55)) {
        if (Math.hypot(lx - (-2.8), ly - 2.8) < 2.2) return sky[1];
      }
      if (nx < -0.35 && ny > 0.25) return WHITE;
      return glass[shade(l)];
    });
    drawCyl(cx, cy, 17.5, 20.5, 4.2, 3.0, glass, id);
    drawCyl(cx, cy, 20.5, 23.2, 3.4, 3.4, collarMat, id + 1);
    drawEll(cx, cy, 25.0, 2.0, 2.0, 2.6, nip, id + 2);
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const ledB = Math.sin(ph * 2) > -0.2;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 1. Sky-blue rubber feet under the heater base
    for (const [fx, fy] of [[-11, 10], [10, -11], [10, 10], [-11, -11]]) {
      drawCyl(fx, fy, -12.5, -9.5, 3.0, 3.0, sky, 1);
    }

    // 2. Smooth rounded white heater base + pastel sky-blue collar bezel + front power control panel
    drawCyl(0, 0, -9.8, 1.2, 16.5, 17.8, wht, 2, (lx, ly, lz, nx, ny, nz, l) => {
      // Front-left/right facing curved control badge centered around (nx,ny) ~ (0.7, 0.7)
      const ang = Math.atan2(ly, lx);
      if (nz < 0.5 && Math.abs(ang - Math.PI * 0.25) < 0.52 && lz > -7.2 && lz < -1.0) {
        const da = ang - Math.PI * 0.25;
        if (Math.abs(da) < 0.14 && Math.abs(lz + 4.1) < 2.2) return WHITE; // center white power button
        if (da < -0.24 && da > -0.38 && Math.abs(lz + 4.1) < 1.1) return ledB ? ledOn : ledOff;
        if (da > 0.26 && da < 0.42 && Math.abs(lz + 4.1) < 0.9) return sky[0];
        return sky[shade(l + 0.1)];
      }
      return wht[shade(l)];
    });
    drawCyl(0, 0, 1.2, 4.2, 17.8, 17.2, sky, 3);

    // 3. Two baby bottles standing side-by-side inside the dome chamber
    drawBottle(-5.4, 2.2, sky, 10);
    drawBottle(5.4, -2.2, pink, 20);

    // 4. Fluffy pure-white high-temperature steam puffs billowing around the bottles inside the dome
    const puffs = [
      [-9.5, 5.5, 0.06, 3.6], [0.5, 8.5, 0.25, 3.8], [9.5, 4.5, 0.48, 3.6],
      [-8.5, -5.0, 0.65, 3.4], [8.5, -6.5, 0.82, 3.5], [0.0, -7.5, 0.90, 3.6]
    ];
    for (let i = 0; i < puffs.length; i++) {
      const [px0, py0, off, rr] = puffs[i];
      const u = (t / N + off) % 1;
      if (u > 0.88) continue;
      const sx = px0 + Math.sin(u * Math.PI * 2 + off * 7) * 1.8;
      const sy = py0 + Math.cos(u * Math.PI * 2 + off * 5) * 1.8;
      const sz = 5.5 + u * 20.5;
      const r = rr * (0.62 + Math.sin(u * Math.PI) * 0.42);
      if (Math.hypot(sx, sy) > 13.8 - (sz - 4) * 0.25) continue;
      drawEll(sx, sy, sz, r, r, r * 0.85, [glassRim, glassRim, WHITE, WHITE, WHITE], 30 + i, (lx, ly, lz, nx, ny, nz, l) => l > 0.05 ? WHITE : glassRim);
    }

    // 5. Sky-blue top rounded handle knob sitting clearly on top of dome
    drawCyl(0, 0, 32.0, 34.4, 4.0, 3.3, sky, 40);
    drawEll(0, 0, 35.6, 5.1, 5.1, 2.9, sky, 41);

    // 6. Overlay crisp transparent dome shell rim & curved glass highlight arc (keeps bottles crystal-clear!)
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.6) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // Render transparent dome silhouette arc + curved specular gloss streak in true 3D!
    const domeR = 16.6, domeZ0 = 4.2, domeH = 27.6;
    const domeMask = new Uint8Array(len);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        // Ray vs ellipsoidal dome centered (0,0,domeZ0) radii (domeR, domeR, domeH)
        const ex = X0 / domeR, ey = Y0 / domeR, ez = -domeZ0 / domeH;
        const gx = 1 / domeR, gy = 1 / domeR, gz = 1 / domeH;
        const A = gx * gx + gy * gy + gz * gz, B = ex * gx + ey * gy + ez * gz, C = ex * ex + ey * ey + ez * ez - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        if (s < domeZ0) continue;
        domeMask[y * S + x] = 1;
        const nx = (ex + s * gx) / domeR, ny = (ey + s * gy) / domeR, nz = (ez + s * gz) / domeH;
        const nl = Math.hypot(nx, ny, nz) || 1;
        const nv = ((nx + ny + nz) / nl) / 1.732;
        const wx = X0 + s, wy = Y0 + s;
        // Crisp glass dome sheen arc on upper-left & subtle cyan rim tint
        if (nv < 0.24) {
          buf[y * S + x] = (wy > wx) ? glassRim : glassEdge;
        } else if (wx - wy < -8.0 && wx - wy > -12.5 + Math.sin(ph) * 0.8 && s > 7 && s < 27 && !col[y * S + x]) {
          buf[y * S + x] = WHITE;
        } else if (!col[y * S + x]) {
          buf[y * S + x] = ((x + y) & 1) ? glass[3] : glassRim;
        }
      }
    }
    // Clean 1px outer silhouette outline combining solid parts + transparent glass dome!
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const hitN = col[i - 1] || col[i + 1] || col[i - S] || col[i + S] ||
                     domeMask[i - 1] || domeMask[i + 1] || domeMask[i - S] || domeMask[i + S];
        if (hitN) buf[i] = OUT;
      }
    }
    // Cleanliness sparkles outside dome
    const spList = [
      [proj(-17, 6, 22), Math.max(0, Math.sin(ph * 2))],
      [proj(17, -6, 20), Math.max(0, Math.sin(ph * 2 + 2.1))],
      [proj(10, -14, 30), Math.max(0, Math.sin(ph * 2 + 4.2))]
    ];
    for (const [[sx0, sy0], amp] of spList) {
      if (amp <= 0.25) continue;
      const sx = Math.round(sx0), sy = Math.round(sy0), r = 1 + Math.round(amp * 2.0);
      if (sx > 4 && sy > 4 && sx < S - 5 && sy < S - 5) {
        buf[sy * S + sx] = WHITE;
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? sky[3] : WHITE;
          buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
          buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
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
return electric_bottle_sterilizer_iso;
},
function(){
const plaza_drinking_spout_arc_iso = (() => {
  // 放物線の水が跳ねる広場の水盤　12fps・48コマ（2:1アイソメ3D）
  const S = 80, N = 48, OX = 40, OY = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [36, 34, 52], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }

  const OUT = hx("#232233"), WHITE = hx("#fffefd");
  const stone = ramp("#b5b0b8", 0.50);
  const moss = ramp("#729963", 0.45);
  const bronze = ramp("#a67c46", 0.52);
  const water = ramp("#3b96db", 0.48);
  const foam = hx("#d6f5ff"), deepW = hx("#164b8a");
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  function drawCyl(cx, cy, z0, z1, r0, r1, mat, id, pat) {
    const k = (r1 - r0) / (z1 - z0);
    const cz = (z0 + z1) * 0.5, rm = Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5) + 1;
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = X0 - cx, uy = Y0 - cy, w0 = r0 - k * z0;
        const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-9) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > z0 ? sa : z0;
        let s, nx, ny, nz;
        if (sb >= z1) {
          if (z1 < lo) continue;
          s = z1; nx = 0; ny = 0; nz = 1;
        } else {
          if (sb < lo) continue;
          s = sb;
          const r = r0 + k * (s - z0), px3 = ux + s, py3 = uy + s;
          const l = Math.hypot(px3, py3, k * r) || 1;
          nx = px3 / l; ny = py3 / l; nz = -k * r / l;
        }
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const l = (nx * LX + ny * LY + nz * LZ) / LL;
        dep[i] = dv; oid[i] = id;
        col[i] = pat ? pat(X0 + s - cx, Y0 + s - cy, s, nx, ny, nz, l) : mat[shade(l)];
        lin[i] = mat[0];
      }
    }
  }

  function drawHollowBowl(cx, cy, z0, z1, r0, r1, wall, zWater, ph) {
    const k = (r1 - r0) / (z1 - z0);
    const cz = (z0 + z1) * 0.5, rm = Math.hypot(r1, (z1 - z0) * 0.5) + 1;
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = X0 - cx, uy = Y0 - cy, w0 = r0 - k * z0;
        const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-9) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > z0 ? sa : z0;
        let s, nx, ny, nz, isWater = false, isInnerWall = false;
        if (sb >= z1) {
          if (z1 < lo) continue;
          s = z1; nx = 0; ny = 0; nz = 1;
          const rx = ux + s, ry = uy + s, ri = r1 - wall;
          if (rx * rx + ry * ry < ri * ri) {
            const v0 = w0 - wall, Bi = ux + uy - k * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci;
            const sWall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            if (zWater >= sWall) {
              s = zWater; isWater = true; nx = 0; ny = 0; nz = 1;
            } else {
              s = sWall; isInnerWall = true;
              const wx = ux + s, wy = uy + s, wl = Math.hypot(wx, wy) || 1;
              nx = -wx / wl; ny = -wy / wl; nz = 0.2;
            }
          }
        } else {
          if (sb < lo) continue;
          s = sb;
          const r = r0 + k * (s - z0), px3 = ux + s, py3 = uy + s;
          const l = Math.hypot(px3, py3, k * r) || 1;
          nx = px3 / l; ny = py3 / l; nz = -k * r / l;
        }
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const lx = ux + s, ly = uy + s;
        let c;
        if (isWater) {
          const dImp = Math.hypot(lx - 2.0, ly - 1.5);
          const rip = Math.sin(dImp * 1.4 - ph * 4.0);
          const edge = Math.hypot(lx, ly) / (r1 - wall);
          if (dImp < 2.8) c = rip > 0 ? WHITE : foam;
          else if (rip > 0.65) c = foam;
          else if (rip > 0.25) c = water[3];
          else if (edge > 0.85) c = deepW;
          else c = water[2];
        } else if (isInnerWall) {
          c = stone[0];
        } else {
          const ang = Math.atan2(ly, lx);
          const rib = nz < 0.5 && Math.sin(ang * 14) > 0.35 ? 0.14 : 0;
          const l = (nx * LX + ny * LY + nz * LZ) / LL + rib;
          if (nz < 0.3 && s < 6 && ang > 1.8 && ang < 2.4) c = moss[shade(l)];
          else c = stone[shade(l)];
        }
        dep[i] = dv; oid[i] = isWater ? 15 : 10;
        col[i] = c; lin[i] = isWater ? deepW : stone[0];
      }
    }
  }

  function drawSphere(cx, cy, cz, r, mat, id) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rm = r + 1;
    const xa = Math.max(3, Math.floor(bx - rm * 1.42)), xb = Math.min(S - 4, Math.ceil(bx + rm * 1.42));
    const ya = Math.max(3, Math.floor(by - rm * 1.23)), yb = Math.min(S - 4, Math.ceil(by + rm * 1.23));
    const far = cx + cy + cz + rm * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ex = X0 - cx, ey = Y0 - cy, ez = -cz;
        const B = ex + ey + ez, C = ex * ex + ey * ey + ez * ez - r * r;
        const D = B * B - 3 * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / 3;
        const dv = X0 + Y0 + 3 * s;
        if (dv <= dep[i]) continue;
        const l = ((ex + s) * LX + (ey + s) * LY + (ez + s) * LZ) / (r * LL);
        dep[i] = dv; oid[i] = id;
        col[i] = mat[shade(l)];
        lin[i] = mat[0];
      }
    }
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 1. Stepped carved limestone pedestal plinth + moss tufts + fluted stone pillar
    drawCyl(0, 0, -14.5, -10.5, 13.0, 12.2, stone, 1, (lx, ly, lz, nx, ny, nz, l) => {
      if (lz < -11.5 && Math.atan2(ly, lx) > 1.7 && Math.atan2(ly, lx) < 2.2) return moss[shade(l)];
      return stone[shade(l)];
    });
    drawCyl(0, 0, -10.5, -7.2, 10.2, 9.6, stone, 2);
    drawCyl(0, 0, -7.2, 1.5, 7.2, 6.2, stone, 3, (lx, ly, lz, nx, ny, nz, l) => {
      const flute = Math.sin(Math.atan2(ly, lx) * 10) * 0.14;
      return stone[shade(l + flute)];
    });

    // 2. Sculpted hollow circular stone receiving bowl with ribbed belly & rippling blue pool
    drawHollowBowl(0, 0, 1.0, 11.2, 9.5, 20.8, 3.2, 8.8, ph);

    // 3. Stone mounting block on the back-left rim edge + rounded finial + aged-bronze spout nozzle
    drawCyl(-16.2, -7.8, 10.0, 21.5, 3.6, 3.4, stone, 20);
    drawSphere(-16.2, -7.8, 22.5, 3.3, stone, 21);
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      drawSphere(-14.0 + u * 5.2, -6.5 + u * 2.5, 18.2 + u * 3.8, 1.55, bronze, 25);
    }

    // 4. Graceful 3D parabolic arc of clear sparkling water shooting from nozzle to pool center!
    const steps = 34;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const wx = -8.8 + u * 11.4;
      const wy = -4.0 + u * 5.6;
      const wz = 22.0 + (9.0 - 22.0) * u + Math.sin(u * Math.PI) * 20.5;
      const pulse = Math.sin(u * 18 - ph * 5.0);
      const rad = 1.65 - Math.abs(u - 0.5) * 0.35;
      drawSphere(wx, wy, wz, rad, pulse > 0.55 ? [foam, WHITE, WHITE, WHITE, WHITE] : pulse > 0.05 ? [water[2], foam, foam, WHITE, WHITE] : water, 30);
    }

    // 5. Lively white splash crown & flying droplets bursting at pool center (2.0, 1.5, 9.0)
    const fw = 3.1 + Math.sin(ph * 6) * 0.7;
    drawSphere(2.0, 1.5, 9.2, fw * 0.75, [water[3], foam, WHITE, WHITE, WHITE], 40);
    for (let k = 0; k < 7; k++) {
      const cyc = ((t / N) * 4 + k / 7) % 1;
      if (cyc > 0.85) continue;
      const ang = (k / 7) * Math.PI * 2 + 0.4;
      const sp = 5.2 + (k % 3) * 2.0;
      const dx = 2.0 + Math.cos(ang) * cyc * sp;
      const dy = 1.5 + Math.sin(ang) * cyc * sp;
      const dz = 9.5 + cyc * 9.5 - cyc * cyc * 11.0;
      drawSphere(dx, dy, dz, cyc < 0.45 ? 1.3 : 1.0, [foam, foam, WHITE, WHITE, WHITE], 45 + k);
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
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
return plaza_drinking_spout_arc_iso;
}
]);
