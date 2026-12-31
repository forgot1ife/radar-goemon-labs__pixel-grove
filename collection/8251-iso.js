window.pixelBatch("8251-iso",[
function(){
const moroccan_pierced_lantern_iso = (() => {
  // 透かし星穴から光が漏れる真鍮灯籠　12fps・48コマ
  const K = 1.014, OX = 40, OY = 68;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:70
  const brass = R("#c8912f", 0.58), dark = R("#8a5a20", 0.55), trim = R("#f0c050"), glow = F("#ffcf3a"), core = F("#fff6b8"), amber = F("#f08a18");
  const RAY = hx("#ffd84a"), RAY2 = hx("#f59a20");
  const hex = (r, a0) => Array.from({ length: 6 }, (_, i) => [r * Math.cos(a0 + i * TAU / 6), r * Math.sin(a0 + i * TAU / 6)]);
  const A0 = Math.PI / 12; // 3面が見える向き

  function build(t, S) {
    const sw = Math.sin(t * TAU / N);
    S.push(mul(Ry(sw * 0.09), Rx(sw * 0.05)), [0, 0, 56]);
    const wall = (x, y, z, ax, ay, az) => {
      if (az > 0.5) return trim;
      const f = Math.round((Math.atan2(ay, ax) - A0 - Math.PI / 6) / (TAU / 6));
      const th = A0 + Math.PI / 6 + f * TAU / 6, u = -x * Math.sin(th) + y * Math.cos(th);
      if (Math.abs(u) > 6.3 || z > 29 || z < 9) return trim;
      const holes = [[0, 19, 4.6, 0], [-3.4, 26, 2.1, 1], [3.4, 26, 2.1, 2], [-3.4, 12, 2.1, 3], [3.4, 12, 2.1, 4]];
      for (const [hu, hz, r, k] of holes) {
        const du = Math.abs(u - hu), dz = Math.abs(z - hz);
        const lit = ((t + k * 9 + f * 17 + 96) % 24);
        if ((du < 0.75 && dz < r) || (dz < 0.75 && du < r) || du + dz < r * 0.66) return du + dz < r * 0.36 || lit < 5 ? core : lit < 16 ? glow : amber;
      }
      return brass;
    };
    S.prism(2, 7, 31, hex(14, A0), wall);
    // 台座
    S.prism(2, 5, 7.5, hex(15.6, A0), trim);
    S.prism(2, 2, 5, hex(12, A0), dark);
    S.prism(2, 0, 2.2, hex(8, A0), brass);
    S.ell(0, 0, -2, 3, 3, 3, trim);
    // 段々の丸屋根
    S.prism(2, 30.5, 33, hex(16, A0), trim);
    S.prism(2, 33, 36, hex(12.5, A0), brass);
    S.ell(0, 0, 36, 9.5, 9.5, 8, (x, y, z) => ((Math.atan2(y, x) * 3.82 + 20) % 2 < 0.45 ? trim : brass));
    S.cyl(0, 0, 43, 46, 3.4, 2.4, trim);
    S.ball([0, 0, 48], 2.6, brass);
    // 吊り輪と鎖
    for (let k = 0; k < 2; k++) {
      const z = 52 + k * 4.6, ax = k % 2 ? 0 : 1, pts = [];
      for (let i = 0; i <= 12; i++) { const a = i * TAU / 12, w = Math.cos(a) * 2.2; pts.push([ax ? w : -w * 0.2, ax ? -w : w * 0.2, z + Math.sin(a) * 3]); }
      S.chain(pts, 0.85, 0.85, trim);
    }
    S.pop();
    // 穴から放射する光
    const dirs = [[-23, -5, 0], [-25, 9, 9], [-21, 21, 3], [23, -6, 14], [25, 8, 20], [21, 22, 7]];
    for (const [dx, dy, ph] of dirs) {
      const u = ((t + ph * 2) % 24) / 24, l = Math.hypot(dx, dy - 4);
      for (let k = 0; k < 3; k++) {
        const d = 0.88 + u * 0.22 + k * 1.3 / l;
        S.fx([0, 0, 19], k === 2 ? RAY : RAY2, Math.round(dx * d * K), Math.round(((dy - 4) * d + 1) * K));
      }
    }
    S.tw(t, 4, [14, 14, 24], RAY);
    S.tw(t, 28, [-6, 16, 14], RAY);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moroccan_pierced_lantern_iso;
},
function(){
const raw_pearl_button_blanks_iso = (() => {
  // 丸くくり抜かれた真珠貝のボタン原板　12fps・48コマ
  const K = 0.986, OX = 40, OY = 53;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:70
  const pearl = [R("#f3ecf4", 0.3), R("#f6d3e4", 0.34), R("#cfe4f8", 0.34), R("#cdf0de", 0.34), R("#f8ecc8", 0.34), R("#dccff6", 0.34)];
  const rim = R("#9a7462", 0.5), lip = R("#c9a58c", 0.45), hole = R("#6a4a62", 0.45), edge = R("#d9c6d0", 0.4);
  const BY = hx("#8a6a8a");
  const holes = [[-11, 0, 5.6], [2, -10, 5.2], [9, 4, 5.8]];
  const band = (v, t) => pearl[(((Math.floor(v / 4.6 - t * 6 / N)) % 6) + 6) % 6];

  function build(t, S) {
    // 奥を持ち上げた丸い貝殻。蝶番は奥、縁は波打つ
    S.push(mul(Rz(-Math.PI / 4), Rx(-0.5)), [0, 0, 0], [-6, -6, 13]);
    const shell = [];
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40, r = 23 + (i % 4 === 0 ? 1.8 : i % 4 === 2 ? -0.8 : 0.4);
      shell.push([Math.cos(a) * r * 1.08, Math.sin(a) * r * 0.9]);
    }
    const top = (x, y, z, ax, ay, az) => {
      if (az < 0.5) return rim;
      for (const [hxp, hy, r] of holes) {
        const d = Math.hypot(x - hxp, y - hy);
        if (d < r) return (x - hxp) + (y - hy) < -r * 0.3 ? rim : hole;
        if (d < r + 1.3) return edge;
      }
      const d = Math.hypot(x / 1.08, y / 0.9), a = Math.atan2(y + 22, x);
      if (d > 21.6) return rim;
      if (d > 19.6) return lip;
      if (((a * 9 + 40) % 2) < 0.28 && y > -14) return edge;
      return band(Math.hypot(x, y + 22) * 0.75 + a * 5, t);
    };
    S.prism(2, -2, 2, shell, top);
    S.prism(2, -2, 2, [[-10, -19], [-6, -25], [6, -25], [10, -19]], lip);
    S.ell(0, -21, 2, 5, 4, 3.4, rim);
    S.pop();
    // くり抜いた丸いボタン原板
    const disc = (x, y, z, r, k) => S.top(() => S.cyl(x, y, z, z + 3.4, r, r, (px_, py_, pz, ax, ay, az) => {
      if (az < 0.5) return edge;
      const d = Math.hypot(px_ - x, py_ - y);
      if (d > r - 1.2) return pearl[0];
      return band(px_ + py_ + k * 7, t);
    }));
    disc(26, 3, 0, 6.2, 0);
    disc(26.5, 2, 3.5, 6.2, 2);
    disc(17, 17, 0, 6.2, 3);
    disc(4, 25, 0, 5.6, 5);
    S.tw(t, 2, [26, 2, 8]);
    S.tw(t, 18, [-8, -6, 20]);
    S.tw(t, 33, [17, 17, 5]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_pearl_button_blanks_iso;
},
function(){
const tibetan_singing_bowl_iso = (() => {
  // 木棒で縁を撫でて響かせる黄金チベット鉢　12fps・48コマ
  const K = 0.787, OX = 40, OY = 60;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:70
  const gold = R("#d09a2c", 0.62), lite = R("#f2c64e", 0.5), inside = R("#a86e1c", 0.55), red = R("#c92f38", 0.55), red2 = R("#8e1f3a", 0.45);
  const wood = R("#8a4f2a", 0.55), woodL = R("#c48a50", 0.45), thread = R("#f0c24a");
  const HA = hx("#ffe58a"), HB = hx("#f0ab30");

  function build(t, S) {
    const a = t * TAU / N;
    // 座布団
    S.cyl(0, 0, 0, 3, 19, 21, red2);
    S.ell(0, 0, 4, 21, 21, 3.5, (x, y, z) => ((Math.atan2(y, x) * 4.4 + 30) % 2 < 0.3 ? thread : red));
    // 鉢
    const hammered = (x, y, z, ax, ay, az) => {
      if (az > 0.6) return Math.hypot(x, y) > 18.6 ? lite : inside;
      if (Math.hypot(x, y) < 19.5 && ax * x + ay * y < 0) return z > 19 ? gold : inside;
      if (z > 20.4) return lite;
      if (z > 18 && z < 19.3) return inside;
      const g = Math.atan2(y, x) * 20, row = Math.floor(z / 3.6), u = ((g + row * 2.4) % 4.8 + 4.8) % 4.8;
      const v = z % 3.6;
      return u < 1.7 && v < 1.7 ? lite : u > 2.6 && v > 2 ? inside : gold;
    };
    S.cyl(0, 0, 5, 9, 14.5, 19.5, gold);
    S.cyl(0, 0, 9, 22, 19.5, 21.5, hammered, 2.4, 12);
    // 倍音の輪
    for (let n = 0; n < 3; n++) {
      const u = ((t + n * 16) % N) / N, r = 9 + u * 13, z = 23 + u * 22;
      for (let i = 0; i < 40; i++) {
        const b = i * TAU / 40;
        if (u > 0.55 && i % 2) continue;
        if (u > 0.82 && i % 4) continue;
        S.dot([Math.cos(b) * r, Math.sin(b) * r, z], u < 0.4 ? HB : HA, 4);
      }
    }
    // 縁をなでて回る撥
    const ca = Math.cos(a), sa = Math.sin(a), c = [ca * 23.5, sa * 23.5, 21];
    const lo = [ca * 22.6, sa * 22.6, 15], hi = [ca * 28, sa * 28, 41];
    S.top(() => {
      S.chain([lo, hi], 2.4, 2.4, woodL);
      S.chain([lo, c, [ca * 24.6, sa * 24.6, 26]], 3.5, 3.5, (k) => (k > 0.42 && k < 0.56 ? thread : red));
      S.ball(hi, 2.9, wood);
    });
    S.tw(t, 6, [-4, 20, 14]);
    S.tw(t, 30, [19, 5, 18]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tibetan_singing_bowl_iso;
},
function(){
const double_oil_vinegar_cruet_iso = (() => {
  // 酢と油を一つに収める二重ガラス瓶　12fps・48コマ
  const K = 0.921, OX = 40, OY = 61;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:70
  const glass = R("#bfe0ee", 0.3), glassD = R("#86b2cc", 0.4), oil = R("#e8b51c", 0.45), oilT = R("#ffd94a", 0.3), oilD = R("#b98308", 0.4);
  const vin = R("#43162a", 0.5), vinT = R("#7c3040", 0.35), cork = R("#c8925a", 0.45), corkD = R("#95663c", 0.45), wood = R("#8a5230", 0.55), rimG = R("#e8f6fc", 0.2);
  const HI = hx("#ffffff"), HI2 = hx("#dff4ff");

  function build(t, S) {
    const a = t * TAU / N, sl = Math.sin(a) * 0.11;
    S.cyl(0, 0, 0, 3.5, 20, 21, wood);
    S.cyl(0, 0, 3.5, 6, 11, 12, glassD);
    // 丸い胴。見える面に、透けて見える油と内瓶の酢を描き込む
    const body = (x, y, z) => {
      const u = (x - y) * 0.707, h = z - 23, lv = 3 + sl * u + Math.sin(u * 0.4 + a * 2) * 0.6;
      const vl = -4 - sl * u * 1.4;
      // 内瓶（下ぶくれの螺旋瓶）
      const w = h < 2 ? Math.sqrt(Math.max(0, 1 - ((h + 4) / 9.5) ** 2)) * 9 : h < 14 ? 6.9 - (h - 2) * 0.42 : 0;
      if (Math.abs(u - 1) < w) {
        if (Math.abs(u - 1) > w - 1.1) return rimG;
        const sp = ((h + (u - 1) * 0.55 + t * 0.5) % 6 + 6) % 6;
        if (h < vl) return sp < 1.3 ? vinT : vin;
        if (h < vl + 1.6) return vinT;
        return sp < 1.3 ? rimG : glass;
      }
      if (h < lv) return h < -10 || Math.abs(u) > 14.5 ? oilD : oil;
      if (h < lv + 2.6) return oilT;
      return Math.abs(u) > 13.5 ? glassD : glass;
    };
    S.ell(0, 0, 23, 17, 17, 17.5, body);
    // 二つの注ぎ首とコルク
    for (const s of [-1, 1]) {
      const bob = Math.round(Math.sin(a * 2 + s) * 1.2);
      const p0 = [s * 4, -s * 4, 37], p1 = [s * 8.6, -s * 8.6, 47];
      S.chain([p0, p1], 3.6, 2.9, (k) => (k > 0.86 ? rimG : glass));
      S.push(mul(Rz(-Math.PI / 4), Ry(s * 0.42)), p1, [0, 0, bob]);
      S.top(() => {
        S.cyl(p1[0], p1[1], p1[2] + 1.6, p1[2] + 3, 4.2, 4.2, rimG);
        S.cyl(p1[0], p1[1], p1[2] + 3, p1[2] + 9, 2.9, 3.7, (x, y, z) => (((x * 3 + z * 5) | 0) % 7 === 0 ? corkD : cork));
      });
      S.pop();
    }
    // 艶
    for (let i = 0; i < 9; i++) S.fx([0, 0, 23], i < 6 ? HI : HI2, Math.round((-13 + Math.abs(i - 3) * 0.35) * K), Math.round((i - 5) * K));
    S.fx([0, 0, 23], HI, Math.round(-9 * K), Math.round(-10 * K));
    S.fx([0, 0, 23], HI2, Math.round(12 * K), Math.round(8 * K));
    S.tw(t, 4, [-2, 12, 36]);
    S.tw(t, 27, [15, 7, 18], oilT[3]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return double_oil_vinegar_cruet_iso;
},
function(){
const fx_autumn_leaf_spiral_iso = (() => {
  // 紅葉と銀杏が螺旋に舞う秋風エフェクト　12fps・48コマ
  const K = 0.686, OX = 40, OY = 64;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:70
  const reds = [R("#e0342a", 0.5), R("#f4601c", 0.5), R("#bd1e34", 0.5)], golds = [R("#f6c21e", 0.45), R("#ffdc4a", 0.4)];
  const vein = R("#ffb04a", 0.3), veinG = R("#c98a10", 0.4), stem = R("#7a2c22", 0.4);
  const W1 = hx("#e8f4ff"), W2 = hx("#9fc0e0"), W3 = hx("#7390c0");

  function maple(S, m, s) {
    const col = (x, y) => (Math.abs(x) < 0.55 * s || Math.abs(Math.abs(x) - (y - 0.2 * s) * 1.25) < 0.55 * s && y > 0 ? vein : m);
    const tri = (p) => S.prism(2, -0.7, 0.7, p.map(v => [v[0] * s, v[1] * s]), col);
    S.grp(() => {
      tri([[-3.2, 1], [0, 11], [3.2, 1]]);
      tri([[1, -1], [11, 6], [3, 4]]);
      tri([[-1, -1], [-11, 6], [-3, 4]]);
      tri([[0, -1], [9, -4], [4, 3]]);
      tri([[0, -1], [-9, -4], [-4, 3]]);
      tri([[-4, 0], [0, -3], [4, 0], [3, 4], [-3, 4]]);
      S.chain([[0, -2 * s, 0], [0.6 * s, -7.5 * s, 0]], 0.75, 0.75, stem);
    });
  }
  function ginkgo(S, m, s) {
    const col = (x, y) => {
      const an = Math.atan2(x, y + 5 * s);
      return ((an * 7 + 20) % 2 < 0.4 && Math.hypot(x, y + 5 * s) > 4 * s ? veinG : m);
    };
    const tri = (p) => S.prism(2, -0.7, 0.7, p.map(v => [v[0] * s, v[1] * s]), col);
    S.grp(() => {
      tri([[0, -5], [-9.5, 3], [-7, 7], [-3, 8], [-0.8, 4]]);
      tri([[0, -5], [9.5, 3], [7, 7], [3, 8], [0.8, 4]]);
      S.chain([[0, -4 * s, 0], [1.4 * s, -10 * s, 0]], 0.75, 0.75, veinG);
    });
  }
  function build(t, S) {
    const n = 6;
    // 風の螺旋
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 70; i++) {
        const u = i / 70, an = u * TAU * 1.6 + k * Math.PI - t * TAU / N * 1;
        const r = 9 + u * 14, z = 2 + u * 64;
        const seg = ((i - t * 70 / N * 2) % 35 + 35) % 35;
        if (seg > 20) continue;
        S.dot([Math.cos(an) * r, Math.sin(an) * r, z], seg < 7 ? W3 : seg < 14 ? W2 : W1, 3);
      }
    }
    for (let i = 0; i < n; i++) {
      const u = (i / n + t / N) % 1;
      const an = u * TAU * 2 + 0.7, r = 11 + u * 14, z = u * 66;
      const s = 0.55 + 0.75 * Math.min(1, Math.sin(Math.PI * u) * 1.6);
      const flip = Math.sin(t * TAU / N * 2 + i * 1.9) * 0.7;
      // 葉の面を手前へ向けてから裏返す
      const tilt = mul(Rz(-Math.PI / 4), mul(Rx(-0.75), mul(Rz(Math.sin(an) * 0.7 + Math.PI + (i % 3 - 1) * 0.7), Ry(flip))));
      S.push(tilt, [0, 0, 0], [Math.cos(an) * r, Math.sin(an) * r, z]);
      if (i % 2) ginkgo(S, golds[(i >> 1) % 2], s); else maple(S, reds[(i >> 1) % 3], s);
      S.pop();
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_autumn_leaf_spiral_iso;
},
function(){
const pottery_trimming_loop_iso = (() => {
  // ろくろの器底を削る輪刃のカンナ具　12fps・48コマ
  const K = 0.585, OX = 48, OY = 52;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:70
  const wood = R("#b87336", 0.55), woodD = R("#80461f", 0.5), grain = R("#cf914e", 0.45), brass = R("#d9a93c", 0.55);
  const steel = R("#aebccb", 0.55), steelL = R("#eef4fa", 0.3), clay = R("#b2643a", 0.5), clayL = R("#d68c58", 0.4), clayD = R("#7e422a", 0.45);

  function build(t, S) {
    const a = t * TAU / N, bob = Math.sin(a) * 1.4;
    // 台の上の削りくず
    S.ell(14, 14, 1.2, 4.5, 3, 1.6, clay);
    S.ell(19, 9, 1, 2.4, 2, 1.3, clayD);
    S.ell(8, 21, 1, 2.2, 1.8, 1.2, clayL);
    // 道具本体（画面右上へ斜めに持ち上がる）
    S.push(mul(Rz(-Math.PI / 4), Ry(-0.62)), [0, 0, 0], [0, 0, 27 + bob]);
    const body = (x) => (Math.abs(x) > 12.5 ? brass : ((x * 0.55 + 40) % 4.2 < 0.8 ? woodD : grain));
    S.chain([[-15, 0, 0], [-8, 0, 0], [0, 0, 0], [8, 0, 0], [15, 0, 0]], 3.9, 3.9, (k) => (Math.abs(k - 0.5) > 0.4 ? brass : Math.abs(k - 0.5) < 0.13 ? woodD : wood), 1);
    S.ell(0, 0, 0, 10, 4.3, 4.3, (x, y, z) => ((x * 0.45 + z + 30) % 4.4 < 0.9 ? woodD : (Math.abs(x) < 4 ? grain : wood)));
    // 三角の輪刃（左下）
    S.chain([[-16, 0, 0], [-21, 0, 0]], 2, 1.5, steel);
    S.top(() => S.chain([[-20.5, 0, 0], [-33, 0, 10], [-34, 0, -9], [-20.5, 0, 0]], 1.5, 1.5, steel, 0.7));
    // 丸の輪刃（右上）
    S.chain([[16, 0, 0], [21, 0, 0]], 2, 1.5, steel);
    const ring = [];
    for (let i = 0; i <= 24; i++) { const b = Math.PI + i * TAU / 24; ring.push([28 + Math.cos(b) * 7.5, 0, Math.sin(b) * 7.5]); }
    S.top(() => S.chain(ring, 1.25, 1.25, steel, 0.7));
    S.pop();
    // 三角刃の先でくるりと巻く粘土の削りリボン
    const grow = 0.5 - 0.5 * Math.cos(a);
    const pts = [], n = 44;
    for (let i = 0; i <= n; i++) {
      const k = i / n, th = 2.5 + k * (6.6 + grow * 3), r = 10.5 - k * 8;
      const u = -7 + r * Math.cos(th), h = r * Math.sin(th);
      pts.push([-22 + u * 0.707 + k * 2, 22 - u * 0.707 + k * 2, 4 + h * 0.9 + bob]);
    }
    S.top(() => S.chain(pts, 2.4, 1.6, (k) => (k % 0.16 < 0.05 ? clayL : clay), 0.8));
    // 落ちる粒
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 24) / 24;
      S.ball([-18 + i * 6, 17 - i * 3, 10 * (1 - u * u) + 1], 1.1, i % 2 ? clayL : clay);
    }
    S.tw(t, 8, [-23, 22, 36], steelL[3]);
    S.tw(t, 30, [21, -18, 52]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pottery_trimming_loop_iso;
},
function(){
const manta_cephalic_fins_iso = (() => {
  // 渦巻くマンタの頭びれ一対　12fps・48コマ
  const K = 0.776, OX = 41, OY = 61;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0, near) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      if (bi < 0 || hi <= near) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (s <= near) return false;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) p.near = p.bc[0] + p.bc[1] + p.bc[2] + 1.74 * p.r;
    prims.sort((p, q) => q.near - p.near);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          const i = y * size + x;
          if (dep[i] * 3 >= p.near - 2 * v) continue;
          if (!hit(p, v + u, v - u, dep[i])) continue;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.sqrt(wx * wx + wy * wy + wz * wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    const step = (i, j) => col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          if (step(i, i - 1) || step(i, i + 1) || step(i, i - size) || step(i, i + size)) buf[i] = lin[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:70
  const navy = R("#27406e", 0.55), navyL = R("#3f64a0", 0.45), navyD = R("#1b2a50", 0.45), white = R("#e8eef8", 0.32), shade = R("#b4c2de", 0.35);
  const mouth = R("#4a1f3e", 0.5), EYE = hx("#10101c"), EH = hx("#ffffff"), BUB = hx("#8fd4ee"), BUB2 = hx("#e6fbff");

  function build(t, S) {
    const a = t * TAU / N, open = 0.5 - 0.5 * Math.cos(a); // 0=内巻き 1=解けて広がる
    S.push(Rz(-Math.PI / 4)); // x=画面右、y=手前
    // 胸びれ（左右に薄く広がる）
    for (const s of [-1, 1]) {
      const flap = Math.sin(a) * 2.4;
      S.push(Ry(-s * flap * 0.04), [s * 9, -13, 5]);
      S.prism(2, 3.5, 6, [[s * 8, -3], [s * 34, -18], [s * 31, -21], [s * 17, -20], [s * 6, -23]], (x, y, z, ax, ay, az) => (az > 0.5 ? (Math.abs(x) > 27 ? navyD : navy) : white));
      S.pop();
    }
    // 頭部：上は濃紺、下は白、前に横長の口
    S.ell(0, -12, 6, 14, 11, 7, (x, y, z) => (z < 4.6 ? white : z > 9 && Math.abs(Math.abs(x) - 5) < 2.2 && y > -15 ? navyL : navy));
    S.ell(0, -2.5, 5, 8, 2.6, 3.2, mouth);
    S.ell(0, -2, 2.4, 9, 2.6, 1.5, white);
    for (const s of [-1, 1]) {
      S.ell(s * 13.5, -9, 8, 3.8, 3.8, 3.6, navy);
      S.stamp([s * 15, -6, 9], [".KK.", "KWKK", "KKKK", ".KK."], { K: EYE, W: EH }, 7);
    }
    // 左右の頭びれ：口の両脇から角のように立ち上がり、先がくるりと内へ巻く
    for (const s of [-1, 1]) {
      let x = s * 10, z = 6, th = Math.PI / 2 - 0.62;
      const out = [], inn = [];
      const turn = 7.6 - open * 5.6, n = 34, step = 1.9;
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        const y = -3 + Math.sin(k * Math.PI) * 9 + k * 4;
        const nxp = -Math.sin(th), nz = Math.cos(th); // 内側の向き
        out.push([x, y, z]);
        inn.push([x + s * nxp * 2.4, y + 2, z + nz * 2.4]);
        x += s * Math.cos(th) * step; z += Math.sin(th) * step;
        th += turn * 2.4 * Math.pow(k, 1.4) / n;
      }
      S.top(() => S.grp(() => {
        S.chain(out, 5.2, 1.9, navy, 1);
        S.chain(inn.slice(2, n - 1), 3.8, 1.3, (k) => ((k * 8) % 1 < 0.22 ? shade : white), 1);
      }));
    }
    S.pop();
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const p = [[-20, 22, 0], [21, -18, 0], [-6, 27, 0], [26, -6, 0]][i];
      const q = [p[0] + Math.sin(u * TAU * 2) * 1.2, p[1], 2 + u * 26];
      S.fx(q, BUB, -1, 0); S.fx(q, BUB, 1, 0); S.fx(q, BUB, 0, 1); S.fx(q, BUB2, 0, -1);
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return manta_cephalic_fins_iso;
},
function(){
const volcanic_obsidian_cliff_iso = (() => {
  // 貝殻状に割れた漆黒の黒曜石断崖　12fps・48コマ
  const K = 0.833, OX = 40, OY = 59;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:70
  const obs = R("#252440", 0.55), obsB = R("#34407a", 0.55), obsL = R("#566cb0", 0.4), deep = R("#17162a", 0.4);
  const soil = R("#4a3848", 0.5), ash = R("#6a5a68", 0.45), white = R("#dff2ff", 0.15), cyan = R("#8cc4ee", 0.25);

  // 上端が斜めに割れた多角柱
  function shard(S, pts, z0, z1, sx, sy, mat) {
    const pl = [], n = pts.length;
    let cx = 0, cy = 0;
    for (let i = 0; i < n; i++) { cx += pts[i][0] / n; cy += pts[i][1] / n; }
    let r = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      let a = ey / l, b = -ex / l;
      if (a * (cx - p[0]) + b * (cy - p[1]) > 0) { a = -a; b = -b; }
      pl.push(a, b, 0, a * p[0] + b * p[1]);
      r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cy, (z1 - z0) / 2 + 9));
    }
    const l = Math.hypot(sx, sy, 1);
    pl.push(-sx / l, -sy / l, 1 / l, (z1 - sx * cx - sy * cy) / l, 0, 0, -1, -z0);
    S.solid(pl, [cx, cy, (z0 + z1) / 2], r, mat);
  }
  function build(t, S) {
    const sweep = -40 + t * 110 / N;
    const skin = (ox, oy, oz, base) => (x, y, z, ax, ay, az) => {
      const d = x - y * 0.5 + z * 0.75 - sweep;
      if (d > 0 && d < 2.2) return white;
      if (d >= 2.2 && d < 4.4) return cyan;
      // 貝殻状の割れ波紋
      const rr = Math.hypot(x - ox, y - oy, z - oz), w = rr % 6.4;
      if (az < 0.8) {
        if (w < 0.9) return obsL;
        if (w < 2.3) return obsB;
        return rr % 19.2 < 9 ? deep : base;
      }
      if (w < 1.1) return obsL;
      return base === obs ? obsB : obs;
    };
    S.prism(2, 0, 5, [[-24, -18], [2, -24], [24, -14], [22, 14], [4, 24], [-22, 18]], (x, y, z, ax, ay, az) => (az > 0.5 ? (((x * 13 + y * 7) | 0) % 9 === 0 ? ash : soil) : deep));
    shard(S, [[-20, -16], [-4, -20], [0, -6], [-16, -2]], 4, 44, 0.7, -0.35, skin(8, 0, 40, obs));
    shard(S, [[-4, -19], [13, -15], [11, -2], [-1, -3]], 4, 36, -0.75, 0.55, skin(14, 6, 16, obs));
    shard(S, [[-18, -3], [-2, -6], [2, 12], [-14, 15]], 4, 28, 0.2, 0.85, skin(-8, 22, 34, obs));
    shard(S, [[-1, -4], [14, -5], [17, 9], [3, 13]], 4, 23, 0.9, 0.2, skin(20, 12, 2, obs));
    shard(S, [[12, -12], [20, -9], [21, 2], [13, 1]], 4, 15, -0.3, -0.45, skin(20, 4, 20, obs));
    // 崩れた破片
    shard(S, [[8, 16], [15, 13], [17, 19], [11, 21]], 4, 10, 0.5, -0.4, skin(18, 22, 8, obsB));
    shard(S, [[-8, 17], [-2, 16], [0, 22], [-7, 21]], 4, 8, -0.5, 0.2, skin(-4, 24, 6, obsB));
    S.tw(t, 6, [-4, -6, 45]);
    S.tw(t, 22, [2, 12, 31]);
    S.tw(t, 36, [17, 9, 24]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_obsidian_cliff_iso;
},
function(){
const bg_nordic_frozen_fjord_iso = (() => {
  // 凍った鏡面入り江と赤い木造小屋景　12fps・48コマ
  const K = 0.617, OX = 40, OY = 49;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:71
  const ice = R("#a4d8ee", 0.3), iceL = R("#d6f2fc", 0.2), iceD = R("#6ea8d0", 0.45), water = R("#3f6c9c", 0.5), deep = R("#2a4472", 0.45);
  const snow = R("#eef3fc", 0.3), snowS = R("#c6d4ee", 0.32), rock = R("#687398", 0.5), red = R("#d0342e", 0.55), redD = R("#8e1f28", 0.4);
  const trim = R("#f4ead8", 0.3), winL = F("#ffd45a"), door = R("#5a3428", 0.45), pine = R("#2e6a58", 0.55), trunk = R("#6a4232", 0.4), brick = R("#8a4a40", 0.45);

  function pine_(S, x, y, z, s) {
    S.cyl(x, y, z, z + 3 * s, 1.2 * s, 1.2 * s, trunk);
    for (let k = 0; k < 3; k++) {
      const z0 = z + (2 + k * 4.2) * s, r = (6 - k * 1.3) * s;
      S.cyl(x, y, z0, z0 + 6 * s, r, 0.2, (px_, py_, pz) => (pz > z0 + 3.4 * s ? snow : pine));
    }
  }
  function mount(S, x, y, r, h) {
    const n = 4, pl = [];
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + 0.3, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(1, r / h);
      pl.push(c / l, s / l, r / h / l, (c * x + s * y + r + r / h * 6) / l);
    }
    pl.push(0, 0, -1, -6);
    S.solid(pl, [x, y, 6 + h / 2], Math.hypot(r * 1.5, h / 2), (px_, py_, pz) => (pz > 6 + h * 0.55 + Math.sin(px_ * 1.3 + py_) * 1.6 ? snow : rock));
  }
  function build(t, S) {
    const H = 28;
    // 水と氷の土台
    S.box(0, 0, -1, H, H, 4, (x, y, z) => (z > 1.4 ? iceD : ((z + Math.sin((x - y) * 0.4) * 0.8) < -2 ? deep : water)));
    S.box(0, 0, 3.6, H, H, 0.7, (x, y, z) => {
      const d = ((x + y * 0.2) % 13 + 13) % 13;
      if (Math.abs(x - y - 6 - Math.sin((x + y) * 0.35) * 3) < 0.7 && x + y > 4) return iceD;
      const g = ((x - y - t * 76 / N) % 38 + 38) % 38;
      if (g < 2.4 && x + y > 0) return iceL;
      return d < 1.2 && y > 6 ? iceL : ice;
    });
    // 奥の雪岸と山
    S.prism(2, 3, 6.4, [[-28, -28], [28, -28], [28, -16], [12, -9], [2, 4], [-10, 8], [-16, 20], [-28, 25]], (x, y, z, ax, ay, az) => (az > 0.5 ? (Math.sin(x * 0.5) + Math.sin(y * 0.4) > 1.1 ? snowS : snow) : snowS));
    mount(S, -18, -18, 11, 23);
    mount(S, 3, -22, 9, 16);
    // 赤い小屋
    S.box(-7, -3, 12, 9, 7, 6, (x, y, z, ax, ay, az) => {
      if (ay > 0.5) {
        const u = x + 7;
        if (Math.abs(u + 4) < 2.2 && z < 13.5) return Math.abs(u + 4) > 1.3 || z > 12.6 ? trim : door;
        if (Math.abs(u - 3) < 3 && z > 9.5 && z < 15) return Math.abs(u - 3) > 1.9 || z > 13.9 || z < 10.6 || Math.abs(u - 3) < 0.5 ? trim : winL;
      }
      if (Math.abs(x + 7) > 8.2 && Math.abs(y + 3) > 6.2) return trim;
      return ((x + y + 80) % 3) < 0.8 ? redD : red;
    });
    S.prism(0, -15.6, 1.6, [[-10, 18], [4, 18], [-3, 25]], (x, y, z, ax) => (Math.abs(ax) > 0.5 ? (Math.hypot(y + 3, z - 20.5) < 1.8 ? winL : red) : red));
    S.grp(() => {
      for (const s of [-1, 1]) {
        S.prism(0, -17.4, 3.4, [[-3 + s * 9.4, 17.2], [-3 + s * 9.4, 19.4], [-3, 27.6], [-3, 25.2]], (x, y, z) => (z < 18.6 ? trim : snow));
      }
    });
    S.box(-12, -5, 26, 2, 2, 4, brick);
    S.box(-12, -5, 30.4, 2.5, 2.5, 0.8, snow);
    // 煙
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, r = 1.2 + u * 3 - (u > 0.75 ? (u - 0.75) * 11 : 0);
      S.ball([-12 + u * 14 + Math.sin(u * 11) * 1.8, -5 - u * 6, 34 + u * 20], r, u > 0.55 ? snowS : snow);
    }
    pine_(S, -22, 8, 6, 1.15);
    pine_(S, 13, -19, 6, 1.0);
    pine_(S, -23, 18, 6, 0.75);
    pine_(S, 21, -22, 6, 0.7);
    // 桟橋
    for (let i = 0; i < 4; i++) S.box(-2 + i * 0.2, 9 + i * 3.4, 5.6, 4, 1.4, 0.7, trunk);
    for (const x of [-5.4, 1.8]) S.cyl(x, 20, 3, 8, 1.1, 1.1, trunk);
    // 浮き氷
    S.prism(2, 4, 5.4, [[14, 8], [20, 6], [23, 12], [17, 14]], snow);
    S.prism(2, 4, 5.2, [[8, 19], [12, 18], [13, 23], [9, 23]], snow);
    S.tw(t, 3, [12, 4, 5]);
    S.tw(t, 19, [23, 20, 5]);
    S.tw(t, 34, [2, 24, 5]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_nordic_frozen_fjord_iso;
},
function(){
const tilt_a_whirl_gondola_iso = (() => {
  // 貝殻車が波打つ軌道で回る遊具　12fps・48コマ
  const K = 0.703, OX = 40, OY = 49;
  // 2:1アイソメ投影（画面x=x-y、画面y=(x+y)/2-z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const size = 80, N = 48, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function R(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function F(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function mul(A, B) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; }

  let prims = [], marks = [], stack = [], M = null, T = null, nid = 0, gid = 0, strong = false;
  function world(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function add(k, c, r, mat, o) { o.k = k; o.r = r; o.mat = mat; o.M = M; o.T = T; o.id = gid || ++nid; o.s = strong; o.bc = world(c); prims.push(o); }

  const S = {
    // pivotを中心に回転し、moveだけ平行移動する入れ子の座標系
    push(m, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(m, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push([M, T]);
      if (M) { const u = mv(M, t); T = [u[0] + T[0], u[1] + T[1], u[2] + T[2]]; M = mul(M, m); } else { M = m; T = t; }
    },
    pop() { const s = stack.pop(); M = s[0]; T = s[1]; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    top(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 半平面 [a,b,c,d] : ax+by+cz<=d の集まり（凸多面体）
    solid(planes, c, r, mat) { add(0, c, r, mat, { pl: planes }); },
    box(x, y, z, a, b, h, mat) {
      S.solid([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + h, 0, 0, -1, h - z], [x, y, z], Math.hypot(a, b, h), mat);
    },
    // 凸多角形の角柱。axis 2=上下方向(ptsはxy)、1=y方向(ptsはxz)、0=x方向(ptsはyz)
    prism(axis, u0, u1, pts, mat) {
      const ia = axis === 0 ? 1 : 0, ib = axis === 2 ? 1 : 2, n = pts.length, pl = [];
      let ca = 0, cb = 0, area = 0, r = 0;
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ca += p[0] / n; cb += p[1] / n; area += p[0] * q[1] - q[0] * p[1]; }
      const sg = area < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ea = q[0] - p[0], eb = q[1] - p[1], l = Math.hypot(ea, eb) || 1, v = [0, 0, 0, 0];
        v[ia] = sg * eb / l; v[ib] = -sg * ea / l; v[3] = v[ia] * p[0] + v[ib] * p[1];
        pl.push(v[0], v[1], v[2], v[3]);
        r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
      }
      const e = [0, 0, 0, u1], f = [0, 0, 0, -u0]; e[axis] = 1; f[axis] = -1;
      const c = [0, 0, 0]; c[ia] = ca; c[ib] = cb; c[axis] = (u0 + u1) / 2;
      S.solid(pl.concat(e, f), c, r, mat);
    },
    // 縦の円柱・円すい台。wallを与えると器になり、内側の底はfloorの高さ
    cyl(x, y, z0, z1, r0, r1, mat, wall, floor) {
      add(1, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, { q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0), wall || 0, floor || 0] });
    },
    ell(x, y, z, a, b, c, mat) { add(2, [x, y, z], Math.max(a, b, c), mat, { c: [x, y, z], e: [a, b, c] }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // 点列に沿って太さの変わる丸棒を作る
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    // 表面に沿う線・点・ドット絵（手前の立体には隠れる）
    line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p); s[0] += dx || 0; s[1] += dy || 0; marks.push([1, s, s, c, tol === undefined ? 2.5 : tol]); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p); marks.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    // 画面上の効果（立体より手前に描く）
    fx(p, c, dx, dy) { const s = scr(p); marks.push([2, s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    star(p, r, c, dx, dy) {
      S.fx(p, WHITE, dx, dy);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(p, k === r ? (c || hx("#ffd23c")) : WHITE, (dx || 0) + d[0] * k, (dy || 0) + d[1] * k);
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 9) S.star(p, [0, 1, 2, 3, 3, 2, 2, 1, 0][u], c); },
    // 立ちのぼる湯気・煙
    steam(p, h, t, seed, c1, c2) {
      const a = c1 || hx("#f6f7ff"), b = c2 || hx("#a9a0c4");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(t / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        S.fx(p, a, x, -k);
        if (k < h - 4) S.fx(p, b, x + 1, -k);
      }
    },
    scr
  };

  const LX = -0.16, LY = 0.5, LZ = 0.85;
  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), sm = Math.max(sa, sb);
      if (sm >= zb) {
        if (zb < lo) return false;
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wl = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wl) { s = sf; nz = 0.98; nx = -0.1; ny = 0; }
            else { s = wl; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; nx = -wx / l; ny = -wy / l; nz = 0.12; }
          }
        }
      } else {
        if (sm < lo) return false;
        s = sm;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; marks = []; stack = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); oid.fill(0); hard.fill(0); dep.fill(-1e9);
    for (const p of prims) {
      const b = p.bc, sx = OX + K * (b[0] - b[1]), sy = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const ex = K * p.r * 1.42 + 1, ey = K * p.r * 1.23 + 1;
      const x0 = Math.max(1, Math.floor(sx - ex)), x1 = Math.min(size - 2, Math.ceil(sx + ex));
      const y0 = Math.max(1, Math.floor(sy - ey)), y1 = Math.min(size - 2, Math.ceil(sy + ey));
      for (let y = y0; y <= y1; y++) {
        const v = (y - OY) / K;
        for (let x = x0; x <= x1; x++) {
          const u = (x - OX) / K / 2;
          if (!hit(p, v + u, v - u)) continue;
          const i = y * size + x;
          if (hs <= dep[i]) continue;
          const ramp = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
          if (!ramp) continue;
          let wx = nx, wy = ny, wz = nz;
          const m = p.M;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          col[i] = ramp[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.4 ? 1 : 0];
          lin[i] = ramp[0]; dep[i] = hs; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        }
      }
    }
    // 内側の段差線と外周の輪郭線
    buf.set(col);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          for (const j of [i - 1, i + 1, i - size, i + size]) {
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 3.2)) { buf[i] = lin[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
    }
    return buf.slice();
  }

  // fit:71
  const red = R("#d9342f", 0.55), redL = R("#f26a44", 0.45), redD = R("#8e1f2c", 0.45), cream = R("#ffe6b0", 0.35), seat = R("#5a2636", 0.45);
  const wood = R("#b5763c", 0.55), woodL = R("#d49a58", 0.45), woodD = R("#7a4a28", 0.5), gold = R("#f0b830", 0.5), steel = R("#8c96b0", 0.5);
  const wave = (a) => 3.4 * Math.sin(a * 3);

  function gondola(S, i) {
    const oa = i * TAU / 3 + t_ * TAU / 3 / N, R0 = 21;
    const cx = Math.cos(oa) * R0, cy = Math.sin(oa) * R0, cz = 8 + wave(oa);
    const yaw = t_ * TAU / N + 0.9;
    S.cyl(cx, cy, cz - 3, cz, 5, 5, steel);
    S.push(Rz(yaw), [cx, cy, cz]);
    S.grp(() => {
      S.cyl(cx, cy, cz, cz + 7, 8, 9.6, (x, y, z, ax, ay, az) => (az > 0.6 ? (Math.hypot(x - cx, y - cy) > 7.4 ? cream : seat) : z > cz + 5.2 ? cream : red), 2.2, cz + 2.5);
    });
    // 帆立貝の屋根：放射状の筋と波打つ縁
    const fan = [[cx - 4, cz + 4]];
    for (let j = 0; j <= 12; j++) {
      const th = -1.45 + j * 2.9 / 12, rr = j % 2 ? 17.6 : 15.4;
      fan.push([cx + Math.sin(th) * rr * 0.86, cz + 6 + Math.cos(th) * rr]);
    }
    fan.push([cx + 4, cz + 4]);
    const ribs = (x, y, z) => {
      const th = Math.atan2(x - cx, z - cz - 3), d = Math.hypot(x - cx, z - cz - 6);
      if (d > 14) return cream;
      return ((th * 4.1 + 20) % 2) < 1 ? red : redL;
    };
    S.push(Rx(-0.28), [cx, cy - 8, cz + 5]);
    S.top(() => S.prism(1, cy - 10.5, cy - 7, fan, ribs));
    S.pop();
    S.ball([cx, cy - 13, cz + 22], 2.2, gold);
    S.ball([cx, cy + 8.6, cz + 7.5], 1.6, gold);
    S.pop();
  }
  let t_ = 0;
  function build(t, S) {
    t_ = t;
    S.cyl(0, 0, -5, 0, 34, 34, (x, y, z, ax, ay, az) => {
      if (az > 0.5) return woodD;
      const a = Math.atan2(y, x);
      return z > -1.2 ? gold : ((a * 7.64 + 50) % 2 < 0.35 ? woodD : wood);
    });
    // 波打つ床板
    const n = 24;
    for (let i = 0; i < n; i++) {
      const a0 = i * TAU / n, a1 = (i + 1.04) * TAU / n, am = (a0 + a1) / 2;
      const p = [[Math.cos(a0) * 9, Math.sin(a0) * 9], [Math.cos(a0) * 33, Math.sin(a0) * 33], [Math.cos(a1) * 33, Math.sin(a1) * 33], [Math.cos(a1) * 9, Math.sin(a1) * 9]];
      const top = i % 4 < 2 ? woodL : wood;
      S.grp(() => S.prism(2, -1, 3 + wave(am), p, (x, y, z, ax, ay, az) => (az > 0.5 ? (Math.hypot(x, y) > 30.5 ? cream : top) : redD)));
    }
    S.cyl(0, 0, 0, 10, 9, 7, red);
    S.cyl(0, 0, 10, 12, 8.5, 8.5, cream);
    S.cyl(0, 0, 12, 24, 2, 2, steel);
    S.ball([0, 0, 26], 3.6, gold);
    for (let i = 0; i < 3; i++) gondola(S, i);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.2, on = ((t / 4 | 0) + i) % 3 === 0;
      S.fx([Math.cos(a) * 34, Math.sin(a) * 34, -3], on ? hx("#fff8c0") : hx("#f0a020"));
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tilt_a_whirl_gondola_iso;
}
]);
