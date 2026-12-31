window.pixelBatch("8011-iso",[
function(){
const bg_moroccan_blue_alley_iso = (() => {
  // 壁も階段も澄んだ青に染まる路地景　12fps・48コマ
  const K = 0.728, OX = 40, OY = 54;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const SKY = ramp("#62b6ee", 0.4), DEEP = ramp("#2d5fc4", 0.45), STEP = ramp("#4a8ce0", 0.45), STEPT = ramp("#8cc8f4", 0.3), LIME = ramp("#e8f4ff", 0.35);
  const DOOR = ramp("#1d3a80", 0.45), STUD = flat("#e8c058"), DARK = flat("#172450"), SUNNY = flat("#fdf6dc");
  const POT = ramp("#d6503c", 0.55), LEAF = ramp("#3f9a4c", 0.5), LEAF2 = ramp("#72bc4a", 0.45), BLOOM = ramp("#ff5d7a"), YEL = ramp("#ffd04a");
  const inArch = (u, z, w, z0, spring) => Math.abs(u) < w && z > z0 && (z < spring || Math.hypot(u, z - spring) < w);
  function pot(S, x, y, z, k) { S.edge(() => { S.cyl(x, y, z, z + 4, 1.7, 2.6, POT); S.cyl(x, y, z + 3.2, z + 4.6, 2.9, 2.9, POT); }); }
  function still(S) {
    // 石畳
    S.edge(() => S.box(-22, 22, -22, 22, -4, 0, DEEP, (x, y, z, i, nz) => {
      if (nz < 0.5) return z < -1.2 ? DOOR : STEP;
      const row = Math.floor((y + 40) / 5);
      return (y + 40) % 5 < 0.8 || (x + 40 + (row % 2) * 3) % 7 < 0.8 ? STEP : STEPT;
    }));
    // 右奥の壁とアーチ扉
    S.edge(() => S.box(-22, 22, -22, -15, 0, 43, SKY, (x, y, z, i, nz) => {
      if (nz > 0.5 || z > 40.8) return LIME;
      if (y > -15.4) {
        const u = x - 3;
        if (inArch(u, z, 6.6, 14.5, 27)) {
          if (Math.abs(u) < 0.6) return DARK;
          if ((Math.floor(z) % 5 === 0) && (Math.abs(Math.abs(u) - 3.5) < 0.8)) return STUD;
          if (Math.abs(u - 1.8) < 0.8 && Math.abs(z - 22) < 1.2) return STUD;
          return DOOR;
        }
        if (inArch(u, z, 9.4, 13, 27)) return (Math.floor((Math.atan2(z - 27, u) + 4) * 3.4) + Math.floor(z / 3) * (z < 27 ? 1 : 0)) % 2 ? LIME : STEPT;
      }
      if (z < 16) return DEEP;
      return (Math.floor(x * 1.3) * 7 + Math.floor(z) * 13 + 500) % 31 === 0 ? STEPT : SKY;
    }));
    // 左奥の壁と窓
    S.edge(() => S.box(-22, -15, -15, 19, 0, 35, SKY, (x, y, z, i, nz) => {
      if (nz > 0.5 || z > 32.8) return LIME;
      if (x > -15.4) {
        const u = y - 2;
        if (inArch(u, z, 4.6, 17, 24)) return Math.abs(u) < 0.6 || Math.abs(z - 22) < 0.6 ? LIME : DARK;
        if (inArch(u, z, 6.4, 15.6, 24)) return LIME;
      }
      return z < 13 + Math.sin(y * 0.7) * 0.6 ? DEEP : SKY;
    }));
    S.box(-15, -12.5, -5, 9, 14.5, 16, LIME);
    // 石段
    for (let k = 0; k < 6; k++) S.edge(() => S.box(-7, 13, -15, 10 - k * 4.4, k * 2.4, (k + 1) * 2.4, STEP, (x, y, z, i, nz) => {
      if (nz > 0.5) return x + y * 0.8 > -3 && x + y * 0.8 < 5 ? SUNNY : STEPT;
      return z > (k + 1) * 2.4 - 0.8 ? LIME : STEP;
    }));
    pot(S, -10, 14, 0); pot(S, 17, 10, 0); pot(S, -4, 0, 7.2); pot(S, 11, -9, 12); pot(S, -13, 2, 16);
    S.chain([[-15, 14, 30], [-12.5, 14, 29]], 0.8, 0.8, DARK);
    S.path([[-12.5, 14, 29], [-12.5, 14, 24]], DARK[0], 2);
    pot(S, -12.5, 14, 19);
  }
  function move(t, S) {
    const spots = [[-10, 14, 4, 0.75], [17, 10, 4, 0.75], [-4, 0, 11.2, 0.6], [11, -9, 16, 0.6], [-13, 2, 20, 0.6], [-12.5, 14, 23, 0.6]];
    spots.forEach(([x, y, z, s], n) => {
      const w = Math.sin(t * TAU / 24 + n * 1.4) * 1.3;
      S.edge(() => S.grp(() => {
        S.ell(x, y, z + 2 * s, 3.6 * s, 3.6 * s, 3 * s, LEAF);
        S.ball([x - 2.4 * s + w, y + 1.5 * s, z + 3.6 * s], 2 * s, LEAF2);
        S.ball([x + 2.6 * s + w, y - 1 * s, z + 3 * s], 1.9 * s, LEAF);
        S.ball([x + w * 1.2, y, z + 5.4 * s], 2.1 * s, LEAF2);
      }));
      S.edge(() => {
        S.ball([x + w, y + 2.6 * s, z + 5 * s], 1.3, n % 3 === 2 ? YEL : BLOOM);
        S.ball([x - 2 + w, y + 1, z + 6 * s], 1.1, n % 3 === 2 ? YEL : BLOOM);
      });
    });
    S.tw(t, 3, [8, -2, 9.8], hx("#ffe98a"));
    S.tw(t, 19, [-3, 7, 2.6], hx("#ffe98a"));
    S.tw(t, 33, [3, -10, 14.6], hx("#ffe98a"));
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      S.dot([6 - i * 7, 2 + i * 5, 34 - u * 22], hx("#fdf6dc"), Math.round(Math.sin(u * TAU) * 2), 0);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_moroccan_blue_alley_iso;
},
function(){
const discus_throwing_cage_iso = (() => {
  // 緑の防護網が囲む陸上円盤投げ場　12fps・48コマ
  const K = 0.872, OX = 40, OY = 54;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TURF = ramp("#6cae52", 0.5), TURF2 = ramp("#5c9c48", 0.5), DIRT = ramp("#a0704a", 0.5), CONC = ramp("#b4b6c0", 0.45), LINE = ramp("#f8f8f4", 0.25);
  const POLE = ramp("#2f8a5a", 0.55), CAP = ramp("#e8eef0", 0.4), DISC = ramp("#4a4458", 0.5), GOLD = ramp("#f0c04a");
  const FLAG = [ramp("#e8483c"), ramp("#ffc83a"), ramp("#3f8ae0")];
  const ANG = [105, 145, 185, 225, 265, 305, 345].map(a => a * Math.PI / 180);
  const R = 19, TOP = 30;
  const oct = [[-25, -14], [-14, -25], [14, -25], [25, -14], [25, 14], [14, 25], [-14, 25], [-25, 14]];
  function still(S) {
    S.edge(() => S.prism("z", -4, 0, oct, DIRT, (x, y, z) => {
      if (z < -0.6) return z > -1.8 ? TURF2 : DIRT;
      const d = x + y, a = x - y;
      if (d > 14 && Math.abs(Math.abs(a) - d * 0.55) < 1.1) return LINE;
      return Math.floor((x - y + 60) / 7) % 2 ? TURF : TURF2;
    }));
    S.edge(() => S.cyl(0, 0, 0, 1.4, 12, 12, CONC, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z > 1 && r > 10.4) return LINE;
      return z > 1 && Math.abs(x + y) < 0.8 ? LINE : CONC;
    }));
    for (const a of ANG) S.edge(() => {
      const x = Math.cos(a) * R, y = Math.sin(a) * R;
      S.cyl(x, y, 0, TOP, 1.4, 1.3, POLE);
      S.ball([x, y, TOP + 0.5], 1.7, CAP);
    });
    S.edge(() => S.cyl(3, 4, 1.4, 3.4, 4.2, 4.2, DISC, (x, y, z) => (z > 3 && Math.hypot(x - 3, y - 4) < 1.8 ? GOLD : DISC)));
  }
  function move(t, S) {
    const MESH = hx("#5cb47c"), ROPE = hx("#2f7a52"), TOPC = hx("#ffffff");
    const at = (i, u, z) => {
      const a = ANG[i] + (ANG[i + 1] - ANG[i]) * u;
      const wave = Math.sin(Math.PI * u) * Math.sin(t * TAU / 24 - i * 1.1 - z * 0.12) * 2.2 * (0.35 + z / TOP * 0.65);
      const r = R * (1 - 0.04 * Math.sin(Math.PI * u)) + wave;
      return [Math.cos(a) * r, Math.sin(a) * r, z - Math.sin(Math.PI * u) * 1.4];
    };
    for (let i = 0; i < ANG.length - 1; i++) {
      for (const u of [0.33, 0.67]) S.path([at(i, u, 2), at(i, u, 11), at(i, u, 20), at(i, u, TOP - 1)], MESH, 1);
      for (const z of [2, 9, 16, 23, TOP - 1]) S.path([0, 0.25, 0.5, 0.75, 1].map(u => at(i, u, z)), z > TOP - 2 ? TOPC : z < 3 ? ROPE : MESH, 1);
      S.wire([0, 0.25, 0.5, 0.75, 1].map(u => at(i, u, TOP)), ROPE, 0);
    }
    [1, 3, 5].forEach((i, n) => {
      const x = Math.cos(ANG[i]) * R, y = Math.sin(ANG[i]) * R;
      S.chain([[x, y, TOP], [x, y, TOP + 9]], 0.8, 0.8, CAP);
      const a = Math.sin(t * TAU / 16 + n * 2) * 0.35;
      S.rot(mul(Rz(-Math.PI / 4 + a), Ry(Math.sin(t * TAU / 12 + n) * 0.12)), [x, y, TOP + 6]);
      S.edge(() => S.prism("y", y - 0.7, y + 0.7, [[x + 0.5, TOP + 3], [x + 9, TOP + 6], [x + 0.5, TOP + 9.5]], FLAG[n]));
      S.end();
    });
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return discus_throwing_cage_iso;
},
function(){
const japanese_hanten_padded_iso = (() => {
  // 藍染め格子が温かな冬の中綿半纏　12fps・48コマ
  const K = 0.935, OX = 38, OY = 64;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const NAVY = ramp("#34529a", 0.55), LINE = ramp("#8fb0e8", 0.4), DEEP = ramp("#253a72", 0.5), VELVET = ramp("#2b2533", 0.55), VHI = flat("#6a5c7c");
  const LINING = ramp("#c94a44"), CORD = ramp("#3a3346", 0.5), KNOT = ramp("#d84a40"), WOOD = ramp("#a8703e", 0.55), GOLD = ramp("#e6b84a");
  const check = (x, z) => {
    const u = ((x + 100) % 4.6) < 1.1, v = ((z + 100) % 4.6) < 1.1;
    return u && v ? LINE : u || v ? NAVY : DEEP;
  };
  function still(S) {
    // 衣桁
    for (const x of [-15, 15]) {
      S.edge(() => S.box(x - 2, x + 2, -11, 3, 0, 3, WOOD));
      S.edge(() => S.cyl(x, -7, 3, 45, 1.5, 1.5, WOOD));
      S.ball([x, -7, 46], 2.2, GOLD);
    }
    S.edge(() => S.chain([[-23, -7, 42], [23, -7, 42]], 1.6, 1.6, WOOD));
    for (const x of [-24, 24]) S.ball([x, -7, 42], 2, GOLD);
    S.chain([[-15, -7, 8], [15, -7, 8]], 1.2, 1.2, WOOD);
  }
  function move(t, S) {
    const w = Math.sin(t * TAU / N * 2);
    // 袖
    for (const s of [-1, 1]) {
      S.rot(Ry(s * 0.07 * Math.sin(t * TAU / 24 + (s < 0 ? 0 : 1.3))), [s * 10, 0, 40]);
      const q = [[s * 8, 42], [s * 17, 40.5], [s * 26, 36], [s * 24, 19], [s * 19, 17], [s * 9, 22]];
      S.edge(() => S.prism("y", -3.5, 0.5, q, NAVY, (x, y, z) => {
        const u = Math.abs(x);
        if (u - (z - 20) * 0.12 > 22.4) return VELVET;
        return check(x, z + u * 0.25);
      }));
      S.edge(() => S.chain([[s * 24, 0.5, 20], [s * 26, 0.5, 35]], 0.9, 0.9, VELVET));
      S.end();
    }
    // 身頃
    const body = [[-13, 6], [-9, 4], [9, 4], [13, 6], [10.5, 39], [7, 43], [-7, 43], [-10.5, 39]];
    S.edge(() => S.prism("y", -4, 3, body, NAVY, (x, y, z, i, nz) => {
      if (nz > 0.5) return NAVY;
      if (y > 2.6) {
        const c = z > 24 ? 2 + (z - 24) * 0.36 : 2;
        const a = Math.abs(x);
        if (z > 24 && a < c - 1.6) return z > 39 ? DEEP : LINING;
        if (a < c + 1.9) return Math.abs(a - c - 0.9) < 0.5 || (z <= 24 && Math.abs(x) < 0.5) ? VHI : VELVET;
        if (z < 7) return DEEP;
      }
      return check(x, z);
    }));
    // ふくらみの裾と衿
    S.edge(() => S.chain([[-11.5, 1.5, 6], [-7, 2, 4.6], [7, 2, 4.6], [11.5, 1.5, 6]], 1.9, 1.9, DEEP));
    S.edge(() => S.chain([[-6.5, 2, 43], [0, -1, 45], [6.5, 2, 43]], 2, 2, VELVET));
    // 前結び紐
    S.edge(() => {
      for (const s of [-1, 1]) {
        const end = [s * 4.5 + w * 2.2, 7, 9 + s];
        S.chain([[s * 3.5, 3.6, 24], [0, 4.6, 23]], 0.9, 0.9, KNOT);
        S.chain(bez([0, 4.8, 23], [s * 5, 6, 24], [s * 2 + w, 6.5, 16], end), 0.9, 0.9, KNOT);
        S.ball(end, 1.5, LINING);
      }
      S.ball([0, 5.4, 23], 1.8, KNOT);
    });
    S.tw(t, 8, [-8, 5, 36], hx("#ffd8a0"));
    S.tw(t, 32, [9, 5, 15], hx("#ffd8a0"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return japanese_hanten_padded_iso;
},
function(){
const mexican_champurrado_mug_iso = (() => {
  // とうもろこしとチョコの濃厚温飲料　12fps・48コマ
  const K = 0.819, OX = 40, OY = 61;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const CLAY = ramp("#c0603a", 0.55), RIM = ramp("#d8805080".slice(0, 7), 0.5), PLATE = ramp("#8a4232", 0.55), CREAM = ramp("#f4dfb4", 0.35), TEAL = ramp("#2f9a90");
  const CHOC = ramp("#5c2c20", 0.45), CHOC2 = flat("#8a4a2e"), FOAM = flat("#c98a5c"), FOAM2 = flat("#eec8a0"), DK = flat("#3c1c18");
  const CINN = ramp("#9a5228", 0.55), CINN2 = ramp("#d08a4c", 0.45), CORN = ramp("#f6c83c", 0.45), HUSK = ramp("#8cbc4a", 0.5), BAR = ramp("#6a3424", 0.5);
  const CX = -2, CY = -2;
  function still(S) {
    S.edge(() => S.cyl(0, 0, 0, 3, 21, 23, PLATE, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z > 2.6) return r > 20.4 ? CLAY : r > 19 ? CREAM : PLATE;
      return PLATE;
    }));
    S.edge(() => S.tube(CX, CY, 3, 30, 11.5, 14, 2.4, 26, CLAY, (x, y, z, inside, nz) => {
      if (inside) return CLAY;
      if (nz > 0.5) return RIM;
      const a = Math.atan2(y - CY, x - CX) * 14 / Math.PI;
      const zig = Math.abs(((a + 100) % 2) - 1) * 4;
      if (z > 12 + zig && z < 14.6 + zig) return CREAM;
      if (z > 9 && z < 10.6) return TEAL;
      if (z > 21 && z < 22.6) return TEAL;
      if (z > 24.4 && z < 27 && Math.abs(((a + 100) % 2) - 1) < 0.45) return CREAM;
      return CLAY;
    }));
    // 取っ手
    const h = (d, z) => [CX + d * 0.707, CY - d * 0.707, z];
    S.edge(() => S.chain(bez(h(12.5, 25), h(26, 28), h(25, 7), h(11.5, 10), 18), 2.4, 2.4, CLAY));
    // とうもろこしとチョコ
    S.edge(() => S.chain([[3, 17, 6], [15, 9, 6]], 3.4, 2, CORN, (x, y, z) => ((Math.floor(x * 0.8) + Math.floor(z * 0.8) + 40) % 2 ? CORN : CREAM)));
    S.edge(() => { S.chain([[2, 17.5, 5], [7, 19, 4]], 2.4, 0.9, HUSK); S.chain([[2, 17.5, 6], [6, 11.5, 4.4]], 2.4, 0.9, HUSK); });
    S.edge(() => S.box(14, 20, -6, 4, 3, 6, BAR, (x, y, z, i, nz) => (nz > 0.5 && (Math.abs(y + 1) < 0.6 || Math.abs(x - 17) < 0.6) ? CINN : BAR)));
  }
  function move(t, S) {
    const a = t * TAU / N;
    S.prism("z", 26, 26.4, circle(CX, CY, 11.2, 11.2, 24), CHOC, (x, y) => {
      const u = x - CX, v = y - CY, r = Math.hypot(u, v), an = Math.atan2(v, u);
      const s = ((an * 2 / Math.PI + r * 0.28 - t / 12) % 2 + 2) % 2;
      if (r > 9.6) return FOAM;
      if (r < 6 && s < 0.55) return r < 3 ? FOAM2 : FOAM;
      return s > 1.5 ? CHOC2 : CHOC;
    });
    for (const [bx, by, p] of [[-7, 2, 0], [2, 4, 13], [-4, -8, 25], [-9, -3, 37]]) {
      const u = (t + p) % 24;
      if (u < 18) S.edge(() => S.ball([CX + bx * 0.9, CY + by * 0.9, 26], u < 6 ? 1 : u < 14 ? 1.7 : 1.3, ramp("#d89a6a", 0.4)));
    }
    const sw = Math.sin(a) * 0.8;
    S.edge(() => S.chain([[CX + 1, CY + 2, 24], [CX + 9 + sw, CY - 10 - sw, 44]], 2.1, 2.1, CINN, (x, y, z) => (z > 43 ? CINN2 : CINN)));
    S.line([CX + 2.4, CY + 2.6, 27], [CX + 9.6 + sw, CY - 8.6 - sw, 43.5], CINN2[2], 3);
    S.dot([CX + 9 + sw, CY - 10 - sw, 45.6], DK[0], 0, 0);
    S.steam([CX - 8, CY + 2, 32], 18, t, 0);
    S.steam([CX - 3, CY - 6, 34], 22, t, 2);
    S.steam([CX + 3, CY + 5, 31], 13, t, 4);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mexican_champurrado_mug_iso;
},
function(){
const tin_sparkling_wheel_gyro_iso = (() => {
  // 紐を引くと鉄輪で火花が散る円盤ゴマ　12fps・48コマ
  const K = 1.032, OX = 41, OY = 61;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const BLUE = ramp("#2f6ad0", 0.55), RED = ramp("#e03c38", 0.5), DRED = ramp("#a8243a", 0.45), GOLD = ramp("#f2c23c", 0.5), WHITE1 = ramp("#fff4dc", 0.25);
  const WOOD = ramp("#b87a44", 0.55), TIN = ramp("#c4ccda", 0.55), CORD = hx("#f4e4c4"), CORD2 = hx("#b89870");
  const C = [0, 0, 29], FACE = Rz(-Math.PI / 4);
  function still(S) {
    S.edge(() => S.cyl(0, 0, 0, 3, 13, 12, WOOD, (x, y, z) => (z > 2.6 && Math.abs(Math.hypot(x, y) - 8) < 0.7 ? GOLD : WOOD)));
    S.edge(() => S.cyl(0, 0, 3, 8, 3.6, 2.2, BLUE));
    S.ball([0, 0, 8.6], 2.4, GOLD);
    S.rot(FACE, [0, 0, 9]);
    // 青い鉄の丸枠
    const ring = [];
    for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; ring.push([Math.cos(a) * 19, 0, C[2] + Math.sin(a) * 19]); }
    S.edge(() => S.chain(ring, 2.5, 2.5, BLUE));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1]]) S.edge(() => S.ball([dx * 19, 0.6, C[2] + dz * 19], 3, GOLD));
    S.chain([[-18, -1.5, C[2]], [18, -1.5, C[2]]], 1, 1, TIN);
    S.end();
  }
  function move(t, S) {
    S.rot(FACE, [0, 0, 9]);
    // 回る赤いブリキ円盤
    const spin = t * TAU / 24;
    S.edge(() => S.prism("y", -0.5, 3, circle(0, C[2], 13.5, 13.5, 28), RED, (x, y, z) => {
      const u = x, v = z - C[2], r = Math.hypot(u, v), a = Math.atan2(v, u);
      if (y < 2.6) return DRED;
      if (r > 11.6) return ((a + spin * 0.5 + 10) % (TAU / 12)) < 0.2 ? WHITE1 : GOLD;
      if (r < 4.6) return GOLD;
      const s = ((a - spin * 2 + r * 0.16 + 20) % (TAU / 4));
      if (s < 0.34) return WHITE1;
      return s < 0.85 ? DRED : RED;
    }));
    S.edge(() => S.ell(0, 4, C[2], 2.8, 2, 2.8, TIN));
    S.end();
    // 引き紐と持ち手
    const sway = Math.sin(t * TAU / 24) * 1.6;
    const grip = [20, 6, 5 + sway * 0.3];
    S.wire(bez([3, 3, C[2] - 1], [12, 8, C[2] - 8], [14 + sway, 10, 14], grip), CORD, 2);
    S.wire(bez([3, 3, C[2] - 2], [12, 8, C[2] - 9], [14 + sway, 10, 13], grip), CORD2, 2);
    S.edge(() => S.chain([[17, 9, 3.5], [23, 3, 3.5]], 2.3, 2.3, WOOD));
    S.ball(grip, 1.8, RED);
    // 金の火花
    const Y1 = hx("#fff6b0"), Y2 = hx("#ffc63a"), Y3 = hx("#f07a20");
    const centre = S.scr(C);
    for (let i = 0; i < 18; i++) {
      const u = ((t + i * 7) % 12) / 12;
      const a = i * 2.39996 + Math.floor((t + i * 7) / 12) * 0.9;
      const r0 = 13 + u * 13;
      for (let k = 0; k < 3; k++) {
        const r = (r0 - k * 1.3) * K, x = Math.cos(a) * r * 1.1, y = Math.sin(a) * r + u * u * 4;
        if (k && u < 0.2) continue;
        S.dot(C, k === 0 ? (u < 0.4 ? Y1 : Y2) : k === 1 ? Y2 : Y3, Math.round(x), Math.round(y));
      }
      if (u < 0.17 && centre) S.star(C, 2, Y2, Math.round(Math.cos(a) * 15 * K), Math.round(Math.sin(a) * 14 * K));
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tin_sparkling_wheel_gyro_iso;
},
function(){
const murano_glass_candy_ornament_iso = (() => {
  // 縞がねじれるヴェネツィア硝子飴飾り　12fps・48コマ
  const K = 0.76, OX = 40, OY = 59;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const RED = ramp("#e8394a", 0.45), BLUE = ramp("#2f78e0", 0.45), YEL = ramp("#ffcc30", 0.45), GLASS = ramp("#bfeaf6", 0.35), GREEN = ramp("#3cc088", 0.4);
  const WOOD = ramp("#4a2c3c", 0.5), GOLD = ramp("#e8b848", 0.55), PINK = ramp("#ff8ac0", 0.4);
  const C = [0, 0, 27], FACE = Rz(-Math.PI / 4);
  const stripe = k => {
    const m = ((k % 6) + 6) % 6;
    return m < 1 ? RED : m < 2 ? GLASS : m < 3 ? YEL : m < 4 ? GLASS : m < 5 ? BLUE : GLASS;
  };
  function still(S) {
    S.edge(() => S.cyl(0, 0, 0, 4, 13, 12, WOOD, (x, y, z) => (z > 1 && z < 2.4 ? GOLD : WOOD)));
    S.edge(() => S.cyl(0, 0, 4, 9, 4, 2, GOLD));
    S.edge(() => S.chain([[0, 0, 9], [0, 0, 14]], 1.4, 1.4, GOLD));
  }
  function move(t, S) {
    const bob = Math.sin(t * TAU / N) * 1.2;
    S.rot(mul(FACE, Ry(-0.2 + 0.05 * Math.sin(t * TAU / N))), C, [0, 0, bob]);
    const turn = t * 6 / 24;
    // 胴（ねじれ縞）
    S.edge(() => S.ell(0, 0, C[2], 16, 11.5, 11.5, GLASS, (x, y, z) => {
      const a = Math.atan2(z - C[2], y);
      return stripe(Math.floor(a * 6 / TAU + x * 0.2 - turn));
    }));
    // 両端のねじりと広がり
    for (const s of [-1, 1]) {
      S.edge(() => S.ell(s * 17, 0, C[2], 3, 4.2, 4.2, GOLD));
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + s * turn * 0.5;
        const tip = [s * 27, Math.cos(a + 0.9) * 8.5, C[2] + Math.sin(a + 0.9) * 8.5];
        const mid = [s * 22, Math.cos(a + 0.35) * 3.6, C[2] + Math.sin(a + 0.35) * 3.6];
        S.edge(() => S.chain([[s * 18, Math.cos(a) * 2, C[2] + Math.sin(a) * 2], mid, tip], 2, 2.8, [RED, GLASS, YEL, GLASS, BLUE, GLASS][i]));
      }
    }
    // 走る光沢
    const sweep = -26 + ((t * 2) % 48) * 1.1;
    for (let k = -8; k <= 8; k++) {
      const x = sweep + k * 0.45, z = C[2] + k * 0.8;
      const q = 1 - (x * x) / 256 - ((z - C[2]) * (z - C[2])) / 132;
      if (q <= 0.04) continue;
      const y = 11.5 * Math.sqrt(q);
      S.line([x, y, z], [x + 0.6, y, z], hx("#ffffff"), 2.5);
    }
    S.path([[-10, 6.8, C[2] + 6], [-6, 7.2, C[2] + 7.6], [-1, 7.4, C[2] + 8.6]], hx("#ffffff"), 4);
    S.dot([-12, 7, C[2] + 3], hx("#ffffff"), 0, 0);
    S.end();
    const hues = ["#ff5c7a", "#ffb030", "#ffe850", "#54d890", "#48b8ff", "#a878ff"];
    [[-20, 8, 40], [16, -12, 42], [22, 10, 22], [-12, 20, 14], [2, -18, 46], [-24, -2, 24]].forEach((p, i) => S.tw(t, i * 8, p, hx(hues[i])));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return murano_glass_candy_ornament_iso;
},
function(){
const raw_indigo_vat_foam_iso = (() => {
  // 紫青の泡の花が咲く藍甕の染液素材　12fps・48コマ
  const K = 0.868, OX = 43, OY = 61;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const CLAY = ramp("#a8623e", 0.55), CLAY2 = ramp("#c88858", 0.5), GLAZE = ramp("#34508c", 0.5), WOOD = ramp("#a8784a", 0.55);
  const INK = flat("#1c2262"), INK2 = flat("#2c3890"), INK3 = flat("#4a5cc0"), CLOTH = ramp("#2a4aa8", 0.5), CLOTH2 = ramp("#6c90d8", 0.4);
  const BUB = [ramp("#5a52c0", 0.45), ramp("#7a62d4", 0.45), ramp("#9a82ea", 0.4), ramp("#b8a8f8", 0.35)];
  function still(S) {
    // 素焼きの甕
    S.edge(() => S.ell(0, 0, 17, 21, 21, 19, CLAY, (x, y, z) => {
      if (z > 24.5 && z < 27) return GLAZE;
      const a = Math.atan2(y, x) * 18 / Math.PI;
      if (Math.abs(z - 18 - Math.abs(((a + 100) % 2) - 1) * 3.4) < 0.9) return CLAY2;
      if (z > 11 && z < 12.4) return CLAY2;
      return (Math.floor(x * 1.1) * 13 + Math.floor(z * 1.4) * 7 + Math.floor(y) * 3 + 900) % 37 === 0 ? CLAY2 : CLAY;
    }, [0, 0, 1, 30]));
    S.edge(() => S.cyl(0, 0, 0, 3, 11.5, 13, CLAY));
    S.edge(() => S.tube(0, 0, 29, 35, 16.6, 18.4, 3.2, 31, CLAY, (x, y, z, inside, nz) => (inside ? (nz > 0.9 ? INK : CLAY) : nz > 0.5 ? CLAY2 : CLAY)));
    // 掛けた染め布
    const d = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    S.edge(() => S.chain([d(-0.42, 15, 35.5), d(-0.42, 19, 36), d(-0.42, 21.5, 31), d(-0.42, 23, 20), d(-0.42, 23, 14)], 2.2, 2.8, CLOTH, (x, y, z) => (z < 17 && z > 14.6 ? CLOTH2 : CLOTH)));
    S.edge(() => S.chain([[-16, 8, 36], [-26, 13, 47]], 1.4, 1.6, WOOD));
  }
  function move(t, S) {
    S.prism("z", 31, 31.4, circle(0, 0, 14, 14, 26), INK, (x, y) => {
      const r = Math.hypot(x, y), w = ((r - t * 0.25) % 6 + 6) % 6;
      return w < 1 && r > 8 ? INK3 : r > 11.5 ? INK2 : INK;
    });
    // 中央の泡の花
    const br = i => 1 + 0.09 * Math.sin(t * TAU / 24 + i * 1.7);
    S.edge(() => S.ell(0, 0, 35, 8, 8, 6, BUB[1]));
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.2;
      S.edge(() => S.ball([Math.cos(a) * 7.4, Math.sin(a) * 7.4, 35.8], 3.3 * br(i), BUB[i % 2 ? 2 : 0]));
    }
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU + 0.6;
      S.edge(() => S.ball([Math.cos(a) * 4, Math.sin(a) * 4, 40.8], 3 * br(i + 3), BUB[i % 2 ? 3 : 2]));
    }
    S.edge(() => S.ball([0, 0, 44.6], 3 * br(9), BUB[3]));
    for (const [a, p] of [[0.3, 0], [1.3, 7], [2.2, 17], [3.1, 3], [4.0, 20], [5.0, 11], [5.7, 15]]) {
      const u = (t + p) % 24;
      if (u >= 20) { for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3]]) S.dot([Math.cos(a) * 12, Math.sin(a) * 12, 33], hx("#b8a8f8"), dx, dy); continue; }
      S.edge(() => S.ball([Math.cos(a) * 12, Math.sin(a) * 12, 31.4 + u * 0.08], 0.9 + u * 0.09, BUB[2]));
    }
    S.tw(t, 9, [-2, 2, 47], hx("#d8c8ff"));
    S.tw(t, 33, [6, 4, 41], hx("#d8c8ff"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return raw_indigo_vat_foam_iso;
},
function(){
const indian_bansuri_flute_iso = (() => {
  // 赤金糸を巻いたインドの竹横笛バンスリ　12fps・48コマ
  const K = 0.76, OX = 41, OY = 58;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const BAM = ramp("#d8922e", 0.55), NODE = ramp("#a86420", 0.5), RED = ramp("#d8323c", 0.5), GOLD = ramp("#f4c83c", 0.45);
  const HOLE = flat("#3a1c14"), LIP = flat("#f8d890"), WOOD = ramp("#7a4a3c", 0.55), CUSH = ramp("#3c6a9c", 0.5);
  const C = [0, 0, 22], L = 30;
  const BEND = mul(Rz(-Math.PI / 4), Ry(-0.42));
  const tip = x => {
    const rel = [x, 0, 0];
    return [0, 1, 2].map(r => BEND[r * 3] * rel[0] + C[r]);
  };
  function still(S) {
    // 受け台
    for (const s of [-1, 1]) {
      const p = tip(s * 17);
      S.edge(() => S.cyl(p[0], p[1], 0, 2.6, 6.5, 6, WOOD));
      S.edge(() => S.cyl(p[0], p[1], 2.6, p[2] - 5, 2.2, 1.8, WOOD));
      S.edge(() => S.ball([p[0], p[1], p[2] - 4.6], 2.8, CUSH));
    }
    S.rot(BEND, C);
    const ring = (x0, x1, r, m, pat) => S.prism("x", x0, x1, circle(0, C[2], r, r, 16), m, pat);
    S.edge(() => ring(-L, L, 4, BAM, (x, y, z) => {
      for (const n of [-25.5, 25]) if (Math.abs(x - n) < 0.7) return NODE;
      const nz = (z - C[2]) / 4, ny = y / 4;
      const up = nz * 0.62 + ny * 0.78;
      for (let i = 0; i < 7; i++) if (Math.abs(x - (-9 + i * 4.4)) < 0.85 && up > 0.9) return HOLE;
      if (Math.abs(x + 18) < 1.8 && up > 0.8) return HOLE;
      return nz > 0.5 && nz < 0.86 && x > -22 && x < 20 ? LIP : BAM;
    }));
    for (const b of [-22, -13, 21]) {
      S.edge(() => ring(b - 2.2, b + 2.2, 4.7, RED, x => (Math.abs(x - b) < 0.65 ? GOLD : RED)));
    }
    S.edge(() => ring(-L - 1.6, -L + 0.6, 4.6, GOLD));
    S.edge(() => ring(L - 0.6, L + 1.6, 4.6, GOLD));
    // 垂れ飾り
    S.end();
    const p = tip(21);
    S.chain([[p[0], p[1] + 3, p[2] - 3], [p[0] + 1, p[1] + 6, p[2] - 9]], 0.8, 0.8, RED);
    S.edge(() => S.ell(p[0] + 1.2, p[1] + 6.4, p[2] - 12, 2, 2, 3.4, GOLD));
  }
  function move(t, S) {
    const mouth = tip(-18);
    const tone = [ramp("#ffdc50", 0.4), ramp("#ffc040", 0.4), ramp("#fff098", 0.3)];
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const dx = Math.round(Math.sin(u * TAU * 1.3 + i) * 4 + u * 20), dy = Math.round(-6 - u * 20);
      const r = u < 0.15 ? 1 : u < 0.8 ? 2 : 1;
      S.orb(mouth, r, tone[i % 3], dx, dy);
      if (u >= 0.15 && u < 0.8 && i % 2 === 0) {
        for (let k = 1; k <= 6; k++) S.dot(mouth, OUT, dx + r + 1, dy - k);
        for (let k = 0; k < 3; k++) S.dot(mouth, hx("#ffc040"), dx + r + 2 + k, dy - 6 + k);
      }
    }
    S.rot(BEND, C);
    const s = -28 + ((t * 2) % 96) * 0.9;
    if (s < 26) S.line([s, 0.5, C[2] + 4], [s + 3, 0.5, C[2] + 4], hx("#fffbe0"), 3);
    S.tw(t, 14, [21, 3, C[2] + 4], hx("#ffe878"));
    S.tw(t, 38, [-30, 2, C[2] + 4], hx("#ffe878"));
    S.end();
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return indian_bansuri_flute_iso;
},
function(){
const copper_egg_whisk_bowl_iso = (() => {
  // 銅の丸ボウルと泡立つメレンゲ鉢　12fps・48コマ
  const K = 0.718, OX = 40, OY = 53;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const COP = ramp("#d0704a", 0.6), COPL = ramp("#eca078", 0.45), COPD = ramp("#a8503c", 0.5), MER = ramp("#f6f2ee", 0.44), MERI = ramp("#dcd2e6", 0.42);
  const STEEL = ramp("#b8c2d6", 0.6), GRIP = ramp("#5a8ac0", 0.5), CLOTH = ramp("#e8e0cc", 0.4), BAND = ramp("#c8483c", 0.45), EGG = ramp("#f0c090", 0.45), YOLK = flat("#ffc02c");
  const RIM = 24;
  function still(S) {
    S.edge(() => S.box(-23, 23, -23, 23, 0, 1.6, CLOTH, (x, y, z, i, nz) => ((Math.abs(Math.abs(x) - 18) < 1.2 || Math.abs(Math.abs(y) - 18) < 1.2) ? BAND : CLOTH)));
    S.edge(() => S.cyl(0, 0, 1.6, 4.6, 9, 8, COPD));
    S.edge(() => S.ell(0, 0, RIM, 20, 20, 21, COP, (x, y, z) => {
      if (z > 19.4 && z < 20.6) return COPL;
      const d = Math.hypot((x + 1) / 3.6, (y - 15.6) / 3.6, (z - 14.5) / 5);
      return d < 0.62 ? COPL : (Math.floor(x / 3) * 5 + Math.floor(z / 3) * 11 + Math.floor(y / 3) * 3 + 600) % 13 === 0 ? COPD : COP;
    }, [0, 0, 1, RIM]));
    // 卵と殻
    S.edge(() => S.ell(19, 9, 6, 3.6, 3.6, 4.6, EGG));
    S.edge(() => S.ell(10, 20, 4.6, 4, 4, 3.6, EGG, null, [0, 0, 1, 4.6]));
    S.stamp([10, 20, 5.6], ["YY", "YY"], { Y: YOLK[0] }, 6);
  }
  function move(t, S) {
    const a = t * TAU / 24, j = Math.sin(t * TAU / 16) * 0.9;
    S.edge(() => S.tube(0, 0, RIM - 1, RIM + 2, 20.6, 21.4, 2.6, RIM, COPL, (x, y, z, inside) => (inside ? MERI : COPL)));
    // メレンゲと角
    S.edge(() => S.ell(0, 0, RIM + 1, 17.6, 17.6, 6.2, MER, (x, y, z) => {
      const sw = ((Math.atan2(y, x) * 3 / Math.PI + Math.hypot(x, y) * 0.2 - t / 12) % 2 + 2) % 2;
      return sw < 0.32 ? MERI : MER;
    }));
    [[-10, 3, 11, 5.6], [-2, 11, 9, 5], [10, -5, 8, 5], [-8, -9, 13, 5], [10, 8, 8, 4.6]].forEach(([x, y, h, r], i) => {
      const w = Math.sin(t * TAU / 16 + i * 1.6) * 1.3;
      S.edge(() => S.grp(() => {
        S.cyl(x, y, RIM + 3, RIM + 3 + h * 0.7, r, r * 0.35, MER);
        S.chain([[x, y, RIM + 2.4 + h * 0.7], [x + w * 0.6, y - w * 0.6, RIM + 3 + h], [x + 1.8 + w, y - w, RIM + 3 + h]], 1.8, 0.7, MER);
      }));
    });
    // 回る泡立て器
    const base = [1, 1, RIM + 7], top = [13 + Math.cos(a) * 2, -11 + Math.sin(a) * 2, RIM + 29];
    const neck = [0, 1, 2].map(k => base[k] + (top[k] - base[k]) * 0.52);
    for (let i = 0; i < 4; i++) {
      const b = a + i * Math.PI / 4, c = Math.cos(b) * 7.5, s = Math.sin(b) * 7.5;
      S.wire(bez(neck, [neck[0] + c - 3, neck[1] + s + 3, neck[2] - 4], [base[0] + c, base[1] + s, base[2] + 2], base, 12), hx(i % 2 ? "#4a5270" : "#8c96b4"), 2);
      S.wire(bez(neck, [neck[0] - c - 3, neck[1] - s + 3, neck[2] - 4], [base[0] - c, base[1] - s, base[2] + 2], base, 12), hx(i % 2 ? "#8c96b4" : "#4a5270"), 2);
    }
    S.edge(() => S.chain([neck, top], 1.6, 1.6, STEEL));
    S.edge(() => S.chain([[0, 1, 2].map(k => neck[k] + (top[k] - neck[k]) * 0.35), top], 2.8, 2.8, GRIP));
    S.ball(top, 2.6, STEEL);
    S.tw(t, 6, [-19, 6, RIM + 2], hx("#ffd8a0"));
    S.tw(t, 28, [-4, 17, 16], hx("#ffd8a0"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return copper_egg_whisk_bowl_iso;
},
function(){
const fx_prism_shard_shatter_iso = (() => {
  // 虹色の菱形結晶片が弾け散る破砕光　12fps・48コマ
  const K = 0.708, OX = 41, OY = 55;
  // 2:1アイソメ投影（右下=+x、左下=+y、上=+z）。画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len), hard: new Uint8Array(len) });
  const base = layer(), live = layer(), buf = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 20, 66], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circle(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }

  let prims, marks, wires, mist, tops, curM = null, curT = null, nid = 0, gid = 0, strong = false;
  let baseMarks = [], baseWires = [], ready = false;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }

  const S = {
    scr,
    // M を pivot まわりにかけて move だけずらす
    rot(M, p, v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    end() { curM = null; curT = null; },
    grp(fn, hard) { const g = gid, s = strong; gid = g || ++nid; strong = s || !!hard; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    solid(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      S.solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
        [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
    },
    // 凸多角形の押し出し。axis "z": 点は(x,y)、"y": (x,z)、"x": (y,z)
    prism(axis, a0, a1, pts, mat, pat) {
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const poly = area < 0 ? pts.slice().reverse() : pts;
      const to3 = (u, v, w) => axis === "z" ? [u, v, w] : axis === "y" ? [u, w, v] : [w, u, v];
      const planes = [];
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l < 1e-6) continue;
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
        planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
      }
      planes.push([...to3(0, 0, 1), a1], [...to3(0, 0, -1), -a0]);
      S.solid(planes, to3((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚み w、中身の高さ zf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 面に貼る小さなドット絵。手前の立体には隠れる
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    line(p, q, c, tol = 2) { marks.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    // 輪郭の付く細い線（網・弦・綱）
    wire(pts, c, tol = 1) { const id = gid || ++nid; for (let i = 1; i < pts.length; i++) wires.push([scr(pts[i - 1]), scr(pts[i]), c, tol, id]); },
    dot(p, c, dx = 0, dy = 0) { const s = scr(p); tops.push([0, s[0] + dx, s[1] + dy, c]); },
    orb(p, r, m, dx = 0, dy = 0) { const s = scr(p); tops.push([1, s[0] + dx, s[1] + dy, r, m]); },
    star(p, r, c = hx("#ffe66d"), dx = 0, dy = 0) { if (r < 1) return; const s = scr(p); tops.push([2, s[0] + dx, s[1] + dy, Math.round(r), c]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 3, 4, 4, 3, 2, 1][u], c, dx, dy); },
    puff(p, r, dx = 0, dy = 0, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) mist.push([s[0] + dx + i, s[1] + dy + j, core, rim]);
    },
    steam(p, h, t, seed, core = hx("#f6f7ff"), rim = hx("#9a91b8")) {
      const s = scr(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        mist.push([x, s[1] - k, core, rim]);
        if (k > 2 && k < h - 4) mist.push([x + 1, s[1] - k, core, rim]);
      }
    }
  };

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LL = Math.hypot(0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      let cut = false;
      const q = p.clip;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < s) { if (v < (-B - sq) / A) return false; s = v; cut = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if ((D < 0 && A > 0) || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(Math.max(0, D)), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flatCone = A < 0, capped = flatCone ? D < 0 || zb >= sb || zb <= sa : sb >= zb;
      if (capped) {
        if (!flatCone && zb < Math.max(sa, za)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, side = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= side) { s = sf; hnz = 1; }
            else {
              s = side;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = flatCone ? sa : sb;
        if (s < za) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(L) {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.dep[i] >= near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let m = p.mat;
          if (p.pat) { m = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!m) continue; }
          const l = nx * LX + ny * LY + nz * LZ;
          L.dep[i] = dv; L.oid[i] = p.id; L.hard[i] = p.s ? 1 : 0;
          L.col[i] = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          L.lin[i] = m[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function walk(a, b, fn) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) fn(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n);
  }
  function reset(start) { prims = []; marks = []; wires = []; mist = []; tops = []; curM = null; curT = null; nid = start; gid = 0; strong = false; }

  function render(t) {
    if (!ready) {
      reset(0);
      base.dep.fill(-1e9);
      still(S);
      paint(base);
      baseMarks = marks; baseWires = wires; ready = true;
    }
    reset(1000);
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid); live.hard.set(base.hard);
    move(t, S);
    paint(live);
    const col = live.col, lin = live.lin, dep = live.dep, oid = live.oid, hard = live.hard;
    for (const w of baseWires.concat(wires)) {
      walk(w[0], w[1], (x, y, d) => {
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
        const i = y * size + x;
        if (dep[i] > d + w[3]) return;
        col[i] = w[2]; lin[i] = w[2]; dep[i] = d; oid[i] = w[4]; hard[i] = 0;
      });
    }
    buf.fill(0);
    const around = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + around[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const s of baseMarks.concat(marks)) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        walk(s[1], s[2], (x, y, d) => { const i = y * size + x; if (!col[i] || dep[i] <= d + s[4]) put(x, y, s[3]); });
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of tops) {
      if (q[0] === 0) put(q[1], q[2], q[3]);
      else if (q[0] === 1) {
        const r = q[3], m = q[4];
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
          const d = i * i + j * j;
          if (d <= r * r + r * 0.6) put(q[1] + i, q[2] + j, i + j < -r * 0.7 ? m[4] : i + j > r * 0.7 ? m[1] : m[2]);
          else if (d <= (r + 1) * (r + 1) + r * 0.6) put(q[1] + i, q[2] + j, OUT);
        }
      } else {
        const x = q[1], y = q[2], r = q[3], c = q[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const HUE = ["#f0485c", "#ff9430", "#ffd838", "#4cd070", "#38c8e8", "#4878f0", "#a060e8", "#f468b8"].map(h => ramp(h, 0.45));
  const HOT = flat("#ffffff"), WARM = flat("#fff4b8"), RING = hx("#a8b4e8"), RING2 = hx("#d0b8f0");
  const C = [0, 0, 24];
  function gem(S, p, w, h, M, m) {
    S.rot(M, p);
    const pl = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const n = [sx / w, sy / (w * 0.62), sz / h];
      pl.push([n[0], n[1], n[2], 1 + n[0] * p[0] + n[1] * p[1] + n[2] * p[2]]);
    }
    S.edge(() => S.solid(pl, p, h + 0.5, m));
    S.line([p[0], p[1] + 0.2, p[2] + h * 0.8], [p[0] - w * 0.35, p[1] + w * 0.4, p[2]], HOT[0], 2.5);
    S.end();
  }
  function still() {}
  function move(t, S) {
    // 床に広がる衝撃の輪
    for (let n = 0; n < 2; n++) {
      const u = ((t + n * 24) % 48) / 48, r = 8 + u * 26;
      for (let i = 0; i < 48; i++) {
        if (i % 4 === 3 || (u > 0.7 && i % 2)) continue;
        const a = i / 48 * TAU;
        S.dot([Math.cos(a) * r, Math.sin(a) * r, 0], n ? RING2 : RING, 0, 0);
      }
    }
    // 飛び散る多面ガラス片
    for (let i = 0; i < 12; i++) {
      const u = ((t + i * 20) % 48) / 48;
      const a = i / 12 * TAU + 0.26, lift = [15, -10, 4, 19, -6, 9][i % 6];
      const d = 9 + 20 * (1 - (1 - u) * (1 - u));
      const p = [Math.cos(a) * d, Math.sin(a) * d, C[2] + lift * (d / 29) - u * u * 5];
      const k = u < 0.1 ? 0.55 + u * 4 : u > 0.78 ? Math.max(0.2, (1 - u) / 0.22) : 1;
      const big = (i % 3 === 0 ? 1.3 : i % 3 === 1 ? 1 : 0.8) * k;
      gem(S, p, 3.8 * big, 8 * big, mul(Rz(t * TAU / 48 * 2 + i), Rx(t * TAU / 48 + i * 1.3)), HUE[(i * 3) % 8]);
      if ((t + i * 5) % 16 < 3) S.star(p, 3, HUE[(i * 3 + 2) % 8][3], 2, -3);
    }
    // 中央の閃光
    const s = 0.5 - 0.5 * Math.cos(t * TAU / 16);
    gem(S, C, 5.5 + s * 1.5, 9.5 + s * 2.5, Rz(t * TAU / 48 * 3), WARM);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + t * TAU / 96, len = (i % 2 ? 9 : 14) + s * 3;
      const q = S.scr(C);
      for (let r = 7; r <= len; r++) S.dot(C, r < len - 3 ? HOT[0] : hx(i % 2 ? "#ffb8e0" : "#ffd050"), Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r));
    }
    S.star(C, 4, hx("#ffd050"));
    S.puff(C, Math.round(2 + s * 2), 0, 0, HOT[0], WARM[0]);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_prism_shard_shatter_iso;
}
]);
