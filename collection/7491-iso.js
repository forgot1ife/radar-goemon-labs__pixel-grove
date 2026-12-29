window.pixelBatch("7491-iso",[
function(){
const coastal_wave_cut_notch_iso = (() => {
  // 海岸の波食窪み崖　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 22, 38], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#241926");

  let prims = [], drops = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const pts = [];
    for (const sx of [-a, a]) for (const sy of [-b, b]) for (const sz of [-c, c]) pts.push([cx + sx, cy + sy, cz + sz]);
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < 24; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function hash(a, b) { return ((Math.round(a * 2.5) * 43 + Math.round(b * 2.5) * 73) ^ Math.round(a * b)) & 15; }

  const rockA = ramp("#a66642", 0.55);
  const rockB = ramp("#7d4834", 0.55);
  const rockL = ramp("#cc8d5e", 0.45);
  const rockWet = ramp("#3b2324", 0.55);
  const grass = ramp("#4b9445", 0.52);
  const grassL = ramp("#7dc454", 0.35);
  const flowerW = flat("#fff8d6"), flowerY = flat("#ffd24d");
  const sea = ramp("#1d6ea8", 0.55);
  const seaTop = ramp("#48aee8", 0.25);
  const foam = flat("#dff8ff"), white = flat("#ffffff");

  const rockPat = (x, y, z) => {
    const band = Math.floor((z + (((x * 3 + y * 2) | 0) & 3) * 0.3) / 3.8);
    const n = hash(x + y, z);
    if (z < 11.2 && y > -7.5) return rockWet;
    if (z > 20.5 && y > 4.5) return rockL;
    if ((band & 1) === 0) return n === 0 ? rockB : rockA;
    return n === 15 ? rockL : rockB;
  };
  const grassPat = (x, y, z) => {
    if (z > 34.5) {
      if (Math.hypot(x - 1, y + 4) < 1.1) return flowerW;
      if (Math.hypot(x + 5, y - 6) < 1.1) return flowerY;
      return hash(x, y) < 5 ? grassL : grass;
    }
    return grass;
  };

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const surge = 0.5 - 0.5 * Math.cos(ph); // 0=引き戻り, 1=窪みの奥へざぶんと寄せる
    const breeze = Math.sin(ph) * 0.7;

    // Orient cutaway along the +x face (bright bottom-right profile!) so the viewer
    // sees the FULL deep crescent wave-cut notch, overhang brow, and surging sea wave!
    grp(() => {
      // Lower submerged bedrock plinth
      box(0, 0, 2.4, 11.5, 17.5, 2.4, rockB, rockPat);
      // Tall back sandstone cliff wall (y = -17.5 .. -6.5)
      box(0, -12.0, 18.0, 11.5, 5.5, 14.5, rockA, rockPat);
      // Deep crescent inner cave back bevels (concave curve carved straight into y=-6.5..+2)
      box(0, -4.8, 6.8, 11.5, 3.2, 2.2, rockWet, rockPat);
      box(0, -5.8, 16.8, 11.5, 2.2, 2.4, rockB, rockPat);
      // Dramatic overhanging cliff strata jutting forward toward sea (+y)!
      box(0, -2.5, 22.8, 11.5, 11.0, 2.6, rockB, rockPat);
      box(0, 0.5, 27.5, 11.5, 13.5, 2.8, rockA, rockPat);
      box(0, 2.5, 31.8, 11.5, 14.5, 2.2, rockL, rockPat);
    });

    // 2. Lush cliff-top green grass turf crown with slight overhanging tufts
    grp(() => {
      box(0, 2.0, 35.1, 12.0, 15.2, 1.5, grass, grassPat);
      box(-2.5, -5.5, 36.8, 8.8, 8.2, 0.9, grassL, grassPat);
      for (const [gx, gy] of [[8, 13], [3, 14], [-3, 13], [-8, 12]]) {
        ell(gx + breeze, gy, 36.6, 1.6, 1.6, 1.6, grassL);
      }
      for (const gx of [-8, 0, 8]) {
        ell(gx, 16.8, 34.4, 2.2, 1.2, 1.5, grass);
      }
    });

    // 3. Stepped cutaway ocean water slab filling right into the lower notch floor
    const seaPat = (x, y, z) => {
      if (z > 8.6) {
        if (Math.sin(y * 0.55 + ph * 2 + x * 0.25) > 0.72) return foam;
        return seaTop;
      }
      return z < 5.2 ? [sea[0], sea[0], sea[0], sea[1], sea[1]] : sea;
    };
    grp(() => {
      box(0, 6.2, 6.2, 11.3, 11.2, 2.8, sea, seaPat);
      box(0, -1.8, 6.0, 11.1, 4.8, 2.2, sea, seaPat);
    });

    // 4. Lively white-crested 3D wave rushing deep INTO the notch (-y) & receding!
    const wy = 14.2 - surge * 17.5;
    const wh = 2.0 + Math.sin(surge * Math.PI) * 4.4;
    grp(() => {
      for (let i = -1; i <= 1; i++) {
        const wx = i * 7.2;
        const wob = Math.sin(ph * 2 + i * 0.8) * 0.6;
        ell(wx, wy + 2.2 + wob, 9.2 + wh * 0.35, 4.8, 3.6, 1.8 + wh * 0.4, seaTop);
        ell(wx, wy - 0.5 + wob, 10.0 + wh * 0.58, 4.4, 2.0, 1.5, i === 0 ? white : foam);
      }
    }, true);

    // 5. Crisp receding foam ribbons trailing behind wave
    const fy = Math.min(16.0, wy + 6.5);
    for (let i = -2; i <= 2; i++) {
      const s = scr(i * 4.2, fy + (i & 1) * 1.4, 9.3);
      drops.push([s[0], s[1], 1]);
    }

    // 6. Splash droplets arcing inside the dark notch when wave peaks!
    if (surge > 0.56) {
      const sp = (surge - 0.56) / 0.44;
      const spray = [
        [4, -2.5, 13.5, 2.2, 4.5], [-2, -3.5, 14.0, 1.8, 5.0],
        [8, -2.0, 13.0, 2.6, 3.8], [-7, -4.0, 14.0, 1.6, 4.6]
      ];
      for (const [dx0, dy0, dz0, vy, vz] of spray) {
        const s = scr(dx0, dy0 + vy * sp, dz0 + vz * sp - sp * sp * 6.0);
        drops.push([s[0], s[1], 0]);
      }
    }
  }

  function render(t) {
    prims = []; drops = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.pts) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        for (const q of p.pts) {
          const sx = OX + K * (q[0] - q[1]), sy = OY + K * ((q[0] + q[1]) * 0.5 - q[2]);
          if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy;
        }
        xa = Math.max(2, Math.floor(a - 1)); xb = Math.min(size - 3, Math.ceil(b + 1));
        ya = Math.max(2, Math.floor(c - 1)); yb = Math.min(size - 3, Math.ceil(d + 1));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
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
    for (const d of drops) {
      const x = d[0], y = d[1];
      if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
      buf[y * size + x] = white[0];
      if (d[2]) buf[y * size + x + 1] = foam[0];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return coastal_wave_cut_notch_iso;
},
function(){
const bg_cork_oak_harvest_grove_iso = (() => {
  // コルク樫の森ジオラマ台座　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 24, 34], L = [255, 248, 206];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#261720");

  let prims = [], motes = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  // Precompute static rolling hillside heightfield table for ultra-fast raycast!
  function hillZRaw(x, y) {
    return 9.2 + Math.sin(x * 0.11 - 0.6) * 2.1 + Math.cos(y * 0.11 + 0.5) * 2.2 - (x + y) * 0.11;
  }
  const HSZ = 41, HZ = new Float32Array(HSZ * HSZ);
  for (let iy = 0; iy < HSZ; iy++) for (let ix = 0; ix < HSZ; ix++) HZ[iy * HSZ + ix] = hillZRaw(ix - 20, iy - 20);
  function hillZ(x, y) {
    const fx = Math.max(0, Math.min(39.99, x + 20)), fy = Math.max(0, Math.min(39.99, y + 20));
    const ix = fx | 0, iy = fy | 0, u = fx - ix, v = fy - iy;
    const o = iy * HSZ + ix;
    const a = HZ[o] + (HZ[o + 1] - HZ[o]) * u;
    const b = HZ[o + HSZ] + (HZ[o + HSZ + 1] - HZ[o + HSZ]) * u;
    return a + (b - a) * v;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    let s;
    if (p.k === 5) {
      // Rolling diorama slab with cutaway soil strata & smooth hillside top!
      const S = 19.0;
      const sx0 = (-S - ox), sx1 = (S - ox), sy0 = (-S - oy), sy1 = (S - oy);
      let lo = Math.max(sx0, sy0, 0), hi = Math.min(sx1, sy1, 20);
      if (hi < lo) return false;
      // Check visible entry walls (+x or +y) and hill top
      let best = -1e9, bxn = 0, byn = 0, bzn = 0;
      // Right cutaway wall x = S
      if (sx1 >= sy0 && sx1 <= sy1) {
        const yw = oy + sx1, zw = sx1;
        if (zw >= 0 && zw <= hillZ(S, yw)) { best = sx1; bxn = 1; byn = 0; bzn = 0; }
      }
      // Left cutaway wall y = S
      if (sy1 >= sx0 && sy1 <= sx1 && sy1 > best) {
        const xw = ox + sy1, zw = sy1;
        if (zw >= 0 && zw <= hillZ(xw, S)) { best = sy1; bxn = 0; byn = 1; bzn = 0; }
      }
      // Hillside surface search from top (hi) down to lo using fast lookup table
      const steps = 12;
      let prevD = 1;
      for (let k = 0; k <= steps; k++) {
        const t = hi - (hi - lo) * k / steps;
        const x = ox + t, y = oy + t, z = t;
        const d = z - hillZ(x, y);
        if (d <= 0) {
          if (k === 0) {
            if (t > best) { best = t; bxn = 0; byn = 0; bzn = 1; }
          } else {
            const tp = hi - (hi - lo) * (k - 1) / steps;
            const tt = tp + (t - tp) * (prevD / (prevD - d));
            if (tt > best) {
              const xh = ox + tt, yh = oy + tt;
              const gx = (hillZ(xh + 0.5, yh) - hillZ(xh - 0.5, yh));
              const gy = (hillZ(xh, yh + 0.5) - hillZ(xh, yh - 0.5));
              const l = Math.hypot(-gx, -gy, 1);
              best = tt; bxn = -gx / l; byn = -gy / l; bzn = 1 / l;
            }
          }
          break;
        }
        prevD = d;
      }
      if (best < -1e8) return false;
      s = best; hnx = bxn; hny = byn; hnz = bzn;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3];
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

  function hash(a, b) { return ((Math.round(a * 2.5) * 59 + Math.round(b * 2.5) * 97) ^ Math.round(a * b)) & 15; }

  const soilD = ramp("#4a2d24", 0.52);
  const soilM = ramp("#8a5c38", 0.48);
  const grass = ramp("#7ba142", 0.52);
  const grassSun = ramp("#c2c95e", 0.3);
  const grassShd = ramp("#4e7030", 0.5);
  const path = ramp("#d1a566", 0.4);
  const corkRed = ramp("#c44e31", 0.55); // 剥いだ赤茶の幹肌！
  const corkCut = ramp("#4a1b17", 0.4);
  const barkTop = ramp("#6b594d", 0.52); // 剥ぐ前の荒い灰茶樹皮
  const leaf = ramp("#48823c", 0.55);
  const leafHi = ramp("#87bd53", 0.35);
  const poppy = flat("#e0463d"), ylF = flat("#ffe05c"), sunM = hx("#fff4a8"), leafD = hx("#b2d96c");

  const trees = [
    { x: -10.5, y: -9.5, h: 13.0, r: 1.75, cw: 6.8, ch: 5.0, ph: 0.0 },
    { x:  4.5,  y: -11.0, h: 14.0, r: 1.85, cw: 7.2, ch: 5.2, ph: 1.4 },
    { x: -10.0, y:  6.5, h: 17.5, r: 2.35, cw: 8.4, ch: 6.2, ph: 2.3 },
    { x:  9.5,  y:  7.0, h: 16.5, r: 2.25, cw: 8.0, ch: 5.8, ph: 0.8 },
    { x: -0.5,  y: -1.5, h: 11.8, r: 1.55, cw: 6.2, ch: 4.5, ph: 3.1 }
  ];

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const terrainPat = (x, y, z) => {
      const hz = hillZ(x, y);
      // Cutaway soil strata on vertical sides
      if (x > 18.7 || y > 18.7) {
        if (z > hz - 2.1) return grass;
        if (z > hz - 5.4) return soilM;
        return soilD;
      }
      // Winding ochre dirt path crossing diagonally through the grove
      const pDist = Math.abs((x - y * 0.45) - (y * 0.35 - y * y * y * 0.0009));
      if (pDist < 2.25) return path;
      // Soft tree ground shadows
      for (let ti = 0; ti < trees.length; ti++) {
        const tr = trees[ti], dx = x - (tr.x + 2.0), dy = y - (tr.y + 1.5), rr = tr.cw * 0.65;
        if (dx * dx + dy * dy < rr * rr) return grassShd;
      }
      // Swaying dappled Mediterranean sunlight (komorebi!)
      const dap = Math.sin(x * 0.34 + y * 0.28 + ph) * Math.cos(x * 0.2 - ph);
      if (dap > 0.52) return grassSun;
      // Wildflower dots
      if (Math.hypot(x - 13, y - 14) < 0.75) return [poppy[0], poppy[0], poppy[0], poppy[0], poppy[0]];
      if (Math.hypot(x + 2, y - 13) < 0.75) return [ylF[0], ylF[0], ylF[0], ylF[0], ylF[0]];
      if (Math.hypot(x - 14, y + 3) < 0.75) return [ylF[0], ylF[0], ylF[0], ylF[0], ylF[0]];
      return hash(x, y) === 0 ? grassShd : grass;
    };

    // 1. Cutaway rolling diorama pedestal slab (tight corner bounds!)
    const tPts = [];
    for (const sx of [-19, 19]) for (const sy of [-19, 19]) for (const sz of [0, 18]) tPts.push([sx, sy, sz]);
    add(5, { c: [0, 0, 6.5], r: 29.0, pts: tPts, mat: grass, pat: terrainPat });

    // 2. Five 3D Cork Oak trees (red stripped lower trunk + grey upper bark + olive canopy)
    for (const tr of trees) {
      const z0 = hillZ(tr.x, tr.y) - 0.5;
      const zStrip = z0 + tr.h * 0.68;
      const zTop = z0 + tr.h;
      const sw = Math.sin(ph + tr.ph) * 0.75;
      grp(() => {
        // Harvested terracotta-red lower trunk
        cyl(tr.x, tr.y, z0, zStrip, tr.r * 1.18, tr.r * 0.92, corkRed, (x, y, z) => z > zStrip - 0.7 ? corkCut : corkRed);
        // Unstripped rough grey-brown upper bark
        cyl(tr.x, tr.y, zStrip, zTop, tr.r * 0.96, tr.r * 0.78, barkTop);
      });
      grp(() => {
        // Volumetric olive-emerald canopy puffs swaying gently in breeze!
        const cz = zTop + tr.ch * 0.58;
        ell(tr.x + sw, tr.y, cz + 0.6, tr.cw * 0.72, tr.cw * 0.68, tr.ch * 0.62, leaf, (x, y, z) => (z > cz + tr.ch * 0.35 && hash(x, y) < 8) ? leafHi : leaf);
        ell(tr.x - tr.cw * 0.42 + sw, tr.y + tr.cw * 0.16, cz - 0.6, tr.cw * 0.46, tr.cw * 0.44, tr.ch * 0.46, leaf);
        ell(tr.x + tr.cw * 0.42 + sw, tr.y - tr.cw * 0.14, cz - 0.3, tr.cw * 0.44, tr.cw * 0.42, tr.ch * 0.44, leafHi);
        ell(tr.x + sw * 1.2, tr.y - tr.cw * 0.38, cz - 0.2, tr.cw * 0.42, tr.cw * 0.38, tr.ch * 0.42, leaf);
      }, true);
    }

    // 3. Drifting golden sunbeam pollen motes & fluttering leaf!
    for (let k = 0; k < 4; k++) {
      const u = ((t / N) + k * 0.25) % 1;
      const mx = -8 + k * 6 + Math.sin(u * Math.PI * 4) * 2.5;
      const my = -6 + k * 3.5;
      const mz = 28 - u * 16;
      const s = scr(mx, my, mz);
      motes.push([s[0], s[1], 0]);
    }
    const lu = (t % N) / N;
    const ls = scr(-4 + lu * 14 + Math.sin(lu * Math.PI * 4) * 2.2, 6 - lu * 4, 24 - lu * 12);
    motes.push([ls[0], ls[1], 1]);
  }

  function render(t) {
    prims = []; motes = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.pts) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        for (const q of p.pts) {
          const sx = OX + K * (q[0] - q[1]), sy = OY + K * ((q[0] + q[1]) * 0.5 - q[2]);
          if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy;
        }
        xa = Math.max(2, Math.floor(a - 1)); xb = Math.min(size - 3, Math.ceil(b + 1));
        ya = Math.max(2, Math.floor(c - 1)); yb = Math.min(size - 3, Math.ceil(d + 1));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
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
    for (const m of motes) {
      if (m[0] < 3 || m[1] < 3 || m[0] >= size - 3 || m[1] >= size - 3) continue;
      buf[m[1] * size + m[0]] = m[2] ? leafD : sunM;
      if (m[2]) buf[m[1] * size + m[0] + 1] = sunM;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_cork_oak_harvest_grove_iso;
},
function(){
const tin_space_rocket_toy_iso = (() => {
  // ブリキのレトロ宇宙船玩具　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 68, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 24, 48], L = [255, 250, 244];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.3), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231726"), WHITE = hx("#ffffff"), SPARKY = hx("#ffe45c"), SPARKO = hx("#ff8826");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], sparks = [], pips = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    const p = pivot;
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ypr(y0, y1, pts, mat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      pl.push(ez, 0, -ex, ez * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    let a = 1e9, c = 1e9, d = -1e9, f = -1e9;
    for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < c) c = p[1]; if (p[1] > f) f = p[1]; }
    add(0, { pl, c: [(a + d) / 2, (y0 + y1) / 2, (c + f) / 2], r: Math.hypot(d - a, y1 - y0, f - c) / 2, mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const silver = ramp("#a8b6cc", 0.55);
  const chrome = ramp("#dce6f2", 0.35);
  const noz = ramp("#4b576e", 0.55);
  const red = ramp("#d12e36", 0.54);
  const glass = ramp("#1f427a", 0.55);
  const glassW = flat("#d4f4ff");
  const flameO = flat("#ff8a24"), flameY = flat("#ffe45c"), flameR = flat("#d9441a");
  const rivet = flat("#3b4459");

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 2.5;
    const bZ = bob + 19.0;
    const fLen = 11.5 + Math.sin(t * 1.15) * 2.8;

    // 1. Crackling retro orange-yellow exhaust cone beneath nozzle
    grp(() => {
      cyl(0, 0, bZ - fLen - 1.5, bZ - 2.2, 0.7, 5.2, flameO, (x, y, z) => {
        if (z < bZ - fLen * 0.72) return flameR;
        if (Math.hypot(x, y) < 2.4 && z > bZ - 6.0) return flameY;
        return flameO;
      });
    });

    // 2. Dark steel nozzle exhaust bell
    cyl(0, 0, bZ - 3.2, bZ, 6.2, 4.8, noz);

    // 3. Streamlined bulbous tin rocket body (silver + red nosecone & stripe + rivets)
    grp(() => {
      const segs = [
        [0, 8, 5.4, 9.2],
        [8, 17, 9.2, 10.6],
        [17, 25, 10.6, 8.8],
        [25, 31, 8.8, 5.2],
        [31, 35.5, 5.2, 0.8]
      ];
      for (const [z0, z1, r0, r1] of segs) {
        cyl(0, 0, bZ + z0, bZ + z1, r0, r1, silver, (x, y, z) => {
          const lz = z - bZ;
          if (lz > 26.8 || (lz > 7.5 && lz < 10.4)) return red;
          // Rivet studs along seams
          if (Math.abs(lz - 11.2) < 0.7 || Math.abs(lz - 25.8) < 0.7) {
            const ang = Math.atan2(y, x);
            if (Math.abs(((ang * 4) % 1)) < 0.18) return rivet;
          }
          return silver;
        });
      }
      // Nose antenna needle spire & glossy red finial orb
      cyl(0, 0, bZ + 35.0, bZ + 40.5, 0.85, 0.55, chrome);
      ell(0, 0, bZ + 41.2, 1.9, 1.9, 1.9, red);
    });

    // 4. Three sweeping retro red tail fins spaced 120° around the fuselage!
    for (const aDeg of [135, 255, 15]) {
      rot(Rz(aDeg * Math.PI / 180), [0, 0, 0]);
      grp(() => {
        ypr(-1.25, 1.25, [[6.8, bZ + 12.5], [7.8, bZ + 1.0], [16.8, bZ - 5.2], [17.0, bZ + 3.5]], red);
      }, true);
      end();
    }

    // 5. Big round chrome-framed porthole facing viewer (+x,+y = 45° azimuth!)
    const pAng = Math.PI * 0.25;
    const px0 = Math.cos(pAng) * 9.5, py0 = Math.sin(pAng) * 9.5, pz0 = bZ + 19.0;
    grp(() => {
      ell(px0, py0, pz0, 4.9, 4.9, 4.9, chrome);
      ell(px0 + 1.0, py0 + 1.0, pz0 + 0.2, 3.6, 3.6, 3.6, glass, (x, y, z) => (z > pz0 + 2.1 && x < px0 + 0.8 && y > py0 + 0.8) ? glassW : glass);
    }, true);

    // 6. Popping tin exhaust spark pips & nose twinkle star
    const spDefs = [[-6, 4, 0], [6, 2, 2], [-3, 9, 4], [4, 7, 6], [0, 10, 1]];
    for (const [sx, sy, st] of spDefs) {
      if (((t + st) % 6) < 3) {
        const s = scr(sx, 0, bZ - 7 - ((t + st) % 3) * 1.4 - sy * 0.4);
        pips.push([s[0] + Math.round(sx * 0.2), s[1], (t + st) % 2 === 0 ? SPARKY : SPARKO]);
      }
    }
    if (t >= 10 && t <= 16) {
      const r = [0, 1, 2, 2, 1, 0, 0][t - 10];
      if (r > 0) {
        const s = scr(11, -2, bZ + 35);
        sparks.push([s[0], s[1], r]);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; pips = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
    for (const p of pips) {
      if (p[0] >= 3 && p[1] >= 3 && p[0] < size - 3 && p[1] < size - 3) buf[p[1] * size + p[0]] = p[2];
    }
    for (const q of sparks) {
      const r = q[2];
      const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPARKY : WHITE;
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
return tin_space_rocket_toy_iso;
},
function(){
const disc_golf_chain_basket_iso = (() => {
  // ディスクゴルフの鎖付き的籠　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 43, OY = 65, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 26, 48], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#1f1726"), WHITE = hx("#ffffff"), SPK = hx("#ffe45c"), DISC_HI = hx("#94e0ff");

  let prims = [], lines = [], sparks = [], streaks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function seg3(a, b, c) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
      const za = q[2], zb = q[3];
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

  function ease(t) { return t * t * (3 - 2 * t); }

  const yellow = ramp("#ebba1c", 0.5);
  const steel = ramp("#8b9ab2", 0.52);
  const chainL = ramp("#cdd8e8", 0.42);
  const chainD = ramp("#6f7e96", 0.48);
  const discM = ramp("#2364ba", 0.52);
  const wireC = hx("#a4b3c7"), wireD = hx("#5a687d"), chHi = hx("#eef4fc"), chDark = hx("#536178");

  function build(t) {
    let swing = 0;
    if (t >= 11 && t < 38) {
      const u = (t - 11) / 27;
      swing = Math.sin(u * Math.PI * 5.2) * Math.exp(-u * 3.1) * 4.8;
    }

    // 1. Galvanized steel base disc & center pole + inner chain collar
    grp(() => {
      cyl(0, 0, 0.0, 2.2, 11.2, 10.6, steel);
      cyl(0, 0, 2.0, 48.0, 1.85, 1.85, steel);
      cyl(0, 0, 22.5, 25.0, 3.6, 3.6, steel);
    });

    // 2. Bright yellow upper deflector band & cap screw
    grp(() => {
      cyl(0, 0, 41.0, 47.6, 13.8, 13.8, yellow);
      cyl(0, 0, 47.4, 49.0, 1.6, 1.2, steel);
    });

    // 3. Ten 3D hanging silver chain strands draping from yellow band to collar!
    const numCh = 10;
    for (let i = 0; i < numCh; i++) {
      const a = i * Math.PI * 2 / numCh;
      const ca = Math.cos(a), sa = Math.sin(a);
      const localS = swing * (0.75 + 0.35 * Math.cos(a - 0.5));
      for (let s = 0; s <= 7; s++) {
        const u = s / 7;
        const r = 10.8 * (1 - u * 0.68);
        const cx = ca * r + localS * Math.sin(u * Math.PI * 0.9) * 0.72;
        const cy = sa * r - localS * Math.sin(u * Math.PI * 0.9) * 0.72;
        const cz = 41.0 - u * 16.5;
        ell(cx, cy, cz, 1.1, 1.1, 1.45, (s & 1) ? chainL : chainD);
      }
      // Subtle crisp dark links connecting beads
      const p0 = [ca * 10.8, sa * 10.8, 41.0];
      const p1 = [ca * 6.8 + localS * 0.65, sa * 6.8 - localS * 0.65, 32.5];
      const p2 = [ca * 3.4, sa * 3.4, 24.5];
      seg3(p0, p1, chHi);
      seg3(p1, p2, chDark);
    }

    // 4. Openwork 3D steel wire catching basket rings & spokes (z=12..21)
    const basketRings = [[14.5, 21.0, wireC], [12.8, 16.5, wireC], [10.6, 12.2, wireD]];
    const ringSeg = 16;
    for (const [r, z, c] of basketRings) {
      for (let i = 0; i < ringSeg; i++) {
        const a0 = i * Math.PI * 2 / ringSeg, a1 = (i + 1) * Math.PI * 2 / ringSeg;
        seg3([Math.cos(a0) * r, Math.sin(a0) * r, z], [Math.cos(a1) * r, Math.sin(a1) * r, z], c);
      }
    }
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI * 2 / 10;
      seg3([Math.cos(a) * 14.5, Math.sin(a) * 14.5, 21.0], [Math.cos(a) * 10.6, Math.sin(a) * 10.6, 12.2], wireC);
      seg3([Math.cos(a) * 10.6, Math.sin(a) * 10.6, 12.2], [Math.cos(a) * 1.9, Math.sin(a) * 1.9, 12.2], wireD);
    }

    // 5. Flying 3D blue disc entering, knocking chains, dropping into basket!
    let dx = 0, dy = 0, dz = 0, rx = 5.4, ry = 5.4, rz = 1.65, show = true;
    if (t < 11) {
      const u = ease(t / 11);
      dx = -17.5 + u * 16.5; dy = 14.5 - u * 12.5; dz = 37.5 - u * 4.5;
      if (t < 10) streaks.push([scr(dx - 4.5, dy + 3.5, dz + 0.5), scr(dx - 1.2, dy + 1.0, dz)]);
    } else if (t < 21) {
      const u = ease((t - 11) / 10);
      dx = -1.0 + Math.sin(u * Math.PI) * 3.8;
      dy = 2.0 + u * 3.2;
      dz = 33.0 - u * 18.2;
    } else if (t < 41) {
      const settle = t < 26 ? Math.sin((t - 21) / 5 * Math.PI) * 0.9 : 0;
      dx = 1.0; dy = 5.2; dz = 14.8 + settle;
    } else {
      const u = (t - 41) / 7;
      if (u < 0.6) { const s = 1 - u / 0.6; dx = 1.0; dy = 5.2; dz = 15.2; rx = 5.4 * s; ry = 5.4 * s; rz = 1.65 * s; }
      else show = false;
    }
    if (show) {
      grp(() => {
        ell(dx, dy, dz, rx, ry, rz, discM);
      }, true);
    }

    // 6. Metallic chain-jangle sparkle & exit twinkle
    if (t >= 11 && t <= 16) {
      const s = scr(13.5, -5.0, 34.0);
      sparks.push([s[0], s[1], t < 14 ? 2 : 1, SPK]);
    }
    if (t >= 43 && t <= 47) {
      const r = [1, 2, 2, 1, 0][t - 43];
      if (r > 0) {
        const s = scr(1.0, 5.2, 16.5);
        sparks.push([s[0], s[1], r, DISC_HI]);
      }
    }
  }

  function render(t) {
    prims = []; lines = []; sparks = []; streaks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // Depth-tested 3D wire basket ribs & chain segments
    for (const l of lines) {
      const a = l[0], b = l[1], c = l[2];
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n);
        const y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const z = a[2] + (b[2] - a[2]) * k / n;
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (z >= dep[i] - 0.8) { col[i] = c; lin[i] = OUT; dep[i] = z; oid[i] = 999; }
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
          if (col[j] && oid[j] !== oid[i] && oid[j] !== 999 && oid[i] !== 999 && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const a = st[0], b = st[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = DISC_HI;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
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
return disc_golf_chain_basket_iso;
},
function(){
const scottish_tam_oshanter_iso = (() => {
  // スコットランドベレー帽（タムオシャンター）　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [22, 16, 30], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.5)].map(pack);
  }
  const OUT = hx("#221622");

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
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const green = ramp("#296945", 0.55);
  const red = ramp("#cc333f", 0.52);
  const navy = ramp("#1e273d", 0.48);
  const gold = ramp("#e3b944", 0.4);
  const band = ramp("#173626", 0.5);
  const bandL = ramp("#2e6144", 0.45);
  const pom = ramp("#d9323e", 0.52);

  // Authentic twill-woven tartan plaid across the 3D beret dome!
  const tartan = (x, y, z) => {
    const p = 11.5;
    const su = (((x + 40) % p) + p) % p;
    const sv = (((y + 40) % p) + p) % p;
    const rU = (su >= 1.5 && su < 4.5), rV = (sv >= 1.5 && sv < 4.5);
    const nU = (su >= 7.2 && su < 9.8), nV = (sv >= 7.2 && sv < 9.8);
    const gU = (su >= 8.2 && su < 8.9), gV = (sv >= 8.2 && sv < 8.9);
    if (gU || gV) return gold;
    if (rU && rV) return red;
    if (rU || rV) return (nU || nV) ? [red[0], red[0], red[1], red[2], red[3]] : red;
    if (nU && nV) return navy;
    if (nU || nV) return ((Math.round(x + y) & 1) === 0) ? green : navy;
    return green;
  };

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 3.8;
    const bounce = Math.abs(Math.sin(ph * 2)) * 1.4;

    // 1. Snug dark-forest ribbed wool headband
    grp(() => {
      cyl(0, 0, 2.5, 11.2, 16.5, 17.5, band, (x, y, z) => {
        if (z > 10.2) return (Math.round(Math.atan2(y, x) * 16) % 3 === 0) ? red : band;
        const rib = Math.round(Math.atan2(y, x) * 20) & 1;
        return rib ? bandL : band;
      });
    });

    // 2. Plump rounded tartan crown with subtle jaunty Scottish tilt!
    rot(mul(Ry(0.11), Rx(-0.08)), [0, 0, 11.5]);
    grp(() => {
      ell(0, 0, 17.8, 23.2, 23.2, 10.6, green, tartan);
      // Soft wool scalloped rim crease tufts
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ell(Math.cos(a) * 15.8, Math.sin(a) * 15.8, 16.8, 8.2, 8.2, 5.2, green, tartan);
      }
    }, true);

    // 3. Woven red stalk & fluffy springy red wool pom-pom ("toorie") bobbing side-to-side!
    const px0 = sway * 0.85, py0 = -sway * 0.65, pz0 = 31.8 + bounce;
    grp(() => {
      cyl(sway * 0.3, -sway * 0.25, 27.2, 29.8, 1.3, 1.1, red);
      const sq = 1.0 + Math.abs(Math.sin(ph * 2)) * 0.1;
      ell(px0, py0, pz0, 5.0 * sq, 5.0 * sq, 4.4 / sq, pom);
      // Scalloped yarn puff clusters around pom-pom
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + sway * 0.1;
        ell(px0 + Math.cos(a) * 3.1, py0 + Math.sin(a) * 3.1, pz0 + (i & 1 ? 1.1 : -0.8), 2.7, 2.7, 2.4, pom);
      }
      ell(px0, py0, pz0 + 3.0, 2.6, 2.6, 2.1, pom);
    }, true);
    end();
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return scottish_tam_oshanter_iso;
},
function(){
const soba_tea_buckwheat_iso = (() => {
  // そば茶の湯呑み　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 26, 36], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#261b22"), MIST = hx("#f5f7ff"), MISTL = hx("#9992b3");

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 12 >= 7) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
      const za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (zb - za) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - za);
        const l = Math.hypot(x, y, kk * r) || 1;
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

  function hash(a, b) { return ((Math.round(a * 3) * 43 + Math.round(b * 3) * 83) ^ Math.round(a * b)) & 15; }

  const glaze = ramp("#7a8770", 0.52);
  const glazeL = ramp("#cbd4b8", 0.35);
  const glazeD = ramp("#4a5244", 0.48);
  const clay = ramp("#694635", 0.52);
  const tea = ramp("#d49926", 0.42);
  const teaHi = flat("#ffeb8f");
  const teaDeep = ramp("#a86d18", 0.45);
  const white = flat("#fffdf0");
  const seed = ramp("#5e381c", 0.55);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 0.45;

    // 1. Unglazed warm stoneware foot ring (kodai)
    cyl(0, 0, 0.5, 5.2, 10.6, 10.2, clay);

    // 2. Hollow rustic olive-ash glazed ceramic yunomi teacup + golden buckwheat tea!
    const cupPat = (x, y, z, inside, nz) => {
      if (inside && nz > 0.5) {
        const d = Math.hypot(x, y);
        const rip = Math.sin(d * 0.95 - ph * 2);
        if (Math.hypot(x + 6.5, y - 2.0) < 1.3) return white;
        if (d > 11.4 && x < 2) return teaHi;
        if (rip > 0.86 && d > 2.2 && d < 12.2) return teaHi;
        if (d < 5.5) return teaDeep;
        return tea;
      }
      if (inside) return glazeL;
      if (nz > 0.5) return glazeL;
      // Outer organic ash glaze drip edge revealing raw clay
      const ang = Math.atan2(y, x);
      const dripZ = 9.5 + Math.sin(ang * 5) * 2.2 + Math.cos(ang * 9) * 1.1;
      if (z < dripZ) return clay;
      // Pale ash drip streaks + subtle mineral speckles + throw ribs
      const n = hash(x + z, y - z);
      if (n === 0) return glazeD;
      if (Math.abs(Math.sin(ang * 4)) < 0.11 && z > 12 && z < 26) return glazeL;
      if (Math.floor(z * 0.7) % 3 === 0) return [glaze[0], glaze[1], glaze[1], glaze[2], glaze[3]];
      return glaze;
    };
    tube(0, 0, 4.6, 30.8, 11.2, 16.0, 2.2, 26.8, glaze, cupPat);

    // 3. Roasted soba buckwheat seeds steeped & visible right on the golden tea bed!
    const seeds = [
      [-3.5, 1.5 + bob, 1.5, 1.2], [2.2, 2.8, 1.4, 1.1], [4.5, -1.2 - bob, 1.5, 1.2],
      [-1.0, 4.2, 1.4, 1.1], [-5.2, -1.8, 1.3, 1.1], [1.5, -3.5, 1.5, 1.2], [-0.4, 0.2, 1.6, 1.2]
    ];
    grp(() => {
      for (const [gx, gy, rx, ry] of seeds) {
        ell(gx, gy, 26.7, rx, ry, 0.9, seed);
      }
    }, true);

    // 4. Aromatic curling white steam wisps rising gently above the teacup!
    steam([-6.5, 0, 32], 17, t, 0);
    steam([0, -2.5, 34], 21, t, 2);
    steam([6.5, 1.5, 31], 15, t, 4);
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
    const put = (x, y, c) => { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; };
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const tx = m[0] + d[0], ty = m[1] + d[1];
        if (tx >= 3 && ty >= 3 && tx < size - 3 && ty < size - 3 && !buf[ty * size + tx]) buf[ty * size + tx] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return soba_tea_buckwheat_iso;
},
function(){
const porcelain_cat_figurine_iso = (() => {
  // 白磁の座り猫像　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 63, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [68, 74, 108], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.4), mix(b, L, 0.85)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#2c253b"), WHITE = hx("#ffffff"), GOLD_H = hx("#fff39c"), EYE = hx("#282138"), NOSE = hx("#cf8e9e");

  let prims = [], sparks = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, pat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / 1.1));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      const za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - za);
        const l = Math.hypot(x, y, kk * r) || 1;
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

  const porc = ramp("#dfe7f5", 0.44);
  const porcW = flat("#ffffff");
  const porcHi = flat("#f5f8fc");
  const earP = ramp("#e8cfd8", 0.3);
  const red = ramp("#c9303c", 0.5);
  const gold = ramp("#edbf34", 0.48);

  function build(t) {
    const sheenZ = -4.0 + (t / N) * 64.0;
    const glazePat = (x, y, z) => {
      const d = Math.abs((z + x * 0.25 - y * 0.25) - sheenZ);
      if (d < 2.2) return porcW;
      if (d < 3.8) return porcHi;
      return porc;
    };

    // 1. Sleek oval glazed porcelain plinth pedestal
    grp(() => {
      cyl(0, 0, 0.5, 4.4, 15.2, 14.5, porc, glazePat);
    });

    // 2. Graceful curled porcelain tail wrapping neatly along right side (+x)
    chain([
      [-3.5, -5.0, 7.5], [3.5, -8.5, 7.5], [10.0, -6.5, 8.5],
      [11.8, -1.0, 11.2], [11.0, 3.5, 16.5], [8.5, 5.2, 21.8]
    ], 3.1, 1.8, porc, glazePat);

    // 3. Poised upright seated body, haunches, chest puff & slender front legs
    grp(() => {
      ell(-1.8, -1.8, 12.2, 9.6, 9.6, 8.8, porc, glazePat);
      cyl(-1.0, -1.0, 7.5, 29.0, 8.6, 6.2, porc, glazePat);
      ell(2.6, 2.6, 22.8, 5.4, 5.4, 6.8, porc, glazePat);
      // Two slender touching front legs & paws facing viewer (+x,+y)
      cyl(2.2, 6.0, 4.4, 18.0, 2.5, 2.3, porc, glazePat);
      cyl(6.0, 2.2, 4.4, 18.0, 2.5, 2.3, porc, glazePat);
      ell(3.1, 7.4, 5.5, 3.0, 2.5, 1.8, porc, glazePat);
      ell(7.4, 3.1, 5.5, 2.5, 3.0, 1.8, porc, glazePat);
    });

    // 4. Sculpted poised cat head, pointed ears & dainty muzzle
    grp(() => {
      ell(1.0, 1.0, 37.5, 8.2, 8.2, 7.2, porc, glazePat);
      // Delicate pointed left & right ears
      cyl(-3.8, 4.8, 41.8, 49.5, 3.6, 0.4, porc, (x, y, z) => (x > -3.2 && y > 5.0 && z < 47.0) ? earP : glazePat(x, y, z));
      cyl(4.8, -3.8, 41.8, 49.5, 3.6, 0.4, porc, (x, y, z) => (x > 4.2 && y > -3.2 && z < 47.0) ? earP : glazePat(x, y, z));
      // Subtle sculpted muzzle puffs
      ell(5.5, 5.5, 35.0, 4.2, 4.2, 2.5, porcW);
    }, true);

    // 5. Painted serene eyes & tiny blush nose on front (+x,+y) face
    stamps.push([scr(4.6, 8.2, 38.2), EYE, 1]);
    stamps.push([scr(8.2, 4.6, 38.2), EYE, 1]);
    stamps.push([scr(7.4, 7.4, 35.8), NOSE, 0]);

    // 6. Vivid crimson braided silk collar cord & shiny golden bell!
    const collarPts = [];
    for (let i = 0; i <= 14; i++) {
      const a = -0.3 + i * Math.PI * 1.15 / 14;
      collarPts.push([0.5 + Math.cos(a) * 7.2, 0.5 + Math.sin(a) * 7.2, 30.2 - Math.sin(a + Math.PI * 0.25) * 1.2]);
    }
    chain(collarPts, 1.35, 1.35, red);
    grp(() => {
      ell(6.0, 6.0, 26.8, 3.2, 3.2, 3.2, gold);
    }, true);
    stamps.push([scr(8.2, 8.2, 25.5), OUT, 0]);

    // 7. Glint twinkles hopping from left ear to golden bell
    if (t >= 14 && t <= 21) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][t - 14];
      if (r > 0) { const s = scr(-5.5, 6.5, 48.0); sparks.push([s[0], s[1], r, porcHi[0]]); }
    }
    if (t >= 30 && t <= 37) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][t - 30];
      if (r > 0) { const s = scr(7.5, 7.5, 28.0); sparks.push([s[0], s[1], r, GOLD_H]); }
    }
  }

  function render(t) {
    prims = []; sparks = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
    for (const st of stamps) {
      const x = st[0][0], y = st[0][1];
      if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) {
        buf[y * size + x] = st[1];
        if (st[2]) buf[(y + 1) * size + x] = st[1];
      }
    }
    for (const q of sparks) {
      const r = q[2];
      const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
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
return porcelain_cat_figurine_iso;
},
function(){
const rhodonite_pink_slab_iso = (() => {
  // バラ輝石の原石スライス　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 50, K = 1.20;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 36], L = [255, 240, 246];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#21141e"), WHITE = hx("#ffffff"), PINK_H = hx("#ffd4de"), QTZ_H = hx("#f5d7d3");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // Faceted irregular polygonal rock specimen tilted cleanly in 3D so viewer sees BOTH
  // thick chiseled natural stone sides AND the gleaming mirror-polished rose-pink face!
  const pts = [
    [-16.0, -9.0], [-4.0, -14.5], [10.5, -13.0], [18.5, -3.5],
    [16.0, 9.0], [4.5, 14.2], [-10.0, 13.0], [-18.0, 4.0]
  ];
  const M = mul(Rz(-0.22), Rx(-0.14)); // Slightly angled polished stone resting heavily on flat base!
  const pl = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    let ex = q[0] - p[0], ey = q[1] - p[1];
    const l = Math.hypot(ex, ey); ex /= l; ey /= l;
    pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
  }
  // Flat mirror-polished cut top plane (z=16.5) & sturdy rough bottom base (z=0)
  pl.push(0, 0, 1, 16.5, 0, 0, -1, 0);

  function hash(a, b) { return ((Math.round(a * 2.5) * 53 + Math.round(b * 2.5) * 97) ^ Math.round(a * b)) & 15; }
  function distSeg(px0, py0, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((px0 - x0) * dx + (py0 - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(px0 - (x0 + t * dx), py0 - (y0 + t * dy));
  }

  // Branching ink-black manganese veins in top-plane local (x, y) coords
  const veins = [
    [-15, -2, -5, -4, 1.05], [-5, -4, 3, 2, 0.9], [3, 2, 12, -5, 0.85],
    [12, -5, 17, -2, 0.72], [-5, -4, -3, -13, 0.78], [3, 2, 0, 11, 0.9],
    [0, 11, -8, 12, 0.7], [3, 2, 11, 8, 0.78], [-12, 5, -3, 3, 0.62],
    [6, -10, 12, -5, 0.68]
  ];

  const p0 = hx("#78243e"), p1 = hx("#a63656"), p2 = hx("#cf5375"), p3 = hx("#eb7d9a"), p4 = hx("#f7abbe"), p5 = hx("#ffd4de");
  const q0 = hx("#e3b6b3"), q1 = hx("#f5d7d3");
  const m0 = hx("#15101a"), m1 = hx("#2a2033"), m2 = hx("#46354d");
  const crust = ramp("#5b414c", 0.54);
  const crustL = ramp("#7d5e6b", 0.45);
  const pinkRim = flat("#f7abbe");
  const ws = hx("#ffeef3");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  // Precompute polished face static colors & ray hits once for ultra-fast animation!
  const hitZ = new Float32Array(len);
  const hitTop = new Uint8Array(len);
  const hitX = new Float32Array(len);
  const hitY = new Float32Array(len);
  const baseCol = new Uint32Array(len);

  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
      const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
      const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < pl.length; i += 4) {
        const den = pl[i] * dx + pl[i + 1] * dy + pl[i + 2] * dz;
        const num = pl[i + 3] - (pl[i] * ox + pl[i + 1] * oy + pl[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) { bi = -1; break; }
        if (hi < lo) { bi = -1; break; }
      }
      if (bi < 0) continue;
      const i = y * size + x;
      const lx = ox + hi * dx, ly = oy + hi * dy, lz = oz + hi * dz;
      hitZ[i] = 1; hitX[i] = lx; hitY[i] = ly;
      const hnx = pl[bi], hny = pl[bi + 1], hnz = pl[bi + 2];
      const isTop = hnz > 0.5;
      hitTop[i] = isTop ? 1 : 0;
      if (isTop) {
        const warp = Math.sin(lx * 0.25 + ly * 0.18) * 1.1 + Math.cos(ly * 0.35 - lx * 0.12) * 0.9;
        const n = hash(lx, ly);
        const band = (ly + 12) * 0.12 + (lx + 10) * 0.04 + warp * 0.25;
        let cp = p3;
        if (band < 1.2) cp = n < 4 ? p5 : p4;
        else if (band < 2.2) cp = n < 3 ? p4 : p3;
        else if (band < 3.1) cp = n < 3 ? p1 : p2;
        else cp = n < 4 ? p0 : p1;
        // Creamy-peach quartz inclusion pockets
        const qd1 = Math.hypot((lx - 7.5) * 0.95, (ly + 5.5) * 1.2);
        if (qd1 < 4.5 + Math.sin(lx) * 0.7) cp = qd1 < 2.4 ? q1 : q0;
        const qd2 = Math.hypot((lx + 9.0) * 1.0, (ly - 5.2) * 1.2);
        if (qd2 < 3.6 + Math.cos(ly) * 0.6) cp = qd2 < 1.9 ? q1 : q0;
        // Artistic black manganese dendritic veins!
        let minD = 99;
        for (const [x0, y0, x1, y1, w] of veins) {
          const d = distSeg(lx + Math.sin(ly * 0.5) * 0.45, ly + Math.cos(lx * 0.5) * 0.45, x0, y0, x1, y1) / w;
          if (d < minD) minD = d;
        }
        if (minD < 0.46) cp = m0;
        else if (minD < 0.78) cp = m1;
        else if (minD < 1.05) cp = m2;
        // Crisp beveled top pink rim on sunlit edges
        if (lz > 15.8 && (lx < -14 || ly < -11)) cp = p5;
        baseCol[i] = cp;
      } else {
        // Rough chiseled dark mineral outer rock crust!
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
        const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
        const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        const n = hash(lx + ly, lz);
        const r = n > 11 ? crustL : (n < 3 && s > 0 ? [crust[0], crust[0], crust[1], crust[2], crust[3]] : crust);
        baseCol[i] = r[s];
      }
      dep[i] = isTop ? 1 : 0;
    }
  }

  function render(t) {
    col.fill(0); buf.fill(0); oid.fill(0);
    const sweep = (t / N) * 68.0 - 34.0;
    for (let i = 0; i < len; i++) {
      if (!hitZ[i]) continue;
      let c = baseCol[i];
      if (hitTop[i]) {
        const d = Math.abs((hitX[i] * 0.85 + hitY[i] * 0.65) - sweep);
        if (d < 2.2) c = WHITE;
        else if (d < 4.2 && c !== m0) c = ws;
      }
      col[i] = c;
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // Crisp beveled inner seam separating polished top slab from dark rough crust
        if (hitTop[i]) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && !hitTop[j]) { c = pinkRim[0]; break; }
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
    // Delicate crystal sparkle twinkles on polished top corners
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
    const star = (x, y, r, c) => {
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
    };
    if (t >= 12 && t <= 19) { const r = [0, 1, 2, 3, 2, 1, 0, 0][t - 12]; if (r > 0) star(28, 22, r, PINK_H); }
    if (t >= 32 && t <= 39) { const r = [0, 1, 2, 2, 1, 0, 0, 0][t - 32]; if (r > 0) star(49, 25, r, QTZ_H); }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rhodonite_pink_slab_iso;
},
function(){
const viola_da_gamba_iso = (() => {
  // ヴィオラダガンバ　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 66, K = 0.98;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 28], L = [255, 240, 200];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#26161c"), NOTE = hx("#ffe47a"), ST0 = hx("#e3d8be"), ST1 = hx("#fffaf0"), VIB = hx("#fff3b0"), HAIR = hx("#f2ebd9");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], lines = [], motes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function seg3(a, b, c) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const honey = ramp("#cf7f34", 0.54);
  const honeyL = ramp("#ebab52", 0.44);
  const woodD = ramp("#6e3616", 0.48);
  const ebony = ramp("#2c2536", 0.46);
  const fret = flat("#d9be8e");
  const bowM = ramp("#8a4720", 0.52);
  const hole = flat("#26161c");

  // Authentic viola da gamba sloping-shoulder soundbox profile with carved C-soundholes!
  const bodyPat = (x, y, z) => {
    if (y > 2.5) {
      // Mirror-facing C-shaped soundholes flanking bridge
      const az = z - 16.0;
      if (Math.abs(az) < 4.5) {
        const curve = Math.abs(az) >= 3.0 ? -1.4 : (Math.abs(az) >= 1.2 ? 0.5 : 1.0);
        const hx0 = 7.4 + curve;
        if (Math.abs(Math.abs(x) - hx0) < 0.85) return hole;
      }
      if (Math.floor(x * 1.4 + z * 0.1) % 4 === 0) return honeyL;
    }
    return honey;
  };
  const fbPat = (x, y, z) => {
    if (y > 3.9 && (z === Math.round(z)) && [26, 29, 32, 35, 38, 41, 44].includes(Math.round(z))) return fret;
    return ebony;
  };

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const bowShift = Math.sin(ph) * 6.8;
    const vib = Math.sin(t * 2.3) * 0.35;

    // Slight graceful backward tilt + turned toward viewer (+x,+y) showing ribs AND belly!
    rot(mul(Rz(-0.62), Rx(0.16)), [0, 0, 12]);

    // 1. Honey-amber varnished soundbox: lower bout + waist + sloping shoulders
    grp(() => {
      ell(0, 0, 12.2, 13.8, 4.4, 10.6, honey, bodyPat);
      ell(0, 0, 22.8, 6.8, 4.1, 6.0, honey, bodyPat);
      ell(0, 0, 29.8, 10.6, 4.2, 7.6, honey, bodyPat);
      // Sloping characteristic gamba shoulders joining neck
      box(0, 0, 35.8, 4.6, 3.3, 3.2, honey);
      // Endpin button
      ell(0, 0, 1.4, 1.4, 1.4, 1.2, woodD);
    });

    // 2. Neck, ornate carved pegbox, scroll finial & 6 lateral pegs (3 left, 3 right!)
    grp(() => {
      box(0, 0.2, 43.2, 2.5, 1.8, 7.5, honeyL);
      box(0, 0.2, 52.8, 2.6, 2.0, 4.5, woodD);
      // Scroll crown finial
      ell(0, 0.2, 58.6, 3.4, 2.6, 2.9, honeyL);
      for (const pz of [49.8, 52.5, 55.2]) {
        box(-5.2, 0.2, pz, 2.8, 0.75, 0.75, ebony);
        box(5.2, 0.2, pz, 2.8, 0.75, 0.75, ebony);
      }
    }, true);

    // 3. Ebony fingerboard (7 tied gut frets!), raised bridge & tapered ebony tailpiece
    grp(() => {
      box(0, 3.9, 34.8, 3.0, 0.9, 10.5, ebony, fbPat);
      // Bridge
      box(0, 4.9, 16.5, 4.4, 0.85, 1.15, honeyL);
      // Tailpiece
      box(0, 4.5, 7.2, 2.6, 0.85, 4.8, ebony);
    }, true);

    // 4. Six taut strings spanning tailpiece -> bridge -> pegbox!
    const sxList = [-2.2, -1.32, -0.44, 0.44, 1.32, 2.2];
    for (let i = 0; i < 6; i++) {
      const topX = sxList[i] * 0.78;
      const botX = sxList[i] * 1.15;
      const v = (i === 1 || i === 3 || i === 4) ? vib : 0;
      const c = v !== 0 ? VIB : ((i & 1) ? ST0 : ST1);
      seg3([topX, 5.2, 48.0], [sxList[i] + v, 5.9, 20.5], c);
      seg3([sxList[i] + v, 5.9, 20.5], [botX, 5.5, 9.5], c);
    }

    // 5. Curved Baroque stick bow gliding smoothly back & forth low near the bridge!
    grp(() => {
      // Bowed wood stick + frog handle
      box(bowShift, 6.5, 21.8, 13.8, 0.7, 0.75, bowM);
      box(bowShift - 13.8, 6.5, 20.6, 2.2, 0.9, 1.4, ebony);
      box(bowShift + 13.8, 6.5, 20.6, 0.9, 0.7, 1.0, bowM);
    }, true);
    // White horsehair ribbon crossing cleanly over lower strings
    seg3([bowShift - 12.6, 6.3, 19.8], [bowShift + 13.2, 6.3, 19.8], HAIR);

    // 6. Floating delicate golden note motes drifting upward from C-holes!
    for (const [ox, ph0] of [[-12.5, 0], [12.5, 24]]) {
      const mt = ((t + ph0) % N) / N;
      if (mt < 0.7) {
        const s = scr(ox + Math.sin(mt * Math.PI * 3) * 2.2, 6.0, 16.0 + mt * 24.0);
        motes.push([s[0], s[1], mt < 0.4 ? 1 : 0]);
      }
    }
    end();
  }

  function render(t) {
    prims = []; lines = []; motes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // Depth-tested taut strings & bow horsehair
    for (const l of lines) {
      const a = l[0], b = l[1], c = l[2];
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n);
        const y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const z = a[2] + (b[2] - a[2]) * k / n;
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (z >= dep[i] - 1.2) { col[i] = c; lin[i] = OUT; dep[i] = z; oid[i] = 998; }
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
          if (col[j] && oid[j] !== oid[i] && oid[j] !== 998 && oid[i] !== 998 && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const m of motes) {
      const x = m[0], y = m[1];
      if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
      buf[y * size + x] = NOTE;
      if (m[2]) { buf[(y - 1) * size + x + 1] = NOTE; buf[(y - 2) * size + x + 1] = ST1; }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return viola_da_gamba_iso;
},
function(){
const cherry_pitter_press_iso = (() => {
  // さくらんぼの種抜き器　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 1.14;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 16, 30], L = [255, 248, 242];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  const OUT = hx("#261522"), JUICE = hx("#f54e5d"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], drops = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    const p = pivot;
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / 1.1));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function ease(t) { return t * t * (3 - 2 * t); }

  const red = ramp("#cc2d39", 0.52);
  const redD = ramp("#8f1c2b", 0.5);
  const steel = ramp("#adc0d9", 0.5);
  const cherry = ramp("#cc1d34", 0.55);
  const cherryW = [hx("#ffffff"), hx("#ffffff"), hx("#ffffff"), hx("#ffffff"), hx("#ffffff")];
  const leaf = ramp("#4f9940", 0.5);
  const pit = ramp("#a6764c", 0.52);

  function build(t) {
    let close = 0;
    if (t >= 8 && t < 19) close = ease((t - 8) / 11);
    else if (t >= 19 && t < 28) close = 1;
    else if (t >= 28 && t < 42) close = 1 - ease((t - 28) / 14);
    const armAng = (1 - close) * 0.34; // Positive Ry lifts -x end upward around right pivot!

    // 1. Lower fixed crimson-red enamel arm, cupped cherry cradle & bottom pit-exit spout
    grp(() => {
      // Lower curved ergonomic handle extending toward +x
      box(5.0, 0, 18.2, 13.5, 3.2, 2.2, red);
      box(19.2, 0, 15.2, 4.2, 3.0, 2.0, redD);
      // Hollow round cherry cradle cup sitting at x=-12
      tube(-12.5, 0, 16.5, 22.8, 7.6, 8.8, 2.4, 17.5, red);
      // Bottom exit spout ring
      cyl(-12.5, 0, 12.6, 16.8, 3.2, 4.0, redD);
      // Small bright steel spring coil between handles near pivot
      cyl(9.0, 0, 19.8, 25.0, 1.5, 1.5, steel);
    });

    // 2. Plump glossy ruby-red cherry nestled inside the cradle cup!
    const sq = close > 0.65 ? (close - 0.65) * 2.2 : 0;
    grp(() => {
      ell(-12.5, 0, 24.4 - sq * 0.8, 6.2 + sq * 0.5, 6.2 + sq * 0.5, 5.5 - sq * 0.4, cherry, (x, y, z) => {
        if (x < -14.2 && y > 2.2 && z > 26.5) return cherryW;
        return cherry;
      });
      // Curved green stem & dainty leaf
      chain([[-14.5, 2.5, 28.8], [-17.5, 4.5, 33.5], [-19.5, 5.5, 37.5]], 0.85, 0.65, leaf);
      ell(-15.5, 4.0, 35.8, 3.4, 1.6, 0.85, leaf);
    }, true);

    // 3. Slender stainless-steel coring plunger rod pushing straight into the cherry!
    const rodTopZ = 33.0 - close * 4.5;
    grp(() => {
      cyl(-12.5, 0, 29.8 - close * 10.5, rodTopZ, 1.6, 1.6, steel);
    }, true);

    // 4. Upper hinged bright-red lever handle squeezing smoothly around right steel pivot!
    rot(Ry(armAng), [14.0, 0, 21.8]);
    grp(() => {
      box(1.5, 0, 27.2, 16.5, 3.2, 2.1, red);
      box(19.0, 0, 30.2, 4.2, 3.0, 2.0, red);
      // Plunger mounting collar at x=-12.5
      cyl(-12.5, 0, 26.2, 30.8, 3.2, 3.2, redD);
    }, true);
    end();
    // Sturdy steel pivot pin joining both arms at x=14
    grp(() => {
      ell(14.0, 3.8, 21.8, 2.6, 1.4, 2.6, steel);
      ell(14.0, -3.8, 21.8, 2.6, 1.4, 2.6, steel);
      box(14.0, 0, 21.8, 2.4, 3.6, 4.2, redD);
    }, true);

    // 5. Little tan cherry pit popping cheerfully out the bottom hole ("pon!")!
    if (t >= 18 && t <= 35) {
      const u = (t - 18) / 17;
      const pz = 12.2 - u * 12.5;
      const px0 = -12.5 + Math.sin(u * Math.PI) * 2.2;
      if (pz > -1.0) {
        grp(() => {
          ell(px0, 0, pz, 2.7, 2.7, 3.2, pit);
        }, true);
      }
      if (t >= 18 && t <= 23) {
        const sp = t - 18;
        const s1 = scr(-15.5 - sp * 0.5, 2.0, 10.5 - sp * 0.6);
        const s2 = scr(-9.5 + sp * 0.5, -1.5, 10.5 - sp * 0.6);
        const s3 = scr(-12.5, 1.5, 7.5 - sp * 0.9);
        drops.push([s1[0], s1[1], JUICE], [s2[0], s2[1], JUICE], [s3[0], s3[1], WHITE]);
      }
    }
  }

  function render(t) {
    prims = []; drops = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
    for (const d of drops) {
      if (d[0] >= 3 && d[1] >= 3 && d[0] < size - 3 && d[1] < size - 3) buf[d[1] * size + d[0]] = d[2];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cherry_pitter_press_iso;
}
]);
