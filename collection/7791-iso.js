window.pixelBatch("7791-iso",[
function(){
const bird_nest_fungus_cup_iso = (() => {
  // 鳥の巣の中に卵粒が並ぶチャダイゴケ　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.708, OX = 40, OY = 52.75;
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

  const cupO = ramp("#a86a34", 0.5), cupI = ramp("#dc9c54", 0.42), cupD = ramp("#70402a"), lipC = ramp("#f0c478", 0.36), egg = ramp("#dcd8e4", 0.45), soil = ramp("#5c3c30"), mossA = ramp("#6c9c34"), mossB = ramp("#4c7c30"), rain = ramp("#5cc0f4", 0.34), twig = ramp("#86603c");
  function cup(x, y, z0, h, r0, r1, t, jump) {
    bowl(x, y, z0, z0 + h, r0, r1, 2.2, z0 + h - 7, cupO, (px, py, pz, a, b, c, inner) => {
      if (inner) return c > 0.9 ? cupD : cupI;
      if (c > 0.9 || pz > z0 + h - 1.6) return lipC;
      const q = Math.atan2(py - y, px - x);
      return mod(q * 13 + Math.sin(pz * 0.8) * 0.7, TAU / 1) < 1.3 ? cupD : cupO;
    });
    const E = [[-4, -3.5], [4, -3], [-3, 4], [4, 4]];
    E.forEach(([i, j], n) => {
      const s = r1 / 15, up = jump ? jump(n) : 0;
      edge(() => {
        ell(x + i * s, y + j * s, z0 + h - 3.4 + up, 4.2 * s, 4.2 * s, 3.2 * s, egg);
      });
      spark([x + i * s - 1, y + j * s, z0 + h + up - 0.4], 0, "#ffffff");
    });
  }
  function scene(t) {
    const u = mod(t, 24);
    cyl(0, 0, -5, 0, 32, 34, soil, (x, y, z, a, b, c) => {
      if (c < 0.9) return z > -1.5 ? mossB : hash(Math.floor(x / 3) * 5 + Math.floor(y / 3) * 3 + Math.floor(z)) > 0.75 ? twig : soil;
      const h = hash(Math.floor(x / 4) * 7 + Math.floor(y / 4) * 13);
      return h > 0.7 ? mossA : h > 0.35 ? mossB : soil;
    });
    edge(() => { cap([-24, 14, 1.5], [6, 24, 1.5], 2, twig); cap([18, -20, 1.5], [28, 4, 1.5], 1.8, twig); });
    cup(-13, -13, 0, 24, 8, 14.5, t);
    cup(-8, 14, 0, 19, 7, 12.5, t);
    cup(13, -2, 0, 22, 8.5, 15.5, t, n => u >= 10 && u < 19 ? Math.sin((u - 9) / 10 * Math.PI) * [11, 5, 7, 3][n] : 0);
    for (const [x, y, r] of [[24, 18, 3.6], [-24, 4, 2.8], [8, -24, 3]]) edge(() => ell(x, y, 1, r, r, r, mossA));
    if (u < 10) {
      const z = 62 - u * 3.9;
      edge(() => {
        ball([13, -2, z], 2.8, rain);
        cap([13, -2, z + 1], [13, -2, z + 6], 0.9, rain);
      });
      spark([12, -1, z + 1], 0, "#ffffff");
    } else if (u < 17) {
      const v = (u - 10) / 7;
      for (let i = 0; i < 6; i++) {
        const q = i * TAU / 6 + 0.3;
        spark([13 + Math.cos(q) * (6 + v * 13), -2 + Math.sin(q) * (6 + v * 13), 24 + Math.sin(v * Math.PI) * 9], v < 0.5 && i % 2 ? 1 : 0, "#7cd0ff");
      }
    }
    const d = mod(t + 12, 48) / 48;
    edge(() => ball([-20, 20, 50 - d * 46], 1.6, rain));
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
return bird_nest_fungus_cup_iso;
},
function(){
const cheese_wire_harp_iso = (() => {
  // 細鋼線でチーズを滑らかに切る弓形カッター　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.68, OX = 40, OY = 57.34;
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

  const board = ramp("#b8783c"), boardD = ramp("#84502c"), cheese = ramp("#ffcc34", 0.4), cheeseL = ramp("#ffe680", 0.3), holeC = ramp("#d88c18", 0.45), grip = ramp("#c87c38"), gripD = ramp("#8a4824"), metal = ramp("#c4cadc", 0.55), wire = flat("#f4f8ff"), wireD = flat("#767c98");
  const HOLES = [[-12, 13, 13, 3.4], [-4, 13, 8, 2], [11, 13, 15, 2.8], [15, 13, 8, 1.8], [18, -4, 13, 3], [18, 6, 8, 2.2], [-10, -4, 20, 3.2], [13, 4, 20, 2.6], [0, -9, 20, 1.8]];
  function scene(t) {
    const p = 0.5 - 0.5 * Math.cos(t / 48 * TAU), wz = 32 - p * 24, wx = 4;
    box(0, 0, 2.5, 31, 21, 2.5, board, (x, y, z, a, b, c) => c > 0.9 ? (mod(y + Math.sin(x * 0.2) * 1.6, 7) < 1 ? boardD : board) : board, 1.6);
    const paint = (x, y, z) => {
      for (const [i, j, k, r] of HOLES) {
        const d = Math.hypot(x - i, y - j, z - k);
        if (d < r) return d < r * 0.55 || z - k > r * 0.3 ? holeC : cheeseL;
      }
      return cheese;
    };
    const cut = wz < 21;
    if (cut) {
      const open = Math.min(1, (21 - wz) / 12) * 1.6;
      box((-18 + wx) / 2 - open / 2, 0, 13, (wx + 18) / 2 - 0.4, 13, 8, cheese, paint, 1.2);
      box((18 + wx) / 2 + open / 2, 0, 13, (18 - wx) / 2 - 0.4, 13, 8, cheese, paint, 1.2);
      box(wx, 0, (wz + 5) / 2, 1.4, 12.6, (wz - 5) / 2, cheeseL);
    } else box(0, 0, 13, 18, 13, 8, cheese, paint, 1.2);
    const Y = 19;
    edge(() => {
      for (const s of [-1, 1]) {
        chain([[wx, s * Y, wz]].concat(curve([wx, s * Y, wz + 8], [wx, s * Y, wz + 22], [wx, s * 3, wz + 23], 8)), 2.2, 2.2, metal);
        ball([wx, s * Y, wz], 3, metal);
      }
      cyl(wx, 0, wz + 20, wz + 26, 4, 4, metal);
    });
    edge(() => {
      cyl(wx, 0, wz + 26, wz + 40, 3.6, 4.6, grip, (x, y, z) => mod(z - wz, 4.5) < 1.1 ? gripD : grip);
      ell(wx, 0, wz + 40, 4.8, 4.8, 3.4, grip);
    });
    seg([wx, -Y + 2, wz + 0.6], [wx, Y - 2, wz + 0.6], "#f8fbff", 2);
    seg([wx, -Y + 2, wz - 0.6], [wx, Y - 2, wz - 0.6], "#6c728e", 2);
    const g = mod(t, 16) / 16;
    spark([wx, -Y + 4 + g * 30, wz + 1], g < 0.5 ? 2 : 1, "#bfe4ff");
    twinkle(t, 30, [wx - 1, -10, wz + 22], "#ffffff", 3);
    edge(() => box(-23, 13, 8, 5, 4, 3, cheese, (x, y, z) => Math.hypot(x + 21, z - 9) < 1.8 ? holeC : cheese, 1.4));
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
return cheese_wire_harp_iso;
},
function(){
const mon_bubble_teapot_turtle_iso = (() => {
  // 湯気を吹く鉄瓶を甲羅にした茶釜の小ガメ妖怪　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.773, OX = 43.091, OY = 56.614;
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

  const green = ramp("#62be3c", 0.5), belly = ramp("#e8d27a", 0.4), rimS = ramp("#3c8a38"), iron2 = ramp("#46414e", 0.55), ironH = ramp("#837c8c"), bronze = ramp("#b8803c"), eyeK = ramp("#251728", 0.2), blush = flat("#ff8ca0");
  function scene(t) {
    const q = t / 24 * TAU, bob = Math.abs(Math.sin(q)) * 1.6;
    const legs = [[13, 14, 0], [13, -14, 1], [-13, 14, 1], [-13, -14, 0]];
    for (const [x, y, ph] of legs) {
      const s = Math.sin(q + ph * Math.PI), up = Math.max(0, s) * 4.6, fwd = Math.cos(q + ph * Math.PI) * -2.6;
      edge(() => {
        cap([x * 0.75, y * 0.75, 10 + bob], [x + fwd, y * 1.08, 4 + up], 4.6, green);
        ell(x + fwd + 1.6, y * 1.08, 3 + up, 6, 5.2, 3, green);
      });
      spark([x + fwd + 7, y * 1.08 + 1, 3 + up], 0, "#f4eecc");
    }
    edge(() => chain([[-17, 0, 10 + bob], [-23, 0, 9 + bob], [-27, Math.sin(q) * 3, 11 + bob]], 3.4, 1.2, green));
    ell(0, 0, 11 + bob, 20, 18, 6, belly);
    edge(() => ell(0, 0, 15 + bob, 21.5, 19.5, 5.4, rimS, (x, y, z) => mod(Math.atan2(y, x) * 14 / TAU, 1) < 0.12 ? green : rimS));
    edge(() => ell(-2, 0, 29 + bob, 17, 17, 14.5, iron2, (x, y, z) => {
      const v = z - 29 - bob, a = Math.atan2(y, x + 2);
      if (v < -9 || v > 10) return iron2;
      const row = Math.floor((v + 9) / 3.8);
      return Math.hypot(mod(a * 15 + (row % 2) * 2, 4) - 2, mod(v + 9, 3.8) - 1.9) < 1.15 ? ironH : iron2;
    }));
    edge(() => {
      cyl(-2, 0, 41.5 + bob, 45 + bob, 9.5, 8.5, iron2, (x, y, z, a, b, c) => c > 0.9 && Math.hypot(x + 2, y) > 6.4 ? ironH : iron2);
      ball([-2, 0, 47 + bob], 3.2, bronze);
    });
    const arch = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; arch.push([-2 + Math.cos(a) * 14, -Math.cos(a) * 3, 37 + bob + Math.sin(a) * 19]); }
    edge(() => chain(arch, 1.7, 1.7, bronze, (x, y, z) => z > 52 + bob && mod(x, 3) < 1.3 ? iron2 : bronze));
    const sp = [-7, 26, 43 + bob];
    edge(() => {
      chain([[-4, 13, 26 + bob], [-6, 20, 32 + bob], sp], 4.8, 2.8, iron2);
      ball(sp, 3.2, ironH);
    });
    ball([-7.2, 26.6, 45 + bob], 1.7, eyeK);
    edge(() => {
      cap([14, 0, 14 + bob], [21, 0, 20 + bob], 6, green);
      ell(23, 0, 24 + bob, 10.5, 10.5, 9.5, green, (x, y, z) => z < 21 + bob ? belly : green);
    });
    const blink = mod(t, 48) >= 40 && mod(t, 48) < 43;
    for (const e of [[32.6, 3.4, 27], [27.4, 9.4, 27]]) {
      stamp([e[0], e[1], e[2] + bob], blink ? ["....", "kkkk", "...."] : [".kk.", "kwkk", "kkkk", ".kk."], { k: "#251728", w: "#ffffff" }, 8);
    }
    stamp([33, 1, 21.5 + bob], ["kk"], { k: "#2a5a28" }, 8);
    stamp([31, 8, 22.5 + bob], ["pp"], { p: "#ff8ca0" }, 8);
    stamp([24, 11, 22.5 + bob], ["pp"], { p: "#ff8ca0" }, 8);
    const u = mod(t, 24) / 24;
    for (let i = 0; i < 4; i++) {
      const v = u - i * 0.17;
      if (v < 0 || v > 0.75) continue;
      const p = [-8 - v * 9, 28 + v * 3, 49 + bob + v * 20], r = v < 0.45 ? 1.6 + v * 6 : 4.4 - (v - 0.45) * 8;
      edge(() => ball(p, r, flat("#f8f6ff")));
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
return mon_bubble_teapot_turtle_iso;
},
function(){
const toy_water_wheel_bath_iso = (() => {
  // 吸盤で壁に貼るお風呂の虹色水車玩具　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.624, OX = 37.505, OY = 59.028;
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

  const tile = ramp("#a8def0", 0.34), grout = ramp("#e8f8ff", 0.25), funnel = ramp("#ffd02c", 0.45), funnelD = ramp("#e8940c"), pr = ramp("#ec4450"), pb = ramp("#2c84e4"), pg = ramp("#3cbc54"), hubC = ramp("#ffdc3c", 0.4), plastic = ramp("#f8f8ff", 0.35), aqua = ramp("#4cc4f8", 0.3), aquaD = ramp("#2c94e0", 0.3);
  const PAD = [pr, pb, pg];
  function wheel(cx, cz, ang) {
    cap([cx, -4, cz], [cx, 5, cz], 2.4, plastic);
    prism("y", 0, 1.6, ringPts(cx, cz, 13, 13, 24), plastic, (x, y, z) => Math.hypot(x - cx, z - cz) > 10.4 ? plastic : null);
    for (let i = 0; i < 6; i++) {
      const m = PAD[i % 3];
      xf(ry(ang + i * TAU / 6), [cx, 4, cz], null, () => edge(() => {
        box(cx + 9, 4, cz, 6.5, 1.6, 1.2, plastic);
        box(cx + 13.4, 4, cz - 2.2, 2.4, 2.6, 4.6, m, null, 1);
      }));
    }
    edge(() => {
      prism("y", 3, 8, ringPts(cx, cz, 4.8, 4.8, 16), hubC, (x, y, z, a, b) => b > 0.9 && Math.hypot(x - cx, z - cz) < 2 ? pr : hubC);
    });
  }
  function scene(t) {
    box(1, -8, 27, 36, 2, 37, tile, (x, y, z, a, b) => mod(x + 4, 18) < 1.1 || mod(z + 2, 18) < 1.1 ? grout : tile, 1.2);
    for (const [x, z] of [[-27, 56], [29, 56]]) edge(() => {
      ell(x, -5.5, z, 5, 2, 5, plastic);
      ball([x, -3.6, z], 1.8, aqua);
    });
    const ang = t / 48 * TAU;
    wheel(-15, 28, ang);
    wheel(17, 9, -ang);
    edge(() => {
      cyl(-4, 3, 52, 56, 3.6, 3.6, funnelD);
      bowl(-4, 3, 56, 68, 4, 14, 2, 63, funnel, (x, y, z, a, b, c, inner) => inner ? (c > 0.9 ? aqua : funnelD) : z > 65.6 ? funnelD : funnel);
    });
    const flow = (pts, r) => {
      edge(() => chain(pts, r, r * 0.8, aqua, (x, y, z) => mod(z + t / 12 * 9, 9) < 3 ? plastic : mod(x + z, 7) < 1.5 ? aquaD : aqua));
    };
    flow([[-4, 5, 52], [-4, 7, 49], [-4, 8, 45], [-3, 8, 38]], 2.1);
    flow([[0, 8, 24], [7, 8, 22], [13, 8, 21], [18, 8, 20]], 1.7);
    for (let i = 0; i < 12; i++) {
      const u = mod(t / 16 + hash(i), 1), s = i % 2 ? [-3, 8, 37] : [19, 8, 19];
      spark([s[0] + u * (hash(i + 3) * 14 - 3), s[1] + u * 2, s[2] + Math.sin(u * 3) * 4 - u * u * 12], u < 0.35 && i % 3 === 0 ? 1 : 0, "#7cd4ff");
    }
    for (let i = 0; i < 4; i++) {
      const x = -24 + i * 9, p = [x, 1 + hash(i) * 5, -7 + wave(t, 24, i * 1.7) * 1.4];
      edge(() => ball(p, 2.8 + hash(i + 7) * 2, plastic));
      spark([p[0] - 1, p[1] + 1, p[2] + 4], 0, "#8ed8ff");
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
return toy_water_wheel_bath_iso;
},
function(){
const battle_ropes_wave_iso = (() => {
  // 波打つ太い黒ロープを振る全身運動具　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.5, OX = 39, OY = 42;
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

  const mat = ramp("#565c7c", 0.45), matL = ramp("#7880a0"), rope = ramp("#453f56", 0.55), ropeL = ramp("#736c88", 0.5), grip = ramp("#e8333c"), gripD = ramp("#a4202c"), metal = ramp("#c2c8da", 0.55), mark = ramp("#ffc22c");
  function scene(t) {
    box(0, 0, 1, 37, 30, 1, mat, (x, y, z, a, b, c) => {
      if (c < 0.9) return mat;
      if (Math.abs(Math.abs(y) - 27) < 1.1) return mark;
      return mod(x, 16) < 1 ? matL : mat;
    }, 0.8);
    box(-33, 0, 4, 5.5, 8, 2, metal, null, 1.4);
    edge(() => {
      cyl(-33, 0, 6, 13, 3, 2.6, metal);
      const loop = [];
      for (let i = 0; i <= 12; i++) { const q = i / 12 * TAU; loop.push([-33 + Math.cos(q) * 2, Math.sin(q) * 5, 14 + Math.cos(q) * 3]); }
      chain(loop, 1.7, 1.7, metal);
    });
    const phase = t / 24 * TAU;
    for (const s of [-1, 1]) {
      const pts = [], n = 30;
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = -31 + u * 58;
        const amp = Math.min(1, u * 2.6) * 19;
        const z = 13 - 7 * Math.min(1, u * 2) + amp * 0.5 * (1 + Math.sin(u * 3.2 * Math.PI - phase + (s > 0 ? Math.PI : 0))) + 2 * u;
        pts.push([x, s * (2 + u * 21), z]);
        if (i % 2 === 0 && i > 2) {
          const sx = s * (2 + u * 21);
          seg([x - 1, sx - 1.4, 2.2], [x + 1, sx + 1.4, 2.2], "#2e2a48", 0);
        }
      }
      edge(() => chain(pts, 2.8, 3, rope, (x, y, z) => mod(x * 0.9 + z * 0.9 + y * 0.4, 5.2) < 2 ? ropeL : rope));
      const e = pts[n], d = pts[n - 1], v = [e[0] - d[0], e[1] - d[1], e[2] - d[2]], l = Math.hypot(v[0], v[1], v[2]);
      const tipP = [e[0] + v[0] / l * 11, e[1] + v[1] / l * 11, Math.max(4, e[2] + v[2] / l * 11)];
      edge(() => {
        cap(e, tipP, 3.9, grip, (x) => mod(x, 4) < 1.2 ? gripD : grip);
        ball(e, 4.3, metal);
      });
      if (e[2] < 9) for (const k of [-1, 1]) spark([e[0] + 6, e[1] + k * 7, 4], 1, "#ffe45c");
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
return battle_ropes_wave_iso;
},
function(){
const ballet_wrap_cardigan_iso = (() => {
  // 腰でリボンを結ぶ淡紅のバレエ巻き上着　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.861, OX = 44.734, OY = 52.481;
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

  const pink = ramp("#f6a8c0", 0.42), pinkD = ramp("#dc789a", 0.45), pinkL = ramp("#ffd4e0", 0.3), inner = ramp("#a85278", 0.45), satin = ramp("#dc3c74", 0.45), satinL = ramp("#ff7ca4", 0.3);
  function E(z, rx0, ry0) { return ringPts(0, 0, rx0, ry0, 20).map(p => [p[0], p[1], z]); }
  function knit(x, y, z) { return mod(x * 1.02 + y * 0.35, 4.6) < 1.1 ? pinkD : pink; }
  function body(x, y, z) {
    if (z < 7) return mod(x + y, 3) < 1.2 ? pinkD : pinkL;
    if (z < 13.5) return z > 12.2 || z < 8.2 ? inner : pinkD;
    if (y > -1) {
      const v = z - 25;
      if (v > 0 && Math.abs(x) < v * 0.52) return Math.abs(x) > v * 0.52 - 2.2 ? pinkL : z > 41 ? pinkD : inner;
      if (v > -2 && Math.abs(x) < v * 0.52 + 2.6) return pinkL;
      const line = x - (z - 25) * 1.02;
      if (z <= 25 && Math.abs(line) < 1.5) return pinkL;
      if (z <= 25 && Math.abs(line - 2.6) < 1.1) return inner;
    }
    return knit(x, y, z);
  }
  function scene(t) {
    const sway = wave(t, 24), sway2 = wave(t, 24, -1.3);
    loft(E(4, 18, 11.5), E(13, 14.5, 9.5), pink, body);
    loft(E(13, 14.5, 9.5), E(33, 18.5, 11.5), pink, body);
    loft(E(33, 18.5, 11.5), E(43, 15, 8), pink, body);
    loft(E(43, 15, 8), E(46, 8, 5), pink, (x, y, z, a, b, c) => c > 0.9 && Math.abs(x) < 5.6 ? inner : body(x, y, z));
    for (const s of [-1, 1]) {
      edge(() => {
        chain([[s * 15, 0, 40], [s * 21, 1, 34], [s * 24, 3, 24], [s * 25, 6, 14]], 5.6, 4.6, pink, knit);
        cap([s * 25, 6, 14], [s * 25.3, 7, 10], 4.9, pinkL, (x, y, z) => mod(x + y, 3) < 1.2 ? pinkD : pinkL);
        ball([s * 25.4, 7.4, 8], 3, inner);
      });
    }
    const K0 = [11, 9.6, 10.5];
    edge(() => {
      for (const [dx, dz, ph] of [[-9, 4, 0], [8, 5.4, 1]]) {
        const tipx = K0[0] + dx, tz = K0[2] + dz + wave(t, 24, ph) * 1.2;
        chain([K0, [tipx - dx * 0.3, 11.4, tz + 2.6], [tipx + dx * 0.25, 11.6, tz], [tipx - dx * 0.3, 11.4, tz - 3], K0], 1.6, 1.6, satin);
      }
    });
    for (const [dx, len, p] of [[-8, 18, sway], [9, 15, sway2]]) {
      const pts = [K0];
      for (let i = 1; i <= 5; i++) {
        const u = i / 5;
        pts.push([K0[0] + dx * u + p * u * u * 5, K0[1] + 3 + u * 3 + Math.sin(u * 4 - t / 24 * TAU) * 1.4 * u, K0[2] - u * len + Math.abs(p) * u * u * 4]);
      }
      edge(() => chain(pts, 1.6, 2.4, satin, (x, y, z) => mod(z, 7) < 1.5 ? satinL : satin));
    }
    edge(() => ball(K0, 3.2, satinL));
    twinkle(t, 8, [-14, 12, 36], "#ffffff", 3);
    twinkle(t, 32, [23, 8, 40], "#ffe45c", 2);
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
return ballet_wrap_cardigan_iso;
},
function(){
const pistachio_cream_latte_iso = (() => {
  // 若草色の泡が美しいピスタチオラテ杯　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.566, OX = 37.454, OY = 62.209;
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

  const milk = ramp("#fbf6ea", 0.3), pist = ramp("#a8cc58", 0.4), pistD = ramp("#86ac3c"), blend = ramp("#d8e8a8", 0.3), foam = ramp("#c4e07c", 0.34), glass = ramp("#cfeaf4", 0.32), gleam = flat("#ffffff"),
    coaster = ramp("#a86c3c"), coasterL = ramp("#cc9058"), nut = ramp("#8ea032", 0.5), nutB = ramp("#a86c34", 0.5), nutL = ramp("#d8dc70", 0.4);
  function scene(t) {
    cyl(0, 0, 0, 4, 29, 29, coaster, (x, y, z, a, b, c) => c > 0.9 ? (mod(Math.hypot(x, y), 6) < 1.2 ? coaster : coasterL) : coaster);
    cyl(0, 0, 4, 8, 16, 17.5, glass);
    cyl(0, 0, 8, 46, 17.5, 20, glass, (x, y, z, a, b, c) => {
      const q = Math.atan2(y, x), d = q - 1.75;
      if (z > 43.6) return glass;
      if (Math.abs(d) < 0.09 && z > 11 && z < 40) return gleam;
      if (Math.abs(d - 0.22) < 0.05 && z > 13 && z < 33) return gleam;
      const w = Math.sin(q * 3 + t / 48 * TAU) * 1.4;
      if (z > 41) return foam;
      if (z > 27 + w) return mod(z - w, 6.5) < 1.4 ? pistD : pist;
      if (z > 23 + w) return blend;
      return milk;
    });
    edge(() => chain([[13, -13, 36], [20, -20, 35], [23, -23, 27], [20, -20, 18], [13, -13, 16]], 2.8, 2.8, glass));
    const puff = wave(t, 24);
    edge(() => ell(0, 0, 46, 19, 19, 9 + puff * 1.4, foam, (x, y, z) => hash(Math.floor(x / 3) * 11 + Math.floor(y / 3) * 7) > 0.86 ? blend : foam));
    edge(() => ell(-3, -3, 52.5 + puff * 1.4, 10, 10, 6 + puff, foam));
    for (let i = 0; i < 13; i++) {
      const q = hash(i) * TAU, r = Math.sqrt(hash(i + 40)) * 14;
      const x = Math.cos(q) * r, y = Math.sin(q) * r;
      let z = 46 + (9 + puff * 1.4) * Math.sqrt(Math.max(0, 1 - r * r / 361));
      const e = 1 - ((x + 3) ** 2 + (y + 3) ** 2) / 100;
      if (e > 0) z = Math.max(z, 52.5 + puff * 1.4 + (6 + puff) * Math.sqrt(e));
      edge(() => box(x, y, z + 0.4, 2.2, 1.8, 1.6, i % 3 === 0 ? nutB : i % 3 === 1 ? nutL : nut, null, 1.2));
    }
    steam([-10, -10, 62], 17, t, 0);
    steam([8, -12, 60], 15, t, 1);
    steam([-14, 6, 58], 13, t, 2);
    for (const [x, y] of [[20, 14], [14, 21]]) edge(() => ell(x, y, 6, 3.6, 2.6, 2.4, nutB, (px) => px > x + 0.6 ? nut : nutB));
    twinkle(t, 18, [-4, 20, 36], "#ffffff", 3);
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
return pistachio_cream_latte_iso;
},
function(){
const enamel_peacock_brooch_iso = (() => {
  // 青緑の七宝羽根が広がる華麗な孔雀ブローチ　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.764, OX = 38.854, OY = 57.573;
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

  const gold = ramp("#f0bc34", 0.5), goldD = ramp("#b87c1c"), teal = ramp("#10a896", 0.5), jade = ramp("#3cc070", 0.46), blue = ramp("#2456c8", 0.5), navy = ramp("#1c2474", 0.4), aqua = ramp("#48e0d4", 0.3), ruby = ramp("#e42c50"), velvet = ramp("#6c2c5c", 0.5), pearl = ramp("#f4ecf8", 0.4);
  const CZ = 16;
  function feather(a, len, y, rx0, rz0, major, lit) {
    xf(ry(a), [0, y, CZ], null, () => {
      cap([0, y, CZ], [0, y, CZ + len - rz0], 1.1, gold);
      edge(() => {
        const c = CZ + len;
        prism("y", y - 1.6, y + 0.4, ringPts(0, c, rx0 + 1.3, rz0 + 1.3, 12), gold);
        prism("y", y - 1.2, y + 1.8, ringPts(0, c, rx0, rz0, 12), major ? teal : jade, (x, py, z) => {
          const u = x / rx0, v = (z - c) / rz0;
          if (!major) return Math.abs(x) < 0.7 ? gold : u * u + (v - 0.25) * (v - 0.25) < 0.16 ? aqua : jade;
          const r = Math.hypot(x / 1.05, (z - c - 1.6) / 1.15);
          if (r < 2) return lit ? flat("#aef4ff") : navy;
          if (r < 3.4) return lit ? flat("#38c8ff") : blue;
          if (r < 4.4) return lit ? flat("#ffffff") : gold;
          if (r < 5.4) return lit ? flat("#8ef4c8") : jade;
          return mod(Math.atan2(v, u) * 11 / TAU, 1) < 0.16 ? gold : teal;
        });
      });
    });
  }
  function scene(t) {
    box(1, 0, 1.5, 30, 12, 1.5, velvet, (x, y, z, a, b, c) => c > 0.9 && (Math.abs(x - 1) > 27 || Math.abs(y) > 9.4) ? goldD : velvet, 1.4);
    const N5 = 7, sel = Math.floor(t / 48 * N5), u = (t / 48 * N5) % 1;
    for (let i = 0; i < 6; i++) feather(-1.4 + i * 0.56, 24, -4, 3.8, 6.5, false, false);
    for (let i = 0; i < N5; i++) {
      const a = -1.68 + i * 0.56;
      feather(a, 34, -1 + (i % 2) * 0.4, 6.6, 8.6, true, i === sel);
      if (i === sel) spark([Math.sin(a) * 36, 2, CZ + Math.cos(a) * 36], Math.round(Math.sin(u * Math.PI) * 3), "#ffe45c", 2, -1);
    }
    edge(() => {
      const ring = [];
      for (let i = 0; i <= 12; i++) { const q = -Math.PI / 2 - 0.3 + i / 12 * (Math.PI + 0.6); ring.push([Math.sin(q + Math.PI / 2 - Math.PI / 2) * 17, 2, CZ - 3 + Math.cos(q) * 8]); }
      chain([[-19, 2, CZ - 2], [-11, 3, CZ - 8], [0, 3, CZ - 10], [11, 3, CZ - 8], [19, 2, CZ - 2]], 2, 2, gold);
      ball([-19, 2, CZ - 1], 2.8, pearl);
      ball([19, 2, CZ - 1], 2.8, pearl);
      cyl(0, 3, 2, CZ - 9, 4, 2.4, goldD);
    });
    edge(() => ell(0, 4, CZ + 3, 8, 5.4, 10, blue, (x, y, z) => {
      if (y < 4) return blue;
      const row = Math.floor((z - CZ) / 3.2);
      return Math.hypot(mod(x + row * 2, 4.4) - 2.2, mod(z - CZ, 3.2) - 0.4) < 1.6 && z < CZ + 6 ? teal : blue;
    }));
    edge(() => chain([[0, 5, CZ + 9], [0, 7.5, CZ + 15], [0, 7, CZ + 21]], 3.8, 2.6, blue));
    edge(() => ball([0.6, 7.4, CZ + 23], 4.4, blue));
    edge(() => chain([[2, 9, CZ + 22.6], [7, 11, CZ + 20]], 1.8, 0.7, gold));
    stamp([1.4, 11.4, CZ + 24], ["wk", "kk"], { w: "#ffffff", k: "#251728" }, 8);
    for (const [x, z] of [[-4, 32], [0, 34], [4, 32]]) {
      cap([0, 6, CZ + 26], [x, 6, CZ + z - 1], 0.6, gold);
      ball([x, 6, CZ + z], 1.7, aqua);
    }
    edge(() => ell(0, 8, CZ - 8, 4, 2.6, 4, ruby, (x, y, z) => Math.hypot(x, z - CZ + 8) > 2.8 ? gold : ruby));
    spark([-1.4, 10.8, CZ - 6.6], 0, "#ffffff");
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
return enamel_peacock_brooch_iso;
},
function(){
const shellac_amber_flakes_iso = (() => {
  // 琥珀色に輝く天然ラック貝のシェラック片　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.716, OX = 38.211, OY = 51.453;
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

  const shade5 = a => a.map(hx);
  const amber = [["#3c0a12", "#640e0c", "#8c160c", "#aa240a", "#e05a14"], ["#480c10", "#74120a", "#a6240a", "#c83a08", "#f87a18"], ["#5c1008", "#8c1e06", "#c23a06", "#e45606", "#ff9c24"], ["#701c08", "#a62e04", "#da5004", "#f87a0c", "#ffbc3c"]].map(shade5);
  const light = ["#ffc22c", "#ffe25c", "#fff6b0"].map(flat);
  const FL = [];
  [[12, 25, 2.5], [9, 18, 8], [7, 12, 14], [4, 7, 20], [2, 2.5, 27]].forEach(([n, rad, z], layer) => {
    for (let i = 0; i < n; i++) {
      const s = FL.length, q = i / n * TAU + layer * 0.9 + hash(s) * 0.5, r = rad * (0.82 + hash(s + 7) * 0.3);
      const pts = [], m = 3 + (s % 3);
      for (let k = 0; k < m; k++) {
        const a = (k + hash(s * 9 + k) * 0.5) / m * TAU, d = (m === 3 ? 9 : 7) + hash(s * 5 + k + 3) * 5;
        pts.push([Math.cos(a) * d, Math.sin(a) * d * 0.7]);
      }
      const tilt = (0.3 + hash(s + 2) * 0.55) * (hash(s + 1) > 0.3 ? 1 : -0.7);
      FL.push({ x: Math.cos(q) * r, y: Math.sin(q) * r, z: z + hash(s + 4) * 3, pts, m: mul(rz(q - 0.6 + hash(s + 6)), ry(tilt)), c: Math.floor(hash(s + 11) * 4), s });
    }
  });
  function scene(t) {
    for (const f of FL) {
      const warm = wave(t, 48, f.s * 1.9);
      const slide = mod(t / 48 + hash(f.s + 20), 1);
      xf(f.m, [f.x, f.y, f.z], null, () => edge(() => prism("z", f.z - 0.9, f.z + 0.9, f.pts.map(p => [f.x + p[0], f.y + p[1]]), amber[f.c], (x, y, z, a, b, c) => {
        const u = x - f.x, v = y - f.y, r = Math.hypot(u, v), d = u + v * 0.6;
        if (c < 0.9) return light[warm > 0.3 ? 1 : 0];
        if (Math.abs(d - slide * 40 + 20) < 1.1 && f.s % 3 === 0) return light[2];
        if (Math.abs(d + 3.4) < 0.8 && r < 6) return light[1];
        if (r < 2.2 + warm * 2.2 && f.s % 2 === 0) return f.c > 1 ? light[0] : amber[f.c + 2];
        return u - v > 3.2 ? amber[Math.max(0, f.c - 1)] : amber[f.c];
      })));
    }
    for (const [x, y] of [[28, 12], [-6, 31], [31, -14]]) edge(() => prism("z", 0, 1.8, [[x - 4, y], [x + 1, y - 3], [x + 4, y + 2]], amber[3]));
    for (let i = 0; i < 6; i++) {
      const f = FL[[31, 33, 22, 8, 26, 3][i] % FL.length];
      twinkle(t, i * 8, [f.x, f.y, f.z + 4], "#ffe45c", 3);
    }
    for (let i = 0; i < 5; i++) {
      const u = mod(t / 48 + hash(i + 3), 1);
      if (u < 0.8) spark([hash(i) * 30 - 15, hash(i + 8) * 30 - 15, 30 + u * 18], u < 0.4 ? 1 : 0, u < 0.4 ? "#ffd45c" : "#f88c28");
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
return shellac_amber_flakes_iso;
},
function(){
const bombo_leguero_drum_iso = (() => {
  // 毛皮縁と紐締めの南米大太鼓ボンボレグエロ　12fps・48コマ（アイソメトリック立体）
  const N = 80, K = 0.673, OX = 39.327, OY = 61.208;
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

  const log = ramp("#b0642c", 0.5), logD = ramp("#7c4020", 0.45), furW = ramp("#f4ead6", 0.36), furB = ramp("#8c5630", 0.45), furT = ramp("#d0a070"), cord = ramp("#f0d090", 0.35), stick = ramp("#d8a058", 0.45), felt = ramp("#d03c3c");
  function patch(x, y) {
    const v = Math.sin(x * 0.27 + Math.sin(y * 0.21) * 2.2) + Math.sin(y * 0.31 - x * 0.09);
    if (v > 1.05) return furB;
    if (v > 0.78) return furT;
    return hash(Math.floor(x / 2) * 17 + Math.floor(y / 2) * 5) > 0.88 ? furT : furW;
  }
  function scene(t) {
    const u = mod(t, 12), side = mod(t, 24) < 12 ? 0 : 1;
    cyl(0, 0, 5, 33, 24, 24, log, (x, y, z) => {
      const q = Math.atan2(y, x) * 24, w = mod(q, 15.08), zig = 8 + (w < 7.54 ? w : 15.08 - w) / 7.54 * 22;
      if (Math.abs(z - zig) < 1.3) return cord;
      if (Math.abs(z - zig) < 2.3) return logD;
      return mod(q + Math.sin(z * 0.28) * 2.2, 6.4) < 1 ? logD : log;
    });
    for (const z of [4, 34]) {
      edge(() => cyl(0, 0, z - 3, z + 3, 26, 26, furW, (x, y, pz, a, b, c) => {
        if (c > 0.9) return patch(x, y);
        return mod(Math.atan2(y, x) * 26 + Math.sin(pz) * 2, 17) < 7 ? furB : furW;
      }));
      for (let i = 0; i < 26; i++) {
        const q = i / 26 * TAU;
        ball([Math.cos(q) * 25.4, Math.sin(q) * 25.4, z + (i % 2 ? 2 : -2.4)], 2, hash(i + z) > 0.62 ? furB : furT);
      }
    }
    const hits = [[-9, 9], [9, -7]];
    cyl(0, 0, 37, 38.2, 22, 22, furW, (x, y) => {
      const h = hits[side], d = Math.hypot(x - h[0], y - h[1]);
      if (u < 8 && Math.abs(d - 3 - u * 2.1) < (u < 4 ? 1.3 : 0.8)) return ramp("#e89c40", 0.3);
      return patch(x + 3, y - 2);
    });
    hits.forEach((h, i) => {
      const local = mod(t - i * 12, 24);
      const lift = local < 2 ? 0 : local < 14 ? Math.sin((local - 2) / 12 * Math.PI / 2) : Math.cos((local - 14) / 10 * Math.PI / 2) ** 2;
      const hand = i === 0 ? [-33, 9, 60 + lift * 7] : [11, -33, 60 + lift * 7];
      const head = [h[0], h[1], 42 + lift * 18];
      edge(() => {
        cap(hand, head, 1.8, stick);
        ball(hand, 2.6, logD);
        ball(head, 4.4, i ? felt : furW, (x, y, z) => z < head[2] - 1.6 ? logD : i ? felt : furW);
      });
      if (local < 3) for (let k = 0; k < 4; k++) {
        const q = k * TAU / 4 + 0.4;
        spark([h[0] + Math.cos(q) * (8 + local * 2), h[1] + Math.sin(q) * (8 + local * 2), 41], local < 2 ? 1 : 0, "#ffe45c");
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
return bombo_leguero_drum_iso;
}
]);
