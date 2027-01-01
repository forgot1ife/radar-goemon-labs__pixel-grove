window.pixelBatch("8961-iso",[
function(){
const terr_coral_reef_lagoon_iso = (() => {
  // サンゴ礁の浅瀬　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 54], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf5");

  const sand = ramp("#ecd29b", 0.42);
  const sandDk = ramp("#b88d59", 0.48);
  const rock = ramp("#6b4c42", 0.52);
  const bed = ramp("#f4e2ba", 0.34);
  const seaShallow = ramp("#4ce0cf", 0.44);
  const seaMid = ramp("#1ca9b8", 0.48);
  const seaDeep = ramp("#116e96", 0.52);
  const caustic = flat("#b8fff4");
  const foam = flat("#e8fffb");
  const coralPink = ramp("#ff5e84", 0.48);
  const coralOrg = ramp("#ff8f3c", 0.46);
  const coralGold = ramp("#f0bf3d", 0.45);
  const coralTeal = ramp("#2bc2a6", 0.48);
  const coralPurp = ramp("#b062d8", 0.48);
  const starfish = ramp("#ff6950", 0.42);

  let prims = [], dots = [], sparks = [], nid = 0, gid = 0, strong = false;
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
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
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
  function chain(pts, r0, r1, mat) {
    const g = gid, s = strong; gid = ++nid; strong = true;
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(2, Math.ceil(tot / 0.85));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
      const r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
    }
    gid = g; strong = s;
  }
  function dot3(x, y, z, c, tol) { const s = scr(x, y, z); dots.push([s[0], s[1], s[2] + (tol || 3), c]); }
  function star(x, y, z, r, c) { const s = scr(x, y, z); sparks.push([s[0], s[1], r, c || WHITE]); }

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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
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
    const H = 16.5;

    // 1. Thick sandy cutaway seabed base
    const basePat = (x, y, z, nz) => {
      if (nz > 0.5) {
        const w = Math.sin(x * 0.45 + y * 0.35) * 0.5;
        return w > 0.25 ? bed : sand;
      }
      if (z < -9.2) return rock;
      if (z < -6.6) return ((Math.floor(x + y) & 3) === 0 ? rock : sandDk);
      return sandDk;
    };
    box(0, 0, -8.5, H, H, 3.8, sandDk, basePat);

    // 2. Curved white-sand shallow rim on back corner
    const rimPts = [[-16.5, -16.5], [-16.5, 11], [-12, 8], [-9, 1], [-8, -6], [-2, -10], [6, -12], [11, -16.5]];
    const sandRimPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        const n = Math.sin(x * 0.9 - y * 0.7);
        return n > 0.4 ? bed : sand;
      }
      if (z > -2.5) return sand;
      return sandDk;
    };
    polyPrism(-4.7, 2.2, rimPts.slice().reverse(), sand, sandRimPat);

    // Extra sandy step solidly anchored into the seabed
    const shelfPts = [[-16.5, -16.5], [-16.5, 2], [-12.5, 0], [-10, -5], [-4, -9.5], [1, -12.5], [3, -16.5]];
    polyPrism(-4.7, 3.6, shelfPts.slice().reverse(), bed, (x, y, z, nz) => nz > 0.5 ? bed : (z > 1.2 ? sand : sandDk));

    // 3. Crystal-clear cutaway turquoise lagoon water block
    const waterPat = (x, y, z, nz) => {
      const wave = Math.sin(x * 0.48 - y * 0.34 + ph * 2);
      const wave2 = Math.cos(x * 0.28 + y * 0.56 - ph);
      if (nz > 0.5) {
        const distSand = Math.hypot(x + 12, y + 12);
        const edgeFoam = (Math.abs(x + 8.5 + wave * 0.6) < 0.9 && y < 3 && y > -11) || (Math.abs(y + 9.5 + wave2 * 0.6) < 0.9 && x < 5 && x > -9);
        if (edgeFoam || distSand < 12.2 && distSand > 10.6 && wave > 0.3) return foam;
        const cVal = Math.sin(x * 0.7 + wave * 1.4 + ph) + Math.cos(y * 0.65 - wave2 * 1.3 - ph);
        if (cVal > 1.48) return caustic;
        if (distSand < 15.5) return seaShallow;
        // Subtle sand patch shimmer visible below
        if (Math.hypot(x - 3, y - 3) < 6.5 && cVal > 0.2) return seaShallow;
        if (Math.hypot(x - 8, y - 8) < 5.5) return seaDeep;
        return wave + wave2 > 0.35 ? seaShallow : seaMid;
      }
      // Cutaway water cross-section walls
      const rippleTop = 0.55 * Math.sin((x - y) * 0.45 + ph * 2);
      if (z > 0.6 + rippleTop) return foam;
      if (z > -0.6) return seaShallow;
      const ray = Math.sin((x + y) * 0.6 + z * 0.35 - ph);
      if (z > -2.8) return ray > 0.68 ? seaShallow : seaMid;
      return ray > 0.78 ? seaMid : seaDeep;
    };
    box(0, 0, -1.8, H - 0.15, H - 0.15, 3.0, seaMid, waterPat);

    // Cute starfish resting on the back sandy ledge
    const g0 = gid; gid = ++nid;
    ell(-13, -11, 4.0, 1.8, 0.8, 0.5, starfish);
    ell(-13, -11, 4.0, 0.8, 1.8, 0.5, starfish);
    gid = g0;

    // 4. Colorful 3D corals rising from lagoon floor
    // Pink staghorn coral (left-center)
    chain([[-7, 5, 0], [-7.5, 4.8, 5.5], [-9.2, 5.6, 10.5]], 1.4, 0.9, coralPink);
    chain([[-7.3, 4.9, 4.2], [-4.8, 3.6, 8.8]], 1.1, 0.8, coralPink);
    chain([[-7.4, 4.8, 5.8], [-6.8, 7.6, 9.2]], 1.0, 0.75, coralPink);
    chain([[-8.4, 5.2, 8.0], [-10.8, 3.8, 11.4]], 0.9, 0.7, coralPink);

    // Orange branching coral (back-right)
    chain([[4, -7.5, 0], [4.5, -7.2, 5.8], [6.6, -8.2, 10.8]], 1.45, 0.9, coralOrg);
    chain([[4.2, -7.3, 4.6], [2.2, -6.2, 9.4]], 1.05, 0.75, coralOrg);
    chain([[4.5, -7.2, 6.2], [6.2, -5.0, 9.6]], 0.95, 0.7, coralOrg);

    // Golden brain coral dome (center-back)
    strong = true;
    ell(-2.5, -2.5, 2.2, 4.0, 3.8, 3.2, coralGold, (x, y, z) => {
      const r = Math.sin(x * 1.9 + Math.cos(y * 1.5)) + Math.sin(z * 2.1);
      return r > 0.85 ? sand : coralGold;
    });
    // Teal tube sponge cluster (right-mid)
    chain([[8.8, -1.5, 0.5], [9.2, -1.2, 5.2]], 1.6, 1.35, coralTeal);
    chain([[11.2, 0.8, 0.5], [11.6, 1.0, 3.8]], 1.25, 1.1, coralTeal);
    // Purple coral bud (front-left shallow edge)
    chain([[0.5, 10.2, 0.5], [0.2, 10.6, 4.4]], 1.35, 0.95, coralPurp);
    chain([[0.4, 10.3, 2.4], [2.6, 11.0, 4.8]], 0.95, 0.7, coralPurp);
    strong = false;

    // 5. Little colorful tropical fish swimming in smooth loops inside the lagoon
    const f1a = ph;
    const f1x = 2.8 + Math.cos(f1a) * 4.8, f1y = 3.2 + Math.sin(f1a) * 4.2, f1z = 2.0 + Math.sin(ph * 2) * 0.4;
    const f2a = ph + Math.PI * 0.9;
    const f2x = -0.5 + Math.cos(f2a) * 5.2, f2y = 2.6 + Math.sin(f2a) * 3.8, f2z = 1.9;
    const f3a = -ph + 1.2;
    const f3x = 5.5 + Math.cos(f3a) * 3.2, f3y = 5.2 + Math.sin(f3a) * 3.0, f3z = 2.2;

    const cOrg = hx("#ff8a2b"), cWht = hx("#fffdf5"), cDk = hx("#251728");
    const cBlu = hx("#39a8ff"), cYel = hx("#ffe259");
    for (const [fx, fy, fz, dir, bodyC, stripeC] of [
      [f1x, f1y, f1z, -Math.sin(f1a), cOrg, cWht],
      [f2x, f2y, f2z, -Math.sin(f2a), cBlu, cYel],
      [f3x, f3y, f3z, Math.sin(f3a), cYel, cOrg]
    ]) {
      const s = dir >= 0 ? 1 : -1;
      // Fish shadow underneath
      dot3(fx, fy, 1.1, hx("#0e5575"), 4);
      dot3(fx + 0.8, fy, 1.1, hx("#0e5575"), 4);
      // Tiny crisp 2D fish silhouette depth-tested in 3D space
      const sx = scr(fx, fy, fz)[0], sy = scr(fx, fy, fz)[1], sd = scr(fx, fy, fz)[2] + 6;
      dots.push([sx, sy, sd, bodyC]);
      dots.push([sx - s, sy, sd, stripeC]);
      dots.push([sx + s, sy, sd, bodyC]);
      dots.push([sx - s * 2, sy, sd, bodyC]);
      dots.push([sx - s * 2, sy - 1, sd, bodyC]);
      dots.push([sx + s, sy - 1, sd, cDk]);
    }

    // Surface sparkles
    const tw1 = t % 24;
    if (tw1 < 7) star(3, 5, 2.2, [0, 1, 2, 2, 1, 1, 0][tw1], WHITE);
    const tw2 = (t + 12) % 24;
    if (tw2 < 7) star(-6, -3, 2.4, [0, 1, 2, 2, 1, 1, 0][tw2], hx("#d6fff9"));
    const tw3 = (t + 20) % 24;
    if (tw3 < 6) star(9, 7, 2.1, [0, 1, 2, 1, 1, 0][tw3], WHITE);
  }

  function render(t) {
    prims = []; dots = []; sparks = []; nid = 0; gid = 0; strong = false;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
      if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
      const i = y * size + x;
      if (!col[i] || dep[i] <= d[2]) buf[i] = d[3];
    }
    for (const q of sparks) {
      const x = q[0], y = q[1], r = q[2], c = q[3];
      if (!r) continue;
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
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
return terr_coral_reef_lagoon_iso;
},
function(){
const terr_waterfall_cliff_iso = (() => {
  // 滝の崖　12fps・48コマ（2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [34, 22, 50], L = [252, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), FOAML = hx("#9be8ff");

  const grass = ramp("#3fa648", 0.48);
  const grassBright = ramp("#66c954", 0.40);
  const moss = ramp("#2c7c3e", 0.50);
  const rock = ramp("#5b647c", 0.54);
  const rockDk = ramp("#3b435c", 0.58);
  const waterDeep = ramp("#1968b8", 0.50);
  const waterMid = ramp("#33a4e8", 0.44);
  const waterHi = ramp("#8be0ff", 0.36);
  const foam = flat("#f2fcff");

  let prims = [], puffs = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function puff(x, y, z, r) { const s = scr(x, y, z); puffs.push([s[0], s[1], r]); }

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
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;
    const scroll = (t / 12) * 8.0;

    // 1. Lower dark bedrock & cutaway plunge pool basin
    box(0, 0, -5.5, H, H, 5.5, rockDk, (x, y, z, nz) => {
      if (z < -7.5) return rockDk;
      if (nz > 0.5) return waterDeep;
      // Water cutaway in front corner
      if (x > -3 && y > -13 && z > -5.5) {
        if (z > -1.0) return foam;
        if (z > -3.0) return waterMid;
        return waterDeep;
      }
      const band = Math.sin(z * 1.1 + (x + y) * 0.25);
      return band > 0.45 ? rock : rockDk;
    });

    // Plunge pool water surface
    box(5.5, 0, -0.8, 10.4, 15.8, 1.0, waterMid, (x, y, z, nz) => {
      if (nz > 0.5) {
        const dFall = Math.hypot(x + 2.5, y * 1.1);
        const ring = Math.sin(dFall * 1.4 - ph * 3);
        if (dFall < 5.6 + Math.sin(ph * 4 + y) * 0.6) return foam;
        if (dFall < 10.8 && ring > 0.55) return foam;
        if (dFall < 12.2 && ring > 0.1) return waterHi;
        return Math.sin(x * 0.55 - ph * 2) > 0.25 ? waterMid : waterDeep;
      }
      if (z > -0.15) return waterHi;
      return waterMid;
    });

    // 2. Tall rocky cliff massif behind the waterfall
    const cliffPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        if (Math.abs(y) < 5.4 && x < -1.2) {
          const st = Math.sin((x - scroll * 0.55) * 1.3 + Math.sin(y * 1.4));
          return st > 0.58 ? foam : st > -0.15 ? waterHi : waterMid;
        }
        return ((Math.floor(x * 0.8) + Math.floor(y * 0.8)) & 1) ? grassBright : grass;
      }
      if (z > 19.2) {
        const hang = (Math.sin(y * 0.9 + x * 0.6) + 1) * 1.4;
        if (z > 20.8 - hang) return z > 20.6 ? grassBright : moss;
      }
      const strata = Math.sin(z * 0.85 + Math.cos(y * 0.45) * 0.7);
      if (strata > 0.52) return rock;
      return rockDk;
    };
    box(-9.2, 0, 10.8, 6.8, H, 11.4, rock, cliffPat);

    // Recessed rocky ledges / mossy shoulders flanking the river lip
    box(-1.6, -11.2, 11.5, 4.0, 4.8, 10.2, rock, (x, y, z, nz) => nz > 0.5 ? grassBright : (z > 18.8 ? moss : rock));
    box(-1.6, 11.2, 11.2, 4.0, 4.8, 9.8, rock, (x, y, z, nz) => nz > 0.5 ? grass : (z > 18.4 ? moss : rockDk));

    // Upper river channel edge lip rounding
    box(-2.4, 0, 20.6, 1.4, 5.2, 1.6, waterHi, (x, y, z) => {
      const f = Math.sin(y * 1.5 + Math.sin(z - scroll) * 1.2);
      return f > 0.25 ? foam : waterHi;
    });

    // 3. Rushing vertical waterfall curtain!
    strong = true;
    box(-1.4, 0, 9.8, 1.15, 5.2, 10.6, waterMid, (x, y, z) => {
      const s1 = Math.sin(z * 0.95 + scroll * 1.8 + Math.sin(y * 1.6) * 1.1);
      const s2 = Math.cos(y * 2.1 + Math.sin((z + scroll * 1.4) * 0.7));
      if (z < 1.8 || z > 18.8) return foam;
      if (Math.abs(y) > 4.2 && s1 > -0.2) return foam;
      if (s1 > 0.55 && s2 > 0.1) return foam;
      if (s2 > 0.35 || s1 > 0.25) return waterHi;
      return waterMid;
    });
    // Waterfall base curved splash apron
    ell(-0.5, 0, 0.2, 2.8, 6.2, 1.8, foam);
    strong = false;

    // 4. Mossy boulders flanking the plunge pool
    ell(4.5, -11.5, 2.0, 4.4, 3.8, 3.4, rockDk, (x, y, z, nz) => nz > 0.45 ? moss : rock);
    ell(10.5, -12.8, 1.2, 2.8, 2.6, 2.2, rock);
    ell(5.0, 11.8, 2.2, 4.6, 3.8, 3.6, rockDk, (x, y, z, nz) => nz > 0.48 ? grass : rockDk);
    ell(11.4, 10.2, 0.8, 2.8, 2.4, 1.8, rock);

    // Cute miniature pine/bush tufts on top cliff corners
    const g0 = gid; gid = ++nid;
    cyl(-11.5, -11.5, 22.0, 26.8, 3.4, 0.5, moss);
    cyl(-11.5, -11.5, 25.0, 29.2, 2.4, 0.4, grassBright);
    gid = ++nid;
    cyl(-11.0, 11.5, 22.0, 26.5, 3.2, 0.5, moss);
    cyl(-11.0, 11.5, 24.8, 28.4, 2.2, 0.4, grassBright);
    gid = g0;

    // 5. Bouncing spray puffs & droplets at waterfall base
    const p1 = (t % 16) / 16, p2 = ((t + 8) % 16) / 16, p3 = ((t + 4) % 12) / 12;
    puff(2.2 + Math.sin(ph * 2) * 1.1, -3.5 + p1 * 0.8, 1.2 + p1 * 4.5, p1 < 0.7 ? 2 : 1);
    puff(2.0 + Math.cos(ph * 2) * 1.0, 3.2 - p2 * 0.8, 1.0 + p2 * 4.8, p2 < 0.65 ? 2 : 1);
    puff(3.4, Math.sin(ph * 3) * 1.8, 1.5 + p3 * 3.6, p3 < 0.55 ? 2 : 1);
    // Tiny jumping water droplets
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 6) % 24) / 24;
      const dx = 1.5 + u * 6.5, dy = (k - 1.5) * 2.6, dz = 1.2 + Math.sin(u * Math.PI) * 5.0;
      const s = scr(dx, dy, dz);
      dots.push([s[0], s[1], s[2] + 6, u < 0.5 ? WHITE : FOAML]);
    }
  }

  function render(t) {
    prims = []; puffs = []; dots = []; nid = 0; gid = 0; strong = false;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
      const r = m[2];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = m[0] + i, y = m[1] + j;
          if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) {
            buf[y * size + x] = (Math.abs(i) + Math.abs(j) === r) ? FOAML : WHITE;
          }
        }
      }
    }
    for (const d of dots) {
      const x = d[0], y = d[1];
      if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
      if (!col[y * size + x] || dep[y * size + x] <= d[2]) put(x, y, d[3]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terr_waterfall_cliff_iso;
},
function(){
const terr_stepping_stones_iso = (() => {
  // 小川の飛び石　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 22, 48], L = [254, 250, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffef7");

  const soil = ramp("#7d4f34", 0.52);
  const soilDk = ramp("#4f3328", 0.56);
  const rock = ramp("#5f5d6b", 0.54);
  const grass = ramp("#4caf4c", 0.46);
  const grassHi = ramp("#74d45a", 0.38);
  const grassDk = ramp("#318242", 0.50);
  const water = ramp("#42b8e8", 0.42);
  const waterDeep = ramp("#2384bd", 0.48);
  const foam = flat("#e8fbff");
  const stone = ramp("#a8b2bd", 0.46);
  const stoneWet = ramp("#6b7888", 0.52);
  const reed = ramp("#5c993c", 0.45);
  const cattail = ramp("#945032", 0.40);
  const flowerW = flat("#fffcf0"), flowerY = flat("#ffdf4f"), flowerP = flat("#ff94b2");

  const stones = [
    [-2.5, -5.2, 4.1, 3.4],
    [1.8, 0.6, 4.4, 3.6],
    [6.4, 6.2, 3.9, 3.2]
  ];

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
    const n = 5;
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

  function brookCenter(y) { return 2.2 * Math.sin(y * 0.14); }
  function inBrook(x, y) { return Math.abs(x - brookCenter(y)) < 6.8; }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const H = 16.5;
    const ph = (t / N) * Math.PI * 2;
    const flow = (t / N) * 18.0;

    // 1. Stratified soil & bedrock diorama base + recessed brook water bed
    box(0, 0, -5.0, H, H, 6.2, soil, (x, y, z, nz) => {
      if (z < -8.2) return rock;
      if (z < -5.2) return ((Math.floor(x + y * 2) & 3) === 0 ? rock : soilDk);
      if (inBrook(x, y)) {
        if (nz > 0.5) {
          // Animated ripples around the 3 stepping stones
          for (const [sx, sy, rx, ry] of stones) {
            const d = Math.hypot((x - sx) / rx, (y - sy) / ry);
            if (d > 0.98 && d < 1.38) {
              const rp = Math.sin(d * 10 - ph * 3);
              if (rp > 0.2) return foam;
            }
            const wake = Math.hypot((x - sx) * 0.95, (y - sy - 2.6) * 0.5);
            if (y > sy && wake > 2.2 && wake < 3.4 && Math.sin(y - flow * 1.4) > 0.35) return foam;
          }
          const st = Math.sin((y - flow) * 0.85 + Math.cos(x * 0.8) * 1.3);
          const bankDist = 6.8 - Math.abs(x - brookCenter(y));
          if (bankDist < 1.0 && st > -0.1) return foam;
          return st > 0.68 ? foam : st > -0.2 ? water : waterDeep;
        }
        // Cutaway blue stream cross-section on front edge
        if (z > 0.0) return foam;
        if (z > -2.5) return Math.sin(x * 0.8 + z - ph) > 0.6 ? foam : water;
        return waterDeep;
      }
      if (z > -1.0) return grassDk;
      return soil;
    });

    // 2. Raised lush green grassy banks left & right of brook
    const bankPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        if (Math.hypot(x + 10.5, y + 6.5) < 1.4) return flowerW;
        if (Math.hypot(x + 12.2, y + 2.8) < 1.4) return flowerY;
        if (Math.hypot(x + 9.2, y + 10.5) < 1.3) return flowerP;
        if (Math.hypot(x - 12.0, y + 5.5) < 1.4) return flowerW;
        if (Math.hypot(x - 13.5, y - 0.5) < 1.4) return flowerY;
        if (Math.hypot(x - 10.8, y + 10.0) < 1.3) return flowerY;
        const g = Math.sin(x * 0.9) + Math.cos(y * 0.8);
        return g > 0.5 ? grassHi : g < -0.6 ? grassDk : grass;
      }
      if (z > 1.6) return grassDk;
      return soil;
    };
    box(-11.2, 0, 1.4, 5.3, H, 2.2, grass, bankPat);
    box(11.6, 0, 1.4, 4.9, H, 2.2, grass, bankPat);

    // Extra curved turf shoulder edging the winding brook
    ell(-8.4, -10.0, 2.2, 4.2, 5.2, 1.2, grass, bankPat);
    ell(7.8, -11.5, 2.2, 3.6, 4.8, 1.2, grass, bankPat);
    ell(10.0, 11.2, 2.2, 3.8, 4.6, 1.2, grass, bankPat);
    ell(-7.2, 10.6, 2.2, 4.2, 4.8, 1.2, grass, bankPat);

    // 3. Three smooth rounded flat gray stepping stones in the brook!
    strong = true;
    for (const [sx, sy, rx, ry] of stones) {
      ell(sx, sy, 1.35, rx, ry, 1.35, stone, (x, y, z, nz) => {
        if (z < 1.25) return stoneWet;
        if (nz > 0.65) {
          const speck = Math.sin(x * 2.1 + y * 1.7);
          return speck > 0.6 ? stone : stone;
        }
        return stoneWet;
      });
    }
    strong = false;

    // 4. Gently swaying reeds / cattails along the banks
    const sway = Math.sin(ph) * 0.9;
    chain([[-11.8, -11.2, 3.4], [-11.8 + sway, -11.2 + sway * 0.4, 11.2]], 0.75, 0.45, reed);
    ell(-11.8 + sway * 0.85, -11.2 + sway * 0.35, 9.8, 1.0, 1.0, 1.8, cattail);
    chain([[-13.4, -8.8, 3.4], [-13.4 + sway * 1.1, -8.8, 9.6]], 0.65, 0.4, reed);

    chain([[11.6, -12.0, 3.4], [11.6 + sway * 0.9, -12.0, 10.4]], 0.75, 0.45, reed);
    ell(11.6 + sway * 0.8, -12.0, 9.0, 1.0, 1.0, 1.7, cattail);
    chain([[13.2, -9.8, 3.4], [13.2 + sway, -9.8, 8.8]], 0.65, 0.4, reed);

    chain([[-12.2, 10.2, 3.4], [-12.2 + sway * 0.7, 10.2, 8.8]], 0.65, 0.4, reed);

    // Subtle sparkle on flowing water
    const tw = (t % 24);
    if (tw < 8) {
      const s = scr(-0.2, -10.5 + tw * 0.9, 1.8);
      dots.push([s[0], s[1], s[2] + 6, WHITE]);
      dots.push([s[0] + 1, s[1], s[2] + 6, WHITE]);
    }
    const tw2 = (t + 12) % 24;
    if (tw2 < 8) {
      const s = scr(3.8, 8.5 + tw2 * 0.6, 1.8);
      dots.push([s[0], s[1], s[2] + 6, WHITE]);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
return terr_stepping_stones_iso;
},
function(){
const terr_ice_floe_iso = (() => {
  // 浮かぶ流氷　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 24, 58], L = [245, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1b1933"), WHITE = hx("#ffffff");

  const seaDeep = ramp("#11356e", 0.55);
  const seaMid = ramp("#1e5ca6", 0.48);
  const seaRim = ramp("#3f95d6", 0.42);
  const seaSub = ramp("#56c4e8", 0.36);
  const foam = flat("#dcf6ff");
  const iceTop = ramp("#e8f7ff", 0.34);
  const iceWall = ramp("#a5d8f5", 0.44);
  const iceShade = ramp("#6aa8dc", 0.50);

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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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
  function star(x, y, z, r) { const s = scr(x, y, z); sparks.push([s[0], s[1], r]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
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
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs; hly = oy + hs; hlz = hs;
    return true;
  }

  const LX = -0.28, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const H = 16.5;
    const ph = (t / N) * Math.PI * 2;
    const bob1 = Math.sin(ph) * 1.9;
    const bob2 = Math.sin(ph + 1.9) * 1.6;

    // 1. Deep cold Arctic ocean isometric block
    box(0, 0, -5.0, H, H, 6.2, seaDeep, (x, y, z, nz) => {
      if (nz > 0.5) {
        const d1 = Math.hypot(x + 2.8, y + 2.5);
        const d2 = Math.hypot(x - 9.0, y - 6.8);
        const ring1 = Math.sin(d1 * 1.3 - ph * 2.0);
        const ring2 = Math.sin(d2 * 1.5 - ph * 2.0);
        // Submerged glowing cyan shelf halo beneath floating ice
        if (d1 < 12.2 || d2 < 6.0) return seaSub;
        if (d1 < 14.5 && ring1 > 0.45) return foam;
        if (d2 < 8.4 && ring2 > 0.52) return foam;
        const sw = Math.sin(x * 0.45 + y * 0.25 + ph) + Math.cos(y * 0.48 - ph);
        return sw > 0.9 ? seaRim : sw > -0.2 ? seaMid : seaDeep;
      }
      const waveTop = 0.5 * Math.sin((x - y) * 0.4 + ph);
      if (z > 0.2 + waveTop) return seaRim;
      if (z > -2.5) return Math.sin(x * 0.5 + z * 0.7 - ph) > 0.55 ? seaRim : seaMid;
      return seaDeep;
    });

    // 2. Large angular tabular main ice floe (bobbing!)
    // CCW polygon in XY plane so outward normals point cleanly
    const mainPts = [
      [-11.8, -5.2], [-4.2, -12.6], [4.6, -11.4],
      [9.4, -4.6], [7.8, 3.8], [0.2, 8.6], [-8.8, 6.4]
    ];
    strong = true;
    polyPrism(0.4 + bob1, 7.6 + bob1, mainPts, iceWall, (x, y, z, nz) => {
      if (nz > 0.5) {
        if (x + y < -10) return iceTop;
        if (x * 0.7 - y * 0.5 > 4.2) return iceWall;
        return iceTop;
      }
      // Vertical crystalline fractures on the side walls
      const facet = Math.sin((x - y) * 0.75) + Math.cos(z * 0.55);
      if (z > 6.0 + bob1) return iceTop;
      return facet > 0.35 ? iceWall : iceShade;
    });

    // Stepped angular crystalline ridge on back corner of main floe
    const ridgePts = [[-9.6, -5.8], [-3.8, -10.8], [2.4, -8.2], [-1.0, -2.4], [-7.6, -1.8]];
    polyPrism(7.2 + bob1, 10.6 + bob1, ridgePts, iceWall, (x, y, z, nz) => nz > 0.5 ? iceTop : (z > 9.4 + bob1 ? iceTop : iceShade));

    // 3. Smaller companion ice floe drifting in front-right
    const smallPts = [[5.2, 4.6], [11.2, 3.4], [13.2, 7.4], [10.4, 11.4], [5.8, 9.8]];
    polyPrism(0.6 + bob2, 4.8 + bob2, smallPts, iceWall, (x, y, z, nz) => {
      if (nz > 0.5) return iceTop;
      return z > 3.5 + bob2 ? iceTop : iceShade;
    });
    strong = false;

    // Tiny crisp ice-chip piece near front-left corner
    const chipPts = [[-9.8, 9.8], [-6.6, 9.2], [-5.8, 11.6], [-8.8, 12.6]];
    polyPrism(0.8 + bob2 * 0.8, 2.8 + bob2 * 0.8, chipPts, iceWall, (x, y, z, nz) => nz > 0.5 ? iceTop : iceShade);

    // Twinkling crystalline glints
    const t1 = t % 24;
    if (t1 < 8) star(-4.5, -5.5, 11.2 + bob1, [0, 1, 2, 2, 1, 1, 0, 0][t1]);
    const t2 = (t + 12) % 24;
    if (t2 < 8) star(9.0, 6.8, 5.4 + bob2, [0, 1, 2, 2, 1, 1, 0, 0][t2]);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
        const cc = k === r ? hx("#d8f6ff") : WHITE;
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
return terr_ice_floe_iso;
},
function(){
const bg_sunny_meadow_iso = (() => {
  // 晴れた草原　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 26, 52], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const soil = ramp("#855636", 0.50);
  const soilDk = ramp("#563829", 0.56);
  const grass = ramp("#52b846", 0.46);
  const grassHi = ramp("#82de52", 0.36);
  const grassDk = ramp("#338c3e", 0.50);
  const fence = ramp("#fff3e2", 0.32);
  const skyTopL = flat("#2d86e8"), skyMidL = flat("#59b4f5"), skyLowL = flat("#a8e2ff");
  const skyTopR = flat("#3b95f0"), skyMidR = flat("#6bc2fa"), skyLowR = flat("#bceaff");
  const cloudW = flat("#ffffff"), cloudS = flat("#d8ecff");
  const sunCore = flat("#fff8bf"), sunRim = flat("#ffd24d"), sunGlow = flat("#ffe894");
  const frameC = ramp("#6fa5d4", 0.45);
  const flW = flat("#fffef5"), flY = flat("#ffe04f"), flP = flat("#ff8cb0"), flB = flat("#85d1ff");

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

  const flowers = [
    [-8, 6, flY], [-4, 10, flW], [2, 8, flP], [8, 10, flW], [10, 4, flY],
    [5, 2, flB], [-1, 4, flW], [-9, 1, flP], [6, -2, flW], [1, -4, flY],
    [11, -3, flP], [-6, 11, flY]
  ];

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;
    const cloudOff = (t / N) * 32;

    // 1. Thick earthy cutaway diorama base
    box(0, 0, -2.5, H, H, 2.7, soil, (x, y, z, nz) => {
      if (nz > 0.5) {
        const g = Math.sin(x * 0.7) + Math.cos(y * 0.7);
        return g > 0.5 ? grassHi : g < -0.6 ? grassDk : grass;
      }
      if (z > -0.6) return grassDk;
      if (z < -3.6) return soilDk;
      return ((Math.floor(x + y * 2) & 3) === 0 ? soilDk : soil);
    });

    // 2. Corner sky backdrop walls
    const cloudHit = (u, z, cu, cz, rw, rh) => {
      const a = Math.hypot((u - cu) / rw, (z - cz) / rh);
      const b = Math.hypot((u - cu + 4.2) / (rw * 0.72), (z - cz + 1.0) / (rh * 0.75));
      const c = Math.hypot((u - cu - 4.5) / (rw * 0.68), (z - cz + 1.2) / (rh * 0.72));
      const d = Math.hypot((u - cu) / (rw * 0.55), (z - cz - 2.2) / (rh * 0.75));
      return Math.min(a, b, c, d);
    };
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return frameC;
      if (isLeft && y > 15.2) return frameC;
      if (!isLeft && x > 15.2) return frameC;
      // Sun on upper-left sky wall
      if (isLeft) {
        const ds = Math.hypot(y - 2.0, z - 21.5);
        if (ds < 3.4) return sunCore;
        if (ds < 4.8) return sunRim;
        if (ds < 6.2 && ((Math.floor(y + z) & 1) === 0)) return sunGlow;
      }
      // Drifting cumulus cloud across the corner seam
      const u = isLeft ? -14.5 - y : x + 14.5; // seamless horizontal wrap around corner
      const c1 = ((u + cloudOff + 48) % 64) - 24;
      const d1 = cloudHit(c1, z, 0, 17.5, 5.2, 3.6);
      if (d1 < 1.0) return z < 16.0 ? cloudS : cloudW;
      const c2 = ((u + cloudOff + 16) % 64) - 24;
      const d2 = cloudHit(c2, z, 0, 22.8, 3.8, 2.5);
      if (d2 < 1.0) return z < 21.6 ? cloudS : cloudW;
      // Gentle sky vertical gradient
      if (z > 20) return isLeft ? skyTopL : skyTopR;
      if (z > 10) return isLeft ? skyMidL : skyMidR;
      return isLeft ? skyLowL : skyLowR;
    };
    // Back-left wall (x = -16..-14.6)
    box(-15.2, 0, 14.2, 0.8, H, 14.6, skyMidL, skyPat(true));
    // Back-right wall (y = -16..-14.6)
    box(0, -15.2, 14.2, H, 0.8, 14.6, skyMidR, skyPat(false));

    // 3. Rolling sculpted green 3D hills in the meadow
    ell(-7.0, -7.0, -1.8, 11.5, 11.0, 9.2, grass, (x, y, z) => z > 5.4 ? grassHi : z > 2.2 ? grass : grassDk);
    ell(4.5, -8.5, -2.0, 9.5, 7.6, 6.8, grassHi, (x, y, z) => z > 3.2 ? grassHi : grass);
    ell(-8.8, 4.2, -1.8, 7.8, 9.6, 6.2, grass, (x, y, z) => z > 2.6 ? grassHi : grassDk);

    // 4. Cute miniature white wooden fence across the sunny meadow ridge
    strong = true;
    const g0 = gid; gid = ++nid;
    for (let k = -4; k <= 8; k += 4) {
      box(k, 1.5, 3.4, 0.65, 0.65, 2.8, fence);
    }
    box(2.0, 1.5, 5.1, 6.6, 0.4, 0.45, fence);
    box(2.0, 1.5, 3.1, 6.6, 0.4, 0.45, fence);
    gid = g0;
    strong = false;

    // Fluffy green shrub perched cleanly on the upper-left grassy mound
    ell(-10.8, -10.2, 8.6, 3.8, 3.6, 3.4, grassDk, (x, y, z) => z > 9.8 ? grassHi : grassDk);
    ell(-8.8, -8.2, 7.2, 2.6, 2.4, 2.2, grassHi);

    // 5. Swaying meadow wildflowers
    const sway = Math.sin(ph) * 0.65;
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy, fc] = flowers[i];
      const fz = 0.6 + (Math.max(0, 7.2 - Math.hypot(fx + 7, fy + 7) * 0.6));
      const s = scr(fx + sway * (i % 2 ? 1 : -0.6), fy, Math.min(2.6, fz * 0.4 + 0.8));
      dots.push([s[0], s[1], s[2] + 6, fc[0]]);
      dots.push([s[0], s[1] + 1, s[2] + 6, grassDk[2]]);
    }
    // Tiny fluttering yellow butterfly
    const bx = 2.0 + Math.sin(ph) * 5.0, by = 4.0 + Math.cos(ph * 2) * 3.0, bz = 9.0 + Math.sin(ph * 3) * 1.4;
    const bs = scr(bx, by, bz), flap = (t % 4) < 2;
    dots.push([bs[0], bs[1], bs[2] + 8, hx("#251728")]);
    dots.push([bs[0] - 1, bs[1] - (flap ? 1 : 0), bs[2] + 8, hx("#ffe866")]);
    dots.push([bs[0] + 1, bs[1] - (flap ? 1 : 0), bs[2] + 8, hx("#ffe866")]);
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
return bg_sunny_meadow_iso;
},
function(){
const bg_sunset_beach_iso = (() => {
  // 夕焼けの海辺　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 56], L = [255, 232, 178];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const sand = ramp("#eab676", 0.45);
  const sandWet = ramp("#c07e5c", 0.50);
  const sandDk = ramp("#7d4f49", 0.52);
  const seaDeep = flat("#59306e");
  const seaMid = flat("#8e3e7a");
  const seaWarm = flat("#cf5c6d");
  const seaGold = flat("#ffab47");
  const seaShine = flat("#fff09e");
  const foam = flat("#ffe5cf");
  const sky1 = flat("#3e2159"), sky2 = flat("#73316b"), sky3 = flat("#be4a62");
  const sky4 = flat("#f27e42"), sky5 = flat("#ffba52");
  const sunC = flat("#fff5ba"), sunR = flat("#ffd24c");
  const rim = ramp("#804068", 0.48);
  const trunk = ramp("#4a2530", 0.52);
  const leaf = ramp("#304a3d", 0.50);
  const leafLit = ramp("#52704a", 0.42);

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
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(2, Math.ceil(tot / 0.9));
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

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;
    const lap = Math.sin(ph) * 1.4;

    // 1. Cutaway beach & shimmering sunset ocean slab
    box(0, 0, -2.5, H, H, 2.7, sandDk, (x, y, z, nz) => {
      const shore = x * 0.45 + y * 0.85 - 5.2 + Math.sin(x * 0.25) * 2.2;
      if (nz > 0.5) {
        if (shore > 1.8) return sand;
        if (shore > 0.2 + lap * 0.6) return sandWet;
        if (shore > -0.9 + lap * 0.6) return foam;
        // Golden shimmering sun reflection path leading to sun at back-right (x=-4, y=-15)
        const distPath = Math.abs(x + 4.5 + Math.sin(y * 0.7 - ph * 2.0) * 1.1);
        const wPath = 2.6 + (y + 15) * 0.14;
        const sparkle = Math.sin(y * 1.4 - ph * 3.0) + Math.cos(x * 1.2 + ph);
        if (distPath < wPath * 0.52 && sparkle > -0.2) return seaShine;
        if (distPath < wPath && sparkle > -0.35) return seaGold;
        if (distPath < wPath + 3.0 && sparkle > 0.55) return seaWarm;
        const w = Math.sin(y * 0.6 + ph * 2.0 + Math.cos(x * 0.35));
        if (w > 0.55) return seaWarm;
        if (w > -0.25) return seaMid;
        return seaDeep;
      }
      // Cutaway sides
      if (shore > -0.5) return z < -3.2 ? sandDk : sandWet;
      return z > -0.5 ? seaWarm : z > -2.8 ? seaMid : seaDeep;
    });

    // Raised sandy corner mound for palm tree
    ell(10.5, 9.5, -1.0, 9.5, 7.6, 2.6, sand, (x, y, z) => z > 1.0 ? sand : sandWet);

    // 2. Sunset gradient corner sky walls
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return rim;
      if (isLeft && y > 15.2) return rim;
      if (!isLeft && x > 15.2) return rim;
      // Glowing sinking sun right on the back-right sky wall
      if (!isLeft) {
        const ds = Math.hypot(x + 4.5, z - 4.0);
        if (ds < 5.6) return sunC;
        if (ds < 7.6) return sunR;
      }
      // Sunset wispy streaks
      const band = z + Math.sin((isLeft ? y : x) * 0.25 + ph) * 0.9;
      if (band > 23.0) return sky1;
      if (band > 17.5) return sky2;
      if (band > 12.0) return sky3;
      if (band > 6.5) return sky4;
      return sky5;
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.6, sky2, skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.6, sky3, skyPat(false));

    // 3. Curved 3D palm tree anchored in the warm right-front sandy corner
    const sway = Math.sin(ph) * 1.1;
    chain([[10.5, 8.2, 1.0], [9.2, 6.2, 9.5], [6.5 + sway * 0.5, 4.5, 17.5], [4.2 + sway, 3.2, 22.0]], 1.9, 1.05, trunk);
    const tx = 4.2 + sway, ty = 3.2, tz = 22.0;
    const fronds = [
      [[-8.5, -2.5, -3.5], leafLit],
      [[-6.0, 6.2, -3.8], leaf],
      [[4.5, -7.2, -3.0], leafLit],
      [[7.8, 2.2, -4.2], leaf],
      [[-1.8, -8.0, 0.8], leafLit],
      [[2.5, 7.6, -2.0], leaf]
    ];
    for (const [[dx, dy, dz], mat] of fronds) {
      chain([
        [tx, ty, tz],
        [tx + dx * 0.5, ty + dy * 0.5, tz + 2.4 + dz * 0.1],
        [tx + dx + sway * 0.4, ty + dy, tz + dz]
      ], 1.25, 0.45, mat);
    }
    // Little coconuts under the crown
    ell(tx - 0.6, ty + 0.8, tz - 1.2, 1.0, 1.0, 1.0, trunk);
    ell(tx + 0.9, ty - 0.5, tz - 1.1, 0.9, 0.9, 0.9, trunk);

    // Subtle seagull silhouettes gliding on left sky wall
    const g1u = (t * 0.45) % 24;
    const gs = scr(-14.0, 12.0 - g1u, 19.5 + Math.sin(ph * 2) * 1.0);
    const flap = Math.sin(ph * 4) > 0;
    dots.push([gs[0], gs[1], gs[2] + 6, hx("#3a1b45")]);
    dots.push([gs[0] - 1, gs[1] - (flap ? 1 : 0), gs[2] + 6, hx("#3a1b45")]);
    dots.push([gs[0] + 1, gs[1] - (flap ? 1 : 0), gs[2] + 6, hx("#3a1b45")]);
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
return bg_sunset_beach_iso;
},
function(){
const bg_starry_night_hill_iso = (() => {
  // 星空の丘　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [14, 16, 40], L = [180, 210, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.48)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#131026"), STARW = hx("#fffdf0"), STARY = hx("#ffe885"), STARB = hx("#a8d4ff");

  const soil = ramp("#24224a", 0.52);
  const grass = ramp("#264c69", 0.48);
  const grassHi = ramp("#3c7391", 0.36);
  const trunk = ramp("#1b1933", 0.50);
  const leaf = ramp("#1e3954", 0.46);
  const leafRim = ramp("#4f86b0", 0.34);
  const skyTop = flat("#0d1538"), skyMid = flat("#18275c"), skyLow = flat("#283e7d");
  const skyTopR = flat("#121b42"), skyMidR = flat("#20326e"), skyLowR = flat("#30498f");
  const frameC = ramp("#344985", 0.46);
  const moonC = flat("#fff4b3"), moonG = flat("#5968a6");

  const starsL = [
    [9, 25, 0], [3, 21, 1], [-3, 24, 2], [-8, 17, 0], [11, 14, 1], [6, 12, 2], [-10, 24, 1], [-2, 13, 0]
  ];
  const starsR = [
    [-9, 24, 1], [-2, 26, 0], [5, 22, 2], [11, 25, 0], [9, 15, 1], [1, 16, 2], [-6, 15, 0], [13, 18, 1]
  ];

  let prims = [], dots = [], sparks = [], nid = 0, gid = 0, strong = false;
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
    const n = 5;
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

  const LX = -0.35, LY = 0.45, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;

    // 1. Midnight earth cutaway diorama base
    box(0, 0, -2.5, H, H, 2.7, soil, (x, y, z, nz) => nz > 0.5 ? grass : soil);

    // 2. Deep indigo night sky walls with crescent moon & stars
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return frameC;
      if (isLeft && y > 15.2) return frameC;
      if (!isLeft && x > 15.2) return frameC;
      if (isLeft) {
        const d1 = Math.hypot(y - 4.0, z - 20.5);
        const d2 = Math.hypot(y - 2.0, z - 21.8);
        if (d1 < 4.4 && d2 > 3.5) return moonC;
        if (d1 < 5.8 && ((Math.floor(y + z) & 1) === 0)) return moonG;
      }
      if (z > 20) return isLeft ? skyTop : skyTopR;
      if (z > 10) return isLeft ? skyMid : skyMidR;
      return isLeft ? skyLow : skyLowR;
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.6, skyMid, skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.6, skyMidR, skyPat(false));

    // 3. Rounded moonlit hill silhouette rising on the diorama
    ell(-2.0, -2.0, -1.8, 14.5, 13.5, 11.2, grass, (x, y, z) => z > 6.8 ? grassHi : grass);
    ell(-8.5, 6.0, -2.0, 7.6, 8.2, 5.2, grass);

    // 4. Lone silhouette oak tree perched on top of the hill
    const sway = Math.sin(ph) * 0.55;
    chain([[-2.0, -2.0, 8.6], [-2.0 + sway * 0.3, -2.0, 15.2]], 1.4, 1.0, trunk);
    ell(-2.0 + sway, -2.0, 17.5, 5.2, 4.8, 3.6, leaf, (x, y, z) => z > 19.6 && x < -1.5 ? leafRim : leaf);
    ell(-4.5 + sway, 0.2, 16.5, 3.0, 2.8, 2.5, leafRim);
    ell(1.4 + sway, -3.5, 16.6, 3.1, 2.8, 2.4, leaf);

    // 5. Twinkling stars on both sky walls
    for (const [sy, sz, idx] of starsL) {
      const s = scr(-14.2, sy, sz);
      const pulse = (t + idx * 11 + Math.round(sy * 3)) % 24;
      dots.push([s[0], s[1], s[2] + 6, pulse < 6 ? STARW : pulse < 14 ? STARY : STARB]);
      if (pulse < 3) sparks.push([s[0], s[1], 1, STARW]);
    }
    for (const [sx, sz, idx] of starsR) {
      const s = scr(sx, -14.2, sz);
      const pulse = (t + idx * 9 + Math.round(sx * 2)) % 24;
      dots.push([s[0], s[1], s[2] + 6, pulse < 6 ? STARW : pulse < 14 ? STARB : STARY]);
      if (pulse < 3) sparks.push([s[0], s[1], 1, STARW]);
    }

    // 6. Sweeping shooting star across the right night sky wall
    if (t >= 10 && t < 26) {
      const u = (t - 10) / 16;
      const sx = -10.5 + u * 22.0, sz = 25.5 - u * 10.5;
      for (let k = 0; k < 6; k++) {
        const tx = sx - k * 1.45, tz = sz + k * 0.7;
        if (tx < -13.5 || tz > 27.5) continue;
        const p = scr(tx, -14.1, tz);
        dots.push([p[0], p[1], p[2] + 8, k < 2 ? STARW : k < 4 ? STARY : STARB]);
      }
    }

    // Tiny blinking fireflies hovering near the hill grass
    for (let i = 0; i < 4; i++) {
      const a = ph + i * 1.7;
      const fx = -5.5 + i * 4.5 + Math.cos(a) * 1.8;
      const fy = 4.5 + Math.sin(a * 1.5) * 2.5;
      const fz = 4.0 + Math.sin(a * 2) * 1.4;
      const on = ((t + i * 7) % 16) < 10;
      if (on) {
        const p = scr(fx, fy, fz);
        dots.push([p[0], p[1], p[2] + 8, STARY]);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; sparks = []; nid = 0; gid = 0; strong = false;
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
    for (const q of sparks) {
      const x = q[0], y = q[1], c = q[3];
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const px0 = x + dx, py0 = y + dy;
        if (px0 >= 2 && py0 >= 2 && px0 < size - 2 && py0 < size - 2) buf[py0 * size + px0] = c;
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
return bg_starry_night_hill_iso;
},
function(){
const bg_cherry_park_iso = (() => {
  // 桜並木の公園　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 22, 54], L = [255, 245, 242];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const soil = ramp("#7d5239", 0.50);
  const grass = ramp("#5ac456", 0.44);
  const grassDk = ramp("#3b9144", 0.48);
  const pathC = ramp("#e8d3b9", 0.36);
  const petalP = flat("#ffc2db"), petalW = flat("#fff2f7");
  const bark = ramp("#593a35", 0.54);
  const sakura = ramp("#ff99c0", 0.42);
  const sakuraHi = ramp("#ffcde2", 0.30);
  const sakuraDk = ramp("#d95b8f", 0.48);
  const skyTopL = flat("#59b0f7"), skyLowL = flat("#bce6ff");
  const skyTopR = flat("#6bc0ff"), skyLowR = flat("#ccf0ff");
  const distHedge = flat("#63c46b");
  const frameC = ramp("#91b7e0", 0.42);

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

  function sakuraTree(x, y, h, sway) {
    chain([[x, y, 0.2], [x + sway * 0.25, y, h]], 1.5, 1.0, bark);
    const pat = (px0, py0, pz0) => {
      if (pz0 > h + 5.8) return sakuraHi;
      if (pz0 < h + 1.0) return sakuraDk;
      return Math.sin(px0 * 1.4 + py0 * 1.2) > 0.4 ? sakuraHi : sakura;
    };
    const g0 = gid; gid = ++nid;
    ell(x + sway, y, h + 3.8, 5.8, 5.6, 4.4, sakura, pat);
    ell(x - 2.6 + sway, y + 2.2, h + 2.8, 3.8, 3.6, 3.2, sakuraHi, pat);
    ell(x + 2.6 + sway, y - 2.0, h + 2.4, 3.6, 3.6, 2.8, sakuraDk, pat);
    gid = g0;
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.5;

    // 1. Park ground slab with diagonal gravel path & fallen petals
    box(0, 0, -2.5, H, H, 2.7, soil, (x, y, z, nz) => {
      if (nz > 0.5) {
        const onPath = Math.abs(x - y) < 4.6;
        const hash = Math.abs(Math.sin(x * 3.1 + y * 5.7) * 437.5) % 1;
        if (hash < 0.08) return petalP;
        if (hash > 0.94) return petalW;
        if (onPath) return pathC;
        return Math.sin(x * 0.6) + Math.cos(y * 0.7) > 0.35 ? grass : grassDk;
      }
      return z > -0.6 ? grassDk : soil;
    });

    // 2. Soft spring sky corner walls
    const skyPat = (isLeft) => (x, y, z, nz) => {
      if (nz > 0.5 || (isLeft && x < -15.4) || (!isLeft && y < -15.4)) return frameC;
      if (isLeft && y > 15.2) return frameC;
      if (!isLeft && x > 15.2) return frameC;
      if (z < 4.2 + Math.sin((isLeft ? y : x) * 0.35) * 1.4) return distHedge;
      return z > 15 ? (isLeft ? skyTopL : skyTopR) : (isLeft ? skyLowL : skyLowR);
    };
    box(-15.2, 0, 14.2, 0.8, H, 14.6, skyTopL, skyPat(true));
    box(0, -15.2, 14.2, H, 0.8, 14.6, skyTopR, skyPat(false));

    // 3. Cherry blossom trees lining both sides of the sunlit path
    sakuraTree(-9.2, -9.2, 12.2, sway * 0.8);
    sakuraTree(-9.2, 3.6, 11.4, sway);
    sakuraTree(3.6, -9.2, 11.4, sway);
    sakuraTree(-2.5, 9.2, 9.8, sway * 0.9);
    sakuraTree(9.2, -2.5, 9.8, sway * 0.9);

    // 4. Drifting sakura petals falling smoothly across 3D space
    const cP = hx("#ffc2db"), cW = hx("#fff4f9"), cD = hx("#ff8fb8");
    for (let i = 0; i < 16; i++) {
      const u = ((t + i * 3) % N) / N;
      const sx0 = -12 + ((i * 19) % 25) + Math.sin(u * Math.PI * 2 + i) * 3.5;
      const sy0 = -10 + ((i * 13) % 23) + Math.cos(u * Math.PI * 2 + i * 1.3) * 2.5;
      const sz0 = 26 - u * 24;
      const p = scr(sx0, sy0, sz0);
      const colP = i % 3 === 0 ? cW : i % 3 === 1 ? cP : cD;
      dots.push([p[0], p[1], p[2] + 10, colP]);
      if (i % 4 === 0) dots.push([p[0] + 1, p[1], p[2] + 10, cP]);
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
return bg_cherry_park_iso;
},
function(){
const bg_cozy_library_iso = (() => {
  // 静かな図書室　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 34], L = [255, 240, 200];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const woodWall = ramp("#7d4f32", 0.50);
  const woodShelf = ramp("#573322", 0.54);
  const woodTrim = ramp("#a36b42", 0.44);
  const floorA = ramp("#b87f4f", 0.40);
  const floorB = ramp("#9c673e", 0.44);
  const floorSun = ramp("#e8c37d", 0.26);
  const rug = ramp("#a83e48", 0.46);
  const rugRim = ramp("#e0be7b", 0.34);
  const sky = flat("#78ccff"), hill = flat("#62bf54"), cloud = flat("#fffdf5");
  const books = [
    ramp("#cc3d42", 0.45), ramp("#3678b8", 0.45), ramp("#3b965b", 0.45),
    ramp("#e0ad42", 0.42), ramp("#f0e3cc", 0.34), ramp("#8a4ba6", 0.45)
  ];
  const cream = ramp("#f5ead4", 0.32);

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
    const n = 8;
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

  function bookShelfPat(u, z) {
    // Shelf horizontal boards & vertical dividers
    if (z < 2.0 || z > 27.2) return woodTrim;
    const shelfMod = ((z - 2.0) % 6.3);
    if (shelfMod < 1.1) return woodTrim;
    const bayMod = ((u + 16.0) % 10.6);
    if (bayMod < 1.2) return woodTrim;
    // Colorful vertical book spines filling each shelf bay
    const row = Math.floor((z - 2.0) / 6.3);
    const bi = Math.floor((u + 16.0) * 0.58);
    const hVar = 3.2 + ((Math.abs(bi * 7 + row * 13)) % 3) * 0.55;
    if (shelfMod > 1.1 + hVar) return woodShelf;
    const bk = books[Math.abs(bi * 5 + row * 3) % books.length];
    return shelfMod > 1.4 && shelfMod < 2.0 ? cream : bk;
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;

    // 1. Warm parquet wood floor + round rug + sunbeam puddle from round casement
    box(0, 0, -2.2, H, H, 2.4, woodShelf, (x, y, z, nz) => {
      if (nz > 0.5) {
        const dRug = Math.hypot(x - 1.5, y - 2.5);
        if (dRug < 6.4) return dRug > 5.4 ? rugRim : rug;
        const sunPatch = Math.hypot((x - 1.5) * 0.9, (y + 5.0) * 0.72);
        if (sunPatch < 6.2) return floorSun;
        return ((Math.floor(x * 0.45) + Math.floor(y * 1.1)) & 1) ? floorA : floorB;
      }
      return z < -3.0 ? woodShelf : woodWall;
    });

    // 2. Left bookshelf wall (x = -15.2)
    box(-15.2, 0, 14.2, 0.9, H, 14.6, woodWall, (x, y, z, nz) => {
      if (nz > 0.5 || x < -15.4 || y > 15.1) return woodTrim;
      return bookShelfPat(y, z);
    });

    // 3. Right bookshelf wall (y = -15.2) with big charming round opening
    box(0, -15.2, 14.2, H, 0.9, 14.6, woodWall, (x, y, z, nz) => {
      if (nz > 0.5 || y < -15.4 || x > 15.1) return woodTrim;
      const dx = x - 1.0, dz = z - 16.8;
      const dr = Math.hypot(dx, dz);
      if (dr < 7.6) {
        if (dr > 6.3) return woodTrim;
        if (Math.abs(dx) < 0.55 || Math.abs(dz) < 0.55) return woodTrim;
        if (dz < -2.6 + Math.sin(dx * 0.5) * 0.8) return hill;
        if (Math.hypot(dx + 2.2, dz - 2.0) < 1.8) return cloud;
        return sky;
      }
      return bookShelfPat(x, z);
    });

    // 4. Leaning wooden library ladder on the left bookshelf
    const lx0 = -10.5, lx1 = -13.6;
    chain([[lx0, 6.2, 0.4], [lx1, 6.2, 23.0]], 0.55, 0.5, woodTrim);
    chain([[lx0, 10.6, 0.4], [lx1, 10.6, 23.0]], 0.55, 0.5, woodTrim);
    for (let k = 1; k <= 5; k++) {
      const f = k / 6;
      const rx = lx0 + (lx1 - lx0) * f, rz = 0.4 + 22.6 * f;
      box(rx, 8.4, rz, 0.35, 2.2, 0.3, woodTrim);
    }

    // 5. Little round wooden reading stool & stacked books on the rug
    const g0 = gid; gid = ++nid;
    box(1.5, 2.5, 1.0, 2.2, 1.6, 0.8, books[0]);
    box(1.8, 2.2, 2.2, 1.9, 1.5, 0.7, books[1]);
    box(1.5, 2.4, 3.2, 1.5, 1.3, 0.55, books[3]);
    gid = g0;

    // 6. Soft diagonal golden sunbeam & drifting dust motes from the round opening
    const cBeam = hx("#fff4bd"), cMote = hx("#fffdf0");
    for (let i = 0; i < 6; i++) {
      const bx0 = -1.5 + i * 1.1;
      const bz0 = 15.0 - i * 1.5;
      const p = scr(bx0, -10.5 + i * 1.4, bz0);
      dots.push([p[0], p[1], p[2] + 6, cBeam]);
    }
    for (let i = 0; i < 10; i++) {
      const u = ((t + i * 5) % N) / N;
      const mx = -2.0 + Math.sin(u * Math.PI * 2 + i * 1.7) * 4.2 + (i % 3) * 1.4;
      const my = -9.5 + (i % 5) * 2.5 + Math.cos(u * Math.PI * 2 + i) * 1.5;
      const mz = 4.0 + u * 16.0;
      const p = scr(mx, my, mz);
      if ((t + i * 3) % 12 < 9) dots.push([p[0], p[1], p[2] + 10, i % 2 ? cMote : cBeam]);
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
return bg_cozy_library_iso;
},
function(){
const bg_dungeon_corridor_iso = (() => {
  // 石造りの迷宮　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 18, 36], L = [245, 224, 190];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.48)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#181326");

  const stone = ramp("#66687d", 0.52);
  const stoneDk = ramp("#414259", 0.56);
  const stoneWarm = ramp("#967a63", 0.44);
  const stoneLit = ramp("#c2935e", 0.36);
  const moss = ramp("#437345", 0.50);
  const abyss = flat("#141224");
  const iron = ramp("#3d3b4a", 0.54);
  const wood = ramp("#6b402a", 0.50);
  const puddle = flat("#3e5078");
  const puddleWarm = flat("#d99c52");
  const flameOrg = flat("#ff5f1f"), flameMid = flat("#ffae2b"), flameCore = flat("#fff4a3");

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

  function brickPat(u, z, warmDist, flk) {
    const row = Math.floor(z / 4.0);
    const stag = (row & 1) * 3.5;
    const mortar = (Math.abs((z % 4.0)) < 0.55) || (Math.abs(((u + 20 + stag) % 7.0)) < 0.55);
    if (z > 26.2 && Math.sin(u * 1.1) > 0.1) return moss;
    if (mortar) return (z < 7.0 && Math.sin(u * 0.9) > 0.25) ? moss : stoneDk;
    if (warmDist < 5.2 + flk) return stoneLit;
    if (warmDist < 9.5 + flk * 1.4) return stoneWarm;
    return ((row + Math.floor((u + 20 + stag) / 7.0)) & 1) ? stone : stoneDk;
  }

  function build(t) {
    const H = 16;
    const ph = (t / N) * Math.PI * 2;
    const flk = Math.sin(ph * 4.0) * 1.2 + Math.cos(ph * 7.0) * 0.6;

    // 1. Flagstone dungeon floor with mossy cracks & torchlit puddle
    box(0, 0, -2.2, H, H, 2.4, stoneDk, (x, y, z, nz) => {
      if (nz > 0.5) {
        const dp = Math.hypot(x - 4.5, y - 5.5);
        if (dp < 4.5) return (dp < 2.2 && flk > 0.2) ? puddleWarm : puddle;
        const seam = Math.abs((x + 16) % 6.4) < 0.5 || Math.abs((y + 16) % 6.4) < 0.5;
        if (seam) return (Math.sin(x + y) > 0.5 ? moss : stoneDk);
        const dt1 = Math.hypot(x + 12, y - 6), dt2 = Math.hypot(x - 6, y + 12);
        if (Math.min(dt1, dt2) < 9.5 + flk) return stoneWarm;
        return ((Math.floor((x + 16) / 6.4) + Math.floor((y + 16) / 6.4)) & 1) ? stone : stoneDk;
      }
      return z < -3.0 ? stoneDk : stone;
    });

    // 2. Back-left mossy stone wall with dark arched corridor doorway
    box(-15.2, 0, 14.2, 1.0, H, 14.6, stone, (x, y, z, nz) => {
      if (nz > 0.5 || x < -15.4 || y > 15.1) return stoneDk;
      const dy = y + 3.5;
      const inArch = (z < 11.5 && Math.abs(dy) < 4.8) || (z >= 11.5 && Math.hypot(dy, z - 11.5) < 4.8);
      if (inArch) return abyss;
      const rimArch = (z < 11.5 && Math.abs(dy) < 6.4) || (z >= 11.5 && Math.hypot(dy, z - 11.5) < 6.4);
      if (rimArch) return stoneDk;
      return brickPat(y, z, Math.hypot(y - 7.5, z - 17.5), flk);
    });

    // 3. Back-right mossy stone wall with glowing second torch
    box(0, -15.2, 14.2, H, 1.0, 14.6, stone, (x, y, z, nz) => {
      if (nz > 0.5 || y < -15.4 || x > 15.1) return stoneDk;
      return brickPat(x, z, Math.hypot(x - 4.5, z - 17.5), flk);
    });

    // Cute mossy stone block debris in front corner
    ell(11.5, -9.5, 1.2, 2.6, 2.2, 1.6, stoneDk, (x, y, z, nz) => nz > 0.5 ? moss : stoneDk);
    ell(-10.0, 12.2, 0.9, 2.2, 2.0, 1.2, moss);

    // 4. Two iron-bracket wall torches + flickering layered flames
    const torches = [[-13.0, 7.5, 14.5], [4.5, -13.0, 14.5]];
    strong = true;
    for (let k = 0; k < 2; k++) {
      const [tx, ty, tz] = torches[k];
      box(tx, ty, tz, 0.75, 0.75, 2.6, wood);
      box(tx, ty, tz + 2.2, 1.15, 1.15, 0.65, iron);
      const sway = Math.sin(ph * 3 + k * 2.1) * 0.55;
      const fh = 1.0 + Math.sin(ph * 5 + k) * 0.25;
      ell(tx + sway * 0.4, ty, tz + 4.4 * fh * 0.95, 1.5, 1.5, 2.6 * fh, flameOrg);
      ell(tx + sway * 0.6, ty, tz + 4.2, 1.0, 1.0, 1.8, flameMid);
      ell(tx, ty, tz + 3.6, 0.65, 0.65, 0.95, flameCore);
      // Rising sparks
      const u = ((t + k * 14) % 24) / 24;
      const p = scr(tx + Math.sin(u * 6 + k) * 1.2, ty, tz + 6.8 + u * 6.5);
      dots.push([p[0], p[1], p[2] + 8, u < 0.5 ? flameCore[0] : flameOrg[0]]);
    }
    strong = false;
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
return bg_dungeon_corridor_iso;
}
]);
