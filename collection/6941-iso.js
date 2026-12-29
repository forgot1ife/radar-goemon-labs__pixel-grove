window.pixelBatch("6941-iso",[
function(){
const bass_clarinet_curved_iso = (() => {
  // bass_clarinet_curved 12fps 48 frames (true 2:1 iso 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 47;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 22, 52], L = [255, 252, 244];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728");
  const WAVE_HI = hx("#b49cff"), WAVE_MID = hx("#6e5ce0"), WAVE_DK = hx("#40308c");

  const LX = -0.25, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const ebony = ramp("#2e2c3c", 0.58);
  const silver = ramp("#cfd8e6", 0.48);
  const bellDark = ramp("#241b36", 0.62);
  const cork = ramp("#b47a4c", 0.48);

  function splat(x, y, z, nx, ny, nz, r, id, st, tiltY) {
    const ct = Math.cos(tiltY), sn = Math.sin(tiltY);
    const wx = x * ct + z * sn;
    const wy = y;
    const wz = -x * sn + z * ct;
    const wnx = nx * ct + nz * sn;
    const wny = ny;
    const wnz = -nx * sn + nz * ct;
    const sx = Math.round(OX + (wx - wy));
    const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx > size - 3 || sy < 2 || sy > size - 3) return;
    const i = sy * size + sx;
    const dv = wx + wy + wz;
    if (dv <= dep[i]) return;
    const l = Math.hypot(wnx, wny, wnz) || 1;
    dep[i] = dv; oid[i] = id; hard[i] = st ? 1 : 0;
    col[i] = r[shade((wnx * LX + wny * LY + wnz * LZ) / (l * LL))];
    lin[i] = r[0];
  }

  function tubePath(pts, radFn, matFn, id, st, tiltY, segSub, ringN) {
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1];
      const tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      const dx = tx / tl, dy = ty / tl, dz = tz / tl;
      // Arbitrary perpendicular frame
      const refx = Math.abs(dy) < 0.8 ? 0 : 1, refy = Math.abs(dy) < 0.8 ? 1 : 0;
      let u1x = dy * 0 - dz * refy, u1y = dz * refx - dx * 0, u1z = dx * refy - dy * refx;
      const ul = Math.hypot(u1x, u1y, u1z) || 1;
      u1x /= ul; u1y /= ul; u1z /= ul;
      const u2x = dy * u1z - dz * u1y, u2y = dz * u1x - dx * u1z, u2z = dx * u1y - dy * u1x;
      const nSub = Math.max(4, Math.ceil(tl * segSub));
      for (let s = 0; s <= nSub; s++) {
        const q = s / nSub;
        const gq = (k + q) / (pts.length - 1);
        const cx = a[0] + tx * q, cy = a[1] + ty * q, cz = a[2] + tz * q;
        const r = radFn(gq);
        for (let ai = 0; ai < ringN; ai++) {
          const ang = (ai / ringN) * Math.PI * 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = ca * u1x + sa * u2x;
          const ny = ca * u1y + sa * u2y;
          const nz = ca * u1z + sa * u2z;
          const m = matFn(gq, ang);
          splat(cx + nx * r, cy + ny * r, cz + nz * r, nx, ny, nz, m, id, st, tiltY);
        }
      }
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const tiltY = Math.sin(ph) * 0.05;

    // 1. Curved silver neck & black mouthpiece coming from top-left
    const neck = [
      [-23, 2, 23],
      [-18, 2, 25],
      [-14, 1, 22],
      [-12, 0, 15],
      [-10, 0, 11]
    ];
    tubePath(neck, g => g < 0.28 ? 1.8 : 2.3, g => g < 0.24 ? ebony : g < 0.30 ? cork : silver, 1, 1, tiltY, 3.0, 26);

    // 2. Main straight ebony wood body descending diagonally toward bottom-center
    const body = [
      [-10, 0, 11],
      [-5, 0, -2],
      [0, 0, -14],
      [3, 0, -21]
    ];
    tubePath(body, g => 3.1 + g * 0.65, (g, a) => {
      if (g > 0.04 && g < 0.09) return silver;
      if (g > 0.45 && g < 0.50) return silver;
      if (g > 0.90) return silver;
      return ebony;
    }, 2, 0, tiltY, 3.0, 34);

    // 3. Row of gleaming silver key cups & vertical connecting rods along front-left face (+y)
    const keys = [0.16, 0.26, 0.37, 0.57, 0.68, 0.79];
    for (let i = 0; i < keys.length; i++) {
      const g = keys[i];
      const kx = -10 + 13 * g;
      const kz = 11 - 32 * g;
      const ky = 3.6 + g * 0.5;
      // Round raised key cup
      for (let rx = -1.6; rx <= 1.6; rx += 0.45) {
        for (let rz = -1.6; rz <= 1.6; rz += 0.45) {
          if (rx * rx + rz * rz > 2.5) continue;
          splat(kx + rx, ky + 0.6, kz + rz, 0.1, 1, 0.2, silver, 3, 1, tiltY);
        }
      }
      // Side thumb/rod key levers
      splat(kx - 2.6, ky - 1.2, kz + 0.4, -0.8, 0.5, 0.2, silver, 4, 1, tiltY);
      splat(kx - 2.2, ky - 1.2, kz + 0.6, -0.8, 0.5, 0.2, silver, 4, 1, tiltY);
    }
    // Straight silver linkage rod running along key cups
    tubePath([[-10.5, 3.9, 9.5], [2.5, 4.4, -19]], () => 0.65, () => silver, 4, 1, tiltY, 2.5, 12);

    // 4. U-shaped curved silver lower bow sweeping up into upturned flared bell!
    const bow = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + (i / 14) * Math.PI * 1.0;
      bow.push([9.0 + Math.cos(a) * 6.0, 0, -21.0 + Math.sin(a) * 6.2]);
    }
    tubePath(bow, g => 3.7 + g * 0.55, () => silver, 5, 0, tiltY, 2.5, 30);

    // Flared upturned silver bell rising toward upper-right
    const bell = [
      [15.0, 0, -21.0],
      [16.0, 0, -14.0],
      [16.6, 0, -8.0],
      [16.8, 0, -3.5]
    ];
    tubePath(bell, g => 4.25 + g * g * 4.4, (g) => g > 0.90 ? silver : silver, 6, 0, tiltY, 3.0, 42);

    // Dark recessed interior mouth of the upturned silver bell
    for (let ri = 0; ri < 7.2; ri += 0.45) {
      for (let ai = 0; ai < 48; ai++) {
        const a = (ai / 48) * Math.PI * 2;
        const dx = Math.cos(a) * ri, dy = Math.sin(a) * ri;
        const m = ri > 6.4 ? silver : bellDark;
        const dip = ri > 6.4 ? 0.5 : -0.9;
        splat(16.8 + dx, dy, -3.4 + dip, 0, 0, 1, m, ri > 6.4 ? 6 : 7, 1, tiltY);
      }
    }

    // Internal depth seams
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.4 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // Crisp outer silhouette on instrument body
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // 5. Soft deep blue-violet curved 3D sound wave arcs rising smoothly from bell
    const bx = OX + 16.8, by = OY + 8.4 + 2.5;
    for (let w = 0; w < 3; w++) {
      const life = ((t / N) + w / 3) % 1;
      const rad = 5.5 + life * 17.5;
      const cyW = by - 5.0 - life * 11.5;
      const wCol = life < 0.35 ? WAVE_HI : life < 0.72 ? WAVE_MID : WAVE_DK;
      const span = 0.85 + life * 0.2;
      const steps = Math.max(16, Math.ceil(rad * 3));
      for (let s = 0; s <= steps; s++) {
        const a = -Math.PI * 0.5 + (s / steps * 2 - 1) * span;
        const wx = Math.round(bx + Math.cos(a) * rad);
        const wy = Math.round(cyW + Math.sin(a) * rad * 0.55);
        if (wx < 3 || wx > size - 4 || wy < 3 || wy > size - 4) continue;
        const idx = wy * size + wx;
        buf[idx] = wCol;
        if (wy + 1 < size - 3) buf[(wy + 1) * size + wx] = life < 0.5 ? WAVE_MID : OUT;
        if (s === 0 || s === steps) buf[idx] = WAVE_DK;
      }
      // Subtle crisp dark edge below leading wave
      for (let s = 0; s <= steps; s += 2) {
        const a = -Math.PI * 0.5 + (s / steps * 2 - 1) * span;
        const wx = Math.round(bx + Math.cos(a) * rad);
        const wy = Math.round(cyW + Math.sin(a) * rad * 0.55) - 1;
        if (wx >= 3 && wx <= size - 4 && wy >= 3 && wy <= size - 4 && !buf[wy * size + wx]) buf[wy * size + wx] = OUT;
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
return bass_clarinet_curved_iso;
},
function(){
const desert_rain_frog_iso = (() => {
  // desert_rain_frog 12fps 48 frames (true 2:1 iso 3D)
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [52, 26, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MOUTH = hx("#4e2a28");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), id: gid || ++nid, s: strong, mat, pat });
  }
  function grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; }
  function stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol || 5), rows, pal]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hitEll(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  const sand = ramp("#dfbd90", 0.48);
  const belly = ramp("#f6ead0", 0.35);
  const spotDk = ramp("#563426", 0.58);
  const spotMd = ramp("#865c3e", 0.52);
  const lid = ramp("#b48762", 0.52);
  const pupil = ramp("#241724", 0.65);

  const spots = [
    [-8, -4, 19.5, 4.4], [5, -6, 20.5, 4.0], [11, 2, 16.5, 3.8],
    [-11, 4, 15.5, 3.6], [0, -11, 16.5, 4.2], [-3, 9, 17.5, 3.0],
    [9, -9, 14.5, 3.4], [-13, -1, 13.5, 3.2], [7, 7, 17.0, 2.8]
  ];

  function bodyPat(x, y, z, puff) {
    if (y > 9.0 + puff * 2 && z < 8.5 + puff) return belly;
    const sc = 1 + puff * 0.14;
    const scz = 1 + puff * 0.16;
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      const dx = x - s[0] * sc, dy = y - s[1] * sc, dz = (z - s[2] * scz) * 0.85;
      const r = s[3] * (1 + puff * 0.10);
      if (dx * dx + dy * dy + dz * dz < r * r) return i % 2 === 0 ? spotDk : spotMd;
    }
    return sand;
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    // Cute puffer breathing inflation curve (inhale -> hold puffed -> quick cute deflate -> settle)
    const u = t / N;
    let puff = 0;
    if (u < 0.28) puff = Math.sin((u / 0.28) * Math.PI * 0.5);
    else if (u < 0.56) puff = 1.0 - Math.sin(((u - 0.28) / 0.28) * Math.PI) * 0.05;
    else if (u < 0.78) puff = Math.cos(((u - 0.56) / 0.22) * Math.PI * 0.5);
    else puff = 0;

    const rx = 18.6 + puff * 3.8;
    const ry = 17.2 + puff * 3.2;
    const rz = 15.2 + puff * 4.2;
    const cz = 7.6 + puff * 2.2;
    const blink = (t >= 38 && t <= 41);

    // 1. Plump spherical sand body (faces +y left-front!)
    ell(0, 0, cz, rx, ry, rz, sand, (x, y, z) => bodyPat(x, y, z, puff));

    // Soft cream lower chin/belly pouch
    ell(0, 4.5 + puff * 1.4, cz - 3.6 - puff * 0.6, rx * 0.62, ry * 0.62, rz * 0.54, belly);

    // 2. Cute grumpy/worried brow bumps + glossy dark eyes on front-top facing left-front (+y)
    const eyeY = 10.5 + puff * 2.2;
    const eyeZ = cz + rz * 0.60;
    grp(() => {
      for (const ex of [-8.2 - puff * 1.0, 8.2 + puff * 1.0]) {
        ell(ex, eyeY - 1.2, eyeZ + 0.5, 5.2, 4.6, 4.2, lid);
        if (blink) {
          ell(ex, eyeY + 1.8, eyeZ + 0.2, 3.6, 1.4, 0.9, pupil);
        } else {
          ell(ex, eyeY + 1.8, eyeZ - 0.2, 3.2, 2.2, 3.0, pupil);
          stamp([ex - 0.8, eyeY + 3.8, eyeZ + 1.0], ["W"], { W: WHITE }, 10, 0, 0);
        }
      }
    }, true);

    // Worried tiny frown mouth stamped squarely on front sand face
    const my = ry * 0.90 + 0.8, mz = cz - 0.8;
    stamp([0, my, mz], [
      "...MMMM...",
      ".MM....MM.",
      "M........M"
    ], { M: MOUTH }, 12, 0, 0);

    // Tiny nostrils
    stamp([-2.5, my - 0.4, mz + 5.2], ["M"], { M: MOUTH }, 12, 0, 0);
    stamp([2.5, my - 0.4, mz + 5.2], ["M"], { M: MOUTH }, 12, 0, 0);

    // 3. Cute stubby front & side sandy limbs anchored firmly on iso ground
    grp(() => {
      // Front-left hand & foot facing +y
      ell(-9.5 - puff * 1.2, 13.5 + puff * 1.2, -2.5, 4.4, 3.8, 3.2, sand);
      ell(9.5 + puff * 1.2, 13.5 + puff * 1.2, -2.5, 4.4, 3.8, 3.2, sand);
      // Tiny toes
      for (const sx of [-1, 1]) {
        ell(sx * (10.5 + puff * 1.2), 16.5 + puff * 1.2, -4.0, 1.6, 2.2, 1.5, lid);
        ell(sx * (7.8 + puff * 1.2), 16.8 + puff * 1.2, -4.0, 1.5, 2.0, 1.4, lid);
      }
      // Chubby rear hind thighs tucked on outer sides
      ell(-18.5 - puff * 2.2, -2.5, -1.5, 5.2, 6.2, 4.6, spotMd);
      ell(18.5 + puff * 2.2, -2.5, -1.5, 5.2, 6.2, 4.6, spotMd);
    }, true);

    // Raycast render
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const radx = K * p.r * 1.12 + 1, rady = K * p.r * 0.98 + 1;
      const xa = Math.max(2, Math.floor(bx - radx)), xb = Math.min(size - 3, Math.ceil(bx + radx));
      const ya = Math.max(2, Math.floor(by - rady)), yb = Math.min(size - 3, Math.ceil(by + rady));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.45;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hitEll(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.5 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x < 2 || x > size - 3 || y < 2 || y > size - 3) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return desert_rain_frog_iso;
},
function(){
const limestone_karst_sink_iso = (() => {
  // limestone_karst_sink 12fps 48 frames (true 2:1 iso 3D terrain diorama)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 42, 68], L = [255, 255, 246];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), BFLY_S = hx("#d4e4f8"), BFLY_B = hx("#3a3248");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const lime = ramp("#dce2ec", 0.46);
  const limeDark = ramp("#b4bed0", 0.52);
  const grass = ramp("#52c44c", 0.46);
  const grassHi = ramp("#88e862", 0.40);
  const moss = ramp("#3a9842", 0.52);
  const soil = ramp("#7a685c", 0.54);

  // Classic 2:1 isometric voxel/heightfield karst sinkhole diorama block!
  const H = 17.0; // compact clean diorama block fitting ~80% occupancy
  function topHeight(x, y) {
    const r = Math.hypot(x * 0.96, y * 1.04);
    const wave = Math.sin(x * 0.35 + y * 0.25) * 0.65 + Math.cos(x * 0.2 - y * 0.4) * 0.5;
    if (r > 13.0 + wave * 0.6) return 8.8 + wave * 0.8;  // bright white karst outer rim
    if (r > 10.6 + wave * 0.4) return 4.8 + wave * 0.5;  // inner white rock ledge
    return -0.2 + Math.sin(x * 0.6) * Math.cos(y * 0.6) * 0.5; // wide lush green meadow basin!
  }

  function splat(x, y, z, nx, ny, nz, r, id) {
    const sx = Math.round(OX + (x - y));
    const sy = Math.round(OY + (x + y) * 0.5 - z);
    if (sx < 2 || sx > size - 3 || sy < 2 || sy > size - 3) return;
    const i = sy * size + sx;
    const dv = x + y + z;
    if (dv <= dep[i]) return;
    const l = Math.hypot(nx, ny, nz) || 1;
    dep[i] = dv; oid[i] = id;
    col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))];
    lin[i] = r[0];
  }

  // Draw crisp vertical strata side wall strips on static grid buffer
  const baseCol = new Uint32Array(len), baseDep = new Float32Array(len), baseOid = new Int16Array(len), baseLin = new Uint32Array(len);
  baseDep.fill(-1e9);

  function buildBlock() {
    col.fill(0); dep.fill(-1e9); oid.fill(0);

    // 1. Recessed karst top surface sampled finely (step 0.5 -> fast & solid)
    const step = 0.48;
    for (let x = -H; x <= H; x += step) {
      for (let y = -H; y <= H; y += step) {
        if (Math.abs(x) + Math.abs(y) > 29.8) continue;
        const z = topHeight(x, y);
        const hxp = topHeight(x + step, y), hxm = topHeight(x - step, y);
        const hyp = topHeight(x, y + step), hym = topHeight(x, y - step);
        const nx = (hxm - hxp) / (2 * step), ny = (hym - hyp) / (2 * step), nz = 1;
        const r = Math.hypot(x * 0.96, y * 1.04);
        let mat = lime;
        let id = 1;
        if (z < 1.2) {
          mat = ((Math.sin(x * 0.9) * Math.cos(y * 1.1)) > 0.20) ? grassHi : grass;
          id = 2;
        } else if (z < 3.0 && r < 11.4) {
          mat = moss; id = 3;
        } else if (Math.abs(nx) + Math.abs(ny) > 0.8) {
          mat = limeDark; id = 4;
        }
        splat(x, y, z, nx, ny, nz, mat, id);

        const minN = Math.min(hxp, hxm, hyp, hym);
        if (z - minN > 0.5) {
          for (let vz = minN; vz < z; vz += 0.45) {
            const wnx = hxp < hxm ? 0.9 : -0.9;
            const wny = hyp < hym ? 0.9 : -0.9;
            const strata = (Math.floor(vz * 0.5) % 2 === 0) ? lime : limeDark;
            splat(x, y, vz, wnx, wny, 0.25, vz < 1.2 ? moss : strata, 5);
          }
        }
      }
    }

    // 2. Clean crisp flat horizontal sedimentary strata exterior walls (no vertical gap stripes!)
    const botZ = -11.5;
    for (let x = -H; x <= H; x += 0.45) {
      if (Math.abs(x) + H > 29.8) continue;
      const topZ = topHeight(x, H);
      for (let z = botZ; z <= topZ; z += 0.45) {
        const band = Math.floor((z + 14) * 0.36);
        const mat = band === 0 ? soil : (band % 2 === 0 ? lime : limeDark);
        splat(x, H, z, 0, 1, 0, mat, 6);
      }
    }
    for (let y = -H; y <= H; y += 0.45) {
      if (H + Math.abs(y) > 29.8) continue;
      const topZ = topHeight(H, y);
      for (let z = botZ; z <= topZ; z += 0.45) {
        const band = Math.floor((z + 14) * 0.36);
        const mat = band === 0 ? soil : (band % 2 === 0 ? lime : limeDark);
        splat(H, y, z, 1, 0, 0, mat, 7);
      }
    }
    for (let u = 12.8; u <= 17.0; u += 0.45) {
      const v = 29.8 - u;
      for (const [bx, by] of [[u, v], [v, u]]) {
        const topZ = topHeight(bx, by);
        for (let z = botZ; z <= topZ; z += 0.45) {
          const band = Math.floor((z + 14) * 0.36);
          splat(bx, by, z, 0.7, 0.7, 0, band === 0 ? soil : (band % 2 === 0 ? lime : limeDark), 8);
        }
      }
    }

    // 3. Cute rim boulders
    const rocks = [[-13, -3, 9.2, 2.5], [-4, -13, 9.2, 2.2], [11, -8, 9.0, 2.0]];
    for (const [rx, ry, rz, rad] of rocks) {
      for (let dx = -rad; dx <= rad; dx += 0.5) {
        for (let dy = -rad; dy <= rad; dy += 0.5) {
          const rr = dx * dx + dy * dy;
          if (rr > rad * rad) continue;
          const dz = Math.sqrt(rad * rad - rr) * 0.75;
          splat(rx + dx, ry + dy, rz + dz, dx / rad, dy / rad, 0.8, lime, 9);
        }
      }
    }

    // Cache static diorama!
    baseCol.set(col); baseDep.set(dep); baseOid.set(oid); baseLin.set(lin);
  }
  buildBlock();

  function render(t) {
    col.set(baseCol); dep.set(baseDep); oid.set(baseOid); lin.set(baseLin); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;

    // 4. Swaying tiny lush grass blades sprouting inside the sinkhole floor
    const tufts = [
      [-4, -2], [3, 2], [-1, 5], [4, -4], [-5, 3], [0, -1], [2, -5], [-3, -5]
    ];
    for (let i = 0; i < tufts.length; i++) {
      const [gx, gy] = tufts[i];
      const sw = Math.sin(ph + i * 1.1) * 1.1;
      for (let k = 0; k < 5; k++) {
        splat(gx + sw * (k / 5), gy, -0.5 + k * 0.85, -0.2, 0.5, 0.9, k > 2 ? grassHi : grass, 20 + i);
      }
    }

    // 5. Internal depth seams & crisp #251728 outer silhouette on diorama
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.8) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // 6. Tiny white fluttering butterfly rising cleanly out of the karst grass basin!
    const bx3 = Math.sin(ph) * 4.5;
    const by3 = Math.cos(ph * 2) * 2.5;
    const bz3 = 16.5 + Math.sin(ph - 0.6) * 8.0;
    const flap = Math.abs(Math.sin(ph * 6)); // fast lively wingbeat!
    const bsx = Math.round(OX + (bx3 - by3));
    const bsy = Math.round(OY + (bx3 + by3) * 0.5 - bz3);

    function bdot(x, y, c) {
      if (x >= 2 && x <= size - 3 && y >= 2 && y <= size - 3) buf[y * size + x] = c;
    }
    const wSpread = Math.max(1, Math.round(3.8 * flap));
    const wLift = Math.round(2.8 * (1 - flap * 0.4));
    // Outline wings softly
    for (const s of [-1, 1]) {
      for (let wx = 1; wx <= wSpread; wx++) {
        for (let wy = -wLift; wy <= 1; wy++) {
          if (wx === wSpread && wy === -wLift) continue;
          const x = bsx + s * wx, y = bsy + wy;
          for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const tx = x + ox, ty = y + oy;
            if (tx >= 2 && tx <= size - 3 && ty >= 2 && ty <= size - 3 && !buf[ty * size + tx]) bdot(tx, ty, OUT);
          }
        }
      }
    }
    for (const s of [-1, 1]) {
      for (let wx = 1; wx <= wSpread; wx++) {
        for (let wy = -wLift; wy <= 1; wy++) {
          if (wx === wSpread && wy === -wLift) continue;
          bdot(bsx + s * wx, bsy + wy, wy <= -1 ? WHITE : BFLY_S);
        }
      }
    }
    bdot(bsx, bsy - 1, BFLY_B); bdot(bsx, bsy, BFLY_B); bdot(bsx, bsy + 1, BFLY_B);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return limestone_karst_sink_iso;
},
function(){
const split_ergo_keyboard_iso = (() => {
  // split_ergo_keyboard 12fps 48 frames (true 2:1 iso 3D top-down splayed ergo halves)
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [26, 18, 42], L = [250, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.60)].map(pack);
  }
  const OUT = hx("#251728");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const chassis = ramp("#2a3242", 0.56);
  const bezel = ramp("#425068", 0.48);
  const keyDk = ramp("#3a465e", 0.52);
  const keyCyan = ramp("#3eaee0", 0.46);
  const keyGlow = ramp("#aaf4ff", 0.26);
  const cable = ramp("#44aad8", 0.46);
  const feet = ramp("#1f2230", 0.62);

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function rot(M, move) { curM = M; curT = move || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), M: curM, t: curT, bc: world(cx, cy, cz), id: gid || ++nid, s: strong, mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hitBox(p, X0, Y0) {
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
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    return true;
  }

  function splat(x, y, z, nx, ny, nz, r, id) {
    const sx = Math.round(OX + (x - y));
    const sy = Math.round(OY + (x + y) * 0.5 - z);
    if (sx < 2 || sx > size - 3 || sy < 2 || sy > size - 3) return;
    const i = sy * size + sx;
    const dv = x + y + z;
    if (dv <= dep[i]) return;
    const l = Math.hypot(nx, ny, nz) || 1;
    dep[i] = dv; oid[i] = id; hard[i] = 1;
    col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))];
    lin[i] = r[0];
  }

  function keyMat(screenX, waveX, accent) {
    const dist = Math.abs(screenX - waveX);
    if (dist < 4.5) return keyGlow;
    if (dist < 9.0) return keyCyan;
    return accent ? keyCyan : keyDk;
  }

  // Flat on z=0 plane in TRUE 2:1 isometric projection!
  // Viewer looks down screen-Y axis, so rotating -0.785 around Z makes keyboard local +X point screen-RIGHT & +Y point front-down!
  function buildHalf(side, waveX) {
    const splay = side * -0.22;
    const offset = side * 9.0;
    rot(Rz(-0.785 + splay), [offset, -offset, 0]);

    grp(() => {
      box(0, 0, 0, 8.2, 7.4, 2.0, chassis);
      box(0, 0, 1.8, 7.5, 6.7, 0.65, bezel);
      box(side * 4.6, -4.0, -2.3, 1.6, 1.6, 0.8, feet);
      box(side * 4.6, 4.0, -2.3, 1.6, 1.6, 0.8, feet);
      box(-side * 6.8, 5.4, 0.0, 3.2, 2.8, 1.8, chassis);
    }, false);

    for (let c = 0; c < 4; c++) {
      const lx = (c - 1.5) * 3.55;
      const stag = (c === 1 || c === 2) ? -0.8 : 0.45;
      for (let r = 0; r < 3; r++) {
        const ly = (r - 1.0) * 3.8 + stag;
        const w = world(lx, ly, 3.1);
        const scrX = w[0] - w[1];
        const accent = (r === 2 && (c === 0 || c === 3));
        const mat = keyMat(scrX, waveX, accent);
        grp(() => { box(lx, ly, 3.1, 1.4, 1.35, 0.95, mat); }, true);
      }
    }
    for (let k = 0; k < 2; k++) {
      const lx = -side * (5.7 + k * 2.3);
      const ly = 5.4 + k * 0.5;
      const w = world(lx, ly, 2.8);
      const mat = keyMat(w[0] - w[1], waveX, true);
      grp(() => { box(lx, ly, 2.8, 1.05, 1.55, 0.95, mat); }, true);
    }
    end();
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    const waveX = -32 + (t / N) * 64;

    buildHalf(-1, waveX);
    buildHalf(1, waveX);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const radx = K * p.r * 1.25 + 1, rady = K * p.r * 1.12 + 1;
      const xa = Math.max(2, Math.floor(bx - radx)), xb = Math.min(size - 3, Math.ceil(bx + radx));
      const ya = Math.max(2, Math.floor(by - rady)), yb = Math.min(size - 3, Math.ceil(by + rady));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.65;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hitBox(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
        }
      }
    }

    // Braided cyan coiled bridge cable arching between the rear inner edges!
    const cableId = ++nid;
    for (let s = 0; s <= 90; s++) {
      const q = s / 90;
      const u = q * 2 - 1;
      const arcX = u * 7.2 - Math.sin(q * Math.PI) * 9.0;
      const arcY = -u * 7.2 - Math.sin(q * Math.PI) * 9.0;
      const arcZ = 1.5 + Math.sin(q * Math.PI) * 4.8 + Math.cos(q * Math.PI * 10) * 0.35;
      const coilMat = Math.abs(Math.sin(q * Math.PI * 10)) > 0.7 ? keyGlow : cable;
      for (let ai = 0; ai < 10; ai++) {
        const a = (ai / 10) * Math.PI * 2;
        const r = 1.35;
        splat(arcX + Math.cos(a) * r * 0.7, arcY + Math.cos(a) * r * 0.7, arcZ + Math.sin(a) * r, Math.cos(a) * 0.7, Math.cos(a) * 0.7, Math.sin(a), coilMat, cableId);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.4 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return split_ergo_keyboard_iso;
},
function(){
const electric_raclette_grill_iso = (() => {
  // electric_raclette_grill 12fps 48 frames (true 2:1 iso 3D)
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [34, 18, 42], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), MIST = hx("#f8faff"), MISTL = hx("#9ca2c6");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const iron = ramp("#2c303e", 0.58);
  const ironTop = ramp("#3c4252", 0.52);
  const bakelite = ramp("#6c3a2c", 0.54);
  const steel = ramp("#949eb0", 0.48);
  const cheese = ramp("#f4ca44", 0.42);
  const cheeseMelt = ramp("#ffe884", 0.35);
  const meat = ramp("#b45834", 0.52);
  const pan = ramp("#3a3e4e", 0.56);
  const heaterA = flat("#ff5e28");
  const heaterB = flat("#ffaa38");
  const heaterC = flat("#ffe476");

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), id: gid || ++nid, s: strong, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), id: gid || ++nid, s: strong, mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 4 + 48) % 10 >= 6) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.55 - f * Math.PI / 12 + seed) * 1.5);
      mist.push([x, s[1] - k]);
      if (k < h - 5) mist.push([x + 1, s[1] - k]);
    }
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);
    const heatMat = pulse > 0.68 ? heaterC : pulse > 0.30 ? heaterB : heaterA;

    // 1. Base chassis & four rounded rubber feet
    for (const sx of [-13.5, 13.5]) {
      for (const sy of [-8.5, 8.5]) {
        box(sx, sy, -4.4, 2.2, 2.2, 1.2, iron);
      }
    }
    box(0, 0, -2.2, 16.5, 11.4, 1.6, iron);

    // 2. Back wall & left/right open-front pillar legs creating recessed cavity for raclette trays!
    box(0, -9.6, 3.8, 16.5, 1.8, 5.4, iron);
    box(-15.0, 0, 3.8, 1.6, 11.4, 5.4, iron);
    box(15.0, 0, 3.8, 1.6, 11.4, 5.4, iron);

    // Side carrying bakelite handles on outer -x / +x ends
    grp(() => {
      box(-17.8, 0, 7.6, 1.8, 5.2, 1.1, bakelite);
      box(17.8, 0, 7.6, 1.8, 5.2, 1.1, bakelite);
    }, true);

    // 3. Glowing red-orange tubular heating element mounted brightly under top griddle!
    grp(() => {
      box(0, -1.8, 7.2, 12.6, 1.1, 1.0, heatMat);
      box(0, 2.6, 7.2, 12.6, 1.1, 1.0, heatMat);
      box(0, -7.8, 6.2, 13.0, 0.5, 2.2, pulse > 0.45 ? heaterB : heaterA);
    }, true);

    // 4. Two small raclette pans/trays tucked side-by-side with wooden handles jutting left-front (+y)!
    const trayPull1 = 0.7 * Math.sin((t / N) * Math.PI * 2);
    const trayPull2 = -0.7 * Math.sin((t / N) * Math.PI * 2);
    for (const [tx, pull] of [[-6.5, trayPull1], [6.5, trayPull2]]) {
      grp(() => {
        const ty = 3.8 + pull;
        box(tx, ty, 0.8, 5.5, 6.6, 0.75, pan);
        box(tx, ty + 5.8, 1.4, 5.5, 0.7, 0.7, pan);
        box(tx - 4.8, ty, 1.4, 0.7, 6.6, 0.7, pan);
        box(tx + 4.8, ty, 1.4, 0.7, 6.6, 0.7, pan);
        box(tx, ty + 0.3, 1.5, 4.4, 5.0, 0.65, cheese, (x, y) => {
          return (Math.sin(x * 0.9 + y * 0.7) > 0.45) ? cheeseMelt : cheese;
        });
        box(tx, ty + 9.2, 1.3, 1.4, 3.3, 0.85, bakelite);
        box(tx, ty + 6.8, 1.4, 1.0, 0.8, 0.6, steel);
      }, true);
    }

    // 5. Heavy cast-iron top ribbed griddle plate
    box(0, 0, 10.0, 17.4, 12.2, 1.4, ironTop, (x, y, z) => {
      if (z > 11.1) {
        if (Math.abs(x) > 15.8 || Math.abs(y) > 10.8) return iron;
        return (Math.sin(y * 1.45) > 0.25) ? ironTop : iron;
      }
      return iron;
    });

    // Sizzling food on top griddle: seared mini steak & melting cheese wedge
    grp(() => {
      ell(-6.0, -0.6, 12.4, 4.8, 3.4, 1.5, meat, (x, y) => Math.sin(x * 1.2 + y * 0.6) > 0.5 ? iron : meat);
      box(6.6, 0.6, 12.1, 3.9, 3.0, 0.95, cheeseMelt, (x) => Math.abs(x - 6.6) < 1.5 ? cheese : cheeseMelt);
    }, true);

    steam([-6, -1, 15], 12, t, 0);
    steam([6, 1, 14], 13, t, 2);
    steam([0, 8, 5], 9, t, 4);

    // Raycast render
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.18 + 1, ry = K * p.r * 1.04 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.55;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + dx, y = m[1] + dy;
        if (x >= 2 && x <= size - 3 && y >= 2 && y <= size - 3 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) {
      if (m[0] >= 2 && m[0] <= size - 3 && m[1] >= 2 && m[1] <= size - 3) buf[m[1] * size + m[0]] = MIST;
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_raclette_grill_iso;
},
function(){
const tin_windup_ladybug_iso = (() => {
  // tin_windup_ladybug 12fps 48 frames (true 2:1 iso 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 44], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), PUPIL = hx("#1c1424");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const red = ramp("#dc323a", 0.54);
  const redGlint = ramp("#ffa69e", 0.22);
  const black = ramp("#2c2a3a", 0.58);
  const silver = ramp("#cfd8e6", 0.48);
  const seam = ramp("#4a1826", 0.62);

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function rot(M, p, v) {
    p = p || [0, 0, 0]; v = v || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), M: curM, t: curT, bc: world(cx, cy, cz), id: gid || ++nid, s: strong, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), M: curM, t: curT, bc: world(cx, cy, (z0 + z1) / 2), id: gid || ++nid, s: strong, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), M: curM, t: curT, bc: world(cx, cy, cz), id: gid || ++nid, s: strong, mat, pat });
  }
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }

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

  const dots = [
    [-7.5, -5.0, 14.5, 3.6], [7.5, -5.0, 14.5, 3.6],
    [-11.2, 4.0, 10.6, 3.5], [11.2, 4.0, 10.6, 3.5],
    [-7.5, -13.5, 9.2, 3.2], [7.5, -13.5, 9.2, 3.2]
  ];

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.abs(Math.sin(ph * 2)) * 2.0;
    const rock = Math.sin(ph * 2) * 0.08;
    const keySpin = ph * 2; // 2 full 360° rotations smoothly looping!

    // Body tilted slightly rocking in march! Facing +y (left-front)
    rot(Rx(rock), [0, 0, 0], [0, 0, bob]);

    // 1. Dark slate underside metal tin plate
    cyl(0, 0, 0.5, 3.8, 17.5, 17.2, black);

    // 2. Six marching stubby dark tin legs (alternating tripod gait!)
    grp(() => {
      for (let i = 0; i < 3; i++) {
        const yOff = -8.5 + i * 8.5;
        const stepL = Math.sin(ph * 2 + i * 2.1) * 1.9;
        const stepR = -stepL;
        ell(-17.8, yOff + stepL, 0.8 + Math.max(0, stepL) * 0.5, 2.8, 2.0, 2.4, black);
        ell(17.8, yOff + stepR, 0.8 + Math.max(0, stepR) * 0.5, 2.8, 2.0, 2.4, black);
      }
    }, true);

    // 3. Glossy crimson tin dome shell with crisp polka dots & center seam!
    ell(0, -1.5, 3.8, 17.2, 18.8, 15.8, red, (x, y, z) => {
      if (z < 3.6) return null;
      // Wing split center seam running along y-axis (front to back)
      if (Math.abs(x) < 0.8 && y < 12) return seam;
      for (const d of dots) {
        if (Math.hypot(x - d[0], y - d[1], z - d[2]) < d[3]) return black;
      }
      // Glossy enamel highlight streak upper-left
      if (x > -10 && x < -3 && y > 2 && y < 11 && z > 13.5) return redGlint;
      return red;
    });

    // 4. Cute rounded black ladybug head facing left-front (+y) with big wide eyes & antennae!
    grp(() => {
      ell(0, 14.5, 8.2, 9.2, 7.6, 7.2, black);
      // Glossy cartoon eyes stamped cleanly
      stamp([-4.2, 20.6, 10.6], [
        ".WW.",
        "WPPW",
        "WPWW",
        ".WW."
      ], { W: WHITE, P: PUPIL }, 12);
      stamp([4.2, 20.6, 10.6], [
        ".WW.",
        "WPPW",
        "WPWW",
        ".WW."
      ], { W: WHITE, P: PUPIL }, 12);
      // Tiny curved tin antennae
      for (const s of [-1, 1]) {
        cyl(s * 4.5, 17.8, 13.2, 19.2, 0.7, 0.6, black);
        ell(s * 5.8, 19.6, 19.8, 1.8, 1.8, 1.8, red);
      }
    }, true);

    // 5. Spinning metallic silver wind-up key on top-back of shell!
    grp(() => {
      cyl(0, -3.5, 18.0, 29.8, 1.8, 1.8, silver);
      rot(Rz(keySpin), [0, -3.5, 0], [0, 0, bob]);
      // Twin rounded flat butterfly ears of wind-up key with holes simulated by dark center band
      for (const s of [-1, 1]) {
        box(s * 5.8, -3.5, 34.0, 4.6, 1.1, 4.4, silver, (x, y, z) => {
          if (Math.hypot(x - s * 5.8, z - 34.0) < 1.9) return black;
          return silver;
        });
      }
      box(0, -3.5, 31.2, 2.8, 1.4, 1.8, silver);
      end();
    }, true);

    end();

    // Raycast render
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.26 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.4 : 4.8)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x < 2 || x > size - 3 || y < 2 || y > size - 3) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return tin_windup_ladybug_iso;
},
function(){
const ceramic_butter_bell_crock_iso = (() => {
  // ceramic_butter_bell_crock 12fps 48 frames (true 2:1 iso 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [42, 30, 58], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const cream = ramp("#f0e4cc", 0.44);
  const blue = ramp("#5698d8", 0.48);
  const water = ramp("#94d4f8", 0.30);
  const butter = ramp("#fae27a", 0.36);
  const sheen = flat("#ffffff");

  let prims = [], nid = 0, gid = 0, strong = false;
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), id: gid || ++nid, s: strong, mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), id: gid || ++nid, s: strong, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), id: gid || ++nid, s: strong, mat, pat });
  }
  function grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; }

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
              hnx = -wx / l; hny = -wy / l; hnz = 0.18;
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
    prims = []; nid = 0; gid = 0; strong = false;
    const u = t / N;
    // Smooth lid lift -> hover with diagonal glaze sheen -> settle gently
    let lift = 0;
    if (u < 0.25) lift = Math.sin((u / 0.25) * Math.PI * 0.5) * 7.2;
    else if (u < 0.60) lift = 7.2 + Math.sin(((u - 0.25) / 0.35) * Math.PI) * 1.0;
    else if (u < 0.85) lift = Math.cos(((u - 0.60) / 0.25) * Math.PI * 0.5) * 7.2;
    else lift = 0;

    const sheenPos = -20 + ((u + 0.1) % 1) * 40;
    function glazePat(base, x, y, z) {
      const diag = (x - y) * 0.7 + z * 0.35;
      if (x < 4 && y > -4 && Math.abs(diag - sheenPos) < 1.8) return sheen;
      return base;
    }

    // 1. Thick glazed ceramic foot base ring
    cyl(0, 0, -4.6, -1.8, 15.0, 14.4, cream);

    // 2. Bulbous rounded cream porcelain crock body with cool sky-blue ceramic water-line band!
    tube(0, 0, -1.8, 16.0, 16.5, 17.8, 2.2, 12.6, cream, (x, y, z, i, nz) => {
      if (i) return nz > 0.5 ? water : cream;
      if (z > 6.2 && z < 9.8) return glazePat(blue, x, y, z);
      return glazePat(cream, x, y, z);
    });
    ell(0, 0, 6.6, 18.6, 18.6, 8.8, cream, (x, y, z) => {
      if (z < -2.0 || z > 14.8) return null;
      if (z > 6.2 && z < 9.8) return glazePat(blue, x, y, z);
      return glazePat(cream, x, y, z);
    });

    // 3. Soft butter pat peek tucked under the lifted bell lid!
    if (lift > 1.8) {
      cyl(0, 0, 12.2 + lift, 16.6 + lift, 11.2, 11.6, butter);
    }

    // 4. Inverted blue glazed ceramic bell lid with thick collar flange + cute round knob finial!
    grp(() => {
      cyl(0, 0, 15.6 + lift, 19.0 + lift, 19.0, 18.0, blue, (x, y, z) => glazePat(blue, x, y, z));
      ell(0, 0, 18.2 + lift, 17.6, 17.6, 9.2, blue, (x, y, z) => {
        if (z < 17.8 + lift) return null;
        return glazePat(blue, x, y, z);
      });
      cyl(0, 0, 26.0 + lift, 29.8 + lift, 4.2, 3.0, blue);
      ell(0, 0, 32.0 + lift, 5.6, 5.6, 4.2, blue, (x, y, z) => glazePat(blue, x, y, z));
    }, true);

    // Raycast render
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.16 + 1, ry = K * p.r * 1.02 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.55;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.4 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return ceramic_butter_bell_crock_iso;
},
function(){
const gymnastic_hoop_spin_iso = (() => {
  // gymnastic_hoop_spin 12fps 48 frames (true 2:1 iso 3D tilted torus)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 24, 56], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe878");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const gold = ramp("#f0be38", 0.50);
  const cyan = ramp("#4ec4ec", 0.46);
  const whiteTape = ramp("#fafcff", 0.34);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // Orthonormal screen basis perpendicular to iso camera ray (1,1,1):
  // E1 = screen right, E2 = screen up, E3 = toward viewer
  const S2 = Math.SQRT1_2, S6 = 1 / Math.sqrt(6), S3 = 1 / Math.sqrt(3);
  function toIsoBasis(lx, ly, lz) {
    return [
      lx * S2 - ly * S6 + lz * S3,
      -lx * S2 - ly * S6 + lz * S3,
      ly * (2 * S6) + lz * S3
    ];
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;
    // Open tilted heroic hoop spinning gracefully around camera-facing diagonal plane!
    const wobbleX = 0.25 + Math.sin(ph) * 0.36;
    const wobbleY = -0.32 + Math.cos(ph) * 0.32;
    const M = mul(Ry(wobbleY), Rx(wobbleX));

    const R = 19.6;  // graceful slender hoop fitting ~81% occupancy cleanly
    const r = 3.1;
    const NU = 210, NV = 34;

    for (let ui = 0; ui < NU; ui++) {
      const u = (ui / NU) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      for (let vi = 0; vi < NV; vi++) {
        const v = (vi / NV) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const lx = (R + r * cv) * cu;
        const ly = (R + r * cv) * su;
        const lz = r * sv;
        const lnx = cv * cu, lny = cv * su, lnz = sv;

        const rx3 = M[0] * lx + M[1] * ly + M[2] * lz;
        const ry3 = M[3] * lx + M[4] * ly + M[5] * lz;
        const rz3 = M[6] * lx + M[7] * ly + M[8] * lz;
        const rnx = M[0] * lnx + M[1] * lny + M[2] * lnz;
        const rny = M[3] * lnx + M[4] * lny + M[5] * lnz;
        const rnz = M[6] * lnx + M[7] * lny + M[8] * lnz;

        const [wx, wy, wz] = toIsoBasis(rx3, ry3, rz3);
        const [wnx, wny, wnz] = toIsoBasis(rnx, rny, rnz);

        const sx = Math.round(OX + (wx - wy) * 0.85);
        const sy = Math.round(OY + ((wx + wy) * 0.5 - wz) * 1.18);
        if (sx < 3 || sx > size - 4 || sy < 3 || sy > size - 4) continue;
        const i = sy * size + sx;
        const dv = wx + wy + wz;
        if (dv <= dep[i]) continue;
        dep[i] = dv;

        const helix = ((u * 8 + v * 1.5 - ph * 8) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const q = helix / (Math.PI * 2);
        let mat;
        if (q < 0.44) mat = gold;
        else if (q < 0.54) mat = whiteTape;
        else if (q < 0.92) mat = cyan;
        else mat = whiteTape;

        col[i] = mat[shade((wnx * LX + wny * LY + wnz * LZ) / LL)];
      }
    }

    // Fill rare single-pixel inner pinholes for crisp solid enamel feel
    const filled = new Uint32Array(col);
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && col[i - 1] && col[i + 1] && col[i - size] && col[i + size]) {
          filled[i] = col[i - 1];
        }
      }
    }

    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (filled[i]) { buf[i] = filled[i]; continue; }
        if (filled[i - 1] || filled[i + 1] || filled[i - size] || filled[i + size]) buf[i] = OUT;
      }
    }

    for (const [angOff, shift] of [[0.7, 0], [3.9, 24]]) {
      const f = (t + shift) % 48;
      if (f >= 8 && f < 16) {
        const rad = [0, 1, 2, 3, 3, 2, 1, 0][f - 8];
        const lx = Math.cos(angOff) * R, ly = Math.sin(angOff) * R;
        const [wx, wy, wz] = toIsoBasis(M[0] * lx + M[1] * ly, M[3] * lx + M[4] * ly, M[6] * lx + M[7] * ly);
        const sx = Math.round(OX + (wx - wy) * 0.85);
        const sy = Math.round(OY + ((wx + wy) * 0.5 - wz) * 1.18);
        if (sx >= 5 && sx <= size - 6 && sy >= 5 && sy <= size - 6) {
          buf[sy * size + sx] = WHITE;
          for (let k = 1; k <= rad; k++) {
            const c = k === rad ? SPARK : WHITE;
            buf[sy * size + sx - k] = c; buf[sy * size + sx + k] = c;
            buf[(sy - k) * size + sx] = c; buf[(sy + k) * size + sx] = c;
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
return gymnastic_hoop_spin_iso;
},
function(){
const pedestrian_count_clock_iso = (() => {
  // pedestrian_count_clock 12fps 48 frames (true 2:1 iso 3D, zero text/digits)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [28, 22, 42], L = [248, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const housing = ramp("#2e3544", 0.56);
  const trim = ramp("#465066", 0.50);
  const pole = ramp("#4a5468", 0.54);
  const glass = ramp("#142228", 0.60);
  const bolt = ramp("#949eb0", 0.48);
  const greenHi = flat("#7effaa");
  const greenMid = flat("#2ee078");
  const greenOff = flat("#1e3430");
  const amber = flat("#ffc84a");

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), id: gid || ++nid, s: strong, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), id: gid || ++nid, s: strong, mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    // Countdown cycle: 6 bars -> 5 -> 4 -> 3 -> 2 -> 1 -> blinking warning -> reset
    const u = t / N;
    let litBars = 6;
    let warnBlink = false;
    let walkStride = (t % 12) < 6 ? 0 : 1;
    if (u < 0.72) {
      litBars = Math.max(1, 6 - Math.floor((u / 0.72) * 6));
      if (litBars === 1) warnBlink = (t % 4) < 2;
    } else if (u < 0.90) {
      litBars = (t % 4) < 2 ? 1 : 0;
      warnBlink = true;
    } else {
      litBars = 6;
    }

    const walkMat = (warnBlink && litBars === 0) ? amber : greenHi;

    // 1. Short cylindrical steel mounting post + flanged collar underneath
    cyl(0, -1, -24.5, -16.2, 4.2, 4.2, pole);
    cyl(0, -1, -18.2, -15.2, 6.8, 5.8, trim);
    cyl(0, -1, -26.0, -24.0, 6.4, 6.4, trim);

    // 2. Main tall matte-black rectangular traffic signal housing (facing +y left-front!)
    box(0, 0, 5.5, 11.8, 7.6, 21.0, housing);
    // Beveled raised front bezel frame around recessed screens
    grp(() => {
      box(0, 7.3, 5.5, 11.2, 0.9, 20.2, trim);
    }, false);

    // Side mounting lugs & bolts on right-front shadow face (+x)
    grp(() => {
      box(12.6, 0.5, 16.5, 1.3, 2.2, 2.2, trim);
      box(12.6, 0.5, -6.5, 1.3, 2.2, 2.2, trim);
      box(13.8, 0.5, 16.5, 0.6, 1.1, 1.1, bolt);
      box(13.8, 0.5, -6.5, 0.6, 1.1, 1.1, bolt);
    }, true);

    // 3. Upper recessed dark glass screen: green walking person icon (NO text/digits!)
    box(0, 7.6, 15.2, 8.8, 0.8, 8.8, glass, (x, y, z) => {
      if (y < 8.1) return glass;
      const lx = x; // -8.8..+8.8
      const lz = z - 15.2; // -8.8..+8.8
      // Head
      if (Math.hypot(lx, lz - 4.8) < 1.95) return walkMat;
      // Torso
      if (Math.abs(lx) < 1.5 && lz > -1.0 && lz < 3.0) return walkMat;
      // Striding arms
      const armShift = walkStride ? 0.9 : -0.6;
      if (Math.abs((lz - 1.6) - (-lx * 0.75 + armShift * 0.3)) < 1.1 && lx > -4.6 && lx < -1.0) return walkMat;
      if (Math.abs((lz - 1.6) - (lx * 0.75 - armShift * 0.3)) < 1.1 && lx > 1.0 && lx < 4.6) return walkMat;
      // Striding legs
      const legA = walkStride ? 0.65 : 0.95;
      if (Math.abs(lx + (lz + 1.0) * 0.55 * legA) < 1.2 && lz < -0.5 && lz > -6.5) return walkMat;
      if (Math.abs(lx - (lz + 1.0) * 0.55 * legA) < 1.2 && lz < -0.5 && lz > -6.5) return walkMat;
      return glass;
    });

    // 4. Lower recessed dark glass screen: 6 horizontal glowing countdown bars (NO digits!)
    box(0, 7.6, -4.4, 8.8, 0.8, 8.8, glass, (x, y, z) => {
      if (y < 8.1) return glass;
      if (Math.abs(x) > 6.5) return glass;
      const lz = z - (-4.4) + 7.5; // 0..15 bottom to top
      const slot = Math.floor(lz / 2.5);
      const frac = lz - slot * 2.5;
      if (slot >= 0 && slot < 6 && frac > 0.55 && frac < 2.0) {
        if (slot < litBars) {
          if (warnBlink && slot === 0) return amber;
          return slot >= 4 ? greenHi : greenMid;
        }
        return greenOff;
      }
      return glass;
    });

    // 5. Projecting 3D sun-visor hoods over upper and lower screens!
    grp(() => {
      for (const hz of [24.2, 4.6]) {
        // Top visor plate jutting forward (+y)
        box(0, 10.6, hz, 10.0, 3.8, 0.8, housing);
        // Side curved cheeks dropping down
        box(-9.6, 9.6, hz - 3.6, 0.8, 2.8, 3.6, housing);
        box(9.6, 9.6, hz - 3.6, 0.8, 2.8, 3.6, housing);
      }
    }, true);

    // Raycast render
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.4 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return pedestrian_count_clock_iso;
},
function(){
const stained_glass_cullet_iso = (() => {
  // stained_glass_cullet 12fps 48 frames (true 2:1 iso 3D faceted crystal heap)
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [36, 20, 56], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.28), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE = hx("#dff6ff");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // Faceted jewel-toned stained glass cullet ramps
  const ruby = ramp("#ec4c70", 0.48);
  const cobalt = ramp("#3c9cf2", 0.48);
  const amber = ramp("#f4b032", 0.46);
  const emerald = ramp("#3cd896", 0.48);
  const violet = ramp("#8c6cf4", 0.48);

  // Build sharp beveled irregular glass cullet shard (clipped convex planes!)
  function makeShardPlanes(ax, ay, az, cTop, cSide) {
    const pl = [
      [1, 0, 0, ax], [-1, 0, 0, ax],
      [0, 1, 0, ay], [0, -1, 0, ay],
      [0, 0, 1, az], [0, 0, -1, az]
    ];
    // Add crisp diagonal fracture/cleave planes!
    const d1 = Math.hypot(1, 0.7, 0.9);
    pl.push([1 / d1, 0.7 / d1, 0.9 / d1, cTop]);
    const d2 = Math.hypot(-0.8, 0.6, 0.9);
    pl.push([-0.8 / d2, 0.6 / d2, 0.9 / d2, cSide]);
    return pl.flat();
  }

  const shards = [
    // [pos, rotM, dims[ax,ay,az], clip[t,s], mat, sparkOffset]
    { p: [0, 0, 5.5], M: mul(Rz(0.28), Rx(0.18)), pl: makeShardPlanes(7.6, 6.8, 10.2, 10.4, 9.8), r: 14, mat: ruby, sp: [1, 2, 14] },
    { p: [-10.5, -5.5, 9.5], M: mul(Rz(-0.42), Ry(-0.34)), pl: makeShardPlanes(7.8, 6.2, 12.8, 11.4, 11.0), r: 16, mat: cobalt, sp: [-10, -5, 21] },
    { p: [10.0, 4.5, 2.0], M: mul(Rz(0.65), Ry(0.32)), pl: makeShardPlanes(7.2, 6.6, 9.4, 9.5, 9.0), r: 14, mat: amber, sp: [11, 5, 10] },
    { p: [-11.5, 8.2, 1.5], M: mul(Rz(-0.2), Rx(-0.28)), pl: makeShardPlanes(7.6, 5.8, 8.0, 8.8, 8.4), r: 13, mat: amber, sp: [-12, 8, 8] },
    { p: [1.5, 10.2, -1.0], M: mul(Rz(0.18), Rx(-0.38)), pl: makeShardPlanes(7.2, 6.0, 6.8, 8.0, 7.6), r: 12, mat: emerald, sp: [1, 10, 5] },
    { p: [10.5, -7.2, 4.5], M: mul(Rz(-0.55), Rx(0.28)), pl: makeShardPlanes(6.4, 5.8, 8.8, 8.8, 8.2), r: 13, mat: violet, sp: [10, -7, 12] }
  ];

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hEdge = 0;
  function hitShard(s, X0, Y0) {
    const M = s.M, t = s.p;
    const ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
    const ox = M[0] * ax + M[3] * ay + M[6] * az;
    const oy = M[1] * ax + M[4] * ay + M[7] * az;
    const oz = M[2] * ax + M[5] * ay + M[8] * az;
    const dx = M[0] + M[3] + M[6];
    const dy = M[1] + M[4] + M[7];
    const dz = M[2] + M[5] + M[8];

    let lo = -1e9, hi = 1e9, bi = -1, secondHi = 1e9;
    const P = s.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) {
        const v = num / den;
        if (v < hi) { secondHi = hi; hi = v; bi = i; }
        else if (v < secondHi) secondHi = v;
      } else if (den < -1e-9) {
        const v = num / den;
        if (v > lo) lo = v;
      } else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    // Detect crisp facet ridge edge proximity!
    hEdge = (secondHi - hi) < 0.55 ? 1 : 0;
    const nx = P[bi], ny = P[bi + 1], nz = P[bi + 2];
    hnx = M[0] * nx + M[1] * ny + M[2] * nz;
    hny = M[3] * nx + M[4] * ny + M[5] * nz;
    hnz = M[6] * nx + M[7] * ny + M[8] * nz;
    return true;
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const activeShard = Math.floor((t / N) * 6);
    const subF = t % 8;

    for (let si = 0; si < shards.length; si++) {
      const s = shards[si];
      const bx = OX + K * (s.p[0] - s.p[1]), by = OY + K * ((s.p[0] + s.p[1]) * 0.5 - s.p[2]);
      const radx = K * s.r * 1.44 + 2, rady = K * s.r * 1.26 + 2;
      const xa = Math.max(2, Math.floor(bx - radx)), xb = Math.min(size - 3, Math.ceil(bx + radx));
      const ya = Math.max(2, Math.floor(by - rady)), yb = Math.min(size - 3, Math.ceil(by + rady));
      const flash = (si === activeShard && subF < 5);

      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hitShard(s, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = si + 1; hard[i] = 1;
          const l = (hnx * LX + hny * LY + hnz * LZ) / LL;
          if (hEdge) {
            col[i] = flash ? WHITE : s.mat[4];
          } else {
            const idx = shade(l);
            col[i] = s.mat[idx];
          }
          lin[i] = s.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.2) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Crisp bouncing diamond white glint stars popping off facet vertices one shard after another!
    for (let k = 0; k < 2; k++) {
      const si = (activeShard + k * 3) % shards.length;
      const p = shards[si].sp;
      const tf = (t + k * 24) % 8;
      if (tf < 6) {
        const rad = [1, 3, 4, 3, 2, 1][tf];
        const sx = Math.round(OX + (p[0] - p[1]));
        const sy = Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]);
        if (sx >= 6 && sx <= size - 7 && sy >= 6 && sy <= size - 7) {
          buf[sy * size + sx] = WHITE;
          for (let d = 1; d <= rad; d++) {
            const c = d === rad ? ICE : WHITE;
            buf[sy * size + sx - d] = c; buf[sy * size + sx + d] = c;
            buf[(sy - d) * size + sx] = c; buf[(sy + d) * size + sx] = c;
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
return stained_glass_cullet_iso;
}
]);
