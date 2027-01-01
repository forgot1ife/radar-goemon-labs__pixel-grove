window.pixelBatch("9161-iso",[
function(){
const mon_dark_knight_mini_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 64, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [22, 16, 36], L = [226, 224, 248];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1b1324"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) { S.ball(a, r, mat, pat); return; }
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fff0a8")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    scr
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const cz = oz + zb * dz, rc = q[4] + kk * (cz - q[2]);
      const cx = ux + zb * dx, cy = uy + zb * dy;
      if (cx * cx + cy * cy <= rc * rc + 1e-5) { best = zb; bnz = dz > 0 ? 1 : -1; }
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) > 1e-8) {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            if (st < za - 1e-5 || st > zb + 1e-5 || st <= best) continue;
            const r = q[4] + kk * (oz + st * dz - q[2]);
            if (r < -1e-4) continue;
            const x = ux + st * dx, y = uy + st * dy, l = Math.hypot(x, y, kk * r) || 1;
            best = st; bnx = x / l; bny = y / l; bnz = -kk * r / l;
          }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const a = p.a, b = p.b, u = p.u, L = p.L, r = p.cr, r2 = r * r;
      const wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const da = dx * u[0] + dy * u[1] + dz * u[2], wa = wx * u[0] + wy * u[1] + wz * u[2];
      const dpx = dx - da * u[0], dpy = dy - da * u[1], dpz = dz - da * u[2];
      const wpx = wx - wa * u[0], wpy = wy - wa * u[1], wpz = wz - wa * u[2];
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const A = dpx * dpx + dpy * dpy + dpz * dpz;
      if (A > 1e-8) {
        const B = wpx * dpx + wpy * dpy + wpz * dpz, C = wpx * wpx + wpy * wpy + wpz * wpz - r2, D = B * B - A * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / A, h = wa + st * da;
          if (h >= 0 && h <= L) { best = st; bnx = (wpx + st * dpx) / r; bny = (wpy + st * dpy) / r; bnz = (wpz + st * dpz) / r; }
        }
      }
      const Ad = dx * dx + dy * dy + dz * dz;
      for (const e of [a, b]) {
        const ex = ox - e[0], ey = oy - e[1], ez = oz - e[2];
        const B = ex * dx + ey * dy + ez * dz, C = ex * ex + ey * ey + ez * ez - r2, D = B * B - Ad * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / Ad;
          if (st > best) { best = st; bnx = (ex + st * dx) / r; bny = (ey + st * dy) / r; bnz = (ez + st * dz) / r; }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const plate = ramp("#453f5e", 0.58, 0.55);
  const darkP = ramp("#2d283f", 0.52, 0.45);
  const trim = ramp("#948db8", 0.50, 0.62);
  const blade = ramp("#808bb0", 0.52, 0.72);
  const cape = ramp("#3d2f52", 0.62, 0.35);
  const plume = ramp("#a82238", 0.55, 0.45);
  const gold = ramp("#d9a23b", 0.50, 0.55);
  const redCore = flat("#ff2e4c"), redBright = flat("#ffb3ba"), visor = flat("#110a16");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.8;
    const capeWave = Math.sin(ph * 2) * 2.2;
    const swordTilt = Math.sin(ph) * 0.04;
    const eyeFlare = (Math.sin(ph * 2 - 0.5) > 0.35);

    // Billowing tattered cape behind (-y)
    S.grp(() => {
      for (let k = 0; k < 5; k++) {
        const u = (k - 2) * 4.4;
        const w = Math.sin(ph * 2 - k * 0.6) * (1.8 + k * 0.25);
        S.caps([u * 0.9, -6, 26 + breath], [u * 1.15 - 2, -13 - Math.abs(w) * 0.4, 9 + (k % 2) * 2], 4.2 - Math.abs(k - 2) * 0.3, cape, (x, y, z) => {
          return (z < 12 + (k % 2) * 2) ? darkP : cape;
        });
      }
      S.caps([-6, -8, 22 + breath], [-11, -15 + capeWave * 0.4, 6], 3.4, cape);
      S.caps([6, -8, 22 + breath], [9, -15 - capeWave * 0.4, 7], 3.4, cape);
    });

    // Legs & heavy sabaton boots
    for (const side of [-1, 1]) {
      const lx = side * 5.8;
      S.grp(() => {
        S.box(lx, 2.2, 2.4, 3.6, 5.2, 2.4, darkP);
        S.ell(lx, 5.6, 2.0, 3.4, 3.0, 2.0, plate);
        S.cyl(lx, 0, 4.0, 12.0 + breath * 0.3, 3.8, 3.5, plate, (x, y, z) => (z > 7.5 && z < 9.0) ? trim : plate);
      });
    }

    // Armored skirt / tassets
    S.grp(() => {
      S.box(0, 0, 14.5 + breath * 0.5, 9.8, 7.6, 3.4, darkP, (x, y, z) => {
        if (Math.abs(x) < 1.2 && y > 6.5) return gold;
        if (Math.abs(x) > 4.2 && z < 13.0) return trim;
        return darkP;
      });
      S.box(-6.8, 4.6, 13.8 + breath * 0.5, 3.4, 2.2, 3.8, plate);
      S.box(6.8, 4.6, 13.8 + breath * 0.5, 3.4, 2.2, 3.8, plate);
    });

    // Torso breastplate with beveled ribs
    S.line_(() => {
      S.box(0, 0, 23.0 + breath, 9.6, 7.2, 6.2, plate, (x, y, z) => {
        if (z > 17.5 + breath && z < 19.2 + breath) return gold;
        if (y > 6.2 && Math.abs(x) < 1.4 && z > 20 + breath) return trim;
        if (y > 6.2 && Math.abs(z - (25 + breath)) < 1.0) return trim;
        return plate;
      });
    });

    // Big layered pauldrons
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.ell(side * 12.4, 0, 27.6 + breath, 6.0, 6.8, 5.2, plate, (x, y, z) => {
          return (z < 24.5 + breath && Math.abs(z - (24.0 + breath)) < 1.1) ? trim : plate;
        });
        S.caps([side * 12.4, 0, 29.0 + breath], [side * 15.8, -0.8, 33.4 + breath], 1.7, trim);
      });
    }

    // Left arm & gauntlet on hip
    S.grp(() => {
      S.caps([-12.4, 1.5, 24.5 + breath], [-12.0, 5.5, 16.5 + breath], 3.2, darkP);
      S.ball([-11.2, 6.8, 15.2 + breath], 3.4, plate, (x, y, z) => (z > 16.5 + breath) ? trim : plate);
    });

    // Right arm extended slightly out holding greatsword cleanly beside armor
    S.grp(() => {
      S.caps([12.2, 1.0, 24.5 + breath], [17.0, 4.5, 19.8 + breath], 3.1, darkP);
      S.ball([18.4, 5.2, 19.4 + breath], 3.3, plate, (x, y, z) => (z > 21.0 + breath) ? trim : plate);
    });

    // Crimson helmet crest plume curving smoothly back
    S.grp(() => {
      const pw = Math.sin(ph * 2) * 0.8;
      S.caps([0, -1, 44.5 + breath], [-1.5, -5.5, 47.2 + breath + pw], 2.5, plume);
      S.caps([-1.5, -5.5, 47.2 + breath + pw], [-3.5, -10.5, 45.0 + breath], 1.9, plume);
      S.caps([-3.5, -10.5, 45.0 + breath], [-4.8, -13.5, 41.2 + breath - pw], 1.2, plume);
    });

    // Full plate great helm + horns + glowing red visor eyes
    S.line_(() => {
      S.ell(0, 0.5, 36.8 + breath, 9.6, 9.8, 9.4, plate, (x, y, z, nx, ny, nz) => {
        if (ny > 0.45 && z > 34.4 + breath && z < 37.8 + breath && Math.abs(x) < 6.8) {
          if (Math.abs(x) > 1.8 && Math.abs(x) < 5.0 && z > 35.1 + breath && z < 37.1 + breath) {
            return (eyeFlare && Math.abs(x) > 2.6 && Math.abs(x) < 4.2) ? redBright : redCore;
          }
          return visor;
        }
        if (ny > 0.35 && Math.abs(x) < 1.1 && z > 29.0 + breath && z < 44.0 + breath) return trim;
        if (ny > 0.4 && Math.abs(z - (31.0 + breath)) < 0.8) return darkP;
        return plate;
      });
    });

    // Curved demon-knight horns
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.caps([side * 8.2, 0, 40.5 + breath], [side * 12.6, 0.5, 45.2 + breath], 2.4, darkP);
        S.caps([side * 12.6, 0.5, 45.2 + breath], [side * 11.4, 2.0, 50.8 + breath], 1.4, trim);
      });
    }

    // Greatsword held heroically upright & angled outward in right hand
    S.rot(mul(Ry(0.28 + swordTilt), Rx(-0.08)), [0, 0, 0], [18.6, 5.2, 19.4 + breath]);
    S.line_(() => {
      S.ball([0, 0, -7.8], 2.1, gold);
      S.caps([0, 0, -6.4], [0, 0, 3.8], 1.5, darkP);
      S.box(0, 0, 4.8, 6.2, 1.9, 1.5, gold);
      // Broad gleaming diamond-beveled steel blade rising clear of armor
      S.pl([
        [0.42, 0.91, 0.0, 2.75],
        [-0.42, 0.91, 0.0, 2.75],
        [0.42, -0.91, 0.0, 2.75],
        [-0.42, -0.91, 0.0, 2.75],
        [0, 0, -1, -6.0],
        [0, 0, 1, 29.5]
      ], [0, 0, 17.75], 12.8, blade, (x, y, z) => {
        if (Math.abs(x) < 0.75 && z < 23.0) return darkP;
        const sweep = 8 + ((t * 1.2) % 28);
        if (Math.abs(z - sweep) < 2.2) return flat("#eef6ff");
        return blade;
      });
      S.pl([
        [0.84, 0.34, 0.36, 13.4],
        [-0.84, 0.34, 0.36, 13.4],
        [0.84, -0.34, 0.36, 13.4],
        [-0.84, -0.34, 0.36, 13.4],
        [0, 0, -1, -29.0],
        [0, 0, 1, 36.8]
      ], [0, 0, 32.9], 5.0, blade);
    });
    S.end();

    S.tw(t, 6, [27.5, 4.0, 50.0 + breath], hx("#9ee3ff"));
    S.tw(t, 28, [-3.4, 10.5, 36.2 + breath], hx("#ff8090"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_dark_knight_mini_iso;
},
function(){
const mon_cactus_monster_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 62, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, l = lt === undefined ? 0.50 : lt;
    const D = [22, 54, 48], L = [235, 255, 198];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.45), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1b2a1f"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) { S.ball(a, r, mat, pat); return; }
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffe566")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
    if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const a = p.a, b = p.b, u = p.u, L = p.L, r = p.cr, r2 = r * r;
      const wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const da = dx * u[0] + dy * u[1] + dz * u[2], wa = wx * u[0] + wy * u[1] + wz * u[2];
      const dpx = dx - da * u[0], dpy = dy - da * u[1], dpz = dz - da * u[2];
      const wpx = wx - wa * u[0], wpy = wy - wa * u[1], wpz = wz - wa * u[2];
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const A = dpx * dpx + dpy * dpy + dpz * dpz;
      if (A > 1e-8) {
        const B = wpx * dpx + wpy * dpy + wpz * dpz, C = wpx * wpx + wpy * wpy + wpz * wpz - r2, D = B * B - A * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / A, h = wa + st * da;
          if (h >= 0 && h <= L) { best = st; bnx = (wpx + st * dpx) / r; bny = (wpy + st * dpy) / r; bnz = (wpz + st * dpz) / r; }
        }
      }
      const Ad = dx * dx + dy * dy + dz * dz;
      for (const e of [a, b]) {
        const ex = ox - e[0], ey = oy - e[1], ez = oz - e[2];
        const B = ex * dx + ey * dy + ez * dz, C = ex * ex + ey * ey + ez * ez - r2, D = B * B - Ad * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / Ad;
          if (st > best) { best = st; bnx = (ex + st * dx) / r; bny = (ey + st * dy) / r; bnz = (ez + st * dz) / r; }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const cactus = ramp("#45a64a", 0.56, 0.55);
  const ribDk = ramp("#28733d", 0.55, 0.40);
  const flower = ramp("#eb4055", 0.54, 0.45);
  const petalIn = ramp("#ff7a82", 0.42, 0.55);
  const pollen = ramp("#f0a629", 0.45, 0.65);
  const spine = flat("#ffe566");
  const eyeCol = flat("#1e1624"), whiteCol = flat("#ffffff"), blush = flat("#ff8ea0");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hopCycle = Math.abs(Math.sin(ph * 2));
    const hop = hopCycle * 4.5;
    const sq = hop < 0.8 ? 1.07 : (hop > 3.2 ? 0.94 : 1.0);
    const armL = Math.sin(ph * 2) * 3.8;
    const armR = Math.sin(ph * 2 + Math.PI) * 3.8;
    const blink = (t >= 34 && t <= 36);

    // Stubby hopping cactus feet
    S.grp(() => {
      S.ell(-6.2, 2.5, 2.6 + hop * 0.65, 3.6, 4.4, 2.6, ribDk);
      S.ell(6.2, 1.5, 2.6 + hop * 0.85, 3.6, 4.4, 2.6, ribDk);
    });

    // Main ribbed plump cactus body (overlapping sculpted vertical ribs)
    S.grp(() => {
      const rx = 12.6 * sq, ry = 11.4 * sq, rz = 16.5 / sq;
      const cz = 19.5 + hop;
      S.ell(0, 0, cz, rx, ry, rz, cactus, (x, y, z, nx, ny, nz) => {
        const ang = Math.atan2(y, x);
        const rib = Math.sin(ang * 6.0);
        if (Math.abs(y - 10) < 4 && ny > 0.35) {
          // Cute face on front-left (+y)
          for (const ex of [-4.4, 4.4]) {
            const dx = x - ex, dz = z - (cz + 1.2);
            if (blink) {
              if (Math.abs(dx) < 2.2 && Math.abs(dz) < 0.65) return eyeCol;
            } else {
              if (dx * dx + dz * dz < 4.6) {
                if (dx < -0.2 && dz > 0.3 && dx * dx + dz * dz < 2.8) return whiteCol;
                return eyeCol;
              }
            }
            const bx = x - (ex * 1.48), bz = z - (cz - 1.8);
            if (bx * bx / 4.2 + bz * bz / 2.2 < 1.0) return blush;
          }
          // Happy U-smile
          const mx = x, mz = z - (cz - 1.6) - (x * x) * 0.14;
          if (Math.abs(mx) < 2.2 && Math.abs(mz + 0.5) < 0.55) return eyeCol;
        }
        if (rib < -0.68 && nz < 0.72) return ribDk;
        if (rib > 0.78 && z > 10 + hop && z < 32 + hop && Math.abs((z - hop) % 7.5 - 3.7) < 0.55 && ny < 0.85) return spine;
        return cactus;
      });
    });

    // Little spine spikes sticking off main silhouette
    for (const [sx, sy, sz, ox, oy] of [
      [-12.5, -2, 22, -2.5, -0.5], [12.5, -1, 24, 2.5, -0.2],
      [-9.5, -8, 29, -1.8, -1.8], [9.5, -7, 29, 1.8, -1.8],
      [-12.0, 4, 15, -2.2, 0.8], [12.0, 3, 15, 2.2, 0.6]
    ]) {
      S.caps([sx, sy, sz + hop], [sx + ox, sy + oy, sz + hop + 0.8], 0.75, spine);
    }

    // Left waving cactus arm (-x, slight forward +y)
    S.rot(Ry(-armL * 0.045), [-11, 0, 17 + hop]);
    S.grp(() => {
      S.caps([-11.5, 0.5, 17.5 + hop], [-19.5, 2.0, 19.0 + hop], 4.2, cactus, (x, y, z) => {
        return (Math.abs(y - 2.0) > 2.8) ? ribDk : cactus;
      });
      S.caps([-19.5, 2.0, 19.0 + hop], [-19.0, 2.5, 28.5 + hop], 4.0, cactus, (x, y, z) => {
        return (Math.abs(z - (24 + hop)) < 0.6 && x < -21.5) ? spine : cactus;
      });
      S.caps([-22.5, 2.5, 25 + hop], [-24.5, 2.5, 26 + hop], 0.7, spine);
      S.caps([-19.5, 2.5, 32.2 + hop], [-19.5, 2.5, 34.0 + hop], 0.7, spine);
    });
    S.end();

    // Right waving cactus arm (+x, slight back -y)
    S.rot(Ry(armR * 0.045), [11, 0, 18 + hop]);
    S.grp(() => {
      S.caps([11.5, -0.5, 18.0 + hop], [19.5, -1.5, 20.0 + hop], 4.2, cactus, (x, y, z) => {
        return (Math.abs(y + 1.5) > 2.8) ? ribDk : cactus;
      });
      S.caps([19.5, -1.5, 20.0 + hop], [19.0, -1.0, 29.0 + hop], 4.0, cactus);
      S.caps([22.5, -1.0, 26 + hop], [24.5, -1.0, 27 + hop], 0.7, spine);
      S.caps([19.0, -1.0, 32.6 + hop], [19.0, -1.0, 34.4 + hop], 0.7, spine);
    });
    S.end();

    // Vibrant layered red flower crown on top
    const fz = 36.2 + hop;
    S.grp(() => {
      for (let i = 0; i < 6; i++) {
        const a = i * (Math.PI / 3) + Math.sin(ph) * 0.08;
        S.ell(Math.cos(a) * 6.0, Math.sin(a) * 5.2, fz + 1.2, 4.4, 3.6, 3.0, i % 2 === 0 ? flower : petalIn);
      }
      S.ell(0, 0, fz + 4.4, 4.8, 4.4, 3.6, petalIn);
      S.ball([0, 0.5, fz + 6.4], 2.6, pollen);
    });

    S.tw(t, 8, [6.5, 6.5, fz + 6.0], hx("#ffc7c2"));
    S.tw(t, 28, [-7.5, 4.0, fz + 4.0], hx("#ffe566"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_cactus_monster_iso;
},
function(){
const mon_lightning_wisp_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.58 : lt;
    const D = [142, 62, 12], L = [255, 255, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.52), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c203b"), WHITE = hx("#ffffff");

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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) { S.ball(a, r, mat, pat); return; }
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#6be6ff")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.08 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const cz = oz + zb * dz, rc = q[4] + kk * (cz - q[2]);
      const cx = ux + zb * dx, cy = uy + zb * dy;
      if (cx * cx + cy * cy <= rc * rc + 1e-5) { best = zb; bnz = dz > 0 ? 1 : -1; }
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) > 1e-8) {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            if (st < za - 1e-5 || st > zb + 1e-5 || st <= best) continue;
            const r = q[4] + kk * (oz + st * dz - q[2]);
            if (r < -1e-4) continue;
            const x = ux + st * dx, y = uy + st * dy, l = Math.hypot(x, y, kk * r) || 1;
            best = st; bnx = x / l; bny = y / l; bnz = -kk * r / l;
          }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const a = p.a, b = p.b, u = p.u, L = p.L, r = p.cr, r2 = r * r;
      const wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const da = dx * u[0] + dy * u[1] + dz * u[2], wa = wx * u[0] + wy * u[1] + wz * u[2];
      const dpx = dx - da * u[0], dpy = dy - da * u[1], dpz = dz - da * u[2];
      const wpx = wx - wa * u[0], wpy = wy - wa * u[1], wpz = wz - wa * u[2];
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const A = dpx * dpx + dpy * dpy + dpz * dpz;
      if (A > 1e-8) {
        const B = wpx * dpx + wpy * dpy + wpz * dpz, C = wpx * wpx + wpy * wpy + wpz * wpz - r2, D = B * B - A * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / A, h = wa + st * da;
          if (h >= 0 && h <= L) { best = st; bnx = (wpx + st * dpx) / r; bny = (wpy + st * dpy) / r; bnz = (wpz + st * dpz) / r; }
        }
      }
      const Ad = dx * dx + dy * dy + dz * dz;
      for (const e of [a, b]) {
        const ex = ox - e[0], ey = oy - e[1], ez = oz - e[2];
        const B = ex * dx + ey * dy + ez * dz, C = ex * ex + ey * ey + ez * ez - r2, D = B * B - Ad * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / Ad;
          if (st > best) { best = st; bnx = (ex + st * dx) / r; bny = (ey + st * dy) / r; bnz = (ez + st * dz) / r; }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const core = ramp("#ffc824", 0.50, 0.78);
  const corona = ramp("#fff06b", 0.42, 0.72);
  const arcBlue = [hx("#16439e"), hx("#248ef5"), hx("#248ef5"), hx("#6be6ff"), hx("#ffffff")];
  const arcLite = flat("#6be6ff");
  const eyeBlue = flat("#248ef5"), eyeW = flat("#ffffe8"), mouth = flat("#4d281c");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 3.2;
    const pulse = 1 + Math.sin(ph * 4) * 0.05;

    // Glowing floating wisp body with solar crest spikes
    S.grp(() => {
      S.ball([0, 0, bob], 12.6 * pulse, core, (x, y, z, nx, ny, nz) => {
        if (ny > 0.42) {
          for (const ex of [-4.2, 4.2]) {
            if (Math.abs(x - ex) < 2.1 && Math.abs(z - (bob + 1.2)) < 2.1) {
              return (Math.abs(x - ex) < 1.3 && Math.abs(z - (bob + 1.2)) < 1.3) ? eyeW : eyeBlue;
            }
          }
          const wz = bob - 3.8 + Math.sin(x * 1.1) * 0.75;
          if (Math.abs(x) < 3.6 && Math.abs(z - wz) < 0.7) return mouth;
        }
        return core;
      });
      // Sculpted spiky plasma crown & fins around the sphere
      const spikes = [
        [[0, 0, bob + 10], [0, 0, bob + 20.5], 3.2, 0.4],
        [[-9, -2, bob + 6], [-15, -3, bob + 12.5], 2.5, 0.4],
        [[9, -2, bob + 6], [15, -3, bob + 12.5], 2.5, 0.4],
        [[-10, 0, bob - 2], [-16.5, 0, bob - 4.5], 2.4, 0.4],
        [[10, 0, bob - 2], [16.5, 0, bob - 4.5], 2.4, 0.4],
        [[0, -1, bob - 10], [0, -1, bob - 16.5], 2.6, 0.4]
      ];
      for (const [p0, p1, r0] of spikes) {
        S.caps(p0, [p0[0] * 0.55 + p1[0] * 0.45, p0[1] * 0.55 + p1[1] * 0.45, p0[2] * 0.55 + p1[2] * 0.45], r0, corona);
        S.caps([p0[0] * 0.55 + p1[0] * 0.45, p0[1] * 0.55 + p1[1] * 0.45, p0[2] * 0.55 + p1[2] * 0.45], p1, r0 * 0.42, corona);
      }
    });

    // Two electric blue orbiting rings encircling the lower waist so eyes & mouth stay crisp
    const rings = [
      { rx: 0.58, rz: ph + 0.5, rad: 18.4, n: 12, phase: 0 },
      { rx: -0.54, rz: -ph + 2.6, rad: 17.4, n: 10, phase: 1.9 }
    ];
    rings.forEach((rg, ri) => {
      S.rot(mul(Rz(rg.rz), Rx(rg.rx)), [0, 0, bob]);
      const pts = [];
      for (let i = 0; i < rg.n; i++) {
        const a = (i / rg.n) * Math.PI * 2;
        const jitter = ((i + Math.floor(t / 3) + ri * 3) % 3 === 0 ? 1.8 : (i % 2 === 0 ? -1.4 : 0.9));
        const r = rg.rad + jitter;
        const zj = Math.sin(a * 4 + t * 0.65 + rg.phase) * 1.4 - 6.0;
        pts.push([Math.cos(a) * r, Math.sin(a) * r, bob + zj]);
      }
      for (let i = 0; i < rg.n; i++) {
        if ((i + Math.floor(t / 3) + ri * 2) % 3 === 0) continue;
        const p0 = pts[i], p1 = pts[(i + 1) % rg.n];
        S.caps(p0, p1, 0.95, (i + t) % 4 === 0 ? arcLite : arcBlue);
      }
      S.end();
    });

    S.tw(t, 0, [17, -4, bob + 11], hx("#6be6ff"));
    S.tw(t, 12, [-17, 7, bob - 8], hx("#fff06b"));
    S.tw(t, 24, [14, 14, bob + 12], hx("#6be6ff"));
    S.tw(t, 36, [-15, -10, bob + 12], hx("#ffffff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_lightning_wisp_iso;
},
function(){
const mon_pumpkin_knight_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 66, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 30], L = [255, 240, 200];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.45), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) { S.ball(a, r, mat, pat); return; }
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffd966")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const cz = oz + zb * dz, rc = q[4] + kk * (cz - q[2]);
      const cx = ux + zb * dx, cy = uy + zb * dy;
      if (cx * cx + cy * cy <= rc * rc + 1e-5) { best = zb; bnz = dz > 0 ? 1 : -1; }
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) > 1e-8) {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            if (st < za - 1e-5 || st > zb + 1e-5 || st <= best) continue;
            const r = q[4] + kk * (oz + st * dz - q[2]);
            if (r < -1e-4) continue;
            const x = ux + st * dx, y = uy + st * dy, l = Math.hypot(x, y, kk * r) || 1;
            best = st; bnx = x / l; bny = y / l; bnz = -kk * r / l;
          }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const a = p.a, b = p.b, u = p.u, L = p.L, r = p.cr, r2 = r * r;
      const wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const da = dx * u[0] + dy * u[1] + dz * u[2], wa = wx * u[0] + wy * u[1] + wz * u[2];
      const dpx = dx - da * u[0], dpy = dy - da * u[1], dpz = dz - da * u[2];
      const wpx = wx - wa * u[0], wpy = wy - wa * u[1], wpz = wz - wa * u[2];
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const A = dpx * dpx + dpy * dpy + dpz * dpz;
      if (A > 1e-8) {
        const B = wpx * dpx + wpy * dpy + wpz * dpz, C = wpx * wpx + wpy * wpy + wpz * wpz - r2, D = B * B - A * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / A, h = wa + st * da;
          if (h >= 0 && h <= L) { best = st; bnx = (wpx + st * dpx) / r; bny = (wpy + st * dpy) / r; bnz = (wpz + st * dpz) / r; }
        }
      }
      const Ad = dx * dx + dy * dy + dz * dz;
      for (const e of [a, b]) {
        const ex = ox - e[0], ey = oy - e[1], ez = oz - e[2];
        const B = ex * dx + ey * dy + ez * dz, C = ex * ex + ey * ey + ez * ez - r2, D = B * B - Ad * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / Ad;
          if (st > best) { best = st; bnx = (ex + st * dx) / r; bny = (ey + st * dy) / r; bnz = (ez + st * dz) / r; }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const pumpkin = ramp("#eb7521", 0.55, 0.50);
  const pumpDk = ramp("#bd4419", 0.55, 0.40);
  const stem = ramp("#3f6632", 0.55, 0.45);
  const iron = ramp("#6b748c", 0.52, 0.58);
  const rust = ramp("#8c4a2e", 0.55, 0.40);
  const cape = ramp("#962626", 0.58, 0.40);
  const wood = ramp("#7d4c2c", 0.55, 0.42);
  const glowA = flat("#ffd966"), glowB = flat("#fff8c2"), carve = flat("#591808");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.65;
    const spearTilt = Math.sin(ph) * 0.055;
    const flamePulse = Math.sin(ph * 4) > 0.0;
    const eyeGlow = flamePulse ? glowB : glowA;

    // Small tattered crimson cape peeking behind
    S.grp(() => {
      S.caps([-5, -5, 22 + bob], [-9, -11, 8], 4.2, cape);
      S.caps([1, -6, 22 + bob], [-2, -12, 9], 4.0, cape);
    });

    // Armored boots & greaves
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.box(side * 5.2, 2.0, 2.4, 3.3, 4.8, 2.4, rust);
        S.cyl(side * 5.2, 0, 4.0, 11.2 + bob * 0.4, 3.5, 3.2, iron, (x, y, z) => (z < 6.8) ? rust : iron);
      });
    }

    // Armored waist skirt
    S.box(0, 0, 13.5 + bob * 0.5, 8.8, 6.8, 3.0, rust, (x, y, z) => {
      if (Math.abs(x) < 1.2 && y > 5.8) return iron;
      return (z > 14.5) ? iron : rust;
    });

    // Rusted iron knight cuirass
    S.line_(() => {
      S.box(0, 0, 20.8 + bob, 8.8, 6.6, 5.2, iron, (x, y, z) => {
        if ((x * x + (z - 19) * (z - 19)) % 13 < 2.2) return rust;
        if (y > 5.5 && Math.abs(x) < 1.1) return rust;
        return iron;
      });
    });

    // Layered rusty pauldrons & arms
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.ell(side * 10.6, 0, 23.6 + bob, 4.8, 5.6, 4.2, iron, (x, y, z) => (z < 21.8 + bob) ? rust : iron);
      });
    }
    S.caps([-10.6, 1.5, 21.0 + bob], [-10.0, 5.2, 14.5 + bob], 2.8, rust);
    S.ball([-9.5, 6.2, 13.5 + bob], 2.9, iron);
    S.caps([10.6, 1.2, 21.0 + bob], [14.2, 5.8, 17.5 + bob], 2.8, iron);
    S.ball([14.8, 6.6, 17.2 + bob], 3.0, rust);

    // Deeply ribbed glowing 3D Jack-o'-lantern pumpkin head
    const hz = 34.5 + bob;
    S.grp(() => {
      S.ell(0, 0, hz, 12.2, 11.4, 10.2, pumpkin, (x, y, z, nx, ny, nz) => {
        // Carved glowing triangular eyes, nose, and jagged mouth on front-left (+y)
        if (ny > 0.35) {
          for (const ex of [-4.2, 4.2]) {
            const dx = Math.abs(x - ex), dz = z - (hz + 0.8);
            if (dz > -1.2 && dz < 3.6 && dx < (3.6 - dz) * 0.58) {
              return (dz < 1.2 && dx < 1.3) ? eyeGlow : carve;
            }
          }
          if (Math.abs(x) < 1.2 && z > hz - 1.8 && z < hz + 0.2) return carve;
          const my = z - (hz - 4.4);
          if (Math.abs(x) < 6.4 && my > -1.8 && my < 1.6) {
            const tooth = (Math.abs(Math.round(x * 0.7)) % 2 === 0 && my > 0.4) || (Math.abs(Math.round(x * 0.7)) % 2 === 1 && my < -0.7);
            if (!tooth) return (my < -0.2 ? (flamePulse ? glowA : glowB) : glowA);
            return carve;
          }
        }
        const ang = Math.atan2(y, x);
        if (Math.sin(ang * 8.0) < -0.68 && nz < 0.72) return pumpDk;
        return pumpkin;
      });
    });

    // Twisted green pumpkin stem curving up from crown
    S.grp(() => {
      S.caps([0, -0.5, hz + 9.2], [1.4, -1.8, hz + 14.0], 2.2, stem);
      S.caps([1.4, -1.8, hz + 14.0], [4.2, -2.5, hz + 15.8], 1.5, stem);
    });

    // Knight's spear with small fluttering red pennant extending cleanly to the right
    S.rot(Ry(-0.14 + spearTilt), [15.4, 6.2, 17.5 + bob]);
    S.line_(() => {
      S.caps([15.4, 6.2, 5.0 + bob], [15.4, 6.2, 44.5 + bob], 1.4, wood);
      // Spearhead cone
      S.cyl(15.4, 6.2, 43.2 + bob, 46.2 + bob, 2.0, 2.8, iron);
      S.cyl(15.4, 6.2, 46.2 + bob, 53.0 + bob, 2.8, 0.35, iron);
      // Fluttering notched red pennant (two convex CCW triangles visible to viewer's right)
      const w1 = Math.sin(ph * 2) * 1.3;
      S.ypr(5.3, 6.9, [[16.2, 39.2 + bob], [22.6, 38.6 + bob + w1 * 0.6], [26.2, 41.2 + bob + w1], [16.2, 42.8 + bob]], cape);
      S.ypr(5.3, 6.9, [[16.2, 36.2 + bob], [26.2, 35.8 + bob - w1 * 0.4], [22.6, 38.6 + bob + w1 * 0.6], [16.2, 39.4 + bob]], cape);
    });
    S.end();

    S.tw(t, 4, [-3.0, 11.2, hz + 0.5], hx("#ffd966"));
    S.tw(t, 26, [15.5, 6.8, 52.0 + bob], hx("#e8f0ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_pumpkin_knight_iso;
},
function(){
const equip_silver_sword_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, l = lt === undefined ? 0.65 : lt;
    const D = [36, 42, 74], L = [245, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#201a30"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#9ce0ff")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const cz = oz + zb * dz, rc = q[4] + kk * (cz - q[2]);
      const cx = ux + zb * dx, cy = uy + zb * dy;
      if (cx * cx + cy * cy <= rc * rc + 1e-5) { best = zb; bnz = dz > 0 ? 1 : -1; }
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) > 1e-8) {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            if (st < za - 1e-5 || st > zb + 1e-5 || st <= best) continue;
            const r = q[4] + kk * (oz + st * dz - q[2]);
            if (r < -1e-4) continue;
            const x = ux + st * dx, y = uy + st * dy, l = Math.hypot(x, y, kk * r) || 1;
            best = st; bnx = x / l; bny = y / l; bnz = -kk * r / l;
          }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    } else if (p.k === 2) {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.0)) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const silver = ramp("#8ea4c9", 0.52, 0.72);
  const steel = ramp("#55688f", 0.56, 0.58);
  const fuller = ramp("#3b4a69", 0.52, 0.45);
  const gem = ramp("#1d5ccc", 0.50, 0.78);
  const grip = ramp("#2e4473", 0.58, 0.42);
  const gleam = flat("#ffffff"), gleam2 = flat("#dceeff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.4;
    const M = mul(Rz(-0.35), mul(Ry(0.66), Rx(-0.18)));
    S.rot(M, [0, 0, 0], [0, 0, hover]);

    const sweep = -8 + ((t * 1.6) % 52);
    // Sleek faceted 3D diamond cross-section blade
    S.line_(() => {
      S.pl([
        [0.42, 0.91, 0.0, 2.45],
        [-0.42, 0.91, 0.0, 2.45],
        [0.42, -0.91, 0.0, 2.45],
        [-0.42, -0.91, 0.0, 2.45],
        [0.0, 0.0, -1.0, 10.5],
        [0.0, 0.0, 1.0, 29.0]
      ], [0, 0, 9.25], 20.6, silver, (x, y, z) => {
        if (Math.abs(z - sweep) < 1.8) return gleam;
        if (Math.abs(z - (sweep - 2.4)) < 1.4) return gleam2;
        if (Math.abs(x) < 0.8 && z < 22.0) return fuller;
        return silver;
      });
      // Tapered razor blade tip
      S.pl([
        [0.86, 0.34, 0.38, 15.2],
        [-0.86, 0.34, 0.38, 15.2],
        [0.86, -0.34, 0.38, 15.2],
        [-0.86, -0.34, 0.38, 15.2],
        [0.0, 0.0, -1.0, -28.6],
        [0.0, 0.0, 1.0, 38.6]
      ], [0, 0, 33.6], 6.4, silver, (x, y, z) => (Math.abs(z - sweep) < 2.2) ? gleam : silver);
    });

    // Swept sculpted steel crossguard with blue gem in center
    S.line_(() => {
      S.box(0, 0, -11.4, 9.8, 2.7, 2.1, steel, (x, y, z) => (Math.abs(x) > 7.2 && Math.abs(z + 11.4) < 0.8) ? silver : steel);
      S.ell(-10.2, 0, -10.8, 2.5, 2.7, 2.5, silver);
      S.ell(10.2, 0, -10.8, 2.5, 2.7, 2.5, silver);
      // Faceted blue guard gem
      S.box(0, 2.4, -11.4, 2.3, 1.3, 2.3, gem);
      S.ell(0, 3.2, -11.4, 1.7, 1.1, 1.7, gem, () => (t % 24 < 6) ? gleam2 : gem);
      S.ell(0, -3.2, -11.4, 1.7, 1.1, 1.7, gem);
    });

    // Ridged grip & collar bands
    S.cyl(0, 0, -25.8, -13.2, 2.1, 2.3, grip, (x, y, z) => {
      return (Math.abs((z + 25.8) % 3.4 - 1.7) < 0.45) ? steel : grip;
    });
    S.cyl(0, 0, -15.2, -13.2, 2.7, 2.8, steel);
    S.cyl(0, 0, -27.2, -25.0, 2.8, 2.6, steel);

    // Diamond beveled pommel
    S.ell(0, 0, -29.8, 3.6, 3.3, 3.4, silver, (x, y, z) => (Math.abs(y) > 2.0) ? gem : silver);

    S.tw(t, 6, [0, 4.0, -11.4], hx("#9ce0ff"));
    S.tw(t, 20, [2.0, 2.2, 33.5], hx("#ebf3ff"));
    S.tw(t, 36, [-1.8, 2.2, 11.0], hx("#9ce0ff"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_silver_sword_iso;
},
function(){
const equip_flame_wand_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 43, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.56 : lt;
    const D = [48, 16, 26], L = [255, 244, 198];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#29141d"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) { S.ball(a, r, mat, pat); return; }
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffe26a")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const cz = oz + zb * dz, rc = q[4] + kk * (cz - q[2]);
      const cx = ux + zb * dx, cy = uy + zb * dy;
      if (cx * cx + cy * cy <= rc * rc + 1e-5) { best = zb; bnz = dz > 0 ? 1 : -1; }
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) > 1e-8) {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            if (st < za - 1e-5 || st > zb + 1e-5 || st <= best) continue;
            const r = q[4] + kk * (oz + st * dz - q[2]);
            if (r < -1e-4) continue;
            const x = ux + st * dx, y = uy + st * dy, l = Math.hypot(x, y, kk * r) || 1;
            best = st; bnx = x / l; bny = y / l; bnz = -kk * r / l;
          }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const a = p.a, b = p.b, u = p.u, L = p.L, r = p.cr, r2 = r * r;
      const wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const da = dx * u[0] + dy * u[1] + dz * u[2], wa = wx * u[0] + wy * u[1] + wz * u[2];
      const dpx = dx - da * u[0], dpy = dy - da * u[1], dpz = dz - da * u[2];
      const wpx = wx - wa * u[0], wpy = wy - wa * u[1], wpz = wz - wa * u[2];
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const A = dpx * dpx + dpy * dpy + dpz * dpz;
      if (A > 1e-8) {
        const B = wpx * dpx + wpy * dpy + wpz * dpz, C = wpx * wpx + wpy * wpy + wpz * wpz - r2, D = B * B - A * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / A, h = wa + st * da;
          if (h >= 0 && h <= L) { best = st; bnx = (wpx + st * dpx) / r; bny = (wpy + st * dpy) / r; bnz = (wpz + st * dpz) / r; }
        }
      }
      const Ad = dx * dx + dy * dy + dz * dz;
      for (const e of [a, b]) {
        const ex = ox - e[0], ey = oy - e[1], ez = oz - e[2];
        const B = ex * dx + ey * dy + ez * dz, C = ex * ex + ey * ey + ez * ez - r2, D = B * B - Ad * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / Ad;
          if (st > best) { best = st; bnx = (ex + st * dx) / r; bny = (ey + st * dy) / r; bnz = (ez + st * dz) / r; }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.0)) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#a6502d", 0.58, 0.42);
  const gold = ramp("#e6a82e", 0.52, 0.65);
  const ruby = ramp("#cc2438", 0.54, 0.68);
  const flameOut = [hx("#8c1028"), hx("#cc2438"), hx("#f74d56"), hx("#ff9933"), hx("#ffe26a")];
  const flameMid = flat("#ff9d2e"), flameCore = flat("#fff7bd");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.3;
    const M = mul(Rz(-0.28), mul(Ry(0.60), Rx(-0.14)));
    S.rot(M, [0, 0, 0], [0, 0, hover]);

    // Bottom ruby pommel & golden ferrule
    S.ball([0, 0, -24.5], 3.4, gold, (x, y, z) => (z < -25.0) ? ruby : gold);
    S.cyl(0, 0, -21.5, -19.0, 3.2, 2.8, gold);

    // Rich mahogany wooden wand shaft with gold collar bands
    S.cyl(0, 0, -19.0, 4.5, 2.4, 3.0, wood, (x, y, z) => {
      if (z > -8.5 && z < -6.5) return gold;
      return (Math.abs(x * 1.3 + z * 0.4) % 3.2 < 0.5) ? ramp("#6e3320", 0.5, 0.3) : wood;
    });

    // Ornate golden cup collar cradling ruby orb
    S.cyl(0, 0, 3.8, 7.6, 3.2, 6.2, gold);
    S.line_(() => {
      for (const side of [-1, 1]) {
        // Sculpted swept golden wings flanking the wand head
        S.grp(() => {
          S.caps([side * 4.8, 0, 6.8], [side * 12.2, -0.5, 11.4], 2.5, gold);
          S.caps([side * 12.2, -0.5, 11.4], [side * 16.0, -1.2, 16.2], 1.6, gold);
          S.caps([side * 5.2, 0.2, 5.2], [side * 11.0, 0.2, 6.2], 2.0, gold);
          S.caps([side * 11.0, 0.2, 6.2], [side * 13.8, 0, 9.2], 1.2, gold);
        });
      }
    });

    // Glowing faceted ruby orb
    S.line_(() => {
      S.ball([0, 0, 12.8], 6.4, ruby, (x, y, z) => {
        if (x < -1.5 && y > 1.5 && z > 14.5) return flameCore;
        if (z > 16.5) return flameMid;
        return ruby;
      });
    });

    S.end();

    // Animated swaying 3D flame crown rising straight upward in world Z above ruby orb
    const tip = world(0, 0, 19.2);
    const sway1 = Math.sin(ph * 2) * 2.1;
    const sway2 = Math.cos(ph * 3) * 1.4;
    S.grp(() => {
      S.caps([tip[0], tip[1], tip[2] - 1.5], [tip[0] + sway1 * 0.5, tip[1], tip[2] + 6.5], 4.4, flameOut, (x, y, z) => {
        const dz = z - tip[2];
        if (dz > 0.5 && dz < 4.5 && Math.hypot(x - tip[0], y - tip[1]) < 2.4) return flameCore;
        if (dz > 2.5 && dz < 7.0) return flameMid;
        return flameOut;
      });
      S.caps([tip[0] + sway1 * 0.5, tip[1], tip[2] + 5.8], [tip[0] + sway1 + sway2 * 0.5, tip[1] - 0.5, tip[2] + 13.0], 2.4, flameOut, (x, y, z) => (z > tip[2] + 9.0 ? flameMid : flameOut));
      S.caps([tip[0] - 3.0, tip[1] + 0.5, tip[2]], [tip[0] - 4.4 + sway2 * 0.7, tip[1], tip[2] + 6.4], 1.8, flameOut);
      S.caps([tip[0] + 3.0, tip[1] - 0.5, tip[2]], [tip[0] + 4.4 - sway1 * 0.5, tip[1], tip[2] + 5.5], 1.7, flameOut);
    });

    S.tw(t, 4, [tip[0] + 6.5, tip[1] + 2.0, tip[2] + 9.0], hx("#ffe26a"));
    S.tw(t, 20, [tip[0] - 6.8, tip[1] - 1.0, tip[2] + 11.5], hx("#ff8e52"));
    S.tw(t, 36, [tip[0] + 1.0, tip[1] + 5.0, tip[2] - 4.0], hx("#fff7bd"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_flame_wand_iso;
},
function(){
const equip_ice_staff_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.22;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.68 : lt;
    const D = [24, 42, 86], L = [235, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  const OUT = hx("#19203b"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) { S.ball(a, r, mat, pat); return; }
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#a6e8ff")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const cz = oz + zb * dz, rc = q[4] + kk * (cz - q[2]);
      const cx = ux + zb * dx, cy = uy + zb * dy;
      if (cx * cx + cy * cy <= rc * rc + 1e-5) { best = zb; bnz = dz > 0 ? 1 : -1; }
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) > 1e-8) {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            if (st < za - 1e-5 || st > zb + 1e-5 || st <= best) continue;
            const r = q[4] + kk * (oz + st * dz - q[2]);
            if (r < -1e-4) continue;
            const x = ux + st * dx, y = uy + st * dy, l = Math.hypot(x, y, kk * r) || 1;
            best = st; bnx = x / l; bny = y / l; bnz = -kk * r / l;
          }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const a = p.a, b = p.b, u = p.u, L = p.L, r = p.cr, r2 = r * r;
      const wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const da = dx * u[0] + dy * u[1] + dz * u[2], wa = wx * u[0] + wy * u[1] + wz * u[2];
      const dpx = dx - da * u[0], dpy = dy - da * u[1], dpz = dz - da * u[2];
      const wpx = wx - wa * u[0], wpy = wy - wa * u[1], wpz = wz - wa * u[2];
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const A = dpx * dpx + dpy * dpy + dpz * dpz;
      if (A > 1e-8) {
        const B = wpx * dpx + wpy * dpy + wpz * dpz, C = wpx * wpx + wpy * wpy + wpz * wpz - r2, D = B * B - A * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / A, h = wa + st * da;
          if (h >= 0 && h <= L) { best = st; bnx = (wpx + st * dpx) / r; bny = (wpy + st * dpy) / r; bnz = (wpz + st * dpz) / r; }
        }
      }
      const Ad = dx * dx + dy * dy + dz * dz;
      for (const e of [a, b]) {
        const ex = ox - e[0], ey = oy - e[1], ez = oz - e[2];
        const B = ex * dx + ey * dy + ez * dz, C = ex * ex + ey * ey + ez * ez - r2, D = B * B - Ad * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / Ad;
          if (st > best) { best = st; bnx = (ex + st * dx) / r; bny = (ey + st * dy) / r; bnz = (ez + st * dz) / r; }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.0)) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const silver = ramp("#8eaad1", 0.54, 0.72);
  const darkM = ramp("#344f82", 0.56, 0.48);
  const ice = ramp("#5cc2ff", 0.50, 0.78);
  const gleam = [hx("#5cc2ff"), hx("#a6e8ff"), hx("#e8fbff"), hx("#ffffff"), hx("#ffffff")];

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.2;
    const M = mul(Rz(-0.30), mul(Ry(0.56), Rx(-0.14)));
    S.rot(M, [0, 0, 0], [0, 0, hover]);

    // Slender silver staff shaft with fluted collar bands
    S.cyl(0, 0, -29.0, 5.5, 2.0, 2.3, silver, (x, y, z) => {
      if (z > -20 && z < -17.5) return darkM;
      if (z > -4 && z < -1.5) return darkM;
      return silver;
    });
    S.cyl(0, 0, -32.0, -28.0, 0.6, 2.9, darkM);
    S.cyl(0, 0, 3.0, 6.2, 2.8, 4.6, silver);

    // Twin sculpted curved crescent prongs cradling the floating crystal
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.caps([side * 2.5, 0, 5.8], [side * 9.8, 0, 9.8], 2.2, silver);
        S.caps([side * 9.8, 0, 9.8], [side * 12.6, 0, 17.5], 1.8, silver);
        S.caps([side * 12.6, 0, 17.5], [side * 9.2, 0, 24.4], 1.1, darkM);
      });
    }

    // Center of crystal in world space, then spin hexagonal ice bipyramid around its own Z
    const cp = world(0, 0, 18.0 + Math.sin(ph * 2) * 1.1);
    S.end();

    S.rot(mul(M, Rz(ph)), [0, 0, 0], [cp[0], cp[1], cp[2]]);
    S.line_(() => {
      const planes = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const cx = Math.cos(a), cy = Math.sin(a);
        planes.push([cx * 0.86, cy * 0.86, 0.50, 7.6]);
        planes.push([cx * 0.86, cy * 0.86, -0.50, 7.6]);
      }
      S.pl(planes, [0, 0, 0], 11.5, ice, (x, y, z) => (Math.abs(z) < 0.7 ? gleam : ice));
    });
    S.end();

    // Floating frost motes & crisp sparkles orbiting crystal
    for (let i = 0; i < 3; i++) {
      const a = ph + i * 2.1;
      const mx = cp[0] + Math.cos(a) * 14.5, my = cp[1] + Math.sin(a) * 11.0, mz = cp[2] + Math.sin(a * 2) * 4.5;
      S.ball([mx, my, mz], 1.1, gleam);
    }
    S.tw(t, 0, [cp[0] + 10, cp[1] + 5, cp[2] + 9], hx("#a6e8ff"));
    S.tw(t, 16, [cp[0] - 11, cp[1] - 4, cp[2] + 6], hx("#e8fbff"));
    S.tw(t, 32, [cp[0] + 6, cp[1] - 8, cp[2] - 7], hx("#a6e8ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_ice_staff_iso;
},
function(){
const equip_iron_kite_shield_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.65 : lt;
    const D = [24, 30, 56], L = [235, 244, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1f1d30"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#dceeff")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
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
    } else if (p.k === 2) {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.0)) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#7e90b0", 0.56, 0.68);
  const darkS = ramp("#4d5b78", 0.54, 0.45);
  const enamel = ramp("#2252b0", 0.56, 0.55);
  const cross = ramp("#dce6f5", 0.46, 0.52);
  const gold = ramp("#e8b84a", 0.48, 0.58);
  const gleam = flat("#ffffff"), gleamB = flat("#8fc4ff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;
    const sweep = -28 + ((t * 1.6) % 62);
    S.rot(mul(Rz(-0.18), Rx(-0.20)), [0, 0, 0], [0, 0, bob]);

    // CCW winding in (x, z) so polygon normals point outward
    const outer = [
      [0.0, -25.5], [9.5, -18.5], [16.5, -7.5], [19.5, 7.0],
      [18.5, 22.0], [0.0, 24.8], [-18.5, 22.0],
      [-19.5, 7.0], [-16.5, -7.5], [-9.5, -18.5]
    ];
    const inner = [
      [0.0, -21.2], [7.2, -15.5], [13.5, -6.2], [16.0, 6.4],
      [15.2, 18.8], [0.0, 21.0], [-15.2, 18.8],
      [-16.0, 6.4], [-13.5, -6.2], [-7.2, -15.5]
    ];

    // Thick forged steel shield body & rim
    S.line_(() => {
      S.ypr(-5.5, 2.2, outer, steel, (x, y, z) => {
        if (Math.abs((x + z * 0.7) - sweep) < 1.8) return gleam;
        if (y < -2.0) return darkS;
        return steel;
      });
      // Slight domed royal-blue enamel inner face
      S.ypr(1.6, 4.4, inner, enamel, (x, y, z) => {
        if (Math.abs(x) < 3.4 || (z > 2.5 && z < 9.5)) {
          if (Math.abs((x + z * 0.7) - sweep) < 2.2) return gleam;
          return cross;
        }
        if (Math.abs((x + z * 0.7) - sweep) < 2.2) return gleamB;
        return enamel;
      });
      // Raised crisp heraldic white cross relief
      S.box(0, 4.4, 1.5, 2.7, 0.9, 17.5, cross, (x, y, z) => Math.abs((x + z * 0.7) - sweep) < 2.5 ? gleam : cross);
      S.box(0, 4.4, 6.2, 14.5, 0.9, 2.7, cross, (x, y, z) => Math.abs((x + z * 0.7) - sweep) < 2.5 ? gleam : cross);
      // Central domed iron-gold boss rivet
      S.ell(0, 5.1, 6.2, 4.8, 2.2, 4.8, gold);
      // Corner steel studs around rim
      for (const [rx, rz] of [[-16.2, 20.0], [16.2, 20.0], [-16.5, 6.2], [16.5, 6.2], [-12.0, -10.0], [12.0, -10.0], [0, -22.2]]) {
        S.ball([rx, 2.2, rz], 1.35, cross);
      }
    });

    // Rear grip strap silhouette peeking gently on left side
    S.box(-19.5, -3.5, 6.0, 2.0, 3.0, 7.0, darkS);

    S.tw(t, 8, [-11.5, 3.5, 19.5], hx("#e8effa"));
    S.tw(t, 28, [3.0, 7.5, 7.5], hx("#ffe8a0"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_iron_kite_shield_iso;
},
function(){
const equip_battle_hammer_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.65 : lt;
    const D = [30, 26, 46], L = [235, 244, 255];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#201926"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#e1eafc")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const cz = oz + zb * dz, rc = q[4] + kk * (cz - q[2]);
      const cx = ux + zb * dx, cy = uy + zb * dy;
      if (cx * cx + cy * cy <= rc * rc + 1e-5) { best = zb; bnz = dz > 0 ? 1 : -1; }
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) > 1e-8) {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            if (st < za - 1e-5 || st > zb + 1e-5 || st <= best) continue;
            const r = q[4] + kk * (oz + st * dz - q[2]);
            if (r < -1e-4) continue;
            const x = ux + st * dx, y = uy + st * dy, l = Math.hypot(x, y, kk * r) || 1;
            best = st; bnx = x / l; bny = y / l; bnz = -kk * r / l;
          }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    } else if (p.k === 2) {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.0)) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#7281a1", 0.56, 0.72);
  const darkS = ramp("#485470", 0.54, 0.45);
  const wood = ramp("#9e6038", 0.56, 0.42);
  const leather = ramp("#4f2a2d", 0.52, 0.36);
  const brass = ramp("#d9a23b", 0.50, 0.62);
  const gleam = flat("#ffffff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.1;
    const M = mul(Rz(-0.28), mul(Ry(0.62), Rx(-0.15)));
    S.rot(M, [0, 0, 0], [0, 0, hover]);

    // Thick oak handle with leather grip wrap & studded steel pommel
    S.cyl(0, 0, -28.0, 22.0, 2.5, 2.7, wood, (x, y, z) => {
      if (z > -20.0 && z < -4.0) {
        return Math.abs((z + 20) % 4.0 - 2.0) < 0.65 ? brass : leather;
      }
      return wood;
    });
    S.cyl(0, 0, -30.5, -26.8, 3.6, 3.2, steel);
    S.ball([0, 0, -31.2], 3.3, steel);
    S.cyl(0, 0, 2.5, 5.5, 3.3, 3.5, brass);

    // Massive chamfered rectangular steel hammerhead
    const sweep = -18 + ((t * 1.6) % 38);
    S.line_(() => {
      S.box(0, 0, 14.2, 16.5, 8.8, 8.4, steel, (x, y, z) => {
        if (Math.abs(x) < 4.5) return brass;
        if (Math.abs(x) > 13.8) return darkS;
        if (Math.abs(z - 14.2) > 5.8 && Math.abs(x + z * 0.2 - sweep) < 1.8) return gleam;
        return steel;
      });
      // Chunky flared striking caps on both ends
      for (const s of [-1, 1]) {
        S.box(s * 17.2, 0, 14.2, 2.0, 9.6, 9.2, darkS, (x, y, z) => {
          if (Math.abs(x) > 18.0 && Math.abs(Math.abs(y) - 6.0) < 1.2 && Math.abs(Math.abs(z - 14.2) - 5.2) < 1.2) return brass;
          return darkS;
        });
      }
      // Top iron cap wedge rising from socket
      S.cyl(0, 0, 22.0, 26.8, 4.4, 1.8, steel);
    });

    S.tw(t, 6, [-14.0, 10.0, 21.5], hx("#ffffff"));
    S.tw(t, 26, [15.5, 9.5, 19.5], hx("#dceeff"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_battle_hammer_iso;
},
function(){
const equip_crossbow_wood_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, l = lt === undefined ? 0.58 : lt;
    const D = [38, 22, 24], L = [248, 238, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  const OUT = hx("#241926"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) { add(2, { c: a, e: [r, r, r], r, mat, pat }); return; }
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fff099")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const a = p.a, b = p.b, u = p.u, L = p.L, r = p.cr, r2 = r * r;
      const wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const da = dx * u[0] + dy * u[1] + dz * u[2], wa = wx * u[0] + wy * u[1] + wz * u[2];
      const dpx = dx - da * u[0], dpy = dy - da * u[1], dpz = dz - da * u[2];
      const wpx = wx - wa * u[0], wpy = wy - wa * u[1], wpz = wz - wa * u[2];
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const A = dpx * dpx + dpy * dpy + dpz * dpz;
      if (A > 1e-8) {
        const B = wpx * dpx + wpy * dpy + wpz * dpz, C = wpx * wpx + wpy * wpy + wpz * wpz - r2, D = B * B - A * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / A, h = wa + st * da;
          if (h >= 0 && h <= L) { best = st; bnx = (wpx + st * dpx) / r; bny = (wpy + st * dpy) / r; bnz = (wpz + st * dpz) / r; }
        }
      }
      const Ad = dx * dx + dy * dy + dz * dz;
      for (const e of [a, b]) {
        const ex = ox - e[0], ey = oy - e[1], ez = oz - e[2];
        const B = ex * dx + ey * dy + ez * dz, C = ex * ex + ey * ey + ez * ez - r2, D = B * B - Ad * C;
        if (D >= 0) {
          const st = (-B + Math.sqrt(D)) / Ad;
          if (st > best) { best = st; bnx = (ex + st * dx) / r; bny = (ey + st * dy) / r; bnz = (ez + st * dz) / r; }
        }
      }
      if (best < -1e8) return false;
      s = best; hnx = bnx; hny = bny; hnz = bnz;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.0)) { c = lin[j]; break; }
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
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#9e5d38", 0.56, 0.44);
  const woodDk = ramp("#6b3b24", 0.52, 0.36);
  const steel = ramp("#879ab8", 0.54, 0.72);
  const brass = ramp("#e8b942", 0.50, 0.62);
  const str = ramp("#e8e1d5", 0.42, 0.50);
  const fletch = ramp("#d93848", 0.54, 0.48);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.1;
    const flex = Math.sin(ph * 2) * 0.9;
    // Aim crossbow pointing toward front-upper-right (+x, -y) in classic 3D iso view
    S.rot(mul(Rz(-0.22), mul(Ry(-0.18), Rx(0.10))), [0, 0, 0], [0, 0, hover]);

    // Thick carved walnut wooden stock & butt
    S.box(-1.0, 0, 0, 21.0, 3.3, 3.4, wood, (x, y, z) => {
      if (x > 13.0 && Math.abs(z) < 2.2) return brass;
      if (z > 2.2 && Math.abs(y) < 1.3) return woodDk;
      return wood;
    });
    S.caps([-19.0, 0, -1.5], [-26.0, 0, -5.0], 3.2, woodDk);
    // Steel trigger lever underneath
    S.caps([-11.0, 0, -3.5], [-16.0, 0, -7.2], 1.2, steel);
    // Brass latch nut near middle
    S.box(-5.5, 0, 3.2, 2.5, 2.6, 1.5, brass);

    // Front steel foot stirrup loop
    S.grp(() => {
      S.caps([19.5, -4.0, 0], [25.5, -4.0, 0], 1.2, steel);
      S.caps([19.5, 4.0, 0], [25.5, 4.0, 0], 1.2, steel);
      S.caps([25.5, -4.0, 0], [25.5, 4.0, 0], 1.2, steel);
    });

    // Wide curved steel bow prod flexing subtly
    S.line_(() => {
      for (const side of [-1, 1]) {
        S.grp(() => {
          S.caps([15.5, side * 1.5, 0.5], [14.0, side * 13.0, 0.5], 2.2, steel);
          S.caps([14.0, side * 13.0, 0.5], [8.0 - flex * 0.5, side * 22.5, 0.5], 1.65, steel);
          S.caps([8.0 - flex * 0.5, side * 22.5, 0.5], [5.8 - flex * 0.7, side * 24.5, 0.5], 1.3, brass);
        });
      }
      // Taut bowstring pulling straight back to latch
      S.caps([5.8 - flex * 0.7, -24.0, 0.8], [-5.2, 0, 3.6], 0.85, str);
      S.caps([5.8 - flex * 0.7, 24.0, 0.8], [-5.2, 0, 3.6], 0.85, str);
    });

    // Loaded crossbow bolt with crimson fletching and sharp broadhead steel tip
    S.line_(() => {
      S.caps([-6.0, 0, 4.6], [23.5, 0, 4.6], 1.15, woodDk);
      // Crimson feather fletching
      S.caps([-4.5, -1.5, 5.2], [-1.0, -2.5, 7.6], 1.1, fletch);
      S.caps([-4.5, 1.5, 5.2], [-1.0, 2.5, 7.6], 1.1, fletch);
      // Broadhead steel triangular tip
      S.pl([
        [0.42, 0.90, 0.0, 12.2],
        [0.42, -0.90, 0.0, 12.2],
        [-1, 0, 0, -21.8],
        [0, 0, 1, 6.2],
        [0, 0, -1, -3.0]
      ], [25.0, 0, 4.6], 4.8, steel);
    });

    S.tw(t, 4, [27.0, 0.5, 5.8], hx("#ffffff"));
    S.tw(t, 24, [11.0, 22.0, 2.0], hx("#dceeff"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_crossbow_wood_iso;
}
]);
