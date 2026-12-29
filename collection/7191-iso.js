window.pixelBatch("7191-iso",[
function(){
const red_laterite_cracked_bed_iso = (() => {
  // 赤土のひび割れ乾季タイル　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [40, 14, 24], L = [255, 238, 198];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.5)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728"));
  const clayTop = ramp("#d46235", 0.54);
  const clayLit = ramp("#e8864c", 0.45);
  const crackDk = flat("#3d1712");
  const crackMid = ramp("#6b2819", 0.55);
  const layerMid = ramp("#a34324", 0.56);
  const layerLow = ramp("#61261a", 0.58);
  const pebbleM = ramp("#8f7868", 0.48);
  const stemM = ramp("#4fa638", 0.46);
  const leafM = ramp("#6ed645", 0.42);
  const moteC = pack(rgb("#ffe8a8"));

  // 乾季の多角形ひび割れ（ボロノイ母点）
  const seeds = [
    [-10, -9], [1, -11], [11, -7],
    [-11, 2], [-1, 0], [10, 3],
    [-9, 11], [2, 10], [12, 11],
    [-3, -6], [6, -3], [4, 5]
  ];
  function crackDist(x, y) {
    let d1 = 1e9, d2 = 1e9;
    for (let i = 0; i < seeds.length; i++) {
      const dx = x - seeds[i][0], dy = y - seeds[i][1];
      const d = Math.hypot(dx, dy);
      if (d < d1) { d2 = d1; d1 = d; }
      else if (d < d2) d2 = d;
    }
    return d2 - d1;
  }

  let prims = [], motes = [], nid = 0, gid = 0;
  function add(o) {
    o.id = gid || ++nid;
    o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function addRod(a, b, r, mat) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const L = Math.hypot(ux, uy, uz) || 1;
    prims.push({ k: 4, a, u: [ux / L, uy / L, uz / L], L, r0: r, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r, id: gid || ++nid, mat });
  }
  function scr(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const dx = 1, dy = 1, dz = 1;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 4) {
      const a = p.a, u = p.u, L = p.L, r = p.r0;
      const wx = X0 - a[0], wy = Y0 - a[1], wz = -a[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const ex = dx - du * u[0], ey = dy - du * u[1], ez = dz - du * u[2];
      const fx = wx - wu * u[0], fy = wy - wu * u[1], fz = wz - wu * u[2];
      const A = ex * ex + ey * ey + ez * ez, B = ex * fx + ey * fy + ez * fz, C = fx * fx + fy * fy + fz * fz - r * r;
      if (A < 1e-9) return false;
      const D = B * B - A * C; if (D < 0) return false;
      const s = (-B + Math.sqrt(D)) / A, q = wu + s * du;
      if (q < 0 || q > L) return false;
      hs = s;
      const px0 = wx + s - q * u[0], py0 = wy + s - q * u[1], pz0 = wz + s - q * u[2];
      const nl = Math.hypot(px0, py0, pz0) || 1;
      hnx = px0 / nl; hny = py0 / nl; hnz = pz0 / nl;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; motes = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const swayY = Math.cos(ph) * 1.1;

    // 1. 赤土の重厚な2:1アイソメ大地ブロック（上面ボロノイ亀裂＋側面地層）
    const H = 16.5;
    gid = 1;
    box(0, 0, 5.2, H, H, 7.6, clayTop, (lx, ly, lz) => {
      if (lz > 12.4) {
        const d = crackDist(lx, ly);
        if (d < 1.35) return crackDk;
        if (d < 2.3) return crackMid;
        // 乾いた土塊の縁の明るいハイライトと粒質感
        const tex = ((Math.floor(lx * 2.3) * 7 + Math.floor(ly * 2.3) * 13) & 15);
        if (d < 3.4 || tex === 0) return clayLit;
        return clayTop;
      }
      // 側面の地層：上の赤土亀裂・中段の黄土赤帯・下段の暗褐色土台
      const u = lx > ly ? ly : lx;
      const crackS = crackDist(lx, ly);
      if (lz > 8.6 && crackS < 1.2) return crackDk;
      if (lz > 7.8 + Math.sin(u * 0.45) * 0.9) return clayTop;
      if (lz > 3.2 + Math.cos(u * 0.35) * 0.8) {
        if (Math.abs(u + 4) < 1.6 && Math.abs(lz - 5.5) < 1.1) return pebbleM;
        return layerMid;
      }
      if (Math.abs(u - 6) < 1.8 && Math.abs(lz - 1.5) < 1.1) return pebbleM;
      return layerLow;
    });

    // 2. 亀裂の隅からぴょこんと伸びて揺れる若緑の新芽
    gid = 2;
    const base = [1.5, -8.5, 12.5];
    const mid = [1.8 + sway * 0.35, -8.2 + swayY * 0.2, 18.8];
    const tip = [2.2 + sway * 0.9, -7.8 + swayY * 0.5, 25.0];
    addRod(base, mid, 1.15, stemM);
    addRod(mid, tip, 0.95, stemM);
    // 左葉・右葉（ふっくらした楕円葉）
    ell(tip[0] - 4.4, tip[1] + 2.2, tip[2] + 0.8 + sway * 0.25, 4.6, 2.3, 1.5, leafM);
    ell(tip[0] + 4.3, tip[1] - 1.9, tip[2] + 1.1 - sway * 0.2, 4.3, 2.2, 1.4, leafM);

    // 3. 陽光に舞う微かな乾季の埃粒
    for (let k = 0; k < 2; k++) {
      const a = ph + k * Math.PI;
      const mp = scr([Math.cos(a) * 9, Math.sin(a) * 8 - 4, 21 + ((t + k * 24) % 24) * 0.38]);
      motes.push([mp[0], mp[1]]);
    }

    const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.2) { c = OUT; break; }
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
    for (const [mx, my] of motes) put(mx, my, moteC);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return red_laterite_cracked_bed_iso;
},
function(){
const wooden_balancing_acrobats_iso = (() => {
  // 積み上げる曲芸師の木製人形　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [42, 18, 48], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  const OUT = pack(rgb("#251728")), GOLD = pack(rgb("#ffe866")), WHITE = pack(rgb("#ffffff"));
  const baseWood = ramp("#945a2f", 0.56);
  const woodSkin = ramp("#f0c696", 0.36);
  const brassM = ramp("#e8b848", 0.46);
  const redM = ramp("#dc3444", 0.5);
  const blueM = ramp("#2c7ee0", 0.5);
  const yellowM = ramp("#f0be2e", 0.42);
  const hatBand = ramp("#8f341e", 0.55);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function setRot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
            p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
            p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r, mat) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const L = Math.hypot(ux, uy, uz) || 1;
    add({ k: 4, a, u: [ux / L, uy / L, uz / L], L, r0: r, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r, mat });
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
      const D = B * B - A * C; if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const a = p.a, u = p.u, L = p.L, r = p.r0;
      const wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const du = dx * u[0] + dy * u[1] + dz * u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const ex = dx - du * u[0], ey = dy - du * u[1], ez = dz - du * u[2];
      const fx = wx - wu * u[0], fy = wy - wu * u[1], fz = wz - wu * u[2];
      const A = ex * ex + ey * ey + ez * ez, B = ex * fx + ey * fy + ez * fz, C = fx * fx + fy * fy + fz * fz - r * r;
      if (A < 1e-9) return false;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = wu + s * du;
      if (q < 0 || q > L) return false;
      const px0 = wx + s * dx - q * u[0], py0 = wy + s * dy - q * u[1], pz0 = wz + s * dz - q * u[2];
      const nl = Math.hypot(px0, py0, pz0) || 1;
      hnx = px0 / nl; hny = py0 / nl; hnz = pz0 / nl;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.16;

    // 1. どっしりした木製の台座（水平面に固定）
    gid = 1;
    cyl(0, 0, -4.5, 0.5, 13.5, 11.8, baseWood);
    cyl(0, 0, -4.5, -2.8, 13.8, 13.5, brassM);

    // 2. 3人の曲芸木製人形を正面方向（sx左右軸 = x-y 方向）へ向けて肩上に積む
    const swayM = mul(mul(Ry(tilt), Rx(tilt)), Rz(-Math.PI / 4));
    setRot(swayM, [0, 0, 0]);

    // 下段：赤衣装の曲芸師（両脚が台座にしっかり立ち、両腕を左右へ広げて支える）
    gid = 2;
    rod([-3.8, 0, 0.2], [-2.5, 0, 7.6], 1.8, baseWood);
    rod([3.8, 0, 0.2], [2.5, 0, 7.6], 1.8, baseWood);
    cyl(0, 0, 6.2, 15.2, 4.9, 4.1, redM);
    ell(0, 0, 18.2, 3.5, 3.5, 3.4, woodSkin);
    rod([-3.8, 0, 13.8], [-9.2, 0, 16.5], 1.65, redM);
    rod([3.8, 0, 13.8], [9.2, 0, 16.5], 1.65, redM);
    ell(-9.6, 0, 16.8, 1.9, 1.9, 1.9, woodSkin);
    ell(9.6, 0, 16.8, 1.9, 1.9, 1.9, woodSkin);

    // 中段：青衣装の曲芸師（赤の肩の上に立ち、頭が隠れない位置に配置）
    gid = 3;
    rod([-3.6, 0, 16.8], [-2.4, 0, 24.4], 1.6, baseWood);
    rod([3.6, 0, 16.8], [2.4, 0, 24.4], 1.6, baseWood);
    cyl(0, 0, 23.2, 31.2, 4.3, 3.7, blueM);
    ell(0, 0, 34.0, 3.2, 3.2, 3.1, woodSkin);
    rod([-3.4, 0, 29.8], [-8.6, 0, 32.8], 1.5, blueM);
    rod([3.4, 0, 29.8], [8.6, 0, 32.8], 1.5, blueM);
    ell(-9.0, 0, 33.1, 1.75, 1.75, 1.75, woodSkin);
    ell(9.0, 0, 33.1, 1.75, 1.75, 1.75, woodSkin);

    // 上段：黄衣装の曲芸師（とんがり帽子＋水平バランス腕と真鍮球）
    gid = 4;
    rod([-3.2, 0, 32.6], [-2.1, 0, 39.2], 1.4, baseWood);
    rod([3.2, 0, 32.6], [2.1, 0, 39.2], 1.4, baseWood);
    cyl(0, 0, 38.2, 45.2, 3.7, 3.2, yellowM);
    ell(0, 0, 47.8, 2.9, 2.9, 2.8, woodSkin);
    cyl(0, 0, 49.8, 55.2, 3.0, 0.4, yellowM);
    cyl(0, 0, 49.6, 50.6, 3.2, 3.1, hatBand);
    rod([-2.8, 0, 43.8], [-10.6, 0, 43.8], 1.35, yellowM);
    rod([2.8, 0, 43.8], [10.6, 0, 43.8], 1.35, yellowM);
    ell(-11.4, 0, 43.8, 1.9, 1.9, 1.9, brassM);
    ell(11.4, 0, 43.8, 1.9, 1.9, 1.9, brassM);

    const sp = scr(0, 0, 58.5);
    const sr = [0, 1, 2, 1, 0][(t % 24) < 5 ? (t % 24) : 0];
    if (sr) sparks.push([sp[0], sp[1], sr, GOLD]);
    curM = null; curT = null;

    const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M2 = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M2) { nx = M2[0] * hnx + M2[1] * hny + M2[2] * hnz; ny = M2[3] * hnx + M2[4] * hny + M2[5] * hnz; nz = M2[6] * hnx + M2[7] * hny + M2[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = OUT; break; }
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
      for (let k = -r; k <= r; k++) {
        put(sx + k, sy, Math.abs(k) === r ? c : WHITE);
        put(sx, sy + k, Math.abs(k) === r ? c : WHITE);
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
return wooden_balancing_acrobats_iso;
},
function(){
const merchant_haggle_scale_iso = (() => {
  // 売買交渉の金貨天秤アイコンUI　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 41, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [28, 16, 48], L = [255, 250, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff")), GOLD_GL = pack(rgb("#fff4a3"));
  const badgeBlue = ramp("#2452a6", 0.54);
  const badgeDeep = ramp("#183775", 0.58);
  const goldM = ramp("#ebba36", 0.48);
  const coinM = ramp("#ffd84d", 0.4);
  const gemM = ramp("#e02b6e", 0.46);
  const gemHi = ramp("#ff8ab8", 0.28);

  let prims = [], sparks = [], nid = 0, gid = 0;
  function add(o) { o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  function cylY(cx, cz, y0, y1, r, mat, pat) {
    add({ k: 1, q: [cx, cz, y0, y1, r], c: [cx, (y0 + y1) / 2, cz], r: Math.hypot(r, (y1 - y0) / 2), mat, pat });
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat) {
    add({ k: 3, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function rod(a, b, r, mat) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const L = Math.hypot(ux, uy, uz) || 1;
    add({ k: 4, a, u: [ux / L, uy / L, uz / L], L, r0: r, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r, mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function scr(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      // y軸向き円柱（メダリオン本体）
      const q = p.q, ux = X0 - q[0], uz = -q[1], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C; if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = q[2] - Y0, yb = q[3] - Y0;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) { if (yb < lo) return false; s = yb; hnx = 0; hny = 1; hnz = 0; }
      else {
        if (sb < lo) return false; s = sb;
        const wx = ux + s, wz = uz + s, l = Math.hypot(wx, wz) || 1;
        hnx = wx / l; hny = 0; hnz = wz / l;
      }
    } else if (p.k === 3) {
      // z軸向き円すい台（台座・支柱・天秤皿）
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const a = p.a, u = p.u, L = p.L, r = p.r0;
      const wx = X0 - a[0], wy = Y0 - a[1], wz = -a[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const ex = dx - du * u[0], ey = dy - du * u[1], ez = dz - du * u[2];
      const fx = wx - wu * u[0], fy = wy - wu * u[1], fz = wz - wu * u[2];
      const A = ex * ex + ey * ey + ez * ez, B = ex * fx + ey * fy + ez * fz, C = fx * fx + fy * fy + fz * fz - r * r;
      if (A < 1e-9) return false;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = wu + s * du; if (q < 0 || q > L) return false;
      const px0 = wx + s - q * u[0], py0 = wy + s - q * u[1], pz0 = wz + s - q * u[2];
      const nl = Math.hypot(px0, py0, pz0) || 1; hnx = px0 / nl; hny = py0 / nl; hnz = pz0 / nl;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.24;

    // 1. 厚みのある青い丸バッジ（金の外枠ベゼル付き立体メダリオン）
    gid = 1;
    cylY(0, 0, -5.5, 1.0, 26.2, goldM, (lx, ly, lz) => {
      if (ly > 0.65) {
        const d = Math.hypot(lx, lz);
        if (d < 20.6) return badgeDeep;
        if (d < 22.8) return badgeBlue;
      }
      return goldM;
    });

    // 2. バッジ手前に立体レリーフで浮かぶ黄金の二皿天秤
    const frontY = 5.4;
    gid = 2;
    // 台座＋支柱＋頂点球
    cylZ(0, frontY, -14.8, -11.4, 7.6, 5.4, goldM);
    cylZ(0, frontY, -11.4, 11.2, 2.2, 1.7, goldM);
    ell(0, frontY, 12.6, 2.8, 2.8, 2.8, goldM);

    // 傾く天秤ビーム（左皿・右皿が交互にゆらり上下）
    const bxL = -13.2, bxR = 13.2;
    const dzL = Math.sin(tilt) * 11.5;
    const dzR = -dzL;
    const beamZ = 9.2;
    gid = 3;
    rod([bxL, frontY, beamZ + dzL], [bxR, frontY, beamZ + dzR], 1.55, goldM);
    ell(bxL, frontY, beamZ + dzL, 2.1, 2.1, 2.1, goldM);
    ell(bxR, frontY, beamZ + dzR, 2.1, 2.1, 2.1, goldM);

    // 左皿：金貨の山（皿と金貨のgidを分けて輪郭をくっきり分離）
    const panLZ = beamZ + dzL - 10.6;
    gid = 4;
    rod([bxL, frontY, beamZ + dzL], [bxL - 4.4, frontY, panLZ + 1.1], 0.85, goldM);
    rod([bxL, frontY, beamZ + dzL], [bxL + 4.4, frontY, panLZ + 1.1], 0.85, goldM);
    cylZ(bxL, frontY, panLZ - 1.2, panLZ + 1.2, 3.8, 5.8, goldM);
    gid = 5;
    cylZ(bxL - 1.5, frontY, panLZ + 1.0, panLZ + 3.2, 2.5, 2.5, coinM);
    cylZ(bxL + 1.7, frontY, panLZ + 1.0, panLZ + 2.6, 2.3, 2.3, coinM);
    gid = 6;
    cylZ(bxL, frontY, panLZ + 2.6, panLZ + 4.6, 2.4, 2.4, coinM);

    // 右皿：ルビー色のファセット宝石（皿と宝石を分離し、深赤の結晶カットにする）
    const panRZ = beamZ + dzR - 10.6;
    gid = 7;
    rod([bxR, frontY, beamZ + dzR], [bxR - 4.4, frontY, panRZ + 1.1], 0.85, goldM);
    rod([bxR, frontY, beamZ + dzR], [bxR + 4.4, frontY, panRZ + 1.1], 0.85, goldM);
    cylZ(bxR, frontY, panRZ - 1.2, panRZ + 1.2, 3.8, 5.8, goldM);
    gid = 8;
    cylZ(bxR, frontY, panRZ + 1.1, panRZ + 3.8, 1.9, 4.4, gemM);
    cylZ(bxR, frontY, panRZ + 3.8, panRZ + 7.2, 4.4, 0.5, gemHi);

    const sp1 = scr([bxL - 1, frontY + 2, panLZ + 6.4]);
    const sp2 = scr([bxR + 1, frontY + 2, panRZ + 8.0]);
    if ((t % 24) < 5) sparks.push([sp1[0], sp1[1], [0, 1, 2, 1, 0][t % 24], GOLD_GL]);
    if (((t + 12) % 24) < 5) sparks.push([sp2[0], sp2[1], [0, 1, 2, 1, 0][(t + 12) % 24], WHITE]);

    const LX = -0.34, LY = 0.56, LZ = 0.75, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = OUT; break; }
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
      for (let k = -r; k <= r; k++) {
        put(sx + k, sy, Math.abs(k) === r ? c : WHITE);
        put(sx, sy + k, Math.abs(k) === r ? c : WHITE);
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
return merchant_haggle_scale_iso;
},
function(){
const smart_aroma_nebulizer_iso = (() => {
  // 水なし噴霧のガラス芳香器　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 57;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [44, 24, 52], L = [255, 252, 244];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728"));
  const woodM = ramp("#a36b42", 0.52);
  const woodGrain = ramp("#80502e", 0.56);
  const brassM = ramp("#d9b468", 0.44);
  const glassM = ramp("#c6dff2", 0.34);
  const glassLav = ramp("#cbb5e8", 0.3);
  const glassHi = flat("#f5fbff");
  const ledGlow = flat("#d99eff");
  const mistFill = pack(rgb("#e5ccff")), mistHi = pack(rgb("#faf2ff")), mistRim = pack(rgb("#6e4696"));

  let prims = [], mist = [], nid = 0, gid = 0;
  function add(o) { o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const ledOn = Math.sin(ph * 2) > -0.25;

    // 1. 丸い木製台座（木目・正面LEDインジケーター付き）
    gid = 1;
    cyl(0, 0, -4.5, 8.2, 13.8, 12.6, woodM, (lx, ly, lz) => {
      if (Math.hypot(lx - 4, ly - 11.8) < 2.1 && Math.abs(lz - 1.6) < 1.2 && ledOn) return ledGlow;
      if (Math.sin(lz * 1.45 + Math.atan2(ly, lx) * 1.5) > 0.6) return woodGrain;
      return woodM;
    });
    // 台座とガラスをつなぐ金属カラー
    gid = 2;
    cyl(0, 0, 8.2, 10.8, 8.0, 7.6, brassM);

    // 2. 丸い透明ガラスフラスコ（内部ノズル＆うっすらラベンダー霧気配＋ガラス反射帯）
    gid = 3;
    ell(0, 0, 21.0, 12.4, 12.4, 12.0, glassM, (lx, ly, lz) => {
      // ガラス内部の噴霧細管シルエット
      if (Math.hypot(lx, ly) < 1.9 && lz > 12.0 && lz < 28.0) return brassM;
      // 下部に溜まるラベンダー色の香りエッセンス＆揺らぐ霧層
      const swirl = lz + Math.sin(ph * 2 + lx * 0.25) * 1.4;
      if (swirl < 20.5 && Math.hypot(lx, ly) < 9.5) return glassLav;
      // 左上手前と右縁に走るガラスの艶ハイライト帯
      if (lx < -3.0 && ly > 2.2 && lz > 18.0 && lz < 29.0 && Math.abs(lx + ly * 0.5 + 3.2) < 1.7) return glassHi;
      if (lx > 7.0 && ly > 5.0 && lz > 19.0 && lz < 24.5) return glassHi;
      return glassM;
    });
    // 上端の細いガラス噴霧ノズル首と口縁
    cyl(0, 0, 31.2, 36.2, 4.1, 3.3, glassM);
    cyl(0, 0, 35.6, 37.0, 4.2, 4.2, glassHi);

    // 3. 上端からすっと高く立ち昇る細かなラベンダー色の香りミスト（柔らかな丸雲シルエット）
    const top = scr(0, 0, 36.8);
    for (let k = 0; k < 7; k++) {
      const u = ((t + k * 7) % 48) / 48;
      const my = Math.round(top[1] - 1 - u * 19);
      const mx = Math.round(top[0] + Math.sin(u * Math.PI * 2.4 + k * 1.1 + ph) * (1.8 + u * 4.8));
      const r = u < 0.25 ? 2 : (u < 0.72 ? 3 : 2);
      mist.push([mx, my, r, u > 0.35]);
    }

    const LX = -0.34, LY = 0.56, LZ = 0.75, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) { c = OUT; break; }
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
    // ミスト輪郭を丸みのある円形で描き、中を柔らかくラベンダー色で塗る
    for (const [mx, my, r] of mist) {
      const R = r + 1;
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          if (dx * dx + dy * dy <= R * R + 0.5) {
            const x = mx + dx, y = my + dy;
            if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = mistRim;
          }
        }
      }
    }
    for (const [mx, my, r, hi] of mist) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.4) put(mx + dx, my + dy, hi && dy <= 0 ? mistHi : mistFill);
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
return smart_aroma_nebulizer_iso;
},
function(){
const agility_ladder_floor_iso = (() => {
  // ステップを刻む黄色いラダー　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [46, 26, 20], L = [255, 252, 212];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728"));
  const yellowM = ramp("#f5c828", 0.48);
  const strapM = ramp("#d99818", 0.54);
  const activeM = ramp("#fff078", 0.22);
  const footC = flat("#ffffff");
  const footRim = flat("#66dbff");

  let prims = [], nid = 0, gid = 0;
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], bc: [cx, cy, cz], r: Math.hypot(a, b, c), id: gid || ++nid, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], bc: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), id: gid || ++nid, mat });
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const dx = 1, dy = 1, dz = 1;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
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
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0;
    // 4マス分のステップ位置をテンポよく交互に跳び進む
    const step = Math.floor(t / 12) % 4;
    const sub = (t % 12) / 12;
    const isLeft = step % 2 === 0;
    const halfLen = 20.8;
    const stepLen = (halfLen * 2) / 4;

    // 1. 地面に沿って斜めに敷かれた左右2本の黄色いナイロン側帯（+yが手前左、-yが奥右）
    gid = 1;
    box(-7.8, 0, 1.0, 1.6, halfLen, 1.0, strapM, (lx, ly) => {
      if (Math.floor((ly + 30) * 0.5) % 4 === 0) return yellowM;
      return strapM;
    });
    box(7.8, 0, 1.0, 1.6, halfLen, 1.0, strapM, (lx, ly) => {
      if (Math.floor((ly + 30) * 0.5) % 4 === 0) return yellowM;
      return strapM;
    });

    // 2. 五本の立体横木ラング（アクティブなマスを挟む横木が明るく反応）
    for (let k = 0; k <= 4; k++) {
      const ry = halfLen - k * stepLen;
      const lit = (k === step || k === step + 1) && sub < 0.7;
      gid = 10 + k;
      box(0, ry, 1.5, 9.4, 1.45, 1.5, lit ? activeM : yellowM);
    }

    // 3. マスの中をテンポよく交互に跳び進む白い足跡の光（土踏まず＋つま先＋かかと）
    const fy = halfLen - (step + 0.5) * stepLen;
    const fx = isLeft ? -2.2 : 2.2;
    const hopZ = 2.0 + Math.sin(sub * Math.PI) * 5.0;
    gid = 20;
    // 光の輪ハロー（足元のマスで瞬く）
    box(fx, fy, 0.7, 4.6, 4.2, 0.45, footRim);
    // 足裏（かかと・前足部）
    gid = 21;
    ell(fx, fy + 1.4, hopZ, 2.1, 2.7, 0.9, footC);
    ell(fx, fy - 1.9, hopZ, 2.5, 2.3, 0.9, footC);

    const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = OUT; break; }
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
return agility_ladder_floor_iso;
},
function(){
const vinyl_listening_console_iso = (() => {
  // 脚付きレトロな音楽キャビネット　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [40, 18, 44], L = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728"));
  const walnutM = ramp("#a3582a", 0.56);
  const woodDk = ramp("#6e381a", 0.56);
  const clothM = ramp("#d9c5a2", 0.4);
  const clothDk = ramp("#b09872", 0.46);
  const brassM = ramp("#eab83a", 0.46);
  const vinylM = ramp("#28253d", 0.55);
  const vinylHi = ramp("#5b5482", 0.35);
  const labelRed = ramp("#d93848", 0.45);
  const dialGlow = flat("#ffdc73");
  const cubbyBg = flat("#24171c");
  const recColors = [ramp("#d63848", 0.48), ramp("#2da8a8", 0.48), ramp("#f0c438", 0.42), ramp("#4f6fd9", 0.48), ramp("#ebd8b8", 0.34)];
  const noteC = pack(rgb("#52d8ff")), noteHi = pack(rgb("#d9f8ff"));
  const waveC = pack(rgb("#9ee8ff"));

  let prims = [], notes = [], waves = [], nid = 0, gid = 0;
  function add(o) { o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function rod(a, b, r, mat) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const L = Math.hypot(ux, uy, uz) || 1;
    add({ k: 4, a, u: [ux / L, uy / L, uz / L], L, r0: r, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r, mat });
  }
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const a = p.a, u = p.u, L = p.L, r = p.r0;
      const wx = X0 - a[0], wy = Y0 - a[1], wz = -a[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const ex = dx - du * u[0], ey = dy - du * u[1], ez = dz - du * u[2];
      const fx = wx - wu * u[0], fy = wy - wu * u[1], fz = wz - wu * u[2];
      const A = ex * ex + ey * ey + ez * ez, B = ex * fx + ey * fy + ez * fz, C = fx * fx + fy * fy + fz * fz - r * r;
      if (A < 1e-9) return false;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = wu + s * du; if (q < 0 || q > L) return false;
      const px0 = wx + s - q * u[0], py0 = wy + s - q * u[1], pz0 = wz + s - q * u[2];
      const nl = Math.hypot(px0, py0, pz0) || 1; hnx = px0 / nl; hny = py0 / nl; hnz = pz0 / nl;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; notes = []; waves = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const beat = Math.sin(ph * 4);

    // 1. 細身の斜め木脚4本＋真鍮の脚先キャップ（occ ~84%へやや引き締め）
    const legs = [
      [[-13.8, -6.5, -1], [-16.0, -8.0, -10.5]],
      [[13.8, -6.5, -1], [16.0, -8.0, -10.5]],
      [[-13.8, 6.5, -1], [-16.0, 8.0, -10.5]],
      [[13.8, 6.5, -1], [16.0, 8.0, -10.5]]
    ];
    gid = 1;
    for (const [top, bot] of legs) {
      rod(top, bot, 1.4, woodDk);
      cyl(bot[0], bot[1], bot[2] - 1.5, bot[2] + 1.0, 1.2, 1.4, brassM);
    }

    // 2. ウォールナット木製キャビネット本体（左前面に布張りスピーカー・中央に真鍮つまみ・右前面にレコード棚）
    gid = 2;
    box(0, 0, 7.0, 18.2, 9.6, 7.6, walnutM, (lx, ly, lz) => {
      // 上面縁や側面は美しい木目
      if (ly < 9.2 && lx < 17.8) {
        return (Math.floor((lx + ly * 0.5) * 0.7) % 3 === 0) ? woodDk : walnutM;
      }
      if (lx > 17.8) {
        return (Math.floor(lz * 0.6) % 3 === 0) ? woodDk : walnutM;
      }
      // 前面(y=+9.6)：布スピーカー格子
      if (lx > -16.0 && lx < -1.0 && lz > 1.2 && lz < 12.2) {
        const d = Math.hypot(lx + 8.5, lz - 6.7);
        const pulseR = ((t * 0.6) % 5.5) + 1.4;
        if (Math.abs(d - pulseR) < 0.75 && beat > -0.2) return brassM;
        return ((Math.floor(lx) + Math.floor(lz)) & 1) ? clothM : clothDk;
      }
      // 中央操作パネル＋光るチューニング窓
      if (lx >= 0.6 && lx <= 4.8 && lz > 2.2 && lz < 11.4) {
        if (lz > 8.4 && lz < 10.6 && lx > 1.2 && lx < 4.2) return dialGlow;
        if ((Math.abs(lx - 2.7) < 1.0) && (Math.abs(lz - 6.2) < 1.0 || Math.abs(lz - 3.6) < 1.0)) return brassM;
        return cubbyBg;
      }
      // 右側のレコード縦収納スペース（色とりどりの背表紙）
      if (lx >= 6.4 && lx <= 16.0 && lz > 1.4 && lz < 11.6) {
        const idx = Math.floor((lx - 6.4) / 1.92);
        if (idx >= 0 && idx < 5) {
          if (Math.abs((lx - 6.4) - (idx + 0.5) * 1.92) > 0.78) return cubbyBg;
          return recColors[idx];
        }
      }
      return walnutM;
    });
    // 天板の少し張り出した枠縁
    gid = 3;
    box(0, 0, 14.8, 18.8, 10.1, 0.85, woodDk);

    // 3. 天板上のレコードプレーヤー＋回転する黒LP盤＋銀トーンアーム
    gid = 4;
    box(-6.8, 0, 16.3, 8.8, 7.6, 0.9, woodDk);
    cyl(-6.8, 0, 17.0, 18.0, 6.6, 6.6, vinylM, (lx, ly, lz) => {
      if (lz < 17.7) return vinylM;
      const dx = lx + 6.8, dy = ly;
      const r = Math.hypot(dx, dy);
      if (r < 2.0) return labelRed;
      const ang = Math.atan2(dy, dx);
      if (Math.abs(Math.sin(ang * 2 - ph * 2)) > 0.93 && r > 2.8 && r < 6.1) return vinylHi;
      return vinylM;
    });
    // トーンアーム
    gid = 5;
    cyl(0.2, -5.2, 16.8, 19.0, 1.3, 1.3, brassM);
    rod([0.2, -5.2, 18.6], [-4.3, -1.6, 18.4], 0.55, brassM);
    // 右天板に置いた小さな立てかけジャケット
    gid = 6;
    box(10.0, -3.2, 18.3, 3.2, 0.85, 2.9, recColors[0]);
    box(11.1, -5.0, 18.9, 3.2, 0.85, 3.4, recColors[1]);

    // 4. スピーカー布からふわり揺れる音波弧
    const spO = scr(-9.0, 10.5, 6.8);
    for (let k = 0; k < 2; k++) {
      const r = 3 + ((Math.floor(t / 4) + k * 2) % 4);
      waves.push([spO[0] - 2 - k * 2, spO[1] + 1 + k, r]);
    }

    // 5. ターンテーブル上空へ浮かぶ音符
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      const np = scr(-5.5 + k * 5.0 + Math.sin(u * Math.PI * 2) * 2.2, 0, 20.5 + u * 11.5);
      notes.push([np[0], np[1], u > 0.7 ? noteHi : noteC]);
    }

    const LX = -0.34, LY = 0.56, LZ = 0.75, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = OUT; break; }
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
    for (const [wx, wy, r] of waves) {
      put(wx - r, wy, waveC);
      put(wx - r + 1, wy - 1, waveC);
      put(wx - r + 1, wy + 1, waveC);
    }
    for (const [nx, ny, c] of notes) {
      const pts = [[0, 0], [1, 0], [0, 1], [1, 1], [1, -1], [1, -2], [1, -3], [1, -4], [2, -4], [3, -3]];
      for (const [dx, dy] of pts) {
        for (const [ex, ey] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = nx + dx + ex, y = ny + dy + ey;
          if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
      }
      for (const [dx, dy] of pts) put(nx + dx, ny + dy, c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return vinyl_listening_console_iso;
},
function(){
const glazed_azulejo_tile_iso = (() => {
  // 青白幾何学の彩釉陶器タイル　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [36, 22, 52], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728"));
  const clayM = ramp("#b56338", 0.56);
  const clayDk = ramp("#854222", 0.58);
  const whiteM = ramp("#f0f5fc", 0.28);
  const cobaltM = ramp("#1d4eb8", 0.52);
  const azureM = ramp("#3b82e6", 0.42);
  const sheenM = flat("#ffffff");

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hitBox(p, X0, Y0) {
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] + P[i + 1] + P[i + 2];
      const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  function render(t) {
    const H = 16.5;
    // 釉薬の上を滑る斜めの白いハイライト位置
    const sweep = -28 + ((t / N) * 56);

    const prims = [
      // 1. テラコッタ素焼きの厚み土台
      {
        id: 1, bc: [0, 0, -2.2], r: 24,
        pl: [1, 0, 0, H, -1, 0, 0, H, 0, 1, 0, H, 0, -1, 0, H, 0, 0, 1, 1.8, 0, 0, -1, 6.2],
        pat: (lx, ly, lz) => (Math.floor((lx + ly) * 0.65) % 4 === 0 && lz < 0.8) ? clayDk : clayM
      },
      // 2. 上に被せた艶やかな白青の彩釉層
      {
        id: 2, bc: [0, 0, 3.0], r: 24,
        pl: [1, 0, 0, H, -1, 0, 0, H, 0, 1, 0, H, 0, -1, 0, H, 0, 0, 1, 4.4, 0, 0, -1, -1.6],
        pat: (lx, ly, lz) => {
          if (lz < 4.1) return cobaltM;
          // 艶やかな釉薬の斜めハイライト通過
          const dSh = Math.abs((lx * 0.72 + ly * 0.68) - sweep);
          if (dSh < 2.2) return sheenM;
          // 外枠コバルトライン
          const ax = Math.abs(lx), ay = Math.abs(ly);
          if (ax > H - 1.7 || ay > H - 1.7) return cobaltM;
          if (ax > H - 3.0 && ay > H - 3.0) return azureM;
          // 四隅の青い花弁飾り
          const cx = ax - (H - 4.0), cy = ay - (H - 4.0);
          if (cx > -2.8 && cy > -2.8 && Math.hypot(cx - 1.2, cy - 1.2) < 4.2) {
            if (Math.hypot(cx - 1.2, cy - 1.2) < 1.9) return cobaltM;
            return azureM;
          }
          // 中央の8芒星フラワーモザイク
          const r = Math.hypot(lx, ly);
          const ang = Math.atan2(ly, lx);
          const star = Math.abs(Math.cos(ang * 4));
          if (r < 2.4) return cobaltM;
          if (r < 4.0) return whiteM;
          if (r < 5.0 + star * 7.8) {
            if (r < 4.5 + star * 5.0) return cobaltM;
            return azureM;
          }
          return whiteM;
        }
      }
    ];

    const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.48 + 2, ry = p.r * 1.3 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hitBox(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat(hlx, hly, hlz);
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.8) { c = OUT; break; }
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
return glazed_azulejo_tile_iso;
},
function(){
const riverside_boatbuilder_shed_iso = (() => {
  // 木舟が覗く川辺の造船小屋　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [34, 20, 44], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728"));
  const stoneM = ramp("#838c9e", 0.56);
  const stoneDk = ramp("#586070", 0.58);
  const mossM = ramp("#4f9133", 0.48);
  const waterM = ramp("#2e9ec4", 0.46);
  const waterHi = flat("#9ee8ff");
  const woodWall = ramp("#9a673f", 0.54);
  const woodBeam = ramp("#664028", 0.56);
  const interior = flat("#1e1214");
  const boatM = ramp("#d97e24", 0.46);
  const boatRib = ramp("#8c4514", 0.54);
  const roofM = ramp("#4f6f91", 0.54);
  const roofDk = ramp("#334966", 0.56);
  const brassM = ramp("#ebbd46", 0.44);
  const lampOn = flat("#ffde70");
  const lampCore = flat("#fff9cf");

  let prims = [], curM = null, curT = null, nid = 0, gid = 0;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function setRot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
            p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
            p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function yprism(y0, y1, pts, mat, pat) {
    const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat();
    let cx = 0, cz = 0;
    for (const p of pts) { cx += p[0]; cz += p[1]; }
    cx /= pts.length; cz /= pts.length;
    add({ k: 0, pl, c: [cx, (y0 + y1) / 2, cz], r: 22, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r, mat) {
    add({ k: 1, q: [cx, cy, z0, z1, r], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(r, (z1 - z0) / 2), mat });
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
      const D = B * B - A * C; if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = wx / l; hny = wy / l; hnz = 0; }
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
    prims = []; curM = null; curT = null; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const lampBright = Math.sin(ph * 2) > 0 ? lampCore : lampOn;

    // 1. 川辺の石積み基礎と苔むす隅、手前にきらめく川の水縁
    gid = 1;
    box(0, 0, -2.5, 16.5, 16.0, 2.5, stoneM, (lx, ly, lz) => {
      if (lz > -0.6 && (Math.abs(lx) > 12 || Math.abs(ly) > 12)) return mossM;
      const mortar = Math.floor(lz * 0.9) % 2 === 0 && (Math.floor((lx + ly) * 0.45) % 3 === 0);
      return mortar ? stoneDk : stoneM;
    });
    // 手前側の木製スロープ桟橋＋水面帯
    gid = 2;
    box(0, 17.5, -3.2, 6.2, 3.6, 1.4, woodBeam);
    box(-10.5, 17.6, -4.0, 5.2, 3.2, 0.8, waterM, (lx, ly) => {
      const wave = Math.sin(lx * 0.7 + ly * 0.5 + ph * 2);
      return wave > 0.65 ? waterHi : waterM;
    });
    box(10.5, 17.6, -4.0, 5.2, 3.2, 0.8, waterM, (lx, ly) => {
      const wave = Math.cos(lx * 0.7 - ly * 0.5 + ph * 2);
      return wave > 0.68 ? waterHi : waterM;
    });

    // 2. 板張りの造船小屋本体（左前面に大きな開き口、暗い小屋内部と温かい側面窓）
    gid = 3;
    box(0, 0, 8.8, 13.8, 12.6, 8.8, woodWall, (lx, ly, lz) => {
      // 柱フレーム
      if (Math.abs(lx) > 12.2 && Math.abs(ly) > 11.0) return woodBeam;
      // 前面(y=+12.6)の大きな開口部
      if (ly > 12.1 && Math.abs(lx) < 7.2 && lz < 13.5) return interior;
      // 右側面(x=+13.8)の温かい小窓
      if (lx > 13.2 && Math.abs(ly) < 3.6 && lz > 6.5 && lz < 12.0) {
        if (Math.abs(ly) < 0.5 || Math.abs(lz - 9.2) < 0.5) return woodBeam;
        return lampBright;
      }
      // 縦板張り
      if (Math.floor((lx + ly + 30) * 0.55) % 2 === 0) return woodBeam;
      return woodWall;
    });

    // 3. 左右へ大きく開いた両開きの木扉
    gid = 4;
    setRot(Rz(-0.65), [-7.5, 12.6, 6.2]);
    box(-10.8, 12.6, 6.2, 3.4, 0.9, 6.2, woodWall, (lx) => (Math.floor(lx) % 2 === 0 ? woodBeam : woodWall));
    setRot(Rz(0.65), [7.5, 12.6, 6.2]);
    box(10.8, 12.6, 6.2, 3.4, 0.9, 6.2, woodWall, (lx) => (Math.floor(lx) % 2 === 0 ? woodBeam : woodWall));
    curM = null; curT = null;

    // 4. 開口部から顔を覗かせる作りかけの飴色木舟（尖った船首と内側くぼみの板張り船体）
    gid = 5;
    ell(0, 11.8, 2.2, 4.9, 8.2, 3.1, boatM, (lx, ly, lz) => {
      if (lz > 3.6 && Math.hypot(lx / 3.2, (ly - 11.2) / 5.4) < 0.78) return interior;
      if (lz > 3.4 && Math.abs(lx) < 0.65 && ly > 15.8) return boatRib;
      if (Math.floor(ly * 0.7) % 2 === 0) return boatRib;
      return boatM;
    });
    box(0, 19.6, 3.2, 0.75, 0.85, 2.6, boatRib);
    // 5. 入り口上部に温かく灯る吊り作業灯
    gid = 6;
    ell(0, 12.0, 11.4, 1.8, 1.8, 2.2, lampBright);

    // 6. 青灰スレート瓦の急勾配切妻屋根（棟梁とオーバーハング、occ <= 88%）
    gid = 7;
    yprism(-13.8, 13.8, [[-15.6, 16.0], [15.6, 16.0], [0, 28.8]], roofM, (lx, ly, lz) => {
      if (lz > 27.4) return roofDk;
      const shingle = (Math.floor(lz * 0.8) % 2 === 0 && Math.floor((ly + Math.floor(lz) * 0.5) * 0.5) % 2 === 0);
      return shingle ? roofDk : roofM;
    });

    // 7. 屋根の上でくるりと向きを変える真鍮の風見
    gid = 8;
    cyl(0, 0, 28.4, 32.4, 0.65, brassM);
    setRot(Rz(ph), [0, 0, 31.8]);
    box(0, 0, 31.8, 3.8, 0.55, 0.85, brassM);
    box(-3.3, 0, 31.8, 0.85, 0.55, 1.65, brassM);
    curM = null; curT = null;

    const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.48 + 1, ry = p.r * 1.32 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M2 = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.85;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M2) { nx = M2[0] * hnx + M2[1] * hny + M2[2] * hnz; ny = M2[3] * hnx + M2[4] * hny + M2[5] * hnz; nz = M2[6] * hnx + M2[7] * hny + M2[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = OUT; break; }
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
return riverside_boatbuilder_shed_iso;
},
function(){
const mercury_liquid_splash_fx_iso = (() => {
  // 銀の水滴が王冠状に弾ける金属波　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 51;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 鏡のような水銀クローム反射（暗紺→銀青→鏡白）
  const OUT = pack(rgb("#251728"));
  const chrome = [
    pack(rgb("#2a3554")),
    pack(rgb("#52688f")),
    pack(rgb("#93abc9")),
    pack(rgb("#cfe3f7")),
    pack(rgb("#ffffff"))
  ];
  function mercShade(nx, ny, nz) {
    // 空・地平線・鏡面ハイライトのコントラスト反射
    const band = Math.sin(nz * 4.2 + ny * 1.4 - nx * 0.9);
    const spec = Math.max(0, -nx * 0.35 + ny * 0.55 + nz * 0.78);
    const v = spec * 0.72 + (band * 0.5 + 0.5) * 0.35;
    if (v > 0.84) return chrome[4];
    if (v > 0.62) return chrome[3];
    if (v > 0.42) return chrome[2];
    if (v > 0.24) return chrome[1];
    return chrome[0];
  }

  let prims = [], nid = 0, gid = 0;
  function add(o) { o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) });
  }
  function ell(cx, cy, cz, rx, ry, rz) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) });
  }
  function rod(a, b, r) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const L = Math.hypot(ux, uy, uz) || 1;
    add({ k: 4, a, u: [ux / L, uy / L, uz / L], L, r0: r, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const a = p.a, u = p.u, L = p.L, r = p.r0;
      const wx = X0 - a[0], wy = Y0 - a[1], wz = -a[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const ex = dx - du * u[0], ey = dy - du * u[1], ez = dz - du * u[2];
      const fx = wx - wu * u[0], fy = wy - wu * u[1], fz = wz - wu * u[2];
      const A = ex * ex + ey * ey + ez * ez, B = ex * fx + ey * fy + ez * fz, C = fx * fx + fy * fy + fz * fz - r * r;
      if (A < 1e-9) return false;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = wu + s * du; if (q < 0 || q > L) return false;
      const px0 = wx + s - q * u[0], py0 = wy + s - q * u[1], pz0 = wz + s - q * u[2];
      const nl = Math.hypot(px0, py0, pz0) || 1; hnx = px0 / nl; hny = py0 / nl; hnz = pz0 / nl;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. 波紋が広がる銀白の液体水銀プール（底皿＋波リング）
    gid = 1;
    cyl(0, 0, -2.5, 0.8, 17.5 + pulse * 1.4, 15.8 + pulse * 1.2);
    cyl(0, 0, 0.4, 2.2, 11.8 + pulse * 1.8, 13.0 + pulse * 1.4);

    // 2. 中央から王冠型にぱっと跳ね上がる7本の金属スプラッシュ尖塔
    gid = 2;
    const prongs = 7;
    for (let k = 0; k < prongs; k++) {
      const a = (k / prongs) * Math.PI * 2 + 0.25;
      const hMod = 14.5 + Math.sin(ph * 2 + k * 1.7) * 4.5 + (k % 2 ? 2.5 : 0);
      const rIn = 8.4, rOut = 14.5 + pulse * 2.2;
      const x0 = Math.cos(a) * rIn, y0 = Math.sin(a) * rIn;
      const x1 = Math.cos(a) * rOut, y1 = Math.sin(a) * rOut;
      rod([x0, y0, 1.5], [x1, y1, hMod], 2.5);
      // 隣接尖塔をつなぐ滑らかな王冠の膜アーチ
      const an = ((k + 1) / prongs) * Math.PI * 2 + 0.25;
      const mx = Math.cos((a + an) * 0.5) * 9.8, my = Math.sin((a + an) * 0.5) * 9.8;
      ell(mx, my, 5.2 + pulse * 1.6, 4.4, 4.4, 3.8);
      // 王冠の先端の丸い雫こぶ
      ell(x1, y1, hMod, 2.8, 2.8, 2.9);
    }

    // 3. 先端から次々宙へ弾ける丸い銀の水滴（放物線ループ）
    for (let k = 0; k < 7; k++) {
      const u = ((t + k * 7) % 48) / 48;
      const a = (k / 7) * Math.PI * 2 + 0.55;
      const rad = 12.5 + u * 9.8;
      const z = 14.5 + u * 18.0 - u * u * 16.5;
      const dr = 2.6 - u * 0.9;
      gid = 10 + k;
      ell(Math.cos(a) * rad, Math.sin(a) * rad, z, dr, dr, dr);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.48 + 1, ry = p.r * 1.3 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id;
          col[i] = mercShade(hnx, hny, hnz);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.4) { c = OUT; break; }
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
return mercury_liquid_splash_fx_iso;
},
function(){
const crystal_lattice_cube_iso = (() => {
  // 球と棒で組んだ食塩の結晶格子　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [28, 14, 46], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.3), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff")), GOLD = pack(rgb("#ffe866"));
  const purpleM = ramp("#9945d9", 0.58);
  const greenM = ramp("#30bd58", 0.56);
  const rodM = ramp("#a8bdd6", 0.52);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function xform(M, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2],
            M[3] * p[0] + M[4] * p[1] + M[5] * p[2],
            M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  }

  // 食塩結晶の8頂点ノード（紫と緑がすべての辺で交互）＋12本の金属棒（occ ~83%）
  const S = 11.4;
  const nodes = [];
  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        nodes.push({ p: [x * S, y * S, z * S], kind: ((x + 1) / 2 + (y + 1) / 2 + (z + 1) / 2) % 2 });
      }
    }
  }
  const edges = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.abs(nodes[i].p[0] - nodes[j].p[0]) + Math.abs(nodes[i].p[1] - nodes[j].p[1]) + Math.abs(nodes[i].p[2] - nodes[j].p[2]);
      if (Math.abs(d - S * 2) < 0.1) edges.push([i, j]);
    }
  }

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const dx = 1, dy = 1, dz = 1;
    if (p.k === 2) {
      const c = p.c, r = p.r0;
      const x = X0 - c[0], y = Y0 - c[1], z = -c[2];
      const A = 3, B = x + y + z, C = x * x + y * y + z * z - r * r;
      const D = B * B - A * C; if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      hnx = (x + hs) / r; hny = (y + hs) / r; hnz = (z + hs) / r;
      return true;
    } else {
      const a = p.a, u = p.u, L = p.L, r = p.r0;
      const wx = X0 - a[0], wy = Y0 - a[1], wz = -a[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const ex = dx - du * u[0], ey = dy - du * u[1], ez = dz - du * u[2];
      const fx = wx - wu * u[0], fy = wy - wu * u[1], fz = wz - wu * u[2];
      const A = ex * ex + ey * ey + ez * ez, B = ex * fx + ey * fy + ez * fz, C = fx * fx + fy * fy + fz * fz - r * r;
      if (A < 1e-9) return false;
      const D = B * B - A * C; if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const q = wu + hs * du; if (q < 0 || q > L) return false;
      const px0 = wx + hs - q * u[0], py0 = wy + hs - q * u[1], pz0 = wz + hs - q * u[2];
      const nl = Math.hypot(px0, py0, pz0) || 1; hnx = px0 / nl; hny = py0 / nl; hnz = pz0 / nl;
      return true;
    }
  }

  function render(t) {
    const ph = (t / N) * Math.PI * 2;
    const M = mul(Rz(Math.sin(ph) * 0.42), Rx(Math.cos(ph) * 0.28));
    const pts = nodes.map(n => xform(M, n.p));

    const prims = [];
    // 12本の接続棒
    edges.forEach(([i, j], idx) => {
      const a = pts[i], b = pts[j];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz) || 1;
      prims.push({ k: 4, a, u: [ux / L, uy / L, uz / L], L, r0: 1.7, bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + 1.8, id: 100 + idx, mat: rodM });
    });
    // 8個の交互イオン球（紫・緑）
    pts.forEach((p, idx) => {
      const isGreen = nodes[idx].kind === 1;
      prims.push({ k: 2, c: p, bc: p, r0: isGreen ? 5.3 : 4.7, r: isGreen ? 5.3 : 4.7, id: 1 + idx, mat: isGreen ? greenM : purpleM });
    });

    // 光源も緩やかに巡らせて球体の光沢移動を見せる
    const LX = -0.35 + Math.cos(ph) * 0.35;
    const LY = 0.56 + Math.sin(ph) * 0.22;
    const LZ = 0.72;
    const LL = Math.hypot(LX, LY, LZ);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.48 + 1, ry = p.r * 1.3 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) { c = OUT; break; }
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
    // 最も手前上にある球に小さく煌めくハイライト星
    let best = pts[0];
    for (const p of pts) if (p[2] > best[2]) best = p;
    const spX = Math.round(OX + best[0] - best[1] - 2);
    const spY = Math.round(OY + (best[0] + best[1]) * 0.5 - best[2] - 2);
    if ((t % 24) < 5) {
      const r = [0, 1, 2, 1, 0][t % 24];
      for (let k = -r; k <= r; k++) {
        put(spX + k, spY, Math.abs(k) === r ? GOLD : WHITE);
        put(spX, spY + k, Math.abs(k) === r ? GOLD : WHITE);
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
return crystal_lattice_cube_iso;
}
]);
