window.pixelBatch("9471-iso",[
function(){
const equip_knight_armor_silver_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 64;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [34, 30, 56], hi = [255, 255, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.36), mix(b, hi, 0.80)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#1d192b")), WHITE = pack(rgb("#ffffff")), GLINT = pack(rgb("#dce7f5"));

  const silver = ramp("#9cb0cf", 0.56);
  const silverDark = ramp("#5b6d91", 0.54);
  const shine = flat("#ffffff");
  const gold = ramp("#ebad31", 0.54);
  const royal = ramp("#2b57ba", 0.56);
  const cavity = flat("#12101f");

  let prims = [], sparks = [], gid = 0, nid = 0, crisp = false;
  function proj(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    prims.push({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid, s: crisp });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: crisp });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid, s: crisp });
  }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (X0 - c[0]) / rx, v = (Y0 - c[1]) / ry, w = -c[2] / rz;
      const eu = 1 / rx, ev = 1 / ry, ew = 1 / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        hs = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = X0 + hs; hy3 = Y0 + hs; hz3 = hs;
    return true;
  }

  function star4(x, y, r) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GLINT : WHITE;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const sheenP = -32 + ((t % 42) / 42) * 84;
    const sway = Math.sin(a * 2) * 1.4;
    const metalPat = (x, y, z) => (Math.abs((x * 0.72 + y * 0.35 - z * 0.65) - sheenP) < 3.0 ? shine : silver);

    // Billowing royal-blue waist tabard with gold trim
    grp(() => {
      box(sway * 0.4, 9.5, 9.5, 8.8, 1.5, 9.0, royal, (x, y, z) => {
        if (z < 3.2 || Math.abs(x - sway * 0.4) > 7.2) return gold;
        if (Math.abs(x - sway * 0.4) < 1.3 && z > 4.5 && z < 16.5) return gold;
        return royal;
      });
      box(-sway * 0.3, -9.2, 9.5, 8.8, 1.4, 8.8, royal, (x, y, z) => z < 3.2 ? gold : royal);
    }, true);

    // Articulated side hip tassets
    grp(() => {
      box(-9.2, 5.2, 14.5, 3.6, 5.2, 6.2, silver, (x, y, z) => z < 10.5 ? gold : Math.floor(z) % 4 === 0 ? silverDark : metalPat(x, y, z));
      box(9.6, 3.0, 14.5, 3.4, 5.6, 6.2, silverDark, (x, y, z) => z < 10.5 ? gold : Math.floor(z) % 4 === 0 ? silverDark : metalPat(x, y, z));
    }, true);

    // Sculpted white-silver cuirass chestplate
    grp(() => {
      cyl(0, 0, 20.5, 42.5, 10.4, 13.8, silver, (x, y, z) => {
        if (z > 41.2 && Math.hypot(x, y) < 8.4) return cavity;
        if (z < 24.4 && z > 20.5) return gold;
        if (z > 24.6 && z < 26.2) return silverDark;
        if (z > 28.0 && z < 29.2) return silverDark;
        if (y > 9.0 && Math.abs(x) < 1.3 && z > 30.5 && z < 39.0) return gold;
        if (y > 9.0 && Math.abs(z - 34.8) < 1.2 && Math.abs(x) < 5.0) return gold;
        if (y > 9.0 && z > 38.0 && Math.abs(Math.abs(x) - (42.5 - z) * 1.4) < 1.2) return gold;
        return metalPat(x, y, z);
      });
      // Ornate gold & royal-blue belt buckle
      box(0, 11.2, 22.5, 4.0, 1.8, 3.0, gold, (x, y, z) => Math.abs(x) < 1.8 && Math.abs(z - 22.5) < 1.3 ? royal : gold);
    }, true);

    // High gold-rimmed silver gorget collar
    grp(() => {
      cyl(0, 0, 41.5, 48.0, 9.8, 8.6, silver, (x, y, z) => {
        if (z > 47.0 && Math.hypot(x, y) < 6.4) return cavity;
        if (z > 46.2) return gold;
        return metalPat(x, y, z);
      });
    }, true);

    // Large layered rounded silver pauldrons with gold trim & rivets
    for (const s of [-1, 1]) {
      grp(() => {
        ell(s * 15.8, -0.5, 34.0, 7.2, 7.8, 5.2, silverDark, (x, y, z) => z < 30.5 ? gold : metalPat(x, y, z));
        ell(s * 15.2, -0.5, 39.5, 8.2, 8.8, 6.4, silver, (x, y, z) => z < 35.5 ? gold : metalPat(x, y, z));
        // Raised shoulder guard collar flange
        box(s * 10.6, 0, 46.2, 1.5, 4.8, 3.2, silver, (x, y, z) => z > 48.2 ? gold : silver);
      }, true);
    }

    if (t >= 16 && t <= 22) sparks.push([proj(-2.5, 13.0, 36.5), t === 19 ? 3 : 2]);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (hnx * lx + hny * ly + hnz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [s, r] of sparks) star4(s[0], s[1], r);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_knight_armor_silver_iso;
},
function(){
const equip_hooded_cloak_green_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 61, K = 0.88;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [14, 28, 22], hi = [215, 248, 198];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.34), mix(b, hi, 0.72)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#151c1b")), LEAF_M = pack(rgb("#99db8a")), POLLEN = pack(rgb("#ffdf66"));

  const green = ramp("#2e6642", 0.58);
  const greenLite = ramp("#4e9458", 0.50);
  const mossTrim = ramp("#79bd6c", 0.44);
  const gold = ramp("#e6ad2e", 0.52);
  const goldHi = flat("#fff8c7");
  const leather = ramp("#755432", 0.52);
  const voidHood = flat("#0b1713");

  let prims = [], motes = [], gid = 0, nid = 0, crisp = false;
  function proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 0, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: crisp });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid, s: crisp });
  }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (X0 - c[0]) / rx, v = (Y0 - c[1]) / ry, w = -c[2] / rz;
      const eu = 1 / rx, ev = 1 / ry, ew = 1 / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        hs = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = X0 + hs; hy3 = Y0 + hs; hz3 = hs;
    return true;
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const sway = Math.sin(a * 2) * 2.2;

    // Flowing pleated lower cloak skirt rippling in the forest breeze
    grp(() => {
      cyl(sway * 0.4, 0, 4.0, 31.0, 19.2, 11.4, green, (x, y, z) => {
        const ang = Math.atan2(y, x);
        // Dark split front lining gap
        if (y > 6 && Math.abs(x - sway * 0.3) < 2.8 && z < 26) return voidHood;
        const hemWave = 5.4 + Math.sin(ang * 5.0 - a * 2) * 1.4;
        if (z < hemWave) return Math.sin(ang * 5.0) > 0.2 ? mossTrim : gold;
        if (Math.sin(ang * 7.0 - a) > 0.62) return greenLite;
        return green;
      });
      // Trailing breeze folds billowing out slightly
      ell(sway * 0.7 - 12.5, -5.5, 11.0, 6.2, 6.2, 9.0, green);
      ell(sway * 0.7 + 12.5, -5.0, 10.5, 6.2, 5.8, 8.6, green);
    }, false);

    // Layered shoulder capelet / mantle draped over upper torso
    grp(() => {
      cyl(sway * 0.15, 0, 23.0, 34.5, 17.5, 11.8, greenLite, (x, y, z) => {
        const ang = Math.atan2(y, x);
        const hem = 24.8 + Math.cos(ang * 4.0 - a * 2) * 1.2;
        if (z < hem) return Math.floor(ang * 8) % 2 === 0 ? gold : mossTrim;
        return greenLite;
      });
    }, true);

    // Cozy rounded ranger hood peaking slightly backward with shadowed cavity
    grp(() => {
      ell(0, -1.2, 41.5, 11.8, 12.0, 10.6, greenLite, (x, y, z) => {
        if (y > 6.0 && Math.hypot(x, z - 40.5) < 6.8) return voidHood;
        if (y > 3.2 && Math.hypot(x, z - 40.5) < 8.6) return mossTrim;
        return greenLite;
      });
      // Pointed trailing hood tail peak
      ell(-2.5 + Math.sin(a * 2) * 0.8, -10.5, 46.8, 6.5, 8.0, 5.8, green);
      ell(-4.0 + Math.sin(a * 2) * 1.1, -15.5, 49.5, 3.8, 5.0, 3.6, green);
    }, true);

    // Leather collar cords & gleaming golden oak-leaf brooch clasp
    grp(() => {
      ell(-4.2, 11.0, 32.8, 2.2, 1.4, 1.2, leather);
      ell(4.2, 11.0, 32.8, 2.2, 1.4, 1.2, leather);
      const gl = (t % 24 >= 6 && t % 24 <= 10);
      ell(-1.0, 12.6, 32.4, 2.2, 1.5, 3.6, gl ? goldHi : gold);
      ell(1.4, 12.4, 31.8, 2.0, 1.4, 2.6, gl ? goldHi : gold);
    }, true);

    // Drifting forest leaf & pollen motes
    const p1 = t / LOOP;
    motes.push([proj(-18 + p1 * 34, 14, 38 - p1 * 22 + Math.sin(p1 * Math.PI * 4) * 3.5), LEAF_M, true]);
    const p2 = ((t + 24) % LOOP) / LOOP;
    if (t % 3 !== 0) motes.push([proj(19 - p2 * 8, 8, 44 - p2 * 26), POLLEN, false]);
  }

  function render(t) {
    prims = []; motes = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (hnx * lx + hny * ly + hnz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [s, c, leaf] of motes) {
      const x = s[0], y = s[1];
      if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
      buf[y * N + x] = c;
      if (leaf) { buf[y * N + x + 1] = c; buf[(y + 1) * N + x] = greenLite[2]; }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_hooded_cloak_green_iso;
},
function(){
const equip_winged_boots_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), lo = [78, 92, 134], hi = [255, 255, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.44), b, mix(b, hi, 0.35), mix(b, hi, 0.85)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#202138")), WIND_HI = pack(rgb("#c2e4ff")), WIND_MD = pack(rgb("#7ab5ed"));

  const leatherW = ramp("#d8e3f2", 0.50);
  const feather = ramp("#eaf1fa", 0.44);
  const featherSky = ramp("#9bc6ed", 0.46);
  const sole = ramp("#7d5030", 0.55);
  const gold = ramp("#ebb134", 0.52);
  const cavity = flat("#202138");

  let prims = [], streaks = [], gid = 0, nid = 0, crisp = false;
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 0, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: crisp });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid, s: crisp });
  }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (X0 - c[0]) / rx, v = (Y0 - c[1]) / ry, w = -c[2] / rz;
      const eu = 1 / rx, ev = 1 / ry, ew = 1 / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        hs = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = X0 + hs; hy3 = Y0 + hs; hz3 = hs;
    return true;
  }

  function addWing(ax, ay, az, side, flap, sc) {
    grp(() => {
      const layers = [
        [15, 11, 3.8, 0.0],
        [13, 5, 3.5, 0.28],
        [10.5, 0, 3.2, 0.52],
        [8, -4.5, 2.8, 0.72]
      ];
      for (const [len, up, r0, lag] of layers) {
        const fl = Math.sin(flap - lag) * 6.0 * sc;
        for (let k = 0; k <= 8; k++) {
          const p = k / 8;
          const x = ax + side * len * sc * p;
          const y = ay - len * 0.42 * sc * p;
          const z = az + (up * sc + fl) * p;
          const rr = r0 * sc * (1 - p * 0.40);
          ell(x, y, z, rr, rr * 0.9, rr * 0.85, k > 5 ? featherSky : feather);
        }
      }
      ell(ax, ay, az, 2.5 * sc, 2.5 * sc, 2.5 * sc, gold);
    }, true);
  }

  function addBoot(bx, by, bz, sc, side, flap) {
    grp(() => {
      // Sole & heel
      ell(bx + 3.6 * sc, by + 3.4 * sc, bz + 2.2 * sc, 8.2 * sc, 10.2 * sc, 3.0 * sc, sole);
      ell(bx - 1.5 * sc, by - 2.0 * sc, bz + 2.0 * sc, 5.6 * sc, 5.4 * sc, 3.0 * sc, sole);
      // Plump rounded white toe box facing front-left (+y)
      ell(bx + 3.6 * sc, by + 4.2 * sc, bz + 6.8 * sc, 7.6 * sc, 9.8 * sc, 5.6 * sc, leatherW);
      // Tall white leather shaft + gold straps
      cyl(bx, by, bz + 5.5 * sc, bz + 23.5 * sc, 6.4 * sc, 7.0 * sc, leatherW, (x, y, z) => {
        if (Math.abs(z - (bz + 12.2 * sc)) < 1.3 * sc) return gold;
        if (Math.abs(z - (bz + 20.4 * sc)) < 1.3 * sc) return gold;
        return leatherW;
      });
      // Folded ankle cuff collar + hollow dark top cavity
      cyl(bx, by, bz + 21.8 * sc, bz + 26.2 * sc, 7.8 * sc, 8.4 * sc, leatherW, (x, y, z) => {
        if (z > bz + 25.2 * sc && Math.hypot(x - bx, y - by) < 5.6 * sc) return cavity;
        return leatherW;
      });
      // Gold ankle buckle accent
      ell(bx + 5.0 * sc, by + 4.4 * sc, bz + 12.4 * sc, 2.0 * sc, 2.0 * sc, 2.0 * sc, gold);
    }, true);
    addWing(bx + side * 6.5 * sc, by - 1.0 * sc, bz + 16.0 * sc, side, flap, sc);
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const bob = Math.sin(a * 2) * 2.8;
    const flap = a * 4;

    // Back right boot tucked slightly higher/deeper
    addBoot(10.0, -10.0, 9.5 + bob, 0.86, 1, flap + 0.6);
    // Hero front left boot
    addBoot(-6.5, 7.5, 2.0 + bob, 0.96, -1, flap);

    const w1 = (t % 24) / 24;
    if (w1 < 0.72) streaks.push([Math.round(30 - w1 * 12), 68, 7]);
    const w2 = ((t + 12) % 24) / 24;
    if (w2 < 0.72) streaks.push([Math.round(48 - w2 * 10), 65, 6]);
  }

  function render(t) {
    prims = []; streaks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (hnx * lx + hny * ly + hnz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [sx, sy, w] of streaks) {
      for (let i = 0; i < w; i++) {
        const x = sx + i;
        if (x >= 3 && x < N - 3 && sy >= 3 && sy < N - 3) buf[sy * N + x] = i < 3 ? WIND_HI : WIND_MD;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_winged_boots_iso;
},
function(){
const equip_ruby_amulet_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 41, K = 0.87;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [46, 12, 24], hi = [255, 248, 224];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.36), mix(b, hi, 0.80)].map(pack);
  }
  const INK = pack(rgb("#29101c")), WHITE = pack(rgb("#fff0f2")), R_TIP = pack(rgb("#ff7082")), G_TIP = pack(rgb("#ffd452"));
  const gold = ramp("#e0a228", 0.55);
  const ruby = ramp("#d92140", 0.58);
  const rubyGlow = ramp("#ff576b", 0.42);
  const rubyCore = [pack(rgb("#ed344f")), pack(rgb("#ff7082")), pack(rgb("#ffb5be")), pack(rgb("#fff0f2")), pack(rgb("#fff0f2"))];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(0, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
    const eu = dx / rx, ev = dy / ry, ew = dz / rz;
    const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function star4(x, y, r, c1, c2) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = c1;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? c2 : c1;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const sway = Math.sin(a) * 0.08;
    // Slight angled isometric jewelry presentation
    curM = mul(Rz(-0.28 + sway), Rx(0.18));

    // Curved gold chain loop arching overhead from pendant bail (sleek continuous links)
    grp(() => {
      for (const s of [-1, 1]) {
        for (let i = 0; i <= 16; i++) {
          const p = i / 16;
          const x = s * Math.sin(p * Math.PI) * 15.8;
          const z = 5.5 + Math.pow(p, 0.88) * 22.8;
          const y = -Math.sin(p * Math.PI) * 2.4;
          const rr = i % 2 === 0 ? 1.85 : 1.5;
          ell(x, y, z, rr, rr * 0.9, rr * 0.9, gold);
        }
      }
      ell(0, -1.4, 28.8, 2.7, 2.0, 2.4, gold);
    }, true);

    // Bail ring connecting chain to pendant frame
    grp(() => {
      ell(0, 0, 5.2, 3.2, 2.4, 3.2, gold);
    }, true);

    // Smooth continuous scalloped antique gold oval bezel frame
    const pz = -11.0;
    grp(() => {
      for (let i = 0; i < 28; i++) {
        const ang = i * Math.PI * 2 / 28;
        ell(Math.cos(ang) * 12.6, -0.4, pz + Math.sin(ang) * 14.2, 3.1, 3.2, 3.1, gold);
      }
      // Subtle filigree side curls & bottom teardrop finial
      for (const s of [-1, 1]) {
        ell(s * 15.8, 0, pz, 2.2, 2.4, 3.0, gold);
      }
      ell(0, 0, pz - 17.4, 2.8, 2.5, 3.6, gold);
      ell(0, 1.4, pz - 17.1, 1.5, 1.5, 1.8, rubyGlow);
    }, true);

    // Large richly faceted crimson ruby pulsing warmly from within
    ell(0, 1.2, pz, 10.6, 7.6, 12.2, ruby, (x, y, z) => {
      const u = x / 10.6, v = (z - pz) / 12.2;
      const d = Math.hypot(u, v);
      const table = Math.abs(u) < 0.45 && Math.abs(v) < 0.45 && Math.abs(u) + Math.abs(v) < 0.72;
      if (table) {
        if (pulse > 0.62 && d < 0.36) return rubyCore;
        return rubyGlow;
      }
      if (v > 0.2 && u < 0.1) return rubyGlow;
      return pulse > 0.7 && d < 0.75 ? rubyGlow : ruby;
    });

    // Gold mounting claws clutching ruby
    grp(() => {
      for (const [gx, gz] of [[-7.6, pz + 8.6], [7.6, pz + 8.6], [-7.6, pz - 8.6], [7.6, pz - 8.6]]) {
        ell(gx, 4.6, gz, 1.8, 2.2, 1.8, gold);
      }
    }, true);

    const s1 = t % 24;
    if (s1 >= 4 && s1 <= 11) sparks.push([proj(-4.2, 8.2, pz + 5.2), s1 < 6 || s1 > 9 ? 1 : s1 === 7 || s1 === 8 ? 3 : 2, WHITE, R_TIP]);
    const s2 = (t + 14) % 24;
    if (s2 < 6) sparks.push([proj(12.2, 3.2, pz - 2.0), s2 < 3 ? 2 : 1, WHITE, G_TIP]);
    const s3 = (t + 20) % 32;
    if (s3 < 5) sparks.push([proj(-13.5, 2.0, 17.0), 1, WHITE, G_TIP]);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);
    const M = curM;

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [s, r, c1, c2] of sparks) star4(s[0], s[1], r, c1, c2);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_ruby_amulet_iso;
},
function(){
const equip_iron_helmet_horn_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [30, 24, 38], hi = [248, 250, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.36), mix(b, hi, 0.80)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#1f1924")), WHITE = pack(rgb("#fffbf0")), H_TIP = pack(rgb("#ebdfc3"));

  const steel = ramp("#7283a3", 0.56);
  const steelDark = ramp("#414d69", 0.52);
  const shine = flat("#f5f8ff");
  const horn = ramp("#d9cbb0", 0.54);
  const hornRing = ramp("#8c7056", 0.52);
  const gold = ramp("#e0a631", 0.54);
  const cavity = flat("#100c14");

  let prims = [], sparks = [], gid = 0, nid = 0, crisp = false;
  function proj(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    prims.push({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid, s: crisp });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: crisp });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid, s: crisp });
  }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (X0 - c[0]) / rx, v = (Y0 - c[1]) / ry, w = -c[2] / rz;
      const eu = 1 / rx, ev = 1 / ry, ew = 1 / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        hs = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = X0 + hs; hy3 = Y0 + hs; hz3 = hs;
    return true;
  }

  function addHorn(side, bob, sheenP) {
    grp(() => {
      // Brass collar socket mounting horn to steel dome
      ell(side * 15.2, -side * 2.5, 19.5 + bob, 4.4, 5.2, 5.2, gold);
      for (let k = 0; k <= 12; k++) {
        const p = k / 12;
        const x = side * (15.8 + Math.sin(p * Math.PI * 0.65) * 10.5 - (p > 0.65 ? (p - 0.65) * 4.2 : 0));
        const y = -side * (2.5 + p * 2.2);
        const z = 19.5 + bob - Math.cos(p * Math.PI) * 3.8 + p * p * 17.5;
        const r = 4.6 * (1 - p * 0.78) + 0.65;
        ell(x, y, z, r, r, r, p > 0.45 && Math.abs((x * 0.7 - z * 0.6) - sheenP) < 2.6 ? shine : (p < 0.46 && k % 2 === 1 ? hornRing : horn));
      }
    }, true);
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const bob = Math.sin(a * 2) * 1.4;
    const sheenP = -32 + ((t % 42) / 42) * 76;

    // Sweeping ivory Viking bull horns on both flanks
    addHorn(-1, bob, sheenP);
    addHorn(1, bob, sheenP);

    // Dark hollow shadowed interior opening
    grp(() => {
      cyl(0, 0, 7.5 + bob, 13.5 + bob, 14.8, 15.2, cavity);
    }, false);

    // Heavy iron helmet bowl + brow rim + central ridge crest
    grp(() => {
      cyl(0, 0, 12.2 + bob, 20.0 + bob, 16.0, 15.8, steel, (x, y, z) => {
        if (z < 14.2 + bob) return gold;
        if (z > 18.4 + bob) return steelDark;
        if (Math.abs((x * 0.72 - z * 0.68) - sheenP) < 2.8) return shine;
        return steel;
      });
      ell(0, 0, 19.5 + bob, 15.8, 15.8, 14.8, steel, (x, y, z) => {
        if (z < 14.0 + bob) return null;
        if (Math.abs((x * 0.72 - z * 0.68) - sheenP) < 2.8) return shine;
        return steel;
      });
      // Raised central reinforcing steel ridge crest
      box(0, 0, 27.5 + bob, 2.0, 15.6, 8.2, steel, (x, y, z) => Math.abs((x * 0.72 - z * 0.68) - sheenP) < 2.8 ? shine : steel);
      ell(0, 0, 35.8 + bob, 2.8, 2.8, 2.5, steel);
      // Brass rivets along brow rim & center ridge
      for (const [rx, ry, rz] of [[-11, 11.5, 16.0], [-4, 15.4, 16.0], [5, 15.0, 16.0], [11.5, 11.0, 16.0], [0, 11.0, 28.5], [0, 4.0, 33.5]]) {
        ell(rx, ry, rz + bob, 1.3, 1.3, 1.3, gold);
      }
      // Vertical steel nasal guard descending from brow
      box(0, 15.8, 8.5 + bob, 2.8, 1.5, 6.2, steel, (x, y, z) => z > 12.8 + bob ? gold : steel);
      // Subtle cheek guard tabs
      box(-14.2, 6.2, 10.5 + bob, 2.0, 3.6, 4.2, steel);
      box(14.2, 6.2, 10.5 + bob, 2.0, 3.6, 4.2, steelDark);
    }, true);

    if (t >= 26 && t <= 31) sparks.push(proj(-23.0, 4.5, 36.0 + bob));
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          if (!r) continue;
          const l = (hnx * lx + hny * ly + hnz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [gx, gy] of sparks) {
      if (gx >= 3 && gy >= 3 && gx < N - 3 && gy < N - 3) {
        buf[gy * N + gx] = WHITE;
        buf[gy * N + gx + 1] = H_TIP; buf[gy * N + gx - 1] = H_TIP;
        buf[(gy - 1) * N + gx] = H_TIP; buf[(gy + 1) * N + gx] = H_TIP;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_iron_helmet_horn_iso;
},
function(){
const equip_ninja_scarf_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 25, OY = 54, K = 0.90;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.58) {
    const b = rgb(h), lo = [48, 8, 22], hi = [255, 198, 178];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.34), mix(b, hi, 0.72)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#240d18")), WIND_HI = pack(rgb("#ffa18c")), WIND_LO = pack(rgb("#f56157"));

  const crimson = ramp("#c92c3b", 0.58);
  const crimsonDeep = ramp("#8f182c", 0.58);
  const gold = ramp("#e6b338", 0.50);
  const cavity = flat("#1c0710");

  let prims = [], streaks = [], gid = 0, nid = 0, crisp = false;
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 0, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: crisp });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid, s: crisp });
  }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (X0 - c[0]) / rx, v = (Y0 - c[1]) / ry, w = -c[2] / rz;
      const eu = 1 / rx, ev = 1 / ry, ew = 1 / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        hs = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = X0 + hs; hy3 = Y0 + hs; hz3 = hs;
    return true;
  }

  function addRibbon(sx, sy, sz, len, h0, h1, dzEnd, amp, phase, phOff, mat) {
    grp(() => {
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const rx = sx + p * len * 0.72;
        const ry = sy - p * len * 0.62;
        const wave = Math.sin(p * 6.5 - phase + phOff);
        const rz = sz + p * dzEnd + wave * (1.2 + p * amp);
        const hh = h0 + (h1 - h0) * p;
        const notch = p > 0.85;
        const matP = (x, y, z) => (Math.abs(z - rz) > hh * 0.72 && Math.floor(p * 24) % 3 === 0 ? gold : mat);
        if (notch) {
          const split = hh * 0.55 * ((p - 0.85) / 0.15);
          ell(rx, ry, rz + split + 0.9, 2.0, 1.5, 1.8, mat, matP);
          ell(rx, ry, rz - split - 0.9, 2.0, 1.5, 1.8, mat, matP);
        } else {
          ell(rx, ry, rz, 2.2, 1.6, hh, mat, matP);
        }
      }
    }, true);
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const phase = a * 2;

    // Two long fluttering swallowtail crimson ribbons whipping rightward
    addRibbon(9.0, 4.0, 13.0, 29.0, 3.8, 2.5, -10.5, 4.2, phase, 1.35, crimsonDeep);
    addRibbon(9.0, 4.0, 18.0, 32.0, 5.0, 3.4, 2.0, 4.6, phase, 0.25, crimson);

    // Layered snug 3D coils wrapping around hollow neck cavity
    grp(() => {
      cyl(0, 0, 8.0, 14.5, 12.2, 12.8, crimsonDeep, (x, y, z) => (z < 9.8 && Math.floor(Math.atan2(y, x) * 10) % 2 === 0 ? gold : crimsonDeep));
      cyl(0, 0, 13.5, 20.5, 13.2, 12.6, crimson, (x, y, z) => {
        const ang = Math.atan2(y, x);
        if (Math.abs((ang + z * 0.08 + 8) % 1.2) < 0.12) return crimsonDeep;
        return crimson;
      });
      cyl(0, 0, 19.5, 26.2, 12.0, 11.2, crimson, (x, y, z) => {
        if (z > 25.0 && Math.hypot(x, y) < 8.4) return cavity;
        return crimson;
      });
      // Shadow inside neck opening
      ell(0, 0, 24.4, 8.2, 8.2, 2.2, cavity);
    }, true);

    // Thick gathered cloth knot where ribbons burst outward
    grp(() => {
      ell(9.2, 4.6, 16.5, 4.8, 4.6, 5.2, crimson);
    }, true);

    const s1 = (t % 24) / 24;
    if (s1 < 0.65) streaks.push([Math.round(52 + s1 * 14), 21, WIND_HI]);
    const s2 = ((t + 12) % 24) / 24;
    if (s2 < 0.65) streaks.push([Math.round(48 + s2 * 15), 53, WIND_LO]);
  }

  function render(t) {
    prims = []; streaks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (hnx * lx + hny * ly + hnz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [sx, sy, c] of streaks) {
      for (let i = 0; i < 4; i++) {
        const x = sx + i;
        if (x >= 3 && x < N - 3) buf[sy * N + x] = c;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return equip_ninja_scarf_iso;
},
function(){
const tool_elixir_gold_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 64, K = 0.92;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), lo = [40, 32, 64], hi = [255, 255, 240];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.45), b, mix(b, hi, 0.36), mix(b, hi, 0.80)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#211a2e")), WHITE = pack(rgb("#ffffed")), GLOW = pack(rgb("#ffd13b"));

  const cork = ramp("#b87838", 0.52);
  const gold = ramp("#f0aa22", 0.52);
  const goldHi = flat("#ffffed");
  const glass = ramp("#a5c9eb", 0.48);
  const glassHi = flat("#ffffff");
  const feather = ramp("#e6eef7", 0.44);
  const crimson = ramp("#c93044", 0.52);

  let prims = [], sparks = [], gid = 0, nid = 0, crisp = false;
  function proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 0, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: crisp });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid, s: crisp });
  }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (X0 - c[0]) / rx, v = (Y0 - c[1]) / ry, w = -c[2] / rz;
      const eu = 1 / rx, ev = 1 / ry, ew = 1 / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        hs = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = X0 + hs; hy3 = Y0 + hs; hz3 = hs;
    return true;
  }

  function star4(x, y, r) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GLOW : WHITE;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const tilt = Math.sin(a * 2) * 1.1;

    // Ornate gold base ring foot
    grp(() => {
      cyl(0, 0, 1.0, 5.2, 11.4, 9.6, gold);
    }, true);

    // Graceful slender amphora glass body filled with radiant golden elixir
    grp(() => {
      ell(0, 0, 19.5, 16.0, 16.0, 16.5, glass, (x, y, z) => {
        const meniscus = 26.8 + ((x - y) / 22) * tilt;
        // Crisp glass specular streak upper-left front
        if (x < -7.5 && y > 4.0 && y < 12.0 && z > 12.5 && z < 31.0 && Math.abs(z - 19.5) > 1.2) return glassHi;
        if (z < 6.0) return glass;
        if (z <= meniscus) {
          if (z > meniscus - 2.0) return goldHi;
          const b1z = 8.0 + ((t * 0.45) % 16);
          const b2z = 9.0 + (((t + 20) * 0.38) % 14);
          if (Math.hypot(x + 4, y - 10, z - b1z) < 2.2 || Math.hypot(x - 6, y - 9, z - b2z) < 1.9) return goldHi;
          return gold;
        }
        return glass;
      });
      // Slender glass neck & flared lip rim
      cyl(0, 0, 32.5, 44.5, 5.6, 5.4, glass, (x, y, z) => (x < -2.6 && y > 2.2 && z > 35 && z < 43 ? glassHi : glass));
      cyl(0, 0, 43.2, 47.0, 5.8, 7.6, glass);
    }, true);

    // Tapered cork stopper tucked into bottle mouth
    grp(() => {
      cyl(0, 0, 45.8, 53.8, 4.8, 5.8, cork);
    }, true);

    // Crimson knotted cord collar & gold medallion at neck
    grp(() => {
      cyl(0, 0, 36.2, 38.8, 6.2, 6.2, crimson);
      ell(0, 6.2, 37.5, 2.7, 1.8, 2.7, gold, (x, y, z) => Math.hypot(x, z - 37.5) < 1.2 ? crimson : gold);
    }, true);

    // Delicate white wing feathers tied to both sides of bottle neck
    for (const s of [-1, 1]) {
      const fl = Math.sin(a * 2 + (s > 0 ? 0.5 : 0)) * 2.2;
      grp(() => {
        const layers = [
          [16, 7.5, 3.5],
          [13, 1.5, 3.2],
          [9.5, -3.5, 2.8]
        ];
        for (let i = 0; i < layers.length; i++) {
          const [len, up, r0] = layers[i];
          for (let k = 0; k <= 8; k++) {
            const p = k / 8;
            const fx = s * (6.2 + len * p);
            const fy = -len * 0.42 * p;
            const fz = 37.2 + (up + fl * (0.4 + i * 0.25)) * p;
            const r = r0 * (1 - p * 0.40);
            ell(fx, fy, fz, r, r * 0.85, r * 0.8, feather);
          }
        }
      }, true);
    }

    // Rising golden star sparkles dancing upward out of elixir
    const spPts = [
      [-15, 6, 14, 0], [16, -2, 22, 12], [-14, -4, 46, 24], [14, -2, 48, 36]
    ];
    for (const [x, y, z, off] of spPts) {
      const ph = ((t + off) % 24) / 24;
      const r = ph < 0.2 ? 1 : ph < 0.45 ? 2 : ph < 0.7 ? 1 : 0;
      const s = proj(x, y, z + ph * 9.0);
      sparks.push([s[0], s[1], r]);
    }
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (hnx * lx + hny * ly + hnz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [sx, sy, r] of sparks) {
      if (r > 0) star4(sx, sy, r);
      else if (sx >= 2 && sy >= 2 && sx < N - 2 && sy < N - 2) buf[sy * N + sx] = GLOW;
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return tool_elixir_gold_iso;
},
function(){
const tool_mana_crystal_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [18, 28, 86], hi = [242, 252, 255];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.45), b, mix(b, hi, 0.36), mix(b, hi, 0.85)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#131838")), WHITE = pack(rgb("#ffffff")), GLOW = pack(rgb("#70ccff"));

  const mana = ramp("#2e80e6", 0.58);
  const manaLite = ramp("#5cbcff", 0.40);
  const core = flat("#f2fcff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // True 8-face octahedron plane normals (w scaled by rx, rz)
  function octPlanes(rx, rz) {
    const pl = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const l = Math.hypot(sx / rx, sy / rx, sz / rz);
      pl.push(sx / (rx * l), sy / (rx * l), sz / (rz * l), 1 / l);
    }
    return pl;
  }

  let prims = [], sparks = [], gid = 0, nid = 0;
  function world(M, p, c) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + c[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + c[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + c[2]];
  }
  function proj(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function octa(cx, cy, cz, rx, rz, M, pat) {
    prims.push({ pl: octPlanes(rx, rz), c: [cx, cy, cz], r: Math.max(rx, rz), M, mat: mana, pat, id: ++nid });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M, c = p.c;
    const ax = X0 - c[0], ay = Y0 - c[1], az = -c[2];
    const ox = M[0] * ax + M[3] * ay + M[6] * az;
    const oy = M[1] * ax + M[4] * ay + M[7] * az;
    const oz = M[2] * ax + M[5] * ay + M[8] * az;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function star4(x, y, r) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GLOW : WHITE;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const bob = Math.sin(a) * 3.0;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);

    // Main dramatic rotating 3D octahedral mana crystal
    const mainM = mul(Rz(a * 0.5 + 0.25), Rx(0.08 * Math.sin(a)));
    octa(0, 0, bob, 16.5, 25.0, mainM, (x, y, z) => {
      const d = Math.hypot(x, y, z * 0.65);
      // Glowing facet edge ridge gleam
      const ridge = (Math.abs(x) < 1.0 || Math.abs(y) < 1.0 || Math.abs(z) < 1.0);
      if (ridge && d < 16.8) return pulse > 0.45 ? core : manaLite;
      if (d < 6.5 + pulse * 2.0) return manaLite;
      return mana;
    });

    // Two orbiting satellite diamond shards spreading cleanly left & right on screen!
    const sh1A = a;
    const sh2A = a + Math.PI;
    octa(-23.0 + Math.sin(sh1A) * 3.0, Math.cos(sh1A) * 4.0, bob + 8.5 + Math.sin(a * 2) * 3.5, 4.6, 7.2, Rz(-a));
    octa(23.0 + Math.sin(sh2A) * 3.0, Math.cos(sh2A) * 4.0, bob - 8.5 + Math.cos(a * 2) * 3.5, 4.2, 6.6, Rz(a));

    const sp1 = t % 24;
    if (sp1 < 8) sparks.push([proj(0, 0, bob + 25.5), sp1 < 2 ? 1 : sp1 < 5 ? 3 : 2]);
    const sp2 = (t + 10) % 24;
    if (sp2 < 7) sparks.push([proj(-13, 12, bob - 11), sp2 < 3 ? 2 : 1]);
    const sp3 = (t + 18) % 24;
    if (sp3 < 6) sparks.push([proj(13, -12, bob + 12), sp3 < 3 ? 2 : 1]);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);

    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.10 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) buf[i] = col[i];
        else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = INK;
      }
    }
    for (const [s, r] of sparks) star4(s[0], s[1], r);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return tool_mana_crystal_iso;
},
function(){
const tool_iron_key_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.85;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [28, 23, 33], hi = [230, 234, 245];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.48), b, mix(b, hi, 0.34), mix(b, hi, 0.78)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#1c1721")), WHITE = pack(rgb("#e6eaf5")), TIP = pack(rgb("#b6b9c9"));

  const iron = ramp("#6b697a", 0.56);
  const rust = ramp("#8f522e", 0.54);
  const shine = flat("#e6eaf5");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }

  function box(cx, cy, cz, a, b, c, mat, pat) {
    push(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(1, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    push(2, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
      const eu = dx / rx, ev = dy / ry, ew = dz / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const sw = za; za = zb; zb = sw; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const rock = Math.sin(a) * 0.08;
    const sheenZ = -26 + ((t % 40) / 40) * 58;
    curM = mul(Rz(-0.46 + rock), mul(Rx(0.24), Ry(0.76)));

    const keyPat = (x, y, z) => {
      if (Math.abs(z - sheenZ) < 2.2) return shine;
      const patch = Math.sin(x * 0.9 + z * 0.7) * Math.cos(y * 1.1 - z * 0.5);
      return patch > 0.65 ? rust : iron;
    };

    // Ornate trefoil ring bow handle (true hollow 3D ring!)
    grp(() => {
      for (let i = 0; i < 18; i++) {
        const ang = i * Math.PI * 2 / 18;
        ell(Math.cos(ang) * 9.8, 0, -18.5 + Math.sin(ang) * 9.8, 3.0, 2.8, 3.0, iron, keyPat);
      }
      // Trefoil lobes & inner crossbar
      ell(0, 0, -29.0, 3.5, 2.8, 3.4, iron, keyPat);
      ell(-10.5, 0, -21.0, 3.0, 2.8, 3.0, iron, keyPat);
      ell(10.5, 0, -21.0, 3.0, 2.8, 3.0, iron, keyPat);
      box(0, 0, -18.5, 1.5, 1.8, 7.6, iron, keyPat);
    }, true);

    // Decorative collar molding bands joining bow to shaft
    grp(() => {
      cyl(0, 0, -8.5, -4.5, 5.2, 5.2, iron, keyPat);
      cyl(0, 0, -4.5, -1.5, 4.0, 4.0, iron, keyPat);
    }, true);

    // Sturdy cylindrical iron shaft with rounded tip knob
    grp(() => {
      cyl(0, 0, -2.0, 27.0, 2.9, 2.9, iron, keyPat);
      ell(0, 0, 27.2, 3.6, 3.6, 3.6, iron, keyPat);
    }, true);

    // Classic stepped notched dungeon key bit / teeth projecting outward
    grp(() => {
      box(5.8, 0, 19.2, 3.8, 1.9, 5.8, iron, keyPat);
      box(11.6, 0, 15.2, 2.2, 1.9, 1.8, iron, keyPat);
      box(11.6, 0, 23.4, 2.2, 1.9, 1.8, iron, keyPat);
      box(10.2, 0, 19.2, 1.8, 1.9, 1.3, iron, keyPat);
    }, true);

    if (sheenZ > 16 && sheenZ < 26) sparks.push([proj(11.5, 2.2, 24.0), true]);
    if (t >= 6 && t <= 12) sparks.push([proj(-9.5, 3.0, -20.0), false]);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);
    const M = curM;

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [s, big] of sparks) {
      const gx = s[0], gy = s[1];
      if (gx < 3 || gy < 3 || gx >= N - 3 || gy >= N - 3) continue;
      buf[gy * N + gx] = WHITE;
      buf[gy * N + gx + 1] = TIP; buf[gy * N + gx - 1] = TIP;
      buf[(gy - 1) * N + gx] = TIP; if (big) buf[(gy + 1) * N + gx] = TIP;
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return tool_iron_key_iso;
},
function(){
const tool_treasure_map_roll_iso = (() => {
  const N = 80, LOOP = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), rim = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), edgeF = new Uint8Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), lo = [46, 24, 24], hi = [255, 244, 214];
    return [mix(b, lo, dk), mix(b, lo, dk * 0.46), b, mix(b, hi, 0.34), mix(b, hi, 0.72)].map(pack);
  }
  const flat = h => { const v = pack(rgb(h)); return [v, v, v, v, v]; };
  const INK = pack(rgb("#261717")), WHITE = pack(rgb("#fff4d6")), GLOW = pack(rgb("#e6b84c"));

  const paper = ramp("#d9a86a", 0.56);
  const paperLight = ramp("#ebd09b", 0.45);
  const spiralDark = flat("#6e4426");
  const spiralHole = flat("#261717");
  const shine = flat("#fff4d6");
  const ribbon = ramp("#cc2e40", 0.56);
  const gold = ramp("#e6b84c", 0.52);
  const waveBlue = flat("#407099");
  const trailRed = flat("#bd283c");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, gid = 0, nid = 0, crisp = false;
  function world(x, y, z) {
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function push(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = crisp; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, e) { const og = gid, oe = crisp; gid = og || ++nid; crisp = !!e; fn(); gid = og; crisp = oe; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    push(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    push(1, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    push(2, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hx3 = 0, hy3 = 0, hz3 = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-8) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-8) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const u = (ox - c[0]) / rx, v = (oy - c[1]) / ry, w = (oz - c[2]) / rz;
      const eu = dx / rx, ev = dy / ry, ew = dz / rz;
      const A = eu * eu + ev * ev + ew * ew, B = u * eu + v * ev + w * ew, C = u * u + v * v + w * w - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (u + hs * eu) / rx, ny = (v + hs * ev) / ry, nz = (w + hs * ew) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const sw = za; za = zb; zb = sw; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hx3 = ox + hs * dx; hy3 = oy + hs * dy; hz3 = oz + hs * dz;
    return true;
  }

  function star4(x, y, r, c2) {
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return;
    buf[y * N + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? c2 : WHITE;
      if (x + k < N - 2) buf[y * N + x + k] = c;
      if (x - k >= 2) buf[y * N + x - k] = c;
      if (y + k < N - 2) buf[(y + k) * N + x] = c;
      if (y - k >= 2) buf[(y - k) * N + x] = c;
    }
  }

  function build(t) {
    const a = (t / LOOP) * Math.PI * 2;
    const flutter = Math.sin(a * 2);
    const sheenZ = -24 + ((t % 40) / 40) * 52;
    // Scroll angled in true 3D iso so concentric spiral end-cap & peeking X map flap read clearly!
    curM = mul(Rz(-0.28), mul(Rx(0.32), Ry(0.92)));

    // Peeking slightly unrolled treasure map flap curling outward with waves, trail & red X!
    grp(() => {
      box(12.2 + flutter * 0.4, 2.0, -3.5, 6.2, 0.9, 13.0, paperLight, (x, y, z) => {
        // Red X mark!
        const lx = x - 13.5, lz = z - 4.0;
        if (Math.abs(lx) <= 2.4 && Math.abs(lz) <= 2.4 && (Math.abs(lx - lz) < 0.95 || Math.abs(lx + lz) < 0.95)) return trailRed;
        // Dashed red treasure trail
        if (Math.abs(x - (13.0 + Math.sin(z * 0.3) * 1.4)) < 0.75 && z > -10.5 && z < 1.0 && Math.floor(z + 20) % 4 < 2) return trailRed;
        // Blue ocean wave dash
        if (Math.abs(x - 10.6) < 0.75 && z > -12.5 && z < -4.0 && Math.floor(z + 20) % 3 !== 0) return waveBlue;
        return paperLight;
      });
    }, true);

    // Rolled aged parchment cylinder with spiral rolled end caps
    grp(() => {
      cyl(0, 0, -23.0, 23.0, 9.6, 9.6, paper, (x, y, z) => {
        if (Math.abs(z) > 22.0) {
          const d = Math.hypot(x, y) / 9.6;
          if (d < 0.22) return spiralHole;
          const sp = (d * 2.8 + Math.atan2(y, x) / (Math.PI * 2) + 4) % 1;
          return sp < 0.22 ? spiralDark : paperLight;
        }
        if (Math.abs(z - sheenZ) < 2.1 && Math.abs(z) > 4.5) return shine;
        if (Math.sin(z * 0.5 + x * 0.7) > 0.7) return paperLight;
        return paper;
      });
    }, true);

    // Snug crimson silk ribbon wrapped around center with gold edges
    grp(() => {
      cyl(0, 0, -4.4, 4.4, 10.6, 10.6, ribbon, (x, y, z) => Math.abs(z) > 3.2 ? gold : ribbon);
    }, true);

    // Plump crimson bow loops & fluttering tails on top side (-x facing up-left after rotation)
    grp(() => {
      ell(-10.8, 2.0, -4.2, 2.6, 4.0, 2.8, ribbon);
      ell(-10.8, 2.0, 4.2, 2.6, 4.0, 2.8, ribbon);
      ell(-11.4, 2.0, 0.0, 2.8, 2.8, 2.8, ribbon);
      // Fluttering tail 1
      for (let k = 0; k <= 6; k++) {
        const p = k / 6;
        ell(-11.5 - p * 5.0, 2.0 + p * 3.0, -2.5 - p * 11.0 + Math.sin(p * 4.5 - a * 2) * (p * 3.0), 1.9, 1.5, 2.1 + p * 0.6, ribbon);
      }
      // Fluttering tail 2
      for (let k = 0; k <= 6; k++) {
        const p = k / 6;
        ell(-11.5 - p * 4.5, 2.0 + p * 2.5, 2.5 + p * 10.5 + Math.cos(p * 4.2 - a * 2) * (p * 2.6), 1.9, 1.5, 2.0 + p * 0.5, ribbon);
      }
    }, true);

    const sp1 = (t + 6) % 24;
    if (sp1 < 7) sparks.push([proj(14.5, 3.2, 4.0), sp1 < 3 ? 2 : 1, GLOW]);
    const sp2 = (t + 16) % 24;
    if (sp2 < 6) sparks.push([proj(-2.0, 10.0, 16.0), sp2 < 3 ? 2 : 1, WHITE]);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; crisp = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); edgeF.fill(0); buf.fill(0);
    const lx = -0.25, ly = 0.56, lz = 0.79, ll = Math.hypot(lx, ly, lz);
    const M = curM;

    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          if (!hit(p, sy + sx * 0.5, sy - sx * 0.5)) continue;
          const dv = (sy + sx * 0.5) + (sy - sx * 0.5) + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = p.pat ? p.pat(hx3, hy3, hz3) : p.mat;
          const l = (nx * lx + ny * ly + nz * lz) / ll;
          const sh = l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; edgeF[i] = p.s ? 1 : 0;
          col[i] = r[sh]; rim[i] = r[0];
        }
      }
    }

    const dirs = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + dirs[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edgeF[j] ? 0.6 : 5.5)) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = INK;
      }
    }
    for (const [s, r, c2] of sparks) star4(s[0], s[1], r, c2);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cvs;
  };
})();
return tool_treasure_map_roll_iso;
}
]);
