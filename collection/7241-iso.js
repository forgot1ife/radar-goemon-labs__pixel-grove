window.pixelBatch("7241-iso",[
function(){
const paper_star_moravian_iso = (() => {
  // 星が尖る白い立体星ランタン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function mixHex(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | Math.round(ar + (br - ar) * k) | (Math.round(ag + (bg - ag) * k) << 8) | (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }

  const OUT_BASE = hx("#251728");
  const OUT_GOLD = hx("#6e4720");
  const PAPER = [hx("#6f7e99"), hx("#99aac2"), hx("#cbd5e6"), hx("#edf2fa"), hx("#ffffff")];
  const WARM = [hx("#b86b1e"), hx("#e09934"), hx("#f5c758"), hx("#ffe89e"), hx("#fff9db")];
  const CORD = hx("#a6906a");
  const HALO = hx("#ffdf82");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // Build exact convex 4-sided pyramid along unit vector dir from distance baseD to tipLen
  function makePyramid(dir, baseD, baseR, tipLen) {
    const d = norm(dir);
    const up = Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0];
    const u = norm(cross(up, d));
    const v = cross(d, u);
    const b0 = [d[0] * baseD, d[1] * baseD, d[2] * baseD];
    const apex = [d[0] * tipLen, d[1] * tipLen, d[2] * tipLen];
    const corners = [
      [b0[0] + u[0] * baseR + v[0] * baseR, b0[1] + u[1] * baseR + v[1] * baseR, b0[2] + u[2] * baseR + v[2] * baseR],
      [b0[0] - u[0] * baseR + v[0] * baseR, b0[1] - u[1] * baseR + v[1] * baseR, b0[2] - u[2] * baseR + v[2] * baseR],
      [b0[0] - u[0] * baseR - v[0] * baseR, b0[1] - u[1] * baseR - v[1] * baseR, b0[2] - u[2] * baseR - v[2] * baseR],
      [b0[0] + u[0] * baseR - v[0] * baseR, b0[1] + u[1] * baseR - v[1] * baseR, b0[2] + u[2] * baseR - v[2] * baseR]
    ];
    const planes = [];
    // Base cap facing -d
    const bn = [-d[0], -d[1], -d[2]];
    planes.push(bn[0], bn[1], bn[2], dot(bn, b0));
    // 4 triangular side faces with outward normals
    for (let i = 0; i < 4; i++) {
      const a = corners[i], b = corners[(i + 1) % 4];
      let n = norm(cross(sub(b, a), sub(apex, a)));
      const mid = [(b0[0] + apex[0]) * 0.5, (b0[1] + apex[1]) * 0.5, (b0[2] + apex[2]) * 0.5];
      if (dot(n, sub(a, mid)) < 0) n = [-n[0], -n[1], -n[2]];
      planes.push(n[0], n[1], n[2], dot(n, apex));
    }
    const pts = corners.concat([apex]);
    let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9, az = 1e9, bz = -1e9;
    for (const p of pts) {
      if (p[0] < ax) ax = p[0]; if (p[0] > bx) bx = p[0];
      if (p[1] < ay) ay = p[1]; if (p[1] > by) by = p[1];
      if (p[2] < az) az = p[2]; if (p[2] > bz) bz = p[2];
    }
    return { pl: planes, c: [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2], r: Math.hypot(bx - ax, by - ay, bz - az) / 2 };
  }

  // Precompute all 18 3D Moravian star pyramid spikes (6 cardinal + 12 diagonal edge spikes!)
  const baseSpikes = [];
  for (const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) {
    baseSpikes.push(makePyramid(d, 4.8, 5.7, 24.4));
  }
  for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
    baseSpikes.push(makePyramid([s1, s2, 0], 5.2, 4.5, 19.8));
    baseSpikes.push(makePyramid([s1, 0, s2], 5.2, 4.5, 19.8));
    baseSpikes.push(makePyramid([0, s1, s2], 5.2, 4.5, 19.8));
  }
  // Core connecting cube planes so no gaps peek between spike bases
  const coreBox = {
    pl: [1,0,0,6.6, -1,0,0,6.6, 0,1,0,6.6, 0,-1,0,6.6, 0,0,1,6.6, 0,0,-1,6.6],
    c: [0, 0, 0], r: 11.4
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.55 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hitPoly(P, M, X0, Y0) {
    const ox = M[0] * X0 + M[3] * Y0;
    const oy = M[1] * X0 + M[4] * Y0;
    const oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6];
    const dy = M[1] + M[4] + M[7];
    const dz = M[2] + M[5] + M[8];
    let lo = -1e9, hi = 1e9, bi = -1;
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
    hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    return true;
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    const glow = 0.28 + 0.70 * (0.5 + 0.5 * Math.sin(ph));
    const sway = Math.sin(ph * 0.5) * 0.10;
    const M = mul(Rz(0.24 + sway), Rx(0.18 + Math.cos(ph * 0.5) * 0.05));
    const allPrims = [coreBox].concat(baseSpikes);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < allPrims.length; pi++) {
      const p = allPrims[pi];
      const bx0 = M[0] * p.c[0] + M[1] * p.c[1] + M[2] * p.c[2];
      const by0 = M[3] * p.c[0] + M[4] * p.c[1] + M[5] * p.c[2];
      const bz0 = M[6] * p.c[0] + M[7] * p.c[1] + M[8] * p.c[2];
      const bx = OX + K * (bx0 - by0), by = OY + K * ((bx0 + by0) * 0.5 - bz0);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const far = bx0 + by0 + bz0 + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hitPoly(p.pl, M, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
          // Warm internal lantern light glowing brightest near center & valleys, fading toward paper tips
          const rad = Math.hypot(hlx, hly, hlz);
          const fRad = Math.max(0, 1 - rad / 25.0);
          const wt = Math.max(0, Math.min(1, glow * (0.24 + fRad * 0.96)));
          const qt = Math.round(wt * 4) / 4;
          dep[i] = dv; oid[i] = pi + 1; hard[i] = 1;
          col[i] = mixHex(PAPER[sh], WARM[sh], qt);
          lin[i] = mixHex(PAPER[0], WARM[0], qt * 0.65);
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.2) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const outCol = mixHex(OUT_BASE, OUT_GOLD, glow * 0.42);
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = outCol;
      }
    }
    // Delicate hanging cord rising above top apex
    for (let y = 11; y <= 17; y++) {
      if (!buf[y * size + 40]) buf[y * size + 40] = y === 11 ? WARM[3] : CORD;
    }
    // Pulsing golden light pinpoints radiating cleanly around inner valleys when glowing bright
    if (glow > 0.50) {
      const pts = [[20, 34], [60, 34], [20, 50], [60, 50], [31, 20], [49, 20], [31, 63], [49, 63]];
      for (const [gx, gy] of pts) {
        if (buf[gy * size + gx]) continue;
        buf[gy * size + gx] = WARM[4];
        if (glow > 0.80 && ((gx + gy + Math.floor(t / 8)) % 2 === 0)) {
          buf[gy * size + gx - 1] = HALO; buf[gy * size + gx + 1] = HALO;
          buf[(gy - 1) * size + gx] = HALO; buf[(gy + 1) * size + gx] = HALO;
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
return paper_star_moravian_iso;
},
function(){
const white_birch_bark_curl_iso = (() => {
  // くるりと捲れる白樺の樹皮片　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [52, 34, 52], L = [255, 252, 244];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), BREEZE = hx("#dce4ed");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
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

  const bark = ramp("#e8edf2", 0.36);
  const lent = ramp("#3b2f2d", 0.40);
  const inner = ramp("#e0814a", 0.48);
  const innerDk = ramp("#b5552c", 0.48);
  const wood = ramp("#e3c098", 0.38);
  const woodRing = ramp("#b58962", 0.38);
  const moss = ramp("#568c42", 0.45);

  const dashes = [
    [-12, 0.4, 1.3], [-6, 1.2, 1.1], [2, 0.2, 1.4],
    [10, 1.6, 1.2], [-10, -1.2, 1.2], [6, -0.7, 1.1], [13, -0.2, 1.3]
  ];

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const flutter = Math.sin(ph);
    const flutter2 = Math.sin(ph - 0.8);

    // 1. White birch log lying diagonally across 3D iso space (lower-left -> upper-right)
    const logM = mul(Rz(-0.28), Ry(1.08));
    S.grp(() => {
      S.rot(logM, [-2, 0, 11]);
      const logPat = (lx, ly, lz, nx, ny, nz) => {
        // Upper-right flat cut cross-section exposing concentric growth rings & pith crack
        if (Math.abs(lz - 29.0) < 0.7) {
          const d = Math.hypot(lx + 2, ly);
          if (d < 1.8) return lent;
          if (ly > -0.6 && ly < 0.6 && lx > -2 && lx < 6) return lent;
          if (d > 10.6) return bark;
          return Math.floor(d * 0.75) % 2 === 0 ? wood : woodRing;
        }
        // Exposed warm apricot-orange inner bark patch peeled across middle front face
        const ang = Math.atan2(ly, lx + 2);
        if (lz > 6.5 && lz < 20.5 && ang > -0.2 && ang < 1.85) {
          if (lz > 18.8) return innerDk;
          return (Math.abs(lz - 11.5) < 0.8 || Math.abs(lz - 16.0) < 0.8) ? innerDk : inner;
        }
        // Iconic dark horizontal birch lenticel dashes
        for (const [dz, da, dl] of dashes) {
          if (Math.abs(lz - (dz + 11.0)) < 0.8 && Math.abs(ang - da) < 0.45 * dl) return lent;
        }
        return bark;
      };
      S.cyl(-2, 0, -7.0, 29.0, 12.2, 12.0, bark, logPat);
      S.end();
    });

    // Small lush green moss cushion tucked right on the lower-left bark rim
    S.ell(-16.0, 8.8, 12.6, 3.6, 2.8, 2.2, moss);
    S.ell(-18.2, 6.2, 10.8, 2.4, 2.2, 1.8, moss);

    // 2. Smooth 3D curling papery birch bark strip fluttering gently in the breeze!
    S.line_(() => {
      S.grp(() => {
        const segs = 12;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const cx = -3.0 + u * 21.5 + Math.sin(u * Math.PI * 1.1) * 2.5 + flutter * u * 1.4;
          const cy = 9.0 + Math.sin(u * Math.PI * 0.9) * 3.5 + u * 3.0;
          const cz = 4.2 + Math.sin(u * Math.PI * 0.95) * 4.2 + flutter2 * u * 2.2;
          const pitch = -0.35 + u * 1.35 + flutter * 0.08 * u;
          S.rot(mul(Rz(-0.2 + u * 0.5), Rx(pitch)), [cx, cy, cz]);
          const mat = u > 0.42 ? inner : bark;
          const pat = (lx, ly, lz) => (u > 0.14 && u < 0.28 && Math.abs(lz - cz) < 0.8) ? lent : mat;
          S.box(cx, cy, cz, 2.2, 0.75, 4.0 - u * 0.9, mat, pat);
          S.end();
        }
        // Crisp rolled papery bark scroll lip at free fluttering end
        const tx = 18.8 + flutter * 1.4, ty = 12.2, tz = 6.2 + flutter2 * 2.2;
        S.rot(Rx(Math.PI / 2), [tx, ty, tz]);
        S.cyl(tx, ty, tz - 3.2, tz + 3.2, 2.8, 2.8, inner);
        S.end();
      });
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, nx, ny, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Delicate breeze swoosh ticks drifting past the fluttering curl tip
    const bt = (t % N) / N;
    if (bt > 0.14 && bt < 0.72) {
      const wx = Math.round(52 + (bt - 0.14) * 18);
      const wy = Math.round(35 + Math.sin(bt * Math.PI * 2.5) * 2.5);
      if (wx > 8 && wx < size - 10) {
        buf[wy * size + wx] = WHITE;
        buf[wy * size + wx + 1] = WHITE;
        buf[wy * size + wx + 2] = BREEZE;
        buf[(wy + 2) * size + wx + 1] = BREEZE;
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
return white_birch_bark_curl_iso;
},
function(){
const silk_sleep_bonnet_iso = (() => {
  // 艶やかな桃色のシルクおやすみ帽　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [68, 28, 52], L = [255, 244, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#fff4f0");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    o.dp = o.bc[0] + o.bc[1] + o.bc[2];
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  const silk = ramp("#f0aeb0", 0.44);
  const silkDk = ramp("#d47f89", 0.48);
  const silkLt = ramp("#ffd0d2", 0.36);
  const silkHi = [hx("#ffd4cf"), hx("#ffe6e3"), hx("#fff4f2"), hx("#ffffff"), hx("#ffffff")];
  const rib = ramp("#e88496", 0.46);
  const hollow = [hx("#2e1828"), hx("#2e1828"), hx("#422133"), hx("#5c2e40"), hx("#5c2e40")];

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const br = Math.sin(ph);
    const puff = 1 + br * 0.045;
    const sway = br * 1.1;
    const sheenX = -4.0 + Math.sin(ph - 0.5) * 6.5;
    const tiltM = mul(Rz(-0.18), Rx(0.26 + br * 0.03));

    S.rot(tiltM, [0, 0, 12]);
    // 1. Hollow dark underside opening shadow
    S.ell(0, 2.2, 2.6, 14.8, 12.2, 3.6, hollow);

    // 2. Soft ruched elastic silk headband cuff wrapping warmly around rim
    S.cyl(0, 0, 2.0, 8.2, 16.5, 16.2, silk, (lx, ly, lz) => {
      const ruch = Math.sin(Math.atan2(ly, lx) * 14 + br * 0.3);
      if (lz > 6.8 && ruch > 0.35) return silkLt;
      if (ruch < -0.52) return silkDk;
      return silk;
    });

    // 3. Voluminous plush gathered peach-pink silk bonnet dome with satin pleats
    const crownPat = (lx, ly, lz) => {
      const pleat = Math.sin(Math.atan2(ly, lx) * 9.0 + br * 0.2);
      const sd = Math.hypot((lx - sheenX) * 0.55, (ly + 4.0) * 0.65);
      if (lz > 24.0 && sd < 3.6 && pleat > -0.3) return silkHi;
      if (lz > 19.0 && sd < 6.4 && pleat > 0.05) return silkLt;
      if (pleat < -0.60 && lz < 23.0) return silkDk;
      return silk;
    };
    S.grp(() => {
      S.ell(0, -1.5, 17.2, 20.5 * puff, 19.0 * puff, 13.8 * puff, silk, crownPat);
      for (let i = 0; i < 6; i++) {
        const a = i * (Math.PI / 3) - 0.15;
        S.ell(Math.cos(a) * 12.2 * puff, -1.5 + Math.sin(a) * 11.2 * puff, 12.8 + (i % 2) * 1.2, 9.6 * puff, 9.2 * puff, 9.4 * puff, silk, crownPat);
      }
    });

    // 4. Sweet silk ribbon bow tie nestled on front-left cuff with gently fluttering tails
    S.line_(() => {
      S.grp(() => {
        const bx = -5.5, by = 16.2, bz = 5.4;
        S.ell(bx - 4.5, by + 0.4, bz + 0.4, 3.8, 1.8, 2.6, rib);
        S.ell(bx + 4.5, by - 0.4, bz + 0.4, 3.8, 1.8, 2.6, rib);
        S.ell(bx, by + 0.8, bz + 0.2, 2.2, 1.8, 2.2, rib);
        S.rot(mul(tiltM, Rz(0.25 + sway * 0.08)), [bx - 1.5, by + 1.0, bz - 1.2]);
        S.box(bx - 2.6, by + 1.2, bz - 4.5, 1.2, 0.7, 3.4, rib);
        S.rot(mul(tiltM, Rz(-0.28 + sway * 0.06)), [bx + 1.5, by + 1.0, bz - 1.2]);
        S.box(bx + 2.6, by + 1.2, bz - 4.5, 1.2, 0.7, 3.4, rib);
      });
    });
    S.end();
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => b.dp - a.dp);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.dp + p.r * 1.75;
      const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
      const P = p.pl, q = p.q, e = p.e, pat = p.pat, mat = p.mat, pid = p.id, ps = p.s ? 1 : 0;
      const erx = e ? e[0] : 1, ery = e ? e[1] : 1, erz = e ? e[2] : 1;
      const ex = dx / erx, ey = dy / ery, ez = dz / erz, eA = ex * ex + ey * ey + ez * ez;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
          const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
          let hs, hnx, hny, hnz;
          if (p.k === 0) {
            let lo = -1e9, hi = 1e9, bi = -1;
            for (let k = 0; k < P.length; k += 4) {
              const den = P[k] * dx + P[k + 1] * dy + P[k + 2] * dz;
              const num = P[k + 3] - (P[k] * ox + P[k + 1] * oy + P[k + 2] * oz);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { bi = -1; break; }
              if (hi < lo) { bi = -1; break; }
            }
            if (bi < 0) continue;
            hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
          } else if (p.k === 1) {
            const ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
            const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
            const D = B * B - A * C;
            if (D < 0 || A < 1e-9) continue;
            const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
            let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
            if (za > zb) { const w = za; za = zb; zb = w; }
            const lo = sa > za ? sa : za;
            if (sb >= zb) {
              if (zb < lo) continue;
              hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
            } else {
              if (sb < lo) continue;
              hs = sb;
              const vx = ux + hs * dx, vy = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(vx, vy, kk * r) || 1;
              hnx = vx / l; hny = vy / l; hnz = -kk * r / l;
            }
          } else {
            const c = p.c, lx0 = (ox - c[0]) / erx, ly0 = (oy - c[1]) / ery, lz0 = (oz - c[2]) / erz;
            const B = lx0 * ex + ly0 * ey + lz0 * ez, C = lx0 * lx0 + ly0 * ly0 + lz0 * lz0 - 1, D = B * B - eA * C;
            if (D < 0) continue;
            hs = (-B + Math.sqrt(D)) / eA;
            hnx = (lx0 + hs * ex) / erx; hny = (ly0 + hs * ey) / ery; hnz = (lz0 + hs * ez) / erz;
            const l = Math.hypot(hnx, hny, hnz) || 1;
            hnx /= l; hny /= l; hnz /= l;
          }
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const r = pat ? pat(ox + hs * dx, oy + hs * dy, oz + hs * dz) : mat;
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const s1 = t >= 5 && t <= 15 ? (Math.abs(t - 10) < 3 ? 2 : 1) : 0;
    const s2 = t >= 21 && t <= 31 ? (Math.abs(t - 26) < 3 ? 2 : 1) : 0;
    const star = (sx, sy, r) => {
      if (r < 1) return;
      buf[sy * size + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPARK : WHITE;
        buf[sy * size + sx - k] = c; buf[sy * size + sx + k] = c;
        buf[(sy - k) * size + sx] = c; buf[(sy + k) * size + sx] = c;
      }
    };
    star(18, 22, s1);
    star(63, 24, s2);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return silk_sleep_bonnet_iso;
},
function(){
const electric_panini_press_iso = (() => {
  // 波型鉄板のパニーニプレス機　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 24, 52], L = [255, 250, 238];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), MIST = hx("#f4f6ff"), MISTL = hx("#96a6c4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.dp = o.bc[0] + o.bc[1] + o.bc[2];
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const steel = ramp("#95a2ba", 0.48);
  const steelHi = [hx("#bcc7db"), hx("#dbe5f5"), hx("#f0f5ff"), hx("#ffffff"), hx("#ffffff")];
  const iron = ramp("#282b3b", 0.50), ironRib = ramp("#4a5068", 0.48);
  const bread = ramp("#e09842", 0.44), breadGr = flat("#6e3310");
  const cheese = ramp("#ffd24c", 0.30), tomato = ramp("#de3a35", 0.44), lettuce = ramp("#4fa840", 0.44);
  const ledR = flat("#ff574a"), ledG = flat("#56eb88");

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const press = (0.5 + 0.5 * Math.sin(ph)) * 1.4;
    const sheenX = -15 + ((t / N) * 30);

    // 1. Sturdy lower brushed steel base on dark rubber feet + ribbed cast-iron plate
    S.grp(() => {
      for (const fx of [-11.5, 11.5]) for (const fy of [-8.5, 8.5]) S.box(fx, fy, 1.0, 2.2, 2.2, 1.0, iron);
      S.box(0, 0, 4.8, 15.2, 11.6, 2.8, steel, (x, y, z, nx, ny) => {
        if (ny > 0.7 && Math.abs(x) < 7.6 && z > 2.8 && z < 6.4) {
          if (Math.hypot(x + 4.2, z - 4.6) < 1.1) return ledR;
          if (Math.hypot(x, z - 4.6) < 1.1) return (t % 18) < 12 ? ledG : iron;
          if (Math.abs(x - 4.6) < 1.2 && Math.abs(z - 4.6) < 1.2) return steelHi;
          return iron;
        }
        return Math.abs(x - sheenX) < 3.2 ? steelHi : steel;
      });
      S.box(0, 0, 8.6, 14.2, 10.6, 1.0, iron, (x) => (Math.floor(x + 30) % 3 === 0) ? ironRib : iron);
    });

    // 2. Thick toasted panini sandwich nestled between the ribbed plates
    const bPat = (x, y, z, nx, ny, nz) => (nz > 0.6 && ((Math.floor(x + y + 40) % 4) === 0)) ? breadGr : bread;
    S.line_(() => {
      S.grp(() => {
        S.box(0, 0.2, 10.6, 11.2, 8.8, 1.2, bread, bPat);
        S.box(0, 0.4, 12.0, 11.4, 9.0, 0.6, lettuce);
        S.box(0, 0.2, 12.9, 10.2, 8.2, 0.6, tomato);
        S.box(0, 0.2, 14.2, 11.1, 8.8, 1.1, bread, bPat);
        S.box(-4.0, 9.0, 12.2, 2.7, 0.9, 1.8, cheese);
        S.box(4.6, 9.0, 12.6, 2.5, 0.9, 1.6, cheese);
        S.box(11.2, 2.0, 12.2, 0.9, 2.8, 1.6, cheese);
      });
    });

    // 3. Rear hinge arms & heavy brushed stainless steel clamshell upper lid pressing gently
    const lidTilt = -0.14 + press * 0.035;
    S.box(-11.0, -10.8, 12.8, 1.7, 1.5, 5.2, iron);
    S.box(11.0, -10.8, 12.8, 1.7, 1.5, 5.2, iron);
    S.rot(Rx(lidTilt), [0, -10.8, 16.4], [0, 0, -press * 0.6]);
    S.grp(() => {
      S.box(0, 0, 17.6, 14.2, 10.6, 1.0, iron, (x) => (Math.floor(x + 30) % 3 === 0) ? ironRib : iron);
      S.box(0, 0, 21.0, 14.8, 11.2, 2.6, steel, (x, y, z, nx, ny, nz) => {
        if (nz > 0.6) {
          if (Math.abs(x - sheenX) < 3.4) return steelHi;
          if (Math.abs(y + 1.0) < 5.6 && (Math.floor(x + 30) % 5 === 0)) return ironRib;
        }
        return steel;
      });
      S.line_(() => {
        S.box(-11.6, 12.0, 19.6, 1.3, 2.0, 1.2, steel);
        S.box(11.6, 12.0, 19.6, 1.3, 2.0, 1.2, steel);
        S.box(0, 14.0, 19.6, 12.4, 1.5, 1.5, iron);
      });
    });
    S.end();
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => b.dp - a.dp);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (let pi = 0; pi < prims.length; pi++) {
      const p = prims[pi];
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, T = p.t, far = p.dp + p.r * 1.75;
      const dx = M ? M[0] + M[3] + M[6] : 1, dy = M ? M[1] + M[4] + M[7] : 1, dz = M ? M[2] + M[5] + M[8] : 1;
      const P = p.pl, pat = p.pat, mat = p.mat, pid = p.id, ps = p.s ? 1 : 0;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          let ox = X0, oy = Y0, oz = 0;
          if (M) {
            const ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
            ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
          }
          let lo = -1e9, hi = 1e9, bi = -1;
          for (let k = 0; k < 24; k += 4) {
            const den = P[k] * dx + P[k + 1] * dy + P[k + 2] * dz;
            const num = P[k + 3] - (P[k] * ox + P[k + 1] * oy + P[k + 2] * oz);
            if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
            else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
            else if (num < 0) { bi = -1; break; }
            if (hi < lo) { bi = -1; break; }
          }
          if (bi < 0) continue;
          const dv = X0 + Y0 + 3 * hi;
          if (dv <= dep[i]) continue;
          const hnx = P[bi], hny = P[bi + 1], hnz = P[bi + 2];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, nx, ny, nz) : mat;
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Crisp white rounded steam puffs drifting sideways cleanly outside the press (keeping occ ~80%)
    const mist = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const life = ((t / N) * 1.5 + i * 0.33 + (side > 0 ? 0.16 : 0)) % 1;
        const sx = Math.round(OX + side * (22 + life * 5.8));
        const sy = Math.round(OY - (side < 0 ? 15 : 13) - life * life * 5.5 + Math.sin(life * 5 + i) * 1.0);
        const r = Math.round(life < 0.4 ? 1.6 + life * 2.0 : 2.3 - (life - 0.4) * 2.2);
        if (r < 1 || sx < 10 || sx > size - 11) continue;
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= r) mist.push([sx + dx, sy + dy]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) buf[m[1] * size + m[0]] = MIST;
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_panini_press_iso;
},
function(){
const wooden_clapper_bones_iso = (() => {
  // 指に挟んで鳴らす木製ボーンズ　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 64, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 14, 28], L = [255, 224, 206];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), GOLD = [hx("#d99130"), hx("#ffca52"), hx("#fff4bf")], CORAL = hx("#ff7a70");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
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
    hs = s; hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const rose = ramp("#7d2e42", 0.56);
  const roseGrain = ramp("#521b2b", 0.56);
  const roseSheen = ramp("#b04e5e", 0.42);
  const goldMat = ramp("#e8b648", 0.35);

  function drawBone(pivot, rotM, curveDir, sheenShift) {
    S.line_(() => {
      S.grp(() => {
        const segs = 20;
        const lenB = 46;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const arch = Math.sin(u * Math.PI) * 5.2 * curveDir;
          const zLoc = u * lenB;
          const w = 4.2 + Math.sin(u * Math.PI) * 0.9 + (u > 0.85 || u < 0.15 ? 0.6 : 0);
          const endFade = u < 0.08 ? 0.72 : (u > 0.92 ? 0.72 : 1.0);
          const pat = (lx, ly, lz) => {
            const spineDist = Math.abs(lx - (pivot[0] + arch - 1.2));
            if (spineDist < 1.25 && Math.abs(u - sheenShift) < 0.24) return roseSheen;
            if (Math.sin(lx * 2.4 + lz * 0.35) > 0.68) return roseGrain;
            return rose;
          };
          S.rot(rotM, pivot);
          S.ell(pivot[0] + arch, pivot[1], pivot[2] + zLoc, w * endFade, 2.35, 3.6, rose, pat);
          S.end();
        }
        // Subtle decorative gold inlay dot near upper tip
        const uD = 0.82, aD = Math.sin(uD * Math.PI) * 5.2 * curveDir;
        S.rot(rotM, pivot);
        S.ell(pivot[0] + aD, pivot[1] + 2.0, pivot[2] + uD * lenB, 1.3, 1.0, 1.3, goldMat);
        S.end();
      });
    });
  }

  function build(t, S) {
    let open = 0.30;
    if (t < 8) open = 0.28 + Math.sin(t / 8 * Math.PI) * 0.18;
    else if (t === 8 || t === 9) open = 0.02;
    else if (t < 16) open = 0.04 + Math.sin((t - 9) / 7 * Math.PI) * 0.30;
    else if (t === 16 || t === 17) open = 0.02;
    else open = 0.04 + Math.sin((t - 17) / 19 * Math.PI) * 0.32;

    const sheen = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t / N * Math.PI * 2));
    // Inner bowed rosewood bone + outer swinging rosewood bone hinged near finger pivot
    const p1 = [-4.5, 0, 2.0];
    const p2 = [5.5, 1.8, 1.5];
    drawBone(p1, mul(Rz(-0.22), Ry(-0.34 - open * 0.12)), -1, sheen);
    drawBone(p2, mul(Rz(-0.18), Ry(-0.26 + open * 0.48)), 1, sheen + 0.12);
  }

  function linePx(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (x > 5 && x < size - 6 && y > 5 && y < size - 6) buf[y * size + x] = c;
    }
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, nx, ny, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Crisp radiating gold-coral rhythm burst lines on clack #1 (f=8..9) and clack #2 (f=16..17)
    let impact = 0;
    if (t === 8 || t === 9) impact = t === 9 ? 1.0 : 0.7;
    else if (t > 9 && t < 13) impact = 0.5 * (1 - (t - 9) / 4);
    else if (t === 16 || t === 17) impact = t === 17 ? 1.0 : 0.75;
    else if (t > 17 && t < 22) impact = 0.8 * (1 - (t - 17) / 5);
    if (impact > 0.15) {
      const ix = 26, iy = 24, spread = 4 + (1 - impact) * 7;
      const rays = [[-0.95, -0.4], [-0.45, -0.95], [0.25, -0.95], [-1.0, 0.3], [0.85, -0.55], [0.7, 0.45]];
      for (let i = 0; i < rays.length; i++) {
        const [rx, ry] = rays[i];
        linePx(ix + rx * spread, iy + ry * spread, ix + rx * (spread + 7.5 * impact), iy + ry * (spread + 7.5 * impact), i % 2 === 0 ? GOLD[2] : (impact > 0.7 ? CORAL : GOLD[1]));
      }
    }
    // Playful tiny resonance wave ticks floating right of the clappers
    const vt = (t % 18) / 18;
    if (vt > 0.1 && vt < 0.75) {
      const ox = Math.round(58 + (vt - 0.1) * 5), oy = Math.round(30 - (vt - 0.1) * 6);
      if (ox < size - 8 && oy > 8) {
        buf[oy * size + ox] = GOLD[1];
        buf[(oy + 2) * size + ox + 1] = GOLD[2];
        buf[(oy + 4) * size + ox] = GOLD[1];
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
return wooden_clapper_bones_iso;
},
function(){
const terraced_stone_wall_pad_iso = (() => {
  // 野面積みの古い石垣テラス　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 54, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728");

  function hash(a, b) {
    let n = (Math.floor(a) * 374761393 + Math.floor(b) * 668265263) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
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
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  const S = {
    rot(M, p, v) {
      v = v || [0, 0, 0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      const bb = [OX+K*(cx-cy-a-b)-1, OX+K*(cx-cy+a+b)+1, OY+K*((cx+cy-a-b)*0.5-cz-c)-1, OY+K*((cx+cy+a+b)*0.5-cz+c)+1];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), bb, mat, pat });
    },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      const hr = Math.hypot(rx, ry);
      const bb = [OX+K*(cx-cy-hr)-1, OX+K*(cx-cy+hr)+1, OY+K*((cx+cy)*0.5-cz-rz-hr*0.5)-1, OY+K*((cx+cy)*0.5-cz+rz+hr*0.5)+1];
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), bb, mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0, r1), (z1-z0)/2), mat, pat });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || hx("#fffbe0"), 1]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) buf[y * size + x] = c; }

  const mortar = ramp("#2e2736", 0.6);
  const stoneA = ramp("#7a7e91", 0.52);
  const stoneB = ramp("#8b8085", 0.5);
  const stoneC = ramp("#6f828e", 0.52);
  const capMat = ramp("#9598a8", 0.44);
  const grass = ramp("#6da143", 0.48);
  const moss = ramp("#588c38", 0.5);
  const stemC = hx("#3f7332");
  const stemL = ramp("#6fa642", 0.4);
  const petal = ramp("#ffca3a", 0.35);
  const center = ramp("#d95f24", 0.42);
  const soil = ramp("#5b4135", 0.55);
  const mats = [stoneA, stoneB, stoneC];

  // Irregular sculpted fieldstones along both visible battered terrace faces (+x front-right, +y front-left)
  const frontLeftStones = [
    // bottom row
    [-11.5, 16.5, 3.8, 4.4, 2.2, 3.4, 0],
    [-3.0,  16.7, 3.4, 3.8, 2.3, 3.0, 1],
    [4.4,   16.6, 4.1, 3.9, 2.2, 3.6, 2],
    [12.2,  16.3, 3.6, 4.2, 2.3, 3.3, 0],
    // middle row
    [-12.8, 15.8, 9.7, 3.2, 2.1, 2.9, 2],
    [-5.8,  16.1, 9.8, 4.0, 2.3, 3.4, 0],
    [2.1,   16.0, 10.4, 3.6, 2.1, 3.1, 1],
    [9.4,   15.8, 9.5, 3.4, 2.2, 2.8, 2],
    [14.2,  15.6, 9.6, 2.2, 2.1, 2.7, 1],
    // upper row
    [-10.4, 15.4, 15.1, 4.6, 2.2, 2.7, 1],
    [-1.4,  15.5, 15.2, 4.0, 2.1, 2.6, 2],
    [6.6,   15.4, 15.3, 4.1, 2.1, 2.7, 0],
    [13.4,  15.1, 15.1, 2.9, 2.1, 2.6, 1]
  ];
  const frontRightStones = [
    // bottom row
    [16.5, -11.0, 3.7, 2.2, 4.5, 3.4, 1],
    [16.7, -2.5,  3.5, 2.3, 3.8, 3.1, 2],
    [16.5, 5.2,   4.0, 2.2, 4.0, 3.5, 0],
    [16.1, 12.6,  3.6, 2.2, 3.8, 3.2, 1],
    // middle row
    [15.9, -12.6, 9.6, 2.2, 3.3, 2.9, 0],
    [16.1, -5.0,  10.0, 2.3, 4.2, 3.3, 1],
    [15.9, 3.2,   9.9, 2.1, 3.6, 3.0, 2],
    [15.7, 10.6,  10.1, 2.2, 3.5, 3.1, 0],
    // upper row
    [15.4, -9.8,  15.2, 2.1, 4.8, 2.6, 2],
    [15.5, -0.8,  15.3, 2.1, 3.9, 2.7, 0],
    [15.3, 7.6,   15.2, 2.1, 4.1, 2.6, 1],
    [15.0, 14.0,  15.0, 2.1, 2.6, 2.6, 2]
  ];

  // Top paving flagstones + grassy edge clumps
  const topStones = [
    [-8, -8, 19.3, 5.2, 4.8, 1.3, 0],
    [2.5, -7.5, 19.2, 4.8, 4.2, 1.2, 1],
    [-8.5, 2.2, 19.3, 4.5, 4.5, 1.2, 2],
    [1.8, 2.5, 19.2, 5.0, 4.5, 1.2, 0],
    [10.2, 9.8, 19.2, 4.2, 4.0, 1.1, 1]
  ];

  function buildFlower(S, x, y, z, sway, sizeR, nx, ny) {
    const tx = x + nx * 2.2 + sway * 0.9;
    const ty = y + ny * 2.2 + sway * 0.4;
    const tz = z + 3.0;
    S.line([x, y, z], [tx, ty, tz], stemC, 8);
    // Tiny green leaf pair
    S.ell(x + nx * 1.1 + sway * 0.3, y + ny * 1.1, z + 1.4, 1.2, 0.8, 0.6, stemL);
    // Five-petal feel using clustered yellow ellipsoids + warm orange center
    S.grp(() => {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5 + 0.4;
        S.ell(tx + Math.cos(a) * sizeR * 0.85, ty + Math.sin(a) * sizeR * 0.85, tz + 0.2, sizeR * 0.72, sizeR * 0.72, sizeR * 0.52, petal);
      }
      S.ball([tx, ty, tz + 0.5], sizeR * 0.52, center);
    }, true);
  }

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const swayA = Math.sin(a * 2) * 1.1;
    const swayB = Math.sin(a * 2 + 1.3) * 1.0;

    // Slight battered trapezoidal core (wider at bottom, slightly recessed at top) filled with dark mortar
    const core = [
      [1, 0, 0.08, 16.9], [-1, 0, 0.08, 16.9],
      [0, 1, 0.08, 16.9], [0, -1, 0.08, 16.9],
      [0, 0, 1, 18.8], [0, 0, -1, 0]
    ];
    S.pl(core, [0, 0, 9.4], 25.5, mortar);

    // Top turf blanket slightly inset inside stone coping edge
    S.box(0, 0, 18.6, 15.1, 15.1, 1.3, grass, (x, y, z, i, nz) => {
      if (nz > 0.4) {
        const n = hash(x * 0.6 + 20, y * 0.6 + 20);
        if (Math.abs(x) > 12.2 || Math.abs(y) > 12.2) return n > 0.45 ? moss : grass;
        return n > 0.78 ? soil : (n > 0.3 ? grass : moss);
      }
      return mortar;
    });

    // Coping cap rim blocks around the top perimeter (clean isometric stone pad border)
    S.grp(() => {
      const capEdge = (x, y) => {
        const n = hash(x * 0.5 + 31, y * 0.5 + 17);
        return n > 0.72 ? moss : capMat;
      };
      S.box(0, 14.5, 18.8, 15.9, 1.9, 1.4, capMat, capEdge);
      S.box(14.5, 0, 18.8, 1.9, 15.9, 1.4, capMat, capEdge);
      S.box(0, -14.5, 18.8, 15.9, 1.9, 1.4, capMat, capEdge);
      S.box(-14.5, 0, 18.8, 1.9, 15.9, 1.4, capMat, capEdge);
    });

    // Individual protruding rough fieldstones on front-left & front-right battered walls
    for (const s of frontLeftStones) {
      S.ell(s[0], s[1], s[2], s[3], s[4], s[5], mats[s[6]]);
    }
    for (const s of frontRightStones) {
      S.ell(s[0], s[1], s[2], s[3], s[4], s[5], mats[s[6]]);
    }

    // Back top flagstones for natural terrace surface variation
    for (const s of topStones) {
      S.box(s[0], s[1], s[2], s[3], s[4], s[5], mats[s[6]]);
    }

    // Soft moss cushions nestled between wall stones
    S.ell(-7.0, 16.4, 12.6, 2.2, 1.2, 1.1, moss);
    S.ell(8.2, 16.2, 6.9, 2.0, 1.1, 1.0, moss);
    S.ell(16.2, -7.8, 12.8, 1.2, 2.3, 1.0, moss);
    S.ell(-11.0, -10.5, 20.3, 2.4, 2.0, 1.2, moss);

    // Wildflower clusters sprouting from crevices and terrace edge, swaying gently
    buildFlower(S, -7.2, 17.0, 12.8, swayA, 1.3, 0, 1);
    buildFlower(S, -4.6, 17.1, 13.0, swayB * 0.85, 1.05, 0, 1);
    buildFlower(S, 17.0, 1.2, 6.9, swayB, 1.25, 1, 0);
    buildFlower(S, 16.8, -8.2, 13.1, swayA * 0.9, 1.15, 1, 0);
    buildFlower(S, -11.0, -10.5, 20.8, swayA * 0.75, 1.35, -0.3, -0.3);
    buildFlower(S, -13.2, -8.2, 20.4, swayB * 0.8, 1.05, -0.2, 0.2);

    // Subtle sunlit pollen sparkle above terrace wildflowers
    if (t % 24 < 6) S.glint([-7.2 + swayA, 19.2, 16.6]);
    if ((t + 12) % 24 < 6) S.glint([-11.0 + swayA, -11.0, 24.5]);
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 52; K = 0.96;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(4, Math.floor(p.bb[0])); xb = Math.min(size - 5, Math.ceil(p.bb[1]));
        ya = Math.max(4, Math.floor(p.bb[2])); yb = Math.min(size - 5, Math.ceil(p.bb[3]));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.38 + 1, ry = K * p.r * 1.18 + 1;
        xa = Math.max(4, Math.floor(bx - rx)); xb = Math.min(size - 5, Math.ceil(bx + rx));
        ya = Math.max(4, Math.floor(by - ry)); yb = Math.min(size - 5, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
      }
    }
    for (const q of sparks) put(q[0], q[1], q[3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terraced_stone_wall_pad_iso;
},
function(){
const floating_lighthouse_ship_iso = (() => {
  // 赤い船体に灯台塔を載せた灯船　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c]);
    return o;
  }

  let prims = [], beams = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;
    for (const p of pts) {
      if(p[0]<a)a=p[0]; if(p[0]>d)d=p[0];
      if(p[1]<b)b=p[1]; if(p[1]>e)e=p[1];
      if(p[2]<c)c=p[2]; if(p[2]>f)f=p[2];
    }
    return [[(a+d)/2,(b+e)/2,(c+f)/2], Math.hypot(d-a,e-b,f-c)/2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i+1)%n];
      let ex = q[0]-p[0], ey = q[1]-p[1], l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a*p[0]+b*p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0,0,1,u1],[0,0,-1,-u0]] : [[0,1,0,u1],[0,-1,0,-u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : [p[0], u, p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }

  const hullRed = ramp("#cf2e35", 0.52);
  const darkRed = ramp("#941e27", 0.5);
  const navy = ramp("#243954", 0.45);
  const deck = ramp("#9e6840", 0.48);
  const white = ramp("#e8f0f7", 0.34);
  const towerBand = ramp("#d63a3e", 0.48);
  const brass = ramp("#e0a630", 0.45);
  const glass = ramp("#72d4ec", 0.35);
  const iron = ramp("#414a59", 0.5);
  const sea = ramp("#256da8", 0.5);
  const foam = ramp("#eaf7ff", 0.25);
  const beamW = hx("#fffce0"), beamY = hx("#ffdf5e"), beamO = hx("#eb9b28");

  // Counter-clockwise hull polygon pointing toward +x (front-right bow)
  const hullPts = [
    [-20, -6.5], [-11, -9.2], [9, -9.2], [21.5, 0],
    [9, 9.2], [-11, 9.2], [-20, 6.5]
  ];
  const innerPts = [
    [-18, -5.2], [-10, -7.6], [8, -7.6], [18, 0],
    [8, 7.6], [-10, 7.6], [-18, 5.2]
  ];

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const bob = Math.sin(a * 2) * 1.1;
    const roll = Math.sin(a * 2 - 0.6) * 0.045;
    const pitch = Math.cos(a * 2) * 0.025;
    const spin = a * 2; // two smooth golden revolutions per 48 frames

    // 1. Compact sculptural turquoise sea base with gently shifting foam crests
    S.grp(() => {
      S.cyl(0, 0, 0, 3.6, 20.5, 19.6, sea, (x, y, z, i, nz) => {
        if (nz > 0.4) {
          const w = Math.sin((x + y) * 0.32 + a * 2);
          return w > 0.68 ? foam : sea;
        }
        return sea;
      });
      // Soft foam collar encircling boat waterline
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + a * 0.5 + 0.35;
        const fx = Math.cos(ang) * 18.0;
        const fy = Math.sin(ang) * 10.2;
        const rr = 2.4 + Math.sin(ang * 2 + a * 2) * 0.4;
        S.ell(fx, fy, 3.7, rr * 1.3, rr, 0.85, foam);
      }
    });

    // 2. Rocking red lightship hull + white superstructure + central lighthouse tower
    S.rot(mul(Rx(roll), Ry(pitch)), [0, 0, 5], [0, 0, bob]);

    // Lower hull with navy waterline trim & crisp red freeboard
    S.grp(() => {
      S.vpr(3.2, 10.6, hullPts, hullRed, (x, y, z, i, nz) => {
        if (nz > 0.5) return deck;
        if (z < 5.0) return navy;
        if (z > 9.4) return darkRed;
        if (Math.abs(y) > 7.8 && x > -9 && x < 7 && z > 6.6 && z < 8.4 && ((Math.round(x) + 20) % 7 < 3)) return white;
        return hullRed;
      });
    }, true);

    // Raised wooden deck bulwark cap
    S.vpr(10.5, 11.4, innerPts, deck, (x, y) => (Math.floor(x + 20) % 3 === 0 ? ramp("#875632", 0.4) : deck));

    // White stern cabin housing
    S.box(-10.5, 0, 14.0, 5.2, 5.5, 2.8, white, (x, y, z, i, nz) => {
      if (nz > 0.5) return darkRed;
      if (z > 13.6 && z < 15.2 && (Math.abs(y) < 3.6 && Math.abs(x + 10.5) > 2.2)) return navy;
      return white;
    });

    // Central tall white tapered lighthouse tower with crisp red stripe
    S.grp(() => {
      S.cyl(2.0, 0, 11.2, 29.0, 6.2, 4.4, white, (x, y, z) => {
        if (z > 18.0 && z < 21.8) return towerBand;
        if (z > 13.2 && z < 15.6 && x > 4.0 && Math.abs(y) < 1.6) return navy;
        return white;
      });
    }, true);

    // Gallery deck + brass railing ring collar
    S.cyl(2.0, 0, 28.8, 30.8, 6.1, 6.1, iron);
    S.cyl(2.0, 0, 30.8, 32.0, 5.5, 5.5, white);

    // Glowing lantern glass housing + central golden Fresnel lamp
    S.cyl(2.0, 0, 30.8, 36.8, 3.8, 3.8, glass, (x, y) => {
      const dx = x - 2.0;
      const dot = dx * Math.cos(spin) + y * Math.sin(spin);
      if (Math.abs(dot) > 2.4) return flat("#fff3a0");
      if (Math.abs(dx) < 0.7 || Math.abs(y) < 0.7) return brass;
      return glass;
    });
    S.ball([2.0, 0, 33.8], 2.2, flat("#ffe875"));

    // Conical red lantern dome & brass finial spire
    S.cyl(2.0, 0, 36.6, 40.6, 4.7, 0.8, towerBand);
    S.ball([2.0, 0, 41.2], 1.15, brass);

    // Twin rotating golden beam rays (computed in screen space for clean volumetric light cones!)
    const lampW = scr(2.0, 0, 33.8);
    for (const dir of [0, Math.PI]) {
      const ang = spin + dir;
      const dx = Math.cos(ang) * 18.0;
      const dy = Math.sin(ang) * 18.0;
      const tipW = scr(2.0 + dx, dy, 33.8 + 0.5);
      // Only let beams sit nicely inside the frame (and keep facing direction crisp)
      const depthBias = Math.sin(ang) + Math.cos(ang);
      beams.push([lampW, tipW, depthBias]);
    }

    // Cute bow bollard & anchor ring
    S.cyl(15.2, 0, 11.2, 13.4, 1.3, 1.1, iron);

    S.end();
  }

  function render(t) {
    prims = []; beams = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 57; K = 1.02;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * (p.k === 0 ? p.r * 1.15 : p.r * 1.25) + 1;
      const ry = K * (p.k === 0 ? p.r * 0.85 : p.r * 1.05) + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Crisp solid golden lighthouse beams sweeping smoothly in front/behind lantern
    for (const [s0, s1] of beams) {
      const dx = s1[0] - s0[0], dy = s1[1] - s0[1];
      const dist = Math.hypot(dx, dy);
      if (dist < 4) continue;
      const ux = dx / dist, uy = dy / dist;
      const nx = -uy, ny = ux;
      for (let d = 3.5; d <= dist; d += 1.0) {
        const q = d / dist;
        const spread = 1.0 + q * 3.8;
        for (let w = -spread; w <= spread; w += 1.0) {
          const x = Math.round(s0[0] + ux * d + nx * w);
          const y = Math.round(s0[1] + uy * d + ny * w);
          if (x < 4 || x > size - 5 || y < 4 || y > size - 5) continue;
          const idx = y * size + x;
          // Draw beam on empty space or gently over lantern edge
          if (buf[idx] && dep[idx] > s0[2] + 3) continue;
          const edge = Math.abs(w) / spread;
          if (q > 0.85 && edge > 0.6) continue;
          buf[idx] = edge < 0.35 && q < 0.5 ? beamW : (edge < 0.65 ? beamY : beamO);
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
return floating_lighthouse_ship_iso;
},
function(){
const wooden_camera_kaleido_iso = (() => {
  // 覗くと虹色の木製レンズカメラ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 49, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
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
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0, 0,c,-s, 0,s,c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,s, 0,1,0, -s,0,c]; }
  const S = {
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.1));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i+1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k, r, r, r, typeof mat === "function" ? mat(j) : mat);
        }
      });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) buf[y * size + x] = c; }

  const wood = ramp("#ddb278", 0.45);
  const woodGrain = ramp("#b8824d", 0.45);
  const darkWood = ramp("#734832", 0.5);
  const red = ramp("#e03042", 0.46);
  const brass = ramp("#d9a234", 0.44);
  const silver = ramp("#bcc8d8", 0.4);
  const strapA = ramp("#e89876", 0.4);
  const strapB = ramp("#faebd0", 0.3);
  const gemBlue = ["#2b59c4","#3d7ae0","#5ab0f7","#8ee0ff","#3068cc","#22469e","#4594eb","#2452ba"].map(h => ramp(h, 0.35));
  const rainbow = ["#ff4a6c","#ff9c2b","#ffe94a","#46e07f","#36d6f2","#4c78ff","#a054ff","#ff5cc8"].map(h => ramp(h, 0.25));

  function build(t, S) {
    // Two playful red shutter presses per 48-frame cycle triggering rainbow jewel shimmer
    let press = 0, flash = 0;
    if (t >= 4 && t <= 16) {
      const k = t - 4;
      press = k < 3 ? k : k < 6 ? 6 - k : 0;
      flash = k < 12 ? 1 : 0;
    } else if (t >= 28 && t <= 40) {
      const k = t - 28;
      press = k < 3 ? k : k < 6 ? 6 - k : 0;
      flash = k < 12 ? 1 : 0;
    }
    const bob = Math.sin(t * Math.PI * 2 / N) * 0.8;

    // 1. Woven wooden-camera wrist strap curving smoothly behind right corner
    S.chain([
      [14.5, -6, 12 + bob], [19.5, -9.5, 9 + bob], [22.0, -7.5, 5 + bob],
      [20.5, -2.5, 2.5 + bob], [16.0, 2.0, 4.5 + bob]
    ], 1.5, 1.35, (j) => (j & 1) ? strapA : strapB);

    // 2. Main chunky pale birch wooden body (x: -14..14, y: -9..9, z: 0..19)
    S.grp(() => {
      S.box(0, 0, 9.5 + bob, 14.5, 8.2, 9.5, wood, (x, y, z, i, nz) => {
        if (Math.abs(nz) < 0.4 && (z < 2.6 + bob || z > 16.4 + bob)) return darkWood;
        if (x < -10.5 && Math.abs(nz) < 0.4) return darkWood;
        const grain = Math.sin(z * 0.9 + x * 0.25 + y * 0.15);
        return grain > 0.72 ? woodGrain : wood;
      });
    }, true);

    // Brass corner plate brackets on top-front
    S.box(13.2, 7.2, 18.2 + bob, 1.7, 1.3, 1.1, brass);
    S.box(-13.2, 7.2, 18.2 + bob, 1.7, 1.3, 1.1, brass);

    // 3. Top viewfinder hump + silver optical lens pane + red shutter button
    S.box(-1.5, -0.5, 21.6 + bob, 6.2, 5.0, 3.0, wood, (x, y, z, i, nz) => (nz > 0.5 ? wood : woodGrain));
    // Viewfinder front-left silver glass frame facing +y
    S.box(-1.5, 4.4, 21.6 + bob, 3.2, 0.9, 1.9, silver);
    S.box(-1.5, 5.1, 21.6 + bob, 2.1, 0.4, 1.1, ramp("#5eaee0", 0.35));

    // Raised silver brass collar & red pressing shutter button on top right
    S.cyl(8.6, 1.0, 18.8 + bob, 20.6 + bob, 3.2, 3.0, silver);
    S.cyl(8.6, 1.0, 20.0 + bob, 23.6 - press * 0.9 + bob, 2.4, 2.3, red);

    // 4. Stepped chunky brass & silver cylindrical lens barrel protruding along +y (left-front!)
    S.rot(Rx(-Math.PI / 2), [0, 8.2, 9.2 + bob]);
    S.line_(() => {
      S.cyl(0, 8.2, 9.2 + bob, 14.5 + bob, 8.6, 8.2, darkWood);
      S.cyl(0, 8.2, 13.8 + bob, 18.0 + bob, 8.1, 7.5, brass);
      S.cyl(0, 8.2, 17.5 + bob, 20.4 + bob, 7.6, 6.8, silver);
      // Faceted sapphire / kaleidoscope rainbow jewel dome!
      S.ell(0, 8.2, 20.6 + bob, 6.2, 6.2, 3.6, gemBlue[2], (x, y, z) => {
        const ang = Math.atan2(z - (9.2 + bob), x) + Math.PI;
        const r = Math.hypot(x, z - (9.2 + bob));
        const sector = (Math.floor(((ang + (flash ? t * 0.28 : 0)) / (Math.PI * 2)) * 8) + 8) % 8;
        if (r < 2.2) return flash ? flat("#fff9c8") : flat("#9eeaff");
        return flash ? rainbow[sector] : gemBlue[sector];
      });
    });
    S.end();

    // Brass decorative wind-knob on far left
    S.cyl(-9.5, -1.0, 18.8 + bob, 22.0 + bob, 2.6, 2.6, brass);

    // Playful kaleidoscope rainbow sparkles when shutter clicks!
    if (flash) {
      const k = t < 20 ? t - 4 : t - 28;
      if (k >= 2 && k < 10) {
        const r = k < 6 ? Math.min(3, k - 1) : Math.max(0, 9 - k);
        S.spark([-3, 21.5, 13 + bob], r, hx("#ffe866"));
        if (k >= 4 && k < 9) S.spark([5, 19.5, 5.5 + bob], Math.min(2, k - 3), hx("#7af0ff"));
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 42; OY = 50; K = 1.06;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return wooden_camera_kaleido_iso;
},
function(){
const glass_curio_vitrine_iso = (() => {
  // 縦長ガラス扉の陳列ショーケース　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 63, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 22, 58], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      // Exact tight isometric screen bounding box for axis-aligned box (massive speedup on tall slender posts!)
      const hx0 = OX + K * (cx - cy - (a + b)) - 1;
      const hx1 = OX + K * (cx - cy + (a + b)) + 1;
      const hy0 = OY + K * ((cx + cy - a - b) * 0.5 - (cz + c)) - 1;
      const hy1 = OY + K * ((cx + cy + a + b) * 0.5 - (cz - c)) + 1;
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [hx0, hx1, hy0, hy1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }

  const white = ramp("#e8edf5", 0.36);
  const backWall = ramp("#667d96", 0.42);
  const shelfGlass = ramp("#c0eef9", 0.25);
  const brass = ramp("#e0aa36", 0.45);
  const ruby = ramp("#e83a61", 0.45);
  const blue = ramp("#4c8ef0", 0.42);
  const amber = ramp("#e69528", 0.42);
  const pink = ramp("#ff8eb2", 0.32);
  const teal = ramp("#309692", 0.45);
  const leaf = ramp("#4ea34d", 0.4);
  const book = ramp("#a83e54", 0.45);

  function build(t, S) {
    // 1. Sturdy white wooden base plinth + four short legs
    S.grp(() => {
      for (const sx of [-9.5, 9.5]) for (const sy of [-6.8, 6.8]) {
        S.box(sx, sy, 1.5, 1.8, 1.8, 1.5, white);
      }
      S.box(0, 0, 5.2, 12.2, 9.2, 2.5, white);
    });

    // 2. Interior back walls (-x back-left and -y back-right) so curios pop warmly behind glass
    S.box(-10.8, 0, 27.5, 1.1, 8.6, 20.0, backWall);
    S.box(0, -7.8, 27.5, 11.4, 1.1, 20.0, backWall);

    // 3. Three clear glass display shelves inside (z=18, z=29, z=40)
    for (const sz of [18.0, 29.0, 39.5]) {
      S.box(0.5, 0.5, sz, 10.2, 7.2, 0.6, shelfGlass);
    }

    // 4. Tiny charming 3D curios arranged across all 3 shelves!
    // Top shelf (z=40.1): golden trophy + blue porcelain vase w/ pink blossom
    S.grp(() => {
      S.cyl(-4.5, 0.2, 40.1, 41.2, 2.2, 1.8, brass);
      S.cyl(-4.5, 0.2, 41.2, 43.0, 0.9, 0.9, brass);
      S.cyl(-4.5, 0.2, 43.0, 46.2, 1.6, 2.5, brass);
    }, true);
    S.grp(() => {
      S.cyl(4.2, -1.2, 40.1, 44.0, 1.8, 2.2, blue);
      S.cyl(4.2, -1.2, 44.0, 45.4, 1.1, 1.3, blue);
      S.ball([4.2, -1.2, 46.3], 1.15, pink);
      S.ball([3.0, -0.8, 45.6], 0.65, leaf);
    }, true);

    // Middle shelf (z=29.6): amber apothecary bottle + ruby gem on brass stand + framed oval
    S.grp(() => {
      S.cyl(-5.0, 0.8, 29.6, 33.8, 2.1, 2.0, amber);
      S.cyl(-5.0, 0.8, 33.8, 35.4, 1.0, 1.0, amber);
      S.ball([-5.0, 0.8, 35.7], 0.85, white);
    }, true);
    S.grp(() => {
      S.cyl(1.8, 1.5, 29.6, 31.0, 1.9, 1.2, brass);
      S.ell(1.8, 1.5, 33.2, 1.7, 1.7, 2.3, ruby);
    }, true);
    S.box(6.6, -1.8, 32.6, 1.6, 0.8, 2.9, brass);

    // Bottom shelf (z=18.6): teal globe + stacked mini books + brass mini clock
    S.grp(() => {
      S.box(-4.8, 0.4, 19.6, 2.8, 2.0, 1.0, book);
      S.box(-4.8, 0.4, 21.3, 2.5, 1.8, 0.8, teal);
    });
    S.grp(() => {
      S.cyl(3.2, 1.2, 18.6, 19.6, 1.6, 1.0, brass);
      S.ball([3.2, 1.2, 22.3], 2.5, teal);
    }, true);
    S.cyl(7.2, -2.0, 18.6, 22.0, 1.4, 1.4, brass);

    // Lower interior base panel floor
    S.box(0.5, 0.5, 8.2, 10.6, 7.6, 0.6, white);

    // 5. Four slender tall white vertical corner wood frame posts + crown cornice top!
    S.grp(() => {
      S.box(-10.8, -7.8, 28.0, 1.4, 1.4, 21.0, white);
      S.box(10.8, -7.8, 28.0, 1.4, 1.4, 21.0, white);
      S.box(-10.8, 7.8, 28.0, 1.4, 1.4, 21.0, white);
      S.box(10.8, 7.8, 28.0, 1.4, 1.4, 21.0, white);
      // Molded white wooden cornice roof
      S.box(0, 0, 48.8, 12.6, 9.6, 1.8, white);
      S.box(0, 0, 50.8, 11.4, 8.4, 1.0, white);
    }, true);

    // Brass cabinet door handle bar on front-right vertical edge
    S.cyl(10.2, 8.9, 25.0, 29.8, 0.65, 0.65, brass);
  }

  function blendRGB(dst, r, g, b, alpha) {
    const dr = dst & 255, dg = (dst >> 8) & 255, db = (dst >> 16) & 255;
    const nr = Math.round(dr + (r - dr) * alpha);
    const ng = Math.round(dg + (g - dg) * alpha);
    const nb = Math.round(db + (b - db) * alpha);
    return (0xff000000 | (nb << 16) | (ng << 8) | nr) >>> 0;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 59; K = 0.97;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(4, Math.floor(p.bb[0])); xb = Math.min(size - 5, Math.ceil(p.bb[1]));
        ya = Math.max(4, Math.floor(p.bb[2])); yb = Math.min(size - 5, Math.ceil(p.bb[3]));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        xa = Math.max(4, Math.floor(bx - rx)); xb = Math.min(size - 5, Math.ceil(bx + rx));
        ya = Math.max(4, Math.floor(by - ry)); yb = Math.min(size - 5, Math.ceil(by + ry));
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
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 6. Raycasted translucent front glass door (+y) and side glass pane (+x) with crisp sweeping diagonal sheen!
    const sheenPos = ((t / N) * 86) - 24;
    const glassPanels = [
      // +y front-left glass door pane: x in [-9.4, 9.4], y = 8.4, z in [8.8, 46.8]
      { axis: 1, val: 8.4, u0: -9.4, u1: 9.4, z0: 8.8, z1: 46.8, baseA: 0.17 },
      // +x front-right glass side pane: y in [-6.4, 6.4], x = 11.4, z in [8.8, 46.8]
      { axis: 0, val: 11.4, u0: -6.4, u1: 6.4, z0: 8.8, z1: 46.8, baseA: 0.22 }
    ];
    for (const gp of glassPanels) {
      for (let y = 11; y < 58; y++) {
        for (let x = 22; x < 58; x++) {
          const i = y * size + x;
          if (!buf[i]) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const s = gp.axis === 1 ? (gp.val - Y0) : (gp.val - X0);
          const wx = X0 + s, wy = Y0 + s, wz = s;
          const u = gp.axis === 1 ? wx : wy;
          if (u < gp.u0 || u > gp.u1 || wz < gp.z0 || wz > gp.z1) continue;
          const gd = wx + wy + wz;
          if (gd <= dep[i] - 0.1) continue;
          // Diagonal sweeping bright white glass reflection streak
          const d = (u * 1.15 + wz * 0.65) - sheenPos;
          if (d > -2.4 && d < 2.6) {
            buf[i] = blendRGB(buf[i], 255, 255, 255, 0.9);
          } else if (d > -5.5 && d < 5.2) {
            buf[i] = blendRGB(buf[i], 210, 246, 255, 0.62);
          } else {
            buf[i] = blendRGB(buf[i], 185, 236, 252, gp.baseA);
          }
        }
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return glass_curio_vitrine_iso;
},
function(){
const camel_double_hump_iso = (() => {
  // ふっくら並んだラクダのこぶ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 50, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 22, 48], L = [255, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 0.9));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i+1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k, r, r, r, mat);
        }
      });
    }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const fur = ramp("#d4995a", 0.52);
  const furLight = ramp("#e6b677", 0.44);
  const wool = ramp("#ab6d39", 0.55);
  const belly = ramp("#edd2a6", 0.36);

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    // Out-of-phase walking bounce for the two plump camel humps
    const bobA = Math.sin(a * 2) * 1.5;
    const bobB = Math.sin(a * 2 - 1.2) * 1.65;
    const swayA = Math.sin(a * 2 - 0.5) * 1.4;
    const swayB = Math.sin(a * 2 - 1.6) * 1.6;
    const bodyBob = (bobA + bobB) * 0.35;

    // 1. Plump sculpted camel flank / barrel torso base (grouped for smooth seamless organic blending)
    S.grp(() => {
      S.ell(0, 0, 2.5 + bodyBob, 21.5, 11.2, 8.8, fur, (x, y, z) => {
        if (z < -1.8 + bodyBob) return belly;
        const n = Math.sin(x * 0.7 + y * 0.9) * Math.cos(z * 0.8);
        return n > 0.7 ? furLight : fur;
      });
      // Soft shoulder & haunch curvature along X
      S.ell(-13.5, 0, 1.8 + bobA * 0.4, 9.5, 9.8, 7.6, fur);
      S.ell(13.5, 0, 1.4 + bobB * 0.4, 9.5, 9.5, 7.4, fur);
      // Warm cream lower flank ridge
      S.ell(0, 2.0, -3.2 + bodyBob, 18.0, 9.4, 4.6, belly);

      // 2. Front plump hump (left-front, soft broad camel dome!)
      const h1x = -9.6 + swayA * 0.45, h1z = 10.0 + bobA;
      S.ell(h1x, 0, h1z, 10.2, 9.2, 10.8, fur, (x, y, z) => {
        if (z > h1z + 6.8) return wool;
        return Math.sin(x * 0.85 + z * 0.6) > 0.68 ? furLight : fur;
      });
      // Back plump hump (right-back, gently trailing bob!)
      const h2x = 9.8 + swayB * 0.45, h2z = 8.8 + bobB;
      S.ell(h2x, 0, h2z, 9.6, 8.8, 9.8, fur, (x, y, z) => {
        if (z > h2z + 6.2) return wool;
        return Math.sin(x * 0.85 + z * 0.6) > 0.68 ? furLight : fur;
      });

      // Soft scalloped woolly crest tufts hugging both rounded hump crowns!
      for (const [hx, hz, sw, sc] of [[h1x, h1z + 9.4, swayA, 0.95], [h2x, h2z + 8.6, swayB, 0.88]]) {
        S.ell(hx - 2.6 * sc + sw * 0.5, 0.3, hz - 0.8, 3.2 * sc, 3.8 * sc, 2.0 * sc, wool);
        S.ell(hx + 0.3 + sw * 0.7, -0.2, hz + 0.4 * sc, 3.8 * sc, 4.0 * sc, 2.1 * sc, wool);
        S.ell(hx + 2.8 * sc + sw * 0.6, 0.2, hz - 0.7, 3.0 * sc, 3.6 * sc, 1.9 * sc, wool);
      }

      // Gently trailing side wool fur locks draping down both visible flanks
      for (const [lx, lz, sw] of [[-12.5, 6.2 + bobA * 0.7, swayA], [-7.0, 5.5 + bobA * 0.7, swayA * 1.1], [7.2, 5.0 + bobB * 0.7, swayB], [12.8, 4.8 + bobB * 0.7, swayB * 1.1]]) {
        S.chain([[lx, 8.1, lz + 1.6], [lx + sw * 0.6, 8.6, lz - 1.2], [lx + sw * 1.1, 8.4, lz - 4.0]], 1.8, 1.1, wool);
      }
    });
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 47; K = 1.10;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) buf[i] = col[i];
        else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return camel_double_hump_iso;
}
]);
