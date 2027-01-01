window.pixelBatch("8811-iso",[
function(){
const food_shrimp_gratin_iso = (() => {
  // えびグラタン　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 51, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 97.3 + b * 223.9) * 35129.7;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const BUB_E = hx("#8f4216"), BUB_M = hx("#ffe48c");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid, s: strong });
  }
  function ovalSlab(cx, cy, z0, z1, rx, ry, mat, pat) {
    const pts = [];
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    prims.push({ k: 0, pl, c: [cx, cy, (z0+z1)/2], r: Math.hypot(rx, ry, (z1-z0)/2), mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const dishR = ramp("#e6edf5", 0.36), fluteR = ramp("#c6d3e0", 0.4), burnR = ramp("#a35c2c", 0.48);
  const cheeseR = ramp("#e8a238", 0.48), cheeseDk = ramp("#944618", 0.56), cheeseHi = ramp("#ffe07d", 0.34);
  const shrimpR = ramp("#f06848", 0.44), shrimpBand = ramp("#ffdfd0", 0.25), macR = ramp("#f0dfb4", 0.32), parsR = ramp("#4ea640", 0.46);

  // Fluted oval white porcelain gratin baking dish with twin side ear handles
  grp(() => {
    box(-21.2, 0, 9.2, 3.6, 5.4, 1.3, dishR);
    box(21.2, 0, 9.2, 3.6, 5.4, 1.3, dishR);
    ovalSlab(0, 0, 0, 10.6, 19.6, 14.5, dishR, (x, y, z) => {
      if (z < 10.1) {
        const a = Math.atan2(y, x);
        return Math.sin(a * 22) > 0.35 ? fluteR : dishR;
      }
      const d = Math.hypot(x / 19.6, y / 14.5);
      if (d > 0.85) return hsh(Math.floor(x), Math.floor(y)) > 0.8 ? burnR : dishR;
      const bub = Math.sin(x * 0.72) * Math.cos(y * 0.82);
      const toast = hsh(Math.floor(x / 2), Math.floor(y / 2));
      if (d > 0.72 || toast < 0.28) return cheeseDk;
      return bub > 0.32 ? cheeseHi : cheeseR;
    });
    // Flared top lip molding ring
    ovalSlab(0, 0, 9.6, 11.4, 20.6, 15.4, dishR, (x, y, z) => {
      const d = Math.hypot(x / 20.6, y / 15.4);
      if (d < 0.83) return null;
      return hsh(Math.floor(x), Math.floor(y)) > 0.82 ? burnR : dishR;
    });
  });

  // Plump curled coral-red shrimp + peeking macaroni tubes + center parsley sprig
  function shrimp(cx, cy, cz, dir) {
    grp(() => {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const a = dir * (t * 2.5 - 1.1);
        const rad = 4.2;
        const x = cx + Math.cos(a) * rad * dir;
        const y = cy + Math.sin(a) * rad * 0.82;
        const z = cz + Math.sin(t * Math.PI) * 1.6;
        const r = 2.4 - t * 0.85;
        ell(x, y, z, r, r, r * 0.85, (i % 3 === 1) ? shrimpBand : shrimpR);
      }
    }, true);
  }
  shrimp(-6.2, -1.8, 12.0, -1);
  shrimp(6.4, 1.5, 11.8, 1);

  // Peeking macaroni tubes
  grp(() => {
    ell(-9.5, 5.2, 11.2, 3.0, 1.8, 1.6, macR);
    ell(9.2, -4.8, 11.2, 3.0, 1.8, 1.6, macR);
    ell(-1.0, 7.2, 11.0, 2.8, 1.7, 1.6, macR);
    // Fresh green parsley sprig center
    ell(0, -1.2, 12.4, 1.9, 1.5, 1.0, parsR);
    ell(1.4, 0.2, 12.2, 1.4, 1.3, 0.9, parsR);
  }, true);

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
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
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const bubs = [scr(-11, -5, 11.2), scr(2, -7, 11.2), scr(12, 3, 11.2), scr(-4, 8, 11.2)];
  const seq = [0, 0, 1, 2, 2, 3, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0];
  const st1 = scr(-11, -1, 15), st2 = scr(0, -1, 17), st3 = scr(11, 1, 15);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function bubble(x, y, ph) {
    if (ph === 0) return;
    if (ph === 1) { put(x, y, BUB_M); put(x + 1, y, BUB_E); }
    else if (ph === 2) {
      for (const [dx, dy] of [[-1,0],[0,-1],[1,-1],[2,0],[1,1],[0,1]]) put(x + dx, y + dy, BUB_E);
      put(x, y, WHITE); put(x + 1, y, BUB_M);
    } else {
      put(x - 1, y - 1, BUB_M); put(x + 1, y - 1, BUB_M); put(x, y + 1, BUB_E);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    bubble(bubs[0][0], bubs[0][1], seq[f % 16]);
    bubble(bubs[1][0], bubs[1][1], seq[(f + 6) % 16]);
    bubble(bubs[2][0], bubs[2][1], seq[(f + 11) % 16]);
    bubble(bubs[3][0], bubs[3][1], seq[(f + 3) % 16]);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 18, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_shrimp_gratin_iso;
},
function(){
const food_beef_stew_iso = (() => {
  // ビーフシチュー　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 16, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const BR_RIM = hx("#c9724e"), BR_HI = hx("#ffe3b8");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid, s: strong });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), mat, pat, id: gid || ++nid, s: strong });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const potR = ramp("#b0323e", 0.54), potRimR = ramp("#e8dbd0", 0.34);
  const stewR = ramp("#59281b", 0.58), stewDk = ramp("#331510", 0.55);
  const beefR = ramp("#692e20", 0.54), beefHi = ramp("#8f4630", 0.45);
  const carrotR = ramp("#f07829", 0.42), potatoR = ramp("#e8c87e", 0.36);
  const brocR = ramp("#4ea345", 0.48), brocHi = ramp("#8ad169", 0.35);

  // Burgundy enameled cast-iron cocotte side ear handles
  box(-20.4, 0, 14.5, 3.8, 4.4, 1.5, potR);
  box(20.4, 0, 14.5, 3.8, 4.4, 1.5, potR);

  // Sturdy enameled pot body with creamy rim lip & velvety deep brown demi-glace
  tube(0, 0, 0, 20.4, 16.5, 19.0, 2.2, 17.5, potR, (x, y, z, i, nz) => {
    if (i) return nz > 0.7 ? (Math.hypot(x, y) > 13 ? stewDk : stewR) : potRimR;
    if (z > 19.2) return potRimR;
    if (z > 13.0 && z < 14.2) return ramp("#d9595e", 0.42);
    return potR;
  });

  // Hearty stew chunks floating in the demi-glace
  grp(() => {
    // Braised beef chunks
    ell(-5.8, -1.2, 18.6, 5.2, 4.6, 3.2, beefR, (x, y) => Math.sin(x * 1.1 - y * 0.6) > 0.35 ? beefHi : beefR);
    ell(6.2, 3.8, 18.4, 4.6, 4.0, 2.8, beefR);
    // Glazed orange carrot rounds
    ell(1.2, -6.2, 18.4, 3.2, 3.0, 2.2, carrotR);
    ell(-8.2, 6.2, 18.2, 3.0, 2.8, 2.0, carrotR);
    // Golden potato wedge
    ell(1.8, 7.0, 18.2, 3.6, 2.9, 2.1, potatoR);
    // Vibrant green broccoli florets cluster
    ell(8.2, -5.2, 18.8, 2.8, 2.8, 2.5, brocHi);
    ell(10.6, -3.2, 18.4, 2.4, 2.4, 2.2, brocR);
    ell(6.2, -7.2, 18.3, 2.3, 2.3, 2.0, brocR);
  }, true);

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  // Elegant heavy-cream swirl spiral resting on the dark demi-glace surface
  const creamPts = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const a = t * Math.PI * 2.15 - 0.5;
    const rad = 1.8 + t * 10.6;
    const p = scr(Math.cos(a) * rad, Math.sin(a) * rad, 18.2);
    creamPts.push(p);
    if (sbuf[p[1] * size + p[0]]) sbuf[p[1] * size + p[0]] = WHITE;
  }

  const smb = [scr(-11, -3, 18.2), scr(10, 8, 18.2), scr(-1, 11, 18.2)];
  const seq = [0, 0, 1, 2, 2, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const st1 = scr(-10, -2, 23), st2 = scr(0, 0, 25), st3 = scr(10, 1, 22);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function simmer(x, y, st) {
    if (st === 0) return;
    if (st === 1) put(x, y, BR_RIM);
    else if (st === 2) { put(x, y, BR_HI); put(x + 1, y, BR_RIM); put(x, y + 1, BR_RIM); }
    else { put(x - 1, y - 1, BR_RIM); put(x + 1, y - 1, BR_RIM); put(x, y + 1, BR_RIM); }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.1);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Warm shimmer pulse traveling smoothly along the cream swirl
    const hiIdx = Math.floor((f / N) * creamPts.length);
    for (let k = 0; k < 4; k++) {
      const p = creamPts[(hiIdx + k) % creamPts.length];
      put(p[0], p[1], BR_HI);
    }
    simmer(smb[0][0], smb[0][1], seq[f % 16]);
    simmer(smb[1][0], smb[1][1], seq[(f + 8) % 16]);
    simmer(smb[2][0], smb[2][1], seq[(f + 12) % 16]);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 18, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_beef_stew_iso;
},
function(){
const food_minestrone_iso = (() => {
  // ミネストローネ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.2), mix(b, L, 0.36)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const OIL_W = hx("#fff2c2"), OIL_O = hx("#ffab6b"), COUT = hx("#3b1214");
  const BEAN_A = hx("#fffaf0"), BEAN_B = hx("#ebe2cf"), BEAN_C = hx("#cfc2ab");
  const CAR_A = hx("#ffae61"), CAR_B = hx("#ed7528"), CAR_C = hx("#b54218");
  const ZUC_A = hx("#9ee070"), ZUC_B = hx("#4da642"), ZUC_C = hx("#245928");
  const PAS_A = hx("#fff0bd"), PAS_B = hx("#f2cf7c"), PAS_C = hx("#c49642");
  const PAR_A = hx("#92e06e"), PAR_B = hx("#54b349"), PAR_C = hx("#235c28");

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), mat, pat, id: gid || ++nid, s: strong });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const bowlR = ramp("#e8eef4", 0.36), stripeR = ramp("#d96545", 0.45);
  const soupR = ramp("#c4331f", 0.44), soupEdgeR = ramp("#8a1814", 0.52);
  const woodR = ramp("#b07442", 0.48);

  // Charming wooden soup spoon leaning behind right side of bowl
  grp(() => {
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = 6.0 + t * 11.5, y = -6.0 - t * 10.5, z = 19.0 + t * 16.0;
      ell(x, y, z, 1.8, 1.5, 1.6, woodR);
    }
    ell(17.5, -16.5, 35.0, 2.4, 2.0, 1.8, woodR);
  }, true);

  // Pedestal foot ring + white ceramic soup bowl with terracotta band & rich tomato broth
  tube(0, 0, 0, 4.0, 10.6, 10.0, 2.0, 0, bowlR);
  tube(0, 0, 3.6, 21.5, 11.8, 20.5, 2.2, 18.4, bowlR, (x, y, z, i, nz) => {
    if (i) return nz > 0.7 ? (Math.hypot(x, y) > 15.2 ? soupEdgeR : (Math.hypot(x, y) < 8 ? soupR : ramp("#d93e24", 0.42))) : bowlR;
    if (z > 12.2 && z < 14.0) return stripeR;
    return bowlR;
  });

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const ptsBean = [scr(-9, -2, 19), scr(8, 4, 19), scr(-1, 8, 19)];
  const ptsCar = [scr(-2, -9, 19), scr(10, -2, 19), scr(-10, 6, 19)];
  const ptsZucc = [scr(-6, 4, 19), scr(4, -7, 19), scr(5, 8, 19)];
  const ptsPas = [scr(1, 1, 19), scr(-7, -6, 19), scr(6, -1, 19)];
  const ptsPar = [scr(-2, -2, 19), scr(4, 3, 19), scr(0, -6, 19)];
  const oils = [scr(-12, -3, 19), scr(-1, 11, 19), scr(12, 2, 19)];
  const st1 = scr(-10, -2, 23), st2 = scr(-1, 0, 25), st3 = scr(8, 1, 22);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function bean(x, y) {
    put(x-1, y, BEAN_B); put(x, y-1, BEAN_A); put(x+1, y-1, BEAN_A); put(x+2, y-1, BEAN_A);
    put(x+2, y, BEAN_C); put(x+2, y+1, BEAN_C); put(x+1, y+1, BEAN_C); put(x, y+1, BEAN_B);
    put(x-1, y+1, BEAN_C); put(x, y, BEAN_A); put(x+1, y, BEAN_B);
  }
  function cube(x, y, a, b, c) {
    for (let dy = -2; dy <= 1; dy++) for (let dx = -1; dx <= 2; dx++) put(x+dx, y+dy, dy <= -1 ? a : dx >= 1 ? c : b);
  }
  function pasta(x, y) {
    put(x-2, y, PAS_B); put(x-1, y-1, PAS_A); put(x, y-1, PAS_A); put(x+1, y, PAS_B);
    put(x, y+1, PAS_C); put(x-1, y+1, PAS_C); put(x, y, COUT);
  }
  function pars(x, y) { put(x, y, PAR_C); put(x+1, y, PAR_B); put(x, y-1, PAR_A); }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    const b1 = Math.sin(f * Math.PI / 12) > 0.35 ? 1 : 0;
    const b2 = Math.sin(f * Math.PI / 12 + 2.1) > 0.35 ? 1 : 0;
    const b3 = Math.sin(f * Math.PI / 12 + 4.2) > 0.35 ? 1 : 0;
    bean(ptsBean[0][0], ptsBean[0][1] + b1); bean(ptsBean[1][0], ptsBean[1][1] + b2); bean(ptsBean[2][0], ptsBean[2][1] + b3);
    cube(ptsCar[0][0], ptsCar[0][1] + b2, CAR_A, CAR_B, CAR_C);
    cube(ptsCar[1][0], ptsCar[1][1] + b3, CAR_A, CAR_B, CAR_C);
    cube(ptsCar[2][0], ptsCar[2][1] + b1, CAR_A, CAR_B, CAR_C);
    cube(ptsZucc[0][0], ptsZucc[0][1] + b3, ZUC_A, ZUC_B, ZUC_C);
    cube(ptsZucc[1][0], ptsZucc[1][1] + b1, ZUC_A, ZUC_B, ZUC_C);
    cube(ptsZucc[2][0], ptsZucc[2][1] + b2, ZUC_A, ZUC_B, ZUC_C);
    pasta(ptsPas[0][0], ptsPas[0][1] + b2); pasta(ptsPas[1][0], ptsPas[1][1] + b1); pasta(ptsPas[2][0], ptsPas[2][1] + b3);
    pars(ptsPar[0][0], ptsPar[0][1] + b1); pars(ptsPar[1][0], ptsPar[1][1] + b3); pars(ptsPar[2][0], ptsPar[2][1] + b2);

    const p = f % 24;
    put(oils[0][0], oils[0][1], p < 12 ? OIL_W : OIL_O);
    put(oils[1][0], oils[1][1], p >= 8 && p < 20 ? OIL_W : OIL_O);
    put(oils[2][0], oils[2][1], p >= 14 ? OIL_W : OIL_O);

    const mist = [];
    drawSteam(mist, st1, 15, f, 0);
    drawSteam(mist, st2, 16, f, 2);
    drawSteam(mist, st3, 14, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_minestrone_iso;
},
function(){
const food_anpan_sesame_iso = (() => {
  // つぶあんぱん　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3"), GOLD = hx("#fff2b0");

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const glazeR = ramp("#d9862c", 0.52), glazeHi = ramp("#ffce6e", 0.36);
  const skirtR = ramp("#e8bd6d", 0.38);
  const dimpleR = ramp("#a8521c", 0.48), beanR = ramp("#4a1b2b", 0.52);
  const seedDark = hx("#17111e"), seedMid = hx("#3d3347"), seedHi = hx("#9e92a8");

  function hitEll(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0])/rx, y = (Y0 - c[1])/ry, z = -c[2]/rz, ex = 1/rx, ey = 1/ry, ez = 1/rz;
    const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
    if (D < 0) return null;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
    return [s, nx/l, ny/l, nz/l, X0 + s, Y0 + s, s];
  }

  function bakeBun(sq) {
    const r = 20.6 + sq * 0.9;
    const h = 15.2 - sq * 0.7;
    const cz = 8.4 - sq * 0.4;
    const prims = [];
    // Pale golden baked lower skirt ring
    prims.push({ c: [0, 0, cz - 2.6], e: [r * 0.98, r * 0.98, 6.2], r: r, id: 1, s: false, pat: () => skirtR });
    // Main glossy domed chestnut-amber sweet bun
    prims.push({ c: [0, 0, cz], e: [r, r, h], r: r, id: 1, s: false, pat: (x, y, z) => {
      if (z < cz - 2.2) return skirtR;
      const d = Math.hypot(x, y);
      if (d < 7.0 && z > cz + h * 0.65) return d < 3.2 ? beanR : dimpleR;
      if (x < -3 && y > -3 && d > 7 && d < 15 && z > cz + h * 0.32) return glazeHi;
      return glazeR;
    }});
    // Recessed golden-brown pressed dimple rim with hint of sweet bean filling
    prims.push({ c: [0, 0, cz + h * 0.88], e: [6.8, 6.8, 1.3], r: 7.2, id: 2, s: false, pat: (x, y) => Math.hypot(x, y) < 3.0 ? beanR : dimpleR });

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
      const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const hit = hitEll(p, X0, Y0);
          if (!hit) continue;
          const dv = X0 + Y0 + 3 * hit[0];
          if (dv <= dep[i]) continue;
          const rm = p.pat(hit[4], hit[5], hit[6]);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = rm[shade((hit[1] * LX + hit[2] * LY + hit[3] * LZ) / LL)];
          lin[i] = rm[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    // Crisp high-contrast black sesame seeds scattered across the pressed top dimple
    const sc = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
    const sPts = [[-4.8,-2.8],[-1.2,-4.6],[3.2,-3.2],[-5.2,1.6],[-1.4,0.8],[3.8,1.2],[-2.8,4.6],[2.2,4.4],[0.5,-1.8],[6.2,-0.6],[-0.2,2.6],[4.6,-1.6]];
    for (let idx = 0; idx < sPts.length; idx++) {
      const p = sc(sPts[idx][0], sPts[idx][1], cz + h * 0.98);
      buf[p[1] * size + p[0]] = seedDark;
      buf[p[1] * size + p[0] + 1] = seedMid;
      if (idx % 3 === 0) buf[(p[1] - 1) * size + p[0]] = seedHi;
      else buf[(p[1] + 1) * size + p[0]] = seedDark;
    }
    return new Uint32Array(buf);
  }

  // Pre-bake 3 gentle pillowy vertical breathing bounce states
  const states = [bakeBun(-0.9), bakeBun(0), bakeBun(0.9)];
  const sp1 = [Math.round(OX - 13), Math.round(OY - 20)], sp2 = [Math.round(OX + 14), Math.round(OY - 16)];
  const st1 = [Math.round(OX - 12), Math.round(OY - 25)], st2 = [Math.round(OX), Math.round(OY - 29)], st3 = [Math.round(OX + 12), Math.round(OY - 24)];

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? GOLD : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const wave = Math.sin(f * Math.PI / 12);
    buf.set(states[wave > 0.55 ? 2 : wave < -0.55 ? 0 : 1]);

    const tA = (f - 6 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 30 + N) % N;
    if (tB < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][tB]);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 17, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_anpan_sesame_iso;
},
function(){
const food_salt_butter_roll_iso = (() => {
  // 塩パン　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const GL_ICE = hx("#d6f0ff"), GL_BUT = hx("#fff2a6");

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const crustR = ramp("#e0993e", 0.5), crustHi = ramp("#ffd075", 0.34), doughR = ramp("#f5daa0", 0.32);
  const butterR = ramp("#f7c43e", 0.25), saltR = ramp("#eef4fa", 0.22);

  // Subtle golden melted butter pool nestled beneath the front crease of the roll
  ell(0, 6.2, 1.0, 9.8, 3.8, 0.9, butterR);

  // Classic 3D crescent-shaped rolled butter bread (7 overlapping tapered dough bands)
  const bands = [
    [-19.5, 9.2, 4.2, 4.8, 4.2, 3.8],
    [-13.5, 4.0, 6.2, 6.0, 6.2, 5.8],
    [-7.2, 0.0, 8.2, 6.8, 8.2, 7.6],
    [0.0, -1.6, 9.6, 7.8, 9.8, 8.8],
    [7.2, 0.0, 8.2, 6.8, 8.2, 7.6],
    [13.5, 4.0, 6.2, 6.0, 6.2, 5.8],
    [19.5, 9.2, 4.2, 4.8, 4.2, 3.8]
  ];
  for (let idx = 0; idx < bands.length; idx++) {
    const [bx, by, bz, rx, ry, rz] = bands[idx];
    const isCenter = idx === 3;
    grp(() => {
      ell(bx, by, bz, rx, ry, rz, isCenter ? crustHi : crustR, (x, y, z) => {
        if (!isCenter && z < bz - rz * 0.48) return doughR;
        if (Math.abs(x - bx) < rx * 0.45 && z < bz - rz * 0.62) return butterR;
        return isCenter && z > bz + rz * 0.35 ? crustHi : crustR;
      });
    }, true);
  }
  // Cute tucked rolled dough flap seam on top crest
  grp(() => {
    ell(0, -1.4, 17.8, 4.6, 3.2, 1.6, crustHi);
  }, true);

  // Crisp faceted sparkling rock salt crystals resting along upper ridge
  const salts = [[-8.5, 1.2, 15.6], [-3.2, -1.0, 18.8], [2.4, -0.4, 19.0], [7.8, 1.4, 15.4], [-0.4, 4.2, 16.2], [4.5, 4.6, 14.4]];
  grp(() => {
    for (const [sx, sy, sz] of salts) box(sx, sy, sz, 1.35, 1.35, 1.05, saltR);
  }, true);

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const sp1 = scr(-3.2, -1.0, 19.6), sp2 = scr(7.8, 1.4, 16.4), sp3 = scr(-0.4, 4.2, 17.0);
  const bp1 = scr(-3.2, 8.2, 1.2), bp2 = scr(3.8, 7.6, 1.2);
  const st1 = scr(-11, 2, 18), st2 = scr(0, -1, 22), st3 = scr(11, 3, 18);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r, c) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Sparkling rock salt crystal twinkles
    const tA = (f - 4 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 3, 2, 1, 0, 0][tA], GL_ICE);
    const tB = (f - 20 + N) % N;
    if (tB < 8) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 1, 0, 0][tB], GL_ICE);
    const tC = (f - 36 + N) % N;
    if (tC < 7) star(sp3[0], sp3[1], [0, 1, 2, 2, 1, 0, 0][tC], GL_BUT);

    // Warm buttery sheen pulsing along melted butter base pool
    if ((f % 24) < 12) { put(bp1[0], bp1[1], WHITE); put(bp2[0], bp2[1], GL_BUT); }

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 18, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_salt_butter_roll_iso;
},
function(){
const drink_iced_matcha_latte_iso = (() => {
  // アイス抹茶ラテ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 46], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GL_G = hx("#c8ffad");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s; hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, C = ux*ux + uy*uy - r*r, D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq)/A, sb = (-B + sq)/A;
      let za = (q[2] - oz)/dz, zb = (q[3] - oz)/dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1; hnx = x/l; hny = y/l; hnz = 0; }
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const glassR = ramp("#b8d0e3", 0.38), glassHi = ramp("#eef8ff", 0.2);
  const milkR = ramp("#f0f3f7", 0.28), mixR = ramp("#8bc979", 0.38);
  const matchaR = ramp("#2e7a34", 0.52);
  const matchaTopR = (() => {
    const b = rgb("#328238"), D = [22, 48, 28], L = [156, 224, 128];
    return [mix(b, D, 0.5), mix(b, D, 0.22), b, mix(b, L, 0.16), mix(b, L, 0.3)].map(pack);
  })();
  const iceR = ramp("#cceee0", 0.32), strawR = ramp("#3d9954", 0.48), holeR = ramp("#14331d", 0.5);

  function bakeState(bob) {
    const prims = [];
    let gid = 0;
    const addBox = (cx, cy, cz, a, b, c, M, mat, id, s) => {
      const t = [cx-(M[0]*cx+M[1]*cy+M[2]*cz), cy-(M[3]*cx+M[4]*cy+M[5]*cz), cz-(M[6]*cx+M[7]*cy+M[8]*cz)];
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      prims.push({ k: 0, pl, c: [cx, cy, cz], bc: [cx, cy, cz], r: Math.hypot(a, b, c), M, t, mat, id, s });
    };

    // Tapered clear plastic iced cafe cup showing 2-layer matcha & milk inside
    gid++;
    prims.push({
      k: 3, c: [0, 0, 17], bc: [0, 0, 17], q: [0, 0, 0, 34, 11.4, 4.4/34, 1.5, 31.2], r: 24, M: null, t: null, id: gid, s: false, tag: 0,
      pat: (x, y, z, i, nz) => {
        if (i) return nz > 0.7 ? matchaTopR : glassR;
        if (z < 2.6 || z > 32.0) return glassHi;
        // Glossy vertical cup reflection streak on front-left wall
        const ang = Math.atan2(y, x);
        if (ang > 1.75 && ang < 2.08 && z > 5 && z < 30) return glassHi;
        const swirl = Math.sin(ang * 3.0) * 2.2 + Math.cos(ang * 2.0) * 1.1;
        const border = 16.5 + swirl;
        if (z > border + 1.8) return matchaR;
        if (z > border - 2.0) return mixR;
        return milkR;
      }
    });
    // Snap-on clear flat lip rim ring around cup top (hollow center so matcha shows through!)
    prims.push({
      k: 3, c: [0, 0, 33.4], bc: [0, 0, 33.4], q: [0, 0, 32.2, 34.4, 16.4, 0, 1.7, 32.2], r: 17, M: null, t: null, id: gid, s: true, tag: 0,
      pat: (x, y, z, i) => i ? null : glassHi
    });

    // Translucent faceted ice cubes floating & gently bobbing at the matcha meniscus
    gid++;
    addBox(-4.8, 2.2, 31.8 + bob, 3.6, 3.4, 3.0, mul(Rz(0.45), Rx(0.28)), iceR, gid, true);
    gid++;
    addBox(4.4, -2.5, 32.0 - bob * 0.6, 3.3, 3.2, 2.8, mul(Rz(-0.5), Rx(-0.22)), iceR, gid, true);
    gid++;
    addBox(-1.2, -5.6, 31.4 + bob * 0.5, 2.8, 2.8, 2.6, mul(Rz(0.2), Rx(0.32)), iceR, gid, true);

    // Crisp angled green cafe straw emerging cleanly through top opening
    gid++;
    const sm = mul(Rz(-0.45), Rx(0.26));
    const sp = [2.4, -1.0, 31.0];
    const st = [sp[0]-(sm[0]*sp[0]+sm[1]*sp[1]+sm[2]*sp[2]), sp[1]-(sm[3]*sp[0]+sm[4]*sp[1]+sm[5]*sp[2]), sp[2]-(sm[6]*sp[0]+sm[7]*sp[1]+sm[8]*sp[2])];
    prims.push({
      k: 1, c: [2.4, -1.0, 41.0], bc: [sp[0] + sm[2]*10, sp[1] + sm[5]*10, sp[2] + sm[8]*10],
      q: [2.4, -1.0, 30.0, 52.0, 2.2], r: 12, M: sm, t: st, id: gid, s: true, tag: 0,
      pat: (x, y, z) => z > 51.6 && Math.hypot(x - 2.4, y + 1.0) < 1.35 ? holeR : strawR
    });

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const band = [];
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
      const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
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
          const M = p.M;
          const nx = M ? M[0]*hnx + M[1]*hny + M[2]*hnz : hnx;
          const ny = M ? M[3]*hnx + M[4]*hny + M[5]*hnz : hny;
          const nz = M ? M[6]*hnx + M[7]*hny + M[8]*hnz : hnz;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
          if (r === mixR) band.push(i);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    return { img: new Uint32Array(buf), band };
  }

  const states = [bakeState(-0.7), bakeState(0), bakeState(0.7)];
  const sp1 = [Math.round(OX - 8), Math.round(OY - 29)], sp2 = [Math.round(OX + 8), Math.round(OY - 14)];

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? GL_G : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const wave = Math.sin(f * Math.PI / 24);
    const st = states[wave > 0.35 ? 2 : wave < -0.35 ? 0 : 1];
    buf.set(st.img);

    // Shimmer wave gliding across marbled matcha-milk band
    const sw = (f % 24) * 1.6 - 4;
    const bd = st.band;
    for (let k = 0; k < bd.length; k++) {
      const i = bd[k], x = i % size;
      if (Math.abs((x - 24) - sw) < 1.3) buf[i] = GL_G;
    }

    const tA = (f - 6 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 28 + N) % N;
    if (tB < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][tB]);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_matcha_latte_iso;
},
function(){
const drink_hojicha_latte_iso = (() => {
  // ほうじ茶ラテ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 59, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 46], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 83.7 + b * 227.3) * 26519.1;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3"), WARM = hx("#fae8c8");

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), mat, pat, id: gid || ++nid, s: strong });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const glazeR = (() => {
    const b = rgb("#d8cab8"), D = [62, 42, 54], L = [255, 248, 236];
    return [mix(b, D, 0.5), mix(b, D, 0.24), b, mix(b, L, 0.18), mix(b, L, 0.36)].map(pack);
  })();
  const speckR = ramp("#9d8875", 0.44);
  const clayR = ramp("#966c50", 0.5), clayDk = ramp("#634330", 0.5);
  const teaR = ramp("#7d4624", 0.54), foamR = ramp("#f7f1e8", 0.22), artR = ramp("#945a34", 0.45);

  // Sturdy 3D curved stoneware mug handle projecting along +x
  grp(() => {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const a = -Math.PI * 0.48 + t * Math.PI * 0.96;
      const x = 15.2 + Math.cos(a) * 8.2;
      const z = 14.2 + Math.sin(a) * 7.8;
      ell(x, 0, z, 2.5, 2.6, 2.5, glazeR);
    }
  }, true);

  // Cozy wide rounded stoneware cafe mug with unglazed speckled clay base & hojicha latte art
  tube(0, 0, 0, 26.8, 13.8, 16.4, 2.2, 23.8, glazeR, (x, y, z, i, nz) => {
    if (i) {
      if (nz < 0.7) return glazeR;
      const d = Math.hypot(x, y);
      if (d > 10.6) return teaR;
      // Delicate roasted tea microfoam heart swirl & powder dust
      if (Math.abs(x - 1.2) + Math.abs(y) < 3.6 && Math.hypot(x + 1.0, y) > 1.8) return artR;
      if (d < 8.5 && hsh(Math.floor(x * 1.4), Math.floor(y * 1.4)) > 0.87) return teaR;
      const sw = Math.sin(Math.atan2(y, x) * 2 + d * 0.42);
      return sw < -0.58 ? artR : foamR;
    }
    const drip = 7.2 + Math.sin(Math.atan2(y, x) * 7) * 0.9;
    if (z < drip) return hsh(Math.floor(x * 1.5), Math.floor(z * 1.5)) > 0.85 ? clayDk : clayR;
    return hsh(Math.floor(x * 2), Math.floor(z * 2)) > 0.94 ? speckR : glazeR;
  });

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  const foamPx = [];
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
        if (r === foamR) foamPx.push(i);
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const sp = scr(-3, -3, 25);
  const st1 = scr(-8, -2, 28), st2 = scr(0, 0, 30), st3 = scr(8, 1, 28);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.1);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Soft velvety sheen breathing over microfoam swirl
    const sw = (f % 24) * 1.4 - 6;
    for (let k = 0; k < foamPx.length; k++) {
      const i = foamPx[k], x = i % size;
      if (Math.abs((x - 29) - sw) < 1.3) buf[i] = WHITE;
    }
    if ((f % 24) < 10) put(sp[0], sp[1], WARM);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 18, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hojicha_latte_iso;
},
function(){
const drink_chai_latte_iso = (() => {
  // チャイラテ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 60, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 46], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 71.9 + b * 197.3) * 29147.7;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3"), WARM = hx("#ffdb9e");

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), M: null, t: null, mat, pat, id: gid || ++nid, s: strong });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), M: null, t: null, mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s; hin = false;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, C = ux*ux + uy*uy - r*r, D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq)/A, sb = (-B + sq)/A;
      let za = (q[2] - oz)/dz, zb = (q[3] - oz)/dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1; hnx = x/l; hny = y/l; hnz = 0; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const mugR = ramp("#4d8278", 0.5), mugRimR = ramp("#7cb0a4", 0.36);
  const teaR = ramp("#b07442", 0.48), foamR = ramp("#f7f2ea", 0.22);
  const cinR = ramp("#8f4324", 0.54), cinDust = ramp("#a85228", 0.46), holeR = ramp("#240d09", 0.5);

  // Curved sage-teal ceramic mug handle projecting along +y (left-front contrast!)
  grp(() => {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const a = -Math.PI * 0.48 + t * Math.PI * 0.96;
      const y = 13.8 + Math.cos(a) * 8.0;
      const z = 14.5 + Math.sin(a) * 7.8;
      ell(0, y, z, 2.5, 2.5, 2.5, mugR);
    }
  }, true);

  // Tall rustic sage-teal glazed mug filled with warm chai tea
  tube(0, 0, 0, 28.0, 12.6, 15.0, 2.0, 25.0, mugR, (x, y, z, i, nz) => {
    if (i) return nz > 0.7 ? teaR : mugRimR;
    if (z > 25.0) return mugRimR;
    return mugR;
  });

  // Pillowy whipped foam dome crowned with warm cinnamon dusting
  const fPat = (x, y, z) => (z > 29.0 && hsh(Math.floor(x * 1.3), Math.floor(y * 1.3)) > 0.8 ? cinDust : foamR);
  grp(() => {
    ell(0, 0, 27.6, 12.2, 12.2, 4.4, foamR, fPat);
    ell(-5.0, -2.5, 29.2, 5.6, 5.6, 3.6, foamR, fPat);
    ell(5.2, 2.4, 29.0, 5.4, 5.4, 3.5, foamR, fPat);
    ell(-0.4, 0.2, 31.2, 6.2, 6.2, 3.8, foamR, fPat);
  }, true);

  // Rolled brown cinnamon stick angling proudly out of the whipped foam crown
  const sm = mul(Rz(-0.62), Rx(0.55));
  const sp = [3.5, -2.5, 28.5];
  const st = [sp[0]-(sm[0]*sp[0]+sm[1]*sp[1]+sm[2]*sp[2]), sp[1]-(sm[3]*sp[0]+sm[4]*sp[1]+sm[5]*sp[2]), sp[2]-(sm[6]*sp[0]+sm[7]*sp[1]+sm[8]*sp[2])];
  prims.push({
    k: 1, c: sp, bc: [sp[0] + sm[2]*9, sp[1] + sm[5]*9, sp[2] + sm[8]*9],
    q: [sp[0], sp[1], 28.5, 48.0, 2.2], r: 12, M: sm, t: st, id: ++nid, s: true,
    pat: (x, y, z) => z > 47.6 && Math.hypot(x - sp[0], y - sp[1]) < 1.25 ? holeR : cinR
  });

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.bc ? p.bc[0] - p.bc[1] : p.c[0] - p.c[1]);
    const by = OY + K * ((p.bc ? p.bc[0] + p.bc[1] : p.c[0] + p.c[1]) * 0.5 - (p.bc ? p.bc[2] : p.c[2]));
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const c = p.bc || p.c;
    const far = c[0] + c[1] + c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        const M = p.M;
        const nx = M ? M[0]*hnx + M[1]*hny + M[2]*hnz : hnx;
        const ny = M ? M[3]*hnx + M[4]*hny + M[5]*hnz : hny;
        const nz = M ? M[6]*hnx + M[7]*hny + M[8]*hnz : hnz;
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const sp1 = scr(-4, 0, 35.5), sp2 = [Math.round(OX + K*(sp[0]+sm[2]*15 - (sp[1]+sm[5]*15))), Math.round(OY + K*(((sp[0]+sm[2]*15)+(sp[1]+sm[5]*15))*0.5 - (sp[2]+sm[8]*15)))];
  const st1 = scr(-7, -1, 35), st2 = scr(1, 2, 36);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? WARM : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    const tA = (f - 8 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 30 + N) % N;
    if (tB < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][tB]);

    const mist = [];
    drawSteam(mist, st1, 14, f, 0);
    drawSteam(mist, st2, 15, f, 2);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_chai_latte_iso;
},
function(){
const drink_iced_cafe_latte_iso = (() => {
  // アイスカフェラテ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 61, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 46], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GL_GOLD = hx("#f5d4a6");
  const D_SHAD = hx("#6e8ea8"), D_MID = hx("#c4e4fa");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s; hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const glassR = ramp("#b4cce0", 0.38), glassHi = ramp("#eef8ff", 0.2);
  const espR = ramp("#663218", 0.56), swirlR = ramp("#c79468", 0.38), milkR = ramp("#f0f3f8", 0.26);
  const espTopR = (() => {
    const b = rgb("#5e2c14"), D = [36, 16, 14], L = [184, 118, 72];
    return [mix(b, D, 0.52), mix(b, D, 0.24), b, mix(b, L, 0.16), mix(b, L, 0.3)].map(pack);
  })();
  const iceR = ramp("#e8c8a8", 0.34);

  function bakeState(bob) {
    const prims = [];
    let gid = 0;
    const addBox = (cx, cy, cz, a, b, c, M, mat, id, s) => {
      const t = [cx-(M[0]*cx+M[1]*cy+M[2]*cz), cy-(M[3]*cx+M[4]*cy+M[5]*cz), cz-(M[6]*cx+M[7]*cy+M[8]*cz)];
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      prims.push({ k: 0, pl, c: [cx, cy, cz], bc: [cx, cy, cz], r: Math.hypot(a, b, c), M, t, mat, id, s });
    };

    // Straight-sided tall clear cafe tumbler glass with heavy base + marbled espresso/milk
    gid++;
    prims.push({
      k: 3, c: [0, 0, 21], bc: [0, 0, 21], q: [0, 0, 0, 42, 14.6, 0, 1.8, 35.8], r: 26, M: null, t: null, id: gid, s: false,
      pat: (x, y, z, i, nz) => {
        if (i) return nz > 0.7 ? espTopR : glassR;
        if (z < 5.2 || z > 37.0) return glassHi;
        const ang = Math.atan2(y, x);
        if (ang > 1.72 && ang < 2.02 && z > 7 && z < 36) return glassHi;
        const wave = Math.sin(ang * 3.0) * 2.8 + Math.cos(ang * 5.0) * 1.4;
        const border = 20.5 + wave;
        if (z > border + 2.4) return espR;
        if (z > border - 3.6) return swirlR;
        return milkR;
      }
    });

    // Translucent espresso-tinted ice cubes bobbing at the top pool
    gid++;
    addBox(-4.6, 2.2, 36.6 + bob, 3.8, 3.5, 3.2, mul(Rz(0.45), Rx(0.25)), iceR, gid, true);
    gid++;
    addBox(4.5, -2.8, 36.8 - bob * 0.7, 3.4, 3.4, 3.0, mul(Rz(-0.55), Rx(-0.24)), iceR, gid, true);
    gid++;
    addBox(-0.8, -5.8, 36.2 + bob * 0.5, 3.0, 2.8, 2.7, mul(Rz(0.18), Rx(0.32)), iceR, gid, true);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const band = [];
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
      const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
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
          const M = p.M;
          const nx = M ? M[0]*hnx + M[1]*hny + M[2]*hnz : hnx;
          const ny = M ? M[3]*hnx + M[4]*hny + M[5]*hnz : hny;
          const nz = M ? M[6]*hnx + M[7]*hny + M[8]*hnz : hnz;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
          if (r === swirlR) band.push(i);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    return { img: new Uint32Array(buf), band };
  }

  const states = [bakeState(-0.7), bakeState(0), bakeState(0.7)];
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  const dr1 = scr(-1, 14.8, 25), dr2 = scr(13.5, 5.5, 22), dr3 = scr(-9.5, 11.2, 13);
  const sl = scr(14.8, -1.5, 31);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function droplet(x, y, bright) {
    put(x, y, bright ? WHITE : D_MID);
    put(x, y + 1, D_SHAD);
    put(x + 1, y, D_SHAD);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const wave = Math.sin(f * Math.PI / 24);
    const st = states[wave > 0.35 ? 2 : wave < -0.35 ? 0 : 1];
    buf.set(st.img);

    // Subtle shimmer sweep across marbled espresso-milk seam
    const sw = (f % 24) * 1.5 - 3;
    const bd = st.band;
    for (let k = 0; k < bd.length; k++) {
      const i = bd[k], x = i % size;
      if (Math.abs((x - 24) - sw) < 1.3) buf[i] = GL_GOLD;
    }

    // Sparkling condensation water droplets + 1 slowly sliding droplet
    droplet(dr1[0], dr1[1], (f % 24) < 8);
    droplet(dr2[0], dr2[1], ((f + 10) % 24) < 8);
    droplet(dr3[0], dr3[1], ((f + 18) % 24) < 8);
    droplet(sl[0], sl[1] + Math.floor(f / 6), true);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_cafe_latte_iso;
},
function(){
const drink_caramel_macchiato_iso = (() => {
  // キャラメルマキアート　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 61, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 46], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe38a");
  const CAR_D = hx("#8a3d0a"), CAR_M = hx("#ed9d2b");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), M: null, t: null, mat, pat, id: gid || ++nid, s: strong });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), M: null, t: null, mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s; hin = false;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, C = ux*ux + uy*uy - r*r, D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq)/A, sb = (-B + sq)/A;
      let za = (q[2] - oz)/dz, zb = (q[3] - oz)/dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1; hnx = x/l; hny = y/l; hnz = 0; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const glassHi = ramp("#eef8ff", 0.2);
  const milkR = ramp("#f2f5fa", 0.24), midR = ramp("#c27b38", 0.44), darkEspR = ramp("#592817", 0.56);
  const foamR = ramp("#faf6f0", 0.22), strawR = ramp("#eb9f34", 0.44), holeR = ramp("#4f2213", 0.5);
  const carR = (() => {
    const b = rgb("#cc7418"), D = [74, 30, 8], L = [255, 204, 102];
    return [mix(b, D, 0.5), mix(b, D, 0.2), b, mix(b, L, 0.2), mix(b, L, 0.36)].map(pack);
  })();

  // Sleek tall 3-layered cafe glass (bottom white milk -> mid caramel -> top dark espresso)
  const bandPx = [];
  tube(0, 0, 0, 34.0, 12.2, 14.8, 1.5, 31.5, milkR, (x, y, z, i, nz) => {
    if (i) return nz > 0.7 ? foamR : darkEspR;
    if (z < 3.6) return glassHi;
    const ang = Math.atan2(y, x);
    if (ang > 1.72 && ang < 2.02 && z > 5 && z < 32) return glassHi;
    const w = Math.sin(ang * 4.0) * 0.6;
    if (z > 24.5 + w) return darkEspR;
    if (z > 14.5 + w) return midR;
    return milkR;
  });

  // Fluffy whipped milk foam crown with crisp caramel drizzle lattice pattern!
  grp(() => {
    const cPat = (x, y, z) => {
      // Caramel lattice stripes across the upper dome surface
      if (z > 35.0) {
        const g1 = Math.abs(((x + y + 20) % 5.2) - 2.6);
        const g2 = Math.abs(((x - y + 20) % 5.2) - 2.6);
        if (g1 < 0.72 || g2 < 0.72) return carR;
      }
      return foamR;
    };
    ell(0, 0, 33.4, 13.6, 13.6, 4.6, foamR, cPat);
    ell(-5.4, -2.6, 35.0, 6.2, 6.2, 3.8, foamR, cPat);
    ell(5.6, 2.2, 34.8, 5.8, 5.8, 3.6, foamR, cPat);
    ell(-0.2, 0.2, 36.8, 6.8, 6.8, 4.0, foamR, cPat);
  }, true);

  // Slender amber-gold cafe straw rising upper-right
  const sm = mul(Rz(-0.5), Rx(0.32));
  const sp = [3.6, -1.8, 34.0];
  const st = [sp[0]-(sm[0]*sp[0]+sm[1]*sp[1]+sm[2]*sp[2]), sp[1]-(sm[3]*sp[0]+sm[4]*sp[1]+sm[5]*sp[2]), sp[2]-(sm[6]*sp[0]+sm[7]*sp[1]+sm[8]*sp[2])];
  prims.push({
    k: 1, c: sp, bc: [sp[0] + sm[2]*9, sp[1] + sm[5]*9, sp[2] + sm[8]*9],
    q: [sp[0], sp[1], 33.5, 51.5, 1.8], r: 12, M: sm, t: st, id: ++nid, s: true,
    pat: (x, y, z) => z > 51.1 && Math.hypot(x - sp[0], y - sp[1]) < 1.0 ? holeR : strawR
  });

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.bc ? p.bc[0] - p.bc[1] : p.c[0] - p.c[1]);
    const by = OY + K * ((p.bc ? p.bc[0] + p.bc[1] : p.c[0] + p.c[1]) * 0.5 - (p.bc ? p.bc[2] : p.c[2]));
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const c = p.bc || p.c;
    const far = c[0] + c[1] + c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        const M = p.M;
        const nx = M ? M[0]*hnx + M[1]*hny + M[2]*hnz : hnx;
        const ny = M ? M[3]*hnx + M[4]*hny + M[5]*hnz : hny;
        const nz = M ? M[6]*hnx + M[7]*hny + M[8]*hnz : hnz;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
        if (p.id === 1 && (Math.abs(hlz - 14.5) < 0.7 || Math.abs(hlz - 24.5) < 0.7)) bandPx.push(i);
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  // Two glossy caramel drip streaks running down the front glass lip
  const dp1 = scr(-4, 13.8, 32), dp2 = scr(6.5, 12.6, 32);
  for (let k = 0; k < 4; k++) {
    sbuf[(dp1[1] + k) * size + dp1[0]] = k === 3 ? GOLD : k === 0 ? CAR_D : CAR_M;
    if (k < 3) sbuf[(dp2[1] + k) * size + dp2[0]] = k === 0 ? CAR_D : CAR_M;
  }

  const b1 = scr(2.5, 13.5, 8), b2 = scr(-6.2, 12.6, 9);
  const sp1 = scr(-3, 0, 41), sp2 = [dp1[0], dp1[1] + 2];

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? GOLD : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Glistening sweep across the crisp 3-layer separation bands
    const sw = (f % 24) * 1.5 - 4;
    for (let k = 0; k < bandPx.length; k++) {
      const i = bandPx[k], x = i % size;
      if (Math.abs((x - 25) - sw) < 1.3) buf[i] = GOLD;
    }

    // Delicate rising micro-bubbles inside the glass layers & along straw gleam
    const y1 = Math.floor((f % N) * 0.45);
    put(b1[0], b1[1] - y1, WHITE);
    put(b1[0], b1[1] - y1 + 1, GOLD);
    const y2 = Math.floor(((f + 24) % N) * 0.45);
    put(b2[0], b2[1] - y2, WHITE);
    const st = (f % 24) / 24;
    const sb = scr(sp[0] + sm[2] * (2 + st * 14), sp[1] + sm[5] * (2 + st * 14), sp[2] + sm[8] * (2 + st * 14));
    put(sb[0], sb[1], WHITE);

    const tA = (f - 6 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 28 + N) % N;
    if (tB < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][tB]);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_caramel_macchiato_iso;
}
]);
