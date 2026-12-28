window.pixelBatch("6831-iso",[
function(){
const stone_herb_greenhouse_iso = (() => {
  // ガラス屋根の小さな石造り温室 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, SC = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const stone = ramp("#8a828f", 0.52), stoneAlt = ramp("#9e96a3", 0.48), stoneMortar = ramp("#47434d", 0.45), stoneCap = ramp("#bdb5c2", 0.42);
  const frameW = ramp("#dfe8f0", 0.42), glass = ramp("#9fc9e0", 0.42), glassSheen = ramp("#effaff", 0.12);
  const leaf = ramp("#4b9e44", 0.52), leafBright = ramp("#78c752", 0.45), pot = ramp("#b85835", 0.5);
  const flowerR = ramp("#e84c5c", 0.45), flowerY = ramp("#f5d442", 0.35), brass = ramp("#d9a43d", 0.45), grass = ramp("#5c913e", 0.48);

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      out.push([ey, 0, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ypr(y0, y1, pts, mat, pat) {
    const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat }); }
  function scr(x, y, z) { return [Math.round(OX + SC * (x - y)), Math.round(OY + SC * ((x + y) * 0.5 - z))]; }

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.55 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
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
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; hs = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function stonePat(x, y, z) {
    const row = Math.floor(z / 3.4), u = (x > 14.5 || x < -14.5) ? y : x;
    if (z - row * 3.4 < 0.65) return stoneMortar;
    const b = Math.floor((u + 24 + (row & 1) * 3.2) / 6.4);
    if ((u + 24 + (row & 1) * 3.2) - b * 6.4 < 0.65) return stoneMortar;
    return ((row * 7 + b * 11) % 3 === 0) ? stoneAlt : stone;
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const sway = Math.sin(a) * 0.85, sheen = -14 + (t / N) * 58;

    ell(-16.5, 15.5, 1.4, 2.2, 1.8, 1.6, grass);
    ell(16.5, -12.5, 1.4, 2.0, 2.0, 1.5, grass);
    ell(16.0, 16.0, 1.4, 1.8, 2.2, 1.4, grass);

    strong = true;
    box(0, 0, 5.2, 15.5, 17.5, 5.2, stone, stonePat);
    box(0, 0, 10.7, 16.2, 18.2, 0.9, stoneCap);
    strong = false;

    const pots = [[-8, -9, 2.8, 3.8], [6, -10, 3.0, 4.2], [-8, 7, 3.0, 4.0], [7, 8, 2.7, 3.8], [0, -1, 3.2, 4.4]];
    for (let i = 0; i < pots.length; i++) {
      const [px0, py0, pr, h] = pots[i];
      gid = ++nid;
      cyl(px0, py0, 11.4, 11.4 + h, pr * 0.78, pr, pot);
      const sx = sway * (i % 2 === 0 ? 1 : -0.8);
      ell(px0 + sx, py0, 11.4 + h + 4.4, 4.8, 4.6, 4.8, i % 2 === 0 ? leaf : leafBright);
      ell(px0 + sx * 0.7 + 1.4, py0 - 1.2, 11.4 + h + 7.4, 2.7, 2.6, 2.6, leafBright);
      if (i < 4) ell(px0 + sx, py0 + 1.2, 11.4 + h + 8.4, 1.4, 1.4, 1.4, i % 2 === 0 ? flowerR : flowerY);
      gid = 0;
    }

    const backGlass = (x, y, z) => Math.abs((x - y * 0.4 + z * 0.6) - sheen) < 3.0 ? glassSheen : glass;
    box(-14.6, 0, 18.6, 0.45, 16.8, 7.2, glass, backGlass);
    box(0, -16.6, 18.6, 14.8, 0.45, 7.2, glass, backGlass);

    const frontPane = (x, y, z) => {
      const frame = z < 12.1 || z > 25.1 || Math.abs(z - 18.8) < 0.65 || Math.abs(x) > 13.9 || Math.abs(y) > 15.9 ||
                    Math.abs(y) < 0.7 || Math.abs(y - 8.5) < 0.65 || Math.abs(y + 8.5) < 0.65 ||
                    Math.abs(x) < 0.7 || Math.abs(x - 7.5) < 0.65 || Math.abs(x + 7.5) < 0.65;
      if (frame) return frameW;
      if (Math.abs((x + y * 0.4 + z * 0.8) - sheen) < 1.8 && ((Math.round(x + z) & 1) === 0)) return glassSheen;
      return null;
    };
    strong = true;
    box(14.8, 0, 18.6, 0.65, 17.0, 7.4, frameW, frontPane);
    box(0, 16.8, 18.6, 15.0, 0.65, 7.4, frameW, frontPane);
    strong = false;

    const roofPat = (x, y, z) => {
      if (Math.abs(y) > 16.1 || Math.abs(y - 8) < 0.8 || Math.abs(y) < 0.8 || Math.abs(y + 8) < 0.8 ||
          Math.abs(x) < 1.0 || Math.abs(x) > 14.5 || z < 26.8 || z > 37.8) return frameW;
      const d = (x * 0.8 + y * 0.6 + z * 0.5) - sheen;
      if (Math.abs(d) < 2.6) return glassSheen;
      return glass;
    };
    strong = true;
    ypr(-17.0, -15.9, [[-15.2, 25.8], [15.2, 25.8], [0, 38.6]], glass, roofPat);
    ypr(15.9, 17.0, [[-15.2, 25.8], [15.2, 25.8], [0, 38.6]], frameW, (x, y, z) => {
      if (Math.abs(x) < 0.85 || Math.abs(x) * 0.85 + (z - 25.8) > 11.4 || z < 26.8) return frameW;
      return Math.abs((x + z * 0.7) - sheen) < 2.2 ? glassSheen : null;
    });
    ypr(-17.4, 17.4, [[-16.4, 25.0], [-15.2, 26.2], [0, 39.2], [0, 37.6]], glass, roofPat);
    ypr(-17.4, 17.4, [[0, 37.6], [0, 39.2], [15.2, 26.2], [16.4, 25.0]], glass, roofPat);
    box(0, 0, 39.2, 1.1, 17.8, 0.9, frameW);
    for (let fy = -14; fy <= 14; fy += 7) cyl(0, fy, 39.6, 42.4, 0.75, 0.2, frameW);

    gid = ++nid; strong = true;
    box(0, 19.2, 1.0, 5.4, 2.0, 1.0, stoneCap);
    box(0, 17.6, 10.2, 4.8, 0.9, 9.2, frameW, (x, y, z) => {
      if (z > 9.5 && z < 17.8 && Math.abs(x) < 3.1) return Math.abs(z - 13.6) < 0.6 ? frameW : null;
      return frameW;
    });
    ell(0, 17.6, 18.8, 4.6, 0.85, 2.6, frameW);
    box(0, 17.2, 14.0, 3.1, 0.35, 4.2, glass, () => glass);
    ell(3.0, 18.7, 9.2, 0.95, 0.95, 0.95, brass);
    gid = 0; strong = false;

    const sk = (t + 6) % N;
    if (sk < 12) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 1, 2, 1, 0][sk];
      if (r > 0) { const p = scr(-2, 4, 39.5); sparks.push([p[0], p[1], r, hx("#ffe054")]); }
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + SC * (p.c[0] - p.c[1]), by = OY + SC * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = SC * p.r * 1.42 + 1, ry = SC * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / SC, sy = (y + 0.5 - OY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat; if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [sx, sy, r, rc] of sparks) {
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? rc : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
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
return stone_herb_greenhouse_iso;
},
function(){
const winged_silver_buckler_iso = (() => {
  // 銀翼模様の軽量ナイトヘルム 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, SC = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 34, 62], L = [245, 251, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CY = hx("#aef2ff");
  const steel = ramp("#9cb0cf", 0.58);
  const crest = ramp("#c2d4ed", 0.48);
  const feath = ramp("#dfe8f5", 0.36);
  const feathBack = ramp("#bcc8de", 0.42);
  const gold = ramp("#e3b042", 0.48);
  const slit = [hx("#191321"), hx("#191321"), hx("#191321"), hx("#2b2338"), hx("#2b2338")];
  const gleam = [hx("#dce9f7"), hx("#eef5ff"), hx("#f5fbff"), hx("#ffffff"), hx("#ffffff")];

  function rotFromZ(vx, vy, vz) {
    const l = Math.hypot(vx, vy, vz) || 1;
    const zx = vx / l, zy = vy / l, zz = vz / l;
    let ax = 0, ay = 1, az = 0;
    if (Math.abs(zy) > 0.9) { ax = 1; ay = 0; az = 0; }
    let xx = ay * zz - az * zy, xy = az * zx - ax * zz, xz = ax * zy - ay * zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  }

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      out.push([-ey, 0, ex, -ey * p[0] + ex * p[1]]);
    }
    return out;
  }
  function add(k, o, M, t) {
    o.k = k; o.M = M || null; o.t = t || null; o.id = gid || ++nid; o.s = strong;
    const c = o.c;
    o.bc = M ? [M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + t[0], M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + t[1], M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }); }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }); }
  function ypr(y0, y1, pts, mat, pat) {
    const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
  }
  function feather(base, tip, w, thick, mat) {
    const dx = tip[0] - base[0], dy = tip[1] - base[1], dz = tip[2] - base[2];
    const l = Math.hypot(dx, dy, dz) || 1;
    const M = rotFromZ(dx, dy, dz);
    add(2, { c: [0, 0, l * 0.5], e: [w, thick, l * 0.52], r: Math.max(w, l * 0.52), mat }, M, base);
  }
  function scr(x, y, z) { return [Math.round(OX + SC * (x - y)), Math.round(OY + SC * ((x + y) * 0.5 - z))]; }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / (dz || 1e-9);
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const bob = Math.sin(a) * 0.9;
    const wave = Math.sin(a) * 1.8;
    const gleamPos = -14 + (t / N) * 38;

    // 1. Flared steel gorget / neck guard base with dark inner shadow cavity & gold trim
    strong = true;
    tube(0, 0, -5 + bob, 4.5 + bob, 16.5, 13.0, 2.2, -3.5 + bob, steel, (x, y, z, i) => {
      if (i) return slit;
      if (z < -2.6 + bob) return gold;
      return steel;
    });
    strong = false;

    // 2. Main domed polished silver helmet shell (facing +X viewer front-right!)
    ell(0, 0, 15 + bob, 14.5, 13.5, 15.2, steel, (x, y, z) => {
      if (Math.abs((x + z * 0.45) - gleamPos) < 2.2) return gleam;
      // Gold riveted brow band around helmet equator
      if (z > 13.2 + bob && z < 15.4 + bob && Math.abs(Math.atan2(y, x)) < 1.2) {
        return Math.abs(Math.sin(Math.atan2(y, x) * 5)) > 0.7 ? gold : steel;
      }
      return steel;
    });

    // Raised sweeping central steel crest ridge running front-to-back over crown!
    strong = true;
    ypr(-1.8, 1.8, [
      [-15.5, 14 + bob], [-12.5, 25 + bob], [-4, 31.5 + bob], [5, 31.0 + bob],
      [12.5, 24.5 + bob], [14.0, 19 + bob], [9.5, 20.5 + bob], [3, 27.5 + bob],
      [-5, 27.8 + bob], [-11, 22 + bob], [-13.5, 13 + bob]
    ], crest);
    strong = false;

    // 3. Articulated pointed knight visor facing +X (sharper beveled beak + crisp dark eye slit + gold brow trim + breather vents!)
    gid = ++nid; strong = true;
    ypr(-12.2, 12.2, [
      [1.5, 17.5 + bob], [15.5, 16.5 + bob], [25.6, 9.2 + bob], [18.8, 1.8 + bob], [5.0, 1.8 + bob], [1.5, 8 + bob]
    ], steel, (x, y, z) => {
      // Crisp wide dark visor eye slit right across front beak face
      if (z > 11.4 + bob && z < 13.7 + bob && x > 11.5 && Math.abs(y) < 11.2) return slit;
      // Bright gold brow trim right above visor slit
      if (z >= 13.7 + bob && z < 14.9 + bob && x > 10.5 && Math.abs(y) < 11.2) return gold;
      const s = (x + z * 0.5) - gleamPos;
      if (s > 1 && s < 3.4 && z > 8 + bob) return gleam;
      // Diagonal breather vents carved on lower visor cheek plates
      if (z > 3.8 + bob && z < 7.6 + bob && x > 13.5 && x < 21.5 && Math.abs(y) > 3.5) {
        if ((Math.round(x * 0.85) & 1) === 0) return slit;
      }
      if (Math.abs(z - (9.2 + bob)) < 0.85 && x > 13.5) return gleam;
      return steel;
    });
    // Gold hinge rivets on both temples
    ell(1.5, 13.0, 10.5 + bob, 1.9, 1.4, 1.9, gold);
    ell(1.5, -13.0, 10.5 + bob, 1.9, 1.4, 1.9, gold);
    gid = 0; strong = false;

    // 4. Swept 3D feathered white-silver side wings!
    // Near viewer wing (+Y side, prominent!)
    gid = ++nid; strong = true;
    feather([-2, 12.8, 13.5 + bob], [-20, 15.5, 15 + bob + wave * 0.4], 3.1, 1.5, feath);
    feather([-2, 12.6, 15.5 + bob], [-22, 16.5, 22 + bob + wave * 0.7], 3.4, 1.6, feath);
    feather([-1, 12.4, 17.5 + bob], [-19, 17.5, 29 + bob + wave], 3.6, 1.7, feath);
    feather([0, 12.0, 19.2 + bob], [-12, 17.5, 34 + bob + wave * 1.1], 3.7, 1.7, feath);
    ell(-1.0, 13.6, 14.2 + bob, 3.2, 2.2, 3.2, gold);
    gid = 0; strong = false;

    // Far side wing (-Y side, peeking gracefully behind crown!)
    gid = ++nid; strong = true;
    feather([-1, -12.8, 15.5 + bob], [-15, -17.5, 28 + bob + wave * 0.7], 3.4, 1.6, feathBack);
    feather([0, -12.4, 17.5 + bob], [-9, -18.0, 34 + bob + wave * 0.9], 3.5, 1.6, feathBack);
    ell(-0.8, -13.4, 14.2 + bob, 2.6, 1.9, 2.6, gold);
    gid = 0; strong = false;

    // Visor brow gleam sparkle
    if (t >= 4 && t <= 20) {
      const u = (t - 4) / 16;
      const p = scr(13 + u * 8, 5, 13 + bob + Math.sin(u * Math.PI) * 2.5);
      sparks.push([p[0], p[1], u > 0.2 && u < 0.8 ? 3 : 2, CY]);
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + SC * (p.bc[0] - p.bc[1]), by = OY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.42 + 1, ry = SC * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / SC, sy = (y + 0.5 - OY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, hin);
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
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [sx, sy, r, rc] of sparks) {
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? rc : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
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
return winged_silver_buckler_iso;
},
function(){
const wooden_loom_shuttle_iso = (() => {
  // 赤い糸が巻かれた機織りシャトル 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffaf2");
  const wood = ramp("#c26f36", 0.52);
  const woodGrain = ramp("#964b25", 0.5);
  const woodDark = ramp("#4a2013", 0.5);
  const steel = ramp("#a5b5cc", 0.48);
  const brass = ramp("#e6b64c", 0.45);
  const red = ramp("#d6323e", 0.52);
  const redDark = ramp("#9c1a2a", 0.5);
  const redHi = ramp("#fa766e", 0.25);

  const LX = -0.30, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.55 ? 3 : l > 0.18 ? 2 : l > -0.35 ? 1 : 0; }

  function putPt(x, y, z, id, c, ln, isHard) {
    const sx = Math.round(OX + (x - y));
    const sy = Math.round(OY + (x + y) * 0.5 - z);
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx, d = x + y + z;
    if (d > dep[i]) { dep[i] = d; col[i] = c; lin[i] = ln; oid[i] = id; hard[i] = isHard ? 1 : 0; }
  }

  function drawShuttle(gx, gy, gz, gleam) {
    // True 3D sculpted boat-shaped wooden shuttle running along X axis [-19.5..19.5]
    const halfL = 19.5, maxW = 8.8, H = 7.4;
    for (let lx = -halfL; lx <= halfL; lx += 0.38) {
      const u = Math.abs(lx) / halfL;
      const hw = maxW * Math.pow(Math.max(0, 1 - u * u), 0.72);
      const isTip = Math.abs(lx) > halfL - 5.0;
      for (let ly = -hw; ly <= hw; ly += 0.38) {
        const v = Math.abs(ly) / (hw || 1);
        const insideHollow = Math.abs(lx) < 10.8 && Math.abs(ly) < 5.2 && (lx * lx / 118 + ly * ly / 27) < 1;
        const topZ = H * (0.55 + 0.45 * Math.pow(Math.max(0, 1 - u * u), 0.45));
        const botZ = -H * 0.45 * Math.pow(Math.max(0, 1 - v * v * 0.7), 0.5) * Math.pow(Math.max(0, 1 - u * u), 0.45);
        if (v > 0.78 || Math.abs(ly) >= hw - 0.5) {
          for (let lz = botZ; lz <= topZ; lz += 0.5) {
            const nx = (lx / halfL) * 0.45, ny = (ly >= 0 ? 1 : -1) * 0.88;
            const nz = lz > topZ - 1.2 ? 0.55 : lz < botZ + 1.2 ? -0.45 : 0.12;
            const nl = (nx * LX + ny * LY + nz * LZ) / LL;
            let rmp = isTip ? steel : (Math.sin(lx * 0.25 + lz * 0.9) > 0.45 ? woodGrain : wood);
            if (!isTip && Math.abs(lx - gleam) < 2.2 && lz > topZ - 2.0) rmp = ramp("#f7d598", 0.2);
            putPt(lx + gx, ly + gy, lz + gz, isTip ? 2 : 1, rmp[shade(nl)], isTip ? steel[0] : wood[0], false);
          }
        }
        if (insideHollow) {
          putPt(lx + gx, ly + gy, -0.8 + gz, 3, woodDark[0], OUT, false);
        } else {
          const nl = (0.1 * LX + 0.15 * LY + 0.98 * LZ) / LL;
          let rmp = isTip ? steel : (Math.sin(lx * 0.25 + ly * 1.1) > 0.45 ? woodGrain : wood);
          if (!isTip && Math.abs(lx - gleam) < 2.2) rmp = ramp("#f7d598", 0.2);
          putPt(lx + gx, ly + gy, topZ + gz, isTip ? 2 : 1, rmp[shade(nl)], isTip ? steel[0] : wood[0], false);
          if (Math.abs(ly) > 2.4) putPt(lx + gx, ly + gy, botZ + gz, 1, wood[0], OUT, false);
        }
      }
    }
    for (let lx = -10.5; lx <= 10.5; lx += 0.5) putPt(lx + gx, gy, 3.2 + gz, 4, steel[3], steel[0], true);
    for (const bx of [-8.8, 8.8]) {
      for (let ang = 0; ang < Math.PI * 2; ang += 0.25) {
        for (let r = 1; r <= 3.6; r += 0.6) putPt(bx + gx, Math.cos(ang) * r + gy, Math.sin(ang) * r + 3.2 + gz, 5, brass[2], brass[0], true);
      }
    }
    for (let lx = -8.3; lx <= 8.3; lx += 0.34) {
      const u = Math.abs(lx) / 8.3;
      const rad = 5.0 * (0.60 + 0.40 * Math.sqrt(Math.max(0, 1 - u * u * 0.85)));
      const ridge = Math.sin(lx * 2.9 + gleam * 0.15) > 0.15 ? 1 : 0;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.16) {
        const ny = Math.cos(ang), nz = Math.sin(ang);
        const nl = (ny * LY + nz * LZ) / LL;
        const rmp = ridge ? (nl > 0.55 ? redHi : red) : redDark;
        putPt(lx + gx, ny * rad + gy, nz * rad + 3.6 + gz, 6, rmp[shade(nl + 0.15)], redDark[0], true);
      }
    }
    for (let ang = 0; ang < Math.PI * 2; ang += 0.28) {
      putPt(-3.0 + Math.cos(ang) * 1.9 + gx, maxW * 0.96 + gy, 3.4 + Math.sin(ang) * 1.9 + gz, 7, brass[3], brass[0], true);
    }
  }

  function render(t) {
    const a = (t / N) * Math.PI * 2;
    const g = Math.sin(a) * 2.1;
    const bob = Math.sin(a * 2) * 0.8;
    const gleam = (t / N) * 44 - 22;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // 1. Compact gracefully draped red yarn thread emerging from brass eyelet under front edge
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const tx = -3.0 + g * (1 - u * 0.7) + Math.sin(u * Math.PI * 1.7) * 6.5 - u * 2.5;
      const ty = 8.6 + u * 11.2 + Math.sin(u * Math.PI * 2.0 - a) * 2.2;
      const tz = 3.0 - u * 10.0 + bob * (1 - u);
      const pulse = Math.sin(u * 14 - a * 2) > 0.35;
      const c = pulse ? redHi[3] : u > 0.72 ? redDark[2] : red[3];
      for (let dz = -0.6; dz <= 0.6; dz += 0.6) {
        for (let dx = -0.6; dx <= 0.6; dx += 0.6) putPt(tx + dx, ty, tz + dz, 8, c, redDark[0], false);
      }
    }
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      putPt(9 + g + u * 4.2, -7 - u * 5.2, 5.5 + u * 5.5 + Math.sin(u * 5 - a) * 1.2, 9, i % 3 === 0 ? redHi[3] : red[2], redDark[0], false);
    }

    drawShuttle(g, 0, 2 + bob, gleam);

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

    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    const vel = Math.cos(a);
    if (Math.abs(vel) > 0.35) {
      const dir = vel > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const x0 = Math.round(OX + g + dir * (23 + (i & 1) * 2));
        const y0 = Math.round(OY - 7 + i * 6 + (dir > 0 ? -8 : 8));
        const l = 3 + ((i + Math.floor(t / 3)) % 3);
        for (let k = 0; k <= l; k++) put(x0 + dir * k, y0, i === 1 ? WHITE : hx("#f7c782"));
      }
    }
    const sk = (t + 3) % N;
    if (sk < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sk];
      const tx = Math.round(OX + (19.5 + g)), ty = Math.round(OY + (19.5 + g) * 0.5 - (6 + bob));
      if (r > 0) {
        put(tx, ty, WHITE);
        for (let k = 1; k <= r; k++) {
          put(tx - k, ty, steel[4]); put(tx + k, ty, steel[4]);
          put(tx, ty - k, steel[4]); put(tx, ty + k, steel[4]);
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
return wooden_loom_shuttle_iso;
},
function(){
const ink_bottle_gremlin_iso = (() => {
  // 青いインク瓶から出る小悪魔魔物 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 55;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [30, 18, 52], L = [235, 244, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#1b1429"), WHITE = hx("#ffffff");
  const ink = ramp("#3b64bd", 0.58);
  const inkDark = ramp("#1f306e", 0.55);
  const glass = ramp("#8bb5de", 0.45);
  const glassHi = ramp("#e8f7ff", 0.15);
  const cork = ramp("#b5763f", 0.5);
  const label = ramp("#ebdcbf", 0.35);
  const brass = ramp("#d69c3c", 0.48);
  const wing = ramp("#5158b3", 0.55);
  const eyeY = hx("#ffae24"), eyeHi = hx("#fff06b"), inkSq = hx("#1f306e");

  function rotFromZ(vx, vy, vz) {
    const l = Math.hypot(vx, vy, vz) || 1;
    const zx = vx / l, zy = vy / l, zz = vz / l;
    let ax = 0, ay = 1, az = 0;
    if (Math.abs(zy) > 0.9) { ax = 1; ay = 0; az = 0; }
    let xx = ay * zz - az * zy, xy = az * zx - ax * zz, xz = ax * zy - ay * zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  }

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      out.push(ax === 0 ? [ey, -ex, 0, ey * p[0] - ex * p[1]] : [ey, 0, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  function add(k, o, M, t) {
    o.k = k; o.M = M || null; o.t = t || null; o.id = gid || ++nid; o.s = strong;
    const c = o.c;
    o.bc = M ? [M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + t[0], M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + t[1], M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function vpr(z0, z1, pts, mat, pat) {
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl: polyPlanes(pts, 0).concat(cap).flat(), c, r, mat, pat });
  }
  function ypr(y0, y1, pts, mat, M, t) {
    const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, r, mat }, M, t);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, M, t) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat }, M, t);
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function seg3(a, b, r0, r1, mat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat }, rotFromZ(dx, dy, dz), a);
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / (dz || 1e-9);
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function octPts(r) {
    const out = [];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
    return out;
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(a));
    const hop = bounce * 2.8;
    const sx = 1 + (0.5 - bounce) * 0.12;
    const sy = 1 - (0.5 - bounce) * 0.12;
    const flap = Math.sin(a * 4) * 3.8;

    // 1. Popped-off tapered wooden cork resting tilted beside bottle base
    strong = true;
    seg3([15.5, 5, 2.8], [20, 8, 4.8], 3.0, 3.8, cork);
    strong = false;

    // 2. Faceted octagonal glass inkwell filled with deep cobalt liquid ink!
    const oct = octPts(13.8);
    vpr(0, 13.8, oct, glass, (x, y, z, i, nz) => {
      if (nz > 0.6) return glassHi;
      if (z < 2.0) return glass;
      if (y > 9.8 && Math.abs(x) < 6.0 && z > 3.8 && z < 10.6) {
        if (Math.abs(z - 7.8) < 0.7 && Math.abs(x) < 4.0) return inkDark;
        if (Math.abs(z - 5.8) < 0.7 && Math.abs(x) < 2.6) return ink;
        return label;
      }
      const wave = Math.sin(x * 0.35 + a * 2) * 0.9;
      if (z < 9.8 + wave) return inkDark;
      return x < -3.5 ? glassHi : glass;
    });
    cyl(0, 0, 13.5, 17.2, 12.8, 7.8, glass);
    cyl(0, 0, 16.6, 19.6, 8.0, 8.4, brass);
    strong = true;
    tube(0, 0, 19.4, 21.8, 8.8, 9.2, 2.2, 17.8, glassHi);
    strong = false;
    ell(5.2, 6.4, 18.2 - bounce * 0.7, 1.4, 1.4, 2.4, ink);

    // 3. Emerging mischievous 3D indigo ink gremlin!
    const hz = 30.8 + hop;
    seg3([0, 0, 18.5], [0, 0, hz - 3.8], 4.8, 7.2 * sx, ink);
    strong = true;
    ell(0, 0, hz, 9.2 * sx, 8.8 * sx, 9.2 * sy, ink);
    seg3([0, 0, hz + 7.2 * sy], [0, 0, hz + 13.4 * sy], 2.8, 0.4, ink);
    seg3([-6.0 * sx, -2, hz + 5.2 * sy], [-10.5 * sx, -4.0, hz + 11.2 * sy], 2.4, 0.4, inkDark);
    seg3([6.0 * sx, 2, hz + 5.2 * sy], [10.5 * sx, 4.0, hz + 11.2 * sy], 2.4, 0.4, inkDark);
    strong = false;

    const blink = t === 18 || t === 19;
    const ep = scr(3.8, 7.2, hz + 1.2);
    const eL = scr(-1.8, 8.2, hz + 1.2);
    const mouth = scr(1.5, 8.3, hz - 2.8);
    if (blink) {
      stamps.push([eL[0], eL[1], eL[2] + 5, ["###"], { "#": eyeHi }]);
      stamps.push([ep[0], ep[1], ep[2] + 5, ["###"], { "#": eyeHi }]);
    } else {
      stamps.push([eL[0], eL[1], eL[2] + 5, ["YYY", "YWY", "YYY"], { Y: eyeY, W: WHITE }]);
      stamps.push([ep[0], ep[1], ep[2] + 5, ["YYY", "YWY", "YYY"], { Y: eyeY, W: WHITE }]);
    }
    stamps.push([mouth[0], mouth[1], mouth[2] + 5, ["DW.WD", ".DDD."], { D: OUT, W: WHITE }]);

    for (const s of [-1, 1]) {
      gid = ++nid; strong = true;
      const wPts = [[0, 0], [8.2, 5.8 + flap], [11.8, 2.0 + flap * 0.9], [9.4, -2.4 + flap * 0.4], [5.0, -3.4], [0, -4.2]];
      ypr(-0.85, 0.85, wPts, wing, [s, 0, 0, 0, 1, 0, 0, 0, 1], [s * 7.4, 0, hz - 1.2]);
      gid = 0; strong = false;
    }

    const drops = [[-13, -3, 23, 0], [13, 10, 25, 12], [-11, 11, 19, 24]];
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy, dz, delay] = drops[i];
      const u = ((t - delay + N) % N) / N;
      if (u < 0.72) {
        const k = u / 0.72;
        ell(dx + (i === 1 ? 1 : -1) * k * 2.5, dy, dz + Math.sin(k * Math.PI) * 5.8 - k * 3.8, 1.8, 1.8, 2.2, ink);
      }
    }
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, hin, hnz);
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
    for (const [cx, cy, dz, rows, pal] of stamps) {
      const h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = cx - (w >> 1) + k, y = cy - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = pal[ch];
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
return ink_bottle_gremlin_iso;
},
function(){
const clockmaker_loupe_elder_iso = (() => {
  // 片眼鏡の優しい老時計職人 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 36, OY = 62;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = ramp("#f0b592", 0.42);
  const cheek = ramp("#f08e88", 0.25);
  const beard = ramp("#e8eef7", 0.42);
  const apron = ramp("#7d492d", 0.52);
  const boot = ramp("#4a291c", 0.5);
  const teal = ramp("#2e707d", 0.52);
  const shirt = ramp("#ebe1cf", 0.35);
  const gold = ramp("#e3a82b", 0.48);
  const lens = ramp("#9cdcf5", 0.35);

  function rotFromZ(vx, vy, vz) {
    const l = Math.hypot(vx, vy, vz) || 1;
    const zx = vx / l, zy = vy / l, zz = vz / l;
    let ax = 0, ay = 1, az = 0;
    if (Math.abs(zy) > 0.9) { ax = 1; ay = 0; az = 0; }
    let xx = ay * zz - az * zy, xy = az * zx - ax * zz, xz = ax * zy - ay * zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  }

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o, M, t) {
    o.k = k; o.M = M || null; o.t = t || null; o.id = gid || ++nid; o.s = strong;
    const c = o.c;
    o.bc = M ? [M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + t[0], M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + t[1], M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat, M, t) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, M, t); }
  function seg3(a, b, r0, r1, mat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat }, rotFromZ(dx, dy, dz), a);
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const bob = Math.sin(a * 2) * 0.8;
    const nod = Math.sin(a) * 0.7;

    // 1. Sturdy brown craftsman boots grounded on iso plane
    strong = true;
    ell(-5.5, 4.5, 2.5, 4.5, 3.2, 2.8, boot);
    ell(5.5, -3.5, 2.5, 4.5, 3.2, 2.8, boot);
    strong = false;

    // 2. Chibi torso: dark teal vest + brown leather work apron with gold watch chain!
    cyl(0, 0, 4.5 + bob, 21.5 + bob, 11.2, 9.8, teal, (x, y, z) => {
      if (x + y > 3.5 && Math.abs(x - y) < 8.5 && z < 19.5 + bob) {
        if (Math.abs(z - (11 + bob)) < 0.7 && Math.abs(x - y) < 5) return boot;
        if (Math.abs(z - (14.5 + bob + (x - y) * 0.15)) < 0.7 && (x - y) > -3 && (x - y) < 6) return gold;
        return apron;
      }
      if (Math.abs(x - y - 9.2) < 1.3 && (Math.abs(z - (16 + bob)) < 0.9 || Math.abs(z - (12 + bob)) < 0.9)) return gold;
      return teal;
    });

    // Rolled cream shirt sleeves reaching cheerfully forward to hold the golden gear!
    seg3([-8, 5, 19 + bob], [-11, 10, 14.5 + bob], 3.4, 3.0, shirt);
    seg3([8, -4, 18.5 + bob], [16, 4, 15.5 + bob], 3.4, 3.0, shirt);
    // Warm elder hand cradling golden gear
    ell(18.5, 5.5, 14.5 + bob, 3.3, 3.0, 2.8, skin);

    // 3. Large expressive chibi head facing front-right!
    const hz = 32.5 + bob + nod;
    // White hair tufts framing sides of cap
    ell(-9.5, -2.5, hz + 0.5, 4.4, 5.5, 6.2, beard);
    ell(2.5, -10.5, hz + 0.5, 4.2, 4.4, 5.2, beard);
    // Warm peach face sphere
    strong = true;
    ell(0, 0, hz, 11.2, 10.6, 10.4, skin, (x, y) => {
      if (x > 2 && y > 3 && Math.hypot(x - 6, y - 5) < 3.4) return cheek;
      return skin;
    });
    // Cute rounded nose
    ell(6.2, 6.8, hz - 1.2, 2.5, 2.3, 1.9, skin);
    strong = false;

    // Big fluffy white mustache & full sculpted gentle beard!
    gid = ++nid; strong = true;
    ell(4.0, 4.5, hz - 8.2, 8.6, 8.2, 6.6, beard);
    ell(2.0, 8.5, hz - 3.6, 4.2, 2.8, 2.2, beard);
    ell(8.2, 2.6, hz - 3.6, 3.8, 2.8, 2.2, beard);
    gid = 0; strong = false;

    // Bushy white eyebrows & kindly eyes / blink
    const blink = t >= 20 && t <= 23;
    const eL = scr(1.5, 9.8, hz + 0.3);
    const eR = scr(8.4, 3.6, hz + 0.3);
    const bL = scr(1.2, 9.6, hz + 3.8);
    const bR = scr(8.2, 3.4, hz + 3.8);
    stamps.push([bL[0], bL[1], ["WWWW"], { W: WHITE }]);
    stamps.push([bR[0], bR[1], ["WWWW"], { W: WHITE }]);
    if (blink) {
      stamps.push([eL[0], eL[1], ["KKK"], { K: OUT }]);
      stamps.push([eR[0], eR[1], ["KKK"], { K: OUT }]);
    } else {
      stamps.push([eL[0], eL[1], [".K.", "K.K"], { K: OUT }]);
      stamps.push([eR[0], eR[1], ["WK", "KK"], { K: OUT, W: WHITE }]);
    }

    // 4. Dark brown craftsman cap + forehead brass strap + prominent brass magnifying LOUPE!
    gid = ++nid; strong = true;
    ell(-0.8, -0.8, hz + 8.6, 11.8, 11.2, 6.6, apron);
    cyl(0, 0, hz + 5.8, hz + 7.6, 11.5, 11.7, gold);
    // Brass-rimmed jeweler's magnifying loupe tilted cleanly on right brow!
    const lM = rotFromZ(0.65, 0.72, 0.25);
    cyl(0, 0, 0, 3.6, 5.2, 5.2, gold, null, lM, [6.2, 5.8, hz + 7.6]);
    cyl(0, 0, 2.2, 4.1, 3.7, 3.7, lens, null, lM, [6.2, 5.8, hz + 7.6]);
    gid = 0; strong = false;

    // 5. Rotating 3D spoked golden pocket-watch gear held proudly in right hand!
    const gM = rotFromZ(0.55, 0.80, 0.22);
    const gx = 20.5, gy = 6.2, gz = 19.5 + bob;
    strong = true;
    cyl(0, 0, -1.6, 1.6, 11.2, 11.2, gold, (x, y) => {
      const dist = Math.hypot(x, y);
      const ang = Math.atan2(y, x) - a * 2;
      if (dist > 8.4 && Math.cos(ang * 8) <= 0.15) return null;
      if (dist < 6.4 && dist > 2.8 && Math.abs(Math.sin(ang * 2)) >= 0.36) return null;
      if (dist < 1.3) return null;
      return gold;
    }, gM, [gx, gy, gz]);
    strong = false;

    // Tiny golden sparkles twinkling on gear & loupe
    const sk = t % N;
    if (sk < 9) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0][sk];
      if (r > 0) { const p = scr(gx + 5, gy + 3, gz + 9); sparks.push([p[0], p[1], r, hx("#f9d64a")]); }
    }
    if (sk >= 24 && sk < 32) {
      const p = scr(9, 8, hz + 11.5);
      sparks.push([p[0], p[1], 1, hx("#e6faff")]);
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [cx, cy, rows, pal] of stamps) {
      const h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k]; if (ch !== ".") put(cx - (w >> 1) + k, cy - (h >> 1) + j, pal[ch]);
      }
    }
    for (const [sx, sy, r, rc] of sparks) {
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? rc : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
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
return clockmaker_loupe_elder_iso;
},
function(){
const filter_funnel_sort_ui_iso = (() => {
  // 粒を仕分ける青いフィルターUI 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 20, 56], L = [235, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#1d1a33"), WHITE = hx("#ffffff");
  const blue = ramp("#3b8ee8", 0.56);
  const blueRim = ramp("#5ab4f5", 0.45);
  const innerDark = [hx("#0d1838"), hx("#111f42"), hx("#1a3369"), hx("#214b9e"), hx("#2d74cf")];
  const sheen = [hx("#ccf0ff"), hx("#dff5ff"), hx("#eefaff"), hx("#ffffff"), hx("#ffffff")];
  const redO = ramp("#f5566e", 0.45);
  const yelO = ramp("#ffd038", 0.4);
  const grnO = ramp("#45d48a", 0.48);
  const purO = ramp("#ba5fe0", 0.48);
  const cyanGlow = [hx("#2499bd"), hx("#56d6f5"), hx("#8ef2ff"), hx("#d6fcff"), WHITE];

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
    if (p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + hs, y = uy + hs, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
          if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
          else { hs = wall; const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const beads = [
    [-12, -3, 0, redO],
    [-4, 10, 14, yelO],
    [8, -7, 26, grnO],
    [10, 7, 38, purO]
  ];

  function build(t) {
    const pulse = Math.pow(Math.max(0, Math.sin((t / N) * Math.PI * 8)), 3) * 0.7;
    const bob = pulse * 0.6;

    // 1. Narrow vertical hollow funnel stem
    strong = true;
    tube(0, 0, 5 + bob, 16.5 + bob, 4.3, 4.7, 1.3, 5.2 + bob, blue, (x, y, z, i) => {
      if (i) return innerDark;
      if (x < -1.5 && y > -0.5) return sheen;
      return blue;
    });

    // 2. Wide flared hollow cobalt-blue funnel cone body with deep inner wall!
    tube(0, 0, 15.8 + bob, 31.8 + bob, 4.8 + pulse * 0.2, 20.6 + pulse * 0.4, 2.8, 16.2 + bob, blue, (x, y, z, i, nz) => {
      if (i) return innerDark;
      if (nz > 0.65) return blueRim;
      // Crisp bright glossy reflection stripe down front-left slope
      const ang = Math.atan2(y, x);
      if (ang > 1.85 && ang < 2.25 && z > 18 + bob) return sheen;
      return blue;
    });
    // Flared top rounded lip ring collar
    tube(0, 0, 30.8 + bob, 33.4 + bob, 20.6 + pulse * 0.4, 21.8 + pulse * 0.4, 3.0, 31.0 + bob, blueRim, (x, y, z, i) => {
      if (i) return innerDark;
      if (x < -8 && y > 6) return sheen;
      return blueRim;
    });
    strong = false;

    // 3. Four glossy 3D colored spheres arcing smoothly into the open hollow mouth!
    for (let i = 0; i < beads.length; i++) {
      const [sx0, sy0, delay, mat] = beads[i];
      const u = ((t - delay + N) % N) / N;
      if (u <= 0.80) {
        const k = u / 0.80;
        const ease = k * k;
        const bx = sx0 * (1 - ease * 0.82);
        const by = sy0 * (1 - ease * 0.82);
        const bz = 48.5 - k * 21.5 + bob;
        const r = k > 0.84 ? 3.2 - (k - 0.84) * 8 : 3.2;
        if (r > 1.0 && bz > 27) ell(bx, by, bz, r, r, r, mat);
      }
    }

    // 4. One radiant sorted glowing cyan-white orb emerging & dropping from bottom stem!
    const ot = ((t + 8) % 24) / 24;
    if (ot < 0.88) {
      const oz = 3.2 - ot * 7.0 + bob;
      const r = ot < 0.2 ? 2.2 + ot * 7.5 : ot > 0.72 ? 3.6 - (ot - 0.72) * 8 : 3.6;
      ell(0, 0, oz, r, r, r, cyanGlow);
      if (ot > 0.18 && ot < 0.78) {
        const p = scr(6.5, 2, oz + 0.5);
        sparks.push([p[0], p[1], ot > 0.3 && ot < 0.65 ? 2 : 1, hx("#fff3a6")]);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, hin, hnz);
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
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [sx, sy, r, rc] of sparks) {
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? rc : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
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
return filter_funnel_sort_ui_iso;
},
function(){
const quokka_smiling_leaf_iso = (() => {
  // 笑顔で葉っぱを持つクオッカ 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 61;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefa"), NS = hx("#2b1c26");
  const fur = ramp("#a86944", 0.52);
  const furDk = ramp("#7d472c", 0.52);
  const cream = ramp("#eed6b6", 0.35);
  const pink = ramp("#f09ea0", 0.32);
  const leaf = ramp("#50ad42", 0.52);
  const leafVein = hx("#1e4f28"), leafHi = hx("#c0f580");
  const stemC = ramp("#2e6630", 0.45);

  function rotFromZ(vx, vy, vz) {
    const l = Math.hypot(vx, vy, vz) || 1;
    const zx = vx / l, zy = vy / l, zz = vz / l;
    let ax = 0, ay = 1, az = 0;
    if (Math.abs(zy) > 0.9) { ax = 1; ay = 0; az = 0; }
    let xx = ay * zz - az * zy, xy = az * zx - ax * zz, xz = ax * zy - ay * zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  }

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o, M, t) {
    o.k = k; o.M = M || null; o.t = t || null; o.id = gid || ++nid; o.s = strong;
    const c = o.c;
    o.bc = M ? [M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + t[0], M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + t[1], M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function seg3(a, b, r0, r1, mat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat }, rotFromZ(dx, dy, dz), a);
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function putPt(x, y, z, id, c, ln, isHard) {
    const sx = Math.round(OX + (x - y)), sy = Math.round(OY + (x + y) * 0.5 - z);
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx, d = x + y + z;
    if (d > dep[i]) { dep[i] = d; col[i] = c; lin[i] = ln; oid[i] = id; hard[i] = isHard ? 1 : 0; }
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function renderLeaf(cx, cy, cz, wave) {
    // True curved 3D teardrop emerald leaf held overhead!
    const tilt = wave * 0.12;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let u = -1; u <= 1; u += 0.04) {
      const rLen = 1 - u * u;
      if (rLen <= 0) continue;
      const hw = 9.5 * Math.pow(Math.max(0, 1 - u * u), 0.72) * (1 - 0.18 * u);
      for (let v = -hw; v <= hw; v += 0.45) {
        const rx = u * 11.5;
        const ry = v * 0.85;
        const arch = Math.cos(u * 1.1) * 2.2 - (v * v) * 0.03;
        const px3 = cx + rx * ct - arch * st;
        const py3 = cy + ry;
        const pz3 = cz + rx * st + arch * ct + u * 2.4;
        const nl = (-0.25 * LX + 0.35 * LY + 0.9 * LZ) / LL + (u < -0.2 ? 0.18 : 0);
        let c = leaf[shade(nl)];
        // Center vein & side ribs
        if (Math.abs(v) < 0.7) c = leafHi;
        else if (Math.abs((Math.abs(v) - (u + 0.5) * 4.5) % 4.0) < 0.55 && Math.abs(v) > 1.5) c = leafVein;
        putPt(px3, py3, pz3, 50, c, leafVein, true);
        putPt(px3, py3, pz3 - 0.9, 50, leaf[0], leafVein, false);
      }
    }
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(a * 2));
    const hop = bounce * 3.0;
    const wave = Math.sin(a * 2) * 1.8;
    const earW = Math.sin(a * 2) * 0.7;

    // 1. Cute tiny rounded quokka tail peeking behind back-left
    seg3([-8, -4, 7 + hop], [-18, -9, 5 + hop + wave * 0.3], 3.0, 1.4, furDk);

    // 2. Chubby little feet
    strong = true;
    ell(-5.5, 4.5, 2.5 + bounce * 1.2, 4.6, 3.2, 2.6, furDk);
    ell(5.5, -3.5, 2.5 + bounce * 1.2, 4.6, 3.2, 2.6, furDk);
    strong = false;

    // 3. Plump cozy pear-shaped brown body + soft cream tummy patch
    ell(0, 0, 12.2 + hop, 11.4, 10.6, 10.0, fur, (x, y, z) => {
      if (x + y > 3.2 && z < 17.5 + hop && Math.hypot(x - y, (z - (10.5 + hop)) * 1.1) < 8.2) return cream;
      return fur;
    });

    // 4. Big round adorable quokka head facing viewer front-right!
    const hz = 26.8 + hop;
    strong = true;
    // Fuzzy rounded ears with pink inner bowls
    ell(-9.8, -2.5, hz + 8.5 + earW * 0.4, 4.4, 4.4, 4.6, fur);
    ell(-8.0, 0.8, hz + 8.2 + earW * 0.4, 2.3, 2.3, 2.5, pink);
    ell(2.0, -10.5, hz + 8.5 - earW * 0.4, 4.4, 4.4, 4.6, fur);
    ell(3.5, -7.5, hz + 8.2 - earW * 0.4, 2.3, 2.3, 2.5, pink);
    // Main chubby head ellipsoid
    ell(0, 0, hz, 12.6, 11.8, 10.6, fur, (x, y, z) => {
      // Rosy blush cheeks
      if (Math.hypot(x + 2.5, y - 9.8, z - (hz - 1.5)) < 3.6 || Math.hypot(x - 10.2, y + 1.5, z - (hz - 1.5)) < 3.6) return pink;
      // Soft cream muzzle & chubby cheek pillows
      if (x + y > 4.2 && z < hz + 1.2) return cream;
      return fur;
    });
    // Fluffy forehead tuft
    ell(-0.5, -0.5, hz + 10.2, 2.2, 2.2, 2.6, fur);
    // Big adorable dark button nose
    ell(8.2, 8.2, hz - 0.8, 2.6, 2.4, 2.0, [NS, NS, NS, hx("#694a4f"), WHITE]);
    strong = false;

    // Raised brown arms curving cleanly up so BOTH paws grip the leaf stem!
    const lx = wave * 0.9, ly = 1.0, lz = 48.0 + hop;
    seg3([-8.5, 5, 18.5 + hop], [lx - 4.4, ly + 5.0, lz - 5.2], 2.7, 2.3, furDk);
    seg3([8.5, -4, 18.5 + hop], [lx + 5.0, ly - 3.6, lz - 5.2], 2.7, 2.3, furDk);
    seg3([lx, ly, lz - 7.5], [lx, ly, lz + 1.5], 0.95, 0.95, stemC);
    strong = true;
    ell(lx - 3.6, ly + 3.6, lz - 5.5, 2.9, 2.8, 2.5, fur);
    ell(lx + 3.6, ly - 3.4, lz - 5.5, 2.9, 2.8, 2.5, fur);
    strong = false;

    // Expressive eyes & iconic upward-curving happy quokka grin!
    const blink = t >= 16 && t <= 19;
    const eL = scr(1.6, 10.4, hz + 2.4);
    const eR = scr(9.2, 3.6, hz + 2.4);
    const m = scr(6.4, 6.8, hz - 4.2);
    if (blink) {
      stamps.push([eL[0], eL[1], [".K.", "K.K"], { K: NS }]);
      stamps.push([eR[0], eR[1], [".K.", "K.K"], { K: NS }]);
    } else {
      stamps.push([eL[0], eL[1], ["WK", "KK"], { K: NS, W: WHITE }]);
      stamps.push([eR[0], eR[1], ["WK", "KK"], { K: NS, W: WHITE }]);
    }
    stamps.push([m[0], m[1], ["K...K...K", ".KK.K.KK.", "...KPK..."], { K: NS, P: hx("#c97478") }]);

    // Joyful golden happy sparkles near the raised leaf
    const sk = t % N;
    if (sk < 10) {
      const r = [0, 1, 2, 2, 1, 0, 1, 2, 1, 0][sk];
      if (r > 0) { const p = scr(13, -6, 48 + hop); sparks.push([p[0], p[1], r, hx("#ffe054")]); }
    }
    if (sk >= 18 && sk < 28) {
      const p = scr(-14, 6, 46 + hop); sparks.push([p[0], p[1], 1, hx("#ffe054")]);
    }
    return [lx, ly, lz, wave];
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    const leafPos = build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // Render curved 3D emerald leaf overhead right into shared depth buffer!
    renderLeaf(leafPos[0], leafPos[1], leafPos[2] + 1.2, leafPos[3]);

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
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [cx, cy, rows, pal] of stamps) {
      const h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k]; if (ch !== ".") put(cx - (w >> 1) + k, cy - (h >> 1) + j, pal[ch]);
      }
    }
    for (const [sx, sy, r, rc] of sparks) {
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? rc : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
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
return quokka_smiling_leaf_iso;
},
function(){
const golden_churros_cup_iso = (() => {
  // シナモン香る星型チュロスカップ 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f5f7ff"), MISTL = hx("#b0b8d1");
  const red = ramp("#d0363e", 0.54);
  const cream = ramp("#ebe0cf", 0.36);
  const gold = ramp("#e6962a", 0.52);
  const starBadge = ramp("#f7be4a", 0.35);
  const cupIn = [hx("#3d0c18"), hx("#591322"), hx("#7a1a2a"), hx("#8c1a2c"), hx("#a82436")];
  const sugar = hx("#fff7e3"), cinnamon = hx("#703614");

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }

  function putPt(x, y, z, id, c, ln, isHard) {
    const sx = Math.round(OX + (x - y));
    const sy = Math.round(OY + (x + y) * 0.5 - z);
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx, d = x + y + z;
    if (d > dep[i]) { dep[i] = d; col[i] = c; lin[i] = ln; oid[i] = id; hard[i] = isHard ? 1 : 0; }
  }

  function hitTube(X0, Y0, z0, z1, r0, r1, w, zf) {
    const kk = (r1 - r0) / (z1 - z0), w0 = r0 + kk * (-z0);
    const A = 2 - kk * kk, B = X0 + Y0 - kk * w0, C = X0 * X0 + Y0 * Y0 - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || Math.abs(A) < 1e-9) return null;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = sa > z0 ? sa : z0;
    if (sb >= z1) {
      if (z1 < lo) return null;
      const x = X0 + z1, y = Y0 + z1, ri = r1 - w;
      if (x * x + y * y < ri * ri) {
        const v0 = w0 - w, Bi = X0 + Y0 - kk * v0, Ci = X0 * X0 + Y0 * Y0 - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
        if (zf >= wall) return [zf, 0, 0, 1, x, y, zf, 1];
        const wx = X0 + wall, wy = Y0 + wall, l = Math.hypot(wx, wy) || 1;
        return [wall, -wx / l, -wy / l, 0.15, wx, wy, wall, 1];
      }
      return [z1, 0, 0, 1, x, y, z1, 0];
    }
    if (sb < lo) return null;
    const x = X0 + sb, y = Y0 + sb, r = r0 + kk * (sb - z0);
    const l = Math.hypot(x, y, kk * r) || 1;
    return [sb, x / l, y / l, -kk * r / l, x, y, sb, 0];
  }

  // True 3D star-fluted golden churro cylinder (5 deep crispy longitudinal ridges + star cut top!)
  function drawChurro(base, top, rBase, id, seed) {
    const dx = top[0] - base[0], dy = top[1] - base[1], dz = top[2] - base[2];
    const lenC = Math.hypot(dx, dy, dz) || 1;
    const zx = dx / lenC, zy = dy / lenC, zz = dz / lenC;
    let ax = 0, ay = 1, az = 0;
    if (Math.abs(zy) > 0.9) { ax = 1; ay = 0; az = 0; }
    let xx = ay * zz - az * zy, xy = az * zx - ax * zz, xz = ax * zy - ay * zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;

    for (let s = 0; s <= lenC; s += 0.48) {
      const cx = base[0] + zx * s, cy = base[1] + zy * s, cz = base[2] + zz * s;
      for (let ang = 0; ang < Math.PI * 2; ang += 0.13) {
        const flute = Math.cos(ang * 5);
        const rad = rBase * (0.76 + 0.28 * flute);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const ux = xx * ca + yx * sa, uy = xy * ca + yy * sa, uz = xz * ca + yz * sa;
        // Normal tilted slightly along flute valley/crest for dramatic crispy shading!
        const df = -Math.sin(ang * 5) * 0.55;
        const tx = -xx * sa + yx * ca, ty = -xy * sa + yy * ca, tz = -xz * sa + yz * ca;
        const nx = ux + tx * df, ny = uy + ty * df, nz = uz + tz * df;
        const nl = (nx * LX + ny * LY + nz * LZ) / (LL * Math.hypot(nx, ny, nz));
        const bump = Math.sin(s * 0.8 + seed * 3) * 0.08 + flute * 0.22;
        const sh = ((Math.round(s * 3 + ang * 7 + seed * 5) % 17) + 17) % 17;
        const c = (sh === 0 && flute > -0.1) ? sugar : sh === 4 ? cinnamon : gold[shade(nl + bump + 0.12)];
        putPt(cx + ux * rad, cy + uy * rad, cz + uz * rad, id, c, gold[0], true);
      }
    }
    // Crisp star-profile scalloped cut cross-section on exposed top end!
    for (let ang = 0; ang < Math.PI * 2; ang += 0.11) {
      const starR = rBase * (0.76 + 0.28 * Math.cos(ang * 5));
      for (let r = 0; r <= starR; r += 0.45) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const px3 = top[0] + (xx * ca + yx * sa) * r;
        const py3 = top[1] + (xy * ca + yy * sa) * r;
        const pz3 = top[2] + (xz * ca + yz * sa) * r;
        const c = r < starR * 0.36 ? gold[4] : r < starR * 0.7 ? gold[3] : gold[1];
        putPt(px3, py3, pz3, id, c, gold[0], true);
      }
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // 1. Tapered crimson-and-cream striped snack paper cup (raycasted!)
    for (let y = 16; y < size - 3; y++) {
      for (let x = 14; x < size - 14; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        const h1 = hitTube(X0, Y0, 0, 23.5, 11.4, 17.5, 1.8, 12.0);
        if (h1) {
          const [hs, nx, ny, nz, lx, ly, lz, hin] = h1;
          const dv = X0 + Y0 + 3 * hs;
          if (dv > dep[i]) {
            dep[i] = dv; oid[i] = 1; hard[i] = 1;
            let rmp = red;
            if (hin) rmp = cupIn;
            else if (nz > 0.7) rmp = cream;
            else if (lz < 1.8) rmp = red;
            else {
              const ang = Math.atan2(ly, lx);
              const band = Math.round(((ang + Math.PI) / (Math.PI * 2)) * 12);
              rmp = (band & 1) === 0 ? red : cream;
              // Crisp 5-pointed golden star sticker badge facing viewer front!
              if (lx > 5 && ly > 5) {
                const su = (lx - ly) * 0.72, sv = lz - 12.2;
                const dStar = Math.hypot(su, sv);
                const aStar = Math.atan2(sv, su) - Math.PI / 2;
                if (dStar < 3.6 + 1.8 * Math.cos(aStar * 5)) rmp = starBadge;
              }
            }
            col[i] = rmp[shade((nx * LX + ny * LY + nz * LZ) / LL)];
            lin[i] = rmp[0];
          }
        }
        // Cream rolled paper top lip ring
        const h2 = hitTube(X0, Y0, 22.8, 25.0, 17.8, 18.6, 2.2, 23.0);
        if (h2) {
          const [hs, nx, ny, nz, , , , hin] = h2;
          const dv = X0 + Y0 + 3 * hs;
          if (dv > dep[i]) {
            dep[i] = dv; oid[i] = 2; hard[i] = 1;
            const rmp = hin ? cupIn : cream;
            col[i] = rmp[shade((nx * LX + ny * LY + nz * LZ) / LL)];
            lin[i] = rmp[0];
          }
        }
      }
    }

    // 2. Three solid angled 5-pointed star-fluted golden churros fanned wide apart!
    drawChurro([-3, 2, 16], [-15, 7, 42], 4.8, 3, 1);
    drawChurro([3, -2, 16], [15, -7, 42], 4.8, 4, 2);
    drawChurro([0, 0, 17], [0, -2, 47], 5.1, 5, 3);

    // 3. Crease separation & crisp exterior outline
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

    // 4. Gentle warm rising steam wisps above churros
    const mist = [];
    const wisps = [[-16, 4, 44, 0], [0, -2, 49, 1], [16, -8, 44, 2]];
    for (const [wx, wy, wz, seed] of wisps) {
      const sx = Math.round(OX + (wx - wy));
      const sy = Math.round(OY + (wx + wy) * 0.5 - wz);
      for (let k = 0; k < 11; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 7) continue;
        const x = Math.round(sx + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
        const y = sy - k;
        if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) {
          mist.push([x, y]);
          if (k < 7 && x + 1 <= size - 4) mist.push([x + 1, y]);
        }
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = mx + dx, b = my + dy;
        if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3 && !buf[b * size + a]) buf[b * size + a] = MISTL;
      }
    }
    for (const [mx, my] of mist) buf[my * size + mx] = MIST;

    // 5. Sparkling sugar crystal twinkles
    const spks = [[-11, 5, 36, 0], [-1, 0, 40, 16], [12, -5, 37, 32], [3, -1, 32, 8]];
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [sx3, sy3, sz3, delay] of spks) {
      const age = ((t - delay) % N + N) % N;
      if (age < 8) {
        const r = [0, 1, 2, 2, 1, 1, 0, 0][age];
        if (r > 0) {
          const sx = Math.round(OX + (sx3 - sy3));
          const sy = Math.round(OY + (sx3 + sy3) * 0.5 - sz3);
          put(sx, sy, WHITE);
          for (let k = 1; k <= r; k++) {
            const c = k === r ? hx("#ffe282") : WHITE;
            put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
          }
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
return golden_churros_cup_iso;
},
function(){
const snapping_finger_beat_iso = (() => {
  // リズムを刻む指パッチン手元 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const skin = ramp("#e89c7b", 0.48);
  const skinDk = ramp("#cf7f64", 0.5);
  const nail = ramp("#ffefe6", 0.2);
  const cuff = ramp("#3b79a6", 0.52);
  const shirt = ramp("#e2ecf7", 0.3);
  const yell = ramp("#ffdc42", 0.35);
  const oran = ramp("#f57b25", 0.45);
  const yHi = hx("#fff6a8"), oRim = hx("#c94c1a");

  function rotFromZ(vx, vy, vz) {
    const l = Math.hypot(vx, vy, vz) || 1;
    const zx = vx / l, zy = vy / l, zz = vz / l;
    let ax = 0, ay = 1, az = 0;
    if (Math.abs(zy) > 0.9) { ax = 1; ay = 0; az = 0; }
    let xx = ay * zz - az * zy, xy = az * zx - ax * zz, xz = ax * zy - ay * zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  }

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(k, o, M, t) {
    o.k = k; o.M = M || null; o.t = t || null; o.id = gid || ++nid; o.s = strong;
    const c = o.c;
    o.bc = M ? [M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + t[0], M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + t[1], M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function seg3(a, b, r0, r1, mat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat }, rotFromZ(dx, dy, dz), a);
  }
  function cap3(a, b, r0, r1, mat) {
    gid = ++nid; strong = true;
    seg3(a, b, r0, r1, mat);
    ell(a[0], a[1], a[2], r0, r0, r0, mat);
    ell(b[0], b[1], b[2], r1, r1, r1, mat);
    gid = 0; strong = false;
  }
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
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
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function build(t) {
    // Two crisp musical snap beats per 36f loop, starting right at snap impact on frame 0!
    const b = (t + 7) % 18;
    let snapT = 0, kick = 0;
    if (b >= 6 && b <= 11) {
      snapT = 1 - Math.max(0, (b - 8) / 4) * 0.25;
      kick = Math.sin(((b - 6) / 6) * Math.PI) * 1.4;
    } else if (b > 11) {
      snapT = 1 - (b - 11) / 7;
    } else {
      snapT = (b / 6) * 0.12;
    }
    const rx = -kick * 0.6, rz = -kick * 0.5;

    // 1. Tailored slate-blue shirt wrist cuff entering from lower-left in true 3D iso!
    strong = true;
    seg3([-24, 6, -6 + rz], [-12, 2, 4 + rz], 7.8, 7.6, cuff);
    seg3([-12, 2, 4 + rz], [-9.5, 1.2, 6 + rz], 7.2, 7.0, shirt);
    ell(-17, 9.5, -2.5 + rz, 1.7, 1.5, 1.7, shirt); // Cuff button
    strong = false;

    // 2. Sculpted wrist & plump rounded palm
    cap3([-10 + rx, 1.5, 6 + rz], [-2 + rx, 0, 12.5 + rz], 6.4, 8.8, skin);
    ell(0 + rx, 0, 13.5 + rz, 9.0, 5.4, 7.8, skin);

    // 3. Curled pinky & ring fingers tucked snugly against palm front
    cap3([3 + rx, 2.5, 8.5 + rz], [7.5 + rx, 3.8, 3.5 + rz], 2.9, 2.4, skinDk);
    cap3([0 + rx, 3.6, 5.5 + rz], [3.5 + rx, 4.8, 1.5 + rz], 2.6, 2.1, skinDk);

    // 4. Extended relaxed index finger pointing gracefully upper-right!
    cap3([1 + rx, -2.5, 19.5 + rz], [10 + rx, -3.5, 27 + rz], 3.3, 2.5, skin);
    cap3([10 + rx, -3.5, 27 + rz], [16 + rx, -4.5, 30.5 + rz], 2.5, 2.0, skin);
    ell(16.6 + rx, -4.8, 31.2 + rz, 1.6, 1.4, 1.3, nail);

    // 5. Middle finger sweeping swiftly downward into palm heel on snap!
    const mMid = [8 - snapT * 2.5 + rx, 1.5 + snapT * 1.5, 18.5 - snapT * 2.8 + rz];
    const mTip = [13.5 - snapT * 9.5 + rx, 2.2 + snapT * 2.8, 21.0 - snapT * 12.0 + rz];
    cap3([3 + rx, 0.5, 16.5 + rz], mMid, 3.4, 2.9, skin);
    cap3(mMid, mTip, 2.9, 2.2, skin);
    ell(mTip[0] + 0.5, mTip[1], mTip[2] + 0.6, 1.5, 1.4, 1.3, nail);

    // 6. Opposed thumb rising cleanly forward against middle finger base!
    const tTip = [5.5 + snapT * 3.2 + rx, 4.8, 20.5 + snapT * 1.6 + rz];
    cap3([-4.5 + rx, 3.5, 15 + rz], [0.5 + rx, 4.5, 18.5 + rz], 3.9, 3.2, skin);
    cap3([0.5 + rx, 4.5, 18.5 + rz], tTip, 3.1, 2.5, skin);
    ell(tTip[0] + 0.4, tTip[1] + 0.5, tTip[2] + 0.5, 1.6, 1.4, 1.3, nail);

    // 7. Bold crisp radiating yellow & orange snap-beat rays cleanly separated from fingertips!
    if (b >= 6 && b <= 15) {
      const u = (b - 6) / 9;
      const cx = 10.5, cy = 1.5, cz = 25.5;
      const dirs = [
        [0.08, -0.08, 0.99], [0.72, -0.70, 0.65], [0.92, -0.58, -0.05],
        [-0.72, 0.65, 0.65], [0.68, -0.45, -0.72]
      ];
      for (let i = 0; i < dirs.length; i++) {
        const d = dirs[i], dl = Math.hypot(d[0], d[1], d[2]) || 1;
        const ux = d[0] / dl, uy = d[1] / dl, uz = d[2] / dl;
        const r0 = 7.5 + u * 4.5;
        const r1 = r0 + (1 - u * 0.45) * (i % 2 === 0 ? 5.8 : 4.2);
        seg3([cx + ux * r0, cy + uy * r0, cz + uz * r0], [cx + ux * r1, cy + uy * r1, cz + uz * r1], 0.95, 0.45, i % 2 === 0 ? yell : oran);
      }
      if (b >= 6 && b <= 9) {
        const p = scr(cx, cy, cz);
        sparks.push([p[0], p[1], [3, 4, 3, 2][b - 6], oran[2]]);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [sx, sy, r, rc] of sparks) {
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? oRim : k === r - 1 ? rc : yHi;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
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
return snapping_finger_beat_iso;
},
function(){
const warm_water_bottle_knit_iso = (() => {
  // ニットカバー付きの赤い湯たんぽ 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 12, 34], L = [255, 240, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#fff2ed"), MISTL = hx("#e39c90");
  const red = ramp("#cf2e36", 0.55), redDark = ramp("#961c28", 0.52), redHi = ramp("#f06056", 0.28);
  const cream = ramp("#eee0ca", 0.36), stopper = ramp("#dce4f0", 0.38);

  // Align local +X along screen-right (1,-1,0)/sqrt2 and +Y toward camera-bottom (1,1,0)/sqrt2, with slight upright back-lean!
  const tilt = 0.28, ct = Math.cos(tilt), st = Math.sin(tilt), SQ = 0.70710678;
  function tx(lx, ly, lz) {
    const y1 = ly * ct - lz * st, z1 = ly * st + lz * ct;
    return [(lx + y1) * SQ, (-lx + y1) * SQ, z1];
  }
  function tn(nx, ny, nz) {
    const y1 = ny * ct - nz * st, z1 = ny * st + nz * ct;
    return [(nx + y1) * SQ, (-nx + y1) * SQ, z1];
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.55 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }

  function putPt(x, y, z, id, c, ln, isHard) {
    const sx = Math.round(OX + (x - y)), sy = Math.round(OY + (x + y) * 0.5 - z);
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx, d = x + y + z;
    if (d > dep[i]) { dep[i] = d; col[i] = c; lin[i] = ln; oid[i] = id; hard[i] = isHard ? 1 : 0; }
  }

  function renderCyl(z0, z1, r0, r1, mat, id, ribFreq) {
    for (let z = z0; z <= z1; z += 0.5) {
      const u = (z - z0) / (z1 - z0 || 1), rad = r0 + (r1 - r0) * u;
      for (let ang = -0.35; ang <= Math.PI + 0.35; ang += 0.08) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const p = tx(ca * rad, sa * rad, z), n = tn(ca, sa, 0);
        const rib = ribFreq ? (Math.sin(ang * ribFreq) > 0.35 ? 0.12 : -0.18) : 0;
        putPt(p[0], p[1], p[2], id, mat[shade((n[0] * LX + n[1] * LY + n[2] * LZ) / LL + rib)], mat[0], true);
      }
    }
    for (let r = 0; r <= r1; r += 0.55) {
      const step = r < 1 ? 1.5 : 0.14;
      for (let ang = 0; ang < Math.PI * 2; ang += step) {
        const p = tx(Math.cos(ang) * r, Math.sin(ang) * r, z1), n = tn(0, 0, 1);
        putPt(p[0], p[1], p[2], id, mat[shade((n[0] * LX + n[1] * LY + n[2] * LZ) / LL)], mat[0], true);
      }
    }
  }

  function render(t) {
    const a = (t / N) * Math.PI * 2, puff = Math.sin(a * 2) * 0.7;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // 1. Plump rounded pillow hot water bottle (smooth power curve eliminates crease gaps!)
    const RX = 18.8 + puff * 0.6, RY = 8.4 + puff * 0.3, RZ = 17.6 - puff * 0.25;
    for (let v = -Math.PI / 2; v <= Math.PI / 2; v += 0.030) {
      const cv = Math.cos(v), sv = Math.sin(v);
      const pv = Math.sign(sv) * Math.pow(Math.abs(sv), 0.88), cp = Math.pow(Math.abs(cv), 0.88);
      for (let u = -0.35; u <= Math.PI + 0.35; u += 0.030) {
        const cu = Math.cos(u), su = Math.sin(u);
        const lx = RX * cp * Math.sign(cu) * Math.pow(Math.abs(cu), 0.88);
        const ly = RY * cp * Math.sign(su) * Math.pow(Math.abs(su), 0.90);
        const lz = RZ * pv - 4.0;
        const p = tx(lx, ly, lz);
        const n = tn(cv * cu / RX, cv * su / RY, sv / RZ);
        const nl0 = (n[0] * LX + n[1] * LY + n[2] * LZ) / (LL * (Math.hypot(n[0], n[1], n[2]) || 1));
        let nl = nl0, rmp = red;
        if (lz < -18.2) {
          rmp = (Math.round(lx) & 1) === 0 ? redDark : red;
        } else if (Math.abs(lx) < 5.0 && ly > 0) {
          const twist = Math.sin(lz * 0.8 + Math.abs(lx) * 0.8);
          if (twist > 0.3) { nl += 0.22; rmp = redHi; }
          else if (twist < -0.5) { nl -= 0.22; rmp = redDark; }
        } else {
          const colMod = ((Math.round(lx * 1.05) % 4) + 4) % 4;
          if (colMod === 0) nl -= 0.14; else if (colMod === 2) nl += 0.12;
        }
        putPt(p[0], p[1], p[2], 1, rmp[shade(nl)], redDark[0], false);
      }
    }

    // 2. Tiny cream hanging tab under bottom hem
    for (let lx = -3.8; lx <= 3.8; lx += 0.7) {
      for (let lz = -23.8; lz <= -20.5; lz += 0.7) {
        const p = tx(lx, 0, lz);
        putPt(p[0], p[1], p[2], 2, cream[2], cream[0], true);
      }
    }

    // 3. Folded ribbed red turtleneck knit collar + cream drawstring bow!
    renderCyl(11.5, 18.8, 11.0, 9.8, red, 3, 12);
    renderCyl(12.6, 14.1, 11.3, 11.3, cream, 4, 0);
    for (const s of [-1, 1]) {
      for (let ang = 0; ang < Math.PI * 2; ang += 0.2) {
        const p = tx(s * 4.5 + Math.cos(ang) * 3.1, 11.4 + Math.sin(ang) * 0.9, 12.6 + Math.sin(ang) * 2.0);
        putPt(p[0], p[1], p[2], 5, ang > Math.PI ? cream[1] : cream[4], cream[0], true);
      }
      for (let u = 0; u <= 1; u += 0.1) {
        const p = tx(s * (0.8 + u * 3.4), 11.8 - u * 0.5, 12.2 - u * 6.5);
        putPt(p[0], p[1], p[2], 5, cream[3], cream[0], true);
        putPt(p[0] + 0.7, p[1], p[2], 5, cream[2], cream[0], true);
      }
    }
    const knot = tx(0, 11.8, 12.6);
    putPt(knot[0], knot[1], knot[2], 5, WHITE, cream[0], true);

    // 4. Flared cream rubber funnel mouth + crisp ivory-white ribbed screw stopper!
    renderCyl(18.5, 24.0, 7.0, 9.4, cream, 6, 0);
    renderCyl(23.6, 29.2, 4.8, 5.4, stopper, 7, 10);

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

    const mist = [];
    const puffs = [[-20, 11, 38, 2.2], [21, 13, 10, 2.2], [-16, 22, 20, 1.9], [17, 23, 32, 2.0]];
    for (const [bx, bz, delay, maxR] of puffs) {
      const u = ((t - delay + N) % N) / N;
      if (u > 0.72) continue;
      const k = u / 0.72, r = maxR * Math.sin(k * Math.PI);
      if (r < 0.7) continue;
      const sx = Math.round(OX + bx + Math.sin(k * Math.PI * 2 + delay) * 1.8), sy = Math.round(OY - bz - k * 8.0);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= r * r && sx + dx >= 3 && sy + dy >= 3 && sx + dx <= size - 4 && sy + dy <= size - 4) mist.push([sx + dx, sy + dy]);
      }
    }
    for (const [mx, my] of mist) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = mx + dx, y = my + dy;
      if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && !buf[y * size + x]) buf[y * size + x] = MISTL;
    }
    for (const [mx, my] of mist) buf[my * size + mx] = MIST;

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return warm_water_bottle_knit_iso;
}
]);
