window.pixelBatch("9271-iso",[
function(){
const bg_sunny_park_iso = (() => {
  // 晴れた公園広場　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 32, 48], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const SKY = ["#2278d8", "#46a6f0", "#82cff8", "#c2eeff"].map(flat);
  const rimC = ramp("#6db2ea", 0.36);
  const cloudW = flat("#f6fbff"), cloudS = flat("#d4ecfc");
  const soil = ramp("#6a4630", 0.5);
  const grass = ramp("#5ea844", 0.46);
  const grassHi = ramp("#8ed45e", 0.36);
  const pathC = ramp("#ccb68e", 0.4);
  const bark = ramp("#6c4228", 0.54);
  const leaf = ramp("#4ca042", 0.48);
  const leafHi = ramp("#88d05a", 0.36);
  const wood = ramp("#b47240", 0.48);
  const iron = ramp("#3c3e54", 0.52);

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function parkTree(x, y, h, r, sw) {
    cyl(x, y, 0.2, h, 1.4, 1.0, bark);
    const g0 = gid; gid = ++nid;
    ell(x + sw, y, h + 3.2, r, r * 0.95, r * 0.82, leaf, (px0, py0, pz0) => pz0 > h + 5.2 ? leafHi : leaf);
    ell(x - r * 0.45 + sw, y + r * 0.35, h + 2.0, r * 0.66, r * 0.62, r * 0.55, leafHi);
    ell(x + r * 0.48 + sw, y - r * 0.3, h + 1.8, r * 0.62, r * 0.58, r * 0.52, leaf);
    gid = g0;
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 0.6;
    const drift = Math.sin(ph) * 2.4;

    // 1. Sunlit green park meadow lawn with gravel curved walkway
    box(0, 0, -2.5, H, H, 2.7, soil, (x, y, z, nz) => {
      if (nz > 0.5) {
        if (Math.abs(y - 6.0 - Math.sin(x * 0.22) * 1.4) < 3.6) return pathC;
        return bayer(x, y) > 0.58 ? grassHi : grass;
      }
      return z > -0.9 ? grass : soil;
    });

    // 2. Cheerful blue sky backdrop walls with drifting white clouds
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return rimC;
      if (isLeft && y > 15.2) return rimC;
      if (!isLeft && x > 15.2) return rimC;
      const u = isLeft ? y : x;
      const cx = isLeft ? (-2 + drift) : (4 - drift * 0.8);
      const cy = isLeft ? 21.5 : 22.5;
      const d = Math.hypot((u - cx) / 5.4, (z - cy) / 2.2);
      const d2 = Math.hypot((u - (cx - 2.2)) / 3.2, (z - (cy + 1.2)) / 1.9);
      if (d < 1 || d2 < 1) return z < cy - 0.8 ? cloudS : cloudW;
      const v = 1 - Math.max(0, Math.min(1, z / 28.0));
      const idx = Math.floor(v * SKY.length + (bayer(u, z) - 0.5) * 0.65);
      return SKY[Math.max(0, Math.min(SKY.length - 1, idx))];
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.5, SKY[1], skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.5, SKY[1], skyPat(false));

    // 3. Gently swaying 3D park trees + corner shrub
    parkTree(-9.0, -8.5, 11.4, 5.4, sw * 0.9);
    parkTree(-9.4, 4.2, 9.6, 4.6, sw);
    parkTree(6.8, -9.2, 10.2, 4.8, sw * 0.85);
    ell(-6.2, 11.2, 1.8, 3.0, 2.4, 2.0, leaf);

    // 4. Classic wooden-slat & cast-iron park bench positioned along gravel walkway
    const bx = 2.0, by = 4.0;
    const g0 = gid; gid = ++nid; strong = true;
    // Cast-iron legs & side frames
    for (const sx of [-5.2, 5.2]) {
      box(bx + sx, by - 1.4, 2.6, 0.5, 0.5, 2.5, iron);
      box(bx + sx, by + 1.6, 1.6, 0.5, 0.5, 1.5, iron);
      box(bx + sx, by, 3.2, 0.5, 1.9, 0.45, iron);
    }
    // Warm wooden seat slats & backrest slats
    box(bx, by + 0.5, 2.9, 6.2, 1.9, 0.45, wood);
    box(bx, by - 1.5, 4.6, 6.2, 0.42, 0.65, wood);
    box(bx, by - 1.5, 6.2, 6.2, 0.42, 0.65, wood);
    gid = g0; strong = false;

    // 5. Tiny colorful park wildflowers
    const flw = [[-11.5, 10.5, "#fff8e0"], [10.5, 11.5, "#ffe464"], [12.5, -1.5, "#ffd2dc"], [1.2, 12.2, "#fff8e0"]];
    for (const [fx, fy, fc] of flw) {
      const p = scr(fx, fy, 0.6);
      dots.push([p[0], p[1], p[2] + 6, hx(fc)]);
      dots.push([p[0] + 1, p[1], p[2] + 6, hx("#ffaa24")]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_sunny_park_iso;
},
function(){
const bg_castle_town_iso = (() => {
  // ファンタジー城下町　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 26, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const SKY = ["#226ad0", "#489cf0", "#82caf8", "#c2ebff"].map(flat);
  const rimC = ramp("#6aaae0", 0.36);
  const cloudW = flat("#f8fcff"), cloudS = flat("#d6ecfc");
  const cobble = ramp("#c0b09e", 0.42);
  const cobDk = ramp("#8c7e70", 0.46);
  const hill = ramp("#56a246", 0.48);
  const stone = ramp("#e0e4f0", 0.42);
  const blueR = ramp("#3b70c6", 0.48);
  const redR = ramp("#d64636", 0.48);
  const wall = ramp("#f2e4c8", 0.38);
  const timber = flat("#5c3620");
  const gateC = flat("#2b243c");
  const glow = flat("#ffe488");
  const goldPole = flat("#f0c848");
  const flagR = flat("#e83038"), flagHi = flat("#ff8854");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function roofX(cx, cy, z0, halfX, halfY, h, mat) {
    // Triangular gable roof prism ridge along X axis
    const l = Math.hypot(h, halfY) || 1;
    const ny = h / l, nz = halfY / l;
    const pl = [
      1, 0, 0, cx + halfX, -1, 0, 0, -(cx - halfX),
      0, 0, -1, -z0,
      0, ny, nz, ny * cy + nz * (z0 + h),
      0, -ny, nz, -ny * cy + nz * (z0 + h)
    ];
    add(0, { pl, c: [cx, cy, z0 + h / 2], r: Math.hypot(halfX, halfY, h), mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function house(cx, cy, w, d, h, rh) {
    const g0 = gid; gid = ++nid; strong = true;
    box(cx, cy, h / 2, w, d, h / 2, wall, (x, y, z, nz) => {
      if (nz > 0.5) return wall;
      if (Math.abs(z - h * 0.55) < 0.35) return timber;
      if (y > cy + d - 0.35 && Math.abs(x - cx) < 0.85 && z < 2.2) return timber;
      if (x > cx + w - 0.35 && Math.abs(y - cy) < 0.9 && z > 1.8 && z < 3.4) return glow;
      if (y > cy + d - 0.35 && Math.abs(x - (cx + 1.5)) < 0.65 && z > 1.9 && z < 3.2) return glow;
      return wall;
    });
    roofX(cx, cy, h, w + 0.55, d + 0.65, rh, redR);
    gid = g0; strong = false;
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * TAU;
    const drift = Math.sin(ph) * 2.0;

    // 1. Cobblestone town plaza terrace floor
    box(0, 0, -2.5, H, H, 2.7, cobDk, (x, y, z, nz) => {
      if (nz > 0.5) {
        const seam = Math.abs((x + 16) % 3.2) < 0.35 || Math.abs((y + 16) % 3.2) < 0.35;
        return seam ? cobDk : cobble;
      }
      return z > -0.9 ? cobble : cobDk;
    });

    // 2. Bright adventure sky backdrop walls with drifting clouds
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return rimC;
      if (isLeft && y > 15.2) return rimC;
      if (!isLeft && x > 15.2) return rimC;
      const u = isLeft ? y : x;
      const cx = isLeft ? (-1 + drift) : (3 - drift);
      const cy = 22.8;
      const d = Math.hypot((u - cx) / 5.2, (z - cy) / 2.0);
      if (d < 1) return z < cy - 0.7 ? cloudS : cloudW;
      const v = 1 - Math.max(0, Math.min(1, z / 28.0));
      const idx = Math.floor(v * SKY.length + (bayer(u, z) - 0.5) * 0.65);
      return SKY[Math.max(0, Math.min(SKY.length - 1, idx))];
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.5, SKY[1], skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.5, SKY[1], skyPat(false));

    // 3. Tiered green castle hilltop in back corner
    box(-7.5, -7.5, 2.2, 7.6, 7.6, 2.2, hill);
    // Majestic white-stone fantasy castle crowning hill
    const g0 = gid; gid = ++nid; strong = true;
    box(-7.5, -7.5, 8.2, 5.2, 5.2, 3.8, stone, (x, y, z, nz) => {
      if (nz < 0.5 && (x > -2.6 || y > -2.6) && Math.abs(x + 7.5) < 1.3 && z < 7.2) return gateC;
      return stone;
    });
    // Corner & central castle towers with blue conical turret roofs
    cyl(-11.2, -3.8, 4.4, 15.6, 1.8, 1.7, stone);
    cyl(-11.2, -3.8, 15.4, 20.8, 2.35, 0.15, blueR);
    cyl(-3.8, -11.2, 4.4, 15.6, 1.8, 1.7, stone);
    cyl(-3.8, -11.2, 15.4, 20.8, 2.35, 0.15, blueR);
    cyl(-7.5, -7.5, 11.8, 18.6, 2.2, 2.0, stone);
    cyl(-7.5, -7.5, 18.4, 25.0, 2.8, 0.15, blueR);
    gid = g0; strong = false;

    // Fluttering red castle banner on central turret spire
    const pole = scr(-7.5, -7.5, 25.0);
    for (let k = 0; k < 4; k++) dots.push([pole[0], pole[1] - k, pole[2] + 15, goldPole[0]]);
    const wv = Math.sin(ph * 2) > 0.25 ? 1 : Math.sin(ph * 2) < -0.25 ? -1 : 0;
    dots.push([pole[0] + 1, pole[1] - 3, pole[2] + 15, flagR[0]]);
    dots.push([pole[0] + 2, pole[1] - 3 + wv, pole[2] + 15, flagHi[0]]);
    dots.push([pole[0] + 3, pole[1] - 3 + wv, pole[2] + 15, flagR[0]]);
    dots.push([pole[0] + 1, pole[1] - 2, pole[2] + 15, flagR[0]]);

    // 4. Charming red-roofed half-timbered town cottages below the castle
    house(-7.5, 6.2, 3.0, 2.6, 4.2, 3.0);
    house(6.2, -7.2, 3.0, 2.8, 4.2, 3.0);
    house(2.8, 4.2, 3.2, 2.6, 4.6, 3.2);
    house(9.6, 2.2, 2.6, 2.4, 3.8, 2.8);

    // Miniature green foreground trees
    ell(-1.6, 11.4, 2.0, 2.3, 2.1, 1.9, hill);
    ell(11.4, 9.6, 1.8, 2.1, 1.9, 1.7, hill);

    // Cozy drifting chimney smoke puff rising from central cottage
    const p = (t % N) / N;
    if (p < 0.85) {
      const sp = scr(2.8 + Math.sin(p * TAU) * 1.1, 4.2, 8.8 + p * 8.0);
      dots.push([sp[0], sp[1], sp[2] + 18, hx("#f4f8ff")]);
      if (p < 0.55) dots.push([sp[0] + 1, sp[1] - 1, sp[2] + 18, hx("#d8e4f6")]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_castle_town_iso;
},
function(){
const furn_armchair_cozy_iso = (() => {
  // 一人掛けソファ　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 20, 32], L = [255, 246, 198];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");

  const mustard = ramp("#e6a828", 0.5);
  const mustardHi = ramp("#f4ca4c", 0.42);
  const mustardSh = ramp("#c07e18", 0.52);
  const wood = ramp("#8a502c", 0.52);
  const seam = flat("#925610");
  const sheenC = flat("#fff2aa");
  const white = hx("#ffffff"), goldSp = hx("#ffda6e");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * TAU;
    const bounce = Math.sin(ph * 2) * 0.85;
    const sheenX = -12 + ((t % N) / N) * 26;

    // 1. Turned wooden tapered legs
    const g0 = gid; gid = ++nid; strong = true;
    for (const [lx, ly] of [[-11.8, -10.0], [11.8, -10.0], [-11.8, 10.2], [11.8, 10.2]]) {
      cyl(lx, ly, -1.0, 6.2, 1.35, 2.05, wood);
    }
    // 2. Wooden base apron rail frame
    box(0, 0, 7.6, 14.6, 12.6, 2.4, wood);
    gid = g0; strong = false;

    // 3. Plump rounded tufted backrest cushion with vertical channel seams (back along -y)
    const g1 = gid; gid = ++nid; strong = true;
    const backPat = (x, y, z) => {
      if (y > -6.5 && (Math.abs(x + 4.4) < 0.6 || Math.abs(x - 4.4) < 0.6) && z > 15 && z < 32) return seam;
      if (Math.abs(x + y * 0.3 - sheenX) < 1.9 && z > 20) return sheenC;
      return z > 28 ? mustardHi : mustard;
    };
    box(0, -8.8, 22.8, 13.8, 4.4, 12.4, mustard, backPat);
    ell(0, -8.8, 34.4, 14.2, 4.8, 4.6, mustardHi, backPat);
    ell(-9.8, -8.6, 30.8, 5.2, 4.6, 5.6, mustard);
    ell(9.8, -8.6, 30.8, 5.2, 4.6, 5.6, mustardSh);
    gid = g1; strong = false;

    // 4. Bouncy plush seat cushion rising/pulsing gently
    const g2 = gid; gid = ++nid; strong = true;
    const seatZ = 13.4 + bounce * 0.7;
    const seatPat = (x, y, z) => {
      if (Math.abs(x + y * 0.6 - sheenX) < 2.2) return sheenC;
      return z > seatZ + 2.4 ? mustardHi : mustard;
    };
    box(0, 2.4, seatZ, 11.4, 10.6, 3.8, mustardHi, seatPat);
    ell(0, 2.4, seatZ + 2.6, 11.2, 10.4, 2.2, mustardHi, seatPat);
    ell(0, 11.6, seatZ, 10.8, 2.4, 3.4, mustard);
    gid = g2; strong = false;

    // 5. Left & right chubby rolled armrests
    for (const sx of [-13.2, 13.2]) {
      const g3 = gid; gid = ++nid; strong = true;
      box(sx, 0.8, 15.8, 3.6, 11.8, 6.2, sx < 0 ? mustard : mustardSh);
      ell(sx, 0.8, 22.2, 4.2, 12.0, 3.8, sx < 0 ? mustardHi : mustard);
      ell(sx, 12.4, 21.8, 4.1, 2.2, 3.8, sx < 0 ? mustard : mustardSh);
      gid = g3; strong = false;
    }

    // 6. Sunlit gleam sparkle on front cushion edge
    if (Math.sin(ph * 2 + 0.5) > 0.58) {
      const sp = scr(-5.5, 9.5, seatZ + 5.2);
      dots.push([sp[0], sp[1], sp[2] + 18, white]);
      dots.push([sp[0] - 1, sp[1], sp[2] + 18, goldSp]);
      dots.push([sp[0] + 1, sp[1], sp[2] + 18, goldSp]);
      dots.push([sp[0], sp[1] - 1, sp[2] + 18, goldSp]);
      dots.push([sp[0], sp[1] + 1, sp[2] + 18, goldSp]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_armchair_cozy_iso;
},
function(){
const furn_bookshelf_mini_iso = (() => {
  // 小さな本棚　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 24, 30], L = [255, 242, 206];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");

  const oak = ramp("#c08248", 0.5);
  const oakGlow = ramp("#d89c60", 0.44);
  const backW = ramp("#4a2c1c", 0.52);
  const clay = ramp("#c45c3c", 0.48);
  const succ = ramp("#46a276", 0.46);
  const succHi = ramp("#80d89e", 0.36);
  const pages = flat("#fff4d8");
  const books = ["#c83838", "#2a6eb8", "#e8a828", "#2f8c54", "#8e52b4", "#d8643a", "#248692"].map(c => ramp(c, 0.48));

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 0.7;
    const glowOn = Math.sin(ph * 2) > 0.2;
    const woodMat = glowOn ? oakGlow : oak;
    const W = 16.5, D = 8.2;

    // 1. Short wooden feet
    const g0 = gid; gid = ++nid; strong = true;
    for (const [lx, ly] of [[-13.5, -5.6], [13.5, -5.6], [-13.5, 5.6], [13.5, 5.6]]) {
      box(lx, ly, 1.4, 1.9, 1.7, 1.4, oak);
    }

    // 2. Two-tier natural-wood bookshelf carcass (open front faces +y lit face!)
    const woodPat = (x, y, z, nz) => {
      if (nz > 0.5 && Math.sin(y * 1.4 + x * 0.15) > 0.7) return oak;
      return woodMat;
    };
    box(0, -D + 1.0, 17.6, W, 1.0, 14.8, backW); // back panel
    box(-W + 1.2, 0, 17.6, 1.2, D, 14.8, woodMat, woodPat); // left side
    box(W - 1.2, 0, 17.6, 1.2, D, 14.8, woodMat, woodPat); // right side
    box(0, 0, 3.8, W, D, 1.1, woodMat, woodPat); // bottom shelf
    box(0, 0, 17.6, W, D, 1.1, woodMat, woodPat); // middle shelf
    box(0, 0, 31.4, W, D, 1.2, woodMat, woodPat); // top board
    gid = g0; strong = false;

    // 3. Upper recessed cubby: row of colorful upright books
    const g1 = gid; gid = ++nid; strong = true;
    const topBooks = [
      [-12.2, 1.5, 10.6, 0], [-8.8, 1.7, 11.4, 1], [-5.4, 1.3, 9.6, 2],
      [-2.2, 1.6, 10.8, 3], [1.4, 1.5, 10.0, 4], [7.8, 1.7, 9.4, 5], [11.6, 1.8, 11.0, 6]
    ];
    for (const [bx, bw, bh, ci] of topBooks) {
      box(bx, 0.8, 18.7 + bh / 2, bw, 5.2, bh / 2, books[ci]);
    }
    // Lower recessed cubby: upright trio + horizontal stacked duo
    const lowBooks = [[-11.8, 1.6, 9.8, 6], [-8.2, 1.6, 10.6, 5], [-4.6, 1.8, 9.0, 4]];
    for (const [bx, bw, bh, ci] of lowBooks) {
      box(bx, 0.8, 4.9 + bh / 2, bw, 5.2, bh / 2, books[ci]);
    }
    box(7.0, 0.8, 6.2, 6.2, 4.8, 1.3, books[0], (x, y, z) => (x > 12.2 ? pages : books[0]));
    box(7.2, 0.8, 8.8, 5.2, 4.6, 1.3, books[1], (x, y, z) => (x > 11.5 ? pages : books[1]));
    gid = g1; strong = false;

    // 4. Mini horizontal book stack on top left
    const g2 = gid; gid = ++nid; strong = true;
    box(-7.8, 0.0, 34.0, 5.8, 4.6, 1.4, books[5], (x) => (x > -2.8 ? pages : books[5]));
    box(-7.6, 0.0, 36.8, 4.8, 4.2, 1.4, books[3], (x) => (x > -3.5 ? pages : books[3]));
    gid = g2; strong = false;

    // 5. Terracotta potted rosette succulent sitting on top right (gently swaying!)
    const sx = 8.4, sy = 0.0;
    const g3 = gid; gid = ++nid; strong = true;
    cyl(sx, sy, 32.6, 36.8, 2.5, 3.4, clay);
    cyl(sx, sy, 36.0, 37.4, 3.6, 3.7, clay);
    gid = g3; strong = false;
    ell(sx - 2.2 + sw, sy, 38.6, 2.2, 1.8, 1.5, succ);
    ell(sx + 2.2 + sw, sy, 38.6, 2.2, 1.8, 1.5, succ);
    ell(sx + sw, sy - 2.2, 38.8, 1.8, 2.2, 1.5, succHi);
    ell(sx + sw, sy + 2.2, 38.8, 1.8, 2.2, 1.5, succHi);
    ell(sx + sw * 1.2, sy, 40.2, 1.9, 1.9, 2.1, succHi);

    // Warm sunlit sparkle beside top shelf
    if (Math.sin(ph * 2) > 0.6) {
      const sp = scr(0.5, 4.0, 41.5);
      dots.push([sp[0], sp[1], sp[2] + 18, hx("#fffde4")]);
      dots.push([sp[0] - 1, sp[1], sp[2] + 18, hx("#ffe084")]);
      dots.push([sp[0] + 1, sp[1], sp[2] + 18, hx("#ffe084")]);
      dots.push([sp[0], sp[1] - 1, sp[2] + 18, hx("#ffe084")]);
      dots.push([sp[0], sp[1] + 1, sp[2] + 18, hx("#ffe084")]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_bookshelf_mini_iso;
},
function(){
const furn_kitchen_table_iso = (() => {
  // 丸いカフェテーブル　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 36, 56], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#211626");

  const white = ramp("#eef4fa", 0.34);
  const baseC = ramp("#cad4e4", 0.42);
  const redDk = ramp("#b42630", 0.46);
  const redMd = ramp("#e04e4e", 0.4);
  const cream = ramp("#fff6f4", 0.26);

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function gingham(u, v) {
    const a = Math.floor((u + 30) / 3.2) % 2;
    const b = Math.floor((v + 30) / 3.2) % 2;
    if (a && b) return redDk;
    if (a || b) return redMd;
    return cream;
  }

  function build(t) {
    const ph = (t / N) * TAU;
    const flut = Math.sin(ph) * 1.4;

    // 1. Heavy round tulip pedestal base & flared smooth stem
    const g0 = gid; gid = ++nid; strong = true;
    cyl(0, 0, -2.0, 0.8, 13.0, 12.6, baseC);
    cyl(0, 0, 0.8, 3.8, 11.4, 4.6, baseC);
    cyl(0, 0, 3.8, 22.0, 2.8, 2.4, baseC);
    cyl(0, 0, 22.0, 25.8, 2.5, 8.2, baseC);
    gid = g0; strong = false;

    // 2. Round glossy white bistro tabletop with draped red gingham runner
    const R = 21.0;
    const g1 = gid; gid = ++nid; strong = true;
    cyl(0, 0, 25.4, 28.4, R, R, white, (x, y, z, nz) => {
      if (Math.abs(x) < 9.2 && Math.hypot(x, y) < R + 0.1) {
        if (nz > 0.5) return gingham(x, y);
        return gingham(x, z);
      }
      return nz > 0.5 ? white : baseC;
    });
    // Fluttering draped gingham overhang flap on front-left (+y edge)
    const flapPat = (x, y, z) => gingham(x + (26 - z) * flut * 0.08, z);
    const flapY = 20.4 + Math.max(0, flut * 0.45);
    box(0, flapY, 21.6, 9.0, 0.85, 6.2, redMd, (x, y, z) => {
      if (z < 16.0 && Math.abs(Math.floor(x)) % 2 === 0) return cream;
      return flapPat(x, y, z);
    });
    // Matching back-right corner overhang edge peeking cleanly behind
    box(0, -20.5, 22.4, 9.0, 0.8, 5.4, redDk, (x, y, z) => gingham(x, z));
    gid = g1; strong = false;

    // 3. Glossy moving sparkle glints along tabletop rim
    if (Math.sin(ph * 2 + 0.4) > 0.5) {
      const s1 = scr(-14.0, 6.0, 29.0);
      dots.push([s1[0], s1[1], s1[2] + 18, hx("#ffffff")]);
      dots.push([s1[0] - 1, s1[1], s1[2] + 18, hx("#d4e6ff")]);
      dots.push([s1[0] + 1, s1[1], s1[2] + 18, hx("#d4e6ff")]);
      dots.push([s1[0], s1[1] - 1, s1[2] + 18, hx("#d4e6ff")]);
      dots.push([s1[0], s1[1] + 1, s1[2] + 18, hx("#d4e6ff")]);
    }
    if (Math.sin(ph * 2 + 3.5) > 0.55) {
      const s2 = scr(14.0, -4.0, 29.0);
      dots.push([s2[0], s2[1], s2[2] + 18, hx("#ffffff")]);
      dots.push([s2[0] - 1, s2[1], s2[2] + 18, hx("#d4e6ff")]);
      dots.push([s2[0] + 1, s2[1], s2[2] + 18, hx("#d4e6ff")]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_kitchen_table_iso;
},
function(){
const furn_loft_bed_iso = (() => {
  // ロフトベッド　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 24, 30], L = [255, 244, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");

  const oak = ramp("#c08248", 0.52);
  const oakDk = ramp("#905a30", 0.54);
  const duvet = ramp("#4a8fd8", 0.48);
  const duvetHi = ramp("#8ac6f8", 0.36);
  const stitch = flat("#2c5d9c");
  const cream = ramp("#f4ece0", 0.3);
  const noteR = flat("#d84c48");
  const lampY = flat("#ffe47a");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * TAU;
    const puff = Math.sin(ph) * 0.9;
    const W = 17.5, D = 10.2;

    // 1. Back tall corner posts & back rails
    const g0 = gid; gid = ++nid; strong = true;
    box(-W + 1.2, -D + 1.2, 18.8, 1.35, 1.35, 19.6, oakDk);
    box(W - 1.2, -D + 1.2, 18.8, 1.35, 1.35, 19.6, oakDk);
    box(0, -D + 1.2, 31.8, W - 1.2, 0.85, 1.0, oakDk);
    box(-W + 1.2, 0, 31.8, 0.85, D - 1.2, 1.0, oak);
    box(W - 1.2, 0, 31.8, 0.85, D - 1.2, 1.0, oakDk);

    // 2. Cozy lower study desk nook + stool + open notebook + little desk lamp
    box(-5.2, -1.8, 10.2, 10.6, 6.2, 0.95, oak);
    box(-14.2, -1.8, 4.8, 1.0, 5.8, 4.6, oakDk);
    box(3.8, -1.8, 4.8, 1.0, 5.8, 4.6, oakDk);
    // Open notebook & tiny glowing lamp
    box(-7.5, -1.0, 11.4, 2.8, 2.1, 0.35, cream, (x) => (Math.abs(x + 7.5) < 0.3 ? noteR : cream));
    box(0.5, -3.5, 12.2, 1.2, 1.2, 1.1, lampY);
    // Cute study stool underneath
    box(-6.0, 4.2, 5.6, 3.8, 3.0, 0.65, oak);
    box(-8.6, 4.2, 2.6, 0.65, 2.6, 2.5, oakDk);
    box(-3.4, 4.2, 2.6, 0.65, 2.6, 2.5, oakDk);
    gid = g0; strong = false;

    // 3. Upper bunk mattress deck & fluffy cream pillow + breathing blue duvet
    const g1 = gid; gid = ++nid; strong = true;
    box(0, 0, 21.8, W - 0.6, D - 0.6, 1.7, oak);
    // Cream pillow at left end (-x)
    ell(-11.8, 0, 25.4, 3.8, 7.6, 2.1, cream);
    // White folded sheet collar
    box(-6.4, 0, 24.9, 1.8, D - 1.5, 1.6, cream);
    // Plump quilted blue duvet softly breathing upward
    const duvPat = (x, y, z) => {
      if (z > 25.8 && Math.abs((x + 20) % 5.6) < 0.45 && Math.abs((y + 20) % 5.6) < 0.45) return stitch;
      return z > 27.6 ? duvetHi : duvet;
    };
    box(4.8, 0, 24.8 + puff * 0.35, 10.6, D - 1.4, 2.0 + puff * 0.45, duvet, duvPat);
    ell(4.8, 0, 26.8 + puff * 0.6, 10.2, D - 1.8, 1.8 + puff * 0.4, duvetHi, duvPat);
    gid = g1; strong = false;

    // 4. Front tall corner posts & safety guardrails (ladder opening at right +x)
    const g2 = gid; gid = ++nid; strong = true;
    box(-W + 1.2, D - 1.2, 18.8, 1.35, 1.35, 19.6, oak);
    box(W - 1.2, D - 1.2, 18.8, 1.35, 1.35, 19.6, oak);
    // Guardrail + spindles spanning left two-thirds of front edge
    box(-5.2, D - 1.2, 31.8, 10.8, 0.85, 1.0, oak);
    for (const sx of [-11.5, -5.5, 0.5]) {
      box(sx, D - 1.2, 27.2, 0.65, 0.65, 4.2, oak);
    }

    // 5. Sturdy wooden climbing ladder on front right (+y edge, x = 8..14.5)
    box(7.8, D + 0.6, 15.6, 0.85, 0.85, 16.4, oak);
    box(14.2, D + 0.6, 15.6, 0.85, 0.85, 16.4, oak);
    for (const rz of [6.2, 12.6, 19.0, 25.4]) {
      box(11.0, D + 0.6, rz, 3.0, 0.72, 0.65, oak);
    }
    gid = g2; strong = false;

    // Sleepy floating sparkle above pillow
    if (Math.sin(ph * 2 + 1.0) > 0.62) {
      const sp = scr(-11.0, 2.0, 33.8);
      dots.push([sp[0], sp[1], sp[2] + 18, hx("#ffffff")]);
      dots.push([sp[0] - 1, sp[1], sp[2] + 18, hx("#92ccfa")]);
      dots.push([sp[0] + 1, sp[1], sp[2] + 18, hx("#92ccfa")]);
      dots.push([sp[0], sp[1] - 1, sp[2] + 18, hx("#92ccfa")]);
      dots.push([sp[0], sp[1] + 1, sp[2] + 18, hx("#92ccfa")]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_loft_bed_iso;
},
function(){
const furn_dressing_mirror_iso = (() => {
  // 姿見鏡　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 26, 30], L = [255, 246, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");

  const oak = ramp("#c68a4e", 0.48);
  const oakDk = ramp("#966032", 0.5);
  const brass = ramp("#e8c44c", 0.42);
  const glass = ramp("#9cc8ea", 0.34);
  const glassDk = flat("#587ea4");
  const sheenA = flat("#ffffff"), sheenB = flat("#e0f6ff");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function chain(pts, r0, r1, mat) {
    const g = gid, s = strong; gid = ++nid; strong = true;
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const a = pts[i], b = pts[i + 1];
      for (let j = 0; j < 4; j++) {
        const u = j / 4, f = (i + u) / segs, r = r0 + (r1 - r0) * f;
        ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
      }
    }
    const last = pts[segs];
    ell(last[0], last[1], last[2], r1, r1, r1, mat);
    gid = g; strong = s;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * TAU;
    const band = -22 + ((t % N) / N) * 76;

    // 1. Sturdy wooden floor feet pedestals & side upright stand posts
    const g0 = gid; gid = ++nid; strong = true;
    for (const sx of [-13.5, 13.5]) {
      box(sx, 0.0, 1.4, 2.2, 10.6, 1.4, oak);
      box(sx, 0.0, 12.2, 1.4, 1.6, 10.6, oak);
      ell(sx > 0 ? sx + 1.5 : sx - 1.5, 0.0, 21.6, 1.3, 1.4, 1.4, brass);
    }
    // Lower horizontal stretcher crossbar
    box(0, 0.0, 2.8, 12.2, 1.3, 1.2, oakDk);
    // Rear easel support brace
    chain([[-11.2, 0.0, 20.0], [-11.2, -9.8, 1.4]], 1.1, 1.0, oakDk);
    chain([[11.2, 0.0, 20.0], [11.2, -9.8, 1.4]], 1.1, 1.0, oakDk);
    gid = g0; strong = false;

    // 2. Smooth light-wood arched outer mirror frame facing +y
    const g1 = gid; gid = ++nid; strong = true;
    const glassPat = (x, y, z) => {
      if (y > 1.45 && Math.abs(x) < 8.4 && z > 6.8 && z < 34.4) {
        const d = (x + 8) + (z - 8) * 0.72;
        if (Math.abs(d - band) < 3.4) return sheenA;
        if (Math.abs(d - band) < 5.0) return sheenB;
        if (Math.abs(d - (band - 9.0)) < 1.8) return sheenA;
        if (Math.abs(d - 20.5) < 2.1) return sheenB;
        if (Math.abs(d - 24.5) < 0.9) return sheenA;
        if (x < -7.5) return glassDk;
        return glass;
      }
      return oak;
    };
    const archGlassPat = (x, y, z) => {
      if (y > 1.45 && Math.hypot(x / 8.4, (z - 34.4) / 7.8) < 1.0) {
        const d = (x + 8) + (z - 8) * 0.72;
        if (Math.abs(d - band) < 3.4) return sheenA;
        if (Math.abs(d - band) < 5.0) return sheenB;
        return glass;
      }
      return oak;
    };
    box(0, 0.0, 19.6, 11.2, 1.85, 15.2, oak, glassPat);
    ell(0, 0.0, 34.8, 11.2, 1.9, 10.6, oak, archGlassPat);
    gid = g1; strong = false;

    // 3. Crisp twinkling sparkles across mirror glass
    if (Math.sin(ph * 2 + 0.4) > 0.52) {
      const s1 = scr(-4.0, 2.4, 31.0);
      dots.push([s1[0], s1[1], s1[2] + 15, sheenA[0]]);
      dots.push([s1[0] - 1, s1[1], s1[2] + 15, sheenB[0]]);
      dots.push([s1[0] + 1, s1[1], s1[2] + 15, sheenB[0]]);
      dots.push([s1[0], s1[1] - 1, s1[2] + 15, sheenB[0]]);
      dots.push([s1[0], s1[1] + 1, s1[2] + 15, sheenB[0]]);
    }
    if (Math.sin(ph * 2 + 3.4) > 0.6) {
      const s2 = scr(4.2, 2.4, 15.5);
      dots.push([s2[0], s2[1], s2[2] + 15, sheenA[0]]);
      dots.push([s2[0] - 1, s2[1], s2[2] + 15, sheenB[0]]);
      dots.push([s2[0] + 1, s2[1], s2[2] + 15, sheenB[0]]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_dressing_mirror_iso;
},
function(){
const furn_shoe_rack_iso = (() => {
  // 木製下駄箱　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 30], L = [255, 244, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");

  const oak = ramp("#c08248", 0.5);
  const oakGlow = ramp("#d89c60", 0.44);
  const groove = flat("#7a4a24");
  const red = ramp("#dc463e", 0.48);
  const blue = ramp("#3c7ec8", 0.48);
  const sole = ramp("#e8eef6", 0.34);
  const cream = ramp("#fff6ea", 0.26);

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function sneaker(cx, cy, z0) {
    const g0 = gid; gid = ++nid; strong = true;
    box(cx, cy, z0 + 0.75, 2.2, 5.0, 0.75, sole);
    box(cx, cy - 0.5, z0 + 2.6, 2.0, 3.8, 1.35, red, (x, y, z) => {
      if (z > z0 + 3.55 && y > cy + 0.2 && y < cy + 1.1 && Math.abs(x - cx) < 1.1) return cream;
      if (z > z0 + 3.55 && y > cy + 1.6 && y < cy + 2.4 && Math.abs(x - cx) < 1.1) return cream;
      return red;
    });
    ell(cx, cy + 4.1, z0 + 1.8, 1.95, 1.4, 1.1, sole);
    box(cx, cy - 2.8, z0 + 4.0, 1.9, 1.4, 1.25, red);
    gid = g0; strong = false;
  }

  function slipper(cx, cy, z0) {
    const g0 = gid; gid = ++nid; strong = true;
    box(cx, cy, z0 + 0.7, 2.1, 4.5, 0.7, sole);
    box(cx, cy + 1.2, z0 + 2.0, 2.0, 2.6, 1.0, blue);
    ell(cx, cy + 2.8, z0 + 2.0, 1.95, 1.8, 1.2, blue);
    ell(cx, cy - 1.5, z0 + 2.2, 1.9, 1.4, 0.9, cream);
    gid = g0; strong = false;
  }

  function build(t) {
    const ph = (t / N) * TAU;
    const bounce = Math.max(0, Math.sin(ph * 2) * 1.4);
    const woodMat = Math.sin(ph) > 0.2 ? oakGlow : oak;
    const W = 18.2, D = 9.2;

    // 1. Two-tier natural slatted-wood shoe rack
    const slatPat = (x, y, z, nz) => {
      if (nz > 0.5 && Math.abs((y + 12) % 3.2) < 0.45) return groove;
      return woodMat;
    };
    const g0 = gid; gid = ++nid; strong = true;
    for (const [lx, ly] of [[-W + 1.4, -D + 1.4], [W - 1.4, -D + 1.4], [-W + 1.4, D - 1.4], [W - 1.4, D - 1.4]]) {
      box(lx, ly, 10.6, 1.45, 1.45, 11.4, woodMat);
    }
    box(0, 0, 5.2, W, D, 1.15, woodMat, slatPat); // lower shelf
    box(0, 0, 19.8, W, D, 1.35, woodMat, slatPat); // top shelf
    gid = g0; strong = false;

    // 2. Lower shelf neatly tucked pair of shoes
    sneaker(-11.4, 0.4, 6.4);
    slipper(11.4, 0.4, 6.4);

    // 3. Top shelf hero footwear: bouncing red sneakers (left) + blue slippers (right)
    sneaker(-11.6, 0.4, 21.2 + bounce);
    sneaker(-4.6, 0.4, 21.2 + bounce * 0.6);
    slipper(4.8, 0.4, 21.2);
    slipper(11.6, 0.4, 21.2);

    // Warm sunlit wood gleam sparkle
    if (Math.sin(ph * 2 + 0.8) > 0.58) {
      const sp = scr(0, 6.0, 22.8);
      dots.push([sp[0], sp[1], sp[2] + 18, hx("#fffde4")]);
      dots.push([sp[0] - 1, sp[1], sp[2] + 18, hx("#ffe084")]);
      dots.push([sp[0] + 1, sp[1], sp[2] + 18, hx("#ffe084")]);
      dots.push([sp[0], sp[1] - 1, sp[2] + 18, hx("#ffe084")]);
      dots.push([sp[0], sp[1] + 1, sp[2] + 18, hx("#ffe084")]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_shoe_rack_iso;
},
function(){
const furn_chest_drawers_iso = (() => {
  // 木製チェスト　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 30], L = [255, 244, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211626");

  const oak = ramp("#c08248", 0.5);
  const oakLt = ramp("#d69a60", 0.45);
  const seam = flat("#6c3e20");
  const knob = ramp("#e8b878", 0.42);
  const vase = ramp("#72b0ae", 0.44);
  const stemC = ramp("#3a8a3e", 0.48);
  const petal = ramp("#ff98b6", 0.36);
  const petalHi = ramp("#ffdce8", 0.28);
  const coreY = flat("#ffca34");

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 1.4;
    const W = 15.2, D = 9.4;

    // 1. Short tapered wooden dresser feet
    const g0 = gid; gid = ++nid; strong = true;
    for (const [lx, ly] of [[-12.2, -6.8], [12.2, -6.8], [-12.2, 6.8], [12.2, 6.8]]) {
      box(lx, ly, 1.4, 1.7, 1.6, 1.4, oak);
    }

    // 2. Main natural-oak four-drawer carcass with 4 stacked drawer faces on +y face
    const bodyPat = (x, y, z) => {
      if (y > D - 0.5 && Math.abs(x) < W - 1.4 && z > 3.2 && z < 28.4) {
        const dz = (z - 3.2) % 6.3;
        if (dz < 0.7 || dz > 5.7) return seam;
        return oakLt;
      }
      if (Math.sin(z * 0.9 + x * 0.12) > 0.72) return oakLt;
      return oak;
    };
    box(0, 0, 15.8, W, D, 13.0, oak, bodyPat);
    // Beveled overhanging oak top slab
    box(0, 0, 29.8, W + 1.0, D + 0.8, 1.1, oakLt);
    gid = g0; strong = false;

    // Pairs of turned round wooden knobs on each of the 4 drawer fronts
    const g1 = gid; gid = ++nid; strong = true;
    for (let d = 0; d < 4; d++) {
      const kz = 6.4 + d * 6.3;
      ell(-6.2, D + 0.9, kz, 1.3, 1.0, 1.2, knob);
      ell(6.2, D + 0.9, kz, 1.3, 1.0, 1.2, knob);
    }
    gid = g1; strong = false;

    // 3. Celadon ceramic vase on top center holding a gently swaying pink blossom
    const g2 = gid; gid = ++nid; strong = true;
    ell(0, 0, 33.4, 3.6, 3.6, 2.8, vase);
    cyl(0, 0, 35.4, 37.8, 1.8, 2.1, vase);
    gid = g2; strong = false;

    // Slender swaying green stem, leaves & cheerful single flower
    const fx = sw * 1.1, fy = 0.0, fz = 43.2;
    const stemA = scr(0, 0, 37.4), stemB = scr(fx, fy, fz - 1.2);
    const nSt = Math.max(1, Math.abs(stemB[1] - stemA[1]));
    for (let k = 0; k <= nSt; k++) {
      const u = k / nSt;
      dots.push([Math.round(stemA[0] + (stemB[0] - stemA[0]) * u), Math.round(stemA[1] + (stemB[1] - stemA[1]) * u), stemA[2] + 15, stemC[2]]);
    }
    ell(-2.0 + sw * 0.4, 0, 39.8, 1.8, 0.9, 0.85, stemC);
    ell(2.0 + sw * 0.4, 0, 40.4, 1.6, 0.9, 0.85, stemC);
    const g3 = gid; gid = ++nid; strong = true;
    ell(fx - 1.8, fy, fz, 1.4, 1.3, 1.3, petal);
    ell(fx + 1.8, fy, fz, 1.4, 1.3, 1.3, petal);
    ell(fx, fy, fz + 1.7, 1.4, 1.3, 1.3, petalHi);
    ell(fx, fy, fz - 1.6, 1.4, 1.3, 1.3, petal);
    ell(fx, fy + 0.5, fz, 1.2, 1.2, 1.2, coreY);
    gid = g3; strong = false;
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_chest_drawers_iso;
},
function(){
const furn_desk_lamp_green_iso = (() => {
  // 緑のデスクランプ　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [20, 26, 26], L = [255, 250, 208];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1a1420");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] + 0.5) / 16; }

  const green = ramp("#248850", 0.52);
  const greenHi = flat("#96eca0");
  const brass = ramp("#d6a636", 0.48);
  const bulb = flat("#fff8c8");
  const glowA = flat("#ffea92"), glowB = flat("#ffcb54");

  let prims = [], dots = [], glowPool = null, nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function chain(pts, r0, r1, mat) {
    const g = gid, s = strong; gid = ++nid; strong = true;
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const a = pts[i], b = pts[i + 1];
      for (let j = 0; j < 4; j++) {
        const u = j / 4, f = (i + u) / segs, r = r0 + (r1 - r0) * f;
        ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
      }
    }
    const last = pts[segs];
    ell(last[0], last[1], last[2], r1, r1, r1, mat);
    gid = g; strong = s;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, -kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Soft pulsing opaque dithered desk light pool rendered cleanly without black rim
    glowPool = { cx: 3.2, cy: 2.0, r: 14.0 + pulse * 2.5, pulse };

    // 2. Stepped sculpted heavy brass base + toggle switch stud
    const g0 = gid; gid = ++nid; strong = true;
    cyl(-5.0, -3.5, 0.0, 2.8, 10.2, 9.2, brass);
    cyl(-5.0, -3.5, 2.8, 5.2, 5.4, 3.6, brass);
    ell(0.2, 0.4, 3.1, 1.3, 1.3, 1.0, brass);
    gid = g0; strong = false;

    // 3. Arched gleaming brass gooseneck arm & decorative elbow joint
    chain([[-5.0, -3.5, 5.0], [-10.0, -6.5, 16.0], [-9.2, -5.8, 29.0], [-3.0, -1.8, 37.5], [3.2, 2.0, 35.8]], 1.45, 1.35, brass);
    ell(-9.6, -6.1, 21.0, 2.4, 2.4, 2.4, brass);

    // 4. Tiny glowing cream bulb peeking under domed shade
    ell(3.2, 2.0, 22.8, 4.2, 4.2, 2.6, bulb);
    // Tiny hanging brass beaded pull chain
    const chTop = scr(-1.5, 2.0, 23.0);
    for (let k = 0; k < 7; k++) {
      dots.push([chTop[0], chTop[1] + k, chTop[2] + 18, k % 2 === 0 ? brass[3] : brass[1]]);
    }
    dots.push([chTop[0], chTop[1] + 7, chTop[2] + 18, brass[4]]);

    // 5. Classic deep glossy emerald-green domed metal shade + brass top finial
    const g1 = gid; gid = ++nid; strong = true;
    const shadePat = (x, y, z, nz) => {
      if (z < 24.4) return brass;
      if (x < 0.2 && y > 3.5 && z > 25.5 && z < 32.5) return greenHi;
      return green;
    };
    cyl(3.2, 2.0, 23.6, 33.4, 11.4, 4.6, green, shadePat);
    ell(3.2, 2.0, 33.2, 4.8, 4.8, 2.2, green);
    ell(3.2, 2.0, 35.8, 2.2, 2.2, 1.6, brass);
    gid = g1; strong = false;

    // 6. Soft pulsing warm sparkle rays drifting in glow pool
    if (pulse > 0.65) {
      const s1 = scr(10.5, 6.2, 12.0);
      dots.push([s1[0], s1[1], s1[2] + 20, hx("#ffffff")]);
      dots.push([s1[0] - 1, s1[1], s1[2] + 20, glowA[0]]);
      dots.push([s1[0] + 1, s1[1], s1[2] + 20, glowA[0]]);
      dots.push([s1[0], s1[1] - 1, s1[2] + 20, glowA[0]]);
      dots.push([s1[0], s1[1] + 1, s1[2] + 20, glowA[0]]);
    }
    // Delicate warm light dots descending under shade rim
    for (let k = 0; k < 4; k++) {
      const a = ph + k * TAU / 4;
      const lp = scr(3.2 + Math.cos(a) * (5.5 + pulse * 1.4), 2.0 + Math.sin(a) * (5.5 + pulse * 1.4), 10.0 + k * 2.5);
      dots.push([lp[0], lp[1], lp[2] + 10, pulse > 0.45 ? glowA[0] : glowB[0]]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    if (glowPool) {
      const gp = scr(glowPool.cx, glowPool.cy, -0.4);
      const rx = glowPool.r * 1.4, ry = glowPool.r * 0.72;
      for (let y = Math.max(2, Math.floor(gp[1] - ry)); y <= Math.min(S - 3, Math.ceil(gp[1] + ry)); y++) {
        for (let x = Math.max(2, Math.floor(gp[0] - rx)); x <= Math.min(S - 3, Math.ceil(gp[0] + rx)); x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const d = Math.hypot((x - gp[0]) / rx, (y - gp[1]) / ry);
          if (d > 1.0) continue;
          if (d < 0.52) buf[i] = glowA[0];
          else if (bayer(x, y) < (1.0 - d) * (1.7 + glowPool.pulse * 0.45)) buf[i] = glowB[0];
        }
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && (!col[y * S + x] || dep[y * S + x] <= d[2])) buf[y * S + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_desk_lamp_green_iso;
}
]);
