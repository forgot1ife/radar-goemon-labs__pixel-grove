window.pixelBatch("9371-iso",[
function(){
const toy_yoyo_red_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [48, 16, 46], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe770");
  const yoyoRed = ramp("#e02b36", 0.55);
  const yoyoHi = ramp("#ff6259", 0.44);
  const starW = [hx("#aab2cc"), hx("#d6dcee"), hx("#f2f5fc"), hx("#ffffff"), hx("#ffffff")];
  const groove = ramp("#f0e6d2", 0.42);
  const stringC = ramp("#f7f4ec", 0.34);

  const OX = 40, OY = 40, K = 0.96;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addCylY(cx, y0, y1, cz, r, mat, pat) {
    prims.push({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, (y0 + y1) / 2, cz) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uz = oz - q[3], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[1] - oy) / dy, yb = (q[2] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        hs = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, z = uz + hs * dz, l = Math.hypot(x, z) || 1;
        hnx = x / l; hny = 0; hnz = z / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function inStar(x, z, ang, R) {
    const d = Math.hypot(x, z);
    if (d > R) return false;
    const a = Math.atan2(z, x) - ang;
    const sector = Math.PI * 2 / 5;
    const rel = ((a % sector) + sector) % sector;
    const half = sector * 0.5;
    const edge = Math.abs(rel - half) / half; // 1 at point, 0 at valley
    const starR = R * (0.40 + 0.60 * Math.pow(edge, 1.35));
    return d < starR;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    // Energetic up-and-down gravity yo-yo bounce along vertical string
    const drop = (1 - Math.cos(ph)) * 0.5;
    const yz = 2.0 - drop * 17.0;
    const spin = ph * 2.0; // Star rotates cleanly 2 full spins per loop

    // Long braided white string & finger loop fixed near top
    grp(() => {
      const sway = Math.sin(ph) * 1.4;
      const cord = [
        [0, 0, 26], [sway * 0.5, 0, 17], [sway, 0, 9], [0, 0, yz + 6]
      ];
      chain(cord, 1.35, stringC);
      const loop = [];
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 2 * i / 10;
        loop.push([Math.cos(a) * 3.4, 0, 29.0 + Math.sin(a) * 3.6]);
      }
      chain(loop, 1.3, stringC);
    }, true);

    // Chunky tilted double-disc red yo-yo with spinning crisp white 5-point star
    const bodyM = Rz(-0.42);
    rot(bodyM, [0, 0, yz]);
    const starPat = (x, y, z) => {
      if (y > 2.2 && inStar(x, z, spin, 8.6)) return starW;
      if (Math.hypot(x, z) > 12.2 && y > 1.8) return yoyoHi;
      return yoyoRed;
    };
    grp(() => {
      // Back red disc
      addCylY(0, -8.8, -2.0, 0, 14.2, yoyoRed);
      addEll(0, -8.8, 0, 14.0, 3.0, 14.0, yoyoRed);
      // Central cream axle & wrapped string groove
      addCylY(0, -2.6, 2.6, 0, 7.2, groove);
      // Front red disc with domed glossy face & rotating white star
      addCylY(0, 2.0, 8.8, 0, 14.2, yoyoRed, starPat);
      addEll(0, 8.4, 0, 13.8, 3.2, 13.8, yoyoRed, starPat);
    }, true);
    end();

    // Cheerful sparkle glints near bottom bounce & rim
    const s1 = [0, 1, 2, 3, 2, 1, 0][(t + 4) % 16] || 0;
    if (s1 > 0) sparks.push([59, Math.round(46 - yz * 0.6), s1, SPARK]);
    const s2 = [0, 1, 2, 3, 2, 1, 0][(t + 12) % 16] || 0;
    if (s2 > 0) sparks.push([21, Math.round(38 - yz * 0.5), s2, WHITE]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return toy_yoyo_red_iso;
},
function(){
const toy_kendama_wood_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [52, 22, 46], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffea75");
  const wood = ramp("#dda668", 0.52);
  const woodGrain = ramp("#b5763e", 0.54);
  const woodDish = ramp("#8e542a", 0.50);
  const tamaRed = ramp("#e02b36", 0.54);
  const tamaHole = [hx("#281422"), hx("#341a2b"), hx("#422238"), hx("#522c46"), hx("#633654")];
  const cordC = ramp("#f0e6d2", 0.34);

  const OX = 42, OY = 46, K = 0.96;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addConeZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addConeX(x0, x1, cy, cz, r0, r1, mat, pat) {
    prims.push({ k: 3, c: [(x0 + x1) / 2, cy, cz], q: [x0, x1, cy, cz, r0, (r1 - r0) / (x1 - x0)], r: Math.hypot(Math.max(r0, r1), (x1 - x0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world((x0 + x1) / 2, cy, cz) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const q = p.q, uy = oy - q[2], uz = oz - q[3], kk = q[5], w0 = q[4] + kk * (ox - q[0]);
      const A = dy * dy + dz * dz - kk * kk * dx * dx, B = uy * dy + uz * dz - kk * dx * w0, C = uy * uy + uz * uz - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let xa = (q[0] - ox) / dx, xb = (q[1] - ox) / dx;
      if (xa > xb) { const w = xa; xa = xb; xb = w; }
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) {
        if (xb < lo) return false;
        hs = xb; hnx = 1; hny = 0; hnz = 0;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const y = uy + hs * dy, z = uz + hs * dz, r = q[4] + kk * (ox + hs * dx - q[0]);
        const l = Math.hypot(kk * r, y, z) || 1;
        hnx = -kk * r / l; hny = y / l; hnz = z / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const u = t / N;
    // Red tama ball swings up from below-left and rests cleanly into the big left cup!
    let ballX, ballY, ballZ, dip = 0;
    if (u < 0.36) {
      const k = Math.sin((u / 0.36) * Math.PI * 0.5);
      ballX = -16.5;
      ballY = 4.0 * (1 - k);
      ballZ = -4.0 + Math.sin(k * Math.PI) * 18.0 + 16.0 * k;
    } else if (u < 0.64) {
      ballX = -16.5; ballY = 0; ballZ = 12.0;
      dip = u < 0.44 ? -Math.sin((u - 0.36) / 0.08 * Math.PI) * 1.4 : 0;
    } else {
      const k = (u - 0.64) / 0.36;
      ballX = -16.5;
      ballY = 4.0 * k;
      ballZ = 12.0 + Math.sin(k * Math.PI) * 8.0 - 16.0 * k;
    }

    const grainPat = (x, y, z) => (Math.floor((z + Math.sin(x * 0.4) * 1.2) * 0.65) & 1) ? wood : woodGrain;
    const kenM = Rz(-0.24);
    rot(kenM, [0, 0, dip]);

    // Slender classic Japanese kendama handle (chuzara base, waist, collar, tall spike)
    grp(() => {
      // Bottom base cup (chuzara)
      addConeZ(0, 0, -21.5, -16.5, 6.2, 4.0, wood, grainPat);
      // Curved handle shaft
      addConeZ(0, 0, -16.5, -3.5, 4.0, 4.6, wood, grainPat);
      // Distinct slip-stop collar ring (suberi-dome)
      addConeZ(0, 0, -3.5, -0.5, 5.8, 5.8, woodGrain);
      addConeZ(0, 0, -0.5, 9.0, 4.2, 3.6, wood, grainPat);
      // Narrow central cross-bar joining the two flared dishes
      addConeX(-10.0, 9.0, 0, 8.2, 3.8, 3.4, wood, grainPat);
      // Big left cup (ozara) flaring outward with concave dark dish hollow
      addConeX(-14.2, -9.2, 0, 8.2, 7.6, 3.8, wood, (x, y, z) => x < -13.6 ? woodDish : grainPat(x, y, z));
      // Small right cup (kozara) flaring outward with concave dark dish hollow
      addConeX(8.4, 13.0, 0, 8.2, 3.4, 6.4, wood, (x, y, z) => x > 12.3 ? woodDish : grainPat(x, y, z));
      // Tall crisp unobstructed top spike (kensaki) rising cleanly above the cross bar!
      addConeZ(0, 0, 9.5, 14.5, 4.0, 3.2, wood, grainPat);
      addConeZ(0, 0, 14.5, 29.0, 3.2, 0.7, wood, grainPat);
    }, true);

    // Glossy bright red wooden tama ball with dark string-hole dimple
    grp(() => {
      addEll(ballX, ballY, ballZ, 8.2, 8.2, 8.2, tamaRed, (x, y, z) => {
        const dx = x - ballX, dy = y - ballY, dz = z - ballZ;
        if (dz > 5.8 && Math.hypot(dx, dy) < 2.2) return tamaHole;
        return tamaRed;
      });
    }, true);

    // Twine cord linking the cross-bar hole down to the moving red ball
    const midX = ballX * 0.55 - 2.0;
    const midZ = Math.min(ballZ, 7.0) - 9.0 - Math.sin(ph) * 1.4;
    chain([[0, 3.5, 6.8], [midX, 4.5, midZ], [ballX + 2.0, ballY + 2.5, ballZ - 5.5]], 1.05, cordC);

    if (u >= 0.36 && u <= 0.62) {
      const sp = [0, 1, 2, 3, 2, 1, 0][Math.floor((u - 0.36) / 0.26 * 7)] || 0;
      if (sp > 0) { const p = scr(ballX - 5, ballY + 2, ballZ + 9); sparks.push([p[0] - 2, p[1] - 2, sp, SPARK]); }
    }
    end();

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return toy_kendama_wood_iso;
},
function(){
const toy_toy_drum_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [52, 20, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe869");
  const headW = [hx("#a8a2bc"), hx("#d6d0e0"), hx("#f4efe4"), hx("#fcf9f2"), hx("#ffffff")];
  const rippleC = ramp("#e8c89e", 0.36);
  const rimRed = ramp("#e03038", 0.54);
  const zigY = ramp("#ffcf36", 0.46);
  const zigW = ramp("#f7f1e6", 0.36);
  const metal = ramp("#b0bdd4", 0.50);
  const stickR = ramp("#dc2f36", 0.54);
  const stickW = [hx("#a6acbf"), hx("#d2d7e8"), hx("#f5f7fc"), hx("#ffffff"), hx("#ffffff")];

  const OX = 40, OY = 47, K = 0.95;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
  function rot(M, pivot, move) {
    const v = move || [0, 0, 0];
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]) + v[0],
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]) + v[1],
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addCylZ(cx, cy, z0, z1, r, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r], r: Math.hypot(r, (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    // Continuous joyful alternating drumstick swing (L & R tapping in 4-beat cadence)
    const ph = t / N * Math.PI * 4;
    const waveL = Math.max(0, Math.sin(ph));
    const waveR = Math.max(0, -Math.sin(ph));
    const hitL = waveL * waveL;
    const hitR = waveR * waveR;
    const drumDip = (hitL > 0.82 || hitR > 0.82) ? -1.2 : 0;
    const ripR = (hitL > 0.65 ? (1 - hitL) * 20 + 3 : hitR > 0.65 ? (1 - hitR) * 20 + 3 : -10);
    const ripX = hitL > 0.65 ? -6 : 6;
    const ripY = hitL > 0.65 ? 5 : -4;

    const headPat = (x, y, z) => {
      if (z < 10.6) return zigW;
      const r = Math.hypot(x, y);
      if (r > 18.0) return rimRed;
      if (ripR > 0 && Math.abs(Math.hypot(x - ripX, y - ripY) - ripR) < 1.2) return rippleC;
      if (Math.abs(r - 14.5) < 0.7) return rippleC;
      return headW;
    };
    const shellPat = (x, y, z) => {
      // Classic alternating red & yellow zigzag chevron triangles around drum cylinder
      const a = Math.atan2(y, x);
      const zig = Math.abs((((a / Math.PI * 5) % 2) + 2) % 2 - 1); // 0..1 triangle wave
      const line = -4.5 + zig * 12.0;
      if (z > line + 1.2) return zigY;
      if (z > line - 1.2) return rimRed;
      return zigW;
    };

    // Main tin toy snare drum
    grp(() => {
      addCylZ(0, 0, -10.5 + drumDip, -6.5 + drumDip, 20.6, rimRed);
      addCylZ(0, 0, -6.5 + drumDip, 6.8 + drumDip, 19.6, zigW, shellPat);
      addCylZ(0, 0, 6.8 + drumDip, 11.2 + drumDip, 20.8, rimRed, headPat);
      // Shiny silver vertical tension lugs around the rim
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.2;
        if (Math.cos(a) + Math.sin(a) < -0.4) continue;
        addEll(Math.cos(a) * 20.6, Math.sin(a) * 20.6, -1 + drumDip, 1.35, 1.35, 7.6, metal);
      }
    }, true);

    // Left drumstick (tapping front-left side of head)
    const angL = -0.35 + hitL * 0.52;
    rot(Ry(angL), [-16, 11, 20]);
    grp(() => {
      chain([[-19, 13, 25], [-5, 5, 15.5]], 1.65, stickR);
      addEll(-4.2, 4.4, 15.0, 2.9, 2.9, 2.9, stickW);
    }, true);

    // Right drumstick (tapping back-right side of head)
    const angR = 0.35 - hitR * 0.52;
    rot(Rx(angR * 0.6), [14, -10, 20]);
    grp(() => {
      chain([[17, -12, 25], [5, -4, 15.5]], 1.65, stickR);
      addEll(4.2, -3.4, 15.0, 2.9, 2.9, 2.9, stickW);
    }, true);
    end();

    if (hitL > 0.8) { const p = scr(-5, 5, 13); sparks.push([p[0] - 4, p[1] - 5, 3, SPARK]); }
    if (hitR > 0.8) { const p = scr(5, -4, 13); sparks.push([p[0] + 4, p[1] - 5, 3, SPARK]); }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return toy_toy_drum_iso;
},
function(){
const toy_duck_pull_toy_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [58, 28, 44], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), EYE = hx("#251728");
  const duckY = ramp("#ffca28", 0.46);
  const wingY = ramp("#f5a623", 0.46);
  const billO = ramp("#f06626", 0.48);
  const wheelR = ramp("#df3238", 0.54);
  const hubW = ramp("#f7f0e2", 0.34);
  const baseW = ramp("#b86b3a", 0.52);

  const OX = 38, OY = 43, K = 0.94;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], dots = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot, move) {
    const v = move || [0, 0, 0];
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]) + v[0],
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]) + v[1],
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addBox(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function addCylY(cx, y0, y1, cz, r, mat, pat) {
    prims.push({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, (y0 + y1) / 2, cz) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uz = oz - q[3], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[1] - oy) / dy, yb = (q[2] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        hs = yb; hnx = 0; hny = 1; hnz = 0;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, z = uz + hs * dz, l = Math.hypot(x, z) || 1;
        hnx = x / l; hny = 0; hnz = z / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const spin = ph * 2;
    const nod = Math.sin(ph) * 0.24;
    const bob = Math.sin(ph) * 1.4;
    const baseM = Rz(-0.18);

    // Wooden platform base chassis + 4 spinning red wooden wheels
    rot(baseM, [0, 0, 0]);
    grp(() => {
      addBox(0, 0, -9.4, 16.5, 8.0, 1.45, baseW);
    }, true);
    for (const ax of [-10.0, 10.0]) {
      for (const side of [-1, 1]) {
        const y0 = side > 0 ? 7.8 : -11.4, y1 = side > 0 ? 11.4 : -7.8;
        addCylY(ax, y0, y1, -11.8, 6.2, wheelR, (x, y, z) => {
          const rx = x - ax, rz = z + 11.8, d = Math.hypot(rx, rz);
          if (Math.abs(y - (side > 0 ? y1 : y0)) < 0.4) {
            if (d < 2.2) return hubW;
            const a = Math.atan2(rz, rx) + spin;
            if (d > 3.0 && d < 5.0 && Math.cos(a * 4) > 0.55) return hubW;
          }
          return wheelR;
        });
      }
    }

    // Plump yellow wooden duck body & carved side wings
    rot(baseM, [0, 0, 0], [0, 0, bob]);
    grp(() => {
      addEll(-2.5, 0, -0.5, 13.8, 9.2, 8.6, duckY);
      // Upturned wooden tail tip
      addEll(-14.0, 0, 4.5, 5.2, 5.2, 5.4, duckY);
      // Embossed carved flank wings
      addEll(-3.2, 8.4, 0.2, 8.0, 2.6, 5.0, wingY);
      addEll(-3.2, -8.4, 0.2, 8.0, 2.6, 5.0, wingY);
    }, true);

    // Nodding neck + plump round head + orange duck bill
    rot(mul(baseM, Ry(nod)), [6.5, 0, 4.0], [0, 0, bob]);
    grp(() => {
      addEll(7.5, 0, 9.2, 6.4, 6.2, 7.6, duckY);
      addEll(8.5, 0, 16.5, 8.2, 7.8, 7.8, duckY);
      // Cute plump orange duck bill
      addEll(16.8, 0, 14.5, 5.2, 4.2, 2.8, billO);
    }, true);
    dots.push(scr(10.5, 7.2, 18.2));

    // Red pull-cord string extending forward-right to a cute red wooden pull-knob
    rot(baseM, [0, 0, 0]);
    const kw = Math.sin(ph) * 2.2;
    chain([[16.5, 0, -8.5], [22.5, 0, -10.5 + kw * 0.4], [27.5, 0, -8.0 + kw]], 1.25, wheelR);
    addEll(29.0, 0, -7.2 + kw, 3.4, 3.4, 3.4, wheelR);
    end();

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    for (const [ex, ey] of dots) {
      put(ex, ey, EYE); put(ex + 1, ey, EYE);
      put(ex, ey + 1, EYE); put(ex + 1, ey + 1, EYE);
      put(ex, ey, WHITE);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toy_duck_pull_toy_iso;
},
function(){
const toy_bubble_wand_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [62, 22, 64], L = [255, 248, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const wandPink = ramp("#ff6fae", 0.50);
  const wandRib = ramp("#ff99c8", 0.44);
  const bubCyan = hx("#2cb5f5");
  const bubPink = hx("#e84db8");
  const bubMint = hx("#34d9a6");
  const bubEdge = hx("#694ec7");
  const bubGlow = hx("#d6ecff");
  const bubHiPink = hx("#ffd6f2");

  const OX = 25, OY = 49, K = 0.88;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], bubbles = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot, move) {
    const v = move || [0, 0, 0];
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]) + v[0],
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]) + v[1],
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addConeZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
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
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function drawBubble(cx, cy, rad) {
    if (rad < 2) return;
    const r = Math.round(rad);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.3) continue;
        const x = cx + dx, y = cy + dy;
        if (x < 3 || y < 3 || x > size - 4 || y > size - 4) continue;
        if (d >= r - 1.05) {
          // Saturated iridescent soap rim so bubbles read vividly on any background
          const c = dx < 0 && dy < 0 ? bubCyan : dx > 0 && dy > 0 ? bubPink : dy < 0 ? bubMint : bubEdge;
          put(x, y, c);
        } else if (d >= r - 2.1 && dx < 0 && dy < 0) {
          put(x, y, bubGlow);
        } else if (d >= r - 2.0 && dx > 0 && dy > 0) {
          put(x, y, bubHiPink);
        } else if (dx <= -r * 0.22 && dx >= -r * 0.58 && dy <= -r * 0.2 && dy >= -r * 0.58) {
          put(x, y, WHITE);
        } else if (dx >= r * 0.25 && dx <= r * 0.55 && dy >= r * 0.22 && dy <= r * 0.52 && r >= 5) {
          put(x, y, bubPink);
        } else if (dx === -Math.round(r * 0.36) && dy === Math.round(r * 0.42) && r >= 6) {
          put(x, y, bubCyan);
        }
      }
    }
  }

  function render(t) {
    prims = []; bubbles = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const wave = Math.sin(ph) * 0.08;
    const wandM = mul(Rz(-0.24), Ry(0.56 + wave));
    rot(wandM, [0, 0, -18]);

    // Ribbed pastel-pink bubble wand handle + pommel + hollow 5-pointed star ring
    grp(() => {
      addEll(0, 0, -20.5, 4.4, 4.4, 4.0, wandRib);
      addConeZ(0, 0, -17.5, 2.0, 2.8, 2.4, wandPink, (x, y, z) => (Math.floor(z * 0.6) & 1) ? wandRib : wandPink);
      addConeZ(0, 0, 2.0, 5.2, 3.8, 3.2, wandRib);

      const starPts = [];
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.5 + i * Math.PI / 5;
        const rr = (i % 2 === 0) ? 12.2 : 6.4;
        starPts.push([Math.cos(a) * rr, 0, 15.6 + Math.sin(a) * rr]);
      }
      chain(starPts, 2.15, wandPink);
    }, true);

    const emit = scr(6, 0, 18);
    end();

    // Iridescent floating rainbow soap bubbles emerging from star ring
    const seeds = [
      [0.00, 8.8, 10, -16],
      [0.25, 5.8, 22, -22],
      [0.50, 9.6, 26, -3],
      [0.72, 4.8, 16, 10],
      [0.88, 7.2, 30, -14]
    ];
    for (const [off, maxR, dx, dy] of seeds) {
      const u = (t / N + off) % 1;
      const rad = u < 0.14 ? maxR * (u / 0.14) : u > 0.86 ? maxR * ((1 - u) / 0.14) : maxR;
      const bx = Math.min(size - Math.round(rad) - 5, Math.round(emit[0] + dx * (0.28 + u * 0.72) + Math.sin(u * Math.PI * 2 + off * 6) * 2.2));
      const by = Math.max(Math.round(rad) + 5, Math.round(emit[1] + dy * (0.28 + u * 0.72) - u * 10));
      bubbles.push([bx, by, rad]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    // Paint crisp solid-pixel iridescent soap bubbles on top
    for (const [bx, by, rad] of bubbles) drawBubble(bx, by, rad);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toy_bubble_wand_iso;
},
function(){
const toy_paper_airplane_iso = (() => {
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

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const wingTop = [hx("#a4b2d4"), hx("#c8d4ec"), hx("#eaf0fa"), hx("#f7faff"), hx("#ffffff")];
  const wingShade = [hx("#7886b0"), hx("#99a8cf"), hx("#c3cfe8"), hx("#dde5f5"), hx("#f0f5fc")];
  const keelDk = [hx("#545f8a"), hx("#6f7ca8"), hx("#96a3c9"), hx("#b8c3e0"), hx("#d6def2")];
  const windA = hx("#2894ff"), windB = hx("#69c8ff"), windC = hx("#cceeff");

  const OX = 44, OY = 40, K = 1.00;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.89 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function xform(p, M, tr) {
    return [
      M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + tr[0],
      M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + tr[1],
      M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + tr[2]
    ];
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }

  // Ray-triangle intersection along isometric viewing ray (+1, +1, +1)
  function hitTri(tri, X0, Y0) {
    const v0 = tri.a, e1 = tri.e1, e2 = tri.e2;
    const h = [e2[2] - e2[1], e2[0] - e2[2], e2[1] - e2[0]];
    const a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
    if (Math.abs(a) < 1e-6) return null;
    const f = 1 / a;
    const s = [X0 - v0[0], Y0 - v0[1], -v0[2]];
    const u = f * (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]);
    if (u < -0.002 || u > 1.002) return null;
    const q = cross(s, e1);
    const v = f * (q[0] + q[1] + q[2]);
    if (v < -0.002 || u + v > 1.002) return null;
    return f * (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]);
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 3.8;
    const bank = Math.sin(ph) * 0.14;
    const pitch = -0.18 + Math.cos(ph) * 0.10;
    const M = mul(Rz(-0.18), mul(Ry(pitch), Rx(bank)));
    const tr = [0, 0, bob + 2.5];

    const nose = xform([22, 0, 2.0], M, tr);
    const wL = xform([-19, 17.5, 6.2], M, tr);
    const wR = xform([-19, -17.5, 6.2], M, tr);
    const fL = xform([-18, 2.8, 1.4], M, tr);
    const fR = xform([-18, -2.8, 1.4], M, tr);
    const keel = xform([-17, 0, -9.5], M, tr);

    function makeTri(a, b, c, mat, id, s) {
      const e1 = sub(b, a), e2 = sub(c, a);
      const n = cross(e1, e2);
      const l = Math.hypot(n[0], n[1], n[2]) || 1;
      let nx = n[0] / l, ny = n[1] / l, nz = n[2] / l;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      return { a, b, c, e1, e2, n: [nx, ny, nz], mat, id, s };
    }

    const tris = [
      makeTri(nose, wL, fL, wingTop, 1, true),
      makeTri(nose, fR, wR, wingShade, 2, true),
      makeTri(nose, fL, keel, keelDk, 3, true),
      makeTri(nose, keel, fR, wingShade, 4, true)
    ];

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const tri of tris) {
      const pts = [tri.a, tri.b, tri.c].map(p => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]);
      const xa = Math.max(2, Math.floor(Math.min(pts[0][0], pts[1][0], pts[2][0]) - 1));
      const xb = Math.min(size - 3, Math.ceil(Math.max(pts[0][0], pts[1][0], pts[2][0]) + 1));
      const ya = Math.max(2, Math.floor(Math.min(pts[0][1], pts[1][1], pts[2][1]) - 1));
      const yb = Math.min(size - 3, Math.ceil(Math.max(pts[0][1], pts[1][1], pts[2][1]) + 1));
      const lVal = (tri.n[0] * LX + tri.n[1] * LY + tri.n[2] * LZ) / LL;
      const shadeIdx = shade(lVal);
      const fill = tri.mat[shadeIdx];
      const dark = tri.mat[0];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const hs = hitTri(tri, X0, Y0);
          if (hs === null) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = tri.id; hard[i] = 1;
          col[i] = fill; lin[i] = dark;
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x <= size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.45) { c = lin[j]; break; }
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

    // Trailing curving sky-blue wind ribbons rushing past the paper wings
    const tailY = Math.round(OY - bob * 0.8 + 3);
    const ribbons = [
      [14, tailY + 2, 18, 0.0],
      [10, tailY + 12, 15, 2.1],
      [18, tailY + 19, 13, 4.2]
    ];
    for (const [rx0, ry0, rLen, off] of ribbons) {
      for (let s = 0; s < rLen; s++) {
        const u = (s / rLen + t / N * 2) % 1;
        const x = rx0 + s;
        const y = Math.round(ry0 + Math.sin(s * 0.35 + ph * 2 + off) * 2.2 - s * 0.35);
        if (x < 4 || x > size - 4 || y < 4 || y > size - 4) continue;
        if (u > 0.78 || buf[y * size + x]) continue;
        const c = s < 4 ? windA : s < rLen - 4 ? windB : windC;
        put(x, y, c);
        if (!buf[(y + 1) * size + x]) put(x, y + 1, windA);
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
return toy_paper_airplane_iso;
},
function(){
const play_chess_knight_w_iso = (() => {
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
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), EYE = hx("#3d3145"), GOLD = hx("#ffe985");
  const ivory = [hx("#786c82"), hx("#aa9db0"), hx("#dcd0c2"), hx("#f3ece0"), hx("#fffdf7")];
  const mane = [hx("#62546e"), hx("#918294"), hx("#c4b6a8"), hx("#e3d8ca"), hx("#f5efe4")];

  const OX = 40, OY = 42, K = 0.96;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], dots = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]),
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]),
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addConeZ(cx, cy, z0, z1, r0, r1, mat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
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
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; dots = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const nod = Math.sin(ph) * 0.14;
    const faceM = Rz(-0.22);

    // Classic multi-tier turned circular ivory chess pedestal
    grp(() => {
      addConeZ(0, 0, -23.0, -18.5, 16.5, 16.2, ivory);
      addConeZ(0, 0, -18.5, -14.0, 15.8, 12.2, ivory);
      addConeZ(0, 0, -14.0, -11.0, 13.8, 13.8, ivory);
      addConeZ(0, 0, -11.0, -7.8, 11.8, 10.6, ivory);
    }, true);

    // Sculpted arched stallion neck, notched mane, ears & tapered muzzle nodding gently
    rot(mul(faceM, Ry(nod)), [0, 0, -8]);
    grp(() => {
      // Broad arched neck chest rising upward
      addEll(2.0, 0, -2.0, 9.6, 8.2, 10.2, ivory);
      addEll(-1.5, 0, 5.8, 9.2, 7.6, 9.8, ivory);
      addEll(-2.2, 0, 13.5, 8.8, 7.0, 8.8, ivory);
      // Forward sculpted horse brow & tapered muzzle snout
      addEll(5.2, 0, 15.2, 8.2, 6.2, 6.4, ivory);
      addEll(12.2, 0, 11.6, 5.8, 4.6, 4.4, ivory);
      // Chin & cheek curve
      addEll(4.2, 0, 11.8, 5.8, 5.6, 4.2, ivory);
    }, true);

    // Carved notched ridge mane along back of neck
    grp(() => {
      const mPts = [[-9.8, 18.0], [-11.0, 12.8], [-10.8, 7.2], [-9.2, 1.8], [-6.8, -3.2]];
      for (const [mx, mz] of mPts) addEll(mx, 0, mz, 3.2, 2.8, 3.4, mane);
    }, true);

    // Two sharp pointed upright horse ears flanking the crown
    grp(() => {
      addConeZ(-1.8, 3.8, 19.2, 27.6, 2.8, 0.7, ivory);
      addConeZ(-1.8, -3.8, 19.2, 27.6, 2.8, 0.7, ivory);
    }, true);

    dots.push(scr(4.6, 5.9, 16.4)); // carved eye
    dots.push(scr(14.8, 3.4, 12.2)); // nostril

    const s1 = [0, 1, 2, 3, 2, 1, 0][(t + 3) % 18] || 0;
    if (s1 > 0) { const p = scr(-1, 5, 25); sparks.push([p[0] + 10, p[1] - 4, s1, GOLD]); }
    end();

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    // Carved eye and nostril detail
    put(dots[0][0], dots[0][1], EYE); put(dots[0][0] + 1, dots[0][1], EYE);
    put(dots[0][0], dots[0][1] + 1, EYE); put(dots[0][0] + 1, dots[0][1] + 1, EYE);
    put(dots[1][0], dots[1][1], EYE); put(dots[1][0] + 1, dots[1][1], EYE);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return play_chess_knight_w_iso;
},
function(){
const play_poker_chips_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 20, 54], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe975");
  const chipRed = ramp("#e0303b", 0.52);
  const chipBlue = ramp("#2474e5", 0.52);
  const chipGreen = ramp("#1fb058", 0.52);
  const stripeW = [hx("#a4aec8"), hx("#cfd7eb"), hx("#f0f4fc"), hx("#fafcff"), hx("#ffffff")];

  const OX = 40, OY = 44, K = 0.96;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function addCylZ(cx, cy, z0, z1, r, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r], r: Math.hypot(r, (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: ++nid, s: true, bc: world(cx, cy, (z0 + z1) / 2) });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
    const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    if (sb >= zb) {
      if (zb < lo) return false;
      hs = zb; hnx = 0; hny = 0; hnz = 1;
    } else {
      if (sb < lo) return false;
      hs = sb;
      const x = ux + hs * dx, y = uy + hs * dy, l = Math.hypot(x, y) || 1;
      hnx = x / l; hny = y / l; hnz = 0;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function chipPat(cx, cy, zTop, mat, angOff) {
    return (x, y, z) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + angOff;
      const step = Math.PI / 3;
      const rel = ((a % step) + step) % step;
      const stripe = rel < 0.24 || rel > step - 0.24;
      if (z > zTop - 0.28) {
        if (r > 9.5 && stripe) return stripeW;
        if (r > 7.2 && r < 8.4) return stripeW;
        if (Math.abs(dx) + Math.abs(dy) < 2.6) return stripeW;
        return mat;
      }
      return stripe ? stripeW : mat;
    };
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = true;
    const h = 4.2, R = 12.2;

    // Back-left tall column of blue & green casino poker chips
    const leftStack = [chipGreen, chipBlue, chipGreen, chipBlue, chipBlue, chipGreen, chipBlue];
    for (let i = 0; i < leftStack.length; i++) {
      const z0 = -16 + i * h, z1 = z0 + h - 0.2;
      addCylZ(-12.5, -3.5, z0, z1, R, leftStack[i], chipPat(-12.5, -3.5, z1, leftStack[i], i * 0.25));
    }

    // Front-right stack of green, blue & red chips
    const rightStack = [chipGreen, chipBlue, chipRed, chipRed];
    for (let i = 0; i < rightStack.length; i++) {
      const z0 = -16 + i * h, z1 = z0 + h - 0.2;
      addCylZ(11.5, 4.5, z0, z1, R, rightStack[i], chipPat(11.5, 4.5, z1, rightStack[i], i * 0.35));
    }

    // Top hero red chip flipping gracefully upward and landing flat on front-right stack
    const u = t / N;
    const baseZ = -16 + rightStack.length * h + h * 0.5;
    let jump = 0, flipA = 0, spinZ = 0;
    if (u < 0.72) {
      const k = u / 0.72;
      jump = Math.sin(k * Math.PI) * 21.0;
      flipA = k * Math.PI * 2;
      spinZ = k * Math.PI * 0.5;
    } else if (u < 0.84) {
      const k = (u - 0.72) / 0.12;
      jump = Math.sin(k * Math.PI) * 2.2;
    }
    const cm = mul(Rz(spinZ), Rx(flipA));
    rot(cm, [11.5, 4.5, baseZ + jump]);
    addCylZ(0, 0, -h * 0.48, h * 0.48, R, chipRed, chipPat(0, 0, h * 0.48, chipRed, 0.1));
    end();

    if (jump > 8) {
      const p = scr(11.5, 4.5, baseZ + jump + 11);
      sparks.push([p[0] + 6, p[1] - 1, Math.min(3, Math.round(jump / 6)), GOLD]);
    } else if (u >= 0.72 && u < 0.82) {
      const p = scr(11.5, 4.5, baseZ + 6);
      sparks.push([p[0] - 10, p[1] + 2, 2, WHITE]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          const r = p.pat(hlx, hly, hlz);
          dep[i] = dv; oid[i] = p.id; hard[i] = 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.5) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return play_poker_chips_iso;
},
function(){
const play_roulette_mini_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 18, 44], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe975");
  const wood = ramp("#8f4a24", 0.56);
  const woodTrack = ramp("#bd6d38", 0.50);
  const brass = ramp("#f0ba3e", 0.52);
  const slotRed = ramp("#db2c35", 0.52);
  const slotBlk = ramp("#2c2536", 0.50);
  const slotGrn = ramp("#1ca858", 0.50);
  const ballW = [hx("#99a2bf"), hx("#cad2e8"), hx("#f0f4fc"), hx("#fafcff"), hx("#ffffff")];

  const OX = 40, OY = 43, K = 0.96;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
  function rot(M, t) { curM = M; curT = t || [0, 0, 0]; }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addConeZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    prims.push({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, (z0 + z1) / 2) });
  }
  function addEll(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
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
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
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
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const wheelA = ph;       // Inner wheel rotates smoothly clockwise
    const ballA = -ph * 2.0; // White ivory ball orbits swiftly opposite direction!

    const dishPat = (x, y, z) => {
      if (z < 2.2) return wood;
      const r = Math.hypot(x, y);
      if (r > 23.0) return wood;
      if (r > 21.8) return brass;
      if (r > 18.0) return woodTrack;
      if (r > 16.9) return brass;
      if (r > 9.5) {
        // 16 alternating red & black pockets + 1 emerald-green zero pocket (no text!)
        const a = Math.atan2(y, x) + wheelA;
        const sec = Math.PI * 2 / 16;
        const idx = ((Math.floor(a / sec) % 16) + 16) % 16;
        const rem = ((a % sec) + sec) % sec;
        if (rem < 0.06 || rem > sec - 0.06) return brass;
        if (idx === 0) return slotGrn;
        return (idx & 1) ? slotRed : slotBlk;
      }
      if (r > 8.4) return brass;
      return wood;
    };

    // Mahogany outer bowl with brass rim & rotating inner pocket dish
    grp(() => {
      addConeZ(0, 0, -9.0, -3.5, 22.0, 25.0, wood);
      addConeZ(0, 0, -3.5, 2.5, 25.0, 25.4, wood, (x, y, z) => (z > -0.4 && z < 1.1) ? brass : wood);
      addConeZ(0, 0, 2.0, 3.0, 25.2, 25.0, wood, dishPat);
    }, true);

    // Rotating gleaming golden brass central turret + 4 cross spinner arms
    rot(Rz(-wheelA), [0, 0, 0]);
    grp(() => {
      addConeZ(0, 0, 2.8, 7.6, 8.6, 2.8, brass);
      addConeZ(0, 0, 7.6, 11.4, 2.2, 1.8, brass);
      addEll(0, 0, 11.8, 2.6, 2.6, 2.6, brass);
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5;
        chain([[0, 0, 9.2], [Math.cos(a) * 6.8, Math.sin(a) * 6.8, 9.2]], 1.15, brass);
        addEll(Math.cos(a) * 7.2, Math.sin(a) * 7.2, 9.2, 1.8, 1.8, 1.8, brass);
      }
    }, true);
    end();

    // Racing pure-white ivory roulette ball orbiting outer wood groove
    const bx = Math.cos(ballA) * 19.9, by = Math.sin(ballA) * 19.9;
    addEll(bx, by, 5.2, 2.55, 2.55, 2.55, ballW);

    const s1 = [0, 1, 2, 3, 2, 1, 0][(t + 2) % 16] || 0;
    if (s1 > 0) { const p = scr(bx, by, 7.0); sparks.push([p[0], p[1] - 3, s1, GOLD]); }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx0 = OX + K * (p.bc[0] - p.bc[1]), by0 = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx0 - rx)), xb = Math.min(size - 3, Math.ceil(bx0 + rx));
      const ya = Math.max(2, Math.floor(by0 - ry)), yb = Math.min(size - 3, Math.ceil(by0 + ry));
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return play_roulette_mini_iso;
},
function(){
const play_bingo_cage_iso = (() => {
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [52, 22, 46], L = [255, 250, 226];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe975");
  const gold = ramp("#efb635", 0.54);
  const goldDk = ramp("#b87c1e", 0.52);
  const wood = ramp("#965028", 0.54);
  const bRed = ramp("#e6323e", 0.52);
  const bBlue = ramp("#287ef2", 0.52);
  const bYel = ramp("#ffd230", 0.46);
  const bGrn = ramp("#24b858", 0.50);

  const OX = 39, OY = 41, K = 0.90;
  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
  function rot(M, pivot) {
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]),
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]),
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, s) { const g = gid, ps = strong; gid = g || ++nid; strong = s || ps; fn(); gid = g; strong = ps; }
  function addEll(cx, cy, cz, rx, ry, rz, mat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz) });
  }
  function chain(pts, r, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.85)));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          addEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  }
  function addRingYZ(cx, r, mat, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI * 2 * i / steps;
      pts.push([cx, Math.cos(a) * r, 4.5 + Math.sin(a) * r]);
    }
    chain(pts, 1.35, mat);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const cageA = ph;
    const baseM = Rz(-0.18);

    // Sturdy golden brass A-frame support stand + bottom base rails + curved ball chute
    rot(baseM, [0, 0, 0]);
    grp(() => {
      for (const sx of [-16.8, 16.8]) {
        chain([[sx, -11.5, -18.5], [sx, 0, 4.5], [sx, 11.5, -18.5]], 1.9, goldDk);
      }
      chain([[-16.8, -11.5, -18.5], [16.8, -11.5, -18.5]], 1.9, goldDk);
      chain([[-16.8, 11.5, -18.5], [16.8, 11.5, -18.5]], 1.9, goldDk);
      // Curved gold exit chute trough angled toward front-right
      chain([[5.5, 11.5, -7.5], [13.5, 15.5, -12.5], [20.5, 16.5, -16.0]], 1.7, gold);
      chain([[1.5, 11.5, -9.5], [9.5, 16.5, -14.5], [16.5, 17.5, -18.0]], 1.7, gold);
    }, true);

    // Spinning golden wire spherical bingo cage rotating around its horizontal axle
    rot(mul(baseM, Rx(cageA)), [0, 0, 4.5]);
    const R = 15.2;
    grp(() => {
      // Two end-cap rings & central equator ring
      addRingYZ(-10.5, 10.6, gold, 12);
      addRingYZ(0, R, gold, 16);
      addRingYZ(10.5, 10.6, gold, 12);
      // Longitudinal wire ribs connecting rings
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        const pts = [];
        for (let j = 0; j <= 6; j++) {
          const v = -Math.PI * 0.42 + Math.PI * 0.84 * j / 6;
          pts.push([Math.sin(v) * R * 0.96, Math.cos(v) * Math.cos(a) * R, 4.5 + Math.cos(v) * Math.sin(a) * R]);
        }
        chain(pts, 1.25, gold);
      }
      // Horizontal crank shaft & wooden handle knob turning in sync with the cage
      chain([[14.5, 0, 4.5], [21.5, 0, 4.5], [21.5, 0, 14.0]], 1.55, goldDk);
      chain([[21.5, 0, 14.0], [27.5, 0, 14.0]], 2.15, wood);
    }, true);

    // Colorful glossy tumbling bingo balls inside the spinning cage
    const balls = [
      [0, -4.5, 0.2, bRed], [5.5, 4.0, -2.5, bBlue], [-5.2, 2.5, -3.5, bYel],
      [-2.0, -5.0, 7.5, bGrn], [4.2, -3.2, 5.8, bYel], [-4.5, 4.8, 3.8, bRed]
    ];
    for (let i = 0; i < balls.length; i++) {
      const [bx, by, bz, mat] = balls[i];
      const wobble = Math.sin(ph + i * 1.4) * 2.4;
      addEll(bx, by + wobble * 0.5, bz + 2.5 + wobble * 0.4, 4.1, 4.1, 4.1, mat);
    }

    // Hero red bingo ball popping smoothly out along the front exit chute!
    rot(baseM, [0, 0, 0]);
    const u = t / N;
    const pop = u < 0.72 ? u / 0.72 : 1.0 - (u - 0.72) / 0.28;
    const ex = 6.5 + pop * 12.0;
    const ey = 12.0 + pop * 4.5;
    const ez = -6.0 - pop * 8.5 + (u < 0.35 ? Math.sin(u / 0.35 * Math.PI) * 5.0 : 0);
    addEll(ex, ey, ez, 4.6, 4.6, 4.6, bRed);

    if (u > 0.25 && u < 0.80) {
      const sp = [0, 1, 2, 3, 2, 1, 0][Math.floor((u - 0.25) / 0.55 * 7)] || 0;
      if (sp > 0) { const p = scr(ex, ey, ez + 5.5); sparks.push([p[0] + 4, p[1] - 3, sp, SPARK]); }
    }
    end();

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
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
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return play_bingo_cage_iso;
}
]);
