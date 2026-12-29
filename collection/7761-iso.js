window.pixelBatch("7761-iso",[
function(){
const fragile_glass_walkway_iso = (() => {
  // ひびが走って光る透明な空中ガラス足場　12fps・48コマ
  const K = 0.743, OX = 40, OY = 39;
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

  const ice = ramp("#a9e2f8", 0.34), mid = ramp("#6cbfe8", 0.42), side = ramp("#3f8fca", 0.5), silver = ramp("#ced6e6", 0.45), shard = ramp("#8fd4f4", 0.4);
  const H = 21;
  const cracks = [
    [[-3, 1], [-7, -4], [-6, -9], [-11, -13], [-12, -20]],
    [[-3, 1], [3, -2], [6, -8], [13, -10], [20, -15]],
    [[-3, 1], [-1, 7], [-7, 11], [-6, 16], [-9, 20]],
    [[-3, 1], [4, 6], [11, 5], [14, 11], [20, 12]],
    [[-7, -4], [-13, -3], [-20, -7]], [[6, -8], [4, -15]], [[11, 5], [15, 0], [20, 1]], [[-7, 11], [-14, 9], [-20, 13]]
  ];
  function still(S) {}
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const z = Math.round(Math.sin(T) * 2);
    const u = t % 48;
    const sweep = ((t / 48) * 130) - 65;
    S.edge(() => S.box(0, 0, z, H, H, 3.6, ice, (x, y, zz, i, nx, ny, nz) => {
      if (nz < 0.5) return zz > z + 1.6 ? ice : zz < z - 2 ? side : ((x + y + 60) % 13) < 2 ? ice : mid;
      const d = x - y * 0.35;
      if (Math.abs(d + 9) < 2.2) return flat("#e8faff");
      if (Math.abs(d + 3) < 0.9) return flat("#d4f3ff");
      if (Math.abs(x + y - sweep) < 2) return flat("#f2fcff");
      if (Math.max(Math.abs(x), Math.abs(y)) > H - 3) return flat("#8fd2f2");
      return flat("#aee2f8");
    }));
    // 四隅の銀枠
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) S.edge(() => S.grp(() => {
      S.box(sx * (H - 4.4), sy * (H - 0.4), z + 0.6, 5.6, 1.8, 4.4, silver);
      S.box(sx * (H - 0.4), sy * (H - 4.4), z + 0.6, 1.8, 5.6, 4.4, silver);
      S.cyl(sx * (H - 0.8), sy * (H - 0.8), z + 4, z + 6.6, 2, 1.2, silver);
    }));
    // 亀裂光
    const grow = u < 8 ? 0 : Math.min(1, (u - 8) / 8), alive = u >= 8 && u < 36;
    if (alive) cracks.forEach((c, k) => {
      const n = c.length - 1;
      for (let i = 0; i < n; i++) {
        const start = (k >= 4 ? 1.5 : 0) + i, total = 5;
        const f = Math.max(0, Math.min(1, grow * total - start));
        if (!f || (u > 29 && (i + k + u) % 3 === 0) || (u > 32 && i > 1)) continue;
        const a = [c[i][0], c[i][1], z + 3.8], b = [c[i][0] + (c[i + 1][0] - c[i][0]) * f, c[i][1] + (c[i + 1][1] - c[i][1]) * f, z + 3.8];
        S.line([a[0] + 0.8, a[1] + 0.8, a[2]], [b[0] + 0.8, b[1] + 0.8, b[2]], hx("#3a86c4"), 9);
        S.line(a, b, WHITE, 9);
      }
    });
    if (u >= 8 && u < 18) S.star([-3, 1, z + 5], u < 11 ? 4 : u < 14 ? 3 : 1, hx("#7fd8ff"));
    // 下に浮かぶ欠片
    [[-12, 14, -13, 3.6, 0], [6, 12, -18, 2.8, 2], [15, -2, -14, 3.2, 4]].forEach(([x, y, zz, r, ph]) => {
      const b = zz + Math.sin(T + ph) * 2.4;
      S.grp(() => { S.cyl(x, y, b - r * 1.4, b, 0.2, r, shard); S.cyl(x, y, b, b + r * 1.1, r, 0.2, shard); });
    });
    S.tw(t, 2, [-H, H, z + 7]);
    S.tw(t, 36, [H, -H, z + 8]);
    S.tw(t, 40, [H, H, z + 7]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return fragile_glass_walkway_iso;
},
function(){
const bg_desert_star_caravan_iso = (() => {
  // 三日月と砂丘の稜線を進む夜の隊商遠景　12fps・48コマ
  const K = 0.712, OX = 40, OY = 55;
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

  const A = 23;
  const sandA = ramp("#c9784e", 0.55), sandB = ramp("#9c4f5c", 0.55), sandTop = ramp("#e69e62", 0.45), base = ramp("#5a2c50", 0.45);
  const camel = ramp("#3c1c38", 0.4), rider = ramp("#b8384a", 0.5), cloth = ramp("#2c8a8a", 0.5), lamp = flat("#ffd45a"), lampCore = flat("#fff3b0");
  const dune = (x, y) => 3 + 5 * Math.exp(-Math.pow((x + y * 0.5 + 9) / 9, 2)) + 4 * Math.exp(-Math.pow((y - 13 + Math.sin(x * 0.12) * 4) / 6, 2));
  const sky = ["#3d2a6e", "#34256a", "#2a2064", "#211b58", "#1a164a", "#14123c"].map(flat);
  const skyAt = z => sky[Math.max(0, Math.min(5, Math.floor((z - 6) / 7)))];
  // 三日月。(a, b) は壁の上の横と高さ
  const moon = (a, b) => Math.hypot(a, b) < 7 && Math.hypot(a - 3.4, b - 2.4) > 6.2;
  function still(S) {
    S.box(0, 0, -3, A, A, 3, base, (x, y, z) => z > -2 ? sandB : base);
    S.field(-A, A, -A, A, 0, 16, dune, sandA, (x, y, z, i, nx, ny, nz) => {
      if (z < dune(x, y) - 0.8) return z < 3 ? sandB : sandA;
      const r = Math.sin((x * 0.5 + y) * 1.1 + Math.sin(x * 0.3) * 2);
      if (r > 0.9) return sandTop;
      return y - x > 16 ? sandB : sandA;
    });
    S.box(-A - 1.2, 0, 19, 1.2, A, 25, sky[0], (x, y, z, i, nx) => {
      if (nx < 0.5) return sky[5];
      return skyAt(z);
    });
    S.box(-1.2, -A - 1.2, 19, A + 1.2, 1.2, 25, sky[0], (x, y, z, i, nx, ny) => {
      if (ny < 0.5) return sky[4];
      if (moon(x - 6, z - 33)) return flat(x - 6 < -3 ? "#ffd86a" : "#fff0a8");
      if (Math.hypot(x - 6, z - 33) < 10 && !moon(x - 6, z - 33) && Math.hypot(x - 4, z - 32) < 8.6) return flat("#372c78");
      return skyAt(z);
    });
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    // 星
    const stars = [[0, -18, 36], [0, -6, 41], [0, 8, 33], [0, 17, 39], [0, -12, 27], [0, 3, 24], [0, 19, 23], [1, -16, 38], [1, -9, 28], [1, -3, 40], [1, 19, 25], [1, 17, 40], [0, -2, 34], [1, 14, 20]];
    stars.forEach(([w, a, z], i) => {
      const p = w ? [a, -A, z] : [-A, a, z];
      const v = (t + i * 11) % 48;
      if (i % 3 === 0) S.star(p, v < 8 ? 2 : v < 24 ? 1 : v < 40 ? 0 : -1, hx("#ffe68a"));
      else if (v < 34) S.px(p, v < 8 ? WHITE : hx("#b9c4ff"), 0, 0, 2);
    });
    // 尾根を進む隊商（画面の左へ向かうシルエット）
    for (let i = 0; i < 3; i++) {
      const q0 = uv(-17 + i * 17, -6 + i * 8.5, 0), x = q0[0], y = q0[1];
      const step = Math.sin(T * 4 + i * 2);
      const g = dune(x, y), z = g + 8.6 + Math.abs(step) * 0.7;
      const P = (u, v, h) => { const q = uv(u * 0.86, v, h); return [x + q[0], y + q[1], z + q[2]]; };
      S.edge(() => {
        S.grp(() => {
          for (const [u, sw] of [[-3.4, step], [3, -step]]) {
            S.chain([P(u, 1, 0), P(u + sw * 2, 1, -7.5)], 1.2, 0.8, camel);
            S.chain([P(u + 1.4, -1.5, 0), P(u + 1.4 - sw * 1.8, -1.5, -7.5)], 1, 0.7, camel);
          }
          for (const u of [-2.4, 0, 2.4]) S.ball(P(u, 0, 0.8), 2.5, camel);
          S.ball(P(0.6, 0, 3.4), 2.1, camel);
          S.chain(smooth([P(-3.4, 0, 1), P(-7, 0, 1.4), P(-8, 0, 8.6)], 4), 1.3, 1, camel);
          S.chain([P(-8, 0, 9.4), P(-11.2, 0, 8.4)], 1.6, 1, camel);
          S.chain([P(4.6, 0, 1.4), P(6.6, 0, -3)], 0.8, 0.6, camel);
        });
        S.edge(() => S.chain([P(1, 0.6, 5), P(2.6, 0.6, 5)], 1.6, 1.6, i === 1 ? cloth : rider));
        S.edge(() => { S.chain([P(1.2, 0.6, 6), P(1, 0.6, 9)], 2, 1.3, i === 1 ? rider : cloth); S.ball(P(0.8, 0.6, 11), 1.7, camel); });
        const swing = Math.sin(T * 2 + i * 2.1) * 1.2;
        const lp = P(6.4 + swing, 2, 2.6);
        S.line(P(2, 1, 8), lp, hx("#ffb03a"), 6);
        const big = Math.sin(T * 4 + i * 2) > 0;
        S.ball(lp, big ? 2 : 1.6, lamp);
        S.px(lp, lampCore[0], 0, 0, 6);
        const halo = big ? 3 : 2;
        for (const [dx, dy] of [[halo, 0], [-halo, 0], [0, halo], [0, -halo]]) S.px(lp, hx("#ffb03a"), dx, dy, 8);
      });
    }
    // 舞う砂
    for (let i = 0; i < 6; i++) {
      const k = ((t + i * 8) % 48) / 48;
      const x = -20 + k * 40, y = 18 - i * 3;
      S.px([x, y, dune(x, y) + 2 + Math.sin(k * 9) * 1.5], hx("#ffcf90"), 0, 0, 4);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bg_desert_star_caravan_iso;
},
function(){
const toy_wooden_bowling_animals_iso = (() => {
  // 動物顔の木製ピンが並ぶ室内ボウリング　12fps・48コマ
  const K = 0.684, OX = 41, OY = 50;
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

  const wood = ramp("#e0a860", 0.48), grain = ramp("#c08440", 0.5), brown = ramp("#b46e3c", 0.52), white = ramp("#f8f4f2", 0.3), black = ramp("#322c40", 0.5);
  const pink = ramp("#f48aa4", 0.45), blue = ramp("#3c8ee0", 0.5), green = ramp("#44b060", 0.5), rose = ramp("#e4528a", 0.5), red = ramp("#e0342e", 0.55), floor = ramp("#f0d29c", 0.4);
  const pins = [
    { u: -18.5, v: -3, band: blue, head: brown, kind: 0 },
    { u: 0, v: -8, band: rose, head: white, kind: 1 },
    { u: 18.5, v: -3, band: green, head: white, kind: 2 }
  ];
  function still(S) {
    S.box(0, 0, -2.5, 20, 20, 2.5, floor, (x, y, z, i, nx, ny, nz) => nz > 0.5 && ((x * 0.17 + 40) % 1) < 0.1 ? grain : nz < 0.5 ? wood : floor);
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const roll = t < 20 ? t / 20 : t < 30 ? 1 - (t - 20) / 30 : (2 / 3) * (1 - (t - 30) / 18);
    const hitT = t - 18;
    pins.forEach((p, i) => {
      const wob = hitT >= 0 ? Math.sin(hitT * Math.PI / 6 + (i === 1 ? 0 : 0.6)) * Math.exp(-hitT / 13) * (i === 0 ? -0.26 : 0.22) : Math.sin(T * 2 + i) * 0.03;
      const o = uv(p.u, p.v, 0);
      S.rot(sway(wob), o, null, () => {
        S.edge(() => S.lathe(o[0], o[1], [[0, 5.6], [4, 7.6], [12, 7], [18, 4.4], [22, 4.4]], wood, (x, y, z) => {
          if (z > 8 && z < 15) return z > 14 || z < 9 ? white : p.band;
          return Math.sin(z * 2.2 + Math.sin(x) * 2) > 0.94 ? grain : wood;
        }));
        const c = [o[0], o[1], 29];
        const at = (u, v, z) => { const q = uv(u, v, z); return [c[0] + q[0], c[1] + q[1], c[2] + q[2]]; };
        S.edge(() => {
          if (p.kind === 1) {
            for (const s of [-1, 1]) {
              S.chain([at(s * 3.4, -1, 5), at(s * 5, -2, 16)], 2.6, 2.3, white);
              S.path([at(s * 3.8, 1.8, 8), at(s * 4.8, 0.8, 14)], pink[2], 4);
              S.path([at(s * 3.8 + 0.7, 1.8, 8), at(s * 4.8 + 0.7, 0.8, 14)], pink[2], 4);
            }
          } else {
            const e = p.kind === 0 ? brown : black;
            for (const s of [-1, 1]) { S.ball(at(s * 6.4, -1, 6.6), 3.5, e); if (p.kind === 0) S.ball(at(s * 6.2, 1.2, 6.4), 1.8, wood); }
          }
        });
        S.edge(() => S.ell(c[0], c[1], c[2], 8.6, 8.6, 8.2, p.head));
        const face = at(0, 8, -0.5);
        const pal = { K: OUT, W: WHITE, P: pink[2], B: black[2], M: wood[3] };
        if (p.kind === 2) {
          S.stamp(face, [".BB.....BB.", "BBBB...BBBB", "BBWK...KWBB", "BBKK...KKBB", ".BB.....BB.", "....KKK....", ".P...K...P.", "...K...K..."], pal, 6, 0, 0);
        } else if (p.kind === 0) {
          S.stamp(face, [".WK.....WK.", ".KK.....KK.", "....MMM....", "...MKKKM...", "..PMMKMMP..", "...MKMKM..."], pal, 6, 0, 1);
        } else {
          S.stamp(face, [".WK.....WK.", ".KK.....KK.", "...........", "PP..PPP..PP", ".....K.....", "....K.K...."], pal, 6, 0, 0);
        }
      });
    });
    // 転がる赤い木球
    const e = roll * roll * (3 - 2 * roll);
    const bp = uv(-20 + e * 11, 17 - e * 12, 6.8);
    const spin = e * 7;
    S.edge(() => S.ball(bp, 6.8, red, (x, y, z) => {
      const a = (x - bp[0]) * Math.cos(spin) + (z - bp[2]) * Math.sin(spin);
      return Math.abs(a) < 1 ? ramp("#f8b040", 0.45) : red;
    }));
    S.px([bp[0] - 1, bp[1] + 3, bp[2] + 4], WHITE);
    S.px([bp[0] - 1, bp[1] + 3, bp[2] + 4], WHITE, 1, 0);
    if (t >= 18 && t < 27) {
      S.star(uv(-12, 4, 14), t < 21 ? 3 : t < 24 ? 2 : 1);
      S.star(uv(-23, 3, 18), t < 21 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return toy_wooden_bowling_animals_iso;
},
function(){
const resistance_band_loop_iso = (() => {
  // 伸縮して筋力を鍛える鮮やかなゴム運動帯　12fps・48コマ
  const K = 0.573, OX = 40, OY = 39;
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

  const coral = ramp("#f8636e", 0.52), aqua = ramp("#36c4ea", 0.52), hi = ramp("#ffd9d0", 0.25), hi2 = ramp("#d0f6ff", 0.25);
  function still(S) {}
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const u = t / 48;
    let s;
    if (u < 0.45) { const k = u / 0.45; s = k * k * (3 - 2 * k); }
    else if (u < 0.58) s = 1 + Math.sin((u - 0.45) * 50) * 0.02;
    else { const k = (u - 0.58) / 0.42; s = Math.exp(-k * 3.6) * Math.cos(k * 10) * (1 - k); }
    const rx = 14 + 6 * s, ry = 15.5 - 4.5 * s, thick = 3.6 - 0.9 * Math.max(0, s), gap = 7.5 + 4.5 * s;
    const loop = (cu, cz, lift, mat, shine, phase) => {
      const pts = [];
      for (let i = 0; i <= 64; i++) {
        const a = i / 64 * Math.PI * 2;
        const q = uv(cu + Math.cos(a) * rx, Math.sin(a + phase) * 3.2, cz + Math.sin(a) * ry);
        pts.push([q[0] - Math.sin(a) * lift, q[1] - Math.sin(a) * lift, q[2]]);
      }
      S.edge(() => S.chain(pts, thick, thick, mat, (x, y, z) => ((Math.atan2(z - cz, (x - y) * R2 - cu) * 9 + 60) % 1) < 0.14 ? [mat[0], mat[0], mat[1], mat[2], mat[3]] : mat, 1.1));
      for (let i = 22; i < 30; i++) {
        const p = pts[i], q = pts[i + 1];
        S.line([p[0] + 2, p[1] + 2, p[2] + 1], [q[0] + 2, q[1] + 2, q[2] + 1], shine[3], 3);
      }
    };
    loop(-gap, 3.5, 2.5, coral, hi, 0);
    loop(gap, -3.5, 2.5, aqua, hi2, Math.PI);
    if (u > 0.3 && u < 0.62) {
      const d = rx + gap + 6;
      for (const k of [-1, 1]) for (const z of [-7, 0, 7]) S.line(uv(k * d, 0, z), uv(k * (d + (z ? 2.6 : 4)), 0, z * 1.25), hx("#4a5678"), 999);
    }
    S.tw(t, 22, uv(-6, 8, 16), hx("#ffb0b8"));
    S.tw(t, 28, uv(12, 8, -10), hx("#8fe8ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return resistance_band_loop_iso;
},
function(){
const beefeater_tudor_bonnet_iso = (() => {
  // 金の帯飾りが巻かれた平たい丸帽チュードル　12fps・48コマ
  const K = 0.93, OX = 40, OY = 51;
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

  const tone = (a, b, c, d, e) => [hx(a), hx(b), hx(c), hx(d), hx(e)];
  const velvet = tone("#140e1c", "#1c1426", "#261c33", "#30243f", "#54406a"), deep = tone("#0f0a16", "#130d1b", "#191222", "#201829", "#362a48"), sheen = tone("#22182e", "#2e2140", "#3e2e54", "#4a3862", "#7a6494"), gold = ramp("#f4bd38", 0.52), red = ramp("#d42c38", 0.52), white = ramp("#f2eee6", 0.32);
  function still(S) {
    S.lathe(0, 0, [[0, 24], [1.6, 26], [4, 24.6]], velvet, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (r > 23.4 && z > 1) return ((Math.atan2(y, x) * 13 + 80) % 2) < 1.2 ? sheen : velvet;
      return velvet;
    });
    S.edge(() => S.cyl(0, 0, 4, 15, 17.4, 16.8, red, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (z > 13 || z < 6) return gold;
      const k = ((a / (Math.PI / 7) + 100.5) % 1);
      if (Math.hypot((k - 0.5) * 7.6, z - 9.5) < 2.7) return Math.hypot((k - 0.5) * 7.6, z - 9.5) < 1.1 ? red : gold;
      return z > 9.5 ? white : red;
    }));
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const br = Math.sin(T * 2);
    S.rot(sway(Math.sin(T) * 0.06), [0, 0, 15], null, () => {
      const pleat = (x, y, z) => {
        const r = Math.hypot(x, y), a = Math.atan2(y, x) + Math.sin(T) * 0.05 + (r < 20 ? 0 : br * 0.03);
        const k = (a / (Math.PI / 9) + 100) % 1;
        if (r < 6) return velvet;
        return k < 0.24 ? deep : k < 0.66 ? velvet : k < 0.78 ? sheen : velvet;
      };
      S.edge(() => S.lathe(0, 0, [[14.5, 15.5], [19, 22 + br * 0.5], [24, 22.2 + br * 0.5], [28, 17], [31, 6]], velvet, pleat));
      S.edge(() => S.ell(0, 0, 31.4, 4.4, 4.4, 2.2, sheen));
    });
    // 脇の羽飾りと結び
    const f = Math.sin(T * 2 + 1) * 1.4;
    S.edge(() => {
      const p = uv(19, 6, 10);
      S.chain([p, uv(24, 8, 4 + f * 0.4)], 2.6, 1.4, white);
      S.chain([p, uv(21, 11, 1 + f)], 2.6, 1.4, red);
      S.ball(p, 3.6, gold);
    });
    const glint = [[uv(-9, 16, 10), 4], [uv(5, 17, 10), 18], [uv(19, 8, 12), 30], [uv(-17, 9, 9), 40]];
    for (const [p, at] of glint) S.tw(t, at, p, hx("#ffd23c"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return beefeater_tudor_bonnet_iso;
},
function(){
const oat_milk_maple_latte_iso = (() => {
  // 楓蜜の泡がとろけるオーツミルクラテ杯　12fps・48コマ
  const K = 0.915, OX = 38, OY = 57;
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

  const cream = ramp("#f2e2c4", 0.36), inner = ramp("#d8bf98", 0.4), foam = ramp("#fff0d8", 0.26), latte = ramp("#c99462", 0.45);
  const maple = ramp("#e08a18", 0.55), saucer = ramp("#4aa88c", 0.52), leaf = ramp("#d5641e", 0.5);
  const R = 15;
  function still(S) {
    S.cyl(0, 0, -5, -1.6, 20, 25, saucer);
    S.edge(() => S.tube(0, 0, -1.6, 0.6, 24.6, 25, 2.6, -1, saucer));
    S.edge(() => S.chain(smooth([uv(12, 1, 21), uv(22, 1, 22), uv(25, 1, 14), uv(21, 1, 7), uv(12, 1, 6)], 6), 2.7, 2.7, cream));
    S.edge(() => S.tube(0, 0, 0, 25, 12.6, R, 1.8, 22, cream, (x, y, z, inside) => {
      if (inside) return z < 22.5 ? latte : inner;
      const u = (x - y) * R2, v = z - 11;
      // 正面の楓の葉
      if ((x + y) > 8) {
        const a = Math.abs(u), leafShape = (v >= -1 && v <= 6 && a < 1.4) || (v >= 0 && v <= 3 && a < 6 && a > 0.5 && v > (a - 6) * -0.2 && v < 4.4 - a * 0.25) || (v >= -3 && v < 1 && a < 4.2 + v) || (v >= 3 && v < 5 && a > 2 && a < 4) || (a < 0.8 && v > -6 && v < 0);
        if (leafShape) return leaf;
      }
      if (z < 2.4) return inner;
      return cream;
    }));
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const br = Math.sin(T * 2) * 0.5;
    const top = (x, y) => {
      const a = Math.atan2(y, x), r = Math.hypot(x, y);
      // 泡の上の楓蜜の筋
      const u = (x - y) * R2, v = (x + y) * R2;
      const zig = Math.abs(((u / 6.4 + 40) % 2) - 1) * 12 - 6;
      if (r < 12.4 && Math.abs(v - zig * 0.75) < 1.35) {
        const gl = Math.abs(u - (((t / 48) * 36) - 18)) < 2.2;
        return gl ? flat("#ffe07a") : maple;
      }
      return Math.sin(x * 1.3 + 2) * Math.sin(y * 1.5) > 0.86 ? ramp("#e8cfa8", 0.3) : foam;
    };
    S.edge(() => S.grp(() => {
      S.ell(0, 0, 23.5, 14.4, 14.4, 7 + br, foam, top);
      S.ell(-4, -3, 27, 7.4, 7.4, 6 + br, foam, top);
      S.ell(5, -4, 26, 6, 6, 4.6 - br, foam, top);
      S.ell(-2, 6, 26, 5.6, 5.6, 4.4, foam, top);
    }));
    S.edge(() => S.chain(circle([0, 0, 25], R - 0.4, [1, 0, 0], [0, 1, 0], 40), 1.5, 1.5, cream));
    // 縁から垂れる蜜
    const drip = (deg, len, ph) => {
      const a = Math.PI / 4 + deg, l = len + Math.sin(T + ph) * 1.8;
      const p = z => { const r = 12.6 + (R - 12.6) * z / 25 + 1.1; return [Math.cos(a) * r, Math.sin(a) * r, z]; };
      S.edge(() => {
        S.chain([[Math.cos(a) * 12, Math.sin(a) * 12, 29], [Math.cos(a) * 15.6, Math.sin(a) * 15.6, 26.4], p(25 - l)], 1.5, 1.2, maple);
        S.ball(p(25 - l), 1.9, maple);
      });
      S.px(p(25 - l), hx("#fff0b0"), -1, -1, 4);
    };
    drip(-0.55, 11, 0);
    drip(-0.18, 5, 2);
    drip(0.75, 7, 4);
    for (let i = 0; i < 3; i++) {
      const u0 = -8 + i * 8, ph = i * 16;
      const k = ((t + ph) % 48) / 48;
      for (let j = 0; j < 9; j++) {
        const h = j + k * 12;
        if (h > 17 || (i !== 1 && h > 13)) continue;
        const p = uv(u0 + Math.sin(h * 0.45 - T * 2 + i) * 1.8, -2, 37 + h);
        const c = hx(h < 7 ? "#a596ba" : "#c2b6d4");
        S.px(p, c); S.px(p, c, 1, 0);
      }
    }
    S.tw(t, 6, uv(-7, 12, 33), hx("#ffc83c"));
    S.tw(t, 30, uv(9, 11, 30), hx("#ffc83c"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return oat_milk_maple_latte_iso;
},
function(){
const enamel_cloisonne_jar_iso = (() => {
  // 深い青地に金線と牡丹が咲く七宝焼の蓋壺　12fps・48コマ
  const K = 0.96, OX = 40, OY = 62;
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

  const lapis = ramp("#1f3fae", 0.55), lapis2 = ramp("#2c5cd0", 0.5), gold = ramp("#f4c440", 0.5), pink = ramp("#f4589a", 0.45), pale = ramp("#ffa6c8", 0.4), teal = ramp("#22a488", 0.5), ivory = ramp("#fff0b8", 0.3);
  const PROF = [[0, 10], [3, 11.5], [8, 16.5], [15, 20.5], [22, 21.5], [28, 19.5], [33, 15], [36, 11.5], [38, 11.5]];
  const radius = z => { for (let i = 1; i < PROF.length; i++) if (z <= PROF[i][0]) return PROF[i - 1][1] + (PROF[i][1] - PROF[i - 1][1]) * (z - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0]); return 11.5; };
  // a: 正面からの角度、z: 高さ
  function flower(u, v, R) {
    const r = Math.hypot(u, v), a = Math.atan2(v, u);
    const k = Math.abs(((a / (Math.PI * 0.4) + 10.25) % 1) - 0.5) * 2;
    const edge = R * (0.78 + 0.22 * Math.sqrt(k));
    if (r > edge + 1.1) return null;
    if (r > edge - 0.2) return gold;
    if (r < R * 0.2) return ivory;
    if (r < R * 0.34) return gold;
    if (r < R * 0.66) return Math.abs(r - R * 0.5) < 0.5 && k > 0.3 ? gold : pale;
    return pink;
  }
  function paint(x, y, z) {
    let a = Math.atan2(y, x) - Math.PI / 4;
    if (a < -Math.PI) a += Math.PI * 2;
    const R = radius(z), u = a * R;
    if (z < 3.4 || (z > 33 && z < 35) || z > 37) return gold;
    if (z < 5 || z > 35) return lapis2;
    const f = flower(u, z - 19, 11) || flower(u - 27, z - 16, 7) || flower(u + 27, z - 16, 7);
    if (f) return f;
    for (const [cu, cz, rot] of [[-13, 9.5, 0.6], [13, 10, -0.6], [-12, 29, -0.7], [12, 29.5, 0.7]]) {
      const du = (u - cu) * Math.cos(rot) - (z - cz) * Math.sin(rot), dz = (u - cu) * Math.sin(rot) + (z - cz) * Math.cos(rot);
      const d = Math.hypot(du / 5, dz / 2.5);
      if (d < 0.75) return Math.abs(dz) < 0.5 ? gold : teal;
      if (d < 1.15) return gold;
    }
    // 金線の渦
    const gu = ((u + 100) % 12) - 6, gz = ((z + Math.floor((u + 100) / 12) * 5) % 11) - 5.5, gr = Math.hypot(gu, gz);
    if (Math.abs(gr - 3.2) < 0.55 && gu + gz < 3) return gold;
    return lapis;
  }
  function still(S) {
    S.cyl(0, 0, -4, 0, 12.6, 10.6, gold);
    S.edge(() => S.lathe(0, 0, PROF, lapis, paint));
    S.edge(() => S.cyl(0, 0, 38, 41, 13.6, 13.6, gold));
    S.edge(() => S.lathe(0, 0, [[41, 12.8], [44, 11.4], [46.5, 8], [48, 4]], lapis2, (x, y, z) => {
      const k = ((Math.atan2(y, x) / (Math.PI / 4) + 16) % 1);
      if (z > 42 && z < 45.5 && Math.abs(k - 0.5) < 0.24) return Math.abs(k - 0.5) < 0.11 ? pink : gold;
      return lapis2;
    }));
    S.edge(() => { S.cyl(0, 0, 48, 50, 2.6, 2.6, gold); S.ball([0, 0, 52.6], 4.2, gold); });
  }
  function anim(t, S) {
    const spots = [[-0.55, 24, 2], [0.5, 34, 14], [0.1, 3, 24], [-0.2, 52.6, 33], [0.95, 17, 40], [-1.05, 9, 9]];
    for (const [a, z, at] of spots) {
      const r = (z > 50 ? 4 : radius(Math.min(z, 38))) + 1;
      S.tw(t, at, [Math.cos(a + Math.PI / 4) * r, Math.sin(a + Math.PI / 4) * r, z], hx("#ffd84a"));
    }
    // 金線を流れる光
    const s = -40 + t * 1.8;
    for (let z = 3; z < 37; z += 1) {
      const R = radius(z), a = Math.PI / 4 + (s + z * 0.5) / R;
      if (Math.abs(a - Math.PI / 4) > 1.35) continue;
      S.px([Math.cos(a) * (R + 0.3), Math.sin(a) * (R + 0.3), z], hx(z % 3 ? "#bfe0ff" : "#ffffff"), 0, 0, 3);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return enamel_cloisonne_jar_iso;
},
function(){
const raw_rubber_crepe_sheet_iso = (() => {
  // 波模様にプレスされた天然ゴムのクレープシート　12fps・48コマ
  const K = 0.826, OX = 40, OY = 48;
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

  const rubber = ramp("#edcf96", 0.46), groove = ramp("#bd9050", 0.48), crest = ramp("#f8e2b4", 0.36), under = ramp("#d9b574", 0.5), seam = ramp("#a9803f", 0.45);
  const A = 21, B = 17;
  function still(S) {
    S.field(-A, A, -B, B, 0, 6, (x, y) => 4.2 + 0.9 * Math.sin(x * 0.9 + Math.sin(y * 0.45) * 1.6), under, (x, y, z, i, nx, ny, nz) => {
      if (nz < 0.5) return z < 1 ? groove : under;
      return Math.sin(x * 0.9 + Math.sin(y * 0.45) * 1.6) < -0.45 ? groove : under;
    });
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const u = (t % 48) / 48;
    const jig = Math.sin(u * Math.PI * 10) * Math.exp(-u * 3.4) * (1 - u);
    const curl = 8 + jig * 7;
    const wave = (x, y) => (x * 0.9 + y * 0.12 + Math.sin(y * 0.55) * 1.7);
    const height = (x, y) => {
      const c = Math.max(0, (y - 3) / (B - 3)) * Math.max(0, (x + 4) / (A + 4));
      return 11 + 1.3 * Math.sin(wave(x, y)) + c * c * curl * 1.5 + jig * 3 * Math.sin(x * 0.16 + 1.4) * Math.cos(y * 0.12);
    };
    const W = 2 * A + 3, grid = new Float32Array(W * (2 * B + 3));
    for (let j = 0; j < 2 * B + 3; j++) for (let i = 0; i < W; i++) grid[j * W + i] = height(i - A - 1, j - B - 1);
    const top = (x, y) => {
      const gx = Math.max(0, Math.min(W - 1.001, x + A + 1)), gy = Math.max(0, Math.min(2 * B + 1.999, y + B + 1));
      const i = gx | 0, j = gy | 0, fx = gx - i, k = j * W + i;
      const a = grid[k] + (grid[k + 1] - grid[k]) * fx, b = grid[k + W] + (grid[k + W + 1] - grid[k + W]) * fx;
      return a + (b - a) * (gy - j);
    };
    const skin = (x, y, z, i, nx, ny, nz) => {
      const h = top(x, y);
      if (z < h - 4.4) return null;
      if (z < h - 1.2 || nz < 0.3) return z < h - 3 ? groove : rubber;
      const s = Math.sin(wave(x, y));
      const cross = Math.sin(y * 1.25 + Math.sin(x * 0.4)) > 0.82;
      return s > 0.6 ? crest : s < -0.55 ? groove : cross ? groove : rubber;
    };
    // 高く持ち上がる角だけ背の高い範囲にする
    S.edge(() => {
      S.field(-A, A, -B + 3, 3, 6, 15, top, rubber, skin);
      S.field(-A, -4, 3, B, 6, 15, top, rubber, skin);
      S.field(-4, A, 3, B, 6, Math.min(28, 13 + curl * 1.5 + Math.abs(jig) * 3), top, rubber, skin);
    });
    // 奥の端の巻き
    const rz = 13 + jig * 2, ry = -B + 3;
    const ring = circle([ry, rz, 0], 6.4, [1, 0, 0], [0, 1, 0], 16).map(p => [p[0], p[1]]);
    S.edge(() => S.xpr(-A, A, ring, rubber, (x, y, z, i, nx) => {
      const r = Math.hypot(y - ry, z - rz), a = Math.atan2(z - rz, y - ry) + jig;
      if (nx > 0.5) return ((r - a * 0.42 + 10) % 2.4) < 0.9 ? seam : crest;
      const s = Math.sin(wave(x, a * 6));
      return s > 0.6 ? crest : s < -0.55 ? groove : rubber;
    }));
    S.tw(t, 4, [-10, 6, 16]);
    S.tw(t, 20, [8, -6, 16]);
    S.tw(t, 34, [-A, B, 14]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return raw_rubber_crepe_sheet_iso;
},
function(){
const cuatro_venezuela_guitar_iso = (() => {
  // 軽快な四弦が響く南米の小型弦楽器クアトロ　12fps・48コマ
  const K = 0.915, OX = 36, OY = 47;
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

  const tone = (a, b, c, d, e) => [hx(a), hx(b), hx(c), hx(d), hx(e)];
  const top = tone("#6a3018", "#9a4c20", "#c06c2a", "#cc782e", "#da8a38"), back = ramp("#6e361c", 0.5), bind = ramp("#f6deb0", 0.35), black = tone("#140e18", "#1c1420", "#261c2a", "#2c2230", "#3a2e40"), neck = ramp("#8a4a24", 0.52), board = tone("#24120e", "#301a16", "#40241c", "#48281e", "#5a3426"), steel = ramp("#c8d0e0", 0.4);
  const M = mul(lean(0.9), mul(Rz(0.72), Ry(-0.42)));
  const outline = [];
  {
    const half = [[0, -10], [4.5, -9.6], [8, -7], [8.6, -3], [7, 1.6], [7.6, 4.4], [11.4, 7.6], [12.8, 13], [11, 18.6], [6, 21.6], [0, 22.4]];
    const pts = smooth(half, 3);
    for (const p of pts) outline.push(p);
    for (let i = pts.length - 2; i > 0; i--) outline.push([-pts[i][0], pts[i][1]]);
  }
  const widthAt = y => { let w = 0; for (let i = 1; i < outline.length; i++) { const a = outline[i - 1], b = outline[i]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) w = Math.max(w, Math.abs(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]))); } return w; };
  function still(S) {
    S.rot(M, [0, 0, 0], null, () => {
      // 胴はくびれに合わせて帯状の板を重ねる
      S.grp(() => {
        for (let y = -10; y < 22; y += 2) {
          const w0 = Math.max(1.5, widthAt(y + 0.05)), w1 = Math.max(1.5, widthAt(y + 1.95));
          S.vpr(-4, 4, [[-w0, y], [w0, y], [w1, y + 2], [-w1, y + 2]], back, (x, yy, z, i, nx, ny, nz) => {
            if (nz < 0.5) return z > 2.6 ? bind : back;
            const w = widthAt(yy);
            if (Math.abs(x) > w - 1.2 || yy > 21 || yy < -8.8) return bind;
            const d = Math.hypot(x, yy - 3);
            if (d < 3.4) return black;
            if (d < 4.8) return d < 4.2 ? bind : board;
            if (x > 1.5 && x < 8 && yy > 2 && yy < 12 && Math.hypot(x - 2, yy - 6) < 6.4 && d > 5.4) return black;
            if (Math.abs(x) < 5.4 && yy > 13 && yy < 15.8) return board;
            return Math.sin(x * 2.1) > 0.93 ? tone("#5a2814", "#80401c", "#a85a24", "#b66628", "#c47430") : top;
          });
        }
      });
      S.edge(() => S.box(0, -18, 2.4, 3.6, 11, 1.8, neck, (x, y, z, i, nx, ny, nz) => nz > 0.5 ? (((y + 40) % 2.8) < 0.8 ? steel : board) : neck));
      S.edge(() => S.vpr(0.6, 4, [[-2.8, -28.6], [2.8, -28.6], [4.6, -38], [0, -40], [-4.6, -38]], neck));
      for (const s of [-1, 1]) for (const y of [-31.5, -36]) S.edge(() => { S.chain([[s * 3, y, 2.5], [s * 6, y, 2.5]], 0.9, 0.9, steel); S.ball([s * 6.6, y, 2.5], 1.7, bind); });
    });
  }
  function anim(t, S) {
    const u = t % 12;
    const amp = Math.exp(-u / 4.5);
    S.rot(M, [0, 0, 0], null, () => {
      for (let k = 0; k < 4; k++) {
        const x = -2.7 + k * 1.8;
        const wig = Math.sin(t * 2.6 + k * 1.3) * amp * 1.5;
        S.path([[x, -29, 5.4], [x + wig * 0.6, -8, 5.8], [x + wig, 4, 6.2], [x + wig * 0.6, 10, 5.8], [x * 1.15, 14.4, 5.4]], k % 2 ? hx("#fff4d0") : hx("#ffffff"), 4);
      }
      if (u < 5) for (const s of [-1, 1]) S.line([s * (6 + u), 0, 7], [s * (7.4 + u), 7, 7], hx("#ffe9a0"), 9);
      for (const y of [-30, -37]) S.px([0, y, 5], steel[4]);
    });
    const notes = [[-19, 6, 0, "#e4528a"], [17, 4, 16, "#2f9ae0"], [-13, 18, 32, "#8a58d8"]];
    for (const [nu, nz, ph, c] of notes) {
      const k = ((t + ph) % 48) / 48;
      if (k > 0.82) continue;
      const p = uv(nu + Math.sin(k * 7) * 2.4, 10, nz + k * 18);
      const rows = ph === 16 ? ["..KKKKKK", "..KCCCCK", "..KCKKCK", "..KCK.CK", "KKKCKKCK", "KCCCKCCK", "KCCKKCCK", ".KK..KK."] : ["...KK..", "...KCK.", "...KCCK", "...KCKK", ".KKKCK.", "KCCCCK.", "KCCCK..", ".KKK..."];
      S.stamp(p, rows, { K: OUT, C: hx(c) }, 99);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cuatro_venezuela_guitar_iso;
},
function(){
const swan_curved_neck_iso = (() => {
  // S字に優雅に曲がる白鳥の長い首　12fps・48コマ
  const K = 0.931, OX = 40, OY = 55;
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

  const feather = ramp("#f6f6fc", 0.34), shade = ramp("#d8dcf0", 0.4), orange = ramp("#f88a1c", 0.5), black = ramp("#302838", 0.4), water = ramp("#5cc4ee", 0.35), deep = ramp("#3a98d4", 0.4);
  function still(S) {
    // 胴の付け根と翼
    S.edge(() => S.grp(() => {
      S.ell(...uv(5, 0, 5), 13.6, 13.6, 9.4, feather);
      S.ell(...uv(11, 0, 7), 9, 9, 8, feather);
    }));
    S.edge(() => {
      for (let i = 0; i < 4; i++) S.chain([uv(1 + i * 2, 9 - i * 0.6, 11 - i * 1.6), uv(12 + i * 2.2, 7, 12 - i * 2), uv(19 + i, 3, 18 - i * 3)], 3.2 - i * 0.2, 0.9, i % 2 ? shade : feather);
    });
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const sw = Math.sin(T), tilt = Math.sin(T - 0.9);
    const rip = (t % 24) / 24;
    S.cyl(0, 0, -3, 0, 24, 25, water, (x, y, z, i, nx, ny, nz) => {
      if (nz < 0.5) return deep;
      const r = Math.hypot(x, y);
      if (Math.abs(r - (15 + rip * 9)) < 0.8) return flat("#e4f8ff");
      if (Math.abs(r - (15 + ((rip + 0.5) % 1) * 9)) < 0.7) return flat("#b4e8fc");
      return water;
    });
    const pts = smooth([uv(-2, 1, 8), uv(-10, 1, 15), uv(-9, 1, 24), uv(1 + sw, 1, 31), uv(5 + sw * 2, 1, 40), uv(1 + sw * 2.6, 1, 47), uv(-6 + sw * 3, 1, 47 + tilt)], 7);
    S.edge(() => S.chain(pts, 6.4, 3.8, feather, null, 1.6));
    const head = uv(-7.4 + sw * 3, 1, 46.6 + tilt);
    const H = (u, v, z) => { const q = uv(u, v, z); return [head[0] + q[0], head[1] + q[1], head[2] + q[2]]; };
    S.grp(() => S.ell(head[0], head[1], head[2], 5.2, 5.2, 4.8, feather));
    const dip = tilt * 1.4;
    S.edge(() => {
      S.chain([H(-3.6, 0.6, -0.6), H(-8, 1.2, -3.4 - dip * 0.5), H(-11.4, 1.6, -6.4 - dip)], 2.7, 1.1, orange);
      S.chain([H(-2.6, 1.4, 0.2), H(-5.8, 2.2, -1.4 - dip * 0.3)], 2.3, 1.9, black);
      S.ball(H(-11.9, 1.7, -6.9 - dip), 1.1, black);
    });
    const blink = t % 48 === 30 || t % 48 === 31;
    S.stamp(H(-1, 4.4, 1.2), blink ? ["KKK"] : ["KW", "KK"], { K: OUT, W: WHITE }, 6);
    S.tw(t, 6, uv(-20, 6, 8), hx("#7fd8ff"));
    S.tw(t, 28, uv(18, 14, 4), hx("#7fd8ff"));
    S.tw(t, 40, uv(12, -4, 36), hx("#ffd84a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return swan_curved_neck_iso;
}
]);
