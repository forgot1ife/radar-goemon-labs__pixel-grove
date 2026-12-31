window.pixelBatch("8021-iso",[
function(){
const ui_camp_tent_rest_iso = (() => {
  // 焚き火と三角テントの野営回復UI　12fps・48コマ
  const K = 0.868, OX = 40, OY = 56;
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

  const RIMG = ramp("#e8b63c", 0.55), STONE = ramp("#6c6488", 0.5), GRASS = ramp("#6cb452", 0.45), GRASS2 = ramp("#549a46", 0.45), DIRT = ramp("#c29a68", 0.4);
  const TENT = ramp("#3478d8", 0.55), TENT2 = ramp("#7cbcf4", 0.4), DARK = flat("#1c2450"), FLAP = ramp("#a8d8f8", 0.35), POLE = ramp("#9a6438", 0.55);
  const LOG = ramp("#8a5230", 0.55), END = ramp("#e0b070", 0.4), ROCK = ramp("#a8a4b4", 0.55);
  const F1 = flat("#e83c28"), F2 = flat("#ff8a1c"), F3 = flat("#ffd23c"), F4 = flat("#fff6b8");
  const HEAL = flat("#8cf4a0"), HEAL2 = flat("#3cc468"), HEAL3 = flat("#e4ffe8");
  const FX = 9, FY = 9;
  function still(S) {
    S.edge(() => S.cyl(0, 0, -3, 2, 25, 25, STONE, (x, y, z) => (z > -1.4 && z < 0.2 ? RIMG : STONE)));
    S.edge(() => S.cyl(0, 0, 2, 2.6, 22.4, 22.4, GRASS, (x, y) => {
      if (Math.hypot(x - FX, y - FY) < 8.4) return DIRT;
      return (Math.floor(x / 2) * 31 + Math.floor(y / 2) * 17 + 900) % 9 < 2 ? GRASS2 : GRASS;
    }));
    const rim = [];
    for (let i = 0; i <= 48; i++) rim.push([Math.cos(i / 48 * TAU) * 23.6, Math.sin(i / 48 * TAU) * 23.6, 2.8]);
    S.edge(() => S.chain(rim, 1.7, 1.7, RIMG));
    // 三角テント
    S.edge(() => S.prism("y", -18, 1, [[-20, 2.6], [4, 2.6], [-8, 25]], TENT, (x, y, z) => {
      if (y > 0.6) {
        const d = Math.abs(x + 8), h = z - 2.6;
        if (h < 17 && d < (17 - h) * 0.4) return DARK;
        if (h < 19 && d < (19 - h) * 0.53) return FLAP;
        return TENT;
      }
      return Math.abs(y + 8.5) < 0.6 || z < 4.2 ? TENT2 : TENT;
    }));
    S.chain([[-8, -19, 25], [-8, 3, 25]], 1, 1, POLE);
    S.line([-8, 2, 25], [-19, 7, 2.8], hx("#f4e4c4"), 3);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU;
      S.edge(() => S.ball([FX + Math.cos(a) * 6.4, FY + Math.sin(a) * 6.4, 3.6], 1.7, ROCK));
    }
    S.edge(() => S.chain([[FX - 5, FY - 2, 4.4], [FX + 5, FY + 2, 4.4]], 1.6, 1.6, LOG));
    S.edge(() => S.chain([[FX - 2, FY + 5, 5], [FX + 2, FY - 5, 5]], 1.6, 1.6, LOG));
    S.ball([FX + 5.4, FY + 2.2, 4.4], 1.4, END);
    S.ball([FX - 2.2, FY + 5.4, 5], 1.4, END);
  }
  function move(t, S) {
    const a = t * TAU / 12;
    const flame = (dx, dy, h, r, m) => S.grp(() => {
      S.ell(FX + dx, FY + dy, 6 + r, r, r, r, m);
      S.chain([[FX + dx, FY + dy, 6.5 + r], [FX + dx + Math.sin(a + h) * 1.4, FY + dy - Math.sin(a + h) * 1.4, 6 + h]], r * 0.8, 0.5, m);
    });
    S.edge(() => flame(-2, 2, 8 + Math.sin(a + 2) * 2.5, 2.6, F1));
    S.edge(() => flame(2, -2, 9 + Math.sin(a + 4) * 2.5, 2.6, F1));
    flame(0.4, 0.4, 13 + Math.sin(a) * 2.5, 3.4, F2);
    flame(1.6, 1.6, 8.5 + Math.sin(a * 2 + 1) * 1.6, 2.3, F3);
    flame(2.6, 2.6, 4 + Math.sin(a + 3), 1.3, F4);
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 6) % 24) / 24;
      S.dot([FX + Math.sin(i * 2.1 + u * 4) * 3, FY - Math.sin(i * 2.1 + u * 4) * 3, 17 + u * 14], hx(u < 0.5 ? "#ffd23c" : "#ff8a1c"), 0, 0);
    }
    // 回復の十字
    const z = 45 + Math.sin(t * TAU / 48) * 3;
    const c = [3, -3, z];
    S.rot(Rz(-Math.PI / 4), c);
    S.edge(() => S.grp(() => {
      S.box(c[0] - 2.4, c[0] + 2.4, c[1] - 1.8, c[1] + 1.8, z - 6.6, z + 6.6, HEAL);
      S.box(c[0] - 5.2, c[0] + 5.2, c[1] - 1.8, c[1] + 1.8, z - 2.4, z + 2.4, HEAL);
    }));
    S.path([[c[0] - 1, c[1] + 2, z - 4.5], [c[0] - 1, c[1] + 2, z + 4.5]], HEAL3[0], 1);
    S.path([[c[0] - 3.5, c[1] + 2, z + 0.8], [c[0] + 1, c[1] + 2, z + 0.8]], HEAL3[0], 1);
    S.end();
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const p = [[-3, 3, 22], [13, -9, 20], [-1, -1, 30], [15, -1, 18]][i];
      const q = [p[0], p[1], p[2] + u * 18];
      if (u > 0.9 || u < 0.05) continue;
      const col = u < 0.65 ? HEAL2[0] : HEAL[0];
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) S.dot(q, col, dx, dy);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_camp_tent_rest_iso;
},
function(){
const aerial_freight_gondola_iso = (() => {
  // 山へ丸太を運ぶ黄色い貨物索道かご　12fps・48コマ
  const K = 0.755, OX = 41, OY = 66;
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

  const YEL = ramp("#f4bc24", 0.55), YEL2 = ramp("#d8901c", 0.5), IRON = ramp("#585c74", 0.55), STEEL = ramp("#aab2c6", 0.55), HUB = ramp("#d8443c", 0.5);
  const BARK = ramp("#8a5a38", 0.55), BARK2 = ramp("#6c4430", 0.5), END = ramp("#ecc080", 0.4), RING = ramp("#b8844c", 0.4), CRATE = ramp("#c8945a", 0.5), FRAME = ramp("#8a5c38", 0.5);
  const TOP = 56;
  function still(S) {
    S.edge(() => S.chain([[-31, 0, TOP + 1], [-14, 0, TOP - 0.3], [0, 0, TOP - 0.8], [14, 0, TOP - 0.3], [31, 0, TOP + 1]], 1.1, 1.1, IRON));
    for (const x of [-31, 31]) S.edge(() => S.box(x - 2, x + 2, -2.4, 2.4, TOP - 2, TOP + 4, HUB));
  }
  function move(t, S) {
    const sw = Math.sin(t * TAU / N), roll = t * TAU / 24;
    // 滑車
    for (const x of [-7, 7]) {
      S.edge(() => S.prism("y", -2, 2.4, circle(x, TOP + 3.2, 4.4, 4.4, 16), STEEL, (px, py, pz) => {
        const u = px - x, v = pz - TOP - 3.2, r = Math.hypot(u, v);
        if (r > 3) return IRON;
        if (r < 1.2) return HUB;
        return Math.abs(Math.sin(Math.atan2(v, u) * 2 - roll * 2)) < 0.42 ? IRON : STEEL;
      }));
    }
    S.edge(() => S.box(-9, 9, 2.6, 4, TOP + 1.6, TOP + 4.6, YEL2));
    S.rot(mul(Rx(0.13 * sw), Ry(0.05 * Math.cos(t * TAU / N))), [0, 0, TOP]);
    S.edge(() => S.chain([[0, 3.6, TOP + 2], [0, 4, TOP - 7], [0, 0, TOP - 12]], 1.6, 1.6, YEL));
    for (const x of [-17, 17]) for (const y of [-10, 10]) S.wire([[0, 0, TOP - 12], [x, y, 29]], hx("#4a4a62"), 1);
    S.edge(() => S.ball([0, 0, TOP - 12], 2.4, HUB));
    // 黄色い鉄枠
    S.edge(() => S.box(-18, 18, -11, 11, 6, 10, YEL, (x, y, z) => (z > 6.8 && z < 8 && (Math.floor((x - y + 80) / 3.4) % 2) ? IRON : YEL)));
    for (const [x, y] of [[-17, -10], [17, -10], [-17, 10], [17, 10]]) S.edge(() => S.box(x - 1.3, x + 1.3, y - 1.3, y + 1.3, 10, 29, YEL));
    for (const y of [-10, 10]) S.edge(() => S.box(-18.3, 18.3, y - 1.1, y + 1.1, 27.6, 29.6, YEL));
    for (const x of [-17, 17]) S.edge(() => S.box(x - 1.1, x + 1.1, -10, 10, 27.6, 29.6, YEL));
    // 丸太と木箱
    const log = (x0, x1, y, z, r) => S.edge(() => S.prism("x", x0, x1, circle(y, z, r, r, 14), BARK, (px, py, pz) => {
      const d = Math.hypot(py - y, pz - z);
      if (px > x1 - 0.3) return d > r - 1.2 ? BARK2 : d < 1.4 ? RING : END;
      return (Math.floor(px * 0.6) * 5 + Math.floor(Math.atan2(pz - z, py - y) * 5) * 3 + 300) % 7 === 0 ? BARK2 : BARK;
    }));
    log(-7, 22, -5, 14.8, 4.8);
    log(-6, 23, 4.6, 14.8, 4.8);
    log(-5, 21, -0.2, 22.6, 4.6);
    S.edge(() => S.box(-16, -8, -7, 8, 10, 22, CRATE, (x, y, z, i, nz) => {
      const u = nz > 0.5 ? x + 12 : x > -8.3 ? y - 0.5 : x + 12, v = nz > 0.5 ? y - 0.5 : z - 16;
      const a = nz > 0.5 ? 4 : x > -8.3 ? 7.5 : 4, b = nz > 0.5 ? 7.5 : 6;
      if (Math.abs(u) > a - 1.2 || Math.abs(v) > b - 1.2) return FRAME;
      return Math.abs(u / a - v / b) < 0.2 ? FRAME : CRATE;
    }));
    S.path([[-2, -10, 29], [-2, 10, 29]], YEL2[0], 1);
    S.tw(t, 8, [17, 11, 29], hx("#ffe878"));
    S.end();
    for (let i = 0; i < 2; i++) for (let k = 0; k < 6 - i * 2; k++) S.dot([-24, 8, 28 - i * 9], hx("#a8b4e0"), k - ((t + i * 8) % 16) / 2, i);
    S.tw(t, 30, [7, 3, TOP + 7], hx("#c8e0ff"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return aerial_freight_gondola_iso;
},
function(){
const wooden_rail_water_tower_iso = (() => {
  // 木の櫓に乗る樽型の鉄道給水タンク塔　12fps・48コマ
  const K = 0.708, OX = 41, OY = 54;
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

  const BEAM = ramp("#8a5a36", 0.55), BRACE = ramp("#a8744a", 0.5), STAVE = ramp("#c0834a", 0.5), STAVE2 = ramp("#a66c3c", 0.5), HOOP = ramp("#4c506c", 0.55);
  const ROOF = ramp("#b4453c", 0.55), ROOF2 = ramp("#8c3038", 0.5), GOLD = ramp("#e8bc48", 0.55), GRAVEL = ramp("#9a8c80", 0.5), TIE = ramp("#6c4634", 0.5), RAIL = ramp("#b8bece", 0.6);
  const W1 = flat("#58b8f0"), W2 = flat("#d4f4ff"), W3 = flat("#3484d0");
  const TX = 0, TY = -5;
  function still(S) {
    S.edge(() => S.box(-23, 23, -23, 25, -3, 0, GRAVEL, (x, y, z) => ((Math.floor(x) * 7 + Math.floor(y) * 13 + Math.floor(z) * 3 + 900) % 11 === 0 ? BEAM : GRAVEL)));
    // 線路
    for (let x = -20; x <= 20; x += 6.6) S.edge(() => S.box(x - 1.6, x + 1.6, 11, 23, 0, 1.4, TIE));
    for (const y of [13.6, 20.4]) S.edge(() => S.box(-23, 23, y - 0.8, y + 0.8, 1.4, 3.2, RAIL));
    // 櫓
    const L = 11;
    for (const [x, y] of [[-L, -L], [L, -L], [-L, L], [L, L]]) S.edge(() => S.box(TX + x - 1.8, TX + x + 1.8, TY + y - 1.8, TY + y + 1.8, 0, 27, BEAM));
    S.edge(() => S.chain([[TX - L, TY + L + 1, 4], [TX + L, TY + L + 1, 22]], 1, 1, BRACE));
    S.edge(() => S.chain([[TX + L, TY + L + 1.2, 4], [TX - L, TY + L + 1.2, 22]], 1, 1, BRACE));
    S.edge(() => S.chain([[TX + L + 1, TY - L, 4], [TX + L + 1, TY + L, 22]], 1, 1, BRACE));
    S.edge(() => S.chain([[TX + L + 1.2, TY + L, 4], [TX + L + 1.2, TY - L, 22]], 1, 1, BRACE));
    S.edge(() => S.box(TX - 14, TX + 14, TY - 14, TY + 14, 26, 29, BRACE, (x, y, z) => (z < 27 ? BEAM : BRACE)));
    // 木樽タンク
    S.edge(() => S.cyl(TX, TY, 29, 47, 13.6, 13, STAVE, (x, y, z) => {
      for (const h of [32, 38.5, 44.5]) if (Math.abs(z - h) < 0.9) return HOOP;
      return Math.floor((Math.atan2(y - TY, x - TX) + 4) * 4.6) % 2 ? STAVE : STAVE2;
    }));
    S.edge(() => S.cyl(TX, TY, 47, 58, 16.5, 0.8, ROOF, (x, y, z) => {
      const row = Math.floor((z - 47) / 2.8), a = Math.floor((Math.atan2(y - TY, x - TX) + 4) * 5 + row * 0.5);
      return (z - 47) % 2.8 < 0.9 || a % 3 === 0 ? ROOF2 : ROOF;
    }));
    S.ball([TX, TY, 59], 2.2, GOLD);
    // 給水パイプ
    S.edge(() => S.chain([[TX - 2, TY + 13, 32], [TX - 2, TY + 20, 31], [TX - 2, TY + 22, 27], [TX - 2, TY + 22, 23]], 1.9, 1.9, HOOP));
    S.edge(() => S.cyl(TX - 2, TY + 22, 21.5, 23.5, 2.7, 2.7, GOLD));
  }
  function move(t, S) {
    const x = TX - 2, y = TY + 22, u = t % 24;
    if (u < 7) {
      S.edge(() => S.ell(x, y, 20.4 - u * 0.2, 0.8 + u * 0.16, 0.8 + u * 0.16, 1 + u * 0.28, W1));
    } else if (u < 17) {
      const k = (u - 7) / 10, z = 19 - k * k * 16;
      S.edge(() => { S.ell(x, y, z, 1.8, 1.8, 2.2, W1); S.cyl(x, y, z + 1.4, z + 4.6, 1.4, 0.2, W1); });
      S.dot([x, y, z], W2[0], -1, 0);
    } else {
      const k = (u - 17) / 7, r = 2 + k * 5;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU;
        S.dot([x + Math.cos(a) * r, y + Math.sin(a) * r, 3.4 + Math.sin(k * Math.PI) * (i % 2 ? 4 : 2)], i % 2 ? W2[0] : W3[0], 0, 0);
      }
    }
    S.tw(t, 6, [x + 2, y + 1, 22], hx("#a8e4ff"));
    S.tw(t, 30, [TX + 4, TY + 4, 58], hx("#ffe878"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_rail_water_tower_iso;
},
function(){
const alchemist_censer_flail_iso = (() => {
  // 香炉の鎖玉が紫煙を纏う錬金鎖武器　12fps・48コマ
  const K = 0.732, OX = 48, OY = 59;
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

  const BRASS = ramp("#d8a434", 0.6), BRASS2 = ramp("#f2cc62", 0.5), LEATHER = ramp("#6a3450", 0.55), WRAP = ramp("#9c5a78", 0.45), GEM = ramp("#9c4ce0", 0.55);
  const LINK = ramp("#a8aec4", 0.6), HOLE = flat("#3a1450"), GLOW = flat("#c060f8"), GLOW2 = flat("#f0b8ff");
  const P = (a, b, z) => [a + b, b - a, z];
  const GRIP0 = P(-23, 1, 14), GRIP1 = P(-14, -1, 41), HOOK = P(-3, -1, 50);
  const lerp = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k);
  function still(S) {
    S.edge(() => S.chain([GRIP0, GRIP1], 2.6, 2.4, LEATHER));
    for (let k = 0.14; k < 0.9; k += 0.15) S.edge(() => S.chain([lerp(GRIP0, GRIP1, k), lerp(GRIP0, GRIP1, k + 0.04)], 2.9, 2.9, WRAP));
    S.edge(() => S.ball(GRIP1, 3.8, BRASS));
    S.edge(() => S.chain([GRIP1, lerp(GRIP1, HOOK, 0.6), HOOK], 2, 1.6, BRASS2));
    // 紫水晶の柄頭
    S.edge(() => S.ball(lerp(GRIP0, GRIP1, -0.02), 3.6, BRASS));
    const c = lerp(GRIP0, GRIP1, -0.2), pl = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const n = [sx / 5.4, sy / 5.4, sz / 7];
      pl.push([n[0], n[1], n[2], 1 + n[0] * c[0] + n[1] * c[1] + n[2] * c[2]]);
    }
    S.edge(() => S.solid(pl, c, 7.5, GEM));
    S.line([c[0] - 1, c[1] + 2, c[2] + 3], [c[0] - 2.4, c[1] + 2.6, c[2]], hx("#f0c8ff"), 3);
  }
  function move(t, S) {
    const th = 0.32 * Math.sin(t * TAU / N);
    const M = mul(mul(Rz(-Math.PI / 4), Ry(-th)), Rz(Math.PI / 4));
    const hang = d => [HOOK[0] + M[2] * -d, HOOK[1] + M[5] * -d, HOOK[2] + M[8] * -d];
    for (let i = 0; i < 7; i++) {
      const p = hang(2.5 + i * 3.2);
      S.edge(() => S.ell(p[0], p[1], p[2], 1.7, 1.7, 2, i % 2 ? LINK : BRASS2));
    }
    const c = hang(34);
    S.rot(M, c);
    S.edge(() => S.cyl(c[0], c[1], c[2] + 8, c[2] + 13, 5.4, 1.8, BRASS2));
    S.edge(() => S.ell(c[0], c[1], c[2], 11, 11, 10.5, BRASS, (x, y, z) => {
      const u = x - c[0], v = y - c[1], h = z - c[2];
      if (Math.abs(h) < 1.3 || Math.abs(h - 7.4) < 0.7) return BRASS2;
      const a = (Math.atan2(v, u) + 4) * 8 / TAU * 1.0;
      const row = h > 0 ? 1 : 0;
      const q = ((a + row * 0.5) % 1) - 0.5, d = Math.abs(q) * 2.6 + Math.abs(Math.abs(h) - 4.4) / 2.9;
      if (d < 0.55) return (t + Math.floor(a) * 4) % 16 < 8 ? GLOW2 : GLOW;
      if (d < 1) return HOLE;
      return BRASS;
    }));
    S.edge(() => S.cyl(c[0], c[1], c[2] - 14, c[2] - 9.6, 6, 3.4, BRASS2));
    S.edge(() => S.ball([c[0], c[1], c[2] + 14], 2.2, GEM));
    S.tw(t, 4, [c[0] - 5, c[1] + 8, c[2] + 6], hx("#ffe878"));
    S.tw(t, 28, [c[0] + 7, c[1] + 5, c[2] - 3], hx("#ffe878"));
    S.end();
    // 紫の香煙（二筋が揺らぎながら昇る）
    for (let side = 0; side < 2; side++) {
      const from = side ? -9 : 9;
      for (let i = 0; i < 9; i++) {
        const u = ((t + i * 16 / 3 + side * 3) % 48) / 48;
        const p = [c[0] + from * 0.707, c[1] - from * 0.707, c[2] + 7 + u * 27];
        const r = u > 0.3 && u < 0.62 ? 2 : u < 0.86 ? 1 : 0;
        const curl = Math.sin(u * TAU * 1.8 - t * TAU / 24 + side * 2.4) * 4.5 * u;
        S.puff(p, r, Math.round(curl + (side ? -u * 5 : u * 7)), 0, hx(u < 0.3 ? "#e8b4ff" : u < 0.65 ? "#c890f0" : "#a474d4"), hx("#6a3a98"));
      }
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return alchemist_censer_flail_iso;
},
function(){
const bluebell_woodland_arch_iso = (() => {
  // 青紫の釣鐘花が連なり垂れる森の青花　12fps・48コマ
  const K = 0.64, OX = 35, OY = 55;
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

  const SOIL = ramp("#7a5440", 0.5), MOSS = ramp("#5c9444", 0.5), MOSS2 = ramp("#7cb04c", 0.45), LEAF = ramp("#3f9648", 0.55), LEAF2 = ramp("#62b450", 0.5), STEM = ramp("#4c8c3c", 0.5);
  const BELL = ramp("#6468ec", 0.55), BELL2 = ramp("#8a84f8", 0.45), LIP = ramp("#b4b0ff", 0.4), PIST = flat("#fff0a0"), ROCK = ramp("#a4a0ac", 0.55), CAP = ramp("#e05848", 0.5), CREAM = ramp("#f4e8cc", 0.4);
  const P = (a, b, z) => [a + b, b - a, z];
  function still(S) {
    S.edge(() => S.ell(0, 0, 0, 24, 24, 7, SOIL, (x, y, z) => {
      if (z > 3 + Math.sin(x * 0.7) + Math.sin(y * 0.9)) return (Math.floor(x / 2) * 31 + Math.floor(y / 2) * 17 + 900) % 7 < 2 ? MOSS2 : MOSS;
      return SOIL;
    }, [0, 0, -1, 0]));
    S.edge(() => S.ell(13, 9, 6.6, 4.4, 4, 3.2, ROCK));
    S.edge(() => S.chain([P(12, 1, 4), P(12, 1, 9)], 1.4, 1.2, CREAM));
    S.edge(() => S.ell(...P(12, 1, 10.4), 3.8, 3.8, 3, CAP, null, [0, 0, -1, -9.4]));
    for (const p of [P(11, 1, 13), P(13, 2, 11.5)]) S.stamp(p, ["W"], { W: CREAM[4] }, 5);
  }
  function move(t, S) {
    const w = Math.sin(t * TAU / N), w2 = Math.sin(t * TAU / 24 + 1);
    // 細長い葉
    const blade = (a, b, c, d, m) => S.edge(() => {
      const pts = bez(a, b, c, d, 14);
      S.chain(pts, 2.6, 0.7, m);
    });
    blade(P(-9, -2, 4), P(-12, -3, 26), P(-18, -2, 30 + w), P(-20 + w, 0, 17), LEAF);
    blade(P(-7, -4, 4), P(-7, -5, 24), P(-4, -5, 34), P(1 + w * 1.5, -5, 31), LEAF);
    blade(P(-10, 2, 4), P(-13, 4, 16), P(-17, 6, 16), P(-19 + w2, 8, 7), LEAF2);
    blade(P(-6, 3, 4), P(-4, 7, 16), P(2, 9, 18), P(7 + w, 10, 11), LEAF2);
    blade(P(-8, 0, 4), P(-10, 1, 18), P(-12 + w, 2, 28), P(-15 + w * 2, 2, 34), LEAF2);
    // 弧を描く花茎
    const stem = bez(P(-9, 0, 4), P(-15, 0, 62), P(10 + w, 0, 68 + w), P(25 + w * 2, 0, 30 + w * 2), 40);
    S.edge(() => S.chain(stem, 1.6, 0.8, STEM));
    [10, 18, 24, 30, 35, 40].forEach((k, i) => {
      const at = stem[k], sway = Math.sin(t * TAU / 24 - i * 0.8) * (1.2 + i * 0.25);
      const drop = [20, 7, 13, 6, 13, 6][i], s = 1.1 - i * 0.04;
      const top = [at[0] + 1 + sway * 0.4, at[1] + 2.4, at[2] - drop * 0.55];
      const x = top[0] + sway * 0.6, y = top[1] - sway * 0.6 + 0.6, z = top[2] - 7 * s;
      S.wire([at, [at[0] + 1, at[1] + 1.5, at[2] - 1], top], STEM[2], 3);
      S.edge(() => S.grp(() => {
        S.ell(x, y, z + 4.6 * s, 3.4 * s, 3.4 * s, 3 * s, i % 2 ? BELL2 : BELL);
        S.cyl(x, y, z, z + 4.8 * s, 4.3 * s, 3.3 * s, i % 2 ? BELL2 : BELL, (px, py, pz) => (pz < z + 1.2 * s ? LIP : i % 2 ? BELL2 : BELL));
        for (const [dx, dy] of [[1, 0], [0, 1], [0.72, 0.72], [-0.6, 0.8], [0.8, -0.6]]) S.ball([x + dx * 4.3 * s, y + dy * 4.3 * s, z + 0.2], 1.1 * s, LIP);
      }));
      S.ball([x + 1.4, y + 1.4, z - 1.4], 0.9, PIST);
      S.ball([top[0], top[1], z + 7.4 * s], 1.3, STEM);
    });
    S.tw(t, 5, P(-18, 6, 36), hx("#c8c0ff"));
    S.tw(t, 21, P(12, 8, 24), hx("#c8c0ff"));
    S.tw(t, 37, P(6, 0, 57), hx("#fff0a0"));
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      S.dot(P(-4 + i * 9, 10, 36 - u * 30), hx("#fff0a0"), Math.round(Math.sin(u * TAU * 2 + i) * 2), 0);
    }
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bluebell_woodland_arch_iso;
},
function(){
const mon_terracotta_pot_imp_iso = (() => {
  // 素焼き鉢を兜に被る双葉の土小鬼　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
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

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 40; OY = 67;
const soil = ramp("#6e452e"), soilD = ramp("#4a2c22"), terra = ramp("#d4713c"), terraL = ramp("#e8915a"), crack = ramp("#7a3420"), leaf = ramp("#62b83c"), stem = ramp("#3f8a34"), dirt = ramp("#8a5c3a");
function build(t) {
  const h = Math.max(0, wave(t, 2)) * 6, sq = Math.max(0, -wave(t, 2));
  const sway = wave(t, 2, -0.9);
  for (const s of [-1, 1]) ell(s * 8 + 2, -s * 8 + 2, 3 + h * 0.5, 5, 5, 3.5, soilD);
  grp(() => {
    ell(0, 0, 13 + h - sq, 14 + sq, 14 + sq, 12 - sq * 1.5, soil, (x, y, z) => ((Math.round(x) * 7 + Math.round(y) * 11 + Math.round(z - h) * 5 + 700) % 13 === 0 ? dirt : soil));
  });
  for (const s of [-1, 1]) ball([s * 13 - 0.5, -s * 13 - 0.5, 9 + h + s * sway * 1.5], 4, soil);
  const zb = 21.5 + h - sq * 2.5;
  const clay = base => (x, y, z) => {
    const a = Math.atan2(y, x), v = z - zb;
    const c1 = Math.abs(a - 1.25 - Math.sin(v * 1.1) * 0.09 - v * 0.012);
    const c2 = Math.abs(a - 0.25 + Math.sin(v * 1.4) * 0.07);
    if ((c1 < 0.05 && v > 5) || (c2 < 0.055 && v < 9 && v > 1) || (Math.abs(v - 9 + (a - 1.25) * 7) < 0.7 && a > 1.25 && a < 1.65)) return crack;
    return base;
  };
  edge(() => {
    grp(() => {
      cyl(0, 0, zb, zb + 5, 17.5, 17.5, terraL, clay(terraL));
      cyl(0, 0, zb + 5, zb + 20, 15.5, 10.5, terra, clay(terra));
    });
  });
  cyl(0, 0, zb + 20, zb + 21.4, 4, 4, crack);
  const top = zb + 21;
  chain([[0, 0, top], [sway * 0.8, -sway * 0.8, top + 5], [sway * 1.8, -sway * 1.8, top + 9]], 1.3, 1.1, stem);
  for (const s of [-1, 1]) {
    const bx = sway * 1.8, by = -sway * 1.8, tip = top + 11 + s * sway;
    edge(() => chain([[bx + s * 1.5, by - s * 1.5, top + 9], [bx + s * 4, by - s * 4, tip], [bx + s * 7, by - s * 7, tip + 0.5]], 2.6, 1.4, leaf));
    line([bx, by, top + 9], [bx + s * 6, by - s * 6, tip + 1.5], "#2f6e2c", 6);
  }
  const blink = t === 33 || t === 34;
  for (const a of [0.55, 1.27]) {
    const p = [Math.cos(a) * 14, Math.sin(a) * 14, 14.5 + h - sq];
    stamp(p, blink ? ["....", "....", "YYYY", "...."] : [".YY.", "YWWY", "YYYY", ".OO."], { Y: "#ffd83a", W: "#fffbe0", O: "#e8862a" }, 9);
  }
  stamp([Math.cos(0.91) * 14, Math.sin(0.91) * 14, 8.5 + h - sq], ["K..K", ".KK."], { K: "#2a1618" }, 9);
  if (sq > 0.75) for (const s of [-1, 1]) puff([s * 15 + 4, -s * 15 + 4, 2], "#d9b48c", "#8a5c3a", true);
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return mon_terracotta_pot_imp_iso;
},
function(){
const char_lighthouse_painter_iso = (() => {
  // 赤ペンキ缶を抱えて灯台を塗る塗装職人　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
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

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 48; OY = 68; K = 0.98;
const skin = ramp("#f7bd92", 0.35), hair = ramp("#6b3a26"), white = ramp("#eef0f6", 0.32), red = ramp("#dc3131"), boot = ramp("#5a3426"), tin = ramp("#b9c2d2", 0.4), wood = ramp("#c98a4a"), bri = ramp("#e8dcc0", 0.35);
function build(t) {
  const sw = wave(t, 2), bob = Math.round(Math.abs(wave(t, 2)) * 1.2), lean = sw * 1.2;
  const splat = (list, base) => (x, y, z) => list.some(([a, b, c, r]) => Math.hypot(x - a, y - b, z - c) < r) ? red : base;
  for (const s of [-1, 1]) {
    box(s * 5.5 - 3.5, s * 5.5 + 3.5, -3, 7, 0, 5, boot);
    box(s * 5.2 - 3.6, s * 5.2 + 3.6, -3.5, 3.5, 5, 16, white, splat([[s * 5 + 1, 3, 9, 2.2], [s * 7, 0, 13, 1.8]], white));
  }
  const bx = lean * 0.6, by = -lean * 0.6, tz = bob;
  grp(() => {
    ell(bx, by, 23 + tz, 10.5, 8, 10, white, (x, y, z) => {
      if (z - tz < 16.5) return ramp("#8a90a8");
      if (Math.hypot(x - 4, y - 7, z - 21 - tz) < 2.4 || Math.hypot(x - 1, y - 8, z - 26 - tz) < 1.5 || Math.hypot(x + 6, y - 6, z - 27 - tz) < 1.7) return red;
      if (y > 4 && Math.abs(Math.abs(x - bx) - 4.5) < 0.9 && z - tz > 22) return ramp("#aab4cc");
      return white;
    });
  });
  const hx0 = lean, hy0 = -lean, hz = 41 + bob;
  edge(() => grp(() => {
    ell(hx0, hy0, hz, 12.5, 12, 12, skin, (x, y, z) => {
      const dx = x - hx0, dy = y - hy0, dz = z - hz;
      if (dz > 4.5 - dy * 0.04) return dz < 6.6 ? ramp("#a91f2a") : ((Math.round(dx) + Math.round(dz)) % 5 === 0 && Math.round(dy) % 4 === 0 ? white : red);
      if (dy < 2 || (Math.abs(dx) > 9.6 && dz > -5) || (dz > 2.5 && Math.abs(dx - 3) < 5)) return hair;
      return skin;
    });
  }));
  chain([[hx0 + 9, hy0 - 6, hz + 6], [hx0 + 13, hy0 - 8, hz + 3 + sw]], 2.6, 1.5, red);
  ball([hx0 + 10, hy0 - 6, hz + 6], 2.6, red);
  const eyes = t > 20 && t < 24 ? ["...", "KKK", "..."] : [".K.", "KWK", "KKK", ".K."];
  for (const s of [-1, 1]) {
    stamp([hx0 + s * 4.6, hy0 + 11, hz - 0.5], eyes, { K: "#32202a", W: "#ffffff" }, 8);
    stamp([hx0 + s * 8, hy0 + 9.5, hz - 4.5], ["PP"], { P: "#f58079" }, 8);
  }
  stamp([hx0, hy0 + 11, hz - 6], ["MMMMM", ".MTM.", "..M.."], { M: "#8c2a32", T: "#ff8a80" }, 9);
  const hand = [-17 - sw * 1.5, 4 + sw * 3.5, 33 + tz + Math.abs(sw)];
  chain([[bx - 8, by, 28 + tz], [-15, 2, 24 + tz], hand], 3.2, 2.8, white);
  edge(() => ball(hand, 3.3, skin));
  const tip = [hand[0] - sw * 5 - 1, hand[1] + sw * 5, hand[2] + 10];
  rod([hand[0], hand[1], hand[2] - 4], tip, 1.4, 1.4, wood);
  edge(() => grp(() => {
    ell(tip[0], tip[1], tip[2] + 1, 4.2, 2.4, 2.2, tin);
    ell(tip[0] - sw * 1.2, tip[1] + sw * 1.2, tip[2] + 4.5, 3.8, 2.4, 3.8, bri, (x, y, z) => (z > tip[2] + 5 ? red : bri));
  }));
  const hand2 = [16, 1, 19 + tz];
  chain([[bx + 8, by, 28 + tz], [15, 3, 22 + tz], hand2], 3.2, 2.8, white);
  edge(() => grp(() => {
    cup(16, 2, 7 + tz, 18 + tz, 6, 6.6, 1.2, 17 + tz, tin, (x, y, z, nx, ny, nz, inside) => {
      if (inside) return nz > 0.9 ? red : ramp("#8a92a8");
      if (z > 9 + tz && z < 14 + tz) return red;
      return Math.abs(x - 17) < 1 && z > 15 + tz ? red : tin;
    });
  }));
  chain([[10, 2, 19 + tz], [13, 2, 23 + tz], [19, 2, 23 + tz], [22, 2, 19 + tz]], 0.8, 0.8, ramp("#7a8096"));
  ball(hand2, 3, skin);
  if (sw < -0.6) puff([tip[0] - 4, tip[1] + 2, tip[2] + 2], "#e8404a", "#8a1a26", false);
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return char_lighthouse_painter_iso;
},
function(){
const glassblower_jacks_tongs_iso = (() => {
  // 吹きガラスの首を括る銀の成形挟み　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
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

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 37; OY = 46; K = 0.84;
const steel = ramp("#a9b6c8", 0.55), steelL = ramp("#d6e0ee", 0.4), brass = ramp("#e0a83e"), hot = ramp("#ff7436", 0.4), glow = ramp("#ffc24a", 0.3), ash = ramp("#6d7590");
function build(t) {
  const open = 0.5 - 0.5 * Math.cos(t / 48 * TAU * 2), spread = 4.5 + open * 8;
  const zAt = y => (-y) * 0.36;
  const bow = [];
  for (let i = 0; i <= 14; i++) {
    const a = i / 14 * Math.PI;
    bow.push([Math.cos(a) * 8.5, 19 + Math.sin(a) * 11, zAt(19 + Math.sin(a) * 11)]);
  }
  chain(bow, 2.6, 2.6, steel);
  for (const s of [-1, 1]) {
    const xa = s * 8.5, xm = s * (6 + open * 2), xt = s * spread;
    const A = [xa, 19, zAt(19)], B = [xm, 4, zAt(4)], C = [s * (spread + 2.5), -13, zAt(-13)], D = [xt - s * 2, -30, zAt(-30)];
    chain([A, B], 2.6, 2.2, steel);
    edge(() => chain([B, C, D], 2.5, 1.9, k => (k > 0.86 ? glow : k > 0.7 ? hot : steelL)));
    line([xm, 2, zAt(2) + 3], [C[0], C[1], C[2] + 3], "#ffffff", 8);
    edge(() => rod([xm - s * 0.4, 5.5, zAt(5.5)], [xm + s * 0.3, 2, zAt(2)], 3.6, 3.6, brass));
  }
  for (const y of [15, 10]) for (const s of [-1, 1]) line([s * 9.6, y + 2, zAt(y) + 3], [s * 8, y - 1, zAt(y) + 3], "#59607c", 8);
  const glintPos = -(t % 24) * 2 + 18;
  spark([-6.5 - open * 2, glintPos - 8, zAt(glintPos - 8) + 3], t % 24 < 14 ? 1 : 0, "#bfe4ff");
  for (const s of [-1, 1]) {
    const tip = [s * spread - s * 2, -31, zAt(-30) + 1];
    tw(t, s < 0 ? 6 : 30, tip, "#ffb04a");
    if ((t + (s < 0 ? 0 : 12)) % 24 < 12) puff([tip[0], tip[1] - 2, tip[2] + 3 + ((t + (s < 0 ? 0 : 12)) % 24) * 0.6], "#ffd36a", "#e0582a", false);
  }
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return glassblower_jacks_tongs_iso;
},
function(){
const web_split_diff_view_iso = (() => {
  // 左右の差分を赤緑帯で示す比較画面UI　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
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

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 40; OY = 61;
const frameC = ramp("#aeb6dc", 0.45), paper = ramp("#f7f8ff", 0.25), bar = ramp("#c9d2f4", 0.35), pink = ramp("#ffc6d2", 0.3), mint = ramp("#c2f2c8", 0.3), pinkOn = ramp("#ff8aa2", 0.3), mintOn = ramp("#62dc86", 0.3), inkR = ramp("#cc3a5c"), inkG = ramp("#24905a"), inkN = ramp("#8d95b8"), knob = ramp("#5c6cf0");
function build(t) {
  const lit = Math.floor(t / 8) % 6, W = 22, hop = Math.round(Math.abs(wave(t, 2)) * 2);
  const outline = [[-W, 3], [-W + 3, 0], [W - 3, 0], [W, 3], [W, 41], [W - 3, 44], [-W + 3, 44], [-W, 41]];
  ypr(-5, 0, outline, frameC, (x, y, z) => {
    if (y < -0.4) return frameC;
    if (z > 36) {
      for (const [cx, c] of [[-17, "#f2586a"], [-12, "#ffbc40"], [-7, "#4cc86a"]]) if (Math.hypot(x - cx, z - 40) < 1.8) return ramp(c);
      return z > 38.4 && z < 41.4 && x > 1 && x < 17 ? paper : bar;
    }
    if (Math.abs(x) > W - 1.6 || z < 2.2) return frameC;
    const side = x < 0 ? 0 : 1, row = Math.floor((34.5 - z) / 5.4), v = (34.5 - z) - row * 5.4;
    if (row < 0 || row > 5 || v > 4.4) return paper;
    const marked = side === 0 ? [0, 2, 5].includes(row) : [0, 3, 4].includes(row);
    const on = marked && lit === row;
    const u = Math.abs(x);
    if (marked && u > 17 && u < 19.6 && v > 1 && v < 3.6 && (side === 0 ? Math.abs(v - 2.3) < 0.8 : (Math.abs(v - 2.3) < 0.6 || Math.abs(u - 18.3) < 0.6))) return side ? inkG : inkR;
    const len = [13, 9, 12, 7, 11, 10][(row + side * 2) % 6];
    if (v > 1.4 && v < 3.2 && u < 15.5 && u > 15.5 - len) return marked ? (side ? inkG : inkR) : inkN;
    return marked ? (side ? (on ? mintOn : mint) : (on ? pinkOn : pink)) : paper;
  });
  edge(() => box(-1.3, 1.3, 0, 2, 1 + hop * 0.4, 35 + hop * 0.4, knob));
  edge(() => ypr(2, 4.5, [[-6, 18 + hop], [-3.5, 13 + hop], [3.5, 13 + hop], [6, 18 + hop], [3.5, 23 + hop], [-3.5, 23 + hop]], knob));
  stamp([0, 4.5, 18 + hop], [".W...W.", "WW.W.WW", ".W...W."], { W: "#ffffff" }, 6);
  tw(t, 4, [-W + 2, 1, 43], "#9ad0ff");
  tw(t, 28, [W - 3, 1, 8], "#ffe66d");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return web_split_diff_view_iso;
},
function(){
const animal_pink_fairy_armadillo_iso = (() => {
  // 淡紅の甲羅と白毛のヒメアルマジロ　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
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

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 38; OY = 52;
const fur = ramp("#f4efe8", 0.3), shell = ramp("#f59ab0"), shellD = ramp("#d96a8a"), nose = ramp("#f2a3a8"), claw = ramp("#f0d8b8", 0.4), sand = ramp("#e6c084"), sandD = ramp("#c99a62");
function build(t) {
  const dig = wave(t, 4), twitch = Math.round(wave(t, 6)), breathe = wave(t, 2) * 0.5;
  cyl(2, 2, -3, 0, 21, 19, sand, (x, y, z) => ((Math.round(x) * 5 + Math.round(y) * 9 + 900) % 11 === 0 ? sandD : sand));
  chain([[-15, 0, 9], [-21, -1, 6], [-25, 0, 4]], 3.5, 2.2, fur);
  for (const [x, y] of [[-10, -8], [-9, 9], [7, -8]]) ell(x, y, 3, 4, 3.5, 3.5, fur);
  grp(() => {
    ell(-2, 0, 11 + breathe, 17, 12, 10, fur);
    for (let i = 0; i < 17; i++) {
      const x = -16 + i * 1.9, e = Math.sqrt(Math.max(0, 1 - ((x + 2) / 17) ** 2));
      ball([x, 12 * e * 0.93, 8 - (i % 2) * 2.2], 2.2, fur);
    }
  });
  edge(() => ell(-3, -0.5, 13 + breathe, 16, 12, 11, shell, (x, y, z) => {
    if (z < 11.5 + Math.abs(((x * 0.7 + 40) % 3) - 1.5) + breathe) return null;
    const u = ((x + z * 0.15 + 60) % 4.6);
    return u < 0.9 ? shellD : shell;
  }));
  edge(() => grp(() => {
    ell(15, 1, 13 + breathe, 8, 8, 8, fur, (x, y, z) => (z > 17.4 + breathe && x < 18 ? shell : fur));
    rod([19, 1, 12], [27 + twitch * 0.4, 1, 9 + twitch], 4.4, 1.9, nose);
  }));
  edge(() => ball([27.5 + twitch * 0.4, 1, 9 + twitch], 2, shellD));
  for (const y of [-3.5, 6]) edge(() => chain([[13, y, 19], [11, y * 1.3, 24 + (y > 0 ? twitch * 0.5 : 0)]], 2.8, 1.4, nose));
  stamp([19, 7.5, 15], t > 36 && t < 39 ? ["KKK"] : [".KK", "KWK", "KKK"], { K: "#3a1c2a", W: "#ffffff" }, 7);
  stamp([20, 7, 10], ["PP"], { P: "#ff8496" }, 6);
  for (const [s, y] of [[1, 10], [-1, 2]]) {
    const k = dig * s;
    edge(() => chain([[11, y, 8], [15 + k * 2.5, y + 1.5, 3 + Math.max(0, k) * 3]], 3.4, 3, fur));
    for (const d of [-1.6, 1.6]) ball([18 + k * 2.5, y + 1.5 + d, 1.5 + Math.max(0, k) * 3], 1.1, claw);
  }
  for (let i = 0; i < 4; i++) {
    const u = ((t + i * 6) % 24) / 24;
    if (u < 0.55) puff([19 + u * 14, 8 + i * 2 - u * 3, 2 + Math.sin(u / 0.55 * Math.PI) * 6], "#f0d098", "#a8784a", i % 2 === 0);
  }
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return animal_pink_fairy_armadillo_iso;
}
]);
