window.pixelBatch("9181-iso",[
function(){
const tool_tent_pack_iso = (() => {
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

OY = 43; OX = 40; K = 1.0;
const gCanv = ramp5("#1b3b28", "#275734", "#3d8042", "#62ab52", "#9dd96c");
const gDark = ramp5("#142e1f", "#1e472c", "#2d6336", "#448544", "#6fb056");
const cream = ramp5("#6e5d43", "#9c8561", "#ccb484", "#ebd8ad", "#fff2cf");
const leather = ramp5("#36190f", "#592b17", "#8a4822", "#be6f35", "#e8a55d");
const brass = ramp5("#542d0c", "#965416", "#d99322", "#ffd24c", "#fff6ba");
const poleM = ramp5("#333c52", "#5d6b8a", "#95a8c7", "#d3e0f2", "#f5faff");
const glintC = flat("#fffce0");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const bob = Math.sin(ph * 2) * 1.1;
  const squash = 1 + Math.sin(ph * 2) * 0.028;
  const sweep = ((t % 24) / 24) * 34 - 17;

  S.xf(mul(Rx(Math.PI / 2), Ry(-0.08)), [0, 0, 0], [0, 0, bob], () => {
    S.grp(() => {
      const rRoll = 12.2 * squash;
      const bodyPat = (x, y, z, hin, hnz) => {
        if (Math.abs(hnz) > 0.6) {
          // Crisp spiral rolled canvas layers on the left-front end face
          const rr = Math.hypot(x, y);
          const ang = Math.atan2(y, x);
          if (rr < 2.1) return gDark;
          const sp = (((rr * 0.72 + (ang + Math.PI) * 0.56) % 3.4) + 3.4) % 3.4;
          if (sp < 0.95) return cream;
          if (sp < 1.55) return gDark;
          return gCanv;
        }
        const seam = Math.abs(z) < 0.9 || Math.abs(z + 11) < 0.8 || Math.abs(z - 11) < 0.8;
        const rib = (((Math.atan2(y, x) + Math.PI) * 3.2) % 1 + 1) % 1;
        if (seam || rib < 0.16) return gDark;
        return gCanv;
      };
      S.cyl(0, 0, -20.5, 20.5, rRoll, rRoll, gCanv, bodyPat);

      for (const sz of [-10.5, 10.5]) {
        const sr = rRoll + 1.4;
        S.ring(0, 0, sz - 2.3, sz + 2.3, sr, rRoll - 0.3, leather);
        S.line_(() => {
          const bkPat = (x, y, z) => {
            if (Math.abs(x - 9.4) < 1.0 && Math.abs(z - sz) < 1.0) return leather;
            if ((t % 24) < 8 && Math.abs((x - 9.4) + (z - sz) - ((t % 24) - 4) * 1.1) < 0.85) return glintC;
            return brass;
          };
          S.box(sr * 0.72, sr * 0.72, sz, 2.4, 1.9, 3.0, brass, bkPat);
          S.box(sr * 0.84, sr * 0.84, sz, 0.7, 0.9, 1.8, leather);
        });
      }

      // Metallic folded tent pole tucked neatly on the TOP-right ridge
      S.line_(() => {
        S.cyl(5.2, rRoll + 1.0, -18.5, 18.5, 2.0, 2.0, poleM, (x, y, z) => {
          if (Math.abs(z - sweep) < 2.2) return glintC;
          return Math.abs(z) > 16.0 ? leather : poleM;
        });
      });
    });
  });

  // Top leather carrying handle arching cleanly between straps
  S.line_(() => {
    const hPts = [[-3.5, -10.5, 13.0 + bob], [-3.5, -7.0, 18.0 + bob], [-3.5, 0, 19.8 + bob], [-3.5, 7.0, 18.0 + bob], [-3.5, 10.5, 13.0 + bob]];
    S.chain(hPts, 2.0, 2.0, leather);
  });

  S.tw(t, 6, [11.2, 10.5, 5.8 + bob], hx("#fff3a3"));
  S.tw(t, 28, [11.2, -10.5, 5.8 + bob], hx("#fff3a3"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_tent_pack_iso;
},
function(){
const tool_iron_shovel_iso = (() => {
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

OY = 43; OX = 39; K = 1.02;
const red = ramp5("#4f1022", "#871b28", "#c22b33", "#eb5246", "#ff9b7a");
const wood = ramp5("#3b1e12", "#63351b", "#8f5126", "#bf7538", "#e5a660");
const iron = ramp5("#273042", "#475573", "#7386a6", "#a8bbd6", "#eef6ff");
const ironLight = ramp5("#475573", "#7386a6", "#a8bbd6", "#d6e6f7", "#ffffff");
const ironDark = ramp5("#1c2230", "#333e54", "#556480", "#7f92b0", "#b8cae0");
const brass = ramp5("#5e320d", "#a36019", "#e09f2a", "#ffd863", "#fff8bd");
const shine = flat("#ffffff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const tilt = Math.sin(ph) * 0.055;
  const glintPos = ((t % 24) / 24) * 34 - 18;

  S.xf(mul(Rz(-0.2), mul(Rx(0.28 + tilt), Ry(0.58))), [0, 0, 0], [0, 0, -2], () => {
    // 1. Curved beveled silver iron scoop blade
    S.grp(() => {
      const bladePts = [
        [-12.0, 1.5], [12.0, 1.5],
        [10.4, -9.8], [6.4, -17.0],
        [0, -22.2],
        [-6.4, -17.0], [-10.4, -9.8]
      ];
      const bPat = (x, y, z) => {
        const d = (x * 0.72 + z * 0.92) - glintPos;
        if (d > -1.4 && d < 1.2 && z < -1) return shine;
        if (z < -17.5) return ironLight;
        if (Math.abs(x) > 8.6 || z < -14.5) return ironDark;
        if (Math.abs(x) < 1.8 && z > -14) return ironLight;
        return iron;
      };
      S.ypr(-1.5, 1.5, bladePts, iron, bPat);
      // Bent top foot-step shoulder flanges
      S.box(-7.6, 0.3, 1.6, 4.4, 2.3, 1.2, ironDark);
      S.box(7.6, 0.3, 1.6, 4.4, 2.3, 1.2, ironDark);
      // Raised central steel reinforcement spine tapering into socket
      S.cyl(0, 1.4, -11.5, 5.5, 1.5, 3.1, iron, (x, y, z) => Math.abs(z - glintPos * 0.5) < 1.8 ? shine : iron);
      S.cyl(0, 0.2, 1.2, 7.6, 3.5, 2.8, ironDark);
      S.ball([0, 3.3, 4.2], 1.2, brass);
    });

    // 2. Warm cylindrical wooden shaft
    S.cyl(0, 0.2, 6.8, 22.8, 2.35, 2.35, wood);

    // 3. Chunky red D-shaped grip handle with straight connected top bar
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0.2, 20.8, 24.0, 2.9, 3.2, brass);
        S.chain([[-2.2, 0.2, 23.2], [-6.8, 0.2, 27.6], [-6.5, 0.2, 33.0]], 2.2, 2.1, red);
        S.chain([[2.2, 0.2, 23.2], [6.8, 0.2, 27.6], [6.5, 0.2, 33.0]], 2.2, 2.1, red);
        // Connected top crossbar straight across the D-grip
        S.chain([[-6.5, 0.2, 33.0], [6.5, 0.2, 33.0]], 2.45, 2.45, red);
        S.ball([-7.1, 0.2, 33.0], 2.2, brass);
        S.ball([7.1, 0.2, 33.0], 2.2, brass);
      });
    });
  });

  S.tw(t, 12, [-14, 4, -18], shine);
  S.tw(t, 36, [-5, 11, -24], hx("#d9f2ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_iron_shovel_iso;
},
function(){
const tool_wood_bucket_iso = (() => {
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

OY = 51; OX = 40; K = 1.07;
const wood = ramp5("#361c12", "#5c3019", "#8c4e25", "#bc7236", "#e6a75f");
const woodDark = ramp5("#29150d", "#452312", "#69381a", "#8f5228", "#b8743b");
const iron = ramp5("#1f2533", "#384359", "#5c6d8c", "#8ea2bf", "#d1e0f5");
const water = ramp5("#14427a", "#1f6cb8", "#3a9be6", "#73cbff", "#c7eeff");
const waterHi = ramp5("#1f6cb8", "#3a9be6", "#73cbff", "#9ee0ff", "#e8f8ff");
const waterEdge = ramp5("#0e3059", "#14427a", "#1f6cb8", "#2d82cf", "#4ca5eb");
const foam = flat("#f2fbff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const waterZ = 21.5 + Math.sin(ph * 2) * 0.7;

  const bucketPat = (x, y, z, hin, hnz) => {
    if (hin && hnz > 0.5) {
      const r = Math.hypot(x + Math.sin(ph) * 1.4, y - Math.cos(ph) * 1.2);
      const rip = Math.sin(r * 0.85 - ph * 4);
      if (rip > 0.85 && r < 11.8) return foam;
      if (rip > 0.45) return waterHi;
      if (r > 13.5) return waterEdge;
      return water;
    }
    if (hin) return woodDark;
    const ang = Math.atan2(y, x);
    const stave = ((ang + Math.PI) / (Math.PI * 2)) * 12;
    const frac = stave - Math.floor(stave);
    if (frac < 0.1 || frac > 0.92) return woodDark;
    return (Math.floor(stave) & 1) ? wood : woodDark;
  };
  S.tube(0, 0, -4, 24.5, 13.5, 17.8, 2.5, waterZ, wood, bucketPat);

  S.ring(0, 0, 2.2, 5.8, 15.6, 14.3, iron);
  S.ring(0, 0, 16.5, 20.2, 17.9, 16.5, iron);

  for (const ang of [-0.15, 0.72, 1.58, 2.42]) {
    const rx = Math.cos(ang), ry = Math.sin(ang);
    S.ball([rx * 15.6, ry * 15.6, 4.0], 0.9, iron);
    S.ball([rx * 17.9, ry * 17.9, 18.4], 0.9, iron);
  }

  for (const s of [-1, 1]) {
    S.box(s * 17.8, 0, 25.0, 1.7, 2.5, 2.9, iron);
    S.ball([s * 18.7, 0, 26.1], 1.15, iron);
  }

  S.line_(() => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * (1 - i / 14);
      pts.push([Math.cos(a) * 18.1, Math.sin(a) * 1.4, 25.8 + Math.sin(a) * 14.2]);
    }
    S.chain(pts, 1.25, 1.25, (u) => (u > 0.34 && u < 0.66 ? wood : iron));
  });

  S.tw(t, 4, [-4, 4, 23.0], foam);
  S.tw(t, 24, [5, -3, 23.0], hx("#c7eeff"));
  const dropPhase = (t % 24) / 24;
  if (dropPhase < 0.65) {
    const dz = 22.8 + Math.sin((dropPhase / 0.65) * Math.PI) * 5.0;
    S.ball([2.5, 1.5, dz], 1.1, water);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_wood_bucket_iso;
},
function(){
const tool_oil_can_red_iso = (() => {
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

OY = 50; OX = 42; K = 0.85;
const red = ramp5("#470c1e", "#7d1424", "#ba222d", "#e6433a", "#ff8e6b");
const redSpec = flat("#ffc9b3");
const brass = ramp5("#592f0b", "#965315", "#d18b1f", "#f7c43b", "#fff099");
const oil = ramp5("#8c4400", "#cf7a00", "#ffbc1f", "#ffe95c", "#fffbd1");
const shine = flat("#ffffff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const breath = Math.sin(ph * 2) * 0.65;

  S.cyl(-5, 3, -2, 2.2, 16.5, 15.2, brass);

  S.grp(() => {
    S.cyl(-5, 3, 1.8, 10.6, 15.4, 15.0, red);
    S.ell(-5, 3, 10.6, 15.0, 15.0, 14.0 + breath * 0.5, red, (x, y, z) => {
      if (x < -8 && y > 4 && z > 15 && z < 21.5) return redSpec;
      return red;
    }, 10.0, 26.2);
  });

  S.cyl(-5, 3, 22.0, 26.8, 6.4, 5.8, brass);
  S.ring(-5, 3, 23.6, 25.0, 7.0, 5.4, brass);

  S.line_(() => {
    const spout = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      spout.push([-3 + u * 23.0, 3 - u * 13.0, 25.5 + u * 16.0 - Math.sin(u * Math.PI) * 1.5]);
    }
    S.chain(spout, 4.1, 1.85, brass);
    S.ball([20.6, -10.3, 41.9], 2.3, brass);
  });

  S.line_(() => {
    const handle = [
      [-17.2, 9.2, 12.2],
      [-23.2, 13.2, 16.0],
      [-22.8, 12.8, 22.8],
      [-17.0, 9.2, 25.4],
      [-10.2, 5.8, 23.0]
    ];
    S.chain(handle, 2.35, 2.15, red);
  });

  const d = (t % 24) / 24;
  if (d < 0.72) {
    const grow = Math.min(1, d / 0.35);
    const fall = d > 0.5 ? Math.pow((d - 0.5) / 0.22, 2) * 11.5 : 0;
    const rad = 1.9 + grow * 1.6;
    S.ell(21.8, -11.0, 38.6 - fall, rad * 0.92, rad * 0.92, rad * 1.38, oil);
    if (d > 0.2 && d < 0.55) S.tw(t, 8, [21.8, -11.0, 38.4], shine);
  }
  S.tw(t, 28, [21.8, -11.0, 42.0], hx("#fff7b5"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_oil_can_red_iso;
},
function(){
const tool_magnifying_classic_iso = (() => {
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

OY = 38; OX = 39; K = 1.0;
const brass = ramp5("#542e0c", "#8f5116", "#cf8c20", "#f7c73e", "#fff2a8");
const brassIn = ramp5("#3d2007", "#6e3c0e", "#a86b1a", "#e6ac32", "#ffdf78");
const wood = ramp5("#381a10", "#612f19", "#8f4a24", "#bd6f37", "#e39f5b");
const glass = ramp5("#4c7ba8", "#7fb2de", "#b5dcf7", "#dff3ff", "#f7fcff");
const glassRim = ramp5("#3c6891", "#5c8cb8", "#88b8e3", "#b8ddf7", "#e0f3ff");
const glare = flat("#ffffff");
const glareSoft = flat("#e3f4ff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const bob = Math.sin(ph) * 1.25;
  const beam = ((t % 24) / 24) * 38 - 19;

  // Upright angled magnifier lens facing camera so full round bright blue glass disc shines!
  S.xf(mul(Rz(-0.56), Rx(1.26)), [-5, -3, 7 + bob], [0, 0, bob], () => {
    S.ring(-5, -3, 3.0, 9.2, 18.0, 14.0, brass);
    S.ring(-5, -3, 3.8, 8.6, 15.0, 13.6, brassIn);

    S.cyl(-5, -3, 4.4, 7.6, 13.9, 13.9, glass, (x, y) => {
      const u = x + 5, v = y + 3;
      const d = u * 0.72 + v * 0.72 - beam;
      if (d > -2.3 && d < 0.7) return glare;
      if (d >= 0.7 && d < 2.2) return glareSoft;
      if (Math.hypot(u - 3.5, v - 3.5) > 10.6) return glassRim;
      return glass;
    });
  });

  // Handle joins solidly into bottom bezel collar with zero gap
  S.line_(() => {
    S.grp(() => {
      const p0 = [5.2, 3.2, -3.5 + bob];
      const p1 = [22.2, 13.4, -20.5 + bob];
      S.chain([p0, [9.2, 5.6, -7.8 + bob]], 3.9, 3.5, brass);
      S.chain([[8.8, 5.4, -7.4 + bob], [20.6, 12.5, -19.0 + bob]], 3.6, 4.6, wood);
      S.ball(p1, 4.5, brass);
    });
  });

  S.tw(t, 6, [-15, 9, 18 + bob], glare);
  S.tw(t, 30, [2, -4, 15 + bob], hx("#d6f0ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_magnifying_classic_iso;
},
function(){
const tool_hourglass_gold_iso = (() => {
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

OY = 40; OX = 40; K = 0.85;
const brass = ramp5("#542e0c", "#8f5215", "#cf8b1f", "#f7c73d", "#fff2a8");
const brassDark = ramp5("#3d2007", "#6b3b0e", "#9e6318", "#d49828", "#f7cf59");
const glassEdge = ramp5("#3e648c", "#6c9ed1", "#a3d3f5", "#d9f0ff", "#ffffff");
const glassHi = flat("#eef9ff");
const sand = ramp5("#8c4a14", "#c77d1e", "#f0b429", "#ffe054", "#fff7b8");
const sandSpark = flat("#fffbe0");

function build(t, S) {
  const drain = (t % 48) / 48;

  // Molded top & bottom brass caps with decorative recessed rim ring
  S.cyl(0, 0, -25.5, -22.2, 18.2, 18.2, brass);
  S.cyl(0, 0, -22.2, -19.2, 16.0, 14.4, brass);
  S.cyl(0, 0, 19.2, 22.2, 14.4, 16.0, brass);
  S.cyl(0, 0, 22.2, 25.5, 18.2, 18.2, brass);
  S.ring(0, 0, 24.4, 26.2, 15.6, 12.2, brassDark);

  // Two side pillars framing left & right edges + back pillar (wide-open unobstructed front view!)
  for (const ang of [Math.PI * 0.78, -Math.PI * 0.22, -Math.PI * 0.75]) {
    const px_ = Math.cos(ang) * 15.6, py_ = Math.sin(ang) * 15.6;
    S.cyl(px_, py_, -20.5, 20.5, 2.1, 2.1, brass);
    S.ball([px_, py_, 0], 3.1, brass);
    S.ball([px_, py_, -12.2], 2.4, brass);
    S.ball([px_, py_, 12.2], 2.4, brass);
  }

  // Clear crisp glass bulb contours with bright upper-left highlight crescent & sky-blue rim
  const gPat = (x, y, z, hin, hnz, hnx, hny) => {
    if (hnz > 0.45 || hnz < -0.45) return null;
    const nv = Math.abs(hnx + hny + hnz) / 1.732;
    if (nv < 0.48) return glassEdge;
    if (hnx < -0.1 && hny > 0.5 && Math.abs(z) > 3.2 && Math.abs(z) < 17.2) return glassHi;
    return null;
  };
  S.cyl(0, 0, 1.4, 19.4, 2.5, 11.8, glassEdge, gPat);
  S.cyl(0, 0, -19.4, -1.4, 11.8, 2.5, glassEdge, gPat);
  S.ring(0, 0, -2.0, 2.0, 3.8, 1.8, brass);

  // Upper golden sand volume (prominent funnel cone draining smoothly)
  const upZ = 15.2 - drain * 4.5;
  S.cyl(0, 0, 2.0, upZ, 2.2, Math.min(9.8, 2.8 + (upZ - 2.0) * 0.65), sand, (x, y, z, hin, hnz) => {
    if (hnz > 0.5 && ((Math.round(x * 3 + y * 5 + t)) % 10 === 0)) return sandSpark;
    return sand;
  });

  // Lower golden sand mound rising steadily
  const lowH = 6.8 + drain * 4.8;
  S.cyl(0, 0, -19.3, -19.3 + lowH, 10.4, 1.4, sand, (x, y, z) => {
    if (((Math.round(x * 5 - y * 3 + z * 2 + t)) % 12 === 0)) return sandSpark;
    return sand;
  });

  // Crisp falling golden sand stream through center neck
  for (let k = 0; k < 8; k++) {
    const u = ((t * 0.25 + k * 0.37) % 1);
    const gz = 1.6 - u * (20.4 - lowH);
    if (gz > -19.2 + lowH - 0.3) {
      S.ball([Math.sin(k * 2.1 + t) * 0.3, Math.cos(k * 1.7 + t) * 0.3, gz], 1.0, (k & 1) ? sandSpark : sand);
    }
  }

  S.tw(t, 10, [0, 0, -12], sandSpark);
  S.tw(t, 34, [-12, 12, 24], sandSpark);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_hourglass_gold_iso;
},
function(){
const tool_old_book_red_iso = (() => {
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

OY = 41; OX = 40; K = 0.77;
const red = ramp5("#420d1c", "#731727", "#a62430", "#d43f3f", "#f27461");
const redSpine = ramp5("#330a15", "#57111e", "#821c27", "#a82a33", "#cc4444");
const gold = ramp5("#542e0c", "#8f5115", "#cf8b1f", "#f7c73d", "#fff2a8");
const paper = ramp5("#9e8e72", "#c7b89a", "#e6d9be", "#f7eed6", "#fffbf0");
const paperLine = ramp5("#85755d", "#ad9d81", "#ccbd9e", "#dfd2b5", "#f0e5cc");
const ribbon = ramp5("#7a2c0c", "#bf5214", "#f08c24", "#ffd154", "#fff4b0");
const gem = ramp5("#630c23", "#a81833", "#e8384f", "#ff7a7a", "#ffd9cf");
const shine = flat("#ffffff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const shinePos = ((t % 24) / 24) * 28 - 14;

  S.xf(Rz(0.06), [0, 0, 0], [0, 0, -2], () => {
    S.box(1.5, 1.0, 0, 15.2, 19.6, 5.2, paper, (x, y, z) => ((Math.floor(z * 1.45) & 1) ? paper : paperLine));
    S.box(0, 0, -6.2, 17.5, 22.0, 1.8, red);

    S.xf(Rx(Math.PI / 2), [-17.0, 0, 0], [0, 0, 0], () => {
      S.cyl(-17.0, 0, -22.2, 22.2, 7.6, 7.6, redSpine);
      for (const ry of [-15, -6, 6, 15]) {
        S.ring(-17.0, 0, ry - 1.3, ry + 1.3, 8.2, 6.2, gold);
      }
    });

    S.box(0, 0, 6.2, 17.6, 22.1, 2.0, red, (x, y, z, hin, hnz) => {
      if (hnz > 0.5) {
        const bx = Math.abs(x), by = Math.abs(y);
        if (bx > 10.5 && by > 14.5) return Math.abs(x * 0.7 + y * 0.5 - shinePos) < 2.2 ? shine : gold;
        if ((bx > 12.2 && bx < 13.8 && by < 17.2) || (by > 16.5 && by < 18.0 && bx < 13.8)) return gold;
        return (((Math.round(x) + Math.round(y)) & 3) === 0) ? redSpine : red;
      }
      return red;
    });

    S.line_(() => {
      S.vpr(7.8, 9.6, [[0, -7.8], [6.6, 0], [0, 7.8], [-6.6, 0]], gold, (x, y) => Math.abs((x + y) - shinePos * 0.6) < 1.6 ? shine : gold);
      S.ell(0, 0, 9.8, 2.8, 3.6, 2.0, gem);
    });
  });

  S.line_(() => {
    const sw = Math.sin(ph * 2) * 2.2;
    const sw2 = Math.sin(ph * 2 - 0.8) * 3.4;
    S.chain([
      [3.2, 19.8, -0.8],
      [4.2 + sw * 0.35, 22.5, -5.0],
      [4.8 + sw * 0.7, 23.6, -11.2],
      [5.5 + sw2, 24.0, -16.8]
    ], 2.3, 2.5, ribbon);
  });

  S.tw(t, 10, [15, 19, 8], shine);
  S.tw(t, 32, [0, 0, 12], hx("#fff3a3"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_old_book_red_iso;
},
function(){
const tool_iron_bell_iso = (() => {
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

OY = 50; OX = 40; K = 0.86;
const brass = ramp5("#542c0c", "#8f4f14", "#cc861c", "#f5c238", "#fff5b8");
const domeSpec = flat("#fffce0");
const dark = ramp5("#171824", "#2a2d40", "#454c66", "#6b7594", "#a3b0cf");
const silver = ramp5("#3c455c", "#707f9e", "#aec0db", "#e8f2ff", "#ffffff");
const redTrim = ramp5("#6e1121", "#ad2030", "#e03d45", "#ff7c75", "#ffc8bf");
const waveC = flat("#ffe45c");
const waveW = flat("#fff9d1");

function build(t, S) {
  const k = t % 24;
  const press = k >= 2 && k <= 5 ? (k === 3 || k === 4 ? 3.2 : 1.6) : 0;
  const vib = k >= 4 && k <= 10 ? Math.sin(k * 2.8) * (1 - (k - 4) / 7) * 1.15 : 0;

  S.cyl(0, 0, -2, 3.0, 24.5, 23.2, dark);
  S.cyl(0, 0, 2.8, 5.2, 22.8, 21.0, dark);
  S.ring(0, 0, 4.8, 6.8, 20.6, 17.5, redTrim);
  S.ring(0, 0, 6.5, 7.6, 19.9, 17.5, brass);

  S.grp(() => {
    S.ell(vib, -vib * 0.5, 6.4, 19.6, 19.6, 19.2, brass, (x, y, z) => {
      if (z > 13 && z < 23 && x < -4 && y > 4 && x > -15) return domeSpec;
      return brass;
    }, 6.2, 26.0);
  });

  S.line_(() => {
    S.cyl(0, 0, 24.4, 27.6, 4.6, 3.8, dark);
    S.cyl(0, 0, 27.2 - press, 33.4 - press, 2.3, 2.3, silver);
    S.cyl(0, 0, 32.8 - press, 35.8 - press, 6.6, 6.2, silver);
  });

  if (k >= 4 && k <= 18) {
    const u = (k - 4) / 14;
    const r = 12.0 + u * 12.0;
    const wc = u < 0.45 ? waveW : waveC;
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI * 0.5) + 0.25;
      const pts = [];
      for (let j = 0; j <= 4; j++) {
        const a = a0 + (j / 4) * 0.9;
        pts.push([Math.cos(a) * r, Math.sin(a) * r, 25.5 + u * 8.0]);
      }
      S.chain(pts, u < 0.6 ? 1.15 : 0.85, 0.85, wc);
    }
  }

  S.tw(t, 4, [0, 0, 41], waveC);
  S.tw(t, 16, [-10, 10, 22], domeSpec);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_iron_bell_iso;
},
function(){
const ui_folder_new_iso = (() => {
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

OY = 43; OX = 39; K = 0.96;
const yBack = ramp5("#6e3c0a", "#a85e10", "#db8e16", "#ffbe2e", "#ffe87d");
const yFront = ramp5("#7d460b", "#b86b12", "#eb9e1c", "#ffc938", "#fff09c");
const paper = ramp5("#7d90ad", "#b8c7de", "#e3ecf7", "#f5f9ff", "#ffffff");
const green = ramp5("#0d4026", "#19703d", "#28a852", "#54db6e", "#a2f595");
const white = ramp5("#b8c9de", "#dbe6f5", "#f0f5fc", "#fafcff", "#ffffff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const openAng = 0.14 + Math.max(0, Math.sin(ph * 2)) * 0.24;
  const badgePop = Math.sin(ph * 2);
  const bScale = 1 + Math.max(0, badgePop) * 0.13;
  const bLift = Math.max(0, badgePop) * 1.8;

  // Rear taller yellow folder plate + classic top-left tab
  S.grp(() => {
    S.ypr(-8.5, -5.5, rrect(0, 0, 21.5, 16.5, 3.0, 3), yBack);
    S.ypr(-8.5, -5.5, rrect(-11.5, 16.5, 9.2, 4.0, 2.2, 3), yBack);
  });

  // Crisp white paper sheets peeking inside the folder pocket
  S.box(-1.2, -3.5, 2.5, 17.5, 1.5, 15.0, paper);
  S.box(1.2, -1.2, 1.5, 17.0, 1.2, 14.0, paper);

  // Front hinged yellow cover that smoothly opens forward revealing the documents!
  S.xf(Rx(-openAng), [0, 3.5, -16.0], [0, 0, 0], () => {
    S.ypr(1.5, 4.8, rrect(0, -1.8, 21.5, 14.7, 3.0, 3), yFront);
  });

  // Thick bottom spine floor joining front & back plates
  S.box(0, -2.0, -15.8, 20.5, 6.2, 2.4, yBack);

  // Chunky raised 3D emerald-green circular '+' badge at lower-right front
  S.line_(() => {
    S.shift([14.8, 7.2 + bLift, -9.8], () => {
      S.xf(Rx(-Math.PI / 2), [0, 0, 0], [0, 0, 0], () => {
        S.grp(() => {
          S.cyl(0, 0, -2.5, 2.5, 9.6 * bScale, 9.6 * bScale, green);
          S.box(0, 0, 2.65, 5.2 * bScale, 1.8 * bScale, 0.8, white);
          S.box(0, 0, 2.65, 1.8 * bScale, 5.2 * bScale, 0.8, white);
        });
      });
    });
  });

  S.tw(t, 8, [22, 12, -2], hx("#e6ffd9"));
  S.tw(t, 30, [-14, -4, 21], hx("#fff8c4"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_folder_new_iso;
},
function(){
const ui_file_pdf_doc_iso = (() => {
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

OY = 42; OX = 39; K = 0.96;
const paper = ramp5("#637696", "#9eb1cc", "#d6e2f2", "#eef4fc", "#ffffff");
const paperFold = ramp5("#7d92b3", "#b5c6de", "#dce7f7", "#f5f9ff", "#ffffff");
const blue = ramp5("#143773", "#1f5cb0", "#3489de", "#68bfff", "#b8e6ff");
const lineC = ramp5("#6e82a3", "#9bb0cc", "#c2d4eb", "#dbe7f7", "#f2f7ff");
const glow = flat("#7fd4ff");
const shine = flat("#ffffff");

function build(t, S) {
  const ph = (t / N) * Math.PI * 2;
  const bob = Math.sin(ph) * 1.1;
  const activeRow = Math.floor((t / 6) % 5);

  S.shift([0, 0, bob], () => {
    // Thick white 3D document body with beveled top-right dog-ear cut
    const sheetPts = [
      [-17.5, -22.5], [17.5, -22.5],
      [17.5, 11.5], [6.5, 22.5],
      [-17.5, 22.5]
    ];
    S.ypr(-3.5, 3.5, sheetPts, paper);

    // Folded dog-ear triangular flap popping sharply forward-right
    S.line_(() => {
      const flapPts = [[6.5, 22.5], [6.5, 11.5], [17.5, 11.5]];
      S.ypr(2.8, 5.2, flapPts, paperFold, (x, y, z) => {
        if ((t % 24) < 7 && Math.abs((x - 10) + (z - 15) - ((t % 24) - 3) * 2.2) < 1.8) return shine;
        return paperFold;
      });
    });

    // Vibrant blue header banner block (NO text)
    S.ypr(3.2, 5.2, rrect(-4.5, 11.0, 9.2, 3.2, 1.4, 2), blue, (x, y, z) => {
      return activeRow === 0 && Math.abs(x + 4.5 - ((t % 6) * 3 - 8)) < 4 ? glow : blue;
    });

    // Accent blue divider rule + neat layout rows shimmering top-to-bottom
    const rows = [
      [0, 3.2, 13.0, 1.3, 1],
      [0, -2.2, 13.0, 1.3, 2],
      [0, -7.6, 13.0, 1.3, 3],
      [-3.5, -13.0, 9.5, 1.3, 4]
    ];
    for (const [cx_, cz_, hw, hh, idx] of rows) {
      const mat = idx === 1 ? blue : (activeRow === idx ? glow : lineC);
      S.ypr(3.2, 4.7, rrect(cx_, cz_, hw, hh, 0.7, 2), mat);
    }

    // Small blue square badge dot in lower right
    S.ypr(3.2, 5.0, rrect(10.5, -13.0, 2.5, 2.5, 0.9, 2), activeRow === 4 ? glow : blue);
  });

  S.tw(t, 4, [15, 5, 21 + bob], shine);
  S.tw(t, 28, [-13, 6, 12 + bob], hx("#b8e6ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_file_pdf_doc_iso;
}
]);
