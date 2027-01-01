window.pixelBatch("9171-iso",[
function(){
const equip_chainmail_shirt_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 62, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.65 : lt;
    const D = [28, 32, 52], L = [228, 236, 252];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#201c2e"), WHITE = hx("#ffffff");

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) return;
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ccd7ed")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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

  const mail = ramp("#8b99b8", 0.55, 0.65);
  const darkM = ramp("#454f69", 0.56, 0.45);
  const inside = flat("#1e2336");
  const leather = ramp("#914f34", 0.58, 0.40);
  const brass = ramp("#f0c248", 0.50, 0.65);
  const gleam = flat("#e6efff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.1;
    const wave = -18 + ((t * 1.4) % 44);

    const meshPat = (x, y, z, inner) => {
      if (inner) return inside;
      const u = Math.atan2(y, x) * 11.5;
      const v = z * 0.92;
      const ring = ((Math.round(u) + Math.round(v)) % 2 === 0);
      if (Math.abs(x - y * 0.5 + z * 0.5 - wave) < 2.2) return gleam;
      return ring ? mail : darkM;
    };

    // Main flared hauberk skirt & chest torso
    S.grp(() => {
      S.cyl(0, 0, 6.0 + hover, 22.0 + hover, 13.8, 10.6, mail, meshPat);
      S.cyl(0, 0, 22.0 + hover, 36.0 + hover, 10.6, 12.2, mail, meshPat);
      // Shoulders rounded dome
      S.ell(0, 0, 35.5 + hover, 13.2, 10.5, 5.6, mail, meshPat);
      // Hollow rounded neck collar opening with dark interior
      S.tube(0, 0, 37.5 + hover, 41.2 + hover, 7.6, 7.2, 1.8, 37.8 + hover, mail, (x, y, z, inner) => inner ? inside : (z > 40.2 + hover ? brass : mail));
    });

    // Short sloping chainmail sleeves (left & right)
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.rot(Ry(side * 0.72), [side * 10.5, 0, 34.0 + hover]);
        S.tube(side * 10.5, 0, 21.0 + hover, 34.5 + hover, 6.2, 6.0, 1.5, 22.0 + hover, mail, (x, y, z, inner) => inner ? inside : meshPat(x, y, z, false));
        S.end();
      });
    }

    // Thick leather waist belt & gleaming brass buckle wrapped around front-left
    S.line_(() => {
      S.cyl(0, 0, 17.5 + hover, 22.0 + hover, 11.4, 11.4, leather, (x, y, z) => {
        if (Math.abs(z - (19.75 + hover)) > 1.7) return darkM;
        return leather;
      });
      S.box(0, 11.4, 19.8 + hover, 3.6, 1.4, 3.1, brass, (x, y, z) => {
        return (Math.abs(x) < 1.5 && Math.abs(z - (19.8 + hover)) < 1.3) ? leather : brass;
      });
    });

    // Metallic scallops along bottom hem
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      S.ell(Math.cos(a) * 13.0, Math.sin(a) * 13.0, 5.8 + hover, 2.2, 2.2, 1.8, darkM);
    }

    S.tw(t, 6, [-7.0, 9.5, 31.0 + hover], hx("#ffffff"));
    S.tw(t, 26, [2.0, 12.8, 20.5 + hover], hx("#fff0a8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_chainmail_shirt_iso;
},
function(){
const equip_wizard_robe_blue_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 64, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.56 : lt;
    const D = [14, 18, 52], L = [156, 200, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#191830"), WHITE = hx("#ffffff");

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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) return;
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fff09e")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e9;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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

  const blue = ramp("#2650b0", 0.58, 0.56);
  const darkB = ramp("#101c4a", 0.50, 0.40);
  const gold = ramp("#f0c248", 0.46, 0.68);
  const inside = flat("#0c112e");
  const starCol = flat("#fff09e");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.1;
    const sway = Math.sin(ph * 2) * 0.08;

    const robePat = (x, y, z, inner) => {
      if (inner) return inside;
      if (z < 5.8 + hover) return gold;
      if (y > 4.5 && Math.abs(x) < 1.1) return gold;
      // Scattered glowing gold star dots & folds
      const ang = Math.atan2(y, x);
      if (Math.sin(ang * 7 + sway * 4) < -0.78 && z < 26 + hover) return darkB;
      if (z > 8 + hover && z < 24 + hover && y > 3.5) {
        if (Math.abs(x + 6.5) < 1.1 && Math.abs(z - (14 + hover)) < 1.1) return starCol;
        if (Math.abs(x - 6.2) < 1.1 && Math.abs(z - (18 + hover)) < 1.1) return starCol;
        if (Math.abs(x + 3.2) < 1.0 && Math.abs(z - (33 + hover)) < 1.0) return starCol;
      }
      return blue;
    };

    // Flowing flared long wizard skirt
    S.grp(() => {
      S.cyl(0, 0, 3.0 + hover, 26.0 + hover, 16.5, 9.2, blue, robePat);
      S.cyl(0, 0, 26.0 + hover, 40.0 + hover, 9.2, 11.4, blue, robePat);
      // Shoulders
      S.ell(0, 0, 39.5 + hover, 12.2, 9.8, 5.2, blue, robePat);
      // Folded hollow collar opening trimmed in gold
      S.tube(0, 0, 41.2 + hover, 46.2 + hover, 7.6, 8.8, 1.8, 41.8 + hover, blue, (x, y, z, inner) => {
        if (inner) return inside;
        if (z > 44.8 + hover) return gold;
        return blue;
      });
    });

    // Wide flared swaying bell sleeves
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.rot(Ry(side * (0.62 + sway)), [side * 9.5, 0, 38.0 + hover]);
        S.cyl(side * 9.5, 0, 19.0 + hover, 38.5 + hover, 8.2, 5.2, blue, (x, y, z) => {
          return (z < 21.6 + hover) ? gold : blue;
        });
        S.end();
      });
    }

    // Golden waist sash cord & hanging swaying tassels
    S.line_(() => {
      S.cyl(0, 0, 24.5 + hover, 27.6 + hover, 10.1, 10.1, gold);
      S.caps([-1.2, 10.0, 25.0 + hover], [-2.5 + sway * 16, 10.6, 14.5 + hover], 1.1, gold);
      S.caps([1.4, 10.0, 25.0 + hover], [2.6 + sway * 16, 10.6, 15.8 + hover], 1.1, gold);
    });

    S.tw(t, 4, [-7.0, 10.5, 16.0 + hover], hx("#fff09e"));
    S.tw(t, 22, [7.5, 11.0, 21.0 + hover], hx("#7ab0ff"));
    S.tw(t, 36, [0.0, 10.0, 34.5 + hover], hx("#ffffff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_wizard_robe_blue_iso;
},
function(){
const equip_iron_gloves_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.68 : lt;
    const D = [28, 32, 52], L = [232, 242, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1f1d2e"), WHITE = hx("#ffffff");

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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) return;
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#e0ebfc")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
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

  const steel = ramp("#6f7f9e", 0.56, 0.72);
  const darkS = ramp("#44506e", 0.52, 0.45);
  const leather = ramp("#522f2c", 0.55, 0.36);
  const brass = ramp("#f0c248", 0.50, 0.65);
  const gleam = flat("#ffffff");

  function gauntlet(side, t) {
    const ph = (t / N) * Math.PI * 2;
    const clench = Math.sin(ph * 2 + side * 0.4) * 1.4;
    const bob = Math.sin(ph + side * 0.2) * 1.1;
    const sweep = -4 + ((t * 1.3) % 36);
    S.rot(mul(Rz(side * -0.18), Rx(-0.18)), [0, 0, 0], [side * 12.2, side * 1.8, bob]);

    // Flared cuffed wrist guard with brass trim & leather cuff
    S.line_(() => {
      S.cyl(0, 0, 0, 14.5, 8.2, 6.2, steel, (x, y, z) => {
        if (z < 2.2) return leather;
        if (z > 2.2 && z < 4.2) return brass;
        if (Math.abs(z - sweep) < 1.8) return gleam;
        if (z > 8.0 && z < 9.4) return darkS;
        return steel;
      });
      // Armored palm & back-of-hand plate
      S.box(0, 0, 19.5, 6.8, 4.6, 5.4, steel, (x, y, z) => {
        if (Math.abs(z - 22.8) < 1.2) return brass;
        if (Math.abs(z - sweep) < 2.0) return gleam;
        return steel;
      });
      // Sculpted curled fingers
      for (let i = 0; i < 4; i++) {
        const fx = (i - 1.5) * 3.1;
        S.caps([fx, 1.5, 24.5], [fx, 2.2 + clench * 0.5, 29.8 - Math.abs(i - 1.5) * 0.6], 1.55, steel);
        S.caps([fx, 2.2 + clench * 0.5, 29.8 - Math.abs(i - 1.5) * 0.6], [fx, 0.2 - clench * 0.4, 33.2 - Math.abs(i - 1.5) * 0.8], 1.35, darkS);
      }
      // Articulated armored thumb facing inward
      S.caps([-side * 6.8, 1.2, 16.5], [-side * 9.5, 3.0, 22.2], 2.0, steel);
      S.caps([-side * 9.5, 3.0, 22.2], [-side * 8.4, 4.2, 26.8], 1.55, darkS);
    });
    S.end();
  }

  function build(t, S) {
    gauntlet(-1, t);
    gauntlet(1, t);
    S.tw(t, 8, [-14.0, 6.0, 26.0], hx("#ffffff"));
    S.tw(t, 30, [13.0, 5.0, 22.0], hx("#e0ebfc"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_iron_gloves_iso;
},
function(){
const equip_gold_crown_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 0.98;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.72 : lt;
    const D = [76, 34, 14], L = [255, 250, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  const OUT = hx("#291820"), WHITE = hx("#ffffff");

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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fffde0")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s = -1e9;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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

  const gold = ramp("#ffd147", 0.56, 0.72);
  const goldDk = ramp("#db9925", 0.52, 0.55);
  const velvet = ramp("#b8283b", 0.58, 0.36);
  const ruby = ramp("#eb525a", 0.54, 0.68);
  const sapph = ramp("#2474e5", 0.56, 0.72);
  const pearl = ramp("#fff3e0", 0.42, 0.78);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.1;

    // Plush royal crimson velvet inner dome
    S.ell(0, 0, 7.2 + hover, 15.6, 15.6, 11.4, velvet);

    // Flared thick golden circlet band with raised lower rim
    S.line_(() => {
      S.tube(0, 0, -5.0 + hover, 9.2 + hover, 16.6, 18.6, 2.5, -2.5 + hover, gold, (x, y, z, inner) => {
        if (inner) return velvet;
        if (z < -2.6 + hover || z > 7.4 + hover) return goldDk;
        return gold;
      });
    });

    // 6 sculpted golden crown peaks topped with gleaming pearl finials
    const peaks = 6;
    for (let i = 0; i < peaks; i++) {
      const a = (i / peaks) * Math.PI * 2 + 0.35;
      const px0 = Math.cos(a) * 18.2, py0 = Math.sin(a) * 18.2;
      const tipH = (i % 2 === 0 ? 22.8 : 19.0) + hover;
      S.grp(() => {
        S.cyl(px0, py0, 8.0 + hover, tipH, 4.6, 1.3, gold);
        S.ball([px0, py0, tipH + 1.4], 2.5, i % 2 === 0 ? pearl : gold);
      });
    }

    // Center golden finial atop velvet dome
    S.grp(() => {
      S.cyl(0, 0, 17.5 + hover, 21.8 + hover, 2.0, 1.0, gold);
      S.ball([0, 0, 23.0 + hover], 2.3, pearl);
    });

    // Alternating rubies & sapphires mounted around front/visible band
    const jewels = 8;
    for (let i = 0; i < jewels; i++) {
      const a = (i / jewels) * Math.PI * 2 + 0.15;
      const jx = Math.cos(a) * 17.8, jy = Math.sin(a) * 17.8;
      S.grp(() => {
        S.ball([jx, jy, 2.4 + hover], 3.1, goldDk);
        S.ball([Math.cos(a) * 18.8, Math.sin(a) * 18.8, 2.4 + hover], 2.4, i % 2 === 0 ? ruby : sapph);
      });
      if (i % 2 === 0) S.tw(t, (i * 6) % N, [Math.cos(a) * 19.8, Math.sin(a) * 19.8, 3.0 + hover], hx("#fffde0"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_gold_crown_iso;
},
function(){
const equip_emerald_pendant_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.72 : lt;
    const D = [14, 46, 36], L = [232, 255, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  const OUT = hx("#1f1d24"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#a8ffc2")]); },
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

  const gold = ramp("#e6aa2e", 0.56, 0.70);
  const emerald = ramp("#1fa863", 0.56, 0.78);
  const flash = [hx("#52e388"), hx("#a8ffc2"), hx("#ffffff"), hx("#ffffff"), hx("#ffffff")];

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const swing = Math.sin(ph) * 0.14;

    // 3D golden necklace chain loop arched smoothly and dipping cleanly into the bail clasp
    const links = 16;
    const pts = [];
    for (let i = 0; i <= links; i++) {
      const a = (i / links) * Math.PI * 2;
      const x = Math.sin(a) * 13.5;
      const y = Math.cos(a) * 7.2 + 2.2;
      const z = 13.0 - Math.cos(a) * 14.0;
      pts.push([x, y, z]);
    }
    for (let i = 0; i < links; i++) {
      S.caps(pts[i], pts[i + 1], i % 2 === 0 ? 1.85 : 1.5, gold);
    }

    // Swinging emerald teardrop pendant physically connected to bottom-front chain link [0, 9.4, -1.0]
    const pivot = [0, 9.4, -1.0];
    S.rot(mul(Ry(swing), Rz(swing * 0.5)), pivot);
    S.line_(() => {
      S.ball([0, 9.4, -2.4], 3.1, gold);
      S.caps([0, 9.4, -1.0], [0, 9.4, -4.6], 2.0, gold);
    });
    // Build crystal facets centered cleanly at local origin, seated right beneath clasp
    const gemPos = [0, 9.4, -12.2];
    const rotG = mul(Ry(swing), Rz(swing * 0.5));
    const gx = pivot[0] + rotG[0] * (gemPos[0] - pivot[0]) + rotG[1] * (gemPos[1] - pivot[1]) + rotG[2] * (gemPos[2] - pivot[2]);
    const gy = pivot[1] + rotG[3] * (gemPos[0] - pivot[0]) + rotG[4] * (gemPos[1] - pivot[1]) + rotG[5] * (gemPos[2] - pivot[2]);
    const gz = pivot[2] + rotG[6] * (gemPos[0] - pivot[0]) + rotG[7] * (gemPos[1] - pivot[1]) + rotG[8] * (gemPos[2] - pivot[2]);
    S.rot(rotG, [0, 0, 0], [gx, gy, gz]);
    S.line_(() => {
      // Ornate gold cradle bezel around upper half of emerald
      S.ell(0, -0.4, 1.2, 8.6, 4.6, 9.8, gold, (x, y, z) => (z < 6.0 && y > -0.5) ? null : gold);
      // Faceted hexagonal teardrop emerald crystal
      const planes = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const cx = Math.cos(a), cy = Math.sin(a);
        planes.push([cx * 0.72, cy * 0.90, 0.36, 4.8]);
        planes.push([cx * 0.72, cy * 0.90, -0.34, 5.4]);
      }
      S.pl(planes, [0, 0, 0], 14.5, emerald, (x, y, z) => {
        if (Math.abs(z - 2.0) < 1.3 && Math.abs(x + 2.0) < 1.8) return flash;
        return emerald;
      });
    });
    S.end();

    S.tw(t, 4, [-4.0, 15.0, -7.5], hx("#a8ffc2"));
    S.tw(t, 20, [5.0, 14.5, -14.0], hx("#ffffff"));
    S.tw(t, 34, [0.5, 13.0, 3.0], hx("#fff8c4"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_emerald_pendant_iso;
},
function(){
const equip_feather_hat_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 49, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.54 : lt;
    const D = [18, 36, 32], L = [238, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.46), mix(b, L, l)].map(pack);
  }
  const OUT = hx("#201724"), WHITE = hx("#ffffff");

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
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) return;
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fff2a6")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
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

  const felt = ramp("#2d7d4f", 0.56, 0.54);
  const feltDk = ramp("#1c5238", 0.52, 0.40);
  const band = ramp("#a85736", 0.56, 0.42);
  const gold = ramp("#f2c649", 0.48, 0.68);
  const plume = ramp("#d9323f", 0.58, 0.50);
  const plumeTip = ramp("#ff7a70", 0.46, 0.58);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 0.9;
    const sway = Math.sin(ph * 2) * 0.14;
    S.rot(mul(Rz(-0.22), Rx(-0.14)), [0, 0, 0], [0, 0, hover]);

    // Sweeping wide upturned felt hat brim
    S.grp(() => {
      S.ell(0, 0, 0.5, 22.5, 17.5, 3.0, felt, (x, y, z) => (z < -0.5) ? feltDk : felt);
      // Curved upturned rear brim cuff
      S.caps([-14, -10, 1.5], [-4, -15, 5.2], 3.2, feltDk);
      S.caps([-4, -15, 5.2], [8, -14, 5.6], 3.2, feltDk);
      S.caps([8, -14, 5.6], [16, -9, 2.2], 2.8, felt);
      // Slight dipped front point peak
      S.caps([-8, 12, 0.2], [0, 20.5, -1.2], 2.8, felt);
      S.caps([8, 12, 0.2], [0, 20.5, -1.2], 2.8, felt);
    });

    // Tapered pinched forest-green felt crown
    S.grp(() => {
      S.cyl(0, -1, 1.5, 14.5, 13.8, 10.6, felt, (x, y, z) => {
        if (z < 6.8) return band;
        return felt;
      });
      S.caps([-5.5, -1.5, 14.0], [3.5, -4.5, 19.2], 6.4, felt);
      S.caps([3.5, -4.5, 19.2], [-10.0, 2.0, 15.8], 4.2, felt);
    });

    // Brass buckle front-left of leather band
    S.box(-1.5, 12.2, 4.6, 3.2, 1.4, 2.5, gold, (x, y, z) => {
      return (Math.abs(x + 1.5) < 1.3 && Math.abs(z - 4.6) < 1.0) ? band : gold;
    });

    // Tall curved crimson feather plume tucked into hatband swaying softly
    S.rot(mul(Rz(-0.22), mul(Ry(sway), Rx(-0.14 + sway * 0.3))), [10.0, 2.0, 5.0], [0, 0, hover]);
    S.line_(() => {
      S.caps([10.0, 2.0, 4.0], [15.0, -1.5, 13.5], 2.6, plume, (x, y, z) => (z % 4.0 < 0.7) ? plumeTip : plume);
      S.caps([15.0, -1.5, 13.5], [16.5, -4.5, 24.5], 3.1, plume, (x, y, z) => (z > 20.5) ? plumeTip : plume);
      S.caps([16.5, -4.5, 24.5], [12.5, -7.2, 32.5], 2.2, plumeTip);
      // Central quill shaft accent
      S.caps([10.0, 2.0, 4.2], [15.2, -3.0, 22.0], 0.85, gold);
    });
    S.end();

    S.tw(t, 8, [-1.5, 14.0, 5.5], hx("#fff2a6"));
    S.tw(t, 28, [14.0, -6.5, 31.0], hx("#ffc4b8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_feather_hat_iso;
},
function(){
const tool_yellow_potion_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 49, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.68 : lt;
    const D = [66, 36, 18], L = [255, 250, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) return;
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fff7b2")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 2, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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

  const glass = ramp("#9cc2ea", 0.54, 0.72);
  const cork = ramp("#b37440", 0.58, 0.44);
  const liquid = ramp("#f0a318", 0.48, 0.72);
  const meniscus = ramp("#ffe054", 0.36, 0.76);
  const bubble = flat("#fff8d6"), shine = flat("#ffffff"), twine = ramp("#7d5232", 0.5, 0.35);
  const paper = ramp("#f2dec0", 0.45, 0.45), bolt = flat("#e66a1c");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph * 2) * 1.1;
    const swing = Math.sin(ph) * 0.14;

    // Translucent glass outer spherical body showing glowing golden liquid inside
    const b1z = -6 + ((t * 0.55) % 14);
    const b2z = -8 + (((t + 22) * 0.6) % 15);
    S.grp(() => {
      S.ball([0, 0, 2.0], 16.5, glass, (x, y, z, nx, ny, nz) => {
        const surfZ = 6.2 + (x - y) * 0.08 * tilt;
        // Bright specular curved reflection arc on upper-left glass
        if (x < -4.5 && y > 3.5 && z > 2.0 && z < 13.5 && Math.abs(Math.hypot(x, y) - 12.2) < 2.5) return shine;
        if (z < -11.5) return glass; // thick clear glass foot
        if (z > surfZ) {
          if (Math.abs(z - surfZ) < 1.2) return meniscus;
          return glass;
        }
        // Rising bright stamina bubbles
        if (Math.hypot(x + 3.8, z - b1z) < 2.1 && y > 2) return bubble;
        if (Math.hypot(x - 4.2, z - b2z) < 1.7 && y > 2) return bubble;
        if (Math.abs(z - surfZ) < 1.6) return meniscus;
        return liquid;
      });
      // Glass neck & rolled thick lip ring
      S.cyl(0, 0, 16.5, 25.5, 6.2, 5.8, glass);
      S.cyl(0, 0, 24.5, 27.8, 7.6, 7.6, glass);
    });

    // Natural cork stopper sticking out of neck
    S.cyl(0, 0, 27.5, 34.5, 5.2, 6.4, cork, (x, y, z) => {
      return ((Math.floor(x * 2 + z * 1.7) % 7 === 0)) ? twine : cork;
    });

    // Twine necklace cord tied around neck + dangling swinging lightning tag
    S.line_(() => {
      S.cyl(0, 0, 18.0, 19.6, 6.8, 6.8, twine);
      S.caps([6.5, 0, 18.8], [15.5, 1.5, 11.5], 0.85, twine);
    });
    S.rot(Ry(swing), [15.5, 1.5, 11.5]);
    S.line_(() => {
      S.box(16.2, 2.2, 4.2, 4.4, 1.0, 6.2, paper, (x, y, z) => {
        if (y > 2.8) {
          const lx = x - 16.2, lz = z - 4.2;
          if ((lz > 0 && Math.abs(lx - lz * 0.35 + 0.5) < 1.1) || (lz <= 0 && lz > -4.0 && Math.abs(lx - lz * 0.35 - 0.5) < 1.1) || (Math.abs(lz) < 0.8 && Math.abs(lx) < 2.2)) return bolt;
        }
        return paper;
      });
    });
    S.end();

    S.tw(t, 6, [-9.5, 10.5, 10.5], hx("#ffffff"));
    S.tw(t, 24, [3.0, 14.0, 3.0], hx("#ffe866"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_yellow_potion_iso;
},
function(){
const tool_purple_potion_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 47, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.72 : lt;
    const D = [44, 12, 74], L = [244, 212, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.50), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#221430"), WHITE = hx("#ffffff");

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
  function ypr(y0, y1, pts, mat, pat) {
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl: polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c, r, mat, pat });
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
    ypr,
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#eff6ff")]); },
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

  const elixir = ramp("#9f36eb", 0.56, 0.72);
  const glass = ramp("#c4d8f5", 0.44, 0.74);
  const gold = ramp("#f0c248", 0.50, 0.65);
  const crystal = ramp("#7a22c9", 0.52, 0.76);
  const shine = flat("#ffffff"), shimmer = flat("#dc78ff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 1.1;
    const sweep = -14 + ((t * 1.2) % 34);
    S.rot(mul(Rz(-0.26), Rx(-0.14)), [0, 0, 0], [0, 0, hover]);

    // Crisp double-layered 3D 5-pointed star glass bottle (5 symmetric CCW kite arms + glowing center)
    const starPat = (x, y, z) => {
      if (Math.abs(y) < 3.4) return glass;
      const dist = Math.hypot(x, z);
      if (dist < 4.5 && y > 3.6 && (Math.sin(ph * 2) > 0.2)) return shine;
      if (Math.abs(z - sweep) < 1.8) return shimmer;
      if (x < -3.5 && z > 3.0 && y > 4.2) return shine;
      return elixir;
    };
    const rOut = 20.5, rIn = 9.4;
    S.grp(() => {
      // Clear thick outer star glass frame
      for (let i = 0; i < 5; i++) {
        const aMid = Math.PI / 2 + i * (Math.PI * 2 / 5);
        const aL = aMid + Math.PI / 5;
        const aR = aMid - Math.PI / 5;
        const ptsOut = [
          [0, 0],
          [Math.cos(aR) * rIn, Math.sin(aR) * rIn],
          [Math.cos(aMid) * rOut, Math.sin(aMid) * rOut],
          [Math.cos(aL) * rIn, Math.sin(aL) * rIn]
        ];
        S.ypr(-5.4, 5.4, ptsOut, glass);
        // Slightly puffed glowing violet elixir core inside each star point
        const ptsIn = [
          [0, 0],
          [Math.cos(aR) * (rIn - 1.4), Math.sin(aR) * (rIn - 1.4)],
          [Math.cos(aMid) * (rOut - 3.0), Math.sin(aMid) * (rOut - 3.0)],
          [Math.cos(aL) * (rIn - 1.4), Math.sin(aL) * (rIn - 1.4)]
        ];
        S.ypr(-3.6, 7.0, ptsIn, elixir, starPat);
      }
      // Puffy central jewel dome on front & back of star flask
      S.ell(0, 0, 0, 9.2, 8.6, 9.2, elixir, (x, y, z) => {
        if (x < -2.5 && y > 4.5 && z > 2.0 && Math.hypot(x + 3.2, z - 3.0) < 2.8) return shine;
        if (Math.abs(z - sweep) < 1.8) return shimmer;
        return elixir;
      });
    });

    // Slender glass neck, golden collar ring, & faceted purple crystal stopper
    S.line_(() => {
      S.cyl(0, 0, 14.5, 22.8, 4.6, 5.4, glass);
      S.cyl(0, 0, 18.2, 20.4, 5.8, 5.8, gold);
      S.cyl(0, 0, 21.8, 24.4, 6.4, 6.4, glass);
      const pl = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pl.push([Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0.48, 17.5]);
        pl.push([Math.cos(a) * 0.88, Math.sin(a) * 0.88, -0.48, -9.8]);
      }
      S.pl(pl, [0, 0, 29.0], 7.0, crystal);
    });

    // Orbiting tiny soft magical stars around bottle
    for (let i = 0; i < 3; i++) {
      const a = ph + i * 2.1;
      S.ball([Math.cos(a) * 20.0, Math.sin(a) * 9.0, Math.sin(a * 2) * 8.0 + 4.0], 1.15, shimmer);
    }
    S.tw(t, 0, [-14.0, 9.0, 13.0], hx("#eff6ff"));
    S.tw(t, 16, [15.5, 7.0, 10.0], hx("#dc78ff"));
    S.tw(t, 32, [0.0, 8.0, 32.0], hx("#fff09e"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_purple_potion_iso;
},
function(){
const tool_bomb_round_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 48, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.65 : lt;
    const D = [18, 18, 34], L = [228, 236, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#191524"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) { return [x, y, z]; }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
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
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffe880")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s = -1e9;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const tmp = za; za = zb; zb = tmp; }
      let best = -1e9, bnx = 0, bny = 0, bnz = 0;
      const cz = oz + zb * dz, rc = q[4] + kk * (cz - q[2]);
      const cx = ux + zb * dx, cy = uy + zb * dy;
      if (cx * cx + cy * cy <= rc * rc + 1e-5) { best = zb; bnz = 1; }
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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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

  const iron = ramp("#313654", 0.58, 0.72);
  const ironDk = ramp("#1e2136", 0.52, 0.45);
  const brass = ramp("#e0a938", 0.52, 0.65);
  const hemp = ramp("#c99e6b", 0.56, 0.42);
  const sparkCol = flat("#ffe880"), sparkOrg = flat("#ff6d24");
  const sheen = flat("#e3ecff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const puff = 1 + Math.sin(ph * 4) * 0.04;

    // Glossy cast-iron black round bomb sphere gently puffing with subtle cool sheen
    S.ell(0, 0, 0, 17.5 * puff, 17.5 * puff, 16.5 / puff, iron, (x, y, z, nx, ny, nz) => {
      if (Math.abs(z) < 1.2) return ironDk;
      if (x < -4.5 && y > 4.0 && z > 3.5 && Math.hypot(x + 7.5, y - 8.5, z - 8.0) < 4.5) return sheen;
      return iron;
    });

    // Chunky brass fuse collar cylinder on top
    S.line_(() => {
      S.cyl(0, 0, 14.5 / puff, 22.8 / puff, 6.8, 7.6, brass, (x, y, z) => {
        if (Math.abs(z - 19.0 / puff) < 1.1 && Math.abs(Math.atan2(y, x) * 4 % 1) < 0.25) return ironDk;
        return brass;
      });
    });

    // Curved twisted hemp fuse arching out toward upper-right
    S.grp(() => {
      S.caps([0, 0, 22.5 / puff], [3.5, -2.5, 29.0 / puff], 2.0, hemp, (x, y, z) => ((Math.floor(z * 1.4) % 2 === 0) ? hemp : ramp("#997249", 0.5, 0.3)));
      S.caps([3.5, -2.5, 29.0 / puff], [10.5, -5.0, 31.5 / puff], 1.85, hemp);
      S.caps([10.5, -5.0, 31.5 / puff], [15.5, -6.0, 29.2 / puff], 1.75, sparkOrg);
    });

    // Blazing animated spark burst & flying ember dots at fuse tip
    const tip = [15.5, -6.0, 29.2 / puff];
    const pulse = 1 + Math.sin(ph * 6) * 0.28;
    S.ball(tip, 2.8 * pulse, sparkCol);
    for (let i = 0; i < 4; i++) {
      const u = ((t * 0.14 + i * 0.25) % 1);
      const a = i * 1.57 + ph * 2;
      const ex = tip[0] + Math.cos(a) * (3.5 + u * 6.5);
      const ey = tip[1] + Math.sin(a) * (2.5 + u * 4.0);
      const ez = tip[2] + (1 - u) * 5.0 - u * 4.0;
      S.ball([ex, ey, ez], (1.35 - u * 0.65), i % 2 === 0 ? sparkOrg : sparkCol);
    }

    S.tw(t, 0, [tip[0], tip[1], tip[2] + 3.0], hx("#ff8e30"));
    S.tw(t, 12, [tip[0] + 4.5, tip[1] - 2.0, tip[2] - 1.5], hx("#ffe880"));
    S.tw(t, 24, [tip[0] - 2.5, tip[1] + 2.5, tip[2] + 4.0], hx("#ffffff"));
    S.tw(t, 36, [tip[0] + 3.5, tip[1] + 1.5, tip[2] + 2.5], hx("#ff6d24"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_bomb_round_iso;
},
function(){
const tool_rope_coil_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 54, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, l = lt === undefined ? 0.56 : lt;
    const D = [54, 34, 24], L = [252, 238, 206];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  const OUT = hx("#291a1c"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ball(p, r, mat, pat) { add(2, { c: p, e: [r, r, r], r, mat, pat }); },
    caps(a, b, r, mat, pat) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = Math.hypot(ux, uy, uz);
      if (L < 1e-4) { S.ball(a, r, mat, pat); return; }
      add(4, { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], a, b, u: [ux / L, uy / L, uz / L], L, cr: r, r: L / 2 + r, mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#d6e4f7")]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r * 1.75) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r * 1.75));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1.5, ry = K * p.r * 1.2248 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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

  const hemp = ramp("#bd8d55", 0.56, 0.52);
  const hempDk = ramp("#8c5c36", 0.52, 0.36);
  const steel = ramp("#94a6c4", 0.54, 0.72);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.9;
    const twistPat = (x, y, z) => {
      const ang = Math.atan2(y, x) * 14.0 + z * 1.1;
      return Math.sin(ang) < -0.58 ? hempDk : hemp;
    };

    // 4 stacked thick braided hemp rope coils forming a hollow central well
    for (let layer = 0; layer < 4; layer++) {
      const rad = 14.8 - (layer === 3 ? 0.5 : 0);
      const z0 = layer * 5.2;
      const segs = 14;
      S.grp(() => {
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          S.caps(
            [Math.cos(a0) * rad, Math.sin(a0) * rad, z0],
            [Math.cos(a1) * rad, Math.sin(a1) * rad, z0],
            3.1,
            hemp,
            twistPat
          );
        }
      });
    }

    // Small leather-color binding strap wrapping front-left side of coil
    S.grp(() => {
      S.caps([-13.8, 7.6, -1.5], [-13.8, 7.6, 17.5], 2.5, hempDk);
      S.caps([-13.8, 7.6, 17.5], [-9.2, 5.2, 17.5], 2.4, hempDk);
    });

    // Trailing rope tail rising up from top coil toward gleaming curved steel J-hook
    S.grp(() => {
      S.caps([13.2, -5.8, 16.0], [16.0 + sway * 0.5, -9.5, 22.8], 2.8, hemp, twistPat);
      S.caps([16.0 + sway * 0.5, -9.5, 22.8], [13.5 + sway, -12.0, 28.0], 2.4, hempDk);
    });

    // Gleaming curved steel grappling J-hook tied at end
    S.line_(() => {
      const hx0 = 13.5 + sway, hy0 = -12.0, hz0 = 28.5;
      S.caps([hx0, hy0, hz0], [hx0, hy0, hz0 + 6.5], 1.7, steel);
      S.caps([hx0, hy0, hz0 + 6.5], [hx0 + 4.8, hy0 - 1.5, hz0 + 11.2], 1.65, steel);
      S.caps([hx0 + 4.8, hy0 - 1.5, hz0 + 11.2], [hx0 + 9.2, hy0 - 2.0, hz0 + 7.4], 1.45, steel);
      S.caps([hx0 + 9.2, hy0 - 2.0, hz0 + 7.4], [hx0 + 8.6, hy0 - 1.8, hz0 + 3.2], 1.0, steel);
    });

    S.tw(t, 6, [18.5 + sway, -13.5, 39.5], hx("#ffffff"));
    S.tw(t, 28, [13.5 + sway, -12.0, 34.0], hx("#d6e4f7"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_rope_coil_iso;
}
]);
