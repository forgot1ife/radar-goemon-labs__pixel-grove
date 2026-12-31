window.pixelBatch("8271-iso",[
function(){
const sea_buckthorn_twig_iso = (() => {
  // 鮮やかな橙の実がびっしり付く沙棘枝　12fps・48コマ
  const K = 0.667, OX = 37, OY = 43;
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
  const bark = R("#8a5a3e", 0.55), barkL = R("#a8765a", 0.4), leaf = R("#8cac8c", 0.55), leafS = R("#c0d8c4", 0.4), leafD = R("#5c8468", 0.45);
  const berry = R("#ff9416", 0.45), berry2 = R("#ffb41e", 0.4), berry3 = R("#f26c10", 0.45), SHINE = hx("#fff6c8");

  function build(t, S) {
    const a = t * TAU / N, sw = Math.sin(a);
    S.push(Rz(-Math.PI / 4));
    // 主枝：左下から右上へ。先ほど大きくしなる
    const P = (k) => [-29 + k * 56, Math.sin(k * 3) * 2, -24 + k * 49 + Math.sin(k * 5) * 2 + sw * 2.6 * k * k];
    const main = [];
    for (let i = 0; i <= 10; i++) main.push(P(i / 10));
    S.chain(main, 3, 1.2, (k) => (((k * 17) % 1) < 0.2 ? barkL : bark));
    const sub = (k0, dx, dz) => {
      const p = P(k0), e = [p[0] + dx + sw * 1.4, p[1] - 1, p[2] + dz];
      S.chain([p, [(p[0] + e[0]) / 2 + 1, p[1], (p[2] + e[2]) / 2 + 1], e], 1.7, 1, bark);
      return e;
    };
    const tips = [sub(0.3, 19, -1), sub(0.58, -15, 12), sub(0.72, 14, 2)];
    // 細い銀緑の葉
    const blade = (p, ang, len, depth, k) => {
      const wob = Math.sin(a * 2 + k) * 0.12, an = ang + wob;
      S.push(Ry(-an), p);
      S.ell(p[0] + len / 2 + 1.5, p[1] + depth, p[2], len / 2, 1.3, 2.1, (x, y, z) => (Math.abs(z - p[2]) < 0.55 ? leafD : z > p[2] ? (k % 3 ? leaf : leafS) : leaf));
      S.pop();
    };
    let k = 0;
    for (const u of [0.1, 0.24, 0.42, 0.55, 0.7, 0.86]) {
      blade(P(u), 2.15 + (k % 2) * 0.2, 13, -2, k++);
      blade(P(u), -0.5 - (k % 2) * 0.2, 13, -1, k++);
    }
    for (const e of [P(1), ...tips]) {
      for (const an of [0.1, 0.75, 1.45, 2.2]) blade(e, an, 11.5, -1, k++);
    }
    // ぎっしり連なる橙の実
    const cluster = (c, n, seed, rad) => {
      for (let i = 0; i < n; i++) {
        const u = i / n, th = i * 2.4 + seed;
        const p = [c[0] + Math.cos(th) * rad * (0.5 + 0.5 * Math.sin(u * Math.PI)) + (u - 0.5) * 6, c[1] + 2.6 + Math.sin(th * 1.7) * 2.6, c[2] + Math.sin(th) * rad * 0.8 + (u - 0.5) * 6];
        const m = (i * 7 + seed) % 5 === 0 ? berry3 : i % 3 ? berry : berry2;
        S.top(() => S.ball(p, 3.1, m));
        S.dot([p[0] - 1, p[1] + 2.8, p[2] + 1.6], (t + i * 11 + seed * 17) % 48 < 6 ? hx("#ffffff") : SHINE, 1.8);
      }
    };
    cluster(P(0.2), 9, 1, 4);
    cluster(P(0.36), 11, 3, 5);
    cluster(P(0.52), 12, 5, 5.4);
    cluster(P(0.68), 10, 2, 5);
    cluster(P(0.83), 7, 4, 3.6);
    cluster([tips[0][0] - 5, tips[0][1], tips[0][2]], 6, 6, 3.4);
    cluster([tips[1][0] + 3, tips[1][1], tips[1][2] - 3], 5, 0, 3);
    S.tw(t, 6, [P(0.36)[0] - 3, 8, P(0.36)[2] + 3]);
    S.tw(t, 28, [P(0.68)[0] - 2, 8, P(0.68)[2] + 4]);
    S.pop();
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_buckthorn_twig_iso;
},
function(){
const mon_pine_needle_fae_iso = (() => {
  // 松葉の針と赤い実を背負う森針精霊　12fps・48コマ
  const K = 0.722, OX = 40, OY = 58;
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
  const fur = R("#9a6236", 0.55), belly = R("#e8c08c", 0.4), foot = R("#6e4026", 0.45), leaf = R("#3c9a3e", 0.55), leafL = R("#74c844", 0.45), leafD = R("#22703c", 0.45);
  const berry = R("#e82c34", 0.5), cap = R("#7c5030", 0.45), blush = R("#f0766a", 0.3);
  const K0 = hx("#221526"), W0 = hx("#ffffff");

  function build(t, S) {
    const a = t * TAU / N;
    const sh = t < 16 ? Math.sin(t * TAU / 4) * Math.sin(t / 16 * Math.PI) : 0; // ぶるん
    const spread = t < 12 ? 0 : t < 40 ? Math.sin((t - 12) / 28 * Math.PI) : 0;
    const br = Math.sin(a * 2) * 0.5;
    S.push(Rz(-Math.PI / 4)); // x=画面右、y=手前
    for (const s of [-1, 1]) S.ell(s * 9, 7, 2.4, 5.4, 6, 2.8, foot);
    S.push(Ry(sh * 0.13), [0, 0, 2]);
    // 背の松葉（束ねて放射状に）
    let n = 0;
    const needle = (th, el, len, m) => {
      const s = [Math.sin(th) * Math.cos(el), -0.35 - 0.2 * Math.cos(th), Math.cos(th) * Math.cos(el)];
      const l = Math.hypot(s[0], s[1], s[2]), d = [s[0] / l, s[1] / l, s[2] / l];
      const p = [d[0] * 13, -4 + d[1] * 8, 17 + d[2] * 14];
      const L = len + spread * 5;
      S.chain([p, [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L]], 1.5, 0.65, m, 0.8);
      n++;
    };
    for (let i = -6; i <= 6; i++) {
      const th = i * 0.33 * (1 + spread * 0.12);
      needle(th, 0.15, 14 + (i % 2 ? 0 : 3), i % 2 ? leafD : leaf);
    }
    for (let i = -5; i <= 5; i++) needle(i * 0.34 + 0.16, 0.5, 11 + (i & 1) * 2, i % 3 ? leaf : leafL);
    // 丸い体
    S.top(() => {
      S.ell(0, 0, 17 + br, 17, 14, 15.5, (x, y, z) => ((x / 11) ** 2 + ((z - 12) / 9.5) ** 2 < 1 && y > 4 ? belly : ((x * 0.9 + 40) % 5 < 1 && z % 4 < 1.6 ? foot : fur)));
    });
    for (const s of [-1, 1]) {
      S.top(() => S.ell(s * 15.5, 5, 13 + Math.abs(sh) * 3, 3.6, 3.6, 4.6, fur));
    }
    // 顔
    const blink = t >= 30 && t < 33;
    for (const s of [-1, 1]) {
      S.stamp([s * 6.2, 12.6, 21 + br], blink ? [".....", ".....", "KKKKK", "....."] : [".KKK.", "KWWKK", "KWKKK", "KKKWK", ".KKK."], { K: K0, W: W0 }, 9);
      S.stamp([s * 11, 11, 16.5 + br], ["PPP"], { P: blush[2] }, 9);
    }
    S.stamp([0, 14, 17 + br], (t < 16) ? [".KK.", "KPPK", ".KK."] : ["K..K", ".KK."], { K: K0, P: blush[3] }, 9);
    // 赤い木の実と松ぼっくりの髪飾り
    const bob = Math.abs(sh) * 2;
    const red = [[-9, 3, 31], [-4, 5, 33], [-8, 6, 27.5], [11, 2, 29], [14, 0, 24]];
    for (let i = 0; i < red.length; i++) {
      const p = [red[i][0], red[i][1], red[i][2] + bob * (i % 2 ? 1 : -0.6)];
      S.top(() => S.ball(p, 3.4, berry));
      S.dot([p[0] - 1, p[1] + 3, p[2] + 1.6], W0, 2.5);
    }
    for (const x of [1.5, 5]) S.chain([[x - 2, 3, 30], [x, 4, 34]], 1.3, 2.4, leafL);
    S.pop();
    S.pop();
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      if (u < 0.6) { const p = [(i - 1) * 26 + Math.sin(u * 9) * 2, i === 1 ? -20 : 12, 30 - u * 40]; S.fx(p, leafL[2]); S.fx(p, leaf[2], 1, -1); S.fx(p, leaf[1], -1, 1); }
    }
    S.tw(t, 14, [-20, 6, 36]);
    S.tw(t, 26, [21, 6, 30]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_pine_needle_fae_iso;
},
function(){
const web_regex_pattern_lens_iso = (() => {
  // 記号の並びを青帯で照らす検索式UI　12fps・48コマ
  const K = 0.816, OX = 36, OY = 33;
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
  const rim = R("#c4ccdc", 0.6), rimD = R("#6c7490", 0.5), paper = R("#ffffff", 0.2), paper2 = R("#e4ecfa", 0.25), grip = R("#36406c", 0.5), gripL = R("#5868a4", 0.4), brass = R("#e8b43c", 0.55);
  const sym = R("#8a90a8", 0.45), blue = R("#2a86f4", 0.45), blueL = R("#64b4ff", 0.35), lit = R("#ffffff", 0.1), gold = R("#ffcc2c", 0.4);

  // 3行4列の記号。0=丸 1=星 2=四角 3=三角
  const grid = [[2, 0, 3, 2], [3, 1, 0, 1], [0, 2, 1, 3]];
  const matches = [[1, 1], [1, 3]];
  function shape(kind, u, v) {
    if (kind === 0) { const d = Math.hypot(u, v); return d < 3.1 && d > 1.1; }
    if (kind === 1) { const th = Math.atan2(u, v), k = Math.abs((((th / (TAU / 5)) % 1) + 1) % 1 - 0.5) * 2; return Math.hypot(u, v) < 1.9 + 2.5 * k * k; }
    if (kind === 2) return Math.abs(u) < 2.5 && Math.abs(v) < 2.5 && (Math.abs(u) > 0.8 || Math.abs(v) > 0.8);
    return v > -2.6 && v < 3 - Math.abs(u) * 1.85;
  }
  function build(t, S) {
    const u = t / N;
    const ph = (u + 0.6) % 1; // 帯が通った記号は少しの間光ったまま
    const bandX = -28 + Math.min(1, ph / 0.6) * 62; // 左から右へ
    const center = (r, c) => [(c - 1.5) * 9.6, (1 - r) * 10.2];
    const jump = (c) => { const x = (c - 1.5) * 9.6, d = (bandX - x) / 8; return d > 0 && d < 1.6 ? Math.sin(d / 1.6 * Math.PI) * 2.6 : 0; };
    S.push(mul(Rz(-Math.PI / 4 + 0.34), Rx(0.04)), [0, 0, 0], [0, 0, Math.sin(u * TAU) * 0.8]);
    // 柄
    S.chain([[16, -1, -17], [20, -1, -22]], 3.4, 3.4, brass);
    S.chain([[20, -1, -22], [31, -1, -36]], 4.3, 4.6, (k) => ((k * 6) % 1 < 0.25 ? gripL : grip));
    S.ball([31.5, -1, -36.5], 4.2, brass);
    // レンズ枠
    const ring = [];
    for (let i = 0; i <= 56; i++) { const th = i * TAU / 56; ring.push([Math.cos(th) * 25, 0, Math.sin(th) * 25]); }
    const face = (x, y, z, ax, ay) => {
      if (ay < 0.5) return rimD;
      // 一致した記号の青帯
      for (const [r, c] of matches) {
        const [cx, cz] = center(r, c);
        const dx = Math.abs(x - cx), dz = Math.abs(z - cz - jump(c));
        if (bandX > cx - 2 && ph < 0.92 && dz < 5.6 && dx < 5.6 && dx + dz < 10) {
          if (shape(1, (x - cx) * 0.9, (z - cz - jump(c)) * 0.9)) return lit;
          return dz > 4.2 || dx > 4.2 ? blueL : blue;
        }
      }
      if (ph < 0.6 && Math.abs(x - bandX) < 2.4) return blueL;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        const [cx, cz] = center(r, c);
        if (Math.abs(x - cx) < 5 && Math.abs(z - cz) < 6 && shape(grid[r][c], x - cx, z - cz)) return sym;
      }
      const g = x + z * 0.9;
      return (g > -30 && g < -23) || (g > -19 && g < -17) ? paper2 : paper;
    };
    S.prism(1, -2, 0, Array.from({ length: 28 }, (_, i) => [Math.cos(i * TAU / 28) * 24.6, Math.sin(i * TAU / 28) * 24.6]), face);
    S.top(() => S.chain(ring, 3, 3, rim, 1.4));
    S.pop();
    S.tw(t, 2, [-16, 6, 19]);
    S.tw(t, 26, [30, 3, -24]);
    S.tw(t, 36, [14, 6, 14], hx("#64b4ff"));
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return web_regex_pattern_lens_iso;
},
function(){
const animal_golden_lion_tamarin_iso = (() => {
  // 黄金のたてがみが輝くライオンタマリン　12fps・48コマ
  const K = 0.787, OX = 41, OY = 51;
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

  // fit:71
  const fur = R("#f4901c", 0.55), furL = R("#ffb82c", 0.45), furD = R("#d0601a", 0.45), skin = R("#8a5a5c", 0.45), skinL = R("#b07c74", 0.4), hand = R("#4c3244", 0.45), bark = R("#7c5236", 0.55), barkL = R("#a0704a", 0.4), leaf = R("#4ca048", 0.5);
  const K0 = hx("#1c1020"), W0 = hx("#ffffff"), AM = hx("#8a3c14");

  function build(t, S) {
    const a = t * TAU / N, sw = Math.sin(a), br = Math.sin(a * 2) * 0.4;
    S.push(Rz(-Math.PI / 4)); // x=画面右、y=手前
    // 止まり木
    S.chain([[-28, 2, -1], [-8, 3, 0], [12, 2, -1], [27, 1, 1]], 3.8, 3.2, (k) => ((k * 11) % 1 < 0.2 ? barkL : bark));
    for (const [x, z, s] of [[-26, 4, 1], [25, 5, -1]]) {
      S.ell(x, 2, z, 4.2, 2, 2.4, leaf);
      S.ell(x + s * 4, 3, z - 2, 3.4, 1.6, 2, leaf);
    }
    // 長い尾：垂れて先がくるり
    const tail = [[9, -6, 9], [18, -5, 5], [22, 5, -4], [22 + sw, 7, -14], [18 + sw * 2.4, 7, -21], [12 + sw * 3, 7, -20], [12 + sw * 2.4, 7, -15], [16 + sw * 2, 7, -15]];
    S.top(() => S.chain(tail, 3.8, 2.2, (k) => ((k * 14) % 1 < 0.22 ? furL : fur), 2));
    // 胴と手足
    S.ell(0, -3, 13, 11.5, 9.5, 13, (x, y, z) => (((x * 1.3 + z * 0.35 + 40) % 4) < 0.9 ? furD : y > 3 && Math.abs(x) < 6 ? furL : fur));
    for (const s of [-1, 1]) {
      S.top(() => {
        S.ell(s * 9.5, 1, 7, 6, 7.5, 6, fur);
        S.chain([[s * 8, 2, 18], [s * 8.5, 8, 11], [s * 6, 8, 5]], 3.3, 2.4, furD);
      });
      S.top(() => {
        S.ell(s * 6, 8, 3.4, 3.2, 3.4, 2.2, hand);
        S.ell(s * 12.5, 7, 3, 3.2, 3.6, 2, hand);
      });
    }
    // ふわふわの長いたてがみ
    const H = [0, 1, 32 + br];
    S.ell(H[0], H[1] - 2, H[2], 13.5, 10, 13, fur);
    for (let i = 0; i < 22; i++) {
      const th = i * TAU / 22, c = Math.cos(th), s = Math.sin(th);
      const wave = Math.sin(a * 2 + i * 0.9) * 1.4, long = (i % 2 ? 19 : 22) + (c < -0.3 ? 3 : 0);
      const p = [H[0] + s * 10, H[1] - 1, H[2] + c * 9.5];
      const q = [H[0] + s * long + wave, H[1] - 3, H[2] + c * (long - 3) - Math.abs(s) * 3 + wave * 0.4];
      S.top(() => S.chain([p, q], 4, 1, i % 3 === 0 ? furL : i % 3 === 1 ? fur : furD, 1.5));
    }
    // 顔まわりの明るい毛
    for (let i = 0; i < 16; i++) {
      const th = i * TAU / 16 + 0.2, s = Math.sin(th), c = Math.cos(th);
      S.ball([H[0] + s * 9.4, H[1] + 6.4, H[2] + c * 8.8], 3.3 + (i % 2) * 0.6, i % 2 ? furL : fur);
    }
    for (const s of [-1, 1]) S.chain([[s * 2, 8, H[2] + 9], [s * 4 + sw, 9, H[2] + 15]], 2.6, 0.9, furL);
    // 小さな顔
    S.top(() => S.ell(H[0], H[1] + 7, H[2] - 0.5, 8, 5.4, 7.6, (x, y, z) => (z < H[2] - 2 ? skinL : Math.abs(x) < 1 && z > H[2] + 1 ? furL : skin)));
    const blink = (t >= 20 && t < 23) || (t >= 27 && t < 29);
    for (const s of [-1, 1]) S.stamp([s * 3.6, H[1] + 12, H[2] + 0.8], blink ? ["....", "....", "KKKK", "...."] : [".KK.", "KWKK", "KKAK", ".KK."], { K: K0, W: W0, A: AM }, 9);
    S.stamp([0, H[1] + 13, H[2] - 3.6], [".KK.", "....", "K..K", ".KK."], { K: K0 }, 9);
    S.pop();
    S.tw(t, 6, [-19, 4, 46]);
    S.tw(t, 34, [20, 4, 40]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_golden_lion_tamarin_iso;
},
function(){
const food_patatas_bravas_iso = (() => {
  // 赤ソースが掛かる揚げ芋パタタスブラバス　12fps・48コマ
  const K = 0.765, OX = 40, OY = 56;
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
  const clay = R("#b4522c", 0.55), clayL = R("#d27846", 0.45), clayD = R("#86381f", 0.45), rimc = R("#e09058", 0.4);
  const fry = R("#eaa82c", 0.55), fryL = R("#ffd050", 0.45), fryD = R("#c07418", 0.45), sauce = R("#d82818", 0.45), mayo = R("#fff4d8", 0.3), herb = R("#3a9a40", 0.45);

  // x,y,z,傾き(z回転,x回転)
  const cubes = [
    [-17, -8, 8, 0.3, 0.1], [-6, -17, 8, 0.9, -0.1], [8, -15, 8, 0.2, 0.15], [18, -5, 8, 0.7, 0], [-19, 6, 8, 1.1, -0.1], [-8, 0, 8.5, 0.4, 0], [6, -2, 8.5, 1.2, 0.1], [16, 9, 8, 0.1, -0.15], [-9, 15, 8, 0.6, 0.1], [4, 16, 8, 1.0, 0],
    [-10, -7, 15, 1.0, 0.2], [3, -9, 15.5, 0.5, -0.2], [11, 2, 15, 1.3, 0.2], [-11, 6, 15, 0.2, -0.2], [1, 8, 15.5, 0.8, 0.15],
    [-4, -1, 21.5, 0.3, 0.25], [6, 2, 20.5, 1.1, -0.2]
  ];
  function build(t, S) {
    // タパスの小皿
    S.cyl(0, 0, -2, 1, 21, 24, clayD);
    S.cyl(0, 0, 1, 9, 25, 31, (x, y, z, ax, ay, az) => {
      const d = Math.hypot(x, y);
      if (az > 0.6) return d > 28.6 ? rimc : d > 27 ? clayD : clay;
      if (d < 29.4 && ax * x + ay * y < 0) return clayL;
      return z > 7.4 ? rimc : (z > 3.4 && z < 5 && ((Math.atan2(y, x) * 9 + 60) % 2 < 1.1) ? rimc : clay);
    }, 3, 4);
    // 角切り揚げ芋
    for (let i = 0; i < cubes.length; i++) {
      const [x, y, z, rz, rx] = cubes[i];
      S.push(mul(Rz(rz), Rx(rx)), [x, y, z]);
      S.top(() => S.box(x, y, z, 5, 5, 4.6, (px_, py_, pz, ax, ay, az) => {
        const e = (Math.abs(px_ - x) > 3.9) + (Math.abs(py_ - y) > 3.9) + (Math.abs(pz - z) > 3.5);
        if (e >= 2) return fryD;
        const speck = Math.sin((px_ - x) * 2.1 + i) + Math.sin((py_ - y) * 1.7 + (pz - z) * 2.3);
        return speck > 1.25 ? fryL : speck < -1.5 ? fryD : fry;
      }));
      S.pop();
    }
    // 赤いトマトの辛味ソース
    const top = (p, r, m) => S.top(() => S.grp(() => S.chain(p, r, r, m, 1)));
    S.top(() => S.grp(() => {
      S.ell(0, 0, 25.5, 9, 8, 3, sauce);
      S.ell(6, 3, 23.5, 6.5, 6, 3.4, sauce);
      S.ell(-7, -3, 23.5, 6, 6, 3, sauce);
      S.chain([[4, 7, 23], [6, 12, 20], [5, 13, 16]], 2.4, 1.8, sauce);
      S.chain([[-9, 1, 23], [-12, 8, 19], [-12, 11, 15]], 2.4, 1.7, sauce);
      S.chain([[9, -1, 23], [16, -3, 17], [18, -3, 13]], 2.4, 1.6, sauce);
    }));
    // 白いマヨネーズの線
    top([[-12, -6, 25], [-7, 3, 28.6], [-2, -6, 29.2], [2, 4, 29.4], [7, -4, 28.8], [9, 6, 27], [14, 3, 22]], 1.35, mayo);
    for (const [x, y, z] of [[-6, -5, 28.8], [5, 5, 29], [0, -1, 29.6], [-10, 5, 25], [11, -5, 23], [3, -8, 27]]) S.top(() => S.ball([x, y, z], 1.4, herb));
    // 艶
    for (let i = 0; i < 4; i++) {
      const p = [[-3, 5, 28.4], [8, 4, 27], [-8, -1, 27], [3, -4, 28.6]][i];
      const on = (t + i * 12) % 48 < 24;
      S.dot(p, on ? hx("#ffffff") : hx("#ffb0a0"), 3);
      if (on) S.dot(p, hx("#ffd8c8"), 3, 1, 0);
    }
    S.steam([-16, -6, 24], 17, t, 0);
    S.steam([-3, -12, 30], 19, t, 2);
    S.steam([14, 6, 22], 16, t, 1);
    S.tw(t, 8, [-4, 6, 29]);
    S.tw(t, 30, [14, -2, 21]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_patatas_bravas_iso;
},
function(){
const hospital_chart_rack_cart_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 24;
const K = 1; // 立体の縮尺
const STEEL = ["#4a5570", "#6f7c96", "#9aa8be", "#c6d2e0", "#f0f6fb"];
const FILES = [
  ["#6e1f35", "#a52c3e", "#d84346", "#ee6a5c", "#ff9a7e"],
  ["#1c2f6b", "#264c99", "#3573c4", "#519ae2", "#84c4f6"],
  ["#8a5520", "#bd8425", "#e4b12e", "#f8d148", "#ffec8a"]
];
const PAPER = ["#8d8a96", "#b4b0b4", "#d8d3c8", "#efeadb", "#fffaf0"];
function wheel(x, y, turn) {
  for (let k = -1; k <= 1; k++) {
    face([x, y + k * 1.2, 5], [1, 0, 0], [0, 0, 1], -5, 5, -5, 5, (a, b) => {
      const r = Math.hypot(a, b);
      if (r > 4.7) return null;
      if (r > 3) return k === 1 ? "#343246" : "#1f1c2c";
      if (k < 1) return "#1f1c2c";
      if (r < 1.3) return "#f0f6fb";
      return Math.cos((Math.atan2(b, a) - turn) * 3) > 0.45 ? "#d5e0ee" : "#59607a";
    }, 40 + (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0));
  }
}
function scene(p) {
  const turn = p * TAU;
  wheel(-17, -9, turn); wheel(17, -9, turn);
  box(-21, -10, 9, 21, 10, 12, STEEL);
  box(-21, -10, 12, 21, -8.6, 18, STEEL);
  for (const x of [-21, 19]) {
    rod([x + 1, -9, 11], [x + 1, -9, 34], 1, STEEL);
  }
  for (let k = 0; k < 10; k++) {
    const x0 = -18.6 + k * 3.72, x1 = x0 + 3.5;
    const lean = 0.075 * Math.sin(turn - k * 0.55);
    const h = 30 + [0, 1.6, -0.6, 0.8, -1.2, 1.2, 0, -0.8, 1.4, 0.2][k];
    const ramp = FILES[k % 3];
    const pts = corners(x0 - 3, -7, 12, x1 + 3, 7.5, h);
    const mat = (x, y, z, nx, ny, nz) => {
      if (nz > 0.7) return (y > -5 && y < 5.2) ? PAPER : ramp;
      if (ny > 0.7) {
        const zz = z - 12, xx = x - lean * zz - x0;
        if (zz > h - 19 && zz < h - 14 && xx > 0.8 && xx < 2.8) return PAPER;
        if (zz > 3 && zz < 4.5) return "#f8f1dc";
      }
      return ramp;
    };
    convex([[1, 0, -lean, x1 - lean * 12], [-1, 0, lean, -(x0 - lean * 12)], [0, 1, 0, 7.5], [0, -1, 0, 7], [0, 0, 1, h], [0, 0, -1, -12]], pts, mat);
  }
  box(-21, 8.6, 12, 21, 10, 16, STEEL);
  for (const x of [-20, 20]) {
    rod([x, 9, 11], [x, 9, 24], 1, STEEL);
    rod([x, -9, 34], [x, -4, 36], 1.1, STEEL, 70);
  }
  wheel(-17, 10.5, turn); wheel(17, 10.5, turn);
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return hospital_chart_rack_cart_iso;
},
function(){
const fencing_lame_vest_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 32;
const K = 1; // 立体の縮尺
const SILVER = ["#343950", "#4e556f", "#717a93", "#959eb4", "#bcc6d8"];
const SILVER2 = ["#42485f", "#60687f", "#8a93aa", "#b0bacd", "#d7dfec"];
const WHITE = ["#7d82a4", "#a5abc6", "#cdd2e2", "#ebeef5", "#ffffff"];
function scene(p) {
  const sweep = -46 + p * 92;
  const width = z => z < 8 ? 15 - (8 - z) * 0.25 : z < 18 ? 13.5 + Math.abs(z - 13) * 0.3 : z < 34 ? 15 + (z - 18) * 0.22 : 18.5 - (z - 34) * 0.55;
  const depth = z => z < 24 ? 8 : z < 34 ? 8 + Math.sin((z - 24) / 10 * Math.PI) * 1.6 : 8 - (z - 34) * 0.4;
  const body = (x, y, z) => {
    const w = width(z), d = depth(z);
    let f = (Math.hypot(x / w, y / d) - 1) * 7;
    f = Math.max(f, z - 45 + Math.abs(x) * 0.22, 2 - z + (y > 0 ? (Math.abs(x) - 9) * 0.55 : 0));
    f = Math.max(f, (1 - Math.hypot((Math.abs(x) - 18) / 6.5, (z - 33) / 10.5)) * 6);
    if (y > -1) f = Math.max(f, (1 - Math.hypot(x / 6.5, (z - 46) / 11)) * 6);
    return f;
  };
  const weave = (x, y, z, nx, ny, nz) => {
    const g = x - z * 0.7 + y * 0.4 - sweep;
    if (Math.abs(g) < 2.2) return "#ffffff";
    if (Math.abs(g) < 4.6) return "#e4eefc";
    if (Math.abs(g - 11) < 1.1) return "#d3dce8";
    if (z < 6 || (y > 0 && Math.abs(Math.hypot(x / 6.5, (z - 46) / 11) - 1.17) < 0.13) || Math.abs(Math.hypot((Math.abs(x) - 18) / 6.5, (z - 33) / 10.5) - 1.14) < 0.11) return ["#1f2238", "#2c3048", "#3b405a", "#4e556f", "#6c758f"];
    if (ny > 0.5 && Math.abs(x - 3 - (z - 24) * 0.05) < 0.6 && z < 37) return "#4a506a";
    return ((Math.floor(x * 0.75 + z * 0.75) + Math.floor(x * 0.75 - z * 0.75)) & 1) ? SILVER2 : SILVER;
  };
  // 下に着た白い競技服
  cyl(0, 0, 34, 44, 7.5, 5, WHITE);
  cyl(0, 0, 44, 50, 4.6, 4.2, WHITE);
  cyl(0, 0, 50, 51.8, 4.4, 3.4, WHITE);
  for (const s of [-1, 1]) {
    rod([s * 14, 0, 36], [s * 19.5, 1, 21], 3.1, WHITE, s > 0 ? 21 : 22);
    ball(s * 20, 1, 19, 2.6, 2.6, 2.2, "#8d93b4");
  }
  solid(body, -19, -10, 0, 19, 10, 46, weave);
  cyl(0, 0, 0, 2, 8, 9, WHITE, 30);
  const glint = Math.floor(p * 32);
  if (glint < 8) spark([-7, 9, 30], glint < 4 ? 2 : 1, "#ffffff", "#cfe0ff");
  if (glint > 15 && glint < 24) spark([8, 8, 14], glint < 20 ? 2 : 1, "#ffffff", "#cfe0ff");
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return fencing_lame_vest_iso;
},
function(){
const arctic_mukluk_boots_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 24;
const K = 1; // 立体の縮尺
const HIDE = ["#6e4634", "#94654a", "#bb8a62", "#d9ad7e", "#f1d2a2"];
const FUR = ["#8e93b4", "#b7bdd6", "#dce1ee", "#f4f6fb", "#ffffff"];
const SOLE = ["#2c1d26", "#432b2e", "#5d3d36", "#775044", "#916553"];
const BEADS = ["#e0394a", "#f7c537", "#2aa7a0", "#2f62c9", "#fff6e2"];
function boot(bx, by, p, ph) {
  const foot = (x, y, z) => {
    const a = x - bx, b = y - by;
    const toe = (Math.hypot(a / 7, (b - 5) / 11, (z - 3.5) / 7.2) - 1) * 6;
    const heel = (Math.hypot(a / 6.8, (b + 2) / 7, (z - 6) / 8) - 1) * 6;
    return Math.max(Math.min(toe, heel), 2 - z);
  };
  solid(foot, bx - 8, by - 10, 2, bx + 8, by + 17, 15, (x, y, z, nx, ny, nz) => {
    const a = x - bx, b = y - by;
    if (z < 3.6) return SOLE;
    if (z > 7 && b > 3 && Math.abs(Math.hypot(a / 4.4, (b - 6) / 7) - 1) < 0.14) return (Math.floor(b + a) & 1) ? "#fff6e2" : "#c2394a";
    return HIDE;
  });
  solid((x, y, z) => Math.max((Math.hypot((x - bx) / 7.3, (y - by - 4) / 11.6) - 1) * 6, z - 3, -z), bx - 8, by - 9, 0, bx + 8, by + 16, 3.4, SOLE);
  const sway = Math.sin(p * TAU + ph);
  cyl(bx, by - 2, 8, 27, 5.8, 6.6, (x, y, z) => {
    const ang = Math.atan2(y - by + 2, x - bx);
    const s = ang * 5.2;
    if (z > 15 && z < 22) {
      if (z < 16.2 || z > 20.8) return "#3a2438";
      const u = ((s % 4) + 4) % 4, d = Math.abs(u - 2) + Math.abs(z - 18.5);
      const hue = (Math.floor(s / 4) % 2 + 2) % 2;
      const flash = Math.floor(p * 12 + Math.floor(s / 4) * 3 + ph * 4) % 6 === 0;
      if (d < 1) return flash ? "#ffffff" : BEADS[1];
      if (d < 2.1) return BEADS[hue ? 0 : 3];
      return BEADS[hue ? 4 : 2];
    }
    if (z < 14 && z > 12.8) return (Math.floor(s) & 1) ? "#fff6e2" : "#2aa7a0";
    return HIDE;
  });
  cyl(bx, by - 2, 26, 30, 6, 6, FUR);
  for (let k = 0; k < 13; k++) {
    const a = k / 13 * TAU, w = Math.sin(p * TAU + ph + k * 0.9);
    ball(bx + Math.cos(a) * 6.6 + sway * 0.7, by - 2 + Math.sin(a) * 6.6 - sway * 0.4, 29.5 + w * 0.8, 3, 3, 3.1 + w * 0.4, FUR, 60 + ph * 2);
  }
  cyl(bx, by - 2, 30, 31.5, 4.4, 4.4, "#5a4258", 61 + ph * 2);
  // 前垂れの房
  for (const s of [-1, 1]) {
    const tip = [bx + s * 2.5 + sway * 1.2, by + 6.4, 17];
    rod([bx + s * 1.5, by + 4.4, 26], tip, 0.6, s < 0 ? "#c2394a" : "#2f62c9");
    ball(tip[0], tip[1], tip[2] - 1, 1.7, 1.7, 1.7, FUR);
  }
}
function scene(p) {
  boot(-9, -4, p, 0);
  boot(10, 2, p, 2);
  const f = Math.floor(p * 24);
  if (f % 12 < 4) spark(f < 12 ? [-7, 3.5, 19] : [13, 9, 18], f % 12 < 2 ? 2 : 1, "#ffffff", "#ffe27a");
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return arctic_mukluk_boots_iso;
},
function(){
const brazilian_cafezinho_cup_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 36;
const K = 1; // 立体の縮尺
const CHINA = ["#7b7ea6", "#a7abc9", "#d0d4e6", "#eef0f8", "#ffffff"];
const BREW = ["#2a1210", "#3d1b14", "#542719", "#6e361f", "#8a4a28"];
function scene(p) {
  cyl(0, 0, 0, 2, 17, 21, CHINA);
  cyl(0, 0, 2, 3.4, 21.5, 22.5, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y);
    if (nz > 0.7 && r > 19.2 && r < 20.6) return "#d9a63c";
    if (nz > 0.7 && r < 17 && r > 14) return "#c4c8de";
    return CHINA;
  });
  cyl(0, 0, 3.4, 5, 8.5, 8.5, CHINA);
  const hx = 0.707, hy = -0.707;
  let prev = null;
  for (let k = 0; k <= 10; k++) {
    const a = -1.75 + k / 10 * 3.5, r = 11 + Math.cos(a) * 7.5, z = 13 + Math.sin(a) * 6.5;
    const q = [hx * r, hy * r, z];
    if (prev) rod(prev, q, 1.6, CHINA, 12);
    prev = q;
  }
  cyl(0, 0, 4.5, 23, 9.5, 14.5, (x, y, z, nx, ny, nz) => {
    if (nz > 0.7) return Math.hypot(x, y) > 12.6 ? CHINA : BREW;
    if (z > 20.6 && z < 21.8) return "#d9a63c";
    const a = Math.atan2(y, x);
    if (a > 1.75 && a < 1.98 && z > 9 && z < 19) return "#ffffff";
    return CHINA;
  });
  // こんもり盛り上がるクレマ
  ball(0, 0, 22.4, 12.2, 12.2, 4.6, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y), a = Math.atan2(y, x);
    const swirl = Math.sin(a * 2 + r * 0.75 - p * TAU);
    if (r > 10.6) return "#d08a48";
    if (swirl > 0.72 && r > 2.5) return ["#6e361f", "#8a4a28", "#a9632f", "#c98743", "#e4ab62"];
    return ["#3d1b14", "#542719", "#6e361f", "#8a4a28", "#a15d30"];
  });
  for (const [x, y] of [[-5, 3], [2, 6], [-2, -5], [6, -1]]) {
    const s = scr([x, y, 26.2]);
    dot(s[0], s[1], "#f3c98a");
    dot(s[0] + 1, s[1], "#c98743");
  }
  // 香りの湯気
  for (let strand = 0; strand < 2; strand++) {
    for (let k = 0; k < 26; k++) {
      const h = k / 26, ph = TAU * (p - h * 1.25) + strand * 2.6;
      if ((k + 36 - Math.floor(p * 36) + strand * 13) % 18 > 13) continue;
      const sway = Math.sin(ph) * (1 + h * 4.5);
      const s = scr([(strand ? 4 : -3) + sway * 0.7, (strand ? -4 : 3) - sway * 0.7, 30 + k * (strand ? 0.62 : 0.85)]);
      const c = h > 0.65 ? "#b9bdd8" : "#eef0fb";
      dot(s[0], s[1], c);
      if (h > 0.12 && h < 0.8) dot(s[0] + 1, s[1], "#cfd3e8");
    }
  }
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return brazilian_cafezinho_cup_iso;
},
function(){
const tin_carousel_airplanes_iso = (() => {
const S = 80, W = 128;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(S, S);
const out = new Uint32Array(image.data.buffer);
const col = new Uint32Array(W * W);
const lined = new Uint32Array(W * W);
const dep = new Float32Array(W * W);
const ids = new Int16Array(W * W);
const CX = 64, CY = 80;
const TAU = Math.PI * 2;
let oid = 0;

const memo = {};
function rgb(h) {
  let v = memo[h];
  if (v === undefined) {
    const n = parseInt(h.slice(1), 16);
    v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  return v;
}
function mul(c, r, g, b) {
  return (0xff000000 | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0;
}
// 光は左手前上から。上面が最も明るく、左面が中間、右面が影
function lit(nx, ny, nz) { return 0.24 * nx + 0.52 * ny + 0.82 * nz; }
function paint(mat, x, y, z, nx, ny, nz) {
  const l = lit(nx, ny, nz);
  let m = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, l) : mat;
  if (!m) return 0;
  if (typeof m === "string") return rgb(m);
  let k = Math.floor((l * 0.86 + 0.16) * m.length);
  k = k < 0 ? 0 : k >= m.length ? m.length - 1 : k;
  return rgb(m[k]);
}
function put(i, z, c, id) {
  if (c && z > dep[i]) { dep[i] = z; col[i] = c; ids[i] = id; }
}
function scan(pts, fn) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) {
    const sx = CX + (p[0] - p[1]) * K, sy = CY + ((p[0] + p[1]) * 0.5 - p[2]) * K;
    if (sx < a) a = sx; if (sx > c) c = sx;
    if (sy < b) b = sy; if (sy > d) d = sy;
  }
  a = Math.max(1, Math.floor(a) - 1); b = Math.max(1, Math.floor(b) - 1);
  c = Math.min(W - 2, Math.ceil(c) + 1); d = Math.min(W - 2, Math.ceil(d) + 1);
  for (let py = b; py <= d; py++) {
    for (let px = a; px <= c; px++) {
      const u = (px + 0.5 - CX) / K, v = (py + 0.5 - CY + 0.01) / K;
      fn(py * W + px, v + u * 0.5, v - u * 0.5);
    }
  }
}
function corners(x0, y0, z0, x1, y1, z1) {
  return [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
}
// 凸多面体（法線と距離の組）。視線は (1,1,1) 方向で、t は高さと一致する
function convex(planes, pts, mat, id) {
  id = id || ++oid;
  scan(pts, (i, ox, oy) => {
    let lo = -1e9, hi = 1e9, hit = null;
    for (const p of planes) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * ox - p[1] * oy;
      if (den > 1e-6) { const t = num / den; if (t < hi) { hi = t; hit = p; } }
      else if (den < -1e-6) { const t = num / den; if (t > lo) lo = t; }
      else if (num < 0) return;
    }
    if (hit && lo <= hi && hi > dep[i]) put(i, hi, paint(mat, ox + hi, oy + hi, hi, hit[0], hit[1], hit[2]), id);
  });
}
function box(x0, y0, z0, x1, y1, z1, mat, id) {
  convex([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
    corners(x0, y0, z0, x1, y1, z1), mat, id);
}
// 上から見た凸多角形を高さ方向へ押し上げた立体
function prism(poly, z0, z1, mat, id) {
  let mx = 0, my = 0;
  for (const p of poly) { mx += p[0] / poly.length; my += p[1] / poly.length; }
  const planes = [[0, 0, 1, z1], [0, 0, -1, -z0]], pts = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const L = Math.hypot(nx, ny) || 1;
    nx /= L; ny /= L;
    if (nx * (a[0] - mx) + ny * (a[1] - my) < 0) { nx = -nx; ny = -ny; }
    planes.push([nx, ny, 0, nx * a[0] + ny * a[1]]);
    pts.push([a[0], a[1], z0], [a[0], a[1], z1]);
  }
  convex(planes, pts, mat, id);
}
// 垂直軸の円柱・円錐台
function cyl(cx, cy, z0, z1, r0, r1, mat, id) {
  id = id || ++oid;
  const k = (r1 - r0) / (z1 - z0 || 1), R = Math.max(r0, r1);
  scan(corners(cx - R, cy - R, z0, cx + R, cy + R, z1), (i, ox, oy) => {
    const a = ox - cx, b = oy - cy, R0 = r0 - k * z0;
    const ex = a + z1, ey = b + z1;
    if (ex * ex + ey * ey <= r1 * r1) { if (z1 > dep[i]) put(i, z1, paint(mat, ox + z1, oy + z1, z1, 0, 0, 1), id); return; }
    const A = 2 - k * k, B = a + b - R0 * k, C = a * a + b * b - R0 * R0;
    const D = B * B - A * C;
    if (D < 0) return;
    const t = (-B + Math.sqrt(D) * (A < 0 ? -1 : 1)) / A;
    if (t < z0 || t > z1 || t <= dep[i]) return;
    const x = a + t, y = b + t, r = Math.hypot(x, y) || 1, s = Math.hypot(1, k);
    put(i, t, paint(mat, ox + t, oy + t, t, x / r / s, y / r / s, -k / s), id);
  });
}
function ball(cx, cy, cz, rx, ry, rz, mat, id) {
  id = id || ++oid;
  scan(corners(cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz), (i, ox, oy) => {
    const a = (ox - cx) / rx, b = (oy - cy) / ry, c = -cz / rz;
    const u = 1 / rx, v = 1 / ry, w = 1 / rz;
    const A = u * u + v * v + w * w, B = a * u + b * v + c * w, D = B * B - A * (a * a + b * b + c * c - 1);
    if (D < 0) return;
    const t = (-B + Math.sqrt(D)) / A;
    if (t <= dep[i]) return;
    const nx = (a + t * u) * u, ny = (b + t * v) * v, nz = (c + t * w) * w, L = Math.hypot(nx, ny, nz) || 1;
    put(i, t, paint(mat, ox + t, oy + t, t, nx / L, ny / L, nz / L), id);
  });
}
// 太さのある棒（球を連ねる）
function rod(p, q, r, mat, id) {
  id = id || ++oid;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / Math.max(0.6, r * 0.6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    ball(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r, mat, id);
  }
}
// 任意の向きの平面形状。o を原点に U・V（直交）の座標 (a,b) で塗る
function face(o, U, V, a0, a1, b0, b1, fn, id) {
  id = id || ++oid;
  let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0];
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const den = nx + ny + nz;
  if (den < 0.02) return;
  const uu = U[0] * U[0] + U[1] * U[1] + U[2] * U[2], vv = V[0] * V[0] + V[1] * V[1] + V[2] * V[2];
  const pt = (a, b) => [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b, o[2] + U[2] * a + V[2] * b];
  scan([pt(a0, b0), pt(a1, b0), pt(a0, b1), pt(a1, b1)], (i, ox, oy) => {
    const t = (nx * (o[0] - ox) + ny * (o[1] - oy) + nz * o[2]) / den;
    if (t <= dep[i]) return;
    const dx = ox + t - o[0], dy = oy + t - o[1], dz = t - o[2];
    const a = (dx * U[0] + dy * U[1] + dz * U[2]) / uu, b = (dx * V[0] + dy * V[1] + dz * V[2]) / vv;
    if (a < a0 || a > a1 || b < b0 || b > b1) return;
    const m = fn(a, b);
    if (m) put(i, t, paint(m, ox + t, oy + t, t, nx, ny, nz), id);
  });
}
function scr(p) { return [Math.floor(CX + (p[0] - p[1]) * K), Math.floor(CY + ((p[0] + p[1]) * 0.5 - p[2]) * K)]; }
function dot(x, y, c, z) {
  if (x < 1 || y < 1 || x > W - 2 || y > W - 2) return;
  const i = y * W + x;
  if (z === undefined || z >= dep[i] - 0.6) { col[i] = rgb(c); dep[i] = z === undefined ? 999 : z; ids[i] = 0; }
}
// 奥行き判定つきの細い線（1px）
function wire(p, q, c) {
  const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
  for (let k = 0; k <= n; k++) {
    const t = k / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const s = scr(m);
    dot(s[0], s[1], c, m[2]);
  }
}
function spark(p, r, c, c2) {
  const s = scr(p);
  dot(s[0], s[1], c);
  for (let k = 1; k <= r; k++) {
    const q = k === r && r > 1 ? c2 || c : c;
    dot(s[0] + k, s[1], q); dot(s[0] - k, s[1], q); dot(s[0], s[1] + k, q); dot(s[0], s[1] - k, q);
  }
}
// 輪郭線：外周は周囲色を暗くし、奥行きの段差は奥側を締める
function outline() {
  lined.fill(0);
  for (let y = 1; y < W - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const n4 = [i - 1, i + 1, i - W, i + W];
      if (!col[i]) {
        for (const j of n4) {
          if (col[j] && ids[j] > 0) { lined[i] = mul(col[j], 0.3, 0.24, 0.38); break; }
        }
        continue;
      }
      lined[i] = col[i];
      if (ids[i] <= 0) continue;
      for (const j of n4) {
        if (col[j] && ids[j] > 0 && ids[j] !== ids[i] && dep[j] - dep[i] > 2.2) { lined[i] = mul(col[i], 0.56, 0.5, 0.64); break; }
      }
    }
  }
}
// 式で表す立体（f<0 が内側）。視線の高さを上から下へ探索する
function solid(f, x0, y0, z0, x1, y1, z1, mat, id) {
  id = id || ++oid;
  scan(corners(x0, y0, z0, x1, y1, z1), (i, ox, oy) => {
    const top = Math.min(z1, x1 - ox, y1 - oy), low = Math.max(z0, x0 - ox, y0 - oy, dep[i]);
    let prev = top;
    for (let t = top; t >= low; t -= 0.7) {
      if (f(ox + t, oy + t, t) < 0) {
        let a = t, b = prev;
        for (let k = 0; k < 4; k++) { const m = (a + b) / 2; if (f(ox + m, oy + m, m) < 0) a = m; else b = m; }
        const x = ox + a, y = oy + a, e = 0.35;
        const nx = f(x + e, y, a) - f(x - e, y, a), ny = f(x, y + e, a) - f(x, y - e, a), nz = f(x, y, a + e) - f(x, y, a - e);
        const L = Math.hypot(nx, ny, nz) || 1;
        put(i, a, paint(mat, x, y, a, nx / L, ny / L, nz / L), id);
        return;
      }
      prev = t;
    }
  });
}
// 任意の向きの直方体（中心と3軸の単位ベクトル・半幅）
function obox(c, A, B, C, a, b, d, mat, id) {
  const planes = [], pts = [];
  for (const [n, h] of [[A, a], [B, b], [C, d]]) {
    for (const s of [1, -1]) {
      planes.push([n[0] * s, n[1] * s, n[2] * s, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2]) * s + h]);
    }
  }
  for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-d, d]) {
    pts.push([c[0] + A[0] * i + B[0] * j + C[0] * k, c[1] + A[1] * i + B[1] * j + C[1] * k, c[2] + A[2] * i + B[2] * j + C[2] * k]);
  }
  convex(planes, pts, mat, id);
}
const N = 48;
const K = 0.86; // 立体の縮尺
const RED = ["#6d1c36", "#a22a40", "#d63f45", "#ee6654", "#ff9a7a"];
const CREAM = ["#97808a", "#c2adaa", "#e6d8c4", "#f9f0d8", "#ffffff"];
const BLUE = ["#1d2a68", "#27479c", "#316fc8", "#4a9ae4", "#8accf8"];
const GOLD = ["#7c4a22", "#ad7528", "#dba432", "#f6cc4c", "#fff0a0"];
const TIN = ["#3f455e", "#626b85", "#8d97ae", "#bac4d6", "#e8eef6"];
function plane(a, ramp, p, id) {
  const R = 20, x = Math.cos(a) * R, y = Math.sin(a) * R, z = 19 + Math.sin(a * 2) * 1.5;
  const T = [-Math.sin(a), Math.cos(a), 0];
  const out3 = [Math.cos(a) * 0.9, Math.sin(a) * 0.9, -0.44];
  const at = (f, s, u) => [x + T[0] * f + out3[0] * s, y + T[1] * f + out3[1] * s, z + out3[2] * s + u];
  wire([Math.cos(a) * R, Math.sin(a) * R, 36], at(0, 0, 2), "#59607a");
  rod(at(-6, 0, 0), at(4, 0, 0), 2.3, ramp, id);
  ball(...at(4.8, 0, 0), 2, 2, 2, TIN, id + 1);
  face(at(0.5, 0, 0.4), T, out3, -2.8, 2.8, -8.5, 8.5, (f, s) => Math.abs(s) > 6.2 || Math.abs(s) < 2.2 ? ramp : CREAM, id + 2);
  face(at(-5.6, 0, 0), T, out3, -1.6, 1.4, -4, 4, () => GOLD, id + 2);
  face(at(-5.8, 0, 0), T, [0, 0, 1], -1.4, 1.4, 0, 5, (f, b) => f < 1.6 - b * 0.4 ? CREAM : null, id + 3);
  ball(...at(0.6, 0, 2), 1.5, 1.5, 1.5, "#bfeaff", id + 3);
  const spin = Math.floor(p * 48) % 2;
  const n = at(6.8, 0, 0);
  if (spin) wire([n[0], n[1], n[2] - 4], [n[0], n[1], n[2] + 4], "#3a3348");
  else wire([n[0] - out3[0] * 4, n[1] - out3[1] * 4, n[2]], [n[0] + out3[0] * 4, n[1] + out3[1] * 4, n[2]], "#3a3348");
}
function scene(p) {
  const stripe = (x, y) => (Math.floor((Math.atan2(y, x) + Math.PI) / TAU * 12) & 1) ? RED : CREAM;
  cyl(0, 0, 0, 3, 14, 13, BLUE);
  cyl(0, 0, 3, 5, 11, 10, GOLD);
  cyl(0, 0, 5, 34, 6.5, 4.5, stripe);
  cyl(0, 0, 34, 37, 6.5, 6.5, GOLD);
  cyl(0, 0, 37, 45, 8, 0.6, stripe);
  ball(0, 0, 46.5, 2.2, 2.2, 2.2, GOLD);
  [RED, BLUE, GOLD].forEach((ramp, k) => {
    const a = p * TAU + k * TAU / 3 + 0.35;
    rod([0, 0, 36], [Math.cos(a) * 20, Math.sin(a) * 20, 36], 0.6, TIN, 90 + k);
    ball(Math.cos(a) * 20, Math.sin(a) * 20, 36, 1.3, 1.3, 1.3, GOLD);
    plane(a, ramp, p, 100 + k * 5);
  });
}
const cache = [];
let shiftX = null, shiftY = 0;
function render(t) {
  col.fill(0); dep.fill(-1e9); ids.fill(0); oid = 0;
  scene(t / N, t);
  outline();
  return lined.slice();
}
return function (frame = 0) {
  const t = ((Math.floor(frame) % N) + N) % N;
  if (shiftX === null) {
    const first = cache[0] = render(0);
    let a = W, b = W, c = 0, d = 0;
    for (let i = 0; i < W * W; i++) {
      if (!first[i]) continue;
      const x = i % W, y = (i / W) | 0;
      a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y);
    }
    shiftX = Math.round((S - 1 - a - c) / 2);
    shiftY = Math.round((S - 1 - b - d) / 2);
  }
  const src = cache[t] || (cache[t] = render(t));
  out.fill(0);
  for (let y = 1; y < S - 1; y++) {
    const sy = y - shiftY;
    if (sy < 0 || sy >= W) continue;
    for (let x = 1; x < S - 1; x++) {
      const sx = x - shiftX;
      if (sx >= 0 && sx < W) out[y * S + x] = src[sy * W + sx];
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
return tin_carousel_airplanes_iso;
}
]);
