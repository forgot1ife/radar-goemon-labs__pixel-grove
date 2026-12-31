window.pixelBatch("8001-iso",[
function(){
const hip_ball_socket_joint_iso = (() => {
  // 滑らかに回る股関節の球関節　12fps・48コマ
  const K = 0.756, OX = 41, OY = 57;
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

  const BONE = ramp("#ebe0cc", 0.5), CUP = ramp("#b79fa2", 0.55), DEEP = ramp("#8a6f86", 0.55), CART = ramp("#a8d4de", 0.45);
  const HEAD = [0, 2, 29];
  const TURN = Rz(-0.5);
  function still(S) {
    S.rot(TURN, HEAD);
    // 腸骨の翼と腸骨稜
    S.ell(-11, -7, 43, 16, 4, 13, BONE, (x, y, z) => (Math.hypot(x + 12, (z - 44) * 1.2) < 8 ? CUP : BONE));
    S.edge(() => S.chain(bez([-27, -6, 36], [-30, -6, 60], [-4, -6, 64], [8, -6, 45]), 2.6, 2.6, BONE));
    S.ball([9, -5, 43], 3, BONE);
    // 寛骨臼の台座
    S.ell(-1, -6, 29, 13, 5, 13, BONE, (x, y, z) => {
      const r = Math.hypot(x, z - 29);
      return r < 7 ? DEEP : r < 10 ? CUP : BONE;
    });
    // 恥骨と坐骨の輪
    S.edge(() => S.chain(bez([2, -5, 21], [3, -5, 8], [-7, -5, 4], [-15, -5, 10]), 3, 2.8, BONE));
    S.edge(() => S.chain(bez([-15, -5, 10], [-22, -5, 16], [-19, -5, 26], [-10, -6, 28]), 2.8, 3.4, BONE));
    S.ball([-25, -7, 34], 4, BONE);
    S.end();
  }
  function move(t, S) {
    const th = 0.25 * Math.sin(t * TAU / N);
    S.rot(TURN, HEAD);
    // 臼のふち（大腿骨側を開けた馬蹄形）
    S.edge(() => {
      const rim = [];
      for (let i = 0; i <= 16; i++) {
        const a = 0.25 + i / 16 * 4.55;
        rim.push([HEAD[0] + Math.cos(a) * 9.6, -0.5, HEAD[2] + Math.sin(a) * 9.6]);
      }
      S.chain(rim, 2.1, 2.1, BONE);
    });
    S.rot(mul(TURN, Ry(th)), HEAD);
    S.edge(() => S.ball(HEAD, 8, BONE, (x, y, z) => (Math.hypot(x + 2, z - 32) < 2.6 ? CART : BONE)));
    S.edge(() => S.grp(() => {
      S.chain([[5, 2, 27], [16, 2, 21]], 3.6, 4.2, BONE);
      S.ball([19, 1, 23], 5, BONE);
      S.ball([14, 2, 14], 3.2, BONE);
      S.chain([[17, 2, 19], [13, 2, 4], [11, 2, -10]], 4.4, 3.4, BONE);
      S.ball([7.5, 2, -12], 5.2, BONE);
      S.ball([15, 2, -12], 4.8, BONE);
    }));
    S.path([[11.4, 7, -9], [11.4, 7, -15]], CUP[0], 3);
    S.end();
    S.tw(t, 6, [4, 4, 39], hx("#7fd0ff"));
    S.tw(t, 30, [-22, 8, 55], hx("#7fd0ff"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hip_ball_socket_joint_iso;
},
function(){
const hospital_iv_warmer_iso = (() => {
  // 点滴液を温める青い輸液加温器　12fps・48コマ
  const K = 0.774, OX = 41, OY = 61;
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

  const WH = ramp("#e8edf2", 0.45), BASE = ramp("#8fa3bd", 0.5), LCD = ramp("#8fdcf2", 0.35), GRV = ramp("#3f78c8", 0.45);
  const POLE = ramp("#aeb8c8", 0.55), BAG = ramp("#bfe8f4", 0.3), LIQ = ramp("#6fc4e8", 0.35), INK = flat("#2b5c8c"), BTN = ramp("#5fb6a8", 0.4);
  const G1 = ramp("#2f9a5c"), G2 = ramp("#49d07a", 0.3), G3 = flat("#b8ffc8");
  const TUBE = bez([-12, -2, 40], [-10, 6, 29], [-2, 13, 44], [7, 10, 37], 18)
    .concat([[7.5, 10, 31], [7.5, 10, 9]]).concat(bez([7.5, 10, 9], [8, 11, 1], [16, 12, 2], [22, 8, 3], 10));
  const WARM = ["#7fd2f0", "#9bdcea", "#c5e2d6", "#f0dcb8", "#ffc49a", "#ffa98a"].map(h => ramp(h, 0.35));
  const LITE = ["#d4f4ff", "#e2f8fa", "#f2fbe8", "#fff6d8", "#ffe8c8", "#ffd8c0"].map(h => ramp(h, 0.2));
  function still(S) {
    S.prism("z", 0, 4, [[-16, -10], [16, -10], [18, -8], [18, 10], [16, 12], [-16, 12], [-18, 10], [-18, -8]], BASE);
    S.edge(() => S.prism("z", 4, 34, [[-12, -8], [12, -8], [15, -5], [15, 6], [12, 9], [-12, 9], [-15, 6], [-15, -5]], WH, (x, y, z) => {
      if (y < 8.6) return z > 7 && z < 8.5 ? BASE : WH;
      if (x > -12 && x < 2 && z > 17 && z < 30) {
        if (x < -11 || x > 1 || z < 18 || z > 29) return GRV;
        const k = Math.floor((x + 10) / 2.6);
        if (z > 20 && z < 21.5 + k * 1.6 && (x + 10) % 2.6 < 1.5) return INK;
        return LCD;
      }
      if (x > 4 && x < 11 && z > 7) return x < 5.2 || x > 9.8 ? GRV : BASE;
      for (const bx of [-9, -4.5, 0]) if (Math.hypot(x - bx, z - 11) < 1.8) return BTN;
      return WH;
    }));
    // 点滴スタンドと輸液バッグ
    S.cyl(-19, -4, 4, 56, 1.3, 1.3, POLE);
    S.chain([[-19, -4, 55], [-12, -3, 55], [-12, -3, 52]], 1, 1, POLE);
    S.edge(() => S.prism("y", -5, -1, [[-16, 42], [-14, 40], [-10, 40], [-8, 42], [-8, 52], [-10, 54], [-14, 54], [-16, 52]], BAG,
      (x, y, z) => (z < 48 ? LIQ : z < 49 ? LCD : x > -15 && x < -13 ? LITE[1] : BAG)));
    // 溝の留め具
    for (const z of [12, 24]) S.edge(() => S.box(3.5, 11.5, 9, 10, z, z + 2, WH));
  }
  function move(t, S) {
    S.edge(() => S.chain(TUBE, 1.5, 1.5, u => {
      const k = Math.min(5, Math.floor(u * 6.4));
      return ((u * 9 - t / 8 + 20) % 1) < 0.28 ? LITE[k] : WARM[k];
    }));
    for (const z of [12, 24]) S.box(5.6, 9.4, 11.4, 12, z, z + 1.6, POLE);
    const p = 0.5 - 0.5 * Math.cos(t * TAU / 24);
    S.edge(() => S.ell(8, 0, 34, 3.6, 3.6, 3.4, p > 0.66 ? G3 : p > 0.3 ? G2 : G1, null, [0, 0, -1, -34]));
    if (p > 0.66) for (const [dx, dy] of [[-6, -3], [6, -3], [0, -7], [-4, -6], [4, -6]]) S.dot([8, 0, 37], hx("#6fe896"), dx, dy);
    S.steam([-8, -2, 34], 9, t, 1, hx("#ffd8c4"), hx("#c0788a"));
    S.steam([0, -4, 34], 8, t, 3, hx("#ffd8c4"), hx("#c0788a"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hospital_iv_warmer_iso;
},
function(){
const tosenkyo_fan_target_iso = (() => {
  // 扇を投げて的を落とす投扇興　12fps・48コマ
  const K = 0.767, OX = 44, OY = 55;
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

  const FELT = ramp("#c23440"), KIRI = ramp("#e3b784", 0.45), GRAIN = ramp("#c6935f", 0.45), CORD = ramp("#7b3fa0");
  const GOLD = ramp("#f0bc3c"), RED = ramp("#d83440"), DRED = ramp("#a81f3c"), BONE = ramp("#8a4a30"), PALE = ramp("#fff0c8", 0.3), BLUE = ramp("#3f9ad0");
  const P = (a, b, z) => [a + b, b - a, z];
  function still(S) {
    S.box(0, 19, -19, 0, 0, 2, FELT, (x, y, z, i, nz) => (nz > 0.5 && (x < 2 || x > 17 || y < -17 || y > -2) ? GOLD : FELT));
    S.edge(() => S.box(4, 15, -15, -4, 2, 22, KIRI, (x, y, z, i, nz) => {
      if (nz > 0.5) return (x + y * 0.3 + 40) % 4 < 1 ? GRAIN : KIRI;
      if (z > 10 && z < 14) return z > 12.8 || z < 11.2 ? GOLD : CORD;
      return (x - y + z * 0.12 + 40) % 5 < 1.1 ? GRAIN : KIRI;
    }));
    S.ball([9.5, -3.2, 12], 2, GOLD);
    S.chain([[9, -3, 11], [8, -3, 7], [7, -3, 4]], 1, 1.2, CORD);
    S.chain([[10, -3, 11], [11, -3, 7], [12.5, -3, 4]], 1, 1.2, CORD);
    S.edge(() => S.box(6, 13, -13, -6, 22, 25, RED));
  }
  function move(t, S) {
    const p = 0.5 - 0.5 * Math.cos(t * TAU / N);
    const jig = p > 0.72 ? (Math.floor(t / 2) % 2 ? 1 : -1) * (p - 0.72) * 0.55 : 0;
    // 蝶の的
    const C = [9.5, -9.5, 25], big = 1.2;
    S.rot(mul(Rz(-Math.PI / 4), Ry(jig)), C);
    const wing = (s, pts, m, pat) => S.edge(() => S.prism("y", -10.5, -8.5, pts.map(q => [C[0] + s * q[0] * big, C[2] + q[1] * big]), m, pat));
    for (const s of [-1, 1]) {
      wing(s, [[1, 7], [5, 15], [9, 15], [10, 11], [8, 7], [3, 5]], GOLD, (x, y, z) => {
        const d = Math.hypot(Math.abs(x - C[0]) - 6.5, z - C[2] - 11);
        return d < 1.6 ? RED : d < 2.8 ? PALE : GOLD;
      });
      wing(s, [[1, 4], [7, 6], [8, 3], [5, 0], [2, 1]], PALE, (x, y, z) => (Math.hypot(Math.abs(x - C[0]) - 5, z - C[2] - 3) < 1.6 ? BLUE : PALE));
    }
    S.edge(() => S.ell(C[0], -8.5, 30, 1.8, 2, 5, DRED));
    S.ball([C[0], -8.5, 36], 2, DRED);
    S.wire([[C[0], -8.5, 37], [C[0] - 2, -8.5, 40], [C[0] - 4, -8.5, 41]], OUT);
    S.wire([[C[0], -8.5, 37], [C[0] + 2, -8.5, 40], [C[0] + 4, -8.5, 41]], OUT);
    S.end();
    // 舞う扇
    const A = P(-7 + 4.5 * p, 4 - p, 10 + 9 * p + 9 * Math.sin(p * Math.PI));
    S.rot(mul(mul(Rz(-Math.PI / 4), Ry(-0.55 + 1.15 * p)), Rx(-0.28)), A);
    const pts = [[A[0], A[2]]];
    for (let i = 0; i <= 8; i++) { const a = -1.16 + i * 0.29; pts.push([A[0] + Math.sin(a) * 18, A[2] + Math.cos(a) * 18]); }
    S.edge(() => S.prism("y", A[1] - 0.9, A[1] + 0.9, pts, RED, (x, y, z) => {
      const u = x - A[0], v = z - A[2], r = Math.hypot(u, v), a = Math.atan2(u, v), k = Math.floor((a + 1.2) / 0.29);
      if (r < 8) return ((a + 1.2) % 0.39) < 0.14 ? BONE : KIRI;
      if (r > 15) return r > 16.2 ? GOLD : PALE;
      if (Math.hypot(u, v - 11.5) < 2.6) return GOLD;
      return k % 2 ? DRED : RED;
    }));
    S.ball([A[0], A[1] + 1, A[2]], 1.9, GOLD);
    S.end();
    // 風の筋
    const v = Math.sin(t * TAU / N);
    if (v > 0.35) for (let i = 0; i < 3; i++) for (let k = 0; k < 5 - i; k++) S.dot(A, hx("#8fa6d8"), -22 - k - i * 2 + (t % 3), 2 + i * 4);
    S.tw(t, 25, [C[0], -8.5, 42], hx("#ffd45a"), 9, 0);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tosenkyo_fan_target_iso;
},
function(){
const electric_empanada_press_iso = (() => {
  // 半月パイを三つ焼く電気餃子パイ器　12fps・48コマ
  const K = 0.918, OX = 36, OY = 55;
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

  const CREAM = ramp("#f0dfb4", 0.45), PLATE = ramp("#54505f", 0.45), MOLD = ramp("#3b3748", 0.45), PIE = ramp("#e6a23c", 0.55);
  const BROWN = ramp("#b86a1e", 0.55), CRIMP = ramp("#f2bd58", 0.5), METAL = ramp("#b9bfce", 0.55), GRIP = ramp("#8a4a38");
  const L1 = flat("#ff5a46"), L2 = flat("#ffb08c"), L3 = flat("#c2362f");
  const oct = (x0, x1, y0, y1, c) => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
  function still(S) {
    S.edge(() => S.prism("z", 0, 9, oct(-22, 22, -10, 13, 4), CREAM, (x, y, z) => (z > 6.6 && z < 7.6 ? METAL : CREAM)));
    S.box(-20, 20, -8, 11, 9, 10, PLATE);
    // 開いた上ぶた（内側に半月の型）
    S.rot(Rx(1.78), [0, -10, 10]);
    S.edge(() => S.prism("z", 10, 15, oct(-22, 22, -10, 11, 4), CREAM, (x, y, z) => {
      if (z > 10.6) return Math.abs(y - 4) < 1 && Math.abs(x) < 16 ? METAL : CREAM;
      if (Math.abs(x) > 19.5 || y < -7.5 || y > 9) return CREAM;
      for (const cx of [-12.5, 0, 12.5]) {
        const d = Math.hypot((x - cx) / 5.6, (y + 3) / 9);
        if (y > -3 && d < 1) return d > 0.72 ? METAL : MOLD;
      }
      return PLATE;
    }));
    S.edge(() => S.box(-9, 9, 11, 15, 11, 14, GRIP));
    S.end();
    for (const x of [-16, 16]) S.chain([[x - 2, -10, 10], [x + 2, -10, 10]], 2, 2, METAL);
    // 三つの半月パイ
    for (const cx of [-12.6, 0, 12.6]) {
      S.edge(() => S.ell(cx, -3, 10, 5.6, 10, 5.4, PIE, (x, y, z) => {
        const d = Math.hypot(x - cx, (y - 1) * 0.8);
        if (d < 2.6 && z > 13) return BROWN;
        return (Math.floor(x * 1.7) * 7 + Math.floor(y * 1.3) * 11 + 200) % 13 === 0 ? BROWN : PIE;
      }, [0, -1, 0, 3]));
      for (let i = 0; i <= 8; i++) {
        const a = i * Math.PI / 8;
        S.ball([cx + Math.cos(a) * 5.3, -3 + Math.sin(a) * 9.6, 11], 1.4, i % 2 ? CRIMP : BROWN);
      }
      S.chain([[cx - 4.6, -3, 11], [cx + 4.6, -3, 11]], 1.3, 1.3, CRIMP);
    }
  }
  function move(t, S) {
    const p = 0.5 - 0.5 * Math.cos(t * TAU / 24);
    for (const x of [-10, -3]) {
      S.edge(() => S.ell(x, 13, 4.2, 2.4, 1.2, 2.4, p > 0.6 ? L2 : p > 0.25 ? L1 : L3));
      if (p > 0.6) for (const [dx, dy] of [[-5, 0], [5, 0], [0, -4], [0, 4]]) S.dot([x, 14, 4.2], hx("#ff8a6a"), dx, dy);
    }
    S.box(5, 16, 13, 13.6, 2.6, 5.4, PLATE);
    S.ball([8 + 5 * p, 14, 4], 1.2, METAL);
    [-12.6, 0, 12.6].forEach((x, i) => S.steam([x, 0, 19], 17 - (i % 2) * 3, t + i * 8, i));
    S.tw(t, 4, [-12.6, 3, 15], hx("#ffe98a"));
    S.tw(t, 20, [0, 3, 15], hx("#ffe98a"));
    S.tw(t, 36, [12.6, 3, 15], hx("#ffe98a"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_empanada_press_iso;
},
function(){
const photo_corner_album_sheet_iso = (() => {
  // 四隅ポケットで写真を留める台紙　12fps・48コマ
  const K = 0.944, OX = 43, OY = 50;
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

  const PAGE = ramp("#efe2c4", 0.4), COVER = ramp("#8a4f46"), BLACK = flat("#2f2838"), FOIL = ramp("#e8b84a");
  const WHITE1 = flat("#fffdf4"), SKY = flat("#4fa6ec"), SKY2 = flat("#8fccf6"), SUN = flat("#ffc62e"), CLOUD = flat("#ffffff");
  const MT = flat("#59619f"), SNOW = flat("#e6eeff"), HILL = flat("#4c9c4a"), PINE = flat("#1f5c46"), LAKE = flat("#2f7cbc"), GLINT = flat("#9fdcf6");
  const CARD = flat("#ecd9ae"), CARD2 = flat("#dcc391");
  const TILT = -0.66, F = [0, 16, 3];
  function photo(x, y) {
    const u = x, v = y + 11;
    if (Math.abs(u) > 13 || v < 1.4 || v > 20.6) return WHITE1;
    if (v > 15.4) return (v % 2.6 < 0.9 && Math.abs(u - 2 + (v % 5)) < 5) ? GLINT : LAKE;
    if (v > 12.6 + Math.sin(u * 0.45) * 1.2) return HILL;
    for (const c of [-10, -7, 9.5]) if (v > 8.4 && Math.abs(u - c) < (v - 8.4) * 0.42) return PINE;
    const m = Math.min(5 + Math.abs(u + 3) * 0.95, 8 + Math.abs(u - 6) * 0.9);
    if (v > m) return v < m + 2.6 ? SNOW : MT;
    if (Math.hypot(u - 7.5, v - 5) < 2.3) return SUN;
    if (Math.hypot((u + 7) / 2, v - 4.5) < 1.9) return CLOUD;
    return v < 6 ? SKY : SKY2;
  }
  function sheet(x, y) {
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const du = 14.2 - sx * x, dv = 11.2 - sy * y;
      if (du >= -0.4 && dv >= -0.4 && du + dv < 8.2) return du + dv > 6.8 ? FOIL : BLACK;
    }
    if (Math.abs(x) < 14.4 && Math.abs(y) < 11.4) return photo(x, y);
    if (x < -16.5 && (Math.abs(y + 9) < 1.4 || Math.abs(y) < 1.4 || Math.abs(y - 9) < 1.4)) return BLACK;
    return (Math.floor(x * 1.3) * 5 + Math.floor(y * 1.7) * 3 + 300) % 17 === 0 ? CARD2 : CARD;
  }
  function still(S) {
    S.box(-21, 20, -12, 18, 0, 3, COVER);
    S.chain([[-12, -8, 3], [-12, -7, 16]], 1.4, 1.4, COVER);
    S.chain([[12, -8, 3], [12, -7, 16]], 1.4, 1.4, COVER);
    S.rot(Rx(TILT), F);
    S.edge(() => S.box(-20, 17, -16, 16, 3, 6, PAGE, (x, y, z, i, nz) => (nz > 0.5 ? sheet(x, y) : COVER)));
    for (const y of [-9, 0, 9]) S.chain([[-20.5, y, 3], [-21, y, 7], [-17.5, y, 7]], 1, 1, FOIL);
    S.end();
  }
  function move(t, S) {
    // めくれかけたページ端
    const lift = 0.22 + 0.2 * Math.sin(t * TAU / N);
    const seam = [17, 0, 5];
    const M = Rx(TILT), rel = [seam[0] - F[0], seam[1] - F[1], seam[2] - F[2]];
    const moved = [0, 1, 2].map(r => M[r * 3] * rel[0] + M[r * 3 + 1] * rel[1] + M[r * 3 + 2] * rel[2] + F[r]);
    S.rot(mul(M, Ry(-lift)), seam, [0, 1, 2].map(r => moved[r] - seam[r]));
    S.edge(() => S.prism("z", 4.4, 5.8, [[17, -16], [21, -16], [22.5, -12], [22.5, 12], [21, 16], [17, 16]], PAGE, x => (x > 21.2 ? WHITE1 : PAGE)));
    S.end();
    S.rot(M, F);
    [[-12, -9], [12, -9], [12, 9], [-12, 9]].forEach(([x, y], i) => S.tw(t, i * 12 + 1, [x, y, 6.5], hx("#ffe98a")));
    const s = (t * 2) % 96 - 30;
    for (let k = -10; k <= 9; k += 1) {
      const x = s - 14 - k * 0.6;
      if (x > -12 && x < 12) S.line([x, k, 6.4], [x, k, 6.4], hx("#ffffff"), 1.5);
    }
    S.end();
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return photo_corner_album_sheet_iso;
},
function(){
const butcher_block_island_iso = (() => {
  // 厚い木口寄木天板のキッチン作業台　12fps・48コマ
  const K = 0.907, OX = 39, OY = 56;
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

  const OAK = ramp("#c4874a", 0.5), WAL = ramp("#8a5230", 0.5), MAPLE = ramp("#e8bd7c", 0.45), SEAM = ramp("#6a3c28", 0.45);
  const LEG = ramp("#a96c3c", 0.55), BRASS = ramp("#e2b448", 0.55), COPPER = ramp("#d0704a", 0.55), STEEL = ramp("#c4cbdc", 0.55);
  const TOM = ramp("#e0453a"), LEAF = ramp("#4d9b4c"), BREAD = ramp("#d99a4e"), CRUMB = ramp("#f6dca4", 0.3);
  const block = (x, y, z, i, nz) => {
    const gx = Math.floor((x + 100) / 6.4), gy = Math.floor((y + 100) / 6.5), gz = Math.floor((z - 25) / 4.2);
    if (nz > 0.5) {
      const u = (x + 100) % 6.4, v = (y + 100) % 6.5;
      if (u < 0.7 || v < 0.7) return SEAM;
      const m = (gx + gy) % 2 ? WAL : OAK;
      return (gx + gy) % 2 === 0 && Math.abs(u - v) < 0.6 ? MAPLE : m;
    }
    const side = x > 20.4 ? gy : gx;
    return (side + gz + 20) % 2 ? WAL : MAPLE;
  };
  function still(S) {
    for (const x of [-17, 17]) for (const y of [-10, 10]) S.edge(() => {
      S.box(x - 2.4, x + 2.4, y - 2.4, y + 2.4, 0, 24, LEG, (a, b, z) => (z < 2.5 ? SEAM : LEG));
    });
    // 下段の格子棚
    for (const y of [-7.5, -2.5, 2.5, 7.5]) S.box(-15, 15, y - 1.4, y + 1.4, 7, 9, OAK);
    for (const x of [-16, 16]) S.box(x - 1.5, x + 1.5, -10, 10, 6, 9, LEG);
    S.edge(() => S.box(-19, 19, -12, 12, 21, 25, LEG, (x, y, z) => (Math.abs(z - 23) < 0.6 ? SEAM : LEG)));
    S.ball([0, 12.5, 23], 1.3, BRASS);
    S.edge(() => S.box(-21, 21, -14, 14, 25, 33, OAK, block));
    // 天板のパンとトマト
    S.edge(() => {
      S.ell(-9, -4, 37, 8, 5, 4.6, BREAD, (x, y, z) => (z > 38.5 && Math.abs(((x + y * 0.6 + 100) % 5) - 2.5) < 0.9 ? CRUMB : BREAD));
      S.ball([8, 1, 37], 4.2, TOM);
      S.chain([[8, 1, 41], [9, 0, 43]], 0.9, 0.9, LEAF);
      S.ball([6.5, 1.5, 41], 1.4, LEAF);
    });
    S.chain([[22.5, -11, 30], [22.5, 11, 30]], 1, 1, BRASS);
    for (const y of [-11, 11]) S.chain([[21, y, 30], [23, y, 30]], 1.2, 1.2, BRASS);
  }
  function move(t, S) {
    [[-6, 0], [6, 1.7]].forEach(([y, ph], n) => {
      const a = 0.26 * Math.sin(t * TAU / 24 + ph);
      S.rot(Rx(a), [23, y, 30]);
      S.edge(() => {
        S.chain([[23.5, y, 31], [24, y, 28], [23.5, y, 24]], 0.9, 0.9, BRASS);
        if (n === 0) {
          S.chain([[23.5, y, 24], [23.5, y, 16]], 1.1, 1.1, STEEL);
          S.ell(23.5, y, 13.5, 3, 3.6, 3, COPPER);
        } else {
          S.chain([[23.5, y, 24], [23.5, y, 20]], 1.3, 1.3, WAL);
          S.ell(23.5, y, 14.5, 1.8, 5.4, 5.4, COPPER, (px, py, pz) => (Math.hypot(py - y, pz - 14.5) < 2.6 ? BRASS : COPPER));
        }
      });
      S.end();
    });
    const s = t * 2 - 40;
    for (let k = -13; k <= 13; k++) {
      const x = s - k * 0.7;
      if (x > -20 && x < 20 && Math.abs(k % 5) < 3) S.line([x, k, 33.3], [x, k, 33.3], hx("#ffe9b8"), 1.2);
    }
    S.tw(t, 10, [-18, 11, 33.5], hx("#ffd45a"));
    S.tw(t, 34, [16, -10, 33.5], hx("#ffd45a"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return butcher_block_island_iso;
},
function(){
const drum_machine_step_grid_iso = (() => {
  // 十六個の光る鍵が拍を刻むリズム盤　12fps・48コマ
  const K = 0.872, OX = 40, OY = 43;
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

  const CASE = ramp("#4b4a5a", 0.5), EDGE = ramp("#7c7d92", 0.45), WELL = ramp("#2b2938", 0.4), KNOB = ramp("#c9cede", 0.55);
  const ORG = ramp("#ee8a32"), SCR = flat("#15283a"), BAR = flat("#56e8c8"), OFFLED = flat("#6b2c38"), ONLED = flat("#ff6a5a");
  const HUES = ["#d0586a", "#cf9a48", "#4fa878", "#4f7fc4"];
  const OFF = HUES.map(h => ramp(h, 0.55));
  const DIM = ["#f08494", "#f2c064", "#74d29c", "#74a8ee"].map(h => ramp(h, 0.3));
  const ON = ["#ffc4c8", "#fff0a8", "#c4ffd8", "#c4e8ff"].map(flat);
  const oct = (x0, x1, y0, y1, c) => [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
  function still(S) {
    S.edge(() => S.prism("z", 0, 7, oct(-22, 22, -21, 20, 4), CASE, (x, y, z) => {
      if (z > 6.5) {
        if (y > -8.5 && y < 18.5 && Math.abs(x) < 19) return WELL;
        return x < -20.6 || y > 18.8 || x > 20.6 || y < -19.8 ? EDGE : CASE;
      }
      if (z < 2) return WELL;
      if (y > 19.5 && z > 3 && z < 5 && x > -16 && x < -4) return (x + 40) % 3 < 1.5 ? WELL : EDGE;
      return CASE;
    }));
    S.box(-18, -3, -18, -11, 7, 8, SCR);
    for (const x of [4, 11, 18]) {
      S.edge(() => S.cyl(x - 1, -15, 7, 11, 2.8, 2.6, x === 18 ? ORG : KNOB));
      S.line([x - 1, -15, 11.3], [x + 0.6, -13.4, 11.3], OUT, 1.5);
    }
  }
  function move(t, S) {
    const step = Math.floor(t / 3) % 16;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const n = r * 4 + c, x = -13.8 + c * 9.2, y = -4.8 + r * 6.6;
      const age = (step - n + 16) % 16, m = age === 0 ? ON[r] : age === 1 ? DIM[r] : OFF[r];
      const h = age === 0 ? 8.8 : 10;
      S.edge(() => S.prism("z", 7, h, oct(x - 3.7, x + 3.7, y - 2.5, y + 2.5, 1.2), m));
      if (age === 0) for (const [dx, dy] of [[-8, -1], [8, -1], [0, -6], [-5, -4], [5, -4]]) S.dot([x, y, h], hx("#ffffff"), dx, dy);
    }
    for (let i = 0; i < 5; i++) {
      const h = 1 + Math.abs(Math.sin(t * TAU / 24 + i * 1.3)) * 4.5;
      for (let k = 0; k < h; k += 1.2) S.line([-16 + i * 2.8, -12.5 - k, 8.3], [-15 + i * 2.8, -12.5 - k, 8.3], BAR[2], 1.5);
    }
    for (let i = 0; i < 16; i++) S.box(-18 + i * 2.3, -16.8 + i * 2.3, -10.6, -9.4, 7, 7.8, Math.floor(step) === i ? ONLED : OFFLED);
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drum_machine_step_grid_iso;
},
function(){
const cast_iron_horse_hitch_iso = (() => {
  // 馬頭飾りのクラシックな鋳鉄馬繋ぎ柱　12fps・48コマ
  const K = 0.863, OX = 36, OY = 66;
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

  const IRON = ramp("#4b5270", 0.6), DARK = ramp("#343850", 0.55), RIDGE = ramp("#5c6488", 0.55), STONE = ramp("#a7a3ad", 0.5), EYE = flat("#dfe8ff");
  const TURN = Rz(-0.5), PIV = [0, 0, 40];
  function still(S) {
    S.edge(() => S.box(-10, 10, -10, 10, 0, 3, STONE, (x, y, z) => (((x + y * 2 + 60) % 11) < 1 ? DARK : STONE)));
    S.edge(() => S.box(-6.5, 6.5, -6.5, 6.5, 3, 6, IRON));
    S.cyl(0, 0, 6, 9, 5.6, 4, IRON);
    S.cyl(0, 0, 9, 38, 3.4, 3, IRON, (x, y) => (Math.floor((Math.atan2(y, x) + 4) * 3.2) % 2 ? DARK : IRON));
    for (const [z, r] of [[9, 4.6], [24, 4.4], [37, 4.8]]) S.edge(() => S.cyl(0, 0, z, z + 2.4, r, r, RIDGE));
    S.cyl(0, 0, 39, 42, 3, 5, IRON);
    S.rot(TURN, PIV);
    // 首
    S.grp(() => {
      S.chain([[0, 0, 43], [1, 0, 50], [4, 0, 56]], 5.8, 4.8, IRON);
      S.ell(5, 0, 56.5, 5.6, 4.4, 5, IRON);
      S.chain([[6, 0, 56], [11, 0, 51], [15, 0, 47]], 4.4, 2.8, IRON);
      S.ball([15.5, 0, 46.5], 3.2, IRON);
      S.ball([7, 0, 52], 3.6, IRON);
    });
    // たてがみ
    for (let i = 0; i < 6; i++) S.edge(() => S.ell(-4 + i * 1.3 + (i > 3 ? 1 : 0), 0, 44 + i * 3.4, 2.8, 2.4, 2.2, RIDGE));
    for (const y of [-2.6, 2.6]) S.edge(() => S.cyl(2.5, y, 59, 66, 2.3, 0.3, IRON));
    S.edge(() => S.chain([[3, 0, 61], [7, 0, 60], [8.5, 0, 57]], 1.2, 0.9, RIDGE));
    S.stamp([8.5, 4.3, 57], ["KK.", "KWK", ".KK"], { K: OUT, W: EYE[0] }, 8);
    S.stamp([17, 2.6, 47], ["KK"], { K: OUT }, 7);
    S.path([[12, 3.5, 46.5], [15.5, 3.2, 44]], OUT, 5);
    S.end();
  }
  function move(t, S) {
    const M = TURN, mouth = [13.5, 0, 43];
    const rel = [mouth[0] - PIV[0], mouth[1] - PIV[1], mouth[2] - PIV[2]];
    const at = [0, 1, 2].map(r => M[r * 3] * rel[0] + M[r * 3 + 1] * rel[1] + M[r * 3 + 2] * rel[2] + PIV[r]);
    S.rot(mul(TURN, Ry(0.38 * Math.sin(t * TAU / 24))), mouth, [0, 1, 2].map(r => at[r] - mouth[r]));
    const ring = [];
    for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU; ring.push([13.5 + Math.sin(a) * 6, 3.6, 37 + Math.cos(a) * 6]); }
    S.edge(() => S.chain(ring, 1.4, 1.4, RIDGE));
    S.end();
    const z = (t * 1.5) % 72 - 8;
    if (z > 8 && z < 37) S.line([1.5, 3.4, z], [1.5, 3.4, z + 4], hx("#e8f0ff"), 2);
    S.rot(TURN, PIV);
    S.tw(t, 8, [4, 5, 62], hx("#a8c8ff"));
    S.tw(t, 28, [14, 4, 50], hx("#a8c8ff"));
    S.end();
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cast_iron_horse_hitch_iso;
},
function(){
const calcite_double_refraction_iso = (() => {
  // 線を二重に映す透明方解石の複屈折　12fps・48コマ
  const K = 0.78, OX = 40, OY = 44;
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

  const PAPER = flat("#f6f1e2"), PSIDE = ramp("#cfc4ae", 0.4), INK = flat("#1f1a2c");
  const GLASS = flat("#d6f2fc"), GLASS2 = flat("#bfe6f8"), SHINE = flat("#ffffff"), LEFT = flat("#98cbe8"), LEFT2 = flat("#b6dff4"), RIGHT = flat("#72a8d0"), RIGHT2 = flat("#8abce0"), GHOST = flat("#3c4466"), FAINT = flat("#5a80ac");
  const KX = 0.32, KY = -0.2, SK = 0.26, A = 13, B = 11, Z0 = 2, H = 17;
  const corner = (u, v, h) => [u + SK * v + KX * h, v + KY * h, Z0 + h];
  function still(S) {
    S.edge(() => S.box(-24, 24, -19, 19, 0, 2, PSIDE, (x, y, z, i, nz) => (nz > 0.5 ? (Math.abs(y) < 1.4 && Math.abs(x) < 22 ? INK : PAPER) : PSIDE)));
  }
  function move(t, S) {
    const w = Math.sin(t * TAU / N), sep = 4.6 + 2.4 * w;
    S.rot(Rz(0.09 * w), [0, 0, Z0]);
    const pl = [
      [1, -SK, -KX + SK * KY, A + (-KX + SK * KY) * Z0],
      [-1, SK, KX - SK * KY, A + (KX - SK * KY) * Z0],
      [0, 1, -KY, B - KY * Z0],
      [0, -1, KY, B + KY * Z0],
      [0, 0, 1, Z0 + H], [0, 0, -1, -Z0]
    ];
    S.edge(() => S.solid(pl, [KX * H / 2, KY * H / 2, Z0 + H / 2], 24, GLASS, (x, y, z, i, nz) => {
      const h = z - Z0, v = y - KY * h, u = x - KX * h - SK * v;
      if (nz > 0.5) {
        const yy = y - KY * H * 0.55;
        if (Math.abs(yy - sep) < 1.15 || Math.abs(yy + sep) < 1.15) return GHOST;
        const d = u + v * 0.8 + 6;
        if (Math.abs(d) < 1.3 || Math.abs(d - 3.4) < 0.6) return SHINE;
        return (u + v * 0.8) > 8 ? GLASS2 : GLASS;
      }
      if (v > B - 0.6) {
        if (Math.abs(h - 4 - u * 0.12) < 0.8) return FAINT;
        return Math.abs(u - h * 0.7 + 3) < 1.6 ? LEFT2 : LEFT;
      }
      if (h < 9 && (Math.abs(v - sep * 0.8) < 1 || Math.abs(v + sep * 0.8) < 1)) return FAINT;
      return Math.abs(v + h * 0.6 - 4) < 1.6 ? RIGHT2 : RIGHT;
    }));
    const c = [corner(-A, -B, H), corner(A, -B, H), corner(A, B, H), corner(-A, B, H), corner(A, B, 0), corner(-A, B, 0), corner(A, -B, 0)];
    const W1 = hx("#ffffff"), W2 = hx("#e4f8ff");
    S.path([c[3], c[0], c[1]], W2, 2);
    S.path([c[3], c[2], c[1]], W1, 2);
    S.line(c[2], c[4], W1, 2);
    S.path([c[5], c[4], c[6]], hx("#c8ecfc"), 2);
    S.tw(t, 6, c[3], hx("#8fe0ff"));
    S.tw(t, 22, c[1], hx("#ffb0e0"));
    S.tw(t, 36, c[4], hx("#fff08a"));
    S.end();
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return calcite_double_refraction_iso;
},
function(){
const glacial_kettle_pond_iso = (() => {
  // 氷河が残した丸い窪地の氷河湖床　12fps・48コマ
  const K = 0.919, OX = 40, OY = 47;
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

  const MOSS = ramp("#6fa844", 0.5), MOSS2 = ramp("#8cbf4e", 0.45), MOSS3 = ramp("#4f8a40", 0.45), SOIL = ramp("#8a6248", 0.5), SOIL2 = ramp("#6c4a3c", 0.45);
  const ROCK = ramp("#a4a2b0", 0.55), ROCK2 = ramp("#c4bfc4", 0.5), FLOWER = ramp("#f4f0ff", 0.3), YEL = flat("#ffd23c");
  const WALL = flat("#5c5848"), WALL2 = flat("#7a7258"), DEEP = flat("#1f7486"), MID = flat("#2c97a0"), SHAL = flat("#4cbcb4"), RIP = flat("#a4ece0"), RIP2 = flat("#e8fffa");
  const R = 15;
  const oct = [[-24, -12], [-12, -24], [12, -24], [24, -12], [24, 12], [12, 24], [-12, 24], [-24, 12]];
  const noise = (x, y) => ((Math.floor(x / 2) * 37 + Math.floor(y / 2) * 91 + 4000) % 17);
  function still(S) {
    S.edge(() => S.prism("z", 0, 10, oct, SOIL, (x, y, z) => {
      if (z > 9.5) {
        const r = Math.hypot(x, y);
        if (r < R + 2.4) return noise(x, y) % 3 ? ROCK2 : ROCK;
        const n = noise(x, y);
        return n < 4 ? MOSS2 : n < 7 ? MOSS3 : MOSS;
      }
      if (z > 7.4 - (noise(x, y + z) % 3) * 0.6) return MOSS3;
      if (z < 3.4 + Math.sin((x + y) * 0.35)) return SOIL2;
      return noise(x * 1.7 + z, y + z * 2) < 2 ? ROCK : SOIL;
    }));
    for (const [x, y, r] of [[-17, -9, 4.4], [-12, -16, 3], [15, -13, 3.4], [-19, 7, 2.6], [8, 19, 3], [13, 16, 2], [19, 4, 2.2]])
      S.edge(() => S.ell(x, y, 10.5, r, r * 0.9, r * 0.8, ROCK));
    for (const [x, y] of [[-6, -20], [-20, -2], [20, -7], [-10, 19], [18, 11]]) {
      S.edge(() => S.ell(x, y, 10, 4, 4, 2.6, MOSS2));
      for (const [dx, dy, h] of [[-2, 1, 6], [0, -1, 8], [2, 1, 5]]) S.chain([[x + dx, y + dy, 11], [x + dx * 1.5, y + dy * 1.4, 11 + h]], 0.9, 0.6, MOSS3);
    }
    for (const [x, y] of [[-21, 9], [2, 21], [16, -16]]) {
      S.chain([[x, y, 10], [x, y, 14]], 0.7, 0.7, MOSS3);
      S.edge(() => S.ball([x, y, 15], 1.8, FLOWER));
      S.dot([x, y, 17], YEL[0], 0, 0);
      S.stamp([x, y, 16.5], ["Y"], { Y: YEL[0] }, 4);
    }
  }
  function move(t, S) {
    S.prism("z", 10, 10.3, circle(0, 0, R, R, 28), MID, (x, y) => {
      const d = Math.hypot(x - 3.4, y - 3.4);
      if (d > R - 0.4) return (Math.hypot(x - 1.4, y - 1.4) > R - 0.4) ? WALL : WALL2;
      if (d > R - 2) return SHAL;
      const k = Math.hypot(x - 4, y - 3);
      const w = ((k - t * 0.25) % 6 + 6) % 6;
      if (w < 0.9 && k > 1.5 && k < 11) return k < 6 ? RIP2 : RIP;
      return d < 6 ? DEEP : d > 10 ? SHAL : MID;
    });
    S.tw(t, 12, [-3, 6, 10.5], hx("#a4ece0"));
    S.tw(t, 36, [9, -2, 10.5], hx("#a4ece0"));
  }
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glacial_kettle_pond_iso;
}
]);
