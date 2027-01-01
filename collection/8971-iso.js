window.pixelBatch("8971-iso",[
function(){
const bg_winter_village_iso = (() => {
  // 雪降る冬の村　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 24, 52], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#171830"), SNOWC = hx("#ffffff"), SNOWS = hx("#c4dcff");

  const soil = ramp("#383954", 0.54);
  const snow = ramp("#edf6ff", 0.34);
  const snowWarm = ramp("#ffebb8", 0.26);
  const pathC = ramp("#8ca4c4", 0.46);
  const houseWall = ramp("#7d5c4e", 0.50);
  const roofSnow = ramp("#f5faff", 0.30);
  const wood = ramp("#4a3330", 0.54);
  const pine = ramp("#27594f", 0.50);
  const winGlow = flat("#ffd55c"), winCore = flat("#fff8bd");
  const skyTop = flat("#14224a"), skyMid = flat("#21386e"), skyLow = flat("#3b5c99");
  const frameC = ramp("#4b669e", 0.46);
  const moon = flat("#fff9d6");
  const lampIron = ramp("#2f334a", 0.52);

  let prims = [], dots = [], puffs = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function yPrism(y0, y1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      pl.push(ez, 0, -ex, ez * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl, c, r, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function cottage(cx, cy, w, d, h, peak) {
    const g0 = gid; gid = ++nid;
    box(cx, cy, h * 0.5, w, d, h * 0.5, houseWall, (x, y, z, nz) => {
      if (nz > 0.5) return roofSnow;
      // Glowing front-left panes (+y wall)
      if (y > cy + d - 0.3 && Math.abs(x - cx) < 2.2 && z > 2.2 && z < 5.6) {
        if (Math.abs(x - cx) < 0.35 || Math.abs(z - 3.9) < 0.35) return wood;
        return z > 4.2 ? winCore : winGlow;
      }
      // Glowing front-right pane (+x wall)
      if (x > cx + w - 0.3 && Math.abs(y - cy) < 1.8 && z > 2.6 && z < 5.6) {
        if (Math.abs(y - cy) < 0.3 || Math.abs(z - 4.1) < 0.3) return wood;
        return z > 4.2 ? winCore : winGlow;
      }
      return houseWall;
    });
    // Steep snowy gabled roof prism along y-axis
    const rw = w + 1.2;
    yPrism(cy - d - 1.0, cy + d + 1.0, [[cx - rw, h - 0.4], [cx, h + peak], [cx + rw, h - 0.4]], roofSnow, (x, y, z, nz) => {
      return z < h + 0.35 ? wood : roofSnow;
    });
    gid = g0;
  }

  function snowPine(x, y, s) {
    const g0 = gid; gid = ++nid;
    cyl(x, y, 0.2, 3.0 * s, 0.8 * s, 0.65 * s, wood);
    const tier = (px0, py0, pz0, zTip) => pz0 > zTip - 1.8 * s ? roofSnow : pine;
    cyl(x, y, 2.4 * s, 8.2 * s, 3.8 * s, 0.4 * s, pine, (a, b, c) => tier(a, b, c, 8.2 * s));
    cyl(x, y, 5.8 * s, 12.2 * s, 2.9 * s, 0.3 * s, pine, (a, b, c) => tier(a, b, c, 12.2 * s));
    gid = g0;
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;

    // 1. Snow-covered frozen earth base with curving path & warm pane glow patches
    box(0, 0, -2.2, H, H, 2.4, soil, (x, y, z, nz) => {
      if (nz > 0.5) {
        if (Math.hypot(x + 2.5, y - 5.2) < 4.4 || Math.hypot(x - 1.2, y - 9.0) < 3.6) return snowWarm;
        const pDist = Math.abs(x - 3.5 * Math.sin(y * 0.14) - 2.0);
        if (pDist < 2.2 && y > -2) return pathC;
        return snow;
      }
      return z > -0.6 ? snow : soil;
    });

    // 2. Deep midnight winter sky walls with full moon
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return frameC;
      if (isLeft && y > 15.2) return frameC;
      if (!isLeft && x > 15.2) return frameC;
      if (!isLeft && Math.hypot(x - 4.0, z - 21.5) < 4.2) return moon;
      return z > 19 ? skyTop : z > 10 ? skyMid : skyLow;
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.6, skyMid, skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.6, skyMid, skyPat(false));

    // 3. Two cozy snow-capped cottages with glowing amber panes
    strong = true;
    cottage(-6.5, -1.8, 5.2, 4.4, 7.6, 5.8);
    cottage(6.0, -7.8, 4.4, 3.8, 6.4, 4.8);
    strong = false;

    // Chimney + gentle puffing smoke wisps
    box(-9.2, -3.5, 13.0, 1.0, 1.0, 2.2, wood);
    const sm1 = (t % 24) / 24, sm2 = ((t + 12) % 24) / 24;
    for (const u of [sm1, sm2]) {
      const p = scr(-9.2 + Math.sin(u * Math.PI * 2) * 1.2, -3.5, 16.0 + u * 8.5);
      puffs.push([p[0], p[1], u < 0.65 ? 1 : 0]);
    }

    // 4. Snow-laden pine trees + warm street lantern
    snowPine(-10.5, 9.2, 1.05);
    snowPine(11.0, -0.5, 0.95);
    snowPine(10.5, 9.0, 0.85);
    box(0.8, 7.8, 4.0, 0.45, 0.45, 4.0, lampIron);
    box(0.8, 7.8, 8.6, 1.05, 1.05, 1.15, winGlow);

    // 5. Gently falling snowflakes across 3D space
    for (let i = 0; i < 18; i++) {
      const u = ((t + i * 3) % N) / N;
      const sx0 = -13 + ((i * 17) % 27) + Math.sin(u * Math.PI * 2 + i) * 2.2;
      const sy0 = -11 + ((i * 11) % 25) + Math.cos(u * Math.PI * 2 + i) * 1.4;
      const sz0 = 26.5 - u * 25.0;
      const p = scr(sx0, sy0, sz0);
      dots.push([p[0], p[1], p[2] + 10, i % 3 === 0 ? SNOWS : SNOWC]);
      if (i % 5 === 0) {
        dots.push([p[0] + 1, p[1], p[2] + 10, SNOWC]);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; puffs = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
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
    for (const m of puffs) {
      const x = m[0], y = m[1], r = m[2];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (x + i >= 2 && y + j >= 2 && x + i < size - 2 && y + j < size - 2) buf[(y + j) * size + (x + i)] = SNOWS;
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[y * size + x] || dep[y * size + x] <= d[2])) buf[y * size + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_winter_village_iso;
},
function(){
const bg_autumn_forest_iso = (() => {
  // 紅葉の森　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 42], L = [255, 240, 198];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const soil = ramp("#6b402c", 0.52);
  const pathC = ramp("#c2936b", 0.40);
  const leafRed = ramp("#d93c36", 0.46);
  const leafOrg = ramp("#f07c29", 0.44);
  const leafGold = ramp("#f5c238", 0.38);
  const leafBrown = ramp("#94482a", 0.50);
  const bark = ramp("#523226", 0.54);
  const skyTop = flat("#5995d1"), skyMid = flat("#e8a87c"), skyLow = flat("#ffdc9e");
  const distTrunk = flat("#804f3d");
  const frameC = ramp("#9e6b4f", 0.46);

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
  function chain(pts, r0, r1, mat) {
    const g = gid, s = strong; gid = ++nid; strong = true;
    const n = 4;
    for (let j = 0; j <= n; j++) {
      const k = j / n, a = pts[0], b = pts[1], r = r0 + (r1 - r0) * k;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
    }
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  function autumnTree(x, y, h, mainMat, hiMat, sway) {
    chain([[x, y, 0.2], [x + sway * 0.2, y, h]], 1.4, 0.95, bark);
    const g0 = gid; gid = ++nid;
    ell(x + sway, y, h + 3.6, 5.4, 5.2, 4.2, mainMat, (px0, py0, pz0) => pz0 > h + 5.0 ? hiMat : mainMat);
    ell(x - 2.4 + sway, y + 2.0, h + 2.6, 3.6, 3.4, 2.8, hiMat);
    ell(x + 2.6 + sway, y - 1.8, h + 2.2, 3.4, 3.2, 2.6, mainMat);
    gid = g0;
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.5;

    // 1. Fallen-leaf carpeted forest ground with curving dirt path
    box(0, 0, -2.5, H, H, 2.7, soil, (x, y, z, nz) => {
      if (nz > 0.5) {
        const pathD = Math.abs(x - y + Math.sin((x + y) * 0.15) * 2.4);
        const hVal = Math.abs(Math.sin(x * 2.7 + y * 4.3) * 19.3) % 1;
        if (pathD < 4.0) {
          if (hVal < 0.08) return leafOrg;
          if (hVal > 0.93) return leafRed;
          return pathC;
        }
        if (hVal < 0.30) return leafRed;
        if (hVal < 0.58) return leafOrg;
        if (hVal < 0.80) return leafGold;
        return leafBrown;
      }
      return z > -0.7 ? leafBrown : soil;
    });

    // 2. Warm autumn sky backdrop walls with distant woodland silhouettes
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return frameC;
      if (isLeft && y > 15.2) return frameC;
      if (!isLeft && x > 15.2) return frameC;
      const u = isLeft ? y : x;
      if (z < 6.0 && Math.abs((u + 16) % 7.5 - 3.7) < 0.9) return distTrunk;
      return z > 18 ? skyTop : z > 9 ? skyMid : skyLow;
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.6, skyMid, skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.6, skyMid, skyPat(false));

    // 3. Richly varied crimson, golden & orange 3D autumn trees
    autumnTree(-9.0, -8.8, 12.6, leafRed, leafOrg, sway * 0.8);
    autumnTree(-9.0, 3.8, 11.4, leafGold, leafOrg, sway);
    autumnTree(3.8, -9.0, 11.2, leafOrg, leafGold, sway);
    autumnTree(-2.2, 9.6, 9.8, leafRed, leafOrg, sway * 0.9);
    autumnTree(9.4, -2.2, 9.6, leafGold, leafOrg, sway * 0.9);

    // 4. Fluttering red, orange & gold autumn leaves drifting down
    const lc = [hx("#e83d35"), hx("#ff882b"), hx("#ffd447")];
    for (let i = 0; i < 16; i++) {
      const u = ((t + i * 3) % N) / N;
      const sx0 = -12 + ((i * 19) % 25) + Math.sin(u * Math.PI * 2 + i * 1.1) * 3.8;
      const sy0 = -10 + ((i * 13) % 23) + Math.cos(u * Math.PI * 2 + i * 1.5) * 2.5;
      const sz0 = 26.0 - u * 24.5;
      const p = scr(sx0, sy0, sz0);
      dots.push([p[0], p[1], p[2] + 10, lc[i % 3]]);
      if (i % 3 === 0) dots.push([p[0] + 1, p[1], p[2] + 10, lc[(i + 1) % 3]]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7.5)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[y * size + x] || dep[y * size + x] <= d[2])) buf[y * size + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_autumn_forest_iso;
},
function(){
const furn_wooden_desk_iso = (() => {
  // 木の学習机　12fps・48コマ（2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 34], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffef2");

  const oakTop = ramp("#d9a266", 0.44);
  const oakGrain = ramp("#bf844b", 0.46);
  const oakSide = ramp("#be834a", 0.48);
  const oakDk = ramp("#945f35", 0.52);
  const drawerFront = ramp("#e0ac70", 0.40);
  const insideDk = ramp("#5c3a28", 0.56);
  const brass = ramp("#f0c44d", 0.42);
  const sheen = flat("#ffeac2");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pull = Math.max(0, Math.sin(ph)) * 3.8; // Top drawer smoothly opens & shuts
    const sh = ((t % 36) / 36) * 58 - 29;

    const woodPat = (base, grain) => (x, y, z, nz) => {
      if (nz > 0.5) {
        const d = x + y * 0.6 - sh;
        if (d > -1.8 && d < 1.6) return sheen;
        return Math.abs(Math.sin(y * 1.4 + Math.sin(x * 0.25) * 1.2)) > 0.72 ? grain : base;
      }
      return Math.abs(Math.sin(z * 1.3 + x * 0.15)) > 0.78 ? grain : base;
    };

    // 1. Thick beveled oak desk tabletop (z = 26.5..29.5)
    box(0, 0, 28.0, 21.0, 11.2, 1.5, oakTop, woodPat(oakTop, oakGrain));

    // 2. Left side leg panel & back modesty board
    box(-18.2, 0, 13.2, 1.5, 9.6, 13.2, oakSide, woodPat(oakSide, oakDk));
    box(-6.0, -8.5, 17.5, 11.0, 1.1, 8.8, oakDk);

    // 3. Center shallow apron drawer under knee space
    box(-6.2, 0.2, 23.8, 10.6, 9.2, 2.7, oakSide);
    strong = true;
    box(-6.2, 9.6, 23.8, 10.2, 0.6, 2.4, drawerFront);
    ell(-6.2, 10.6, 23.8, 1.3, 1.0, 1.1, brass);
    strong = false;

    // 4. Right 3-drawer pedestal cabinet body
    box(11.6, 0, 13.2, 7.6, 9.6, 13.2, oakSide, (x, y, z) => {
      return Math.abs(Math.sin(z * 1.2)) > 0.8 ? oakDk : oakSide;
    });
    // Dark recessed interior top cavity visible when top drawer slides out
    if (pull > 0.4) {
      box(11.6, 8.8, 22.8, 6.4, 0.8, 2.6, insideDk);
    }

    // Bottom & middle closed drawers
    strong = true;
    for (const cz of [5.8, 14.2]) {
      box(11.6, 10.0, cz, 6.7, 0.65, 3.6, drawerFront);
      ell(11.6, 11.1, cz, 1.25, 0.9, 1.1, brass);
    }
    // Top animated drawer (glides out!)
    const g0 = gid; gid = ++nid;
    box(11.6, 10.0 + pull, 22.8, 6.7, 0.65, 3.5, drawerFront);
    if (pull > 0.3) {
      box(11.6, 8.2 + pull * 0.5, 22.2, 6.2, pull * 0.5 + 1.5, 2.6, oakDk, (x, y, z, nz) => nz > 0.5 && Math.abs(x - 11.6) < 5.0 && y < 9.5 + pull ? insideDk : oakDk);
    }
    ell(11.6, 11.1 + pull, 22.8, 1.3, 0.95, 1.15, brass);
    gid = g0;
    strong = false;

    // Twinkle on brass knob of top drawer
    if (t >= 10 && t < 18) {
      const s = scr(11.6, 11.8 + pull, 23.4);
      sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t - 10]]);
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = q[0], y = q[1], r = q[2];
      if (!r) continue;
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        put(x - k, y, WHITE); put(x + k, y, WHITE); put(x, y - k, WHITE); put(x, y + k, WHITE);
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
return furn_wooden_desk_iso;
},
function(){
const furn_office_chair_iso = (() => {
  // オフィスチェア　12fps・48コマ（2:1アイソメトリック立体・回転揺れ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [18, 18, 30], L = [232, 238, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#171424");

  const frame = ramp("#3c4052", 0.54);
  const seat = ramp("#4a5064", 0.48);
  const mesh = ramp("#5c637a", 0.44);
  const meshHi = ramp("#8b94b0", 0.34);
  const chrome = ramp("#c2cad6", 0.44);
  const wheel = ramp("#292a38", 0.52);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], curM = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function add(k, o) { o.k = k; o.M = curM; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function chain(pts, r0, r1, mat) {
    const g = gid; gid = ++nid;
    const n = 5;
    for (let j = 0; j <= n; j++) {
      const k = j / n, a = pts[0], b = pts[1], r = r0 + (r1 - r0) * k;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
    }
    gid = g;
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      ox = M[0] * X0 + M[3] * Y0; oy = M[1] * X0 + M[4] * Y0; oz = M[2] * X0 + M[5] * Y0;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const yaw = Math.sin(ph) * 0.26;
    const sh = Math.sin(ph) * 9.0;

    // 1. Stationary 5-spoke star caster base & chrome gas lift piston
    curM = null;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const ex = Math.cos(a) * 14.5, ey = Math.sin(a) * 14.5;
      chain([[0, 0, 5.2], [ex, ey, 3.0]], 1.8, 1.3, frame);
      ell(ex, ey, 1.4, 2.2, 1.7, 2.0, wheel);
    }
    cyl(0, 0, 3.5, 16.0, 2.2, 2.0, chrome);

    // 2. Smoothly swiveling upper seat, armrests & ergonomic mesh backrest
    curM = Rz(yaw);
    // Seat frame pan + plush cushion
    box(0, 0.5, 16.6, 11.2, 10.5, 2.0, frame);
    ell(0, 0.8, 19.2, 11.4, 10.6, 2.6, seat);

    // Curved armrests flanking the seat
    strong = true;
    for (const side of [-1, 1]) {
      box(side * 12.6, 0.0, 22.8, 1.1, 1.6, 5.6, frame);
      box(side * 12.6, 1.2, 28.0, 2.0, 7.6, 1.15, seat);
    }
    strong = false;

    // Curved lumbar spine post connecting seat rear to backrest
    chain([[0, -8.8, 17.5], [0, -11.4, 30.0]], 2.1, 1.7, frame);

    // Tall breathable mesh backrest with outer frame & moving sheen
    const meshPat = (x, y, z) => {
      if (Math.abs(x) > 8.6 || z < 26.2 || z > 44.8) return frame;
      if (Math.abs(z - 34.0) < 1.15 && Math.abs(x) < 8.2) return frame; // Lumbar bar
      const sheenBand = x + (z - 35) * 0.45 - sh;
      if (Math.abs(sheenBand) < 1.9) return meshHi;
      return ((Math.floor(x) + Math.floor(z)) & 1) ? mesh : seat;
    };
    box(0, -10.4, 35.6, 10.6, 1.3, 10.8, frame, meshPat);
    // Rounded headrest arch
    ell(0, -10.4, 46.2, 9.8, 1.4, 2.4, frame);
    curM = null;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false; curM = null;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return furn_office_chair_iso;
},
function(){
const furn_folding_table_iso = (() => {
  // 折りたたみテーブル　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 24, 38], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf5");

  const oakTop = ramp("#e0ac70", 0.42);
  const oakGrain = ramp("#c2894f", 0.46);
  const oakRim = ramp("#a36b3c", 0.50);
  const metal = ramp("#eef2f7", 0.38);
  const foot = ramp("#414154", 0.52);
  const sheen = flat("#fff0cc");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPrism(z0, z1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl, c, r, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    const g = gid, s = strong; gid = ++nid; strong = true;
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(2, Math.ceil(tot / 1.1));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
      const r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
    }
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const sh = ((t % 48) / 48) * 68 - 34;
    const bounce = Math.sin((t / N) * Math.PI * 2) * 0.45;

    // 1. Rounded-rectangle / stadium wooden folding tabletop (CCW polygon)
    const pts = [];
    const rx = 20.5, ry = 12.2, cr = 5.5;
    for (const [cx, cy, a0, a1] of [
      [rx - cr, ry - cr, 0, Math.PI * 0.5],
      [-(rx - cr), ry - cr, Math.PI * 0.5, Math.PI],
      [-(rx - cr), -(ry - cr), Math.PI, Math.PI * 1.5],
      [rx - cr, -(ry - cr), Math.PI * 1.5, Math.PI * 2]
    ]) {
      for (let i = 0; i < 4; i++) {
        const a = a0 + (a1 - a0) * (i / 4);
        pts.push([cx + Math.cos(a) * cr, cy + Math.sin(a) * cr]);
      }
    }

    // Dark recessed underside apron skirt
    polyPrism(15.2 + bounce * 0.3, 17.6 + bounce * 0.3, pts.map(p => [p[0] * 0.9, p[1] * 0.9]), oakRim);
    // Bright wood-grain tabletop with traveling glossy sheen
    polyPrism(17.4 + bounce * 0.3, 21.0 + bounce * 0.3, pts, oakTop, (x, y, z, nz) => {
      if (nz > 0.5) {
        const d = x + y * 0.5 - sh;
        if (d > -2.4 && d < 2.0) return sheen;
        if (Math.abs(y) > ry - 1.1 || Math.abs(x) > rx - 1.1) return oakTop;
        return Math.abs(Math.sin(y * 1.35 + Math.sin(x * 0.25) * 1.1)) > 0.72 ? oakGrain : oakTop;
      }
      return oakRim;
    });

    // 2. Splayed white-enameled steel folding legs + cross braces + rubber feet caps
    for (const sx of [-1, 1]) {
      const tx = sx * 12.2, bx = sx * 16.5;
      chain([[tx, -8.2, 16.0], [bx, -9.8, 1.4]], 1.15, 1.0, metal);
      chain([[tx, 8.2, 16.0], [bx, 9.8, 1.4]], 1.15, 1.0, metal);
      // U-brace bar linking pair of legs
      chain([[tx + sx * 2.2, -8.8, 8.5], [tx + sx * 2.2, 8.8, 8.5]], 0.8, 0.8, metal);
      // Dark rubber feet touching floor
      ell(bx, -9.8, 0.9, 1.3, 1.3, 1.1, foot);
      ell(bx, 9.8, 0.9, 1.3, 1.3, 1.1, foot);
    }

    // Sparkle glint riding the traveling wood sheen
    if (t >= 12 && t < 24) {
      const u = (t - 12) / 12;
      const p = scr(-10 + u * 20, -2 + u * 4, 22.0 + bounce * 0.3);
      sparks.push([p[0], p[1], [0, 1, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0][t - 12]]);
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = q[0], y = q[1], r = q[2];
      if (!r) continue;
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        put(x - k, y, WHITE); put(x + k, y, WHITE); put(x, y - k, WHITE); put(x, y + k, WHITE);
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
return furn_folding_table_iso;
},
function(){
const furn_green_sofa_iso = (() => {
  // 緑のソファ　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 24, 42], L = [242, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#1c1726");

  const fabric = ramp("#2e7d52", 0.50);
  const fabricHi = ramp("#48a36c", 0.42);
  const fabricDk = ramp("#1d543a", 0.56);
  const wood = ramp("#593728", 0.54);
  const cushion = ramp("#ffd042", 0.40);
  const cushionBtn = ramp("#cc8d22", 0.48);

  let prims = [], nid = 0, gid = 0, strong = false;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(ph)) * 1.45;
    const sq = 1.0 - Math.sin(ph * 2) * 0.08;

    // 1. Four sturdy dark wooden corner legs
    for (const sx of [-17.5, 17.5]) {
      for (const sy of [-8.2, 8.2]) {
        box(sx, sy, 1.5, 1.8, 1.8, 1.6, wood);
      }
    }

    // 2. Upholstered sofa base apron
    box(0, 0, 6.2, 19.8, 10.6, 3.2, fabricDk);

    // 3. Plush rounded armrests on left & right
    for (const sx of [-18.2, 18.2]) {
      box(sx, 0.5, 12.2, 3.1, 10.2, 6.2, fabric);
      ell(sx, 0.5, 18.0, 3.4, 10.2, 2.8, fabricHi);
    }

    // 4. Two plush separated green seat cushions (smooth rich upholstery)
    strong = true;
    const cushionPat = (x, y, z, nz) => {
      if (nz > 0.72) return fabricHi;
      if (z < 9.8) return fabricDk;
      return fabric;
    };
    ell(-7.6, 2.2, 11.4, 7.6, 8.6, 3.0, fabric, cushionPat);
    ell(7.6, 2.2, 11.4, 7.6, 8.6, 3.0, fabric, cushionPat);

    // 5. Tall tufted plush backrest frame & two backrest cushions
    box(0, -8.2, 18.8, 18.5, 2.8, 9.8, fabricDk);
    const tuftPat = (cx) => (x, y, z, nz) => {
      if (Math.hypot(x - cx, z - 20.8) < 1.25 && y > -2.5) return fabricDk;
      if (z > 26.2 || nz > 0.72) return fabricHi;
      return fabric;
    };
    ell(-7.6, -5.2, 20.6, 7.8, 3.8, 8.8, fabric, tuftPat(-7.6));
    ell(7.6, -5.2, 20.6, 7.8, 3.8, 8.8, fabric, tuftPat(7.6));

    // 6. Cozy bouncing round golden-yellow throw cushion!
    ell(-9.2, 1.8, 17.8 + bounce, 5.2 / sq, 3.2, 5.0 * sq, cushion, (x, y, z) => {
      if (Math.hypot(x + 9.2, z - (17.8 + bounce)) < 1.15 && y > 3.0) return cushionBtn;
      return cushion;
    });
    strong = false;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return furn_green_sofa_iso;
},
function(){
const furn_single_bed_iso = (() => {
  // シングルベッド　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 50;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [38, 22, 46], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  const wood = ramp("#d9a266", 0.46);
  const woodDk = ramp("#b07640", 0.52);
  const sheet = ramp("#f7f9fc", 0.30);
  const quilt = ramp("#6abcf2", 0.44);
  const quiltHi = ramp("#a1dcff", 0.32);
  const quiltDk = ramp("#3b89cc", 0.50);

  let prims = [], nid = 0, gid = 0, strong = false;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    const ph = (t / N) * Math.PI * 2;
    const puff = Math.sin(ph) * 0.95;

    // 1. Wooden corner legs & bed rails
    for (const sx of [-19.2, 19.2]) {
      for (const sy of [-10.8, 10.8]) {
        box(sx, sy, 4.0, 1.5, 1.5, 4.2, woodDk);
      }
    }
    box(0, 0, 7.2, 19.5, 11.2, 2.2, wood, (x, y, z) => Math.abs(Math.sin(z * 1.4)) > 0.8 ? woodDk : wood);

    // 2. Tall slatted wooden headboard (back-left) & lower footboard (front-right)
    const slatPat = (x, y, z) => {
      if (z > 22.8 || Math.abs(y) > 9.6) return wood;
      return Math.abs(y % 4.0) < 0.8 ? woodDk : wood;
    };
    box(-19.2, 0, 15.6, 1.35, 11.6, 10.2, wood, slatPat);
    box(-19.2, 0, 26.2, 1.65, 12.1, 1.2, woodDk);
    box(19.2, 0, 10.8, 1.25, 11.6, 5.2, wood);
    box(19.2, 0, 16.0, 1.55, 12.0, 1.0, woodDk);

    // 3. Crisp white mattress sheet
    strong = true;
    box(-1.0, 0, 11.4, 17.6, 10.2, 2.5, sheet);

    // 4. Fluffy gently breathing sky-blue duvet blanket + folded white cuff!
    const qPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        const w = Math.sin(x * 0.35 - ph * 2.0 + y * 0.2);
        if (Math.abs((x + 2) % 6.0) < 0.55) return quiltDk;
        return w > 0.45 ? quiltHi : quilt;
      }
      return z < 11.0 ? quiltDk : quilt;
    };
    box(4.8, 0, 12.8 + puff * 0.35, 12.2, 10.9, 2.6 + puff * 0.35, quilt, qPat);
    ell(4.8, 0, 15.0 + puff * 0.65, 12.4, 10.6, 2.2, quiltHi, qPat);
    // Crisp folded white cuff band at top of duvet
    box(-7.2, 0, 14.0 + puff * 0.3, 2.1, 10.8, 2.2, sheet);

    // 5. Puffy white pillow resting against headboard
    ell(-13.8, 0, 16.0, 3.8, 7.6, 2.6, sheet);
    strong = false;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return furn_single_bed_iso;
},
function(){
const furn_dining_table_iso = (() => {
  // ダイニングテーブル　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 22, 34], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  const oakTop = ramp("#c9864e", 0.44);
  const oakGrain = ramp("#a36739", 0.48);
  const oakDk = ramp("#7d4d2c", 0.54);
  const vase = ramp("#8fcce8", 0.42);
  const stem = ramp("#4ba346", 0.46);
  const petal = ramp("#ffda47", 0.36);
  const core = ramp("#7a4326", 0.50);

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function chain(pts, r0, r1, mat) {
    const g = gid; gid = ++nid;
    const n = 5;
    for (let j = 0; j <= n; j++) {
      const k = j / n, a = pts[0], b = pts[1], r = r0 + (r1 - r0) * k;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
    }
    gid = g;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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
    const ph = (t / N) * Math.PI * 2;
    const swayX = Math.sin(ph) * 1.45;
    const swayY = Math.cos(ph * 2) * 0.45;

    // 1. Four sturdy slightly tapered square wooden legs
    for (const sx of [-12.2, 12.2]) {
      for (const sy of [-12.2, 12.2]) {
        box(sx, sy, 9.2, 1.85, 1.85, 9.2, oakDk);
      }
    }

    // 2. Recessed underside apron frame
    box(0, 0, 17.6, 13.4, 13.4, 1.8, oakDk);

    // 3. Thick warm wooden square dining tabletop
    box(0, 0, 20.6, 16.0, 16.0, 1.65, oakTop, (x, y, z, nz) => {
      if (nz > 0.5) {
        const plank = Math.abs((y + 16) % 6.4) < 0.45;
        if (plank) return oakGrain;
        return Math.abs(Math.sin(y * 1.2 + Math.sin(x * 0.25))) > 0.72 ? oakGrain : oakTop;
      }
      return oakGrain;
    });

    // 4. Centerpiece: glazed sky-blue ceramic vase
    strong = true;
    ell(0, 0, 25.0, 3.3, 3.3, 3.2, vase);
    cyl(0, 0, 26.8, 30.2, 1.7, 2.25, vase);

    // 5. Swaying stem, two green leaves & cheerful yellow blossom!
    chain([[0, 0, 29.8], [swayX, swayY, 37.8]], 0.75, 0.55, stem);
    ell(swayX * 0.45 - 2.3, swayY, 33.4, 2.2, 1.1, 0.85, stem);
    ell(swayX * 0.45 + 2.3, swayY, 33.8, 2.2, 1.1, 0.85, stem);

    const fx = swayX, fy = swayY, fz = 38.6;
    const g0 = gid; gid = ++nid;
    // Six cheerful yellow daisy petals arranged in a viewer-facing plane (tangent (1,1,0) & (0,0,1))
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.sin(ph) * 0.14;
      const u = Math.cos(a) * 2.7;
      const v = Math.sin(a) * 2.7;
      ell(fx + u * 0.72, fy - u * 0.72, fz + v, 1.55, 1.55, 1.55, petal);
    }
    ell(fx + 0.85, fy + 0.85, fz, 1.75, 1.75, 1.75, core);
    gid = g0;
    strong = false;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return furn_dining_table_iso;
},
function(){
const furn_side_chest_iso = (() => {
  // サイドチェスト　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 22, 34], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffef2");

  const oak = ramp("#cf9159", 0.46);
  const oakGrain = ramp("#b07440", 0.50);
  const oakDk = ramp("#82522d", 0.54);
  const drawer = ramp("#de9f64", 0.42);
  const brass = ramp("#f0c248", 0.42);
  const clockW = ramp("#f2f6fc", 0.34);
  const clockFace = flat("#fffdf5");
  const clockRim = ramp("#95a2b8", 0.46);
  const handC = flat("#251728");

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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    const ph = (t / N) * Math.PI * 2;
    const ring = t < 16 ? Math.sin(t * 2.1) * 0.8 : 0;
    const sh = ((t % 48) / 48) * 38 - 19;

    // 1. Chunky short corner wooden legs
    for (const sx of [-11.4, 11.4]) {
      for (const sy of [-8.8, 8.8]) {
        box(sx, sy, 2.0, 1.8, 1.8, 2.0, oakDk);
      }
    }

    // 2. Warm oak chest body & overhanging beveled top plate
    box(0, 0, 16.0, 13.4, 10.6, 12.2, oak, (x, y, z) => {
      if (Math.abs(Math.sin(z * 1.1 + x * 0.1)) > 0.78) return oakGrain;
      return oak;
    });
    box(0, 0, 29.4, 14.8, 11.8, 1.45, oak, (x, y, z, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x + y * 0.5 - sh) < 1.8) return clockW;
        return Math.abs(Math.sin(y * 1.3)) > 0.75 ? oakGrain : oak;
      }
      return oakGrain;
    });

    // 3. Three stacked framed drawers with round brass knobs
    strong = true;
    for (const cz of [8.6, 16.0, 23.4]) {
      box(0, 10.9, cz, 11.4, 0.75, 2.9, drawer, (x, y, z) => {
        if (Math.abs(x) > 10.2 || Math.abs(z - cz) > 2.2) return oakGrain;
        return drawer;
      });
      ell(0, 12.0, cz, 1.35, 1.0, 1.25, brass);
    }

    // 4. Cute white twin-bell alarm clock sitting on top!
    const cx = ring * 0.65, cy = 0.0, cz = 36.2 + Math.abs(ring) * 0.45;
    // Tiny brass clock feet
    ell(cx - 2.6, cy, 31.3, 0.9, 0.9, 1.0, brass);
    ell(cx + 2.6, cy, 31.3, 0.9, 0.9, 1.0, brass);
    // Twin side bells & top hammer
    ell(cx - 3.6, cy, cz + 4.8 + ring * 0.4, 2.2, 1.9, 1.65, clockRim);
    ell(cx + 3.6, cy, cz + 4.8 - ring * 0.4, 2.2, 1.9, 1.65, clockRim);
    box(cx, cy, cz + 5.9, 0.55, 0.55, 1.4, clockRim);
    // Crisp flat-faced white round alarm clock body facing front-left (+y)
    ell(cx, cy, cz, 4.9, 2.3, 4.9, clockW, (x, y, z) => {
      if (y > 0.35) {
        const d = Math.hypot(x - cx, z - cz);
        if (d < 3.45) return clockFace;
        return clockRim;
      }
      return clockW;
    });
    strong = false;

    // Crisp clock hands ticking smoothly on dial face
    const s = scr(cx, cy + 2.4, cz);
    dots.push([s[0], s[1], s[2] + 10, handC[0]]);
    dots.push([s[0], s[1] - 1, s[2] + 10, handC[0]]);
    dots.push([s[0], s[1] - 2, s[2] + 10, handC[0]]);
    const hrOff = (t % 24) < 12 ? [1, 0] : [1, -1];
    dots.push([s[0] + hrOff[0], s[1] + hrOff[1], s[2] + 10, handC[0]]);
    // Subtle dark outer tick dots on the dial
    dots.push([s[0] - 2, s[1], s[2] + 10, clockRim[0]]);
    dots.push([s[0] + 2, s[1], s[2] + 10, clockRim[0]]);
    dots.push([s[0], s[1] + 2, s[2] + 10, clockRim[0]]);
    // Ringing jiggle accent lines when clock rings
    if (t < 16 && (t % 4) < 2) {
      const a = scr(cx - 6.8, cy, cz + 5.8);
      const b = scr(cx + 6.8, cy, cz + 5.8);
      dots.push([a[0], a[1], a[2] + 10, WHITE]);
      dots.push([b[0], b[1], b[2] + 10, WHITE]);
    }
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[y * size + x] || dep[y * size + x] <= d[2])) buf[y * size + x] = d[3];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_side_chest_iso;
},
function(){
const furn_wooden_wardrobe_iso = (() => {
  // 木のクローゼット　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 18, 30], L = [255, 240, 210];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf2");

  const wood = ramp("#965c36", 0.48);
  const woodHi = ramp("#b57647", 0.42);
  const woodDk = ramp("#663b24", 0.54);
  const sheen = ramp("#d99e68", 0.34);
  const brass = ramp("#f5c84c", 0.40);
  const sparkC = flat("#fff4a3");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const sh = ((t % 48) / 48) * 52 - 26;

    // 1. Plinth base & chunky stubby wooden corner feet
    for (const sx of [-11.5, 11.5]) {
      for (const sy of [-7.5, 7.5]) {
        box(sx, sy, 1.5, 2.0, 1.8, 1.6, woodDk);
      }
    }
    box(0, 0, 4.0, 14.2, 9.8, 1.35, woodDk);

    // 2. Tall chestnut wooden wardrobe cabinet body
    box(0, 0, 22.0, 13.6, 9.2, 16.8, wood, (x, y, z) => {
      if (Math.abs(Math.sin(x * 0.9 + Math.sin(z * 0.15))) > 0.82) return woodDk;
      return wood;
    });

    // 3. Stepped overhanging crown cornice molding at the top
    box(0, 0, 39.6, 14.6, 10.1, 1.15, woodHi);
    box(0, 0, 41.4, 15.2, 10.7, 0.95, woodDk);

    // 4. Double paneled cabinet doors facing front-left (+y)
    strong = true;
    const doorPat = (x, y, z) => {
      const shBand = (x + z * 0.45) - sh;
      if (Math.abs(x) < 0.45) return woodDk; // Center seam
      const ax = Math.abs(x);
      // Recessed bevel inner frame
      const inFrame = (ax > 2.2 && ax < 10.6 && z > 8.6 && z < 35.6);
      const border = (ax > 2.0 && ax < 10.8 && z > 8.2 && z < 36.0) && !inFrame;
      if (border) return woodDk;
      if (shBand > -2.0 && shBand < 1.8) return sheen;
      if (inFrame) {
        return Math.abs(Math.sin(x * 1.4)) > 0.78 ? wood : woodHi;
      }
      return wood;
    };
    box(-6.4, 9.6, 22.2, 6.2, 0.75, 15.6, woodHi, doorPat);
    box(6.4, 9.6, 22.2, 6.2, 0.75, 15.6, woodHi, doorPat);

    // Two gleaming round brass door knobs side by side
    ell(-2.4, 10.8, 21.8, 1.35, 1.05, 1.3, brass);
    ell(2.4, 10.8, 21.8, 1.35, 1.05, 1.3, brass);
    strong = false;

    // Alternating sparkle glints on the brass handles
    const tw1 = t % 24;
    if (tw1 < 7) {
      const s = scr(-2.4, 11.4, 22.6);
      sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0][tw1]]);
    }
    const tw2 = (t + 12) % 24;
    if (tw2 < 7) {
      const s = scr(2.4, 11.4, 22.6);
      sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0][tw2]]);
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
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
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = q[0], y = q[1], r = q[2];
      if (!r) continue;
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? sparkC[0] : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return furn_wooden_wardrobe_iso;
}
]);
