window.pixelBatch("9451-iso",[
function(){
const char_swimmer_goggles_iso = (() => {
  // 水泳選手　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 66; K = 1.12;
  const swimBlue = ramp("#2468cc", 0.48, "#102154", "#82c4ff", 0.28);
  const capBlue = ramp("#2f82e6", 0.44, "#122a66", "#9ce0ff", 0.30);
  const stripeW = ramp("#f5f7fc", 0.26, "#7884ab", "#ffffff", 0.34);
  const gogRim = ramp("#283044", 0.46, "#101320", "#64759a", 0.24);
  const gogLens = ramp("#5cd8ff", 0.32, "#1c5a8c", "#f0ffff", 0.40);
  const skinSw = skinRamp("#f5c2a2");
  const waterDot = hx("#5fd8ff");
  const waterLite = hx("#e8fbff");
  const ecSw = { K: hx("#251728"), W: WHITE, C: hx("#ff99a4") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 4) * 0.7;
    const blink = t === 20 || t === 21;
  
    // Bare feet & legs in lively stance
    for (const s of [-1, 1]) {
      S.grp(() => {
        const y = s * 4.2, x = s > 0 ? 1.0 : -0.8;
        S.ell(x + 1.6, y, 1.8, 3.6, 2.3, 1.6, skinSw);
        S.cyl(x, y, 2.0, 14.5 + bob * 0.3, 2.4, 2.8, skinSw);
      }, true);
    }
  
    // Blue racing swimsuit torso with crisp white side stripes
    S.grp(() => {
      S.cone(0, 0, 12.2 + bob, 27.6 + bob, 7.6, 7.0, swimBlue, (x, y, z) => {
        if (Math.abs(y) > 5.8 && z > 13.8 + bob && z < 25.0 + bob) return stripeW;
        if (z > 25.6 + bob && Math.abs(y) < 3.6 && x > 3.6) return skinSw;
        return swimBlue;
      }, 14);
      // Swimsuit shoulder straps
      S.box(1.5, 4.4, 27.6 + bob, 3.2, 1.4, 1.2, swimBlue);
      S.box(1.5, -4.4, 27.6 + bob, 3.2, 1.4, 1.2, swimBlue);
    }, true);
  
    // Arms rotating cheerfully in alternating warm-up shoulder circles!
    for (const s of [-1, 1]) {
      const a = ph * 2 + (s > 0 ? 0 : Math.PI);
      S.at(Ry(a), [0, s * 8.2, 25.5 + bob], [0, 0, 0], () => {
        S.grp(() => {
          S.seg([0, s * 8.2, 25.5 + bob], [8.5, s * 11.4, 26.8 + bob], 2.5, 2.1, skinSw);
          S.ball([9.6, s * 11.8, 27.0 + bob], 2.1, skinSw);
        }, true);
      });
    }
  
    // Head with smiling eyes
    S.grp(() => {
      S.ell(0.5, 0, 35.0 + bob, 7.6, 8.2, 7.4, skinSw);
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([8.0, 2.9, 34.4 + bob], eyeRows, ecSw, 6);
    S.stamp([8.0, -2.9, 34.4 + bob], eyeRows, ecSw, 6);
    S.stamp([8.1, 4.5, 32.2 + bob], ["CC"], ecSw, 6);
    S.stamp([8.1, -4.5, 32.2 + bob], ["CC"], ecSw, 6);
    S.stamp([8.2, 0, 31.8 + bob], ["K..K", ".KK."], ecSw, 6);
  
    // Glossy blue swim cap with white stripe & dark-rimmed cyan goggles perched on forehead!
    S.grp(() => {
      S.ell(-0.4, 0, 39.8 + bob, 8.4, 8.9, 5.8, capBlue, (x, y) => Math.abs(y) < 1.2 ? stripeW : capBlue);
      // Goggle strap around cap
      S.cyl(-0.3, 0, 39.2 + bob, 40.9 + bob, 8.8, 8.6, gogRim);
      // Two glossy oval lenses perched on forehead
      S.ell(7.8, 3.3, 40.6 + bob, 1.5, 2.6, 1.9, gogRim);
      S.ell(8.5, 3.3, 40.6 + bob, 0.9, 2.0, 1.3, gogLens);
      S.ell(7.8, -3.3, 40.6 + bob, 1.5, 2.6, 1.9, gogRim);
      S.ell(8.5, -3.3, 40.6 + bob, 0.9, 2.0, 1.3, gogLens);
      S.box(8.1, 0, 40.6 + bob, 0.8, 1.2, 0.7, gogRim);
    }, true);
  
    // Sparkling water droplets orbiting around swimmer
    for (let i = 0; i < 4; i++) {
      const u = ((t / 24) + i / 4) % 1;
      const ang = ph * 2 + i * 1.57;
      const wx = Math.cos(ang) * 14.5;
      const wy = Math.sin(ang) * 16.0;
      const wz = 22.0 + Math.sin(u * Math.PI * 2) * 11.0;
      S.puff3([wx, wy, wz], u < 0.5 ? 1 : 0, i % 2 ? waterLite : waterDot, hx("#2268a8"));
    }
    S.tw(t, 6, [11.0, -13.0, 41.0 + bob], hx("#d8f8ff"), 24);
    S.tw(t, 18, [8.0, 15.0, 34.0 + bob], hx("#a8efff"), 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_swimmer_goggles_iso;
},
function(){
const char_musician_guitar_iso = (() => {
  // ギター弾き　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 66; K = 1.08;
  const jacket = ramp("#6d7b42", 0.48, "#292f1a", "#c0d17b", 0.24);
  const tee = ramp("#f4ead6", 0.28, "#7e7282", "#ffffff", 0.30);
  const jeans = ramp("#3b567a", 0.48, "#19223b", "#86a8d6", 0.22);
  const fedora = ramp("#343948", 0.48, "#141624", "#707b9e", 0.22);
  const bandT = ramp("#3ea0a8", 0.42, "#194354", "#9eeff0", 0.26);
  const spruce = ramp("#d99a4e", 0.44, "#5c3218", "#ffdf9e", 0.28);
  const woodDark = ramp("#5b3422", 0.48, "#241214", "#a66d4a", 0.20);
  const holeG = flat("#241522");
  const hairM = ramp("#4a2d24", 0.46, "#1f1014", "#94624c", 0.20);
  const skinM = skinRamp("#f5c2a4");
  const bootM = ramp("#543226", 0.48, "#241315", "#9c6852", 0.20);
  const ecM = { K: hx("#251728"), W: WHITE, C: hx("#ff99a4") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const groove = Math.sin(ph * 4);
    const bob = groove * 0.7;
    const strum = Math.sin(ph * 8) * 1.4;
    const blink = t === 28 || t === 29;
  
    // Boots & denim jeans
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.ell(1.4, s * 4.0, 2.0, 3.6, 2.5, 1.9, bootM);
        S.cyl(0, s * 4.0, 2.2, 13.8, 2.8, 2.9, jeans);
      }, true);
    }
  
    // Olive casual jacket over cream shirt
    S.grp(() => {
      S.cone(0, 0, 12.2 + bob, 27.6 + bob, 7.6, 7.4, jacket, (x, y, z) => {
        if (x > 4.6 && Math.abs(y) < 2.2) return tee;
        if (z < 14.0 + bob) return woodDark;
        return jacket;
      }, 14);
    }, true);
  
    // Sculpted wooden acoustic guitar held diagonally across chest!
    S.at(mul(Rx(0.55), Ry(-0.08)), [8.2, 0.5, 20.5 + bob], [0, 0, 0], () => {
      S.grp(() => {
        // Lower & upper rounded figure-8 bouts
        S.box(8.0, 4.0, 19.6 + bob, 2.1, 4.6, 5.2, spruce, (x, y, z) => {
          if (x > 9.4 && Math.hypot(y - 2.0, z - (20.4 + bob)) < 1.9) return holeG;
          if (x > 9.6 && Math.abs(y - 5.5) < 0.7 && Math.abs(z - (19.6 + bob)) < 2.0) return woodDark;
          return spruce;
        });
        S.ell(8.0, 4.5, 19.6 + bob, 2.1, 5.2, 5.4, spruce, (x, y, z) => {
          if (x > 9.4 && Math.hypot(y - 1.8, z - (20.5 + bob)) < 1.9) return holeG;
          return spruce;
        });
        S.ell(8.0, -1.2, 21.8 + bob, 2.0, 3.8, 4.0, spruce, (x, y, z) => {
          if (x > 9.3 && Math.hypot(y - 0.6, z - (21.5 + bob)) < 1.9) return holeG;
          return spruce;
        });
        // Soundhole accent dot
        S.ell(9.5, 1.4, 21.0 + bob, 0.7, 1.8, 1.8, holeG);
        // Long fretboard neck & headstock going up-right (-y)
        S.seg([8.2, -2.5, 22.8 + bob], [8.2, -13.5, 26.5 + bob], 1.15, 1.0, woodDark);
        S.box(8.2, -14.8, 27.0 + bob, 0.9, 1.9, 1.5, woodDark);
      }, true);
    });
  
    // Left arm (+y) strumming across strings, Right arm (-y) fretting neck!
    S.grp(() => {
      S.seg([0, 7.8, 25.0 + bob], [7.2, 5.8, 20.5 + bob + strum], 2.5, 2.1, jacket);
      S.ball([8.8, 4.2, 20.2 + bob + strum], 2.0, skinM);
    }, true);
    S.grp(() => {
      S.seg([0, -7.8, 25.0 + bob], [6.8, -10.8, 25.2 + bob], 2.5, 2.1, jacket);
      S.ball([8.0, -10.6, 26.2 + bob], 2.0, skinM);
    }, true);
  
    // Head & cheerful smile
    S.grp(() => {
      S.ell(0.5, 0, 35.0 + bob, 7.4, 8.0, 7.2, skinM);
      S.ell(-2.2, 0, 35.8 + bob, 6.4, 8.4, 6.6, hairM);
      S.ell(1.2, 7.2, 34.4 + bob, 3.2, 2.0, 4.4, hairM);
      S.ell(1.2, -7.2, 34.4 + bob, 3.2, 2.0, 4.4, hairM);
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([7.9, 2.9, 34.2 + bob], eyeRows, ecM, 6);
    S.stamp([7.9, -2.9, 34.2 + bob], eyeRows, ecM, 6);
    S.stamp([8.0, 4.5, 32.0 + bob], ["CC"], ecM, 6);
    S.stamp([8.0, -4.5, 32.0 + bob], ["CC"], ecM, 6);
    S.stamp([8.1, 0, 31.6 + bob], ["K..K", ".KK."], ecM, 6);
  
    // Stylish dark fedora / trilby hat with teal ribbon tilted slightly back
    S.at(mul(Rx(0.06), Ry(-0.16 + groove * 0.03)), [0, 0, 41.2 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.cone(0, 0, 40.4 + bob, 41.9 + bob, 12.6, 12.0, fedora, null, 14);
        S.cyl(0, 0, 41.6 + bob, 43.4 + bob, 7.8, 7.5, bandT);
        S.cone(0, 0, 43.2 + bob, 48.2 + bob, 7.6, 5.8, fedora, null, 12);
      }, true);
    });
  
    // Floating musical notes rising from guitar!
    const n1u = (t % 24) / 24, n2u = ((t + 12) % 24) / 24;
    S.puff3([10.5, 13.5 + Math.sin(ph * 4) * 1.2, 27.0 + n1u * 12.0], 1, hx("#ffe46b"), hx("#6a3d10"));
    S.puff3([11.5, 15.0 + Math.sin(ph * 4) * 1.2, 31.0 + n1u * 12.0], 1, hx("#ffe46b"), hx("#6a3d10"));
    S.puff3([9.5, -13.5 + Math.cos(ph * 4) * 1.2, 33.0 + n2u * 11.0], 1, hx("#8be8ff"), hx("#20527c"));
    S.tw(t, 4, [11.0, 15.0, 38.0], hx("#fff3a0"), 24);
    S.tw(t, 16, [8.0, -15.5, 44.0], hx("#ffadc6"), 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_musician_guitar_iso;
},
function(){
const mon_pink_slime_iso = (() => {
  // 桃色スライム　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 60; K = 1.04;
  const slimeP = ramp("#ff88b8", 0.44, "#7a2356", "#ffd6e8", 0.28);
  const slimeHi = flat("#fff4fa");
  const petalW = ramp("#fdf8f4", 0.26, "#8d7ea4", "#ffffff", 0.36);
  const centerY = ramp("#ffd84d", 0.34, "#8a4d18", "#fffab0", 0.30);
  const leafG = ramp("#64be58", 0.44, "#1e4b2e", "#bfff9c", 0.26);
  const heartC = hx("#ff5d94");
  const heartEdge = hx("#6e183b");
  const ecSl = { K: hx("#251728"), W: WHITE, C: hx("#ff4f86") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    // Joyful squishy bounce cycle (2 hops per 48 frames)
    const hp = (t % 24) / 24;
    const air = Math.sin(hp * Math.PI);
    const hopZ = hp < 0.72 ? Math.sin((hp / 0.72) * Math.PI) * 7.2 : 0;
    const squash = hp >= 0.72 ? 1.0 + Math.sin(((hp - 0.72) / 0.28) * Math.PI) * 0.22 : (1.0 - air * 0.14);
    const stretch = 1.0 / squash;
    const blink = t === 18 || t === 19;
  
    // Plump glossy gumdrop/teardrop pastel pink slime body
    S.grp(() => {
      const rx = 16.5 * squash, ry = 16.5 * squash, rz = 12.2 * stretch;
      S.ell(0, 0, hopZ + rz * 0.72, rx, ry, rz, slimeP, (x, y, z) => {
        // Big curved glossy highlight on upper-left cheek/top
        if (z > hopZ + rz * 1.0 && x < 2.0 && y > 1.5 && Math.hypot(x + 3.0, y - 6.0) < 4.5) return slimeHi;
        if (z > hopZ + rz * 1.38 && Math.hypot(x - 1.0, y - 3.5) < 2.0) return slimeHi;
        return slimeP;
      });
      // Tapered soft rounded crown tip
      S.ell(0, 0, hopZ + rz * 1.48, 8.8 * squash, 8.8 * squash, 5.2 * stretch, slimeP);
      // Cute broad flat bottom bulge
      S.ell(0, 0, hopZ + 4.0 * stretch, 18.0 * squash, 18.0 * squash, 5.5 * stretch, slimeP);
    }, true);
  
    // Cute tiny white 5-petal daisy flower & green leaves resting on top!
    const topZ = hopZ + 12.2 * stretch * 1.85;
    S.grp(() => {
      S.ell(-2.0, 5.2, topZ - 1.0, 4.0, 2.1, 1.0, leafG);
      S.ell(2.8, -4.8, topZ - 1.0, 3.6, 2.0, 1.0, leafG);
      for (let i = 0; i < 5; i++) {
        const a = i * (Math.PI * 2) / 5 + Math.sin(ph * 2) * 0.1;
        S.ell(Math.cos(a) * 4.2, Math.sin(a) * 4.2, topZ + 1.2, 2.7, 2.7, 1.5, petalW);
      }
      S.ell(0, 0, topZ + 2.0, 2.4, 2.4, 1.6, centerY);
    }, true);
  
    // Adorable face on front (+x)
    const fx = 16.5 * squash * 0.96, fz = hopZ + 9.2 * stretch;
    const eyeRows = blink ? ["KKK"] : ["KWK", "KKK", "KKK"];
    S.stamp([fx, 5.4 * squash, fz], eyeRows, ecSl, 6);
    S.stamp([fx, -5.4 * squash, fz], eyeRows, ecSl, 6);
    S.stamp([fx + 0.4, 8.6 * squash, fz - 2.6], ["CCC"], ecSl, 6);
    S.stamp([fx + 0.4, -8.6 * squash, fz - 2.6], ["CCC"], ecSl, 6);
    S.stamp([fx + 0.8, 0, fz - 2.0], ["K.K.K", ".K.K."], ecSl, 6);
  
    // Cute floating pink heart sparkles bursting outward!
    const h1 = (t % 24) / 24, h2 = ((t + 12) % 24) / 24;
    S.puff3([10.0, 14.5, 21.0 + h1 * 8.5], 2, heartC, heartEdge);
    S.puff3([7.0, 13.5, 19.5 + h1 * 8.5], 1, hx("#ffadc8"), heartEdge);
    S.puff3([7.5, -14.5, 22.0 + h2 * 8.0], 1, heartC, heartEdge);
    S.tw(t, 4, [9.5, 17.0, 28.0], hx("#ffe4f0"), 24);
    S.tw(t, 16, [7.5, -16.5, 30.0], hx("#fff3a0"), 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_pink_slime_iso;
},
function(){
const mon_orc_club_iso = (() => {
  // オークの歩兵　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 64; K = 1.00;
  const orcGreen = ramp("#5da045", 0.48, "#1e3a1f", "#b6f07e", 0.24);
  const vest = ramp("#6d4428", 0.50, "#2b1614", "#ba8054", 0.22);
  const loin = ramp("#4a3022", 0.50, "#1c1012", "#8e6248", 0.20);
  const tuskW = ramp("#faf2dc", 0.30, "#7c6d62", "#ffffff", 0.34);
  const hairO = ramp("#28202b", 0.45, "#110c14", "#5c4e66", 0.20);
  const clubW = ramp("#8b5832", 0.48, "#331a14", "#d69a68", 0.22);
  const spikeI = ramp("#a5b2c6", 0.46, "#3b4260", "#f2f7ff", 0.34);
  const beltB = ramp("#c29340", 0.44, "#4d2c12", "#ffea98", 0.28);
  const ecO = { K: hx("#251728"), W: WHITE, R: hx("#ff4a4a") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    // Heavy breathing & club tapping on shoulder (4 taps per 48 frames)
    const tap = Math.sin(ph * 4);
    const bob = Math.sin(ph * 2) * 0.9;
  
    // Bare heavy green feet & leather wraps
    for (const s of [-1, 1]) {
      S.grp(() => {
        const y = s * 5.4;
        S.ell(1.8, y, 2.2, 4.4, 3.2, 2.2, orcGreen);
        S.cyl(0, y, 2.2, 11.5, 3.5, 3.4, orcGreen, (x, y2, z) => z < 5.6 ? loin : orcGreen);
      }, true);
    }
  
    // Broad muscular orc torso, leather vest & buckled belt
    S.grp(() => {
      S.cone(0, 0, 8.5 + bob, 14.5 + bob, 9.8, 9.2, loin, null, 14);
      S.cyl(0, 0, 13.5 + bob, 27.6 + bob, 9.2, 10.6, vest, (x, y, z) => {
        if (z > 14.2 + bob && z < 17.5 + bob) return loin;
        if (x > 5.0 && Math.abs(y) < 3.6 && z > 17.5 + bob) return orcGreen;
        return vest;
      });
      S.box(9.8, 0, 15.8 + bob, 1.3, 2.4, 1.9, beltB);
      // Chunky shoulders
      S.ell(0, 11.2, 25.8 + bob, 4.8, 4.2, 4.2, orcGreen);
      S.ell(0, -11.2, 25.8 + bob, 4.8, 4.2, 4.2, orcGreen);
    }, true);
  
    // Foreground-left arm (+y) fist ready
    S.grp(() => {
      S.seg([0, 11.6, 25.2 + bob], [6.5, 12.6, 17.5 + bob], 3.4, 3.0, orcGreen);
      S.ball([7.2, 12.2, 16.5 + bob], 2.9, orcGreen);
    }, true);
  
    // Right arm (-y) hefting thick studded wooden club tapping on shoulder!
    S.at(Rx(-0.14 + tap * 0.14), [0, -11.5, 25.8 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.seg([0, -11.5, 25.8 + bob], [6.0, -13.6, 29.5 + bob], 3.4, 3.0, orcGreen);
        S.ball([6.6, -13.8, 30.2 + bob], 2.9, orcGreen);
      }, true);
      S.at(mul(Rx(0.28), Ry(-0.18)), [6.6, -13.8, 30.2 + bob], [0, 0, 0], () => {
        S.grp(() => {
          S.cone(6.6, -13.8, 25.0 + bob, 50.5 + bob, 1.8, 4.6, clubW, (x, y, z) => z > 34 + bob && z < 36 + bob ? spikeI : clubW, 10);
          // Iron studs sticking out of club
          for (const [sx2, sy2, sz2] of [[10.8, -13.8, 44.0], [2.4, -13.8, 46.5], [6.6, -18.2, 42.5], [6.6, -9.4, 48.0]]) {
            S.ball([sx2, sy2, sz2 + bob], 1.5, spikeI);
          }
        }, true);
      });
    });
  
    // Fierce square orc head, pointed ears, black topknot & lower tusks!
    S.grp(() => {
      S.ell(0.6, 0, 35.8 + bob, 8.6, 9.2, 7.8, orcGreen);
      // Pointed orc ears
      S.chain([[0, 8.8, 36.2 + bob], [-1.0, 12.6, 38.6 + bob]], 2.2, 0.7, orcGreen);
      S.chain([[0, -8.8, 36.2 + bob], [-1.0, -12.6, 38.6 + bob]], 2.2, 0.7, orcGreen);
      // Heavy brow ridge & black topknot ponytail
      S.box(5.6, 0, 38.2 + bob, 3.2, 6.2, 1.3, orcGreen);
      S.cyl(-1.0, 0, 42.0 + bob, 44.6 + bob, 2.2, 1.8, beltB);
      S.chain([[-1.2, 0, 44.5 + bob], [-4.5, 0, 48.5 + bob], [-7.5, 0, 44.5 + bob]], 3.0, 1.4, hairO);
      // Protruding white lower tusks!
      S.cone(8.8, 3.4, 30.8 + bob, 34.4 + bob, 1.25, 0.35, tuskW, null, 6);
      S.cone(8.8, -3.4, 30.8 + bob, 34.4 + bob, 1.25, 0.35, tuskW, null, 6);
    }, true);
  
    // Fierce eyes & grim mouth
    S.stamp([8.8, 3.2, 36.2 + bob], ["KRK", "KKK"], ecO, 6);
    S.stamp([8.8, -3.2, 36.2 + bob], ["KRK", "KKK"], ecO, 6);
    S.stamp([8.9, 0, 32.0 + bob], ["KKKKKK"], ecO, 6);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_orc_club_iso;
},
function(){
const mon_zombie_walker_iso = (() => {
  // よぼよぼゾンビ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 64; K = 1.06;
  const zSkin = ramp("#8bb0a2", 0.48, "#2b3e42", "#d8f0e2", 0.24);
  const zCoat = ramp("#4a4c5e", 0.50, "#1d1d2e", "#878aa8", 0.20);
  const zTear = ramp("#66483e", 0.48, "#291818", "#ae8474", 0.20);
  const zPants = ramp("#3b4454", 0.50, "#171c2b", "#7585a0", 0.20);
  const zEye = flat("#f5ea76");
  const stitch = flat("#251728");
  const ecZ = { K: hx("#251728"), Y: hx("#f7ec76"), W: WHITE };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    // Awkward limping wobble walk cycle
    const step = Math.sin(ph * 2);
    const limp = Math.abs(step) * 1.4;
    const lean = Math.sin(ph * 2) * 0.14;
  
    S.at(Rx(lean), [0, 0, 0], [0, 0, 0], () => {
      // Shuffling asymmetrical legs
      for (const s of [-1, 1]) {
        const f = s * step * 2.2;
        S.grp(() => {
          S.ell(1.4 + f, s * 4.0, 2.0, 3.6, 2.4, 1.8, zTear);
          S.cyl(f * 0.6, s * 4.0, 2.2, 13.8, 2.7, 2.8, zPants, (x, y, z) => z < 5.0 ? zSkin : zPants);
        }, true);
      }
  
      // Tattered slouching jacket with ripped hem
      S.grp(() => {
        S.cone(0, 0, 11.2 + limp, 27.6 + limp, 8.2, 7.2, zCoat, (x, y, z) => {
          if (z < 13.2 + limp && (Math.round(x * 2 + y * 2) % 3 === 0)) return zTear;
          if (x > 4.6 && Math.abs(y) < 1.6 && z > 17 + limp) return zTear;
          return zCoat;
        }, 14);
      }, true);
  
      // Both zombie arms stretched far forward (+x) swaying unevenly!
      const aL = Math.sin(ph * 2) * 0.14;
      const aR = Math.cos(ph * 2) * 0.14;
      S.at(Ry(aL), [0, 7.8, 25.0 + limp], [0, 0, 0], () => {
        S.grp(() => {
          S.seg([0, 7.8, 25.0 + limp], [11.5, 7.0, 23.0 + limp], 2.5, 2.2, zCoat, (x) => x > 8.0 ? zSkin : zCoat);
          S.ball([12.8, 6.8, 22.8 + limp], 2.2, zSkin);
        }, true);
      });
      S.at(Ry(aR), [0, -7.8, 25.0 + limp], [0, 0, 0], () => {
        S.grp(() => {
          S.seg([0, -7.8, 25.0 + limp], [11.2, -6.8, 25.8 + limp], 2.5, 2.2, zCoat, (x) => x > 7.6 ? zSkin : zCoat);
          S.ball([12.5, -6.6, 25.8 + limp], 2.2, zSkin);
        }, true);
      });
  
      // Big tilted pale undead head with stitched brow & sunken glowing eyes!
      S.at(Ry(0.16), [0.8, 0, 31.0 + limp], [0, 0, 0], () => {
        S.grp(() => {
          S.ell(1.4, 0, 35.8 + limp, 8.2, 8.6, 8.0, zSkin, (x, y, z) => {
            if (z > 40.5 + limp && x < 2.0) return zTear;
            if (x > 5.0 && y > 1.5 && z > 38.8 + limp && z < 40.2 + limp && Math.abs(x - 6.4) < 2.4) return stitch;
            return zSkin;
          });
          // Patch of ragged hair tufts
          S.ell(-2.4, 2.5, 42.2 + limp, 3.8, 3.6, 2.2, zTear);
        }, true);
        S.stamp([9.1, 3.2, 35.6 + limp], [".KKK.", "KYWKK", ".KKK."], ecZ, 6);
        S.stamp([9.1, -3.2, 35.6 + limp], [".KKK.", "KKYKK", ".KKK."], ecZ, 6);
        S.stamp([9.2, 0, 32.0 + limp], ["K.K.K", ".KKK."], ecZ, 6);
      });
    });
  
    // Tiny eerie floating soul dust sparks
    S.tw(t, 10, [13.5, 10.5, 36.0], hx("#9cf0c8"), 48);
    S.tw(t, 34, [-8.0, -10.0, 40.0], hx("#c8f590"), 48);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_zombie_walker_iso;
},
function(){
const mon_mimic_chest_iso = (() => {
  // 牙の宝箱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 60; K = 1.06;
  const chestWood = ramp("#9a522c", 0.48, "#381814", "#df9a64", 0.24);
  const chestTrim = ramp("#dfb03e", 0.44, "#5c3210", "#fff4a8", 0.30);
  const mouthDark = flat("#3e1022");
  const fangW = ramp("#fdfbf4", 0.24, "#8a7e92", "#ffffff", 0.38);
  const tongueR = ramp("#e83850", 0.42, "#591026", "#ff9da8", 0.28);
  const ironLock = ramp("#5b627a", 0.46, "#242638", "#b5c2df", 0.30);
  const eyeM = flat("#ffdf40");
  const ecMm = { K: hx("#251728"), Y: hx("#ffdf40"), W: WHITE };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    // Chomp open-and-shut animation (2 chomps per 48 frames)
    const open = 0.28 + 0.44 * (0.5 + 0.5 * Math.sin(ph * 2));
    const tongWig = Math.sin(ph * 4) * 2.4;
  
    // Lower wooden chest box with narrow brass straps & warm cedar planks
    S.grp(() => {
      S.box(0, 0, 8.5, 11.5, 15.0, 8.5, chestWood, (x, y, z) => {
        if (z > 14.8 && Math.abs(x) < 9.5 && Math.abs(y) < 13.0) return mouthDark;
        if (Math.abs(y) > 13.4 || z < 2.0) return chestTrim;
        if (z > 15.4) return chestTrim;
        if ((Math.abs(Math.round(z) - 6.0) < 0.4 || Math.abs(Math.round(z) - 10.5) < 0.4) && Math.abs(x) > 10.5) return chestTrim;
        return chestWood;
      });
      // Dark inner maw cavity
      S.box(0, 0, 15.6, 9.5, 12.8, 2.0, mouthDark);
      // Front iron lock plate
      S.box(12.2, 0, 11.0, 1.0, 2.8, 3.0, ironLock, (x, y, z) => Math.abs(y) < 0.7 && Math.abs(z - 11.2) < 1.0 ? mouthDark : ironLock);
    }, true);
  
    // Lower jaw row of sharp white conical fangs!
    S.grp(() => {
      for (const fy of [-9.5, -5.0, 0, 5.0, 9.5]) {
        S.cone(9.6, fy, 16.5, 22.8, 1.85, 0.3, fangW, null, 6);
      }
      for (const fx of [4.2, -1.5, -7.2]) {
        S.cone(fx, 13.0, 16.5, 22.2, 1.75, 0.3, fangW, null, 6);
        S.cone(fx, -13.0, 16.5, 22.2, 1.75, 0.3, fangW, null, 6);
      }
    }, true);
  
    // Long wriggling crimson tongue flopping out front-right (+x)!!
    S.grp(() => {
      S.chain([
        [2.0, 0, 17.5],
        [9.5, tongWig * 0.4, 18.8],
        [16.2, tongWig * 0.8, 15.2],
        [19.2, tongWig, 9.2],
        [18.2, tongWig * 0.9, 5.5]
      ], 3.8, 2.2, tongueR);
    }, true);
  
    // Hinged curved chest lid chomping open around back hinge (-x, z=17)!
    S.at(Ry(-open), [-11.5, 0, 17.0], [0, 0, 0], () => {
      S.grp(() => {
        S.box(0, 0, 19.6, 11.5, 15.0, 3.0, chestWood, (x, y, z) => {
          if (z < 17.5 && Math.abs(x) < 9.5 && Math.abs(y) < 13.0) return mouthDark;
          if (Math.abs(y) > 13.4) return chestTrim;
          return chestWood;
        });
        // Rounded barrel lid crown
        S.ypr(-15.0, 15.0, [
          [-11.5, 22.0], [-9.2, 27.6], [-4.0, 30.2], [4.0, 30.2], [9.2, 27.6], [11.5, 22.0]
        ], chestWood, (x, y) => (Math.abs(y) > 13.4 || Math.abs(y) < 1.0) ? chestTrim : chestWood);
        // Creepy glowing golden eyes peeking under the lid!
        S.ell(8.2, 5.2, 24.5, 2.6, 2.3, 1.8, eyeM);
        S.ell(8.2, -5.2, 24.5, 2.6, 2.3, 1.8, eyeM);
        // Upper fangs hanging down from inside lid rim!
        for (const fy of [-8.8, -4.0, 0.8, 5.6, 10.0]) {
          S.cone(9.4, fy, 11.5, 17.8, 0.3, 1.85, fangW, null, 6);
        }
      }, true);
      S.stamp([10.4, 5.2, 24.5], ["K", "K"], ecMm, 6);
      S.stamp([10.4, -5.2, 24.5], ["K", "K"], ecMm, 6);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_mimic_chest_iso;
},
function(){
const mon_flame_golem_iso = (() => {
  // 炎のゴーレム　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 62; K = 0.92;
  const basalt = ramp("#3b3440", 0.50, "#171222", "#746982", 0.24);
  const ash = ramp("#554c5e", 0.48, "#221c2c", "#988ca8", 0.22);
  const lava = flat("#ff6224");
  const magma = flat("#ffbe34");
  const coreHot = flat("#fff7b2");
  const sparkC = hx("#ff8e2b");
  const sparkH = hx("#fff285");
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const heave = Math.sin(ph * 2) * 1.4;
    const punch = Math.sin(ph * 2) * 3.8;
    const pulse = Math.sin(ph * 4) > 0.3;
  
    // Heavy obsidian pillar legs
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.box(0, s * 6.2, 6.2, 4.8, 4.2, 6.2, basalt, (x, y, z) => (z > 4.2 && z < 5.6 && x > 3.0) ? lava : basalt);
        S.box(1.5, s * 6.2, 1.6, 5.4, 4.6, 1.6, ash);
      }, true);
    }
  
    // Cracked massive obsidian torso with glowing magma seams & diamond core!
    S.grp(() => {
      S.box(0, 0, 21.5 + heave * 0.5, 9.2, 11.4, 10.2, basalt, (x, y, z) => {
        const cz = z - (21.5 + heave * 0.5);
        // Glowing diamond core on chest (+x)
        if (x > 8.2 && Math.abs(y) + Math.abs(cz) < 3.0) return pulse ? coreHot : magma;
        if (x > 8.2 && Math.abs(y) + Math.abs(cz) < 4.6) return lava;
        // Jagged magma fissure cracks
        if (Math.abs(y + cz * 0.7) < 0.75 && cz < 4.0) return lava;
        if (Math.abs(y - cz * 0.9 - 3.5) < 0.65 && cz > -2.0) return magma;
        return basalt;
      });
      // Waist basalt band
      S.box(0, 0, 12.6, 6.8, 7.6, 2.2, basalt, (x, y, z) => z > 13.6 ? lava : basalt);
    }, true);
  
    // Floating volcanic boulder shoulders with glowing ember gaps!
    for (const s of [-1, 1]) {
      const sy = s * 14.5;
      S.grp(() => {
        S.box(0, sy, 29.0 + heave, 5.6, 5.0, 4.8, ash, (x, y, z) => z < 26.2 + heave ? lava : ash);
        S.ball([0, s * 11.6, 27.6 + heave], 2.2, magma);
      }, true);
    }
  
    // Colossal stone gauntlets pumping heavily up & down
    for (const s of [-1, 1]) {
      const dz = s > 0 ? punch : -punch;
      S.grp(() => {
        S.box(3.5, s * 15.2, 20.5 + dz, 4.0, 3.8, 4.8, basalt, (x, y, z) => z < 17.5 + dz ? lava : basalt);
        S.box(5.5, s * 15.8, 12.8 + dz, 5.2, 4.8, 5.2, ash, (x, y, z) => {
          if (x > 9.4 && Math.abs(y - s * 15.8) < 1.2 && Math.abs(z - (12.8 + dz)) < 3.0) return lava;
          if (z < 9.5 + dz) return magma;
          return ash;
        });
      }, true);
    }
  
    // Jagged lava crown head with blazing amber slit eyes
    S.grp(() => {
      S.box(1.5, 0, 35.8 + heave * 0.6, 6.4, 6.8, 5.8, basalt, (x, y, z) => {
        if (z > 40.4 + heave * 0.6) return lava;
        if (x > 7.2 && Math.abs(z - (36.2 + heave * 0.6)) < 1.2 && Math.abs(y) > 1.2 && Math.abs(y) < 4.5) return pulse ? coreHot : magma;
        return basalt;
      });
      // Crown flame horns
      S.cone(0, 3.5, 40.2 + heave * 0.6, 46.8 + heave * 0.6, 2.6, 0.5, lava, null, 6);
      S.cone(0, -3.5, 40.2 + heave * 0.6, 46.8 + heave * 0.6, 2.6, 0.5, magma, null, 6);
      S.cone(-1.0, 0, 40.6 + heave * 0.6, 48.2 + heave * 0.6, 2.8, 0.5, pulse ? coreHot : magma, null, 6);
    }, true);
  
    // Rising glowing ember sparks bursting from shoulders & head
    for (let i = 0; i < 6; i++) {
      const u = ((t / 24) + i / 6) % 1;
      const side = i % 2 ? 1 : -1;
      const ex = Math.sin(u * 5 + i) * 3.0;
      const ey = side * (9.5 + (i % 3) * 3.0) + Math.cos(u * 6 + i) * 1.8;
      const ez = 32.0 + u * 16.5;
      S.puff3([ex, ey, ez], u < 0.5 ? 1 : 0, u < 0.4 ? sparkH : sparkC, hx("#6e1a18"));
    }
    S.tw(t, 4, [10.0, 2.0, 22.5 + heave * 0.5], sparkH, 24);
    S.tw(t, 16, [2.0, -14.0, 38.0 + heave], sparkC, 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_flame_golem_iso;
},
function(){
const mon_forest_sprite_iso = (() => {
  // 森の妖精　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 66; K = 1.15;
  const dressG = ramp("#5fc25a", 0.44, "#1e4b30", "#caff9c", 0.28);
  const dressDk = ramp("#3c9442", 0.48, "#163826", "#9be678", 0.24);
  const wingM = ramp("#b4f4a6", 0.28, "#3e8064", "#f8fff0", 0.38);
  const hairF = ramp("#f4ca5c", 0.38, "#7e4d20", "#fff7b8", 0.30);
  const skinFr = skinRamp("#fbd0b8");
  const blossom = ramp("#ff8eb4", 0.34, "#8a2c58", "#ffe4ee", 0.30);
  const wandW = ramp("#8f623a", 0.48, "#3a2216", "#d6a674", 0.22);
  const wandTip = flat("#fff89a");
  const ecFr = { K: hx("#251728"), W: WHITE, C: hx("#ff88aa") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hov = 6.0 + Math.sin(ph * 2) * 3.0;
    const flap = Math.sin(ph * 8) * 0.42;
    const blink = t === 16 || t === 17;
  
    // 4 delicate translucent-styled leaf-veined fairy wings flapping briskly (CCW winding)!
    for (const s of [-1, 1]) {
      S.at(Rz(s * (0.28 + flap)), [-4.5, s * 3.2, hov + 24.5], [0, 0, 0], () => {
        S.grp(() => {
          // Upper big wing (strictly CCW)
          S.ypr(-1.0 + s * 3.2, 1.0 + s * 3.2, [
            [-4.5, hov + 24.5], [-6.0, hov + 31.0], [-12.0, hov + 39.2], [-21.5, hov + 37.8], [-16.0, hov + 31.5]
          ], wingM, (x) => (Math.abs(x + 13) < 0.8 ? dressG : wingM));
          // Lower small wing (strictly CCW)
          S.ypr(-0.8 + s * 3.2, 0.8 + s * 3.2, [
            [-4.5, hov + 22.8], [-12.5, hov + 25.0], [-18.2, hov + 19.5], [-15.5, hov + 16.5]
          ], wingM);
        }, true);
      });
    }
  
    // Graceful bare floating legs
    for (const s of [-1, 1]) {
      S.grp(() => {
        const k = Math.sin(ph * 2 + (s > 0 ? 0.5 : 2.2)) * 2.0;
        S.seg([0.5, s * 2.8, hov + 11.5], [2.4 + k * 0.5, s * 3.4, hov + 2.8], 2.0, 1.3, skinFr);
      }, true);
    }
  
    // Layered leafy emerald petal dress!
    S.grp(() => {
      S.cone(0, 0, hov + 8.5, hov + 20.5, 9.8, 5.2, dressG, (x, y, z) => {
        const ang = Math.atan2(y, x);
        return Math.sin(ang * 5) > 0.25 && z < hov + 14.5 ? dressDk : dressG;
      }, 10);
      S.cyl(0, 0, hov + 19.5, hov + 26.8, 5.2, 5.4, dressG, (x, y, z) => z > hov + 24.5 ? dressDk : dressG);
    }, true);
  
    // Arms (left outstretched gently, right holding glowing fairy wand)
    S.grp(() => {
      S.seg([0, 6.2, hov + 24.2], [6.5, 9.8, hov + 21.8], 2.0, 1.7, skinFr);
      S.ball([7.4, 10.6, hov + 21.6], 1.7, skinFr);
    }, true);
    S.grp(() => {
      S.seg([0, -6.2, hov + 24.2], [7.2, -9.8, hov + 26.8], 2.0, 1.7, skinFr);
      S.ball([8.0, -10.5, hov + 27.4], 1.7, skinFr);
      S.seg([8.0, -10.5, hov + 27.4], [12.5, -14.8, hov + 34.8], 0.85, 0.7, wandW);
      S.ell(13.0, -15.4, hov + 35.6, 2.0, 2.0, 2.0, wandTip);
    }, true);
  
    // Head, golden flowing hair & pink blossom crown headband
    S.grp(() => {
      S.ell(0.5, 0, hov + 33.4, 7.0, 7.6, 6.8, skinFr);
      S.ell(-2.4, 0, hov + 34.0, 6.4, 8.2, 7.2, hairF);
      S.ell(1.4, 6.8, hov + 31.8, 3.0, 2.2, 4.8, hairF);
      S.ell(1.4, -6.8, hov + 31.8, 3.0, 2.2, 4.8, hairF);
      S.ell(4.0, 0, hov + 38.4, 3.8, 6.2, 2.2, hairF);
      // Leafy green cap / pink flower crown
      S.ell(1.5, 4.2, hov + 40.2, 2.8, 2.8, 1.8, blossom);
      S.ell(1.5, -2.5, hov + 41.0, 2.4, 2.4, 1.6, dressG);
      S.ell(-1.0, -4.5, hov + 40.0, 2.6, 2.6, 1.6, blossom);
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([7.5, 2.6, hov + 32.8], eyeRows, ecFr, 6);
    S.stamp([7.5, -2.6, hov + 32.8], eyeRows, ecFr, 6);
    S.stamp([7.6, 4.2, hov + 30.8], ["CC"], ecFr, 6);
    S.stamp([7.6, -4.2, hov + 30.8], ["CC"], ecFr, 6);
    S.stamp([7.8, 0, hov + 30.4], ["K.K", ".K."], ecFr, 6);
  
    // Shimmering fairy pollen particles drifting down!
    for (let i = 0; i < 6; i++) {
      const u = ((t / 48) + i / 6) % 1;
      const fx = 10.0 - u * 8.0 + Math.sin(u * 10 + i) * 3.5;
      const fy = -14.0 + i * 5.0 + Math.cos(u * 8 + i) * 2.5;
      const fz = hov + 35.0 - u * 26.0;
      S.dot([fx, fy, fz], i % 2 ? hx("#fff79c") : hx("#b8ffba"));
    }
    S.tw(t, 0, [13.5, -16.0, hov + 38.0], hx("#fff7a8"), 24);
    S.tw(t, 12, [6.0, 14.5, hov + 28.0], hx("#c8ffb8"), 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_forest_sprite_iso;
},
function(){
const mon_baby_dragon_green_iso = (() => {
  // 緑の子竜　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 41; OY = 57; K = 0.94;
  const drGreen = ramp("#3cb363", 0.48, "#163b2d", "#a6f59e", 0.28);
  const drDark = ramp("#28824c", 0.50, "#122b24", "#70cc84", 0.22);
  const bellyY = ramp("#f5d764", 0.34, "#7d541e", "#fffab0", 0.28);
  const wingMem = ramp("#8be072", 0.38, "#295933", "#e2ffb8", 0.30);
  const hornIv = ramp("#f2ebd2", 0.32, "#756556", "#ffffff", 0.34);
  const windC = hx("#bdf5ff");
  const windE = hx("#40a8cf");
  const ecDr = { K: hx("#251728"), W: WHITE, R: hx("#ff785a") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const flap = Math.sin(ph * 4) * 0.36;
    const blink = t === 26 || t === 27;
  
    // Sweeping curly emerald tail behind (-x, +y)
    S.grp(() => {
      const sw = Math.sin(ph * 2) * 2.5;
      S.chain([
        [-5.5, 1.0, 8.5 + bob],
        [-12.5, 4.5 + sw * 0.3, 7.5 + bob],
        [-18.0, 9.0 + sw * 0.6, 10.5 + bob],
        [-19.5, 12.0 + sw, 17.0 + bob],
        [-16.8, 12.8 + sw, 22.0 + bob]
      ], 4.8, 1.5, drGreen);
      // Tail arrow tip
      S.cone(-16.2, 12.8 + sw, 20.5 + bob, 26.2 + bob, 3.0, 0.5, wingMem, null, 6);
    }, true);
  
    // Cute chunky dragon hind legs & claws
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.ell(-2.0, s * 6.8, 6.2 + bob * 0.4, 5.2, 3.8, 4.8, drDark);
        S.ell(2.6, s * 6.8, 2.2, 4.6, 3.2, 2.2, drGreen);
        S.ball([6.6, s * 5.8, 1.6], 1.1, hornIv);
        S.ball([6.6, s * 7.8, 1.6], 1.1, hornIv);
      }, true);
    }
  
    // Plump dragon torso with cream-yellow ribbed belly plates!
    S.grp(() => {
      S.ell(-1.0, 0, 14.2 + bob, 8.8, 8.4, 9.6, drGreen, (x, y, z) => {
        if (x > 2.2 && Math.abs(y) < 5.4 && z < 21.0 + bob) {
          return Math.floor(z * 0.7) % 3 === 0 ? drDark : bellyY;
        }
        return drGreen;
      });
      // Tiny front dragon paws
      S.seg([4.2, 6.6, 15.6 + bob], [8.6, 5.8, 11.4 + bob], 2.5, 2.0, drGreen);
      S.seg([4.2, -6.6, 15.6 + bob], [8.6, -5.8, 11.4 + bob], 2.5, 2.0, drGreen);
    }, true);
  
    // Outstretched flapping emerald & chartreuse bat wings!
    for (const s of [-1, 1]) {
      S.at(Rz(s * (0.18 + flap)), [-3.5, s * 5.6, 19.5 + bob], [0, 0, 0], () => {
        S.grp(() => {
          const wy = s * 6.2;
          S.ypr(wy - 0.9, wy + 0.9, [
            [-3.5, 19.5 + bob], [-11.5, 32.5 + bob], [-20.5, 34.5 + bob], [-18.5, 23.0 + bob], [-10.0, 16.5 + bob]
          ], wingMem);
          // Darker wing bone struts
          S.chain([[-3.5, wy, 19.5 + bob], [-11.5, wy, 32.5 + bob], [-20.5, wy, 34.5 + bob]], 1.4, 0.9, drDark);
          S.seg([-11.5, wy, 32.5 + bob], [-18.5, wy, 23.0 + bob], 1.1, 0.8, drDark);
        }, true);
      });
    }
  
    // Proud dragon head, snout, ivory horns & dorsal spines!
    S.grp(() => {
      S.ell(2.6, 0, 27.6 + bob, 8.6, 8.0, 7.6, drGreen);
      // Chunky dragon snout facing +x
      S.ell(9.2, 0, 25.8 + bob, 5.6, 5.0, 4.2, drGreen);
      // Pale ivory curved horns
      for (const s of [-1, 1]) {
        S.chain([
          [-1.0, s * 4.6, 33.4 + bob],
          [-4.2, s * 6.4, 38.6 + bob],
          [-6.5, s * 7.2, 42.4 + bob]
        ], 2.2, 0.65, hornIv);
      }
      // Small dorsal spikes down back of neck
      for (const [sx2, sz2] of [[-5.0, 31.2], [-6.8, 25.8], [-7.5, 20.0]]) {
        S.cone(sx2, 0, sz2 - 1.5 + bob, sz2 + 3.2 + bob, 2.0, 0.45, bellyY, null, 6);
      }
    }, true);
  
    // Bright expressive dragon eyes & nostril dot
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([9.2, 5.2, 28.6 + bob], eyeRows, ecDr, 6);
    S.stamp([9.2, -5.2, 28.6 + bob], eyeRows, ecDr, 6);
    S.stamp([13.6, 1.8, 27.4 + bob], ["K"], ecDr, 6);
    S.stamp([13.6, -1.8, 27.4 + bob], ["K"], ecDr, 6);
  
    // Puffing an expanding translucent-feeling ring of wind from snout!
    const wu = ((t + 10) % 24) / 24;
    const rx = 15.8 + wu * 9.5;
    const rz = 25.6 + bob + Math.sin(wu * Math.PI) * 1.4;
    const ringR = 1.8 + wu * 4.2;
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI * 2) / 8 + wu * 1.5;
      S.puff3([rx, Math.cos(a) * ringR, rz + Math.sin(a) * ringR], wu < 0.6 ? 1 : 0, windC, windE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_baby_dragon_green_iso;
},
function(){
const mon_eye_bat_iso = (() => {
  // 一つ目コウモリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;
  
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi, lt) {
    const b = rgb(h), d = dk === undefined ? 0.46 : dk;
    const D = sh ? rgb(sh) : [52, 24, 62], L = hi ? rgb(hi) : [255, 248, 224];
    const l = lt === undefined ? 0.24 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, l), mix(b, L, Math.min(0.92, l * 2.1))].map(pack);
  }
  function skinRamp(h) { return ramp(h, 0.34, "#a64c56", "#fff4ea", 0.22); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    }
    return o;
  }
  function mv(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }
  
  let prims = [], sparks = [], stamps = [], puffs = [], curM = null, curT = null, stack = [];
  let nid = 0, gid = 0, strong = false, prio = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.pb = prio;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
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
    push(M, pivot, move) {
      stack.push([curM, curT]);
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const pm = mv(M, p);
      const lt = [p[0] - pm[0] + v[0], p[1] - pm[1] + v[1], p[2] - pm[2] + v[2]];
      if (curM) {
        const ct = mv(curM, lt);
        curT = [curT[0] + ct[0], curT[1] + ct[1], curT[2] + ct[2]];
        curM = mul(curM, M);
      } else {
        curM = M; curT = lt;
      }
    },
    pop() { const s = stack.pop(); curM = s[0]; curT = s[1]; },
    at(M, pivot, move, fn) { S.push(M, pivot, move); fn(); S.pop(); },
    move(v, fn) { S.push([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v); fn(); S.pop(); },
    grp(fn, line) { const g = gid, s = strong; gid = ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    sub(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = !!line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    soft(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    oval(cx, cy, z0, z1, rx, ry, mat, pat, segs) {
      const n = segs || 16, pts = [];
      for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cone(cx, cy, z0, z1, r0, r1, mat, pat, segs) {
      const n = Math.min(segs || 12, 16), h = z1 - z0, dr = r0 - r1, l = Math.hypot(h, dr) || 1;
      const nr = h / l, nz = dr / l, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * nr, ny = sa * nr, d = nr * r0 + nz * z0 + nx * cx + ny * cy;
        pl.push(nx, ny, nz, d);
      }
      const mr = Math.max(r0, r1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      const kk = (r1 - r0) / h;
      if (Math.abs(kk) > 0.85) { S.cone(cx, cy, lo, hi, Math.max(0.15, r0), Math.max(0.15, r1), mat, pat, 12); return; }
      add(1, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, kk], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const lo = Math.min(z0, z1), hi = Math.max(z0, z1), h = Math.max(0.01, hi - lo);
      add(3, { c: [cx, cy, (lo + hi) / 2], q: [cx, cy, lo, hi, r0, (r1 - r0) / h, w, zf], r: Math.hypot(Math.max(r0, r1), h / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.05, Math.min(r0, r1) * 0.88), n = Math.max(1, Math.ceil(tot / st));
      S.sub(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    seg(a, b, r0, r1, mat, pat) { S.chain([a, b], r0, r1, mat, pat); },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]);
      stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]);
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#ffe66d"), 0]); },
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c, period) {
      const P = period || N, t = (f - at + P * 4) % P;
      if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c);
    },
    puff(x, y, r, c, ec) { puffs.push([Math.round(x), Math.round(y), Math.round(r), c || hx("#f4f8ff"), ec || hx("#8da4cc")]); },
    puff3(p, r, c, ec) { const s = scr(p[0], p[1], p[2]); S.puff(s[0], s[1], r, c, ec); },
    scr
  };
  
  let LX = -0.18, LY = 0.56, LZ = 0.80, LL = 1;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
  
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; puffs = []; curM = null; curT = null; stack = []; nid = 0; gid = 0; strong = false; prio = 0;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, , ec] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= r) {
          const x = mx + i, y = my + j;
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = x + d[0], ey = y + d[1];
            if (ex >= 1 && ey >= 1 && ex < size - 1 && ey < size - 1 && !buf[ey * size + ex]) put(ex, ey, ec);
          }
        }
      }
    }
    for (const m of puffs) {
      const [mx, my, r, mc] = m;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) put(mx + i, my + j, mc);
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 54; K = 0.88;
  const batVio = ramp("#6e44a8", 0.48, "#241242", "#c8a2ff", 0.28);
  const batDark = ramp("#4a297a", 0.50, "#1a0c30", "#956bd4", 0.22);
  const batMem = ramp("#9562cf", 0.40, "#351a63", "#e6ccff", 0.28);
  const irisY = ramp("#ffd83d", 0.28, "#8c4a14", "#fffcb8", 0.34);
  const pupilK = flat("#21122a");
  const fangB = flat("#ffffff");
  const earIn = ramp("#c270b2", 0.42, "#542254", "#ffc2e8", 0.26);
  const ecBa = { K: hx("#21122a"), W: WHITE };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hov = Math.sin(ph * 2) * 3.2;
    // Brisk cute bat-wing flapping (4 beats per 48 frames)
    const flap = Math.sin(ph * 4) * 0.48;
    // Mischievous shifting pupil (`きょろり`)!
    const lookY = Math.round(Math.sin(ph) * 2.2);
    const lookZ = Math.round(Math.cos(ph * 2) * 1.2);
  
    // Articulated flapping violet bat wings (strictly CCW convex panels for both sides!)
    const ccw = (pts) => {
      let a = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        a += p[0] * q[1] - q[0] * p[1];
      }
      return a < 0 ? pts.slice().reverse() : pts;
    };
    for (const s of [-1, 1]) {
      S.at(mul(Rz(s * 0.25), Rx(s * (0.10 - flap))), [0, s * 8.5, 16.0 + hov], [0, 0, 0], () => {
        S.grp(() => {
          const y0 = s * 8.0, y1 = s * 20.5, y2 = s * 28.5;
          // Inner wing membrane quad (convex & CCW)
          S.xpr(-1.1, 1.1, ccw([
            [y0, 18.0 + hov],
            [y1, 26.8 + hov],
            [s * 17.5, 12.6 + hov],
            [y0, 10.6 + hov]
          ]), batMem);
          // Outer wing membrane triangle (convex & CCW)
          S.xpr(-1.1, 1.1, ccw([
            [y1, 26.8 + hov],
            [y2, 19.5 + hov],
            [s * 22.8, 10.5 + hov],
            [s * 17.5, 12.6 + hov]
          ]), batMem, (x, y) => (Math.abs(y) > 25 ? batDark : batMem));
          // Thick bat-wing upper arm bone & finger rib
          S.chain([
            [0, y0, 17.5 + hov],
            [0, y1, 26.8 + hov],
            [0, y2, 19.5 + hov]
          ], 1.65, 0.95, batDark);
          S.seg([0, y1, 26.8 + hov], [0, s * 17.5, 12.6 + hov], 1.0, 0.7, batDark);
        }, true);
      });
    }
  
    // Plump round fuzzy violet body
    S.grp(() => {
      S.ell(0, 0, 15.0 + hov, 9.6, 10.6, 10.2, batVio);
      // Pointed bat ears with pink inner triangles
      for (const s of [-1, 1]) {
        S.cone(-1.0, s * 6.5, 22.2 + hov, 31.0 + hov, 3.6, 0.7, batDark, (x, y, z) => (x > 0.2 && z < 28.0 + hov && Math.abs(y - s * 6.5) < 1.8) ? earIn : batDark, 6);
      }
      // Tiny stubby bat feet & cute white fangs below eye
      S.ball([-1.0, 3.6, 5.2 + hov], 1.8, batDark);
      S.ball([-1.0, -3.6, 5.2 + hov], 1.8, batDark);
      S.cone(8.4, 2.6, 4.8 + hov, 8.4 + hov, 1.15, 0.25, fangB, null, 6);
      S.cone(8.4, -2.6, 4.8 + hov, 8.4 + hov, 1.15, 0.25, fangB, null, 6);
    }, true);
  
    // Huge dominant glossy golden-yellow single eyeball!
    S.grp(() => {
      S.ell(7.8, 0, 15.4 + hov, 3.6, 7.6, 7.6, irisY);
      S.ell(9.2, 0, 15.4 + hov, 2.2, 6.2, 6.2, irisY);
    }, true);
  
    // Shifting dark pupil & crisp double specular highlight!
    S.stamp([11.2, lookY, 15.4 + hov + lookZ], [
      ".KKK.",
      "KWKKK",
      "KKKKK",
      "KKKKK",
      ".KKK."
    ], ecBa, 8);
  
    // Tiny playful star sparkles while hovering
    S.tw(t, 4, [6.0, 24.5, 28.0 + hov], hx("#e8b8ff"), 24);
    S.tw(t, 16, [6.0, -24.5, 28.0 + hov], hx("#fff3a0"), 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_eye_bat_iso;
}
]);
