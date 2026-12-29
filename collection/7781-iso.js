window.pixelBatch("7781-iso",[
function(){
const food_khao_soi_noodle_iso = (() => {
  // パリパリ揚げ麺が山盛りの黄金カオソーイ麺　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.773, OX = 40, OY = 62.023;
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

  const china = ramp("#eef0f6", 0.38), cobalt = ramp("#2e62c0"), curry = ramp("#e89a1c", 0.4), curryL = ramp("#f8c23c", 0.3), oil = ramp("#d8481c"),
    noodle = ramp("#f4c65a", 0.46), noodleD = ramp("#dc9830", 0.5), onion = ramp("#a43c8a"), limeS = ramp("#5cb432"), limeF = ramp("#d4ee7c", 0.3), herb = ramp("#3c9a44"), chili = ramp("#d8322a");
  function scene(t) {
    cyl(0, 0, 0, 4, 13, 14, cobalt);
    bowl(0, 0, 3, 23, 17, 31, 3.2, 18, china, (x, y, z, a, b, c, inner) => {
      if (inner) {
        if (c < 0.9) return china;
        const s = Math.sin(x * 0.31 + Math.sin(y * 0.22 + t * TAU / 48) * 2) + Math.sin(y * 0.27 - x * 0.1);
        return s > 1.15 ? oil : s < -1 ? curryL : curry;
      }
      if (z > 22.4) return cobalt;
      if (z > 20.6) return china;
      if (z > 17.4) return cobalt;
      const q = mod(Math.atan2(y, x) * 24, 12);
      if (z > 9 && z < 15 && Math.hypot(q - 6, z - 12) < 3.4) return Math.hypot(q - 6, z - 12) < 1.4 ? china : cobalt;
      return Math.abs(z - 6.5) < 0.8 ? cobalt : china;
    });
    for (let i = 0; i < 26; i++) {
      const q = hash(i) * TAU, r = hash(i + 50) * 14 * (1 - i / 60), z = 20 + i * 0.66 + hash(i + 9) * 2;
      const x = -4 + Math.cos(q) * r, y = -4 + Math.sin(q) * r, d = hash(i + 77) * TAU, l = 5 + hash(i + 3) * 4;
      const pts = curve([x - Math.cos(d) * l, y - Math.sin(d) * l, z - 2], [x + Math.sin(d) * 4, y - Math.cos(d) * 4, z + 3], [x + Math.cos(d) * l, y + Math.sin(d) * l, z - 1 + hash(i + 5) * 3], 3);
      edge(() => chain(pts, 1.9, 1.9, i % 3 === 0 ? noodleD : noodle));
    }
    edge(() => {
      chain(curve([6, 4, 23], [14, -3, 29], [18, 7, 23], 6), 2, 1.6, onion);
      chain(curve([0, 12, 22], [5, 18, 27], [11, 13, 22], 6), 1.8, 1.5, onion);
      chain(curve([8, -6, 26], [13, -12, 31], [19, -5, 25], 6), 1.7, 1.4, onion);
    });
    edge(() => xf(mul(rz(0.3), rx(-0.5)), [-9, 17, 25], null, () => {
      ell(-9, 17, 25, 9.5, 4.6, 7, limeS, (x, y, z, a, b) => {
        if (y < 18.6) return limeS;
        const u = x + 9, v = z - 25, r = Math.hypot(u / 9.5, v / 7);
        if (r > 0.82) return limeS;
        return mod(Math.atan2(v, u) * 7, TAU) < 1.1 || r < 0.18 ? china : limeF;
      });
    }));
    for (let i = 0; i < 7; i++) {
      const x = -3 + (hash(i + 200) - 0.5) * 17, y = -2 + (hash(i + 220) - 0.5) * 17;
      edge(() => ell(x, y, 34 - Math.hypot(x + 3, y + 2) * 0.55, 2.4, 1.6, 1.2, i < 4 ? herb : chili));
    }
    steam([-20, 8, 30], 18, t, 0);
    steam([0, -22, 36], 20, t, 1);
    steam([22, -12, 26], 15, t, 2);
    twinkle(t, 14, [14, 12, 21], "#fff2a0", 2);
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
return food_khao_soi_noodle_iso;
},
function(){
const outdoor_pingpong_stone_iso = (() => {
  // 鉄網ネットが付いた公園の石製卓球台　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.68, OX = 40, OY = 49.86;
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

  const stone = ramp("#b9bccb", 0.44), stoneD = ramp("#8f91a6"), paint = ramp("#ffffff", 0.2), iron = ramp("#a4aac4", 0.55), ironD = ramp("#3c3854", 0.4);
  const grass = ramp("#63ac40"), grassD = ramp("#43883a"), paver = ramp("#cbb795", 0.4), white = ramp("#fdfdf8", 0.3);
  function scene(t) {
    const q = t / 48 * TAU, bx = -20 * Math.cos(q), by = -3 * Math.cos(q) + 2, bz = 27.5 + Math.abs(Math.sin(q)) * 19;
    box(0, 0, 1.2, 31, 20, 1.2, paver, (x, y, z, a, b, c) => c > 0.9 && (mod(x, 14) < 1 || mod(y + (mod(Math.floor(x / 14), 2) ? 7 : 0), 15) < 1) ? stoneD : paver, 1);
    for (let i = 0; i < 16; i++) {
      const x = (i % 2 ? 1 : -1) * (18 + hash(i) * 11), y = hash(i + 20) * 34 - 17;
      cyl(x, y, 2, 5 + hash(i + 4) * 2, 1.6, 0.2, i % 3 ? grass : grassD);
    }
    for (const x of [-19, 19]) {
      box(x, 0, 4, 5, 12, 2, stoneD, null, 1);
      box(x, 0, 13, 2.6, 9.5, 8, stoneD, null, 1);
    }
    edge(() => box(0, 0, 23, 30, 18, 3, stone, (x, y, z, a, b, c) => {
      if (c < 0.9) return mod(x * 3 + y * 5 + z * 7, 23) < 2 ? stoneD : stone;
      const d = Math.hypot(x - bx, (y - by) * 1.1);
      if (d < 2.4 + (46 - bz) * 0.07) return stoneD;
      if ((Math.abs(Math.abs(x) - 28) < 0.9 && Math.abs(y) < 17) || (Math.abs(Math.abs(y) - 16) < 0.9 && Math.abs(x) < 29) || (Math.abs(y) < 0.5 && Math.abs(x) < 28)) return paint;
      return mod(Math.floor(x) * 7 + Math.floor(y) * 13, 29) === 0 ? stoneD : stone;
    }, 1));
    edge(() => {
      box(0, 0, 30.5, 0.9, 19, 4.6, iron, (x, y, z) => z > 33.6 || z < 27.2 || Math.abs(y) > 17.4 ? iron : mod(y + z, 5) < 2.6 && mod(y - z, 5) < 2.6 ? ironD : iron);
      for (const y of [-19.5, 19.5]) cyl(0, y, 24, 36.5, 1.5, 1.5, ironD);
    });
    edge(() => ball([bx, by, bz], 3.6, white));
    if (mod(t, 24) < 3) { spark([bx - 5, by + 4, 28], 0, "#ffffff"); spark([bx + 5, by - 4, 28], 0, "#ffffff"); }
    const tr = q - 0.28;
    spark([-20 * Math.cos(tr), -3 * Math.cos(tr) + 2, 27.5 + Math.abs(Math.sin(tr)) * 19], 0, "#d8e4ff");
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
return outdoor_pingpong_stone_iso;
},
function(){
const amber_honeycomb_wall_iso = (() => {
  // 黄金の蜜が滴る六角巣房の洞窟壁タイル　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.756, OX = 40, OY = 60.4;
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

  const wax = ramp("#f0b32c", 0.46), waxD = ramp("#b9701a"), cellA = ramp("#8a3e10", 0.5), cellB = ramp("#5c240c", 0.45), honey = ramp("#f28c14", 0.42), honeyL = ramp("#ffc83c", 0.3), rock = ramp("#7a4a2c"), moss = ramp("#8a6a24");
  const H = 9.6, V = H * 0.866;
  function hexCell(u, v) {
    let best = 1e9, ci = 0, cj = 0, du = 0, dv = 0;
    const j0 = Math.round(v / V);
    for (let j = j0 - 1; j <= j0 + 1; j++) {
      const off = mod(j, 2) * H / 2, i = Math.round((u - off) / H), a = u - off - i * H, b = v - j * V, d = a * a + b * b;
      if (d < best) { best = d; ci = i; cj = j; du = a; dv = b; }
    }
    const e = Math.max(Math.abs(du), Math.abs(du * 0.5 + dv * 0.866), Math.abs(du * 0.5 - dv * 0.866));
    return [e, du, dv, hash(ci * 17 + cj * 31 + 5)];
  }
  function comb(u, v, t) {
    const [e, a, b, h] = hexCell(u, v);
    if (e > H / 2 - 1.2) return b > 1.5 ? honeyL : wax;
    if (h > 0.7) {
      if (Math.hypot(a + 1.4, b - 1.4) < 1.3 + (mod(t + Math.floor(h * 90), 24) < 6 ? 0.6 : 0)) return flat("#fff2ae");
      return e > H / 2 - 2.4 ? waxD : b > 0 ? honeyL : honey;
    }
    if (b > 0.8 || a < -2.6) return cellB;
    return e > H / 2 - 2.4 ? waxD : cellA;
  }
  function scene(t) {
    box(0, 0, 3, 27, 14, 3, rock, (x, y, z) => mod(x * 2 + y * 3 + Math.floor(z) * 5, 17) < 3 ? moss : rock, 2);
    box(0, 0, 29, 25, 11, 23, waxD, (x, y, z, a, b, c) => {
      if (b > 0.9) return comb(x + 2, z - 9, t);
      if (a > 0.9) return comb(y + 1, z - 9, t);
      return comb(x, y + 4, t);
    }, 1.2);
    edge(() => {
      for (let i = 0; i < 9; i++) ball([-24 + i * 6 + hash(i) * 2, -9 + hash(i + 8) * 16, 52], 2.8 + hash(i + 3) * 2, wax);
    });
    for (const [x, z, o] of [[-15, 40, 0], [6, 28, 16], [17, 45, 32]]) {
      const u = mod(t + o, 48) / 48, grow = Math.min(1, u / 0.65), len = 3 + grow * 8;
      edge(() => {
        ell(x, 11.6, z, 4.2, 1.6, 2.4, honey);
        grp(() => {
          cap([x, 12, z], [x, 12.4, z - len], 1.4, honey);
          ball([x, 12.6, z - len], 1.8 + grow * 0.9, honey);
        });
        if (u > 0.65) {
          const f = (u - 0.65) / 0.35;
          ell(x, 12.8, Math.max(3, z - 12 - f * f * (z - 8)), 2.1, 2.1, 2.6, honey);
        }
      });
      spark([x - 0.6, 14, z - len + 1], 0, "#ffffff");
    }
    twinkle(t, 8, [-6, 12, 46], "#fff0a0", 3);
    twinkle(t, 30, [20, 12, 20], "#fff0a0", 3);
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
return amber_honeycomb_wall_iso;
},
function(){
const bg_salt_cave_lamp_hall_iso = (() => {
  // 淡い桃色の岩塩壁が温かく灯る洞窟広間　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.607, OX = 40, OY = 50.321;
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
  // 立体の形は全コマ共通なので、画素ごとの当たり位置と明るさは最初の1回だけ求める
  let geo = null;
  function trace() {
    geo = new Array(LEN).fill(null);
    dep.fill(-1e9);
    prims.forEach((p, pi) => {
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
          if (p.pat && !p.pat(hlx, hly, hlz, nx, ny, nz, inside)) continue;
          let u = nx, v = ny, w = nz;
          if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = (u * LX + v * LY + w * LZ) / LL;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          geo[i] = { p: pi, x: hlx, y: hly, z: hlz, u: nx, v: ny, w: nz, in: inside, l: l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0 };
        }
      }
    });
  }
  function render(t) {
    prims = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = false;
    scene(t);
    buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前から描くと奥の計算を省ける
    if (!geo) trace();
    for (let i = 0; i < LEN; i++) {
      const g = geo[i];
      if (!g) continue;
      const p = prims[g.p], r = p.pat ? p.pat(g.x, g.y, g.z, g.u, g.v, g.w, g.in) : p.mat;
      col[i] = r[g.l]; lin[i] = r[0];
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

  const floorS = ramp("#b4676a"), floorL = ramp("#e29c86"), seam = ramp("#8a3658"), lamp = ramp("#ff9a42", 0.3), lampH = ramp("#ffe07a", 0.2), base = ramp("#6a3440");
  const salts = ["#c4506a", "#dc6e72", "#ec927a", "#f8b488"].map(c => ramp(c, 0.42));
  const glow = ["#f8a080", "#ffc084", "#ffe0a0"].map(c => ramp(c, 0.2));
  const rock = ramp("#8c3c58", 0.5), rockL = ramp("#c86474");
  const R = 36, C = 54;
  function saltWall(u, z, t) {
    const row = Math.floor(z / 6.5), s = u + (row % 2) * 4.5, c = Math.floor(s / 9);
    if (mod(z + Math.sin(u * 0.5) * 1.2, 6.5) < 0.9 || mod(s + Math.sin(z * 0.8), 9) < 0.9) return seam;
    const h = hash(c * 13 + row * 7 + 3);
    const d = Math.hypot(u * 0.8, z - 20) - 4 * wave(t, 48);
    if (d < 17 && h > 0.2) return glow[d < 9 ? 2 : h > 0.6 ? 1 : 0];
    return salts[Math.floor(mod(h * 4 + (wave(t, 24, h * 6) > 0.7 ? 1 : 0), 4))];
  }
  function crystal(x, y, z, r, h, mat) {
    const a = ringPts(x, y, r, r, 6, 0.3), b = ringPts(x, y, r * 0.75, r * 0.75, 6, 0.3);
    loft(a.map(p => [p[0], p[1], z]), b.map(p => [p[0], p[1], z + h]), mat);
    loft(b.map(p => [p[0], p[1], z + h]), ringPts(x, y, 0.3, 0.3, 6, 0.3).map(p => [p[0], p[1], z + h + r]), mat);
  }
  function scene(t) {
    cyl(0, 0, -7, 0, R - 2, R + 2, floorS, (x, y, z, a, b, c) => {
      if (c < 0.9) return mod(Math.atan2(y, x) * R + z, 12) < 2 ? seam : rock;
      if (Math.hypot(x + 6, y + 6) < 15 + wave(t, 48) * 1.5) return floorL;
      return mod(x, 11) < 1 || mod(y + Math.floor(x / 11) * 5, 13) < 1 ? floorL : floorS;
    });
    dome(R, C, salts[1], (x, y, z) => {
      if (z < 0) return null;
      const u = (Math.atan2(y, x) + Math.PI * 0.75) * R;
      const du = u + 19, d = z < 14 ? Math.abs(du) : Math.hypot(du, z - 14);
      if (d < 10) {
        if (d > 7.6) return rockL;
        return d < 2.5 + wave(t, 24) ? lampH : d < 5.2 ? lamp : base;
      }
      return saltWall(u, z, t);
    });
    for (const [x, y, len, r] of [[-20, -8, 12, 3.4], [-9, -17, 9, 2.8], [-18, -18, 8, 2.6], [4, -24, 11, 3], [-25, 6, 10, 2.8]]) {
      const top = C * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * R)));
      edge(() => cyl(x + 2, y + 2, top - len - 2, top - 1, 0.3, r, glow[(Math.abs(x) + len) % 3]));
    }
    const rim = [], wMax = R / Math.sqrt(2 + 4 * C * C / (R * R));
    for (let i = 0; i <= 18; i++) {
      const q = Math.PI * i / 18, u = R / Math.SQRT2 * Math.cos(q), w = Math.sin(q) * wMax;
      rim.push([u - w, -u - w, 2 * w * C * C / (R * R)]);
    }
    edge(() => chain(rim, 3.6, 3.6, rock, (x, y, z) => mod(x - y + z * 1.4, 11) < 3 ? rockL : rock));
    rim.forEach((p, i) => { if (i % 3 === 1) crystal(p[0], p[1], p[2], 2.6, 3.4, salts[i % 4]); });
    for (const [x, y, s] of [[-18, 9, 0], [8, -17, 2], [14, 12, 4]]) {
      const f = wave(t, 12, s);
      edge(() => {
        cyl(x, y, 0, 3, 5.8, 5, base);
        crystal(x, y, 3, 5, 6.5, f > 0.3 ? lampH : lamp);
      });
      spark([x + 1, y + 3, 11], f > 0.6 ? 2 : 1, "#ffd66a");
    }
    for (let i = 0; i < 10; i++) {
      const u = mod(t / 48 + hash(i), 1), p = [hash(i + 5) * 34 - 17, hash(i + 11) * 34 - 17, 6 + u * 36];
      spark(p, Math.sin(u * Math.PI) > 0.8 && i % 3 === 0 ? 1 : 0, i % 2 ? "#ffe8a0" : "#fff4d0");
    }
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
return bg_salt_cave_lamp_hall_iso;
},
function(){
const ui_game_emote_wheel_iso = (() => {
  // 四つの感情絵が並ぶエモート選択リングUI　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.861, OX = 39.57, OY = 65.392;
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

  const panel = ramp("#48406a"), panelD = ramp("#332a50"), rimM = ramp("#a8a4c8"), lit = ramp("#3ca0f4", 0.4), litL = ramp("#8ad8ff", 0.25);
  const yellow = flat("#ffd83c"), pink = flat("#ff5c8a"), mint = flat("#54e4bc"), gold = flat("#ffb224"), ink = flat("#3a2030"), hi = flat("#ffffff");
  const ICON = [
    { pal: { a: yellow, k: ink, o: gold }, rows: ["...aaaaa...", ".aaaaaaaaa.", ".aakaaakaa.", "aaakaaakaaa", "aaaaaaaaaaa", "aaaaaaaaaaa", "aakaaaaakaa", ".aakkkkkaa.", ".oaaaaaaao.", "...ooooo..."] },
    { pal: { a: pink, w: hi }, rows: [".aaa...aaa.", "awwaa.aaaaa", "awaaaaaaaaa", "aaaaaaaaaaa", "aaaaaaaaaaa", ".aaaaaaaaa.", "..aaaaaaa..", "...aaaaa...", "....aaa....", ".....a....."] },
    { pal: { a: gold, y: yellow }, rows: [".....y.....", "....yyy....", "....yyy....", "yyyyyyyyyyy", ".yyyyyyyaa.", "..yyyyyaa..", "..yyyyaaa..", ".yyaa.aaaa.", ".yaa...aaa.", ".a.......a."] },
    { pal: { a: mint }, rows: ["....aaaaaaa", "....aaaaaaa", "....a.....a", "....a.....a", "....a.....a", "....a.....a", ".aaaa..aaaa", "aaaaa.aaaaa", "aaaaa.aaaaa", ".aaa...aaa."] }
  ];
  const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]], CZ = 33;
  function scene(t) {
    const act = Math.floor(t / 12);
    box(0, -2, 1.5, 17, 9, 1.5, panelD, null, 1.4);
    box(0, -5, 6, 4, 3, 5, rimM, null, 1);
    prism("y", -6, -2, ringPts(0, CZ, 30, 30, 32), rimM);
    for (let k = 0; k < 4; k++) {
      const mid = Math.PI / 2 - k * Math.PI / 2, on = k === act, front = on ? 4.4 : 1;
      const cx = DIR[k][0] * 19, cz = CZ + DIR[k][1] * 19, I = ICON[k];
      edge(() => grp(() => {
        for (let i = 0; i < 3; i++) {
          const a0 = mid - Math.PI / 4 + 0.05 + i * (Math.PI / 2 - 0.1) / 3, a1 = a0 + (Math.PI / 2 - 0.1) / 3;
          const P = (a, r) => [Math.cos(a) * r, CZ + Math.sin(a) * r];
          prism("y", -2, front, [P(a0, 9.5), P(a0, 28), P(a1, 28), P(a1, 9.5)], on ? lit : panel, (x, y, z, a, b) => {
            if (b < 0.9) return on ? lit : panelD;
            const u = Math.floor((x - cx) / 1.45 + 5.5), v = Math.floor((cz - z) / 1.45 + 5);
            const ch = I.rows[v] && I.rows[v][u];
            if (ch && ch !== ".") return I.pal[ch];
            const r = Math.hypot(x, z - CZ);
            if (r > 26) return on ? litL : panelD;
            return on ? lit : panel;
          });
        }
      }));
      if (on) {
        const s = t % 12, q = mid - Math.PI / 4 + s / 11 * Math.PI / 2;
        spark([Math.cos(q) * 29, 5, CZ + Math.sin(q) * 29], s % 4 < 2 ? 2 : 1, "#8ad8ff");
      }
    }
    edge(() => {
      ell(0, 1, CZ, 8, 4, 8, panelD, (x, y, z) => {
        const r = Math.hypot(x, z - CZ);
        return r > 6 ? rimM : r > 2.6 ? panelD : lit;
      });
    });
    spark([-1.5, 5.6, CZ + 2], 0, "#ffffff");
    for (let i = 0; i < 4; i++) {
      const q = Math.PI * 0.75 - i * Math.PI / 2;
      ball([Math.cos(q) * 29, -1.5, CZ + Math.sin(q) * 29], 1.6, i === act ? litL : panelD);
    }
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
return ui_game_emote_wheel_iso;
},
function(){
const vintage_wooden_speed_boat_iso = (() => {
  // 艶やかなマホガニー木目の古典モーター艇　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.731, OX = 44.753, OY = 50.237;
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

  const maho = ramp("#a8402a", 0.5), mahoD = ramp("#6e2420", 0.45), mahoL = ramp("#cc6436", 0.4), ivoryB = ramp("#f4e6c4", 0.35), chrome = ramp("#c4ccdc", 0.45),
    glass = ramp("#8ed4f4", 0.3), sea = ramp("#2f8cd8", 0.45), seaL = ramp("#62c0ee", 0.3), foam = ramp("#f4fbff", 0.25), flag = ramp("#e03c44");
  function scene(t) {
    const q = t / 24 * TAU, bob = Math.sin(q) * 1.4;
    prism("z", -3, 2, [[-40, -13], [-24, -21], [14, -19], [37, -3], [37, 3], [14, 19], [-24, 21], [-40, 13]], sea, (x, y, z, a, b, c) => {
      if (c < 0.9) return mod(x + y - t / 24 * 16, 16) < 3 ? seaL : sea;
      const s = x + t / 24 * 24 + Math.sin(y * 0.4) * 4;
      const wake = Math.abs(Math.abs(y) - 11 - Math.max(0, 16 - x) * 0.18);
      if (wake < 1.8 && x < 22 && mod(s, 8) < 5) return foam;
      return mod(s, 12) < 3.2 && mod(y, 9) < 3 ? seaL : sea;
    });
    xf(ry(Math.sin(q + 1.3) * 0.045 - 0.03), [0, 0, 8], [0, 0, bob], () => {
      const deck = [[-29, -12, 15], [6, -13, 15], [32, 0, 16], [6, 13, 15], [-29, 12, 15]], keel = [[-27, -8, 2], [5, -8, 2], [25, 0, 3], [5, 8, 2], [-27, 8, 2]];
      edge(() => loft(keel, deck, maho, (x, y, z, a, b, c) => {
        if (c > 0.9) {
          if (x > -15 && x < 4 && Math.abs(y) < 8.5) return mahoD;
          return Math.abs(y) < 1 || mod(y, 4.4) < 0.9 ? ivoryB : x > 4 ? mahoL : maho;
        }
        if (z > 12) return ivoryB;
        if (z > 10.6) return mahoD;
        return z < 5.5 ? ivoryB : mod(z, 3.2) < 0.8 ? mahoD : maho;
      }));
      edge(() => {
        for (const x of [-11, -1]) {
          box(x, 0, 17, 3, 8, 2, ivoryB, null, 1.2);
          box(x - 3, 0, 20.5, 1.6, 8, 4.5, ivoryB, (px, y) => mod(y, 4) < 0.9 ? chrome : ivoryB, 1.2);
        }
      });
      const W = [[[4, -11.5], [9, -7]], [[9, -7], [10.5, 0]], [[10.5, 0], [9, 7]], [[9, 7], [4, 11.5]]];
      edge(() => {
        for (const [a, b] of W) loft([[a[0], a[1], 15], [b[0], b[1], 15], [b[0] - 0.8, b[1], 15], [a[0] - 0.8, a[1], 15]],
          [[a[0] - 4, a[1], 25], [b[0] - 4, b[1], 25], [b[0] - 4.8, b[1], 25], [a[0] - 4.8, a[1], 25]], glass);
        chain([[0, -11.5, 25], [5, -7, 25], [6.5, 0, 25], [5, 7, 25], [0, 11.5, 25]], 0.9, 0.9, chrome);
      });
      edge(() => {
        chain(deck.concat([deck[0]]).map(p => [p[0], p[1], p[2] + 0.4]), 1, 1, chrome);
        cap([20, 0, 17], [24, 0, 17.5], 1.6, chrome);
        box(-22, 0, 16.4, 4, 7, 1.2, mahoL, (x) => mod(x, 3) < 1 ? mahoD : mahoL, 0.6);
      });
      edge(() => {
        cap([-27, 0, 15], [-30, 0, 30], 0.8, chrome);
        grp(() => {
          for (let i = 0; i < 4; i++) box(-31.4 - i * 2.7, Math.sin(i * 1.4 - q * 2) * 1.6, 27 - i * 0.2, 1.5, 0.8, 3.6 - i * 0.4, i % 2 ? ivoryB : flag);
        });
      });
      spark([6.5, 3, 22], mod(t, 24) < 8 ? [1, 2, 3, 3, 2, 1, 0, 0][mod(t, 24)] : 0, "#ffffff");
    });
    for (let i = 0; i < 16; i++) {
      const u = mod(t / 24 + hash(i), 1), s = i % 2 ? 1 : -1;
      const x = -24 - u * 17, y = s * (6 + u * 10 * hash(i + 3)), z = 3 + Math.sin(u * Math.PI) * (6 + hash(i + 7) * 9);
      ball([x, y, z], 2.7 * (1 - u) + 0.9, foam);
    }
    for (let i = 0; i < 4; i++) ball([24 - i * 3, 11 + i * 1.3, 3 + Math.abs(Math.sin(q + i)) * 3], 1.9, foam);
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
return vintage_wooden_speed_boat_iso;
},
function(){
const salt_pan_windmill_hut_iso = (() => {
  // 帆布羽根が回る地中海の海塩汲み上げ風車　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.63, OX = 40, OY = 54.167;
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

  const plaster = ramp("#c9c3dc", 0.42), sail = ramp("#fffcf0", 0.66), sailS = ramp("#ffe9b8", 0.66), trim = ramp("#3a84d8"), timber = ramp("#8a5230"), roof = ramp("#c8663c"), door = ramp("#2e6cc0"),
    pan = ramp("#d9c3a0", 0.42), brine = ramp("#6cc8d4", 0.35), brineL = ramp("#b8eee8", 0.2), salt = ramp("#fcfcff", 0.3);
  function scene(t) {
    box(0, 0, 2, 27, 27, 2, pan, (x, y, z, a, b, c) => {
      if (c < 0.9) return mod(x + y, 9) < 1 ? timber : pan;
      if ((x > 12 || y > 12) && Math.abs(x) < 25 && Math.abs(y) < 25 && mod(x + 1, 14) > 2 && mod(y + 1, 14) > 2)
        return mod(x - y + Math.sin((x + y) * 0.2) * 3 + t / 48 * 18, 18) < 2.4 ? brineL : brine;
      return pan;
    });
    for (const [x, y, r] of [[20, -10, 5], [-10, 20, 5.4], [20, 20, 3.8]]) edge(() => cyl(x, y, 4, 4 + r * 1.3, r, 0.3, salt));
    edge(() => cyl(-5, -5, 4, 40, 13, 10, plaster, (x, y, z) => {
      const q = Math.atan2(y + 5, x + 5), d = Math.abs(q - 1.25) * 14;
      if (d < 4.2 && z < 15 - d * d * 0.16) return d > 3 || z > 14 - d * d * 0.16 ? timber : door;
      if (Math.abs(q - 0.15) * 13 < 2.6 && Math.abs(z - 23) < 3.4) return Math.abs(z - 23) < 1.8 && Math.abs(q - 0.15) * 13 < 1.4 ? door : timber;
      return mod(z, 8) < 0.8 && mod(q * 14 + Math.floor(z / 8) * 4, 9) < 4 ? sailS : plaster;
    }));
    edge(() => {
      cyl(-5, -5, 40, 42.5, 12, 12, timber);
      cyl(-5, -5, 42.5, 55, 11.5, 0.5, roof, (x, y, z) => mod(z, 3.6) < 0.9 || mod(Math.atan2(y + 5, x + 5) * 9 + Math.floor(z / 3.6) * 0.5, 2) < 0.22 ? timber : roof);
    });
    const hx0 = -3, hz = 43, fy = 13;
    cap([-4, 2, hz], [hx0, fy, hz], 2.6, timber);
    xf(ry(t / 16 * Math.PI / 4), [hx0, fy, hz], null, () => {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const P = (r, o) => [hx0 + Math.cos(a + o) * r, hz + Math.sin(a + o) * r];
        edge(() => {
          prism("y", fy + 0.2, fy + 1.4, [P(6, 0.08), P(29, 0.02), P(25, 0.5)], i % 2 ? sail : sailS, (x, y, z) => {
            const r = Math.hypot(x - hx0, z - hz);
            return r > 20 && r < 22.6 ? trim : i % 2 ? sail : sailS;
          });
          cap([hx0, fy + 1.6, hz], [P(30, 0)[0], fy + 1.6, P(30, 0)[1]], 0.8, timber);
        });
      }
    });
    edge(() => {
      ell(hx0, fy + 2.5, hz, 4, 3, 4, roof);
      ball([hx0, fy + 5.4, hz], 1.8, timber);
    });
    twinkle(t, 6, [20, -10, 12], "#8ee8ff", 3);
    twinkle(t, 30, [-10, 20, 12], "#8ee8ff", 3);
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
return salt_pan_windmill_hut_iso;
},
function(){
const volcanic_basalt_maul_iso = (() => {
  // 割れ目から赤い溶岩が覗く六角柱の玄武戦槌　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.791, OX = 52.651, OY = 38.419;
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

  const basalt = ramp("#48404e", 0.5), basaltL = ramp("#6a6072"), band = ramp("#8a8698", 0.55), leather = ramp("#8c4a2c"), leatherD = ramp("#5c2c22"), knob = ramp("#b4b0c0", 0.5);
  const lava = [flat("#c8261c"), flat("#ff5a14"), flat("#ff9a1c"), flat("#ffe45c")];
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  const hh = unit([1, -1, 1.35]), dotX = hh[0];
  const uu = unit([1 - hh[0] * dotX, -hh[1] * dotX, -hh[2] * dotX]);
  const vv = [hh[1] * uu[2] - hh[2] * uu[1], hh[2] * uu[0] - hh[0] * uu[2], hh[0] * uu[1] - hh[1] * uu[0]];
  const POSE = [uu[0], vv[0], hh[0], uu[1], vv[1], hh[1], uu[2], vv[2], hh[2]];
  function scene(t) {
    const heat = wave(t, 24);
    const crack = (a, b) => {
      const d = Math.abs(b - Math.sin(a * 0.55) * 3.4 - (mod(a, 7) < 3.5 ? 1.6 : -1.2));
      const e = Math.abs(a - 3 - Math.sin(b * 0.7) * 2.6);
      const w = 0.9 + heat * 0.35;
      if (d < w) return lava[d < w * 0.45 ? (heat > 0.2 ? 3 : 2) : heat > -0.4 ? 2 : 1];
      if (e < w * 0.8 && b > -4) return lava[heat > 0.4 ? 2 : 1];
      if (d < w + 0.9) return lava[0];
      return null;
    };
    xf(POSE, [0, 0, 0], null, () => {
      edge(() => {
        cyl(0, 0, -46, -8, 3.6, 3.6, leather, (x, y, z) => z < -22 ? (mod(z + Math.atan2(y, x) * 2.2, 5) < 1.6 ? leatherD : leather) : mod(Math.atan2(y, x) * 3 + z * 0.1, 2) < 0.3 ? leatherD : leather);
        cyl(0, 0, -23, -20, 4.8, 4.8, band);
        cyl(0, 0, -13, -9, 5.4, 5.4, band);
        ball([0, 0, -49], 6, knob);
      });
      const hex = r => ringPts(0, 0, r, r, 6, 0);
      edge(() => prism("x", -18, 18, hex(13.5), basalt, (x, y, z, a) => crack(Math.abs(a) > 0.9 ? y * 1.3 + 3 : x, Math.abs(a) > 0.9 ? z : (y + z) * 0.8) || (hash(Math.floor(x / 5) * 7 + Math.floor((y - z) / 6)) > 0.7 ? basaltL : basalt)));
      for (const x of [-12.5, 12.5]) edge(() => prism("x", x - 2.4, x + 2.4, hex(15), band, (px, y, z) => mod(Math.atan2(z, y) * 6 / TAU * 2 + 0.5, 2) < 0.3 && Math.abs(px - x) < 1 ? knob : band));
      cyl(0, 0, 12, 15, 4, 3, band);
      for (let i = 0; i < 9; i++) {
        const u = mod(t / 24 + hash(i), 1), p = [hash(i + 4) * 34 - 17, hash(i + 8) * 16 - 8, 12];
        const w = [0, 1, 2].map(k => uu[k] * p[0] + vv[k] * p[1] + hh[k] * p[2]);
        const s = proj(p);
        over.push([2, [s[0] + Math.sin(u * 6 + i) * 2, s[1] - u * 16, 0], i % 4 === 0 && u < 0.6 ? 1 : 0, hx(u < 0.4 ? "#ffd23c" : u < 0.7 ? "#ff7a1c" : "#d8361c"), 0, 0]);
      }
    });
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
return volcanic_basalt_maul_iso;
},
function(){
const frog_webbed_foot_iso = (() => {
  // 水かきが広がるカエルの後ろ足　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.654, OX = 36.731, OY = 55.692;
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

  const skin = ramp("#4cb82c", 0.52), skinL = ramp("#9ede4a", 0.4), spot = ramp("#267a2c"), web = ramp("#b4eca0", 0.34), webL = ramp("#d8fac4", 0.2), tip = ramp("#b8e85a", 0.4), water = ramp("#6cc8ee", 0.36);
  function scene(t) {
    const s = 0.5 + 0.5 * Math.cos(t / 48 * TAU * 2), spread = 0.45 + 0.55 * s;
    const A = [-9, -9, 13], toes = [];
    const DEF = [[-1.55, 30], [-0.8, 37], [0, 43], [0.8, 37], [1.55, 30]];
    for (let i = 0; i < 5; i++) {
      const q = Math.PI / 4 + DEF[i][0] * spread, L = DEF[i][1];
      toes.push([A, [A[0] + Math.cos(q) * L * 0.55, A[1] + Math.sin(q) * L * 0.55, 8 - (1 - s) * 1], [A[0] + Math.cos(q) * L, A[1] + Math.sin(q) * L, 3 + (1 - s) * 5]]);
    }
    for (let i = 0; i < 4; i++) {
      const a = toes[i], b = toes[i + 1], k = 0.93;
      const P = (p, u) => [p[0][0] + (p[2][0] - p[0][0]) * u, p[0][1] + (p[2][1] - p[0][1]) * u, p[1][2] * 0.5 + (1 - u) * 4];
      const m = P(a, 0.7), n = P(b, 0.7), mid = [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2, m[2]];
      for (const tri of [[A, P(a, k), mid], [A, mid, P(b, k)]]) {
        loft(tri.map(p => [p[0], p[1], p[2] - 0.8]), tri.map(p => [p[0], p[1], p[2] + 0.4]), web, (x, y) => {
          const r = Math.hypot(x - A[0], y - A[1]);
          return mod(r, 7) < 1.1 ? webL : mod(Math.floor(x) + Math.floor(y), 2) && r > 14 ? webL : web;
        });
      }
    }
    toes.forEach((p, i) => edge(() => {
      const pts = curve(p[0], [p[1][0], p[1][1], p[1][2] + 6], p[2], 8);
      chain(pts, 3.4, 1.6, skin, (x, y, z) => hash(Math.floor(x / 4) * 9 + Math.floor(y / 4) * 5 + i) > 0.84 ? spot : skin);
      ball(p[2], 3.2, tip);
      spark([p[2][0] - 1, p[2][1] - 1, p[2][2] + 3.2], 0, "#f4ffd0");
    }));
    edge(() => {
      chain(curve(A, [-21, -18, 36], [-4, -25, 45], 10), 4.6, 9, skin, (x, y, z) => hash(Math.floor(x / 5) * 7 + Math.floor(z / 5) * 3 + Math.floor(y / 5)) > 0.74 ? spot : z > 47 ? skinL : skin);
    });
    for (let i = 0; i < 3; i++) {
      const u = mod(t + i * 8, 24) / 24, q = [0.1, 1.45, -0.6][i];
      const p = [A[0] + Math.cos(q) * (30 + u * 12), A[1] + Math.sin(q) * (30 + u * 12), 2 + Math.sin(u * Math.PI) * 11];
      if (u < 0.8) edge(() => ball(p, 2.2 * (1 - u) + 1, water));
    }
    twinkle(t, 6, [-12, -10, 30], "#e8ff9a", 3);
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
return frog_webbed_foot_iso;
},
function(){
const optic_phoropter_lens_iso = (() => {
  // レンズが切り替わる眼科検眼マスク　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.747, OX = 40.374, OY = 62.791;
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

  const shell = ramp("#3c3650", 0.5), shellL = ramp("#564e70"), silver = ramp("#c8cede", 0.5), steel = ramp("#878ea8");
  const LENS = [["#28c4e4", "#a8f4ff", "#106a9c"], ["#f4a020", "#ffe890", "#a84a10"], ["#54d468", "#c8ffb0", "#1c7c48"], ["#c060e8", "#f4c4ff", "#6c248c"]].map(a => a.map(flat));
  function eye(cx, lens, t) {
    const cz = 24;
    prism("y", -7, 4, ringPts(cx, cz, 16, 16, 24), shell);
    prism("y", -3, -1, ringPts(cx, cz, 17.4, 17.4, 24), steel, (x, y, z) => mod(Math.atan2(z - cz, x - cx) * 16 / TAU, 1) < 0.35 ? shell : steel);
    edge(() => prism("y", 4, 6.5, ringPts(cx, cz, 10.5, 10.5, 24), silver, (x, y, z, a, b) => {
      if (b < 0.9) return silver;
      const u = x - cx, v = z - cz, r = Math.hypot(u, v);
      if (r > 8) return silver;
      if (r > 6.8) return shell;
      if (Math.hypot(u + 2.6, v - 2.8) < 1.9 || Math.abs(u - v + 1) < 0.8 && u > 0) return lens[1];
      return r > 4.6 || u - v > 4 ? lens[2] : lens[0];
    }));
    for (let i = 0; i < 4; i++) {
      const q = i * TAU / 4 + TAU / 8;
      ball([cx + Math.cos(q) * 13.2, 4.5, cz + Math.sin(q) * 13.2], 1.5, silver);
    }
  }
  function knob(x0, x1, y, z, r, a) {
    xf(ry(Math.PI / 2), [x0, y, z], null, () => edge(() => {
      cyl(x0, y, z, z + x1 - x0, r, r, silver, (px, py, pz, n, m, c) => {
        const q = Math.atan2(py - y, px - x0) + a;
        if (c > 0.9) return Math.hypot(px - x0, py - y) < r - 2 ? (Math.abs(Math.sin(q)) < 0.3 ? shell : steel) : silver;
        return mod(q * 12 / TAU, 1) < 0.45 ? steel : silver;
      });
    }));
  }
  function scene(t) {
    const k = Math.floor(t / 12), u = t % 12, turn = k * Math.PI / 2 + Math.min(1, u / 4) * Math.PI / 2;
    cyl(0, -4, 48, 58, 3, 3, steel);
    box(0, -4, 60, 7, 5, 3, silver, null, 2);
    box(0, -3, 45, 22, 4, 3.4, silver, (x) => mod(x, 6) < 1 && Math.abs(x) > 5 ? steel : silver, 1.8);
    for (const x of [-15, 15]) cyl(x, -3, 38, 45, 2.6, 2.6, steel);
    eye(-17, LENS[(k + 1) % 4], t);
    eye(17, LENS[(k + 2) % 4], t);
    edge(() => {
      box(0, 0, 27, 3.4, 5, 4, shellL, null, 1.5);
      ball([0, 5, 27], 2.2, silver);
    });
    knob(33.5, 39, 0, 24, 6, turn);
    knob(-40, -34, 0, 24, 6, -turn);
    cyl(0, -4, 4, 26, 2.6, 2.6, steel);
    box(0, 0, 10, 14, 4, 2, shell, null, 1.4);
    cyl(0, -3, 0, 4, 13, 10, shell);
    for (const x of [-9, 9]) edge(() => ball([x, 4, 11], 3, ramp("#f0d8e0", 0.3)));
    if (u < 3) { spark([-17, 8, 24], 3 - u, "#ffffff", -3, -3); spark([17, 8, 24], 3 - u, "#ffffff", -3, -3); }
    twinkle(t, 7, [38, 0, 32], "#ffe45c", 2);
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
return optic_phoropter_lens_iso;
}
]);
