window.pixelBatch("7291-iso",[
function(){
const kiwi_mint_agua_glass_iso = (() => {
  // キウイミント水　12fps・48コマ（真2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [36, 22, 54], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function blendPx(dst, src, a) {
    const dr = dst & 255, dg = (dst >> 8) & 255, db = (dst >> 16) & 255;
    const sr = src & 255, sg = (src >> 8) & 255, sb = (src >> 16) & 255;
    const ia = 1 - a;
    return (0xff000000 | (Math.round(db * ia + sb * a) << 16) | (Math.round(dg * ia + sg * a) << 8) | Math.round(dr * ia + sr * a)) >>> 0;
  }

  const OUT = hx("#231828"), WHITE = hx("#ffffff");
  const G_HI = hx("#e8fbff"), G_MID = hx("#b0dcf0"), G_SH = hx("#6991b8"), G_DK = hx("#435a80");
  const juice = ramp("#7fd63c", 0.46);
  const juiceDeep = ramp("#4ca82a", 0.48);
  const juiceTop = ramp("#b8f560", 0.32);
  const rind = ramp("#6b4b2a", 0.55);
  const pith = ramp("#f4fadc", 0.20);
  const kiwiF = ramp("#8de23b", 0.38);
  const kiwiDark = ramp("#52b426", 0.46);
  const seedR = flat("#1e2028");
  const iceM = ramp("#dff8ff", 0.28);
  const mintA = ramp("#2ea658", 0.50);
  const mintB = ramp("#50d474", 0.38);
  const stemM = ramp("#267540", 0.54);
  const bubC = hx("#ecffd4");
  const dropC = hx("#d4f4ff");
  const tintJuice = hx("#72e038");
  const rimBright = hx("#d4ff7c"), rimBack = hx("#92e042");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OX = 39, OY = 62;
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function kiwiPat(cx, cy, r) {
    return (x, y, z, nx, ny, nz) => {
      const u = x - cx, v = y - cy;
      const d = Math.hypot(u, v) / r;
      if (Math.abs(nz) < 0.45) return rind;
      if (d > 0.88) return rind;
      if (d < 0.27) return pith;
      if (d > 0.30 && d < 0.56) {
        const ang = (Math.atan2(v, u) + Math.PI * 2) % (Math.PI / 5);
        if (Math.abs(ang - Math.PI / 10) < 0.16 && Math.abs(d - 0.43) < 0.095) return seedR;
      }
      return Math.sin(Math.atan2(v, u) * 10) > 0.45 ? kiwiDark : kiwiF;
    };
  }

  // Precompute static glass cylinder geometry once during init for ultra-fast frames!
  const zBot = 0, zFoot = 4.6, zTop = 40.5, zLiq = 32.0;
  const rBot = 11.4, rTop = 15.2;
  const kSlope = (rTop - rBot) / (zTop - zBot);
  const gCol = new Uint32Array(len), gLin = new Uint32Array(len);
  const gDep = new Float32Array(len), gOid = new Int16Array(len);
  const gBody = new Uint8Array(len), gSide = new Float32Array(len), gZf = new Float32Array(len);
  const gDepF = new Float32Array(len), gMen = new Uint8Array(len);
  const tmpCol = new Uint32Array(len), tmpDep = new Float32Array(len);
  const tmpOid = new Int16Array(len), tmpLin = new Uint32Array(len), tmpHard = new Uint8Array(len);
  const activeIdx = [];

  for (let y = 10; y < 76; y++) {
    for (let x = 16; x < 64; x++) {
      const i = y * size + x;
      const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
      const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
      const w0 = rBot + kSlope * (-zBot);
      const A = 2 - kSlope * kSlope;
      const B = X0 + Y0 - kSlope * w0;
      const C = X0 * X0 + Y0 * Y0 - w0 * w0;
      const D = B * B - A * C;
      let hitAny = false;

      if (D >= 0) {
        const sq = Math.sqrt(D);
        const sBack = (-B - sq) / A, sFront = (-B + sq) / A;
        const hasBack = sBack >= zBot && sBack <= zTop;
        const hasFront = sFront >= zBot && sFront <= zTop;
        if (hasBack) {
          const ux = X0 + sBack, uy = Y0 + sBack;
          const rimSide = Math.abs(ux - uy) / Math.max(1, rBot + kSlope * sBack);
          gCol[i] = rimSide > 0.78 ? G_SH : sBack > zTop - 2.6 ? G_HI : G_MID;
          gLin[i] = G_DK;
          gDep[i] = X0 + Y0 + 3 * sBack;
          gOid[i] = 1;
          hitAny = true;
        }
        if (hasFront && sFront <= zFoot) {
          const ux = X0 + sFront, uy = Y0 + sFront;
          const rCur = rBot + kSlope * sFront;
          const u = (ux - uy) / (rCur * 1.414);
          gCol[i] = sFront < 1.3 ? G_DK : u < -0.25 ? G_HI : u < 0.35 ? G_MID : G_SH;
          gLin[i] = G_DK;
          gDep[i] = X0 + Y0 + 3 * sFront;
          gOid[i] = 2;
          hitAny = true;
        }
        const sTop = zTop;
        const tx = X0 + sTop, ty = Y0 + sTop, tr = Math.hypot(tx, ty);
        if (tr <= rTop && tr >= rTop - 1.65) {
          gCol[i] = (tx - ty) < 2 ? (tr > rTop - 0.85 ? WHITE : G_HI) : (tr < rTop - 0.95 ? G_SH : G_MID);
          gLin[i] = G_DK;
          gDep[i] = X0 + Y0 + 3 * sTop + 20;
          gOid[i] = 3;
          hitAny = true;
        }
        if (hasFront && sFront > zTop - 2.2 && sFront <= zTop) {
          const ux = X0 + sFront, uy = Y0 + sFront;
          const u = (ux - uy) / (rTop * 1.414);
          if (u > -0.96 && u < 0.96) {
            gCol[i] = u < -0.15 ? WHITE : u < 0.45 ? G_HI : G_MID;
            gLin[i] = G_DK;
            gDep[i] = X0 + Y0 + 3 * sFront + 18;
            gOid[i] = 3;
            hitAny = true;
          }
        }
        if (hasFront && sFront > zFoot && sFront <= zTop) {
          const ux = X0 + sFront, uy = Y0 + sFront;
          const rCur = rBot + kSlope * sFront;
          const sideU = (ux - uy) / (rCur * 1.414);
          gBody[i] = 1; gSide[i] = sideU; gZf[i] = sFront; gDepF[i] = X0 + Y0 + 3 * sFront;
          if (sFront <= zLiq && (!gCol[i] || gOid[i] === 1)) {
            gCol[i] = juice[shade((ux * -0.5 + uy * 0.8) / rCur + 0.15)];
            gLin[i] = juiceDeep[0];
            gDep[i] = gDepF[i];
            gOid[i] = 4;
          }
          if (Math.abs(sideU) > 0.86) {
            gCol[i] = sideU < 0 ? G_HI : G_SH;
            gLin[i] = G_DK;
            gDep[i] = gDepF[i] + 10;
            gOid[i] = 5;
          }
          hitAny = true;
        }
      }
      // Static meniscus guide mask
      const lx = X0 + zLiq, ly = Y0 + zLiq, lr = Math.hypot(lx, ly);
      const rLiq = rBot + kSlope * zLiq - 0.8;
      if (lr <= rLiq && lr >= rLiq - 1.55) {
        gMen[i] = (lx + ly) > 0 ? 2 : 1;
        hitAny = true;
      }
      if (hitAny) activeIdx.push(i);
    }
  }

  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  // Camera-facing rotation for kiwi discs so full bright green slice + dark seeds smile at viewer!
  const faceCam = mul(Rz(-Math.PI / 4), Rx(-0.92));

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.sin(phase) * 0.9;
    const bob2 = Math.sin(phase + 2.1) * 0.8;
    const sway = Math.sin(phase * 2) * 0.08;

    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims = []; nid = 10; gid = 0; strong = true;

    // Bright kiwi juice pool interior
    S.cyl(0, 0, zFoot, zLiq - 0.5, rBot - 1.4, rBot + kSlope * (zLiq - 0.5) - 1.4, juiceDeep, (x, y, z, nx, ny, nz) => {
      if (nz > 0.6) return juiceTop;
      const sHash = Math.sin(x * 1.9 + z * 1.3) * Math.cos(y * 2.1 - z * 0.9);
      if (z > zFoot + 2 && sHash > 0.88) return seedR;
      return z < zFoot + 7 ? juiceDeep : juice;
    });

    // Lower juicy kiwi slice pushed crisply near the front-left glass wall!
    S.grp(() => {
      S.rot(mul(faceCam, Rz(0.25 + sway)), [-1.6, 9.2, 13.8 + bob * 0.5]);
      S.cyl(-1.6, 9.2, 12.6 + bob * 0.5, 15.0 + bob * 0.5, 7.2, 7.2, kiwiF, kiwiPat(-1.6, 9.2, 7.2));
      S.end();
    }, true);

    // Upper kiwi slice peeking right behind the front-right glass wall!
    S.grp(() => {
      S.rot(mul(faceCam, Rz(-0.45 - sway)), [7.8, 4.6, 24.5 + bob2]);
      S.cyl(7.8, 4.6, 23.4 + bob2, 25.6 + bob2, 6.8, 6.8, kiwiF, kiwiPat(7.8, 4.6, 6.8));
      S.end();
    }, true);

    // Two cool bobbing translucent ice cubes
    S.grp(() => {
      S.rot(mul(Rz(0.45 + Math.sin(phase) * 0.08), Rx(0.26)), [-4.6, 3.6, 29.0 + bob]);
      S.box(-4.6, 3.6, 29.0 + bob, 4.0, 4.0, 3.6, iceM, (x, y, z, nx, ny, nz) => {
        return nz > 0.5 && Math.max(Math.abs(x + 4.6), Math.abs(y - 3.6)) > 3.2 ? flat("#ffffff") : iceM;
      });
      S.end();
    }, true);
    S.grp(() => {
      S.rot(mul(Rz(-0.6 + Math.cos(phase) * 0.07), Ry(-0.3)), [5.0, 3.8, 17.5 + bob2]);
      S.box(5.0, 3.8, 17.5 + bob2, 3.6, 3.6, 3.2, iceM);
      S.end();
    }, true);

    // Lively fresh mint sprig arching up-right above the rim!
    S.grp(() => {
      S.rot(mul(Rz(0.1), Rx(-0.16 + Math.sin(phase) * 0.08)), [4.5, -4.5, 34]);
      S.cyl(4.5, -4.5, 31, 43.2, 0.9, 0.7, stemM);
      S.rot(mul(Rz(-0.65), Ry(0.55 + Math.sin(phase) * 0.12)), [7.5, -5.8, 44.5]);
      S.ell(7.5, -5.8, 44.5, 7.0, 3.9, 0.95, mintB, (x, y) => Math.abs(y + 5.8) < 0.45 ? mintA : mintB);
      S.rot(mul(Rz(1.05), Rx(-0.48 + Math.cos(phase) * 0.1)), [3.2, -7.8, 46.2]);
      S.ell(3.2, -7.8, 46.2, 6.2, 3.5, 0.9, mintA, (x, y) => Math.abs(y + 7.8) < 0.45 ? stemM : mintA);
      S.rot(mul(Rz(2.2), Ry(0.45)), [1.6, -2.8, 42.0]);
      S.ell(1.6, -2.8, 42.0, 4.4, 2.5, 0.85, mintB);
      S.end();
    }, true);

    flushPrims();
    tmpCol.set(col); tmpDep.set(dep); tmpOid.set(oid); tmpLin.set(lin); tmpHard.set(hard);

    // Fast blit of precomputed glass shell + dynamic interior compositing
    col.set(gCol); lin.set(gLin); dep.set(gDep); oid.set(gOid); hard.fill(0);

    for (let k = 0; k < activeIdx.length; k++) {
      const i = activeIdx[k];
      if (tmpCol[i]) {
        const isRim = oid[i] === 3 && tmpDep[i] < dep[i] + 5;
        const isEdge = oid[i] === 5;
        if (!isRim && !isEdge && (oid[i] !== 2 || tmpDep[i] > dep[i])) {
          col[i] = tmpCol[i]; lin[i] = tmpLin[i]; dep[i] = tmpDep[i]; oid[i] = tmpOid[i]; hard[i] = tmpHard[i];
        }
      if (gBody[i] && gZf[i] < zLiq - 1 && tmpOid[i] > 10 && tmpDep[i] < gDepF[i]) {
        col[i] = blendPx(col[i], tintJuice, 0.12);
      }
      }
      if (gMen[i] && oid[i] !== 3 && (gMen[i] === 2 || !tmpCol[i])) {
        col[i] = gMen[i] === 2 ? rimBright : rimBack;
        lin[i] = juiceDeep[0];
      }
      if (gBody[i] && Math.abs(gSide[i]) > 0.89) {
        col[i] = gSide[i] < 0 ? G_HI : G_SH; lin[i] = G_DK;
      } else if (gBody[i] && gZf[i] > zFoot + 2 && gZf[i] < zTop - 3) {
        const su = gSide[i];
        if (su > -0.73 && su < -0.57 && gZf[i] < zTop - 4) col[i] = blendPx(col[i], WHITE, 0.56);
        else if (su > 0.62 && su < 0.72 && gZf[i] > zFoot + 6 && gZf[i] < zTop - 7) col[i] = blendPx(col[i], G_HI, 0.40);
      }
    }
    // Mint sprig rising OUTSIDE the glass bounding mask
    for (let i = 0; i < len; i++) {
      if (tmpCol[i] && !col[i]) {
        col[i] = tmpCol[i]; lin[i] = tmpLin[i]; dep[i] = tmpDep[i]; oid[i] = tmpOid[i]; hard[i] = tmpHard[i];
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
          if (col[j] && oid[j] !== oid[i] && oid[i] > 10 && oid[j] > 10 && dep[j] > dep[i] + 1.2) { c = lin[j]; break; }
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

    for (let b = 0; b < 5; b++) {
      const u = ((t + b * 10) % N) / N;
      const bz = 7 + u * 23;
      const ba = b * 1.4 + Math.sin(u * Math.PI * 3) * 0.35;
      const br = 4.8 + (b % 3) * 2.2;
      const p = scr(Math.cos(ba) * br, Math.sin(ba) * br, bz);
      if (col[p[1] * size + p[0]]) {
        put(p[0], p[1], bubC);
        if (u > 0.35 && u < 0.85) put(p[0] + 1, p[1] - 1, WHITE);
      }
    }
    for (const [dx, dy, dz] of [[-10, 4.5, 16], [7.5, 8.5, 19], [-6.5, 9.5, 10]]) {
      const p = scr(dx, dy, dz);
      put(p[0], p[1], dropC); put(p[0], p[1] + 1, G_SH);
    }
    const spPhase = t % 24;
    if (spPhase < 9) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][spPhase];
      const sp = scr(-9.0, 9.6, 29);
      put(sp[0], sp[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? G_HI : WHITE;
        put(sp[0] - k, sp[1], c); put(sp[0] + k, sp[1], c); put(sp[0], sp[1] - k, c); put(sp[0], sp[1] + k, c);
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
return kiwi_mint_agua_glass_iso;
},
function(){
const electric_bean_roaster_iso = (() => {
  // 卓上の小型電動コーヒー焙煎機　12fps・48コマ（真2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 20, 48], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function blendPx(dst, src, a) {
    const dr = dst & 255, dg = (dst >> 8) & 255, db = (dst >> 16) & 255;
    const sr = src & 255, sg = (src >> 8) & 255, sb = (src >> 16) & 255;
    const ia = 1 - a;
    return (0xff000000 | (Math.round(db * ia + sb * a) << 16) | (Math.round(dg * ia + sg * a) << 8) | Math.round(dr * ia + sr * a)) >>> 0;
  }

  const OUT = hx("#231728"), WHITE = hx("#ffffff"), MIST = hx("#f3ede6"), MISTL = hx("#a599a6");
  const body = ramp("#52586c", 0.56);
  const bodyTop = ramp("#727a92", 0.44);
  const metal = ramp("#96a2ba", 0.46);
  const brass = ramp("#df9038", 0.50);
  const copper = ramp("#c26424", 0.54);
  const knobR = ramp("#f07c2e", 0.42);
  const glowA = flat("#ff9628");
  const glowB = flat("#ffd65c");
  const beanA = ramp("#663214", 0.52);
  const beanB = ramp("#8b4a22", 0.48);
  const beanC = ramp("#421e0c", 0.50);
  const ledOn = flat("#ff622e");
  const ledHi = flat("#ffe17d");
  const glassHi = hx("#eaf8ff"), glassMid = hx("#a6cce8"), glassSh = hx("#6986ad"), glassAmber = hx("#ff9938");

  const OX = 40, OY = 56;
  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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

  // Drum tilted diagonally upward to the right so full side barrel + tumbling beans + exhaust spout shine!
  const drumCenter = [0, 0, 18.0];
  const drumM = mul(Rz(-0.35), Ry(0.95));
  const drumT = [drumCenter[0], drumCenter[1], drumCenter[2]];
  function drumWorld(lx, ly, lz) {
    const m = drumM;
    return [
      drumT[0] + m[0] * lx + m[1] * ly + m[2] * lz,
      drumT[1] + m[3] * lx + m[4] * ly + m[5] * lz,
      drumT[2] + m[6] * lx + m[7] * ly + m[8] * lz
    ];
  }

  // Bake static base chassis, support cradle, copper drum end-caps, exhaust chimney!
  function bake() {
    prims = []; nid = 0; gid = 0; strong = true;
    for (const [fx, fy] of [[-12, -8], [12, -8], [-12, 8], [12, 8]]) {
      S.cyl(fx, fy, 0, 2.0, 2.3, 2.3, body);
    }
    // Sturdy dark-slate chassis housing
    S.box(0, 0, 5.2, 15.8, 11.2, 3.2, body, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) < 10 && Math.abs(y) < 6.0 ? glowA : bodyTop;
      if (ny > 0.5 && x > -9 && x < 5 && z > 3.2 && z < 6.4) {
        return Math.abs(x + 2) < 4.5 && z > 4.2 && z < 5.2 ? metal : bodyTop;
      }
      return body;
    });
    // Front control bezel & rotary orange knob
    S.box(10.8, 11.5, 5.2, 3.2, 1.3, 2.1, metal);
    S.rot(Rx(Math.PI / 2), [10.8, 12.6, 5.2]);
    S.cyl(10.8, 12.6, 4.0, 6.2, 2.0, 1.8, knobR);
    S.end();
    // Sturdy cradle brackets seated directly below angled glass drum ends
    S.box(-8.5, 2.2, 11.2, 2.0, 4.4, 3.8, bodyTop);
    S.box(8.8, -2.5, 13.8, 2.0, 4.4, 5.2, metal);

    // Drum end-caps placed around drumCenter via exact local coordinates!
    S.rot(drumM, [0, 0, 0], drumT);
    S.cyl(0, 0, -11.4, -8.2, 7.6, 8.3, copper);
    S.cyl(0, 0, 7.6, 10.6, 8.3, 7.2, brass);
    S.cyl(0, 0, 10.6, 16.0, 2.4, 1.8, metal);
    S.end();

    baseCol.fill(0); baseLin.fill(0); baseDep.fill(-1e9); baseOid.fill(0); baseHard.fill(0);
    flushPrims(baseCol, baseLin, baseDep, baseOid, baseHard);
  }
  bake();

  // Seeded roasted coffee beans neatly INSIDE drum radius (r <= 5.8, z in -6..+6)
  const beans = [];
  for (let i = 0; i < 16; i++) {
    beans.push([
      -5.5 + (i % 5) * 2.75,
      (i * 1.97) % (Math.PI * 2),
      2.4 + (i % 3) * 1.45,
      i % 3 === 0 ? beanA : i % 3 === 1 ? beanB : beanC
    ]);
  }

  // Exact ray-cylinder lookup buffer for the glass drum (baked once at init? yes! Super clean & fast!)
  const glassCol = new Uint32Array(len), glassFlag = new Uint8Array(len);
  const glassAng = new Float32Array(len), glassDep = new Float32Array(len);
  const rGlass = 7.7;
  {
    const m = drumM, dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const A = dx * dx + dy * dy;
    for (let y = 10; y < 58; y++) {
      for (let x = 16; x < 64; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ax = X0 - drumT[0], ay = Y0 - drumT[1], az = -drumT[2];
        const ox = m[0] * ax + m[3] * ay + m[6] * az;
        const oy = m[1] * ax + m[4] * ay + m[7] * az;
        const oz = m[2] * ax + m[5] * ay + m[8] * az;
        const B = ox * dx + oy * dy, C = ox * ox + oy * oy - rGlass * rGlass;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-6) continue;
        const sq = Math.sqrt(D);
        const sBack = (-B - sq) / A, sFront = (-B + sq) / A;
        const zb = oz + sBack * dz, zf = oz + sFront * dz;
        const i = y * size + x;
        if (zb >= -8.2 && zb <= 7.6) {
          glassCol[i] = blendPx(hx("#34242c"), glassAmber, 0.28);
          glassFlag[i] |= 1;
        }
        if (zf >= -8.2 && zf <= 7.6) {
          const fx = ox + sFront * dx, fy = oy + sFront * dy;
          const edge = Math.abs(fy * dx - fx * dy) / (rGlass * Math.sqrt(A));
          glassFlag[i] |= edge > 0.87 ? 4 : 2;
          glassAng[i] = Math.atan2(fy, fx);
          glassDep[i] = X0 + Y0 + 3 * sFront;
        }
      }
    }
  }

  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);

    // 1. Heater glow flicker + LED + rotating paddle + tumbling coffee beans inside drum!
    prims = []; nid = 40; gid = 0; strong = true;
    S.box(0, 0, 8.6, 8.0, 4.0, 0.4, (t % 12) < 6 ? glowB : glowA);
    S.ell(6.8, 12.6, 5.2, 1.0, 0.8, 1.0, (t % 16) < 8 ? ledHi : ledOn);

    S.rot(mul(drumM, Rz(phase * 2)), [0, 0, 0], drumT);
    S.box(0, 3.2, 0, 0.65, 3.4, 7.2, metal);

    S.rot(drumM, [0, 0, 0], drumT);
    for (let i = 0; i < beans.length; i++) {
      const [bz, ba, br, bMat] = beans[i];
      const ang = ba + phase * 2;
      const bx = Math.cos(ang) * br;
      const by = Math.sin(ang) * br * 0.82;
      const bounce = Math.abs(Math.sin(phase * 3 + i * 1.1)) * 0.7;
      S.ell(bx, by + bounce * 0.35, bz, 1.45, 1.05, 1.8, bMat);
    }
    S.end();
    flushPrims(col, lin, dep, oid, hard);

    // 2. Fast precomputed transparent glass drum overlay!
    const spinStripe = (phase * 2) % (Math.PI * 2);
    for (let y = 10; y < 58; y++) {
      for (let x = 16; x < 64; x++) {
        const i = y * size + x;
        const fl = glassFlag[i];
        if (!fl) continue;
        if ((fl & 1) && !col[i]) {
          col[i] = glassCol[i]; lin[i] = OUT; dep[i] = glassDep[i] - 8; oid[i] = 2;
        }
        if ((fl & 6) && glassDep[i] > dep[i] - 0.5) {
          if (fl & 4) {
            col[i] = glassSh; lin[i] = OUT; oid[i] = 90; dep[i] = glassDep[i] + 2;
          } else {
            const rel = ((glassAng[i] - spinStripe) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            if (rel < 0.24 || (rel > Math.PI && rel < Math.PI + 0.18)) {
              col[i] = blendPx(col[i] || glassMid, glassHi, 0.62);
            } else if (col[i]) {
              col[i] = blendPx(col[i], glassAmber, 0.12);
            } else {
              col[i] = glassMid; lin[i] = OUT; oid[i] = 90;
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
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 6)) { c = lin[j]; break; }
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

    // Fragrant steam curling smoothly out of the chimney spout tip!
    const tip = drumWorld(0, 0, 15.8);
    const sp = scr(tip[0], tip[1], tip[2]);
    const mist = [];
    for (let k = 0; k < 14; k++) {
      if ((k - Math.floor(t / 2) + 48) % 10 >= 7) continue;
      const sx = Math.round(sp[0] + Math.sin(k * 0.45 - phase * 2) * 1.9);
      const sy = sp[1] - k - 1;
      if (sy >= 3 && sy < size - 2) {
        mist.push([sx, sy]);
        if (k > 3 && k < 11) mist.push([sx + 1, sy]);
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx2, dy2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + dx2, ny = my + dy2;
        if (nx >= 1 && ny >= 1 && nx < size - 1 && ny < size - 1 && !buf[ny * size + nx]) put(nx, ny, MISTL);
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_bean_roaster_iso;
},
function(){
const clover_meadow_windmill_iso = (() => {
  // 白い雲とシロツメクサの大草原　12fps・48コマ（浮遊アイソメトリック立体ジオラマ島）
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 22, 56], L = [255, 250, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#23182a"), WHITE = hx("#ffffff");
  const grassA = ramp("#59c447", 0.44);
  const grassB = ramp("#79df50", 0.36);
  const grassEdge = ramp("#3fa13e", 0.48);
  const soil = ramp("#8c5c3a", 0.52);
  const soilDark = ramp("#613c2a", 0.56);
  const rock = ramp("#6e6b7a", 0.54);
  const pebble = ramp("#a59ca8", 0.40);
  const pathM = ramp("#e8d39e", 0.34);
  const stoneM = ramp("#b4aba8", 0.48);
  const plaster = ramp("#f5ead4", 0.38);
  const timber = ramp("#8c522e", 0.56);
  const roof = ramp("#d94c38", 0.46);
  const roofCap = ramp("#f56a46", 0.34);
  const doorM = ramp("#5f351e", 0.58);
  const winGlow = flat("#ffe896");
  const sailCloth = ramp("#fff9ea", 0.28);
  const sailWood = ramp("#9a5e32", 0.52);
  const cloudM = ramp("#eff6ff", 0.24);
  const flowerW = hx("#ffffff"), flowerS = hx("#d7e8d8"), flowerP = hx("#f8e0ea");

  const OX = 40, OY = 56;
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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

  // Cutaway floating island terrain + rolling green hill + cozy red-roofed wooden windmill
  const H = 15.2;
  const hubPos = [-1.4, -2.0, 21.8];
  const sailRotAxis = mul(Rz(0.75), Rx(-Math.PI / 2));

  function bake() {
    prims = []; nid = 0; gid = 0; strong = true;

    // Tapered floating bedrock underside
    S.box(0, 0, -4.8, 10.5, 10.5, 2.8, rock, (x, y, z) => ((Math.floor(x * 0.9) + Math.floor(y * 1.1)) % 5 === 0) ? soilDark : rock);
    S.box(0, 0, -8.0, 5.2, 5.2, 1.8, rock);

    // Cutaway diamond soil slab
    S.box(0, 0, 0, H, H, 3.6, soil, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        // Curved warm footpath winding from front-right edge toward windmill door
        const pxCurve = 2.0 + Math.sin(y * 0.22) * 2.5;
        if (y > -2 && Math.abs(x - pxCurve) < 2.2) return pathM;
        const checker = Math.sin(x * 0.45) * Math.cos(y * 0.45);
        return checker > 0.15 ? grassB : grassA;
      }
      // Side geological strata (grass turf overhang + warm soil + dark clay + embedded stones)
      const turfDip = Math.sin((x + y) * 0.72) * 0.85;
      if (z > 1.3 + turfDip) return grassEdge;
      if (z < -1.8) return rock;
      const stoneHit = Math.sin(x * 1.5 - z * 2.1) * Math.cos(y * 1.3 + z * 1.7);
      if (stoneHit > 0.72) return pebble;
      return z > -0.3 ? soil : soilDark;
    });

    // Rolling grassy meadow hill toward back corner
    S.ell(-4.5, -5.2, 2.2, 10.8, 9.8, 5.8, grassB, (x, y, z) => {
      return Math.sin(x * 0.55) * Math.cos(y * 0.5) > 0.1 ? grassB : grassA;
    });
    // Secondary gentle green mound on left side
    S.ell(-8.5, 4.5, 2.6, 7.2, 6.8, 3.2, grassA);

    // Windmill stone foundation ring
    S.cyl(-5.2, -5.8, 7.0, 10.6, 5.3, 4.9, stoneM, (x, y, z) => Math.sin(Math.atan2(y + 5.8, x + 5.2) * 7 + z) > 0.4 ? pebble : stoneM);

    // Tapered cozy cream-plaster tower with timber cross-ribs
    S.cyl(-5.2, -5.8, 10.4, 23.6, 4.8, 3.4, plaster, (x, y, z) => {
      const ang = Math.atan2(y + 5.8, x + 5.2);
      // Horizontal timber belt
      if (Math.abs(z - 16.5) < 0.7 || Math.abs(z - 10.8) < 0.55) return timber;
      // Arched wooden door facing front-right
      if (z < 14.5 && ang > 0.45 && ang < 1.15) return doorM;
      // Cozy warm glowing dormer opening
      if (z > 17.6 && z < 20.2 && ang > 0.58 && ang < 1.02) return winGlow;
      // Vertical timber framing strips
      if (Math.abs(Math.sin(ang * 2)) < 0.12) return timber;
      return plaster;
    });

    // Cute terracotta-red conical roof + cap finial
    S.cyl(-5.2, -5.8, 23.2, 29.8, 4.6, 0.45, roof, (x, y, z) => Math.sin(z * 1.8) > 0.3 ? roofCap : roof);
    S.ell(-5.2, -5.8, 30.2, 0.9, 0.9, 1.1, timber);

    // Wooden sail hub axle housing sticking forward-right
    S.rot(sailRotAxis, [-3.0, -3.5, 21.8]);
    S.cyl(-3.0, -3.5, 20.8, 24.4, 1.25, 1.1, timber);
    S.end();

    baseCol.fill(0); baseDep.fill(-1e9); baseOid.fill(0); baseHard.fill(0);
    flushPrims(baseCol, baseLin, baseDep, baseOid, baseHard);
  }
  bake();

  // White clover blossom field positions across the meadow
  const clovers = [];
  for (let i = 0; i < 34; i++) {
    const cx = -13 + ((i * 7.3) % 26);
    const cy = -12 + ((i * 11.7) % 24);
    // Keep clear of windmill base and footpath center
    if (Math.hypot(cx + 5.2, cy + 5.8) < 6.4) continue;
    const hillH = Math.max(0, 1 - Math.hypot(cx + 4.5, cy + 5.2) / 10.8);
    const cz = 3.8 + hillH * 3.8 + (Math.hypot(cx + 8.5, cy - 4.5) < 6.2 ? 1.5 : 0);
    clovers.push([cx, cy, cz, i % 5 === 0]);
  }

  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);

    // 1. Dynamic spinning 4 windmill sails + fluffy drifting sky clouds
    prims = []; nid = 30; gid = 0; strong = true;

    // 4 spinning wooden-lattice + cream-linen windmill blades
    S.grp(() => {
      for (let b = 0; b < 4; b++) {
        const ang = phase + b * (Math.PI / 2) + 0.35;
        const sailM = mul(sailRotAxis, Rz(ang));
        S.rot(sailM, hubPos);
        // Wooden main spar arm
        S.box(hubPos[0] + 6.8, hubPos[1], hubPos[2], 6.4, 0.52, 0.45, sailWood);
        // Cream linen lattice sail panel slightly offset on arm
        S.box(hubPos[0] + 8.0, hubPos[1] + 1.55, hubPos[2] + 0.1, 4.8, 1.45, 0.25, sailCloth, (x, y, z) => {
          const lx = x - (hubPos[0] + 8.0);
          const ly = y - (hubPos[1] + 1.55);
          if (Math.abs(lx % 2.4) < 0.32 || Math.abs(ly) > 1.15) return sailWood;
          return sailCloth;
        });
        S.end();
      }
      // Front hub brass cap
      S.ell(hubPos[0] + 0.4, hubPos[1] + 0.4, hubPos[2], 1.2, 1.2, 1.2, timber);
    }, true);

    // Floating fluffy miniature white cloud 1 (upper right-back)
    const c1b = Math.sin(phase) * 1.1;
    const c1x = 8.5 + Math.cos(phase) * 1.2;
    S.grp(() => {
      S.ell(c1x, -11.5, 30.8 + c1b, 4.6, 3.2, 2.8, cloudM);
      S.ell(c1x - 3.6, -10.8, 29.8 + c1b, 3.2, 2.5, 2.2, cloudM);
      S.ell(c1x + 3.8, -11.2, 29.6 + c1b, 3.0, 2.4, 2.0, cloudM);
      S.ell(c1x - 0.6, -11.2, 32.8 + c1b, 2.8, 2.2, 2.2, cloudM);
    }, false);

    // Floating fluffy miniature white cloud 2 (upper left-high, comfy top margin)
    const c2b = Math.sin(phase + 2.4) * 0.85;
    const c2x = -12.2 + Math.sin(phase) * 0.9;
    S.grp(() => {
      S.ell(c2x, -7.0, 32.0 + c2b, 3.6, 2.5, 2.3, cloudM);
      S.ell(c2x - 2.7, -6.6, 31.1 + c2b, 2.5, 1.9, 1.8, cloudM);
      S.ell(c2x + 2.7, -6.8, 31.3 + c2b, 2.4, 1.8, 1.7, cloudM);
    }, false);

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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 6)) {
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

    // 2. Animated white clover blossom wave sweeping from left to right across the meadow!
    for (const [cx, cy, cz, isPink] of clovers) {
      const wave = Math.sin(phase * 2 - (cx - cy) * 0.19);
      const p = scr(cx, cy, cz);
      const swayX = p[0] + (wave > 0.35 ? 1 : 0);
      const swayY = p[1] - (wave > 0.1 ? 1 : 0);
      if (swayX >= 4 && swayY >= 12 && swayX < size - 4 && swayY < size - 6) {
        const baseI = p[1] * size + p[0];
        if (col[baseI] && oid[baseI] < 30) {
          put(swayX, swayY, isPink ? flowerP : flowerW);
          if (wave > 0.05) {
            put(swayX + 1, swayY, flowerW);
            put(swayX, swayY + 1, flowerS);
          } else {
            put(swayX, swayY + 1, flowerS);
          }
        }
      }
    }

    // Soft floating meadow breeze petals / pollen motes drifting left-to-right
    for (let m = 0; m < 3; m++) {
      const u = ((t + m * 16) % N) / N;
      const mx = 14 + Math.round(u * 50);
      const my = 32 + m * 5 + Math.round(Math.sin(u * Math.PI * 4 + m) * 2.2);
      if (!col[my * size + mx] && mx > 6 && mx < size - 6) {
        put(mx, my, WHITE);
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
return clover_meadow_windmill_iso;
},
function(){
const whale_baleen_comb_iso = (() => {
  // 櫛のように並ぶクジラのひげ　12fps・48コマ（真2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [22, 18, 48], L = [245, 248, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#1e1a2e"), WHITE = hx("#ffffff"), WATER = hx("#b6eeff");

  const jawNavy = ramp("#30426e", 0.56);
  const jawTop = ramp("#4a6298", 0.44);
  const gumPink = ramp("#6e4666", 0.54);
  const baleenA = ramp("#f2e4c2", 0.36);
  const baleenB = ramp("#dfd0aa", 0.42);
  const baleenTip = ramp("#c8ae82", 0.46);

  const OX = 40, OY = 42;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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

  // Curved arched upper jaw ridge coordinates
  const plates = [];
  for (let i = 0; i < 15; i++) {
    const u = (i / 14) * 2 - 1; // -1..1
    const angle = u * 1.18;
    const jx = -12 + u * 14.5;
    const jy = 12 - u * 14.5;
    const arcX = Math.sin(angle) * 18.2;
    const arcY = -Math.cos(angle) * 7.8 + 5.0;
    const archZ = 10.5 + (1 - u * u) * 7.2;
    const lenP = 18.5 + (1 - Math.abs(u) * 0.65) * 9.5;
    plates.push([arcX, arcY, archZ, angle, lenP, i]);
  }

  function bake() {
    prims = []; nid = 0; gid = 0; strong = true;
    // Curved dark-navy whale upper jaw arch made of overlapping smooth ellipsoids
    S.grp(() => {
      for (let i = 0; i <= 18; i++) {
        const u = (i / 18) * 2 - 1;
        const angle = u * 1.2;
        const x = Math.sin(angle) * 18.6;
        const y = -Math.cos(angle) * 7.8 + 4.0;
        const z = 12.2 + (1 - u * u) * 7.2;
        const thick = 5.4 + (1 - u * u) * 2.2;
        S.ell(x, y, z, thick, 6.2, thick * 0.92, jawNavy, (px2, py2, pz2) => {
          return pz2 < z - 2.0 ? gumPink : pz2 > z + 2.5 ? jawTop : jawNavy;
        });
      }
    }, true);
    // Subtle dark palate underside recess behind the hanging baleen comb
    S.grp(() => {
      S.ell(0, -1.5, 9.0, 14.5, 4.5, 5.2, gumPink);
    }, false);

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
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);

    // Animate 15 slender curved cream baleen plates swaying smoothly in water current wave
    prims = []; nid = 20; gid = 0; strong = true;
    for (let i = 0; i < plates.length; i++) {
      const [ax, ay, az, ang, lenP] = plates[i];
      const wave = Math.sin(phase * 2 - i * 0.45);
      const swayX = wave * 0.14;
      const swayY = Math.cos(phase * 2 - i * 0.35) * 0.08;
      S.rot(mul(Ry(swayX), Rx(swayY)), [ax, ay, az - 1.5]);
      const pMat = i % 2 === 0 ? baleenA : baleenB;
      // Upper plate root
      S.box(ax, ay, az - 1.5 - lenP * 0.3, 1.05, 3.0, lenP * 0.35, pMat);
      // Lower slender fringed tip sweeping slightly backward with wave
      S.rot(mul(Ry(swayX * 1.9), Rx(swayY * 1.6)), [ax, ay, az - 1.5 - lenP * 0.52]);
      S.box(ax + wave * 0.85, ay + 0.35, az - 1.5 - lenP * 0.72, 0.72, 2.3, lenP * 0.32, baleenTip);
      S.end();
    }
    flushPrims(col, lin, dep, oid, hard);

    // Internal depth-based dark edges so every individual comb plate reads crisply
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.9) {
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

    // Delicate drifting current bubbles/streaks across baleen tips
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 12) % N) / N;
      const sx = 18 + Math.round(u * 44);
      const sy = 44 + k * 4 + Math.round(Math.sin(u * Math.PI * 3 + k) * 2.5);
      if (sx > 6 && sx < size - 6 && sy > 20 && sy < size - 10) {
        put(sx, sy, WATER);
        if (u > 0.25 && u < 0.75) put(sx - 1, sy, WHITE);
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
return whale_baleen_comb_iso;
},
function(){
const brass_hourglass_locket_iso = (() => {
  // 砂が落ちる極小砂時計チャーム　12fps・48コマ（真2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 24, 38], L = [255, 250, 218];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function blendPx(dst, src, a) {
    const dr = dst & 255, dg = (dst >> 8) & 255, db = (dst >> 16) & 255;
    const sr = src & 255, sg = (src >> 8) & 255, sb = (src >> 16) & 255;
    const ia = 1 - a;
    return (0xff000000 | (Math.round(db * ia + sb * a) << 16) | (Math.round(dg * ia + sg * a) << 8) | Math.round(dr * ia + sr * a)) >>> 0;
  }

  const OUT = hx("#281a24"), WHITE = hx("#ffffff");
  const brass = ramp("#e0a63b", 0.54);
  const brassHi = ramp("#f5c85c", 0.44);
  const sandA = ramp("#ffd24c", 0.36);
  const sandB = ramp("#f0a62e", 0.44);
  const sandGlow = flat("#fff09c");
  const glassHi = hx("#eaf8ff"), glassMid = hx("#a8cfe8"), glassSh = hx("#698eb8");

  const OX = 40, OY = 64;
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

  function glassR(z) {
    if (z < 9.5 || z > 44.5) return -1;
    const u = (z - 27) / 17.5;
    return 1.65 + 7.9 * Math.pow(Math.sin(Math.min(1, Math.abs(u)) * Math.PI * 0.5), 1.15);
  }

  // Bake static ornate brass frame AND precompute raymarched twin-bulb glass indices once during init!
  const glassPix = []; // [idx, dvG, mode (0=edgeHi, 1=edgeSh, 2=spec, 3=mid, 4=sh)]
  function bake() {
    prims = []; nid = 0; gid = 0; strong = true;
    S.ell(0, 0, 2.2, 3.0, 3.0, 2.4, brass);
    S.cyl(0, 0, 4.0, 6.2, 11.4, 14.2, brass);
    S.cyl(0, 0, 6.2, 9.6, 14.2, 12.6, brassHi);
    for (const [px2, py2] of [[-10.4, -10.4], [9.2, -9.2], [-9.2, 9.2]]) {
      S.grp(() => {
        S.cyl(px2, py2, 9.2, 44.8, 1.5, 1.5, brass);
        S.ell(px2, py2, 27, 2.35, 2.35, 2.6, brassHi);
        S.ell(px2, py2, 12, 1.9, 1.9, 1.4, brassHi);
        S.ell(px2, py2, 42, 1.9, 1.9, 1.4, brassHi);
      }, true);
    }
    S.cyl(0, 0, 44.4, 47.6, 12.6, 14.2, brassHi);
    S.cyl(0, 0, 47.6, 49.8, 14.2, 11.2, brass);
    S.cyl(0, 0, 49.8, 52.8, 4.6, 3.0, brassHi);
    S.rot(Rz(0.75), [0, 0, 55.2]);
    S.ell(0, 0, 55.2, 3.4, 1.5, 3.8, brassHi, (x, y, z) => Math.hypot(x, z - 55.2) < 1.8 ? null : brassHi);
    S.end();

    baseCol.fill(0); baseLin.fill(0); baseDep.fill(-1e9); baseOid.fill(0); baseHard.fill(0);
    flushPrims(baseCol, baseLin, baseDep, baseOid, baseHard);

    // Precompute glass bulb raymarch table
    for (let y = 10; y < 68; y++) {
      for (let x = 22; x < 58; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let hitZ = -1, hitR = 0, hx2 = 0, hy2 = 0;
        for (let s = 45; s >= 9; s -= 0.45) {
          const gr = glassR(s);
          if (gr < 0) continue;
          const px2 = X0 + s, py2 = Y0 + s;
          if (px2 * px2 + py2 * py2 <= gr * gr) {
            hitZ = s; hitR = gr; hx2 = px2; hy2 = py2;
            break;
          }
        }
        if (hitZ < 0) continue;
        const dvG = X0 + Y0 + 3 * hitZ;
        const i = y * size + x;
        if (baseDep[i] > dvG + 0.4 && baseOid[i] !== 0) continue;
        const u = (hx2 - hy2) / (hitR * 1.414);
        const mode = Math.abs(u) > 0.84 ? (u < 0 ? 0 : 1) : (u > -0.62 && u < -0.44) ? 2 : (u < 0.2 ? 3 : 4);
        glassPix.push([i, dvG, mode]);
      }
    }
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
    const drainWave = Math.sin(phase) * 0.9;
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);

    // Dynamic golden sand upper draining cone & lower growing pile inside bulb!
    prims = []; nid = 50; gid = 0; strong = true;
    S.cyl(0, 0, 27.6, 36.6 - drainWave, 1.45, 7.6, sandA, (x, y, z) => z > 35.0 - drainWave ? sandGlow : sandB);
    S.cyl(0, 0, 9.8, 22.8 + drainWave, 8.8, 1.6, sandB, (x, y, z) => z > 20.6 + drainWave ? sandGlow : (z < 12 ? sandB : sandA));
    flushPrims(col, lin, dep, oid, hard);

    // Blazing-fast precomputed twin-bulb glass overlay!
    for (let k = 0; k < glassPix.length; k++) {
      const [i, dvG, mode] = glassPix[k];
      if (mode === 0) {
        col[i] = glassHi; lin[i] = OUT; dep[i] = dvG; oid[i] = 80;
      } else if (mode === 1) {
        col[i] = glassSh; lin[i] = OUT; dep[i] = dvG; oid[i] = 80;
      } else if (mode === 2) {
        col[i] = blendPx(col[i] || glassMid, WHITE, 0.58);
        if (!lin[i]) lin[i] = OUT;
        if (dep[i] < dvG) { dep[i] = dvG; oid[i] = 80; }
      } else if (!col[i]) {
        col[i] = mode === 3 ? glassMid : glassSh; lin[i] = OUT; dep[i] = dvG; oid[i] = 80;
      } else {
        col[i] = blendPx(col[i], glassHi, 0.14);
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

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }

    // Continuous sparkling falling golden sand stream through neck!
    for (let k = 0; k < 8; k++) {
      const drop = ((t + k * 2) % 8) / 8;
      const p = scr(0, 0, 27.6 - drop * 6.8);
      put(p[0], p[1], k % 2 === 0 ? sandGlow[0] : sandA[3]);
    }

    // Twinkling brass rim sparkles
    const sp1 = t % 24;
    if (sp1 < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][sp1];
      const p = scr(-10, 6, 46.5);
      put(p[0], p[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? hx("#ffe66d") : WHITE;
        put(p[0] - k, p[1], c); put(p[0] + k, p[1], c); put(p[0], p[1] - k, c); put(p[0], p[1] + k, c);
      }
    }
    const sp2 = (t + 24) % 48;
    if (sp2 < 7) {
      const r = [0, 1, 2, 1, 0, 0, 0][sp2];
      const p = scr(9, -2, 8);
      put(p[0], p[1], WHITE);
      for (let k = 1; k <= r; k++) {
        put(p[0] - k, p[1], WHITE); put(p[0] + k, p[1], WHITE); put(p[0], p[1] - k, WHITE); put(p[0], p[1] + k, WHITE);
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
return brass_hourglass_locket_iso;
},
function(){
const corduroy_pinafore_dress_iso = (() => {
  // 前ポケットの茶色ジャンスカ　12fps・48コマ（真2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 22, 34], L = [255, 240, 214];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#26171d");
  const camel = ramp("#b87a44", 0.54);
  const camelRib = ramp("#945a2c", 0.58);
  const camelHi = ramp("#d49658", 0.44);
  const seam = ramp("#72401e", 0.60);
  const innerDark = ramp("#4a291a", 0.50);
  const buttonM = ramp("#4e2a14", 0.55);
  const btnHi = ramp("#8c542e", 0.42);

  const OX = 40, OY = 60;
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

  function corduroyPat(zHem, zWaist) {
    return (x, y, z, nx, ny, nz) => {
      if (nz > 0.7) return innerDark;
      if (z < zHem + 1.4) return seam;
      if (z > zWaist - 1.8) return seam;
      const ang = Math.atan2(y, x);
      const rib = Math.sin(ang * 26);
      // Soft vertical pleated folds
      const pleat = Math.sin(ang * 5);
      if (pleat < -0.65) return seam;
      return rib > 0.15 ? camelHi : camelRib;
    };
  }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.08;
    const bob = Math.sin(phase * 2) * 0.5;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    prims = []; nid = 0; gid = 0; strong = true;
    const baseM = mul(Rz(-0.72 + sway), Rx(0.08));
    S.rot(baseM, [0, 0, 22], [0, 0, bob]);

    // Flared A-line corduroy skirt cone
    S.cyl(0, 0, 0, 23.0, 16.5, 9.6, camel, corduroyPat(0, 23.0));

    // Cinched waistband belt ring
    S.cyl(0, 0, 22.8, 26.8, 9.9, 9.5, camelHi, (x, y, z) => {
      if (z < 23.6 || z > 26.0) return seam;
      return Math.sin(Math.atan2(y, x) * 20) > 0.2 ? camelHi : camel;
    });

    // Hollow dark bodice backing shadow visible inside armholes
    S.cyl(0, 0, 26.5, 36.2, 8.8, 7.6, innerDark);

    // Front square corduroy bib panel facing +Y (which projects toward front-left/bottom-left under Rz(-0.72))
    S.box(0, 7.6, 32.8, 6.2, 1.5, 6.2, camel, (x, y, z) => {
      if (Math.abs(x) > 5.4 || z > 38.2) return seam;
      return Math.sin(x * 3.1) > 0.1 ? camelHi : camelRib;
    });

    // Back square bib panel
    S.box(0, -7.2, 32.5, 5.8, 1.4, 5.8, camelRib);

    // Two cute rounded front patch pockets hugging the flared skirt front!
    for (const sx of [-1, 1]) {
      S.grp(() => {
        S.rot(baseM, [0, 0, 22], [0, 0, bob]);
        S.box(sx * 4.9, 10.6, 15.0, 3.2, 1.35, 3.6, camelHi, (x, y, z) => {
          if (z > 17.4) return seam;
          if (Math.abs(x - sx * 4.9) > 2.5 || z < 12.1) return seam;
          return Math.sin((x - sx * 4.9) * 3.2) > 0.15 ? camelHi : camel;
        });
        // Pocket flap fold
        S.box(sx * 4.9, 11.4, 17.8, 3.3, 0.85, 1.0, camel);
      }, true);
    }
    S.rot(baseM, [0, 0, 22], [0, 0, bob]);

    // Two wooden buttons fastening straps to bib corners
    for (const sx of [-1, 1]) {
      S.ell(sx * 4.5, 9.3, 36.8, 1.55, 0.95, 1.55, buttonM, (x, y, z) => {
        return Math.hypot(x - sx * 4.5, z - 36.8) < 0.7 ? btnHi : buttonM;
      });
    }

    // Two curved shoulder straps arching from front bib over top shoulders down to back bib!
    const strapBounce = Math.sin(phase * 2) * 0.45;
    for (const sx of [-1, 1]) {
      S.grp(() => {
        for (let k = 0; k <= 8; k++) {
          const u = k / 8; // 0 front -> 1 back
          const ang = u * Math.PI;
          const sy = Math.cos(ang) * 7.6;
          const sz = 37.8 + Math.sin(ang) * 7.8 + strapBounce * Math.sin(ang);
          const xPos = sx * (4.5 + Math.sin(ang) * 0.8);
          S.ell(xPos, sy, sz, 1.65, 1.85, 1.15, k % 2 === 0 ? camelHi : camel);
        }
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

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return corduroy_pinafore_dress_iso;
},
function(){
const celtic_harp_lap_iso = (() => {
  // 膝に乗る小ぶりなケルトの竪琴　12fps・36コマ（真2:1アイソメトリック立体）
  const size = 80, N = 36;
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [46, 20, 38], L = [255, 240, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#281622"), WHITE = hx("#ffffff");
  const cherry = ramp("#d98684", 0.54);
  const cherryHi = ramp("#f0aaa4", 0.44);
  const cherryDk = ramp("#9a4c54", 0.58);
  const gold = ramp("#f0be4a", 0.48);
  const strGold = hx("#ffe278"), strSilver = hx("#e8f0ff"), strBright = hx("#ffffff");
  const soundHole = ramp("#4a222c", 0.50);

  const OX = 40, OY = 60;
  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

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

  // Harp oriented cleanly facing front-left/front-right broadside in true 2:1 iso space!
  const harpM = Rz(-0.78);
  function toWorld(lx, ly, lz) {
    const m = harpM;
    return [m[0] * lx + m[1] * ly + m[2] * lz, m[3] * lx + m[4] * ly + m[5] * lz, m[6] * lx + m[7] * ly + m[8] * lz];
  }

  // Compute exact 3D anchor points for the 10 harp strings
  const strings = [];
  for (let i = 0; i < 10; i++) {
    const u = i / 9; // 0 short left -> 1 long right
    const bx = -13.5 + u * 27.0;
    const bz = 2.0 + u * 22.0; // angled soundboard rib
    const tx = -13.5 + u * 27.0;
    const tz = 34.0 - Math.sin(u * Math.PI * 0.9) * 5.6 + u * 12.2; // graceful S-curve harmonic arch
    strings.push([toWorld(bx, 0, bz), toWorld(tx, 0, tz), i]);
  }

  function bake() {
    prims = []; nid = 0; gid = 0; strong = true;
    S.rot(harpM, [0, 0, 0]);

    // Thick curved wooden pedestal base foot under soundbox
    S.box(-12.5, 0, -2.5, 5.6, 5.0, 2.5, cherryDk);

    // Tapered diagonal hollow cherry-wood soundbox rising from bottom-left to top-right
    S.grp(() => {
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        const sx = -14.5 + u * 29.0;
        const sz = 0.0 + u * 24.5;
        const ry = 5.0 - u * 1.4;
        const rz = 3.0 - u * 0.5;
        S.ell(sx, 0, sz, 3.0, ry, rz, cherry, (x, y, z) => {
          if ((k === 4 || k === 8 || k === 12) && y > 2.2) return soundHole;
          return z > sz + 1.0 ? cherryHi : cherry;
        });
      }
    }, true);

    // Golden brass pin strip dots along front rib
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      S.ell(-13.5 + u * 27.0, 2.4, 2.4 + u * 22.0, 0.8, 0.8, 0.8, gold);
    }

    // Sweeping front curved wooden forepillar (left side)
    S.grp(() => {
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        const px2 = -15.5 - Math.sin(u * Math.PI) * 4.2 + u * 1.8;
        const pz = 0.0 + u * 35.5;
        const r = 2.8 - Math.sin(u * Math.PI) * 0.4;
        S.ell(px2, 0, pz, r, r * 0.9, 2.8, k === 16 ? gold : cherryHi);
      }
    }, true);

    // Iconic S-curve harmonic arch neck connecting pillar top to tall soundbox apex!
    S.grp(() => {
      for (let k = 0; k <= 18; k++) {
        const u = k / 18;
        const nx = -14.5 + u * 30.2;
        const nz = 35.5 - Math.sin(u * Math.PI * 0.92) * 5.6 + u * 11.4;
        const r = 2.9 + (u > 0.8 ? 0.5 : 0);
        S.ell(nx, 0, nz, 2.8, 2.6, r, u > 0.88 ? gold : cherryHi);
      }
    }, true);

    // Golden tuning pins along arch
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const nx = -13.5 + u * 27.0;
      const nz = 34.4 - Math.sin(u * Math.PI * 0.9) * 5.6 + u * 12.2;
      S.ell(nx, 2.3, nz, 0.78, 0.78, 0.78, gold);
    }

    // Finial crown atop the right shoulder corner
    S.ell(15.6, 0, 26.2, 3.0, 2.8, 2.8, gold);
    S.end();

    baseCol.fill(0); baseDep.fill(-1e9); baseOid.fill(0); baseHard.fill(0);
    flushPrims(baseCol, baseLin, baseDep, baseOid, baseHard);
  }
  bake();

  function scr(w) {
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);

    // Internal depth-based dark edges
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.2) {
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

    // Draw 10 shimmering gold & silver strings vibrating in a wave from left to right!
    const waveIdx = (t / N) * 10;
    for (let i = 0; i < strings.length; i++) {
      const [a, b] = strings[i];
      const pa = scr(a), pb = scr(b);
      const dist = Math.min(Math.abs(waveIdx - i), 10 - Math.abs(waveIdx - i));
      const active = dist < 1.15;
      const steps = Math.max(Math.abs(pb[0] - pa[0]), Math.abs(pb[1] - pa[1]), 1);
      const baseC = i % 3 === 0 ? strGold : strSilver;
      for (let s = 1; s < steps; s++) {
        const u = s / steps;
        const vib = active ? Math.round(Math.sin(u * Math.PI) * Math.sin(phase * 6 + i) * (1.2 - dist) * 1.4) : 0;
        const x = Math.round(pa[0] + (pb[0] - pa[0]) * u) + vib;
        const y = Math.round(pa[1] + (pb[1] - pa[1]) * u);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) {
          put(x, y, active && u > 0.25 && u < 0.75 ? strBright : baseC);
        }
      }
      // Subtle twinkling musical sparkle on the plucked string midpoint
      if (dist < 0.45) {
        const mx = Math.round((pa[0] + pb[0]) / 2);
        const my = Math.round((pa[1] + pb[1]) / 2);
        put(mx, my, WHITE);
        put(mx - 1, my, strGold); put(mx + 1, my, strGold);
        put(mx, my - 1, strGold); put(mx, my + 1, strGold);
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
return celtic_harp_lap_iso;
},
function(){
const brass_fireplace_screen_iso = (() => {
  // 三つ折りの真鍮メッシュ暖炉衝立　12fps・48コマ（真2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [40, 20, 28], L = [255, 248, 204];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#22141a");
  const brass = ramp("#e0a83a", 0.54);
  const brassHi = ramp("#f6ca5c", 0.44);
  const meshDk = flat("#2c1e22");
  const emberDk = flat("#8f2c10");
  const emberMid = flat("#e6621a");
  const emberHi = flat("#ffb636");
  const emberCore = flat("#ffe882");

  const OX = 40, OY = 56;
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

  function makeMeshPat(panelW, panelH, isCenter, phase) {
    return (x, y, z) => {
      // Fine brass frame borders & cross mullions
      const edgeX = Math.abs(x) > panelW - 1.5;
      const edgeZ = z < 4.5 || z > panelH - 1.6;
      if (edgeX || edgeZ) return brassHi;
      if (Math.abs(z - panelH * 0.36) < 0.7 || Math.abs(z - panelH * 0.72) < 0.7) return brass;
      // Alternating crisp fine wire mesh holes revealing warm flickering hearth glow behind!
      const gx = Math.abs(Math.floor(x * 1.15)) % 2;
      const gz = Math.abs(Math.floor(z * 1.15)) % 2;
      if (gx === 0 && gz === 0) return meshDk;
      const flicker = Math.sin(phase * 2 + x * 0.25) * 2.5 + Math.cos(phase * 3 - z * 0.18) * 1.8;
      const glowCenterZ = 10.5 + flicker;
      const dist = Math.hypot(x * (isCenter ? 0.65 : 1.05), (z - glowCenterZ) * 0.85);
      if (dist < (isCenter ? 5.2 : 2.6)) return emberCore;
      if (dist < (isCenter ? 9.5 : 5.8)) return emberHi;
      if (dist < (isCenter ? 14.2 : 9.8)) return emberMid;
      if (dist < (isCenter ? 18.8 : 13.5)) return emberDk;
      return meshDk;
    };
  }

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    prims = []; nid = 0; gid = 0; strong = true;
    // Rotate whole assembly slightly so all 3 panels show lush 3D isometric angle!
    const rootM = Rz(-0.78);

    // Center tall arched panel
    S.grp(() => {
      S.rot(rootM, [0, 0, 0]);
      S.box(0, 0, 16.0, 10.4, 1.0, 13.8, brass, makeMeshPat(10.4, 29.6, true, phase));
      S.ell(0, 0, 29.6, 7.6, 1.1, 3.3, brassHi);
      S.ell(0, 0, 33.8, 2.0, 2.0, 2.0, brassHi);
      S.box(-8.0, 0, 1.3, 2.0, 3.0, 1.3, brass);
      S.box(8.0, 0, 1.3, 2.0, 3.0, 1.3, brass);
    }, true);

    // Left angled wing panel hinged inward toward viewer (+Y)
    S.grp(() => {
      const c1 = Math.cos(-0.78), s1 = Math.sin(-0.78);
      const c2 = Math.cos(-0.78 + 0.85), s2 = Math.sin(-0.78 + 0.85);
      const hx2 = c1 * -10.8, hy2 = s1 * -10.8;
      S.rot([c2, -s2, 0, s2, c2, 0, 0, 0, 1], [0, 0, 0], [hx2 - c2 * 6.8, hy2 - s2 * 6.8, 0]);
      S.box(0, 0, 14.6, 6.6, 0.9, 12.6, brass, makeMeshPat(6.6, 27.2, false, phase + 0.8));
      S.box(-5.0, 0, 1.3, 1.6, 2.7, 1.3, brass);
      S.ell(0, 0, 28.0, 1.3, 1.3, 1.3, brassHi);
      S.end();
    }, true);

    // Right angled wing panel hinged forward toward viewer (+Y)
    S.grp(() => {
      const c1 = Math.cos(-0.78), s1 = Math.sin(-0.78);
      const c2 = Math.cos(-0.78 - 0.85), s2 = Math.sin(-0.78 - 0.85);
      const hx2 = c1 * 10.8, hy2 = s1 * 10.8;
      S.rot([c2, -s2, 0, s2, c2, 0, 0, 0, 1], [0, 0, 0], [hx2 + c2 * 6.8, hy2 + s2 * 6.8, 0]);
      S.box(0, 0, 14.6, 6.6, 0.9, 12.6, brass, makeMeshPat(6.6, 27.2, false, phase - 0.7));
      S.box(5.0, 0, 1.3, 1.6, 2.7, 1.3, brass);
      S.ell(0, 0, 28.0, 1.3, 1.3, 1.3, brassHi);
      S.end();
    }, true);

    S.rot(rootM, [0, 0, 0]);
    for (const sx of [-10.8, 10.8]) {
      for (const hz of [8.5, 22]) {
        S.ell(sx, 0, hz, 1.15, 1.15, 2.0, brassHi);
      }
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

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_fireplace_screen_iso;
},
function(){
const cobbled_courtyard_drain_iso = (() => {
  // 雨水が集まる石畳の中央排水枡　12fps・48コマ（真2:1アイソメトリック立体・石畳ブロック）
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
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [22, 20, 38], L = [230, 242, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1c1b29"), WHITE = hx("#eef8ff"), RAIN = hx("#b6e6ff"), RIPPLE = hx("#dcf6ff");
  const stoneSlab = ramp("#565b6e", 0.56);
  const stoneBase = ramp("#3c3e4e", 0.60);
  const stoneA = ramp("#6f7b94", 0.48);
  const stoneB = ramp("#576278", 0.52);
  const stoneC = ramp("#8394b0", 0.42);
  const mortar = ramp("#2e3242", 0.56);
  const iron = ramp("#2e3340", 0.55);
  const ironHi = ramp("#566178", 0.44);
  const sumpWater = flat("#1e2d48");

  const OX = 40, OY = 40;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  // Thick cutaway isometric stone courtyard tile slab (a=b=15.8 -> span ~63px + outline = 65px)
  const H = 15.8;
  function bake() {
    prims = []; nid = 0; gid = 0; strong = true;

    // Lower dark damp foundation rock layer
    S.box(0, 0, -9.2, H - 0.8, H - 0.8, 3.0, stoneBase);

    // Main thick isometric stone block with radial wet cobblestone pattern on top & recessed central cavity!
    S.box(0, 0, -2.2, H, H, 5.2, stoneSlab, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const ax = Math.abs(x), ay = Math.abs(y);
        // Recessed central square sump drain hole
        if (ax < 4.7 && ay < 4.7) return sumpWater;
        // Stone collar framing the drain grate
        if (ax < 6.0 && ay < 6.0) return ironHi;
        // Radial concentric cobblestone layout
        const rad = Math.hypot(x, y);
        const ring = Math.floor((rad - 5.8) / 3.4);
        const segCount = Math.max(8, 8 + ring * 6);
        const ang = (Math.atan2(y, x) + Math.PI * 2 + (ring % 2) * 0.25) % (Math.PI * 2);
        const seg = (ang / (Math.PI * 2)) * segCount;
        const fR = ((rad - 5.8) / 3.4) - Math.floor((rad - 5.8) / 3.4);
        const fS = seg - Math.floor(seg);
        if (fR < 0.16 || fS < 0.15) return mortar;
        // Slight glossy variation stone by stone
        const h = Math.sin(ring * 13.7 + Math.floor(seg) * 7.3);
        return h > 0.42 ? stoneC : h > -0.32 ? stoneA : stoneB;
      }
      // Side cutaway stratified masonry lines
      if (z > 1.2) return stoneA;
      const seamX = Math.abs(x % 6.2) < 0.45;
      const seamY = Math.abs(y % 6.2) < 0.45;
      if (Math.abs(z + 2.2) < 0.45 || (z > -2.2 && seamX && nx !== 0) || (z > -2.2 && seamY && ny !== 0)) return mortar;
      return stoneSlab;
    });

    // Recessed cast-iron square frame & crossing grate bars directly over sump hole
    S.grp(() => {
      for (const p of [-3.2, -1.6, 0, 1.6, 3.2]) {
        S.box(p, 0, 2.75, 0.42, 4.7, 0.42, ironHi);
      }
      S.box(0, -1.8, 2.6, 4.7, 0.42, 0.35, iron);
      S.box(0, 1.8, 2.6, 4.7, 0.42, 0.35, iron);
    }, true);

    // Subtle raised bevel cobbles on the corners for rich 3D silhouette texture
    const bumps = [[-9, -8], [9, -9], [-11, 2], [11, 1], [-2, -11], [2, 11], [-8, 9], [8, 9]];
    for (let i = 0; i < bumps.length; i++) {
      const [bx, by] = bumps[i];
      S.ell(bx, by, 3.0, 2.1, 1.8, 0.72, i % 3 === 0 ? stoneC : stoneA);
    }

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

  // Deterministic falling rain drop coordinates & splash centers
  const drops = [
    [-8.5, -5.0, 0],
    [6.5, -6.5, 12],
    [-2.5, 7.5, 24],
    [8.2, 6.0, 36],
    [0.0, 0.0, 18]
  ];

  function render(t) {
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);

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

    // Animated falling rain streaks + expanding isometric ripples on wet stone!
    for (let d = 0; d < drops.length; d++) {
      const [dx, dy, off] = drops[d];
      const u = ((t + off) % 24) / 24;
      if (u < 0.48) {
        // Diagonal falling rain streak arriving onto cobblestone
        const fall = 1 - u / 0.48;
        const p1 = scr(dx, dy, 3.3 + fall * 20.0);
        const p2 = scr(dx - 0.35, dy - 0.35, 3.3 + fall * 20.0 + 3.8);
        if (p1[1] >= 4 && p2[1] >= 4 && p1[1] < size - 4) {
          put(p1[0], p1[1], WHITE);
          put(p2[0], p2[1], RAIN);
          put(Math.round((p1[0] + p2[0]) / 2), Math.round((p1[1] + p2[1]) / 2), RAIN);
        }
      } else {
        // Expanding true 2:1 isometric elliptical splash ripple!
        const ru = (u - 0.48) / 0.52;
        const rad = 1.1 + ru * 4.2;
        const c = ru < 0.5 ? WHITE : RIPPLE;
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2;
          const rp = scr(dx + Math.cos(ang) * rad, dy + Math.sin(ang) * rad, 3.4);
          if (rp[0] >= 4 && rp[0] < size - 4 && rp[1] >= 12 && rp[1] < size - 12 && col[rp[1] * size + rp[0]]) {
            put(rp[0], rp[1], c);
          }
        }
      }
    }

    // Subtle rain glints glistening into the central recessed drain
    const gt = t % 16;
    const gRad = 5.4 - (gt / 16) * 4.4;
    if (gRad > 1.2) {
      for (let a = 0; a < 4; a++) {
        const ang = a * (Math.PI / 2) + 0.4 + (t / N) * Math.PI * 2;
        const gp = scr(Math.cos(ang) * gRad, Math.sin(ang) * gRad, 3.3);
        put(gp[0], gp[1], gt < 8 ? WHITE : RAIN);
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
return cobbled_courtyard_drain_iso;
},
function(){
const steam_gear_puff_fx_iso = (() => {
  // 蒸気が噴き出す歯車加速光　12fps・24コマ（真2:1アイソメトリック立体）
  const size = 80, N = 24;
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 24, 48], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#281c30"), WHITE = hx("#ffffff"), SPARK = hx("#ffe86e");
  const gold = ramp("#ebae34", 0.50);
  const goldHi = ramp("#ffda63", 0.38);
  const steamM = ramp("#f0f4ff", 0.32);

  const OX = 40, OY = 46;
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

  // Ring of 6 plump volumetric steam cloud bursts expanding & popping seamlessly
  const puffs = [
    { ang: 0.4,  off: 0 },
    { ang: 1.5,  off: 4 },
    { ang: 2.6,  off: 8 },
    { ang: 3.7,  off: 12 },
    { ang: 4.8,  off: 16 },
    { ang: 5.8,  off: 20 }
  ];

  function render(t) {
    const phase = (t / N) * Math.PI * 2;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    prims = []; nid = 0; gid = 0; strong = true;
    // Tilted 3D golden cogwheel facing directly toward isometric viewer at a juicy 3/4 angle!
    const tiltM = mul(Rz(-Math.PI / 4), mul(Rx(-0.88), Rz(phase * 0.5)));
    S.grp(() => {
      S.rot(tiltM, [0, 0, 5]);
      S.cyl(0, 0, 2.0, 8.0, 10.6, 10.6, gold, (x, y, z) => {
        const d = Math.hypot(x, y);
        if (d < 4.0) return null;
        return d < 6.0 ? goldHi : gold;
      });
      for (let i = 0; i < 8; i++) {
        const a = i * (Math.PI / 4);
        S.rot(mul(tiltM, Rz(a)), [0, 0, 5]);
        S.box(11.6, 0, 5, 2.6, 2.0, 2.8, i % 2 === 0 ? goldHi : gold);
      }
      S.end();
    }, true);

    // Volumetric rounded white steam clouds hugging & bursting outward around spinning gear!
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      const u = ((t + p.off) % N) / N;
      const dist = 9.2 + u * 9.0;
      const rad = Math.sin(u * Math.PI) * 5.2 + 1.5;
      const cx = Math.cos(p.ang) * dist;
      const cy = Math.sin(p.ang) * dist;
      const cz = 5.0 + u * 7.0 + Math.sin(u * Math.PI) * 2.0;
      S.grp(() => {
        S.ell(cx, cy, cz, rad, rad * 0.9, rad * 0.85, steamM);
        if (rad > 3.0) {
          S.ell(cx - rad * 0.45, cy + rad * 0.25, cz + rad * 0.35, rad * 0.65, rad * 0.6, rad * 0.58, steamM);
        }
      }, false);
    }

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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) {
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

    // Crisp kinetic golden acceleration sparkles around gear!
    const spPts = [[24, 16], [58, 22], [20, 56], [62, 52]];
    for (let k = 0; k < spPts.length; k++) {
      const st = (t + k * 6) % 12;
      if (st < 6) {
        const [sx, sy] = spPts[k];
        const r = [0, 1, 2, 1, 0, 0][st];
        put(sx, sy, WHITE);
        for (let m = 1; m <= r; m++) {
          const c = m === r ? SPARK : WHITE;
          put(sx - m, sy, c); put(sx + m, sy, c); put(sx, sy - m, c); put(sx, sy + m, c);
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
return steam_gear_puff_fx_iso;
}
]);
