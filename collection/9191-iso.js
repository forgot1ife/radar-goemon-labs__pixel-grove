window.pixelBatch("9191-iso",[
function(){
const ui_trash_restore_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 51; OX = 40; K = 0.90;
const metal = ramp5("#283042", "#47536b", "#7383a1", "#a4b4cf", "#d9e4f5");
const mDark = ramp5("#1c2230", "#323b4f", "#51607a", "#7889a6", "#a8b8d4");
const green = ramp5("#0d3d24", "#19703c", "#28a852", "#54db6e", "#a2f595");
const gHi = flat("#d9ffd4");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const spin = Math.sin(ph) * 0.28 + ph;
  const bob = Math.sin(ph * 2) * 1.4;

  // Tapered metallic grey wastebasket with dark hollow interior & vertical flutes
  const binPat = (x, y, z, hin) => {
    if (hin) return mDark;
    const ang = Math.atan2(y, x);
    const rib = (((ang + Math.PI) / (Math.PI * 2)) * 12) % 1;
    if (rib < 0.26) return mDark;
    return metal;
  };
  S.tube(0, 0, -4, 21.5, 11.8, 15.8, 2.3, 1.5, metal, binPat);
  // Chunky upper lip collar ring & base foot
  S.ring(0, 0, 20.8, 24.0, 17.5, 13.6, metal);
  S.cyl(0, 0, -5.2, -2.5, 12.2, 12.2, mDark);

  // Dynamic emerald-green counter-clockwise curved restore arrow bursting upward from bin!
  S.line_(() => {
    S.xf(Rz(ph - 0.85), [0, 0, 26 + bob], [0, 0, bob], () => {
      S.grp(() => {
        const arcPts = [];
        const R = 10.6;
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const a = -0.3 + u * 4.4;
          arcPts.push([Math.cos(a) * R, Math.sin(a) * R, 21.0 + u * 16.5]);
        }
        S.chain(arcPts, 2.2, 2.9, (u) => (Math.abs(u - ((t % 24) / 24)) < 0.14 ? gHi : green));
        // Arrowhead prism facing along end tangent of rising spiral
        const tip = arcPts[arcPts.length - 1];
        const prev = arcPts[arcPts.length - 2];
        const dx = tip[0] - prev[0], dy = tip[1] - prev[1], dz = tip[2] - prev[2];
        const l = Math.hypot(dx, dy, dz) || 1;
        const ux = dx / l, uy = dy / l, uz = dz / l;
        S.chain([
          [tip[0] - ux * 1.5, tip[1] - uy * 1.5, tip[2] - uz * 1.5],
          [tip[0] + ux * 1.8, tip[1] + uy * 1.8, tip[2] + uz * 1.8],
          [tip[0] + ux * 5.2, tip[1] + uy * 5.2, tip[2] + uz * 5.2]
        ], 5.6, 1.3, green);
      });
    });
  });

  S.tw(t, 12, [12, 10, 34 + bob], gHi);
  S.tw(t, 36, [-10, 8, 30 + bob], hx("#a2f595"));
  void spin;
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_trash_restore_iso;
},
function(){
const ui_download_done_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 48; OX = 40; K = 0.94;
const blue = ramp5("#122f66", "#1c4e9e", "#2f7ad6", "#5cb2ff", "#a8e0ff");
const blueDk = ramp5("#0c2047", "#143773", "#1f57ab", "#3b84db", "#78baff");
const green = ramp5("#0d4026", "#19703c", "#28a852", "#52db6c", "#a2f595");
const white = ramp5("#b8c9de", "#dbe6f5", "#f0f5fc", "#fafcff", "#ffffff");
const shine = flat("#e6f7ff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const bounce = Math.abs(Math.sin(ph * 2));
  const badgeZ = 19.5 + bounce * 4.5;
  const bScale = 1 + bounce * 0.08;
  const lipGlint = ((t % 24) / 24) * 32 - 16;
  const trayGlow = flat("#7fd0ff");

  // Chunky 3D blue inbox / download tray with thick beveled walls & recessed pocket
  S.grp(() => {
    S.box(0, 0, -4.5, 22.0, 12.5, 3.8, blueDk);
    // Left, right, back, and lower front tray walls
    S.box(-18.6, 0, 2.5, 3.4, 12.5, 5.2, blue);
    S.box(18.6, 0, 2.5, 3.4, 12.5, 5.2, blue);
    S.box(0, -9.8, 2.5, 22.0, 2.7, 5.2, blue);
    S.box(0, 9.8, 1.0, 22.0, 2.7, 3.6, blue, (x) => Math.abs(x) < 16 && Math.abs(x - lipGlint) < 2.8 ? trayGlow : blue);
  });

  // Floating emerald-green circular medallion coin carrying raised crisp white checkmark
  S.line_(() => {
    S.shift([0, 2.0, badgeZ], () => {
      S.xf(Rx(-Math.PI / 2), [0, 0, 0], [0, 0, 0], () => {
        S.grp(() => {
          S.cyl(0, 0, -2.7, 2.7, 13.8 * bScale, 13.8 * bScale, green);
          // Chunky angled white checkmark ✓ (in Rx(-pi/2), local -y maps to world +z!)
          S.chain([
            [-6.4 * bScale, -0.4 * bScale, 3.4],
            [-1.5 * bScale, 4.6 * bScale, 3.4],
            [6.8 * bScale, -5.0 * bScale, 3.4]
          ], 2.2 * bScale, 2.2 * bScale, white);
        });
      });
    });
  });

  S.tw(t, 6, [-15, 2, 29 + bounce * 2], hx("#fff29e"));
  S.tw(t, 28, [16, -2, 28 + bounce * 2], hx("#e8ffdb"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_download_done_iso;
},
function(){
const ui_upload_progress_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 46; OX = 40; K = 1.08;
const cloud = ramp5("#143873", "#1f5cb0", "#3489e0", "#68c2ff", "#b8e9ff");
const cloudTop = ramp5("#1c4d94", "#2f7ad6", "#58aeff", "#8fd4ff", "#dbf4ff");
const arrow = ramp5("#a8c2e0", "#d4e4f7", "#edf5ff", "#f7fbff", "#ffffff");
const sparkC = flat("#e6f9ff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const bob = Math.sin(ph) * 1.4;
  // Seamless 24-frame ascending arrow loop rising upward into the cloud
  const u = (t % 24) / 24;
  const arrowZ = -13.0 + u * 27.5;
  const arrowScale = u < 0.16 ? 0.65 + (u / 0.16) * 0.35 : (u > 0.82 ? Math.max(0.25, 1 - (u - 0.82) / 0.18 * 0.75) : 1.0);

  // Sculpted chunky 3D sky-blue cloud composed of smooth overlapping rounded ellipsoids
  S.shift([0, 0, bob], () => {
    S.grp(() => {
      // Wide cushioned flat-bottom cloud base
      S.box(0, 0, -2.5, 15.5, 7.2, 5.8, cloud);
      // Side puffs & big proud center puff
      S.ell(-14.2, 0.5, 1.0, 9.8, 8.2, 9.2, cloud);
      S.ell(14.5, -0.5, 0.2, 9.4, 8.0, 8.5, cloud);
      S.ell(-1.5, -1.0, 9.2, 13.8, 9.2, 12.2, cloudTop);
      S.ell(8.2, -0.2, 6.4, 9.6, 8.2, 8.8, cloudTop);
    });
  });

  // Chunky 3D pure-white upward arrow gliding cleanly in front of & up into the cloud
  S.line_(() => {
    S.grp(() => {
      const s = arrowScale;
      const shaftPts = [
        [-3.8 * s, arrowZ - 11.5 * s],
        [3.8 * s, arrowZ - 11.5 * s],
        [3.8 * s, arrowZ + 1.5 * s],
        [-3.8 * s, arrowZ + 1.5 * s]
      ];
      const headPts = [
        [-9.6 * s, arrowZ + 1.0 * s],
        [9.6 * s, arrowZ + 1.0 * s],
        [0, arrowZ + 11.2 * s]
      ];
      S.ypr(7.2, 11.2, shaftPts, arrow);
      S.ypr(7.2, 11.2, headPts, arrow);
    });
  });

  if (u > 0.72) S.star([0, 8, 22 + bob], u < 0.88 ? 2 : 3, sparkC);
  S.tw(t, 12, [-16, 4, 15 + bob], sparkC);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_upload_progress_iso;
},
function(){
const ui_link_copy_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 43; OX = 39; K = 0.90;
const paper = ramp5("#637696", "#9eb1cc", "#d6e2f2", "#eef4fc", "#ffffff");
const paperBack = ramp5("#546682", "#879cb8", "#becde3", "#dbe5f5", "#f0f5fc");
const blue = ramp5("#143773", "#1f5eb0", "#3489de", "#6ec4ff", "#c2ebff");
const lineC = ramp5("#7086a8", "#9eb3cf", "#c7d8ed", "#e1ebf7", "#f5f9ff");
const metal = ramp5("#28334a", "#4a5c7d", "#7a93bd", "#b2c8eb", "#edf5ff");
const glint = flat("#fff4a8");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const hop = Math.max(0, Math.sin(ph * 2)) * 2.4;
  const shineIdx = Math.floor((t / 3) % 8);

  // Rear offset white document sheet
  S.ypr(-10.5, -6.5, rrect(-9.0, 5.5, 13.0, 16.5, 2.2, 3), paperBack);

  // Front white document sheet popping gently forward-up
  S.shift([hop * 0.4, hop * 0.6, hop * 0.9], () => {
    S.grp(() => {
      S.ypr(-1.5, 2.5, rrect(1.0, 1.0, 13.0, 16.5, 2.2, 3), paper);
      // Blue header strip + layout lines (NO text)
      S.ypr(2.2, 3.6, rrect(-2.2, 9.8, 7.6, 2.2, 1.0, 2), blue);
      S.ypr(2.2, 3.3, rrect(-0.5, 3.2, 9.2, 1.2, 0.6, 2), lineC);
      S.ypr(2.2, 3.3, rrect(-2.0, -1.4, 7.6, 1.2, 0.6, 2), lineC);
    });
  });

  // Interlocking gleaming 3D two-link chain icon facing camera-left-front diagonally
  S.line_(() => {
    S.shift([10.5, 9.5, -10.0], () => {
      S.xf(mul(Rz(-0.48), Ry(-0.55)), [0, 0, 0], [0, 0, 0], () => {
        const linkPts = (cx_, dy_) => {
          const pts = [];
          for (let i = 0; i <= 14; i++) {
            const a = (i / 14) * Math.PI * 2;
            const x = Math.cos(a) * 4.8 + (Math.cos(a) > 0 ? 1.8 : -1.8);
            const z = Math.sin(a) * 3.8;
            pts.push([cx_ + x, dy_, z]);
          }
          return pts;
        };
        S.chain(linkPts(-4.6, -0.5), 1.9, 1.9, (u) => (Math.floor(u * 8) === shineIdx ? glint : metal));
        S.chain(linkPts(4.6, 0.8), 1.9, 1.9, (u) => (Math.floor(u * 8) === ((shineIdx + 4) % 8) ? glint : blue));
      });
    });
  });

  S.tw(t, 10, [15, 13, -5], glint);
  S.tw(t, 34, [6, 12, -14], hx("#ffffff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_link_copy_iso;
},
function(){
const ui_filter_clear_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 41; OX = 40; K = 0.94;
const blue = ramp5("#123269", "#1c54a8", "#3082de", "#63bfff", "#b5e6ff");
const blueDk = ramp5("#0c2247", "#143773", "#1e529e", "#387fd4", "#70b3ff");
const red = ramp5("#540f22", "#941c2c", "#cf2e3c", "#f55858", "#ff9b8f");
const white = ramp5("#c4cfde", "#e0e8f5", "#f2f6fc", "#fafcff", "#ffffff");
const glint = flat("#ffded9");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const sway = Math.sin(ph) * 0.14;
  const pulse = 1 + Math.max(0, Math.sin(ph * 2)) * 0.14;

  // Classic 3D blue funnel gently swaying side to side
  S.xf(Ry(sway), [-2, 0, 8], [0, 0, 0], () => {
    S.grp(() => {
      // Wide beveled rim collar & hollow dark bowl interior
      S.tube(-2, 0, 12.0, 18.8, 19.8, 21.2, 3.2, 13.5, blue, (x, y, z, hin) => (hin ? blueDk : blue));
      // Tapering blue cone funnel body
      S.cyl(-2, 0, -3.5, 13.5, 4.6, 19.8, blue);
      // Angled bottom drain spout
      S.cyl(-2, 0, -21.0, -3.0, 4.6, 4.6, blue);
      S.ypr(-2.0, 2.0, [[-6.6, -21.0], [2.6, -21.0], [2.6, -15.5], [-6.6, -24.5]], blueDk);
    });
  });

  // Chunky pulsing crimson circular 'X' badge coin at lower-right front
  S.line_(() => {
    S.shift([13.2, 8.2, -10.2], () => {
      S.xf(Rx(-Math.PI / 2), [0, 0, 0], [0, 0, 0], () => {
        S.grp(() => {
          S.cyl(0, 0, -2.5, 2.5, 10.2 * pulse, 10.2 * pulse, red);
          S.chain([
            [-4.2 * pulse, -4.2 * pulse, 3.1],
            [4.2 * pulse, 4.2 * pulse, 3.1]
          ], 1.85 * pulse, 1.85 * pulse, white);
          S.chain([
            [-4.2 * pulse, 4.2 * pulse, 3.1],
            [4.2 * pulse, -4.2 * pulse, 3.1]
          ], 1.85 * pulse, 1.85 * pulse, white);
        });
      });
    });
  });

  S.tw(t, 12, [21, 12, -2], glint);
  S.tw(t, 36, [-16, 6, 18], hx("#ebf9ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_filter_clear_iso;
},
function(){
const ui_calendar_add_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 43; OX = 39; K = 0.92;
const red = ramp5("#540f22", "#8f1c2b", "#cc2d3b", "#f25555", "#ff998c");
const redHi = flat("#ffcbc4");
const paper = ramp5("#6e809e", "#a6b7cf", "#d8e3f2", "#eef4fc", "#ffffff");
const tile = ramp5("#7086a6", "#a1b6d4", "#c9d9ed", "#e3edf7", "#f5f9ff");
const tileB = ramp5("#1d549c", "#347ec9", "#5ea4e6", "#9ad0fa", "#d9f0ff");
const metal = ramp5("#313b52", "#647594", "#adc0db", "#e3edf7", "#ffffff");
const green = ramp5("#0d4026", "#19703d", "#28a852", "#54db6e", "#a2f595");
const white = ramp5("#b8c9de", "#dbe6f5", "#f0f5fc", "#fafcff", "#ffffff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const bounce = Math.max(0, Math.sin(ph * 2));
  const bScale = 1 + bounce * 0.12;
  const flash = Math.floor((t / 6) % 8);

  // Thick upright white 3D calendar body
  S.ypr(-5.5, 2.5, rrect(-2.0, -1.5, 19.5, 18.0, 3.0, 3), paper);
  // Vivid red rounded top header band
  S.ypr(-6.0, 3.5, rrect(-2.0, 12.2, 19.8, 6.2, 2.8, 3), red, (x, y, z) => {
    return (flash === 0 && z > 15.0) ? redHi : red;
  });

  // Twin gleaming metallic binding rings perched along the top edge
  for (const rx_ of [-10.5, 6.5]) {
    S.line_(() => {
      S.chain([
        [rx_, -4.0, 17.5],
        [rx_, -2.0, 22.8],
        [rx_, 2.0, 22.8],
        [rx_, 4.2, 17.5]
      ], 2.1, 2.1, metal);
    });
  }

  // Neat 4x3 grid of raised rounded date tiles (NO text)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      if (r === 2 && c === 3) continue; // clear space for green badge
      const tx = -12.6 + c * 7.0;
      const tz = 1.6 - r * 6.4;
      const mat = (r === 0 && c === 0) ? red : ((r === 1 && c === 1) || (r === 0 && c === 2 && flash === 2) ? tileB : tile);
      S.ypr(2.0, 3.6, rrect(tx, tz, 2.2, 2.0, 0.8, 2), mat);
    }
  }

  // Chunky emerald-green circular '+' badge bouncing at lower-right corner
  S.line_(() => {
    S.shift([14.2, 6.2 + bounce * 1.4, -11.8 + bounce * 1.6], () => {
      S.xf(Rx(-Math.PI / 2), [0, 0, 0], [0, 0, 0], () => {
        S.grp(() => {
          S.cyl(0, 0, -2.5, 2.5, 9.8 * bScale, 9.8 * bScale, green);
          S.box(0, 0, 2.65, 5.2 * bScale, 1.8 * bScale, 0.8, white);
          S.box(0, 0, 2.65, 1.8 * bScale, 5.2 * bScale, 0.8, white);
        });
      });
    });
  });

  S.tw(t, 8, [22, 11, -3], hx("#e6ffd9"));
  S.tw(t, 32, [-14, 5, 16], redHi);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_calendar_add_iso;
},
function(){
const ui_user_add_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 46; OX = 39; K = 1.03;
const blue = ramp5("#123269", "#1c54a8", "#3082de", "#63bfff", "#b5e6ff");
const blueHi = ramp5("#1c54a8", "#3082de", "#63bfff", "#a6e0ff", "#e8f8ff");
const green = ramp5("#0d4026", "#19703d", "#28a852", "#54db6e", "#a2f595");
const gHi = flat("#e6ffd9");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const bob = Math.sin(ph) * 1.1;
  const pBounce = Math.sin(ph * 2);
  const pScale = 1 + Math.max(0, pBounce) * 0.13;
  const pZ = 6.0 + pBounce * 2.0;
  const shine = pBounce > 0.65;

  S.shift([-8.0, 0, bob], () => {
    S.grp(() => {
      S.ell(0, 0, -11.5, 16.5, 11.2, 19.2, blue, (x, y, z) => (z > 2 && y > 3 ? blueHi : blue), -11.5, 8.0);
      S.cyl(0, 0, -12.8, -9.8, 16.0, 16.4, blue);
      S.ell(0, 0, 16.5, 10.6, 10.6, 10.6, blueHi);
    });
  });

  S.line_(() => {
    S.shift([18.2, 2.5, pZ], () => {
      S.grp(() => {
        const gm = shine ? ramp5("#19703d", "#28a852", "#54db6e", "#a2f595", "#e6ffd9") : green;
        S.ypr(-2.8, 2.8, rrect(0, 0, 9.6 * pScale, 3.3 * pScale, 1.4, 2), gm);
        S.ypr(-2.8, 2.8, rrect(0, 0, 3.3 * pScale, 9.6 * pScale, 1.4, 2), gm);
      });
    });
  });

  S.tw(t, 6, [17, 6, 17 + pBounce], gHi);
  S.tw(t, 28, [-14, 7, 25 + bob], hx("#ebf9ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_user_add_iso;
},
function(){
const ui_user_group_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 47; OX = 40; K = 0.90;
const blue = ramp5("#123269", "#1c54a8", "#3082de", "#63bfff", "#b5e6ff");
const blueGl = ramp5("#1c54a8", "#3082de", "#63bfff", "#a6e0ff", "#e8f8ff");
const cyan = ramp5("#144d6e", "#1f789e", "#36a8cc", "#68d8f0", "#b5f2ff");
const cyanGl = ramp5("#1f789e", "#36a8cc", "#68d8f0", "#b5f2ff", "#edfcff");
const spC = flat("#edfcff");

function build(t, S) {
  // Wave sweeps smoothly from left -> center -> right every 48 frames
  const wave = (center) => {
    const d = Math.abs((((t - center) % 48) + 72) % 48 - 24);
    return d < 9 ? Math.cos((d / 9) * (Math.PI * 0.5)) : 0;
  };
  const wL = wave(8), wC = wave(24), wR = wave(40);

  const drawPerson = (x, y, z, scale, mat, matHi, lift) => {
    S.shift([x, y, z + lift], () => {
      S.grp(() => {
        S.ell(0, 0, -9.0 * scale, 12.8 * scale, 9.0 * scale, 15.6 * scale, mat, (px_, py_, pz_) => (pz_ > 1 ? matHi : mat), -9.0 * scale, 6.8 * scale);
        S.cyl(0, 0, -10.5 * scale, -7.8 * scale, 12.2 * scale, 12.6 * scale, mat);
        S.ell(0, 0, 14.0 * scale, 8.8 * scale, 8.8 * scale, 8.8 * scale, matHi);
      });
    });
  };

  // Left-rear cyan companion
  drawPerson(-17.5, -5.5, 1.0, 0.86, wL > 0.35 ? cyanGl : cyan, cyanGl, wL * 2.2);
  // Right-rear cyan companion
  drawPerson(17.5, -5.5, 1.0, 0.86, wR > 0.35 ? cyanGl : cyan, cyanGl, wR * 2.2);
  // Center-front hero royal blue user
  drawPerson(0, 4.5, -1.5, 1.02, wC > 0.35 ? blueGl : blue, blueGl, wC * 2.4);

  if (wL > 0.45) S.star([-17.5, -5.5, 25], wL > 0.8 ? 3 : 2, spC);
  if (wC > 0.45) S.star([0, 4.5, 26], wC > 0.8 ? 3 : 2, spC);
  if (wR > 0.45) S.star([17.5, -5.5, 25], wR > 0.8 ? 3 : 2, spC);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_user_group_iso;
},
function(){
const ui_volume_high_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 41; OX = 39; K = 0.96;
const navy = ramp5("#141c38", "#23335e", "#3a528a", "#607eb8", "#9bb6e6");
const navyDk = ramp5("#0c1124", "#162140", "#243563", "#3d568f", "#6884bd");
const blue = ramp5("#163d7a", "#2265b8", "#3898eb", "#6eccff", "#b8edff");
const blueLit = ramp5("#2265b8", "#3898eb", "#6eccff", "#b8edff", "#ffffff");
const blueDim = ramp5("#112c59", "#18427d", "#265fa3", "#4080c7", "#6ca9e6");

function build(t, S) {
  const k = t % 24;
  const lit = (i) => {
    const start = i * 5;
    const d = (k - start + 24) % 24;
    return d < 10;
  };
  const recoil = k >= 1 && k <= 4 ? -1.0 : 0;

  // True 3D flared megaphone speaker housing pointing diagonally down-right (+X)
  S.shift([-11.5 + recoil, 0, 0], () => {
    S.grp(() => {
      S.box(-10.0, 0, 0, 6.2, 6.5, 7.5, navy);
      // Flared pyramidal speaker horn: (-4, ±6.5, ±7.5) -> (+6.5, ±13.5, ±15.5)
      S.pl([
        [-1, 0, 0, 4.0],
        [1, 0, 0, 6.5],
        [-0.5547, 0.8321, 0, 7.628],
        [-0.5547, -0.8321, 0, 7.628],
        [-0.6061, 0, 0.7955, 8.391],
        [-0.6061, 0, -0.7955, 8.391]
      ], [1.2, 0, 0], 21, navy);
      S.box(6.6, 0, 0, 0.9, 10.6, 12.6, navyDk);
    });
  });

  const radii = [9.5, 16.5, 23.5];
  const halfSpan = [0.66, 0.70, 0.74];
  for (let i = 0; i < 3; i++) {
    const r = radii[i];
    const on = lit(i);
    const mat = on ? blueLit : blueDim;
    const pts = [];
    for (let j = 0; j <= 8; j++) {
      const a = -halfSpan[i] + (j / 8) * (halfSpan[i] * 2);
      pts.push([Math.cos(a) * r - 3.2, 0, Math.sin(a) * r * 1.12]);
    }
    S.line_(() => S.chain(pts, on ? 2.45 : 2.1, on ? 2.45 : 2.1, mat));
  }

  S.tw(t, 12, [20, 2, 12], hx("#f0fcff"));
  S.tw(t, 2, [5, 2, 8], hx("#b8edff"));
  void blue;
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_volume_high_iso;
},
function(){
const ui_volume_low_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, l = lt === undefined ? 0.52 : lt;
    const D = [44, 18, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l * 0.48), mix(b, L, l)].map(pack);
  }
  function ramp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }
  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  }
  function rrect(cx, cy, hx_, hy_, r, seg) {
    const n = seg || 4, rr = Math.min(r, hx_ * 0.95, hy_ * 0.95), pts = [];
    const corners = [[cx + hx_ - rr, cy + hy_ - rr, 0], [cx - hx_ + rr, cy + hy_ - rr, Math.PI * 0.5], [cx - hx_ + rr, cy - hy_ + rr, Math.PI], [cx + hx_ - rr, cy - hy_ + rr, Math.PI * 1.5]];
    for (const [ox, oy, a0] of corners) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI * 0.5);
        pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
    }
    return pts;
  }
  function ensureCCW(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
    const pp = ensureCCW(pts), out = [], n = pp.length;
    for (let i = 0; i < n; i++) {
      const p = pp[i], q = pp[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    xf(M, pivot, move, fn) {
      const pm = curM, pt = curT, p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const lt = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
      if (!pm) { curM = M; curT = lt; }
      else {
        curM = mul(pm, M);
        const mv = matVec(pm, lt);
        curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]];
      }
      fn();
      curM = pm; curT = pt;
    },
    shift(v, fn) {
      const pm = curM, pt = curT;
      if (!pm) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [v[0], v[1], v[2]]; }
      else { const mv = matVec(pm, v); curT = [mv[0] + pt[0], mv[1] + pt[1], mv[2] + pt[2]]; }
      fn();
      curM = pm; curT = pt;
    },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      const ra = z0 <= z1 ? r0 : r1, rb = z0 <= z1 ? r1 : r0;
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, ra, (rb - ra) / Math.max(1e-4, hi - lo)], r: Math.hypot(Math.max(ra, rb), (hi - lo) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(1e-4, z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rOut, rIn], r: Math.hypot(rOut, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) {
      const lo = zmin === undefined ? cz - rz : zmin, hi = zmax === undefined ? cz + rz : zmax;
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc: [lo, hi], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.62), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N * 4) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    puff(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x) + i, Math.round(y) + j, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8;
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1;
        if (p.k === 3 && hnz > 0) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / adz;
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
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rOut = q[4], rIn = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - rOut * rOut;
      const adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (q[2] - oz) / adz, zb = (q[3] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa = -1e9, sb = 1e9;
      if (A < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const x = ux + zb * dx, y = uy + zb * dy;
        if (x * x + y * y >= rIn * rIn) { s = zb; hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
        else {
          if (A < 1e-9) return false;
          const Ci = ux * ux + uy * uy - rIn * rIn, Di = B * B - A * Ci;
          if (Di < 0) return false;
          const si = (-B - Math.sqrt(Di)) / A;
          if (si < lo) return false;
          hin = true; s = si;
          const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx / l; hny = -wy / l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), ea = (-B - sq) / A, eb = (-B + sq) / A;
      const zc = p.zc, adz = Math.abs(dz) < 1e-6 ? (dz >= 0 ? 1e-6 : -1e-6) : dz;
      let za = (zc[0] - oz) / adz, zb = (zc[1] - oz) / adz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = ea > za ? ea : za, hi = eb < zb ? eb : zb;
      if (hi < lo) return false;
      s = hi;
      if (hi === zb && zb < eb) { hnx = 0; hny = 0; hnz = adz > 0 ? 1 : -1; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1.5, ry = K * p.r * 1.24 + 1.5;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) put(m[0], m[1], m[2] || WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 41; OX = 45; K = 1.24;
const navy = ramp5("#141c38", "#23335e", "#3a528a", "#607eb8", "#9bb6e6");
const navyDk = ramp5("#0c1124", "#162140", "#243563", "#3d568f", "#6884bd");
const blue = ramp5("#163d7a", "#2265b8", "#3898eb", "#6eccff", "#b8edff");
const blueLit = ramp5("#2265b8", "#3898eb", "#6eccff", "#b8edff", "#ffffff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const breath = Math.sin(ph * 2);
  const r = 10.6 + breath * 1.8;
  const mat = breath > 0.25 ? blueLit : blue;

  S.shift([-4.5, 0, 0], () => {
    S.grp(() => {
      S.box(-10.0, 0, 0, 6.2, 6.5, 7.5, navy);
      S.pl([
        [-1, 0, 0, 4.0],
        [1, 0, 0, 6.5],
        [-0.5547, 0.8321, 0, 7.628],
        [-0.5547, -0.8321, 0, 7.628],
        [-0.6061, 0, 0.7955, 8.391],
        [-0.6061, 0, -0.7955, 8.391]
      ], [1.2, 0, 0], 21, navy);
      S.box(6.6, 0, 0, 0.9, 10.6, 12.6, navyDk);
    });
  });

  const pts = [];
  for (let j = 0; j <= 8; j++) {
    const a = -0.66 + (j / 8) * 1.32;
    pts.push([Math.cos(a) * r + 3.2, 0, Math.sin(a) * r * 1.08]);
  }
  S.line_(() => S.chain(pts, 2.35, 2.35, mat));

  S.tw(t, 12, [13.5, 2, 7], hx("#b8edff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_volume_low_iso;
}
]);
