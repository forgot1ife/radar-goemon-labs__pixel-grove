window.pixelBatch("8261-iso",[
function(){
const electric_twin_pie_maker_iso = (() => {
  // 二つの丸パイを焼く電気パイ焼き器　12fps・48コマ
  const K = 0.68, OX = 34, OY = 58;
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
  const cream = R("#f4e2b8", 0.4), creamD = R("#d9b985", 0.45), plate = R("#4c4a60", 0.5), plateD = R("#33324a", 0.4), metal = R("#c4ccd8", 0.5);
  const crust = R("#e0982e", 0.55), crustL = R("#f7c250", 0.4), crustD = R("#a8561a", 0.45), lampOn = R("#ff4434", 0.3), lampOff = R("#8c2430", 0.4), knob = R("#d8493a", 0.5);

  const stad = (hx_, hy) => [[-hx_, -hy + 5], [-hx_ + 5, -hy], [hx_ - 5, -hy], [hx_, -hy + 5], [hx_, hy - 5], [hx_ - 5, hy], [-hx_ + 5, hy], [-hx_, hy - 5]];
  function build(t, S) {
    const on = (t % 16) < 11;
    for (const [x, y] of [[-22, -9], [22, -9], [-22, 9], [22, 9]]) S.cyl(x, y, 0, 3, 2.4, 2.4, plateD);
    // 本体
    S.prism(2, 2, 11, stad(29, 17), (x, y, z) => (z > 9.4 ? creamD : cream));
    S.prism(2, 11, 12.4, stad(27.5, 15.5), metal);
    // 二つの焼き穴とパイ
    for (const s of [-1, 1]) {
      const cx = s * 13.5;
      S.cyl(cx, 0, 12, 14, 12.6, 12.6, plate, 2, 12.8);
      S.top(() => {
        S.ell(cx, 0, 13.5, 10.2, 10.2, 5.6, (x, y, z) => {
          const u = x - cx, d = Math.hypot(u, y);
          if (d > 8.2) return (Math.atan2(y, u) * 4.5 + 20) % 2 < 1 ? crustL : crust;
          const g1 = ((u + y + 40) % 6), g2 = ((u - y + 40) % 6);
          if (d < 1.8) return crustD;
          if (g1 < 1.4 || g2 < 1.4) return crustL;
          return d < 6 ? crustD : crust;
        });
      });
    }
    // 開いた上ふた（奥の蝶番で立ち上がる）
    S.box(0, -17, 12.5, 16, 2, 2, metal);
    S.push(Rx(1.83), [0, -17, 13]);
    S.prism(2, 13, 19, stad(29, 17).map(p => [p[0], p[1]]), (x, y, z, ax, ay, az) => {
      if (az > -0.5) return cream;
      for (const s of [-1, 1]) {
        const d = Math.hypot(x - s * 13.5, y);
        if (d < 10.5) return d < 3 ? plate : d > 8.5 ? metal : plateD;
      }
      return creamD;
    });
    S.pop();
    // 手前の加熱灯とつまみ
    S.ell(-9, 17, 6.5, 2.8, 2, 2.8, on ? lampOn : lampOff);
    S.ell(0, 17, 6.5, 2.2, 1.6, 2.2, metal);
    S.ell(10, 17, 6.5, 3.4, 2.2, 3.4, knob);
    S.line([10, 19.4, 6.5], [11.5, 19.4, 9], hx("#fff4e0"), 6);
    if (on) S.star([-9, 19, 7.5], 1, hx("#ffb0a0"));
    S.steam([-17, -1, 22], 17, t, 0);
    S.steam([-10, 1, 22], 13, t, 2);
    S.steam([10, -1, 22], 14, t, 1);
    S.steam([17, 1, 22], 18, t, 3);
    S.tw(t, 20, [28, 16, 11]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_twin_pie_maker_iso;
},
function(){
const pocket_brass_watercolor_tin_iso = (() => {
  // 手帳に挟む極小の真鍮絵の具箱　12fps・48コマ
  const K = 0.824, OX = 36, OY = 56;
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
  const brass = R("#d7a53a", 0.58), brassL = R("#f4cf62", 0.45), inner = R("#f0d080", 0.35), dark = R("#7a5220", 0.5);
  const paint = ["#e0303c", "#f27a1e", "#f6cc20", "#3fae4c", "#1ea8b8", "#2c62d0", "#8244c0", "#e04c98"].map(h => R(h, 0.45));
  const tile = R("#f2eee0", 0.3);

  function build(t, S) {
    const sweep = -50 + ((t * 2) % 96) * 1.4;
    const A = 23, B = 13;
    // 身（下箱）
    S.box(0, 0, 4, A, B, 4, (x, y, z, ax, ay, az) => (az > 0.5 ? dark : z > 6.4 ? brassL : z < 1.4 ? dark : brass));
    for (const [x, y, a, b] of [[0, B - 0.9, A, 0.9], [0, -B + 0.9, A, 0.9], [A - 0.9, 0, 0.9, B], [-A + 0.9, 0, 0.9, B]]) S.grp(() => S.box(x, y, 9, a, b, 1.2, brassL));
    // 八色の固形絵の具
    for (let i = 0; i < 8; i++) {
      const cx = -15.6 + (i % 4) * 10.4, cy = i < 4 ? -5.6 : 5.6, m = paint[i];
      const gl = ((t + i * 6) % 48) < 7;
      S.top(() => {
        S.box(cx, cy, 8.5, 4.4, 4.4, 1, tile);
        S.solid([1, 0, 0, cx + 3.6, -1, 0, 0, 3.6 - cx, 0, 1, 0, cy + 3.8, 0, -1, 0, 3.8 - cy, 0, 0, 1, 12.6, 0, 0, -1, -9,
          0.5, 0, 0.866, 0.5 * (cx + 2) + 0.866 * 12.6, -0.5, 0, 0.866, -0.5 * (cx - 2) + 0.866 * 12.6,
          0, 0.5, 0.866, 0.5 * (cy + 2) + 0.866 * 12.6, 0, -0.5, 0.866, -0.5 * (cy - 2) + 0.866 * 12.6], [cx, cy, 11], 6, m);
      });
      S.dot([cx - 1, cy - 1, 12.8], gl ? hx("#ffffff") : m[4], 3);
      if (gl) S.dot([cx + 1, cy + 1, 12.8], m[4], 3);
    }
    // 蓋（奥の蝶番で開く）
    S.push(Rx(1.85), [0, -B, 10]);
    S.box(0, 0, 11.4, A, B, 1.6, (x, y, z, ax, ay, az) => {
      if (az < -0.5) {
        const d = x + y * 0.8 - sweep;
        if (Math.abs(x) > A - 2.2 || Math.abs(y) > B - 2.2) return brassL;
        if (d > 0 && d < 4) return F("#fffbe0");
        if ((d >= 4 && d < 7) || (d > -9 && d < -7)) return F("#ffe89a");
        return inner;
      }
      return brass;
    });
    S.pop();
    for (const x of [-13, 13]) S.chain([[x - 3, -B - 0.5, 10], [x + 3, -B - 0.5, 10]], 1.3, 1.3, dark);
    S.box(0, B + 0.8, 7.5, 3.6, 1, 2, brassL);
    S.tw(t, 4, [-20, -22, 33]);
    S.tw(t, 26, [23, 13, 10]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_brass_watercolor_tin_iso;
},
function(){
const antique_map_flat_file_iso = (() => {
  // 大地図を平らに収める幅広浅引出し棚　12fps・48コマ
  const K = 0.625, OX = 45, OY = 56;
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
  const wal = R("#7a4428", 0.55), walL = R("#9c5c34", 0.45), walD = R("#52291c", 0.45), brass = R("#e6b844", 0.55);
  const paper = R("#ecd8a8", 0.3), ink = R("#8a6438", 0.3), sea = R("#9cc0b4", 0.35), land = R("#c9b060", 0.35), redI = R("#b8402c", 0.3);

  function build(t, S) {
    const u = (t / N + 0.5) % 1;
    const open = u < 0.12 ? 0 : u < 0.36 ? (1 - Math.cos((u - 0.12) / 0.24 * Math.PI)) / 2 : u < 0.74 ? 1 : u < 0.96 ? (1 + Math.cos((u - 0.74) / 0.22 * Math.PI)) / 2 : 0;
    const A = 27, B = 17;
    for (const [x, y] of [[-23, -13], [23, -13], [-23, 13], [23, 13]]) S.cyl(x, y, 0, 7, 1.8, 3, walD);
    S.box(0, 0, 8, A + 0.8, B + 0.8, 2, walL);
    S.box(0, 0, 27, A, B, 17, (x, y, z, ax, ay, az) => {
      if (ay > 0.5) {
        const r = (z - 10.5) / 5.5;
        if (Math.abs(x) > A - 2 || z > 43 || (r % 1) < 0.16) return walD;
        return wal;
      }
      if (ax > 0.5) { const e = Math.max(Math.abs(y) - (B - 4), Math.abs(z - 27) - 13); return e < 0 ? wal : e < 1.3 ? walD : walL; }
      return wal;
    });
    S.box(0, 0, 45.4, A + 1.6, B + 1.6, 1.5, (x, y, z, ax, ay, az) => (az > 0.5 ? (((x * 0.25 + Math.sin(y * 0.5) * 1.4 + 40) % 4) < 0.7 ? wal : walL) : walD));
    // 六段の浅引き出し（上から二段目が開く）
    for (let i = 0; i < 6; i++) {
      const z = 13.3 + i * 5.5, pull = i === 4 ? open * 19 : 0;
      const front = (x, y, zz, ax, ay, az) => (az > 0.5 ? walD : ay > 0.5 && (Math.abs(x) > A - 3.4 || Math.abs(zz - z) > 1.5) ? walL : wal);
      S.top(() => S.box(0, B + pull, z, A - 2, 1.2, 2.3, front));
      for (const x of [-11, 11]) S.top(() => {
        S.box(x, B + pull + 1.8, z, 4.6, 0.9, 1.1, brass);
        S.box(x, B + pull + 1.4, z + 0.6, 2.2, 0.7, 1.4, brass);
      });
      if (pull > 1) {
        const y0 = B + pull - 1.2;
        S.box(0, (B + y0) / 2, z - 1.6, A - 2.6, (y0 - B) / 2, 0.6, walD);
        for (const s of [-1, 1]) S.box(s * (A - 2.6), (B + y0) / 2, z - 0.2, 0.9, (y0 - B) / 2, 1.6, walL);
        // 古地図
        S.box(0, (B + y0) / 2, z + 0.1, A - 6, (y0 - B) / 2, 0.8, (x, y, zz, ax, ay, az) => {
          if (az < 0.5) return paper;
          const w = y - pull - B + 19;
          const d1 = Math.hypot(x + 9, (w - 11) * 1.3) + Math.sin(x * 0.9 + w) * 1.4, d2 = Math.hypot((x - 9) * 0.8, w - 7) + Math.sin(w * 1.2 - x * 0.5) * 1.5;
          if (Math.abs(x) > A - 7.6) return ink;
          if (d1 < 6 || d2 < 6.4) return land;
          if (d1 < 7.4 || d2 < 7.8) return ink;
          if (Math.abs(x - 1 - Math.sin(w * 0.5) * 2) < 0.8 && (w | 0) % 3) return redI;
          if (Math.hypot(x - 15, w - 13) < 2.6) return redI;
          return ((x + 60) % 9 < 0.8 || (w + 60) % 7 < 0.8) ? sea : paper;
        });
      }
    }
    // 天板の小物
    S.chain([[-20, -6, 49], [-4, -10, 49]], 2.5, 2.5, (k) => (k < 0.1 || k > 0.9 ? ink : paper));
    S.cyl(13, -3, 46.8, 48.5, 5.5, 5.5, brass);
    S.cyl(13, -3, 48.5, 49.3, 4, 4, sea);
    S.line([11, -3, 49.6], [15, -3, 49.6], hx("#b8402c"), 4);
    S.tw(t, 2, [13, -3, 50]);
    S.tw(t, 24, [-11, B + 2, 30]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return antique_map_flat_file_iso;
},
function(){
const vintage_wire_recorder_iso = (() => {
  // 極細鋼線を巻き取る古典ワイヤー録音機　12fps・48コマ
  const K = 0.693, OX = 40, OY = 49;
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
  const green = R("#3c6a4c", 0.55), greenL = R("#5a8c66", 0.45), greenD = R("#27483a", 0.45), silver = R("#c6ceda", 0.55), silverD = R("#8890a4", 0.5);
  const black = R("#33303e", 0.5), brass = R("#d9a83c", 0.55), cream = R("#efe4c4", 0.35), lamp = R("#ff3a30", 0.25), lampOff = R("#7a2030", 0.4);
  const WIRE = hx("#f0f4ff"), WIRE2 = hx("#8a92ac");

  function reel(S, cx, cy, ang) {
    S.cyl(cx, cy, 24, 26, 2.4, 2.4, black);
    S.top(() => S.cyl(cx, cy, 26, 29, 11.5, 11.5, (x, y, z, ax, ay, az) => {
      if (az < 0.5) return Math.abs(z - 27.5) < 0.7 ? black : silver;
      const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) - ang;
      if (d > 9.6) return silver;
      if (d < 2) return brass;
      if (d < 3.6) return silver;
      const sector = ((a / TAU * 3) % 1 + 1) % 1;
      if (sector < 0.5) return d < 8.6 ? black : silverD;
      return ((d * 1.4) | 0) % 2 ? silver : silverD;
    }));
    S.cyl(cx, cy, 29, 31.5, 1.8, 1.4, brass);
  }
  function build(t, S) {
    const spin = t * TAU / 3 / N * 4;
    S.box(0, 0, 3, 28, 19, 3, greenD);
    S.box(0, 0, 14, 29, 20, 8.5, (x, y, z, ax, ay, az) => {
      if (az > 0.5) return Math.abs(x) > 27 || Math.abs(y) > 18 ? silver : greenL;
      if (ay > 0.5 && x > -25 && x < -3 && z > 8 && z < 20) return ((z * 0.9) % 2.6) < 1.1 ? black : cream;
      return z > 20.6 || z < 7.2 ? silverD : green;
    });
    reel(S, -14, -5, spin);
    reel(S, 14, -5, spin);
    // ヘッドと案内柱
    S.box(0, 9, 26, 5, 3.6, 3.6, (x, y, z, ax, ay, az) => (az > 0.5 ? silver : z > 27.5 ? brass : black));
    for (const x of [-10, 10]) { S.cyl(x, 10, 22.5, 30, 1.4, 1.4, silver); S.ball([x, 10, 30], 1.8, brass); }
    // 鋼線
    const run = [[-21, 3, 28], [-10, 11.2, 28], [0, 12.8, 28], [10, 11.2, 28], [21, 3, 28]];
    for (let i = 1; i < run.length; i++) {
      const p = run[i - 1], q = run[i];
      for (let j = 0; j < 8; j++) {
        const k = j / 8, m = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, 28.4];
        S.line(m, [p[0] + (q[0] - p[0]) * (k + 0.125), p[1] + (q[1] - p[1]) * (k + 0.125), 28.4], (j + i * 8 - Math.floor(t / 2) + 96) % 6 < 3 ? WIRE : WIRE2, 5);
      }
    }
    // 前面の操作部
    for (const x of [4, 12]) {
      S.ell(x, 20.5, 14, 3.3, 2.2, 3.3, black);
      S.line([x, 22.8, 14], [x + 1.8 * Math.sin(x + Math.sin(t * TAU / N) * 0.8), 22.8, 14 + 2.4 * Math.cos(x + Math.sin(t * TAU / N) * 0.8)], hx("#fff4d0"), 4);
    }
    const on = (t % 24) < 14;
    S.ell(21.5, 20.5, 16, 2.6, 2, 2.6, on ? lamp : lampOff);
    if (on) S.star([21.5, 22.5, 16.5], (t % 24) < 7 ? 2 : 1, hx("#ff8070"));
    // 録音レベル計
    S.box(29.2, 0, 14, 0.6, 9, 5, (x, y, z) => (Math.abs(y) > 7.8 || Math.abs(z - 14) > 3.8 ? brass : cream));
    S.line([30.2, 0, 11], [30.2, -3.5 + 5 * Math.abs(Math.sin(t * TAU / 16)), 17], hx("#b02820"), 4);
    S.tw(t, 10, [-21, -11, 30]);
    S.tw(t, 33, [21, -3, 30]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_wire_recorder_iso;
},
function(){
const bus_overhead_pantograph_iso = (() => {
  // バスを上から充電する青い急速充電門　12fps・48コマ
  const K = 0.64, OX = 44, OY = 52;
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
  const blue = R("#2468d0", 0.55), blueL = R("#48a0ee", 0.4), silver = R("#c8d2de", 0.55), dark = R("#3a3c54", 0.45), white = R("#eef2f8", 0.35);
  const glass = R("#4a78a8", 0.45), glassL = R("#9cd0ee", 0.3), green = R("#3cb878", 0.45), tire = R("#2c2838", 0.45), hub = R("#b8c0cc", 0.5), road = R("#7a7c94", 0.45), yellow = R("#f6c832", 0.45);
  const Z = hx("#8ff0ff"), Z2 = hx("#2aa8f0");

  function build(t, S) {
    const a = t * TAU / N, down = 0.5 - 0.5 * Math.cos(a); // 0=上 1=接触
    // 路面
    S.box(0, 6, -1, 35, 19, 1, (x, y, z, ax, ay, az) => (az > 0.5 ? (y > 21.5 && y < 23 ? yellow : road) : dark));
    // バス
    const bus = (x, y, z, ax, ay, az) => {
      if (az > 0.5) return Math.abs(x) > 26 || Math.abs(y - 10) > 9.5 ? silver : white;
      if (ay > 0.5) {
        if (z > 11 && z < 19) {
          if (x > 17 && x < 24) return dark;
          return ((x + 40) % 10) < 1.4 || Math.abs(x) > 26 ? white : ((x + z + 60) % 17 < 3 ? glassL : glass);
        }
        if (x > 17 && x < 24 && z <= 11) return Math.abs(x - 20.5) < 0.6 ? dark : glass;
        return z < 8 ? green : z < 9.4 ? blueL : white;
      }
      if (ax > 0.5) return z > 11 && z < 20 && Math.abs(y - 10) < 9 ? (y - 10 + z > 18 ? glassL : glass) : z < 8 ? green : (z < 10 && Math.abs(Math.abs(y - 10) - 7) < 1.6 ? yellow : white);
      return white;
    };
    S.box(0, 10, 13, 28, 11, 10, bus);
    for (const x of [-17, 15]) {
      S.ell(x, 21, 4, 5.4, 2.2, 5.4, tire);
      S.ell(x, 23, 4, 2.4, 1, 2.4, hub);
    }
    S.box(0, 10, 24, 10, 6, 1, dark);
    S.box(0, 8, 25.6, 8, 1, 0.8, silver);
    S.box(0, 13, 25.6, 8, 1, 0.8, silver);
    // 逆L字の充電門（奥の柱から前へ腕を張り出す）
    S.box(-3, -13, 2, 7, 6, 2, silver);
    S.box(-3, -13, 29, 3.6, 3.4, 25, (x, y, z) => (z > 14 && z < 20 ? blueL : z > 21 && z < 23 ? white : blue));
    S.box(-3, -0.5, 55, 3.6, 16, 2.8, blue);
    S.box(-3, 10, 58.4, 5, 7, 1, blueL);
    S.ell(-3, -13, 59, 2.6, 2.6, 2.4, (t % 24) < 12 ? green : blueL);
    // パンタグラフ
    const head = 45 - down * 17, mid = (52 + head) / 2, spread = 4 + Math.sqrt(Math.max(0, 196 - (52 - head) * (52 - head))) * 0.55;
    S.top(() => {
      for (const x of [-7, 4]) {
        S.chain([[x, 10, 52.5], [x, 10 - spread, mid], [x, 10, head + 1.5]], 1.15, 1.15, silver, 0.8);
        S.chain([[x, 10, 52.5], [x, 10 + spread, mid], [x, 10, head + 1.5]], 1.15, 1.15, silver, 0.8);
      }
      S.chain([[-8, 10 - spread, mid], [5, 10 - spread, mid]], 0.9, 0.9, dark);
      S.chain([[-8, 10 + spread, mid], [5, 10 + spread, mid]], 0.9, 0.9, dark);
    });
    S.box(-1.5, 10, head, 9, 6, 1.2, (x, y, z, ax, ay, az) => (az > 0.5 ? silver : yellow));
    // 蒼い電力光
    if (down > 0.55) {
      for (let i = 0; i < 4; i++) {
        const p = [[-10, 14, head - 1], [8, 14, head - 1], [-2, 17, head - 1], [9, 6, head - 1]][i];
        if ((t + i * 2) % 6 < 3) S.star(p, down > 0.9 ? 3 : 2, Z2);
        const dir = i % 2 ? 1 : -1;
        S.fx(p, Z, dir * 2, 2); S.fx(p, Z, dir * 3, 3); S.fx(p, Z2, dir * 2, 4); S.fx(p, Z, dir * 4, 5);
      }
    } else if ((t % 12) < 6) S.star([-2, 16, head], 2, Z2);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bus_overhead_pantograph_iso;
},
function(){
const pythagorean_water_wheel_iso = (() => {
  // 水量で三平方を示す回転水槽盤　12fps・48コマ
  const K = 0.769, OX = 40, OY = 36;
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
  const wood = R("#c08048", 0.55), woodD = R("#7c4a2a", 0.5), woodL = R("#e0a866", 0.4), tri = R("#f6cc3c", 0.45), frame = R("#e8f4fc", 0.3);
  const empty = R("#b4d4e8", 0.35), water = R("#2290e8", 0.45), surf = R("#a0e8ff", 0.25), brass = R("#d9a83c", 0.55), dark = R("#4c3a52", 0.45);

  // 直角三角形（辺9:12:15）。0度で斜辺が下、直角の頂点が上
  const Pa = [-12.5, -5], Pb = [12.5, -5], Pc = [-3.5, 7];
  const squares = [
    { q: [Pa, Pb, [12.5, -30], [-12.5, -30]], hyp: true },
    { q: [Pc, Pa, [Pa[0] - 12, Pa[1] + 9], [Pc[0] - 12, Pc[1] + 9]] },
    { q: [Pb, Pc, [Pc[0] + 12, Pc[1] + 16], [Pb[0] + 12, Pb[1] + 16]] }
  ];
  function build(t, S) {
    S.push(Rz(-0.48)); // 盤の面を少し手前へ向ける
    const u = t / N, ease = (k) => (1 - Math.cos(Math.max(0, Math.min(1, k)) * Math.PI)) / 2;
    // 半回転→水が流れる→半回転→水が戻る
    const rot = Math.PI * (ease(u / 0.22) + ease((u - 0.5) / 0.22));
    const big = u < 0.22 ? 1 - ease(u / 0.22) * 0 : u < 0.5 ? 1 - ease((u - 0.24) / 0.22) : u < 0.72 ? 0 : ease((u - 0.74) / 0.22);
    const hypFill = 1 - big; // 大辺の水量
    // 支柱
    S.box(0, -9, -37, 17, 9, 2.4, woodD);
    for (const x of [-7, 7]) S.box(x, -8, -18, 2.4, 2, 19, wood);
    S.box(0, -7, 0, 10, 2, 3, woodD);
    S.push(Ry(rot), [0, 0, 0]);
    S.prism(1, -5, -1.5, Array.from({ length: 24 }, (_, i) => [Math.cos(i * TAU / 24) * 30, Math.sin(i * TAU / 24) * 30]), (x, y, z, ax, ay) => {
      if (ay < 0.5) return woodD;
      const d = Math.hypot(x, z);
      return d > 27.5 ? woodD : d > 25.8 ? brass : woodL;
    });
    S.pop();
    for (const sq of squares) {
      const q = sq.q, fill = sq.hyp ? hypFill : 1 - hypFill;
      // 回転後の高さで水面を決める
      const hs_ = q.map(p => -p[0] * Math.sin(rot) + p[1] * Math.cos(rot));
      const lo = Math.min(...hs_), hi = Math.max(...hs_), level = lo + (hi - lo) * fill;
      let cx = 0, cz = 0;
      for (const p of q) { cx += p[0] / 4; cz += p[1] / 4; }
      const inner = q.map((p, i) => [p, q[(i + 1) % 4]]);
      const mat = (x, y, z, ax, ay) => {
        for (const [a, b] of inner) {
          const d = Math.abs((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (d < 1.25) return frame;
        }
        if (ay < 0.5) return frame;
        const h = -x * Math.sin(rot) + z * Math.cos(rot);
        if (fill > 0.01 && h < level) return h > level - 1.7 && fill < 0.99 ? surf : water;
        return empty;
      };
      S.push(Ry(rot), [0, 0, 0]);
      S.top(() => S.prism(1, -1.5, 1.6, q, mat));
      S.pop();
    }
    S.push(Ry(rot), [0, 0, 0]);
    S.top(() => S.prism(1, -1.5, 2.4, [Pa, Pb, Pc], tri));
    S.ell(-3.5, 4, 1, 2.6, 2, 2.6, brass);
    // 直角の印
    S.path([[-5.9, 3.8, 3.8], [-2.7, 1.4, 3.8], [-0.3, 4.6, 3.8]], hx("#8a3a18"), 3);
    S.pop();
    if (u > 0.26 && u < 0.46) for (let i = 0; i < 3; i++) { const k = ((t + i * 2) % 6) / 6; S.dot([-6 + i * 6, 4, 5 - k * 10], hx("#d8f6ff"), 6); }
    S.tw(t, 20, [-8, 4, -16]);
    S.tw(t, 44, [12, 4, 14]);
    S.pop();
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pythagorean_water_wheel_iso;
},
function(){
const ui_crafting_quality_star_iso = (() => {
  // 出来栄えを示す虹色の品質星枠UI　12fps・48コマ
  const K = 0.795, OX = 39, OY = 37;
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
  const gold = R("#e6ac2c", 0.6), goldL = R("#ffd85a", 0.45), goldD = R("#a66a18", 0.5), navy = R("#2c2a62", 0.45), navyL = R("#463c8c", 0.4), gem = R("#e0344c", 0.5);
  const hues = ["#38a8ff", "#4c6cf4", "#9a54e8", "#f04ca0", "#ff6a3c", "#ffc828", "#48d06a", "#28c8d0"].map(h => R(h, 0.4));
  const RAY = hx("#ffe878"), RAY2 = hx("#f0a828");

  const dia = (r) => [[0, -r * 1.05], [r, 0], [0, r * 1.05], [-r, 0]];
  function star(S, cz, R0, depth, y, mat, ang) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + ang, r = i % 2 ? R0 * 0.46 : R0; pts.push([Math.sin(a) * r, cz + Math.cos(a) * r]); }
    S.grp(() => {
      for (let i = 0; i < 10; i += 2) S.prism(1, y, y + depth, [[0, cz], pts[(i + 9) % 10], pts[i], pts[(i + 1) % 10]], mat);
    });
  }
  function build(t, S) {
    const a = t * TAU / N, bob = Math.sin(a) * 0.8;
    S.push(mul(Rz(-Math.PI / 4 + 0.32), Rx(0.06)), [0, 0, 0], [0, 0, bob]);
    S.prism(1, -6, 0, dia(31), (x, y, z, ax, ay) => {
      const d = Math.abs(x) + Math.abs(z) / 1.05;
      if (ay < 0.5) return goldD;
      return d > 28.6 ? goldD : d > 25.4 ? goldL : gold;
    });
    S.top(() => S.prism(1, 0, 1.4, dia(23.5), (x, y, z) => {
      const d = Math.abs(x) + Math.abs(z) / 1.05;
      if (d > 21) return goldD;
      const ray = ((Math.atan2(x, z) * 12 / TAU - t / 12) % 1 + 1) % 1;
      return ray < 0.4 ? navyL : navy;
    }));
    for (const [x, z] of [[0, 28], [28, 0], [-28, 0], [0, -28]]) S.ell(x, 0.6, z, 2.8, 2, 2.8, gem);
    // 中央の虹色の大星
    const sweep = -30 + ((t * 2) % 96) * 1.3;
    const big = (x, y, z, ax, ay) => {
      const d = x * 0.8 + z * 0.6 - sweep;
      const h = hues[((Math.floor((Math.atan2(x, z - 2) / TAU) * 8 + t / 6) % 8) + 8) % 8];
      if (d > 0 && d < 2.6) return F("#ffffff");
      if (ay > 0.5 && Math.hypot(x, z - 2) < 5) return F("#fff8d8");
      return ay > 0.5 && Math.hypot(x, z - 2) < 8 ? [h[2], h[3], h[4], h[4], h[4]] : h;
    };
    S.top(() => star(S, 2, 17.5, 4, 2.4, big, Math.sin(a) * 0.14));
    S.pop();
    // 三つの小星
    const small = [[-10, 13, -20], [0, 17, -25], [13, 9, -18]];
    for (let i = 0; i < 3; i++) {
      const p = [[-11, 17, -21], [4, 14, -27], [17, -2, -19]][i];
      const k = 1 + 0.18 * Math.max(0, Math.sin(a * 2 - i * 2.1));
      S.push(Rz(-Math.PI / 4 + 0.32), p);
      S.top(() => {
        const pts = [];
        for (let j = 0; j < 10; j++) { const an = j * Math.PI / 5, r = (j % 2 ? 3.1 : 6.6) * k; pts.push([p[0] + Math.sin(an) * r, p[2] + Math.cos(an) * r]); }
        S.grp(() => { for (let j = 0; j < 10; j += 2) S.prism(1, p[1], p[1] + 2.6, [[p[0], p[2]], pts[(j + 9) % 10], pts[j], pts[(j + 1) % 10]], goldL); });
      });
      S.pop();
      S.tw(t, i * 16, [p[0] - 2, p[1] + 3, p[2] + 3]);
    }
    for (let i = 0; i < 6; i++) {
      const an = i * TAU / 6 + 0.5, u = ((t + i * 5) % 16) / 16;
      for (let k = 0; k < 4; k++) {
        const r = 30 + u * 5 + k * 1.6;
        S.fx([0, 0, 0], k < 2 ? RAY : RAY2, Math.round(Math.cos(an) * r * K), Math.round(Math.sin(an) * r * K));
      }
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_crafting_quality_star_iso;
},
function(){
const harbor_trash_skimmer_iso = (() => {
  // 網かごで海面を掃除する港の清掃船　12fps・48コマ
  const K = 0.625, OX = 38, OY = 48;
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
  const aqua = R("#22b4d8", 0.55), aquaL = R("#6cdcee", 0.4), white = R("#eef4f8", 0.35), deck = R("#c2ced8", 0.45), dark = R("#2e3650", 0.45);
  const silver = R("#b6c2d0", 0.55), silverD = R("#6c7890", 0.45), glass = R("#3c6c9c", 0.45), red = R("#e84a38", 0.45), yellow = R("#f6c834", 0.45);
  const bottle = R("#58c070", 0.45), can = R("#e0e4ee", 0.45), bag = R("#f08ac0", 0.4), foam = R("#d8f4ff", 0.3), sea = R("#58a8e0", 0.45);

  function hull(S, cy) {
    S.grp(() => {
      S.prism(2, 0, 8, [[-31, cy - 5], [20, cy - 5], [31, cy], [20, cy + 5], [-31, cy + 5]], (x, y, z) => (z > 6.6 ? white : z < 2.6 ? dark : z < 3.8 ? white : aqua));
    });
  }
  function build(t, S) {
    const a = t * TAU / N, bob = Math.sin(a * 2) * 0.9, run = (t % 12) / 12;
    S.push(Rz(0), [0, 0, 0], [0, 0, bob]);
    hull(S, -13);
    hull(S, 13);
    S.box(-14, 0, 9.4, 17, 15, 1.6, (x, y, z, ax, ay, az) => (az > 0.5 ? deck : aquaL));
    // 操舵室
    S.box(-20, -2, 19, 9, 10, 8.5, (x, y, z, ax, ay, az) => {
      if (ay > 0.5 || ax > 0.5) {
        const u = ay > 0.5 ? x + 20 : y + 2;
        if (z > 18 && z < 25) return Math.abs(u) > 7.6 || Math.abs(u) < 0.7 ? white : ((u + z + 40) % 11 < 2 ? aquaL : glass);
        if (z < 14) return aqua;
      }
      return white;
    });
    S.box(-20, -2, 29, 11, 12, 1.5, (x, y, z, ax, ay, az) => (az > 0.5 ? aquaL : aqua));
    S.cyl(-22, -4, 30, 36, 1.1, 1.1, silver);
    S.ball([-22, -4, 37], 2.2, (t % 16) < 8 ? red : yellow);
    // 集めたごみ
    S.box(-2, -8, 13, 3, 3, 2.4, bag);
    S.chain([[-3, 6, 12.5], [2, 9, 12.5]], 2.2, 2.2, bottle);
    S.cyl(-4, -1, 11, 15, 2.2, 2.2, can);
    // 斜めの銀色ベルト網かご
    const x0 = 3, z0 = 12.5, x1 = 34, z1 = 1;
    const belt = (x, y, z, ax, ay, az) => {
      if (Math.abs(y) > 8.6) return silver;
      const k = ((x + run * 6.4 + 64) % 6.4), m = ((y + 40) % 4.4);
      if (k < 1.7) return silver;
      return m < 1 ? silverD : dark;
    };
    S.top(() => S.prism(1, -10, 10, [[x0, z0 - 2], [x0, z0], [x1, z1 + 2], [x1, z1]], belt));
    for (const s of [-1, 1]) S.top(() => {
      S.chain([[x0, s * 10.6, z0 + 3], [x1, s * 10.6, z1 + 4.5]], 1.2, 1.2, yellow, 0.9);
      for (let i = 0; i < 4; i++) { const k = i / 3, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; S.chain([[x, s * 10.6, z], [x, s * 10.6, z + 3.5 - k]], 0.8, 0.8, yellow, 0.8); }
    });
    // ベルト上のごみ
    for (let i = 0; i < 2; i++) {
      const k = 1 - ((t + i * 24) % 48) / 48, x = x0 + 2 + (x1 - x0 - 3) * k, z = z0 + (z1 - z0) * k + 3.4;
      if (i) S.chain([[x, -4, z], [x + 1.5, -1, z]], 2, 2, bottle); else S.box(x, 3, z, 2.2, 2.2, 1.8, can);
    }
    S.pop();
    // 波しぶき
    for (let i = 0; i < 10; i++) {
      const k = ((t + i * 7) % 16) / 16, side = i % 2 ? 1 : -1;
      const x = 34 - (i % 5) * 3 + k * 2, y = side * (14 + k * 7 + (i % 3)), z = Math.sin(k * Math.PI) * (6 + i % 4);
      S.ball([x, y, z], k < 0.7 ? 1.7 : 1.1, i % 3 ? sea : foam);
    }
    for (let i = 0; i < 9; i++) {
      const k = ((t + i * 16 / 3) % 48) / 48;
      for (const y of [-21, 21]) S.line([28 - i * 7, y + (i % 2) * 1.5, -1], [28 - i * 7 - 4, y + (i % 2) * 1.5, -1], (i + Math.floor(t / 4)) % 3 ? hx("#4890d0") : hx("#a8e4ff"), 1);
    }
    S.tw(t, 9, [-12, 8, 30]);
    S.tw(t, 30, [20, -10, 12]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_trash_skimmer_iso;
},
function(){
const japanese_miso_kura_iso = (() => {
  // 白漆喰と黒腰壁の老舗の味噌蔵　12fps・48コマ
  const K = 0.651, OX = 43, OY = 54;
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
  const white = R("#f4efe4", 0.34), black = R("#383648", 0.5), board = R("#46363a", 0.5), boardL = R("#64505a", 0.4), tile = R("#4a4c62", 0.55), tileL = R("#767a96", 0.45);
  const stone = R("#8c8894", 0.45), stoneD = R("#625e70", 0.4), sugi = R("#8a8a3a", 0.55), sugiL = R("#aaa648", 0.45), barrel = R("#b87a42", 0.55), hoop = R("#5a5a50", 0.4), miso = R("#a85a24", 0.45), trunk = R("#6a4430", 0.4), indigo = R("#2c3c74", 0.45);

  const A = 23, B = 16;
  function build(t, S) {
    const sway = Math.sin(t * TAU / N) * 1.3;
    S.box(0, 4, -2, A + 5, B + 9, 2, (x, y, z, ax, ay, az) => (az > 0.5 ? (((x + 60) % 9 < 0.8 || (y + 60) % 9 < 0.8) ? stoneD : stone) : stoneD));
    S.box(0, 0, 2, A + 1, B + 1, 2, stone);
    const wall = (x, y, z, ax, ay, az) => {
      const u = ay > 0.5 ? x : y, W = ay > 0.5 ? A : B;
      if (z < 18) {
        if (z > 16.4 || Math.abs(u) > W - 1.4) return black;
        if (ay > 0.5 && u > -8 && u < 5 && z < 15) return u > -6.6 && u < 3.6 && z < 13.6 ? (z > 8 ? (Math.abs(u + 1.5) < 0.8 || Math.abs(z - 11) < 0.5 ? white : indigo) : black) : black;
        return ((u + 60) % 4.6) < 1.2 ? boardL : board;
      }
      if (z < 19.4) return black;
      if (ay > 0.5 && Math.abs(Math.abs(x) - 12) < 4 && z > 23 && z < 31) {
        const du = Math.abs(Math.abs(x) - 12);
        return du > 2.6 || z > 29.6 || z < 24.4 || du < 0.6 ? black : tileL;
      }
      return white;
    };
    S.box(0, 0, 19, A, B, 15, wall);
    // 切妻の漆喰と瓦屋根（棟はx方向）
    S.prism(0, -A, A, [[-B, 34], [B, 34], [0, 47]], (x, y, z, ax) => (Math.abs(ax) > 0.5 ? (Math.hypot(y, z - 39) < 2.8 ? black : white) : white));
    const roof = (x, y, z, ax, ay, az) => {
      if (z < 33.6 + 0.6 && Math.abs(y) > B + 3) return ((x + 60) % 4) < 2 ? tileL : black;
      const k = ((x + 60) % 4);
      return k < 1.3 ? tileL : k > 3.1 ? black : tile;
    };
    S.top(() => S.grp(() => {
      for (const s of [-1, 1]) S.prism(0, -A - 4, A + 4, [[s * (B + 5.5), 32], [s * (B + 5.5), 35.4], [0, 51], [0, 47.4]], roof);
    }));
    S.top(() => {
      S.box(0, 0, 51.5, A + 5, 2.2, 2.2, (x) => (((x + 60) % 6) < 1 ? tileL : black));
      for (const s of [-1, 1]) S.box(s * (A + 4.4), 0, 53, 2, 3, 3.4, tile);
    });
    // 軒先の杉玉
    S.line([11 + sway * 0.3, B + 5, 33], [11 + sway, B + 6, 27], hx("#d8c8a0"), 8);
    S.top(() => S.ell(11 + sway, B + 6, 22, 5.8, 5.8, 5.8, (x, y, z) => {
      const n = Math.sin((x - sway) * 2.3 + z * 1.1) + Math.sin(y * 2.1 - z * 2.4);
      return n > 0.7 ? sugiL : n < -1 ? trunk : sugi;
    }));
    // 木桶
    const tub = (x, y, r, h) => S.top(() => S.cyl(x, y, 0, h, r * 0.9, r, (px_, py_, z, ax, ay, az) => {
      if (az > 0.5) return Math.hypot(px_ - x, py_ - y) > r - 1.4 ? barrel : miso;
      if (Math.abs(z - h * 0.25) < 0.9 || Math.abs(z - h * 0.75) < 0.9) return hoop;
      return ((Math.atan2(py_ - y, px_ - x) * 3.8 + 30) % 1) < 0.25 ? trunk : barrel;
    }));
    tub(-17, B + 8, 6.4, 12);
    tub(21, B + 7, 5, 8);
    tub(A + 3.5, -4, 4.4, 8);
    // 白壁の照り
    S.tw(t, 8, [-19, B + 1, 29]);
    S.tw(t, 32, [A + 1, -8, 30]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_miso_kura_iso;
},
function(){
const ceramic_kintsugi_mask_iso = (() => {
  // 金継ぎの稲妻線が輝く白磁の戦仮面　12fps・48コマ
  const K = 0.794, OX = 39, OY = 43;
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
  const white = R("#f2f0f4", 0.36), ivory = R("#ffffff", 0.22), gold = R("#e8ac24", 0.45), goldL = R("#ffd850", 0.3), dark = R("#2e2240", 0.45), red = R("#c4303c", 0.45), redD = R("#801e34", 0.4);
  const lips = R("#b8404c", 0.45);

  // 左の頬から額へ走る稲妻状の継ぎ目
  const veins = [
    [[-18, -5], [-10, -6], [-11, -1], [-3, 0], [-5, 9], [3, 12], [1, 17], [9, 21], [8, 27]],
    [[-10, -6], [-7, -14], [-10, -18]],
    [[3, 12], [12, 13], [19, 9]]
  ];
  const R_EDGE = R("#d4cede", 0.4);
  function build(t, S) {
    const a = t * TAU / N, sweep = -24 + (t % 48) * 1.35;
    S.push(mul(Rz(-Math.PI / 4 + 0.3 + Math.sin(a) * 0.1), Rx(-0.08)), [0, 0, 0], [0, 0, Math.sin(a) * 1.2]);
    // 紐
    for (const s of [-1, 1]) {
      const w = Math.sin(a + s) * 2.4;
      S.chain([[s * 19, -5, 4], [s * 26, -6, -3 + w * 0.4], [s * 24 + w, -5, -14], [s * 27 + w, -5, -23]], 1.7, 1.7, (k) => (k > 0.9 ? goldL : red));
      S.ball([s * 20.5, -2, 4], 2.8, gold);
    }
    const face = (x, y, z) => {
      const ax = Math.abs(x);
      // 仮面の輪郭：額は広く、あごは細く
      const wd = z > 6 ? 19.5 : 19.5 - (6 - z) * 0.65;
      if (ax > wd || (z > 24 && ax > 20 - (z - 24) * 1.6)) return null;
      // 目
      const ey = z - 5 - (ax - 9) * 0.28;
      const eye = ((ax - 9) / 6.2) ** 2 + (ey / 2.7) ** 2;
      if (eye < 1) return dark;
      // 金継ぎ
      let d = 99;
      for (const path of veins) for (let i = 1; i < path.length; i++) {
        const p = path[i - 1], q = path[i], dx = q[0] - p[0], dz = q[1] - p[1];
        const k = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz)));
        d = Math.min(d, Math.hypot(x - p[0] - dx * k, z - p[1] - dz * k));
      }
      if (d < 1.6) { const g = z - sweep; return g > 0 && g < 5 ? F("#fffbe0") : g >= -4 && g < 9 ? goldL : gold; }
      if (eye < 1.75 && ey > 0) return redD;
      if (((ax - 9) / 5.8) ** 2 + ((z - 11.5 + (ax - 9) * -0.3) / 1.5) ** 2 < 1) return red;
      if ((x / 6) ** 2 + ((z + 13 - (x / 6) ** 2 * 1.6) / 2.3) ** 2 < 1) return Math.abs(z + 13 - (x / 6) ** 2 * 1.6) < 0.6 ? dark : lips;
      if (Math.hypot(ax - 2.4, z + 4.6) < 1.1) return dark;
      return Math.abs(ax - wd) < 1.6 ? R_EDGE : white;
    };
    S.ell(0, -3, 5, 21, 9, 27, face);
    // 鼻筋と眉の稜線
    S.chain([[0, 5.8, 5], [0, 7, 0], [0, 7.6, -3]], 1, 2, white);
    S.pop();
    S.tw(t, 4, [-14, 9, 17]);
    S.tw(t, 20, [12, 9, -6]);
    S.tw(t, 36, [3, 8, 29], goldL[2]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_kintsugi_mask_iso;
}
]);
