window.pixelBatch("7751-iso",[
function(){
const electric_heel_buffer_iso = (() => {
  // かかとを滑らかにする電動角質ローラー　12fps・48コマ
  const K = 0.792, OX = 39, OY = 52;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#e6ecf6", 0.42), aqua = ramp("#63c4e8"), blue = ramp("#2a6fd0", 0.55), deep = ramp("#1c4a9c", 0.5);
  const grit = ramp("#7fd4ff", 0.35), steel = ramp("#aab6cc");
  const hy = -10, hz = 24;
  const grip = smooth([uv(-22, 12, 0), uv(-20, 9, 8), uv(-13, 4, 14), uv(-5, -2, 16), [0, hy + 2, hz - 11]], 6);
  function still(S) {
    S.chain(grip, 6, 4.6, white);
    S.chain(grip.slice(3, 17).map(p => [p[0] + 2.6, p[1] + 2.6, p[2] + 2.6]), 3, 2.6, aqua);
    S.edge(() => { const b = grip[13]; S.ell(b[0] + 5.4, b[1] + 5.4, b[2] + 4, 2.4, 2.4, 2, blue); });
    // ローラーを抱えるヨーク
    S.grp(() => {
      S.box(0, hy - 2, hz - 10.5, 15, 3.4, 2.6, white);
      for (const s of [-1, 1]) {
        S.box(s * 15, hy, hz - 5, 2.4, 4, 7, white);
        S.xpr(s * 15 - 2.4, s * 15 + 2.4, circle([hy, hz, 0], 6, [1, 0, 0], [0, 1, 0], 18).map(p => [p[0], p[1]]), white);
      }
    });
    S.edge(() => { for (const s of [-1, 1]) S.ell(s * 17.6, hy, hz, 1.6, 3.4, 3.4, aqua); });
  }
  function anim(t, S) {
    const roll = t / 48 * Math.PI * 4;
    const ring = [];
    for (let i = 0; i < 24; i++) ring.push([hy + Math.cos(i / 24 * Math.PI * 2) * 9.5, hz + Math.sin(i / 24 * Math.PI * 2) * 9.5]);
    S.edge(() => S.xpr(-12.6, 12.6, ring, blue, (x, y, z) => {
      const a = Math.atan2(z - hz, y - hy) + roll;
      const k = ((a / (Math.PI / 4)) % 1 + 1) % 1;
      const speck = Math.sin(x * 2.9 + Math.floor(a / (Math.PI / 4)) * 4.1) > 0.72;
      if (Math.abs(x) > 11.4) return deep;
      if (k < 0.16) return speck ? grit : aqua;
      if (k < 0.3) return grit;
      return speck && k > 0.62 ? aqua : k > 0.82 ? deep : blue;
    }));
    S.tw(t, 4, [-8, hy + 6, hz + 7], hx("#8fe4ff"));
    S.tw(t, 22, [7, hy + 8, hz + 5], hx("#8fe4ff"));
    S.tw(t, 36, [1, hy + 2, hz + 9], hx("#8fe4ff"));
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 24) / 24;
      if (k < 0.75) S.puff([12 + k * 10, hy - 6 - k * 10, hz + 4 + Math.sin(k * 3) * 7], k < 0.4 ? 1 : 0, hx("#d8f4ff"), hx("#3f6fb0"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return electric_heel_buffer_iso;
},
function(){
const eyelet_punch_pliers_iso = (() => {
  // 穴に金属ハトメを打ち込むハトメパンチ　12fps・48コマ
  const K = 0.863, OX = 41, OY = 47;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#b4c0d6", 0.55), dsteel = ramp("#7d89a6", 0.5), blue = ramp("#2463c8", 0.55), gold = ramp("#f0bc3c", 0.52);
  const M = lean(0.82);
  function still(S) {}
  function anim(t, S) {
    const u = t % 48;
    const press = u < 10 ? 0 : u < 17 ? (u - 10) / 7 : u < 28 ? 1 : u < 36 ? 1 - (u - 28) / 8 : 0;
    const open = 1 - press;
    S.rot(M, [0, 0, 8], null, () => {
      const Z = 8;
      for (const s of [-1, 1]) {
        const lift = s > 0 ? 1.6 : -0.4;
        const grip = smooth([[s * (-1), -1, Z + lift], [s * (4 + 3 * open), 7, Z + lift], [s * (8 + 6 * open), 16, Z + lift], [s * (7 + 6 * open), 27, Z + lift]], 5);
        const jaw = smooth([[0, -2, Z + lift], [s * (-6 - 3 * open), -9, Z + lift], [s * (-8 - 4 * open), -17, Z + lift], [s * (-2 - 3.6 * open), -22, Z + lift]], 5);
        S.edge(() => {
          S.chain(jaw, 3.8, 3, steel);
          S.chain(grip.slice(0, 7), 3, 3, dsteel);
          S.chain(grip.slice(6), 4.1, 4.5, blue, (x, y) => ((y + 40) % 4) < 1.1 && y > 10 && y < 24 ? ramp("#173f8c", 0.5) : blue);
        });
        // 打ち込みの刃と受け皿
        const tx = s * (-2 - 3.6 * open);
        S.edge(() => S.cyl(tx - s * 0.4, -22, Z + lift - 2, Z + lift + 3.4, 2.4, s > 0 ? 1.2 : 2.4, s > 0 ? dsteel : gold));
      }
      S.edge(() => { S.cyl(0, -2, Z, Z + 7, 4.6, 4.6, steel); S.cyl(0, -2, Z + 7, Z + 8.4, 2.4, 2.4, dsteel); });
      S.path([[-4 - 3 * open, 11, Z + 2], [-2, 8, Z + 2], [0, 11, Z + 2], [2, 8, Z + 2], [4 + 3 * open, 11, Z + 2]], hx("#4a5470"), 2);
      S.line([-1.5, -3, Z + 9], [1.5, -1, Z + 9], hx("#39405c"), 3);
    });
    const eyelet = (p, r) => S.edge(() => S.chain(circle(p, r + 0.8, [R2, -R2, 0], [0.14, 0.14, 0.98], 24), 1.4, 1.4, gold, null, 0.8));
    const bob = k => Math.sin((t / 48 + k) * Math.PI * 2) * 2;
    eyelet(uv(-20, -2, 26 + bob(0)), 4.2);
    eyelet(uv(20, -4, 30 + bob(0.33)), 3.6);
    eyelet(uv(19, 14, 8 + bob(0.66)), 4.2);
    S.tw(t, 16, uv(0, -8, 38), hx("#ffd23c"));
    S.tw(t, 19, uv(0, -8, 38), hx("#ffd23c"), -8, 4);
    S.tw(t, 22, uv(20, -4, 30), hx("#ffd23c"), 3, -5);
    S.tw(t, 2, uv(-20, -2, 26), hx("#ffd23c"), -4, -4);
    S.tw(t, 34, uv(19, 14, 8), hx("#ffd23c"), 4, -4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return eyelet_punch_pliers_iso;
},
function(){
const moroccan_octagonal_table_iso = (() => {
  // 螺鈿象嵌が輝く八角形のモロッコ小机　12fps・48コマ
  const K = 1.032, OX = 40, OY = 55;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#8a3f22", 0.55), dark = ramp("#4e1f1c", 0.5), shell = ramp("#f4f0e8", 0.3);
  const pearls = [ramp("#f7c6e0", 0.3), ramp("#bdeef0", 0.3), ramp("#f4f4fa", 0.3), ramp("#d9c8fa", 0.3)];
  const oct = r => { const p = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; };
  function still(S) {
    const P = oct(19);
    for (let i = 0; i < 8; i++) {
      const a = P[i], b = P[(i + 1) % 8];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey);
      const tx = ex / l, ty = ey / l, nx = ty, ny = -tx;
      const q = [a, b, [b[0] - nx * 1.6, b[1] - ny * 1.6], [a[0] - nx * 1.6, a[1] - ny * 1.6]];
      S.vpr(0, 22, q, wood, (x, y, z) => {
        const u = ((x - mx) * tx + (y - my) * ty) / (l / 2), au = Math.abs(u);
        if (au < 0.74) {
          const arch = 14.5 * Math.pow(1 - Math.pow(au / 0.74, 2), 0.55) + (au < 0.14 ? 1.6 * (1 - au / 0.14) : 0);
          if (z < arch) return null;
          if (z < arch + 1.5) return dark;
        }
        if (z > 18.6 && z < 20.4 && ((u + 1) * 3.6 % 1) < 0.45) return shell;
        return wood;
      });
    }
    for (const p of P) S.edge(() => { S.cyl(p[0], p[1], 0, 22, 2.1, 2.1, dark); S.cyl(p[0], p[1], 0, 2.5, 2.8, 2.4, wood); });
    S.vpr(22, 23.6, oct(22), dark);
  }
  function anim(t, S) {
    S.edge(() => S.vpr(23.6, 27, oct(24), wood, (x, y, z, i, nx, ny, nz) => {
      if (nz < 0.5) return ((Math.atan2(y, x) * 12 + 40) % 2) < 0.5 && z > 24.4 && z < 26 ? shell : dark;
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      const flow = Math.floor((a / (Math.PI * 2) + t / 48 + r * 0.02 + 2) * 8) % 4;
      const k = Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - 0.5) * 2; // 0:谷 1:先端
      const star = 8 + 9 * k * k;
      if (r < 4) return r < 2 ? pearls[(flow + 2) % 4] : ramp("#2b8a86", 0.5);
      if (r < 5.2) return dark;
      if (r < star - 1) return pearls[flow];
      if (r < star + 0.6) return dark;
      if (r > 18.6 && r < 20.6) return k < 0.3 ? pearls[(flow + 1) % 4] : ramp("#e2a33c", 0.5);
      return wood;
    }));
    S.tw(t, 4, [-9, -3, 28]);
    S.tw(t, 20, [10, -6, 28], hx("#8ff0f0"));
    S.tw(t, 34, [3, 12, 28], hx("#ff9fd0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return moroccan_octagonal_table_iso;
},
function(){
const tape_echo_unit_iso = (() => {
  // 磁気テープが輪になって回るエコー機器　12fps・48コマ
  const K = 0.85, OX = 40, OY = 48;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#2e2b3e", 0.5), silver = ramp("#c3cbdc", 0.45), panel = ramp("#1f4a56", 0.5), tape = ramp("#9a5a28", 0.55);
  const cream = ramp("#efe8d8", 0.35), knob = ramp("#494560", 0.55), amber = ramp("#f0b23a");
  const reels = [[-11, -3], [12, -3]];
  const loop = smooth([[-18, -5, 20], [-11, -11.5, 20], [0, -8, 20], [12, -11.5, 20], [19, -4, 20], [13, 4, 20], [5, 8, 20], [0, 3, 20], [-6, 8.5, 20], [-15, 6, 20], [-18, -5, 20]], 8);
  function still(S) {
    for (const x of [-20, 20]) for (const y of [-10, 10]) S.cyl(x, y, -3, 1, 2.6, 2.6, knob);
    S.box(0, 0, 8, 24, 15, 7.4, body);
    S.edge(() => {
      S.box(0, 0, 16, 24.6, 15.6, 1.2, silver, (x, y, z, i, nx, ny, nz) => nz > 0.5 && Math.abs(x) < 21.5 && Math.abs(y) < 13 ? panel : silver);
      S.box(0, 15.2, 8, 22, 0.6, 5.6, silver);
    });
    // 正面のつまみ
    [-15, -7, 1].forEach((x, i) => S.edge(() => {
      const c = circle([x, 8, 0], 3.2, [1, 0, 0], [0, 1, 0], 14).map(p => [p[0], p[1]]);
      S.ypr(15.8, 18.4, c, knob, (px, py, pz) => py > 17.8 && Math.abs(px - x - (i - 1) * (pz - 8) * 0.5) < 0.7 && pz > 8 ? cream : knob);
    }));
    S.edge(() => S.box(9, 16.2, 8, 2.6, 0.6, 3.6, body, (x, y, z) => ((x * 1.2 + 40) % 2) < 1 && z < 6 + (x - 6) ? amber : body));
    // 取っ手
    S.edge(() => S.chain([[-12, -15, 15], [-12, -18, 19], [10, -18, 19], [10, -15, 15]], 1.5, 1.5, silver));
  }
  function anim(t, S) {
    const spin = t / 48 * Math.PI * 2;
    reels.forEach(([x, y]) => S.edge(() => {
      S.cyl(x, y, 17, 20.5, 8, 8, silver, (px, py, pz) => {
        const r = Math.hypot(px - x, py - y), a = ((Math.atan2(py - y, px - x) - spin * 2) / (Math.PI * 2 / 3) % 1 + 1) % 1;
        if (pz > 20 && r > 2.6 && r < 6.2 && a < 0.55) return r > 4.6 ? tape : body;
        return silver;
      });
      S.cyl(x, y, 20.5, 22.4, 2.2, 1.6, knob);
    }));
    S.edge(() => S.chain(loop, 1.25, 1.25, tape, null, 0.9));
    [[0, -8], [0, 3]].forEach(p => S.edge(() => {
      S.cyl(p[0], p[1], 17, 22, 2.8, 2.8, cream, (px, py, pz) => pz > 21.5 && Math.abs(Math.cos(Math.atan2(py - p[1], px - p[0]) - spin * 4)) > 0.9 ? knob : cream);
    }));
    // テープを流れる光
    for (let i = 0; i < 6; i++) {
      const k = Math.floor((i / 6 + t / 48) % 1 * (loop.length - 2));
      S.line([loop[k][0], loop[k][1], loop[k][2] + 1.4], [loop[k + 1][0], loop[k + 1][1], loop[k + 1][2] + 1.4], hx("#f0b070"), 2);
    }
    const beat = 0.5 + 0.5 * Math.cos(t / 48 * Math.PI * 8);
    const lamp = beat > 0.55 ? ramp("#6dff8a", 0.3) : ramp("#1f9a4c", 0.5);
    S.edge(() => S.ell(17.5, 17, 8, 3, 2.4, 3, lamp));
    if (beat > 0.6) S.star([17.5, 17, 8], beat > 0.9 ? 4 : 2, hx("#6dff8a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tape_echo_unit_iso;
},
function(){
const catalase_potato_foam_iso = (() => {
  // じゃがいも片から酸素の泡が昇る酵素実験　12fps・48コマ
  const K = 0.795, OX = 40, OY = 57;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const glass = ramp("#cfeaf6", 0.3), water = ramp("#8fd6ee", 0.35), potato = ramp("#efc341", 0.5), peel = ramp("#c98a2c", 0.5), wood = ramp("#b0764a", 0.5);
  const R = 12.5;
  function still(S) {
    S.cyl(0, 0, -9, -4, 17, 17, wood);
    S.edge(() => S.cyl(0, 0, -4, -1, 9, 8, wood));
    const shade = (x, y, z) => {
      const a = Math.atan2(y, x) - Math.PI / 4; // 0 が正面
      if (a > -1.05 && a < -0.7) return flat("#eefcff");
      if (a > -0.55 && a < -0.42) return flat("#d6f6ff");
      if (a < -0.3) return flat("#a9e4f5");
      if (a < 0.7) return flat("#86d2ec");
      return flat(a < 1.15 ? "#64b4da" : "#b9e8f6");
    };
    S.grp(() => { S.cyl(0, 0, 9, 32, R, R, water, shade); S.ell(0, 0, 9, R, R, 10, water, shade); });
    S.edge(() => S.tube(0, 0, 32, 50, R, R, 1.4, 32, glass, (x, y, z, inside) => {
      const a = Math.atan2(y, x) - Math.PI / 4;
      if (z < 32.6) return flat("#bdeefb");
      if (inside) return flat("#a6cede");
      if (a > -1.05 && a < -0.7) return flat("#ffffff");
      return flat(a < 0.6 ? "#d8f1fa" : "#b4d8ea");
    }));
    S.edge(() => S.chain(circle([0, 0, 50], R, [1, 0, 0], [0, 1, 0], 32), 1.5, 1.5, glass));
  }
  function anim(t, S) {
    // ガラス越しに見える芋片（視線方向にずらして手前に描く）
    const d = R + 3;
    const chip = (u, z, a, sx, sz) => S.rot(mul(Rz(a), Ry(a * 0.5)), [d, d, d], null, () => {
      const p = uv(u, 0, z);
      S.edge(() => S.box(p[0] + d, p[1] + d, p[2] + d, sx, sx, sz, potato, (x, y, zz, i, nx, ny, nz) => nz > 0.5 ? potato : Math.sin(x * 3 + y * 2) > 0.93 ? peel : potato));
    });
    chip(-4.2, 4, 0.35, 3.6, 3.2);
    chip(4.6, 3, -0.3, 3.3, 2.7);
    chip(0.4, 9, 0.75, 2.9, 2.6);
    const foamEdge = hx("#8fb8d8"), white = hx("#ffffff"), pale = hx("#e4f4ff");
    for (let i = 0; i < 11; i++) {
      const k = ((t * (i % 3 === 0 ? 2 : 1) + i * 19) % 48) / 48;
      const u = Math.sin(i * 2.4) * 7 + Math.sin(k * 12 + i) * 1.2;
      const p = uv(u, 0, 10 + k * 26);
      S.puff([p[0] + d, p[1] + d, p[2] + d], k > 0.45 ? 2 : 1, white, hx("#4f9cc8"));
    }
    // 液面から盛り上がる泡
    const foam = [[-7, 33, 4], [1, 34, 5], [8, 33, 4], [-4, 39, 4], [4, 40, 4], [0, 46, 4], [-6, 46, 3], [6, 48, 3], [1, 53, 3]];
    foam.forEach(([u, z, r], i) => {
      const w = Math.sin(t / 48 * Math.PI * 4 + i * 1.9);
      const p = uv(u + Math.cos(t / 48 * Math.PI * 2 + i) * 0.8, 0, z + w * 1.6);
      S.puff([p[0] + d, p[1] + d, p[2] + d], r + (w > 0.6 ? 1 : 0), i % 3 === 2 ? pale : white, foamEdge);
    });
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 48) / 48;
      const p = uv(Math.sin(i * 4) * 10, 0, 54 + k * 9);
      S.puff(p, k < 0.5 ? 1 : 0, white, foamEdge);
    }
    S.line(uv(-R + 2.5 + d, d, 38 + d), uv(-R + 2.5 + d, d, 47 + d), white, 999);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return catalase_potato_foam_iso;
},
function(){
const orchard_fruit_picker_iso = (() => {
  // 長い柄の先に爪と布袋が付いた高枝果物採り　12fps・48コマ
  const K = 0.932, OX = 40, OY = 67;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#b9773c", 0.55), grip = ramp("#7a4a28", 0.5), cloth = ramp("#efe2c0", 0.35), stitch = ramp("#b99a6c", 0.45);
  const red = ramp("#d8342c", 0.55), apple = ramp("#e63a30", 0.55), leaf = ramp("#4ea844", 0.5), iron = ramp("#8e98ac", 0.5);
  function still(S) {}
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const sw = Math.sin(T) * 1.6;
    const foot = uv(-22, 4, 0), head = uv(9 + sw, 0, 29);
    const at = k => [foot[0] + (head[0] - foot[0]) * k, foot[1] + (head[1] - foot[1]) * k, foot[2] + (head[2] - foot[2]) * k];
    S.chain([foot, at(0.93)], 2.4, 2.4, wood, (x, y, z) => Math.sin(z * 0.9 + x * 0.3) > 0.9 ? grip : wood);
    S.edge(() => S.chain([foot, at(0.2)], 3.2, 3.2, grip));
    S.edge(() => S.chain([at(0.8), at(0.9)], 3.2, 3.2, iron));
    const [hx0, hy0, hz0] = head;
    const hop = Math.max(0, Math.sin(T * 2)) * 4;
    // 生成りの布袋
    S.edge(() => S.lathe(hx0, hy0, [[hz0 - 8, 3], [hz0 - 5, 9], [hz0, 11.6], [hz0 + 8, 11], [hz0 + 14, 12.6]], cloth, (x, y, z) => {
      const a = Math.atan2(y - hy0, x - hx0);
      if (z > hz0 + 11.8) return z > hz0 + 12.8 ? red : stitch;
      return ((a * 3.2 + 20) % 1) < 0.09 ? stitch : cloth;
    }));
    S.edge(() => S.chain(circle([hx0, hy0, hz0 + 14.5], 12.6, [1, 0, 0], [0, 1, 0], 32), 1.6, 1.6, red));
    const az = hz0 + 17 + hop;
    S.edge(() => S.ell(hx0, hy0, az, 9, 9, 8.4, apple, (x, y, z) => Math.sin(x * 2.3 + y * 1.7 + z) > 0.96 ? ramp("#ffb648", 0.4) : apple));
    S.chain([[hx0, hy0, az + 7], [hx0 + 1, hy0 - 1, az + 12]], 1, 1, grip);
    S.edge(() => S.rot(sway(0.5), [hx0 + 4, hy0 - 4, az + 11], null, () => S.ell(hx0 + 4.5, hy0 - 4.5, az + 11, 4.4, 4.4, 1.8, leaf)));
    S.px([hx0 - 3, hy0 + 3, az + 5], WHITE, 0, -1);
    S.px([hx0 - 3, hy0 + 3, az + 5], WHITE, 1, -2);
    // 赤い爪かご
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4 + 0.15, c = Math.cos(a), s = Math.sin(a);
      S.edge(() => S.chain(smooth([[hx0 + c * 12.6, hy0 + s * 12.6, hz0 + 14], [hx0 + c * 14.5, hy0 + s * 14.5, hz0 + 21], [hx0 + c * 11.5, hy0 + s * 11.5, hz0 + 26]], 4), 1.4, 0.8, red));
    }
    S.tw(t, 6, [hx0 - 12, hy0 + 8, hz0 + 30]);
    S.tw(t, 30, [hx0 + 10, hy0 - 10, hz0 + 26]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return orchard_fruit_picker_iso;
},
function(){
const mon_star_origami_drake_iso = (() => {
  // 紺色の星図和紙で折られた羽ばたく小さな紙竜　12fps・48コマ
  const K = 0.722, OX = 37, OY = 65;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const navy = ramp("#2a3a8c", 0.58), navy2 = ramp("#3c55b4", 0.55), night = ramp("#1c2560", 0.5), gold = ramp("#f6c63e", 0.45);
  const G = hx("#ffd94a"), Gd = hx("#c99a30"), EY = hx("#8ff4ff");
  function still(S) {}
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const flap = Math.sin(T * 2), bob = -Math.cos(T * 2) * 1.6;
    const P = (u, v, z) => uv(u, v, z + bob);
    const stars = (x, y, z) => Math.sin(x * 1.7 + z * 0.9) * Math.sin(y * 1.9 - z * 1.3) > 0.86;
    const paper = m => (x, y, z) => stars(x, y, z) ? gold : m;
    // 奥(上へ)と手前(右へ)の翼
    const wing = (pts, m, m2) => {
      const [sh, el, tip, w1, w2, w3] = pts.map(q => P(q[0], q[1], q[2]));
      S.tri(sh, el, w3, m, paper(m));
      S.tri(el, w2, w3, night, paper(night));
      S.tri(el, tip, w1, m, paper(m));
      S.tri(el, w1, w2, m2, paper(m2));
      S.path([sh, el, tip], G, 4);
      S.line(el, w1, Gd, 3); S.line(el, w2, Gd, 3);
      S.px(tip, WHITE, 0, 0, 4); S.px(el, WHITE, 0, 0, 4);
    };
    wing([[0, -5, 22], [1, -11, 40 + flap * 6], [-4, -16, 56 + flap * 9], [8, -14, 44 + flap * 7], [10, -11, 32 + flap * 4], [8, -5, 20]], navy, night);
    wing([[5, 1, 23], [15, 0, 37 + flap * 7], [31, -1, 36 + flap * 14], [25, 1, 25 + flap * 9], [17, 3, 19 + flap * 4], [9, 4, 17]], navy2, navy);
    // 胴体
    const back = P(3, 0, 26), chest = P(-9, 6, 18), belly = P(0, 5, 8), sideR = P(6, 10, 16), sideL = P(-1, -7, 17), rear = P(14, 1, 13);
    S.tri(back, chest, sideR, navy2); S.tri(back, sideR, rear, navy); S.tri(chest, belly, sideR, navy);
    S.tri(sideR, belly, rear, night); S.tri(back, sideL, chest, navy); S.tri(back, rear, sideL, night);
    S.path([chest, sideR, rear], Gd, 3); S.line(back, sideR, G, 4);
    // 脚
    S.tri(P(-7, 7, 15), P(0, 8, 14), P(-7, 10, 3), navy2); S.tri(P(-7, 10, 3), P(0, 8, 14), P(-2, 11, 4), night);
    S.tri(P(5, 9, 14), P(13, 6, 13), P(7, 12, 2), navy); S.tri(P(7, 12, 2), P(13, 6, 13), P(13, 11, 3), night);
    // 折り目の尾
    const wag = Math.sin(T) * 2.5;
    const t1 = P(23, 3, 8), t2 = P(30 + wag * 0.5, 5, 13), t3 = P(31 + wag, 5, 24);
    S.tri(rear, t1, P(11, 3, 18), navy2); S.tri(rear, P(14, 5, 7), t1, night);
    S.tri(t1, t2, P(19, 3, 15), navy); S.tri(t2, t3, P(25, 4, 14), navy2);
    S.tri(t3, P(27 + wag, 5, 27), P(35 + wag, 5, 32), gold);
    // 首と頭
    const n2 = P(-17, 7, 35), n3 = P(-10, 5, 39);
    S.tri(chest, n2, P(-3, 7, 22), navy, paper(navy)); S.tri(P(-3, 7, 22), n2, n3, navy2, paper(navy2)); S.tri(chest, P(-13, 8, 27), n2, night);
    S.path([chest, P(-13, 8, 27), n2], G, 5);
    const nose = P(-30, 11, 35), crown = P(-15, 7, 48), jaw = P(-17, 10, 32), nape = P(-7, 4, 40), cheek = P(-14, 14, 39);
    S.tri(crown, nose, cheek, navy2); S.tri(crown, cheek, nape, navy); S.tri(cheek, nose, jaw, navy);
    S.tri(cheek, jaw, nape, night); S.tri(crown, P(-22, 8, 42), nose, night);
    S.tri(crown, P(-10, 5, 45), P(-7, 2, 59), gold); S.tri(P(-17, 6, 46), P(-20, 6, 43), P(-19, 3, 56), gold);
    S.stamp(P(-18, 13, 41), ["KKKK.", "KEEWK", "KEEKK", ".KKK."], { K: OUT, E: EY, W: WHITE }, 9);
    S.line(P(-28, 11, 35), P(-19, 13, 36), OUT, 8);
    S.px(P(-27, 10, 37), OUT, 0, 0, 8);
    // 金の星粉
    for (let i = 0; i < 7; i++) {
      const k = ((t + i * 48 / 7) % 24) / 24;
      const u = (i % 2 ? 1 : -1) * (13 + (i * 5) % 17) + k * 3;
      S.star(uv(u, 4, 16 + (i * 11) % 30 - k * 9), k < 0.2 ? 1 : k < 0.55 ? 2 : k < 0.75 ? 1 : 0, G);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_star_origami_drake_iso;
},
function(){
const person_mosaic_tiler_iso = (() => {
  // 色タイルを星形に並べる笑顔のモザイク職人　12fps・48コマ
  const K = 0.746, OX = 46, OY = 58;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#f2b48c", 0.4), hair = ramp("#6b3420", 0.55), shirt = ramp("#2f9a9a", 0.55), apron = ramp("#e8733c", 0.52);
  const red = ramp("#d8383a", 0.5), gold = ramp("#f0b834", 0.5), blue = ramp("#2f62c8", 0.5), grout = ramp("#d9d2c2", 0.35), wood = ramp("#a5663a", 0.55);
  const MAP = ["...B...", "..BGB..", "BBGRGBB", ".BRGRB.", "..BGB..", ".BG.GB.", ".B...B."];
  const TS = 4.4, X0 = -15.4, Y0 = -6, TOP = 16;
  const SLOT = [4, 5]; // 最後の一枚
  const cell = (c, r) => [X0 + (c + 0.5) * TS, Y0 + (r + 0.5) * TS];
  function still(S) {
    S.box(0, Y0 + 3.5 * TS, TOP - 1.5, 17.4, 17.4, 1.5, wood);
    for (const x of [-15, 15]) for (const y of [Y0 + 2, Y0 + 29]) S.box(x, y, 6, 1.8, 1.8, 7, wood);
    // 体
    S.edge(() => S.lathe(-1, -13, [[2, 10], [16, 9], [26, 8.4], [30, 6]], shirt, (x, y, z) => {
      if (x + 1 + (y + 13) > 3 && z < 28) return z > 26 ? gold : z > 15 && z < 17 ? red : apron;
      return shirt;
    }));
  }
  function anim(t, S) {
    const u = t % 48;
    const down = u < 8 ? 0 : u < 20 ? (u - 8) / 12 : u < 36 ? 1 : u < 46 ? 1 - (u - 36) / 10 : 0;
    const e = down * down * (3 - 2 * down);
    const placed = u >= 20 && u < 44;
    S.edge(() => S.box(0, Y0 + 3.5 * TS, TOP + 0.6, 15.8, 15.8, 0.6, grout, (x, y, z, i, nx, ny, nz) => {
      const c = Math.floor((x - X0) / TS), r = Math.floor((y - Y0) / TS);
      if (nz < 0.5 || c < 0 || c > 6 || r < 0 || r > 6) return wood;
      const fx = (x - X0) / TS - c, fy = (y - Y0) / TS - r;
      if (fx < 0.18 || fy < 0.18) return grout;
      if (c === SLOT[0] && r === SLOT[1] && !placed) return ramp("#9c9486", 0.4);
      const ch = MAP[r][c];
      const sweep = u >= 21 && u < 34 && Math.abs((x + y) - (-22 + (u - 21) * 5)) < 3.5;
      const m = ch === "B" ? blue : ch === "G" ? gold : ch === "R" ? red : (c === SLOT[0] && r === SLOT[1]) ? blue : ramp("#f4ecd8", 0.3);
      return sweep ? [m[3], m[3], m[4], m[4], m[4]] : m;
    }));
    // 頭
    const nod = e * 1.4;
    const hc = [0, -12 + nod, 39 - nod];
    S.edge(() => S.ell(hc[0], hc[1], hc[2], 10, 10, 9.6, skin));
    S.edge(() => S.ell(hc[0] - 1.6, hc[1] - 1.6, hc[2] + 2.2, 11, 11, 9.4, hair, (x, y, z) => {
      const a = Math.atan2(y - hc[1], x - hc[0]);
      if ((x - hc[0]) + (y - hc[1]) > 2 && z < hc[2] + 4.2 + Math.abs(((x - y) * 0.24 + 40) % 2 - 1) * 3) return null;
      return ((a * 3.4 + z * 0.22 + 30) % 1) < 0.24 ? ramp("#3f1c14", 0.5) : hair;
    }));
    S.edge(() => S.chain([[hc[0] - 4, hc[1] - 4, hc[2] + 10], [hc[0] - 8, hc[1] - 8, hc[2] + 12]], 4.6, 3.4, hair));
    S.edge(() => S.chain(circle([hc[0] - 6.4, hc[1] - 6.4, hc[2] + 11], 4, [R2, -R2, 0], [0.5, 0.5, 0.7], 14), 1.1, 1.1, red));
    const face = [hc[0] + 6, hc[1] + 6, hc[2] - 1];
    const eyes = u > 24 && u < 34 ? [".K.", "K.K"] : ["KW", "KK", "KK"];
    const pal = { K: OUT, W: WHITE };
    S.stamp(face, eyes, pal, 6, -4, -1);
    S.stamp(face, eyes, pal, 6, 4, -1);
    S.stamp(face, ["M...M", ".MMM."], { M: hx("#8a2c3c") }, 6, 0, 3);
    S.px(face, hx("#ff8f8f"), -6, 2); S.px(face, hx("#ff8f8f"), -5, 2);
    S.px(face, hx("#ff8f8f"), 6, 2); S.px(face, hx("#ff8f8f"), 5, 2);
    // 左手は盤に添える
    S.edge(() => { S.chain([[-8, -10, 27], [-15, -5, 22], [-14, 1, 19]], 3.2, 2.6, shirt); S.ball([-14, 2, 19.4], 3, skin); });
    // 右手でタイルをはめる
    const [sx, sy] = cell(SLOT[0], SLOT[1]);
    const hand = [13 + (sx - 13) * e, -1 + (sy + 1) * e, 31 - (31 - TOP - 3) * e];
    S.edge(() => {
      S.chain([[6, -13, 28], [(6 + hand[0]) / 2 + 7, (-13 + hand[1]) / 2 - 2, (28 + hand[2]) / 2 + 2], [hand[0] + 2.4, hand[1] - 2.4, hand[2] + 1.8]], 3.2, 2.4, shirt);
      S.ball([hand[0] + 1.6, hand[1] - 1.6, hand[2] + 1.4], 2.8, skin);
    });
    if (!placed) S.edge(() => S.box(hand[0], hand[1], hand[2] - 1.4, 2.1, 2.1, 0.9, blue));
    if (u >= 20 && u < 30) S.star([sx, sy, TOP + 4], u < 23 ? 3 : u < 27 ? 4 : 2);
    S.tw(t, 23, [cell(1, 2)[0], cell(1, 2)[1], TOP + 2]);
    S.tw(t, 27, [cell(3, 6)[0], cell(3, 6)[1], TOP + 2]);
    S.tw(t, 31, [cell(5, 1)[0], cell(5, 1)[1], TOP + 2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return person_mosaic_tiler_iso;
},
function(){
const ui_web_webhook_pulse_ring_iso = (() => {
  // 節点から波紋が飛び出して繋がる自動通知UI　12fps・48コマ
  const K = 0.614, OX = 40, OY = 41;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const nodes = [
    { p: [0, -18], m: ramp("#3484f0", 0.5), c: hx("#8cc4ff") },
    { p: [-20, 15], m: ramp("#8a48d8", 0.52), c: hx("#d0a0ff") },
    { p: [20, 15], m: ramp("#28b45c", 0.52), c: hx("#8cf0a8") }
  ];
  const rim = ramp("#e8eefc", 0.35), line = ramp("#a9bce6", 0.45), white = ramp("#f8fbff", 0.2), glow = flat("#bff6ff");
  const ICON = [
    ["...X...", "..XXX..", ".XXXXX.", ".XXXXX.", "XXXXXXX", ".......", "..XXX.."],
    ["..XXX..", ".XXXXX.", ".XXXXX.", "..XXX..", ".......", ".XXXXX.", "XXXXXXX"],
    [".......", "......X", ".....XX", "X...XX.", "XX.XX..", ".XXX...", "..X...."]
  ];
  const edges = [[0, 1], [0, 2], [1, 2]];
  const M = lean(0.95), O = [0, 0, 0];
  function still(S) {
    S.rot(M, O, null, () => { for (const [a, b] of edges) S.chain([[...nodes[a].p, 4], [...nodes[b].p, 4]], 2.2, 2.2, line); });
  }
  function anim(t, S) {
    S.rot(M, O, null, () => scene(t, S));
  }
  function scene(t, S) {
    const u = t % 48;
    nodes.forEach((n, i) => {
      const [x, y] = n.p;
      const since = i === 0 ? u : u - 18;
      const pop = since >= 0 && since < 8 ? Math.sin(since / 8 * Math.PI) * 3 : 0;
      S.edge(() => S.cyl(x, y, 0, 4, 11.4, 11.4, rim));
      S.edge(() => S.cyl(x, y, 4, 9 + pop, 9.4, 9.4, n.m, (px, py, pz, ins, nx, ny, nz) => {
        if (nz < 0.5) return n.m;
        // 上面のアイコンは画面に正対する向きで描く
        const a = Math.floor((px - x) / 1.9 + 3.5), b = Math.floor((py - y) / 1.9 + 3.5);
        if (b >= 0 && b < 7 && a >= 0 && a < 7 && ICON[i][b][a] === "X") return flat("#ffffff");
        return Math.hypot(px - x, py - y) > 7.8 ? n.m : [n.m[2], n.m[2], n.m[2], n.m[2], n.m[2]];
      }));
      if (since >= 0 && since < 18) {
        const r = 11.6 + since * 0.36;
        const pts = circle([x, y, 2], r, [1, 0, 0], [0, 1, 0], 40);
        for (let k = 0; k < 40; k++) if (since < 9 || k % 2) S.line(pts[k], pts[k + 1], n.c, 2);
        if (since < 8) {
          const q = circle([x, y, 2], r + 1.2, [1, 0, 0], [0, 1, 0], 40);
          S.path(q, hx("#3d5cb0"), 2);
        }
      }
    });
    // 飛び出す光の玉
    for (const b of [1, 2]) {
      const k = (u - 3) / 15;
      if (k < 0 || k > 1) continue;
      const A = nodes[0].p, B = nodes[b].p;
      const at = q => [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, 9 + Math.sin(q * Math.PI) * 14];
      S.edge(() => S.ball(at(k), 4, white));
      for (let j = 1; j < 5; j++) if (k - j * 0.08 > 0) S.puff(at(k - j * 0.08), j < 3 ? 1 : 0, hx("#dffaff"), hx("#4c8ad0"));
    }
    if (u >= 36 || u < 3) {
      const k = u >= 36 ? (u - 36) / 15 : (u + 12) / 15;
      for (const b of [1, 2]) {
        const A = nodes[b].p, B = nodes[0].p;
        S.puff([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, 7], 1, hx("#ffffff"), hx("#4c8ad0"));
      }
    }
    S.tw(t, 18, [...nodes[1].p, 22]);
    S.tw(t, 20, [...nodes[2].p, 22]);
    S.tw(t, 0, [...nodes[0].p, 22]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ui_web_webhook_pulse_ring_iso;
},
function(){
const beach_lifeguard_chair_iso = (() => {
  // 白い木製の高脚で海を見渡す監視員チェア　12fps・48コマ
  const K = 0.733, OX = 41, OY = 60;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  const N = 80, L = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float64Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const key = h + dk;
    if (memo[key]) return memo[key];
    const b = rgb(h), D = [48, 20, 62], W = [255, 249, 228];
    return (memo[key] = [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, W, 0.26), mix(b, W, 0.58)].map(pack));
  }
  function flat(h) { const k = "f" + h, c = hx(h); return memo[k] || (memo[k] = [c, c, c, c, c]); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }

  const R2 = Math.SQRT1_2;
  // u は画面の右、v は手前、z は上
  function uv(u, v, z) { return [(u + v) * R2, (v - u) * R2, z]; }
  function lean(a) { return mul(Rz(-Math.PI / 4), Rx(-a)); } // 右=+x 下=+y の面を奥へ起こす
  function sway(a) { return mul(Rz(-Math.PI / 4), mul(Ry(a), Rz(Math.PI / 4))); } // 画面内の傾き
  function circle(c, r, a, b, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r;
      p.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]);
    }
    return p;
  }
  function smooth(p, n = 6) { // 点列をなめらかな曲線にする
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    o.push(p[p.length - 1]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 0 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    }
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of P) for (const u of [u0, u1]) {
      const v = to3(p[0], p[1], u);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    grp(fn, edge) { const g = gid, s = strong; gid = g || ++nid; strong = edge || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; }, // 重なりに輪郭線を付ける
    // pivot を中心に回してから move だけ動かす
    rot(M, p, move, fn) {
      const m0 = curM, t0 = curT, q = apply(M, p), v = move || [0, 0, 0];
      let T = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (m0) { const a = apply(m0, T); T = [a[0] + t0[0], a[1] + t0[1], a[2] + t0[2]]; }
      curM = m0 ? mul(m0, M) : M; curT = T;
      fn();
      curM = m0; curT = t0;
    },
    box(x, y, z, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚み w の壁と、高さ zf の中身の面を持つ円すい台
    tube(x, y, z0, z1, r0, r1, w, zf, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    lathe(x, y, prof, mat, pat) { // [高さ, 半径] の並びを回転体にする
      S.grp(() => { for (let i = 1; i < prof.length; i++) S.cyl(x, y, prof[i - 1][0], prof[i][0], prof[i - 1][1], prof[i][1], mat, pat); });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 高さ h(x, y) を持つ地形やシート
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      add(3, { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q: [x0, x1, y0, y1, z0, z1], h, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    // 折り紙などの三角形の面
    tri(a, b, c, mat, pat) {
      const A = world(a), B = world(b), C = world(c);
      const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1, sum = n[0] + n[1] + n[2];
      if (Math.abs(sum) / l < 0.02) return;
      const k = (sum < 0 ? -1 : 1) / l;
      const m = curM, t = curT;
      curM = null;
      const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      add(4, { c: ctr, A, e, f, n: [n[0] * k, n[1] * k, n[2] * k], r: Math.max(...[A, B, C].map(p => Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]))), mat, pat });
      curM = m; curT = t;
    },
    quad(a, b, c, d, mat, pat) { S.grp(() => { S.tri(a, b, c, mat, pat); S.tri(a, c, d, mat, pat); }); },
    scr,
    px(p, c, dx = 0, dy = 0, tol) { const s = scr(p); over.push([0, s[0] + dx, s[1] + dy, c, tol === undefined ? 1e9 : s[2] + tol]); },
    line(p, q, c, tol = 3) { over.push([1, scr(p), scr(q), c, tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 5, dx = 0, dy = 0) { const s = scr(p); over.push([2, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); },
    star(p, r, c, dx = 0, dy = 0) { const s = scr(p); if (r >= 0) over.push([3, s[0] + dx, s[1] + dy, r, c || hx("#ffd84a")]); },
    tw(t, at, p, c, dx, dy) { const u = (t - at + 48) % 48; if (u < 10) S.star(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][u], c, dx, dy); },
    // 輪郭付きの粒（泡・蒸気・香り）
    puff(p, r, c, edge, dx = 0, dy = 0) { const s = scr(p); over.push([4, s[0] + dx, s[1] + dy, r, c, edge === undefined ? OUT : edge]); }
  };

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
        if (q.length > 6) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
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
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const n = p.n, A = p.A, e = p.e, f = p.f;
      s = (n[0] * (A[0] - ox) + n[1] * (A[1] - oy) + n[2] * A[2]) / (n[0] + n[1] + n[2]);
      const wx = ox + s - A[0], wy = oy + s - A[1], wz = s - A[2];
      const ee = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], ff = f[0] * f[0] + f[1] * f[1] + f[2] * f[2], ef = e[0] * f[0] + e[1] * f[1] + e[2] * f[2];
      const we = wx * e[0] + wy * e[1] + wz * e[2], wf = wx * f[0] + wy * f[1] + wz * f[2], den = ee * ff - ef * ef;
      const u = (ff * we - ef * wf) / den, v = (ee * wf - ef * we) / den;
      if (u < -0.02 || v < -0.02 || u + v > 1.02) return false;
      hnx = n[0]; hny = n[1]; hnz = n[2];
    } else {
      const q = p.q, h = p.h;
      let a = (q[4] - oz), b = (q[5] - oz);
      a = Math.max(a, q[0] - ox, q[2] - oy); b = Math.min(b, q[1] - ox, q[3] - oy);
      if (b < a) return false;
      let found = false, side = false;
      for (s = b; s >= a - 1e-6; s -= 1.6) {
        if (oz + s <= h(ox + s, oy + s)) { found = true; side = s === b; break; }
      }
      if (found && !side) while (oz + s + 0.4 <= h(ox + s + 0.4, oy + s + 0.4)) s += 0.4;
      if (!found) return false;
      const x = ox + s, y = oy + s;
      if (side && s < q[5] - oz - 0.01) {
        hnx = q[1] - x < 0.01 ? 1 : 0; hny = hnx ? 0 : 1; hnz = 0;
      } else {
        const gx = h(x + 0.6, y) - h(x - 0.6, y), gy = h(x, y + 0.6) - h(x, y - 0.6), l = Math.hypot(gx, gy, 1.2);
        hnx = -gx / l; hny = -gy / l; hnz = 1.2 / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const front = (a, b) => b.bc[0] + b.bc[1] + b.bc[2] - a.bc[0] - a.bc[1] - a.bc[2];
  function raster() {
    // 手前の部品から描くと、隠れる点の計算を省ける
    prims.sort(front);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(N - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(N - 2, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          // 光は左上手前。上面が明、左面が中、右面が暗
          const l = (-0.26 * nx + 0.51 * ny + 0.82 * nz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function compose() {
    buf.fill(0);
    const near = [-1, 1, -N, N];
    for (let i = N; i < L - N; i++) {
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
    }
    for (const s of over) {
      if (s[0] === 0) {
        const i = s[2] * N + s[1];
        if (!col[i] || dep[i] <= s[4]) put(s[1], s[2], s[3]);
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * N + x;
          if (!col[i] || dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 3) {
        const x = s[1], y = s[2], r = s[3], c = s[4];
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
        put(x, y, r ? WHITE : c);
      } else {
        const x = s[1], y = s[2], r = s[3], rr = r * r + r * 0.8;
        for (let j = -r - 1; j <= r + 1; j++) for (let k = -r - 1; k <= r + 1; k++) {
          const d = j * j + k * k;
          if (d <= rr) put(x + k, y + j, s[4]);
          else if (s[5] && (k * k + (Math.abs(j) - 1) ** 2 <= rr || (Math.abs(k) - 1) ** 2 + j * j <= rr)) put(x + k, y + j, s[5]);
        }
      }
    }
  }
  // 動かない部分は一度だけ描いて使い回す
  let saved = null;
  function render(t) {
    if (!saved) {
      prims = []; over = []; nid = 0; col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      saved = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), nid };
    }
    col.set(saved.col); lin.set(saved.lin); dep.set(saved.dep); oid.set(saved.oid); hard.set(saved.hard);
    prims = []; over = []; nid = saved.nid;
    anim(t, S);
    raster();
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#f2efe6", 0.42), trim = ramp("#c8c2b4", 0.45), red = ramp("#e2443a", 0.5), sand = ramp("#ecd08c", 0.35), pole = ramp("#8a92a8", 0.5);
  const leg = (sx, sy, z) => { const k = z / 30; return [sx * (14 - 5 * k), sy * (14 - 5 * k), z]; };
  function still(S) {
    S.vpr(-3, 0, [[-19, -13], [-13, -19], [13, -19], [19, -13], [19, 15], [13, 21], [-13, 21], [-19, 15]], sand,
      (x, y) => Math.sin(x * 1.9 + y * 0.7) * Math.sin(y * 2.3) > 0.8 ? ramp("#d0ac68", 0.35) : sand);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) S.edge(() => S.chain([leg(sx, sy, 0), leg(sx, sy, 30)], 1.8, 1.8, white));
    S.chain([leg(-1, -1, 4), leg(1, -1, 24)], 0.9, 0.9, trim);
    S.chain([leg(-1, -1, 4), leg(-1, 1, 24)], 0.9, 0.9, trim);
    S.edge(() => { for (const z of [13]) { S.chain([leg(1, -1, z), leg(1, 1, z)], 1.1, 1.1, white); S.chain([leg(-1, -1, z), leg(1, -1, z)], 1.1, 1.1, trim); } });
    // はしご
    for (const x of [-6, 6]) S.edge(() => S.chain([[x, 18, 0], [x, 11, 30]], 1.4, 1.4, white));
    for (let z = 5; z < 30; z += 6) S.edge(() => S.chain([[-6, 18 - z * 7 / 30, z], [6, 18 - z * 7 / 30, z]], 1.1, 1.1, trim));
    S.edge(() => S.box(0, 0, 31.6, 12, 12, 1.8, white));
    S.edge(() => S.box(0, -9, 39, 11, 1.4, 6, white, (x, y, z) => ((x + 30) % 5) < 0.9 ? trim : white));
    S.edge(() => { for (const x of [-10.5, 10.5]) { S.box(x, -1, 38, 1.4, 9, 1, white); S.box(x, 7, 35.5, 1.2, 1.2, 2.6, trim); } });
    S.edge(() => S.box(0, -2, 35, 8, 6, 1.4, red));
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    S.chain([[-8, -8, 32], [-4, -4, 55]], 1.1, 1.1, pole);
    // 救命浮き輪（右の面）
    S.edge(() => {
      const c = [13.6, 1, 21];
      S.chain(circle(c, 6.4, [0, 1, 0], [0, 0, 1], 28), 2.6, 2.6, red, (x, y, z) => ((Math.atan2(z - c[2], y - c[1]) / (Math.PI / 4) + 16.5) % 2) < 0.8 ? white : red, 1);
    });
    const tilt = Math.sin(T) * 0.09, puff = Math.sin(T * 2) * 0.9;
    S.rot(mul(sway(tilt), Rx(Math.sin(T + 1) * 0.06)), [-4, -4, 55], null, () => {
      const c = [-4, -4];
      const gore = (x, y) => (Math.floor((Math.atan2(y - c[1], x - c[0]) / (Math.PI * 2) + 1) * 12) % 2) ? red : white;
      S.edge(() => S.lathe(c[0], c[1], [[53.5, 19 + puff], [57.5, 14.5 + puff * 0.6], [61, 8], [62.5, 1.5]], red, (x, y) => gore(x, y)));
      for (let i = 0; i < 12; i++) {
        const a = (i + 0.5) / 12 * Math.PI * 2, rr = 18.2 + puff;
        S.ball([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, 53 + Math.sin(T * 2 + i) * 0.5], 2, i % 2 ? red : white);
      }
      S.edge(() => S.ball([c[0], c[1], 63.6], 2, sand));
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return beach_lifeguard_chair_iso;
}
]);
