window.pixelBatch("6301-iso",[
function(){
const braided_side_tail_iso = (() => {
  // 肩に垂れる横三つ編み　12fps・48コマ（アイソメトリック立体）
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

  OY = 41;
  const hair = ramp("#94522f", 0.6), hairL = ramp("#b56d40", 0.55), seam = ramp("#5c2d22", 0.45);
  const red = ramp("#d9343c"), shine = hx("#f8cc9c");
  function build(t, S) {
    const a = t / N * TAU * 2, sw = Math.sin(a), sw2 = Math.sin(a - 0.9);
    // 頭の横の髪
    const strand = (x, y, z) => (((Math.floor(x * 0.9 + z * 0.45 + 60) % 5) === 0) ? seam : (z > 27 ? hairL : hair));
    S.grp(() => {
      S.ell(...V(-12, 24, -2), 10, 10, 9, hair, strand);
      S.ell(...V(-18, 17, -3), 6, 6, 8, hair, strand);
      S.ell(...V(-7, 19, 0), 6.5, 6.5, 7, hair, strand);
    }, true);
    // 三つ編み：斜めの房が左右交互に重なってV字の編み目になる
    let end = [0, 0];
    for (let i = 0; i < 8; i++) {
      const k = i / 7, side = i % 2 ? 1 : -1;
      const h = -9 + i * 2.8 + sw * 3.6 * k * k, v = 15 - i * 4.3 + Math.abs(sw) * k * 1.2;
      const sc = 1 - k * 0.3;
      // 編みの軸は右下がり。房はその軸に対して左右へ傾ける
      const p = V(h + side * 3.4 * sc, v + side * 1.8 * sc, 2 + i * 2.2);
      const m = side < 0 ? hair : hairL;
      S.rot(Ra([1, 1, 1], side < 0 ? -0.05 : -1.25), p);
      S.line_(() => S.ell(p[0], p[1], p[2], 7.4 * sc, 7.4 * sc, 3.5 * sc, m,
        (x, y, z) => (Math.abs(z - p[2] - 0.6) < 0.45 ? seam : m)));
      S.end();
      if (i === 7) end = [h, v];
    }
    const [eh, ev] = [end[0] + 1.5, end[1] - 4.5];
    // 毛先
    S.grp(() => {
      for (const [dh, dv, w] of [[-4, -12, 1], [1, -14, 1.2], [6, -10, 0.9]]) {
        S.chain([V(eh, ev, 13), V(eh + dh * 0.55 + sw2 * 1.6, ev + dv * 0.55, 13.5), V(eh + dh + sw2 * 3.6, ev + dv, 14)], 3.2 * w, 0.8, hairL);
      }
    }, true);
    // 赤いリボン結び
    S.grp(() => {
      S.chain([V(eh - 1, ev, 18), V(eh - 6 + sw2 * 2, ev - 10, 18)], 1.6, 1.3, red);
      S.chain([V(eh + 1, ev, 18), V(eh + 5 + sw2 * 2.6, ev - 11, 18)], 1.6, 1.3, red);
    }, true);
    for (const s of [-1, 1]) {
      const p = V(eh + s * 5.6, ev + 1 - s * sw * 0.9, 20);
      S.rot(Ra([1, 1, 1], s * 0.45 - 0.15), p);
      S.line_(() => S.ell(p[0], p[1], p[2], 4.6, 4.6, 3.1, red));
      S.end();
      S.dot(S.scr(...p)[0], S.scr(...p)[1], red[0]);
    }
    S.line_(() => S.ball(V(eh, ev, 24), 3, red));
    S.path([V(-17, 27, 12), V(-12, 31, 12), V(-7, 29, 12)], shine, 40);
    S.tw(t, 6, V(-14, 29, 14));
    S.tw(t, 30, V(eh - 7, ev + 3, 26));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return braided_side_tail_iso;
},
function(){
const reflex_pinwheel_iso = (() => {
  // 神経検査の歯車ピン輪　12fps・48コマ（アイソメトリック立体）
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

  OY = 45;
  const steel = ramp("#9aabc9", 0.6), steelD = ramp("#66759a", 0.6), bright = ramp("#dbe8f8", 0.45), band = ramp("#4a536e", 0.45);
  function build(t, S) {
    const spin = t / N * TAU * 6 / 14;
    // 中心（車輪）
    const cx = -11, cy = 0, cz = 19;
    const dir = (a, r, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
    // 柄：右手前下から左奥上へ
    const h0 = [20, 2, -9], h1 = [-1, 2, 10];
    const shine = ((t % 24) / 24) * 46 - 8;
    S.line_(() => {
      S.chain([h0, h1], 3.4, 2.8, steel, (x, y, z) => {
        const u = (20 - x) * 1.35;
        if (Math.abs(u - shine) < 1.6) return bright;
        if (u < 15 && (Math.floor((x - z) * 0.7 + y * 0.5 + 80) % 2) === 0) return steelD;
        return steel;
      }, 0.8);
    });
    S.ball([21, 2, -10], 4, steelD);
    S.line_(() => S.ball([8, 2, 1.5], 3.6, band));
    // 二股の支え
    S.line_(() => S.chain([[-1, 2, 10], [-5, 4, 13], [cx, 4.5, cz]], 2.1, 1.7, steelD));
    S.chain([[-1, 1, 10], [-5, -3, 14], [cx, -3.5, cz]], 1.6, 1.4, steelD);
    // ギザギザの小輪
    S.grp(() => {
      for (let i = 0; i < 14; i++) {
        const a = spin + i * TAU / 14;
        S.ypr(-1.2, 1.2, [dir(a - 0.14, 11, 0), dir(a, 18.5, 0), dir(a + 0.14, 11, 0)].map(p => [p[0], p[2]]), i % 2 ? bright : steel);
      }
    }, true);
    const pts = [];
    for (let i = 0; i < 28; i++) { const p = dir(i * TAU / 28, 12, 0); pts.push([p[0], p[2]]); }
    S.line_(() => S.ypr(-2, 2, pts, steel, (x, y, z) => {
      const dx = x - cx, dz = z - cz, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx) - spin;
      if (r > 10.2) return bright;
      if (r > 4.5 && r < 9 && Math.cos(a * 7) > 0.25) return band;
      const g = Math.cos(Math.atan2(dz, dx) - 2.3 - Math.sin(t / N * TAU) * 0.7);
      return g > 0.82 ? bright : g < -0.55 ? steelD : steel;
    }));
    S.line_(() => S.ball([cx, 4.5, cz], 3, bright));
    S.stamp([cx, 7.5, cz], ["KK", "KK"], { K: hx("#4a536e") }, 8);
    S.tw(t, 4, [cx - 10, 3, cz + 12]);
    S.tw(t, 20, [cx + 10, 3, cz + 8]);
    S.tw(t, 36, [8, 5, 6]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reflex_pinwheel_iso;
},
function(){
const mini_rice_steamer_iso = (() => {
  // 二段の電気蒸し器　12fps・48コマ（アイソメトリック立体）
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

  OY = 56;
  const body = ramp("#e9ecf3", 0.4), grey = ramp("#8f9ab5", 0.5), glass = ramp("#a9dbee", 0.4), glassL = ramp("#dbf4fb", 0.3);
  const rim = ramp("#5f93bd", 0.5), green = ramp("#5cbf5a"), orange = ramp("#f2913d"), bun = ramp("#fff0d8", 0.35), dark = ramp("#3b3450", 0.4);
  const veg = [[-6, 3.4, 13, green], [1, 3, 10.2, orange], [8, 3.6, 13.7, green]];
  function build(t, S) {
    const lamp = (t % 24) < 18;
    const ang = (x, y) => (Math.atan2(y, x) - Math.PI / 4) * 17;
    // 本体と操作部
    S.cyl(0, 0, -6, -3, 14, 15, dark);
    S.cyl(0, 0, -3, 9, 17.5, 18.5, body, (x, y, z, i, nz) => {
      if (nz > 0.5) return body;
      const u = ang(x, y);
      if (Math.abs(u) < 11 && z > -0.5 && z < 6.5) return grey;
      return z > 7.6 ? grey : body;
    });
    const fr = (u, z) => { const a = Math.PI / 4 + u / 18; return [Math.cos(a) * 18.4, Math.sin(a) * 18.4, z]; };
    S.stamp(fr(-5, 3), [".KK.", "KWWK", "KWKK", ".KK."], { K: hx("#3b3450"), W: hx("#ffffff") }, 6);
    S.stamp(fr(5, 3), lamp ? [".gg.", "gWGg", "gGGg", ".gg."] : [".gg.", "gDDg", "gDDg", ".gg."], { g: hx("#1f5a3a"), G: hx("#4dff7a"), W: hx("#e4ffe8"), D: hx("#2f8a4c") }, 6);
    // 透明の蒸し皿（下段：野菜、上段：まんじゅう）
    const tier = (z0, z1, kind) => {
      S.cyl(0, 0, z0, z1, 16, 16.5, glass, (x, y, z, i, nz) => {
        if (nz > 0.5) return rim;
        const u = ang(x, y), v = z - z0;
        if (v > z1 - z0 - 2) return rim;
        if (u > -13 && u < -10.5) return glassL;
        if (kind === 0) {
          for (let j = 0; j < 3; j++) { const c = veg[j], du = u - c[0], dv = v - c[1]; if (du * du + dv * dv < c[2]) return c[3]; }
        } else {
          const du = (Math.abs(u) - 5) / 1.2, dv = v - 1.4; if (du * du + dv * dv < 21) return bun;
        }
        return v > 5.6 ? glassL : glass;
      });
      S.line_(() => S.cyl(0, 0, z1, z1 + 1.8, 17.5, 17.5, rim));
      for (const s of [-1, 1]) S.line_(() => S.box(s * 13.5, -s * 13.5, z1 - 1, 3, 3, 1.5, body));
    };
    tier(9, 18, 0);
    tier(20, 29, 1);
    // ふた
    S.line_(() => S.ell(0, 0, 31, 16, 16, 9, glassL, (x, y, z) => (z < 31 ? null : (z < 32.6 ? rim : (Math.hypot(x + 5, y - 7) < 4.2 ? body : glassL)))));
    S.line_(() => { S.cyl(0, 0, 39, 41, 3, 3, grey); S.cyl(0, 0, 41, 44, 4.6, 4, dark); });
    // 水滴
    const drop = (u, z, ph) => {
      const k = ((t + ph) % 24) / 24;
      const a = Math.PI / 4 + u / 17;
      const p = [Math.cos(a) * 16.8, Math.sin(a) * 16.8, z - k * 6];
      S.stamp(p, ["W", "B"], { W: hx("#ffffff"), B: hx("#5f93bd") }, 5);
    };
    drop(9, 27, 0); drop(-8, 16, 9); drop(3, 34, 17);
    S.steam([-9, 2, 40], 16, t, 0);
    S.steam([2, -9, 41], 14, t, 1);
    S.steam([7, 7, 39], 11, t, 2);
    S.tw(t, 12, [-4, 11, 37]);
    S.tw(t, 34, [13, 8, 27]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_rice_steamer_iso;
},
function(){
const wooden_marbles_run_iso = (() => {
  // 木製ビー玉からくり坂　12fps・48コマ（アイソメトリック立体）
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

  OY = 42;
  const wood = ramp("#b5763f", 0.55), woodL = ramp("#d99d5c", 0.5), woodD = ramp("#7a4527", 0.5);
  const blue = ramp("#2f79d8", 0.6), gold = ramp("#f0bd42", 0.55);
  function build(t, S) {
    const grain = (base) => (x, y, z) => ((Math.floor(z * 1.3 + Math.sin(x * 0.35) * 2 + 60) % 5) === 0 ? woodD : base);
    // 土台と柱
    const bar = Rz(-Math.PI / 4);
    S.rot(bar, [0, 0, -26]);
    S.box(0, 0, -26, 20, 6, 2.5, woodL, grain(woodL));
    S.end();
    for (const h of [-23, 23]) {
      const p = V(h, 0, -3);
      S.line_(() => {
        S.cyl(p[0], p[1], -26, 27, 2.8, 2.8, wood, grain(wood));
        S.ball([p[0], p[1], 27.5], 3.2, woodL);
      });
    }
    // 段違いの溝レール：[左端h, 右端h, 左の高さ, 右の高さ]
    const ramps = [[-22, 15, 21, 14], [-15, 22, -1, 6], [-22, 13, -9, -17]];
    for (const [h0, h1, v0, v1] of ramps) {
      const hm = (h0 + h1) / 2, vm = (v0 + v1) / 2;
      const run = (h1 - h0) / Math.SQRT2, b = Math.atan2(v0 - v1, run), half = Math.hypot(run, v0 - v1) / 2;
      const c = V(hm, vm, 0);
      S.rot(mul(Rz(-Math.PI / 4), Ry(b)), c);
      S.line_(() => {
        S.box(c[0], c[1], c[2] - 1.6, half, 5.5, 1.6, wood, grain(wood));
        S.box(c[0], c[1] + 4.6, c[2] + 0.6, half, 1.1, 1.6, woodL);
        S.box(c[0], c[1] - 4.6, c[2] + 0.6, half, 1.1, 1.6, woodD);
      });
      S.end();
    }
    // ビー玉の道のり（時刻, h, v）
    const way = [[0, -20, 25], [13, 14, 18.5], [16, 19, 11], [28, -14, 3], [31, -19, -5], [40, 11, -12], [43, 15, -14], [47, 12, -15]];
    let h = way[0][1], v = way[0][2];
    for (let i = 1; i < way.length; i++) {
      if (t <= way[i][0]) {
        const k = (t - way[i - 1][0]) / (way[i][0] - way[i - 1][0]);
        h = way[i - 1][1] + (way[i][1] - way[i - 1][1]) * k;
        v = way[i - 1][2] + (way[i][2] - way[i - 1][2]) * k;
        break;
      }
    }
    const m = V(h, v + 0.6, 9);
    const roll = t * 0.9;
    S.line_(() => S.ball(m, 4.6, blue, (x, y, z) => (Math.abs((x - m[0]) * Math.cos(roll) + (z - m[2]) * Math.sin(roll)) < 0.8 ? flat("#9fd8ff") : blue)));
    S.glint(m, WHITE, -2, -2);
    // 小さな鈴
    const hit = t >= 40 && t < 46;
    const sh = hit ? Math.round(Math.sin(t * 2.2) * 1.5) : 0;
    const b = V(20 + sh, -18, 8);
    S.line_(() => {
      S.ell(b[0], b[1], b[2], 4.8, 4.8, 5, gold);
      S.cyl(b[0], b[1], b[2] - 5, b[2] - 2.5, 6.4, 4.8, gold);
      S.ball([b[0], b[1], b[2] + 6], 1.8, gold);
    });
    S.stamp([b[0] + 3, b[1] + 3, b[2] - 3], ["KKK"], { K: hx("#7a4527") }, 9);
    if (hit) {
      const p = S.scr(...b), r = [3, 4, 4, 3, 2, 1][t - 40];
      S.spark(p[0] + 6, p[1] - 8, r);
      for (const [dx, dy] of [[9, 0], [8, 6], [-2, -11]]) {
        const k = (t - 40) / 6;
        S.dot(p[0] + dx * (0.7 + k * 0.5), p[1] + dy * (0.7 + k * 0.5), hx("#ffe66d"));
        S.dot(p[0] + dx * (0.9 + k * 0.5), p[1] + dy * (0.9 + k * 0.5), hx("#f0bd42"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_marbles_run_iso;
},
function(){
const brass_ruler_bookmark_iso = (() => {
  // 真鍮の定規しおり　12fps・48コマ（アイソメトリック立体）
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

  OY = 43;
  const brass = ramp("#e2ad3c", 0.55), brassL = ramp("#f8d976", 0.35), brassD = ramp("#9c681f", 0.45);
  const red = ramp("#d73840"), redD = ramp("#9e2038", 0.45), tick = flat("#5b3418"), cord = ramp("#c92c44");
  function build(t, S) {
    const sw = Math.sin(t / N * TAU * 2), sh = (t / N) * 96 - 42;
    const tilt = Rx(-0.34);
    const M = world;
    S.rot(tilt, [0, 0, 6]);
    S.line_(() => S.box(3, 0, 6, 8, 28, 1.8, brass, (x, y, z, i, nz) => {
      if (nz < 0.5) return brass;
      const u = x - 3, g = y * 0.9 + u - sh;
      if (Math.hypot(u, y + 22) < 2.6) return brassD;
      const m = Math.floor(y + 40);
      if (u > 4.6 - (m % 10 === 0 ? 3.6 : m % 5 === 0 ? 2.2 : 0) && m % 2 === 0 && y > -18 && y < 26) return tick;
      if (u < -6.4 || u > 7 || Math.abs(y) > 26.6) return brassD;
      if (g > 0 && g < 3.5) return brassL;
      if (g > 6 && g < 7.4) return brassL;
      if (u > -3.6 && u < -2.4 && y > -16 && y < 23) return brassD;
      return brass;
    }));
    for (const y of [-9, 1, 11]) S.stamp([1, y, 8], ["K.K", ".K."], { K: hx("#7a4a1c") }, 5);
    const hole = M(3, -22, 8);
    S.end();
    // 房飾り：穴からひもを出して端の下へ垂らす
    const hs = S.scr(...hole);
    const at = (h, v, d) => { const p = V(h - 40, OY - v, 0); return [p[0] + d, p[1] + d, p[2] + d]; };
    const d = hole[0] + hole[1] + hole[2];
    const depth = d / 3 + 7;
    const kh = hs[0] + 9 + sw * 2.4, kv = hs[1] + 15 - Math.abs(sw) * 0.8;
    S.line_(() => S.chain([at(hs[0], hs[1], depth), at(hs[0] + 7, hs[1] + 1, depth + 2), at(hs[0] + 10 + sw, hs[1] + 7, depth + 3), at(kh, kv, depth + 3)], 1.4, 1.4, cord));
    S.line_(() => {
      S.grp(() => {
        for (let i = -3; i <= 3; i++) {
          S.chain([at(kh + i * 0.6, kv + 2, depth + 3), at(kh + i * 1.5 + sw * 1.8, kv + 11, depth + 3 + (i % 2)), at(kh + i * 2 + sw * 3.6, kv + 19 - Math.abs(i) * 0.5, depth + 3)], 1.7, 1.3, i % 2 ? redD : red);
        }
      });
    });
    S.line_(() => S.ball(at(kh, kv + 1, depth + 6), 3.6, red));
    S.line_(() => S.cyl(...at(kh, kv + 4, depth + 6).slice(0, 2), at(kh, kv + 4, depth + 6)[2] - 1, at(kh, kv + 4, depth + 6)[2] + 1, 3.4, 3.4, brassL));
    S.tw(t, 8, [8, 6, 10]);
    S.tw(t, 26, [-3, 22, 3]);
    S.tw(t, 40, [4, -18, 16]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ruler_bookmark_iso;
},
function(){
const bentwood_coat_stand_iso = (() => {
  // 曲げ木のコート掛け柱　12fps・48コマ（アイソメトリック立体）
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

  OY = 50; K = 0.78;
  const wood = ramp("#8a4a2b", 0.6), woodL = ramp("#b56b3a", 0.55), woodD = ramp("#5e2e22", 0.5);
  function build(t, S) {
    const sw = Math.sin(t / N * TAU * 2), shine = 44 - (t / N) * 72;
    const sheen = (base) => (x, y, z) => {
      if (Math.abs(z - shine) < 1.6) return woodL;
      return ((Math.floor(z * 0.55 + Math.sin((x - y) * 0.6) * 1.6 + 80) % 7) === 0) ? woodD : base;
    };
    const arm = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    // 外へ反り返る3本の脚
    for (const a of [0.55, 0.55 + TAU / 3, 0.55 + TAU * 2 / 3]) {
      S.line_(() => S.chain([arm(a, 1, 6), arm(a, 4, 3), arm(a, 8, -3), arm(a, 13, -11), arm(a, 18, -15), arm(a, 22, -14), arm(a, 23, -11)], 2.1, 1.5, wood, sheen(wood), 0.9));
      S.ball(arm(a, 23, -11), 2, woodL);
    }
    S.line_(() => S.ring(0, 0, -7, -5, 12.5, 10.4, woodL, sheen(woodL)));
    S.line_(() => S.cyl(0, 0, 2, 43, 2.5, 2.2, wood, sheen(wood)));
    S.line_(() => S.cyl(0, 0, 4, 7, 3.8, 3.8, woodL));
    // 上下二段の曲げ木フック（先端がくるりと内へ巻く）
    const hook = (a, z, r, i, m) => {
      const s = Math.sin(t / N * TAU * 2 + i * 1.4) * 1.4;
      const tip = arm(a, r - 3.5 + s * 0.4, z + 11 + s);
      S.line_(() => S.chain([arm(a, 2, z), arm(a, r * 0.5, z - 2), arm(a, r * 0.85, z), arm(a, r, z + 4 + s * 0.3), arm(a, r + 0.5, z + 8 + s * 0.6), arm(a, r - 1, z + 11 + s), tip], 1.5, 1.2, m, null, 0.8));
      S.line_(() => S.ball(tip, 2.5, woodL));
      S.glint(tip, WHITE, -1, -1);
    };
    for (let i = 0; i < 4; i++) hook(-0.45 + i * TAU / 4, 33, 17, i, i % 2 ? woodL : wood);
    for (let i = 0; i < 2; i++) hook(0.45 + i * TAU / 2, 19, 11, i + 4, wood);
    S.line_(() => { S.cyl(0, 0, 43, 45, 4, 4, woodL); S.ell(0, 0, 46.5, 3.2, 3.2, 2.6, wood); });
    S.tw(t, 6, [-2, 4, 45]);
    S.tw(t, 28, [3, 4, 8]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bentwood_coat_stand_iso;
},
function(){
const galvanometer_dial_iso = (() => {
  // 検流計の揺れる針盤　12fps・48コマ（アイソメトリック立体）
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

  OY = 46; K = 0.83;
  const base = ramp("#4a3148", 0.55), baseT = ramp("#66455e", 0.5), brass = ramp("#dca63c", 0.55), brassL = ramp("#f4d272", 0.4);
  const face = ramp("#f7efd9", 0.2), tick = flat("#3b2a3f"), red = ramp("#d92f37"), black = ramp("#33304a", 0.4), teal = flat("#3f9d94");
  function build(t, S) {
    const k = t / N * TAU;
    const env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(k)), 0.5);
    const ang = Math.sin(k * 6) * 0.72 * env + Math.sin(k * 14) * 0.06;
    // 木の台座
    S.line_(() => S.box(0, 1, -12, 26, 12, 3.5, base, (x, y, z, i, nz) => (nz > 0.5 ? baseT : base)));
    S.line_(() => S.box(0, -1, -7, 21, 8, 2.5, brass));
    // 端子つまみ
    for (const [x, m] of [[-19, red], [19, black]]) {
      S.line_(() => { S.cyl(x, 8, -8.5, -6.5, 3.6, 3.6, brassL); S.cyl(x, 8, -6.5, -2, 2.4, 2.4, m); S.ball([x, 8, -1.5], 2.6, m); });
    }
    // 丸い計器
    const cz = 18, up = Rx(-Math.PI / 2);
    // 軸を手前に向けた円柱（ローカル座標：x=右、y=下、z=奥行き）
    const disc = (y0, y1, r, m, pat) => { S.rot(up, [0, 0, cz]); S.cyl(0, 0, cz + y0, cz + y1, r, r, m, pat); S.end(); };
    disc(-7, 4, 24.5, brass);
    S.line_(() => disc(4, 6, 24, brassL, (x, y) => (x * x + y * y < 420 ? brass : brassL)));
    S.line_(() => disc(5, 6.6, 20, face, (x, y) => {
      const dx = x, dz = 8 - y, r = Math.sqrt(dx * dx + dz * dz), a = Math.atan2(dx, dz);
      if (Math.abs(a) < 0.98 && r > 18 && r < 22.5) {
        const m = ((a + 2) / 0.3) % 1;
        if (m < 0.2 || (r > 21 && m < 1)) return tick;
      }
      if (Math.abs(a) < 0.98 && r > 15 && r < 16.4) return teal;
      if (dz < -4.5) return brass;
      return face;
    }));
    const pv = [0, 7, cz - 8];
    const tip = [Math.sin(ang) * 21, 7, cz - 8 + Math.cos(ang) * 21];
    S.path([pv, tip], red[2], 12);
    S.path([[0.8, 7, pv[2]], [tip[0] + 0.3, 7, tip[2]]], red[1], 12);
    S.line_(() => S.ell(0, 7, cz - 8, 2.8, 1.8, 2.8, black));
    for (const x of [-1, 1]) S.stamp([x * 9, 7, cz - 11], x < 0 ? ["KKK"] : [".K.", "KKK", ".K."], { K: tick[0] }, 9);
    // ガラスの反射
    const gl = [[-14, 7, cz + 7], [-10, 7, cz + 12], [-5, 7, cz + 15]];
    S.path(gl, WHITE, 14);
    S.tw(t, 10, [-17, 6, cz + 13]);
    S.tw(t, 34, [18, 6, cz - 6]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return galvanometer_dial_iso;
},
function(){
const pocket_synthesizer_iso = (() => {
  // 小型ポケットシンセ機器　12fps・48コマ（アイソメトリック立体）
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

  OY = 42; K = 0.83;
  const shell = ramp("#3d3a55", 0.5), shellT = ramp("#55506e", 0.45), ivory = ramp("#f4f2ea", 0.3), press = ramp("#7fe0d0", 0.35);
  const black = ramp("#242032", 0.35), red = ramp("#e03c45"), steel = ramp("#a7b0c8", 0.5), screen = ramp("#123c35", 0.4), wave = flat("#6dffa8"), amber = ramp("#f5b63c");
  function build(t, S) {
    const beat = Math.floor(t / 6) % 8;
    const note = [0, 2, 4, 7, 5, 4, 2, 6][beat];
    const W = 23, D = 17;
    S.line_(() => S.box(0, 0, 0, W, D, 4, shell, (x, y, z, i, nz) => {
      if (nz > 0.5) return (Math.abs(x) > W - 1.3 || Math.abs(y) > D - 1.3) ? shell : shellT;
      return (z > 0.8 && z < 1.8) ? steel : shell;
    }));
    // 鍵盤（手前側）
    for (let i = 0; i < 8; i++) {
      const x = -W + 3.5 + i * 5.57, down = i === note && t % 6 < 4;
      S.line_(() => S.box(x, 8.5, down ? 4.2 : 5, 2.55, 7.5, 1, down ? press : ivory));
    }
    for (const i of [0, 1, 3, 4, 5]) {
      const x = -W + 6.3 + i * 5.57;
      S.line_(() => S.box(x, 4.6, 7.2, 1.7, 4.2, 1.3, black));
    }
    // 三つの赤いつまみ
    for (let i = 0; i < 3; i++) {
      const x = -17 + i * 8.5, a = Math.sin(t / N * TAU + i * 2.1) * 1.8 + 0.8;
      S.line_(() => { S.cyl(x, -9.5, 4, 5.5, 3.8, 3.8, steel); S.cyl(x, -9.5, 5.5, 10, 3.1, 2.7, red); });
      S.line([x, -9.5, 10], [x + Math.cos(a) * 2.7, -9.5 + Math.sin(a) * 2.7, 10], WHITE, 12);
    }
    // 波形ランプ
    S.line_(() => S.box(13.5, -9.5, 5, 8, 6, 1.4, screen, (x, y, z, i, nz) => {
      if (nz < 0.5) return black;
      const u = x - 5.5, v = y + 9.5;
      if (Math.abs(u - 8) > 6.8 || Math.abs(v) > 4.8) return black;
      const amp = t % 6 < 3 ? 3.4 : 2;
      return Math.abs(v - Math.sin(u * 0.85 - t * TAU / 12) * amp) < 0.9 ? wave : screen;
    }));
    for (let i = 0; i < 4; i++) {
      S.line_(() => S.box(-18 + i * 5, -2.5, 4.6, 1.5, 1.2, 0.8, (beat % 4) === i ? amber : steel));
    }
    // 音符
    const NOTE = ["..KK.", "..KcK", "..K.K", "..K..", "KKK..", "KccK.", ".KK.."];
    const cols = ["#6dffa8", "#ffd23f", "#ff7aa8"];
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48;
      if (k > 0.82) continue;
      const bx = [22, 40, 57][i], by = 27 - k * 17 + (i === 1 ? -3 : 0);
      const x = Math.round(bx + Math.sin(k * 9 + i) * 2.5), y = Math.round(by);
      NOTE.forEach((row, j) => { for (let c = 0; c < row.length; c++) if (row[c] !== ".") S.dot(x + c, y + j, row[c] === "K" ? OUT : hx(cols[i])); });
    }
    S.tw(t, 20, [-22, 16, 5]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_synthesizer_iso;
},
function(){
const water_level_bell_iso = (() => {
  // 水位警報の回転灯柱　12fps・48コマ（アイソメトリック立体）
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

  OY = 47; K = 0.79;
  const bank = ramp("#a9a7ae", 0.45), soil = ramp("#8a5f47", 0.5), water = ramp("#3d8fd1", 0.45), foam = ramp("#bfe9f7", 0.25), grass = ramp("#6fae45", 0.5);
  const yellow = ramp("#f4c430", 0.5), black = ramp("#342c40", 0.4), steel = ramp("#98a2bc", 0.5), red = ramp("#e0262f", 0.5), lampL = ramp("#ff6b55", 0.35), beam = ramp("#ff5a4c", 0.25), beamL = ramp("#ffd0a8", 0.2), white = ramp("#eceff6", 0.3);
  function build(t, S) {
    const flow = t * 0.5;
    // 川岸と川
    S.line_(() => S.box(-9, 0, -12, 10, 19, 5, soil, (x, y, z, i, nz) => (nz > 0.5 ? (((x * 7 + y * 3 | 0) % 9 === 0) ? soil : grass) : (z > -8.2 ? grass : soil))));
    S.box(10, 0, -13.5, 9, 19, 3.5, water, (x, y, z, i, nz) => {
      const w = y - flow * 2 + Math.sin(x * 0.7) * 2;
      if (nz > 0.5) return ((Math.floor(w + 96) % 12) < 3 && (Math.floor(x + 30) % 5) > 1) ? foam : water;
      return z > -11 ? foam : water;
    });
    S.line_(() => S.box(-3, 0, -7, 5, 9, 2, bank));
    // 縞の柱
    S.line_(() => S.cyl(-4, 0, -5, 27, 3.8, 3.8, yellow, (x, y, z) => ((Math.floor((z + Math.atan2(y, x + 4) * 4) / 4.5 + 20) % 2) ? black : yellow)));
    // 水位箱と鈴
    S.line_(() => S.box(-4, 5.5, 8, 4.5, 2.6, 6, steel));
    for (let i = 0; i < 4; i++) S.stamp([-4, 8.2, 4.5 + i * 2.4], [i < 3 ? "KKKK" : "RRRR"], { K: black[2], R: red[2] }, 6);
    S.line_(() => S.ball([-4, 9.5, 14.5], 2.2, yellow));
    // 灯の台
    S.line_(() => S.cyl(-4, 0, 27, 30, 8, 8, black));
    const a = t / 24 * TAU + 0.3;
    for (const off of [0, Math.PI]) {
      const d = a + off, L = 21;
      const p = (ang, r) => [-4 + Math.cos(ang) * r, Math.sin(ang) * r];
      S.line_(() => S.vpr(33.6, 35.4, [p(d, 6), p(d - 0.24, L), p(d, L + 1.5), p(d + 0.24, L)], beam, (x, y) => (Math.hypot(x + 4, y) < 13 ? beamL : beam)));
    }
    S.line_(() => S.cyl(-4, 0, 30, 39, 6.4, 6.4, red, (x, y, z) => {
      const u = Math.atan2(y, x + 4) - a;
      return Math.cos(u * 2) > 0.8 ? lampL : red;
    }));
    S.line_(() => S.ell(-4, 0, 39, 6.4, 6.4, 3.8, red, (x, y, z) => (z < 39 ? null : red)));
    S.line_(() => { S.cyl(-4, 0, 42, 43.5, 2.6, 2.6, steel); S.ball([-4, 0, 45], 1.8, white); });
    S.glint([-4, 6, 37], WHITE, -2, 0);
    const flash = Math.abs(Math.cos(a - Math.PI / 4));
    if (flash > 0.88) S.star([-4, 7, 36], flash > 0.97 ? 5 : 3, hx("#ffb08a"));
    S.tw(t, 14, [10, -4, -10]);
    S.tw(t, 36, [12, 12, -10]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return water_level_bell_iso;
},
function(){
const misty_bamboo_bridge_iso = (() => {
  // 朝霧の竹橋と渓流　12fps・48コマ（アイソメトリック立体）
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

  OY = 52; K = 0.97;
  const soil = ramp("#7c573f", 0.55), stone = ramp("#8d909e", 0.45), grass = ramp("#64a24b", 0.5), grassL = ramp("#8fc45c", 0.4), water = ramp("#3c90cf", 0.45), foam = ramp("#c4ecf5", 0.2);
  const bamboo = ramp("#4f9e4a", 0.55), bambooL = ramp("#86c45a", 0.45), node = ramp("#2f6b3c", 0.45), log = ramp("#c08a4a", 0.55), logD = ramp("#8a5a30", 0.5), leaf = ramp("#58a84c", 0.5), leafL = ramp("#a3d566", 0.4);
  function build(t, S) {
    const R = 16, sway = Math.sin(t / N * TAU);
    const ground = (x, y, z, i, nz) => {
      if (nz > 0.5) return ((Math.floor(x * 1.7 + y * 2.9 + 200) % 11) === 0) ? grassL : grass;
      if (z > -1.8) return grass;
      return ((Math.floor((x + y) * 0.4 + z * 1.2 + 90) % 5) === 0) ? stone : soil;
    };
    // 左右の岸と渓流
    S.line_(() => S.box(-11.5, 0, -4, 5.5, R, 4, grass, ground));
    S.line_(() => S.box(11.5, 0, -4, 5.5, R, 4, grass, ground));
    S.box(0, 0, -6, 6, R, 2.6, water, (x, y, z, i, nz) => {
      const w = y - t * 0.75 + Math.sin(x * 0.9) * 2.4;
      const streak = ((Math.floor(w + 120) % 9) < 2) && ((Math.floor(x + 20) % 4) > 0);
      if (nz > 0.5) return streak ? foam : water;
      return ((Math.floor(x + 20) % 4) === 1 && z > -6) ? foam : water;
    });
    for (const [x, y, r] of [[-5.5, 11, 2.6], [5, -6, 2.2], [4.8, 13, 1.8]]) S.line_(() => S.ell(x, y, -3, r, r, r * 0.75, stone));
    // 丸木橋と手すり
    for (const y of [-2, 1.6, 5.2]) {
      S.line_(() => S.chain([[-12, y, 1.5], [-6, y, 3.6], [0, y, 4.4], [6, y, 3.6], [12, y, 1.5]], 2, 2, log, (x, yy, z) => ((Math.floor(x * 0.5 + 40) % 5) === 0 ? logD : log), 1.9));
    }
    for (const x of [-11, 0, 11]) S.line_(() => S.cyl(x, -3.6, 1, x ? 9 : 12, 0.9, 0.9, logD));
    S.path([[-11, -3.6, 9], [0, -3.6, 12], [11, -3.6, 9]], log[3], 3);
    // 竹
    const stalk = (x, y, h, ph, m) => {
      const s = Math.sin(t / N * TAU + ph) * 1.2;
      const joint = (px0, py, z) => ((Math.floor(z + 50) % 8) === 0 ? node : m);
      S.line_(() => S.grp(() => { for (let i = 0; i < 3; i++) S.cyl(x + s * i * 0.4, y - s * i * 0.4, h * i / 3, h * (i + 1) / 3, 1.8, 1.6, m, joint); }));
      for (const [dz, dh, dv] of [[h, 1, 0], [h - 1, -1, -1], [h - 10, 1, -1]]) {
        const bx = x + s * dz / h, by = y - s * dz / h;
        const tipv = dv * 2 - 1 + Math.sin(t / N * TAU * 2 + ph + dz) * 1;
        const tip = [bx + dh * 4.4 + 1, by - dh * 4.4 + 1, dz + tipv];
        const mid = [bx + dh * 2.2 + 0.5, by - dh * 2.2 + 0.5, dz + 1.4];
        S.line_(() => S.chain([[bx, by, dz], mid, tip], 1.7, 0.7, dh > 0 ? leafL : leaf, null, 1.2));
      }
    };
    stalk(-13, -13, 29, 0, bamboo);
    stalk(-14, -4, 21, 1.8, bambooL);
    stalk(-4, -14, 24, 3.4, bambooL);
    stalk(13, -12, 20, 4.6, bamboo);
    for (const [x, y] of [[-13, 12], [13, 9], [12, 14], [-9, 14]]) {
      for (const d of [-1.6, 0, 1.6]) S.path([[x, y, 0], [x + d, y - d, 3.5]], d ? grassL[3] : leaf[3], 2);
    }
    // 朝もや（網点の帯がゆっくり流れる）
    for (const [by, len0, ph] of [[31, 24, 0], [39, 30, 2.4], [46, 20, 4.4]]) {
      const cx = 40 + Math.round(Math.sin(t / N * TAU + ph) * 9);
      for (let j = -1; j <= 2; j++) {
        const half = (len0 >> 1) - Math.abs(j * 2 - 1) * 2;
        for (let i = -half; i <= half; i++) if (((cx + i + by + j) & 1) === 0 || (j === 0 && Math.abs(i) < half - 5 && ((i + j) & 3) !== 0)) S.dot(cx + i, by + j, hx(j < 1 ? "#f2f8f6" : "#cfe4e6"));
      }
    }
    S.tw(t, 9, [1, 10, -3]);
    S.tw(t, 31, [0, -12, -3]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_bamboo_bridge_iso;
}
]);
