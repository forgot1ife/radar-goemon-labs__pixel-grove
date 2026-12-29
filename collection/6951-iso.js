window.pixelBatch("6951-iso",[
function(){
const porcelain_bell_wisp_iso = (() => {
  // porcelain_bell_wisp 12fps 48 frames (true 2:1 iso 3D)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [46, 36, 72], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), EYE = hx("#22182c"), BLUSH = hx("#f8a4bc"), CHIME = hx("#ffe468"), CHIME_DK = hx("#d89828");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const porc = ramp("#f0f4fc", 0.44);
  const cobalt = ramp("#4a7ee0", 0.48);
  const sky = ramp("#7eb8f8", 0.40);
  const gold = ramp("#ebb43a", 0.48);
  const cloth = ramp("#e8effc", 0.42);
  const inside = ramp("#3c4466", 0.60);

  function splat(x, y, z, nx, ny, nz, r, id, st, tilt) {
    const ct = Math.cos(tilt), sn = Math.sin(tilt);
    // Pendulum swing around top loop pivot z=22
    const pz = z - 22;
    const wx = x * ct - pz * sn;
    const wy = y;
    const wz = x * sn + pz * ct + 22;
    const wnx = nx * ct - nz * sn;
    const wny = ny;
    const wnz = nx * sn + nz * ct;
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

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 2.4;
    const tilt = Math.sin(ph) * 0.16;

    // 1. Wavy floating ghostly white cloth tail dangling beneath the bell!
    for (let s = 0; s <= 28; s++) {
      const q = s / 28;
      const sw = Math.sin(ph * 2 - q * 3.8) * 3.8 * q - Math.sin(tilt) * 7.0 * q;
      const cz = -3.0 - q * 16.5 + bob;
      const r = 8.0 * (1 - q * 0.78);
      for (let ai = 0; ai < 34; ai++) {
        const a = (ai / 34) * Math.PI * 2;
        const flare = Math.sin(a * 4 + ph) * 0.9 * (1 - q);
        splat(sw + Math.cos(a) * (r + flare), Math.sin(a) * (r + flare) * 0.85, cz, Math.cos(a), Math.sin(a), -0.3, q > 0.7 ? sky : cloth, 1, 0, tilt * 0.25);
      }
    }

    // 2. Taller graceful flared porcelain bell dome!
    for (let s = 0; s <= 62; s++) {
      const q = s / 62;
      const z = -2.8 + q * 24.5 + bob;
      let rad;
      if (q < 0.22) rad = 16.6 - q * 18.0;
      else rad = 12.6 * Math.cos(((q - 0.22) / 0.78) * Math.PI * 0.5);
      rad = Math.max(0.5, rad);
      const slope = q < 0.22 ? 0.5 : q * 0.85;
      const ringN = Math.max(12, Math.ceil(rad * 4.8));
      for (let ai = 0; ai < ringN; ai++) {
        const a = (ai / ringN) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let mat = porc;
        if (q < 0.08) mat = gold;
        else if (q > 0.10 && q < 0.17 && Math.sin(a * 8) > 0.1) mat = cobalt;
        else if (q > 0.40 && q < 0.68) {
          const fAng = ((a + Math.PI * 2) % (Math.PI / 2)) - Math.PI / 4;
          const dFace = Math.hypot(sa - 1, ca);
          if (dFace > 0.55 && Math.hypot(fAng * 2.2, (q - 0.54) * 3.8) < 0.38) mat = cobalt;
          else if (dFace > 0.55 && Math.hypot(fAng * 2.2, (q - 0.54) * 3.8) < 0.14) mat = gold;
        }
        splat(ca * rad, sa * rad, z, ca, sa, slope, mat, 2, 0, tilt);
      }
    }

    // Dark recessed underside inside bell rim
    for (let r = 0; r < 14.5; r += 1.2) {
      for (let ai = 0; ai < 32; ai++) {
        const a = (ai / 32) * Math.PI * 2;
        splat(Math.cos(a) * r, Math.sin(a) * r, -2.9 + bob, 0, 0, -1, inside, 3, 1, tilt);
      }
    }

    // 3. Cute swinging golden bell clapper orb peaking right under the bell lip
    const clX = -Math.sin(tilt * 1.4) * 4.5;
    for (let dx = -3.2; dx <= 3.2; dx += 0.7) {
      for (let dy = -3.2; dy <= 3.2; dy += 0.7) {
        const rr = dx * dx + dy * dy;
        if (rr > 10.5) continue;
        const dz = Math.sqrt(10.5 - rr);
        splat(clX + dx, 4.0 + dy, -4.0 + dz * 0.8 + bob, dx, dy, dz, gold, 4, 1, tilt);
        splat(clX + dx, 4.0 + dy, -4.0 - dz * 0.8 + bob, dx, dy, -dz, gold, 4, 1, tilt);
      }
    }

    // 4. Sculpted golden hanging bail loop ring on top crown
    for (let ai = 0; ai < 30; ai++) {
      const a = (ai / 30) * Math.PI * 2;
      const lx = Math.cos(a) * 3.2;
      const lz = 23.6 + Math.sin(a) * 3.4 + bob;
      for (let bi = 0; bi < 10; bi++) {
        const b = (bi / 10) * Math.PI * 2;
        const r = 1.1;
        splat(lx + Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, lz + Math.sin(a) * Math.cos(b) * r, Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), gold, 5, 1, tilt);
      }
    }

    // Fill 1px inner pinholes so the glossy porcelain bell stays silky smooth
    const filled = new Uint32Array(col);
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] && col[i + 1] || col[i - size] && col[i + size])) {
          filled[i] = col[i - 1] || col[i - size];
          oid[i] = oid[i - 1] || oid[i - size];
          dep[i] = dep[i - 1] || dep[i - size];
          lin[i] = lin[i - 1] || lin[i - size];
        }
      }
    }
    col.set(filled);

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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Stamp adorable eyes, rosy cheeks & tiny smile on front-left bell face (+y)!
    const ct = Math.cos(tilt), sn = Math.sin(tilt);
    function fPos(x, y, z) {
      const pz = z + bob - 22;
      const wx = x * ct - pz * sn;
      const wz = x * sn + pz * ct + 22;
      return [Math.round(OX + (wx - y)), Math.round(OY + (wx + y) * 0.5 - wz)];
    }
    const [e1x, e1y] = fPos(-4.6, 12.6, 6.2);
    const [e2x, e2y] = fPos(4.6, 12.6, 6.2);
    for (const [ex, ey] of [[e1x, e1y], [e2x, e2y]]) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) buf[(ey + dy) * size + (ex + dx)] = EYE;
      buf[(ey - 1) * size + (ex - 1)] = WHITE;
    }
    const [c1x, c1y] = fPos(-7.6, 12.2, 3.8);
    const [c2x, c2y] = fPos(7.6, 12.2, 3.8);
    for (const [cx, cy] of [[c1x, c1y], [c2x, c2y]]) {
      buf[cy * size + cx] = BLUSH; buf[cy * size + cx + 1] = BLUSH;
    }
    const [mx, my] = fPos(0, 12.8, 4.4);
    buf[my * size + mx - 1] = EYE; buf[(my + 1) * size + mx] = EYE; buf[my * size + mx + 1] = EYE;

    // Popping golden musical chime notes/dots ringing outward from bell sides!
    for (const [side, shift] of [[-1, 0], [1, 24]]) {
      const f = (t + shift) % 48;
      if (f >= 4 && f < 24) {
        const life = (f - 4) / 20;
        const cx = Math.round(OX + side * (22 + life * 8));
        const cy = Math.round(OY + 2 - life * 10);
        if (cx >= 5 && cx <= size - 6 && cy >= 5 && cy <= size - 6) {
          const r = life < 0.6 ? 2 : 1;
          for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = Math.abs(dx) + Math.abs(dy);
            if (d === r + 1 && !buf[(cy + dy) * size + (cx + dx)]) buf[(cy + dy) * size + (cx + dx)] = CHIME_DK;
            else if (d <= r) buf[(cy + dy) * size + (cx + dx)] = d === 0 ? WHITE : CHIME;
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
return porcelain_bell_wisp_iso;
},
function(){
const fingernail_crescent_iso = (() => {
  // fingernail_crescent 12fps 48 frames (true 2:1 iso 3D upright thumb facing viewer)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const bCol = new Uint32Array(len), bLin = new Uint32Array(len), bDep = new Float32Array(len);
  const bOid = new Int16Array(len);
  const OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [64, 30, 50], L = [255, 250, 244];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const skin = ramp("#eab29e", 0.46);
  const crease = ramp("#be7f70", 0.52);
  const nailPink = ramp("#ff9ab4", 0.32);
  const nailFree = ramp("#fffaf6", 0.20);
  const lunula = ramp("#fff5f4", 0.14);
  const gloss = flat("#ffffff");

  const YAW = -0.785;
  const CY = Math.cos(YAW), SY = Math.sin(YAW);

  function splat(x, y, z, nx, ny, nz, r, id) {
    const lx = x, ly = y * 0.98 + z * 0.16, lz = -y * 0.16 + z * 0.98;
    const wx = lx * CY - ly * SY;
    const wy = lx * SY + ly * CY;
    const wz = lz;
    const wnx = nx * CY - ny * SY;
    const wny = nx * SY + ny * CY;
    const wnz = nz;

    const sx = Math.round(OX + (wx - wy) * 0.86);
    const sy = Math.round(OY + ((wx + wy) * 0.5 - wz) * 0.98);
    if (sx < 3 || sx > size - 4 || sy < 3 || sy > size - 4) return;
    const i = sy * size + sx;
    const dv = wx + wy + wz;
    if (dv <= dep[i]) return;
    const l = Math.hypot(wnx, wny, wnz) || 1;
    dep[i] = dv; oid[i] = id;
    col[i] = r[shade((wnx * LX + wny * LY + wnz * LZ) / (l * LL))];
    lin[i] = r[0];
  }

  // Pre-build static sculpted thumb shaft once on init for ultra-fast smooth rendering!
  col.fill(0); dep.fill(-1e9); oid.fill(0);
  for (let v = -21; v <= 28; v += 0.38) {
    let rx, ry;
    if (v <= 8) {
      const taper = 1 + (v + 21) * 0.002;
      rx = 16.5 * taper; ry = 13.8 * taper;
    } else {
      const q = (v - 8) / 20;
      if (q >= 1) continue;
      const c = Math.sqrt(Math.max(0, 1 - q * q));
      rx = 17.4 * c; ry = 14.6 * c;
    }
    const nCount = Math.max(24, Math.ceil(Math.max(rx, ry) * 7.8));
    for (let ai = 0; ai < nCount; ai++) {
      const a = (ai / nCount) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      let mat = skin;
      if (sa > 0.3 && (Math.abs(v + 12.0) < 0.7 || Math.abs(v + 8.5) < 0.55) && Math.abs(ca) < 0.6) mat = crease;
      splat(ca * rx, sa * ry, v, ca, sa, v > 8 ? (v - 8) / 18 : 0, mat, 1);
    }
  }
  // Fill rare 1px inner pinholes in skin mesh
  bCol.set(col); bLin.set(lin); bDep.set(dep); bOid.set(oid);
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i] && col[i - 1] && col[i + 1] && col[i - size] && col[i + size]) {
        bCol[i] = col[i - 1]; bLin[i] = lin[i - 1]; bDep[i] = dep[i - 1]; bOid[i] = oid[i - 1];
      }
    }
  }

  function render(t) {
    col.set(bCol); lin.set(bLin); dep.set(bDep); oid.set(bOid); buf.fill(0);
    // Crisp straight white diagonal specular gloss glides smoothly across the clean pink nail!
    const sheenU = -1.6 + (t / N) * 3.2;

    for (let nu = -1.0; nu <= 1.0; nu += 0.042) {
      for (let nv = -1.0; nv <= 1.0; nv += 0.042) {
        if (nu * nu + nv * nv > 1.0) continue;
        const wFac = nv < 0 ? 1.0 + nv * 0.14 : 1.0 - nv * 0.04;
        const nx3 = nu * 12.8 * wFac;
        const nz3 = 7.4 + nv * 13.6;
        const bulge = Math.sqrt(Math.max(0, 1 - nu * nu * 0.72));
        const tipCurve = Math.max(0, (nz3 - 8) / 20);
        const ny3 = 14.2 * Math.sqrt(Math.max(0.18, 1 - tipCurve * tipCurve * 0.8)) * bulge + 1.5;

        let mat = nailPink;
        // Distinct milky-white half-moon (lunula) at bottom nail root!
        if (Math.hypot(nu * 1.15, (nv + 0.96) * 1.65) < 0.56 && nv < -0.42) mat = lunula;
        // Clean thin ivory-white free nail tip arc across upper edge!
        if (nv > 0.78 - (1 - nu * nu) * 0.04) mat = nailFree;
        // Straight white specular gloss band gliding cleanly left-to-right!
        if (Math.abs((nu * 0.92 + nv * 0.18) - sheenU) < 0.15 && nv > -0.78 && nv < 0.84) mat = gloss;
        splat(nx3, ny3, nz3, nu * 0.35, 1.0, tipCurve * 0.45, mat, 2);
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

    const f = t % 24;
    if (f >= 10 && f < 18) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][f - 10];
      const sx = 35, sy = 24;
      buf[sy * size + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        buf[sy * size + sx - k] = WHITE; buf[sy * size + sx + k] = WHITE;
        buf[(sy - k) * size + sx] = WHITE; buf[(sy + k) * size + sx] = WHITE;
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
return fingernail_crescent_iso;
},
function(){
const clockwork_monocle_visor_iso = (() => {
  // clockwork_monocle_visor 12fps 48 frames (true 2:1 iso 3D steampunk monocle)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [42, 22, 48], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.60)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const brass = ramp("#df9f36", 0.52);
  const copper = ramp("#b46c2c", 0.54);
  const steel = ramp("#b8c6d8", 0.50);
  const lensBlue = ramp("#52a4e8", 0.42);
  const lensCyan = ramp("#8ad8ff", 0.30);
  const glint = flat("#ffffff");

  // Slight hero iso yaw facing viewer cleanly so dual gears & blue lenses pop!
  const YAW = -0.56;
  const CY = Math.cos(YAW), SY = Math.sin(YAW);

  function splat(x, y, z, nx, ny, nz, r, id, st) {
    const wx = x * CY - y * SY, wy = x * SY + y * CY, wz = z;
    const wnx = nx * CY - ny * SY, wny = nx * SY + ny * CY, wnz = nz;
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

  function drawGear(cx, cy, cz, outerR, teeth, spin, mat, id) {
    for (let ai = 0; ai < 96; ai++) {
      const a = (ai / 96) * Math.PI * 2;
      const tVal = Math.sin((a - spin) * teeth);
      const rEdge = tVal > 0.15 ? outerR + 2.4 : outerR;
      for (let rr = outerR * 0.32; rr <= rEdge; rr += 0.6) {
        const lx = cx + Math.cos(a) * rr;
        const lz = cz + Math.sin(a) * rr;
        for (let dy = -1.6; dy <= 1.6; dy += 0.8) {
          const isFace = Math.abs(dy) > 1.2;
          splat(lx, cy + dy, lz, isFace ? 0 : Math.cos(a), isFace ? (dy > 0 ? 1 : -1) : 0, isFace ? 0 : Math.sin(a), mat, id, 1);
        }
      }
    }
    // Center axle pin
    for (let dx = -2; dx <= 2; dx += 0.6) for (let dz = -2; dz <= 2; dz += 0.6) {
      if (dx * dx + dz * dz < 4.2) splat(cx + dx, cy + 2.0, cz + dz, 0, 1, 0, copper, id + 1, 1);
    }
  }

  function drawLensRing(cx, cy, cz, R, rTube, glassMat, sheenPos, id) {
    // 3D Torus brass bezel ring facing +y!
    for (let ui = 0; ui < 120; ui++) {
      const u = (ui / 120) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      for (let vi = 0; vi < 20; vi++) {
        const v = (vi / 20) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const rad = R + rTube * cv;
        splat(cx + rad * cu, cy + rTube * sv * 1.1, cz + rad * su, cv * cu, sv, cv * su, brass, id, 1);
      }
    }
    // Translucent-look domed blue glass lens with diagonal glint sweep!
    const gR = R - rTube * 0.4;
    for (let dx = -gR; dx <= gR; dx += 0.55) {
      for (let dz = -gR; dz <= gR; dz += 0.55) {
        const rr = (dx * dx + dz * dz) / (gR * gR);
        if (rr > 1.0) continue;
        const dome = Math.sqrt(1 - rr) * 2.2;
        const diag = (dx * 0.75 + dz * 0.65) - sheenPos;
        const isGlint = Math.abs(diag) < 1.8 || (diag > 3.2 && diag < 4.2);
        splat(cx + dx, cy + dome * 0.5, cz + dz, dx / gR * 0.35, 1.0, dz / gR * 0.35, isGlint ? glint : glassMat, id + 1, 0);
      }
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const sheenPos = -18 + (t / N) * 36;

    // 1. Two meshing spinning gears positioned cleanly outside main rim (compact ~81% occ!)
    drawGear(14.5, -1.5, 12.2, 5.2, 8, ph, brass, 1);
    drawGear(-15.0, -1.2, -8.2, 4.1, 6, -ph * (8 / 6), steel, 3);

    // 2. Main thick brass monocle bezel ring & cerulean glass lens
    drawLensRing(0, 0, 1.5, 13.0, 2.2, lensBlue, sheenPos, 5);

    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI * 0.5 + 0.4;
      splat(Math.cos(a) * 13.0, 2.5, 1.5 + Math.sin(a) * 13.0, 0, 1, 0, copper, 7, 1);
    }

    // 3. Smaller hinged brass loupe magnifier offset neatly lower-left!
    const swing = Math.sin(ph) * 0.08;
    const lx = -8.8 + Math.sin(swing) * 2.2;
    const lz = -6.2;
    drawLensRing(lx, 4.2, lz, 4.8, 1.5, lensCyan, sheenPos * 0.5, 8);
    for (let k = 0; k < 5; k++) {
      splat(-11.4 + k * 0.4, 2.4 + k * 0.3, -8.0 + k * 0.3, -0.5, 0.8, -0.2, copper, 10, 1);
    }

    // 4. Curved dangling brass chain beads from right-bottom lug!
    for (let k = 0; k <= 10; k++) {
      const q = k / 10;
      const cx = 11.8 + Math.sin(q * Math.PI * 0.7) * 4.4;
      const cz = -8.0 - q * 13.5;
      const cy = 0.5 + Math.sin(q * Math.PI + ph) * 1.2;
      for (let dx = -1.2; dx <= 1.2; dx += 0.55) for (let dz = -1.2; dz <= 1.2; dz += 0.55) {
        if (dx * dx + dz * dz < 1.8) splat(cx + dx, cy, cz + dz, 0, 1, 0, k % 2 ? brass : copper, 11, 1);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.4) { c = lin[j]; break; }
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

    // Crisp sparkle dot on blue lens corner
    const f = t % 24;
    if (f >= 6 && f < 12) {
      const r = [0, 1, 2, 2, 1, 0][f - 6];
      const sx = 33, sy = 31;
      buf[sy * size + sx] = WHITE;
      for (let d = 1; d <= r; d++) {
        buf[sy * size + sx - d] = WHITE; buf[sy * size + sx + d] = WHITE;
        buf[(sy - d) * size + sx] = WHITE; buf[(sy + d) * size + sx] = WHITE;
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
return clockwork_monocle_visor_iso;
},
function(){
const mount_whistle_call_ui_iso = (() => {
  // mount_whistle_call_ui 12fps 48 frames (true 2:1 iso 3D, zero text/digits)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [28, 22, 44], L = [255, 252, 234];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WAVE_HI = hx("#b4eeff"), WAVE_MID = hx("#4cb8ff"), WAVE_DK = hx("#2660a8");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const emerald = ramp("#2ca868", 0.50);
  const emeraldHi = ramp("#52d886", 0.40);
  const gold = ramp("#eeb838", 0.50);
  const bronze = ramp("#b47426", 0.54);
  const crimson = ramp("#dc3c56", 0.50);
  const hornHole = ramp("#4a2818", 0.62);

  // 3/4 isometric emblem tilt showing thick gold extruded bevel rim & clear front face!
  const YAW = -0.58, PITCH = -0.14;
  const CY = Math.cos(YAW), SY = Math.sin(YAW);
  const CP = Math.cos(PITCH), SP = Math.sin(PITCH);

  function splat(x, y, z, nx, ny, nz, r, id, st, scale, pressY) {
    const lx = x * scale, ly = y - pressY, lz = z * scale;
    const tx = lx;
    const ty = ly * CP - lz * SP;
    const tz = ly * SP + lz * CP;
    const wx = tx * CY - ty * SY;
    const wy = tx * SY + ty * CY;
    const wz = tz;

    const tnx = nx, tny = ny * CP - nz * SP, tnz = ny * SP + nz * CP;
    const wnx = tnx * CY - tny * SY, wny = tnx * SY + tny * CY, wnz = tnz;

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

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const u = t / N;
    // Juicy lively elastic press-bounce on beat!
    let scale = 1.0, pressY = 0;
    if (u < 0.14) {
      const k = u / 0.14;
      scale = 1.0 - Math.sin(k * Math.PI) * 0.08;
      pressY = Math.sin(k * Math.PI) * 2.8;
    } else if (u < 0.34) {
      const k = (u - 0.14) / 0.20;
      scale = 1.0 + Math.sin(k * Math.PI) * 0.06;
      pressY = -Math.sin(k * Math.PI) * 1.4;
    }

    const R = 21.0;
    // 1. Thick cylindrical sculpted gold badge rim coin
    for (let dy = -6.0; dy <= 1.2; dy += 0.48) {
      const isBack = dy < -4.8;
      for (let ai = 0; ai < 180; ai++) {
        const a = (ai / 180) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const rad = dy > -0.5 ? R - 0.8 : R;
        splat(ca * rad, dy, sa * rad, ca, isBack ? -0.4 : 0.0, sa, dy < -3.0 ? bronze : gold, 1, 1, scale, pressY);
      }
    }
    // Outer raised gold bezel ring face facing +y
    for (let r = R - 3.6; r <= R; r += 0.45) {
      for (let ai = 0; ai < 180; ai++) {
        const a = (ai / 180) * Math.PI * 2;
        const bevel = r > R - 1.2 ? -0.4 : 0.6;
        splat(Math.cos(a) * r, 1.4 + bevel, Math.sin(a) * r, Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2, gold, 1, 1, scale, pressY);
      }
    }
    // 4 raised gold cardinal rivets on the rim
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI * 0.5;
      const rx = Math.cos(a) * (R - 1.8), rz = Math.sin(a) * (R - 1.8);
      for (let dx = -1.6; dx <= 1.6; dx += 0.55) for (let dz = -1.6; dz <= 1.6; dz += 0.55) {
        if (dx * dx + dz * dz < 2.6) splat(rx + dx, 2.8, rz + dz, 0, 1, 0, gold, 2, 1, scale, pressY);
      }
    }

    // 2. Recessed glossy domed emerald-green dish face
    const dR = R - 3.4;
    for (let dx = -dR; dx <= dR; dx += 0.6) {
      for (let dz = -dR; dz <= dR; dz += 0.6) {
        const rr = (dx * dx + dz * dz) / (dR * dR);
        if (rr > 1.0) continue;
        const dome = (1 - rr) * 1.4;
        const sheen = (dz > 5 && dx < 6 && rr > 0.22 && rr < 0.85) ? emeraldHi : emerald;
        splat(dx, 0.8 + dome, dz, dx / dR * 0.22, 1.0, dz / dR * 0.22, sheen, 3, 0, scale, pressY);
      }
    }

    // 3. Sculpted golden hunting horn / mount call whistle mounted diagonally across emblem!
    for (let s = 0; s <= 46; s++) {
      const q = s / 46; // 0 mouthpiece bottom-left .. 1 flared bell upper-right
      const hx3 = -11.5 + q * 22.0;
      const hz3 = -6.5 + q * 13.5 + Math.sin(q * Math.PI) * -1.4;
      const rad = q < 0.14 ? 2.1 - q * 4.0 : 1.5 + Math.pow(q, 2.2) * 4.6;
      const hy3 = 4.6 + q * 0.8;
      for (let ai = 0; ai < 30; ai++) {
        const a = (ai / 30) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = -0.5 * ca;
        const ny = sa;
        const nz = 0.85 * ca;
        let mat = gold;
        if (q > 0.34 && q < 0.42) mat = bronze;
        if (q > 0.88 && q < 0.94) mat = bronze;
        splat(hx3 + nx * rad, hy3 + ny * rad * 0.95, hz3 + nz * rad, nx, ny, nz, mat, 4, 1, scale, pressY);
      }
    }
    // Dark recessed bell opening facing upper-right
    for (let r = 0; r < 4.5; r += 0.6) {
      for (let ai = 0; ai < 26; ai++) {
        const a = (ai / 26) * Math.PI * 2;
        splat(10.8 + Math.cos(a) * r * 0.4, 5.5 + Math.sin(a) * r * 0.85, 7.1 - Math.cos(a) * r * 0.75, 0.8, 0.2, 0.5, hornHole, 5, 1, scale, pressY);
      }
    }
    // Cute crimson hanging whistle tassel dangling off horn neck!
    const sway = Math.sin(u * Math.PI * 2) * 1.1;
    for (let k = 0; k <= 10; k++) {
      const q = k / 10;
      const r = q > 0.55 ? 2.1 : 0.95;
      for (let dx = -r; dx <= r; dx += 0.6) {
        splat(-0.5 + q * sway + dx, 4.8, -1.8 - q * 8.2, 0, 1, 0, crimson, 6, 1, scale, pressY);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.4) { c = lin[j]; break; }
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

    // 4. Soft sky-blue curved sound wave arcs puffing outward from the gold whistle bell!
    const sx0 = OX + 12, sy0 = OY - 11;
    for (let w = 0; w < 2; w++) {
      const life = ((t / N) + w * 0.5) % 1;
      const rad = 4.0 + life * 13.0;
      const cxW = sx0 + life * 9.0;
      const cyW = sy0 - life * 7.0;
      const cMain = life < 0.4 ? WAVE_HI : life < 0.78 ? WAVE_MID : WAVE_DK;
      const steps = 18;
      for (let s = 0; s <= steps; s++) {
        const a = -0.95 + (s / steps) * 1.45;
        const wx = Math.round(cxW + Math.cos(a) * rad * 0.75);
        const wy = Math.round(cyW + Math.sin(a) * rad * 0.75);
        if (wx < 3 || wx > size - 4 || wy < 3 || wy > size - 4) continue;
        buf[wy * size + wx] = cMain;
        if (wx + 1 < size - 3 && !buf[wy * size + wx + 1]) buf[wy * size + wx + 1] = WAVE_DK;
        if (wx - 1 >= 3 && !buf[wy * size + wx - 1]) buf[wy * size + wx - 1] = OUT;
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
return mount_whistle_call_ui_iso;
},
function(){
const sonic_boom_ring_burst_iso = (() => {
  // sonic_boom_ring_burst 12fps 48 frames (true 2:1 iso 3D open concentric shockwave rings)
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [24, 38, 108], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.35), mix(b, L, 0.80)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CYAN_HI = hx("#96f2ff"), BLUE_LINE = hx("#2a72cc");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0; }

  const ringWhite = ramp("#e0f6ff", 0.42);
  const ringCyan = ramp("#28b4f8", 0.52);
  const ringBlue = ramp("#2062c4", 0.56);

  // Orthonormal screen basis around isometric camera ray (1,1,1):
  // E1 = screen right, E2 = screen up, E3 = straight toward viewer!
  const S2 = Math.SQRT1_2, S6 = 1 / Math.sqrt(6), S3 = 1 / Math.sqrt(3);
  function toIso(lx, ly, lz) {
    // Tilt shockwave slightly (~20°) so all 3 concentric rings look wide open AND unmistakably 3D!
    const ax = lx * 0.94 + lz * 0.34;
    const ay = ly * 0.96;
    const az = -lx * 0.34 + lz * 0.94;
    return [
      ax * S2 - ay * S6 + az * S3,
      -ax * S2 - ay * S6 + az * S3,
      ay * (2 * S6) + az * S3
    ];
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); buf.fill(0);
    const u0 = t / N;

    // 1. Bright crisp shockwave core flash burst at origin
    const coreR = 4.2 + Math.sin(u0 * Math.PI * 6) * 1.1;
    for (let dx = -coreR; dx <= coreR; dx += 0.6) {
      for (let dy = -coreR; dy <= coreR; dy += 0.6) {
        const rr = dx * dx + dy * dy;
        if (rr > coreR * coreR) continue;
        const dz = Math.sqrt(coreR * coreR - rr);
        const [wx, wy, wz] = toIso(dx, dy, dz * 0.8);
        const sx = Math.round(OX + (wx - wy) * 0.86);
        const sy = Math.round(OY + ((wx + wy) * 0.5 - wz) * 1.15);
        if (sx < 4 || sx > size - 5 || sy < 4 || sy > size - 5) continue;
        const i = sy * size + sx;
        const dv = wx + wy + wz;
        if (dv <= dep[i]) continue;
        dep[i] = dv;
        col[i] = rr < coreR * coreR * 0.35 ? WHITE : CYAN_HI;
      }
    }

    // 2. Three wide-open concentric 3D angled torus shockwave rings sweeping outward!
    for (let k = 0; k < 3; k++) {
      const life = (u0 + k / 3) % 1;
      const R = 6.2 + life * 16.5;            // 6.2 -> 22.7 fitting ~82% occupancy!
      const rTube = 2.6 * (1 - life * 0.35) + 0.55;
      const zOff = (life - 0.5) * 14.0;
      const mat = life < 0.34 ? ringWhite : life < 0.68 ? ringCyan : ringBlue;
      const NU = Math.max(96, Math.ceil(R * 8.0));
      const NV = 24;

      for (let ui = 0; ui < NU; ui++) {
        const u = (ui / NU) * Math.PI * 2;
        const cu = Math.cos(u), su = Math.sin(u);
        for (let vi = 0; vi < NV; vi++) {
          const v = (vi / NV) * Math.PI * 2;
          const cv = Math.cos(v), sv = Math.sin(v);
          const lx = (R + rTube * cv) * cu;
          const ly = (R + rTube * cv) * su;
          const lz = zOff + rTube * sv;
          const [wx, wy, wz] = toIso(lx, ly, lz);
          const [wnx, wny, wnz] = toIso(cv * cu, cv * su, sv);

          const sx = Math.round(OX + (wx - wy) * 0.86);
          const sy = Math.round(OY + ((wx + wy) * 0.5 - wz) * 1.15);
          if (sx < 4 || sx > size - 5 || sy < 4 || sy > size - 5) continue;
          const i = sy * size + sx;
          const dv = wx + wy + wz;
          if (dv <= dep[i]) continue;
          dep[i] = dv;
          col[i] = mat[shade((wnx * LX + wny * LY + wnz * LZ) / LL)];
        }
      }
    }

    // 3. Eight sharp 3D radial wind streaks exploding outward past the rings!
    for (let s = 0; s < 8; s++) {
      const ang = (s / 8) * Math.PI * 2 + 0.25;
      const life = (u0 * 2 + s * 0.25) % 1;
      const r0 = 9.0 + life * 12.0;
      const r1 = r0 + 5.2;
      const zS = -3.0 + life * 13.0;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let st = 0; st <= 14; st++) {
        const q = st / 14;
        const rad = Math.min(25.2, r0 + (r1 - r0) * q);
        const [wx, wy, wz] = toIso(ca * rad, sa * rad, zS * (0.4 + q * 0.6));
        const sx = Math.round(OX + (wx - wy) * 0.86);
        const sy = Math.round(OY + ((wx + wy) * 0.5 - wz) * 1.15);
        if (sx < 4 || sx > size - 5 || sy < 4 || sy > size - 5) continue;
        const i = sy * size + sx;
        const dv = wx + wy + wz;
        if (dv <= dep[i]) continue;
        dep[i] = dv;
        col[i] = q > 0.55 ? WHITE : q > 0.25 ? CYAN_HI : BLUE_LINE;
      }
    }

    // Fill rare 1px pinholes for razor-crisp enamel rings
    const filled = new Uint32Array(col);
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && col[i - 1] && col[i + 1] && col[i - size] && col[i + size]) filled[i] = col[i - 1];
      }
    }

    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (filled[i]) { buf[i] = filled[i]; continue; }
        if (filled[i - 1] || filled[i + 1] || filled[i - size] || filled[i + size]) buf[i] = OUT;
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
return sonic_boom_ring_burst_iso;
},
function(){
const nine_tile_magic_square_iso = (() => {
  // nine_tile_magic_square 12fps 48 frames (true 2:1 iso 3D beveled walnut puzzle tray)
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 22, 46], L = [255, 252, 236];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.60)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe884");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const wood = ramp("#ae6e38", 0.52);
  const woodGrain = ramp("#8c5228", 0.56);
  const slot = ramp("#2e2024", 0.64);
  const brassPin = ramp("#e8b842", 0.46);
  const tileR = ramp("#e0404c", 0.48);
  const tileB = ramp("#3c7ee2", 0.48);
  const tileY = ramp("#f2c436", 0.44);
  const tiles = [tileR, tileB, tileY];

  // 3 gorgeous symmetric magic-square color layouts cycling smoothly!
  const patterns = [
    // Phase 0: Cross + corners
    [1, 0, 1,  0, 2, 0,  1, 0, 1],
    // Phase 1: Diagonal X + center red
    [2, 1, 2,  1, 0, 1,  2, 1, 2],
    // Phase 2: Diamond ring + center blue
    [0, 2, 0,  2, 1, 2,  0, 2, 0]
  ];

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
  function rot(M, p, v) {
    p = p || [0, 0, 0]; v = v || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), M: curM, t: curT, bc: world(cx, cy, cz), id: gid || ++nid, s: strong, mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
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
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    // 3 phases of 16 frames each! Center tile lifts, rotates smoothly, flips pattern!
    const phase = Math.floor(t / 16);
    const localF = t % 16;
    const curPat = patterns[phase];
    const nextPat = patterns[(phase + 1) % 3];

    let lift = 0, flipAng = 0, centerCol = curPat[4];
    if (localF >= 4 && localF < 14) {
      const q = (localF - 4) / 10;
      lift = Math.sin(q * Math.PI) * 9.5;
      flipAng = q * Math.PI;
      centerCol = q >= 0.5 ? nextPat[4] : curPat[4];
    } else if (localF >= 14) {
      centerCol = nextPat[4];
    }

    // 1. Warm honey-walnut beveled puzzle tray sitting squarely in 2:1 iso!
    const grainPat = (x, y, z) => (Math.sin(x * 0.55 + y * 0.28) > 0.72 || Math.cos(z * 1.4) > 0.8) ? woodGrain : wood;
    const H = 16.6;
    box(0, 0, -2.0, H, H, 1.8, wood, grainPat);
    grp(() => {
      for (const s of [-1, 1]) {
        box(s * (H - 1.8), 0, 1.5, 1.8, H, 2.0, wood, grainPat);
        box(0, s * (H - 1.8), 1.5, H, 1.8, 2.0, wood, grainPat);
      }
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        box(sx * (H - 1.8), sy * (H - 1.8), 3.7, 0.85, 0.85, 0.45, brassPin);
      }
    }, true);
    box(0, 0, -0.2, H - 3.6, H - 3.6, 0.5, slot);

    // 2. Outer 8 glossy beveled square ceramic tiles in 3x3 layout!
    const pitch = 8.4;
    for (let gy = 0; gy < 3; gy++) {
      for (let gx = 0; gx < 3; gx++) {
        if (gx === 1 && gy === 1) continue;
        const idx = gy * 3 + gx;
        const tx = (gx - 1) * pitch;
        const ty = (gy - 1) * pitch;
        const tileColorIdx = localF >= (9 + (gx + gy) % 3) ? nextPat[idx] : curPat[idx];
        const tMat = tiles[tileColorIdx];
        grp(() => {
          box(tx, ty, 1.3, 3.7, 3.7, 1.3, tMat, (x, y, z) => {
            if (z > 2.3 && Math.abs(x - tx) < 1.1 && Math.abs(y - ty) < 1.1) return brassPin;
            return tMat;
          });
        }, true);
      }
    }

    // 3. Center hero tile lifting, spinning in 3D & switching symmetric pattern!
    const cMat = tiles[centerCol];
    grp(() => {
      rot(mul(Rz(flipAng * 0.5), Rx(flipAng)), [0, 0, 1.8], [0, 0, lift * 0.85]);
      box(0, 0, 1.8, 3.7, 3.7, 1.4, cMat, (x, y, z) => {
        if (Math.abs(z - 1.8) > 1.1 && Math.abs(x) < 1.1 && Math.abs(y) < 1.1) return brassPin;
        return cMat;
      });
      end();
    }, true);

    if (localF >= 7 && localF < 13) {
      const r = [1, 2, 3, 2, 1, 1][localF - 7];
      sparks.push([OX, Math.round(OY - 14 - lift * 0.5), r, SPARK]);
    }

    // Raycast render
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const radx = K * p.r * 1.2 + 1, rady = K * p.r * 1.05 + 1;
      const xa = Math.max(2, Math.floor(bx - radx)), xb = Math.min(size - 3, Math.ceil(bx + radx));
      const ya = Math.max(2, Math.floor(by - rady)), yb = Math.min(size - 3, Math.ceil(by + rady));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.6;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hitBox(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 4.2)) { c = lin[j]; break; }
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
    for (const [sx, sy, r, c] of sparks) {
      if (sx >= 6 && sx <= size - 7 && sy >= 6 && sy <= size - 7) {
        buf[sy * size + sx] = WHITE;
        for (let k = 1; k <= r; k++) {
          const sc = k === r ? c : WHITE;
          buf[sy * size + sx - k] = sc; buf[sy * size + sx + k] = sc;
          buf[(sy - k) * size + sx] = sc; buf[(sy + k) * size + sx] = sc;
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
return nine_tile_magic_square_iso;
},
function(){
const tuning_fork_neuro_iso = (() => {
  // tuning_fork_neuro 12fps 48 frames (true 2:1 iso 3D weighted medical tuning fork)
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 32, 62], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WAVE_HI = hx("#b4f2ff"), WAVE_MID = hx("#48c0f8"), WAVE_DK = hx("#2660a6");

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  const steel = ramp("#c6d2e2", 0.48);
  const damper = ramp("#94a4bc", 0.52);
  const brass = ramp("#eab63e", 0.48);
  const tipCap = ramp("#dce6f2", 0.40);

  // Crisp bright hero lighting on chrome medical fork
  const YAW = -0.56;
  const CY = Math.cos(YAW), SY = Math.sin(YAW);

  function splat(x, y, z, nx, ny, nz, r, id, st) {
    const wx = x * CY - y * SY, wy = x * SY + y * CY, wz = z;
    const wnx = nx * CY - ny * SY, wny = nx * SY + ny * CY, wnz = nz;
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

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // Crisp high-frequency opposite-phase prong flexion vibration!
    const vib = Math.sin((t / N) * Math.PI * 16) * 1.45;

    // 1. Cylindrical brushed steel stem & flanged medical grip base disk
    for (let z = -22.5; z <= -3.5; z += 0.5) {
      const r = z < -20.5 ? 4.4 : z < -18.5 ? 3.0 : 2.35;
      const mat = z < -20.5 ? damper : steel;
      for (let ai = 0; ai < 30; ai++) {
        const a = (ai / 30) * Math.PI * 2;
        splat(Math.cos(a) * r, Math.sin(a) * r, z, Math.cos(a), Math.sin(a), 0, mat, 1, 0);
      }
    }
    // Bottom disk flat cap
    for (let rr = 0; rr < 4.4; rr += 0.6) for (let ai = 0; ai < 24; ai++) {
      const a = (ai / 24) * Math.PI * 2;
      splat(Math.cos(a) * rr, Math.sin(a) * rr, -22.5, 0, 0, -1, damper, 1, 1);
    }
    // Shoulder junction block where stem splits into U-neck
    for (let z = -4.5; z <= -1.0; z += 0.55) {
      for (let dx = -3.8; dx <= 3.8; dx += 0.6) for (let dy = -2.4; dy <= 2.4; dy += 0.6) {
        splat(dx, dy, z, dx * 0.2, dy * 0.3, -0.5, steel, 2, 0);
      }
    }

    // 2. Graceful symmetric U-shaped curved neck branching up into two parallel vibrating tines!
    for (let s = 0; s <= 32; s++) {
      const a = Math.PI + (s / 32) * Math.PI; // PI -> 2PI (bottom arc)
      const cx = Math.cos(a) * 10.6;
      const cz = 7.5 + Math.sin(a) * 10.0;
      const nx0 = Math.cos(a), nz0 = Math.sin(a);
      for (let k = -2.2; k <= 2.2; k += 0.6) {
        for (let dy = -2.1; dy <= 2.1; dy += 0.6) {
          const isFace = Math.abs(dy) > 1.7;
          splat(cx + nx0 * k, dy, cz + nz0 * k, isFace ? 0 : nx0 * (k >= 0 ? 1 : -1), isFace ? (dy > 0 ? 1 : -1) : 0, isFace ? 0 : nz0 * (k >= 0 ? 1 : -1), steel, 2, 0);
        }
      }
    }

    // 3. Twin parallel rectangular-chamfered vibrating prongs + cylindrical damper weights & brass screws!
    for (const side of [-1, 1]) {
      const prongId = side < 0 ? 3 : 4;
      for (let z = 7.5; z <= 31.0; z += 0.5) {
        const q = (z - 7.5) / 23.5; // 0 base .. 1 tip
        const px = side * (10.6 + vib * q * q);
        const isTip = z > 28.0;
        const tMat = isTip ? tipCap : steel;
        for (let dx = -2.1; dx <= 2.1; dx += 0.6) {
          for (let dy = -2.1; dy <= 2.1; dy += 0.6) {
            const nx = Math.abs(dx) > 1.6 ? (dx > 0 ? 1 : -1) : 0;
            const ny = Math.abs(dy) > 1.6 ? (dy > 0 ? 1 : -1) : 0;
            const nz = isTip && z > 30.2 ? 1 : 0;
            splat(px + dx, dy, z, nx, ny, nz, tMat, prongId, 1);
          }
        }
      }

      // Iconic neurological damper weight clamped near tip (z = 19..27)!
      const wX = side * (10.6 + vib * 0.65);
      for (let z = 19.0; z <= 27.0; z += 0.55) {
        for (let dx = -4.2; dx <= 4.2; dx += 0.65) {
          for (let dy = -3.4; dy <= 3.4; dy += 0.65) {
            if (Math.abs(dx) + Math.abs(dy) > 6.5) continue;
            const nx = Math.abs(dx) > 3.4 ? (dx > 0 ? 1 : -1) : 0;
            const ny = Math.abs(dy) > 2.6 ? (dy > 0 ? 1 : -1) : 0;
            const nz = z > 26.3 ? 1 : z < 19.7 ? -1 : 0;
            splat(wX + dx, dy, z, nx, ny, nz, damper, prongId + 2, 1);
          }
        }
      }
      // Small crisp brass tightening screw protruding on outer edge of weight!
      for (let sx = 4.2; sx <= 6.2; sx += 0.55) {
        const rr = sx > 5.4 ? 1.8 : 1.0;
        for (let ai = 0; ai < 16; ai++) {
          const a = (ai / 16) * Math.PI * 2;
          splat(wX + side * sx, Math.cos(a) * rr, 23.0 + Math.sin(a) * rr, side, Math.cos(a) * 0.5, Math.sin(a) * 0.5, brass, prongId + 4, 1);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.3) { c = lin[j]; break; }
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

    // 4. Clear luminous sky-blue acoustic vibration arcs rippling out symmetrically from both tips!
    for (const side of [-1, 1]) {
      const originX = side < 0 ? 22 : 58;
      const originY = 23;
      for (let w = 0; w < 2; w++) {
        const life = ((t / N) + w * 0.5) % 1;
        const rad = 3.5 + life * 11.5;
        const cMain = life < 0.35 ? WAVE_HI : life < 0.72 ? WAVE_MID : WAVE_DK;
        for (let s = 0; s <= 14; s++) {
          const a = -0.78 + (s / 14) * 1.56;
          const wx = Math.round(originX + side * Math.cos(a) * rad);
          const wy = Math.round(originY + Math.sin(a) * rad * 0.85);
          if (wx < 3 || wx > size - 4 || wy < 3 || wy > size - 4) continue;
          buf[wy * size + wx] = cMain;
          if (wx - side >= 3 && wx - side <= size - 4 && !buf[wy * size + wx - side]) buf[wy * size + wx - side] = OUT;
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
return tuning_fork_neuro_iso;
},
function(){
const antique_hat_stand_mirror_iso = (() => {
  // 鏡付きのアンティーク帽子掛け　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff0a8")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c); } }
  };

  const LX = -0.28, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  const wood = ramp("#6b4029", 0.56);
  const darkWood = ramp("#4a2b1d", 0.55);
  const brass = ramp("#d9a234", 0.52);
  const brassHi = flat("#fff4b8");
  const mirrorBase = ramp("#8bbbd8", 0.36);
  const mirrorLight = flat("#d7f0fb");
  const mirrorWhite = flat("#ffffff");
  const shadowFloor = flat("#3e3148");

  function build(t, S) {
    // Subtle isometric contact pedestal disc shadow
    S.cyl(0, 0, -0.8, 0.2, 13.5, 13.0, shadowFloor);

    // Three splayed antique tripod legs resting gracefully on the floor
    S.line_(() => {
      for (let k = 0; k < 3; k++) {
        const a = (k * 2 * Math.PI) / 3 + 0.52;
        const ca = Math.cos(a), sa = Math.sin(a);
        const legPts = [
          [ca * 2.2, sa * 2.2, 12.5],
          [ca * 6.5, sa * 6.5, 10.2],
          [ca * 10.6, sa * 10.6, 5.2],
          [ca * 13.2, sa * 13.2, 1.8]
        ];
        S.chain(legPts, 2.3, 1.7, wood, null, 1.3);
        S.ball([ca * 13.8, sa * 13.8, 1.6], 2.1, brass);
      }
    });

    // Turned central walnut pillar with decorative rings
    S.grp(() => {
      S.cyl(0, 0, 8.5, 31, 2.8, 2.2, wood);
      S.ell(0, 0, 12.2, 4.0, 4.0, 2.5, darkWood);
      S.ell(0, 0, 17.8, 3.4, 3.4, 1.8, brass);
      S.ell(0, 0, 24.5, 3.6, 3.6, 2.0, wood);
      S.ell(0, 0, 28.6, 3.2, 3.2, 1.5, brass);
    });

    // Angled oval mirror frame + reflective glass pane
    const frameM = mul(Rz(-0.18), Rx(0.08));
    const sweep = (t / N) * 56 - 28;
    S.rot(frameM, [0, 0, 39], [0, 0, 0]);
    S.line_(() => {
      S.grp(() => {
        // Outer dark mahogany oval frame backing
        S.ell(0, -1.3, 39, 12.2, 2.6, 15.6, darkWood);
        S.ell(0, 0.1, 39, 11.4, 2.4, 14.8, wood);
        // Brass inner trim rim
        S.ell(0, 1.0, 39, 9.7, 1.9, 13.0, brass);
        // Crown brass finial ornament on top of frame
        S.ell(0, -0.2, 55.6, 2.5, 2.5, 1.6, wood);
        S.ball([0, -0.2, 58.6], 2.4, brass);
      });
      // Mirror glass surface with sweeping diagonal light glint
      S.ell(0, 1.55, 39, 8.6, 1.6, 11.7, mirrorBase, (x, y, z) => {
        const u = x + (z - 39) * 0.72 - sweep;
        if (Math.abs(u) < 2.1) return mirrorWhite;
        if (u > -4.6 && u < 4.6) return mirrorLight;
        const rim = (x / 8.6) * (x / 8.6) + ((z - 39) / 11.7) * ((z - 39) / 11.7);
        if (rim > 0.76 && z > 42) return mirrorLight;
        return mirrorBase;
      });
    });
    S.end();

    // Four curved antique brass hat hooks arranged at two tiers
    const hookPulse = Math.floor((t / N) * 4);
    const hookSpecs = [
      { ang: 0.35, z: 21.5, r: 12.6, h: 5.5, idx: 0 },
      { ang: Math.PI - 0.35, z: 21.5, r: 12.6, h: 5.5, idx: 1 },
      { ang: -0.45, z: 26.8, r: 14.5, h: 6.2, idx: 2 },
      { ang: Math.PI + 0.45, z: 26.8, r: 14.5, h: 6.2, idx: 3 }
    ];
    S.line_(() => {
      for (const hk of hookSpecs) {
        const ca = Math.cos(hk.ang), sa = Math.sin(hk.ang);
        const pts = [
          [ca * 2.4, sa * 2.4, hk.z],
          [ca * (hk.r * 0.58), sa * (hk.r * 0.58), hk.z - 2.6],
          [ca * (hk.r * 0.94), sa * (hk.r * 0.94), hk.z - 0.8],
          [ca * hk.r, sa * hk.r, hk.z + hk.h]
        ];
        const m = hk.idx === hookPulse && (t % 12) < 5 ? brassHi : brass;
        S.chain(pts, 1.35, 1.15, brass, null, 1.1);
        S.ball([ca * hk.r, sa * hk.r, hk.z + hk.h + 1.0], 2.05, m);
      }
    });

    // Twinkling brass highlights across hooks and crown
    S.tw(t, 4, [11.5, 4.5, 29.5]);
    S.tw(t, 16, [-11.5, -5.2, 34.5]);
    S.tw(t, 28, [0.5, 0.5, 60.5]);
    S.tw(t, 38, [-9.8, 3.8, 29.2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return antique_hat_stand_mirror_iso;
},
function(){
const roasted_corn_tea_cup_iso = (() => {
  // 香ばしいとうもろこし茶の湯呑み　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f8f9ff"), MISTL = hx("#a79ec0");

  let prims = [], sparks = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 14 >= 9) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.9);
        mist.push([x, s[1] - k]);
        if (k < h - 5) mist.push([x + 1, s[1] - k]);
      }
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c || hx("#ffe46b")]); }
    }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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
              hnx = -wx / l; hny = -wy / l; hnz = 0.14;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; mist = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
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

  const clay = ramp("#9a6a42", 0.50);
  const clayDark = ramp("#66422c", 0.55);
  const clayRim = ramp("#c49364", 0.40);
  const coaster = ramp("#4a2d24", 0.56);
  const teaDeep = ramp("#d98b18", 0.35);
  const teaMid = ramp("#f0b532", 0.25);
  const teaBright = flat("#ffdf6e");
  const teaGlint = flat("#fff8cf");

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;

    // Dark walnut wooden coaster saucer
    S.cyl(0, 0, -1.2, 2.0, 20.0, 20.4, coaster, (x, y, z, i, nz) => {
      if (nz > 0.5 && Math.hypot(x, y) < 16.5) return clayDark;
      return coaster;
    });

    // Tapered stoneware foot ring
    S.cyl(0, 0, 2.0, 6.2, 11.4, 13.5, clayDark);

    // Thick hand-thrown brown ceramic yunomi cup with wheel-thrown bands
    S.tube(0, 0, 5.2, 27.2, 14.5, 17.2, 2.5, 23.0, clay, (x, y, z, i, nz) => {
      // Tea liquid top surface inside the rim
      if (i && nz > 0.5) {
        const d = Math.hypot(x, y);
        const wave = Math.sin(d * 0.72 - phase * 2);
        const sway = Math.sin(x * 0.26 - y * 0.2 + phase) * 0.6;
        const v = wave * 0.6 + sway;
        if (d > 12.2) return teaBright;
        if (Math.abs(x + 4.5 + Math.sin(phase) * 1.4) < 3.6 && Math.abs(y + 2.5) < 2.2) return teaGlint;
        if (v > 0.55) return teaBright;
        if (v > -0.25) return teaMid;
        return teaDeep;
      }
      if (i) return clayRim;
      if (nz > 0.5) return clayRim;
      // Rustic wheel-thrown horizontal bands & subtle speckles
      const band = Math.sin(z * 1.05);
      if (z < 10.5) return clayDark;
      if (z > 24.4) return clayRim;
      if (band > 0.65) return clayRim;
      if (band < -0.7) return clayDark;
      if (((Math.floor(x * 5 + y * 3 + z * 7) % 13) + 13) % 13 === 0) return clayDark;
      return clay;
    });

    // Subtle rising golden shimmer & gentle swirling aroma steam
    const wob = Math.sin(phase) * 1.2;
    S.steam([-5.2 + wob * 0.4, -3.5, 30.5], 17, t, 0);
    S.steam([3.2 - wob * 0.4, -6.0, 31.2], 15, t, 2);

    // Warm corn-gold glints on coaster & surface
    S.tw(t, 6, [-15.5, 13.0, 3.0]);
    S.tw(t, 24, [15.0, 12.5, 3.0]);
    S.tw(t, 36, [-4.0, -4.0, 26.0]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return roasted_corn_tea_cup_iso;
},
function(){
const paper_mill_drying_barn_iso = (() => {
  // 和紙を干す板壁の紙漉き小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 50, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let cx = 0, cy = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    cx /= n; cy /= n;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      let a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (a * cx + b * cy > d) { a = -a; b = -b; d = -d; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c || WHITE]); }
    }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        s = zb; hnx = 0; hny = 0; hnz = 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  const grass = ramp("#6e9652", 0.48);
  const stone = ramp("#958f88", 0.46);
  const earth = ramp("#6d5242", 0.50);
  const plaster = ramp("#ece6d8", 0.34);
  const cedar = ramp("#563b2c", 0.54);
  const board = ramp("#855b3c", 0.46);
  const roof = ramp("#3c4b68", 0.52);
  const roofRidge = ramp("#5f7090", 0.42);
  const shoji = ramp("#f4e8ca", 0.28);
  const water = ramp("#6ec1e4", 0.32);
  const washi = ramp("#f7f4ec", 0.22);
  const washiGlow = flat("#ffffff");

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    const flutter = Math.sin(phase) * 0.095;
    const sheenPos = (t / N) * 26 - 13;

    // Courtyard isometric grass & earthen base
    S.box(1.0, 2.0, -1.6, 19.0, 19.0, 1.9, earth, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (x > -2 && x < 17 && y > -1 && y < 17) return (((x + y) | 0) & 3) === 0 ? stone : grass;
        return grass;
      }
      return earth;
    });

    // Main stone foundation plinth beneath barn
    S.box(-5.5, -3.5, 1.4, 12.2, 12.5, 1.4, stone);

    // Barn body: white plaster upper wall + dark cedar board wainscot + timber framing
    const wallPat = (x, y, z, nx, ny, nz) => {
      // Dark timber corner posts
      if (Math.abs(x + 5.5) > 10.6 && Math.abs(y + 3.5) > 10.9) return cedar;
      if (Math.abs(z - 12.6) < 0.85) return cedar;
      // Front-left face (y = 8.4): sliding lattice door & shoji pane
      if (ny > 0.5) {
        if (x > -10.5 && x < -2.5 && z > 2.8 && z < 14.5) {
          if (Math.abs(x + 6.5) < 0.5 || Math.abs(z - 6.8) < 0.5 || Math.abs(z - 10.8) < 0.5) return cedar;
          return z > 8.5 ? shoji : board;
        }
        if (x > -1.0 && x < 4.5 && z > 11.2 && z < 17.5) {
          if (Math.abs(x - 1.7) < 0.45 || Math.abs(z - 14.3) < 0.45) return cedar;
          return shoji;
        }
      }
      // Front-right face (x = 5.9): small cedar shutter opening
      if (nx > 0.5 && y > -8 && y < 2 && z > 10 && z < 17.5) {
        if (Math.abs(y + 3) < 0.45 || Math.abs(z - 13.8) < 0.45) return cedar;
        return shoji;
      }
      if (z < 12.2) return ((Math.floor((x + y) * 1.1) & 1) === 0) ? cedar : board;
      return plaster;
    };
    S.box(-5.5, -3.5, 11.5, 11.4, 11.7, 9.0, plaster, wallPat);

    // Triangular white plaster gable end wall on top (facing front-right/left along X)
    S.ypr(-15.2, 8.2, [[-16.9, 20.4], [5.9, 20.4], [-5.5, 30.8]], plaster, (x, y, z) => {
      if (Math.abs(x + 5.5) < 0.9 || Math.abs(z - 25.0) < 0.65) return cedar;
      if (Math.abs(x + 5.5) < 3.0 && z > 21.5 && z < 26.8) return cedar;
      return plaster;
    });

    // Steep pitched slate-blue kawara tiled gable roof (left slope + right slope + ridge cap)
    S.line_(() => {
      const roofPat = (x, y, z) => {
        if (((Math.floor((y + 40) * 0.68) & 1) === 0) && ((Math.floor((z + x) * 0.7) & 1) === 0)) return roofRidge;
        return roof;
      };
      S.ypr(-17.4, 10.6, [[-19.8, 18.8], [-5.5, 33.4], [-5.5, 30.5], [-18.2, 17.5]], roof, roofPat);
      S.ypr(-17.4, 10.6, [[-5.5, 33.4], [8.8, 18.8], [7.2, 17.5], [-5.5, 30.5]], roof, roofPat);
      // Horizontal ridge beam cap
      S.box(-5.5, -3.4, 33.0, 1.3, 14.3, 1.4, roofRidge);
    });

    // Small wooden water soaking bucket in front-left yard
    S.grp(() => {
      S.cyl(-11.0, 15.0, 0.5, 7.6, 3.6, 4.1, board, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5 && Math.hypot(x + 11.0, y - 15.0) < 3.3) return water;
        if (Math.abs(z - 2.6) < 0.5 || Math.abs(z - 6.0) < 0.5) return cedar;
        return board;
      });
    });

    // Leaning cedar drying board + fluttering white washi sheet in the front courtyard
    const boardM = Ry(-0.34);
    S.rot(boardM, [10.0, 11.0, 0.6], [0, 0, 0]);
    S.line_(() => {
      S.box(10.0, 11.0, 9.2, 1.1, 7.6, 8.8, board, (x, y, z) => {
        if (Math.abs(z - 4.0) < 0.6 || Math.abs(z - 14.5) < 0.6) return cedar;
        return board;
      });
    });
    S.end();

    // Washi sheet subtly fluttering out from the board at its bottom/right corner
    const sheetM = mul(Ry(-0.34 + flutter), Rx(flutter * 0.45));
    S.rot(sheetM, [11.3, 11.0, 15.8], [0, 0, 0]);
    S.line_(() => {
      S.box(11.4, 11.0, 9.2, 0.45, 6.2, 7.0, washi, (x, y, z) => {
        const d = (y - 11.0) * 0.9 + (z - 9.2) * 0.7 - sheenPos;
        if (Math.abs(d) < 2.2) return washiGlow;
        return washi;
      });
    });
    S.end();

    // Soft bright sparkles off the drying white washi paper
    S.tw(t, 8, [12.8, 12.2, 13.0]);
    S.tw(t, 28, [12.0, 7.8, 9.0]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return paper_mill_drying_barn_iso;
}
]);
