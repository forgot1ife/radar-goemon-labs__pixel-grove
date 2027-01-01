window.pixelBatch("9121-iso",[
function(){
const drink_mixed_juice_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const gcol = new Uint32Array(len), gdep = new Float32Array(len), galpha = new Float32Array(len), glin = new Uint32Array(len);
  const OX = 40, OY = 66;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function mixU(u1, u2, k) {
    const r1 = u1 & 255, g1 = (u1 >> 8) & 255, b1 = (u1 >> 16) & 255;
    const r2 = u2 & 255, g2 = (u2 >> 8) & 255, b2 = (u2 >> 16) & 255;
    return (0xff000000 | (Math.round(b1 + (b2 - b1) * k) << 16) | (Math.round(g1 + (g2 - g1) * k) << 8) | Math.round(r1 + (r2 - r1) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 22, 58], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#281a2c"), WHITE = hx("#fffdf8"), GLASS_EDGE = hx("#4e6a94");
  const G_HI = hx("#ffffff"), G_LT = hx("#e4f4ff"), G_MD = hx("#b6d4f0"), G_DK = hx("#7c9bc2");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], glassPrims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function push(list, k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    list.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, glass) {
      const dz = Math.max(0.001, z1 - z0);
      push(glass ? glassPrims : prims, 1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, glass) {
      const dz = Math.max(0.001, z1 - z0);
      push(glass ? glassPrims : prims, 3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz, w, zf], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(prims, 2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.75), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff3a0")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c); } }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  const juiceR = ramp("#f6c952", 0.36);
  const juiceTop = ramp("#ffe48c", 0.24);
  const juiceHi = flat("#fff8d4");
  const juiceDeep = ramp("#e8a232", 0.38);
  const glassBase = ramp("#b4cee8", 0.44);
  const glassStem = ramp("#cce2f6", 0.40);
  const cherryR = ramp("#dc2038", 0.56);
  const stemR = ramp("#607428", 0.48);
  const rindR = ramp("#f4781c", 0.42);
  const pithR = ramp("#fff4dc", 0.22);
  const fleshR = ramp("#ffad38", 0.28);
  const segLine = ramp("#ffe29a", 0.16);
  const peachFoam = ramp("#fff2be", 0.18);

  // Compact 5-point goblet profile [z, r] for fast silky raycasting
  const bowl = [
    [16.5, 5.2], [20.5, 11.4], [26.8, 15.1], [34.5, 16.0], [43.5, 14.5]
  ];
  const juiceH = 40.5;

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const waveA = 1.15 * Math.sin(ph * 2);
    const waveB = 0.7 * Math.cos(ph * 2 - 0.8);

    // 1. Thick retro footed base & stem (solid tinted glass)
    S.grp(() => {
      S.cyl(0, 0, 0, 2.2, 12.8, 12.0, glassBase, (x, y, z, i, nz) => {
        if (nz > 0.5) return (x - y < -4) ? flat("#ffffff") : (x * x + y * y > 102 ? glassStem : glassBase);
        return (x - y < -3) ? glassStem : glassBase;
      });
      S.cyl(0, 0, 2.0, 4.4, 10.6, 5.8, glassStem);
      S.cyl(0, 0, 4.2, 7.2, 3.6, 3.3, glassStem);
      S.ell(0, 0, 8.2, 4.5, 4.5, 2.4, glassStem);
      S.cyl(0, 0, 9.5, 15.2, 3.1, 3.8, glassStem);
      S.cyl(0, 0, 14.8, 17.5, 4.0, 6.2, glassBase);
    });

    // 2. Creamy mixed juice body inside the goblet
    S.grp(() => {
      for (let i = 0; i < bowl.length - 1; i++) {
        const [z0, r0] = bowl[i], [z1, r1] = bowl[i + 1];
        if (z0 >= juiceH) break;
        const zt = Math.min(z1, juiceH);
        const f = (zt - z0) / (z1 - z0);
        const rt = r0 + (r1 - r0) * f;
        S.cyl(0, 0, z0, zt, Math.max(1.5, r0 - 1.3), Math.max(1.5, rt - 1.3), juiceR, (x, y, z, hin_, nz) => {
          if (nz > 0.5) {
            const d = Math.hypot(x, y);
            const rip = Math.sin(d * 0.6 - ph * 4) * 0.5;
            if (d > rt - 3.6) return peachFoam;
            if (x - y < -5 + waveA * 1.5 && rip > 0.1) return juiceHi;
            if (d < 4.8 && rip < -0.1) return juiceR;
            return juiceTop;
          }
          const slosh = (x * 0.08 * waveA + y * 0.08 * waveB);
          if (z > juiceH - 1.8 + slosh) return peachFoam;
          if (z < 23.0) return juiceDeep;
          if (((Math.round(x * 2) + Math.round(z * 2) * 3) & 15) === 0 && z > 24) return juiceTop;
          return juiceR;
        });
      }
      // Subtle bobbing meniscus ring around the juice rim
      S.cyl(0, 0, juiceH - 1.2, juiceH + 0.4 + 0.4 * Math.sin(ph * 2), 13.6, 13.5, peachFoam, (x, y, z, hin_, nz) => {
        const ang = Math.atan2(y, x);
        const h = Math.sin(ang * 2 + ph * 2) * 0.5 + 0.5;
        if (nz > 0.5 && x - y < -4 && h > 0.4) return juiceHi;
        return nz > 0.5 ? juiceTop : peachFoam;
      });
    }, true);

    // 3. Clear glass goblet outer envelope (back rim + front translucency + rim lip)
    S.grp(() => {
      for (let i = 0; i < bowl.length - 1; i++) {
        const [z0, r0] = bowl[i], [z1, r1] = bowl[i + 1];
        S.cyl(0, 0, z0, z1, r0, r1, glassStem, null, true);
      }
      S.tube(0, 0, 42.6, 44.3, 14.7, 14.9, 1.8, 42.8, glassStem, null, true);
    });

    // 4. Orange/mikan wedge resting on right-back rim (+x, -y)
    S.rot(mul(Rz(-0.28), Rx(1.02)), [11.8, -4.8, 46.2], [0, 0, 0.3 * Math.sin(ph * 2 + 0.5)]);
    S.grp(() => {
      S.cyl(11.8, -4.8, 44.8, 47.6, 8.6, 8.6, rindR, (x, y, z, hin_, nz) => {
        const dx = x - 11.8, dy = y + 4.8, d = Math.hypot(dx, dy);
        if (nz > 0.5 || nz < -0.5) {
          if (d > 7.1) return rindR;
          if (d > 5.9) return pithR;
          const a = Math.atan2(dy, dx);
          if (d < 1.5 || Math.abs(Math.sin(a * 4)) < 0.14) return segLine;
          return fleshR;
        }
        return rindR;
      });
    }, true);
    S.end();

    // 5. Glossy crimson cherry perched on left-front rim (-x, +y) + graceful green stem
    const cbob = 0.25 * Math.sin(ph * 2 + 1.1);
    const chX = -7.2, chY = 10.2, chZ = 45.2 + cbob;
    S.grp(() => {
      S.ell(chX, chY, chZ, 5.4, 5.1, 4.9, cherryR, (x, y, z) => {
        const dx = x - chX, dy = y - chY, dz = z - chZ;
        if (dz > 2.2 && dx < -0.6 && dy > 0.5) return flat("#ff8ea2");
        return cherryR;
      });
    }, true);
    S.chain([
      [chX - 0.4, chY - 0.4, chZ + 4.0],
      [chX - 0.2, chY - 2.0, chZ + 8.4],
      [chX + 2.4, chY - 3.4, chZ + 12.0],
      [chX + 5.2, chY - 4.0, chZ + 13.2]
    ], 1.2, 0.95, stemR, 1.45);

    // Specular glints and sparkle on cherry
    S.glint([chX - 2.2, chY + 2.5, chZ + 2.6], WHITE);
    S.glint([chX - 1.4, chY + 3.0, chZ + 2.0], hx("#ffd4dc"));
    S.tw(t, 6, [chX - 6.0, chY + 3.0, chZ + 4.5], hx("#fff3a4"));
    S.tw(t, 28, [16.0, -7.0, 51.0], hx("#fff0aa"));
  }

  function render(t) {
    prims = []; glassPrims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    gcol.fill(0); gdep.fill(-1e9); galpha.fill(0); glin.fill(0);

    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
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

    // Glass envelope pass
    for (const p of glassPrims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (gdep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= gdep[i] || dv < dep[i] - 0.6) continue;
        const ndv = Math.abs(hnx + hny + hnz) / 1.732;
        const rim = p.k === 3;
        const uLeft = (hlx - hly) / 15.5;
        const spec = (!rim && hnz < 0.5 && uLeft > -0.68 && uLeft < -0.50 && hlz > 21 && hlz < 41);
        const spec2 = (!rim && hnz < 0.5 && uLeft > 0.56 && uLeft < 0.67 && hlz > 24 && hlz < 39);
        gdep[i] = dv;
        if (rim) {
          gcol[i] = (hlx - hly < 0.5 || hnz > 0.5) ? G_HI : G_LT;
          galpha[i] = col[i] ? 0.78 : 1.0;
          glin[i] = GLASS_EDGE;
        } else if (spec) {
          gcol[i] = G_HI;
          galpha[i] = 0.88;
          glin[i] = G_DK;
        } else if (spec2) {
          gcol[i] = G_LT;
          galpha[i] = 0.66;
          glin[i] = G_DK;
        } else if (ndv < 0.34) {
          gcol[i] = (uLeft < 0) ? G_LT : G_DK;
          galpha[i] = col[i] ? 0.52 : 1.0;
          glin[i] = GLASS_EDGE;
        } else if (!col[i]) {
          gcol[i] = (uLeft < -0.1) ? G_LT : G_MD;
          galpha[i] = 1.0;
          glin[i] = GLASS_EDGE;
        } else {
          gcol[i] = G_LT;
          galpha[i] = hlz > juiceH + 0.5 ? 0.42 : 0.14;
          glin[i] = GLASS_EDGE;
        }
      }
    }

    // Merge opaque & glass into buf
    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
      }
      if (gcol[i]) {
        c = c ? mixU(c, gcol[i], galpha[i]) : gcol[i];
      }
      buf[i] = c;
    }

    // 1px outer silhouette outline
    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }

    for (const q of sparks) {
      const [sx, sy, r, c, dotOnly] = q;
      const put = (px0, py0, cc) => { if (px0 >= 2 && py0 >= 2 && px0 < SIZ - 2 && py0 < SIZ - 2) outBuf[py0 * SIZ + px0] = cc; };
      if (dotOnly) { put(sx, sy, c); continue; }
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_mixed_juice_iso;
},
function(){
const drink_melon_juice_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const gcol = new Uint32Array(len), gdep = new Float32Array(len), galpha = new Float32Array(len);
  const OX = 39, OY = 61;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function mixU(u1, u2, k) {
    const r1 = u1 & 255, g1 = (u1 >> 8) & 255, b1 = (u1 >> 16) & 255;
    const r2 = u2 & 255, g2 = (u2 >> 8) & 255, b2 = (u2 >> 16) & 255;
    return (0xff000000 | (Math.round(b1 + (b2 - b1) * k) << 16) | (Math.round(g1 + (g2 - g1) * k) << 8) | Math.round(r1 + (r2 - r1) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 42, 48], L = [244, 255, 240];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c222e"), WHITE = hx("#fffefb");
  const G_HI = hx("#ffffff"), G_LT = hx("#dcf6ff"), G_MD = hx("#a4d2e8"), G_DK = hx("#6c9ab4");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], glassPrims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function push(list, k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    list.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      push(prims, 0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    prismZ(z0, z1, pts, mat, pat) {
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      push(prims, 0, { pl: polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, glass) {
      const dz = Math.max(0.001, z1 - z0);
      push(glass ? glassPrims : prims, 1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, glass) {
      const dz = Math.max(0.001, z1 - z0);
      push(glass ? glassPrims : prims, 3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz, w, zf], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(prims, 2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#d8fff0")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c); } },
    drop(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c, 1]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  const juiceR = ramp("#1ec872", 0.48);
  const juiceDark = ramp("#0f9054", 0.42);
  const foamR = ramp("#9cf8be", 0.22);
  const foamHi = flat("#eafff2");
  const iceR = ramp("#c6f2ff", 0.30);
  const iceEdge = flat("#ffffff");
  const glassBase = ramp("#9ec8dc", 0.44);
  const glassLip = ramp("#d6f0fb", 0.34);
  const strawG = ramp("#1d8e46", 0.50);
  const strawL = ramp("#60dc78", 0.30);
  const rindDark = ramp("#247a38", 0.46);
  const rindNet = ramp("#c0e898", 0.22);
  const melonFlesh = ramp("#88f27a", 0.26);
  const juiceTop = 34.0;

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph * 2);

    // 1. Thick clear glass base
    S.cyl(0, 0, 0, 4.6, 12.6, 13.0, glassBase, (x, y, z, i, nz) => {
      if (z < 1.8) return glassBase;
      return x - y < -2 ? glassLip : glassBase;
    });

    // 2. Emerald green melon juice inside tapered tumbler
    S.cyl(0, 0, 4.4, juiceTop, 11.4, 13.2, juiceR, (x, y, z, hin_, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x, y);
        if (d > 11.2) return foamR;
        if (Math.sin(d * 0.55 - ph * 4) > 0.5 && x - y < 2) return foamHi;
        return foamR;
      }
      if (z < 13.0) return juiceDark;
      if (z > juiceTop - 2.0 + tilt * 0.5 * (x / 12)) return foamR;
      const d1 = Math.hypot((x - y) - (-2.5), z - (17.0 + 0.6 * tilt));
      const d2 = Math.hypot((x - y) - 5.5, z - 24.5);
      const d3 = Math.hypot((x - y) - (-6.0), z - 26.5);
      if (d1 < 1.25 || d2 < 1.05 || d3 < 0.95) return foamR;
      return juiceR;
    });

    // 3. Three bobbing translucent 3D ice cubes peeking above meniscus
    const ices = [
      [-4.6, 2.2, 33.4, 3.8, 0.35, 0.22, 0.0],
      [2.6, -3.4, 34.0, 3.9, -0.45, -0.18, 2.1],
      [-0.8, -5.2, 32.2, 3.4, 0.82, 0.28, 4.0]
    ];
    for (const [ix, iy, iz, ir, rz, rx, off] of ices) {
      const bob = 0.85 * Math.sin(ph * 2 + off);
      S.rot(mul(Rz(rz + 0.08 * Math.sin(ph * 2 + off)), Rx(rx + 0.07 * Math.cos(ph * 2 + off))), [ix, iy, iz + bob], [0, 0, bob]);
      S.grp(() => {
        S.box(ix, iy, iz, ir, ir, ir * 0.9, iceR, (x, y, z) => {
          const ex = Math.abs(x - ix) > ir - 0.85;
          const ey = Math.abs(y - iy) > ir - 0.85;
          const ez = Math.abs(z - iz) > ir * 0.9 - 0.85;
          return (ex && ey) || (ey && ez) || (ex && ez) ? iceEdge : iceR;
        });
      }, true);
      S.end();
    }

    // 4. Chunky dark-green curved straw dipping into left-back side
    const sx = 0.4 * Math.sin(ph * 2);
    S.chain([
      [-3.5, -2.5, 32.0],
      [-6.2 + sx * 0.3, -4.4, 40.5],
      [-8.5 + sx * 0.6, -6.0, 47.0],
      [-13.0 + sx, -7.8, 48.5]
    ], 2.05, 2.05, (u) => (Math.floor(u * 10) % 2 === 0 ? strawG : strawL), 1.3);

    // 5. Outer clear tumbler glass wall + rim lip
    S.cyl(0, 0, 4.4, 38.8, 12.8, 15.0, glassLip, null, true);
    S.tube(0, 0, 38.2, 40.0, 14.9, 15.2, 1.8, 38.4, glassLip, null, true);

    // 6. Fresh wedge of green melon perched squarely on right rim, facing camera
    const wedge = [[-10.5, 0], [-8.8, -5.2], [-4.5, -9.2], [0, -10.4], [4.5, -9.2], [8.8, -5.2], [10.5, 0]];
    const wz = 40.2;
    S.rot(mul(Rz(-0.55), Rx(-0.98)), [12.4, 1.8, wz], [0, 0, 0.25 * Math.sin(ph * 2 + 1.0)]);
    S.grp(() => {
      S.prismZ(wz - 2.3, wz + 2.3, wedge.map(([u, v]) => [12.4 + u, 2.2 + v]), melonFlesh, (x, y, z, hin_, nz) => {
        const dx = x - 12.4, dy = y - 2.2, d = Math.hypot(dx, dy);
        if (nz > 0.5 || nz < -0.5) {
          if (d > 8.7) return rindDark;
          if (d > 7.1) return rindNet;
          return melonFlesh;
        }
        return d > 8.2 ? rindDark : rindNet;
      });
    }, true);
    S.end();

    // 7. Sparkling condensation droplets + glints
    const d1 = ((t * 0.45) % 16);
    S.drop([7.5, 11.2, 33.0 - d1 * 0.8], WHITE);
    S.drop([10.5, 8.2, 22.0], G_LT);
    S.drop([-6.8, 11.6, 26.5], WHITE);
    S.tw(t, 4, [6.0, 12.6, 28.0], hx("#ffffff"));
    S.tw(t, 20, [14.0, 4.0, 46.0], hx("#d8fff0"));
    S.tw(t, 34, [-12.0, 6.0, 39.0], hx("#e8fff8"));
  }

  function render(t) {
    prims = []; glassPrims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    gcol.fill(0); gdep.fill(-1e9); galpha.fill(0);

    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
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

    for (const p of glassPrims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (gdep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= gdep[i] || dv < dep[i] - 0.6) continue;
        const ndv = Math.abs(hnx + hny + hnz) / 1.732;
        const rim = p.k === 3;
        const uLeft = (hlx - hly) / 14.5;
        const spec = (!rim && hnz < 0.5 && uLeft > -0.70 && uLeft < -0.52 && hlz > 8 && hlz < 38);
        const spec2 = (!rim && hnz < 0.5 && uLeft > 0.54 && uLeft < 0.65 && hlz > 14 && hlz < 36);
        gdep[i] = dv;
        if (rim) {
          gcol[i] = (uLeft < 0.1 || hnz > 0.5) ? G_HI : G_LT;
          galpha[i] = col[i] ? 0.78 : 1.0;
        } else if (spec) {
          gcol[i] = G_HI;
          galpha[i] = 0.85;
        } else if (spec2) {
          gcol[i] = G_LT;
          galpha[i] = 0.64;
        } else if (ndv < 0.34) {
          gcol[i] = uLeft < 0 ? G_LT : G_DK;
          galpha[i] = col[i] ? 0.50 : 1.0;
        } else if (!col[i]) {
          gcol[i] = uLeft < -0.1 ? G_LT : G_MD;
          galpha[i] = 1.0;
        } else {
          gcol[i] = G_LT;
          galpha[i] = hlz > juiceTop + 0.5 ? 0.42 : 0.13;
        }
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      if (gcol[i]) c = c ? mixU(c, gcol[i], galpha[i]) : gcol[i];
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const q of sparks) {
      const [sx, sy, r, c, dotOnly] = q;
      const put = (px0, py0, cc) => { if (px0 >= 2 && py0 >= 2 && px0 < SIZ - 2 && py0 < SIZ - 2) outBuf[py0 * SIZ + px0] = cc; };
      if (dotOnly) { put(sx, sy, c); continue; }
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_melon_juice_iso;
},
function(){
const drink_kiwi_smoothie_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const gcol = new Uint32Array(len), gdep = new Float32Array(len), galpha = new Float32Array(len);
  const OX = 41, OY = 62;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function mixU(u1, u2, k) {
    const r1 = u1 & 255, g1 = (u1 >> 8) & 255, b1 = (u1 >> 16) & 255;
    const r2 = u2 & 255, g2 = (u2 >> 8) & 255, b2 = (u2 >> 16) & 255;
    return (0xff000000 | (Math.round(b1 + (b2 - b1) * k) << 16) | (Math.round(g1 + (g2 - g1) * k) << 8) | Math.round(r1 + (r2 - r1) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [30, 38, 30], L = [248, 255, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#202428"), WHITE = hx("#fffefb");
  const G_HI = hx("#ffffff"), G_LT = hx("#e4f6ff"), G_MD = hx("#b0d0e4"), G_DK = hx("#7898b0");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], glassPrims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function push(list, k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    list.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, glass) {
      const dz = Math.max(0.001, z1 - z0);
      push(glass ? glassPrims : prims, 1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, glass) {
      const dz = Math.max(0.001, z1 - z0);
      push(glass ? glassPrims : prims, 3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz, w, zf], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(prims, 2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fffcc4")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c); } },
    drop(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c, 1]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  const smR = ramp("#7cd634", 0.44);
  const smDark = ramp("#4ea01d", 0.44);
  const smTop = ramp("#b4ee62", 0.26);
  const smSeed = flat("#28201e");
  const glassBase = ramp("#9cb8cc", 0.42);
  const glassLip = ramp("#d8eefc", 0.34);
  const kiwiSkin = ramp("#8b5a34", 0.50);
  const kiwiGreen = ramp("#72cf28", 0.36);
  const kiwiCore = ramp("#eaf8b4", 0.22);
  const strawD = ramp("#245c38", 0.46);
  const strawW = ramp("#f4faee", 0.22);

  // Rounded cafe glass silhouette [z, r] (compact 5-point profile for crisp speed)
  const glassProf = [
    [0.0, 11.4], [4.0, 14.0], [16.5, 16.5], [29.0, 14.9], [35.4, 13.6]
  ];
  const smH = 32.8;

  // Compact crisp kiwi seeds on front-facing side
  const seeds = [
    [-7.5, 12.6, 23.0], [-1.5, 15.0, 17.5], [5.5, 14.2, 24.5],
    [11.2, 10.2, 18.0], [-4.5, 14.4, 12.0], [3.5, 14.8, 11.5],
    [9.8, 11.5, 26.8], [-9.2, 11.8, 15.8], [0.8, 15.2, 26.2],
    [12.8, 8.2, 13.5]
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph * 2);

    // 1. Thick clear cafe glass bottom foot
    S.cyl(0, 0, 0, 4.0, 11.6, 13.9, glassBase);

    // 2. Rounded creamy green kiwi smoothie volume with black seeds
    S.grp(() => {
      for (let i = 1; i < glassProf.length - 1; i++) {
        const [z0, r0] = glassProf[i], [z1, r1] = glassProf[i + 1];
        if (z0 >= smH) break;
        const zt = Math.min(z1, smH);
        const f = (zt - z0) / (z1 - z0);
        const rt = r0 + (r1 - r0) * f;
        S.cyl(0, 0, z0, zt, r0 - 1.2, rt - 1.2, smR, (x, y, z, hin_, nz) => {
          if (nz > 0.5) {
            const d = Math.hypot(x, y);
            const a = Math.atan2(y, x);
            if (d > 2.2 && d < 9.5 && Math.abs(Math.sin(a * 5 + ph * 0.4)) < 0.14 && Math.floor(d) % 3 === 0) return smSeed;
            if (Math.sin(d * 0.7 - ph * 2) > 0.45 && x - y < 0) return flat("#dafaa0");
            return smTop;
          }
          for (let k = 0; k < seeds.length; k++) {
            const s = seeds[k];
            const dx = x - s[0], dy = y - s[1], dz = z - s[2];
            if (dz > -1.0 && dz < 1.0 && dx * dx + dy * dy + dz * dz < 1.15) return smSeed;
          }
          if (z < 11.5) return smDark;
          if (z > smH - 2.0 + sway * 0.35 * (x / 12)) return smTop;
          return smR;
        });
      }
      // Lush domed smoothie top rim
      S.ell(0, 0, smH - 0.6, 12.6, 12.6, 2.2 + 0.3 * sway, smTop, (x, y, z) => {
        const d = Math.hypot(x, y), a = Math.atan2(y, x);
        if (d > 2.8 && d < 9.8 && (Math.abs(Math.sin(a * 4)) < 0.13) && (d > 4.2 && d < 6.0 || d > 7.8 && d < 9.2)) return smSeed;
        if (x - y < -5 && z > smH) return flat("#e4ffb0");
        return smTop;
      });
    }, true);

    // 3. Striped cafe straw subtly rocking in upper-right
    S.chain([
      [2.0, -1.5, 31.0],
      [4.5 + sway * 0.4, -3.5, 40.5],
      [7.2 + sway * 0.9, -5.6, 49.5]
    ], 2.15, 2.15, (u) => ((Math.floor(u * 10) % 2 === 0) ? strawD : strawW), 1.45);

    // 4. Outer clear curved cafe glass shell & lip
    S.grp(() => {
      for (let i = 1; i < glassProf.length - 1; i++) {
        const [z0, r0] = glassProf[i], [z1, r1] = glassProf[i + 1];
        S.cyl(0, 0, z0, z1, r0, r1, glassLip, null, true);
      }
      S.tube(0, 0, 34.4, 36.2, 13.7, 13.9, 1.8, 34.6, glassLip, null, true);
    });

    // 5. Iconic whole round kiwi slice mounted facing camera against upper-left rim
    S.rot(mul(Rz(-0.45), Rx(-1.05)), [-11.5, 4.8, 36.2], [0, 0, 0.25 * Math.sin(ph * 2 + 1.2)]);
    S.grp(() => {
      S.cyl(-11.5, 4.8, 34.6, 37.4, 10.6, 10.6, kiwiSkin, (x, y, z, hin_, nz) => {
        const dx = x + 11.5, dy = y - 4.8, d = Math.hypot(dx, dy);
        if (nz > 0.5 || nz < -0.5) {
          if (d > 9.1) return kiwiSkin;
          if (d < 2.8) return kiwiCore;
          const a = Math.atan2(dy, dx);
          if (d < 5.0 && Math.abs(Math.sin(a * 6)) < 0.25) return kiwiCore;
          if (d >= 4.4 && d <= 5.8 && Math.abs(Math.sin(a * 6 + 0.25)) < 0.24) return smSeed;
          return kiwiGreen;
        }
        return kiwiSkin;
      });
    }, true);
    S.end();

    // 6. Cold glistening droplets & twinkle sparkles
    S.drop([7.2, 12.2, 22.0], WHITE);
    S.drop([11.8, 8.8, 17.5], G_LT);
    S.drop([-1.0, 14.5, 13.5], WHITE);
    S.tw(t, 8, [6.5, 13.0, 26.0], hx("#ffffff"));
    S.tw(t, 26, [-14.0, 11.0, 41.0], hx("#e8ffc8"));
    S.tw(t, 38, [9.0, 11.0, 16.0], hx("#e0f8ff"));
  }

  function render(t) {
    prims = []; glassPrims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    gcol.fill(0); gdep.fill(-1e9); galpha.fill(0);

    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    for (const p of glassPrims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (gdep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= gdep[i] || dv < dep[i] - 0.6) continue;
        const ndv = Math.abs(hnx + hny + hnz) / 1.732;
        const rim = p.k === 3;
        const uLeft = (hlx - hly) / 15.8;
        const spec = (!rim && hnz < 0.5 && uLeft > -0.68 && uLeft < -0.50 && hlz > 10 && hlz < 31);
        const spec2 = (!rim && hnz < 0.5 && uLeft > 0.55 && uLeft < 0.66 && hlz > 12 && hlz < 29);
        gdep[i] = dv;
        if (rim) {
          gcol[i] = (uLeft < 0.1 || hnz > 0.5) ? G_HI : G_LT;
          galpha[i] = col[i] ? 0.78 : 1.0;
        } else if (spec) {
          gcol[i] = G_HI;
          galpha[i] = 0.84;
        } else if (spec2) {
          gcol[i] = G_LT;
          galpha[i] = 0.62;
        } else if (ndv < 0.34) {
          gcol[i] = uLeft < 0 ? G_LT : G_DK;
          galpha[i] = col[i] ? 0.50 : 1.0;
        } else if (!col[i]) {
          gcol[i] = uLeft < -0.1 ? G_LT : G_MD;
          galpha[i] = 1.0;
        } else {
          gcol[i] = G_LT;
          galpha[i] = hlz > smH + 0.4 ? 0.40 : 0.11;
        }
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      if (gcol[i]) c = c ? mixU(c, gcol[i], galpha[i]) : gcol[i];
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const q of sparks) {
      const [sx, sy, r, c, dotOnly] = q;
      const put = (px0, py0, cc) => { if (px0 >= 2 && py0 >= 2 && px0 < SIZ - 2 && py0 < SIZ - 2) outBuf[py0 * SIZ + px0] = cc; };
      if (dotOnly) { put(sx, sy, c); continue; }
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_kiwi_smoothie_iso;
},
function(){
const drink_hot_lemon_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const gcol = new Uint32Array(len), gdep = new Float32Array(len), galpha = new Float32Array(len);
  const OX = 36, OY = 59;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function mixU(u1, u2, k) {
    const r1 = u1 & 255, g1 = (u1 >> 8) & 255, b1 = (u1 >> 16) & 255;
    const r2 = u2 & 255, g2 = (u2 >> 8) & 255, b2 = (u2 >> 16) & 255;
    return (0xff000000 | (Math.round(b1 + (b2 - b1) * k) << 16) | (Math.round(g1 + (g2 - g1) * k) << 8) | Math.round(r1 + (r2 - r1) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [54, 34, 48], L = [255, 252, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#2b1e2e"), WHITE = hx("#fffdf8"), MIST = hx("#f8f9ff"), MISTL = hx("#a4a4c4");
  const G_HI = hx("#ffffff"), G_LT = hx("#e8f4ff"), G_MD = hx("#b8d2e8"), G_DK = hx("#809cb8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], glassPrims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function push(list, k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    list.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat, glass) {
      const dz = Math.max(0.001, z1 - z0);
      push(glass ? glassPrims : prims, 1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, glass) {
      const dz = Math.max(0.001, z1 - z0);
      push(glass ? glassPrims : prims, 3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz, w, zf], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(prims, 2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 14 >= 9) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.42 - f * Math.PI / 12 + seed) * 1.7);
        const y = s[1] - k;
        if (y >= 5 && x >= 4 && x < SIZ - 4) {
          mist.push([x, y]);
          mist.push([x + 1, y]);
        }
      }
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c]); }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  const honeyR = ramp("#f4c236", 0.42);
  const honeyDeep = ramp("#d68e1a", 0.40);
  const honeyTop = ramp("#ffe878", 0.22);
  const lemonRind = ramp("#f4ca18", 0.42);
  const lemonPith = ramp("#fffbe8", 0.16);
  const lemonFlesh = ramp("#f5c224", 0.34);
  const glassBase = ramp("#b4c8dc", 0.40);
  const glassHandle = ramp("#d0e4f6", 0.36);
  const teaH = 26.8;

  function lemonWheel(cx, cy, cz, r, th, rz, rx) {
    S.rot(mul(Rz(rz), Rx(rx)), [cx, cy, cz], [0, 0, 0]);
    S.grp(() => {
      S.cyl(cx, cy, cz - th, cz + th, r, r, lemonRind, (x, y, z, hin_, nz) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (nz > 0.5 || nz < -0.5) {
          if (d > r - 1.4) return lemonRind;
          if (d > r - 2.6) return lemonPith;
          const a = Math.atan2(dy, dx);
          if (d < 1.2 || Math.abs(Math.sin(a * 4)) < 0.16) return lemonPith;
          return lemonFlesh;
        }
        return lemonRind;
      });
    }, true);
    S.end();
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = 0.75 * Math.sin(ph * 2);

    // 1. Thick curved glass handle on the right-front (+x, -y side)
    S.chain([
      [14.2, -3.6, 25.4],
      [21.2, -6.2, 24.4],
      [23.5, -7.2, 17.5],
      [21.2, -6.2, 9.8],
      [13.8, -3.4, 7.6]
    ], 2.55, 2.55, glassHandle, 1.0);

    // 2. Thick glass mug base
    S.cyl(0, 0, 0, 4.2, 13.8, 14.8, glassBase);

    // 3. Golden honey-lemon tea inside glass mug
    S.cyl(0, 0, 3.8, teaH, 13.0, 14.2, honeyR, (x, y, z, hin_, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x, y);
        if (d > 12.6) return flat("#fff7be");
        return honeyTop;
      }
      // Subtle visible submerged lemon wheel glow on the front wall
      const u = (x - y) * 0.7, v = z - 12.5;
      if (u * u + v * v < 52 && hlx + hly > 8) {
        const d = Math.hypot(u, v);
        if (d > 5.8) return lemonPith;
        if (d > 4.6) return lemonFlesh;
        if (Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.2) return lemonPith;
        return lemonFlesh;
      }
      if (z < 9.5) return honeyDeep;
      if (z > teaH - 1.6 + 0.4 * Math.sin(ph * 2)) return honeyTop;
      return honeyR;
    });

    // 4. Floating lemon wheel gently bobbing on top of the hot honey-lemon
    lemonWheel(-1.6, 1.2, teaH + 0.7 + bob, 9.2, 1.05, 0.25 + 0.1 * Math.sin(ph), 0.14 * Math.cos(ph * 2));

    // 5. Outer heat-resistant clear glass mug shell & rim
    S.cyl(0, 0, 3.8, 30.8, 14.8, 16.0, glassHandle, null, true);
    S.tube(0, 0, 30.0, 32.0, 16.0, 16.2, 2.0, 30.2, glassHandle, null, true);

    // 6. Curling delicate steam wisps rising above the mug
    S.steam([-6.0, 2.0, 36.0], 17, t, 0);
    S.steam([1.0, -4.0, 38.0], 19, t, 1);
    S.steam([7.5, -1.0, 35.0], 15, t, 2);

    S.tw(t, 10, [-10.0, 6.0, 29.0], hx("#fff6b0"));
    S.tw(t, 32, [19.0, -6.0, 23.0], hx("#ffffff"));
  }

  function render(t) {
    prims = []; glassPrims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    gcol.fill(0); gdep.fill(-1e9); galpha.fill(0);

    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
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

    for (const p of glassPrims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (gdep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= gdep[i] || dv < dep[i] - 0.6) continue;
        const ndv = Math.abs(hnx + hny + hnz) / 1.732;
        const rim = p.k === 3;
        const uLeft = (hlx - hly) / 15.6;
        const spec = (!rim && hnz < 0.5 && uLeft > -0.68 && uLeft < -0.50 && hlz > 6 && hlz < 28);
        const spec2 = (!rim && hnz < 0.5 && uLeft > 0.55 && uLeft < 0.66 && hlz > 8 && hlz < 26);
        gdep[i] = dv;
        if (rim) {
          gcol[i] = (uLeft < 0.1 || hnz > 0.5) ? G_HI : G_LT;
          galpha[i] = col[i] ? 0.80 : 1.0;
        } else if (spec) {
          gcol[i] = G_HI;
          galpha[i] = 0.84;
        } else if (spec2) {
          gcol[i] = G_LT;
          galpha[i] = 0.62;
        } else if (ndv < 0.34) {
          gcol[i] = uLeft < 0 ? G_LT : G_DK;
          galpha[i] = col[i] ? 0.52 : 1.0;
        } else if (!col[i]) {
          gcol[i] = uLeft < -0.1 ? G_LT : G_MD;
          galpha[i] = 1.0;
        } else {
          gcol[i] = G_LT;
          galpha[i] = hlz > teaH + 0.5 ? 0.42 : 0.12;
        }
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      if (gcol[i]) c = c ? mixU(c, gcol[i], galpha[i]) : gcol[i];
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }

    const put = (px0, py0, cc) => { if (px0 >= 2 && py0 >= 2 && px0 < SIZ - 2 && py0 < SIZ - 2) outBuf[py0 * SIZ + px0] = cc; };
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const tx = mx + dx, ty = my + dy;
        if (tx >= 2 && ty >= 2 && tx < SIZ - 2 && ty < SIZ - 2 && !outBuf[ty * SIZ + tx]) outBuf[ty * SIZ + tx] = MISTL;
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_hot_lemon_iso;
},
function(){
const drink_double_espresso_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [56, 36, 56], L = [255, 252, 236];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#281a28"), WHITE = hx("#fffdf8"), MIST = hx("#f8f5f0"), MISTL = hx("#b0a0b4");

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz, w, zf], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.75, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 14 >= 9) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.40 - f * Math.PI / 12 + seed) * 1.8);
        const y = s[1] - k;
        if (y >= 4 && x >= 4 && x < SIZ - 4) {
          mist.push([x, y]);
          mist.push([x + 1, y]);
        }
      }
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t], c]); }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  const cupW = ramp("#f4f2ee", 0.36);
  const cupGold = ramp("#e8c24e", 0.44);
  const cupRim = ramp("#fffef8", 0.24);
  const espDark = ramp("#3a1912", 0.42);
  const cremaD = ramp("#a85c24", 0.40);
  const cremaM = ramp("#d88e3c", 0.30);
  const cremaL = ramp("#f6c978", 0.20);
  const spoonR = ramp("#c6d0e0", 0.42);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const swirl = ph;

    // 1. Thick white porcelain saucer with subtle gold accent ring
    S.grp(() => {
      S.cyl(0, 0, 0, 2.0, 15.0, 16.4, cupW);
      S.tube(0, 0, 1.4, 4.6, 16.0, 21.8, 3.8, 2.2, cupW, (x, y, z, hin_, nz) => {
        const d = Math.hypot(x, y);
        if (nz > 0.5 && d > 19.6) return cupGold;
        if (nz < 0.5 && z > 3.6) return cupGold;
        if (d < 10.6 && hin_) return ramp("#d6d2d8", 0.36);
        return cupW;
      });
    }, true);

    // 2. Small shiny silver espresso spoon resting along right saucer rim
    S.chain([
      [11.2, 9.6, 3.2],
      [14.2, 5.2, 4.2],
      [17.2, 0.8, 5.2],
      [19.8, -3.2, 6.2]
    ], 1.15, 1.0, spoonR, 0.8);
    S.ell(9.8, 11.4, 3.1, 3.1, 2.3, 0.9, spoonR);

    // 3. Thick-walled white porcelain demitasse cup with gold band
    S.grp(() => {
      S.tube(0, 0, 2.2, 24.4, 9.5, 14.0, 2.0, 21.2, cupW, (x, y, z, hin_, nz) => {
        if (hin_ && nz > 0.5) {
          const d = Math.hypot(x, y);
          const a = Math.atan2(y, x) + swirl * 0.4;
          const wave = Math.sin(a * 3 + d * 0.65);
          if (d < 4.5 + 0.4 * Math.sin(ph)) return espDark;
          if (d < 6.4 + 0.6 * wave) return cremaD;
          if (d > 10.0) return cremaL;
          if (wave > 0.45) return cremaL;
          if (wave < -0.55) return espDark;
          return cremaM;
        }
        if (hin_) return cupW;
        if (nz > 0.5) return cupRim;
        if (z > 21.6 && z < 23.0) return cupGold;
        if (z > 4.2 && z < 5.4) return cupGold;
        return cupW;
      });
    }, true);

    // 4. Crisp D-shaped porcelain demitasse handle on right side (+x, -y)
    S.chain([
      [13.4, -2.5, 20.8],
      [18.2, -3.8, 19.6],
      [19.2, -4.2, 13.8],
      [16.8, -3.5, 8.6],
      [10.8, -2.2, 6.8]
    ], 2.05, 1.95, cupW, 0.85);

    // 5. Delicate rising double-espresso steam ribbons (kept safely inside canvas)
    S.steam([-4.5, 1.0, 26.5], 19, t, 0);
    S.steam([2.0, -3.0, 28.0], 22, t, 1);
    S.steam([7.5, -1.0, 25.5], 14, t, 2);

    S.tw(t, 12, [-8.0, 8.0, 23.0], hx("#ffe898"));
    S.tw(t, 34, [18.0, -2.0, 8.0], hx("#ffffff"));
  }

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }

    const put = (px0, py0, cc) => { if (px0 >= 2 && py0 >= 2 && px0 < SIZ - 2 && py0 < SIZ - 2) outBuf[py0 * SIZ + px0] = cc; };
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const tx = mx + dx, ty = my + dy;
        if (tx >= 2 && ty >= 2 && tx < SIZ - 2 && ty < SIZ - 2 && !outBuf[ty * SIZ + tx]) outBuf[ty * SIZ + tx] = MISTL;
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_double_espresso_iso;
},
function(){
const ani_french_bulldog_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 52], L = [255, 248, 238];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#221728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 5 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (sb < (sa > za ? sa : za)) return false;
      if (sb >= zb) {
        if (zb < (sa > za ? sa : za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  const coatW = ramp("#f8f3ee", 0.34);
  const coatB = ramp("#44425e", 0.56);
  const earPink = ramp("#f29cb0", 0.34);
  const tongueR = ramp("#f46284", 0.38);
  const noseB = ramp("#2c2434", 0.45);
  const eyePal = { K: hx("#1c1424"), W: hx("#fffdf8"), P: hx("#ff9eb2") };

  const eyeR = [
    ".KKK.",
    "KWWKK",
    "KWWKK",
    "KKKKK",
    ".KKK."
  ];
  const blinkR = [
    "K...K",
    ".KKK."
  ];
  const noseR = [
    ".KKK.",
    "KKWKK",
    ".KKK."
  ];
  const cheekR = [
    ".PP.",
    "PPPP"
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph * 2)) * 2.2;
    const pant = Math.sin(ph * 4) * 0.5 + 0.5;
    const twitch = (t >= 10 && t <= 15) ? Math.sin((t - 10) / 5 * Math.PI) * 0.36 :
                   (t >= 30 && t <= 34) ? Math.sin((t - 30) / 4 * Math.PI) * 0.28 : 0;

    // 1. Compact muscular seated torso (white chest, dark pied saddle on back)
    S.grp(() => {
      S.ell(0, -1.5, 11.5 + hop * 0.4, 11.2, 12.2, 10.6, coatW, (x, y, z) => {
        if (y < -4.5 && z > 8.5) return coatB;
        if (x > 5.0 && y < 1.0 && z > 10.0) return coatB;
        return coatW;
      });
      // Stubby little black-pied tail at back
      S.ell(0, -13.0, 9.2 + hop * 0.4, 2.8, 3.0, 2.8, coatB);
    }, true);

    // 2. Plump rounded haunches & sturdy white paws facing +y (front-left)
    S.grp(() => {
      S.ell(-9.2, -3.5, 7.2 + hop * 0.3, 4.8, 6.2, 5.2, coatW, (x, y, z) => (y < -4.5 && z > 7.5 ? coatB : coatW));
      S.ell(9.2, -3.5, 7.2 + hop * 0.3, 4.8, 6.2, 5.2, coatW, (x, y, z) => (x > 8.5 && z > 7.0 ? coatB : coatW));
      S.ell(-9.5, 3.8, 2.6 + hop * 0.2, 3.4, 4.2, 2.6, coatW);
      S.ell(9.5, 3.8, 2.6 + hop * 0.2, 3.4, 4.2, 2.6, coatW);
    }, true);
    S.grp(() => {
      S.cyl(-5.0, 7.2, 1.5 + hop * 0.4, 11.2 + hop * 0.4, 3.4, 3.8, coatW);
      S.ell(-5.0, 8.2, 2.2 + hop * 0.4, 3.6, 4.2, 2.4, coatW);
      S.cyl(5.0, 7.2, 1.5 + hop * 0.4, 11.2 + hop * 0.4, 3.4, 3.8, coatW);
      S.ell(5.0, 8.2, 2.2 + hop * 0.4, 3.6, 4.2, 2.4, coatW);
    }, true);

    // 3. Big square-round Frenchie head + pied patches + flat muzzle + bat ears
    const hz = 25.0 + hop;
    const headTilt = 0.08 * Math.sin(ph * 2);
    S.rot(mul(Ry(headTilt), Rx(-0.06 * hop)), [0, 3.0, 18.0], [0, 0, hop]);

    S.grp(() => {
      // Main boxy-plush head
      S.ell(0, 3.2, 25.0, 11.8, 10.6, 10.4, coatW, (x, y, z) => {
        // Pied eye masks: crisp dark charcoal patches framing left/right eyes & crown
        if (x < -2.6 && z > 20.5 && y > -4.0) return coatB;
        if (x > 2.6 && z > 20.5 && y > -4.0) return coatB;
        if (y < -2.0 && z > 26.5) return coatB;
        return coatW;
      });
      // Soft flat squished muzzle
      S.ell(0, 12.0, 21.8, 6.2, 4.2, 4.4, coatW, (x, y, z) => (z > 24.4 && Math.abs(x) < 3.0 ? noseB : coatW));
    }, true);

    // Panting pink tongue peeking out happily
    S.ell(0, 13.6, 17.8 - pant * 0.9, 2.5, 2.2, 2.6 + pant * 0.8, tongueR);

    // Left big bat ear (twitches!)
    S.rot(mul(Ry(-0.18 - twitch), Rx(0.08)), [-8.8, 2.2, 31.8], [0, 0, hop]);
    S.grp(() => {
      S.ell(-9.8, 1.8, 38.0, 4.6, 2.4, 7.6, coatB, (x, y, z) => {
        if (y > 2.2 && z > 33.5 && z < 43.0 && Math.abs(x + 9.8) < 2.8) return earPink;
        return coatB;
      });
    }, true);

    // Right big bat ear
    S.rot(mul(Ry(0.18 + headTilt * 0.5), Rx(0.08)), [8.8, 2.2, 31.8], [0, 0, hop]);
    S.grp(() => {
      S.ell(9.8, 1.8, 38.0, 4.6, 2.4, 7.6, coatB, (x, y, z) => {
        if (y > 2.2 && z > 33.5 && z < 43.0 && Math.abs(x - 9.8) < 2.8) return earPink;
        return coatB;
      });
    }, true);

    // Facial features anchored cleanly to head transform
    S.rot(mul(Ry(headTilt), Rx(-0.06 * hop)), [0, 3.0, 18.0], [0, 0, hop]);
    const blink = (t === 22 || t === 23);
    S.stamp([-4.6, 12.6, 26.2], blink ? blinkR : eyeR, eyePal, 8);
    S.stamp([4.8, 12.6, 26.2], blink ? blinkR : eyeR, eyePal, 8);
    S.stamp([0, 15.6, 23.0], noseR, eyePal, 8);
    S.stamp([-8.5, 11.4, 22.0], cheekR, eyePal, 7);
    S.stamp([8.5, 11.4, 22.0], cheekR, eyePal, 7);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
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

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.8)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_french_bulldog_iso;
},
function(){
const ani_pomeranian_fluff_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 59, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [74, 42, 42], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#322026");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const cream = ramp("#f6e4c4", 0.44);
  const creamHi = ramp("#fff6e4", 0.30);
  const peach = ramp("#ecc292", 0.42);
  const earIn = ramp("#f2a69c", 0.32);
  const pawR = ramp("#dfbc98", 0.42);
  const facePal = { K: hx("#241822"), W: hx("#fffef8"), P: hx("#ff9aa6"), R: hx("#e8607a") };

  const eyeR = [
    ".KKK.",
    "KWKKK",
    "KKKKK",
    ".KKK."
  ];
  const noseR = [
    ".KKK.",
    "KKKKK",
    ".K.K.",
    "..R.."
  ];
  const blushR = ["PPP", "PPP"];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = 0.85 * Math.sin(ph * 2);
    const puff = 0.6 * Math.sin(ph * 2 - 0.6);
    const wagX = 4.2 * Math.sin(ph * 2);
    const wagY = 2.0 * Math.cos(ph * 2);

    // 1. Tiny stubby paws peeking out underneath the fluffy skirt
    S.grp(() => {
      S.ell(-5.5, 6.2, 2.2, 2.8, 3.4, 2.2, pawR);
      S.ell(5.5, 6.2, 2.2, 2.8, 3.4, 2.2, pawR);
      S.ell(-8.0, -3.0, 2.2, 3.0, 3.6, 2.2, pawR);
      S.ell(8.0, -3.0, 2.2, 3.6, 3.0, 2.2, pawR);
    }, true);

    // 2. Plumed cloud-like curled tail swinging circularly behind back (-y)
    S.rot(mul(Rz(0.28 * Math.sin(ph * 2)), Rx(0.18 * Math.cos(ph * 2))), [0, -10.5, 16.0], [wagX * 0.25, wagY * 0.15, bob * 0.5]);
    S.grp(() => {
      S.ell(-1.5, -13.5, 21.0, 7.6, 7.2, 8.2, creamHi);
      S.ell(-4.0, -15.5, 27.5, 6.4, 6.2, 7.0, creamHi);
      S.ell(2.5, -12.5, 26.0, 5.6, 5.4, 6.2, cream);
      S.ell(-1.0, -13.0, 32.0, 4.8, 4.6, 5.0, creamHi);
    }, true);
    S.end();

    // 3. Round cloud of cream fluffy torso + scalloped mane ruff
    S.grp(() => {
      S.ell(0, -1.0, 12.2 + bob * 0.5, 13.0 + puff, 13.5 + puff, 10.6, cream);
      // Lower skirt puffs
      S.ell(-10.5, 1.5, 9.0 + bob * 0.4, 6.8, 6.6, 5.8, cream);
      S.ell(10.5, 1.5, 9.0 + bob * 0.4, 6.8, 6.6, 5.8, cream);
      S.ell(0, 7.5, 9.0 + bob * 0.4, 8.2, 6.6, 5.6, creamHi);
      S.ell(0, -9.2, 10.6 + bob * 0.4, 8.6, 6.8, 6.2, cream);
      // Plush collar mane puffs around neck
      S.ell(-9.5, 4.5, 18.2 + bob * 0.8, 6.4, 5.8, 5.2, creamHi);
      S.ell(9.5, 4.5, 18.2 + bob * 0.8, 6.4, 5.8, 5.2, creamHi);
      S.ell(0, 9.6, 17.5 + bob * 0.8, 7.8, 5.6, 5.2, creamHi);
      S.ell(0, -6.5, 19.8 + bob * 0.8, 8.4, 6.4, 5.6, peach);
    }, true);

    // 4. Big fluffy pomeranian head + cute small triangular ears
    const tilt = 0.08 * Math.sin(ph * 2 + 0.4);
    S.rot(Ry(tilt), [0, 2.5, 22.0], [0, 0, bob]);
    S.grp(() => {
      S.ell(0, 2.8, 28.0, 11.8, 11.2, 10.5, creamHi, (x, y, z) => (z > 33.0 && y < 3.0 ? peach : creamHi));
      // Cheek fluff tufts
      S.ell(-9.8, 4.5, 25.0, 5.2, 4.8, 4.6, creamHi);
      S.ell(9.8, 4.5, 25.0, 5.2, 4.8, 4.6, creamHi);
      // Soft little pointed triangular ears peeking out top
      S.ell(-6.8, 1.5, 37.8, 3.2, 2.2, 4.5, peach, (x, y, z) => (y > 2.0 && z > 35.5 && z < 40.2 && Math.abs(x + 6.8) < 1.8 ? earIn : peach));
      S.ell(6.8, 1.5, 37.8, 3.2, 2.2, 4.5, peach, (x, y, z) => (y > 2.0 && z > 35.5 && z < 40.2 && Math.abs(x - 6.8) < 1.8 ? earIn : peach));
      // Petite creamy muzzle puff
      S.ell(0, 12.2, 25.2, 4.8, 3.6, 3.5, creamHi);
    }, true);

    const blink = (t === 18 || t === 19);
    if (!blink) {
      S.stamp([-4.6, 13.0, 29.0], eyeR, facePal, 8);
      S.stamp([4.6, 13.0, 29.0], eyeR, facePal, 8);
    } else {
      const b = ["KKK"];
      S.stamp([-4.6, 13.0, 29.0], b, facePal, 8);
      S.stamp([4.6, 13.0, 29.0], b, facePal, 8);
    }
    S.stamp([0, 15.2, 25.8], noseR, facePal, 8);
    S.stamp([-7.8, 12.0, 25.8], blushR, facePal, 7);
    S.stamp([7.8, 12.0, 25.8], blushR, facePal, 7);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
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

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_pomeranian_fluff_iso;
},
function(){
const ani_akita_dog_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 60, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [62, 26, 36], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#281720");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.2, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (sb < (sa > za ? sa : za)) return false;
      if (sb >= zb) {
        if (zb < (sa > za ? sa : za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  const redFur = ramp("#dc742c", 0.48);
  const creamW = ramp("#fff6e8", 0.34);
  const earIn = ramp("#d8a692", 0.42);
  const facePal = { K: hx("#22161c"), W: hx("#fffef8"), B: hx("#fff0d8") };
  const eyeR = ["KKK", "KWK", "KKK"];
  const browR = ["BB"];
  const noseR = [".KKK.", "KKKKK", ".KKK."];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = 0.55 * Math.sin(ph);
    const sway = 0.22 * Math.sin(ph * 2);

    // 1. Thick proud doughnut-curled Akita tail sweeping gracefully behind back (-y)
    S.rot(Rz(sway), [0, -11.5, 16.0], [0, 0, 0]);
    S.chain([
      [0, -10.5, 11.0],
      [-2.0, -16.5, 17.0],
      [-4.2, -17.5, 25.5],
      [-2.5, -13.5, 31.8],
      [1.2, -9.5, 28.5]
    ], 4.8, 3.8, (u) => (u > 0.65 ? creamW : redFur), 2.5);
    S.end();

    // 2. Broad sturdy Akita chest & barrel torso (red back, plush white chest ruff)
    S.grp(() => {
      S.ell(0, -1.5, 14.5 + breath * 0.4, 10.6 + breath * 0.3, 12.2, 13.0, redFur, (x, y, z) => {
        if (y > 4.2 && Math.abs(x) < 8.0) return creamW;
        return redFur;
      });
      // Plush white chest bib
      S.ell(0, 7.6, 17.5 + breath * 0.4, 7.8, 5.2, 6.8, creamW);
    }, true);

    // 3. Heavy seated haunches & strong straight front legs
    S.grp(() => {
      S.ell(-9.0, -4.5, 7.8, 4.8, 6.6, 5.6, redFur, (x, y, z) => (z < 4.5 && y > -3.5 ? creamW : redFur));
      S.ell(9.0, -4.5, 7.8, 4.8, 6.6, 5.6, redFur, (x, y, z) => (z < 4.5 && y > -3.5 ? creamW : redFur));
      S.ell(-8.8, 2.2, 2.4, 3.0, 4.2, 2.4, creamW);
      S.ell(8.8, 2.2, 2.4, 3.0, 4.2, 2.4, creamW);
    }, true);
    S.grp(() => {
      S.cyl(-4.6, 6.4, 1.8, 13.5, 3.0, 3.4, redFur, (x, y, z) => (z < 6.0 || y > 7.4 ? creamW : redFur));
      S.ell(-4.6, 7.4, 2.2, 3.3, 4.0, 2.2, creamW);
      S.cyl(4.6, 6.4, 1.8, 13.5, 3.0, 3.4, redFur, (x, y, z) => (z < 6.0 || y > 7.4 ? creamW : redFur));
      S.ell(4.6, 7.4, 2.2, 3.3, 4.0, 2.2, creamW);
    }, true);

    // 4. Dignified Akita head + alert upright triangular ears + white cheek/muzzle markings
    const hbob = 0.45 * Math.sin(ph);
    S.rot(Rx(-0.04 * Math.sin(ph)), [0, 2.2, 24.0], [0, 0, hbob]);
    S.grp(() => {
      S.ell(0, 2.8, 29.2, 10.6, 10.2, 9.6, redFur, (x, y, z) => {
        if (y > 6.8 && z < 28.8) return creamW;
        if (y > 4.2 && z < 24.5) return creamW;
        if (Math.abs(x) > 5.2 && y > 3.5 && z < 27.8) return creamW;
        return redFur;
      });
      // Soft plush white cheeks
      S.ell(-8.4, 4.5, 25.8, 3.8, 4.0, 3.5, creamW);
      S.ell(8.4, 4.5, 25.8, 3.8, 4.0, 3.5, creamW);
      // Prominent sturdy snout
      S.ell(0, 11.4, 26.2, 4.4, 4.8, 3.8, creamW, (x, y, z) => (z > 29.2 && Math.abs(x) < 1.8 && y > 10.5 ? redFur : creamW));
      // Upright alert triangular ears angled slightly forward
      S.cyl(-6.6, 1.5, 36.2, 46.2, 3.8, 1.0, redFur, (x, y, z) => (y > 2.2 && z > 37.5 && z < 43.2 && Math.abs(x + 6.6) < 1.6 ? earIn : redFur));
      S.cyl(6.6, 1.5, 36.2, 46.2, 3.8, 1.0, redFur, (x, y, z) => (y > 2.2 && z > 37.5 && z < 43.2 && Math.abs(x - 6.6) < 1.6 ? earIn : redFur));
    }, true);

    const blink = (t === 15 || t === 16);
    S.stamp([-4.2, 12.2, 30.8], blink ? ["KKK"] : eyeR, facePal, 8);
    S.stamp([4.2, 12.2, 30.8], blink ? ["KKK"] : eyeR, facePal, 8);
    S.stamp([-4.0, 11.6, 33.4], browR, facePal, 8);
    S.stamp([4.0, 11.6, 33.4], browR, facePal, 8);
    S.stamp([0, 15.6, 27.6], noseR, facePal, 8);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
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

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_akita_dog_iso;
},
function(){
const ani_dalmatian_dog_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 59, K = 1.22;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [52, 46, 74], L = [255, 254, 248];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#221a2a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.3, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (sb < (sa > za ? sa : za)) return false;
      if (sb >= zb) {
        if (zb < (sa > za ? sa : za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  const whiteFur = ramp("#fcfbf8", 0.34);
  const spotB = ramp("#2c2638", 0.45);
  const collarR = ramp("#e02c3c", 0.48);
  const tagG = ramp("#f8cf48", 0.38);
  const facePal = { K: hx("#1c1624"), W: hx("#fffef8") };
  const eyeR = ["KK", "KW"];
  const noseR = ["KK", "KK"];

  // Crisp 3D Dalmatian spot spheres in body space
  const spots = [
    [-4.2, 2.0, 21.0, 2.5], [4.5, -5.0, 21.5, 2.8], [-5.2, -7.5, 19.5, 2.6],
    [1.8, 3.0, 15.5, 2.2], [-1.0, -2.5, 22.8, 2.3], [5.8, 4.0, 17.5, 2.1],
    [-6.0, -2.0, 15.8, 2.3], [4.8, -10.5, 16.2, 2.4]
  ];
  function spottedBody(x, y, z) {
    for (let k = 0; k < spots.length; k++) {
      const s = spots[k], dx = x - s[0], dy = y - s[1], dz = z - s[2];
      if (dx * dx + dy * dy + dz * dz < s[3] * s[3]) return spotB;
    }
    return whiteFur;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const stepA = Math.sin(ph * 2);
    const wag = Math.sin(ph * 4);
    const bob = Math.abs(stepA) * 0.9;

    // 1. Sleek standing Dalmatian torso facing +y (down-left)
    S.grp(() => {
      S.ell(0, -1.5, 18.2 + bob, 6.8, 13.5, 6.6, whiteFur, spottedBody);
    }, true);

    // 2. Energetic wagging slender spotted tail curving back up-right (-y)
    S.rot(Rz(wag * 0.35), [0, -14.2, 21.0 + bob], [0, 0, bob * 0.5]);
    S.chain([
      [0, -13.5, 20.5 + bob],
      [0.5, -18.5, 26.5 + bob],
      [0.8, -21.0, 32.5 + bob]
    ], 1.7, 1.0, (u) => ((u > 0.25 && u < 0.42) || (u > 0.72 && u < 0.88) ? spotB : whiteFur), 1.6);
    S.end();

    // 3. Four slender athletic legs with light jaunty stepping
    const lf = Math.max(0, stepA) * 2.4;
    const rf = Math.max(0, -stepA) * 2.4;
    S.grp(() => {
      S.cyl(-4.2, 7.6 + stepA * 1.4, 1.5 + lf, 15.8 + bob, 1.7, 2.2, whiteFur, (x, y, z) => (z < 9.5 && z > 6.5 ? spotB : whiteFur));
      S.ell(-4.2, 8.6 + stepA * 1.4, 1.8 + lf, 2.1, 2.6, 1.6, whiteFur);
      S.cyl(4.2, 7.6 - stepA * 1.4, 1.5 + rf, 15.8 + bob, 1.7, 2.2, whiteFur, (x, y, z) => (z < 11.5 && z > 8.8 ? spotB : whiteFur));
      S.ell(4.2, 8.6 - stepA * 1.4, 1.8 + rf, 2.1, 2.6, 1.6, whiteFur);
      S.cyl(-4.6, -9.2 - stepA * 1.4, 1.5 + rf, 16.5 + bob, 1.8, 2.6, whiteFur, (x, y, z) => (z < 7.0 && z > 4.2 ? spotB : whiteFur));
      S.ell(-4.6, -8.2 - stepA * 1.4, 1.8 + rf, 2.1, 2.6, 1.6, whiteFur);
      S.cyl(4.6, -9.2 + stepA * 1.4, 1.5 + lf, 16.5 + bob, 1.8, 2.6, whiteFur, (x, y, z) => (z > 9.5 && z < 12.8 ? spotB : whiteFur));
      S.ell(4.6, -8.2 + stepA * 1.4, 1.8 + lf, 2.1, 2.6, 1.6, whiteFur);
    }, true);

    // 4. Upright elegant neck + bright RED collar + shiny GOLD tag
    S.cyl(0, 7.6, 20.5 + bob, 31.0 + bob, 4.6, 3.8, whiteFur, (x, y, z) => (x > 1.5 && z > 25.0 && z < 28.0 ? spotB : whiteFur));
    S.grp(() => {
      S.cyl(0, 8.0, 23.6 + bob, 26.2 + bob, 5.0, 4.8, collarR);
      S.ell(0, 12.8, 22.8 + bob, 1.9, 1.3, 2.0, tagG);
    }, true);

    // 5. Sleek Dalmatian head + floppy folded black-spotted ears + elongated muzzle
    const htilt = 0.06 * Math.sin(ph * 2);
    S.rot(mul(Rx(-0.04 * stepA), Ry(htilt)), [0, 8.5, 29.0 + bob], [0, 0, bob * 0.3]);
    S.grp(() => {
      S.ell(0, 9.6, 33.2 + bob, 5.6, 6.4, 5.4, whiteFur, (x, y, z) => {
        if (x < -1.8 && z > 33.5 && y > 8.5) return spotB;
        if (x > 2.2 && y < 9.0 && z > 31.5) return spotB;
        return whiteFur;
      });
      S.ell(0, 16.5, 31.4 + bob, 3.2, 4.8, 2.8, whiteFur);
      // Floppy folded spotted ears hanging gently down
      S.ell(-5.8, 8.8, 30.8 + bob, 2.2, 3.2, 4.8, spotB);
      S.ell(5.8, 8.8, 30.8 + bob, 2.2, 3.2, 4.8, whiteFur, (x, y, z) => (z < 30.5 ? spotB : whiteFur));
    }, true);

    S.stamp([-3.0, 14.8, 34.4 + bob], eyeR, facePal, 8);
    S.stamp([3.0, 14.8, 34.4 + bob], eyeR, facePal, 8);
    S.stamp([0, 20.8, 32.0 + bob], noseR, facePal, 8);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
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

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_dalmatian_dog_iso;
},
function(){
const ani_pug_dog_iso = (() => {
  const SIZ = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZ, SIZ);
  const px = new Uint32Array(img.data.buffer);
  const len = SIZ * SIZ;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 60, K = 1.28;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [58, 34, 42], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251920");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function push(k, o) {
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const dz = Math.max(0.001, z1 - z0);
      push(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / dz], r: Math.hypot(Math.max(r0, r1), dz / 2), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(1.0, Math.min(r0, r1) * 0.68), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (sb < (sa > za ? sa : za)) return false;
      if (sb >= zb) {
        if (zb < (sa > za ? sa : za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  const fawn = ramp("#e6c496", 0.46);
  const fawnDk = ramp("#b88e5e", 0.48);
  const maskB = ramp("#3a2c36", 0.50);
  const earB = ramp("#2e222a", 0.50);
  const tongueP = ramp("#f46888", 0.36);
  const facePal = { K: hx("#1c121a"), W: hx("#fffef8") };
  const eyeR = [
    ".KKK.",
    "KWWKK",
    "KKKKK",
    ".KKK."
  ];
  const noseR = [
    ".KKK.",
    "KKKKK",
    ".KKK."
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pant = Math.sin(ph * 2) * 0.65;
    const tilt = 0.20 * Math.sin(ph);

    // 1. Tight cinnamon-roll curly pug tail over back (-y)
    S.chain([
      [0, -11.5, 13.0],
      [-2.2, -16.0, 17.5],
      [-1.0, -16.8, 22.8],
      [2.2, -14.0, 21.8],
      [1.2, -13.0, 18.2]
    ], 2.7, 1.9, fawn, 1.5);

    // 2. Plump barrel fawn torso with soft neck skin roll wrinkles
    S.grp(() => {
      S.ell(0, -1.5, 12.2 + pant * 0.5, 11.4 + pant * 0.3, 12.4, 10.6, fawn, (x, y, z) => {
        if (Math.abs(z - 16.5) < 0.75 && y > 3.5) return fawnDk;
        if (Math.abs(z - 19.6) < 0.75 && y > 4.2) return fawnDk;
        return fawn;
      });
    }, true);

    // 3. Cute chunky seated haunches & stubby paws
    S.grp(() => {
      S.ell(-9.0, -3.5, 7.2, 4.8, 6.2, 5.2, fawn);
      S.ell(9.0, -3.5, 7.2, 4.8, 6.2, 5.2, fawn);
      S.ell(-9.0, 3.2, 2.2, 3.2, 4.0, 2.2, fawnDk);
      S.ell(9.0, 3.2, 2.2, 3.2, 4.0, 2.2, fawnDk);
    }, true);
    S.grp(() => {
      S.cyl(-5.0, 6.8, 1.4, 11.0, 3.2, 3.8, fawn);
      S.ell(-5.0, 7.8, 2.2, 3.5, 4.2, 2.2, fawnDk);
      S.cyl(5.0, 6.8, 1.4, 11.0, 3.2, 3.8, fawn);
      S.ell(5.0, 7.8, 2.2, 3.5, 4.2, 2.2, fawnDk);
    }, true);

    // 4. Endearing head tilt with dark velvety muzzle mask, brow wrinkles & folded ears
    S.rot(mul(Ry(tilt), Rx(-0.04 * Math.abs(pant))), [0, 3.2, 20.0], [0, 0, pant * 0.65]);
    S.grp(() => {
      S.ell(0, 3.5, 25.4, 11.6, 10.6, 10.0, fawn, (x, y, z) => {
        if (y > 8.2 && z < 26.8 && Math.abs(x) < 7.8) return maskB;
        if (y > 9.0 && Math.abs(x) < 4.5 && z < 30.8 && z > 28.0) return fawnDk;
        if (y > 9.8 && Math.abs(x) < 5.6 && Math.abs(z - 31.8) < 0.7) return fawnDk;
        return fawn;
      });
      // Pushed-in round black pug muzzle
      S.ell(0, 12.6, 22.8, 6.0, 3.8, 4.5, maskB);
      // Tiny floppy velvety dark ears resting alongside temples
      S.ell(-10.8, 5.2, 29.5, 3.2, 3.2, 5.0, earB);
      S.ell(10.8, 5.2, 29.5, 3.2, 3.2, 5.0, earB);
    }, true);

    // Cute tiny panting pink tongue peeking under muzzle
    S.ell(0, 14.0, 18.6 - Math.max(0, pant) * 0.7, 2.2, 1.8, 2.2, tongueP);

    S.stamp([-5.0, 12.8, 26.6], eyeR, facePal, 8);
    S.stamp([5.0, 12.8, 26.6], eyeR, facePal, 8);
    S.stamp([0, 15.8, 23.6], noseR, facePal, 8);
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZ - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZ - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * SIZ + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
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

    const near = [-1, 1, -SIZ, SIZ];
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      let c = col[i];
      if (c) {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
      }
      buf[i] = c;
    }

    const outBuf = new Uint32Array(buf);
    for (let y = 1; y < SIZ - 1; y++) for (let x = 1; x < SIZ - 1; x++) {
      const i = y * SIZ + x;
      if (buf[i]) continue;
      if (buf[i - 1] || buf[i + 1] || buf[i - SIZ] || buf[i + SIZ]) outBuf[i] = OUT;
    }
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < SIZ - 2 && y < SIZ - 2) {
          const idx = y * SIZ + x;
          if (col[idx] && dep[idx] <= sd) outBuf[idx] = pal[ch];
        }
      }
    }
    px.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_pug_dog_iso;
}
]);
