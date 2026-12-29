window.pixelBatch("7771-iso",[
function(){
const hearing_aid_dryer_box_iso = (() => {
  // 補聴器を湿気から守る乾燥ケア箱　12fps・48コマ
  const K = 0.889, OX = 34, OY = 60;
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

  const shell = ramp("#eef0f8", 0.38), trim = ramp("#c4c9de", 0.42), inner = ramp("#7a54c0", 0.55), beige = ramp("#e6b98a", 0.45), clear = ramp("#cfeaf8", 0.3), dark = ramp("#4c4664", 0.45);
  const glows = ["#8a5cd8", "#9c6cea", "#b284fa", "#c8a4ff"].map(c => ramp(c, 0.4));
  const rounded = (a, b, r) => {
    const p = [];
    for (const [cx, cy, a0] of [[a - r, b - r, 0], [r - a, b - r, 1], [r - a, r - b, 2], [a - r, r - b, 3]])
      for (let i = 0; i <= 5; i++) { const t = (a0 + i / 5) * Math.PI / 2; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
    return p;
  };
  const inRounded = (x, y, a, b, r) => Math.hypot(Math.max(0, Math.abs(x) - a + r), Math.max(0, Math.abs(y) - b + r)) <= r;
  function still(S) {
    S.vpr(-1.5, 2, rounded(19, 13, 8), trim);
    S.edge(() => S.ell(14, 14.6, 5, 2.6, 2.6, 2.6, inner));
    S.edge(() => S.box(-2, 15, 5.5, 5, 0.8, 1.6, trim));
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const g = 0.5 - 0.5 * Math.cos(T);
    const level = Math.min(3, Math.floor(g * 4));
    S.edge(() => S.vpr(2, 11, rounded(21, 15, 9), shell, (x, y, z, i, nx, ny, nz) => {
      if (nz < 0.5) return z > 9.2 ? shell : z > 8 ? trim : shell;
      if (!inRounded(x, y, 17, 11, 6)) return shell;
      if (!inRounded(x, y, 15.5, 9.5, 5)) return trim;
      const d = Math.hypot(x / 15, y / 10);
      return d < 0.45 + g * 0.25 ? glows[level] : d < 0.85 ? inner : ramp("#5a3a98", 0.5);
    }));
    // 開いた蓋
    const M = Rx(1.72);
    S.rot(M, [0, -15, 11], null, () => {
      S.edge(() => S.vpr(11, 17, rounded(21, 15, 9).map(p => [p[0], p[1]]), shell, (x, y, z, i, nx, ny, nz) => {
        if (nz > -0.5) return shell;
        if (!inRounded(x, y, 17.5, 11.5, 6)) return shell;
        const d = Math.hypot(x / 16, (y - 2) / 10);
        return d < 0.3 + g * 0.3 ? glows[3] : d < 0.62 + g * 0.2 ? glows[level] : inner;
      }));
    });
    for (const x of [-12, 12]) S.edge(() => S.chain([[x - 3, -15, 11], [x + 3, -15, 11]], 1.8, 1.8, trim));
    // 耳かけ型の補聴器
    const Z = 16;
    const body = smooth([[-9, 3, Z], [-8, -3, Z + 1.6], [-2, -6, Z + 2], [4, -3, Z + 1]], 6);
    S.edge(() => S.chain(body, 3.3, 2.5, beige));
    S.edge(() => S.chain([[-6, -4, Z + 4.6], [-2, -5.4, Z + 4.8]], 1, 1, dark));
    const tube = smooth([[4, -3, Z + 1], [10, -1, Z + 3], [12, 4, Z + 0.4], [8, 6, Z - 2]], 7);
    S.edge(() => S.chain(tube, 1.1, 1.1, clear, null, 0.8));
    S.edge(() => { S.ball([7, 6.4, Z - 2], 2.8, clear); S.ball([4.8, 6.8, Z - 2.4], 2.2, trim); });
    // 湿気が飛んでいく粒
    for (let i = 0; i < 5; i++) {
      const k = ((t + i * 9.6) % 48) / 48;
      if (k > 0.85) continue;
      const u = [-13, 9, -3, 15, 3][i] + Math.sin(k * 8 + i) * 1.8;
      const p = uv(u, 2, 20 + k * 24);
      S.puff(p, k < 0.55 ? 1 : 0, hx("#e8faff"), hx("#5a86cc"));
    }
    S.tw(t, 20, uv(-12, 6, 24), hx("#c89cff"));
    S.tw(t, 28, uv(13, 2, 28), hx("#c89cff"));
    if (g > 0.75) S.star([14, 14.6, 8.4], 2, hx("#d0a8ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return hearing_aid_dryer_box_iso;
},
function(){
const cedar_moth_rings_iso = (() => {
  // ハンガーに掛ける香り豊かな赤い防虫木輪　12fps・48コマ
  const K = 0.778, OX = 40, OY = 54;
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

  const cedar = ramp("#b8432c", 0.55), grain = ramp("#86281f", 0.55), light = ramp("#e07a4a", 0.45), wood = ramp("#d9a45c", 0.48), metal = ramp("#b6c0d4", 0.5), leafA = hx("#4cb86a"), leafB = hx("#a8e8a0");
  function still(S) {}
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const a = Math.sin(T) * 0.07;
    S.rot(sway(a), [0, 0, 44], null, () => {
      S.edge(() => S.chain(smooth([uv(0, 0, 33), uv(0, 0, 38), uv(4, 0, 41), uv(3, 0, 46), uv(-2, 0, 46.4), uv(-3.6, 0, 43)], 6), 1.3, 1.3, metal, null, 0.95));
      S.edge(() => S.grp(() => {
        S.chain([uv(0, 0, 33), uv(-24, 0, 23)], 2.1, 2.1, wood, null, 1.8);
        S.chain([uv(0, 0, 33), uv(24, 0, 23)], 2.1, 2.1, wood, null, 1.8);
        S.chain([uv(-24, 0, 23), uv(24, 0, 23)], 1.8, 1.8, wood, (x, y) => (((x - y) * 0.2 + 40) % 1) < 0.14 ? light : wood, 1.6);
      }));
      S.edge(() => S.ball(uv(0, 0, 33), 3, light));
      const rings = [[-17, -3, 9, 0], [17, -3, 9, 2], [0, 4, 2, 4]];
      for (const [u, v, z, ph] of rings) {
        const sw = Math.sin(T * 2 + ph) * 0.8;
        const c = uv(u + sw, v, z);
        S.edge(() => S.chain([uv(u, 0, 23), uv(u + sw, v, z + 10)], 1, 1, grain, null, 1.1));
        S.edge(() => S.chain(circle(c, 8, [R2, -R2, 0], [0, 0, 1], 32), 3.6, 3.6, cedar, (x, y, zz) => {
          const du = (x - y) * R2 - (u + sw), dz = zz - z;
          const r = Math.hypot(du, dz), an = Math.atan2(dz, du);
          const ring = ((r + Math.sin(an * 3 + ph) * 0.8 + 20) % 2.6);
          return ring < 0.7 ? grain : ring > 2.1 ? light : cedar;
        }, 2.1));
        S.edge(() => S.chain([uv(u + sw, v - 3.4, z + 9.5), uv(u + sw, v + 3.4, z + 9.5)], 1.6, 1.6, wood));
      }
    });
    // 立ちのぼる森の香り
    for (let i = 0; i < 6; i++) {
      const k = ((t + i * 8) % 48) / 48;
      if (k > 0.86) continue;
      const u = [-23, 19, -12, 24, -18, 12][i] + Math.sin(k * 9 + i) * 2.4;
      const p = uv(u, 6, 16 + (i % 3) * 6 + k * 20);
      if (i % 2) S.stamp(p, k < 0.6 ? [".LL", "LBL", "LL."] : [".L", "L."], { L: leafA, B: leafB }, 99);
      else S.puff(p, k < 0.6 ? 1 : 0, leafB, hx("#2f7a50"));
    }
    S.tw(t, 10, uv(-20, 8, 15), hx("#ffd84a"));
    S.tw(t, 34, uv(19, 8, 12), hx("#ffd84a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cedar_moth_rings_iso;
},
function(){
const fx_origami_bird_burst_iso = (() => {
  // 無数の白い紙鳥が羽ばたいて舞い上がる光渦　12fps・48コマ
  const K = 0.522, OX = 41, OY = 64;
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

  const tone = (c) => [hx("#5a70a8"), hx(c), hx(c), hx(c), hx(c)];
  const paper = tone("#ffffff"), fold = tone("#d2e2fa"), far = tone("#a8c8f4"), red = hx("#e86070");
  function still(S) {}
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const orbit = ph => {
      const a = ph * Math.PI * 4 + 0.6;
      const r = 36 - ph * 12;
      return uv(Math.cos(a) * r, Math.sin(a) * r * 0.5, ph * 84);
    };
    // 光の渦の尾
    for (let i = 0; i < 7; i++) {
      const ph = ((i + t * 7 / 48) / 7) % 1;
      for (let j = 3; j < 22; j++) {
        const q = ph - j * 0.0065;
        if (q < 0) break;
        const p = orbit(q);
        const c = hx(j < 9 ? "#4aa8ee" : j < 15 ? "#74caf6" : "#9ce0fc");
        S.px(p, c); if (j < 9) S.px(p, c, 0, 1);
      }
    }
    for (let i = 0; i < 7; i++) {
      const ph = ((i + t * 7 / 48) / 7) % 1;
      const s = 0.8 + 0.5 * Math.sin(Math.PI * Math.min(0.92, Math.max(0.08, ph)));
      const c = orbit(ph), n = orbit(ph + 0.01);
      // 進む向き（画面の左右）
      const dir = (n[0] - n[1]) >= (c[0] - c[1]) ? 1 : -1;
      const P = (u, v, z) => { const q = uv(u * dir * s, v * s, z * s); return [c[0] + q[0], c[1] + q[1], c[2] + q[2]]; };
      const flap = Math.sin(T * 4 + i * 1.8);
      const wingTip = 6 + flap * 6;
      // 奥の翼
      S.edge(() => S.tri(P(3.6, -0.6, 1), P(-4, -0.6, 1), P(-5.4, -6, wingTip + 6), far));
      S.edge(() => S.grp(() => {
        S.tri(P(6.4, 0, 1.4), P(-5.4, 0, 1.4), P(0, 2, -4), fold);
        S.tri(P(-3.6, 0, 1), P(-12.4, 0, 6.4), P(-1, 1, -2.4), far);
        S.tri(P(3.4, 0, -0.4), P(8.4, 0, 7.4), P(6.6, 0.6, 0.6), fold);
        S.tri(P(8.4, 0, 7.4), P(12.6, 0, 4.4), P(7.2, 0.6, 3.6), paper);
      }));
      S.edge(() => { S.tri(P(4, 1.8, 0.6), P(-4.4, 1.8, 0.6), P(-2.4, 6, wingTip + 3), paper); });
      S.line(P(-0.2, 2, 0.8), P(-2.4, 6, wingTip + 3), hx("#b4ccf0"), 2);
      S.px(P(8.6, 1, 5.8), OUT, 0, 0, 4);
      S.px(P(11.6, 0, 4.8), red, 0, 0, 4);
    }
    S.tw(t, 0, uv(-6, 10, 20), hx("#5cc0f8"));
    S.tw(t, 16, uv(8, 6, 40), hx("#5cc0f8"));
    S.tw(t, 32, uv(-12, -4, 48), hx("#5cc0f8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return fx_origami_bird_burst_iso;
},
function(){
const tetherball_pole_spin_iso = (() => {
  // 柱の周りを紐付き球が回るテザー球　12fps・48コマ
  const K = 0.814, OX = 40, OY = 57;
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

  const metal = ramp("#c0c8dc", 0.55), base = ramp("#565c76", 0.5), yellow = ramp("#ffd428", 0.48), blue = ramp("#2f78d0", 0.5), red = ramp("#e43c34", 0.52), rope = hx("#c8823c"), ropeD = hx("#6a3c20"), court = ramp("#5cb884", 0.45), line = ramp("#f2f6ee", 0.3);
  const H = 54;
  function still(S) {
    S.cyl(0, 0, -3.5, 0, 24, 24, court, (x, y, z, i, nx, ny, nz) => {
      if (nz < 0.5) return ramp("#3c8c64", 0.5);
      const r = Math.hypot(x, y);
      return Math.abs(r - 20) < 0.9 || (Math.abs(x + y) < 0.9 && r > 9 && r < 20) ? line : court;
    });
    S.edge(() => S.cyl(0, 0, 0, 3, 8.4, 7, base));
    S.edge(() => S.cyl(0, 0, 3, 5, 4.4, 3.6, base));
    S.edge(() => S.cyl(0, 0, 3, H, 2.3, 2.3, metal));
    S.edge(() => S.ball([0, 0, H + 1.6], 3.4, red));
  }
  function anim(t, S) {
    const T = t / 48 * Math.PI * 2;
    const a = T * 2 + 0.3;
    const reach = 19 + 4 * Math.cos(T);
    const z = 24 - 5 * Math.cos(T) + Math.sin(a) * 2;
    const p = [Math.cos(a) * reach, Math.sin(a) * reach, z];
    const coils = 2.5 + 1.5 * -Math.cos(T);
    // 柱に巻き付いた紐
    let prev = null;
    const n = 70;
    for (let i = 0; i <= n; i++) {
      const k = i / n, an = a - (1 - k) * coils * Math.PI * 2;
      const q = [Math.cos(an) * 3, Math.sin(an) * 3, H - 1 - (1 - k) * coils * 2.6];
      if (prev) { S.line(prev, q, rope, 1.2); S.line([prev[0], prev[1], prev[2] - 1], [q[0], q[1], q[2] - 1], ropeD, 1.2); }
      prev = q;
    }
    const start = [Math.cos(a) * 3, Math.sin(a) * 3, H - 1];
    S.line(start, [p[0], p[1], p[2] + 6], rope, 1.6);
    S.line([start[0], start[1], start[2] - 1], [p[0], p[1], p[2] + 5], ropeD, 1.6);
    const spin = a * 1.5;
    S.edge(() => S.ball(p, 7.4, yellow, (x, y, zz) => {
      const dx = x - p[0], dy = y - p[1], dz = zz - p[2];
      const u = dx * Math.cos(spin) + dy * Math.sin(spin);
      if (Math.abs(u + dz * 0.35) < 1.1) return blue;
      if (Math.abs(Math.abs(dz - u * 0.3) - 4.6) < 0.6) return ramp("#d89c14", 0.5);
      return yellow;
    }));
    S.edge(() => S.ball([p[0], p[1], p[2] + 7.2], 1.6, metal));
    for (let j = 8; j < 19; j += 2) {
      const b = a - j * 0.062;
      S.puff([Math.cos(b) * reach, Math.sin(b) * reach, z - j * 0.08], j < 12 ? 1 : 0, hx(j < 14 ? "#f8b428" : "#ffd870"), 0);
    }
    S.tw(t, 2, [0, 0, H + 6], hx("#ffd84a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tetherball_pole_spin_iso;
},
function(){
const electric_fabric_press_iso = (() => {
  // 広い熱板で一気に挟む大型衣類プレス機　12fps・48コマ
  const K = 0.722, OX = 39, OY = 51;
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

  const cream = ramp("#f6e8c8", 0.4), shade = ramp("#d8c49c", 0.45), pad = ramp("#6cb8e8", 0.45), steel = ramp("#a8b2c8", 0.55), dark = ramp("#4a4660", 0.45), red = ramp("#e2463c", 0.5), green = ramp("#38b868", 0.5);
  function still(S) {
    for (const x of [-20, 20]) for (const y of [-11, 11]) S.cyl(x, y, -6, -3, 2.8, 2.8, dark);
    S.box(0, 0, 3, 24, 15, 6, cream, (x, y, z) => z < -0.6 ? shade : cream);
    S.edge(() => S.box(0, 1, 10.6, 21, 11.6, 1.8, pad, (x, y, z, i, nx, ny, nz) => nz > 0.5 && ((x + y + 60) % 5) < 1 ? ramp("#8ccef4", 0.4) : pad));
    // 正面の操作部
    S.edge(() => S.box(-8, 15.4, 4.6, 9, 0.6, 2.6, dark, x => x > -11 && x < -3 && Math.floor(x * 1.2) % 2 ? flat("#8ff0c0") : dark));
    for (const [x, m] of [[7, red], [14, green]]) S.edge(() => S.ypr(15, 17.6, circle([x, 4.6, 0], 2.6, [1, 0, 0], [0, 1, 0], 12).map(p => [p[0], p[1]]), m));
    for (const x of [-9, 9]) S.edge(() => S.chain([[x, -15, 7], [x, -18, 14], [x, -15, 19]], 2.2, 2.2, steel));
  }
  function anim(t, S) {
    const u = t % 48;
    const ease = k => k * k * (3 - 2 * k);
    const open = u < 8 ? 1 : u < 18 ? 1 - ease((u - 8) / 10) : u < 32 ? 0 : u < 44 ? ease((u - 32) / 12) : 1;
    const hinge = [0, -15, 17];
    S.rot(Rx(open * 0.82), hinge, null, () => {
      S.edge(() => S.box(0, 0, 15.2, 22, 12.4, 1.6, steel));
      S.edge(() => S.box(0, 0, 19.6, 23, 13.4, 2.8, cream, (x, y, z, i, nx, ny, nz) => {
        if (nz > 0.5) return Math.max(Math.abs(x) / 23, Math.abs(y) / 13.4) > 0.84 ? cream : Math.abs(x) < 8 && Math.abs(y) < 5 ? shade : cream;
        return z < 18.6 ? shade : cream;
      }));
      S.edge(() => S.ell(0, 0, 22.4, 9, 6, 3, shade));
      S.edge(() => {
        for (const x of [-12, 12]) S.chain([[x, 12, 21], [x, 17.6, 23]], 1.6, 1.6, steel);
        S.chain([[-13, 17.6, 23], [13, 17.6, 23]], 2.2, 2.2, dark);
      });
      for (const x of [-9, 9]) S.chain([[x, -15, 19], [x, -10, 20]], 2, 2, steel);
    });
    const lamp = u >= 18 && u < 32 ? ramp("#ffb030", 0.35) : ramp("#8a6a48", 0.45);
    S.edge(() => S.ball([20, 15.4, 4.6], 1.8, lamp));
    // 左右へ吹き出す蒸気
    if (u >= 16 && u < 40) {
      const k = (u - 16) / 24;
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const q = k * 1.7 - i * 0.14;
        if (q < 0 || q > 1) continue;
        const uu = s * (25 + q * 6 + (i % 2) * 2);
        const p = uv(uu, s * -4 + (i % 3) * 3, 13 + ((i % 3) - 1) * 4 * q + q * q * 18);
        const r = q < 0.25 ? 2 : q < 0.6 ? 3 - (i % 2) : q < 0.82 ? 1 : 0;
        S.puff(p, r, hx("#ffffff"), hx("#8c9cc4"));
      }
    }
    S.tw(t, 44, [-18, 6, 34], hx("#ffd84a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return electric_fabric_press_iso;
},
function(){
const desk_calendar_flip_blocks_iso = (() => {
  // サイコロを回して日付を組む万年暦文具　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.756, OX = 40, OY = 48.311;
  // 2:1アイソメ立体。画面の各点から視線(1,1,1)をたどり、一番手前の面の向きで明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const LEN = N * N;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const b = rgb(h), d = [48, 16, 56], l = [255, 248, 222];
    return [mix(b, d, dk), mix(b, d, dk * 0.5), b, mix(b, l, 0.24), mix(b, l, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f8f8ff"), MISTL = hx("#9c92b8");

  let prims = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = false;

  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // fn内の立体を pivot 中心に回し、move だけ平行移動する
  function xf(m, pivot, move, fn) {
    const sm = M, st = T, p = pivot, v = move || [0, 0, 0];
    let t = [p[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]) + v[0], p[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]) + v[1], p[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2]) + v[2]];
    if (sm) {
      t = [sm[0] * t[0] + sm[1] * t[1] + sm[2] * t[2] + st[0], sm[3] * t[0] + sm[4] * t[1] + sm[5] * t[2] + st[1], sm[6] * t[0] + sm[7] * t[1] + sm[8] * t[2] + st[2]];
      m = mul(sm, m);
    }
    M = m; T = t;
    fn();
    M = sm; T = st;
  }
  function world(p) {
    if (!M) return p;
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function push(o, pts, pad) { // pts を画面に投影して描画範囲を決める
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, far = -1e9;
    for (const p of pts) {
      const s = proj(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
      if (s[2] > far) far = s[2];
    }
    const r = pad || 0;
    o.x0 = Math.max(1, Math.floor(a - r * K * 1.42 - 1)); o.x1 = Math.min(N - 2, Math.ceil(c + r * K * 1.42 + 1));
    o.y0 = Math.max(1, Math.floor(b - r * K * 1.25 - 1)); o.y1 = Math.min(N - 2, Math.ceil(d + r * K * 1.25 + 1));
    o.far = far + r * 1.75; o.M = M; o.t = T; o.id = gid || ++nid; o.s = strong;
    prims.push(o);
  }
  function corners(x0, y0, z0, x1, y1, z1) {
    return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  }
  // 凸多面体：頂点と面（頂点番号の並び）から平面を作る
  function hull(v, faces, mat, pat) {
    const c = [0, 0, 0];
    for (const p of v) for (let i = 0; i < 3; i++) c[i] += p[i] / v.length;
    const pl = [];
    for (const f of faces) {
      let n = [0, 0, 0];
      for (let i = 0; i < f.length; i++) { // Newell法
        const p = v[f[i]], q = v[f[(i + 1) % f.length]];
        n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      const p = v[f[0]];
      let d = n[0] * p[0] + n[1] * p[1] + n[2] * p[2];
      if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    push({ k: 0, pl, mat, pat }, v);
  }
  // 同じ頂点数の2つの輪をつなぐ
  function loft(a, b, mat, pat) {
    const n = a.length, v = a.concat(b), f = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
    for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
    hull(v, f, mat, pat);
  }
  // 凸多角形の押し出し。ax: 'z'はxy面、'y'はxz面、'x'はyz面
  function prism(ax, u0, u1, pts, mat, pat) {
    const to = u => p => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
    loft(pts.map(to(u0)), pts.map(to(u1)), mat, pat);
  }
  function ringPts(cx, cy, a, b, n = 20, ph = 0) {
    const p = [];
    for (let i = 0; i < n; i++) { const q = i / n * TAU + ph; p.push([cx + Math.cos(q) * a, cy + Math.sin(q) * b]); }
    return p;
  }
  // 角を落とした箱（中心と半幅、c は面取り）
  function box(cx, cy, cz, a, b, c, mat, pat, ch = 0) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz];
    if (ch > 0) {
      const h = Math.SQRT1_2;
      for (const [i, j, p, q] of [[0, 1, a, b], [0, 2, a, c], [1, 2, b, c]]) {
        for (const s of [-1, 1]) for (const t of [-1, 1]) {
          const n = [0, 0, 0], o = [cx, cy, cz];
          n[i] = s * h; n[j] = t * h;
          pl.push(n[0], n[1], n[2], n[0] * o[0] + n[1] * o[1] + n[2] * o[2] + (p + q - ch) * h);
        }
      }
    }
    push({ k: 0, pl, mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  // 器：厚み w の壁と、高さ zf の中身
  function bowl(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 3, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  function ell(cx, cy, cz, a, b, c, mat, pat) {
    push({ k: 2, c: [cx, cy, cz], e: [a, b, c], mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function dome(a, c, mat, pat) { // 半球の内側（奥の壁と天井）
    push({ k: 2, in: true, c: [0, 0, 0], e: [a, a, c], mat, pat }, corners(-a, -a, 0, a, a, c));
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  function cap(a, b, r, mat, pat) { push({ k: 4, a, b, rad: r, mat, pat }, [a, b], r); }
  // 点列をつなぐ太い線（縄・手足・取っ手）
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * (i + 0.5) / n, mat, pat);
    });
  }
  function curve(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * a[k] + 2 * u * v * b[k] + u * u * c[k]));
    }
    return p;
  }

  // 立体の上に重ねる小物（位置は立体座標で指定）
  function seg(a, b, color, tol = 3) { over.push([0, proj(a), proj(b), hx(color), tol]); }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { over.push([1, proj(p), rows, pal, tol, dx, dy]); }
  function spark(p, r, color = "#ffe45c", dx = 0, dy = 0) { if (r >= 0) over.push([2, proj(p), Math.round(r), hx(color), dx, dy]); }
  function twinkle(t, at, p, color, size = 3) {
    const k = ((t - at) % 48 + 48) % 48;
    if (k < 9) spark(p, Math.round(size * Math.sin((k + 0.5) / 9 * Math.PI)), color);
  }
  function mist(p, dx, dy) { const s = proj(p); over.push([3, Math.round(s[0]) + dx, Math.round(s[1]) + dy]); }
  // ゆらぎながら昇る湯気
  function steam(p, h, t, seed, rate = 2) {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(t / rate) + seed * 5) % 12 + 12) % 12 >= 8) continue;
      const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 2);
      mist(p, x, -k);
      if (k < h - 4) mist(p, x + 1, -k);
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function hash(i) { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, nx = 0, ny = 0, nz = 0, hlx = 0, hly = 0, hlz = 0, inside = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    inside = false;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inside = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + (p.in ? -1 : 1) * Math.sqrt(D)) / A; // in：殻の内側の面
      const a = (x + s * ex) / e[0], b = (y + s * ey) / e[1], d = (z + s * ez) / e[2], l = Math.hypot(a, b, d) || 1;
      nx = a / l; ny = b / l; nz = d / l;
      if (p.in) { nx = -nx; ny = -ny; nz = -nz; inside = true; }
    } else { // 両端の丸い円柱
      const a = p.a, b = p.b, r = p.rad;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const uu = ux * ux + uy * uy + uz * uz, ud = ux * dx + uy * dy + uz * dz, uw = ux * wx + uy * wy + uz * wz;
      const dd = dx * dx + dy * dy + dz * dz, dw = dx * wx + dy * wy + dz * wz, ww = wx * wx + wy * wy + wz * wz;
      s = -1e9;
      let h = 0;
      const A = uu * dd - ud * ud, B = uu * dw - ud * uw, C = uu * (ww - r * r) - uw * uw, D = B * B - A * C;
      if (A > 1e-9 && D >= 0) {
        const v = (-B + Math.sqrt(D)) / A, k = (uw + v * ud) / uu;
        if (k >= 0 && k <= 1) { s = v; h = k; }
      }
      for (let end = 0; end < 2; end++) {
        const ex = end ? ox - b[0] : wx, ey = end ? oy - b[1] : wy, ez = end ? oz - b[2] : wz;
        const be = dx * ex + dy * ey + dz * ez, De = be * be - dd * (ex * ex + ey * ey + ez * ez - r * r);
        if (De >= 0) { const v = (-be + Math.sqrt(De)) / dd; if (v > s) { s = v; h = end; } }
      }
      if (s <= -1e8) return false;
      nx = (ox + s * dx - a[0] - ux * h) / r; ny = (oy + s * dy - a[1] - uy * h) / r; nz = (oz + s * dz - a[2] - uz * h) / r;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前から描くと奥の計算を省ける
    for (const p of prims) {
      const m = p.M;
      for (let y = p.y0; y <= p.y1; y++) {
        const b = (y + 0.5 - OY) / K;
        for (let x = p.x0; x <= p.x1; x++) {
          const i = y * N + x;
          if (dep[i] >= p.far) continue;
          const a = (x + 0.5 - OX) / K, X0 = b + a * 0.5, Y0 = b - a * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, inside); if (!r) continue; }
          let u = nx, v = ny, w = nz;
          if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (u * LX + v * LY + w * LZ) / LL;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周の輪郭線
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1) | 0;
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - 0.5), y = Math.round(a[1] + (b[1] - a[1]) * k / n - 0.5);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const s = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        const sx = Math.round(s[0] - w / 2) + o[5], sy = Math.round(s[1] - h / 2) + o[6];
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx + k, y = sy + j;
          if (ch !== "." && (!col[y * N + x] || dep[y * N + x] <= s[2] + o[4])) put(x, y, hx(o[3][ch]));
        }
      } else if (o[0] === 2) {
        const x = Math.round(o[1][0]) + o[4], y = Math.round(o[1][1]) + o[5], r = o[2];
        put(x, y, r ? WHITE : o[3]);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
      }
    }
    const wisps = over.filter(o => o[0] === 3);
    for (const o of wisps) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!buf[(o[2] + j) * N + o[1] + i]) put(o[1] + i, o[2] + j, MISTL);
    }
    for (const o of wisps) put(o[1], o[2], MIST);
  }

  const wood = ramp("#b8713a"), woodD = ramp("#8a4c2c"), ivory = ramp("#f1ecec", 0.34), month = ramp("#e0ab62");
  const red = flat("#cc3340"), blue = flat("#2d62a8"), sun = flat("#e5544a"), leaf = flat("#4e9a5c"), sea = flat("#3f7fc0");
  const PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  function die(cx, cy, cz, color, faces) {
    box(cx, cy, cz, 9, 9, 9, ivory, (x, y, z, a, b, c) => {
      const d = [x - cx, y - cy, z - cz], n = [a, b, c].map(Math.abs);
      const ax = n[0] > n[1] && n[0] > n[2] ? 0 : n[1] > n[2] ? 1 : 2;
      if (n[ax] < 0.9) return ivory;
      const f = faces[ax * 2 + (d[ax] > 0 ? 0 : 1)], u = d[(ax + 1) % 3], v = d[(ax + 2) % 3];
      for (const [i, j] of PIPS[f]) if ((u - i * 4.6) ** 2 + (v - j * 4.6) ** 2 < 4.6) return color;
      return ivory;
    }, 2.6);
  }
  function scene(t) {
    box(0, 0, 1.5, 27, 19, 1.5, woodD, null, 1);
    grp(() => {
      for (const s of [-1, 1]) {
        box(s * 25.5, 0, 5, 1.8, 19, 3.5, wood, null, 1);
        box(0, s * 17.5, 5, 27, 1.8, 3.5, wood, null, 1);
      }
    });
    die(-11, -6, 12, blue, [2, 4, 1, 5, 3, 0]);
    const k = Math.floor(t / 12), u = t % 12;
    const air = u >= 3 && u < 10 ? Math.sin((u - 2) / 8 * Math.PI) : 0;
    const squash = u === 2 || u === 10 ? 1 : 0;
    const turn = k * Math.PI / 2 + (u < 3 ? 0 : u >= 10 ? Math.PI / 2 : (u - 2) / 8 * Math.PI / 2);
    const tilt = air ? air * 2.6 : 0;
    xf(rx(turn), [11, -6, 12], [0, 0, air * 17 + tilt - squash], () => edge(() => die(11, -6, 12, red, [4, 1, 2, 3, 0, 5])));
    edge(() => box(0, 9, 7.5, 22, 5.5, 5, month, (x, y, z, a, b) => {
      if (b > 0.9) {
        if ((x + 13) ** 2 + (z - 7.5) ** 2 < 9) return sun;
        if (Math.abs(x) + Math.abs(z - 7.5) * 1.3 < 5) return leaf;
        if ((x - 13) ** 2 + (z - 6.5) ** 2 < 8 || (z > 8 && z < 11.5 && Math.abs(x - 13) < (11.5 - z))) return sea;
      }
      if (Math.abs(x + 6.5) < 0.6 || Math.abs(x - 6.5) < 0.6) return woodD;
      return month;
    }, 1.4));
    if (u === 10 || u === 11) { spark([22, -12, 5], 1, "#ffe45c"); spark([1, 2, 5], 1, "#ffe45c"); }
    twinkle(t, 4, [-19, -13, 24], "#ffe45c", 3);
  }

  const cache = [];
  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desk_calendar_flip_blocks_iso;
},
function(){
const rattan_daybed_canopy_iso = (() => {
  // 籐編み背もたれの爽やかな昼寝用長台　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.716, OX = 41.074, OY = 55.032;
  // 2:1アイソメ立体。画面の各点から視線(1,1,1)をたどり、一番手前の面の向きで明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const LEN = N * N;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const b = rgb(h), d = [48, 16, 56], l = [255, 248, 222];
    return [mix(b, d, dk), mix(b, d, dk * 0.5), b, mix(b, l, 0.24), mix(b, l, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f8f8ff"), MISTL = hx("#9c92b8");

  let prims = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = false;

  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // fn内の立体を pivot 中心に回し、move だけ平行移動する
  function xf(m, pivot, move, fn) {
    const sm = M, st = T, p = pivot, v = move || [0, 0, 0];
    let t = [p[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]) + v[0], p[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]) + v[1], p[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2]) + v[2]];
    if (sm) {
      t = [sm[0] * t[0] + sm[1] * t[1] + sm[2] * t[2] + st[0], sm[3] * t[0] + sm[4] * t[1] + sm[5] * t[2] + st[1], sm[6] * t[0] + sm[7] * t[1] + sm[8] * t[2] + st[2]];
      m = mul(sm, m);
    }
    M = m; T = t;
    fn();
    M = sm; T = st;
  }
  function world(p) {
    if (!M) return p;
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function push(o, pts, pad) { // pts を画面に投影して描画範囲を決める
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, far = -1e9;
    for (const p of pts) {
      const s = proj(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
      if (s[2] > far) far = s[2];
    }
    const r = pad || 0;
    o.x0 = Math.max(1, Math.floor(a - r * K * 1.42 - 1)); o.x1 = Math.min(N - 2, Math.ceil(c + r * K * 1.42 + 1));
    o.y0 = Math.max(1, Math.floor(b - r * K * 1.25 - 1)); o.y1 = Math.min(N - 2, Math.ceil(d + r * K * 1.25 + 1));
    o.far = far + r * 1.75; o.M = M; o.t = T; o.id = gid || ++nid; o.s = strong;
    prims.push(o);
  }
  function corners(x0, y0, z0, x1, y1, z1) {
    return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  }
  // 凸多面体：頂点と面（頂点番号の並び）から平面を作る
  function hull(v, faces, mat, pat) {
    const c = [0, 0, 0];
    for (const p of v) for (let i = 0; i < 3; i++) c[i] += p[i] / v.length;
    const pl = [];
    for (const f of faces) {
      let n = [0, 0, 0];
      for (let i = 0; i < f.length; i++) { // Newell法
        const p = v[f[i]], q = v[f[(i + 1) % f.length]];
        n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      const p = v[f[0]];
      let d = n[0] * p[0] + n[1] * p[1] + n[2] * p[2];
      if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    push({ k: 0, pl, mat, pat }, v);
  }
  // 同じ頂点数の2つの輪をつなぐ
  function loft(a, b, mat, pat) {
    const n = a.length, v = a.concat(b), f = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
    for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
    hull(v, f, mat, pat);
  }
  // 凸多角形の押し出し。ax: 'z'はxy面、'y'はxz面、'x'はyz面
  function prism(ax, u0, u1, pts, mat, pat) {
    const to = u => p => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
    loft(pts.map(to(u0)), pts.map(to(u1)), mat, pat);
  }
  function ringPts(cx, cy, a, b, n = 20, ph = 0) {
    const p = [];
    for (let i = 0; i < n; i++) { const q = i / n * TAU + ph; p.push([cx + Math.cos(q) * a, cy + Math.sin(q) * b]); }
    return p;
  }
  // 角を落とした箱（中心と半幅、c は面取り）
  function box(cx, cy, cz, a, b, c, mat, pat, ch = 0) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz];
    if (ch > 0) {
      const h = Math.SQRT1_2;
      for (const [i, j, p, q] of [[0, 1, a, b], [0, 2, a, c], [1, 2, b, c]]) {
        for (const s of [-1, 1]) for (const t of [-1, 1]) {
          const n = [0, 0, 0], o = [cx, cy, cz];
          n[i] = s * h; n[j] = t * h;
          pl.push(n[0], n[1], n[2], n[0] * o[0] + n[1] * o[1] + n[2] * o[2] + (p + q - ch) * h);
        }
      }
    }
    push({ k: 0, pl, mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  // 器：厚み w の壁と、高さ zf の中身
  function bowl(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 3, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  function ell(cx, cy, cz, a, b, c, mat, pat) {
    push({ k: 2, c: [cx, cy, cz], e: [a, b, c], mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function dome(a, c, mat, pat) { // 半球の内側（奥の壁と天井）
    push({ k: 2, in: true, c: [0, 0, 0], e: [a, a, c], mat, pat }, corners(-a, -a, 0, a, a, c));
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  function cap(a, b, r, mat, pat) { push({ k: 4, a, b, rad: r, mat, pat }, [a, b], r); }
  // 点列をつなぐ太い線（縄・手足・取っ手）
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * (i + 0.5) / n, mat, pat);
    });
  }
  function curve(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * a[k] + 2 * u * v * b[k] + u * u * c[k]));
    }
    return p;
  }

  // 立体の上に重ねる小物（位置は立体座標で指定）
  function seg(a, b, color, tol = 3) { over.push([0, proj(a), proj(b), hx(color), tol]); }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { over.push([1, proj(p), rows, pal, tol, dx, dy]); }
  function spark(p, r, color = "#ffe45c", dx = 0, dy = 0) { if (r >= 0) over.push([2, proj(p), Math.round(r), hx(color), dx, dy]); }
  function twinkle(t, at, p, color, size = 3) {
    const k = ((t - at) % 48 + 48) % 48;
    if (k < 9) spark(p, Math.round(size * Math.sin((k + 0.5) / 9 * Math.PI)), color);
  }
  function mist(p, dx, dy) { const s = proj(p); over.push([3, Math.round(s[0]) + dx, Math.round(s[1]) + dy]); }
  // ゆらぎながら昇る湯気
  function steam(p, h, t, seed, rate = 2) {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(t / rate) + seed * 5) % 12 + 12) % 12 >= 8) continue;
      const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 2);
      mist(p, x, -k);
      if (k < h - 4) mist(p, x + 1, -k);
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function hash(i) { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, nx = 0, ny = 0, nz = 0, hlx = 0, hly = 0, hlz = 0, inside = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    inside = false;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inside = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + (p.in ? -1 : 1) * Math.sqrt(D)) / A; // in：殻の内側の面
      const a = (x + s * ex) / e[0], b = (y + s * ey) / e[1], d = (z + s * ez) / e[2], l = Math.hypot(a, b, d) || 1;
      nx = a / l; ny = b / l; nz = d / l;
      if (p.in) { nx = -nx; ny = -ny; nz = -nz; inside = true; }
    } else { // 両端の丸い円柱
      const a = p.a, b = p.b, r = p.rad;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const uu = ux * ux + uy * uy + uz * uz, ud = ux * dx + uy * dy + uz * dz, uw = ux * wx + uy * wy + uz * wz;
      const dd = dx * dx + dy * dy + dz * dz, dw = dx * wx + dy * wy + dz * wz, ww = wx * wx + wy * wy + wz * wz;
      s = -1e9;
      let h = 0;
      const A = uu * dd - ud * ud, B = uu * dw - ud * uw, C = uu * (ww - r * r) - uw * uw, D = B * B - A * C;
      if (A > 1e-9 && D >= 0) {
        const v = (-B + Math.sqrt(D)) / A, k = (uw + v * ud) / uu;
        if (k >= 0 && k <= 1) { s = v; h = k; }
      }
      for (let end = 0; end < 2; end++) {
        const ex = end ? ox - b[0] : wx, ey = end ? oy - b[1] : wy, ez = end ? oz - b[2] : wz;
        const be = dx * ex + dy * ey + dz * ez, De = be * be - dd * (ex * ex + ey * ey + ez * ez - r * r);
        if (De >= 0) { const v = (-be + Math.sqrt(De)) / dd; if (v > s) { s = v; h = end; } }
      }
      if (s <= -1e8) return false;
      nx = (ox + s * dx - a[0] - ux * h) / r; ny = (oy + s * dy - a[1] - uy * h) / r; nz = (oz + s * dz - a[2] - uz * h) / r;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前から描くと奥の計算を省ける
    for (const p of prims) {
      const m = p.M;
      for (let y = p.y0; y <= p.y1; y++) {
        const b = (y + 0.5 - OY) / K;
        for (let x = p.x0; x <= p.x1; x++) {
          const i = y * N + x;
          if (dep[i] >= p.far) continue;
          const a = (x + 0.5 - OX) / K, X0 = b + a * 0.5, Y0 = b - a * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, inside); if (!r) continue; }
          let u = nx, v = ny, w = nz;
          if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (u * LX + v * LY + w * LZ) / LL;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周の輪郭線
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1) | 0;
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - 0.5), y = Math.round(a[1] + (b[1] - a[1]) * k / n - 0.5);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const s = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        const sx = Math.round(s[0] - w / 2) + o[5], sy = Math.round(s[1] - h / 2) + o[6];
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx + k, y = sy + j;
          if (ch !== "." && (!col[y * N + x] || dep[y * N + x] <= s[2] + o[4])) put(x, y, hx(o[3][ch]));
        }
      } else if (o[0] === 2) {
        const x = Math.round(o[1][0]) + o[4], y = Math.round(o[1][1]) + o[5], r = o[2];
        put(x, y, r ? WHITE : o[3]);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
      }
    }
    const wisps = over.filter(o => o[0] === 3);
    for (const o of wisps) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!buf[(o[2] + j) * N + o[1] + i]) put(o[1] + i, o[2] + j, MISTL);
    }
    for (const o of wisps) put(o[1], o[2], MIST);
  }

  const honey = ramp("#d89a3e"), honeyD = ramp("#9c5f27"), cream = ramp("#f3e6c8", 0.36), aqua = ramp("#8fd0ea", 0.4), aquaL = flat("#d8f4ff");
  function weave(x, z) {
    const a = mod(x + z, 6), b = mod(x - z, 6);
    return a < 1.4 || b < 1.4 ? honey : honeyD;
  }
  function scene(t) {
    const puff = wave(t, 24);
    for (const x of [-27, 27]) for (const y of [-13, 13]) cyl(x, y, 0, 10, 2, 2.8, honeyD);
    box(0, 0, 11, 30, 16, 3, honey, (x, y, z) => mod(x + y, 7) < 1.2 ? honeyD : honey, 1.2);
    const arch = [];
    for (let i = 0; i <= 14; i++) { const q = Math.PI * i / 14; arch.push([Math.cos(q) * 29, 26 + Math.sin(q) * 14]); }
    prism("y", -16, -12.5, arch.concat([[-29, 14], [29, 14]]), honey, (x, y, z, a, b) => b > 0.9 ? weave(x, z) : honey);
    chain([[29, -12.8, 12]].concat(arch.map(p => [p[0], -12.8, p[1]]), [[-29, -12.8, 12]]), 2.4, 2.4, honey, (x, y, z) => mod(x * 0.8 + z, 5) < 1.2 ? honeyD : honey);
    ell(0, -12, 33, 4.5, 1.6, 4.5, honeyD, (x, y, z) => (x * x + (z - 33) ** 2) < 4 ? cream : honeyD);
    for (const x of [-29, 29]) {
      edge(() => {
        box(x, 0, 19, 2.4, 14, 6, honey, (px, y, z, a, b) => a > 0.9 || a < -0.9 ? weave(y, z) : honey, 1);
        cap([x, -13, 26], [x, 14, 26], 3, honey, (px, y) => mod(y, 6) < 1.4 ? honeyD : honey);
        ball([x, 15, 27], 3.4, honeyD);
      });
    }
    edge(() => box(0, 1.5, 18 + puff * 0.5, 26.4, 13, 4 + puff * 0.5, cream, (x, y, z, a, b, c) => {
      if (c < 0.5 && Math.abs(z - 18 - puff * 0.5) < 0.7) return honey;
      return c > 0.9 && mod(x, 11) < 1 ? ramp("#e2d0ac", 0.3) : cream;
    }, 3));
    for (const [x, s] of [[-13, 1], [13, -1]]) {
      const p = wave(t, 24, s > 0 ? 0 : Math.PI);
      edge(() => ell(x, -6.5, 29 + p * 0.8, 11.5 + p * 0.5, 6 + p * 0.6, 7.6 + p * 0.9, aqua, (px, y, z) => Math.abs(px - x + (z - 29) * 0.4) < 0.8 ? aquaL : aqua));
    }
    twinkle(t, 6, [-22, -12, 44], "#ffe45c", 3);
    twinkle(t, 30, [24, 8, 30], "#ffe45c", 2);
  }

  const cache = [];
  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rattan_daybed_canopy_iso;
},
function(){
const handheld_gps_navigator_iso = (() => {
  // アンテナと緑の地形画面の登山用GPS機　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.895, OX = 42.237, OY = 64.158;
  // 2:1アイソメ立体。画面の各点から視線(1,1,1)をたどり、一番手前の面の向きで明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const LEN = N * N;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const b = rgb(h), d = [48, 16, 56], l = [255, 248, 222];
    return [mix(b, d, dk), mix(b, d, dk * 0.5), b, mix(b, l, 0.24), mix(b, l, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f8f8ff"), MISTL = hx("#9c92b8");

  let prims = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = false;

  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // fn内の立体を pivot 中心に回し、move だけ平行移動する
  function xf(m, pivot, move, fn) {
    const sm = M, st = T, p = pivot, v = move || [0, 0, 0];
    let t = [p[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]) + v[0], p[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]) + v[1], p[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2]) + v[2]];
    if (sm) {
      t = [sm[0] * t[0] + sm[1] * t[1] + sm[2] * t[2] + st[0], sm[3] * t[0] + sm[4] * t[1] + sm[5] * t[2] + st[1], sm[6] * t[0] + sm[7] * t[1] + sm[8] * t[2] + st[2]];
      m = mul(sm, m);
    }
    M = m; T = t;
    fn();
    M = sm; T = st;
  }
  function world(p) {
    if (!M) return p;
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function push(o, pts, pad) { // pts を画面に投影して描画範囲を決める
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, far = -1e9;
    for (const p of pts) {
      const s = proj(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
      if (s[2] > far) far = s[2];
    }
    const r = pad || 0;
    o.x0 = Math.max(1, Math.floor(a - r * K * 1.42 - 1)); o.x1 = Math.min(N - 2, Math.ceil(c + r * K * 1.42 + 1));
    o.y0 = Math.max(1, Math.floor(b - r * K * 1.25 - 1)); o.y1 = Math.min(N - 2, Math.ceil(d + r * K * 1.25 + 1));
    o.far = far + r * 1.75; o.M = M; o.t = T; o.id = gid || ++nid; o.s = strong;
    prims.push(o);
  }
  function corners(x0, y0, z0, x1, y1, z1) {
    return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  }
  // 凸多面体：頂点と面（頂点番号の並び）から平面を作る
  function hull(v, faces, mat, pat) {
    const c = [0, 0, 0];
    for (const p of v) for (let i = 0; i < 3; i++) c[i] += p[i] / v.length;
    const pl = [];
    for (const f of faces) {
      let n = [0, 0, 0];
      for (let i = 0; i < f.length; i++) { // Newell法
        const p = v[f[i]], q = v[f[(i + 1) % f.length]];
        n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      const p = v[f[0]];
      let d = n[0] * p[0] + n[1] * p[1] + n[2] * p[2];
      if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    push({ k: 0, pl, mat, pat }, v);
  }
  // 同じ頂点数の2つの輪をつなぐ
  function loft(a, b, mat, pat) {
    const n = a.length, v = a.concat(b), f = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
    for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
    hull(v, f, mat, pat);
  }
  // 凸多角形の押し出し。ax: 'z'はxy面、'y'はxz面、'x'はyz面
  function prism(ax, u0, u1, pts, mat, pat) {
    const to = u => p => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
    loft(pts.map(to(u0)), pts.map(to(u1)), mat, pat);
  }
  function ringPts(cx, cy, a, b, n = 20, ph = 0) {
    const p = [];
    for (let i = 0; i < n; i++) { const q = i / n * TAU + ph; p.push([cx + Math.cos(q) * a, cy + Math.sin(q) * b]); }
    return p;
  }
  // 角を落とした箱（中心と半幅、c は面取り）
  function box(cx, cy, cz, a, b, c, mat, pat, ch = 0) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz];
    if (ch > 0) {
      const h = Math.SQRT1_2;
      for (const [i, j, p, q] of [[0, 1, a, b], [0, 2, a, c], [1, 2, b, c]]) {
        for (const s of [-1, 1]) for (const t of [-1, 1]) {
          const n = [0, 0, 0], o = [cx, cy, cz];
          n[i] = s * h; n[j] = t * h;
          pl.push(n[0], n[1], n[2], n[0] * o[0] + n[1] * o[1] + n[2] * o[2] + (p + q - ch) * h);
        }
      }
    }
    push({ k: 0, pl, mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  // 器：厚み w の壁と、高さ zf の中身
  function bowl(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 3, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  function ell(cx, cy, cz, a, b, c, mat, pat) {
    push({ k: 2, c: [cx, cy, cz], e: [a, b, c], mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function dome(a, c, mat, pat) { // 半球の内側（奥の壁と天井）
    push({ k: 2, in: true, c: [0, 0, 0], e: [a, a, c], mat, pat }, corners(-a, -a, 0, a, a, c));
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  function cap(a, b, r, mat, pat) { push({ k: 4, a, b, rad: r, mat, pat }, [a, b], r); }
  // 点列をつなぐ太い線（縄・手足・取っ手）
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * (i + 0.5) / n, mat, pat);
    });
  }
  function curve(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * a[k] + 2 * u * v * b[k] + u * u * c[k]));
    }
    return p;
  }

  // 立体の上に重ねる小物（位置は立体座標で指定）
  function seg(a, b, color, tol = 3) { over.push([0, proj(a), proj(b), hx(color), tol]); }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { over.push([1, proj(p), rows, pal, tol, dx, dy]); }
  function spark(p, r, color = "#ffe45c", dx = 0, dy = 0) { if (r >= 0) over.push([2, proj(p), Math.round(r), hx(color), dx, dy]); }
  function twinkle(t, at, p, color, size = 3) {
    const k = ((t - at) % 48 + 48) % 48;
    if (k < 9) spark(p, Math.round(size * Math.sin((k + 0.5) / 9 * Math.PI)), color);
  }
  function mist(p, dx, dy) { const s = proj(p); over.push([3, Math.round(s[0]) + dx, Math.round(s[1]) + dy]); }
  // ゆらぎながら昇る湯気
  function steam(p, h, t, seed, rate = 2) {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(t / rate) + seed * 5) % 12 + 12) % 12 >= 8) continue;
      const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 2);
      mist(p, x, -k);
      if (k < h - 4) mist(p, x + 1, -k);
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function hash(i) { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, nx = 0, ny = 0, nz = 0, hlx = 0, hly = 0, hlz = 0, inside = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    inside = false;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inside = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + (p.in ? -1 : 1) * Math.sqrt(D)) / A; // in：殻の内側の面
      const a = (x + s * ex) / e[0], b = (y + s * ey) / e[1], d = (z + s * ez) / e[2], l = Math.hypot(a, b, d) || 1;
      nx = a / l; ny = b / l; nz = d / l;
      if (p.in) { nx = -nx; ny = -ny; nz = -nz; inside = true; }
    } else { // 両端の丸い円柱
      const a = p.a, b = p.b, r = p.rad;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const uu = ux * ux + uy * uy + uz * uz, ud = ux * dx + uy * dy + uz * dz, uw = ux * wx + uy * wy + uz * wz;
      const dd = dx * dx + dy * dy + dz * dz, dw = dx * wx + dy * wy + dz * wz, ww = wx * wx + wy * wy + wz * wz;
      s = -1e9;
      let h = 0;
      const A = uu * dd - ud * ud, B = uu * dw - ud * uw, C = uu * (ww - r * r) - uw * uw, D = B * B - A * C;
      if (A > 1e-9 && D >= 0) {
        const v = (-B + Math.sqrt(D)) / A, k = (uw + v * ud) / uu;
        if (k >= 0 && k <= 1) { s = v; h = k; }
      }
      for (let end = 0; end < 2; end++) {
        const ex = end ? ox - b[0] : wx, ey = end ? oy - b[1] : wy, ez = end ? oz - b[2] : wz;
        const be = dx * ex + dy * ey + dz * ez, De = be * be - dd * (ex * ex + ey * ey + ez * ez - r * r);
        if (De >= 0) { const v = (-be + Math.sqrt(De)) / dd; if (v > s) { s = v; h = end; } }
      }
      if (s <= -1e8) return false;
      nx = (ox + s * dx - a[0] - ux * h) / r; ny = (oy + s * dy - a[1] - uy * h) / r; nz = (oz + s * dz - a[2] - uz * h) / r;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前から描くと奥の計算を省ける
    for (const p of prims) {
      const m = p.M;
      for (let y = p.y0; y <= p.y1; y++) {
        const b = (y + 0.5 - OY) / K;
        for (let x = p.x0; x <= p.x1; x++) {
          const i = y * N + x;
          if (dep[i] >= p.far) continue;
          const a = (x + 0.5 - OX) / K, X0 = b + a * 0.5, Y0 = b - a * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, inside); if (!r) continue; }
          let u = nx, v = ny, w = nz;
          if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (u * LX + v * LY + w * LZ) / LL;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周の輪郭線
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1) | 0;
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - 0.5), y = Math.round(a[1] + (b[1] - a[1]) * k / n - 0.5);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const s = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        const sx = Math.round(s[0] - w / 2) + o[5], sy = Math.round(s[1] - h / 2) + o[6];
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx + k, y = sy + j;
          if (ch !== "." && (!col[y * N + x] || dep[y * N + x] <= s[2] + o[4])) put(x, y, hx(o[3][ch]));
        }
      } else if (o[0] === 2) {
        const x = Math.round(o[1][0]) + o[4], y = Math.round(o[1][1]) + o[5], r = o[2];
        put(x, y, r ? WHITE : o[3]);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
      }
    }
    const wisps = over.filter(o => o[0] === 3);
    for (const o of wisps) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!buf[(o[2] + j) * N + o[1] + i]) put(o[1] + i, o[2] + j, MISTL);
    }
    for (const o of wisps) put(o[1], o[2], MIST);
  }

  const orange = ramp("#ee8426"), rubber = ramp("#4a3c52"), steel = ramp("#8c86a4");
  const land = flat("#9ed05c"), hill = flat("#6cac48"), contour = flat("#3f7a3c"), river = flat("#5cb8e8"), bezel = ramp("#362a40", 0.4);
  const navy = flat("#1d57c8"), pale = flat("#d9f2ff"), ring = flat("#3a9cf4");
  function scene(t) {
    cyl(-9, -1, 46, 56, 3.4, 3, rubber, (x, y, z) => mod(z, 3) < 1 ? steel : rubber);
    ell(-9, -1, 56, 3.6, 3.6, 3, rubber);
    box(0, 0, 24, 16, 7, 24, orange, (x, y, z, a, b) => {
      if (a > 0.9 && z > 8 && z < 36 && Math.abs(y) < 4.5) return mod(z, 5) < 2.2 ? bezel : rubber;
      return orange;
    }, 4);
    for (const [x, z] of [[-14.5, 3], [14.5, 3], [-14.5, 45], [14.5, 45]]) ball([x, 4.5, z], 3.4, rubber);
    const beat = mod(t, 24) / 24;
    edge(() => box(0, 7, 29.5, 12.5, 1.4, 14.5, bezel, (x, y, z, a, b) => {
      if (b < 0.9 || Math.abs(x) > 10.8 || Math.abs(z - 29.5) > 12.8) return bezel;
      const u = x, v = z - 29;
      const d = Math.abs(u) * 1.15 + v * 0.1;
      if (v < 5.6 && v > -5 && d < (5.6 - v) * 0.55 && !(v < -1.6 && Math.abs(u) < (-1.6 - v) * 1.1)) return navy;
      if (v < 7.2 && v > -6.4 && d < (7.6 - v) * 0.58) return pale;
      const r = Math.hypot(u, v * 1.1);
      if (beat < 0.75 && Math.abs(r - 3 - beat * 12) < 1.1) return ring;
      if (Math.abs(u + Math.sin(v * 0.28) * 3 - 6) < 1.2) return river;
      const h = Math.hypot(u + 7, v - 8) + Math.sin(u * 0.5) * 1.4;
      const g = Math.hypot(u - 4, v + 11) + Math.sin(v * 0.4) * 1.6;
      if ((h < 15 && mod(h, 4.6) < 1) || (g < 12 && mod(g, 4.6) < 1)) return contour;
      return h < 7 || g < 6 ? hill : land;
    }));
    edge(() => {
      ell(0, 7.4, 8.5, 5.2, 2, 5.2, steel, (x, y, z) => (Math.abs(x) < 1 || Math.abs(z - 8.5) < 1) && Math.hypot(x, z - 8.5) < 4 ? orange : steel);
      ball([-9.5, 7, 9], 2.6, rubber);
      ball([9.5, 7, 9], 2.6, rubber);
    });
    seg([-11, 8.8, 42], [-6, 8.8, 42], "#ffffff");
    if (mod(t, 24) < 12) spark([-9, -1, 60], 1, "#66ff8a"); else spark([-9, -1, 60], 0, "#2f9a50");
    twinkle(t, 10, [13, 7, 43], "#ffe45c", 3);
  }

  const cache = [];
  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handheld_gps_navigator_iso;
},
function(){
const stomata_leaf_pores_iso = (() => {
  // 葉の裏で開閉する顕微鏡下の気孔細胞　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.723, OX = 40, OY = 44.702;
  // 2:1アイソメ立体。画面の各点から視線(1,1,1)をたどり、一番手前の面の向きで明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const LEN = N * N;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const b = rgb(h), d = [48, 16, 56], l = [255, 248, 222];
    return [mix(b, d, dk), mix(b, d, dk * 0.5), b, mix(b, l, 0.24), mix(b, l, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f8f8ff"), MISTL = hx("#9c92b8");

  let prims = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = false;

  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // fn内の立体を pivot 中心に回し、move だけ平行移動する
  function xf(m, pivot, move, fn) {
    const sm = M, st = T, p = pivot, v = move || [0, 0, 0];
    let t = [p[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]) + v[0], p[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]) + v[1], p[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2]) + v[2]];
    if (sm) {
      t = [sm[0] * t[0] + sm[1] * t[1] + sm[2] * t[2] + st[0], sm[3] * t[0] + sm[4] * t[1] + sm[5] * t[2] + st[1], sm[6] * t[0] + sm[7] * t[1] + sm[8] * t[2] + st[2]];
      m = mul(sm, m);
    }
    M = m; T = t;
    fn();
    M = sm; T = st;
  }
  function world(p) {
    if (!M) return p;
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function push(o, pts, pad) { // pts を画面に投影して描画範囲を決める
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, far = -1e9;
    for (const p of pts) {
      const s = proj(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
      if (s[2] > far) far = s[2];
    }
    const r = pad || 0;
    o.x0 = Math.max(1, Math.floor(a - r * K * 1.42 - 1)); o.x1 = Math.min(N - 2, Math.ceil(c + r * K * 1.42 + 1));
    o.y0 = Math.max(1, Math.floor(b - r * K * 1.25 - 1)); o.y1 = Math.min(N - 2, Math.ceil(d + r * K * 1.25 + 1));
    o.far = far + r * 1.75; o.M = M; o.t = T; o.id = gid || ++nid; o.s = strong;
    prims.push(o);
  }
  function corners(x0, y0, z0, x1, y1, z1) {
    return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  }
  // 凸多面体：頂点と面（頂点番号の並び）から平面を作る
  function hull(v, faces, mat, pat) {
    const c = [0, 0, 0];
    for (const p of v) for (let i = 0; i < 3; i++) c[i] += p[i] / v.length;
    const pl = [];
    for (const f of faces) {
      let n = [0, 0, 0];
      for (let i = 0; i < f.length; i++) { // Newell法
        const p = v[f[i]], q = v[f[(i + 1) % f.length]];
        n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      const p = v[f[0]];
      let d = n[0] * p[0] + n[1] * p[1] + n[2] * p[2];
      if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    push({ k: 0, pl, mat, pat }, v);
  }
  // 同じ頂点数の2つの輪をつなぐ
  function loft(a, b, mat, pat) {
    const n = a.length, v = a.concat(b), f = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
    for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
    hull(v, f, mat, pat);
  }
  // 凸多角形の押し出し。ax: 'z'はxy面、'y'はxz面、'x'はyz面
  function prism(ax, u0, u1, pts, mat, pat) {
    const to = u => p => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
    loft(pts.map(to(u0)), pts.map(to(u1)), mat, pat);
  }
  function ringPts(cx, cy, a, b, n = 20, ph = 0) {
    const p = [];
    for (let i = 0; i < n; i++) { const q = i / n * TAU + ph; p.push([cx + Math.cos(q) * a, cy + Math.sin(q) * b]); }
    return p;
  }
  // 角を落とした箱（中心と半幅、c は面取り）
  function box(cx, cy, cz, a, b, c, mat, pat, ch = 0) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz];
    if (ch > 0) {
      const h = Math.SQRT1_2;
      for (const [i, j, p, q] of [[0, 1, a, b], [0, 2, a, c], [1, 2, b, c]]) {
        for (const s of [-1, 1]) for (const t of [-1, 1]) {
          const n = [0, 0, 0], o = [cx, cy, cz];
          n[i] = s * h; n[j] = t * h;
          pl.push(n[0], n[1], n[2], n[0] * o[0] + n[1] * o[1] + n[2] * o[2] + (p + q - ch) * h);
        }
      }
    }
    push({ k: 0, pl, mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  // 器：厚み w の壁と、高さ zf の中身
  function bowl(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 3, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  function ell(cx, cy, cz, a, b, c, mat, pat) {
    push({ k: 2, c: [cx, cy, cz], e: [a, b, c], mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function dome(a, c, mat, pat) { // 半球の内側（奥の壁と天井）
    push({ k: 2, in: true, c: [0, 0, 0], e: [a, a, c], mat, pat }, corners(-a, -a, 0, a, a, c));
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  function cap(a, b, r, mat, pat) { push({ k: 4, a, b, rad: r, mat, pat }, [a, b], r); }
  // 点列をつなぐ太い線（縄・手足・取っ手）
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * (i + 0.5) / n, mat, pat);
    });
  }
  function curve(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * a[k] + 2 * u * v * b[k] + u * u * c[k]));
    }
    return p;
  }

  // 立体の上に重ねる小物（位置は立体座標で指定）
  function seg(a, b, color, tol = 3) { over.push([0, proj(a), proj(b), hx(color), tol]); }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { over.push([1, proj(p), rows, pal, tol, dx, dy]); }
  function spark(p, r, color = "#ffe45c", dx = 0, dy = 0) { if (r >= 0) over.push([2, proj(p), Math.round(r), hx(color), dx, dy]); }
  function twinkle(t, at, p, color, size = 3) {
    const k = ((t - at) % 48 + 48) % 48;
    if (k < 9) spark(p, Math.round(size * Math.sin((k + 0.5) / 9 * Math.PI)), color);
  }
  function mist(p, dx, dy) { const s = proj(p); over.push([3, Math.round(s[0]) + dx, Math.round(s[1]) + dy]); }
  // ゆらぎながら昇る湯気
  function steam(p, h, t, seed, rate = 2) {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(t / rate) + seed * 5) % 12 + 12) % 12 >= 8) continue;
      const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 2);
      mist(p, x, -k);
      if (k < h - 4) mist(p, x + 1, -k);
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function hash(i) { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, nx = 0, ny = 0, nz = 0, hlx = 0, hly = 0, hlz = 0, inside = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    inside = false;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inside = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + (p.in ? -1 : 1) * Math.sqrt(D)) / A; // in：殻の内側の面
      const a = (x + s * ex) / e[0], b = (y + s * ey) / e[1], d = (z + s * ez) / e[2], l = Math.hypot(a, b, d) || 1;
      nx = a / l; ny = b / l; nz = d / l;
      if (p.in) { nx = -nx; ny = -ny; nz = -nz; inside = true; }
    } else { // 両端の丸い円柱
      const a = p.a, b = p.b, r = p.rad;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const uu = ux * ux + uy * uy + uz * uz, ud = ux * dx + uy * dy + uz * dz, uw = ux * wx + uy * wy + uz * wz;
      const dd = dx * dx + dy * dy + dz * dz, dw = dx * wx + dy * wy + dz * wz, ww = wx * wx + wy * wy + wz * wz;
      s = -1e9;
      let h = 0;
      const A = uu * dd - ud * ud, B = uu * dw - ud * uw, C = uu * (ww - r * r) - uw * uw, D = B * B - A * C;
      if (A > 1e-9 && D >= 0) {
        const v = (-B + Math.sqrt(D)) / A, k = (uw + v * ud) / uu;
        if (k >= 0 && k <= 1) { s = v; h = k; }
      }
      for (let end = 0; end < 2; end++) {
        const ex = end ? ox - b[0] : wx, ey = end ? oy - b[1] : wy, ez = end ? oz - b[2] : wz;
        const be = dx * ex + dy * ey + dz * ez, De = be * be - dd * (ex * ex + ey * ey + ez * ez - r * r);
        if (De >= 0) { const v = (-be + Math.sqrt(De)) / dd; if (v > s) { s = v; h = end; } }
      }
      if (s <= -1e8) return false;
      nx = (ox + s * dx - a[0] - ux * h) / r; ny = (oy + s * dy - a[1] - uy * h) / r; nz = (oz + s * dz - a[2] - uz * h) / r;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前から描くと奥の計算を省ける
    for (const p of prims) {
      const m = p.M;
      for (let y = p.y0; y <= p.y1; y++) {
        const b = (y + 0.5 - OY) / K;
        for (let x = p.x0; x <= p.x1; x++) {
          const i = y * N + x;
          if (dep[i] >= p.far) continue;
          const a = (x + 0.5 - OX) / K, X0 = b + a * 0.5, Y0 = b - a * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, inside); if (!r) continue; }
          let u = nx, v = ny, w = nz;
          if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (u * LX + v * LY + w * LZ) / LL;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周の輪郭線
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1) | 0;
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - 0.5), y = Math.round(a[1] + (b[1] - a[1]) * k / n - 0.5);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const s = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        const sx = Math.round(s[0] - w / 2) + o[5], sy = Math.round(s[1] - h / 2) + o[6];
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx + k, y = sy + j;
          if (ch !== "." && (!col[y * N + x] || dep[y * N + x] <= s[2] + o[4])) put(x, y, hx(o[3][ch]));
        }
      } else if (o[0] === 2) {
        const x = Math.round(o[1][0]) + o[4], y = Math.round(o[1][1]) + o[5], r = o[2];
        put(x, y, r ? WHITE : o[3]);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
      }
    }
    const wisps = over.filter(o => o[0] === 3);
    for (const o of wisps) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!buf[(o[2] + j) * N + o[1] + i]) put(o[1] + i, o[2] + j, MISTL);
    }
    for (const o of wisps) put(o[1], o[2], MIST);
  }

  const epi = ramp("#a5d65a", 0.44), epiL = ramp("#c0e678", 0.4), wall = ramp("#5c9636"), guard = ramp("#4fac3c"), chl = ramp("#2a7a34"), pore = flat("#163a2a"), poreE = flat("#2e6036");
  const seeds = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) seeds.push([i * 11 + (hash(i * 9 + j) - 0.5) * 8, j * 11 + (hash(i * 5 + j * 13 + 3) - 0.5) * 8]);
  const cells = new Uint8Array(68 * 68);
  for (let j = 0; j < 68; j++) for (let i = 0; i < 68; i++) {
    const x = i - 34, y = j - 34;
    let a1 = 1e9, a2 = 1e9, id = 0;
    for (let k = 0; k < seeds.length; k++) {
      const d = Math.hypot(x - seeds[k][0], y - seeds[k][1]);
      if (d < a1) { a2 = a1; a1 = d; id = k; } else if (d < a2) a2 = d;
    }
    cells[j * 68 + i] = a2 - a1 < 1.3 || x * x + y * y > 940 ? 0 : hash(id) > 0.5 ? 1 : 2;
  }
  function scene(t) {
    const open = 0.5 - 0.5 * Math.cos(t / 48 * TAU + 2);
    const gap = 0.6 + open * 7;
    cyl(0, 0, 0, 9, 33, 33, epi, (x, y, z, a, b, c) => {
      if (c < 0.9) return z > 7 ? epiL : mod(Math.atan2(y, x) * 33 + Math.floor(z / 4) * 5, 10) < 1.3 || Math.abs(z - 4) < 0.6 ? wall : epi;
      if (Math.abs(y) < 19 && Math.abs(x) < gap * Math.cos(y / 19 * Math.PI / 2) + 1) return Math.abs(x) < gap * 0.55 ? pore : poreE;
      const k = cells[Math.round(y + 34) * 68 + Math.round(x + 34)];
      return k === 0 ? wall : k === 1 ? epiL : epi;
    });
    for (const s of [-1, 1]) {
      const pts = [], mids = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10, q = Math.sin(u * Math.PI);
        pts.push([s * (2.6 + (gap + 3.2) * q), -20 + u * 40, 11 + q * 2]);
      }
      grp(() => {
        for (let i = 0; i < 10; i++) {
          const q = Math.sin((i + 0.5) / 10 * Math.PI);
          cap(pts[i], pts[i + 1], 3 + q * 3.6, guard, (x, y, z) => mod(x * 0.9 + y * 0.35, 6) < 1.8 && mod(y - x * 0.4, 5) < 2 && z > 11 ? chl : guard);
        }
      }, true);
      seg([s * (gap + 8), -7, 20.5], [s * (gap + 9), 0, 21], "#c8f08a");
    }
    if (open > 0.3) {
      const u = mod(t, 12) / 12;
      spark([0, -2 - u * 5, 14 + u * 22], u < 0.7 ? 1 : 0, "#9adcf4");
      spark([2, 6, 12 + mod(u + 0.5, 1) * 20], 0, "#c8eefa");
    }
    twinkle(t, 20, [-20, 8, 16], "#fff6a0", 3);
  }

  const cache = [];
  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stomata_leaf_pores_iso;
},
function(){
const animal_mandarinfish_glow_iso = (() => {
  // 橙と蒼の渦巻き模様が鮮やかなニシキテグリ魚　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.919, OX = 41.838, OY = 64.811;
  // 2:1アイソメ立体。画面の各点から視線(1,1,1)をたどり、一番手前の面の向きで明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const LEN = N * N;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52) {
    const b = rgb(h), d = [48, 16, 56], l = [255, 248, 222];
    return [mix(b, d, dk), mix(b, d, dk * 0.5), b, mix(b, l, 0.24), mix(b, l, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f8f8ff"), MISTL = hx("#9c92b8");

  let prims = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = false;

  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // fn内の立体を pivot 中心に回し、move だけ平行移動する
  function xf(m, pivot, move, fn) {
    const sm = M, st = T, p = pivot, v = move || [0, 0, 0];
    let t = [p[0] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]) + v[0], p[1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]) + v[1], p[2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2]) + v[2]];
    if (sm) {
      t = [sm[0] * t[0] + sm[1] * t[1] + sm[2] * t[2] + st[0], sm[3] * t[0] + sm[4] * t[1] + sm[5] * t[2] + st[1], sm[6] * t[0] + sm[7] * t[1] + sm[8] * t[2] + st[2]];
      m = mul(sm, m);
    }
    M = m; T = t;
    fn();
    M = sm; T = st;
  }
  function world(p) {
    if (!M) return p;
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function push(o, pts, pad) { // pts を画面に投影して描画範囲を決める
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, far = -1e9;
    for (const p of pts) {
      const s = proj(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
      if (s[2] > far) far = s[2];
    }
    const r = pad || 0;
    o.x0 = Math.max(1, Math.floor(a - r * K * 1.42 - 1)); o.x1 = Math.min(N - 2, Math.ceil(c + r * K * 1.42 + 1));
    o.y0 = Math.max(1, Math.floor(b - r * K * 1.25 - 1)); o.y1 = Math.min(N - 2, Math.ceil(d + r * K * 1.25 + 1));
    o.far = far + r * 1.75; o.M = M; o.t = T; o.id = gid || ++nid; o.s = strong;
    prims.push(o);
  }
  function corners(x0, y0, z0, x1, y1, z1) {
    return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  }
  // 凸多面体：頂点と面（頂点番号の並び）から平面を作る
  function hull(v, faces, mat, pat) {
    const c = [0, 0, 0];
    for (const p of v) for (let i = 0; i < 3; i++) c[i] += p[i] / v.length;
    const pl = [];
    for (const f of faces) {
      let n = [0, 0, 0];
      for (let i = 0; i < f.length; i++) { // Newell法
        const p = v[f[i]], q = v[f[(i + 1) % f.length]];
        n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      const p = v[f[0]];
      let d = n[0] * p[0] + n[1] * p[1] + n[2] * p[2];
      if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    push({ k: 0, pl, mat, pat }, v);
  }
  // 同じ頂点数の2つの輪をつなぐ
  function loft(a, b, mat, pat) {
    const n = a.length, v = a.concat(b), f = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
    for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
    hull(v, f, mat, pat);
  }
  // 凸多角形の押し出し。ax: 'z'はxy面、'y'はxz面、'x'はyz面
  function prism(ax, u0, u1, pts, mat, pat) {
    const to = u => p => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
    loft(pts.map(to(u0)), pts.map(to(u1)), mat, pat);
  }
  function ringPts(cx, cy, a, b, n = 20, ph = 0) {
    const p = [];
    for (let i = 0; i < n; i++) { const q = i / n * TAU + ph; p.push([cx + Math.cos(q) * a, cy + Math.sin(q) * b]); }
    return p;
  }
  // 角を落とした箱（中心と半幅、c は面取り）
  function box(cx, cy, cz, a, b, c, mat, pat, ch = 0) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz];
    if (ch > 0) {
      const h = Math.SQRT1_2;
      for (const [i, j, p, q] of [[0, 1, a, b], [0, 2, a, c], [1, 2, b, c]]) {
        for (const s of [-1, 1]) for (const t of [-1, 1]) {
          const n = [0, 0, 0], o = [cx, cy, cz];
          n[i] = s * h; n[j] = t * h;
          pl.push(n[0], n[1], n[2], n[0] * o[0] + n[1] * o[1] + n[2] * o[2] + (p + q - ch) * h);
        }
      }
    }
    push({ k: 0, pl, mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  // 器：厚み w の壁と、高さ zf の中身
  function bowl(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    const r = Math.max(r0, r1);
    push({ k: 3, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat }, corners(cx - r, cy - r, z0, cx + r, cy + r, z1));
  }
  function ell(cx, cy, cz, a, b, c, mat, pat) {
    push({ k: 2, c: [cx, cy, cz], e: [a, b, c], mat, pat }, corners(cx - a, cy - b, cz - c, cx + a, cy + b, cz + c));
  }
  function dome(a, c, mat, pat) { // 半球の内側（奥の壁と天井）
    push({ k: 2, in: true, c: [0, 0, 0], e: [a, a, c], mat, pat }, corners(-a, -a, 0, a, a, c));
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  function cap(a, b, r, mat, pat) { push({ k: 4, a, b, rad: r, mat, pat }, [a, b], r); }
  // 点列をつなぐ太い線（縄・手足・取っ手）
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * (i + 0.5) / n, mat, pat);
    });
  }
  function curve(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1, 2].map(k => v * v * a[k] + 2 * u * v * b[k] + u * u * c[k]));
    }
    return p;
  }

  // 立体の上に重ねる小物（位置は立体座標で指定）
  function seg(a, b, color, tol = 3) { over.push([0, proj(a), proj(b), hx(color), tol]); }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { over.push([1, proj(p), rows, pal, tol, dx, dy]); }
  function spark(p, r, color = "#ffe45c", dx = 0, dy = 0) { if (r >= 0) over.push([2, proj(p), Math.round(r), hx(color), dx, dy]); }
  function twinkle(t, at, p, color, size = 3) {
    const k = ((t - at) % 48 + 48) % 48;
    if (k < 9) spark(p, Math.round(size * Math.sin((k + 0.5) / 9 * Math.PI)), color);
  }
  function mist(p, dx, dy) { const s = proj(p); over.push([3, Math.round(s[0]) + dx, Math.round(s[1]) + dy]); }
  // ゆらぎながら昇る湯気
  function steam(p, h, t, seed, rate = 2) {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(t / rate) + seed * 5) % 12 + 12) % 12 >= 8) continue;
      const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 2);
      mist(p, x, -k);
      if (k < h - 4) mist(p, x + 1, -k);
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function hash(i) { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, nx = 0, ny = 0, nz = 0, hlx = 0, hly = 0, hlz = 0, inside = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    inside = false;
    if (m) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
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
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inside = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + (p.in ? -1 : 1) * Math.sqrt(D)) / A; // in：殻の内側の面
      const a = (x + s * ex) / e[0], b = (y + s * ey) / e[1], d = (z + s * ez) / e[2], l = Math.hypot(a, b, d) || 1;
      nx = a / l; ny = b / l; nz = d / l;
      if (p.in) { nx = -nx; ny = -ny; nz = -nz; inside = true; }
    } else { // 両端の丸い円柱
      const a = p.a, b = p.b, r = p.rad;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = ox - a[0], wy = oy - a[1], wz = oz - a[2];
      const uu = ux * ux + uy * uy + uz * uz, ud = ux * dx + uy * dy + uz * dz, uw = ux * wx + uy * wy + uz * wz;
      const dd = dx * dx + dy * dy + dz * dz, dw = dx * wx + dy * wy + dz * wz, ww = wx * wx + wy * wy + wz * wz;
      s = -1e9;
      let h = 0;
      const A = uu * dd - ud * ud, B = uu * dw - ud * uw, C = uu * (ww - r * r) - uw * uw, D = B * B - A * C;
      if (A > 1e-9 && D >= 0) {
        const v = (-B + Math.sqrt(D)) / A, k = (uw + v * ud) / uu;
        if (k >= 0 && k <= 1) { s = v; h = k; }
      }
      for (let end = 0; end < 2; end++) {
        const ex = end ? ox - b[0] : wx, ey = end ? oy - b[1] : wy, ez = end ? oz - b[2] : wz;
        const be = dx * ex + dy * ey + dz * ez, De = be * be - dd * (ex * ex + ey * ey + ez * ez - r * r);
        if (De >= 0) { const v = (-be + Math.sqrt(De)) / dd; if (v > s) { s = v; h = end; } }
      }
      if (s <= -1e8) return false;
      nx = (ox + s * dx - a[0] - ux * h) / r; ny = (oy + s * dy - a[1] - uy * h) / r; nz = (oz + s * dz - a[2] - uz * h) / r;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前から描くと奥の計算を省ける
    for (const p of prims) {
      const m = p.M;
      for (let y = p.y0; y <= p.y1; y++) {
        const b = (y + 0.5 - OY) / K;
        for (let x = p.x0; x <= p.x1; x++) {
          const i = y * N + x;
          if (dep[i] >= p.far) continue;
          const a = (x + 0.5 - OX) / K, X0 = b + a * 0.5, Y0 = b - a * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, inside); if (!r) continue; }
          let u = nx, v = ny, w = nz;
          if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (u * LX + v * LY + w * LZ) / LL;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周の輪郭線
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1) | 0;
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - 0.5), y = Math.round(a[1] + (b[1] - a[1]) * k / n - 0.5);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const s = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        const sx = Math.round(s[0] - w / 2) + o[5], sy = Math.round(s[1] - h / 2) + o[6];
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = sx + k, y = sy + j;
          if (ch !== "." && (!col[y * N + x] || dep[y * N + x] <= s[2] + o[4])) put(x, y, hx(o[3][ch]));
        }
      } else if (o[0] === 2) {
        const x = Math.round(o[1][0]) + o[4], y = Math.round(o[1][1]) + o[5], r = o[2];
        put(x, y, r ? WHITE : o[3]);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
        }
      }
    }
    const wisps = over.filter(o => o[0] === 3);
    for (const o of wisps) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!buf[(o[2] + j) * N + o[1] + i]) put(o[1] + i, o[2] + j, MISTL);
    }
    for (const o of wisps) put(o[1], o[2], MIST);
  }

  const coral = ramp("#f4781e", 0.46), cyan = ramp("#17b6e4", 0.5), lime = ramp("#48d488", 0.46), deep = ramp("#2a4cb4"), ruby = ramp("#e2382c"), black = ramp("#2a1830", 0.3), lip = ramp("#f8a648");
  function maze(x, z) {
    const f = Math.sin(x * 0.42 + Math.sin(z * 0.36) * 2.3) + Math.sin(z * 0.5 - x * 0.12 + Math.sin(x * 0.3) * 1.6);
    if (Math.abs(f) < 0.3) return deep;
    if (Math.abs(f) < 0.66) return cyan;
    return f > 1.45 ? lime : coral;
  }
  function fin(pts, y0, y1, ox, oz) {
    for (let i = 1; i + 1 < pts.length; i++) {
      prism("y", y0, y1, [pts[0], pts[i], pts[i + 1]], coral, (x, y, z) => {
        const r = Math.hypot(x - ox, z - oz), q = Math.atan2(z - oz, x - ox);
        if (r > 13.5) return cyan;
        if (r > 11.8) return deep;
        return mod(q * 4.4, 2) < 0.75 ? cyan : r < 5 ? lime : coral;
      });
    }
  }
  function scene(t) {
    const bob = wave(t, 48) * 2.2, flap = wave(t, 12);
    xf(rz(0), [0, 0, 0], [0, 0, bob], () => {
      xf(rz(wave(t, 24) * 0.34), [-17, 0, 24], null, () => grp(() => fin([[-18, 24], [-25, 36], [-32, 34], [-34, 24], [-32, 14], [-25, 12]], -1.2, 1.2, -18, 24)));
      grp(() => {
        for (let i = 0; i < 4; i++) {
          const x = -10 + i * 6.4, h = 46 - Math.abs(i - 2) * 2.6 + wave(t, 24, i) * 1.4;
          prism("y", -1, 1, [[x - 1, 30], [x + 7, 31], [x - 2, h]], i % 2 ? cyan : coral, (px, y, z) => z > h - 5 ? ruby : mod(px + z, 5) < 2 ? cyan : coral);
        }
        prism("y", -1, 1, [[-12, 14], [4, 15], [-9, 4]], coral, (px, y, z) => mod(px - z, 5) < 2 ? cyan : coral);
      });
      xf(rx(-flap * 0.5 - 0.35), [2, -8, 22], null, () => fin([[2, 22], [-10, 24], [-9, 14], [-2, 9], [6, 12]], -9.5, -8, 2, 22));
      ell(-2, 0, 24, 20, 10, 13.5, coral, (x, y, z) => z < 15.5 ? lip : maze(x, z));
      ell(-15, 0, 24, 9, 4.5, 6, coral, (x, y, z) => maze(x, z));
      ell(12, 0, 23, 12, 9, 11.5, coral, (x, y, z) => z < 18 ? lip : maze(x * 1.2 + 3, z * 1.1));
      edge(() => ell(22.5, 0, 19.5, 3.4, 4.4, 2.8, lip, (x, y, z) => Math.abs(z - 19.5) < 0.7 ? ruby : lip));
      for (const s of [1, -1]) {
        edge(() => {
          ball([14, s * 7.4, 30], 5.2, ruby, (x, y, z) => Math.hypot(x - 14, z - 30) > 3.6 ? lip : ruby);
          ball([15.8, s * 10.4, 30.4], 2.7, black);
        });
      }
      spark([16, 13.4, 31.4], 0, "#ffffff");
      edge(() => xf(rz(flap * 0.45), [4, 10, 21], null, () => xf(rx(flap * 0.3 + 0.2), [4, 10, 21], null, () => grp(() =>
        fin([[5, 22], [-6, 29], [-11, 22], [-9, 13], [-2, 9], [5, 14]], 10.5, 12.2, 5, 21)))));
    });
    for (let i = 0; i < 3; i++) {
      const u = mod(t + i * 16, 48) / 48, p = [28, -4 + Math.sin(u * 9 + i) * 2, 24 + u * 24];
      stamp(p, i % 2 ? [".b.", "bwb", ".b."] : [".bb.", "bw.b", "b..b", ".bb."], { b: "#4a9fd8", w: "#ffffff" });
    }
    twinkle(t, 12, [-8, 10, 34], "#7ff4ff", 3);
    twinkle(t, 36, [8, 10, 16], "#fff6a0", 2);
  }

  const cache = [];
  return function(frame = 0) {
    const t = mod(Math.floor(frame), 48);
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_mandarinfish_glow_iso;
}
]);
