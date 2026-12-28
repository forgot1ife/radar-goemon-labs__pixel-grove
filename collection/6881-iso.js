window.pixelBatch("6881-iso",[
function(){
const wooden_peg_doll_knight_iso = (() => {
  // 小さな木製こけし騎士人形　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 64;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [46, 20, 42], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.26), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#2e1c1a"), SWOOSH_A = hx("#f7e8a6"), SWOOSH_B = hx("#ffffff");
  const wood = ramp("#e0ba86", 0.48);
  const blade = ramp("#c29c6a", 0.50);
  const steel = ramp("#8da0bd", 0.52);
  const red = ramp("#d63f43", 0.52);
  const gold = ramp("#e8b642", 0.46);
  const tunic = ramp("#3d659c", 0.52);
  const belt = ramp("#5c381f", 0.46);
  const cheek = ramp("#f59a8e", 0.25);
  const eye = ramp("#2b1c1c", 0.30);

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let prims = [], dots = [], nid = 0, gid = 0;
  function grp(fn) { const prev = gid; gid = prev || ++nid; fn(); gid = prev; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat, id: gid || ++nid });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], rx, ry, rz, r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid });
  }
  function seg(ax, ay, az, bx, by, bz, r, mat) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1;
    prims.push({
      k: 4, c: [(ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5],
      ax, ay, az, ux: dx / l, uy: dy / l, uz: dz / l, l, rad: r,
      r: l * 0.5 + r + 0.5, mat, id: gid || ++nid
    });
  }
  function polyPrism(pts, z0, z1, mat, pat) {
    // Shield extruded along (1,1,0) camera-facing plane -> use vertical prism rotated by 45 deg
    const pls = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const ll = Math.hypot(ex, ey); ex /= ll; ey /= ll;
      const a = ey, b = -ex;
      pls.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    pls.push([0, 0, 1, z1], [0, 0, -1, -z0]);
    let cx = 0, cy = 0, mr = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    cx /= pts.length; cy /= pts.length;
    for (const p of pts) mr = Math.max(mr, Math.hypot(p[0] - cx, p[1] - cy));
    prims.push({ k: 0, c: [cx, cy, (z0 + z1) * 0.5], pl: pls.flat(), r: Math.hypot(mr, (z1 - z0) * 0.5), mat, pat, id: gid || ++nid });
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, ox, oy) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; const ll = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / ll; hny = P[bi + 1] / ll; hnz = P[bi + 2] / ll;
      return true;
    }
    if (p.k === 1) {
      const ux = ox - p.c[0], uy = oy - p.c[1], kk = p.kk, w0 = p.r0 - kk * p.z0;
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > p.z0 ? sa : p.z0;
      if (sb >= p.z1) {
        if (p.z1 < lo) return false;
        hs = p.z1; hnx = 0; hny = 0; hnz = 1;
        return true;
      }
      if (sb < lo) return false;
      hs = sb;
      const xx = ux + hs, yy = uy + hs, rr = p.r0 + kk * (hs - p.z0), ll = Math.hypot(xx, yy, kk * rr) || 1;
      hnx = xx / ll; hny = yy / ll; hnz = -kk * rr / ll;
      return true;
    }
    if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / p.rx, y = (oy - c[1]) / p.ry, z = -c[2] / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz, ll = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / ll; hny = ny / ll; hnz = nz / ll;
      return true;
    }
    const vx = ox - p.ax, vy = oy - p.ay, vz = -p.az;
    const dDotU = p.ux + p.uy + p.uz;
    const vDotU = vx * p.ux + vy * p.uy + vz * p.uz;
    const dpx = 1 - dDotU * p.ux, dpy = 1 - dDotU * p.uy, dpz = 1 - dDotU * p.uz;
    const vpx = vx - vDotU * p.ux, vpy = vy - vDotU * p.uy, vpz = vz - vDotU * p.uz;
    const A = dpx * dpx + dpy * dpy + dpz * dpz, B = vpx * dpx + vpy * dpy + vpz * dpz, C = vpx * vpx + vpy * vpy + vpz * vpz - p.rad * p.rad;
    let best = -1e9, bn = [0, 0, 1];
    if (A > 1e-8) {
      const D = B * B - A * C;
      if (D >= 0) {
        const s = (-B + Math.sqrt(D)) / A;
        const proj = vDotU + s * dDotU;
        if (proj >= 0 && proj <= p.l && s > best) {
          best = s;
          bn = [(vpx + s * dpx) / p.rad, (vpy + s * dpy) / p.rad, (vpz + s * dpz) / p.rad];
        }
      }
    }
    if (Math.abs(dDotU) > 1e-8) {
      const s0 = -vDotU / dDotU;
      if (s0 > best) {
        const rx0 = vx + s0, ry0 = vy + s0, rz0 = vz + s0;
        if (rx0 * rx0 + ry0 * ry0 + rz0 * rz0 <= p.rad * p.rad) { best = s0; bn = [-p.ux, -p.uy, -p.uz]; }
      }
      const s1 = (p.l - vDotU) / dDotU;
      if (s1 > best) {
        const rx1 = vx + s1 - p.ux * p.l, ry1 = vy + s1 - p.uy * p.l, rz1 = vz + s1 - p.uz * p.l;
        if (rx1 * rx1 + ry1 * ry1 + rz1 * rz1 <= p.rad * p.rad) { best = s1; bn = [p.ux, p.uy, p.uz]; }
      }
    }
    if (best < -1e8) return false;
    hs = best; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
    return true;
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph));
    const lift = hop * 4.2;
    const crouch = (t >= 31 || t <= 3) ? 1.0 : 0.0;
    const bz = lift - crouch;

    // 1. Lathe-turned wooden kokeshi knight body (base wood -> blue tunic -> belt -> chainmail)
    const bodyPat = (x, y, z) => {
      const lz = z - bz;
      const u = (x - y) * 0.7071;
      const front = (x + y) > 0;
      if (lz > 18.2) {
        return steel;
      }
      if (lz >= 11.2 && lz <= 13.8) {
        if (front && Math.abs(u) < 2.2) return gold;
        return belt;
      }
      if (lz >= 4.2) {
        if (front && Math.abs(u) < 1.3 && lz < 11.2) return gold;
        return tunic;
      }
      return wood;
    };
    grp(() => {
      cyl(0, 0, bz, bz + 4.8, 10.6, 11.4, wood, bodyPat);
      cyl(0, 0, bz + 4.6, bz + 15.6, 11.4, 9.6, tunic, bodyPat);
      cyl(0, 0, bz + 15.4, bz + 23.2, 9.6, 8.0, steel, bodyPat);
    });

    // 2. Plump oversized spherical kokeshi head with painted steel helmet dome!
    const hz = bz + 31.2 - crouch * 0.6;
    const headPat = (x, y, z) => {
      const u = (x - y) * 0.7071;
      const dz = z - hz;
      const front = (x + y) > 1.0;
      const helmLine = 0.6 + Math.abs(u) * 0.14;
      if (dz > helmLine) {
        if (front && Math.abs(u) < 0.85 && dz < 3.6) return steel;
        if (front && Math.abs(dz - (helmLine + 0.5)) < 0.5 && Math.abs(Math.abs(u) - 6.6) < 1.0) return gold;
        return steel;
      }
      if (front) {
        if (Math.abs(u) < 0.75 && dz > -0.6 && dz < 1.2) return steel; // noseguard
        if (Math.hypot(Math.abs(u) - 3.6, dz + 2.0) < 1.25) return eye;
        if (Math.hypot(Math.abs(u) - 5.8, dz + 3.8) < 1.8) return cheek;
        if (Math.abs(u) < 1.6 && Math.abs(dz + 5.0 - Math.abs(u) * 0.4) < 0.65) return eye;
      }
      return wood;
    };
    ell(0, 0, hz, 11.2, 11.2, 10.6, wood, headPat);

    // 3. Waving red horsehair crest plume atop helmet
    const pBob = Math.sin(ph - 0.9) * 2.2;
    ell(0, 0, hz + 10.6, 2.8, 2.8, 1.8, gold, null);
    grp(() => {
      seg(0, 0, hz + 11.8, -3.5 - pBob * 0.6, 3.5 + pBob * 0.6, hz + 15.2, 2.5, red);
      seg(-3.5 - pBob * 0.6, 3.5 + pBob * 0.6, hz + 15.2, -6.5 - pBob * 0.9, 6.5 + pBob * 0.9, hz + 11.8, 1.9, red);
    });

    // 4. Red heater shield with bold gold cross facing front-viewer on left side!
    const sx = -10.0, sy = 10.0, sz = bz + 12.2 - (hop > 0.4 ? 1 : 0);
    grp(() => {
      // Counter-clockwise winding so outward normals point toward (+1,+1,0) camera!
      const sPts = [
        [sx - 3.8 + 1.0, sy + 3.8 + 1.0],
        [sx - 3.8 - 1.0, sy + 3.8 - 1.0],
        [sx + 3.4 - 1.0, sy - 3.4 - 1.0],
        [sx + 3.4 + 1.0, sy - 3.4 + 1.0]
      ];
      polyPrism(sPts, sz - 5.2, sz + 5.6, red, (x, y, z) => {
        const u = ((x - sx) - (y - sy)) * 0.7071;
        const v = z - sz;
        if (Math.abs(u) < 1.0 || Math.abs(v) < 1.0) return gold;
        if (Math.abs(u) > 3.7 || v > 4.4 || v < -4.0) return gold;
        return red;
      });
      ell(sx - 0.1, sy + 0.1, sz - 5.4, 3.0, 2.2, 2.6, gold, null);
    });

    // 5. Swinging miniature wooden toy sword on right-front side!
    const swing = -1.0 + Math.sin(ph - 0.5) * 0.92;
    const ax = 9.4, ay = -7.6, az = bz + 13.5;
    const dirR = Math.cos(swing), dirZ = -Math.sin(swing);
    const dx = dirR * 0.7071, dy = -dirR * 0.7071, dz = dirZ;
    grp(() => {
      seg(ax, ay, az, ax + dx * 4.2, ay + dy * 4.2, az + dz * 4.2, 1.65, belt);
      // Crossguard
      seg(ax + dx * 4.0 - 2.6, ay + dy * 4.0 - 2.6, az + dz * 4.0, ax + dx * 4.0 + 2.6, ay + dy * 4.0 + 2.6, az + dz * 4.0, 1.2, gold);
      // Chunky wooden blade
      seg(ax + dx * 4.5, ay + dy * 4.5, az + dz * 4.5, ax + dx * 14.2, ay + dy * 14.2, az + dz * 14.2, 2.0, blade);
    });

    if (t >= 8 && t <= 22) {
      for (let i = 0; i <= 10; i++) {
        const a = Math.max(-1.05, swing - 0.65) + (Math.min(0.65, swing - 0.08) - Math.max(-1.05, swing - 0.65)) * (i / 10);
        const rx = ax + Math.cos(a) * 16.5 * 0.7071, ry = ay - Math.cos(a) * 16.5 * 0.7071, rz = az - Math.sin(a) * 16.5;
        dots.push([Math.round(OX + (rx - ry)), Math.round(OY + (rx + ry) * 0.5 - rz), i > 5 ? SWOOSH_B : SWOOSH_A]);
      }
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const scx = OX + (p.c[0] - p.c[1]), scy = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rxx = p.r * 1.415 + 1.5, ryy = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(scx - rxx)), xb = Math.min(size - 3, Math.ceil(scx + rxx));
      const ya = Math.max(2, Math.floor(scy - ryy)), yb = Math.min(size - 3, Math.ceil(scy + ryy));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const lpx = X0 + hs, lpy = Y0 + hs, lpz = hs;
          const r = p.pat ? p.pat(lpx, lpy, lpz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.8) { c = lin[j]; break; }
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
    for (let k = 0; k < dots.length; k++) put(dots[k][0], dots[k][1], dots[k][2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_peg_doll_knight_iso;
},
function(){
const stained_glass_butterfly_iso = (() => {
  // ステンドグラスの青い蝶オーナメント　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const zBuf = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 42;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const LEAD = hx("#1c202e");
  const BODY = [hx("#282d3d"), hx("#4e566e"), hx("#99a6bd")];
  const BRASS = [hx("#8c6b27"), hx("#e3bd56")];
  const GLASS = [
    hx("#1b46a6"), // deep royal cobalt
    hx("#2775d4"), // cerulean
    hx("#47bcf0"), // bright sky cyan
    hx("#91e6ff"), // luminous aqua
    hx("#e6fbff"), // ice glint
    hx("#5c5cd6")  // subtle violet-blue accent
  ];
  const SPARKS = [hx("#ff9ee3"), hx("#ffe77a"), hx("#8fffc8"), hx("#8ae4ff"), hx("#cdb3ff"), hx("#ffffff")];

  // Rotate whole ornament slightly in 3D iso space so V-wings show dramatic perspective!
  const yaw = -0.22, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const pitch = 0.28, cp = Math.cos(pitch), sp = Math.sin(pitch);

  function plot3(lx, ly, lz, c, id) {
    // Pitch around X (tilt forward toward viewer) then yaw around Z
    const py = ly * cp - lz * sp;
    const pz = ly * sp + lz * cp;
    const wx = lx * cy - py * sy;
    const wy = lx * sy + py * cy;
    const sx = Math.round(OX + (wx - wy));
    const sy0 = Math.round(OY + (wx + wy) * 0.5 - pz);
    if (sx < 3 || sy0 < 3 || sx >= size - 3 || sy0 >= size - 3) return;
    const d = wx + wy + pz;
    const i = sy0 * size + sx;
    if (d >= zBuf[i]) { zBuf[i] = d; oid[i] = id; col[i] = c; }
  }

  function plotScreenLocal(u, depth, v, c, id) {
    // Map butterfly coords (u=right, v=up, depth=towards camera) into iso world axes
    const S = 0.86;
    const lx = (u * 0.7071 + depth * 0.7071) * S;
    const ly = (-u * 0.7071 + depth * 0.7071) * S;
    plot3(lx, ly, v * S, c, id);
  }

  function seg(au, ad, av, bu, bd, bv, r, c, id) {
    const steps = Math.max(2, Math.ceil(Math.hypot(bu - au, bd - ad, bv - av) * 2.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const u = au + (bu - au) * t, d = ad + (bd - ad) * t, v = av + (bv - av) * t;
      for (let du = -r; du <= r; du += 0.6) {
        for (let dv = -r; dv <= r; dv += 0.6) {
          if (du * du + dv * dv <= r * r) plotScreenLocal(u + du, d, v + dv, c, id);
        }
      }
    }
  }

  function drawWing(side, flapAng, glintPos, id) {
    const ca = Math.cos(flapAng), sa = Math.sin(flapAng);
    // Forewing (upper large teardrop facet panel)
    for (let rv = -10; rv <= 17; rv += 0.48) {
      for (let ru = 1.6; ru <= 28.5; ru += 0.48) {
        const nx = (ru - 13.8) / 14.2;
        const ny = (rv - 4.0 - (ru - 10) * 0.25) / 10.6;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const diag1 = ru * 0.52 - rv;
        const diag2 = ru + rv * 1.15;
        const onLead = r2 > 0.85 || Math.abs(diag1 - 4.2) < 0.85 || Math.abs(diag1 - 11.2) < 0.85 || Math.abs(diag2 - 15.0) < 0.85;
        const sDist = Math.abs((ru * 0.7 + rv * 0.5) - glintPos);
        let c;
        if (onLead) c = LEAD;
        else if (sDist < 2.1) c = GLASS[4];
        else if (ru > 19) c = rv > 4 ? GLASS[0] : GLASS[5];
        else if (diag1 < 4.2) c = GLASS[3];
        else if (diag1 < 11.2) c = ru < 12 ? GLASS[2] : GLASS[1];
        else c = GLASS[0];
        if (!onLead && sDist >= 2.1 && sDist < 4.0 && c !== GLASS[4]) c = GLASS[3];
        // V-dihedral hinge around u = 0!
        const hu = side * ru * ca;
        const hd = ru * sa + 1.0;
        for (let th = -0.7; th <= 0.7; th += 0.7) {
          plotScreenLocal(hu, hd + th, rv, th < 0 ? LEAD : c, id);
        }
      }
    }
    // Hindwing (lower scalloped leaded panel)
    for (let rv = -22; rv <= -1; rv += 0.48) {
      for (let ru = 1.6; ru <= 21; ru += 0.48) {
        const nx = (ru - 10.2) / 9.8;
        const ny = (rv + 11.8) / 9.6;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const onLead = r2 > 0.82 || Math.abs(ru - 10.2) < 0.75 || Math.abs(rv + 11.8) < 0.75;
        const sDist = Math.abs((ru * 0.8 - rv * 0.3) - glintPos * 0.9);
        let c;
        if (onLead) c = LEAD;
        else if (sDist < 1.9) c = GLASS[4];
        else if (ru < 10 && rv > -12) c = GLASS[2];
        else if (ru >= 10 && rv > -12) c = GLASS[1];
        else if (ru < 10) c = GLASS[3];
        else c = GLASS[5];
        const hu = side * ru * ca;
        const hd = ru * sa + 0.6;
        for (let th = -0.6; th <= 0.6; th += 0.6) {
          plotScreenLocal(hu, hd + th, rv, th < 0 ? LEAD : c, id);
        }
      }
    }
  }

  function render(t) {
    col.fill(0); zBuf.fill(-1e9); oid.fill(0); buf.fill(0);
    const ph = t / N * Math.PI * 2;
    const flapAng = 0.22 + (Math.sin(ph) * 0.5 + 0.5) * 0.56;
    const glintPos = 3 + (t / N) * 28;

    // 1. Brass hanging loop & ornament wire at top
    for (let s = 0; s <= 20; s++) {
      const a = (s / 20) * Math.PI * 2;
      plotScreenLocal(Math.cos(a) * 3.0, 0, 26.5 + Math.sin(a) * 3.0, Math.sin(a) > 0 ? BRASS[1] : BRASS[0], 1);
      plotScreenLocal(Math.cos(a) * 2.1, 0, 26.5 + Math.sin(a) * 2.1, BRASS[1], 1);
    }
    seg(0, 0, 23.5, 0, 0, 15.0, 0.7, BRASS[1], 1);

    // 2. Left & right 3D angled leaded stained-glass wings
    drawWing(-1, flapAng, glintPos, 2);
    drawWing(1, flapAng, glintPos, 3);

    // 3. Curled iron antennae with brass tips
    seg(-1, 1.5, 13.5, -6.5, 2.5, 22.0, 0.6, LEAD, 4);
    seg(1, 1.5, 13.5, 6.5, 2.5, 22.0, 0.6, LEAD, 4);
    seg(-6.5, 2.5, 22.0, -7.2, 2.5, 21.0, 1.0, BRASS[1], 4);
    seg(6.5, 2.5, 22.0, 7.2, 2.5, 21.0, 1.0, BRASS[1], 4);

    // 4. Segmented bronze-iron butterfly body in 3D center hinge
    for (let v = -14; v <= 13; v += 0.5) {
      let r;
      if (v > 8.5) r = 2.6 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 10.6) / 2.8, 2)));
      else if (v > -2.5) r = 3.0 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 3.0) / 6.2, 2)));
      else r = 2.1 * Math.sqrt(Math.max(0, 1 - Math.pow((v + 8.0) / 6.4, 2)));
      const band = Math.abs(Math.sin(v * 0.85)) < 0.22;
      for (let a = 0; a < Math.PI * 2; a += 0.28) {
        const cu = Math.cos(a) * r, cd = Math.sin(a) * r;
        const c = band ? LEAD : (cu < -0.6 ? BODY[2] : cd < 0 ? BODY[0] : BODY[1]);
        plotScreenLocal(cu, cd + 1.0, v, c, 5);
      }
    }

    // 5. Iridescent rainbow prism motes spilling below fluttering wings
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !col[y * size + x]) buf[y * size + x] = c; };
    buf.set(col);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = LEAD;
      }
    }
    for (let i = 0; i < 6; i++) {
      const mp = (t / N + i * 0.17) % 1;
      const side = (i & 1) ? 1 : -1;
      const sx = Math.round(OX + side * (11 + (i % 3) * 5 + Math.sin(mp * Math.PI * 2 + i) * 2.5));
      const sy0 = Math.round(OY + 7 + mp * 16);
      const sc = SPARKS[(i + Math.floor(t / 12)) % 5];
      if (mp < 0.9) {
        put(sx, sy0, sc);
        if (mp > 0.25 && mp < 0.6) {
          put(sx - 1, sy0, SPARKS[5]); put(sx + 1, sy0, sc);
          put(sx, sy0 - 1, sc); put(sx, sy0 + 1, sc);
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
return stained_glass_butterfly_iso;
},
function(){
const leather_cricket_ball_iso = (() => {
  // 白い縫い目の深紅クリケット球　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 42;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#2e0912");
  const RED = [hx("#3d0914"), hx("#631020"), hx("#91182c"), hx("#bf2638"), hx("#e04a4f"), hx("#ff9a91")];
  const SEAM_DARK = hx("#450c17"), SEAM_LINE = hx("#e8dfd1");
  const STITCH = hx("#fffdf5"), STITCH_SH = hx("#c7b8a3");
  const SPEC = hx("#fff0ee"), MOTION = hx("#ffd4cf");
  const SHAD = hx("#522634");

  const tilt = 0.45, ct = Math.cos(tilt), st = Math.sin(tilt);
  // 2:1 iso view basis projected onto unit sphere!
  // Ray direction d = (1,1,1)/sqrt(3); screen right eX = (1,-1,0)/sqrt(2), screen up eY = (-1,-1,2)/sqrt(6)
  const INV_S2 = 0.70710678, INV_S6 = 0.40824829, INV_S3 = 0.57735027;
  const R = 25.5;

  function render(t) {
    col.fill(0); buf.fill(0);
    const ph = t / N * Math.PI * 2;
    const hop = Math.abs(Math.sin(ph));
    const cz = hop * 5.2;
    const spin = ph * 2.0;
    const cs = Math.cos(spin), ss = Math.sin(spin);

    const cy = Math.round(OY - cz);
    const x0 = Math.max(3, Math.floor(OX - R - 1)), x1 = Math.min(size - 4, Math.ceil(OX + R + 1));
    const y0 = Math.max(3, Math.floor(cy - R - 1)), y1 = Math.min(size - 4, Math.ceil(cy + R + 1));

    // Tiny subtle isometric bounce shadow oval on plane beneath ball when airborne
    if (hop > 0.25) {
      const shR = 14.0 * (1 - hop * 0.28);
      for (let sy = Math.floor(OY + R - 2 - shR * 0.4); sy <= Math.ceil(OY + R + 1 + shR * 0.4); sy++) {
        for (let sx = Math.floor(OX - shR); sx <= Math.ceil(OX + shR); sx++) {
          if (sx < 3 || sy < 3 || sx >= size - 3 || sy >= size - 3) continue;
          const u = (sx - OX) / shR, v = (sy - (OY + R + 1)) / (shR * 0.32);
          if (u * u + v * v <= 1.0 && ((sx + sy) & 1) === 0) col[sy * size + sx] = SHAD;
        }
      }
      if (hop > 0.45) {
        for (let dx = -11; dx <= 11; dx += 3) {
          if (Math.abs(dx) > 3) {
            const yy = Math.round(OY + R + 1 - Math.abs(dx) * 0.14);
            if (yy >= 3 && yy < size - 3) col[yy * size + OX + dx] = MOTION;
          }
        }
      }
    }

    for (let y = y0; y <= y1; y++) {
      const v = -(y - cy) / R;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const u = (x - OX) / R;
        const r2 = u * u + v * v;
        if (r2 > 1.0) continue;
        const w = Math.sqrt(1 - r2);

        // World 3D unit normal on sphere in isometric space
        const wx = u * INV_S2 + v * (-INV_S6) + w * INV_S3;
        const wy = -u * INV_S2 + v * (-INV_S6) + w * INV_S3;
        const wz = v * (2 * INV_S6) + w * INV_S3;

        // Tilt + spin around ball's local equator axis
        const tx = wx * ct - wz * st;
        const ty = wy;
        const tz = wx * st + wz * ct;
        const rx = tx * cs + ty * ss;
        const ry = -tx * ss + ty * cs;
        const rz = tz;

        const dSeam = Math.abs(rx);
        const lon = Math.atan2(rz, ry);

        // Raised seam ridge nudges shading slightly brighter/darker!
        let nBump = 0;
        if (dSeam > 0.03 && dSeam < 0.13) nBump = (rx > 0 ? 0.12 : -0.12);
        const diff = -0.26 * wx + 0.52 * wy + 0.81 * wz + nBump;
        const specSpot = Math.hypot(u + 0.36, v - 0.38);

        let c;
        if (dSeam < 0.030) {
          c = SEAM_DARK;
        } else if (dSeam < 0.135) {
          const outer = Math.abs(dSeam - 0.090) < 0.026;
          const dash = Math.sin(lon * 24) > -0.15;
          if (outer && dash) c = diff > 0.05 ? STITCH : STITCH_SH;
          else if (Math.abs(dSeam - 0.052) < 0.015) c = diff > 0.2 ? SEAM_LINE : STITCH_SH;
          else c = diff > 0.36 ? RED[3] : diff > -0.05 ? RED[2] : RED[1];
        } else {
          const grain = (((Math.round(rx * 18) * 7 + Math.round(ry * 18) * 13 + Math.round(rz * 18) * 5) & 7) === 0);
          if (specSpot < 0.16) c = SPEC;
          else if (specSpot < 0.26) c = RED[5];
          else if (diff > 0.65) c = RED[4];
          else if (diff > 0.32) c = grain ? RED[2] : RED[3];
          else if (diff > 0.02) c = RED[2];
          else if (diff > -0.28) c = w < 0.32 ? RED[0] : RED[1];
          else c = RED[0];
        }
        col[row + x] = c;
      }
    }

    buf.set(col);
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
return leather_cricket_ball_iso;
},
function(){
const brass_pocket_trumpet_iso = (() => {
  // ころんと可愛いミニトランペット　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 45;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [46, 22, 18], L = [255, 250, 220];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#331d0c"), NOTE_OUT = hx("#26223b"), WHITE = hx("#ffffff");
  const brass = ramp("#e8b038", 0.54);
  const brassGlint = ramp("#fff09e", 0.30);
  const bellIn = ramp("#522f0e", 0.45);
  const silver = ramp("#b4c2d4", 0.48);
  const pearl = ramp("#f0f5fc", 0.30);
  const notesCol = [hx("#ff7aa8"), hx("#5cd6ff"), hx("#ffe066")];

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  // Local trumpet coords (u = along trumpet left->right, v = depth toward viewer, w = up)
  const uAxis = [0.7071, -0.7071, 0.0];
  const vAxis = [0.7071, 0.7071, 0.0];
  function toW(u, v, w) {
    return [u * uAxis[0] + v * vAxis[0], u * uAxis[1] + v * vAxis[1], w];
  }

  let prims = [], notes = [], nid = 0, gid = 0;
  function grp(fn) { const prev = gid; gid = prev || ++nid; fn(); gid = prev; }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], z0, z1, r0, kk: (r1 - r0) / (z1 - z0), r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, id: gid || ++nid });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], rx, ry, rz, r: Math.max(rx, ry, rz), mat, id: gid || ++nid });
  }
  function segW(a, b, r, mat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    prims.push({
      k: 4, c: [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5],
      ax: a[0], ay: a[1], az: a[2], ux: dx / l, uy: dy / l, uz: dz / l, l, rad: r,
      r: l * 0.5 + r + 0.5, mat, id: gid || ++nid
    });
  }
  function seg(au, av, aw, bu, bv, bw, r, mat) { segW(toW(au, av, aw), toW(bu, bv, bw), r, mat); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, ox, oy) {
    if (p.k === 1) {
      const ux = ox - p.c[0], uy = oy - p.c[1], kk = p.kk, w0 = p.r0 - kk * p.z0;
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > p.z0 ? sa : p.z0;
      if (sb >= p.z1) {
        if (p.z1 < lo) return false;
        hs = p.z1; hnx = 0; hny = 0; hnz = 1;
        return true;
      }
      if (sb < lo) return false;
      hs = sb;
      const xx = ux + hs, yy = uy + hs, rr = p.r0 + kk * (hs - p.z0), ll = Math.hypot(xx, yy, kk * rr) || 1;
      hnx = xx / ll; hny = yy / ll; hnz = -kk * rr / ll;
      return true;
    }
    if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / p.rx, y = (oy - c[1]) / p.ry, z = -c[2] / p.rz;
      const ex = 1 / p.rx, ey = 1 / p.ry, ez = 1 / p.rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / p.rx, ny = (y + hs * ey) / p.ry, nz = (z + hs * ez) / p.rz, ll = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / ll; hny = ny / ll; hnz = nz / ll;
      return true;
    }
    const vx = ox - p.ax, vy = oy - p.ay, vz = -p.az;
    const dDotU = p.ux + p.uy + p.uz;
    const vDotU = vx * p.ux + vy * p.uy + vz * p.uz;
    const dpx = 1 - dDotU * p.ux, dpy = 1 - dDotU * p.uy, dpz = 1 - dDotU * p.uz;
    const vpx = vx - vDotU * p.ux, vpy = vy - vDotU * p.uy, vpz = vz - vDotU * p.uz;
    const A = dpx * dpx + dpy * dpy + dpz * dpz, B = vpx * dpx + vpy * dpy + vpz * dpz, C = vpx * vpx + vpy * vpy + vpz * vpz - p.rad * p.rad;
    let best = -1e9, bn = [0, 0, 1];
    if (A > 1e-8) {
      const D = B * B - A * C;
      if (D >= 0) {
        const s = (-B + Math.sqrt(D)) / A;
        const proj = vDotU + s * dDotU;
        if (proj >= 0 && proj <= p.l && s > best) {
          best = s;
          bn = [(vpx + s * dpx) / p.rad, (vpy + s * dpy) / p.rad, (vpz + s * dpz) / p.rad];
        }
      }
    }
    if (Math.abs(dDotU) > 1e-8) {
      const s0 = -vDotU / dDotU;
      if (s0 > best) {
        const rx0 = vx + s0, ry0 = vy + s0, rz0 = vz + s0;
        if (rx0 * rx0 + ry0 * ry0 + rz0 * rz0 <= p.rad * p.rad) { best = s0; bn = [-p.ux, -p.uy, -p.uz]; }
      }
      const s1 = (p.l - vDotU) / dDotU;
      if (s1 > best) {
        const rx1 = vx + s1 - p.ux * p.l, ry1 = vy + s1 - p.uy * p.l, rz1 = vz + s1 - p.uz * p.l;
        if (rx1 * rx1 + ry1 * ry1 + rz1 * rz1 <= p.rad * p.rad) { best = s1; bn = [p.ux, p.uy, p.uz]; }
      }
    }
    if (best < -1e8) return false;
    hs = best; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
    return true;
  }

  function render(t) {
    prims = []; notes = []; nid = 0; gid = 0;
    const ph = t / N;
    const sheenU = -22 + ph * 46;

    // 1. Compact coiled pocket-trumpet lower & middle tubing loops behind valves
    grp(() => {
      let prev = null;
      for (let s = 0; s <= 20; s++) {
        const a = (s / 20) * Math.PI * 2;
        const pt = toW(-3.8 + Math.cos(a) * 10.6, -3.2 + Math.sin(a) * 3.4, -6.2 + Math.sin(a) * 4.4);
        if (prev) segW(prev, pt, 2.4, brass);
        prev = pt;
      }
    });
    grp(() => {
      let prev = null;
      for (let s = 0; s <= 18; s++) {
        const a = (s / 18) * Math.PI * 2;
        const pt = toW(-1.6 + Math.cos(a) * 9.6, 2.0 + Math.sin(a) * 2.4, -1.2 + Math.sin(a) * 3.3);
        if (prev) segW(prev, pt, 2.15, brass);
        prev = pt;
      }
    });

    // 2. Left leadpipe & tapered silver mouthpiece
    seg(-21.8, 1.0, 2.2, -8.2, 1.0, 2.2, 1.95, brass);
    seg(-24.0, 1.0, 2.2, -19.0, 1.0, 2.2, 2.8, silver);
    ell(-24.2 * uAxis[0] + vAxis[0], -24.2 * uAxis[1] + vAxis[1], 2.2, 1.4, 1.4, 2.3, bellIn);

    // 3. Flared golden brass bell sweeping right & slightly upward
    grp(() => {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const u0 = i / steps, u1 = (i + 1) / steps;
        const r = 2.6 + Math.pow(u1, 2.15) * 9.0;
        const x0 = -0.8 + u0 * 17.5, x1 = -0.8 + u1 * 17.5;
        const z0 = 2.2 + u0 * 3.8, z1 = 2.2 + u1 * 3.8;
        const m = Math.abs(x0 - sheenU) < 3.5 ? brassGlint : brass;
        seg(x0, 0.2, z0, x1, 0.2, z1, r, m);
      }
      // Hollow dark bell throat disc
      const bPt = toW(16.8, 0.2, 6.0);
      ell(bPt[0], bPt[1], bPt[2], 3.2, 3.2, 8.6, bellIn);
    });

    // 4. Three vertical golden piston valve casings with animated pearl buttons!
    for (let i = 0; i < 3; i++) {
      const vc = toW(-7.8 + i * 5.0, 2.6, 0);
      const pPhase = (t - i * 12 + N) % N;
      const press = pPhase < 10 ? Math.sin((pPhase / 10) * Math.PI) * 3.5 : 0;
      grp(() => {
        cyl(vc[0], vc[1], -10.8, 5.4, 2.25, 2.25, brass);
        cyl(vc[0], vc[1], -11.8, -10.6, 2.55, 2.25, brass);
        cyl(vc[0], vc[1], 5.2, 11.4 - press, 0.95, 0.95, silver);
        ell(vc[0], vc[1], 11.8 - press, 2.35, 2.35, 1.25, pearl);
      });
    }

    // Bottom tiny spit-valve lever
    seg(5.4, 2.2, -9.0, 10.6, 2.2, -11.0, 0.95, brass);

    // 5. Joyful musical eighth notes floating clearly above-right of the bell!
    for (let k = 0; k < 2; k++) {
      const np = (ph + k * 0.5) % 1;
      if (np < 0.86) {
        const nx = Math.round(OX + 11 + np * 7);
        const ny = Math.round(OY - 18 - np * 11 + Math.sin(np * Math.PI * 2 + ph * 6.28) * 1.4);
        notes.push([nx, ny, notesCol[(k + Math.floor(t / 18)) % 3]]);
      }
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const scx = OX + (p.c[0] - p.c[1]), scy = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rxx = p.r * 1.415 + 1.5, ryy = p.r * 1.225 + 1.5;
      const xa = Math.max(2, Math.floor(scx - rxx)), xb = Math.min(size - 3, Math.ceil(scx + rxx));
      const ya = Math.max(2, Math.floor(scy - ryy)), yb = Math.min(size - 3, Math.ceil(scy + ryy));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.8) { c = lin[j]; break; }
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

    // Crisp musical eighth notes with dark note ink outline
    const nBuf = new Uint32Array(len);
    const nPut = (x, y, c) => { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) nBuf[y * size + x] = c; };
    for (let k = 0; k < notes.length; k++) {
      const [nx, ny, nc] = notes[k];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx / 4 + dy * dy <= 1.2) nPut(nx + dx, ny + dy, nc);
      for (let dy = 0; dy <= 6; dy++) nPut(nx + 2, ny - dy, nc);
      nPut(nx + 3, ny - 5, nc); nPut(nx + 4, ny - 4, nc); nPut(nx + 4, ny - 3, nc);
      nPut(nx - 1, ny - 1, WHITE);
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (nBuf[i]) buf[i] = nBuf[i];
        else if (!buf[i] && (nBuf[i - 1] || nBuf[i + 1] || nBuf[i - size] || nBuf[i + size])) buf[i] = NOTE_OUT;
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
return brass_pocket_trumpet_iso;
},
function(){
const polished_tiger_eye_gem_iso = (() => {
  // 金茶の帯が走るタイガーアイ原石　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 46;

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#241108"), WHITE = hx("#ffffff");
  const RAMP = [
    hx("#2e160a"), // deep espresso
    hx("#542810"), // roasted chestnut
    hx("#824417"), // warm bronze
    hx("#ba701e"), // amber ochre
    hx("#e8a631"), // bright honey gold
    hx("#ffdc6e"), // radiant sunlit gold
    hx("#fff7c7")  // silky cream glint
  ];

  // Plump cushion-oval cabochon ellipsoid angled nicely along screen axis
  const yaw = -0.34, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const rx = 22.8, ry = 17.5, rz = 14.8;

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c;
  }
  function star(sx, sy0, r, c) {
    put(sx, sy0, WHITE);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : WHITE;
      put(sx - k, sy0, cc); put(sx + k, sy0, cc); put(sx, sy0 - k, cc); put(sx, sy0 + k, cc);
    }
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    const ph = t / N * Math.PI * 2;
    const bandPos = Math.sin(ph) * 0.72;
    const bandPos2 = -0.72 + Math.cos(ph) * 0.45;

    // Direction ray (1,1,1) transformed into gem local axes
    const dx = cy + sy, dy = -sy + cy, dz = 1;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez;

    for (let y = 3; y < size - 3; y++) {
      const sy0 = y + 0.5 - OY;
      const row = y * size;
      for (let x = 3; x < size - 3; x++) {
        const sx = x + 0.5 - OX;
        const X0 = sy0 + sx * 0.5, Y0 = sy0 - sx * 0.5;
        // Rotate ray origin into local gem frame
        const ox = X0 * cy + Y0 * sy, oy = -X0 * sy + Y0 * cy, oz = 0;
        const ux = ox / rx, uy = oy / ry, uz = oz / rz;
        const B = ux * ex + uy * ey + uz * ez;
        const C = ux * ux + uy * uy + uz * uz - 1.0;
        const D = B * B - A * C;
        if (D < 0) continue;

        let s = (-B + Math.sqrt(D)) / A;
        let lx = ox + s * dx, ly = oy + s * dy, lz = oz + s * dz;

        // Slightly flattened polished cabochon bottom (z >= -6.2)
        if (lz < -6.2) {
          const sBase = -6.2;
          const bx = ox + sBase * dx, by = oy + sBase * dy;
          if ((bx * bx) / (rx * rx) + (by * by) / (ry * ry) + (6.2 * 6.2) / (rz * rz) > 1.0) continue;
          continue;
        }
        if (lz < -5.8) continue;

        // Local ellipsoid surface normal -> rotated back to world space
        let nx = lx / (rx * rx), ny = ly / (ry * ry), nz = lz / (rz * rz);
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const wnx = nx * cy - ny * sy, wny = nx * sy + ny * cy, wnz = nz;

        // Normalized surface coords for diagonal silky mineral fibers
        const u = (lx - ly) / (rx * 1.35);
        const v = (lz / rz) * 0.85 - (lx + ly) * 0.015;
        const fCoord = v * 9.0 + u * 2.8 + Math.sin(u * 3.8 + v * 1.4) * 0.65;
        const strata = Math.sin(fCoord * 2.3) * 0.5 + 0.5;
        const fine = Math.sin(fCoord * 9.2 + u * 4.0) * 0.16;

        // Sweeping golden cat's-eye chatoyant sheen band!
        const distB = Math.abs((u * 0.82 - v * 0.44) - bandPos);
        const chatoyance = Math.exp(-distB * distB * 36.0);
        const distB2 = Math.abs((u * 0.82 - v * 0.44) - bandPos2);
        const secondary = Math.exp(-distB2 * distB2 * 46.0) * 0.36;

        const lit = -0.26 * wnx + 0.52 * wny + 0.81 * wnz;
        const isGloss = (Math.abs((u + 0.32) * 0.72 + (v - 0.36) * 0.68) < 0.055 && u > -0.56 && u < -0.16 && v > 0.18);
        const isDot = Math.hypot(u + 0.46, v - 0.30) < 0.058;
        const rimBounce = (wnz < 0.25 && (wnx + wny) > 0.4) ? 0.14 : 0;

        let val = lit * 0.40 + strata * 0.44 + fine + chatoyance * 0.54 + secondary + rimBounce;
        if (strata < 0.34 && chatoyance < 0.35) val -= 0.26;

        let c;
        if (isDot) c = WHITE;
        else if (isGloss) c = RAMP[6];
        else if (val > 0.96) c = RAMP[6];
        else if (val > 0.78) c = RAMP[5];
        else if (val > 0.59) c = RAMP[4];
        else if (val > 0.41) c = RAMP[3];
        else if (val > 0.25) c = RAMP[2];
        else if (val > 0.10) c = RAMP[1];
        else c = RAMP[0];
        col[row + x] = c;
      }
    }

    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Crisp glints blinking when golden sheen sweeps across stone crown
    if (bandPos > -0.25 && bandPos < 0.25) star(29 + Math.round(bandPos * 10), 27, 2, RAMP[6]);
    if (bandPos > 0.35) star(52, 33, 1, RAMP[5]);
    if (bandPos < -0.35) star(21, 45, 1, RAMP[5]);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return polished_tiger_eye_gem_iso;
},
function(){
const woven_straw_whisk_broom_iso = (() => {
  // 赤い糸で編んだ小さな卓上ほうき　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.80;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 20, 42], L = [255, 246, 212];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffbe0"), SPK = hx("#ffdc66"), SPK_O = hx("#6e4312");
  const STRAW = ramp("#dfb052", 0.56);
  const STRAW_DK = ramp("#bd8734", 0.52);
  const RED = ramp("#cf343c", 0.55);
  const RED_BR = ramp("#f26157", 0.46);
  const GOLD = ramp("#f5d882", 0.48);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  // Custom flattened flared conical whisk fan (z0 bottom tip -> z1 top waist, wide along x, thinner along y)
  function whiskFan(z0, z1, rx0, rx1, ry0, ry1, flex, mat, pat) {
    add(4, { c: [flex * 0.4, 0, (z0 + z1) * 0.5], q: [z0, z1, rx0, rx1, ry0, ry1, flex], r: Math.hypot(Math.max(rx0, rx1) + Math.abs(flex), Math.max(ry0, ry1), (z1 - z0) * 0.5) + 1.2, mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function torus(cx, cy, cz, R, r, mat) {
    add(5, { c: [cx, cy, cz], q: [cx, cy, cz, R, r], r: R + r + 0.5, mat });
  }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function fanSdf(x, y, z, q) {
    const z0 = q[0], z1 = q[1];
    if (z < z0 - 2 || z > z1 + 1) return 10;
    const f = Math.max(0, Math.min(1, (z - z0) / (z1 - z0))); // 0 bottom -> 1 top
    const bend = (1 - f) * (1 - f) * q[6];
    const rx = q[2] + (q[3] - q[2]) * Math.pow(f, 0.92);
    const ry = q[4] + (q[5] - q[4]) * f;
    const ux = (x - bend) / rx;
    const uy = y / ry;
    const ang = Math.atan2(uy, ux);
    // Scalloped bristle bottom cut
    const tipCut = z0 + (1 - Math.min(1, ux * ux)) * 1.1 + Math.sin(ux * 18) * 0.65 + Math.cos(ux * 31) * 0.35;
    const dCapBot = tipCut - z;
    const dCapTop = z - z1;
    // Slightly ribbed golden straw stalks around circumference
    const rib = Math.sin(ux * 16.5 * Math.PI) * 0.24 * (1 - f * 0.55);
    const superR = Math.pow(Math.abs(ux), 2.4) + Math.pow(Math.abs(uy), 2.4);
    const dRad = (Math.pow(superR, 1 / 2.4) - 1) * Math.min(rx, ry) - rib * 0.35 + (ang * 0);
    const m = Math.max(dRad, dCapBot, dCapTop);
    return m;
  }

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
      if (Math.abs(A) < 1e-8) return false;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      let capSign = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = capSign;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      // Fast analytic elliptical cone frustum (0 ray-march iterations!) with scalloped bottom cut
      const q = p.q, z0 = q[0], z1 = q[1], rx0 = q[2], rx1 = q[3], ry0 = q[4], ry1 = q[5], flex = q[6];
      const hz = z1 - z0, zm = (z0 + z1) * 0.5;
      // Approximate tilted elliptical cone by shear x -> x - (1-f)*flex*0.65 around mid-z
      const sxm = -flex * 0.55 / hz;
      const a0 = rx0, b0 = ry0;
      const ka = (rx1 - rx0) / hz, kb = (ry1 - ry0) / hz;
      const ux = ox - flex * 0.55 * (1 - (oz - z0) / hz), uy = oy;
      const dux = dx + sxm * dz;
      // Solve ((ux+s*dux)/(rx0+ka*(oz+s*dz-z0)))^2 + ((uy+s*dy)/(ry0+kb*(oz+s*dz-z0)))^2 = 1
      // Fast linearize via normalized cylindrical-cone quadratic using mean slope km
      const r0m = (a0 + b0) * 0.5, rm = r0m + ((ka + kb) * 0.5) * (oz - z0);
      const km = (ka + kb) * 0.5;
      const ex = (ux) / a0, ey = (uy) / b0;
      const dex = dux / a0, dey = dy / b0;
      const A = dex * dex + dey * dey - (km * dz / r0m) * (km * dz / r0m);
      const B = ex * dex + ey * dey - (rm / r0m) * (km * dz / r0m);
      const C = ex * ex + ey * ey - (rm / r0m) * (rm / r0m);
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D);
      const sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (z0 - oz) / dz, zb = (z1 - oz) / dz;
      const cs = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = cs;
      } else {
        if (sb < lo) return false;
        s = sb;
        const hx0 = ox + s * dx, hy0 = oy + s * dy, hz0 = oz + s * dz;
        const f = Math.max(0, Math.min(1, (hz0 - z0) / hz));
        const rx = rx0 + (rx1 - rx0) * f;
        const uxT = (hx0 - (1 - f) * flex * 0.55) / Math.max(1, rx);
        const tipCut = z0 + (1 - Math.min(1, uxT * uxT)) * 1.1 + Math.sin(uxT * 18) * 0.7 + Math.cos(uxT * 31) * 0.35;
        if (hz0 < tipCut) return false;
        const rib = Math.sin(uxT * 16.5 * Math.PI) * 0.35;
        const nx = (hx0 - (1 - f) * flex * 0.55) / (rx * rx) + rib * 0.04;
        const ry = ry0 + (ry1 - ry0) * f;
        const ny = hy0 / (ry * ry);
        const nz = -km / Math.max(1, r0m) * 0.6;
        const l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
      if (zm * 0 !== 0) return false;
    } else {
      // Fast small bounding check for hanging cord torus (6 steps max)
      const q = p.q, R = q[3], r = q[4];
      const ocx = ox - q[0], ocy = oy - q[1], ocz = oz - q[2];
      const bDot = ocx * dx + ocy * dy + ocz * dz;
      const dLen2 = dx * dx + dy * dy + dz * dz;
      const rad = R + r + 0.5;
      const disc = bDot * bDot - dLen2 * (ocx * ocx + ocy * ocy + ocz * ocz - rad * rad);
      if (disc < 0) return false;
      const sq = Math.sqrt(disc);
      const tEnd = (-bDot - sq) / dLen2;
      let tCur = (-bDot + sq) / dLen2;
      let found = false;
      for (let st = 0; st < 8; st++) {
        const px0 = ox + tCur * dx - q[0], py0 = oy + tCur * dy - q[1], pz0 = oz + tCur * dz - q[2];
        const qx = Math.hypot(px0, pz0) - R;
        const d = Math.hypot(qx, py0) - r;
        if (d < 0.22) { found = true; break; }
        tCur -= Math.max(0.75, d * 0.95);
        if (tCur < tEnd) break;
      }
      if (!found) return false;
      s = tCur;
      const px0 = ox + s * dx - q[0], py0 = oy + s * dy - q[1], pz0 = oz + s * dz - q[2];
      const rr = Math.hypot(px0, pz0) || 1;
      const nx = (px0 / rr) * (rr - R), ny = py0, nz = (pz0 / rr) * (rr - R);
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }
  function star(p, r, c, oc) {
    const s = scr(p[0], p[1], p[2]);
    sparks.push([s[0], s[1], r, c || SPK, oc || SPK_O]);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sweepAng = Math.sin(ph) * 0.24;
    const flex = -Math.cos(ph) * 3.8;

    // Slight graceful 3D iso tilt so the flat whisk fan faces viewer obliquely with clear depth
    const M = mul(Rz(-0.42), mul(Ry(sweepAng), Rx(-0.14)));
    rot(M, [0, 0, 22], [0, 0, -2]);

    // 1. Wide 3D flared woven golden straw whisk fan (z: -24..4)
    grp(() => {
      whiskFan(-24, 4, 21.5, 6.2, 6.2, 4.4, flex, STRAW, (x, y, z) => {
        const f = Math.max(0, Math.min(1, (z + 24) / 28));
        const rx = 21.5 + (6.2 - 21.5) * Math.pow(f, 0.92);
        const ux = (x - (1 - f) * (1 - f) * flex) / rx;
        // Two raised crimson stitched binding rows curving across front & back of fan
        const st1 = Math.abs(z - (-6 + ux * ux * 1.6));
        const st2 = Math.abs(z - (-13.5 + ux * ux * 2.2));
        if (st1 < 1.35 || st2 < 1.25) {
          const ang = Math.atan2(y, x);
          if (Math.cos(ang * 14) > -0.45) return RED_BR;
          return RED;
        }
        const near = st1 < 2.2 || st2 < 2.1;
        const stalk = Math.sin(ux * 16.5 * Math.PI);
        if (z < -20.5 && stalk < -0.25) return STRAW_DK;
        if (near && stalk < 0.1) return STRAW_DK;
        if (Math.abs(Math.sin(ux * 8.2 * Math.PI)) < 0.14 && f < 0.85) return STRAW_DK;
        return stalk > 0.35 ? GOLD : STRAW;
      });
    }, true);

    // 2. Crimson braided waist collar & handle wrap (z: 4..24)
    grp(() => {
      cyl(0, 0, 3.8, 22.8, 6.4, 4.7, RED, (x, y, z) => {
        const ang = Math.atan2(y, x);
        // Gold decorative center cinch ring
        if (z > 6.0 && z < 8.4) return GOLD;
        if (z > 20.5) return RED_BR;
        // Diagonal woven crimson cord diamond pattern
        const u = ang * 4.2 + z * 0.72;
        const v = ang * 4.2 - z * 0.72;
        const weave = Math.abs(Math.sin(u)) < 0.34 || Math.abs(Math.sin(v)) < 0.34;
        return weave ? RED_BR : RED;
      });
    }, true);

    // 3. Raised golden straw knob peeking atop handle binding (z: 22.6..26.5)
    grp(() => {
      cyl(0, 0, 22.6, 26.2, 4.4, 3.7, STRAW, (x, y) => {
        const a = Math.atan2(y, x);
        return Math.sin(a * 9) > 0.35 ? GOLD : STRAW;
      });
      ell(0, 0, 26.2, 3.7, 3.7, 1.4, GOLD);
    }, true);

    // 4. Hanging crimson cord torus loop atop handle knob
    grp(() => {
      torus(0, 0, 29.8, 3.8, 1.35, RED_BR);
    }, true);

    // 5. Little golden trim beads flanking lower waist ring
    ell(-5.8, 3.0, 4.8, 1.4, 1.4, 1.4, GOLD);
    ell(5.8, -2.5, 4.8, 1.4, 1.4, 1.4, GOLD);

    curM = null; curT = null;

    // 6. Subtle floor shadow dust puffs & golden sparkles brushed away on sweeping sides
    const dusts = [
      { s0: 0, sx: -16, sy: 8, dir: -1 },
      { s0: 8, sx: -10, sy: 12, dir: -1 },
      { s0: 16, sx: 16, sy: -6, dir: 1 },
      { s0: 24, sx: 11, sy: -10, dir: 1 },
      { s0: 4, sx: 17, sy: -2, dir: 1 },
      { s0: 19, sx: -14, sy: 4, dir: -1 }
    ];
    for (let i = 0; i < dusts.length; i++) {
      const d = dusts[i];
      const age = (t + d.s0) % 16;
      if (age < 11) {
        const lf = age / 11;
        const px0 = d.sx + d.dir * lf * 7;
        const py0 = d.sy - d.dir * lf * 3;
        const pz0 = -24 + Math.sin(lf * Math.PI) * 5.5 + lf * 2.5;
        star([px0, py0, pz0], age >= 2 && age <= 5 ? 2 : (age < 8 ? 1 : 0), SPK, SPK_O);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Crisp warm-outlined floating sparkles
    for (const q of sparks) {
      const cx = q[0], cy = q[1], r = q[2], c = q[3], oc = q[4];
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, oc);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return woven_straw_whisk_broom_iso;
},
function(){
const golden_shield_dome_fx_iso = (() => {
  // 六角網目が光る黄金バリア球　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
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
  function hx(h) { return pack(rgb(h)); }
  const OUT = hx("#5a2d08");
  const IN_OUT = hx("#8f4a0e");
  const BACK_G = [hx("#6e350b"), hx("#994e10"), hx("#bf6c15")];
  const GOLD = [hx("#7a3c0c"), hx("#b56410"), hx("#e39b1c"), hx("#fad03c"), hx("#fff085"), hx("#ffffe8")];
  const WHITE = hx("#ffffff");

  // True 3D spherical geodesic honeycomb distance using cube-projected hexagonal lattice
  // Maps 3D unit normal (nx, ny, nz) cleanly around ALL directions of the sphere!
  function hexEdgeDist2D(px0, py0, sc) {
    const q = (0.57735027 * px0 - py0 * 0.33333333) / sc;
    const r = (0.66666667 * py0) / sc;
    const s = -q - r;
    let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
    const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    const cx = sc * 1.7320508 * (rq + rr * 0.5);
    const cy = sc * 1.5 * rr;
    const lx = Math.abs(px0 - cx), ly = Math.abs(py0 - cy);
    return Math.min(sc * 0.8660254 - lx, sc * 0.8660254 - (lx * 0.5 + ly * 0.8660254));
  }

  // Spherical hex-grid via equirectangular-ish azimuthal-safe mapping with seam wrapping
  function hexDist3D(nx, ny, nz, sc) {
    const lat = Math.asin(Math.max(-1, Math.min(1, nz))); // -PI/2..PI/2
    const lon = Math.atan2(ny, nx);
    // Avoid pole pinch by blending polar cap flat hex grid near |nz| > 0.78
    if (Math.abs(nz) > 0.78) {
      const cap = hexEdgeDist2D(nx * 2.15, ny * 2.15, sc);
      return cap;
    }
    const u = lon * Math.cos(lat) * 2.05;
    const v = lat * 2.05;
    return hexEdgeDist2D(u, v, sc);
  }

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  // Ray direction in 2:1 iso is unit vector (1,1,1)/sqrt(3)
  const invS3 = 1 / Math.sqrt(3);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }
  function proj(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }

  function drawStar(cx, cy, r, c1, c2) {
    const pts = [[cx, cy]];
    for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
    if (r >= 2) pts.push([cx - 1, cy - 1], [cx + 1, cy - 1], [cx - 1, cy + 1], [cx + 1, cy + 1]);
    for (const [tx, ty] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = tx + dx, yy = ty + dy;
        if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, OUT);
      }
    }
    for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? c2 : c1);
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const R = 18.8 + Math.sin(ph) * 0.6;
    const wavePos = ((t + 16) % N) / N;
    const waveZ = -1.2 + wavePos * 2.4; // sweeps bottom -> top!
    const spin = ph * 0.5;
    const cS = Math.cos(spin), sS = Math.sin(spin);
    const cT = Math.cos(0.32), sT = Math.sin(0.32);

    // 1. Hollow 3D geodesic honeycomb sphere with front glowing ribs & darker back ribs!
    const bRad = Math.ceil(R * 1.44 + 2);
    const xa = Math.max(3, OX - bRad), xb = Math.min(size - 4, OX + bRad);
    const ya = Math.max(3, OY - bRad), yb = Math.min(size - 4, OY + bRad);
    const R2 = R * R;

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        // Ray P(s) = (X0 + s, Y0 + s, s)
        const B = X0 + Y0;
        const C = X0 * X0 + Y0 * Y0 - R2;
        const D = B * B - 3 * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        const sFront = (-B + sq) / 3;
        const sBack = (-B - sq) / 3;
        const i = y * size + x;

        // Front hemisphere point & normal
        const fx = X0 + sFront, fy = Y0 + sFront, fz = sFront;
        const fnx = fx / R, fny = fy / R, fnz = fz / R;
        const nr = 1 - Math.abs(fnx + fny + fnz) * invS3;
        const viewDot = (fnx + fny + fnz) * invS3; // 1 center -> 0 limb

        // Rotate normal slowly for subtle shield rotation
        const rx = fnx * cS - fny * sS;
        const ry = fnx * sS + fny * cS;
        const rz = fnz * cT - ry * sT;
        const ry2 = fnz * sT + ry * cT;

        const hexF = hexDist3D(rx, ry2, rz, 0.31);
        const wD = Math.abs(fnz - waveZ);
        const inWave = wD < 0.25;
        const light = (fnx * LX + fny * LY + fnz * LZ) / LL;

        // Crisp double outer spherical barrier rim at limb!
        if (viewDot < 0.36) {
          let c;
          if (inWave && wD < 0.12) c = GOLD[5];
          else if (viewDot < 0.18) c = light > 0.25 ? GOLD[4] : (light > -0.25 ? GOLD[2] : GOLD[1]);
          else c = light > 0.15 ? GOLD[5] : (light > -0.2 ? GOLD[3] : GOLD[2]);
          col[i] = c;
          dep[i] = X0 + Y0 + 3 * sFront;
          continue;
        }

        // Solid glowing front honeycomb ribs!
        const lw = inWave ? 0.088 : (viewDot < 0.62 ? 0.068 : 0.056);
        if (hexF < lw) {
          let c;
          if (inWave) c = (wD < 0.10 || hexF < 0.025) ? GOLD[5] : GOLD[4];
          else if (hexF < 0.020 && light > 0.35) c = GOLD[5];
          else if (light > 0.62) c = GOLD[4];
          else if (light > 0.25) c = GOLD[3];
          else if (light > -0.18) c = GOLD[2];
          else c = GOLD[1];
          col[i] = c;
          dep[i] = X0 + Y0 + 3 * sFront;
          continue;
        }
        // Bright checker shimmer on upward energy ripple wave
        if (inWave && wD < 0.095 && ((x + y) % 2 === 0)) {
          col[i] = GOLD[4];
          dep[i] = X0 + Y0 + 3 * sFront;
          continue;
        }
        // Glossy upper-left spherical specular crescent
        if (fnx < -0.1 && fny > 0.15 && fnz > 0.4 && viewDot > 0.50 && viewDot < 0.65 && light > 0.72) {
          col[i] = GOLD[5];
          dep[i] = X0 + Y0 + 3 * sFront;
          continue;
        }
        // Dotted honeycomb rim glow near horizon
        if (viewDot < 0.52 && hexF < 0.13 && ((x + y) % 2 === 0) && ((x * 3 + y) % 3 !== 0)) {
          col[i] = light > 0.1 ? GOLD[3] : GOLD[1];
          dep[i] = X0 + Y0 + 3 * sFront;
          continue;
        }

        // OPEN CELL GAP -> peek through inside to the shaded BACK hemisphere honeycomb!
        const bx = X0 + sBack, by = Y0 + sBack, bz = sBack;
        const bnx = bx / R, bny = by / R, bnz = bz / R;
        const brx = bnx * cS - bny * sS;
        const bry = bnx * sS + bny * cS;
        const brz = bnz * cT - bry * sT;
        const bry2 = bnz * sT + bry * cT;
        const hexB = hexDist3D(brx, bry2, brz, 0.31);
        const bwD = Math.abs(bnz - waveZ);
        if (hexB < (bwD < 0.22 ? 0.078 : 0.055) + nr * 0.0) {
          col[i] = bwD < 0.18 ? GOLD[2] : (bnz > 0.15 ? BACK_G[2] : (bnz > -0.35 ? BACK_G[1] : BACK_G[0]));
          dep[i] = X0 + Y0 + 3 * sBack;
        }
      }
    }

    // 2. Subtle tilted glowing equatorial rune base ring orbiting beneath/around dome
    const ringR = R + 2.0;
    const tilt = 0.26;
    for (let s = 0; s < 120; s++) {
      const a = (s / 120) * Math.PI * 2 + ph * 0.5;
      const rx = Math.cos(a) * ringR;
      const ry = Math.sin(a) * ringR;
      const rz = Math.sin(a - 0.6) * ringR * tilt * 0.5 - 3;
      const p = proj(rx, ry, rz);
      if (p[0] < 3 || p[0] > size - 4 || p[1] < 3 || p[1] > size - 4) continue;
      const idx = p[1] * size + p[0];
      if (p[2] > dep[idx] - 2) {
        col[idx] = Math.abs(rz / ringR - waveZ * 0.35) < 0.25 ? GOLD[5] : (p[2] > 0 ? GOLD[3] : GOLD[1]);
        dep[idx] = p[2] + 1;
      }
    }

    // 3. Exterior 1px dark amber-brown outline + luminous warm inner hole rim!
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) {
          const dCenter = Math.hypot(x + 0.5 - OX, y + 0.5 - OY);
          buf[i] = dCenter > R * 1.12 ? OUT : IN_OUT;
        }
      }
    }

    // 4. Rising interior energy motes ascending inside dome
    const motes = [
      { ox: -10, oy: 6, off: 0.2 },
      { ox: 8, oy: -6, off: 0.55 },
      { ox: -3, oy: -10, off: 0.8 },
      { ox: 12, oy: 4, off: 0.1 }
    ];
    for (let k = 0; k < motes.length; k++) {
      const m = motes[k];
      const mp = (wavePos + m.off) % 1;
      const mz = -16 + mp * 32;
      const mx = m.ox + Math.sin(mp * Math.PI * 2 + k) * 2.5;
      const my = m.oy + Math.cos(mp * Math.PI * 2 + k) * 2.0;
      if (Math.hypot(mx, my, mz) < R - 3) {
        const p = proj(mx, my, mz);
        if (mp > 0.3 && mp < 0.7) drawStar(p[0], p[1], 1, GOLD[4], GOLD[5]);
        else put(p[0], p[1], WHITE);
      }
    }

    // 5. Six orbiting golden diamond energy star nodes around outer 3D ring!
    for (let k = 0; k < 6; k++) {
      const a = ph + (k / 6) * Math.PI * 2;
      const nx = Math.cos(a) * (R + 3.2);
      const ny = Math.sin(a) * (R + 3.2);
      const nz = Math.sin(a * 2 + ph) * 5.0;
      const p = proj(nx, ny, nz);
      if (p[2] > -12 || Math.hypot(p[0] - OX, p[1] - OY) > R * 0.92) {
        const big = (k + ((t / 6) | 0)) % 3 === 0;
        drawStar(p[0], p[1], big ? 2 : 1, big ? GOLD[4] : GOLD[3], GOLD[5]);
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
return golden_shield_dome_fx_iso;
},
function(){
const locked_chest_key_ui_iso = (() => {
  // 鍵穴が光る宝箱アイコンUI　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [40, 14, 34], L = [255, 246, 210];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#26121b"), KEY_D = flat("#1b0c14"), SPK_O = hx("#6b3c0e"), WHITE = hx("#ffffe8");
  const WOOD = ramp("#b02d34", 0.58);
  const WOOD_DK = ramp("#7a1d28", 0.55);
  const GOLD = ramp("#e6b332", 0.55);
  const GOLD_BR = ramp("#ffea82", 0.35);
  const HALO = flat("#fff09a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], sparks = [], rays = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  // Half-cylinder arched chest lid running along X axis (y in [-ry, ry], z >= z0)
  function arch(x0, x1, ry, z0, rz, mat, pat) {
    add(6, { c: [(x0 + x1) * 0.5, 0, z0 + rz * 0.5], q: [x0, x1, ry, z0, rz], r: Math.hypot((x1 - x0) * 0.5, ry, rz) + 0.5, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
    } else if (p.k === 6) {
      // Intersection of ray with X-axis elliptical cylinder AND planes x in [x0,x1], z >= z0
      const q = p.q, x0 = q[0], x1 = q[1], ry = q[2], z0 = q[3], rz = q[4];
      const y = oy / ry, z = (oz - z0) / rz, ey = dy / ry, ez = dz / rz;
      const A = ey * ey + ez * ez, B = y * ey + z * ez, C = y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let lo = (-B - sq) / A, hi = (-B + sq) / A;
      let bi = 0; // 0 = curved, 1 = +x cap, 2 = -x cap, 3 = bottom z0
      const xa = (x0 - ox) / dx, xb = (x1 - ox) / dx;
      const xMin = xa < xb ? xa : xb, xMax = xa < xb ? xb : xa;
      if (xMin > lo) lo = xMin;
      if (xMax < hi) { hi = xMax; bi = dx > 0 ? 1 : 2; }
      const zb = (z0 - oz) / dz;
      if (dz > 0) { if (zb > lo) lo = zb; }
      else { if (zb < hi) { hi = zb; bi = 3; } }
      if (hi < lo) return false;
      s = hi;
      if (bi === 1) { hnx = 1; hny = 0; hnz = 0; }
      else if (bi === 2) { hnx = -1; hny = 0; hnz = 0; }
      else if (bi === 3) { hnx = 0; hny = 0; hnz = -1; }
      else {
        const ny = (oy + s * dy) / (ry * ry), nz = (oz + s * dz - z0) / (rz * rz);
        const l = Math.hypot(ny, nz) || 1;
        hnx = 0; hny = ny / l; hnz = nz / l;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    let sx = 0, hop = 0, tilt = 0;
    let glow = 0.72 + 0.28 * Math.sin(ph);
    if (t >= 3 && t <= 11) {
      sx = (t % 2 === 0 ? 1 : -1) * (t === 7 ? 1.8 : 1.0);
      hop = (t === 5 || t === 7 || t === 9) ? 1.8 : 0.4;
      tilt = sx * 0.045;
      glow = 1.0;
    } else if (t >= 21 && t <= 27) {
      sx = (t % 2 === 0 ? -1 : 1) * 0.9;
      hop = t === 24 ? 1.5 : 0;
      tilt = sx * 0.035;
      glow = 0.96;
    } else if (t <= 1 || t === 35) glow = 1.0;

    // Face front-left (+y) so broad arched lid & glowing keyhole catch the bright light!
    rot(mul(Rz(sx * 0.035), Rx(tilt)), [0, 0, 8], [sx * 0.6, 0, hop]);

    const W = 17.0, D = 12.0, H = 13.0; // body z: 0..13, arched lid z: 13..25
    // 1. Crimson lacquered chest body with recessed plank seams & gold trim bands
    grp(() => {
      box(0, 0, H * 0.5, W, D, H * 0.5, WOOD, (x, y, z) => {
        const edge = Math.abs(x) > W - 3.6 || Math.abs(y) > D - 3.0;
        const rim = z > H - 2.4 || z < 2.6;
        if (edge || rim) return GOLD;
        if (Math.abs(z - 6.6) < 0.55) return WOOD_DK;
        if (z > H - 3.1) return WOOD_DK;
        return ((Math.floor(x * 1.3 + z * 0.7) % 11) === 0) ? WOOD_DK : WOOD;
      });
    }, true);

    // 2. Arched domed wooden lid with slightly proud overhang
    grp(() => {
      arch(-(W + 0.5), W + 0.5, D + 0.5, H, 12.5, WOOD, (x, y, z) => {
        const endStrap = Math.abs(x) > W - 3.6;
        const centerStrap = Math.abs(x) < 2.9;
        const rim = z < H + 2.0;
        if (endStrap || centerStrap || rim) return GOLD;
        const ang = Math.atan2(z - H, y);
        if (Math.abs(Math.sin(ang * 4.5)) < 0.14) return WOOD_DK;
        return WOOD;
      });
    }, true);

    // 3. Proud raised gold straps & corner rivets along front-left (+y) and side (+x)
    grp(() => {
      for (const sxBand of [-W + 1.8, W - 1.8]) {
        box(sxBand, 0, H * 0.5, 2.0, D + 0.65, H * 0.5 + 0.1, GOLD);
        arch(sxBand - 1.9, sxBand + 1.9, D + 1.05, H, 13.0, GOLD);
        // Rivets on front-left (+y)
        for (const rz of [4.8, 9.6]) ell(sxBand, D + 0.85, rz, 0.9, 0.6, 0.9, GOLD_BR);
        ell(sxBand, D + 0.2, H + 5.8, 0.9, 0.7, 0.9, GOLD_BR);
      }
      // Center raised brass arch strap
      arch(-2.8, 2.8, D + 1.1, H, 13.05, GOLD);
      // Side brass ring handle protruding on right-front (+x) and subtle hint on (-x)
      box(W + 1.0, 0, 7.2, 1.3, 3.2, 1.4, GOLD);
      box(W + 1.5, 0, 4.8, 0.9, 3.2, 1.1, GOLD_BR);
      box(-W - 0.9, 0, 7.2, 1.2, 3.0, 1.3, GOLD);
    }, true);

    // 4. Proud central sculpted brass escutcheon lock plate & glowing keyhole on +y face!
    const holeGlow = glow > 0.9;
    grp(() => {
      box(0, D + 0.9, 10.6, 4.6, 1.1, 4.2, GOLD, (x, y, z) => {
        if (y < D + 1.6) return GOLD;
        // Keyhole cutout + glowing rim!
        const dx = x, dz = z - 11.4;
        const inRound = dx * dx + dz * dz < 2.8;
        const inSlot = Math.abs(dx) < 1.25 && z > 7.4 && z <= 11.4;
        if (inRound || inSlot) return KEY_D;
        if (dx * dx + dz * dz < 6.2 || (Math.abs(dx) < 2.2 && z > 6.8 && z <= 12.2)) {
          return holeGlow ? HALO : GOLD_BR;
        }
        return GOLD;
      });
      ell(0, D + 1.1, 14.3, 4.8, 1.1, 3.6, GOLD_BR);
      // Tiny brass rivets on lower plate corners
      ell(-3.2, D + 2.0, 7.7, 0.7, 0.5, 0.7, GOLD_BR);
      ell(3.2, D + 2.0, 7.7, 0.7, 0.5, 0.7, GOLD_BR);
    }, true);

    // 5. Radiating golden flash burst rays bursting from the keyhole center!
    const kp = scr(0, D + 2.3, 10.8);
    const bp = (t + 5) % 18;
    if (bp < 12) {
      const f = Math.sin((bp / 12) * Math.PI);
      const rLen = Math.round(7 + f * (glow > 0.92 ? 9 : 6));
      rays.push([kp[0], kp[1], rLen, f > 0.25]);
    }

    // Floating twinkling golden sparkles around chest
    const sps = [
      { p: [-14, 6, 28], o: 0 },
      { p: [15, -4, 29], o: 9 },
      { p: [0, 2, 31], o: 18 },
      { p: [20, 6, 16], o: 27 }
    ];
    for (const s of sps) {
      const a = (t + s.o) % 18;
      if (a < 8) star([s.p[0], s.p[1], s.p[2] + (a >> 2)], a >= 2 && a <= 5 ? 2 : 1, GOLD_BR[4]);
    }
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; sparks = []; rays = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Radiating keyhole flash rays
    for (const [rx, ry, rLen, diag] of rays) {
      const dirs = diag ? [[1, 0], [-1, 0], [0, 1], [0, -1], [0.71, 0.71], [-0.71, 0.71], [0.71, -0.71], [-0.71, -0.71]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dx, dy] of dirs) {
        for (let d = 5; d <= rLen; d++) {
          const tx = Math.round(rx + dx * d), ty = Math.round(ry + dy * d);
          put(tx, ty, d < rLen * 0.6 ? WHITE : GOLD_BR[4]);
        }
      }
    }
    // Warm-outlined twinkling golden stars
    for (const [cx, cy, r, c] of sparks) {
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, SPK_O);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return locked_chest_key_ui_iso;
},
function(){
const wooden_river_ferry_iso = (() => {
  // 赤い屋根の小さな川渡し船　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 42], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c1c30");
  const WOOD = ramp("#9c562c", 0.55);
  const WOOD_LT = ramp("#c77b42", 0.48);
  const WOOD_DK = ramp("#69371d", 0.52);
  const RED = ramp("#c73038", 0.54);
  const CREAM = ramp("#efe2ca", 0.36);
  const GOLD = ramp("#ffd45c", 0.42);
  const WATER = ramp("#2b8ad1", 0.52);
  const WATER_LT = ramp("#70c7f5", 0.35);
  const FOAM = flat("#eef9ff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function vpr(z0, z1, pts, mat, pat) {
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
    add(0, { pl: polyPlanes(pts, 0).concat(cap).flat(), c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
  }
  function xpr(x0, x1, pts, mat, pat) {
    const cap = [[1, 0, 0, x1], [-1, 0, 0, -x0]];
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
    add(0, { pl: polyPlanes(pts, 2).concat(cap).flat(), c: [(x0 + x1) / 2, (a + d) / 2, (b + e) / 2], r: Math.hypot(x1 - x0, d - a, e - b) / 2, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  const LX = -0.25, LY = 0.50, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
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

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;
    const rock = Math.sin(ph + 0.6) * 0.035;

    // 1. Animated 2:1 iso river water slab grounding the ferry!
    grp(() => {
      box(0, 0, -2.5, 22, 16, 2.8, WATER, (x, y, z, nz) => {
        if (nz > 0.5) {
          const w = Math.sin(x * 0.42 + ph * 2) + Math.cos(y * 0.5 - ph * 1.5);
          // Trailing stern V-wake foam behind ferry (-x side)
          if (x < -10 && Math.abs(y) < 3.0 + (-10 - x) * 0.42 && w > -0.1) return FOAM;
          // Bow splash foam (+x tip)
          if (x > 14 && Math.abs(y) < 3.8 && w > -0.15) return FOAM;
          if (Math.abs(y) > 10.5 && w > 1.2) return FOAM;
          return w > 0.65 ? WATER_LT : WATER;
        }
        // Layered flowing cross-section side walls
        const rip = Math.sin((x + y) * 0.35 + ph * 2) * 0.7;
        return z > -0.9 + rip ? WATER_LT : WATER;
      });
    }, true);

    // Floating white wake foam puffs streaming behind stern (-x)
    for (let k = 0; k < 3; k++) {
      const age = (t + k * 12) % N;
      const fx = -14.5 - (age / N) * 6.5;
      const fy = (k - 1) * 3.8 * (0.5 + age / N);
      const fz = 0.6 + Math.sin((age / N) * Math.PI) * 1.3;
      if (age < 26) ell(fx, fy, fz, 1.8 - age / 30, 1.2, 0.8, FOAM);
    }

    // 2. Wooden river ferry gently bobbing & rocking on the river!
    rot(mul(Ry(rock), Rx(Math.sin(ph) * 0.025)), [0, 0, 2], [0, 0, bob]);

    // Tapered wooden hull (facing +x down-right bow, -x stern!)
    const hullPts = [[-15.5, -7.2], [9.5, -7.6], [17.8, 0], [9.5, 7.6], [-15.5, 7.2]];
    grp(() => {
      vpr(0, 6.2, hullPts, WOOD, (x, y, z, nz) => {
        if (nz > 0.5) return ((Math.floor(x + 30) % 3 === 0) ? WOOD_DK : WOOD_LT); // planked deck
        if (z > 4.6) return RED; // crisp crimson gunwale trim band
        if (Math.floor(z) % 2 === 0 && z < 4.0) return WOOD_DK;
        return WOOD;
      });
      // Slight wider upper lip rim for thick carved gunwale
      box(16.6, 0, 6.5, 1.8, 1.5, 1.2, GOLD); // bow finial ornament!
      // Stern rudder & angled wooden tiller
      box(-16.2, 0, 3.0, 1.2, 0.9, 3.2, WOOD_DK);
      box(-13.8, 0.4, 7.4, 3.2, 0.8, 0.8, WOOD_LT);
    }, true);

    // 3. Wooden interior passenger benches across deck
    grp(() => {
      box(-5.5, 0, 7.2, 1.6, 5.2, 0.9, WOOD_LT);
      box(0.0, 0, 7.2, 1.6, 5.2, 0.9, WOOD_LT);
      box(5.5, 0, 7.2, 1.6, 5.2, 0.9, WOOD_LT);
    }, true);

    // 4. Side deck wooden safety railings along port & starboard
    grp(() => {
      for (const s of [-1, 1]) {
        box(-2.5, s * 6.8, 10.2, 12.2, 0.65, 0.65, WOOD_LT);
        for (const px0 of [-13, -7, -1, 5, 9]) box(px0, s * 6.8, 8.2, 0.65, 0.65, 2.2, WOOD_DK);
      }
    }, true);

    // 5. Six vertical canopy posts rising to support red striped awning roof!
    grp(() => {
      for (const s of [-1, 1]) {
        for (const px0 of [-8.8, 0, 8.2]) box(px0, s * 6.2, 13.0, 0.8, 0.8, 7.0, WOOD_DK);
      }
      // Glowing warm brass bow lantern hanging below front eaves
      ell(10.8, 0, 16.5, 1.3, 1.3, 1.6, GOLD);
    }, true);

    // 6. Pitched red-and-cream striped awning canopy roof + scalloped valance!
    grp(() => {
      xpr(-10.8, 10.6, [[-8.6, 18.8], [8.6, 18.8], [0, 24.4]], RED, (x, y, z) => {
        const stripe = Math.floor((x + 18) / 3.4) % 2 === 0;
        if (z < 19.8) {
          // Scalloped bottom valance edge
          if (Math.abs(((x + 18) % 3.4) - 1.7) > 1.35) return null;
        }
        return stripe ? RED : CREAM;
      });
      // Golden roof ridge bar
      box(-0.1, 0, 24.6, 10.6, 0.9, 0.9, GOLD);
      // Small mast & animated fluttering crimson pennant flag at stern crest
      box(-8.8, 0, 27.6, 0.65, 0.65, 3.6, WOOD_LT);
      ell(-8.8, 0, 31.4, 0.9, 0.9, 0.9, GOLD);
      for (let k = 0; k < 5; k++) {
        const w = Math.sin(ph * 2 - k * 0.9) * 0.9;
        box(-10.2 - k * 1.4, w, 29.4, 0.9, 0.5, 1.6 - k * 0.28, RED);
      }
    }, true);

    curM = null; curT = null;
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
return wooden_river_ferry_iso;
},
function(){
const stone_millstone_well_iso = (() => {
  // 風車羽根が付いた小さな汲み上げ塔　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 26, 46], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#241b28");
  const STONE = ramp("#857d8f", 0.54);
  const STONE_DK = ramp("#5b5466", 0.50);
  const WOOD = ramp("#9e6233", 0.55);
  const WOOD_DK = ramp("#6a3d20", 0.52);
  const SILVER = ramp("#9ab0c7", 0.56);
  const SILVER_BR = ramp("#d4e4f2", 0.35);
  const WATER = ramp("#2e8ad6", 0.46);
  const WATER_LT = ramp("#8fd7ff", 0.28);
  const MOSS = ramp("#599c42", 0.52);
  const TAIL = ramp("#b8353b", 0.54);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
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
  function beam(p0, p1, r, mat) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const lenB = Math.hypot(dx, dy, dz) || 1;
    const ux = dx / lenB, uy = dy / lenB, uz = dz / lenB;
    const up = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = up[1] * uz - up[2] * uy, ay = up[2] * ux - up[0] * uz, az = up[0] * uy - up[1] * ux;
    const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
    const mid = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5];
    const pm = curM, pt = curT;
    curM = M; curT = mid;
    box(0, 0, 0, r, r, lenB * 0.5, mat);
    curM = pm; curT = pt;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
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
      if (D < 0 || Math.abs(A) < 1e-8) return false;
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

  function build(t) {
    const spin = (t / N) * Math.PI * 2;
    const pumpZ = Math.sin(spin) * 1.4;

    // 1. Hollow circular cobblestone well base filled with rippling blue water!
    grp(() => {
      tube(0, 0, -4, 9.2, 13.5, 13.5, 2.8, 6.2, STONE, (x, y, z, inner, nz) => {
        if (inner && nz > 0.5) {
          return Math.sin(Math.hypot(x, y) * 1.1 - spin * 3) > 0.35 ? WATER_LT : WATER;
        }
        if (nz > 0.5) {
          const a = Math.atan2(y, x);
          return Math.abs(Math.sin(a * 6)) < 0.14 ? STONE_DK : STONE;
        }
        const row = Math.floor((z + 10) / 3.4);
        const mortH = ((z + 10) % 3.4) < 0.55;
        const a = Math.atan2(y, x) + (row % 2) * 0.28;
        const mortV = Math.abs(Math.sin(a * 6)) < 0.12;
        if (mortH || mortV) return STONE_DK;
        return ((Math.floor(a * 5) + row) % 3 === 0) ? STONE_DK : STONE;
      });
    }, true);

    // Cute moss cluster clinging to left-front stone rim
    grp(() => {
      ell(-8.2, 11.4, 5.2, 2.5, 1.9, 2.0, MOSS);
      ell(-5.8, 12.2, 3.8, 1.8, 1.5, 1.5, MOSS);
    }, true);

    // Side wooden water spout extending right-front (+x) with trickling drops!
    grp(() => {
      box(14.5, 0, 5.8, 4.2, 1.5, 1.4, WOOD);
      const d1 = (t % 18) / 18, d2 = ((t + 9) % 18) / 18;
      ell(18.8, 0, 4.2 - d1 * 6.5, 0.9, 0.9, 1.2, WATER_LT);
      ell(19.2, 0.6, 4.2 - d2 * 6.0, 0.8, 0.8, 1.0, WATER);
    }, true);

    // 2. Central vertical silver pump pipe & reciprocating rod
    grp(() => {
      cyl(0, 0, 6.2, 32.0, 1.45, 1.45, SILVER);
      cyl(0, 0, 29.0 + pumpZ, 35.0 + pumpZ, 0.95, 0.95, SILVER_BR);
    }, true);

    // 3. Sturdy timber A-frame tower (4 angled legs + mid collar + top cap deck)
    grp(() => {
      const legs = [
        [[-8.5, -8.5, 8.2], [-3.8, -3.8, 30.8]],
        [[8.5, -8.5, 8.2], [3.8, -3.8, 30.8]],
        [[-8.5, 8.5, 8.2], [-3.8, 3.8, 30.8]],
        [[8.5, 8.5, 8.2], [3.8, 3.8, 30.8]]
      ];
      for (const [p0, p1] of legs) beam(p0, p1, 1.15, WOOD);
      // Mid timber collar platform & top gear collar
      box(0, 0, 19.2, 7.0, 7.0, 1.1, WOOD_DK);
      box(0, 0, 30.8, 4.6, 4.6, 1.4, WOOD);
      // Front diagonal X-bracing bars
      beam([-6.8, 6.8, 11.2], [5.4, 5.4, 18.8], 0.65, WOOD_DK);
      beam([6.8, 6.8, 11.2], [-5.4, 5.4, 18.8], 0.65, WOOD_DK);
    }, true);

    // 4. Red directional tail vane projecting back-right (-y side)
    grp(() => {
      box(0, -10.5, 34.0, 0.9, 6.5, 0.9, WOOD_DK);
      box(0, -14.8, 34.4, 0.75, 5.2, 4.2, TAIL);
    }, true);

    // 5. Prominent spinning 12-blade silver wind wheel facing front-left (+y)!
    const hub = [0, 6.5, 34.0];
    // Axle connecting top deck to wheel hub
    beam([0, 0, 34.0], hub, 1.2, SILVER);
    grp(() => {
      const WR = 13.0;
      for (let k = 0; k < 12; k++) {
        const a = spin + (k / 12) * Math.PI * 2;
        const m = mul(Ry(a), Rx(0.32)); // slight aerodynamic pitch angle on every vane!
        rot(m, hub, [0, 0, 0]);
        box(0, 6.5, 34.0 + WR * 0.62, 1.55, 0.55, WR * 0.42, k % 2 === 0 ? SILVER_BR : SILVER);
      }
      // 12 outer rim segments forming crisp reinforcement ring around the wheel
      for (let k = 0; k < 12; k++) {
        const a = spin + (k / 12) * Math.PI * 2;
        rot(Ry(a), hub, [0, 0, 0]);
        box(0, 6.5, 34.0 + WR, 3.45, 0.65, 0.65, SILVER);
      }
      end();
      // Gleaming central gear hub cap!
      ell(0, 7.6, 34.0, 2.8, 1.7, 2.8, SILVER_BR);
    }, true);
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
return stone_millstone_well_iso;
}
]);
