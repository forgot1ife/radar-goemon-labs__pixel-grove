window.pixelBatch("6311-iso",[
function(){
const crystal_stepping_tile_iso = (() => {
  // 水晶の浮遊踏み石　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 34; K = 0.88;
  const top = ramp("#8fdcf2", 0.45), side = ramp("#4aa9da", 0.55), low = ramp("#3a7fc4", 0.55), deep = ramp("#2f5da6", 0.45);
  const vein = ramp("#d9fbff", 0.2), veinD = ramp("#b4eefa", 0.25);
  function build(t, S) {
    const a = t / N * TAU, z = Math.sin(a) * 2.6;
    const hexa = (r, h) => { const p = []; for (let i = 0; i < 6; i++) { const g = i * TAU / 6 + 0.26; p.push([Math.cos(g) * r, Math.sin(g) * r, h]); } return p; };
    const faceList = (n) => {
      const f = [];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push([i, j, n + j]); f.push([i, n + j, n + i]); }
      f.push([0, 1, 2]); f.push([n, n + 1, n + 2]);
      return f;
    };
    const pulse = (t % 24) * 1.7 - 8;
    // 上の六角タイル
    S.line_(() => S.faces(hexa(25, z - 1).concat(hexa(22, z + 6)), faceList(6), side, (x, y, zz, i, nz) => {
      if (nz < 0.9) return ((Math.floor((x - y) * 0.35 + 40) % 4) === 0) ? top : side;
      const r = Math.sqrt(x * x + y * y);
      if (r > 19.4) return veinD;
      if (Math.abs(r - pulse) < 1.3) return vein;
      const g = Math.atan2(y, x) - 0.26;
      const s = Math.abs(Math.sin(g * 3)) * r;
      if (s < 1.1 && r > 4) return veinD;
      return ((Math.floor((x + y) * 0.22 + 40) % 3) === 0) ? side : top;
    }));
    // 下の尖った結晶
    S.line_(() => S.faces(hexa(22, z - 1).concat([[0, 0, z - 34]]), [[0, 1, 6], [1, 2, 6], [2, 3, 6], [3, 4, 6], [4, 5, 6], [5, 0, 6], [0, 1, 2]], low, (x, y, zz) => {
      const d = zz - z;
      if (Math.abs(d + 1 + (t % 24) * 1.3 - 2) < 1) return veinD;
      return ((Math.floor(Math.atan2(y, x) * 4.5 + 20) % 3) === 0) ? deep : low;
    }));
    // 周りを回る欠片
    for (let i = 0; i < 3; i++) {
      const g = a + i * TAU / 3, cx = Math.cos(g) * 26, cy = Math.sin(g) * 26, cz = z - 10 + Math.sin(a * 2 + i * 2) * 3;
      S.line_(() => S.faces([[cx - 2.6, cy, cz], [cx, cy - 2.6, cz], [cx + 2.6, cy, cz], [cx, cy + 2.6, cz], [cx, cy, cz + 4.8], [cx, cy, cz - 4.8]],
        [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 0, 5]], top));
    }
    S.glint([-12, 8, z + 6], WHITE, 0, 0); S.glint([-12, 8, z + 6], WHITE, 1, 0); S.glint([-12, 8, z + 6], WHITE, -1, 1);
    S.tw(t, 4, [-14, 10, z + 7]);
    S.tw(t, 20, [12, -14, z + 7]);
    S.tw(t, 36, [8, 14, z - 2]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_stepping_tile_iso;
},
function(){
const pleated_tartan_cape_iso = (() => {
  // 格子柄のショートケープ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 41; K = 0.9;
  const green = ramp("#1f6b4a", 0.55), greenD = ramp("#164a3a", 0.45), red = ramp("#c83440", 0.55), redD = ramp("#8f2336", 0.45);
  const yellow = ramp("#f0c752", 0.45), gold = ramp("#e8b23c", 0.55), lining = ramp("#7a2233", 0.5);
  function build(t, S) {
    const w = t / N * TAU * 2;
    const pleats = 13;
    // ひだのある裾広がりの本体。裾は波形に切り抜いて、風でうねらせる
    S.line_(() => S.cyl(0, 0, -17, 24, 27, 9.5, green, (x, y, z, inside, nz) => {
      let u = Math.atan2(y, x) - 0.06; if (u < 0) u += TAU;
      const p = u * pleats / TAU, col = p - Math.floor(p);
      const hem = -12 + Math.sin(w - u * 2) * 2.6 - Math.sin(col * Math.PI) * 3;
      if (z < hem) return null;
      if (z < hem + 1.8) return col > 0.6 ? gold : yellow;
      const fold = col > 0.68;
      const k = (z - Math.sin(w - u * 2) * 1.2 + 60) % 12;
      const vert = col > 0.18 && col < 0.48, horiz = k < 3.6;
      if ((k > 7 && k < 8.3) || (col > 0.57 && col < 0.66)) return fold ? gold : yellow;
      if (vert && horiz) return fold ? redD : red;
      if (vert || horiz) return fold ? lining : redD;
      return fold ? greenD : green;
    }));
    // 立ち襟と首の開き
    S.line_(() => S.tube(0, 0, 23, 31, 10.5, 9.2, 2.4, 25, green, (x, y, z, inside) => (inside ? lining : (z > 29.4 ? gold : greenD))));
    // 前の合わせと金の留め具
    const q = Math.SQRT1_2;
    const fr = (r, z, s) => [r * q + s * q, r * q - s * q, z];
    S.path([fr(10.2, 23, 0), fr(18, 7, 0), fr(26, -10, 0)], greenD[0], 14);
    for (const s of [-4.5, 4.5]) S.line_(() => S.ball(fr(11.5, 21, s), 2.8, gold));
    const sag = 17.5 + Math.sin(w) * 0.6;
    S.path([fr(12.5, 20, -4.5), fr(14.5, sag, 0), fr(12.5, 20, 4.5)], gold[3], 12);
    S.tw(t, 6, fr(13.5, 22, -4.5));
    S.tw(t, 30, fr(13.5, 22, 4.5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pleated_tartan_cape_iso;
},
function(){
const iced_hojicha_latte_iso = (() => {
  // 二層の冷たいほうじ茶ラテ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 56; K = 0.82;
  const milk = ramp("#f4ead8", 0.3), milkD = ramp("#e0cdb0", 0.35), tea = ramp("#a4612f", 0.55), teaL = ramp("#c98a50", 0.45), teaD = ramp("#7d4322", 0.45);
  const glass = ramp("#cfeaf2", 0.3), glassD = ramp("#8fbccd", 0.45), ice = ramp("#e6c9a0", 0.3), iceL = ramp("#fbefd6", 0.2), straw = ramp("#3f8f6b", 0.55), coaster = ramp("#b98552", 0.5);
  function build(t, S) {
    const a = t / N * TAU;
    const R = 18, top = 41;
    S.line_(() => S.cyl(0, 0, -6, -2.5, 22, 22, coaster, (x, y, z, i, nz) => {
      if (nz < 0.5) return coaster;
      return (Math.abs(Math.sqrt(x * x + y * y) - 20) < 0.8) ? ramp2 : coaster;
    }));
    // グラス本体：下は牛乳、上はほうじ茶の二層
    S.line_(() => S.cyl(0, 0, -2.5, 36, R - 3, R, glass, (x, y, z, i, nz) => {
      if (nz > 0.5) return tea;
      const u = Math.atan2(y, x) - Math.PI / 4;
      if (z < 0.5) return glassD;
      if (u > -0.98 && u < -0.78 && z > 4 && z < 33) return WH;
      if (u < -0.64 && u > -0.7 && z > 6 && z < 30) return WH;
      const edge = 17 + Math.sin(u * 5 + a) * 1.8 + Math.sin(u * 11 - a * 2) * 0.9;
      if (Math.abs(u) > 1.42) return glassD;
      if (z < edge - 3) return z < 4 ? milkD : milk;
      if (z < edge) return ((Math.floor(u * 9 + z) % 3) === 0) ? teaL : milkD;
      if (z < edge + 3) return teaL;
      return z > 30 ? teaD : tea;
    }));
    // 液面から上のガラスの縁
    S.line_(() => S.tube(0, 0, 36, top, R, R + 0.7, 1.8, 36.5, glass, (x, y, z, inside, nz) => {
      if (inside) return nz > 0.9 ? tea : glassD;
      return glass;
    }));
    // 氷
    const cubes = [[-6, 3, 0, 0.3], [6, -4, 2.1, -0.5], [4, 8, 4.2, 0.9]];
    for (const [x, y, ph, rot] of cubes) {
      const z = 39 + Math.sin(a * 2 + ph) * 1.7;
      S.rot(mul(Rz(rot + Math.sin(a + ph) * 0.15), Rx(0.18 * Math.sin(a * 2 + ph))), [x, y, z]);
      S.line_(() => S.box(x, y, z, 4.6, 4.6, 3.6, ice, (lx, ly, lz) => ((lx - x + ly - y) < -5 ? iceL : ice)));
      S.end();
    }
    // ストロー
    S.line_(() => S.chain([[2, -6, 32], [6, -11, 56]], 1.9, 1.9, straw, (x, y, z) => ((Math.floor(z / 4) % 3) === 0 ? iceL : straw), 0.9));
    // 結露の雫
    for (const [u, z0, ph] of [[0.55, 30, 0], [-0.25, 14, 17], [0.95, 20, 31]]) {
      const k = ((t + ph) % 48) / 48, z = z0 - Math.max(0, k - 0.45) * 22, g = Math.PI / 4 + u;
      const r = R - 3 + (z + 2.5) / 38.5 * 3 + 0.4;
      S.stamp([Math.cos(g) * r, Math.sin(g) * r, z], [".W.", "WWB", "BBB"], { W: hx("#ffffff"), B: hx("#8fbccd") }, 4);
    }
    S.tw(t, 10, [-11, 11, 39]);
    S.tw(t, 32, [13, 6, 26]);
  }
  const WH = flat("#fdfdff"), ramp2 = ramp("#8a5a34", 0.45);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_hojicha_latte_iso;
},
function(){
const clockwork_tin_whale_iso = (() => {
  // ぜんまい仕掛けのブリキ鯨　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 43; K = 0.97; OX = 38;
  const blue = ramp("#3f8fe0", 0.6), blueD = ramp("#2862b0", 0.5), belly = ramp("#f3e6c4", 0.4), red = ramp("#e03b40", 0.55);
  const tin = ramp("#aeb8cc", 0.55), black = ramp("#352c48", 0.4), seam = ramp("#245394", 0.4);
  function build(t, S) {
    const a = t / N * TAU, bob = Math.sin(a * 2) * 1;
    const flap = Math.sin(a * 4) * 0.42;
    // 台車の車輪
    for (const [x, y] of [[-11, 9], [11, 9], [-11, -9], [11, -9]]) {
      S.rot(Ry(Math.PI / 2), [x, y, -15]);
      S.line_(() => S.cyl(x, y, -17, -13, 5, 5, black));
      S.end();
      S.line_(() => S.ball([x + (x > 0 ? 2.4 : -2.4), y, -15], 1.8, tin));
    }
    // 胴体（頭は左手前）
    const cz = bob;
    S.line_(() => S.ell(0, 3, cz, 16, 21, 14.5, blue, (x, y, z) => {
      const d = z - cz;
      if (d < -3 + Math.sin(y * 0.6) * 0.8) return ((Math.floor(x + 40) % 5) === 0) ? tin : belly;
      if (d < -1.4) return tin;
      if (Math.abs(y + 2) < 0.6 || Math.abs(x) < 0.5 && y < 4) return seam;
      return blue;
    }));
    // 尾
    S.line_(() => S.chain([[0, -14, cz + 1], [0, -20, cz + 4], [0, -24, cz + 7]], 6.6, 3, blue, null, 1.2));
    const pivot = [0, -24, cz + 7];
    S.rot(Rx(flap), pivot);
    for (const s of [-1, 1]) {
      S.rot(mul(Rx(flap), Rz(s * 0.6)), pivot);
      S.line_(() => S.ell(s * 6.5, -27, cz + 8, 8, 4.4, 2.2, blueD));
    }
    S.end();
    // 胸びれ
    for (const s of [-1, 1]) S.line_(() => S.ell(s * 15.5, 6, cz - 6 + Math.sin(a * 4 + 1) * 1, 5, 7, 2, blueD));
    // 顔
    for (const [x, y] of [[13.4, 14], [-7, 22.4]]) {
      S.stamp([x, y, cz + 2], [".KKK.", "KWWKK", "KWKKK", "KKKKK", ".KKK."], { K: OUT, W: hx("#ffffff") }, 6);
    }
    S.path([[14.5, 14, cz - 4], [9, 20, cz - 5], [3, 23.6, cz - 4]], seam[0], 8);
    S.stamp([10, 19, cz - 1], ["PP", "PP"], { P: hx("#ff8fa3") }, 8);
    // ぜんまいの鍵
    S.line_(() => S.cyl(0, 0, cz + 13, cz + 17.5, 3.4, 3, tin));
    S.line_(() => S.cyl(0, 0, cz + 17, cz + 23, 1.4, 1.4, tin));
    const g = a * 3 - 0.78;
    for (const s of [-1, 1]) {
      const x = Math.cos(g) * 5.4 * s, y = Math.sin(g) * 5.4 * s;
      const M = mul(Rz(g), Rx(-Math.PI / 2));
      S.rot(M, [x, y, cz + 27]);
      S.line_(() => S.ring(x, y, cz + 25.8, cz + 28.2, 5.6, 2.2, red));
      S.end();
    }
    S.line_(() => S.ball([0, 0, cz + 25], 2.4, red));
    S.glint([6, 10, cz + 12], WHITE, 0, 0); S.glint([6, 10, cz + 12], WHITE, 1, 0); S.glint([6, 10, cz + 12], WHITE, -1, 1);
    S.tw(t, 8, [-8, 8, cz + 14]);
    S.tw(t, 30, [3, 4, cz + 30]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_tin_whale_iso;
},
function(){
const archery_quiver_stand_iso = (() => {
  // 競技アーチェリーの矢立て　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 51; K = 0.71;
  const blue = ramp("#2f74d6", 0.6), white = ramp("#eef1f8", 0.35), black = ramp("#3a3550", 0.4), steel = ramp("#a3adc6", 0.55);
  const gold = ramp("#f0b732", 0.55), shaft = ramp("#d9c39a", 0.45);
  const fl = [ramp("#e6343f"), ramp("#ffd23a", 0.45), ramp("#2fbf8a"), ramp("#f5f6fb", 0.35), ramp("#ff7a2e"), ramp("#d84fc0")];
  function build(t, S) {
    const a = t / N * TAU * 2;
    // 三本脚の台
    for (const g of [0.75, 0.75 + TAU / 3, 0.75 + TAU * 2 / 3]) {
      const p = [Math.cos(g) * 19, Math.sin(g) * 19, -12];
      S.line_(() => S.chain([[0, 0, -3], p], 1.9, 1.7, black, null, 0.9));
      S.line_(() => S.ball(p, 2.6, steel));
    }
    // 矢筒
    S.line_(() => S.cyl(0, 0, -6, -2, 8, 9, black));
    S.line_(() => S.tube(0, 0, -2, 18, 8.5, 11, 1.8, 15, blue, (x, y, z, inside) => {
      if (inside) return black;
      if (z > 15.5) return black;
      const u = Math.atan2(y, x);
      const v = z - u * 4;
      if (v > 5 && v < 11) return white;
      if (v > 13 && v < 14.6) return white;
      return blue;
    }));
    S.stamp([7.4, 7.4, 3], ["..Y..", ".YRY.", "YRWRY", ".YRY.", "..Y.."], { Y: gold[2], R: fl[0][2], W: hx("#ffffff") }, 9);
    // 矢と矢羽根
    const arrows = [[-8, 0, 24, 48, 0], [0, -8, 23, 52, 1], [-2, 2, 25, 42, 2], [7, -5, 25, 46, 3], [6, 3, 22, 36, 4], [-6, 7, 23, 35, 5]];
    for (const [x, y, z0, z1, i] of arrows) {
      const s = Math.sin(a + i * 1.7) * 1.1;
      const tx = x * 1.8 + s, ty = y * 1.8 - s;
      const at = k => [x + (tx - x) * k, y + (ty - y) * k, 12 + (z1 - 12) * k];
      S.line_(() => S.chain([at(0), at(1)], 0.9, 0.9, shaft, null, 0.9));
      const p0 = at(0.7), p1 = at(0.99);
      for (const [dx, dy] of [[3.6, -3.6], [-3.6, 3.6]]) {
        S.line_(() => S.faces([[p0[0], p0[1], p0[2]], [p1[0], p1[1], p1[2]], [p0[0] + dx, p0[1] + dy, p0[2] + 2], [p1[0] + dx, p1[1] + dy, p1[2] - 4],
          [p0[0] + 0.9, p0[1] + 0.9, p0[2]], [p1[0] + 0.9, p1[1] + 0.9, p1[2]]], [[0, 1, 3], [0, 3, 2], [4, 5, 3], [0, 4, 2], [1, 5, 3], [0, 1, 5]], fl[i]));
      }
      S.line_(() => S.ball(at(1.03), 1.5, gold));
    }
    // 立てかけた矢：金色の鏃
    const tail = [-6, 20, 14], head = [14, 16, -12];
    S.line_(() => S.chain([tail, head], 1, 1, steel, null, 0.9));
    S.line_(() => S.spike([13, 16.2, -10.8], [19, 15, -18], 3.4, gold));
    for (const [dx, dz] of [[-3.5, 1], [1, 4]]) S.line_(() => S.chain([[tail[0] + 3, tail[1] - 0.6, tail[2] - 4], [tail[0] + dx, tail[1], tail[2] + dz]], 1.6, 1, fl[0], null, 0.8));
    S.tw(t, 6, [18, 16, -16]);
    S.tw(t, 22, [-2, 6, 42]);
    S.tw(t, 38, [17, 16, -15]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archery_quiver_stand_iso;
},
function(){
const amber_glass_suncatcher_iso = (() => {
  // 琥珀ガラスの窓飾り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 41; K = 0.95;
  const gold = ramp("#e6ad3a", 0.55), goldL = ramp("#ffe08a", 0.3), amber = ramp("#f2951f", 0.6), honey = ramp("#ffc23c", 0.45), deep = ramp("#c4601c", 0.5);
  function build(t, S) {
    const a = t / N * TAU, swing = Math.sin(a);
    const turn = Math.sin(a) * 0.38;
    const cz = 12;
    // 吊り金具
    S.line_(() => S.ypr(-1, 1, [[-1.2, cz + 22], [1.2, cz + 22], [1.2, cz + 27], [-1.2, cz + 27]], gold));
    S.rot(Rx(-Math.PI / 2), [0, 0, cz + 30]);
    S.line_(() => S.ring(0, 0, cz + 29, cz + 31, 4.2, 2, gold));
    S.end();
    // 金の細い輪（手前を向けて少し回る）
    const face = mul(Rz(-Math.PI / 4 + turn), Rx(-Math.PI / 2));
    S.rot(face, [0, 0, cz]);
    S.line_(() => S.ring(0, 0, cz - 2.2, cz + 2.2, 22.5, 18.8, gold, (x, y) => (((Math.atan2(y, x) * 4 + a * 4 + 40) % TAU) < 0.9 ? goldL : gold)));
    S.end();
    for (const [dx, dz] of [[0, 20], [0, -20], [20, 0], [-20, 0]]) {
      const g = -Math.PI / 4 + turn + Math.PI / 4;
      S.line_(() => S.chain([[dx * 0.72 * Math.cos(g - Math.PI / 4), -dx * 0.72 * Math.sin(g + Math.PI / 4), cz + dz * 0.72], [dx * 0.95 * Math.cos(g - Math.PI / 4), -dx * 0.95 * Math.sin(g + Math.PI / 4), cz + dz * 0.95]], 0.9, 0.9, goldL, null, 0.7));
    }
    // 中央の切子ガラス（八面体が回る）
    const spin = t / N * TAU / 2;
    const vs = [];
    for (let i = 0; i < 4; i++) vs.push([Math.cos(spin + i * TAU / 4) * 11.5, Math.sin(spin + i * TAU / 4) * 11.5, cz]);
    vs.push([0, 0, cz + 15], [0, 0, cz - 15]);
    const fs8 = [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 0, 5]];
    S.line_(() => S.faces(vs, fs8, amber, (x, y, z) => {
      const k = (x - y) * 0.7 + (z - cz);
      if (Math.abs(k - ((t % 24) * 2.4 - 26)) < 1.5) return goldL;
      return z > cz ? (Math.abs(z - cz - 7) < 4 && ((Math.atan2(y, x) - spin + 8) % 1.57) < 0.7 ? honey : amber) : deep;
    }));
    // 雫玉の下げ飾り
    for (const [h, len0, ph, r] of [[-11, 8, 0, 3.4], [0, 12, 1.7, 4.2], [11, 8, 3.4, 3.4]]) {
      const from = V(h, cz - (h ? 18 : 22), 0), s = Math.sin(a * 2 + ph) * 1.8;
      const to = V(h + s, cz - (h ? 18 : 22) - len0, 0);
      S.line_(() => S.chain([from, to], 0.7, 0.7, gold, null, 0.8));
      S.line_(() => S.ball(to, 1.7, goldL));
      const b = V(h + s * 1.2, cz - (h ? 18 : 22) - len0 - r * 1.6, 0);
      S.line_(() => S.faces([[b[0] - r, b[1], b[2]], [b[0], b[1] - r, b[2]], [b[0] + r, b[1], b[2]], [b[0], b[1] + r, b[2]], [b[0], b[1], b[2] + r * 1.7], [b[0], b[1], b[2] - r]],
        [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 0, 5]], h ? amber : honey));
      S.glint(b, WHITE, -1, -1);
    }
    // はじける金の光粒
    for (let i = 0; i < 6; i++) {
      const k = ((t + i * 8) % 24) / 24, g = i * TAU / 6 + 0.4;
      const x = 40 + Math.cos(g) * (21 + k * 10), y = OY - cz + Math.sin(g) * (20 + k * 9);
      if (k < 0.34) S.spark(x, y, k < 0.12 || k > 0.24 ? 1 : 2, hx("#ffc23c"));
      else if (k < 0.62) S.dot(x, y, hx("#ffb02e"));
    }
    S.tw(t, 8, V(-4, cz + 5, 14));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_glass_suncatcher_iso;
},
function(){
const ceramic_ocarina_bird_iso = (() => {
  // 小鳥形の陶器オカリナ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 48;
  const sky = ramp("#62bdec", 0.55), skyD = ramp("#3f8fd0", 0.5), cream = ramp("#f8ecd4", 0.3), beak = ramp("#f4a62a", 0.5);
  const hole = hx("#2b1c3c"), lip = hx("#3a78b8"), white = flat("#ffffff");
  function build(t, S) {
    const a = t / N * TAU, z = Math.sin(a * 2) * 1.2;
    // 胴（頭は左手前、吹き口は右奥）
    const glaze = (x, y, zz) => {
      const d = zz - z;
      if (d < -3.5 + Math.sin(x * 0.45) * 0.8 && y > -12) return cream;
      if (d < -10) return cream;
      return sky;
    };
    S.grp(() => {
      S.ell(0, -1, z, 17, 20, 14, sky, glaze);
      S.ell(0, 11, z + 10, 11.5, 11.5, 11, sky, glaze);
    });
    S.line_(() => S.spike([0, -16, z + 3], [0, -31, z + 13], 8, skyD));
    S.line_(() => S.chain([[0, -28, z + 11], [0, -31, z + 13]], 2.6, 2.6, sky, null, 0.8));
    // くちばし
    S.line_(() => S.spike([0, 21, z + 9.5], [0, 30, z + 8], 4.2, beak));
    // 翼
    for (const s of [-1, 1]) S.line_(() => S.ell(s * 15.5, -5, z + 1, 4, 10.5, 7, skyD, (x, y, zz) => ((Math.floor((y - zz) * 0.5 + 40) % 4) === 0 && y < -5 ? sky : skyD)));
    // 目
    const eye = (t % 48) > 43 ? [".....", ".....", "KKKKK", "....."] : [".KKK.", "KWWKK", "KWKKK", "KKKKK", ".KKK."];
    S.stamp([8.4, 17.5, z + 13], eye, { K: OUT, W: hx("#ffffff") }, 7);
    S.stamp([7, 20, z + 7], ["PPP", "PPP"], { P: hx("#ff94ab") }, 7);
    // 指穴
    for (const [x, y, zz] of [[13, 5, 6], [13.6, -2, 7.5], [11, -9, 9], [6, -3, 13]]) {
      S.stamp([x, y, z + zz], [".LLL.", "LHHHL", "LHHHL", ".HHH."], { H: hole, L: lip }, 8);
    }
    // 釉薬のつや
    for (const [dx, dy] of [[0, 0], [1, 0], [2, -1], [3, -1], [0, 1], [-1, 2]]) S.glint([-8, 5, z + 11], WHITE, dx, dy);
    S.glint([-4, 12, z + 19], WHITE, 0, 0); S.glint([-4, 12, z + 19], WHITE, 1, 0);
    // 浮かぶ音符と光の粒
    const NOTE = [["...KK.", "...KcK", "...K.K", "...K..", ".KKK..", "KccK..", ".KK..."], ["..KKKKK", "..KcccK", "..KKKKK", "..K...K", "KKK.KKK", "KcK.KcK", "KKK.KKK"]];
    const cols = ["#ff7aa8", "#ffd23f", "#8fe3a0"];
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48;
      if (k > 0.85) continue;
      const x = Math.round([14, 55, 36][i] + Math.sin(k * 8 + i * 2) * 3), y = Math.round([31, 25, 17][i] - k * 12);
      NOTE[i % 2].forEach((row, j) => { for (let c = 0; c < row.length; c++) if (row[c] !== ".") S.dot(x + c, y + j, row[c] === "K" ? OUT : hx(cols[i])); });
    }
    for (let i = 0; i < 5; i++) {
      const k = ((t + i * 11) % 24) / 24;
      if (k < 0.6) S.dot([24, 48, 64, 13, 58][i], Math.round([22, 14, 34, 43, 17][i] - k * 6), hx(i % 2 ? "#ffe66d" : "#aee6ff"));
    }
    S.tw(t, 12, [-3, -6, z + 14]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_ocarina_bird_iso;
},
function(){
const raw_indigo_leaves_iso = (() => {
  // 摘みたての藍の生葉束　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 46;
  const leafA = ramp("#1f7a70", 0.6), leafB = ramp("#2c9180", 0.55), leafC = ramp("#1b6070", 0.55), vein = ramp("#6cc4a4", 0.4);
  const stem = ramp("#2f6b4a", 0.5), twine = ramp("#d9b46a", 0.5), twineD = ramp("#a97c42", 0.45), indigo = ramp("#2b3fae", 0.55);
  function build(t, S) {
    const a = t / N * TAU;
    const hub = V(0, -12, 0);
    // 葉：[先端の横, 縦, 奥行き, 幅, 色, 位相]
    const leaves = [[-9, 32, -12, 8.5, leafC, 0.5], [11, 31, -10, 8, leafC, 2.1], [-25, 19, -5, 8, leafB, 3.3], [25, 18, -3, 8, leafA, 4.6], [1, 27, 2, 9.5, leafB, 1.2], [-20, 1, 8, 7, leafA, 5.4], [18, 3, 9, 7.5, leafB, 0]];
    const drips = [];
    for (const [h, v, d, w, m, ph] of leaves) {
      const s = Math.sin(a * 2 + ph) * 1.1;
      const base = V(h * 0.1, -9 + (v + 9) * 0.1, d * 0.3);
      const tip = V(h + s, v + s * 0.4, d);
      const len0 = Math.hypot(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]);
      const ax = [(tip[0] - base[0]) / len0, (tip[1] - base[1]) / len0, (tip[2] - base[2]) / len0];
      // 葉面は手前(1,1,1)を向ける
      let side = [ax[1] - ax[2], ax[2] - ax[0], ax[0] - ax[1]];
      const sl = Math.hypot(side[0], side[1], side[2]);
      side = [side[0] / sl, side[1] / sl, side[2] / sl];
      const nor = [side[1] * ax[2] - side[2] * ax[1], side[2] * ax[0] - side[0] * ax[2], side[0] * ax[1] - side[1] * ax[0]];
      const at = (k, u, n) => [base[0] + (tip[0] - base[0]) * k + side[0] * u + nor[0] * n, base[1] + (tip[1] - base[1]) * k + side[1] * u + nor[1] * n, base[2] + (tip[2] - base[2]) * k + side[2] * u + nor[2] * n];
      const outline = [[0, 0], [0.22, w * 0.72], [0.5, w], [0.76, w * 0.68], [1, 0], [0.76, -w * 0.68], [0.5, -w], [0.22, -w * 0.72]];
      const n = outline.length;
      const vs = outline.map(([k, u]) => at(k, u, 0.9)).concat(outline.map(([k, u]) => at(k, u, -0.9)));
      const faces = [[0, 2, 4], [n, n + 2, n + 4]];
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.line_(() => S.faces(vs, faces, m, (x, y, z) => {
        const rx = x - base[0], ry = y - base[1], rz = z - base[2];
        const k = rx * ax[0] + ry * ax[1] + rz * ax[2], u = rx * side[0] + ry * side[1] + rz * side[2];
        if (Math.abs(u) < 0.65 && k < len0 * 0.9) return vein;
        if ((((k - Math.abs(u) * 0.9) % 6.5) + 6.5) % 6.5 < 1.1 && Math.abs(u) < w * 0.72) return vein;
        return u > 0 ? m : (m === leafC ? leafA : leafC);
      }));
      drips.push(tip);
    }
    // 茎の束と麻紐
    for (const [h, d, i] of [[-7, 10, 0], [-2, 12, 1], [4, 11, 2], [8, 9, 3]]) {
      S.line_(() => S.chain([V(0, -10, d - 4), V(h * 0.4, -18, d), V(h, -27, d)], 1.8, 1.6, stem, null, 0.9));
    }
    S.line_(() => S.ell(...V(0, -14, 14), 5.6, 5.6, 4.4, twine, (x, y, z) => ((Math.floor(z * 0.9 + 40) % 2) ? twineD : twine)));
    S.line_(() => S.chain([V(3, -14, 19), V(8, -17 + Math.sin(a * 2), 19), V(10, -23 + Math.sin(a * 2), 19)], 1.1, 0.9, twine, null, 0.7));
    S.line_(() => S.chain([V(1, -15, 19), V(3, -21, 19), V(2 + Math.sin(a * 2 + 1), -26, 19)], 1.1, 0.9, twineD, null, 0.7));
    // 藍色の露
    const DROP = ["..K..", ".KbK.", "KbBBK", "KWBBK", ".KKK."];
    const SMALL = [".K.", "KbK", "KBK", ".K."];
    for (const [i, off] of [[3, 0], [2, 16], [6, 32]]) {
      const p = S.scr(...drips[i]), k = ((t + off) % 48) / 48;
      const rows = k < 0.3 ? SMALL : DROP;
      const fall = k < 0.55 ? 0 : (k - 0.55) / 0.45;
      const x = p[0], y = p[1] + 2 + Math.round(fall * fall * 16);
      if (fall > 0.92) continue;
      rows.forEach((row, j) => { for (let c = 0; c < row.length; c++) if (row[c] !== ".") S.dot(x - (row.length >> 1) + c, y + j, row[c] === "K" ? OUT : row[c] === "W" ? WHITE : row[c] === "b" ? indigo[3] : indigo[2]); });
    }
    S.tw(t, 6, V(-4, 14, 14));
    S.tw(t, 28, V(12, 10, 14));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_indigo_leaves_iso;
},
function(){
const copper_tea_canister_iso = (() => {
  // 鎚目模様の銅製茶筒　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 52; K = 0.94;
  const copper = ramp("#c8683a", 0.6), copperL = ramp("#e89360", 0.5), copperD = ramp("#9a4628", 0.5), inner = ramp("#7a3a2a", 0.5);
  const tea = ramp("#6fae3c", 0.55), teaL = ramp("#a6d65a", 0.45), band = ramp("#e6b65a", 0.5), paper = ramp("#f2e6c8", 0.3);
  function build(t, S) {
    const k = t / N;
    const lift = k < 0.12 ? 0 : k < 0.34 ? (1 - Math.cos((k - 0.12) / 0.22 * Math.PI)) / 2 : k < 0.74 ? 1 : k < 0.94 ? (1 + Math.cos((k - 0.74) / 0.2 * Math.PI)) / 2 : 0;
    const R = 16, top = 30;
    // 鎚目：六角に並んだ浅いくぼみ
    const hammer = (x, y, z) => {
      const u = (Math.atan2(y, x) + Math.PI) * R / 7.2, row = Math.floor(z / 6 + 10), v = z / 6 + 10 - row;
      const c = u + (row % 2) * 0.5, f = c - Math.floor(c);
      const d = Math.hypot((f - 0.5) * 7.2, (v - 0.5) * 6), e = (f - 0.5) + (v - 0.5);
      if (d < 2.6 && e > 0.18) return copperL;
      if (d < 2.6 && e < -0.3) return copperD;
      return copper;
    };
    S.line_(() => S.cyl(0, 0, -7, -3.5, R + 1, R + 1, copperD));
    S.line_(() => S.tube(0, 0, -3.5, top, R, R, 1.8, top - 3, copper, (x, y, z, inside, nz) => {
      if (inside) {
        if (nz > 0.9) return ((Math.floor(x * 0.9 + y * 0.4 + 40) % 3) === 0 || (Math.floor(x * 0.3 - y * 1.1 + 60) % 5) === 0) ? teaL : tea;
        return inner;
      }
      if (nz > 0.5) return copperL;
      if (z > top - 3 || (z > 1 && z < 2.6)) return band;
      return hammer(x, y, z);
    }));
    // 和紙のラベル
    const lab = (u, z) => { const g = Math.PI / 4 + u / R; return [Math.cos(g) * (R + 0.3), Math.sin(g) * (R + 0.3), z]; };
    S.stamp(lab(0, 14), ["KKKKKKKKK", "KPPPPPPPK", "KPPPGPPPK", "KPPGGGPPK", "KPGGDGGPK", "KPPGDGPPK", "KPPPDPPPK", "KPPPPPPPK", "KPPPPPPPK", "KKKKKKKKK"], { K: copperD[0], P: paper[2], G: tea[2], D: tea[0] }, 6);
    // 内蓋
    const lz = top - 2 + lift * 15;
    S.line_(() => S.cyl(0, 0, lz, lz + 3.5, R - 2.4, R - 2.4, copperL, (x, y, z, i, nz) => {
      if (nz > 0.5) { const r = Math.sqrt(x * x + y * y); return (r > 10.5 && r < 12) ? copperD : copperL; }
      return z > lz + 2.4 ? band : copper;
    }));
    S.line_(() => { S.cyl(0, 0, lz + 3.5, lz + 5, 2.4, 2.4, copperD); S.ell(0, 0, lz + 6.6, 4.2, 4.2, 2.6, band); });
    // 茶葉の香りの湯気
    if (lift > 0.3) {
      const body = hx("#eefbd6"), edge = hx("#6f9a58");
      S.steam([14, -2, top + 1], Math.round(8 + lift * 9), t, 0, body, edge);
      S.steam([-2, 14, top + 1], Math.round(7 + lift * 8), t, 1, body, edge);
      S.steam([-12, -12, top + 3], Math.round(6 + lift * 10), t, 2, body, edge);
      for (const [x, y, ph] of [[-17, 5, 0], [9, -16, 2]]) {
        const f = ((t + ph * 6) % 16) / 16;
        S.stamp([x, y, top + 3 + f * 12], ["..G", "GG.", "G.."], { G: tea[1] }, 40);
      }
    }
    S.glint([-9, 14.5, 26], WHITE, 0, 0); S.glint([-9, 14.5, 26], WHITE, 0, 1); S.glint([-9, 14.5, 26], WHITE, 0, 2); S.glint([-9, 14.5, 26], WHITE, 0, 3);
    S.tw(t, 6, [-7, 15, 22]);
    S.tw(t, 26, [15, 6, 4]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_tea_canister_iso;
},
function(){
const prism_star_burst_iso = (() => {
  // 七色星の炸裂エフェクト　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1; // K：画面への拡大率
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function around(c, x, y, z) { return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [a, b, c, d, e, f];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const NONE = new Float64Array(0);
  function add(k, src) {
    const o = { k, M: curM, t: curT, id: gid || ++nid, s: strong, sb: null, pl: src.pl ? Float64Array.from(src.pl) : NONE, q: src.q || NONE, c: src.c || NONE, e: src.e || NONE, mat: src.mat, pat: src.pat || null };
    const b = src.bb;
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    if (!curM) { // 回転なしは式で直接求める
      xa = OX + K * (b[0] - b[4]); xb = OX + K * (b[3] - b[1]);
      ya = OY + K * ((b[0] + b[1]) * 0.5 - b[5]); yb = OY + K * ((b[3] + b[4]) * 0.5 - b[2]); far = b[3] + b[4] + b[5];
    } else for (let i = 0; i < 8; i++) {
      const w = world(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]), d = w[0] + w[1] + w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy; if (d > far) far = d;
    }
    o.sb = [Math.max(2, Math.floor(xa - 1)), Math.min(size - 3, Math.ceil(xb)), Math.max(2, Math.floor(ya - 1)), Math.min(size - 3, Math.ceil(yb)), far + 1];
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey * dir, b = -ex * dir, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), bb: bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))), mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）。入れ子にはしない
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, bb: around([cx, cy, cz], a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], bb: [cx - m, cy - m, z0, cx + m, cy + m, z1], mat, pat });
    },
    // 穴あきの輪。軸はローカルz、外半径ro・内半径ri
    ring(cx, cy, z0, z1, ro, ri, mat, pat) {
      add(4, { q: [cx, cy, z0, z1, ro, ri], bb: [cx - ro, cy - ro, z0, cx + ro, cy + ro, z1], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], bb: around([cx, cy, cz], rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・茎・房）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d")]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), 0, c || WHITE, 1]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    // 湯気：下から上へ流れて細くなる白い筋
    steam(p, h, f, seed, body, edge) {
      const s = scr(p[0], p[1], p[2]), cw = body || hx("#f4f6ff"), ce = edge || hx("#968db3");
      for (let k = 0; k < h; k++) {
        if (((k - Math.floor(f / 2) + seed * 5) % 12 + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k, cw, ce]);
        if (k < h - 4) mist.push([x + 1, s[1] - k, cw, ce]);
      }
    },
    scr
  };

  // 画面上の位置（h=右、v=上、d=手前）を立体座標に直す
  function V(h, v, d) { d = d || 0; return [h / 2 + d, -h / 2 + d, v + d]; }
  // 任意の軸まわりの回転
  function Ra(a, ang) {
    const l = Math.hypot(a[0], a[1], a[2]), x = a[0] / l, y = a[1] / l, z = a[2] / l;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 頂点と面の番号から凸多面体を作る
  S.faces = function(vs, fsx, mat, pat) {
    const g = [0, 0, 0];
    for (const v of vs) for (let i = 0; i < 3; i++) g[i] += v[i] / vs.length;
    const pl = [];
    for (const f of fsx) {
      const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      pl.push(n[0], n[1], n[2], d);
    }
    add(0, { pl, bb: bounds(vs), mat, pat });
  };
  // 根元 p0 から先端 p1 へ向かう四角すい（刃・光条・尖り）
  S.spike = function(p0, p1, w, mat, pat) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const ref = Math.abs(d[2]) > Math.hypot(d[0], d[1]) ? [1, 0, 0] : [0, 0, 1];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const lu = Math.hypot(u[0], u[1], u[2]); u = [u[0] / lu * w, u[1] / lu * w, u[2] / lu * w];
    let q = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const lq = Math.hypot(q[0], q[1], q[2]); q = [q[0] / lq * w, q[1] / lq * w, q[2] / lq * w];
    const at = (a, k) => [p0[0] + a[0] * k, p0[1] + a[1] * k, p0[2] + a[2] * k];
    S.faces([at(u, 1), at(q, 1), at(u, -1), at(q, -1), p1], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2]], mat, pat);
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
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
    if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const up = za < zb;
      if (!up) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && up) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.sqrt(wx * wx + wy * wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.sqrt(x * x + y * y + kk * kk * r * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, R = ux * ux + uy * uy;
      let best = -1e9;
      const cz = ((dz > 0 ? q[3] : q[2]) - oz) / dz, cx = ux + cz * dx, cy = uy + cz * dy, cr = cx * cx + cy * cy;
      if (cr <= ro * ro && cr >= ri * ri) { best = cz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      if (A > 1e-9) {
        for (let w = 0; w < 2; w++) {
          const rad = w ? ri : ro, D = B * B - A * (R - rad * rad);
          if (D < 0) continue;
          const v = w ? (-B - Math.sqrt(D)) / A : (-B + Math.sqrt(D)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3]) {
            best = v; const k = (w ? -1 : 1) / rad;
            hnx = (ux + v * dx) * k; hny = (uy + v * dy) * k; hnz = 0;
          }
        }
      }
      if (best < -1e8) return false;
      s = best;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.sb[4] - a.sb[4]); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const [xa, xb, ya, yb, far] = p.sb, M = p.M; // far より手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れ、外周は1pxの輪郭で囲む
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, m[3]);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  OY = 40;
  const red = ramp("#ff4a55", 0.45), blue = ramp("#3d86ff", 0.5), yellow = ramp("#ffd233", 0.4), green = ramp("#3fd68a", 0.45), violet = ramp("#a75cff", 0.45), cyan = ramp("#43d6f2", 0.4), orange = ramp("#ff8a2e", 0.45);
  const core = [hx("#ffe9a8"), hx("#fff6d0"), hx("#ffffff"), hx("#ffffff"), hx("#ffffff")];
  function build(t, S) {
    const k = t / N;
    // 0コマ目は大きく開いた状態。収束してから再び弾ける
    const open = k < 0.3 ? 1 + Math.sin(k / 0.3 * Math.PI) * 0.07 : k < 0.66 ? 1 - 0.5 * (1 - Math.cos((k - 0.3) / 0.36 * Math.PI)) / 2 : 0.5 + 0.5 * (1 - Math.pow(1 - (k - 0.66) / 0.34, 3));
    const turn = Math.sin(t / N * TAU) * 0.12;
    const rays = [[90, 33, red], [38, 25, orange], [0, 33, blue], [-42, 27, violet], [-90, 32, yellow], [-140, 26, green], [180, 33, red], [136, 27, cyan]];
    rays.forEach(([deg, L, m], i) => {
      const g = deg * Math.PI / 180 + turn, d = (i % 2 ? 4 : 0);
      const tip = V(Math.cos(g) * L * open, Math.sin(g) * L * open, d);
      const base = V(Math.cos(g) * 3, Math.sin(g) * 3, d);
      S.line_(() => S.spike(base, tip, i % 2 ? 4.6 : 5.6, m));
    });
    // 中心の白い閃光
    const r = 6.6 + (1 - open) * 1.6 + (t % 6 < 3 ? 0.7 : 0);
    S.line_(() => S.ell(...V(0, 0, 9), r, r, r, core));
    for (let i = 0; i < 4; i++) {
      const g = i * TAU / 4 + TAU / 8 + turn * 2, L = r + 8 * open;
      S.spike(V(0, 0, 14), V(Math.cos(g) * L, Math.sin(g) * L, 14), 3, core);
    }
    // 飛び散る光片
    const cols = [red, yellow, blue, green, violet, cyan];
    for (let i = 0; i < 12; i++) {
      const g = i * TAU / 12 + 0.26, f = ((t + i * 17) % 24) / 24;
      const dist = 12 + f * 23, x = Math.cos(g) * dist, y = Math.sin(g) * dist;
      if (f > 0.9) continue;
      const s = f < 0.55 ? 2.6 : 1.7;
      const c = V(x, y, 2);
      if (i % 2) S.line_(() => S.box(c[0], c[1], c[2], s * 0.65, s * 0.65, s * 0.65, cols[i % 6]));
      else S.spark(40 + x, OY - y, f < 0.55 ? 2 : 1, cols[i % 6][2]);
    }
    S.tw(t, 2, V(-20, 16, 20));
    S.tw(t, 26, V(21, -13, 20));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return prism_star_burst_iso;
}
]);
