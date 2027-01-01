window.pixelBatch("9441-iso",[
function(){
const char_red_mage_iso = (() => {
  // 赤魔道士　12fps・48コマ（アイソメトリック立体）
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
  const crimson = ramp("#cf2935", 0.50, "#431026", "#ff9b8e", 0.25);
  const cape = ramp("#a41a2b", 0.52, "#320b1e", "#ef626c", 0.22);
  const gold = ramp("#ebb942", 0.44, "#592f10", "#fff4b0", 0.30);
  const dark = ramp("#2e2030", 0.45, "#170e1b", "#6e5370", 0.20);
  const leather = ramp("#6b3c2c", 0.48, "#291418", "#bc7f60", 0.22);
  const boot = ramp("#4e2824", 0.50, "#210e16", "#9a5d51", 0.20);
  const hair = ramp("#5b3022", 0.48, "#261015", "#ad6a48", 0.20);
  const skin = skinRamp("#f5c2a4");
  const steel = ramp("#c6d6ea", 0.48, "#41496e", "#ffffff", 0.35);
  const bladeHi = flat("#ffffff");
  const paper = ramp("#fbf1da", 0.26, "#8d6d66", "#ffffff", 0.30);
  const rune = flat("#d9323f");
  const feather = ramp("#faf6ef", 0.28, "#7e789c", "#ffffff", 0.35);
  const eyeC = { K: hx("#251728"), W: WHITE, C: hx("#df5b65") };
  const eyeRow = ["K", "K", "W"];
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    const wind = Math.sin(ph * 2);
    const blink = t === 22 || t === 23;
    const glintZ = 34 + ((t * 1.3) % 24);
  
    // Flowing back cape
    S.grp(() => {
      const sw = wind * 2.2;
      S.vpr(7 + bob, 26 + bob, [
        [-5, 7], [-10 - sw * 0.5, 9], [-12 - sw, 0], [-11 - sw * 0.5, -9], [-5, -7]
      ], cape, (x, y, z) => (z < 10 + bob ? gold : cape));
    }, true);
  
    // Legs & thigh boots
    for (const side of [-1, 1]) {
      S.grp(() => {
        const y = side * 4.2, x = side > 0 ? 1.5 : -0.8;
        S.cyl(x, y, 0, 10, 3.0, 2.7, boot, (px, py, pz) => pz > 8.6 ? leather : boot);
        S.ell(x + 1.8, y, 1.9, 3.8, 2.8, 2.0, boot);
        S.box(x + 1.2, y, 0.5, 3.4, 2.5, 0.6, dark);
        S.cyl(x, y, 10, 15, 2.6, 2.7, dark);
      }, true);
    }
  
    // Torso red coat & flared hem
    S.grp(() => {
      S.cone(0, 0, 10 + bob, 20 + bob, 8.8, 6.2, crimson, (x, y, z) => {
        if (z < 12.2 + bob) return gold;
        if (x > 4.2 && Math.abs(y) < 1.4) return dark;
        if (x > 3.8 && Math.abs(Math.abs(y) - 1.9) < 0.85) return gold;
        return crimson;
      }, 14);
      S.cyl(0, 0, 18 + bob, 28 + bob, 6.2, 6.5, crimson, (x, y, z) => {
        if (z > 20.0 + bob && z < 22.0 + bob) return leather;
        if (x > 4.8 && Math.abs(y) < 1.5) return paper;
        if (x > 4.5 && Math.abs(Math.abs(y) - 2.0) < 0.8) return gold;
        return crimson;
      });
      // Gold belt buckle
      S.box(6.2, 0, 21 + bob, 1.1, 2.0, 1.4, gold);
      // High collar
      S.cone(0, 0, 26.5 + bob, 30.8 + bob, 7.6, 6.2, crimson, (x, y, z) => z > 29.8 + bob ? gold : crimson, 14);
      // Shoulder pauldrons
      S.ell(0, 7.4, 26.5 + bob, 4.0, 2.6, 2.6, crimson);
      S.ell(0, -7.4, 26.5 + bob, 4.0, 2.6, 2.6, crimson);
    }, true);
  
    // Left arm holding open spellbook (+y screen-left foreground)
    S.at(mul(Ry(-0.18 + Math.sin(ph) * 0.06), Rz(0.18)), [0, 7.5, 25.5 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.seg([0, 7.5, 25.5 + bob], [6.5, 11.5, 22.5 + bob], 2.5, 2.2, crimson);
        S.ell(6.8, 11.8, 22.4 + bob, 2.8, 2.5, 1.5, gold);
        S.ball([8.8, 12.6, 22.0 + bob], 2.1, skin);
      }, true);
      // Open spellbook angled up toward viewer
      S.at(mul(Ry(0.45), Rz(-0.22)), [10.5, 14.5, 23.0 + bob], [0, 0, 0], () => {
        S.grp(() => {
          S.box(10.5, 14.5, 22.6 + bob, 5.2, 7.2, 0.9, crimson, (x, y) => Math.abs(y - 14.5) > 6.4 ? gold : crimson);
          S.box(10.5, 14.5, 23.8 + bob, 4.5, 6.4, 0.7, paper, (x, y) => {
            if (Math.abs(y - 14.5) < 0.45) return leather;
            if ((Math.round(x * 1.4) + Math.round(y * 1.2)) % 4 === 0 && Math.abs(y - 14.5) > 1.3 && Math.abs(x - 10.5) < 3.0) return rune;
            return paper;
          });
        }, true);
      });
    });
  
    // Right arm holding gleaming silver rapier (-y upper-right clear silhouette)
    S.at(mul(Rx(-0.18), Ry(-0.08 + Math.sin(ph * 2) * 0.06)), [0, -7.8, 25.5 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.seg([0, -7.8, 25.5 + bob], [5.8, -11.5, 25.5 + bob], 2.5, 2.2, crimson);
        S.ball([7.2, -12.8, 26.2 + bob], 2.2, skin);
      }, true);
      // Rapier angling upward-right
      S.at(mul(Rx(0.55), Ry(0.28)), [7.5, -13.0, 26.5 + bob], [0, 0, 0], () => {
        S.grp(() => {
          S.cyl(7.5, -13.0, 22.5 + bob, 29.0 + bob, 1.1, 1.1, leather);
          S.ball([7.5, -13.0, 22.0 + bob], 1.7, gold);
          // Basket hilt
          S.ell(7.5, -13.0, 29.4 + bob, 3.0, 3.0, 1.4, gold);
          // Blade
          S.cone(7.5, -13.0, 30.2 + bob, 57.5 + bob, 1.35, 0.35, steel, (x, y, z) => Math.abs(z - glintZ) < 2.2 ? bladeHi : steel, 6);
        }, true);
      });
    });
  
    // Head & sculpted hair
    S.grp(() => {
      S.ell(0.5, 0, 36.2 + bob, 7.6, 8.2, 7.5, skin);
      // Back & side hair locks
      S.ell(-2.5, 0, 37.5 + bob, 6.2, 8.6, 7.0, hair);
      S.ell(1.5, 7.4, 34.5 + bob, 3.6, 2.2, 4.8, hair);
      S.ell(1.5, -7.4, 34.5 + bob, 3.6, 2.2, 4.8, hair);
      S.ell(4.5, 2.2, 41.2 + bob, 3.8, 3.9, 2.3, hair);
      S.ell(4.5, -3.2, 41.4 + bob, 3.6, 3.3, 2.2, hair);
    }, true);
  
    // Cute face stamps
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([7.9, 3.0, 35.4 + bob], eyeRows, eyeC, 6);
    S.stamp([7.9, -2.9, 35.4 + bob], eyeRows, eyeC, 6);
    S.stamp([8.0, 4.6, 33.0 + bob], ["CC"], eyeC, 6);
    S.stamp([8.0, -4.4, 33.0 + bob], ["CC"], eyeC, 6);
    S.stamp([8.2, 0.2, 32.6 + bob], ["K.K", ".K."], eyeC, 6);
  
    // Wide-brimmed feathered red mage hat
    S.at(mul(Rx(0.06), Ry(-0.18 + wind * 0.04)), [0, 0, 43.8 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.cone(0, 0, 42.6 + bob, 44.4 + bob, 14.0, 13.4, crimson, (x, y) => Math.hypot(x, y) > 12.1 ? gold : crimson, 12);
        S.cyl(0, 0, 44.2 + bob, 46.2 + bob, 8.0, 7.6, dark, () => gold);
        S.cone(0, 0, 45.8 + bob, 55.6 + bob, 7.8, 2.0, crimson, null, 10);
        S.at(Ry(-0.45), [-1.2, 0, 54.4 + bob], [0, 0, 0], () => {
          S.cone(-1.2, 0, 53.5 + bob, 59.8 + bob, 2.3, 0.4, crimson, null, 8);
        });
      }, true);
      // Flowing white plume feather on brim (+y side arching up)
      S.grp(() => {
        const fsw = Math.sin(ph * 2 + 0.6) * 2.0;
        S.chain([
          [0, 6.8, 45.5 + bob],
          [-3.2, 10.2, 50.2 + bob],
          [-6.0 - fsw * 0.5, 12.8 + fsw * 0.3, 55.5 + bob],
          [-7.8 - fsw, 14.2 + fsw * 0.5, 59.2 + bob]
        ], 2.1, 0.75, feather);
      }, true);
    });
  
    // Magic sparkles around spellbook and rapier
    S.tw(t, 4, [11.5, 16.5, 29.0 + bob], hx("#ffe46b"));
    S.tw(t, 20, [9.0, 11.5, 32.5 + bob], hx("#ff9aa2"));
    S.tw(t, 34, [8.5, -14.5, 51.0 + bob], hx("#fff3a0"));
    S.tw(t, 12, [7.8, -14.0, 40.0 + bob], hx("#b8ecff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_red_mage_iso;
},
function(){
const char_healer_cleric_iso = (() => {
  // 神官の僧侶　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 64; K = 1.02;
  const robe = ramp("#f6f2eb", 0.30, "#75729e", "#ffffff", 0.35);
  const goldT = ramp("#f1c045", 0.42, "#633710", "#fff7b8", 0.32);
  const sash = ramp("#5686cf", 0.46, "#222e66", "#b8dcff", 0.25);
  const hairB = ramp("#e8b658", 0.40, "#6f3e20", "#fff0a8", 0.26);
  const skinC = skinRamp("#f8c8ac");
  const woodS = ramp("#8b5a34", 0.48, "#331a18", "#d69e68", 0.22);
  const glow = flat("#fff28c");
  const glowHot = flat("#ffffff");
  const shoeC = ramp("#6d4630", 0.46, "#2a1816", "#b8825a", 0.20);
  const ec = { K: hx("#251728"), W: WHITE, C: hx("#ff98a4") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.7;
    const blink = t === 14 || t === 15;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
  
    // Shoes
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.ell(1.4, s * 4.0, 2.0, 3.6, 2.6, 1.9, shoeC);
      }, true);
    }
  
    // White & gold priest robe (flared lower cone + upper tunic)
    S.grp(() => {
      S.cone(0, 0, 2.5, 22 + bob, 10.6, 6.8, robe, (x, y, z) => {
        if (z < 5.2) return goldT;
        if (x > 4.5 && Math.abs(y) < 1.8) return sash;
        if (x > 4.8 && Math.abs(y) < 0.7) return goldT;
        if (x > 4.0 && Math.abs(Math.abs(y) - 2.3) < 0.7) return goldT;
        return robe;
      }, 16);
      S.cyl(0, 0, 20 + bob, 29 + bob, 6.6, 6.8, robe, (x, y, z) => {
        if (z > 20.8 + bob && z < 22.8 + bob) return goldT;
        if (x > 4.8 && Math.abs(y) < 1.7) return goldT;
        return robe;
      });
      // Rounded shoulder mantle with gold trim
      S.cone(0, 0, 24.5 + bob, 29.8 + bob, 10.4, 6.8, robe, (x, y, z) => z < 25.8 + bob ? goldT : robe, 16);
    }, true);
  
    // Gentle arms holding glowing golden cross staff on foreground-left/front
    S.grp(() => {
      S.seg([0, 7.6, 26 + bob], [7.2, 7.8, 23 + bob], 2.7, 2.4, robe);
      S.ball([8.4, 7.5, 23 + bob], 2.0, skinC);
    }, true);
    S.grp(() => {
      S.seg([0, -7.6, 26 + bob], [7.5, -1.5, 25 + bob], 2.7, 2.4, robe);
      S.ball([8.6, 0.2, 25.5 + bob], 2.0, skinC);
    }, true);
  
    // Head & soft blonde bob hair
    S.grp(() => {
      S.ell(0.5, 0, 36.2 + bob, 7.5, 8.2, 7.4, skinC);
      S.ell(-2.0, 0, 36.5 + bob, 6.6, 8.8, 7.8, hairB);
      S.ell(1.4, 7.2, 34.0 + bob, 3.8, 2.5, 5.8, hairB);
      S.ell(1.4, -7.2, 34.0 + bob, 3.8, 2.5, 5.8, hairB);
      S.ell(4.8, 0, 40.6 + bob, 3.8, 6.8, 2.3, hairB);
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([7.8, 2.9, 35.6 + bob], eyeRows, ec, 6);
    S.stamp([7.8, -2.9, 35.6 + bob], eyeRows, ec, 6);
    S.stamp([8.0, 4.7, 33.4 + bob], ["CC"], ec, 6);
    S.stamp([8.0, -4.5, 33.4 + bob], ["CC"], ec, 6);
    S.stamp([8.1, 0, 33.0 + bob], ["KK"], ec, 6);
  
    // Cleric cap / mitre with gold cross emblem
    S.grp(() => {
      S.cyl(0, 0, 41.2 + bob, 44.5 + bob, 8.5, 8.8, robe, (x, y, z) => z < 42.6 + bob ? goldT : robe);
      S.cone(0, 0, 44.2 + bob, 52.8 + bob, 8.8, 3.4, robe, (x, y, z) => {
        if (x > 2.2 && Math.abs(y) < 1.0 && z > 45.2 + bob && z < 50.8 + bob) return goldT;
        if (x > 2.2 && Math.abs(y) < 2.6 && Math.abs(z - (48.4 + bob)) < 0.9) return goldT;
        return robe;
      }, 14);
      S.ball([0, 0, 53.5 + bob], 1.6, goldT);
    }, true);
  
    // Towering golden cross staff raised forward-right (-y) with crisp readable cross arms
    const lift = Math.sin(ph * 2) * 1.4;
    S.grp(() => {
      const sx = 9.0, sy = -8.5;
      S.cyl(sx, sy, 2, 42 + lift, 1.3, 1.2, woodS);
      S.cyl(sx, sy, 26 + lift, 28 + lift, 1.8, 1.8, goldT);
      // Crisp beveled golden cross perpendicular to camera
      S.at(Rz(0.72), [sx, sy, 49.5 + lift], [0, 0, 0], () => {
        S.box(sx, sy, 49.5 + lift, 1.4, 1.8, 6.6, goldT, (x, y, z) => (pulse > 0.55 && Math.abs(y - sy) < 1.1 && Math.abs(z - (49.5 + lift)) < 5.5) ? glow : goldT);
        S.box(sx, sy, 50.8 + lift, 1.4, 5.8, 1.8, goldT, (x, y, z) => (pulse > 0.45 && Math.abs(y - sy) < 4.8 && Math.abs(z - (50.8 + lift)) < 1.1) ? glowHot : goldT);
      });
    }, true);
  
    // Floating gentle healing golden sparkles & halo dots
    for (let i = 0; i < 4; i++) {
      const a = ph * 2 + (i * Math.PI) / 2;
      const rr = 6.5 + Math.sin(ph * 4 + i) * 1.2;
      const pt = [9.5 + Math.cos(a) * rr * 0.5, -6.5 + Math.sin(a) * rr, 49.5 + lift + Math.sin(a * 2) * 3.5];
      S.dot(pt, i % 2 ? hx("#fff7b2") : hx("#ffd859"));
    }
    S.tw(t, 0, [9.5, -13.5, 51 + lift], hx("#ffe46b"));
    S.tw(t, 16, [10.0, 1.5, 54 + lift], hx("#fff3a0"));
    S.tw(t, 32, [6.5, -11.0, 41 + lift], hx("#ffe46b"));
    S.tw(t, 24, [11.5, 10.0, 32 + bob], hx("#ffd859"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_healer_cleric_iso;
},
function(){
const char_viking_warrior_iso = (() => {
  // 戦斧の戦士　12fps・48コマ（アイソメトリック立体）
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
  const iron = ramp("#95a3b8", 0.50, "#2f334f", "#f0f7ff", 0.34);
  const steelB = ramp("#d5e2f2", 0.45, "#4a5378", "#ffffff", 0.38);
  const fur = ramp("#a5764c", 0.50, "#3d2219", "#ebd0a6", 0.22);
  const beard = ramp("#d96523", 0.48, "#591d12", "#ffb860", 0.24);
  const tunic = ramp("#4a668a", 0.50, "#1d2542", "#9ec0e6", 0.22);
  const leatherB = ramp("#6d3f26", 0.50, "#2a1612", "#ba7e52", 0.22);
  const bronze = ramp("#d29a3b", 0.46, "#542c10", "#ffea9b", 0.28);
  const horn = ramp("#f4ead0", 0.36, "#7e6556", "#ffffff", 0.28);
  const skinV = skinRamp("#eeb292");
  const axeWood = ramp("#7d4f2e", 0.50, "#2f1914", "#c69062", 0.20);
  const bladeGl = flat("#ffffff");
  const eyV = { K: hx("#251728"), W: WHITE };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph * 2);
    const bob = Math.round(breath * 1.1);
    const gleam = (t % 24) / 24;
  
    // Heavy fur-trimmed viking boots
    for (const s of [-1, 1]) {
      S.grp(() => {
        const y = s * 5.2;
        S.cyl(0, y, 0, 10, 3.6, 3.3, leatherB, (x, y2, z) => z > 7.8 ? fur : leatherB);
        S.ell(2.0, y, 2.2, 4.2, 3.2, 2.2, leatherB);
      }, true);
    }
  
    // Barrel torso & leather belt + fur mantle
    S.grp(() => {
      S.cyl(0, 0, 8 + bob, 14 + bob, 9.2, 8.8, leatherB, (x, y, z) => z < 10.2 + bob ? fur : tunic);
      S.cyl(0, 0, 13.5 + bob, 27.5 + bob, 8.8, 9.5, tunic, (x, y, z) => {
        if (z > 14.5 + bob && z < 18.2 + bob) return leatherB;
        if (Math.abs(x + y * 0.4) < 1.8 && z > 17 + bob) return leatherB;
        return tunic;
      });
      S.box(9.0, 0, 16.5 + bob, 1.3, 2.6, 2.0, bronze);
      // Thick furry shoulder mantle
      S.cone(0, 0, 23.0 + bob, 29.8 + bob, 12.2, 8.2, fur, (x, y, z) => ((Math.round(x + y + z) % 3) === 0 ? fur : leatherB), 14);
      S.ell(0, 10.2, 26.8 + bob, 4.8, 3.8, 3.6, fur);
      S.ell(0, -10.2, 26.8 + bob, 4.8, 3.8, 3.6, fur);
    }, true);
  
    // Foreground-left arm (+y) fist on hip
    S.grp(() => {
      S.seg([1, 10.4, 25.5 + bob], [5.8, 12.0, 19.0 + bob], 3.2, 2.8, skinV);
      S.ell(6.2, 12.2, 18.5 + bob, 2.8, 2.6, 2.0, leatherB);
      S.ball([6.6, 11.4, 16.5 + bob], 2.5, skinV);
    }, true);
  
    // Muscular right arm (-y) hoisting massive battle axe cleanly out in silhouette
    S.at(Rx(-0.08 + breath * 0.05), [0, -10.5, 26 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.seg([0, -10.5, 26 + bob], [3.8, -14.2, 31.2 + bob], 3.2, 2.8, skinV);
        S.ball([4.2, -14.8, 32.0 + bob], 2.5, skinV);
      }, true);
      // Giant double-bitted battle axe rotated toward viewer so wide blades pop!
      S.at(mul(Rz(-0.75), Rx(0.22)), [4.2, -14.8, 32.0 + bob], [0, 0, 0], () => {
        S.grp(() => {
          S.cyl(4.2, -14.8, 12.5 + bob, 49.5 + bob, 1.45, 1.35, axeWood);
          S.cyl(4.2, -14.8, 42.5 + bob, 46.2 + bob, 2.2, 2.2, bronze);
          S.ypr(-16.1, -13.5, [
            [4.2, 41.8 + bob], [-2.0, 38.2 + bob], [-3.8, 44.5 + bob],
            [-2.0, 50.8 + bob], [4.2, 47.2 + bob]
          ], steelB, (x, y, z) => (gleam > 0.25 && gleam < 0.6 && z > 42 + bob && x < -1.2) ? bladeGl : (x > 1.2 ? iron : steelB));
          S.ypr(-16.1, -13.5, [
            [4.2, 41.8 + bob], [10.4, 38.2 + bob], [12.0, 44.5 + bob],
            [10.4, 50.8 + bob], [4.2, 47.2 + bob]
          ], steelB, (x) => x < 7.2 ? iron : steelB);
        }, true);
      });
    });
  
    // Head & fiery braided beard
    S.grp(() => {
      S.ell(0.5, 0, 36.2 + bob, 8.2, 8.8, 7.6, skinV);
      // Huge braided orange beard
      S.ell(6.2, 0, 29.4 + bob, 4.8, 7.2, 5.6, beard, (x, y, z) => z < 26 + bob && Math.abs(y) > 2.2 ? bronze : beard);
      S.ell(8.2, 0, 31.2 + bob, 3.0, 4.6, 1.9, beard);
      S.ell(8.4, 0, 33.4 + bob, 2.0, 2.0, 1.8, skinV);
    }, true);
  
    S.stamp([8.5, 3.2, 36.4 + bob], ["KW", "KK"], eyV, 6);
    S.stamp([8.5, -3.2, 36.4 + bob], ["KW", "KK"], eyV, 6);
  
    // Horned steel viking helmet with brow band & nose guard
    S.grp(() => {
      S.ell(0, 0, 41.2 + bob, 9.2, 9.6, 6.4, iron, (x, y, z) => z < 40.6 + bob ? bronze : iron);
      S.cyl(0, 0, 39.6 + bob, 41.8 + bob, 9.8, 9.6, bronze);
      S.box(9.5, 0, 38.2 + bob, 1.2, 1.2, 2.2, iron);
      S.ball([0, 0, 47.8 + bob], 1.8, bronze);
      // Curved ivory horns
      for (const s of [-1, 1]) {
        S.grp(() => {
          S.chain([
            [0, s * 8.6, 42.6 + bob],
            [-0.8, s * 13.0, 44.8 + bob],
            [-0.2, s * 15.8, 49.4 + bob],
            [1.2, s * 16.0, 53.6 + bob]
          ], 2.8, 0.9, horn);
        }, true);
      }
    }, true);
  
    // Blade glint sparkle
    S.tw(t, 8, [6.8, -21.2, 48.0 + bob], hx("#ffffff"), 24);
    S.tw(t, 14, [6.8, -19.8, 40.5 + bob], hx("#ffe48a"), 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_viking_warrior_iso;
},
function(){
const char_samurai_ronin_iso = (() => {
  // 浪人侍　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 64; K = 1.02;
  const navy = ramp("#2b426d", 0.50, "#121a33", "#7097d6", 0.22);
  const hakama = ramp("#242b48", 0.52, "#111226", "#58689e", 0.20);
  const obi = ramp("#b9343a", 0.48, "#3e1222", "#ff7f7a", 0.22);
  const bamboo = ramp("#d5b36d", 0.44, "#5d4224", "#fff0bc", 0.28);
  const bambooDark = ramp("#9a763a", 0.46, "#462e18", "#e5c57f", 0.20);
  const whiteU = ramp("#eceae6", 0.30, "#6c6e8e", "#ffffff", 0.30);
  const hairS = ramp("#231f2e", 0.45, "#110d18", "#584f72", 0.20);
  const skinS = skinRamp("#f2be9f");
  const scabbard = ramp("#261c2b", 0.48, "#100a14", "#5c4d66", 0.24);
  const goldK = ramp("#eac04b", 0.42, "#593412", "#fff4b5", 0.32);
  const sandal = ramp("#b8955c", 0.45, "#4f3820", "#f4dca6", 0.20);
  const ecS = { K: hx("#251728"), W: WHITE };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const wind = Math.sin(ph * 2);
    const bob = Math.sin(ph * 2) * 0.5;
    const blink = t === 30 || t === 31;
  
    // Waraji sandals & tabi socks
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.box(1.5, s * 4.5, 0.8, 3.8, 2.4, 0.9, sandal);
        S.cyl(0.6, s * 4.5, 1.4, 5.2, 2.3, 2.4, whiteU);
      }, true);
    }
  
    // Wide pleated hakama trousers swaying gently at the hem
    S.grp(() => {
      const sw = wind * 1.4;
      S.cone(-sw * 0.3, 0, 3.2, 18.8 + bob, 11.4, 7.2, hakama, (x, y, z) => {
        const pleat = Math.abs(Math.sin(Math.atan2(y, x) * 6));
        return pleat < 0.16 && z < 16 ? scabbard : hakama;
      }, 16);
      // Red obi sash
      S.cyl(0, 0, 17.5 + bob, 21.8 + bob, 7.6, 7.4, obi, (x, y, z) => z > 19.0 + bob && z < 20.0 + bob ? goldK : obi);
    }, true);
  
    // Navy kimono torso & crossed white collar
    S.grp(() => {
      S.cyl(0, 0, 20.5 + bob, 29.5 + bob, 7.2, 7.6, navy, (x, y, z) => {
        if (x > 4.2 && Math.abs(y) < 3.4 - (29 - z) * 0.3) return whiteU;
        return navy;
      });
      // Wide draped samurai sleeves
      S.ell(-0.5, 8.8, 24.5 + bob, 4.2, 3.4, 5.2, navy);
      S.ell(-0.5, -8.8, 24.5 + bob, 4.2, 3.4, 5.2, navy);
    }, true);
  
    // Slung katana & scabbard angling back-left (+y/-x) with hand on hilt
    S.at(mul(Rz(-0.36), Ry(0.38)), [1.5, 6.2, 18.5 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.seg([-15.5, 8.5, 19.5 + bob], [4.5, 6.5, 18.5 + bob], 1.15, 1.35, scabbard);
        // Gold tsuba guard
        S.cyl(5.2, 6.4, 15.8 + bob, 21.2 + bob, 0.9, 0.9, scabbard);
        S.ell(5.0, 6.4, 18.5 + bob, 0.9, 2.7, 2.7, goldK);
        // Wrapped hilt
        S.seg([5.8, 6.3, 18.5 + bob], [13.2, 5.8, 18.5 + bob], 1.2, 1.25, obi, (x) => (Math.round(x * 1.4) % 2 === 0 ? obi : whiteU));
        S.ball([13.6, 5.8, 18.5 + bob], 1.35, goldK);
      }, true);
    });
  
    // Hands (left resting on katana hilt, right tucked calmly)
    S.grp(() => {
      S.seg([1.0, 8.6, 25.0 + bob], [7.2, 8.6, 21.5 + bob], 2.5, 2.1, navy);
      S.ball([8.2, 8.2, 20.6 + bob], 2.1, skinS);
    }, true);
    S.grp(() => {
      S.seg([1.0, -8.6, 25.0 + bob], [5.8, -7.8, 22.0 + bob], 2.5, 2.1, navy);
      S.ball([6.6, -6.5, 21.4 + bob], 2.0, skinS);
    }, true);
  
    // Head & stoic face
    S.grp(() => {
      S.ell(0.5, 0, 35.6 + bob, 7.3, 7.8, 7.0, skinS);
      S.ell(-2.6, 0, 35.8 + bob, 5.8, 8.2, 6.8, hairS);
      S.ell(1.0, 7.0, 33.8 + bob, 3.0, 2.0, 4.4, hairS);
      S.ell(1.0, -7.0, 33.8 + bob, 3.0, 2.0, 4.4, hairS);
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KKK", "KWK"];
    S.stamp([7.8, 2.8, 34.4 + bob], eyeRows, ecS, 6);
    S.stamp([7.8, -2.8, 34.4 + bob], eyeRows, ecS, 6);
    S.stamp([8.0, 0, 32.0 + bob], ["KKK"], ecS, 6);
  
    // Iconic wide woven conical bamboo jingasa hat tilted slightly back so eyes gleam beneath
    S.at(Ry(-0.18 + wind * 0.03), [0, 0, 42.0 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.cone(0, 0, 40.6 + bob, 49.8 + bob, 20.0, 1.8, bamboo, (x, y) => {
          const rr = Math.hypot(x, y);
          const ang = Math.atan2(y, x);
          if (Math.abs((rr % 4.0) - 2.0) < 0.4) return bambooDark;
          if (Math.abs(Math.sin(ang * 8)) < 0.09) return bambooDark;
          return bamboo;
        }, 14);
        S.ball([0, 0, 50.2 + bob], 1.6, bambooDark);
      }, true);
    });
  
    // Subtle sword hilt gleam & drifting sakura petal off to the side
    S.tw(t, 12, [9.5, 9.2, 22.8 + bob], hx("#fff3a0"), 48);
    const lx = 19 - ((t * 0.7) % 14), lz = 44 - ((t * 0.6) % 28) + Math.sin(ph * 3) * 2.0;
    S.dot([lx, 18 + Math.cos(ph * 2) * 2.5, lz], hx("#f28b9a"));
    S.dot([lx + 1, 18 + Math.cos(ph * 2) * 2.5, lz - 1], hx("#d94c64"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_samurai_ronin_iso;
},
function(){
const char_witch_apprentice_iso = (() => {
  // 見習い魔女　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 63; K = 1.00;
  const witchHat = ramp("#6d3fb3", 0.50, "#24113d", "#c79aff", 0.28);
  const hatBand = ramp("#eab842", 0.42, "#593010", "#fff4b0", 0.30);
  const cloak = ramp("#34244d", 0.52, "#150e24", "#7b60a8", 0.22);
  const trimL = ramp("#9a65de", 0.46, "#361861", "#e1c4ff", 0.26);
  const hairW = ramp("#6c3a2c", 0.48, "#291418", "#c27a58", 0.22);
  const skinW = skinRamp("#f8c8ac");
  const broomW = ramp("#8f5c35", 0.48, "#381c14", "#dca672", 0.22);
  const straw = ramp("#e8b954", 0.44, "#6a4218", "#fff0a8", 0.28);
  const sock = ramp("#f4f0ff", 0.30, "#7572a6", "#ffffff", 0.32);
  const shoeW = ramp("#3c243a", 0.48, "#180d1d", "#7c587c", 0.22);
  const ecW = { K: hx("#251728"), W: WHITE, C: hx("#ff91a8") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const hov = 5.0 + Math.sin(ph * 2) * 2.2;
    const wob = Math.sin(ph * 2) * 0.08;
    const blink = t === 18 || t === 19;
  
    // Hovering broomstick angled under witch (bristles down-left +y/-x)
    S.grp(() => {
      S.seg([-13.5, 13.5, hov + 7.5], [14.0, -8.5, hov + 14.5], 1.25, 1.35, broomW);
      S.at(mul(Rz(-0.68), Ry(0.28)), [-13.5, 13.5, hov + 7.5], [0, 0, 0], () => {
        S.cone(-13.5, 13.5, hov + 1.5, hov + 9.2, 6.2, 2.2, straw, (x, y, z) => {
          if (z > hov + 7.2) return hatBand;
          return (Math.round(x * 2 + y * 2) % 3 === 0) ? hatBand : straw;
        }, 14);
      });
    }, true);
  
    // Cute dangling legs & buckled shoes
    for (const s of [-1, 1]) {
      S.grp(() => {
        const kick = Math.sin(ph * 2 + (s > 0 ? 0 : Math.PI)) * 1.4;
        S.cyl(0.5 + kick * 0.3, s * 3.8, hov + 2.5, hov + 10.5, 2.0, 2.2, sock, (x, y, z) => Math.floor(z * 0.9) % 2 === 0 ? sock : witchHat);
        S.ell(2.4 + kick * 0.5, s * 3.8, hov + 2.2, 3.2, 2.2, 1.7, shoeW);
      }, true);
    }
  
    // Flared dark witch dress with lavender hem
    S.grp(() => {
      S.cone(0, 0, hov + 8.0, hov + 23.0, 10.2, 5.8, cloak, (x, y, z) => {
        if (z < hov + 10.2) return trimL;
        if (z > hov + 17.5 && z < hov + 19.2) return hatBand;
        return cloak;
      }, 16);
      S.cyl(0, 0, hov + 21.0, hov + 27.5, 6.0, 6.0, cloak);
      S.cone(0, 0, hov + 23.5, hov + 28.0, 9.2, 6.2, witchHat, (x, y, z) => z < hov + 24.8 ? trimL : witchHat, 14);
    }, true);
  
    // Arms hugging broom handle
    S.grp(() => {
      S.seg([0, 7.2, hov + 24.0], [4.5, 6.5, hov + 14.5], 2.3, 2.0, cloak);
      S.ball([5.2, 6.0, hov + 13.5], 2.0, skinW);
    }, true);
    S.grp(() => {
      S.seg([0, -7.2, hov + 24.0], [7.2, -3.5, hov + 15.5], 2.3, 2.0, cloak);
      S.ball([8.0, -3.2, hov + 14.8], 2.0, skinW);
    }, true);
  
    // Head & smiling face
    S.grp(() => {
      S.ell(0.5, 0, hov + 34.4, 7.2, 7.8, 7.1, skinW);
      S.ell(-2.4, 0, hov + 35.2, 6.4, 8.6, 7.2, hairW);
      S.ell(1.0, 7.2, hov + 32.0, 3.4, 2.4, 5.2, hairW);
      S.ell(1.0, -7.2, hov + 32.0, 3.4, 2.4, 5.2, hairW);
      S.ell(4.4, 0, hov + 39.2, 3.5, 6.6, 2.2, hairW);
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([7.8, 2.8, hov + 33.4], eyeRows, ecW, 6);
    S.stamp([7.8, -2.8, hov + 33.4], eyeRows, ecW, 6);
    S.stamp([7.9, 4.4, hov + 31.2], ["CC"], ecW, 6);
    S.stamp([7.9, -4.4, hov + 31.2], ["CC"], ecW, 6);
    S.stamp([8.0, 0, hov + 30.8], ["K.K", ".K."], ecW, 6);
  
    // Oversized bent-tip purple witch hat tilted back slightly so smiling eyes gleam
    S.at(mul(Rx(wob), Ry(-0.18 + wob * 0.6)), [0, 0, hov + 40.6], [0, 0, 0], () => {
      S.grp(() => {
        S.cone(0, 0, hov + 39.8, hov + 41.6, 14.8, 14.1, witchHat, (x, y) => Math.hypot(x, y) > 13.2 ? trimL : witchHat, 14);
        S.cyl(0, 0, hov + 41.4, hov + 43.6, 8.0, 7.6, hatBand);
        S.box(8.0, 0, hov + 42.5, 1.0, 1.8, 1.5, straw);
        S.cone(0, 0, hov + 43.2, hov + 53.2, 7.8, 2.6, witchHat, null, 12);
        // Bent drooping witch hat tip
        S.chain([
          [0, 0, hov + 52.4],
          [-2.8, -1.5, hov + 56.4],
          [-6.8, -3.0, hov + 57.0],
          [-9.2, -3.5, hov + 54.4 + Math.sin(ph * 2) * 1.4]
        ], 2.7, 0.85, witchHat);
      }, true);
    });
  
    // Popping magic starlight
    S.tw(t, 2, [10.0, -13.5, hov + 34.0], hx("#ffe86b"), 48);
    S.tw(t, 16, [-8.0, 14.5, hov + 24.0], hx("#d7a3ff"), 48);
    S.tw(t, 30, [9.0, 14.5, hov + 40.0], hx("#ffe86b"), 48);
    S.tw(t, 40, [4.0, -15.0, hov + 18.0], hx("#9cf0ff"), 48);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_witch_apprentice_iso;
},
function(){
const char_doctor_white_iso = (() => {
  // お医者さん　12fps・48コマ（アイソメトリック立体）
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
  const coat = ramp("#f6f7fb", 0.28, "#727ca6", "#ffffff", 0.34);
  const scrub = ramp("#3ea1a6", 0.44, "#1c4054", "#98eef0", 0.24);
  const pantsD = ramp("#3f4c63", 0.48, "#1b2236", "#8396ba", 0.20);
  const hairD = ramp("#5b4133", 0.46, "#26181a", "#aa826a", 0.20);
  const skinD = skinRamp("#f6c5a7");
  const metalD = ramp("#aebad0", 0.46, "#3e466b", "#ffffff", 0.35);
  const tubeD = ramp("#394358", 0.44, "#181d2c", "#7486a8", 0.22);
  const glassD = flat("#d7f5ff");
  const frameD = ramp("#3e445e", 0.40, "#1c1f30", "#7c88ab", 0.22);
  const clipW = ramp("#a46b3c", 0.46, "#452618", "#e5ac7a", 0.22);
  const chartW = ramp("#fbf8ef", 0.22, "#9a8e9c", "#ffffff", 0.28);
  const redC = flat("#e63b4c");
  const shoeD = ramp("#4a342c", 0.48, "#1f1416", "#8f6c5c", 0.20);
  const ecD = { K: hx("#251728"), W: WHITE, C: hx("#ff99a4"), G: hx("#d4f4ff") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 0.5;
    const nod = Math.sin(ph * 2) * 0.08;
    const blink = t === 26 || t === 27;
  
    // Shoes & trousers
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.ell(1.4, s * 4.0, 2.0, 3.6, 2.5, 1.9, shoeD);
        S.cyl(0, s * 4.0, 2.2, 13.5, 2.9, 2.8, pantsD);
      }, true);
    }
  
    // White lab coat over teal scrubs
    S.grp(() => {
      S.cone(0, 0, 8.5, 27.5 + sway, 9.6, 6.8, coat, (x, y, z) => {
        if (x > 4.2 && Math.abs(y) < 2.2) return z < 13.5 ? pantsD : scrub;
        if (x > 3.8 && Math.abs(Math.abs(y) - 2.6) < 0.7 && z > 15 && z < 23) return metalD;
        return coat;
      }, 16);
      // Open coat lapel flaps
      S.box(5.8, 3.4, 24.5 + sway, 1.2, 1.6, 3.2, coat);
      S.box(5.8, -3.4, 24.5 + sway, 1.2, 1.6, 3.2, coat);
    }, true);
  
    // Stethoscope draped cleanly around neck
    S.grp(() => {
      S.chain([
        [2.2, 4.8, 28.0 + sway], [6.2, 4.5, 25.0 + sway], [6.8, 3.6, 19.5 + sway]
      ], 0.9, 0.9, tubeD);
      S.chain([
        [2.2, -4.8, 28.0 + sway], [6.2, -4.5, 25.0 + sway], [6.6, -3.2, 20.5 + sway]
      ], 0.9, 0.9, tubeD);
      S.ball([6.9, 3.6, 18.6 + sway], 1.5, metalD);
      S.ball([6.6, -3.2, 19.6 + sway], 1.0, metalD);
    }, true);
  
    // Foreground-left arm (+y) holding medical clipboard
    S.grp(() => {
      S.seg([0, 7.6, 25.5 + sway], [6.5, 10.6, 20.5 + sway], 2.5, 2.2, coat);
      S.ball([7.6, 11.2, 20.0 + sway], 2.0, skinD);
    }, true);
    S.at(mul(Ry(0.18), Rz(0.15)), [9.0, 12.2, 22.8 + sway], [0, 0, 0], () => {
      S.grp(() => {
        S.box(9.0, 12.2, 22.8 + sway, 0.8, 4.4, 5.6, clipW);
        S.box(9.6, 12.2, 22.6 + sway, 0.5, 3.6, 4.6, chartW, (x, y, z) => {
          if (z > 25.2 + sway && Math.abs(y - 12.2) < 1.2) return redC;
          if (Math.abs(z - (21.5 + sway)) < 0.45 && Math.abs(y - 12.2) < 2.2) return frameD;
          return chartW;
        });
        S.box(9.8, 12.2, 27.6 + sway, 0.8, 1.8, 0.9, metalD);
      }, true);
    });
  
    // Right arm (-y) relaxed & gentle wave
    S.grp(() => {
      S.seg([0, -7.6, 25.5 + sway], [3.6, -9.8, 17.5 + sway], 2.5, 2.2, coat);
      S.ball([4.0, -10.2, 16.5 + sway], 2.0, skinD);
    }, true);
  
    // Head with gentle nod
    S.at(Ry(nod), [0, 0, 29.0 + sway], [0, 0, 0], () => {
      S.grp(() => {
        S.ell(0.5, 0, 36.2 + sway, 7.6, 8.2, 7.5, skinD);
        S.ell(-2.0, 0, 38.2 + sway, 7.0, 8.8, 6.8, hairD);
        S.ell(3.2, 0, 41.2 + sway, 5.2, 7.6, 2.9, hairD);
        S.ell(1.4, 7.4, 36.0 + sway, 3.2, 2.0, 4.2, hairD);
        S.ell(1.4, -7.4, 36.0 + sway, 3.2, 2.0, 4.2, hairD);
        // Glasses rims & bridge
        S.cyl(8.0, 3.2, 34.4 + sway, 37.8 + sway, 1.1, 1.1, frameD);
        S.cyl(8.0, -3.2, 34.4 + sway, 37.8 + sway, 1.1, 1.1, frameD);
      }, true);
      // Clean compact round glasses with visible cyan lenses & eyes
      const eyeRows = blink ? ["KKKK"] : [".GG.", "GKWK", "GKKG", ".KK."];
      S.stamp([8.1, 2.9, 34.8 + sway], eyeRows, ecD, 6);
      S.stamp([8.1, -2.9, 34.8 + sway], eyeRows, ecD, 6);
      S.stamp([8.3, 0, 34.8 + sway], ["KK"], ecD, 6);
      S.stamp([8.2, 4.7, 32.4 + sway], ["CC"], ecD, 6);
      S.stamp([8.2, -4.7, 32.4 + sway], ["CC"], ecD, 6);
      S.stamp([8.3, 0, 32.0 + sway], ["K..K", ".KK."], ecD, 6);
    });
  
    // Subtle gleam sparkle near glasses/clipboard
    S.tw(t, 6, [9.2, -6.5, 39.5 + sway], hx("#c8f4ff"), 48);
    S.tw(t, 28, [10.0, 15.0, 29.0 + sway], hx("#ffe885"), 48);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_doctor_white_iso;
},
function(){
const char_nurse_cap_iso = (() => {
  // 看護師さん　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 64; K = 1.04;
  const pinkU = ramp("#f5a6be", 0.36, "#7b345c", "#ffe6ef", 0.28);
  const whiteN = ramp("#f7f4f8", 0.28, "#7c709e", "#ffffff", 0.34);
  const redN = flat("#e6354a");
  const redRim = ramp("#e6354a", 0.42, "#59162f", "#ffa3a8", 0.24);
  const hairN = ramp("#6d4132", 0.46, "#2c161b", "#bd7e5e", 0.22);
  const skinN = skinRamp("#f8c8ac");
  const ecN = { K: hx("#251728"), W: WHITE, C: hx("#ff88a2") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const step = Math.sin(ph * 2);
    const bob = Math.abs(step) * 1.1;
    const blink = t === 12 || t === 13;
  
    // Cute marching pink-white shoes
    for (const s of [-1, 1]) {
      const lift = Math.max(0, s * step) * 1.6;
      S.grp(() => {
        S.ell(1.4, s * 3.8, 1.9 + lift, 3.4, 2.4, 1.8, whiteN);
        S.cyl(0, s * 3.8, 2.2 + lift, 11.2 + lift * 0.4, 2.2, 2.3, skinN);
      }, true);
    }
  
    // Pastel pink nurse dress & white apron skirt
    S.grp(() => {
      S.cone(0, 0, 8.5 + bob, 22.0 + bob, 9.8, 6.4, pinkU, (x, y, z) => {
        if (z < 10.2 + bob) return whiteN;
        if (x > 3.2 && Math.abs(y) < 4.5) return whiteN;
        return pinkU;
      }, 16);
      S.cyl(0, 0, 20.5 + bob, 28.0 + bob, 6.4, 6.4, pinkU, (x, y, z) => z > 25.8 + bob ? whiteN : pinkU);
      // White scalloped shoulder collar
      S.cone(0, 0, 25.5 + bob, 28.8 + bob, 8.6, 5.8, whiteN, null, 14);
    }, true);
  
    // Arms cradling white first-aid pouch with glowing red cross in front
    S.grp(() => {
      S.seg([0, 7.2, 25.2 + bob], [5.8, 5.6, 20.0 + bob], 2.3, 2.0, pinkU);
      S.seg([0, -7.2, 25.2 + bob], [5.8, -5.6, 20.0 + bob], 2.3, 2.0, pinkU);
      S.ball([6.8, 4.6, 19.6 + bob], 1.8, skinN);
      S.ball([6.8, -4.6, 19.6 + bob], 1.8, skinN);
    }, true);
    S.grp(() => {
      const glow = Math.sin(ph * 4) > 0.4;
      S.box(8.8, 0, 20.0 + bob, 2.2, 4.8, 3.6, whiteN, (x, y, z) => {
        if (x > 10.4 && Math.abs(y) < 0.9 && Math.abs(z - (20.0 + bob)) < 2.2) return glow ? redN : redRim;
        if (x > 10.4 && Math.abs(y) < 2.2 && Math.abs(z - (20.0 + bob)) < 0.9) return glow ? redN : redRim;
        return whiteN;
      });
      S.box(8.8, 0, 24.0 + bob, 0.8, 2.2, 0.8, redRim);
    }, true);
  
    // Head & warm brown bob hair
    S.grp(() => {
      S.ell(0.5, 0, 35.4 + bob, 7.4, 8.0, 7.2, skinN);
      S.ell(-2.2, 0, 35.2 + bob, 6.4, 8.8, 7.6, hairN);
      S.ell(1.4, 7.4, 33.0 + bob, 3.8, 2.4, 5.4, hairN);
      S.ell(1.4, -7.4, 33.0 + bob, 3.8, 2.4, 5.4, hairN);
      S.ell(4.4, 0, 40.4 + bob, 3.6, 6.6, 2.1, hairN);
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([7.9, 2.9, 34.4 + bob], eyeRows, ecN, 6);
    S.stamp([7.9, -2.9, 34.4 + bob], eyeRows, ecN, 6);
    S.stamp([7.9, 4.6, 32.6 + bob], ["CC"], ecN, 6);
    S.stamp([7.9, -4.6, 32.6 + bob], ["CC"], ecN, 6);
    S.stamp([8.0, 0, 32.2 + bob], ["K.K", ".K."], ecN, 6);
  
    // Crisp pleated white nurse cap with red cross emblem
    S.grp(() => {
      S.box(-1.5, 0, 44.2 + bob, 3.8, 8.2, 3.6, whiteN, (x, y, z) => {
        if (x > 1.6 && Math.abs(y) < 0.9 && Math.abs(z - (44.4 + bob)) < 2.1) return redN;
        if (x > 1.6 && Math.abs(y) < 2.1 && Math.abs(z - (44.4 + bob)) < 0.9) return redN;
        return whiteN;
      });
      S.cone(-1.5, 0, 40.8 + bob, 44.0 + bob, 7.6, 7.2, whiteN, null, 12);
    }, true);
  
    // Sparkling cute heart/cross particles
    S.tw(t, 4, [10.6, 0, 21.8 + bob], hx("#ff94a8"), 48);
    S.tw(t, 20, [5.5, -11.5, 41.5 + bob], hx("#ffb8c8"), 48);
    S.tw(t, 36, [6.5, 11.5, 36.5 + bob], hx("#fff2a0"), 48);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_nurse_cap_iso;
},
function(){
const char_police_officer_iso = (() => {
  // おまわりさん　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 66; K = 1.09;
  const pNavy = ramp("#284070", 0.50, "#101830", "#6890d6", 0.24);
  const pDark = ramp("#1e2842", 0.50, "#0d1122", "#4b5d88", 0.20);
  const brass = ramp("#f1c348", 0.42, "#5c3410", "#fff7b5", 0.34);
  const badgeHi = flat("#fff8c0");
  const skinP = skinRamp("#f5c1a2");
  const hairP = ramp("#2e2433", 0.46, "#140e1a", "#655873", 0.20);
  const shirtP = ramp("#7da8db", 0.40, "#2f446b", "#d8ecff", 0.24);
  const gloveP = ramp("#f5f5fb", 0.26, "#787ca6", "#ffffff", 0.32);
  const ecP = { K: hx("#251728"), W: WHITE, C: hx("#ff9ca8") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sal = Math.sin(ph * 2) * 0.14;
    const bob = Math.sin(ph * 2) * 0.4;
    const blink = t === 36 || t === 37;
  
    // Polished dark shoes & trousers
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.ell(1.4, s * 3.8, 2.0, 3.6, 2.5, 1.9, pDark);
        S.cyl(0, s * 3.8, 2.2, 14.2, 2.8, 2.9, pNavy);
      }, true);
    }
  
    // Navy uniform jacket, belt, brass buttons & badge
    S.grp(() => {
      S.cyl(0, 0, 12.2 + bob, 27.6 + bob, 7.2, 7.4, pNavy, (x, y, z) => {
        if (z > 14.2 + bob && z < 16.5 + bob) return pDark;
        if (x > 5.0 && Math.abs(y) < 1.3 && z > 21.5 + bob) return shirtP;
        if (x > 5.4 && Math.abs(y) < 0.7 && z > 17.5 + bob && z < 23.0 + bob && (Math.round(z) % 2 === 0)) return brass;
        return pNavy;
      });
      S.box(7.4, 0, 15.3 + bob, 1.0, 1.9, 1.4, brass);
      // Gold badge on chest (+y left chest)
      S.ell(7.1, 3.2, 23.0 + bob, 0.9, 1.5, 1.6, Math.sin(ph * 4) > 0.7 ? badgeHi : brass);
    }, true);
  
    // Foreground-left arm (+y) relaxed along side
    S.grp(() => {
      S.seg([0, 7.8, 25.5 + bob], [2.4, 10.2, 16.8 + bob], 2.5, 2.2, pNavy);
      S.ball([2.8, 10.6, 15.8 + bob], 2.0, gloveP);
    }, true);
  
    // Right arm (-y) raised in crisp animated salute to cap visor!
    S.at(Rx(-0.08 + sal), [0, -7.8, 25.5 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.seg([0, -7.8, 25.5 + bob], [2.5, -13.5, 31.0 + bob], 2.5, 2.2, pNavy);
        S.seg([2.5, -13.5, 31.0 + bob], [7.2, -7.2, 39.2 + bob], 2.3, 2.0, pNavy);
        S.ell(8.2, -5.8, 40.2 + bob, 2.4, 1.5, 1.2, gloveP);
      }, true);
    });
  
    // Head & smile
    S.grp(() => {
      S.ell(0.5, 0, 34.8 + bob, 7.5, 8.0, 7.4, skinP);
      S.ell(-2.4, 0, 35.8 + bob, 6.2, 8.4, 6.8, hairP);
      S.ell(1.4, 7.4, 34.8 + bob, 3.0, 1.9, 4.0, hairP);
      S.ell(1.4, -7.4, 34.8 + bob, 3.0, 1.9, 4.0, hairP);
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([7.8, 2.9, 34.4 + bob], eyeRows, ecP, 6);
    S.stamp([7.8, -2.9, 34.4 + bob], eyeRows, ecP, 6);
    S.stamp([8.0, 4.5, 32.2 + bob], ["CC"], ecP, 6);
    S.stamp([8.0, -4.5, 32.2 + bob], ["CC"], ecP, 6);
    S.stamp([8.1, 0, 31.8 + bob], ["K..K", ".KK."], ecP, 6);
  
    // Peaked police cap tilted slightly back so both eyes smile clearly!
    S.at(Ry(-0.15), [0, 0, 41.2 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.cyl(0, 0, 40.6 + bob, 43.4 + bob, 8.3, 8.6, pDark, (x, y, z) => z < 41.8 + bob ? brass : pDark);
        S.cone(0, 0, 43.2 + bob, 47.4 + bob, 8.8, 10.6, pNavy, null, 14);
        S.oval(5.8, 0, 40.0 + bob, 41.0 + bob, 4.8, 7.0, pDark, null, 12);
        S.ell(9.2, 0, 44.0 + bob, 1.0, 2.2, 2.4, Math.sin(ph * 4 + 1) > 0.7 ? badgeHi : brass);
      }, true);
    });
  
    // Sparkling gold glint stars
    S.tw(t, 8, [10.4, -0.5, 45.2 + bob], hx("#fff3a0"), 48);
    S.tw(t, 28, [8.6, 5.2, 24.5 + bob], hx("#fff3a0"), 48);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_police_officer_iso;
},
function(){
const char_firefighter_hero_iso = (() => {
  // 消防士さん　12fps・48コマ（アイソメトリック立体）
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

  OX = 38; OY = 66; K = 1.09;
  const bunker = ramp("#3a4152", 0.50, "#171926", "#7482a0", 0.22);
  const refl = ramp("#f4db42", 0.34, "#7a5e18", "#fffca8", 0.34);
  const fRed = ramp("#db3135", 0.48, "#471124", "#ff968a", 0.26);
  const visor = ramp("#b4d8f2", 0.38, "#3e587d", "#ffffff", 0.35);
  const skinF = skinRamp("#f4be9c");
  const bootF = ramp("#2c2530", 0.50, "#110d17", "#655870", 0.20);
  const hoseC = ramp("#d9d5c8", 0.34, "#666270", "#ffffff", 0.26);
  const nozzle = ramp("#a5b2c6", 0.44, "#3b4260", "#eef6ff", 0.32);
  const waterC = hx("#5fd4ff");
  const waterHi = hx("#eefcff");
  const ecF = { K: hx("#251728"), W: WHITE };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const recoil = Math.sin(ph * 4) * 0.6;
    const bob = Math.sin(ph * 2) * 0.4;
    const blink = t === 20 || t === 21;
  
    // Heavy boots & bunker trousers with yellow reflective bands
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.ell(1.4, s * 4.4, 2.2, 3.8, 2.8, 2.0, bootF);
        S.cyl(0, s * 4.4, 2.4, 14.5, 3.2, 3.1, bunker, (x, y, z) => z > 6.8 && z < 8.6 ? refl : bunker);
      }, true);
    }
  
    // Bunker coat with bold reflective yellow stripes
    S.grp(() => {
      S.cone(0, 0, 10.5 + bob, 27.6 + bob, 9.2, 7.6, bunker, (x, y, z) => {
        if ((z > 13.0 + bob && z < 15.0 + bob) || (z > 20.5 + bob && z < 22.2 + bob)) return refl;
        if (x > 5.0 && Math.abs(y) < 1.2 && z > 15.0 + bob) return nozzle;
        return bunker;
      }, 16);
      S.ell(0, 8.6, 25.0 + bob, 3.4, 2.8, 2.8, bunker);
      S.ell(0, -8.6, 25.0 + bob, 3.4, 2.8, 2.8, bunker);
    }, true);
  
    // Arms gripping thick water hose + metal nozzle forward-left (+x, +y)
    S.grp(() => {
      S.seg([0, 8.2, 24.5 + bob], [7.2, 6.2, 18.5 + bob], 2.8, 2.4, bunker, (x, y, z) => z < 20.8 + bob && z > 19.2 + bob ? refl : bunker);
      S.seg([0, -8.2, 24.5 + bob], [7.6, -0.5, 19.0 + bob], 2.8, 2.4, bunker);
      S.ball([8.2, 4.8, 18.2 + bob], 2.2, bootF);
      S.ball([8.8, 0.2, 18.8 + bob], 2.2, bootF);
    }, true);
    S.grp(() => {
      S.chain([
        [-8.5, 11.2, 10.5],
        [-2.5, 12.2, 13.5],
        [4.5, 9.2, 16.5],
        [9.5 + recoil, 3.8, 18.4 + bob]
      ], 1.9, 1.8, hoseC);
      S.seg([9.5 + recoil, 3.8, 18.4 + bob], [14.5 + recoil, 2.2, 19.2 + bob], 2.1, 1.4, nozzle);
    }, true);
  
    // Head & determined smile (eyes well below raised visor!)
    S.grp(() => {
      S.ell(0.6, 0, 35.0 + bob, 7.6, 8.2, 7.6, skinF);
    }, true);
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([8.0, 2.9, 33.8 + bob], eyeRows, ecF, 6);
    S.stamp([8.0, -2.9, 33.8 + bob], eyeRows, ecF, 6);
    S.stamp([8.2, 0, 31.2 + bob], ["K..K", ".KK."], ecF, 6);
  
    // Classic red firefighter helmet perched high with visor angled above eyes
    S.at(Ry(-0.18), [0, 0, 42.6 + bob], [0, 0, 0], () => {
      S.grp(() => {
        S.cone(-1.0, 0, 41.8 + bob, 43.4 + bob, 11.4, 9.8, fRed, null, 12);
        S.ell(0, 0, 44.4 + bob, 8.6, 9.0, 5.8, fRed);
        S.box(0, 0, 49.0 + bob, 6.0, 1.3, 2.0, fRed);
        S.box(7.8, 0, 45.2 + bob, 1.2, 2.6, 2.6, refl);
        S.box(8.0, 0, 41.8 + bob, 1.3, 5.0, 1.1, visor);
      }, true);
    });
  
    // Sparkling animated water spray droplets shooting from nozzle!
    for (let i = 0; i < 6; i++) {
      const u = ((t / 12) + i / 6) % 1;
      const wx = 15.2 + recoil + u * 11.5;
      const wy = 1.8 - u * 2.5 + Math.sin(u * 6 + i * 2) * (1.2 + u * 2.8);
      const wz = 19.6 + bob + u * 2.8 - u * u * 3.8 + Math.cos(u * 7 + i) * 1.1;
      S.puff3([wx, wy, wz], u < 0.35 ? 1 : (u < 0.72 ? 2 : 1), u < 0.4 ? waterHi : waterC, hx("#2b82b8"));
    }
    S.tw(t, 4, [21.0, 1.0, 23.0 + bob], hx("#e6faff"), 24);
    S.tw(t, 16, [24.0, -1.5, 19.5 + bob], hx("#e6faff"), 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_firefighter_hero_iso;
},
function(){
const char_basketball_player_iso = (() => {
  // バスケ選手　12fps・48コマ（アイソメトリック立体）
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
  const jersey = ramp("#dc323c", 0.48, "#471124", "#ff9692", 0.24);
  const trimW = ramp("#f8f6f2", 0.28, "#7c729c", "#ffffff", 0.34);
  const skinB = skinRamp("#e29f74");
  const hairB2 = ramp("#281e2c", 0.45, "#110c16", "#5a4d68", 0.20);
  const bball = ramp("#ed7823", 0.46, "#5c2010", "#ffd085", 0.26);
  const seam = flat("#2b161b");
  const sneaker = ramp("#dc323c", 0.48, "#471124", "#ffffff", 0.28);
  const ecB = { K: hx("#251728"), W: WHITE, C: hx("#ff8e8e") };
  
  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    // 4 fast rhythmic dribbles per 48 frames
    const dp = (t % 12) / 12;
    const ballBounce = Math.abs(Math.sin(dp * Math.PI));
    const ballZ = 3.8 + ballBounce * 15.0;
    const squat = Math.sin(ph * 2) * 0.7 + (dp < 0.15 || dp > 0.85 ? -1.2 : 0.4);
    const armPush = ballBounce * 5.0;
    const blink = t === 24 || t === 25;
  
    // Athletic stance legs & red-white sneakers
    for (const s of [-1, 1]) {
      S.grp(() => {
        const y = s * 5.2, x = s > 0 ? 1.5 : -1.2;
        S.ell(x + 1.8, y, 2.0, 4.0, 2.6, 1.9, sneaker, (px, py, pz) => pz < 1.2 ? trimW : sneaker);
        S.cyl(x, y, 2.4, 5.2, 2.5, 2.4, trimW);
        S.cyl(x, y, 5.0, 14.0 + squat * 0.5, 2.3, 2.6, skinB);
      }, true);
    }
  
    // Crimson basketball shorts with white stripe
    S.grp(() => {
      S.cone(0, 0, 11.2 + squat, 18.8 + squat, 8.8, 7.2, jersey, (x, y, z) => {
        if (z < 12.6 + squat || Math.abs(y) > 7.8) return trimW;
        return jersey;
      }, 16);
    }, true);
  
    // Sleeveless crimson jersey with white trim & number #7 stamp
    S.grp(() => {
      S.cyl(0, 0, 18.0 + squat, 28.6 + squat, 7.2, 7.6, jersey, (x, y, z) => {
        if (z > 26.8 + squat || Math.abs(y) > 6.6) return trimW;
        return jersey;
      });
    }, true);
    S.stamp([7.5, 0.2, 23.0 + squat], [
      "WWWWW",
      "...WW",
      "..WW.",
      ".WW..",
      ".WW.."
    ], ecB, 6);
  
    // Foreground-left arm (+y) out for balance
    S.grp(() => {
      S.seg([0, 7.8, 26.8 + squat], [4.2, 12.8, 22.8 + squat], 2.4, 2.1, skinB);
      S.ball([5.0, 13.6, 22.2 + squat], 2.1, skinB);
    }, true);
  
    // Right arm (-y) dribbling basketball rhythmically!
    S.grp(() => {
      S.seg([0, -7.8, 26.8 + squat], [6.2, -12.2, 20.5 + squat + armPush * 0.45], 2.4, 2.1, skinB);
      S.ball([6.8, -12.8, 19.6 + squat + armPush * 0.7], 2.2, skinB);
    }, true);
  
    // Orange ribbed basketball bouncing & squashing on floor
    S.grp(() => {
      const sq = dp < 0.08 || dp > 0.92 ? 1.18 : 1.0;
      const rz = dp < 0.08 || dp > 0.92 ? 0.80 : 1.0;
      S.ell(8.4, -14.2, ballZ, 5.2 * sq, 5.2 * sq, 5.2 * rz, bball, (x, y, z) => {
        if (Math.abs(z - ballZ) < 0.5 || Math.abs(y + 14.2) < 0.5 || Math.abs(x - 8.4) < 0.5) return seam;
        return bball;
      });
    }, true);
  
    // Head, headband & spiky dark hair (eyes bright & clear below headband)
    S.grp(() => {
      S.ell(0.5, 0, 35.8 + squat, 7.6, 8.2, 7.5, skinB);
      S.cyl(0.2, 0, 40.2 + squat, 42.2 + squat, 8.3, 8.2, trimW, (x, y, z) => z > 40.8 + squat && z < 41.6 + squat ? jersey : trimW);
      S.ell(-1.0, 0, 43.4 + squat, 7.4, 8.2, 3.8, hairB2);
      for (const [hx2, hy2, hz2] of [[2, 4.5, 46.4], [-1, 0, 47.8], [2.5, -4.5, 46.2], [-4.5, 3.0, 45.4], [-4.5, -3.0, 45.4]]) {
        S.cone(hx2, hy2, hz2 - 3.2 + squat, hz2 + 2.6 + squat, 2.8, 0.4, hairB2, null, 8);
      }
    }, true);
  
    const eyeRows = blink ? ["KKK"] : ["KW", "KK", "KK"];
    S.stamp([8.0, 2.9, 34.4 + squat], eyeRows, ecB, 6);
    S.stamp([8.0, -2.9, 34.4 + squat], eyeRows, ecB, 6);
    S.stamp([8.1, 0, 31.8 + squat], ["K..K", ".WW."], ecB, 6);
  
    // Tiny bounce dust puff on dribble impact
    if (dp < 0.18 || dp > 0.88) {
      S.puff3([7.8, -10.5, 1.8], 1, hx("#f4f6fc"), hx("#a0acc4"));
      S.puff3([8.2, -17.0, 1.8], 1, hx("#f4f6fc"), hx("#a0acc4"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_basketball_player_iso;
}
]);
