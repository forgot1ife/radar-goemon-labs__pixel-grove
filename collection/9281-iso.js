window.pixelBatch("9281-iso",[
function(){
const furn_cushion_pile_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 0.78;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [46, 18, 56], L = [255, 250, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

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
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    rbox(cx, cy, cz, a, b, c, cr, mat, pat) {
      const pts = [];
      const cs = [[cx + a - cr, cy + b - cr, 0], [cx - a + cr, cy + b - cr, Math.PI / 2], [cx - a + cr, cy - b + cr, Math.PI], [cx + a - cr, cy - b + cr, Math.PI * 1.5]];
      for (const q of cs) for (let i = 0; i <= 2; i++) {
        const ang = q[2] + (i / 2) * (Math.PI / 2);
        pts.push([q[0] + Math.cos(ang) * cr, q[1] + Math.sin(ang) * cr]);
      }
      const pl = polyPlanes(pts).concat([[0, 0, 1, cz + c], [0, 0, -1, -(cz - c)]]).flat();
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 7) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0][t], c]); } }
  };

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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const tx = x + hs * ex, ty = y + hs * ey, tz = z + hs * ez;
      const nx = tx / rx, ny = ty / ry, nz = tz / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const BL = ramp("#529ce0", 0.52), YL = ramp("#f0ba30", 0.48), RD = ramp("#de3c4b", 0.54);
  const BLP = flat("#c8ecff"), YLP = flat("#fff4b0"), RDP = flat("#ffd6ce");
  const GD = ramp("#e8b038", 0.45), CR_BL = flat("#214470"), CR_YL = flat("#8f5a14"), CR_RD = flat("#6e1a2c");

  function drawPlumpPillow(cx, cy, cz, a, h, ang, colRamp, pipeCol, creaseCol, tuft, tassels) {
    S.grp(() => {
      S.rot(Rz(ang), [cx, cy, cz]);
      const cr = a * 0.34;
      const rimPat = (x, y, z, i, nz) => {
        const lx = x - cx, ly = y - cy, lz = z - cz;
        if (Math.abs(lz) < 0.72) return pipeCol;
        if (nz > 0.5) {
          const d = Math.max(Math.abs(lx), Math.abs(ly));
          if (d > a * 0.72 && d < a * 0.84) {
            if (((Math.floor(lx + ly + 40)) & 1) === 0) return pipeCol;
          }
        }
        return colRamp;
      };
      S.rbox(cx, cy, cz, a, a, h * 0.48, cr, colRamp, rimPat);
      const puffPat = (x, y, z) => {
        const lx = x - cx, ly = y - cy, lz = z - cz;
        if (tuft) {
          const r = Math.hypot(lx, ly);
          if (lz > h * 0.30 && r < a * 0.58 && r > a * 0.16) {
            const ag = Math.atan2(ly, lx);
            if (Math.cos(ag * 4) > 0.78) return creaseCol;
          }
        }
        const rr = Math.hypot(lx, ly) / a;
        if (rr > 0.74 && rr < 0.84 && lz > h * 0.15 && ((Math.floor(Math.atan2(ly, lx) * 10 + 40)) & 1) === 0) return pipeCol;
        return colRamp;
      };
      S.ell(cx, cy, cz + h * 0.12, a * 0.96, a * 0.96, h * 0.78, colRamp, puffPat);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const kx = cx + sx * (a - cr * 0.72), ky = cy + sy * (a - cr * 0.72);
        S.ell(kx, ky, cz, cr * 0.78, cr * 0.78, h * 0.56, colRamp);
        if (tassels) {
          S.ell(cx + sx * (a - 0.6), cy + sy * (a - 0.6), cz - 0.4, 2.2, 2.2, 1.9, GD);
        }
      }
      if (tuft) {
        S.ell(cx, cy, cz + h * 0.82, 2.7, 2.7, 1.3, creaseCol);
        S.ell(cx, cy, cz + h * 0.88, 2.1, 2.1, 1.2, GD);
      }
      S.end();
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const b1 = Math.sin(ph);
    const b2 = Math.sin(ph - 0.9);
    const b3 = Math.sin(ph - 1.8);

    const z1 = 2.0 + b1 * 0.5, h1 = 6.8 - b1 * 0.45, a1 = 19.6 + b1 * 0.7;
    drawPlumpPillow(0, 0, z1, a1, h1, -0.10, BL, BLP, CR_BL, false, true);

    const z2 = z1 + h1 * 1.48 + b2 * 0.7, h2 = 6.4 - b2 * 0.42, a2 = 16.4 + b2 * 0.65;
    drawPlumpPillow(0.4, -0.4, z2, a2, h2, 0.34, YL, YLP, CR_YL, true, false);

    const z3 = z2 + h2 * 1.46 + b3 * 0.95, h3 = 6.0 - b3 * 0.4, a3 = 13.4 + b3 * 0.6;
    drawPlumpPillow(-0.4, 0.4, z3, a3, h3, -0.22, RD, RDP, CR_RD, true, true);

    S.tw(t, 5, [-15, -14, z3 + 8], hx("#ffe868"));
    S.tw(t, 23, [16, -12, z2 + 9], hx("#c8f4ff"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          const dither = (((x + y) & 1) === 0 ? 0.025 : -0.025);
          col[i] = r[shade(l + dither)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return furn_cushion_pile_iso;
},
function(){
const furn_kotatsu_table_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 0.79;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [48, 16, 48], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    skirt(z0, z1, r0, r1, mat, pat) {
      const slope = (r0 - r1) / (z1 - z0);
      const pl = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const dirs = [
        [1, 0], [-1, 0], [0, 1], [0, -1],
        [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]
      ];
      for (let i = 0; i < 8; i++) {
        const d = dirs[i], rad = i < 4 ? r0 : r0 * 1.24;
        const n = [d[0], d[1], slope], l = Math.hypot(n[0], n[1], n[2]);
        pl.push([n[0] / l, n[1] / l, n[2] / l, (rad + slope * z0) / l]);
      }
      add({ k: 0, pl: pl.flat(), c: [0, 0, (z0 + z1) / 2], r: Math.hypot(r0 * 1.25, (z1 - z0) / 2), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE, 1]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 7) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0][t], c || hx("#ffe880"), 0]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = Math.max(sa, q[2]), zb = q[3];
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + hs, y = uy + hs, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
          const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
          if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
          else { hs = wall; const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const RED = ramp("#bd2935", 0.52), RED_D = ramp("#7d1a26", 0.55), GOLD = ramp("#e8b84a", 0.45), CREAM = ramp("#f4e6cb", 0.35);
  const WOOD = ramp("#c97e3c", 0.50), WOOD_G = ramp("#9d5924", 0.52), WOOD_E = ramp("#8c4a20", 0.54);
  const BAMB = ramp("#c28942", 0.50), BAMB_D = ramp("#7a4d1e", 0.55);
  const OR = ramp("#f7881e", 0.46), LEAF = ramp("#3c8c38", 0.45), SH_T = flat("#5c1122");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sw = Math.sin(ph) * 0.85;
    S.grp(() => {
      S.skirt(-1.5, 16.5, 22.8 + sw * 0.6, 17.6, RED, (x, y, z) => {
        const ang = Math.atan2(y, x);
        const fold = Math.sin(ang * 10 + Math.sin(ph) * 0.45);
        const hem = -1.1 + fold * 0.9;
        if (z < hem) return null;
        if (z > 14.5) return SH_T;
        const u = Math.abs(x) > Math.abs(y) ? y : x;
        const warp = fold * 0.5;
        const mu = ((Math.floor((u + warp) * 0.88 + 40) % 7) + 7) % 7;
        const mz = ((Math.floor((z + 30 + warp) * 0.88) % 7) + 7) % 7;
        if (z < hem + 1.8 && ((Math.floor(x + y + 40)) & 1) === 0) return CREAM;
        if (mu === 4 || mz === 4) return GOLD;
        if (mu <= 1 || mz <= 1 || fold < -0.58) return RED_D;
        return RED;
      });
    }, true);

    S.grp(() => {
      S.box(0, 0, 17.8, 17.8, 17.8, 1.5, WOOD, (x, y, z, i, nz) => {
        if (nz < 0.5) return WOOD_E;
        const g = Math.sin(x * 0.35 + Math.sin(y * 0.25) * 1.4) + Math.sin(y * 0.85) * 0.5;
        return g > 0.85 ? WOOD_G : WOOD;
      });
      S.box(0, 0, 19.0, 17.3, 17.3, 0.35, WOOD, (x, y) => {
        const g = Math.sin(x * 0.35 + Math.sin(y * 0.25) * 1.4);
        return g > 0.85 ? WOOD_G : WOOD;
      });
    }, true);

    S.grp(() => {
      S.tube(0, 0, 19.3, 23.0, 7.6, 9.6, 1.2, 20.2, BAMB, (x, y, z, i) => {
        if (i) return BAMB_D;
        const ang = Math.atan2(y, x);
        const weave = (Math.floor(ang * 9 + 40) + Math.floor(z * 1.3)) & 1;
        return z > 22.3 ? BAMB : (weave ? BAMB : BAMB_D);
      });
    }, true);

    const mikans = [[-3.3, 2.2, 23.2], [3.5, 2.0, 23.2], [0.2, -3.5, 23.2], [0.1, 0.2, 27.8]];
    for (const m of mikans) {
      S.grp(() => {
        S.ell(m[0], m[1], m[2], 3.9, 3.9, 3.2, OR);
        S.ell(m[0], m[1], m[2] + 3.0, 1.3, 1.3, 0.7, LEAF);
      }, true);
    }
    const ms = mikans[Math.floor(t / 12) % 4];
    S.glint([ms[0] - 1.4, ms[1] + 1.4, ms[2] + 1.8], WHITE);
    S.tw(t, 4, [-4.5, 2.5, 28.8], hx("#ffe88a"));
    S.tw(t, 20, [5.5, -2.5, 26.8], hx("#fff3ba"));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return furn_kotatsu_table_iso;
},
function(){
const app_oven_toaster_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 51, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [46, 18, 52], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    rbox(cx, cy, cz, a, b, c, cr, mat, pat) {
      const pts = [];
      const cs = [[cx + a - cr, cy + b - cr, 0], [cx - a + cr, cy + b - cr, Math.PI / 2], [cx - a + cr, cy - b + cr, Math.PI], [cx + a - cr, cy - b + cr, Math.PI * 1.5]];
      for (const q of cs) for (let i = 0; i <= 3; i++) {
        const ang = q[2] + (i / 3) * (Math.PI / 2);
        pts.push([q[0] + Math.cos(ang) * cr, q[1] + Math.sin(ang) * cr]);
      }
      const pl = polyPlanes(pts).concat([[0, 0, 1, cz + c], [0, 0, -1, -(cz - c)]]).flat();
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ycyl(cx, y0, y1, cz, r, mat, pat) { add({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat }); },
    xcyl(x0, x1, cy, cz, r, mat, pat) { add({ k: 5, c: [(x0 + x1) / 2, cy, cz], q: [x0, x1, cy, cz, r], r: Math.hypot(r, (x1 - x0) / 2), mat, pat }); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffd86b")]); }
  };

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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 4) {
      const q = p.q, ux = X0 - q[0], uz = -q[3], r = q[4];
      const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), lo = Math.max((-B - sq) / A, q[1] - Y0), sb = (-B + sq) / A, yb = q[2] - Y0;
      if (sb >= yb) { if (yb < lo) return false; hs = yb; hnx = 0; hny = 1; hnz = 0; }
      else { if (sb < lo) return false; hs = sb; const a = ux + hs, b = uz + hs, l = Math.hypot(a, b) || 1; hnx = a / l; hny = 0; hnz = b / l; }
    } else if (p.k === 5) {
      const q = p.q, uy = Y0 - q[2], uz = -q[3], r = q[4];
      const A = 2, B = uy + uz, C = uy * uy + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), lo = Math.max((-B - sq) / A, q[0] - X0), sb = (-B + sq) / A, xb = q[1] - X0;
      if (sb >= xb) { if (xb < lo) return false; hs = xb; hnx = 1; hny = 0; hnz = 0; }
      else { if (sb < lo) return false; hs = sb; const a = uy + hs, b = uz + hs, l = Math.hypot(a, b) || 1; hnx = 0; hny = a / l; hnz = b / l; }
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

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const RED = ramp("#d6323e", 0.54), SLV = ramp("#a6aec8", 0.50), DK = ramp("#383044", 0.55);
  const GLOW_HI = flat("#ffe47a"), GLOW_MD = flat("#ff9e2c"), GLOW_LO = flat("#c44a16"), GLOW_BG = flat("#6e1f14");
  const BREAD = flat("#f0be64"), BREAD_L = flat("#ffd984"), CRUST = flat("#8c4a1d"), BUTTER = flat("#fff4b0");
  const GL_S = flat("#dcf2ff"), GL_A = flat("#a8d2f0"), GRN = flat("#58eb84"), L_ON = flat("#ffce48"), L_OFF = flat("#d95b1e");
  const RACK = flat("#d0d7eb");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    for (const sx of [-15, 15]) for (const sy of [-9, 9]) {
      S.box(sx, sy, 1.5, 2.2, 2.2, 1.5, DK);
    }

    S.grp(() => {
      S.rbox(0, 0, 14.5, 19.5, 12.8, 12.0, 2.6, RED, (x, y, z, i, nz) => {
        if (nz > 0.5 && y > -4 && y < 4 && x > -10 && x < 10 && ((Math.floor(x + 20) % 4) < 2)) return DK;
        if (y > 12.4 && z < 5.5 && z > 4.2) return SLV;
        if (x > 19.1 && z > 8 && z < 20 && Math.abs(y) < 7 && ((Math.floor(z) % 3) === 0)) return DK;
        return RED;
      });
    }, true);

    S.grp(() => {
      S.box(-3.6, 13.0, 14.2, 12.2, 0.7, 7.6, SLV, (x, y, z) => {
        if (y > 13.5 && Math.abs(x + 3.6) < 10.6 && Math.abs(z - 14.2) < 6.1) {
          const lx = x + 3.6, lz = z - 14.2;
          if (Math.abs(lz + lx - 2.0) < 0.9 && lz < 4.5 && lz > -4.5) return GL_S;
          if (Math.abs(lz + lx - 5.2) < 0.7 && lz > -3.5) return GL_A;
          if (lz > 4.3 || lz < -4.2) return glow > 0.45 ? GLOW_HI : GLOW_MD;
          if (Math.abs(lz + 2.6) < 0.6) return RACK;
          for (const bx of [-4.6, 4.4]) {
            const dx = lx - bx;
            if (Math.abs(dx) < 3.6 && lz > -2.1 && lz < 3.4) {
              if (Math.abs(dx) > 2.8 || lz > 2.6 || lz < -1.5) return CRUST;
              if (Math.abs(dx) < 1.1 && Math.abs(lz - 0.6) < 0.9) return BUTTER;
              return glow > 0.55 ? BREAD_L : BREAD;
            }
          }
          const h = 1.0 - Math.abs(lx) / 15.0 + glow * 0.4;
          if (h > 0.95) return GLOW_HI;
          if (h > 0.58) return GLOW_MD;
          if (h > 0.25) return GLOW_LO;
          return GLOW_BG;
        }
        return SLV;
      });
    }, true);

    S.grp(() => {
      S.box(-3.6, 14.5, 22.8, 10.8, 1.0, 1.0, SLV);
      S.box(-12.5, 13.5, 22.8, 1.2, 1.1, 1.0, DK);
      S.box(5.3, 13.5, 22.8, 1.2, 1.1, 1.0, DK);
    }, true);

    S.grp(() => {
      S.box(13.2, 12.9, 14.2, 3.6, 0.5, 7.6, DK, (x, y, z) => {
        if (y > 13.2 && z > 19.3 && z < 21.1 && Math.abs(x - 13.2) < 1.8) return glow > 0.4 ? L_ON : L_OFF;
        if (y > 13.2 && z > 7.4 && z < 8.8 && x > 13.2 && x < 15.0) return GRN;
        return DK;
      });
      S.ycyl(13.2, 13.2, 15.0, 16.2, 2.5, SLV, (x, y, z) => {
        const ang = -0.8 + Math.sin(ph) * 0.45;
        if (y > 14.8 && Math.hypot(x - (13.2 + Math.cos(ang) * 1.4), z - (16.2 + Math.sin(ang) * 1.4)) < 0.7) return RED;
        return SLV;
      });
      S.ycyl(13.2, 13.2, 15.0, 10.8, 2.3, SLV, (x, y, z) => {
        if (y > 14.8 && Math.hypot(x - 14.2, z - 11.8) < 0.7) return GLOW_MD;
        return SLV;
      });
    }, true);

    const hp = t % 18;
    if (hp < 10) {
      const z = 29 + hp * 0.9;
      S.spark([t < 18 ? -6 : 4, Math.sin(hp * 0.8) * 2.0, z], hp < 5 ? 1 : 0, hx("#ffb648"));
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return app_oven_toaster_iso;
},
function(){
const app_blender_mixer_iso = (() => {
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 62, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [46, 20, 56], L = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.4));
          for (let j = 0; j <= n; j++) {
            const u = j / n, r = r0 + (r1 - r0) * (i + u) / (pts.length - 1);
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
          }
        }
      });
    },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c || WHITE]); }
  };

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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = Math.max(sa, q[2]), zb = q[3];
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const WH = ramp("#e8edf8", 0.45), DK = ramp("#3b344d", 0.55), GL = ramp("#9cd0f2", 0.35), GL_W = flat("#ebf8ff");
  const OR = ramp("#f57c1c", 0.45), OR_B = ramp("#ffba3b", 0.35), FOAM = flat("#fff4c4"), SLV = ramp("#aebad6", 0.5);
  const RD = ramp("#e03848", 0.5), GRN = flat("#4ef080");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const vib = (t % 4 === 1) ? 0.35 : 0;

    for (let a = 0; a < 4; a++) {
      const ang = a * Math.PI / 2 + 0.5;
      S.cyl(Math.cos(ang) * 11, Math.sin(ang) * 11, 0, 2.0, 2.2, 2.2, DK);
    }

    S.chain([[12, -8, 3.0], [17, -12, 2.4], [20, -10, 1.8]], 1.2, 1.2, DK);

    S.grp(() => {
      S.cyl(0, 0, 1.6, 17.5, 14.5, 10.6, WH, (x, y, z) => {
        if (z > 14.8) return DK;
        return WH;
      });
      S.box(-1.5, 11.2, 7.2, 5.8, 1.6, 3.6, DK, (x, y, z) => {
        if (y > 12.2 && z > 6.4 && z < 8.4 && x > 0.8 && x < 2.4) return t % 6 < 3 ? GRN : OR_B;
        if (y > 12.2 && z > 5.0 && z < 9.0 && x > -0.2 && x < 0.7) return WH;
        return DK;
      });
      S.ell(-4.2, 12.8, 7.2, 2.1, 1.1, 2.1, RD);
    }, true);

    S.grp(() => {
      S.chain([[10.5, -3.5, 38.0], [17.0, -5.5, 37.5], [18.2, -5.8, 25.0], [12.0, -4.0, 21.0]], 2.1, 1.9, DK);
      S.box(-10.5, 5.2, 40.5, 3.0, 2.2, 2.2, GL);
    }, true);

    S.grp(() => {
      S.cyl(0, 0, 17.5 + vib * 0.4, 42.5, 9.8, 12.8, GL, (x, y, z, i, nz) => {
        if (nz > 0.5) return GL;
        const ang = Math.atan2(y, x);
        const surf = 35.8 + Math.sin(ang * 3.0 - ph * 2.0) * 2.2 + Math.cos(ang * 2.0 + ph) * 1.1 + vib;
        if (z > surf + 0.5) {
          if (Math.abs(ang - 2.3) < 0.25) return GL_W;
          if (Math.abs(ang - 1.45) < 0.16 && z > 37) return GL_W;
          const splash = Math.sin(ang * 7.0 + ph * 3.0) > 0.86 && z < surf + 4.2;
          return splash ? OR_B : GL;
        }
        if (z > surf - 1.4) return FOAM;
        if (z < 20.5 && Math.sin(ang * 2.0 + ph * 4.0) > 0.35) return SLV;
        const swirl = Math.sin(ang * 3.0 + z * 0.45 - ph * 2.0);
        if (Math.abs(ang - 2.15) < 0.20 && z > 22) return GL_W;
        const b1 = Math.abs(Math.sin(ang * 2.0 - ph) - 0.6) < 0.14 && Math.abs(z - 27 - Math.sin(ph) * 2.5) < 1.3;
        if (b1) return FOAM;
        if (z > 23 && z < 34 && (Math.floor(z) % 4 === 0) && Math.abs(ang - 1.65) < 0.18) return GL_W;
        return swirl > 0.2 ? OR_B : OR;
      });
    }, true);

    S.grp(() => {
      S.cyl(0, 0, 42.5, 46.8, 13.4, 10.6, DK);
      S.cyl(0, 0, 46.8, 50.6, 4.4, 3.8, GL);
    }, true);

    if (t % 6 < 3) {
      S.glint([-7.5, 8.5, 38], WHITE);
      S.glint([5.0, 9.0, 32], hx("#fff2aa"));
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      put(q[0], q[1], q[2]);
      put(q[0] - 1, q[1], q[2]); put(q[0] + 1, q[1], q[2]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return app_blender_mixer_iso;
},
function(){
const app_vacuum_canister_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49, K = 0.79;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [46, 18, 52], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ycyl(cx, y0, y1, cz, r, mat, pat) { add({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat }); },
    seg(p0, p1, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / Math.max(1.0, Math.min(r0, r1) * 0.7)));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
      }
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#9ef2ff")]); }
  };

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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 4) {
      const q = p.q, ux = X0 - q[0], uz = -q[3], r = q[4];
      const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), lo = Math.max((-B - sq) / A, q[1] - Y0), sb = (-B + sq) / A, yb = q[2] - Y0;
      if (sb >= yb) { if (yb < lo) return false; hs = yb; hnx = 0; hny = 1; hnz = 0; }
      else { if (sb < lo) return false; hs = sb; const a = ux + hs, b = uz + hs, l = Math.hypot(a, b) || 1; hnx = a / l; hny = 0; hnz = b / l; }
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

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const RED = ramp("#d93242", 0.54), DK = ramp("#3a324d", 0.56), DK_R = ramp("#564c6b", 0.54);
  const SLV = ramp("#aebad6", 0.48), GRN = flat("#52e87c"), CYAN = hx("#78e6ff"), GOLD = hx("#ffe87a");

  function bez(p0, p1, p2, p3, u) {
    const v = 1 - u;
    return [
      v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
      v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1],
      v * v * v * p0[2] + 3 * v * v * u * p1[2] + 3 * v * u * u * p2[2] + u * u * u * p3[2]
    ];
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 0.8;

    S.grp(() => {
      S.ell(8.0, -7.5, 9.0, 12.8, 9.4, 8.2, RED, (x, y, z) => {
        if (z < 5.6) return DK;
        if (x > 16.0 && z > 8.5 && z < 13.5 && (Math.floor(z) & 1) === 0) return DK;
        if (z > 14.2 && x > 3.2 && x < 5.5 && Math.abs(y + 6.5) < 1.8) return t % 12 < 8 ? GRN : RED;
        return RED;
      });
      S.ell(8.5, -7.5, 16.5, 2.3, 2.3, 1.3, SLV);
      S.ell(13.5, -7.5, 15.2, 1.7, 1.7, 1.1, SLV);
      S.ycyl(14.5, -1.0, 2.2, 6.2, 5.4, DK, (x, y, z) => {
        const d = Math.hypot(x - 14.5, z - 6.2);
        return d < 3.4 && d > 1.5 ? SLV : DK;
      });
      S.ycyl(14.5, -16.8, -14.0, 6.2, 5.4, DK);
      S.ell(-2.5, -7.0, 3.2, 2.4, 2.4, 2.4, DK);
      S.ell(-2.0, -6.5, 8.0, 3.0, 3.0, 2.8, DK);
    }, true);

    S.grp(() => {
      const p0 = [-2.5, -6.0, 8.5];
      const p1 = [-4.0, -14.0, 27.0 + bob * 0.5];
      const p2 = [-14.0, -3.0, 31.0 - bob * 0.5];
      const p3 = [-12.0, 12.0, 24.0 + bob * 0.7];
      for (let i = 0; i <= 26; i++) {
        const q = bez(p0, p1, p2, p3, i / 26);
        const r = (i & 1) === 0 ? 2.4 : 1.9;
        S.ell(q[0], q[1], q[2], r, r, r, (i & 1) === 0 ? DK_R : DK);
      }
    }, true);

    S.grp(() => {
      const top = [-12.0, 12.0, 24.0 + bob * 0.7];
      const bot = [-9.5, 13.0, 3.2];
      S.seg(top, bot, 1.4, 1.3, SLV);
      S.seg(top, [-11.5, 12.2, 18.0 + bob * 0.5], 2.1, 1.9, DK);
      S.ell(-10.8, 12.4, 13.0 + bob * 0.3, 2.1, 2.1, 1.4, RED);
    }, true);

    S.grp(() => {
      S.box(-10.0, 14.0, 2.4, 5.2, 3.6, 1.9, RED, (x, y, z) => z < 2.2 ? DK : RED);
      S.box(-10.0, 15.6, 1.6, 5.5, 2.2, 1.2, DK);
      S.ell(-5.0, 14.5, 2.0, 1.6, 1.2, 1.6, SLV);
    }, true);

    const parts = [
      { off: 0, p0: [-20, 20, 2.0], c: CYAN },
      { off: 12, p0: [-19, 24, 4.5], c: GOLD },
      { off: 24, p0: [-21, 19, 3.0], c: WHITE }
    ];
    for (const q of parts) {
      const u = ((t + q.off) % N) / N;
      const e = u * u;
      if (u < 0.85) {
        const px0 = q.p0[0] + (-11 - q.p0[0]) * e;
        const py0 = q.p0[1] + (16 - q.p0[1]) * e;
        const pz0 = q.p0[2] + (2.0 - q.p0[2]) * e;
        S.spark([px0, py0, pz0], u > 0.2 && u < 0.7 ? 2 : 1, q.c);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return app_vacuum_canister_iso;
},
function(){
const app_iron_steam_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 54, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [46, 22, 58], L = [255, 252, 240];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f8ff"), MISTL = hx("#8da1c4");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    vpr(z0, z1, pts, mat, pat) {
      let cx = 0, cy = 0, mr = 0;
      for (const q of pts) { cx += q[0]; cy += q[1]; }
      cx /= pts.length; cy /= pts.length;
      for (const q of pts) mr = Math.max(mr, Math.hypot(q[0] - cx, q[1] - cy));
      const pl = polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat();
      add({ k: 0, pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    seg(p0, p1, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / Math.max(1.2, Math.min(r0, r1) * 0.65)));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
      }
    },
    puff(p, r) {
      const s = scr(p[0], p[1], p[2]);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) mist.push([s[0] + i, s[1] + j]);
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const WH = ramp("#e8eef8", 0.44), AQ = ramp("#4db5e6", 0.48), WT = ramp("#3ca8e0", 0.40);
  const SLV = ramp("#a5b2cc", 0.50), DK = ramp("#3b344d", 0.55), OR = flat("#ff9a3c"), GRN = flat("#54eb80");

  function ironPts(s) {
    return [
      [-18 * s, 0], [-11 * s, -6.8 * s], [0, -9.8 * s], [13.5 * s, -9.6 * s],
      [16.0 * s, -6.5 * s], [16.0 * s, 6.5 * s], [13.5 * s, 9.6 * s], [0, 9.8 * s], [-11 * s, 6.8 * s]
    ];
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;

    for (let i = 0; i < 8; i++) {
      const u = ((t + i * 4.5) % N) / N;
      const sx = -15 + i * 4.5 + Math.sin(u * Math.PI * 2 + i) * 1.4;
      const sy = 8.5 - u * 4.0 + Math.cos(i * 1.7) * 2.2;
      const sz = 1.2 + u * 6.5;
      const r = u < 0.2 ? 2 : u < 0.72 ? 3 : 2;
      S.puff([sx, sy, sz], r);
    }

    S.grp(() => {
      const pts = ironPts(1.0);
      S.vpr(4.5 + bob, 8.2 + bob, pts, SLV, (x, y, z) => {
        if (z < 5.7 + bob && (Math.abs(x + 9) < 1.2 || Math.abs(x) < 1.2 || Math.abs(x - 9) < 1.2) && y > 6.5) return DK;
        return SLV;
      });
    }, true);

    S.grp(() => {
      S.vpr(8.2 + bob, 14.5 + bob, ironPts(0.92), WH, (x, y, z) => {
        if (x > -10 && x < 8 && Math.abs(y) > 4.2 && z < 13.8 + bob) {
          const wave = 11.4 + bob + Math.sin(ph * 2 + x * 0.4) * 0.7;
          return z > wave ? AQ : WT;
        }
        return WH;
      });
      S.ell(9.5, 0, 18.0 + bob, 5.8, 7.6, 5.8, WH, (x, y, z) => {
        if (x > 13.8 && z > 18 + bob && z < 20.5 + bob && Math.abs(y) < 1.8) return t % 12 < 6 ? OR : GRN;
        return WH;
      });
    }, true);

    S.grp(() => {
      S.seg([-13.0, 0, 11.5 + bob], [-6.0, 0, 22.8 + bob], 3.6, 3.0, AQ);
      S.seg([-6.0, 0, 22.8 + bob], [4.5, 0, 26.2 + bob], 3.0, 2.9, AQ);
      S.seg([4.5, 0, 26.2 + bob], [11.8, 0, 23.0 + bob], 2.9, 3.4, AQ);
      S.ell(-2.5, 0, 25.8 + bob, 2.6, 2.2, 1.4, WT);
      S.ell(-11.8, 0, 14.8 + bob, 1.6, 1.6, 1.3, DK);
      S.ell(2.5, 0, 15.8 + bob, 2.6, 2.6, 1.8, SLV);
    }, true);

    S.tw(t, 8, [-14, 4, 20 + bob], hx("#d6f5ff"));
    S.tw(t, 24, [12, 5, 29 + bob], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return app_iron_steam_iso;
},
function(){
const app_tv_flat_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [30, 22, 42], L = [235, 240, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1d1424"), WHITE = hx("#fffefd");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 7) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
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
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const BZ = ramp("#2c2d42", 0.54), SLV = ramp("#a5b0c8", 0.45);
  const SKY = [flat("#3896e8"), flat("#5cb5f7"), flat("#92d4ff"), flat("#c8edff")];
  const HILL = [flat("#2d8e4b"), flat("#49ba5e"), flat("#70db6d")];
  const RB = [flat("#f03e4d"), flat("#ff8c28"), flat("#ffe042"), flat("#4ad45c"), flat("#3cb4f8"), flat("#9060ee")];
  const RBL = [flat("#ffa0a8"), flat("#ffcf8a"), flat("#fff6b0"), flat("#acf8b6"), flat("#a6e4ff"), flat("#d2bdff")];
  const CLOUD = flat("#ffffff"), LED_G = flat("#4af082"), LED_D = flat("#1e7844");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const shimmer = (t / N) * 1.4 - 0.2;
    const c1 = -10.5 + Math.sin(ph) * 2.5;
    const c2 = 12.5 - Math.sin(ph) * 2.0;

    S.grp(() => {
      S.box(0, 0, 1.4, 15.5, 6.2, 1.2, BZ, (x, y, z, i, nz) => nz > 0.5 && y > 3.5 ? SLV : BZ);
      S.box(0, -1.5, 5.5, 3.8, 1.6, 3.2, BZ);
    }, true);

    S.grp(() => {
      S.box(0, -2.5, 23.0, 21.0, 1.8, 11.8, BZ);
      S.box(0, 0.2, 23.8, 25.0, 1.6, 15.6, BZ, (x, y, z) => {
        if (y < 1.6) return BZ;
        if (z < 10.6) {
          if (x > 16.5 && x < 20.0 && z > 9.0 && z < 10.2) return Math.sin(ph * 2) > 0 ? LED_G : LED_D;
          if (Math.abs(x) < 4.5 && z > 9.2 && z < 10.0) return SLV;
          return BZ;
        }
        if (Math.abs(x) > 22.8 || z > 37.6) return BZ;
        if (Math.abs(x + z - 16) < 0.7 && x < -10 && z > 22) return CLOUD;
        const h1 = 15.0 + Math.sin((x + 12) * 0.14) * 2.4;
        const h2 = 12.8 + Math.cos((x - 4) * 0.16) * 2.0;
        if (z < h2) return z > h2 - 1.2 ? HILL[2] : HILL[0];
        if (z < h1) return z > h1 - 1.2 ? HILL[2] : HILL[1];
        if (Math.hypot(x - c1, (z - 31.0) * 1.45) < 3.6 || Math.hypot(x - (c1 + 3.4), (z - 30.2) * 1.55) < 2.8) return CLOUD;
        if (Math.hypot(x - c2, (z - 25.5) * 1.45) < 3.2 || Math.hypot(x - (c2 - 3.0), (z - 24.8) * 1.6) < 2.4) return CLOUD;
        const dx = x, dz = z - 14.0, dist = Math.hypot(dx, dz);
        if (dist >= 11.2 && dist <= 20.8 && z >= 14.0) {
          const band = Math.floor((20.8 - dist) / 1.6);
          if (band >= 0 && band < 6) {
            const ang = Math.atan2(dz, dx) / Math.PI;
            const glint = Math.abs((1 - ang) - shimmer) < 0.09;
            return glint ? RBL[band] : RB[band];
          }
        }
        const skyT = Math.max(0, Math.min(3, Math.floor(((37.5 - z) / 26.0) * 4)));
        return SKY[skyT];
      });
    }, true);

    S.tw(t, 4, [-8.5, 2.5, 31.0], hx("#fff6a8"));
    S.tw(t, 22, [8.5, 2.5, 29.0], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return app_tv_flat_iso;
},
function(){
const app_halogen_heater_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.46) {
    const b = rgb(h), D = [46, 22, 58], L = [255, 252, 240];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ycyl(cx, y0, y1, cz, r, mat, pat) { add({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat }); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffe070")]); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = Math.max(sa, q[2]), zb = q[3];
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else if (p.k === 4) {
      const q = p.q, ux = X0 - q[0], uz = -q[3], r = q[4];
      const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), lo = Math.max((-B - sq) / A, q[1] - Y0), sb = (-B + sq) / A, yb = q[2] - Y0;
      if (sb >= yb) { if (yb < lo) return false; hs = yb; hnx = 0; hny = 1; hnz = 0; }
      else { if (sb < lo) return false; hs = sb; const a = ux + hs, b = uz + hs, l = Math.hypot(a, b) || 1; hnx = a / l; hny = 0; hnz = b / l; }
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

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const WH = ramp("#e8edf8", 0.44), SLV = ramp("#a6aec8", 0.48), DK = ramp("#383044", 0.55);
  const HT = [flat("#6b1e16"), flat("#a63218"), flat("#df591a"), flat("#ff912a"), flat("#ffc94e"), flat("#fff0a2"), flat("#fffce0")];
  const RD = flat("#f03e44");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);

    S.grp(() => {
      S.cyl(0, 0, 0, 6.2, 16.5, 13.8, WH, (x, y, z) => {
        if (y > 12.2 && z > 2.2 && z < 4.4 && x > -8.5 && x < -6.2) return pulse > 0.35 ? RD : HT[1];
        return WH;
      });
      S.ycyl(0, 13.2, 15.6, 3.2, 2.3, SLV);
    }, true);

    S.grp(() => {
      S.cyl(0, -1.5, 6.0, 18.0, 4.6, 4.0, WH);
    }, true);

    S.grp(() => {
      S.ell(0, -3.5, 31.5, 18.0, 11.2, 18.0, WH);
      S.ycyl(0, -3.0, 6.2, 31.5, 18.4, WH, (x, y, z) => {
        if (y < 6.0) return WH;
        const dz = z - 31.5, d = Math.hypot(x, dz);
        if (d > 15.8) return WH;
        if (d < 2.2) return SLV;
        if (Math.abs(d - 10.2) < 0.52 || Math.abs(d - 14.3) < 0.52) return SLV;
        if ((Math.abs(x) < 0.52 || Math.abs(dz) < 0.52) && d > 3.6 && d < 15.6) return SLV;
        if (d > 3.6 && d < 6.4) return pulse > 0.45 ? HT[6] : HT[5];
        if (d <= 3.6) return HT[3];
        if (d > 14.5) return SLV;
        const rt = d / 15.5;
        const heat = (1 - rt * 0.80) * 0.76 + pulse * 0.30;
        const idx = Math.max(0, Math.min(5, Math.floor(heat * 5.8)));
        return HT[idx];
      });
    }, true);

    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 9) % N) / N;
      const sx = -10 + i * 6.5;
      const sy = 10 + u * 5.0;
      const sz = 28 + u * 16.0;
      if (u < 0.82) S.spark([sx, sy, sz], u < 0.4 ? 1 : 0, HT[5][0]);
    }
    void DK;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return app_halogen_heater_iso;
},
function(){
const app_rice_warmer_pot_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 60, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.46) {
    const b = rgb(h), D = [46, 22, 58], L = [255, 252, 240];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f7ff"), MISTL = hx("#8fa0c2");

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    seg(p0, p1, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / Math.max(1.1, Math.min(r0, r1) * 0.7)));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
      }
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 3) + seed * 5 + N) % 10 >= 6) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.55 - (f / N) * Math.PI * 2 + seed) * 1.5);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    }
  };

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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = Math.max(sa, q[2]), zb = q[3];
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const WH = ramp("#e8edf8", 0.44), SLV = ramp("#a5b2cc", 0.48), DK = ramp("#383044", 0.55);
  const WT = flat("#47b5f0"), WT_L = flat("#a8e6ff"), RD = flat("#eb454b"), GRN = flat("#54eb80");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const lp = 0.5 + 0.5 * Math.sin(ph * 2);
    const glintZ = 14 + (t / N) * 16;

    S.grp(() => {
      S.cyl(0, 0, 0, 3.6, 13.6, 14.0, SLV);
    }, true);

    S.grp(() => {
      S.cyl(0, 0, 3.6, 38.0, 14.2, 13.6, WH, (x, y, z) => {
        if (z < 9.5 || z > 34.5) return SLV;
        const ang = Math.atan2(y, x);
        if (Math.abs(ang - 1.57) < 0.25 && z > 12.5 && z < 30.5) {
          if (Math.abs(ang - 1.57) > 0.19 || z < 13.5 || z > 29.5) return SLV;
          const wtTop = 26.5 + Math.sin(ph) * 0.4;
          if (z > wtTop) return WH;
          if (Math.abs(z - wtTop) < 1.0) return RD;
          if (Math.abs(z - glintZ) < 1.4) return WT_L;
          if ((Math.floor(z) % 4 === 0) && ang > 1.57 + 0.11) return DK;
          return WT;
        }
        if (Math.abs(ang - 1.0) < 0.08 && z > 26 && z < 28) return lp > 0.4 ? RD : SLV;
        if (Math.abs(ang - 1.0) < 0.08 && z > 22 && z < 24) return GRN;
        if (Math.abs(ang - 2.2) < 0.12 && z > 12 && z < 32) return flat("#ffffff");
        return WH;
      });
    }, true);

    S.grp(() => {
      S.cyl(0, 0, 38.0, 42.6, 13.6, 12.2, SLV, (x, y, z, i, nz) => {
        if (nz > 0.5 && x > 3.5 && x < 7.5 && y > -4 && y < -1) return DK;
        return SLV;
      });
      S.box(-3.8, 1.5, 44.0, 3.8, 3.2, 1.6, WH);
      S.ell(0.8, 1.5, 43.4, 1.4, 1.4, 0.8, RD);
    }, true);

    S.grp(() => {
      S.seg([-11.5, 4.0, 35.0], [-18.5, 6.2, 34.0], 2.5, 1.8, SLV);
      S.seg([-18.5, 6.2, 34.0], [-19.2, 6.5, 30.8], 1.7, 1.4, DK);
    }, true);

    S.grp(() => {
      S.seg([11.8, -4.5, 35.5], [17.8, -6.5, 33.0], 2.0, 1.8, DK);
      S.seg([17.8, -6.5, 33.0], [18.5, -6.8, 14.0], 1.8, 1.8, DK);
      S.seg([18.5, -6.8, 14.0], [12.8, -4.8, 12.0], 1.8, 2.0, DK);
    }, true);

    S.steam([5.5, -2.5, 46.5], 12, t, 0);
    S.steam([7.0, -4.0, 47.0], 10, t, 2);
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return app_rice_warmer_pot_iso;
},
function(){
const app_sewing_electric_iso = (() => {
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.46) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 252, 240];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  let prims = [], lines = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    xcyl(x0, x1, cy, cz, r, mat, pat) { add({ k: 5, c: [(x0 + x1) / 2, cy, cz], q: [x0, x1, cy, cz, r], r: Math.hypot(r, (x1 - x0) / 2), mat, pat }); },
    ycyl(cx, y0, y1, cz, r, mat, pat) { add({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat }); },
    line(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = Math.max(sa, q[2]), zb = q[3];
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else if (p.k === 4) {
      const q = p.q, ux = X0 - q[0], uz = -q[3], r = q[4];
      const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), lo = Math.max((-B - sq) / A, q[1] - Y0), sb = (-B + sq) / A, yb = q[2] - Y0;
      if (sb >= yb) { if (yb < lo) return false; hs = yb; hnx = 0; hny = 1; hnz = 0; }
      else { if (sb < lo) return false; hs = sb; const a = ux + hs, b = uz + hs, l = Math.hypot(a, b) || 1; hnx = a / l; hny = 0; hnz = b / l; }
    } else {
      const q = p.q, uy = Y0 - q[2], uz = -q[3], r = q[4];
      const A = 2, B = uy + uz, C = uy * uy + uz * uz - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), lo = Math.max((-B - sq) / A, q[0] - X0), sb = (-B + sq) / A, xb = q[1] - X0;
      if (sb >= xb) { if (xb < lo) return false; hs = xb; hnx = 1; hny = 0; hnz = 0; }
      else { if (sb < lo) return false; hs = sb; const a = uy + hs, b = uz + hs, l = Math.hypot(a, b) || 1; hnx = 0; hny = a / l; hnz = b / l; }
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const WH = ramp("#e8eef8", 0.44), AQ = ramp("#4aa4d6", 0.48), SLV = ramp("#a8b4ce", 0.48);
  const BL = ramp("#3b7ed9", 0.52), RD = ramp("#dc3b48", 0.52), GRN = flat("#54eb80"), ST = flat("#ffffff");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const nd = Math.round(2.4 * (0.5 + 0.5 * Math.sin(ph * 4)));
    const stShift = Math.floor(t / 2) % 4;

    S.grp(() => {
      S.box(0, 0, 4.0, 21.0, 8.8, 4.0, WH, (x, y, z, i, nz) => {
        if (nz > 0.5 && x < -4 && x > -18 && Math.abs(y) < 5.5) return SLV;
        if (y > 8.4 && z > 3.2 && z < 4.9) return AQ;
        return WH;
      });
    }, true);

    S.grp(() => {
      S.box(12.2, 0, 17.2, 8.4, 7.6, 10.5, WH, (x, y, z) => {
        if (y > 7.2 && z > 19.5 && z < 21.5 && x > 6 && x < 8.5) return t % 8 < 4 ? GRN : AQ;
        return WH;
      });
      S.ycyl(13.2, 7.2, 9.2, 15.2, 3.3, AQ, (x, y, z) => {
        if (y > 8.9 && Math.hypot(x - (13.2 + Math.cos(ph) * 1.4), z - (15.2 + Math.sin(ph) * 1.4)) < 0.9) return RD;
        return AQ;
      });
      S.xcyl(20.4, 24.4, 0, 23.0, 5.2, WH, (x, y, z) => {
        const ang = Math.atan2(z - 23.0, y);
        return Math.sin(ang * 8 + ph * 4) > 0.3 ? SLV : WH;
      });
    }, true);

    S.grp(() => {
      S.box(-1.0, 0, 26.8, 17.2, 7.0, 5.2, WH, (x, y, z) => {
        if (y > 6.6 && z > 25.0 && z < 27.4) return AQ;
        return WH;
      });
      S.box(-13.8, 0, 21.5, 4.4, 6.2, 4.5, WH);
    }, true);

    S.grp(() => {
      S.cyl(10.8, 0, 32.0, 39.2, 3.0, 3.0, RD);
      S.cyl(10.8, 0, 31.6, 32.8, 3.6, 3.6, SLV);
      S.cyl(10.8, 0, 38.6, 39.8, 3.6, 3.6, SLV);
      S.cyl(10.8, 0, 39.8, 41.2, 0.9, 0.9, SLV);
    }, true);

    S.grp(() => {
      S.box(-14.2, 3.5, 8.6, 7.4, 10.2, 0.85, BL, (x, y) => {
        if (Math.abs(x + 13.8) < 0.9 && (((Math.floor(y + stShift + 20)) % 3) < 2)) return ST;
        return BL;
      });
      S.box(-14.2, 14.5, 4.6, 7.4, 1.3, 4.2, BL, (x, y, z) => {
        if (Math.abs(x + 13.8) < 0.9 && (((Math.floor(z + stShift + 20)) % 3) < 2)) return ST;
        return BL;
      });
    }, true);

    S.line([8.0, 2.0, 36.5], [-13.8, 2.5, 32.2], hx("#e0454e"));
    S.line([-13.8, 2.5, 17.5 - nd], [-13.8, 2.5, 8.8 - nd], hx("#dce4f5"));
    S.line([-15.8, 2.5, 10.0], [-11.8, 2.5, 10.0], hx("#96a6c4"));
    if (nd >= 2) S.spark([-10.5, 4.5, 12.0], 1, hx("#b8f0ff"));
  }

  function render(t) {
    prims = []; lines = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        put(x, y, s[2]);
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return app_sewing_electric_iso;
}
]);
