window.pixelBatch("7461-iso",[
function(){
const bg_pottery_kiln_yard_iso = (() => {
  // 素焼きの壺が並ぶ陽だまりの陶芸工房庭　12fps・48コマ（断面付き3Dアイソメジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 22, 34], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#261822"), WHITE = hx("#ffffff"), SMOKEL = hx("#a8b8cc"), SMOKE = hx("#f4faff"), SUN = hx("#fff2b8");

  let prims = [], smoke = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c.slice();
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const earth = ramp("#7a5846", 0.52), earthDk = flat("#4d3228");
  const flag = ramp("#c6a688", 0.45), flagSun = flat("#f2d6a6"), flagHi = flat("#faeaBE"), mortar = flat("#7c685e");
  const plaster = ramp("#e2cbb0", 0.42), roof = ramp("#b44a32", 0.52), roofDk = flat("#6e2e20");
  const stone = ramp("#9c908a", 0.46), stoneDk = flat("#645a56");
  const brick = ramp("#ab4a30", 0.54), brickDk = flat("#5e241c");
  const clay = ramp("#c86238", 0.52), clayHi = flat("#f8b67c"), clayIn = flat("#4a1b12");
  const wood = ramp("#925630", 0.54), leaf = ramp("#4f8640", 0.50);
  const em0 = flat("#8c2818"), em1 = flat("#e06822"), em2 = flat("#ffbe48");
  const glass = flat("#8ec8ee");

  function pot(cx, cy, z0, r, h, handles, glint) {
    S.grp(() => {
      // Rounded terracotta belly + narrow hollow rim neck
      S.ell(cx, cy, z0 + h * 0.44, r, r, h * 0.48, clay, (x, y, z) => {
        if (glint && x < cx && y > cy && z > z0 + h * 0.4 && z < z0 + h * 0.65) return clayHi;
        if (Math.abs((z - z0) % 3.0) < 0.45) return brick;
        return clay;
      });
      S.tube(cx, cy, z0 + h * 0.68, z0 + h, r * 0.58, r * 0.68, 0.58, z0 + h * 0.72, clay, (x, y, z, inn) => inn ? clayIn : clay);
      if (handles) {
        S.box(cx - r * 0.9, cy, z0 + h * 0.62, 0.55, 0.45, 1.3, clay);
        S.box(cx + r * 0.9, cy, z0 + h * 0.62, 0.55, 0.45, 1.3, clay);
      }
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const ember = (t % 16) < 8;

    // 1. Cutaway 3D isometric courtyard diorama base slab (31x31, thick stone/earth strata)
    S.box(0, 0, 3.0, 15.5, 15.5, 3.0, earth, (x, y, z, _, nz) => {
      if (nz > 0.5) {
        const sun = Math.hypot(x - 1.5, y - 3.5) < 7.2;
        const row = Math.floor((y + 16) / 4.2);
        const shift = (row % 2) * 2.5;
        if (Math.abs((y + 16) % 4.2) < 0.42 || Math.abs((x + 16 + shift) % 5.0) < 0.42) return mortar;
        if (sun) return ((Math.round(x + y) % 5) === 0) ? flagHi : flagSun;
        return flag;
      }
      if (z > 4.9) return stone;
      if (z < 1.2) return earthDk;
      if (Math.abs(Math.sin(x * 0.5 + y * 0.5) + z * 0.25) < 0.22) return earthDk;
      return earth;
    });

    // 2. Low stone courtyard back wall along -X & -Y edges
    S.grp(() => {
      S.box(-14.2, 6.2, 9.2, 1.2, 9.0, 3.4, stone, (x, y, z) => (Math.abs(z % 2.5) < 0.38 || Math.abs((y + Math.floor(z / 2.5) * 2) % 4.0) < 0.38) ? stoneDk : stone);
      S.box(-14.2, 6.2, 12.8, 1.5, 9.2, 0.45, stone);
    });

    // 3. Pottery workshop plaster corner building & sloping terracotta tile roof (back-left: -X, -Y)
    S.line_(() => {
      S.box(-9.2, -9.8, 11.4, 6.2, 5.2, 5.4, plaster, (x, y, z) => (y > -4.8 && Math.abs(x + 9.0) < 2.1 && z > 9.2 && z < 13.4) ? glass : plaster);
      // Small wooden casement sill
      S.box(-9.0, -4.4, 9.0, 2.4, 0.6, 0.35, wood);
      // Sloping pitched terracotta roof planes!
      S.pl([
        [0, 0, -1, -16.6],
        [0, 0.45, 0.89, 17.8],
        [0, -0.45, 0.89, 25.0],
        [1, 0, 0, -2.5],
        [-1, 0, 0, 15.6],
        [0, 1, 0, -3.5],
        [0, -1, 0, 15.8]
      ], [-9.2, -9.8, 18.8], 9.0, roof, (x, y) => ((Math.round(x * 1.4) & 1) === 0 ? roofDk : roof));
    });

    // 4. Traditional Brick Kiln dome + tall chimney + flickering amber ember archway (back-right: +X, -Y)
    const brickPat = (x, y, z) => (Math.abs(z % 2.1) < 0.36 || Math.abs((x + y + Math.floor(z / 2.1) * 2) % 3.4) < 0.36) ? brickDk : brick;
    S.line_(() => {
      S.box(6.2, -7.8, 9.2, 5.6, 5.0, 3.2, brick, brickPat);
      S.ell(6.2, -7.8, 12.2, 5.4, 4.8, 4.4, brick, brickPat);
      // Tall brick chimney rising high above kiln
      S.box(7.8, -10.8, 18.5, 2.1, 2.1, 7.6, brick, brickPat);
      S.box(7.8, -10.8, 26.2, 2.6, 2.6, 0.75, stone);
      // Dark kiln firebox archway opening with cozy flickering embers facing courtyard (+Y)
      S.box(5.6, -2.6, 8.2, 2.1, 0.7, 2.2, stone, (x, y, z) => {
        const d = Math.hypot(x - 5.6, z - 7.6);
        if (d < 1.0 + (ember ? 0.35 : 0)) return em2;
        if (d < 1.7) return em1;
        return em0;
      });
      // Stacked firewood logs beside kiln
      for (let k = 0; k < 2; k++) {
        S.box(12.8, -6.5, 6.7 + k * 1.5, 1.4, 2.6, 0.72, wood);
      }
    });

    // 5. Workshop cypress greenery bush accents tucked cleanly on back corners
    S.ball([-13.2, -1.8, 10.6], 3.0, leaf);
    S.ball([-13.0, -3.5, 13.8], 2.2, leaf);
    S.ball([13.2, -12.6, 9.2], 2.6, leaf);
    S.ball([-11.6, 11.4, 7.2], 1.25, leaf);
    S.ball([12.2, 10.4, 7.2], 1.15, leaf);

    // 6. Wooden drying bench on left courtyard holding 2 tiny fresh clay vases
    S.line_(() => {
      S.box(-8.2, 4.8, 9.0, 2.1, 4.8, 0.45, wood);
      for (const dy of [-3.6, 3.6]) {
        S.box(-8.2, 4.8 + dy, 7.3, 1.7, 0.45, 1.35, wood);
      }
      pot(-8.2, 2.8, 9.45, 1.5, 3.6, false, false);
      pot(-8.2, 6.8, 9.45, 1.65, 4.2, true, false);
    });

    // 7. Hero foreground terracotta pottery array (素焼きの壺が並ぶ!)
    const gIdx = Math.floor(t / 12) % 4;
    pot(-2.0, 10.2, 6.0, 2.7, 6.2, true, gIdx === 0);
    pot(3.6, 4.8, 6.0, 3.2, 7.4, false, gIdx === 1);
    pot(6.6, 10.4, 6.0, 2.8, 6.4, true, gIdx === 2);
    pot(10.8, 4.2, 6.0, 2.4, 5.2, false, gIdx === 3);

    // 8. Gently curling white kiln smoke drifting from chimney top into the sky!
    const cp = scr(7.8, -10.8, 28.0);
    for (let i = 0; i < 4; i++) {
      const k = ((t / N) + i * 0.25) % 1;
      const sx = Math.round(cp[0] + k * 9.0 + Math.sin(k * 7 + i) * 1.4);
      const sy = Math.round(cp[1] - k * 14.0);
      const sr = Math.round(1.4 + k * 2.1);
      if (sy > 5 && sx < size - 6) smoke.push([sx, sy, sr]);
    }
    // Sunlit golden dust sparkles drifting gently
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % N;
      if (k < 20) {
        const sp = scr(-4 + i * 7, 5 + (i % 2) * 5, 15 + Math.sin(ph + i) * 2.5);
        sparks.push([sp[0], sp[1]]);
      }
    }
  }

  function render(t) {
    prims = []; smoke = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5.0)) { c = lin[j]; break; }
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
    for (const [cx, cy, r] of smoke) {
      for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= r) buf[y * size + x] = SMOKE;
        else if (d === r + 1 && !buf[y * size + x]) buf[y * size + x] = SMOKEL;
      }
    }
    for (const [sx, sy] of sparks) {
      if (sx >= 3 && sy >= 3 && sx < size - 3 && sy < size - 3 && !buf[sy * size + sx]) buf[sy * size + sx] = SUN;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_pottery_kiln_yard_iso;
},
function(){
const wooden_pull_snail_iso = (() => {
  // 殻がくるくる回るひも引き木製カタツムリ　12fps・48コマ（真2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [46, 24, 28], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#2b191c"), WHITE = hx("#fffef8");

  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }

  let prims = [], stamps = [], puffs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
      if (L < 0.01) return;
      const pm = curM, pt = curT;
      curM = basisZ(dx / L, dy / L, dz / L); curT = [a[0], a[1], a[2]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = pm; curT = pt;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 4), rows, pal]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5];
      if (kk === 0) {
        const rr = q[4], A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rr * rr;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-9) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        let za = -1e9, zb = 1e9;
        if (Math.abs(dz) > 1e-6) {
          za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
          if (za > zb) { const w = za; za = zb; zb = w; }
        } else if (oz < q[2] || oz > q[3]) return false;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, il = 1 / rr;
          hnx = x * il; hny = y * il; hnz = 0;
        }
      } else {
        const w0 = q[4] + kk * (oz - q[2]);
        const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        let za = -1e9, zb = 1e9;
        if (Math.abs(dz) > 1e-6) {
          za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
          if (za > zb) { const w = za; za = zb; zb = w; }
        } else if (oz < q[2] || oz > q[3]) return false;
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

  const wood = ramp("#e0ba88", 0.44), woodRim = ramp("#c68c54", 0.48), woodDk = flat("#7d4f2d");
  const red = ramp("#dc3838", 0.50), hub = ramp("#ecc854", 0.42), hubHi = flat("#fff4a8");
  const blue = ramp("#2e74d4", 0.48);
  const rb = ["#e84242", "#ff8c2c", "#ffe042", "#4cc452", "#3898ee", "#8f5ce0"].map(h => ramp(h, 0.35));
  const facePal = { K: OUT, W: WHITE, P: hx("#f49292"), M: hx("#7d4f2d") };

  const Y_MAT = basisZ(0, 1, 0);
  function yCyl(cx, y0, y1, cz, r, mat, pat) {
    const L = y1 - y0;
    prims.push({ k: 1, M: Y_MAT, t: [cx, y0, cz], id: gid || ++nid, s: strong, c: [0, 0, L * 0.5], bc: [cx, (y0 + y1) * 0.5, cz], q: [0, 0, 0, L, r, 0], r: Math.hypot(r, L * 0.5), mat, pat });
  }
  function wheel(wx, wy, wz, ang) {
    const sp = [];
    for (let k = 0; k < 3; k++) {
      const a = ang + (k * Math.PI * 2) / 3;
      sp.push([Math.cos(a) * 3.1, Math.sin(a) * 3.1]);
    }
    S.grp(() => {
      const wPat = (x, y) => {
        const d2 = x * x + y * y;
        if (d2 < 3.61) return hub;
        for (let k = 0; k < 3; k++) {
          const dx = x - sp[k][0], dy = y - sp[k][1];
          if (dx * dx + dy * dy < 0.52) return hubHi;
        }
        return red;
      };
      yCyl(wx, wy - 1.35, wy + 1.35, wz, 5.1, red, wPat);
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const rotA = ph * 2; // 2 smooth rotations per loop
    const bob = Math.sin(ph * 4) > 0.5 ? 0.7 : 0;

    // 1. Rear & front pairs of chunky red wooden wheels (visible in 3D depth!)
    wheel(-11.0, -5.8, 5.0, rotA);
    wheel(7.5, -5.8, 5.0, rotA);
    // Axles
    S.rod([-11.0, -5.8, 5.0], [-11.0, 5.8, 5.0], 1.1, 1.1, woodRim);
    S.rod([7.5, -5.8, 5.0], [7.5, 5.8, 5.0], 1.1, 1.1, woodRim);

    // 2. Sculpted pale beechwood carriage base, tapered tail & rounded chest
    S.line_(() => {
      S.box(-1.5, 0, 7.6 + bob, 13.8, 4.6, 2.8, wood, (x, y, z) => (Math.abs(Math.sin(z * 1.1 + x * 0.15)) > 0.9 ? woodRim : wood));
      S.ell(-16.0, 0, 8.2 + bob, 4.2, 3.8, 2.9, wood);
      // Curved upright neck rising to smiling round wooden head facing +X!
      S.rod([9.2, 0, 9.0 + bob], [12.5, 0, 20.0 + bob], 4.2, 3.6, wood);
      S.ball([12.8, 0, 21.8 + bob], 5.6, wood);
      // Brass cord eyelet on front chest
      S.ball([12.8, 0, 8.2 + bob], 1.25, hub);
    });
    // Painted button eye, rosy cheek & happy smile on head left-front face
    S.stamp([14.2, 4.8, 22.8 + bob], [
      "WK.",
      "KK.",
      "P.."
    ], facePal, 4);
    S.stamp([17.6, 1.4, 21.0 + bob], [
      "M.M",
      ".M."
    ], facePal, 4);

    // 3. Cute wooden antennae stalks with glossy red wooden balls
    const sway = Math.sin(ph * 2) * 1.0;
    S.line_(() => {
      S.rod([12.2, 2.2, 26.2 + bob], [13.2 + sway * 0.5, 3.8, 33.8 + bob], 0.9, 0.75, woodRim);
      S.ball([13.2 + sway * 0.5, 3.8, 34.8 + bob], 2.1, red);
      S.rod([12.8, -2.2, 26.2 + bob], [14.8 + sway, -3.5, 33.2 + bob], 0.9, 0.75, woodRim);
      S.ball([14.8 + sway, -3.5, 34.2 + bob], 2.1, red);
    });

    // 4. Iconic Rotating Rainbow Spiral Wooden Shell! (axis along Y so circular spiral faces front-left!)
    const sx = -4.5, sz = 20.0 + bob, sR = 11.4;
    const shellPat = (lx, ly, lz) => {
      const d2 = lx * lx + ly * ly;
      if (d2 > 96.04 || (lz > 0.6 && lz < 5.6 && d2 > 88.36)) return woodRim;
      if (d2 < 3.24) return hub;
      const r = Math.sqrt(d2);
      const th = Math.atan2(ly, lx) + rotA;
      let w = (th * 0.1591549 + r * 0.145) % 1;
      if (w < 0) w += 1;
      if (w < 0.04 && d2 > 4.84) return woodDk;
      return rb[(w * 6) | 0];
    };
    S.line_(() => {
      yCyl(sx, -3.6, 3.6, sz, sR, woodRim, shellPat);
    });

    // 5. Foreground red wooden wheels!
    wheel(-11.0, 5.8, 5.0, rotA);
    wheel(7.5, 5.8, 5.0, rotA);

    // 6. Blue braided pull cord sagging forward-right to round blue pull bead knob!
    const knobZ = 10.6 + Math.sin(ph * 2) * 1.6;
    const pts = [
      [13.4, 0, 8.2 + bob],
      [19.2, -1.8, 6.2 + Math.sin(ph * 2) * 0.6],
      [25.6, -4.0, knobZ]
    ];
    S.line_(() => {
      for (let i = 1; i < pts.length; i++) S.rod(pts[i - 1], pts[i], 0.85, 0.85, blue);
      S.ball([26.2, -4.2, knobZ], 2.3, blue);
    });

    // Cute tiny dust puffs rolling behind rear wheel
    const pf = t % 16;
    if (pf < 10) {
      const p0 = scr(-17.5 - pf * 0.35, 3.5, 2.5 + pf * 0.28);
      puffs.push([p0[0], p0[1], pf < 5 ? 1 : 0]);
    }
  }

  function render(t) {
    prims = []; stamps = []; puffs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const n = prims.length;
    for (let pi = 0; pi < n; pi++) {
      const p = prims[pi];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.12 + 1, ry = K * p.r * 1.00 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = row + x;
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
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (!col[i]) continue;
        let c = col[i];
        const di = dep[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > di + (hard[j] ? 0.8 : 5.0)) { c = lin[j]; break; }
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
    for (const [sx, sy, tol, rows, pal] of stamps) {
      const h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k]; if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j;
        if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3 && col[y * size + x] && dep[y * size + x] <= tol) buf[y * size + x] = pal[ch];
      }
    }
    const dustC = hx("#eef0f8"), dustL = hx("#b6b4c8");
    for (const [px0, py0, r] of puffs) {
      for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        const x = px0 + dx, y = py0 + dy;
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= r) buf[y * size + x] = dustC;
        else if (d === r + 1 && !buf[y * size + x]) buf[y * size + x] = dustL;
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
return wooden_pull_snail_iso;
},
function(){
const rowing_ergometer_pull_iso = (() => {
  // 室内用ローイングマシン（漕艇器）　12fps・36コマ（真2:1アイソメ3D）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [20, 22, 34], L = [235, 245, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#191b28");

  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }

  let prims = [], lines = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
      if (L < 0.01) return;
      const pm = curM, pt = curT;
      curM = basisZ(dx / L, dy / L, dz / L); curT = [a[0], a[1], a[2]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = pm; curT = pt;
    },
    ball(p, r, mat) { add(2, { c: p, e: [r, r, r], r, mat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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

  const frame = ramp("#333b50", 0.56), seatMat = ramp("#282e40", 0.58);
  const silver = ramp("#a8b4cc", 0.52), railTop = flat("#dde6f4");
  const fanDark = flat("#161a26"), fanMid = flat("#3e4c66"), fanHi = flat("#9eb0cc");
  const cyan = ramp("#349ae0", 0.48), lcdBg = flat("#1a4854"), lcdBar = flat("#66f2dc");

  function build(t) {
    const q = t / N;
    const pull = 0.5 + 0.5 * Math.sin(q * Math.PI * 2);
    const fanAng = q * Math.PI * 2 * 3 + Math.sin(q * Math.PI * 2) * 1.1;

    // 1. Rear T-shaped stabilizer foot & pedestal leg (+X end)
    S.line_(() => {
      S.box(16.5, 0, 1.4, 1.5, 7.6, 1.2, frame);
      S.rod([16.5, 0, 2.2], [14.6, 0, 12.2], 1.65, 1.65, frame);
      // Front wide T-stabilizer foot with caster wheels (-X end)
      S.box(-14.0, 0, 1.4, 1.8, 8.8, 1.2, frame);
      S.ball([-14.0, -8.8, 1.5], 1.6, silver);
      S.ball([-14.0, 8.8, 1.5], 1.6, silver);
      // Forked front legs cradling the flywheel drum
      S.rod([-14.0, -6.5, 2.4], [-13.5, -4.5, 16.5], 1.35, 1.2, frame);
      S.rod([-14.0, 6.5, 2.4], [-13.5, 4.5, 16.5], 1.35, 1.2, frame);
      S.rod([-14.0, 0, 2.2], [-8.5, 0, 13.0], 1.5, 1.5, frame);
    });

    // 2. Long black monorail slide beam with bright brushed-silver aluminum top glide track
    const seatX = -3.0 + pull * 13.5;
    S.line_(() => {
      S.box(1.5, 0, 12.2, 13.6, 2.0, 1.35, frame, (x, y, z) => {
        if (z > 13.1 && Math.abs(x - seatX) < 2.2) return railTop;
        if (z > 12.8) return silver;
        return frame;
      });
      // Angled twin footrest stretcher plates beside flywheel with cyan heel straps
      for (const sgn of [-1, 1]) {
        S.box(-7.5, sgn * 4.5, 11.2, 2.0, 1.8, 4.0, frame);
        S.box(-6.8, sgn * 4.5, 12.5, 2.2, 1.9, 0.55, cyan);
      }
    });

    // 3. Large circular brushed-silver flywheel fan housing & spinning fan blades!
    const fanPat = (lx, ly, lz) => {
      const r = Math.hypot(lx, ly);
      if (r > 7.4 || (lz > 0.7 && lz < 5.1 && r > 7.2)) return silver;
      // Static radial cage ribs over spinning blades!
      const a0 = Math.atan2(ly, lx);
      if (r > 2.3 && Math.abs(Math.sin(a0 * 3)) < 0.14) return silver;
      if (r < 2.3) return silver;
      const b = Math.sin((a0 + fanAng) * 6);
      if (b > 0.35) return fanHi;
      if (b > -0.2) return fanMid;
      return fanDark;
    };
    S.line_(() => {
      S.rod([-13.5, -2.9, 17.5], [-13.5, 2.9, 17.5], 9.0, 9.0, silver, fanPat);
      // Cyan damper lever tab on front rim
      S.box(-17.0, 3.3, 14.5, 1.0, 0.8, 2.6, cyan);
      // Sprocket chain exit chute facing +X rail
      S.box(-5.2, 0, 17.5, 2.4, 1.8, 1.8, frame);
    });

    // 4. Curved monitor neck arm & tilted glowing cyan LCD performance monitor
    S.line_(() => {
      S.rod([-11.2, -1.2, 24.5], [-6.8, -1.2, 32.5], 1.25, 1.1, frame);
      S.box(-5.8, -1.2, 33.8, 1.6, 3.8, 3.6, frame, (x, y, z) => {
        if (x > -4.6 && Math.abs(y + 1.2) < 2.9 && Math.abs(z - 33.8) < 2.5) {
          const barH = Math.floor(pull * 3) + 1;
          if (Math.abs((y + 3.0) % 1.4) < 0.5 && z < 32.0 + barH * 0.9) return lcdBar;
          return lcdBg;
        }
        return frame;
      });
    });

    // 5. Sliding ergonomic black padded saddle & roller carriage
    S.line_(() => {
      S.box(seatX, 0, 13.0, 2.8, 2.5, 1.5, frame);
      S.box(seatX, 0, 15.6, 3.6, 4.4, 1.2, seatMat);
    });

    // 6. Taut metallic chain drive pulling ergonomic cyan T-handle back & forth!
    const handleX = -3.8 + pull * 15.8;
    const handleZ = 20.6 + (1 - pull) * 1.4;
    lines.push([scr(-5.0, 0, 18.2), scr(handleX - 0.8, 0, handleZ)]);
    S.line_(() => {
      S.rod([handleX - 0.8, 0, handleZ], [handleX, -1.6, handleZ], 0.55, 0.55, silver);
      S.rod([handleX - 0.8, 0, handleZ], [handleX, 1.6, handleZ], 0.55, 0.55, silver);
      // Wide padded cyan athletic T-grip bar aligned along Y axis!
      S.rod([handleX + 0.4, -5.6, handleZ], [handleX + 0.4, 5.6, handleZ], 1.25, 1.25, cyan);
    });
  }

  function render(t) {
    prims = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const linkA = hx("#f2f6ff"), linkB = hx("#364258");
    for (const [a, b] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + 4) {
            buf[i] = ((k + Math.floor(t / 2)) & 1) ? linkA : linkB;
            if (!col[i]) col[i] = buf[i];
          }
        }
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
return rowing_ergometer_pull_iso;
},
function(){
const dutch_wooden_clogs_iso = (() => {
  // チューリップ模様の黄色いオランダ木靴（一足）　12fps・36コマ（真2:1アイソメ3D）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 24, 16], L = [255, 250, 212];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#2b1c14"), SP0 = hx("#d4a228"), SP1 = hx("#fff29c");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], ticks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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

  const yel = ramp("#f4ca32", 0.45), yelSole = ramp("#d29618", 0.48), inner = ramp("#6e3c1c", 0.56);
  const red = ramp("#e03c38", 0.42), green = ramp("#3ea048", 0.45), whiteGlint = flat("#fff8ba");

  function tulipPat(x, y, z) {
    // Painted Dutch red tulip blossom + green stem & twin leaves on upper vamp & outer side!
    const onSide = y > 2.2 || Math.abs(x - 4.0) < 4.5;
    if (onSide && z > 2.5 && z < 11.5) {
      // Red 3-petal tulip blossom facing top-front vamp!
      const dx = x - 4.8, dz = z - 7.8;
      if (Math.hypot(dx * 0.85, dz * 0.82) < 2.5 && !(dz > 1.2 && Math.abs(dx) < 0.7)) return red;
      // Green curved stem
      if (Math.abs(dx + 0.1) < 0.65 && z >= 2.8 && z <= 6.2) return green;
      // Twin emerald leaves
      if (Math.hypot(dx + 2.2, (z - 4.4) * 1.1) < 1.7) return green;
      if (Math.hypot(dx - 2.2, (z - 4.4) * 1.1) < 1.7) return green;
    }
    // Red rim dots along heel collar
    if (x < -1.5 && z > 9.4 && z < 11.2 && (Math.round(x + y) % 3 === 0)) return red;
    // Glossy toe sheen highlight
    if (x > 9.0 && z > 5.0) return whiteGlint;
    if (z < 2.2) return yelSole;
    return yel;
  }

  function clog(cx, cy, cz, tiltY, yawZ) {
    S.grp(() => {
      S.rot(mul(Rz(yawZ), Ry(tiltY)), [0, 0, 0], [cx, cy, cz]);
      // Thick rounded wooden sole & heel base
      S.ell(-2.5, 0, 2.2, 8.8, 5.4, 2.3, yelSole);
      S.ell(5.5, 0, 2.6, 6.2, 4.9, 2.4, yelSole);
      // Chunky heel collar wrapping around dark carved interior opening
      S.ell(-5.5, 0, 6.2, 6.6, 5.5, 5.6, yel, tulipPat);
      // Smooth plump arched wooden instep tapering toward upturned toe
      S.ell(2.6, 0, 6.0, 8.2, 5.2, 4.6, yel, tulipPat);
      // Iconic upturned pointed Dutch klomp toe!
      S.ell(10.8, 0, 6.8, 5.2, 3.4, 2.7, yel, tulipPat);
      S.ell(14.5, 0, 9.2, 2.3, 1.6, 1.8, yel, tulipPat);
      // Deep carved hollow wooden ankle cavity
      S.ell(-4.8, 0, 10.6, 4.7, 3.5, 2.3, inner);
      S.end();
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounceL = Math.max(0, Math.sin(ph));
    const bounceR = Math.max(0, Math.sin(ph + Math.PI));

    // Back-left clog (hopping slightly & angled slightly outward)
    clog(-2.5, -8.5, 0.5 + bounceL * 7.0, -0.14 + Math.sin(ph) * 0.24, -0.15);
    // Front-right hero clog (alternating cheerful clatter-tap!)
    clog(2.5, 8.0, 0.5 + bounceR * 7.0, -0.14 + Math.sin(ph + Math.PI) * 0.24, 0.12);

    // Subtle clatter-tap impact ticks beside landing sole
    if (bounceL < 0.15) {
      const s0 = scr(-10, -13, 1); ticks.push([s0[0], s0[1], SP0], [s0[0] - 2, s0[1] - 2, SP1]);
      const s1 = scr(13, -12, 2); ticks.push([s1[0], s1[1], SP0], [s1[0] + 2, s1[1] - 2, SP1]);
    }
    if (bounceR < 0.15) {
      const s0 = scr(-10, 13, 1); ticks.push([s0[0], s0[1], SP0], [s0[0] - 2, s0[1] - 2, SP1]);
      const s1 = scr(14, 11, 2); ticks.push([s1[0], s1[1], SP0], [s1[0] + 2, s1[1] - 2, SP1]);
    }
  }

  function render(t) {
    prims = []; ticks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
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
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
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
    for (const [tx, ty, c] of ticks) {
      if (tx >= 3 && ty >= 3 && tx < size - 3 && ty < size - 3 && !buf[ty * size + tx]) buf[ty * size + tx] = c;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dutch_wooden_clogs_iso;
},
function(){
const rooibos_red_glass_iso = (() => {
  // 琥珀紅に澄む南アフリカのルイボス茶杯　12fps・48コマ（真2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 58, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 22, 42], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#291926"), WHITE = hx("#ffffff"), MIST = hx("#f4f8ff"), MISTL = hx("#9aa6c4");

  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }

  let prims = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
      if (L < 0.01) return;
      const pm = curM, pt = curT;
      curM = basisZ(dx / L, dy / L, dz / L); curT = [a[0], a[1], a[2]];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
      curM = pm; curT = pt;
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 6 + N) % 13 >= 9) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.9) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    }
  };

  const LX = -0.30, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.34 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    hin = false;
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-6) {
      za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
    } else if (oz < q[2] || oz > q[3]) return false;
    const lo = sa > za ? sa : za;
    let s;
    if (sb >= zb) {
      if (zb < lo) return false;
      s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      if (p.k === 3) {
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
          const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
        }
      }
    } else {
      if (sb < lo) return false;
      s = sb;
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      const l = Math.hypot(x, y, kk * r) || 1;
      hnx = x / l; hny = y / l; hnz = -kk * r / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const glass = ramp("#c0d6ec", 0.42), glassHi = flat("#ffffff"), glassEdge = flat("#7a8eb0");
  const teaTop = ramp("#e86c22", 0.35), teaMid = ramp("#b4241e", 0.54), teaGlow = flat("#ffae44"), teaDeep = flat("#5c1016");
  const twig = ramp("#6e2a18", 0.50);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const ripple = Math.sin(ph * 2) * 0.6;

    // 1. Thick clear borosilicate glass base slab refracting amber light!
    S.cyl(0, 0, 0, 4.4, 11.4, 12.6, glass, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z > 2.2 && r < 7.8) return teaMid;
      if (z > 3.2 && r < 5.5) return teaGlow;
      if (x < -4.0 && y > 4.0) return glassHi;
      return glass;
    });

    // 2. Main tapered clear glass mug wall containing luminous ruby-amber rooibos tea!
    S.line_(() => {
      S.tube(0, 0, 4.0, 29.0, 12.4, 14.0, 1.55, 22.8, glass, (x, y, z, inn) => {
        // Inside top liquid meniscus!
        if (inn && z <= 23.0) {
          const sh = Math.sin(x * 0.4 + ph * 2);
          if (Math.hypot(x + 2.5, y - 3.5) < 4.0 && sh > 0.35) return teaGlow;
          return teaTop;
        }
        // Inside upper clear glass wall above liquid
        if (inn) return glass;
        // Top thick clear glass rim
        if (z > 28.4) return (x < 0 && y > 0) ? glassHi : glass;
        // Clear upper air band above tea line
        if (z > 23.2) {
          if (y > 9.0 && x < -4.0) return glassHi;
          return glass;
        }
        // Side wall: thick glowing amber glass refraction + crisp left glass streak!
        const ang = Math.atan2(y, x);
        // Vertical glossy highlight along front-left curve
        if (ang > 2.05 && ang < 2.28 && z > 6.5 && z < 26.5) return glassHi;
        if (ang > 2.38 && ang < 2.52 && z > 8.5 && z < 21.0) return glass;
        // Right subtle glass rim edge
        if (ang < 0.05 && ang > -0.2) return glassEdge;
        // Deep luminous ruby core inside glass body!
        if (z < 8.5) return teaDeep;
        const glow = Math.exp(-Math.pow((x + 2.0) / 7.0, 2) - Math.pow((z - 16.5) / 5.5, 2));
        if (glow > 0.62) return teaGlow;
        if (glow > 0.25) return teaTop;
        return teaMid;
      });
    });

    // 3. Delicate swaying rooibos needle twig floating directly on top meniscus!
    S.rod([-3.5 + ripple, 2.2, 23.4], [4.5 + ripple, -1.8, 23.5], 0.55, 0.45, twig);
    S.rod([0.5 + ripple, 0.2, 23.4], [-1.5 + ripple, -2.5, 23.6], 0.42, 0.35, twig);
    S.rod([2.2 + ripple, -0.6, 23.4], [4.0 + ripple, 2.2, 23.5], 0.4, 0.3, twig);

    // 4. Curved clear glass C-handle emerging cleanly on the right-front side (+X axis)!
    const hp = [
      [13.4, -1.5, 24.5],
      [18.8, -1.5, 23.0],
      [21.6, -1.5, 17.5],
      [20.2, -1.5, 10.8],
      [13.0, -1.5, 7.6]
    ];
    S.line_(() => {
      for (let i = 1; i < hp.length; i++) S.rod(hp[i - 1], hp[i], 1.75, 1.75, glass, (x, y, z) => (z > 0.8 && i < 3) ? glassHi : glass);
    });

    // 5. Three delicate curling wisps of white steam rising cleanly above the mug!
    S.steam([-6.0, 3.0, 32.0], 14, t, 0);
    S.steam([0.0, 0.0, 33.5], 16, t, 1);
    S.steam([6.0, -3.0, 32.0], 13, t, 2);
  }

  function render(t) {
    prims = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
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
    for (const [mx, my] of mist) {
      if (mx < 4 || my < 4 || mx >= size - 4 || my >= size - 4) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (my + dy) * size + (mx + dx);
        if (!buf[j]) buf[j] = MISTL;
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 4 && my >= 4 && mx < size - 4 && my < size - 4) buf[my * size + mx] = MIST;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rooibos_red_glass_iso;
},
function(){
const amber_insect_pendant_iso = (() => {
  // 琥珀の中に小さな羽虫が眠る雫ペンダント　12fps・48コマ（真2:1アイソメ3D透過屈折）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 41, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [46, 18, 12], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#2a1612"), WHITE = hx("#ffffff"), SPK = hx("#ffde66");
  const AMBER = [hx("#541c08"), hx("#87320c"), hx("#bd5612"), hx("#e6861c"), hx("#ffb632"), hx("#ffde66"), hx("#fff6b4")];
  const IN0 = hx("#30140a"), IN1 = hx("#582510"), IN2 = hx("#843d18");
  const WG0 = hx("#e09b28"), WG1 = hx("#ffea88"), BUB = hx("#fff9d4");
  const silver = ramp("#b4c2d8", 0.52);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function rod(a, b, r0, r1, mat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
    if (L < 0.01) return;
    const pm = curM, pt = curT;
    const R = basisZ(dx / L, dy / L, dz / L);
    if (pm) {
      const wa = world(a[0], a[1], a[2]);
      curM = mul(pm, R);
      curT = wa;
    } else {
      curM = R; curT = [a[0], a[1], a[2]];
    }
    add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat });
    curM = pm; curT = pt;
  }

  // Precomputed 3D teardrop cabochon implicit radius profile (z in [-18..20], bulbous at z=-8, pointed at z=+20)
  const TEAR_R = new Float32Array(40);
  const TEAR_INV = new Float32Array(40);
  for (let zi = 0; zi < 40; zi++) {
    const z = zi - 19;
    const t = (20 - z) / 38;
    const r = (t > 0 && t < 1) ? 13.0 * Math.pow(t, 0.62) * (t > 0.64 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.64) / 0.36, 2))) : 1.0) : 0;
    TEAR_R[zi] = r;
    TEAR_INV[zi] = r > 0.2 ? 1 / (r * r) : 0;
  }
  function tearRadius(z) {
    const idx = Math.round(z + 19);
    return (idx >= 0 && idx < 40) ? TEAR_R[idx] : 0;
  }

  // Check if interior 3D point hits fossilized winged insect inside amber core!
  function insectAt(u, v, z) {
    // u = face horizontal (-x/+x), v = face depth toward viewer, z = vertical (centered around z=-5)
    const iz = z + 5.0;
    // Outstretched translucent amber-veined wings slightly recessed at v ~ 0
    if (Math.abs(v) < 2.2) {
      const au = Math.abs(u);
      if (au > 1.5 && au < 8.8 && iz > -0.5 && iz < 6.2) {
        const wy = 2.0 + (au - 1.5) * 0.45;
        if (Math.abs(iz - wy) < 2.2 - (au - 1.5) * 0.14) return ((Math.round(u + iz) & 1) === 0) ? WG1 : WG0;
      }
      // Slender prehistoric legs
      if (au > 1.2 && au < 6.5 && iz > -6.5 && iz < 4.0) {
        if (Math.abs(iz + (au - 1.0) * 1.1) < 0.65) return IN1;
        if (Math.abs(iz - 0.2 + (au - 1.0) * 0.25) < 0.55 && au < 5.5) return IN1;
        if (Math.abs(iz - 2.0 - (au - 1.0) * 0.6) < 0.5 && au < 4.2) return IN1;
      }
    }
    // Segmented dark-umber head, thorax & elongated abdomen
    if (Math.abs(v) < 2.6 && iz >= -7.8 && iz <= 3.5) {
      const w = iz > 1.2 ? 1.15 : (iz > -1.5 ? 1.85 : (iz > -5.5 ? 1.35 : 0.7));
      if (Math.abs(u - iz * 0.08) <= w) {
        return (Math.round(iz) % 2 === 0 && Math.abs(u) < 0.7) ? IN2 : IN0;
      }
    }
    return 0;
  }

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hitCyl(p, X0, Y0) {
    const M = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
    const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-6) {
      za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
    } else if (oz < q[2] || oz > q[3]) return false;
    const lo = sa > za ? sa : za;
    if (sb >= zb) {
      if (zb < lo) return false;
      hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
    } else {
      if (sb < lo) return false;
      hs = sb;
      const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
      hnx = x / l; hny = y / l; hnz = -kk * r / l;
    }
    return true;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const swing = Math.sin(ph) * 0.17;
    const spin = Math.sin(ph) * 0.24;
    const luster = Math.sin(ph * 2) * 8.0;
    const pivot = [0, 0, 27];
    // Orient broad face toward viewer (+x, +y diagonal = Rz(-pi/4) then swing!)
    const M = mul(Rz(-Math.PI * 0.25 + spin), Ry(swing));
    const T = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]),
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]),
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2])
    ];
    curM = M; curT = T;

    // 1. Ornate sterling silver teardrop bail cap, eyelet loop & side prong curls
    gid = ++nid;
    // Hanging eyelet loop ring (8 crisp segments)
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
      rod([Math.cos(a0) * 3.0, 0, 26.8 + Math.sin(a0) * 3.0], [Math.cos(a1) * 3.0, 0, 26.8 + Math.sin(a1) * 3.0], 0.95, 0.95, silver);
    }
    // Sculpted silver bail cap gripping pointed top of amber teardrop
    rod([0, 0, 23.6], [0, 0, 15.8], 2.1, 5.8, silver);
    // Side decorative claw prongs hugging amber shoulder
    rod([-4.2, 1.4, 17.6], [-6.2, 2.0, 14.2], 0.85, 0.65, silver);
    rod([4.2, 1.4, 17.6], [6.2, 2.0, 14.2], 0.85, 0.65, silver);
    rod([-4.2, -1.4, 17.6], [-6.2, -2.0, 14.2], 0.85, 0.65, silver);
    rod([4.2, -1.4, 17.6], [6.2, -2.0, 14.2], 0.85, 0.65, silver);
    gid = 0;

    // Sparkles winking on amber heart & silver rim
    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 4) % N) / 6)];
    if (s1 > 0) sparks.push([...scr(-7.8, 4.0, 4.2), s1 - 1]);
    const s2 = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(((t + 26) % N) / 6)];
    if (s2 > 0) sparks.push([...scr(8.2, 4.0, -8.5), s2 - 1]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 2. Ray-step the plump translucent 3D teardrop amber cabochon & enclosed insect! (tight bbox + fast analytic reject)
    const ldx = M[0] + M[3] + M[6], ldy = M[1] + M[4] + M[7], ldz = M[2] + M[5] + M[8];
    const bc = world(0, 0, 0);
    const sbx = OX + K * (bc[0] - bc[1]), sby = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const xMin = Math.max(3, Math.floor(sbx - 16 * K)), xMax = Math.min(size - 4, Math.ceil(sbx + 16 * K));
    const yMin = Math.max(3, Math.floor(sby - 22 * K)), yMax = Math.min(size - 4, Math.ceil(sby + 22 * K));
    const invK = 1 / K;
    const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    const t0 = T[0], t1 = T[1], t2 = T[2];
    for (let y = yMin; y <= yMax; y++) {
      const sy = (y + 0.5 - OY) * invK, row = y * size;
      for (let x = xMin; x <= xMax; x++) {
        const sx = (x + 0.5 - OX) * invK;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ax = X0 - t0, ay = Y0 - t1, az = -t2;
        const ox = m0 * ax + m3 * ay + m6 * az, oy = m1 * ax + m4 * ay + m7 * az, oz = m2 * ax + m5 * ay + m8 * az;
        const rz0 = oz - 1;
        const bDot = -(ox * ldx + oy * ldy + rz0 * ldz) * 0.3333;
        const cx0 = ox + ldx * bDot, cy0 = oy + ldy * bDot, cz0 = rz0 + ldz * bDot;
        if (cx0 * cx0 + cy0 * cy0 + cz0 * cz0 * 0.65 > 196) continue;

        let sHit = -1e9, ins = 0;
        const sStart = bDot + 13, sEnd = bDot - 13;
        for (let s = sStart; s >= sEnd; s -= 1.6) {
          const lx = ox + ldx * s, ly = oy + ldy * s, lz = oz + ldz * s;
          if (lz < -18.2 || lz > 20.0) continue;
          const zi = Math.round(lz + 19);
          const invR2 = TEAR_INV[zi];
          if (!invR2) continue;
          if ((lx * lx + ly * ly * 2.97) * invR2 <= 1.0) {
            if (sHit < -1e8) sHit = s;
            if (lz > -13.2 && lz < 1.8 && Math.abs(lx) < 9.2) {
              const ic = insectAt(lx, ly, lz);
              if (ic) { ins = ic; break; }
            }
          }
        }
        if (sHit < -1e8) continue;
        // Compute local hit position & approximate outward normal for glossy cabochon dome lighting!
        const hx0 = ox + ldx * sHit, hy0 = oy + ldy * sHit, hz0 = oz + ldz * sHit;
        const R = Math.max(0.5, tearRadius(hz0));
        const ry = R * 0.58;
        const dR = (tearRadius(hz0 + 0.5) - tearRadius(hz0 - 0.5));
        let lnx = hx0 / (R * R), lny = hy0 / (ry * ry), lnz = -dR / R;
        const nl = Math.hypot(lnx, lny, lnz) || 1; lnx /= nl; lny /= nl; lnz /= nl;
        const wnx = M[0] * lnx + M[1] * lny + M[2] * lnz;
        const wny = M[3] * lnx + M[4] * lny + M[5] * lnz;
        const wnz = M[6] * lnx + M[7] * lny + M[8] * lnz;
        const lit = (wnx * LX + wny * LY + wnz * LZ) / LL;

        const u = hx0 / R;
        const edge = Math.min(1, Math.max(0, 1 - Math.abs(u)));
        const wave = Math.exp(-Math.pow((hx0 + hz0 * 0.65 - luster) / 5.5, 2));
        let c = AMBER[2];
        if (ins) {
          c = ins;
        } else if (edge < 0.14) {
          c = (u < 0 && hz0 > 0) ? AMBER[3] : AMBER[0];
        } else if (edge < 0.28) {
          c = (u > 0.35 || hz0 < -10) ? AMBER[1] : AMBER[3];
        } else if (lit + wave * 0.45 > 0.85) {
          c = AMBER[6];
        } else if (lit + wave * 0.38 > 0.55) {
          c = AMBER[5];
        } else if (lit > 0.26) {
          c = AMBER[4];
        } else if (lit > -0.02) {
          c = AMBER[3];
        } else {
          c = AMBER[2];
        }
        // Luminous inner golden honey halo behind the trapped insect!
        const inD = Math.hypot(hx0, hz0 + 4.5);
        if (!ins && inD < 7.2 && wave > 0.18 && edge > 0.25) c = inD < 4.5 ? AMBER[6] : AMBER[5];
        // Glossy curved surface specular streak on upper-left cabochon face
        if (!ins && u > -0.68 && u < -0.32 && hz0 > -4 && hz0 < 10 && Math.abs(u + 0.5) < 0.11) c = hz0 > 3 ? WHITE : AMBER[6];
        // Tiny trapped natural air bubbles inside amber!
        if (!ins && ((Math.round(hx0) === 7 && Math.round(hz0) === 2) || (Math.round(hx0) === -6 && Math.round(hz0) === -12))) c = BUB;

        const i = y * size + x;
        dep[i] = X0 + Y0 + 3 * sHit;
        col[i] = c;
        lin[i] = AMBER[0];
        oid[i] = 999;
      }
    }

    // 3. Render silver bail cap, claw prongs & hanging loop over amber
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 1, ry = K * p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hitCyl(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
          const ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
          const nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        const j = col[i - 1] ? i - 1 : col[i + 1] ? i + 1 : col[i - size] ? i - size : col[i + size] ? i + size : 0;
        if (j) buf[i] = oid[j] === 999 ? OUT : silver[0];
      }
    }
    for (const [sx, sy, _, r] of sparks) {
      if (sx >= 3 && sy >= 3 && sx < size - 3 && sy < size - 3) buf[sy * size + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPK : WHITE;
        if (sx - k >= 3) buf[sy * size + sx - k] = c;
        if (sx + k < size - 3) buf[sy * size + sx + k] = c;
        if (sy - k >= 3) buf[(sy - k) * size + sx] = c;
        if (sy + k < size - 3) buf[(sy + k) * size + sx] = c;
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
return amber_insect_pendant_iso;
},
function(){
const azurite_deep_mineral_iso = (() => {
  // 深い群青の結晶が輝く藍銅鉱の原石塊　12fps・48コマ（真2:1アイソメ3D鉱石ブロック）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.58 : dk, D = [12, 16, 56], L = [220, 242, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#151428"), WHITE = hx("#ffffff"), SPK = hx("#92c8ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(o) {
    // Normalize plane normals once at build time so hit() skips Math.hypot per pixel
    const P = o.pl;
    for (let i = 0; i < P.length; i += 4) {
      const l = Math.hypot(P[i], P[i + 1], P[i + 2]) || 1;
      P[i] /= l; P[i + 1] /= l; P[i + 2] /= l; P[i + 3] /= l;
    }
    o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // Sharp monoclinic faceted mineral prism with slanted chisel termination cap!
  function crystal(cx, cy, z0, h, rx, ry, sides, tiltX, tiltY, yaw, mat, pat) {
    curM = mul(Rz(yaw), mul(Ry(tiltY), Rx(tiltX)));
    curT = [cx, cy, z0];
    const pls = [0, 0, -1, 0];
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      const x0 = Math.cos(a0) * rx, y0 = Math.sin(a0) * ry;
      const x1 = Math.cos(a1) * rx, y1 = Math.sin(a1) * ry;
      const ex = x1 - x0, ey = y1 - y0;
      const l = Math.hypot(ex, ey) || 1;
      const nx = ey / l, ny = -ex / l;
      pls.push(nx, ny, -0.06, nx * x0 + ny * y0);
    }
    // Slanted chisel termination roof planes!
    pls.push(0.45, 0.25, 0.86, h * 0.88);
    pls.push(-0.48, -0.22, 0.85, h * 0.86);
    add({ pl: pls, c: [0, 0, h * 0.5], r: Math.hypot(Math.max(rx, ry), h * 0.54), mat, pat });
    curM = null; curT = null;
  }
  function rock(cx, cy, cz, a, b, c, mat, pat) {
    const pls = [
      1, 0, 0.14, cx + a,
      -1, 0, 0.14, -(cx - a),
      0, 1, 0.12, cy + b,
      0, -1, 0.12, -(cy - b),
      0.16, 0.18, 1, cz + c,
      -0.14, -0.16, 1, cz + c * 1.05,
      0, 0, -1, -(cz - c)
    ];
    add({ pl: pls, c: [cx, cy, cz], r: Math.hypot(a, b, c) * 1.04, mat, pat });
  }
  function tw(t, at, p) { const k = (t - at + N) % N; if (k < 8) sparks.push([...scr(p[0], p[1], p[2]), [0, 1, 2, 2, 2, 1, 0, 0][k]]); }

  const LX = -0.30, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl, plen = P.length;
    if (M) {
      for (let i = 0; i < plen; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    } else {
      for (let i = 0; i < plen; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    }
    if (bi < 0) return false;
    hs = hi;
    hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const host = ramp("#60647a", 0.54), hostHi = ramp("#8488a0", 0.42);
  const malachite = ramp("#2ca854", 0.46), malGlint = flat("#84e68e");
  const azur = ramp("#2452cc", 0.62), azurHi = ramp("#3c7cf0", 0.48);
  const sheenA = flat("#dcf2ff"), sheenW = flat("#ffffff");

  function render(t) {
    prims = []; sparks = []; nid = 0;
    const ph = t / N;
    const sw1 = -16 + ph * 56;
    const sw2 = -16 + ((ph + 0.45) % 1) * 56;

    const rockPat = (x, y, z) => {
      // Malachite green mineral veins threading naturally across host rock!
      const v1 = Math.abs((z - 6.0) - Math.sin((x + y) * 0.28) * 2.2);
      if (v1 < 1.1) return (Math.abs((x + y) - (ph * 36 - 18)) < 2.2) ? malGlint : malachite;
      if (x > 6.5 && y < -2.0 && z > 8.5) return malachite;
      if ((Math.round(x * 5 + y * 3 + z * 7) % 13) === 0) return hostHi;
      return host;
    };
    const azPat = (sw, base) => (x, y, z) => {
      const d = Math.abs((x * 0.7 + y * 0.5 + z * 0.8) - sw);
      if (d < 1.15 && z > 6) return sheenW;
      if (d < 2.4 && z > 5) return sheenA;
      if (Math.abs(z % 6.0) < 0.35) return azur; // subtle stepped crystal growth striations
      return base;
    };

    // 1. Rugged sculpted grey host matrix rock block base!
    rock(0, 0, 5.5, 16.5, 14.5, 5.8, host, rockPat);
    rock(-9.5, -5.0, 9.2, 8.2, 7.2, 4.8, host, rockPat);
    rock(9.0, -4.5, 8.6, 8.5, 7.5, 4.6, host, rockPat);
    rock(1.5, 7.2, 6.2, 10.5, 6.5, 4.2, host, rockPat);

    // 2. Heroic deep ultramarine monoclinic azurite crystal cluster!
    // Central towering hero prism
    crystal(-2.0, -2.5, 10.5, 34.0, 6.2, 5.4, 6, 0.08, -0.05, 0.4, azur, azPat(sw1, azurHi));
    // Back-right tall slanted spire
    crystal(9.2, -7.2, 10.0, 29.0, 5.0, 4.6, 5, -0.14, 0.22, 0.9, azur, azPat(sw2, azur));
    // Back-left sharp crystal
    crystal(-10.8, -1.0, 10.0, 24.5, 4.8, 4.2, 5, 0.12, -0.22, 0.2, azur, azPat(sw1 - 5, azur));
    // Foreground jutting smaller crystals perched directly on rock faces!
    crystal(-6.5, 6.2, 8.2, 16.5, 4.2, 3.6, 5, 0.24, -0.18, 0.6, azurHi, azPat(sw2 + 4, azurHi));
    crystal(8.2, 4.5, 8.0, 19.5, 4.5, 4.0, 5, 0.18, 0.24, 1.1, azur, azPat(sw1 + 6, azur));
    crystal(1.8, 7.5, 7.8, 12.0, 3.4, 3.0, 4, 0.30, 0.06, 0.3, azurHi, azPat(sw2, azurHi));

    // Crisp icy-white & sapphire 4-point sparkles winking on sharp terminations
    tw(t, 4, [-2.0, -2.5, 44.5]);
    tw(t, 22, [10.8, -6.5, 38.0]);
    tw(t, 36, [-8.0, 7.2, 24.5]);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.15 + 1, ry = K * p.r * 1.04 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = row + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.0) { c = lin[j]; break; }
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
    for (const [sx, sy, r] of sparks) {
      if (sx >= 3 && sy >= 3 && sx < size - 3 && sy < size - 3) buf[sy * size + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPK : WHITE;
        if (sx - k >= 2) buf[sy * size + sx - k] = c;
        if (sx + k < size - 2) buf[sy * size + sx + k] = c;
        if (sy - k >= 2) buf[(sy - k) * size + sx] = c;
        if (sy + k < size - 2) buf[(sy + k) * size + sx] = c;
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
return azurite_deep_mineral_iso;
},
function(){
const english_horn_cor_anglais_iso = (() => {
  // 梨型の先端が特徴の木管楽器・コールアングレ　12fps・48コマ（真2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [22, 16, 28], L = [245, 240, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#16111c"), NOTE0 = hx("#6e360a"), NOTE1 = hx("#f2b428"), NOTE2 = hx("#ffe268"), NOTE3 = hx("#fff8c4");

  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }

  let prims = [], notes = [], motes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    prims.push(o);
  }
  function rod(a, b, r0, r1, mat, pat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
    if (L < 0.01) return;
    curM = basisZ(dx / L, dy / L, dz / L); curT = [a[0], a[1], a[2]];
    add(1, { c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    curM = null; curT = null;
  }
  function ball(p, r, mat, pat) {
    add(2, { c: p, bc: p, e: [r, r, r], r, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], bc: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  const LX = -0.28, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  const ebony = ramp("#3b3248", 0.56), ebonyHi = flat("#7e7494"), boreDk = flat("#120e18");
  const silver = ramp("#b2bed4", 0.50), cork = ramp("#b87c40", 0.48), reed = ramp("#f0d088", 0.35);

  function noteSprite(x, y, dbl) {
    const put = (px0, py0, c) => {
      px0 = Math.round(px0); py0 = Math.round(py0);
      if (px0 < 4 || py0 < 4 || px0 >= size - 4 || py0 >= size - 4) return;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (py0 + dy) * size + (px0 + dx);
        if (!buf[j]) buf[j] = NOTE0;
      }
      buf[py0 * size + px0] = c;
    };
    const head = (cx, cy) => {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx * 0.45 + dy * dy <= 1.9) put(cx + dx, cy + dy, dy < 0 && dx < 1 ? NOTE3 : NOTE2);
      }
    };
    head(x, y);
    for (let k = 0; k <= 6; k++) put(x + 2, y - k, NOTE2);
    if (dbl) {
      head(x + 6, y - 1);
      for (let k = 0; k <= 6; k++) put(x + 8, y - 1 - k, NOTE1);
      for (let k = 2; k <= 8; k++) { put(x + k, y - 6 - (k > 5 ? 1 : 0), NOTE3); put(x + k, y - 5 - (k > 5 ? 1 : 0), NOTE1); }
    } else {
      put(x + 3, y - 5, NOTE3); put(x + 4, y - 4, NOTE2); put(x + 4, y - 3, NOTE1);
    }
  }

  function build(t) {
    const ph = t / N;
    const sheenPos = ph * 34.0;
    const ebPat = (lx, ly, lz) => Math.abs(lz - sheenPos) < 2.2 ? ebonyHi : ebony;

    // 1. Curved S-shaped silver metal bocal & pale cane double reed (upper-left!)
    const bocal = [
      [-17.5, 4.0, 12.0],
      [-16.2, 3.0, 15.8],
      [-13.8, 2.0, 18.2],
      [-10.6, 1.0, 16.5],
      [-8.5, 0.2, 13.5]
    ];
    strong = true;
    gid = ++nid;
    for (let i = 1; i < bocal.length; i++) rod(bocal[i - 1], bocal[i], 1.1, 1.1, silver);
    gid = 0;
    // Reddish cork base + flat pinched cane double reed tip!
    rod([-18.2, 4.5, 10.6], [-17.4, 4.0, 12.2], 1.25, 1.15, cork);
    rod([-19.2, 5.2, 8.8], [-18.2, 4.5, 10.6], 0.9, 1.2, reed);

    // 2. Main tapered grenadilla blackwood body diagonal from (-8.5, 0, 13.5) -> (14.5, -1.5, -3.5)
    const A = [-8.5, 0.2, 13.5], B = [11.5, -1.2, -1.2];
    gid = ++nid;
    rod(A, B, 2.75, 4.1, ebony, ebPat);
    // Warm tan cork joint ferrule & silver collar at upper socket
    rod([-8.8, 0.25, 13.7], [-7.2, 0.1, 12.5], 3.1, 3.1, cork);
    rod([-7.2, 0.1, 12.5], [-6.2, 0.0, 11.7], 3.25, 3.25, silver);
    // Mid-joint silver ferrule ring
    rod([2.0, -0.5, 5.8], [3.0, -0.6, 5.0], 3.65, 3.65, silver);
    gid = 0;

    // 3. Iconic plump bulbous pear-shaped wooden bell (Liebesfuss!) at lower-right tip!
    const bellNeck = [11.5, -1.2, -1.2], bellTip = [20.5, -1.8, -7.8];
    gid = ++nid;
    rod(bellNeck, [12.8, -1.3, -2.2], 4.2, 4.2, silver);
    // Rounded pear bulb sculpted smoothly along the axis
    ell(15.6, -1.5, -4.2, 6.2, 5.6, 5.8, ebony, () => (Math.abs(ph - 0.8) < 0.1 ? ebonyHi : ebony));
    rod([18.2, -1.7, -6.2], bellTip, 5.2, 3.6, ebony);
    rod([20.2, -1.8, -7.6], [21.0, -1.9, -8.2], 3.9, 3.7, silver);
    // Dark hollow bell opening inside lower rim
    rod([20.8, -1.9, -8.0], [21.2, -1.9, -8.3], 2.5, 2.5, boreDk);
    gid = 0;

    // 4. Delicate parallel silver keywork rod, circular key cups & trill levers!
    strong = true;
    rod([-4.8, 2.4, 13.5], [9.5, 1.4, 3.0], 0.55, 0.55, silver);
    for (let i = 0; i < 5; i++) {
      const q = i / 4;
      const kx = -4.0 + q * 12.2, ky = 2.6 - q * 0.8, kz = 12.8 - q * 9.0;
      ball([kx, ky, kz], 1.15, silver);
      if (i === 1 || i === 3) rod([kx, ky, kz], [kx - 1.5, ky + 1.8, kz - 1.5], 0.45, 0.45, silver);
    }

    // 5. Warm golden musical notes floating softly upward from mouthpiece!
    const t1 = ph;
    const p1 = scr(-14 + t1 * 18, 2 - Math.sin(t1 * Math.PI * 2) * 2.5, 22 + t1 * 14);
    notes.push([p1[0], p1[1], false]);
    const t2 = (ph + 0.52) % 1;
    const p2 = scr(-16 + t2 * 22, 3 + Math.cos(t2 * Math.PI * 2) * 2.2, 20 + t2 * 16);
    notes.push([p2[0], p2[1], true]);

    for (let i = 0; i < 3; i++) {
      const mt = (ph + i * 0.33) % 1;
      const mp = scr(-16 + mt * 15, 2 + Math.sin(mt * 7 + i) * 2, 16 + mt * 14);
      motes.push([mp[0], mp[1], mt < 0.5 ? NOTE3 : NOTE2]);
    }
  }

  function render(t) {
    prims = []; notes = []; motes = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 1, ry = K * p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 5.0)) { c = lin[j]; break; }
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
    for (const [mx, my, c] of motes) {
      if (mx >= 4 && my >= 4 && mx < size - 4 && my < size - 4 && !buf[my * size + mx]) buf[my * size + mx] = c;
    }
    for (const [nx, ny, dbl] of notes) noteSprite(nx, ny, dbl);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return english_horn_cor_anglais_iso;
},
function(){
const citrus_zester_grater_iso = (() => {
  // 柑橘の皮を細く削る柄付きのゼスター削り　12fps・48コマ（真2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41, K = 1.22;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 26, 16], L = [255, 252, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#261c14"), WHITE = hx("#ffffff"), MIST = hx("#fff298");

  function basisZ(ux, uy, uz) {
    let ax = Math.abs(uz) < 0.9 ? 0 : 1, ay = 0, az = Math.abs(uz) < 0.9 ? 1 : 0;
    let xx = ay * uz - az * uy, xy = az * ux - ax * uz, xz = ax * uy - ay * ux;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = uy * xz - uz * xy, yy = uz * xx - ux * xz, yz = ux * xy - uy * xx;
    return [xx, yx, ux, xy, yy, uy, xz, yz, uz];
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rod(a, b, r0, r1, mat, pat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
    if (L < 0.01) return;
    const pm = curM, pt = curT;
    const R = basisZ(dx / L, dy / L, dz / L);
    if (pm) {
      const wa = world(a[0], a[1], a[2]);
      curM = mul(pm, R);
      curT = wa;
    } else {
      curM = R; curT = [a[0], a[1], a[2]];
    }
    add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    curM = pm; curT = pt;
  }

  const LX = -0.28, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  const handle = ramp("#f4ca32", 0.48), handleDk = ramp("#b87c14", 0.48);
  const steel = ramp("#b4c2d8", 0.48), steelHi = flat("#ffffff"), holeDk = flat("#1e222e");
  const zest = ramp("#fae02c", 0.36), pith = ramp("#fff6ce", 0.25);

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = -20 + (t / N) * 44;

    // +y goes screen lower-left, -y goes screen upper-right! Tilt -y gently upward so 5 holes face top-viewer!
    const baseM = mul(Rz(0.08), Rx(-0.24));
    curM = baseM; curT = [0, 0, 0];

    const hPat = (x, y, z) => {
      if (Math.abs(y - 16.5) < 1.2 && Math.abs(x) < 1.2 && z > 0) return holeDk;
      if (Math.abs(y - sheenX) < 1.8 && z > 0) return zest;
      if (Math.abs(Math.sin(y * 0.65 + x * 0.8)) > 0.92) return handleDk;
      return handle;
    };

    // 1. Sunny yellow ergonomic turned wooden handle (+y = lower-left)
    strong = true;
    gid = ++nid;
    ell(0, 17.5, 0, 3.8, 3.2, 2.7, handle, hPat);
    rod([0, 16.8, 0], [0, 8.8, 0], 4.2, 4.9, handle, hPat);
    rod([0, 8.8, 0], [0, 0.5, 0], 4.9, 3.6, handle, hPat);
    // Punched hanging eyelet dark core through pommel top
    ell(0, 16.5, 2.5, 1.35, 1.35, 0.7, holeDk);
    gid = 0;

    // 2. Chrome bolster ferrule connecting handle & steel shaft
    rod([0, 0.8, 0], [0, -3.5, 0], 3.8, 2.4, steel);

    // 3. Slim brushed stainless steel neck widening into channeled flat 5-hole cutting head!
    const sPat = (x, y, z) => {
      // CrispFIVE dark circular zesting cutting holes lined squarely across tip edge!
      if (y > -19.8 && y < -16.8 && z > 0.3) {
        for (let k = -2; k <= 2; k++) {
          if (Math.hypot(x - k * 2.25, y + 18.2) < 0.78) return holeDk;
        }
      }
      if (Math.abs(y - sheenX) < 1.8 && z > 0) return steelHi;
      // Subtle recessed bar line behind the 5 cutting teeth
      if (y > -15.4 && y < -14.6 && Math.abs(x) < 4.5 && z > 0.4) return steel;
      return steel;
    };
    gid = ++nid;
    rod([0, -3.2, 0], [0, -10.5, 0], 1.8, 2.2, steel);
    // Flat stainless steel blade body with real 3D thickness and angled side walls
    box(0, -15.2, 0.2, 5.8, 5.6, 1.25, steel, sPat);
    box(0, -15.2, -0.5, 6.2, 5.2, 0.55, steel);
    // Raised rounded tip lip
    rod([-5.6, -20.6, 0.4], [5.6, -20.6, 0.4], 0.9, 0.9, steel);
    gid = 0;

    // 4. Playful dancing helical lemon peel zest curl popping right off the 5-hole blade tip!
    const bounce = Math.sin(ph * 2) * 1.4;
    const twist = Math.cos(ph * 2) * 0.35;
    gid = ++nid;
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const q = i / 14;
      const a = q * Math.PI * 2.8 + twist;
      const r = 1.6 + q * 3.8;
      pts.push([
        Math.cos(a) * r,
        -20.5 - q * 4.5 + Math.sin(a) * r * 0.45,
        2.5 + q * 11.5 + bounce * q
      ]);
    }
    for (let i = 1; i < pts.length; i++) {
      const mat = (i % 3 === 0) ? pith : zest;
      const rr = 1.15 - (i / pts.length) * 0.35;
      rod(pts[i - 1], pts[i], rr, rr, mat);
    }
    gid = 0;

    // Fresh bright citrus oil-mist droplets & blade sparkles!
    const sp1 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((t + 4) % N) / 6)];
    if (sp1 > 0) sparks.push([...scr(-6.5, -18.5, 5.0), sp1 - 1]);
    const sp2 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((t + 26) % N) / 6)];
    if (sp2 > 0) sparks.push([...scr(6.0, -23.0, 12.0), sp2 - 1]);
    curM = null; curT = null;

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 1, ry = K * p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.5 : 5.0)) { c = lin[j]; break; }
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
    for (const [sx, sy, r] of sparks) {
      if (sx >= 3 && sy >= 3 && sx < size - 3 && sy < size - 3) buf[sy * size + sx] = WHITE;
      for (let k = 1; k <= r; k++) {
        const c = k === r ? MIST : WHITE;
        if (sx - k >= 2) buf[sy * size + sx - k] = c;
        if (sx + k < size - 2) buf[sy * size + sx + k] = c;
        if (sy - k >= 2) buf[(sy - k) * size + sx] = c;
        if (sy + k < size - 2) buf[(sy + k) * size + sx] = c;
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
return citrus_zester_grater_iso;
},
function(){
const fx_comet_tail_arc_iso = (() => {
  // 尾を引いて弧を描く蒼白い彗星軌跡エフェクト　12fps・48コマ（真2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [22, 18, 66], L = [225, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#18193d"), VOUT = hx("#261c66"), WHITE = hx("#ffffff"), CYAN = hx("#90eeff"), VIO = hx("#a88eff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const ionHi = ramp("#90eeff", 0.35), ionMid = ramp("#3ec2ff", 0.45), ionDk = ramp("#2480e6", 0.52);
  const dustHi = ramp("#a88eff", 0.38), dustMid = ramp("#6f56d9", 0.48), dustDk = ramp("#4532a6", 0.54);
  const coreW = [hx("#d8fcff"), hx("#d8fcff"), hx("#ffffff"), hx("#ffffff"), hx("#ffffff")];

  let prims = [], stars = [], flares = [], nid = 0, gid = 0;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, id: gid || ++nid, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  // True 3D curving trajectory arcing from lower-back-left up and forward-right!
  function arcPt(t) {
    const u = 1 - t;
    const p0 = [-16, 15, -13], p1 = [-3, 0, 11], p2 = [15, -12, 15];
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
      u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2]
    ];
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.34 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hitEll(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function render(t) {
    prims = []; stars = []; flares = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const headT = 0.86 + Math.sin(ph) * 0.08;
    const shimmer = t * 0.4;

    // 1. Twin sweeping 3D comet tail ribbons built from overlapping shaded 3D spheres along curved arcs!
    const segs = 34;
    gid = ++nid;
    for (let i = 0; i <= segs; i++) {
      const s = i / segs; // 0 = wispy tail tip, 1 = blazing head base
      const qt = s * headT;
      const p = arcPt(qt);
      const split = (1 - Math.pow(s, 1.35)) * 4.5;
      const streak = Math.sin(s * 20 - shimmer) * 0.5 + 0.5;

      // Inner blue-violet 3D dust tail (slightly lower/right)
      const dR = 1.0 + Math.pow(s, 1.1) * 4.4;
      const dMat = s > 0.72 ? dustHi : (streak > 0.7 ? dustHi : (s > 0.35 ? dustMid : dustDk));
      ell(p[0] + split * 0.55, p[1] + split * 0.7, p[2] - split * 0.75, dR, dR, dR * 0.88, dMat, s < 0.25 ? s : -1);

      // Outer electric-cyan 3D ion tail (slightly higher/left)
      const iR = 0.9 + Math.pow(s, 0.9) * 3.9;
      const iMat = s > 0.8 ? coreW : (s > 0.52 || streak > 0.75 ? ionHi : (s > 0.25 ? ionMid : ionDk));
      ell(p[0] - split * 0.2, p[1] - split * 0.25, p[2] + split * 0.55, iR, iR, iR * 0.92, iMat, s < 0.18 ? s : -1);
    }
    gid = 0;

    // 2. Blazing white 3D spherical comet nucleus with layered flare halo!
    const hp = arcPt(headT);
    ell(hp[0], hp[1], hp[2], 4.2, 4.2, 4.2, coreW, -1);
    const hs0 = scr(hp[0], hp[1], hp[2]);
    const rayL = Math.round(7.5 + Math.sin(ph * 2) * 1.4);
    flares.push([hs0[0], hs0[1], rayL]);

    // 3. Swirling sparkling 3D stardust motes drifting backward along the wake!
    for (let i = 0; i < 10; i++) {
      const drift = ((t / N) + i * 0.1) % 1;
      const st = Math.max(0.05, headT - drift * 0.82);
      const sp = arcPt(st);
      const side = (i % 2 === 0 ? 1 : -1) * (4.0 + (i % 3) * 2.5 + drift * 2.8);
      const s0 = scr(sp[0] + side * 0.5, sp[1] - side * 0.4, sp[2] + side * 0.7);
      const big = ((t + i * 5) % 16) < 4;
      const c = i % 3 === 0 ? WHITE : (i % 3 === 1 ? CYAN : VIO);
      stars.push([s0[0], s0[1], big ? 1 : 0, c]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const fOdd = t & 1;
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 1, ry = K * p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hitEll(p, X0, Y0)) continue;
          // Crisp Bayer stippled wispy tip fade (NO alpha!)
          if (p.pat >= 0) {
            const b = BAYER[((y & 3) << 2) | ((x + fOdd) & 3)] / 16;
            if (b > p.pat * 4.2) continue;
          }
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = p.mat[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) buf[i] = col[i];
      }
    }
    // Crisp pulsing starburst flare spikes around dazzling comet nucleus
    for (const [fx, fy, ray] of flares) {
      for (let k = 1; k <= ray; k++) {
        const c = k < 4 ? WHITE : (k < 6 ? CYAN : ionMid[2]);
        if (fx + k < size - 3) buf[fy * size + fx + k] = c;
        if (fx - k >= 3) buf[fy * size + fx - k] = c;
        if (fy + k < size - 3) buf[(fy + k) * size + fx] = c;
        if (fy - k >= 3) buf[(fy - k) * size + fx] = c;
      }
      for (let k = 1; k <= 4; k++) {
        const c = k < 3 ? CYAN : VIO;
        if (fx + k < size - 3 && fy + k < size - 3) buf[(fy + k) * size + fx + k] = c;
        if (fx - k >= 3 && fy - k >= 3) buf[(fy - k) * size + fx - k] = c;
        if (fx + k < size - 3 && fy - k >= 3) buf[(fy - k) * size + fx + k] = c;
        if (fx - k >= 3 && fy + k < size - 3) buf[(fy + k) * size + fx - k] = c;
      }
    }
    // Sparkling stardust stars
    for (const [sx, sy, big, c] of stars) {
      if (sx < 4 || sy < 4 || sx >= size - 4 || sy >= size - 4) continue;
      buf[sy * size + sx] = big ? WHITE : c;
      if (big) {
        buf[sy * size + sx - 1] = c; buf[sy * size + sx + 1] = c;
        buf[(sy - 1) * size + sx] = c; buf[(sy + 1) * size + sx] = c;
      }
    }
    // Subtle dark indigo 1px outline around complete luminous effect
    const snap = buf.slice();
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (snap[i]) continue;
        const j = snap[i - 1] ? i - 1 : snap[i + 1] ? i + 1 : snap[i - size] ? i - size : snap[i + size] ? i + size : 0;
        if (j) buf[i] = (snap[j] === dustMid[2] || snap[j] === dustDk[2] || snap[j] === VIO) ? VOUT : OUT;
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
return fx_comet_tail_arc_iso;
}
]);
