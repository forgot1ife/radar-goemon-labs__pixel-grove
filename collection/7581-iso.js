window.pixelBatch("7581-iso",[
function(){
const electric_matcha_whisk_iso = (() => {
  // 茶筅がくるくる回る電動抹茶点て機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 60; K = 0.98;
const matcha = ramp("#4c8a24", 0.55), matchaD = ramp("#33651a"), foam = ramp("#a8cc5c", 0.4), foamHi = ramp("#d4ec94", 0.3);
const white = ramp("#e8e8f6", 0.35), leaf = ramp("#8cc84c"), bamboo = ramp("#d8b056"), bambooD = ramp("#a87c30"), glass = ramp("#c4e4ee", 0.35), steel = ramp("#a8acc4");
const rim = hx("#d4f0fa"), edge = hx("#5c8cac");
function build(t, S) {
  const spin = t * Math.PI / 12, a = t * Math.PI / 24;
  // ガラスの底
  S.cyl(0, 0, -4, 0, 17, 19, glass);
  // 抹茶（表面は渦を巻く）
  S.cyl(0, 0, 0, 13, 17.5, 19, matcha, (x, y, z, i, nz) => {
    const r = len2(x, y), an = Math.atan2(y, x);
    if (nz > 0.5) {
      const s = Math.sin(an * 2 + r * 0.55 - spin * 2);
      return r > 16.5 ? foam : s > 0.55 ? foamHi : s > -0.25 ? foam : matcha;
    }
    if (z > 11 + Math.sin(an * 8 + a * 4) * 0.8) return foam;
    return z < 4 ? matchaD : matcha;
  });
  // 盛り上がる泡
  S.grp(() => {
    for (let i = 0; i < 18; i++) {
      const an = i * 2.4 + spin * 0.5, r = 5 + (i % 5) * 2.4;
      const pop = (Math.sin(spin * 2 + i * 1.7) + 1) / 2;
      S.ball([Math.cos(an) * r, Math.sin(an) * r, 12.5 + pop * 1.8 + (r < 8 ? 1.5 : 0)], 1.3 + (i % 3) * 0.5 + pop * 0.5, i % 3 ? foam : foamHi);
    }
  });
  // 回る竹の茶筅
  S.line_(() => {
    for (let i = 0; i < 9; i++) {
      const an = i * Math.PI * 2 / 9 + spin * 0.75, c = Math.cos(an), s = Math.sin(an);
      S.chain([[c * 2, s * 2, 27], [c * 7.5, s * 7.5, 21], [c * 9, s * 9, 16], [c * 7, s * 7, 14]], 0.9, 0.9, i % 2 ? bamboo : bambooD, null, 0.8);
    }
  });
  S.cyl(0, 0, 25, 28, 4.5, 4.5, bambooD);
  S.cyl(0, 0, 28, 33, 2.4, 2.4, steel);
  // 丸い小型本体
  S.line_(() => {
    S.cyl(0, 0, 33, 38, 8, 11, leaf);
    S.cyl(0, 0, 38, 46, 11, 11, white, (x, y, z) => z > 44.4 ? leaf : white);
    S.ell(0, 0, 46, 11, 11, 5, white);
  });
  S.cyl(0, 0, 50, 52, 3.6, 3.2, leaf);
  S.ball([3, 10.5, 41], 1.5, (t % 12) < 6 ? flat("#54e870") : flat("#1c8c44"));
  // 透明カップのふちと側面
  S.ring(0, 0, 25, 21, rim, 60);
  S.ring(0, 0, 25, 21.6, edge, 2);
  S.ring(0, 0, -4, 17.5, edge, 2);
  const wx = 21.4 / 1.414, bx = 17.5 / 1.414;
  S.line([wx, -wx, 25], [bx, -bx, -3], edge, 6);
  S.line([-wx, wx, 25], [-bx, bx, -3], edge, 6);
  S.line([-wx + 2, wx + 1, 21], [-bx + 2, bx + 1, 4], WHITE, 60);
  // 勢いの弧
  for (let k = 0; k < 2; k++) {
    const s = spin + k * Math.PI;
    S.ring(0, 0, 22, 14, hx("#8cc84c"), 3, s, s + 0.8);
  }
  S.tw(t, 6, [-12, 6, 30], hx("#d4ec94"));
  S.tw(t, 30, [10, -12, 27], hx("#d4ec94"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_matcha_whisk_iso;
},
function(){
const music_page_clip_clear_iso = (() => {
  // 透明な幅広クリップで楽譜を挟む文具　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 61; K = 0.82;
const paper = ramp("#f8f0da", 0.22), paperEdge = ramp("#d8ccb0", 0.3), ink = flat("#3a2a40"), metal = ramp("#a8aec8"), stand = ramp("#8a5230");
const ACR = [ramp("#86cbe6", 0.45), ramp("#54a0c8", 0.45)], glint = flat("#f4feff"), tint = flat("#b8e8f6"), edgeC = flat("#3c84b0"), seen = flat("#3c6894"), seenP = flat("#cfeef8");
// 楽譜の五線と音符（紙の面内座標）
function score(x, z) {
  if (Math.abs(x) > 21) return false;
  for (const base of [4, 18]) {
    const v = z - base;
    if (v >= -0.4 && v <= 9) {
      for (let i = 0; i < 5; i++) {
        const nx = -17 + i * 8.5 + (base > 10 ? 3 : 0), nz = base + [2, 6, 4, 0, 4][(i + (base > 10 ? 2 : 0)) % 5];
        if (len2((x - nx) / 1.25, z - nz) < 1.75) return true;
        if (x >= nx + 1 && x < nx + 2.1 && z >= nz && z < nz + 7) return true;
      }
      if (((v % 2) + 2) % 2 < 0.62 && v <= 8.6) return true;
      if (Math.abs(x + 21) < 0.6) return true;
    }
  }
  return false;
}
function build(t, S) {
  const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 30 ? 1 : t < 38 ? 1 - (t - 30) / 8 : 0;
  const o = open * open * (3 - 2 * open);
  const sweep = ((t % 24) * 3.4) - 36;
  S.box(0, -1, -2, 26, 5, 2, stand);
  // 二枚重ねの楽譜
  S.ypr(-3, -2, [[-21, 0], [23, 0], [23, 42], [-21, 42]], paperEdge);
  S.line_(() => S.ypr(-1, 0, [[-23, 0], [23, 0], [23, 40], [-23, 40]], paper, (x, y, z) => score(x, z - 0) ? ink : paper));
  // 奥の挟み板と蝶番
  S.ypr(-6, -3.5, [[-17, 38], [17, 38], [17, 51], [-17, 51]], ACR[1]);
  S.xpr(-18, 18, [[-4, 49], [2, 49], [2, 54], [-4, 54]], metal, (x) => (Math.floor(x + 40) % 12 < 2 ? ACR[1] : metal));
  // 手前の透明な挟み板（開閉する）
  S.rot(Rx(o * 0.42), [0, 1, 52]);
  S.line_(() => S.ypr(2.5, 5, [[-15, 29], [15, 29], [19, 33], [19, 52], [-19, 52], [-19, 33]], ACR[0], (x, y, z) => {
    const g = x + (z - 41) * 0.8 - sweep;
    if (y < 4.6) return ACR[1];
    if (Math.abs(x) > 17.4 || z < 30.6 || z > 50.4) return edgeC;
    if (Math.abs(x + (z - 41) * 0.45) > 0 && g > -2.6 && g < 0.4) return glint;
    if (g >= 2 && g < 3) return glint;
    // 透けて見える楽譜
    const d = y + o * 9;
    if (z - d < 40 && Math.abs(x - d) < 21) return ((z - d - 18) % 3 + 3) % 3 < 0.7 ? seen : seenP;
    return tint;
  }));
  // つまみ
  S.xpr(-9, 9, [[2, 52], [8, 57], [9, 60], [6, 60], [1, 54]], ACR[0]);
  S.end();
  if (t >= 28 && t < 44) {
    const k = t - 28;
    for (const [sx, z] of [[-27, 30], [25, 20]]) {
      const X = OX + sx - 2, Y = Math.round(OY + sx * 0.5 - z - k * 0.6);
      if ((k >> 2) % 2 === 0 || k < 12) {
        S.seg(X, Y, X, Y - 6, hx("#4c5ca8")); S.seg(X, Y - 6, X + 3, Y - 4, hx("#4c5ca8"));
        for (const [i, j] of [[-2, 0], [-1, 0], [-2, 1], [-1, 1], [0, 0]]) S.dot(X + i, Y + j, hx("#4c5ca8"));
      }
    }
  }
  S.tw(t, 4, [-14, 8, 42], hx("#c4f0ff"));
  S.tw(t, 22, [17, 6, 34], hx("#c4f0ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return music_page_clip_clear_iso;
},
function(){
const butler_tray_table_iso = (() => {
  // 取っ手盆が外せる優雅な執事トレイ台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 61; OX = 40; K = 0.907;
const wood = ramp("#8c3c20"), woodD = ramp("#5c2418"), woodL = ramp("#b4602c"), grain = ramp("#a04c26"), brass = ramp("#e8b84a");
const porcelain = ramp("#eef0fa", 0.3), tea = ramp("#c46c1c"), blue = flat("#3468cc");
function leg(S, x, dir, m) {
  S.xpr(x - 1.4, x + 1.4, dir > 0 ? [[-13, 0], [-9, 0], [13, 25], [9, 25]] : [[9, 0], [13, 0], [-9, 25], [-13, 25]], m);
}
function build(t, S) {
  const up = t < 10 ? 0 : t < 20 ? (t - 10) / 10 : t < 28 ? 1 : t < 34 ? 1 - (t - 28) / 6 : 0;
  const lift = up * up * (3 - 2 * up) * 6 + (t >= 34 && t < 38 ? [1, 1.6, 1, 0.4][t - 34] : 0);
  // 交差する脚
  for (const x of [-15, 15]) S.grp(() => {
    leg(S, x, 1, wood); leg(S, x + 0.6, -1, woodD);
    S.xpr(x + 0.5, x + 3, [[-1.5, 11], [1.5, 11], [1.5, 14.5], [-1.5, 14.5]], brass);
  });
  S.box(0, 0, 12.6, 15, 1.2, 1.2, woodD);
  for (const y of [-11, 11]) S.box(0, y, 25, 17, 1.3, 1.2, woodD);
  // 盆
  const Z = 28.5 + lift;
  S.line_(() => {
    S.box(0, 0, Z, 21, 13, 1.6, wood, (x, y, z, i, nz) => {
      if (nz < 0.5) return woodD;
      if (Math.abs(x) > 17.4 && Math.abs(y) > 9.4) return brass;
      if (Math.abs(x) > 17 || Math.abs(y) > 9.2) return woodL;
      return Math.sin(y * 1.5 + Math.sin(x * 0.23) * 2.4) > 0.55 ? grain : wood;
    });
    for (const y of [-12.2, 12.2]) S.box(0, y, Z + 3, 21, 1, 1.8, woodL, (x, y2, z, i, nz) => nz > 0.5 ? woodL : wood);
    for (const x of [-20, 20]) {
      S.xpr(x - 1.1, x + 1.1, [[-13, Z + 1], [13, Z + 1], [13, Z + 6], [8, Z + 11], [-8, Z + 11], [-13, Z + 6]], woodL, (px, y, z) => {
        const u = y / 5.2, v = (z - Z - 7) / 2.2;
        if (u * u * u * u + v * v < 1) return null;
        if (u * u * u * u * 0.45 + v * v * 0.42 < 1) return brass;
        return Math.abs(y) > 11 && z < Z + 4 ? brass : woodL;
      });
    }
    // 盆の上の茶器
    S.cyl(-6, 0, Z + 1.6, Z + 2.6, 6.5, 6.5, porcelain);
    S.tube(-6, 0, Z + 2.6, Z + 9, 3.2, 4.8, 1.2, Z + 7, porcelain, (x, y, z, inside, nz) => inside && nz > 0.5 ? tea : (Math.abs(z - Z - 6.5) < 0.8 ? blue : porcelain));
    S.chain([[-2, 0, Z + 7.5], [0, 0, Z + 6], [-2.5, 0, Z + 4.5]], 0.8, 0.8, porcelain);
    S.box(8, -3, Z + 2.4, 4, 3, 0.8, porcelain);
    S.box(7, -3, Z + 4.2, 1.8, 1.8, 1.1, brass);
    S.box(9.5, -1.5, Z + 3.8, 1.5, 1.5, 0.9, woodL);
  });
  S.steam([-7, -1, Z + 12], 10, t, 1);
  // 持ち上がりの気配
  if (lift > 1.5) for (const [X, Y] of [[11, 50], [15, 54], [66, 52], [70, 48]]) S.seg(X, Y, X, Y + 3, hx("#8a80a8"));
  S.tw(t, 22, [20, 13, Z + 6], hx("#ffe48a"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return butler_tray_table_iso;
},
function(){
const cable_tester_rj45_iso = (() => {
  // 緑ランプが順に流れるLANケーブル検査器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 63; OX = 40; K = 0.93;
const body = ramp("#4c5268"), bodyD = ramp("#32364c"), panel = ramp("#23263a", 0.4), steel = ramp("#a8aec8"), blue = ramp("#3a98e4"), blueD = ramp("#1c68b8");
const G0 = flat("#2c7c4c"), G1 = flat("#48b868"), G2 = flat("#5cf070"), G3 = flat("#e8ffd8"), ring0 = flat("#168a38"), ylw = ramp("#ffc828"), red = flat("#ff5a4c");
function build(t, S) {
  const on = Math.floor(t / 3) % 8;
  const unit = (cx, w, isMain) => {
    S.line_(() => {
      S.box(cx, 0, 20, w, 6, 20, body, (x, y, z, i, nz) => {
        if (nz > 0.5) return Math.abs(x - cx) < w - 2 && Math.abs(y) < 4 ? bodyD : body;
        if (y > 5.8) {
          const u = x - cx;
          if (z < 3 || z > 37.5) return bodyD;
          if (Math.abs(u) < 3.6 && z > 4 && z < 36.5) {
            for (let k = 0; k < 8; k++) {
              const zc = 33.8 - k * 3.9, d = len2(u, z - zc);
              if (k === on) { if (d < 1.1) return G3; if (d < 2.2) return G2; if (d < 3) return ring0; }
              else if (d < 1.7) return k === (on + 7) % 8 ? G1 : G0;
            }
            return panel;
          }
          if (isMain && u < -5 && Math.abs(z - 8) < 1.6) return (t % 24) < 12 ? red : panel;
          return body;
        }
        if (x > cx + w - 0.2) return (z > 8 && z < 22 && (Math.floor(z / 2.5) & 1) && Math.abs(y) < 3.5) ? panel : bodyD;
        return body;
      });
    });
    // 差し込み口とコネクタ
    S.box(cx, 0, 41.5, 4.4, 3.6, 1.5, steel);
    S.box(cx, 0, 45.5, 3.4, 3, 2.6, blue, (x, y, z) => z > 46.6 && y > 2.6 && (Math.floor(x + 40) & 1) ? ylw : blue);
  };
  unit(-10, 9, true);
  unit(12, 7, false);
  // 二台を結ぶLANケーブル
  const pts = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([-10 + 22 * u, -Math.sin(u * Math.PI) * 4, 48 + Math.sin(u * Math.PI) * 8]); }
  S.line_(() => S.chain(pts, 1.8, 1.8, blueD, null, 0.9));
  // 信号の粒
  const k = (t % 24) / 24, p = pts[Math.floor(k * 12)], q = pts[Math.min(12, Math.floor(k * 12) + 1)], f = k * 12 % 1;
  S.ball([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f + 1.5, p[2] + (q[2] - p[2]) * f + 1.5], 2, G2);
  S.star([-10, 6.4, 33.8 - on * 3.9], 2, hx("#5cf070"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cable_tester_rj45_iso;
},
function(){
const polarizing_sugar_tube_iso = (() => {
  // 砂糖水で偏光の色が変わる旋光性実験管　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 51; K = 0.86;
const wood = ramp("#985028"), woodD = ramp("#6a321a"), frame = ramp("#55506e"), frameL = ramp("#807a98"), steel = ramp("#c4c8dc", 0.45), knob = ramp("#ffc828");
const HUE = ["#1c4cc0", "#1e78d8", "#22a8d0", "#2cc4a0", "#74cc54", "#c8d030", "#f4bc1c", "#f89a14", "#ffc850", "#ffe890"];
const HR = HUE.map(h => ramp(h, 0.3)), HF = HUE.map(h => flat(h));
const circle = (cy, cz, r) => { const p = []; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; p.push([cy + Math.cos(a) * r, cz + Math.sin(a) * r]); } return p; };
function build(t, S) {
  const turn = t * Math.PI / 24;
  const mix = 0.5 - 0.5 * Math.cos(turn);
  const hi = v => Math.max(0, Math.min(9, Math.round(v)));
  S.box(0, 0, -2.5, 27, 9, 2.5, wood, (x, y, z, i, nz) => nz > 0.5 && (Math.floor(x + 60) % 9 === 0) ? woodD : wood);
  // 奥の偏光板
  S.box(-23, 0, 4, 2.5, 4, 4, woodD);
  S.xpr(-25, -22, circle(0, 19, 14), frame, (x, y, z) => {
    const r = len2(y, z - 19);
    if (r > 10.5) return frame;
    return (Math.floor(y + 40) % 4 === 0) ? flat("#7ca0d0") : flat("#3a4a70");
  });
  // 支え
  for (const x of [-12, 9]) S.box(x, 0, 5, 2, 5, 5.5, frame);
  // 砂糖水の入ったガラス管
  S.line_(() => {
    S.xpr(-17, 13, circle(0, 18, 8.5), HR[0], (x, y, z, i, nz) => {
      const v = (z - 18) / 8.5, c = mix * 6.4 + (x + 17) / 30 * 2.2 - 0.4 + (((Math.floor(x + 40) + Math.floor(z)) & 1) - 0.5) * 0.45;
      if (v > 0.55 && v < 0.85) return HF[hi(c + 2.4)];
      const bx = ((x * 1.0 + z * 3.7 + 90 - t) % 24 + 24) % 24;
      if (bx < 1.4 && ((Math.floor(z) % 5) + 5) % 5 === 0) return flat("#e8ffff");
      return HR[hi(c)];
    });
  });
  for (const x of [-19, 13]) S.line_(() => S.xpr(x, x + 3.5, circle(0, 18, 9.6), steel, (px, y, z) => (z > 26 ? flat("#ffffff") : steel)));
  S.box(-2, 0, 28, 3, 3, 1.6, steel);
  // 手前の回る偏光枠
  S.box(21, 0, 3, 2.5, 5, 3, woodD);
  S.line_(() => S.xpr(20, 23, circle(0, 19, 15.5), frameL, (x, y, z) => {
    const v = z - 19, r = len2(y, v);
    if (r > 11.8) return (Math.floor((Math.atan2(v, y) - turn) * 8 / Math.PI + 64) & 1) ? frameL : frame;
    const u = y * Math.cos(turn) + v * Math.sin(turn);
    return ((u + 60) % 7) < 1 ? flat("#2a2050") : null;
  }));
  S.ball([23.5, -Math.sin(turn) * 13.6, 19 + Math.cos(turn) * 13.6], 2.4, knob);
  // 通り抜ける光
  for (const z of [13, 19, 25]) {
    const c = hx(HUE[hi(mix * 7.4 + 1)]);
    const d = (t + z) % 8;
    S.line([23, 3, z - 1], [34, 3, z - 1], c, 40);
    S.line([23 + d, 3, z], [26 + d, 3, z], WHITE, 40);
  }
  S.tw(t, 4, [-4, 6, 26], hx("#c4f0ff"));
  S.tw(t, 28, [2, 6, 24], hx("#ffe890"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return polarizing_sugar_tube_iso;
},
function(){
const person_ship_in_bottle_maker_iso = (() => {
  // 細いピンセットで瓶に帆船を組む老船大工　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 48; OX = 40; K = 0.767;
const skin = ramp("#f4b490", 0.4), hair = ramp("#e8e6f4", 0.42), shirt = ramp("#3666a4"), apron = ramp("#ae662c"), wood = ramp("#985028"), woodD = ramp("#6a321a");
const steel = hx("#585c78"), steelL = hx("#e8ecfc"), hull = ramp("#8a3c20"), sail = ramp("#fbf6e8", 0.3), sea = ramp("#2c78c0"), cork = ramp("#c4863c");
const glassT = hx("#d8f2f4"), glassE = hx("#3c7c98"), gold = hx("#a86c14"), eyeK = hx("#251728"), lens = hx("#e4f8ff"), nose = hx("#e88c78");
function build(t, S) {
  const pull = t < 8 ? 0 : t < 24 ? (t - 8) / 16 : t < 38 ? 1 : 1 - (t - 38) / 10;
  const e = pull * pull * (3 - 2 * pull);
  const nod = t >= 24 && t < 36 ? 1 : 0;
  // 作業机
  S.box(2, 2, -2.5, 23, 16, 2.5, wood, (x, y, z, i, nz) => nz > 0.5 && ((y + 40) % 8) < 0.9 ? woodD : wood);
  for (const [x, y] of [[-18, -11], [22, -11], [-18, 15], [22, 15]]) S.box(x, y, -9, 2, 2, 4, woodD);
  // 老職人の体
  const mx = -13, my = -5;
  S.line_(() => {
    S.cyl(mx, my, 0, 17, 10.5, 7.5, shirt, (x, y) => (x - mx) + (y - my) > 7 && Math.abs((x - mx) - (y - my)) < 8 ? apron : shirt);
    S.ell(mx, my, 17, 7.8, 7.8, 4, shirt);
  });
  // 頭
  const hz = 30 - nod, c = [mx + 1, my + 1, hz];
  S.line_(() => {
    S.ball(c, 10, skin);
    S.grp(() => {
      S.ell(c[0] - 4, c[1] - 4, hz + 4, 8.5, 8.5, 7, hair);
      S.ball([c[0] - 7, c[1] + 4, hz + 1], 4.5, hair);
      S.ball([c[0] + 4, c[1] - 7, hz + 1], 4.5, hair);
      S.ball([c[0] - 1, c[1] - 1, hz + 10], 3.2, hair);
    });
  });
  // 白ひげ
  S.line_(() => S.grp(() => {
    S.ell(c[0] + 5.5, c[1] + 5.5, hz - 8, 5.5, 5.5, 5, hair);
    S.ball([c[0] + 6.5, c[1] + 6.5, hz - 12], 3, hair);
    S.ball([c[0] + 8, c[1] + 3.5, hz - 5], 2.8, hair);
    S.ball([c[0] + 3.5, c[1] + 8, hz - 5], 2.8, hair);
  }));
  // 丸眼鏡と目鼻
  const blink = t >= 40 && t < 43;
  S.stamp([c[0] + 6.6, c[1] + 6.6, hz + 1], [
    ".ggg...ggg.",
    "gwlLg.gwlLg",
    "glkkgggklLg".replace("L", "k"),
    "glkLg.gkLLg",
    ".ggg.n.ggg.",
    "....nnn....",
  ], { g: gold, w: WHITE, l: lens, L: lens, k: blink ? gold : eyeK, n: nose }, 14);
  // 横たえたガラス瓶
  const by = 3, bz = 10, x0 = 2, x1 = 27, r = 10;
  S.box(8, by, 1, 2, 7, 1.5, woodD);
  S.box(23, by, 1, 2, 7, 1.5, woodD);
  const sp = (x, yy, zz) => { const s = S.scr(x, yy, zz); return [s[0], s[1]]; };
  const ox = 0.71 * r, oy = 1.06 * r;
  const A = sp(x0, by, bz), B = sp(x1, by, bz);
  S.back([[A[0] + ox, A[1] - oy], [B[0] + ox, B[1] - oy], [B[0] + 10, B[1] - 3], [B[0] - ox, B[1] + oy], [A[0] - ox, A[1] + oy], [A[0] - 10, A[1] + 3]], (x, y) => ((x + y) & 3) === 0 ? hx("#f4fcfc") : glassT);
  S.box(14.5, by, 3.5, 11, 6, 1.3, sea, (x, y, z, i, nz) => nz > 0.5 && ((Math.floor(x * 0.9 + y * 0.5 + t / 3) % 4) === 0) ? flat("#a0d8f8") : sea);
  // 帆船（帆は引かれると立ち上がる）
  S.line_(() => {
    S.ypr(by - 3, by + 3, [[8, 8.5], [10, 5], [20, 5], [23, 8.5]], hull);
    const ang = (1 - e) * 1.4;
    S.rot(Ry(-ang), [15, by, 9]);
    S.box(15, by, 16, 0.6, 0.6, 7.5, woodD);
    S.ypr(by + 0.2, by + 1.4, [[15.8, 11], [23, 11], [21.5, 16.5], [15.8, 22]], sail);
    S.ypr(by + 0.2, by + 1.4, [[8, 11], [14.2, 11], [14.2, 20]], sail);
    S.box(17, by, 23.5, 2.5, 0.6, 1.2, flat("#d42c40"));
    S.end();
  });
  // 瓶の輪郭と反射
  const seg = (p, q, col) => S.seg(p[0], p[1], q[0], q[1], col);
  seg([A[0] + ox, A[1] - oy], [B[0] + ox, B[1] - oy], glassE);
  seg([A[0] - ox, A[1] + oy], [B[0] - ox, B[1] + oy], glassE);
  seg([A[0] + ox + 3, A[1] - oy + 4], [B[0] + ox - 2, B[1] - oy + 2], WHITE);
  const circ = (x, rr, a0, a1, col) => {
    let q = null;
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20, p = sp(x, by + Math.cos(a) * rr, bz + Math.sin(a) * rr);
      if (q) seg(q, p, col);
      q = p;
    }
  };
  circ(x1, r, 0, Math.PI * 2, glassE);
  circ(x1, r - 2.5, 0.4, 2.2, WHITE);
  circ(x0, r, Math.PI * 0.75, Math.PI * 1.75, glassE);
  circ(x0, 3.8, 0, Math.PI * 2, glassE);
  circ(x0 - 5, 3.8, 0, Math.PI * 2, glassE);
  S.line([x0, by + 2.7, bz - 2.7], [x0 - 5, by + 2.7, bz - 2.7], glassE, 60);
  S.line([x0, by - 2.7, bz + 2.7], [x0 - 5, by - 2.7, bz + 2.7], glassE, 60);
  // 長いピンセットと手
  const hand = [-2 - e * 4, by + 4, 17 + e * 3];
  const tip = [12 - e * 2, by + 0.5, 12 + e * 9];
  for (const d of [0, 1.8]) {
    S.line([hand[0], hand[1], hand[2] + d], tip, steel, 80);
  }
  S.line([hand[0], hand[1], hand[2] + 1], [hand[0] + 6, by + 3, hand[2] - 1], steelL, 80);
  S.line_(() => {
    S.chain([[mx + 3, my + 9, 14], [mx + 6, my + 13, 8], [hand[0] - 2, hand[1], hand[2]]], 3.4, 2.4, shirt);
    S.ball(hand, 3, skin);
    S.chain([[mx - 5, my + 10, 14], [mx - 3, my + 15, 6], [mx + 4, my + 17, 2]], 3.4, 2.4, shirt);
    S.ball([mx + 5, my + 17, 2.5], 2.8, skin);
  });
  S.tw(t, 26, [17, by + 6, 22], hx("#ffe890"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return person_ship_in_bottle_maker_iso;
},
function(){
const egg_separator_chick_iso = (() => {
  // 卵黄だけを残す可愛いひよこ型の白身分け器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 45; OX = 34; K = 0.96;
const yel = ramp("#ffc828", 0.45), yelD = ramp("#dc9410"), yolk = ramp("#ff9c18", 0.45), alb = ramp("#e8f4ee", 0.3), orange = ramp("#f4761c"), blue = ramp("#58a0cc"), blueD = ramp("#2c608c");
const K0 = hx("#251728"), pink = flat("#ff8fa8"), drip = hx("#f4fcf8"), dripE = hx("#6c8c9c");
function build(t, S) {
  const lean = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 34 ? 1 : t < 44 ? 1 - (t - 34) / 10 : 0;
  const tilt = lean * lean * (3 - 2 * lean) * 0.17;
  // 受け皿
  S.cyl(29, 6, -7, -4, 8, 11, blueD);
  S.tube(29, 6, -4, 0, 11, 13, 2, -2.5, blue, (x, y, z, inside, nz) => inside && nz > 0.5 ? alb : blue);
  // 足
  for (const y of [-8, 8]) S.ell(6, y, -5, 7, 4.5, 2.5, orange);
  S.rot(Ry(tilt), [12, 0, -3]);
  // ひよこの器
  S.line_(() => {
    S.cyl(0, 0, -4, 3, 11, 18, yelD);
    S.tube(0, 0, 3, 22, 18, 18, 3, 15, yel, (x, y, z, inside, nz) => inside ? (nz > 0.5 ? alb : yelD) : yel);
  });
  // 中の卵白と黄身
  const jig = Math.sin(t * Math.PI / 6) * 0.6;
  S.ell(-1, 0, 16, 11, 11, 2.5, alb);
  S.line_(() => S.ell(-2, -1, 20 + jig * 0.5, 9, 9, 7.5 - jig, yolk));
  S.ball([1.5, 2, 25 + jig * 0.3], 1.8, flat("#fff4b0"));
  // 翼と尾
  S.line_(() => S.ell(-3, 18, 9, 8, 3, 6, yel, (x, y, z) => z < 6 && (Math.floor(x + 40) % 4 === 0) ? yelD : yel));
  S.ell(0, -18, 9, 8, 3, 6, yel);
  S.line_(() => S.chain([[-17, 0, 14], [-21, 0, 21]], 4.5, 1.5, yel));
  // とさか毛
  S.chain([[-16, 0, 22], [-17, -1, 27], [-14, -2, 29]], 1.7, 0.8, yelD);
  // 顔
  const blink = t >= 38 && t < 41;
  for (const an of [-0.2, 0.95]) {
    const p = [Math.cos(an) * 18, Math.sin(an) * 18, 14];
    S.stamp(p, blink ? ["....", "....", "kkkk", "....", "...."] : [".kk.", "kwwk", "kwkk", "kkkk", ".kk."], { k: K0, w: WHITE }, 5);
    const q = [Math.cos(an + (an < 0 ? -0.25 : 0.25)) * 18, Math.sin(an + (an < 0 ? -0.25 : 0.25)) * 18, 8];
    S.ell(q[0] * 0.95, q[1] * 0.95, q[2], 2, 2, 1.4, pink);
  }
  // くちばし（注ぎ口）
  const beak = [[16, 2], [29, 6], [16, 10]];
  S.line_(() => {
    S.vpr(11, 13.6, [[16, 2], [30, 7], [16, 12]], orange);
    S.vpr(7, 10, [[16, 4], [26, 7], [16, 10]], ramp("#d45410"));
  });
  const w = S.scr(30, 7, 11);
  S.end();
  // とろんと垂れる卵白
  const len = Math.round(2 + lean * 8);
  for (let i = 0; i <= len; i++) {
    const X = w[0] + Math.round(Math.sin((i - t * 0.5) * 0.7) * 0.8 * i / 8), Y = w[1] + i;
    S.dot(X - 1, Y, dripE); S.dot(X, Y, drip); S.dot(X + 1, Y, i < 3 ? drip : dripE);
  }
  const by = w[1] + len + 1, bx = w[0];
  for (const [i, j, c] of [[-1, 0, drip], [0, 0, WHITE], [1, 0, drip], [-1, 1, drip], [0, 1, drip], [1, 1, drip], [0, 2, dripE], [-2, 0, dripE], [-2, 1, dripE], [2, 0, dripE], [2, 1, dripE], [-1, 2, dripE], [1, 2, dripE]]) S.dot(bx + i, by + j, c);
  const d = (t + 3) % 12;
  if (lean > 0.6 && d < 4) S.ring(29, 6, -2, 2 + d * 2, hx("#a0d0e8"), 40);
  S.tw(t, 2, [-8, 4, 30], hx("#fff080"));
  S.tw(t, 24, [2, -14, 26], hx("#fff080"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return egg_separator_chick_iso;
},
function(){
const cast_iron_tree_grate_iso = (() => {
  // 街路樹の根元を囲む装飾模様の鉄格子枠　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 54; K = 0.86;
const iron = ramp("#3e3c52"), ironL = ramp("#6a6884"), gap = flat("#24140e"), soil = ramp("#5c3418"), bark = ramp("#92582a"), stone = ramp("#a8a4b4"), stoneD = ramp("#8c889c");
const sun = ramp("#d8b860", 0.4), sunG = flat("#8a6830"), LEAF = ["#2e7030", "#4c9a36", "#7cc440"].map(h => ramp(h, 0.45));
function build(t, S) {
  const s = Math.sin(t * Math.PI / 24), s2 = Math.sin(t * Math.PI / 12);
  const spots = [[13, -8, 5], [-4, 17, 4], [17, 9, 4], [-15, 8, 3.5], [6, -18, 3]].map(([x, y, r], i) => [x + Math.sin(t * Math.PI / 24 + i * 2) * 2.5, y + Math.cos(t * Math.PI / 12 + i) * 1.2, r + Math.sin(t * Math.PI / 8 + i * 4) * 0.8]);
  S.cyl(0, 0, -5, 0, 26, 26, iron, (x, y, z, i, nz) => {
    const r = len2(x, y), a = Math.atan2(y, x);
    if (nz < 0.5) return z > -2 ? iron : ((Math.floor(a * 8 + 40) & 1) ? stone : stoneD);
    if (r > 24.2) return stone;
    let light = false;
    for (const [px, py, pr] of spots) if (len2(x - px, y - py) < pr) light = true;
    let metal;
    if (r > 21.5) metal = true;
    else if (r < 8.5) {
      if (r < 6.5) return light ? sun : soil;
      metal = true;
    } else {
      // 放射状の桟と唐草の渦
      const k = a / (Math.PI * 2) * 12, f = k - Math.floor(k);
      const du = (f - 0.5) * r * 0.52, dv = r - 15.2;
      const d = len2(du, dv);
      metal = Math.abs(f - 0.5) * r * 0.52 > r * 0.26 - 1.1 || (d > 2.6 && d < 4.4 && !(du > 0 && dv > 1)) || d < 1.2 || Math.abs(r - 19.2) < 0.6;
    }
    if (metal) return light ? sun : (r > 21.5 ? ironL : iron);
    return light ? sunG : gap;
  });
  S.ring(0, 0, 0, 21.5, hx("#8a88a4"), 1);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.26; S.ball([Math.cos(a) * 23, Math.sin(a) * 23, 0], 1.1, ironL); }
  // 若木
  S.line_(() => S.grp(() => {
    S.chain([[0, 0, 0], [-0.5, 0, 12], [s * 0.8, 0, 26]], 2.8, 1.7, bark);
    S.chain([[0, 0, 16], [5 + s, -3, 26]], 1.4, 0.9, bark);
    S.chain([[0, 0, 19], [-6 + s, 2, 28]], 1.3, 0.9, bark);
  }));
  // 揺れる葉むら
  [[0, 0, 40, 10, 0], [-9, 3, 32, 7.5, 2], [8, -4, 31, 7.5, 4], [4, 6, 34, 6.5, 1], [-3, -6, 35, 7, 3]].forEach(([x, y, z, r, p], i) => {
    const dx = Math.sin(t * Math.PI / 24 + p * 0.5) * 1.8, dz = Math.sin(t * Math.PI / 12 + p) * 0.7;
    S.line_(() => S.ell(x + dx, y - dx * 0.3, z + dz, r, r, r * 0.82, LEAF[1], (px, py, pz) => {
      const n = Math.sin((px - dx) * 1.35 + pz * 0.5) + Math.sin((py + dx * 0.3) * 1.2 - (pz - dz) * 1.1);
      return n > 0.8 ? LEAF[2] : n < -0.85 ? LEAF[0] : LEAF[1];
    }));
  });
  // 舞う葉
  const k = (t + 8) % 48;
  if (k < 34) {
    const x = OX + 16 + Math.round(Math.sin(k * 0.35) * 4), y = 18 + Math.round(k * 1.1);
    for (const [i, j] of [[0, 0], [1, 0], [2, 0], [1, -1], [2, -1], [3, -1]]) S.dot(x + i, y + j, hx(j ? "#a4d858" : "#4c9a36"));
    S.dot(x - 1, y + 1, hx("#1c4a24"));
  }
  S.tw(t, 6, [spots[0][0], spots[0][1], 2], hx("#ffe890"));
  S.tw(t, 30, [spots[1][0], spots[1][1], 2], hx("#ffe890"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cast_iron_tree_grate_iso;
},
function(){
const pingo_ice_mound_iso = (() => {
  // 凍土の下に氷塊が隆起するツンドラ小山　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 46; OX = 40; K = 0.714;
const soil1 = ramp("#64464a"), soil2 = ramp("#46303a"), soil3 = ramp("#2e1c28"), moss = ramp("#865824"), mossL = ramp("#ac7c30"), mossD = ramp("#5c3a18"), snow = ramp("#e4eefc", 0.35);
const ICE = ["#14487c", "#1c6cac", "#2c98d0", "#58c4e8", "#a0e8f8", "#e8ffff"].map(h => flat(h));
const soilF = flat("#46303a"), mossF = flat("#865824"), snowF = flat("#f4faff"), edgeF = flat("#0c2c54");
// 楕円体に接する面を並べて丘の立体にし、手前は平らに断ち割る
const CUT = 10, RX = 23, RZ = 27;
const HILL = [[0, 0, -1, 0], [0.7071, 0.7071, 0, CUT]];
[[20, 0.2], [14, 0.48], [12, 0.8], [8, 1.12], [1, 1.5708]].forEach(([n, el]) => {
  for (let i = 0; i < n; i++) {
    const a = i * Math.PI * 2 / n + el, x = Math.cos(el) * Math.cos(a), y = Math.cos(el) * Math.sin(a), z = Math.sin(el);
    HILL.push([x, y, z, Math.sqrt(x * x * RX * RX + y * y * RX * RX + z * z * RZ * RZ)]);
  }
});
function build(t, S) {
  const glow = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
  // 凍土の地層
  S.box(0, 0, -8, 23, 23, 8, soil2, (x, y, z, i, nz) => {
    if (nz > 0.5) return ((Math.floor(x / 3 + 40) * 5 + Math.floor(y / 3 + 40) * 3) % 7 < 2) ? snow : moss;
    const band = z + Math.sin((x + y) * 0.35) * 1.3;
    if (band > -2.5) return mossD;
    if (((Math.floor(x) * 7 + Math.floor(z) * 11 + Math.floor(y) * 5) % 23 + 23) % 23 === 0) return soil1;
    if (band < -9 && band > -10.6 && ((x + y + 60) % 9) < 5) return flat("#8cb4d8");
    return band > -6 ? soil1 : band > -11 ? soil2 : soil3;
  });
  S.line_(() => S.pl(HILL, [0, 0, 12], 36, moss, (x, y, z) => {
    const d = (x + y) * 0.7071;
    if (d > CUT - 0.05) {
      // 断面：苔の皮と青い氷の芯
      const u = (x - y) * 0.7071, q = (u * u) / (RX * RX - CUT * CUT) + (z * z) / (RZ * RZ);
      const lumpy = Math.sin(u * 0.7) * 0.03 + Math.sin(z * 0.9 + u * 0.3) * 0.03;
      // 氷の外形は角ばった結晶状に
      const jag = Math.abs(((Math.atan2(z, u) * 2.6 + 20) % 1) - 0.5) * 0.24;
      if (q > 0.87) return z > 17 ? snowF : mossF;
      if (q > 0.45 + jag) return ((Math.floor(u + 40) * 3 + Math.floor(z + 40) * 5) % 11 < 2) ? flat("#cca648") : (q > 0.7 ? flat("#865824") : flat("#5c3a18"));
      if (q > 0.37 + jag) return edgeF;
      let l = 3 - u / 8 + (z - 8) / 9 + glow * 0.9;
      const f1 = u * 0.9 + z * 0.7, f2 = u * 0.6 - z * 0.95;
      if (((f1 + 40) % 9.5) < 1 || ((f2 + 40) % 12) < 1) l += u < 0 ? 1.6 : -1.3;
      else l += ((Math.floor((f1 + 40) / 9.5) + Math.floor((f2 + 40) / 12)) & 1) * 0.8 - 0.4;
      if (len2(u + 5, z - 9) < 1.6 + glow * 2) l = 5;
      return ICE[Math.max(0, Math.min(5, Math.round(l)))];
    }
    // 苔の地肌に雪がまだらに積もる
    const drip = 21 + Math.sin(x * 0.55) * 3.2 + Math.sin(y * 0.8) * 2.8;
    const patch = Math.sin(x * 0.42 + y * 0.2) * Math.sin(y * 0.47 - z * 0.3);
    if (z > drip || (z > 9 && patch > 0.55)) return snow;
    const n = Math.sin(x * 0.9 + z * 0.4) + Math.sin(y * 0.75 - z * 0.8);
    return n > 0.9 ? mossL : n < -0.9 ? mossD : moss;
  }));
  // 断面の下の氷脈
  S.ypr(22.8, 23.4, [[-14, -4], [-4, -9], [10, -6], [14, -2], [-8, -1]], ICE[2], (x, y, z) => ICE[((Math.floor(x + z + 60) % 7) < 2) ? 4 : (z < -5 ? 1 : 2)]);
  // 表面の草と小石
  for (const [x, y] of [[-17, 12], [12, -18], [-20, -4], [17, -10]]) for (const d of [-1.5, 0, 1.5]) S.line([x + d, y - d, 0], [x + d * 1.8, y - d * 1.8, 5 - Math.abs(d)], hx("#cca648"), 2);
  // 舞う雪
  for (let i = 0; i < 9; i++) {
    const k = (t + i * 16) % 48, x = OX + [-28, -20, -10, -3, 8, 15, 22, 28, -16][i] + Math.round(Math.sin(k * Math.PI / 12 + i) * 2), y = 6 + Math.round(k * 0.62) + (i % 3) * 4;
    S.dot(x, y, WHITE); S.dot(x + 1, y, hx("#c0d0f0")); S.dot(x, y + 1, hx("#94a8d4"));
  }
  S.tw(t, 8, [2, 8, 16], hx("#a0e8f8"));
  S.tw(t, 32, [10, -3, 8], hx("#a0e8f8"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pingo_ice_mound_iso;
},
function(){
const bg_stained_glass_cloister_iso = (() => {
  // 色光が石床に落ちる修道院のアーチ回廊　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1; // K：画面への拡大率

  function len2(a, b) { return Math.sqrt(a * a + b * b); }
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
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], backs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  // 立体が画面上で占める範囲 [左, 上, 右, 下]（描画する点を絞るため）
  function extent(k, o) {
    let pts = o.v;
    if (!pts && !curM && (k === 1 || k === 3)) {
      const q = o.q, R = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])), r1 = q[4] + q[5] * (q[3] - q[2]);
      const x = q[0] - q[1], y = (q[0] + q[1]) * 0.5;
      return [x - R * 1.415, y - q[3] - r1 * 0.708, x + R * 1.415, y - q[2] + q[4] * 0.708];
    }
    if (!pts && !curM && k === 2) {
      const c = o.c, e = o.e, w = Math.hypot(e[0], e[1]), h = Math.hypot(e[0] / 2, e[1] / 2, e[2]);
      const x = c[0] - c[1], y = (c[0] + c[1]) * 0.5 - c[2];
      return [x - w, y - h, x + w, y + h];
    }
    if (!pts) return [o.bc[0] - o.bc[1] - o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] - o.r * 1.225, o.bc[0] - o.bc[1] + o.r * 1.415, (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2] + o.r * 1.225];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of pts) {
      const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    return [a, b, c, d];
  }
  // 立体の中で視点にいちばん近い点の奥行き x+y+z（これより手前が描かれた点は計算を省く）
  function nearest(k, o) {
    if (o.v) {
      let f = -1e9;
      for (const p of o.v) { const w = world(p[0], p[1], p[2]); f = Math.max(f, w[0] + w[1] + w[2]); }
      return f;
    }
    if (!curM && k === 2) return o.c[0] + o.c[1] + o.c[2] + Math.sqrt(o.e[0] * o.e[0] + o.e[1] * o.e[1] + o.e[2] * o.e[2]);
    if (!curM && (k === 1 || k === 3)) return o.q[0] + o.q[1] + o.q[3] + 1.4143 * Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
    return o.bc[0] + o.bc[1] + o.bc[2] + o.r * 1.75;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    o.bb = extent(k, o);
    o.far = nearest(k, o) + 0.01;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const [c, r] = bounds(v);
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, v, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), v, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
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
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    // 画面座標の多角形を、立体が無い所にだけ敷く（ガラス面など）
    back(pts, c) { backs.push([pts, c]); },
    // 画面座標の点と線（手前に重ねる）
    dot(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    // 水平な円周（手前の立体に隠れる）。a0..a1 は角度
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
      let q = [cx + Math.cos(s) * r, cy + Math.sin(s) * r, z];
      for (let i = 1; i <= 32; i++) {
        const a = s + (e - s) * i / 32, p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
        S.line(q, p, c, tol); q = p;
      }
    },
    scr
  };
  function fillBack(pts, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(2, Math.ceil(y0)); y <= Math.min(size - 3, Math.floor(y1)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.round(xs[k])); x <= Math.min(size - 3, Math.round(xs[k + 1])); x++) {
          const i = y * size + x;
          if (col[i]) continue;
          col[i] = typeof c === "function" ? c(x, y) : c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8;
        }
      }
    }
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2]; // 平面の法線は長さ1
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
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
  const cache = new Array(N);
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; sparks = []; stamps = []; mist = []; backs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far); // 手前の立体から描く
    for (const p of prims) {
      const bb = p.bb;
      const xa = Math.max(2, Math.floor(OX + K * bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * bb[3] - 0.5));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) fillBack(b[0], b[1]);
    // 立体どうしの境目に濃い線を入れる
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
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 0) {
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
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

OY = 52; K = 0.8;
const stone = ramp("#a29cae", 0.45), stoneL = ramp("#c8c2c8", 0.4), stoneD = ramp("#7c7690"), joint = ramp("#6a6280"), floorA = ramp("#b4acb8", 0.4), floorB = ramp("#968ea2", 0.42);
const lead = flat("#241a34");
const GLS = [["#8a1830", "#d42c40", "#ff6a68"], ["#1c3c9c", "#2c6ce0", "#70b0ff"], ["#b06c08", "#f0b018", "#ffe468"]].map(g => g.map(h => flat(h)));
const LIGHT = [["#ff8890", "#e8626e"], ["#88b0ff", "#6890e8"], ["#ffe070", "#f0c048"]].map(g => g.map(h => flat(h)));
const H = 40, N0 = 22;
// 壁の面内座標 u と高さ z から尖頭アーチ窓を描く
function windowAt(u, z, t) {
  for (let k = 0; k < 3; k++) {
    const c = [-12.5, 1.5, 15.5][k], du = u - c;
    const spring = 24, half = 4.6, top = 35;
    const w = z < spring ? half : half * Math.sqrt(Math.max(0, 1 - Math.pow((z - spring) / (top - spring), 2)));
    const inner = z >= 9 && z <= top && Math.abs(du) <= w;
    const frame = z >= 7.4 && z <= top + 2 && Math.abs(du) <= (z < spring ? half + 1.6 : (half + 1.6) * Math.sqrt(Math.max(0, 1 - Math.pow((z - spring) / (top + 2 - spring), 2))));
    if (inner) {
      if (Math.abs(du) < 0.55 || ((du + z + 100) % 6) < 0.9 || ((du - z + 100) % 6) < 0.9) return lead;
      if (len2(du, z - 26) < 2.6) return len2(du, z - 26) < 1.2 ? flat("#ffffff") : GLS[2][2];
      const cell = Math.floor((du + z + 100) / 6) + Math.floor((du - z + 100) / 6);
      const hue = cell % 3 === 0 ? (k + 1) % 3 : cell % 5 === 0 ? (k + 2) % 3 : k;
      const shine = ((u + z * 0.6 - t + 96) % 24) < 3 ? 1 : 0;
      return GLS[hue][Math.min(2, (z > 22 ? 1 : 0) + (du < 0 ? 1 : 0) + shine)];
    }
    if (frame) return du < 0 ? stoneL : stoneD;
  }
  return null;
}
function wall(u, z, t) {
  const w = windowAt(u, z, t);
  if (w) return w;
  if (z > H - 3) return stoneL;
  const row = Math.floor(z / 5);
  return (z % 5 < 0.9 || (((u + (row & 1) * 4 + 80) % 8) < 0.9)) ? joint : stone;
}
function build(t, S) {
  const breath = Math.sin(t * Math.PI / 24);
  // 石畳と色の光
  S.box(0, 0, -2.5, N0, N0, 2.5, floorA, (x, y, z, i, nz) => {
    if (nz < 0.5) return stoneD;
    const line = ((x + 40) % 7.4) < 0.8 || ((y + 40) % 7.4) < 0.8;
    const sh = breath * 1.6;
    // 左の壁と奥の壁の窓から落ちる色帯
    for (let k = 0; k < 3; k++) {
      const c = [-12.5, 1.5, 15.5][k];
      const d1 = x + N0 - 4 - sh, v1 = y - c - d1 * 0.28;
      const d2 = y + N0 - 4 - sh, v2 = x - c - d2 * 0.28;
      for (const [d, v, hue] of [[d1, v1, k], [d2, v2, (k + 1) % 3]]) {
        if (d > 0 && d < 17 + breath * 3 && Math.abs(v) < 3.6 - d * 0.04) {
          if (d > 12 + breath * 3 && ((Math.floor(x + 40) + Math.floor(y + 40)) & 1)) continue;
          return LIGHT[hue][line ? 1 : 0];
        }
      }
    }
    if (line) return stoneD;
    return ((Math.floor((x + 40) / 7.4) + Math.floor((y + 40) / 7.4)) & 1) ? floorA : floorB;
  });
  // 二面の回廊壁
  S.box(-N0 + 1.5, 0, H / 2, 1.5, N0, H / 2, stone, (x, y, z, i, nz) => nz > 0.5 ? stoneL : (x > -N0 + 2.8 ? wall(y, z, t) : stone));
  S.box(1.5, -N0 + 1.5, H / 2, N0 - 1.5, 1.5, H / 2, stone, (x, y, z, i, nz) => nz > 0.5 ? stoneL : (y > -N0 + 2.8 ? wall(x, z, t + 12) : stone));
  // 柱
  const column = (x, y) => S.line_(() => {
    S.box(x, y, 1.5, 3, 3, 1.5, stoneD);
    S.cyl(x, y, 3, 22, 1.9, 1.7, stoneL);
    S.box(x, y, 23.6, 2.8, 2.8, 1.6, stoneL);
  });
  for (const c of [-5.5, 8.5, 20]) { column(-N0 + 4.5, c); column(c, -N0 + 4.5); }
  column(-N0 + 4.5, -N0 + 4.5);
  // 光の中に舞う塵
  for (let i = 0; i < 8; i++) {
    const k = (t + i * 12) % 48;
    const p = S.scr(-10 + (i * 7) % 22, -8 + (i * 11) % 20, 22 - k * 0.4);
    if (k % 12 < 8) S.dot(p[0], p[1], hx(i % 2 ? "#fff6c0" : "#ffffff"));
  }
  S.tw(t, 6, [-N0 + 4, 2, 26], hx("#ffe468"));
  S.tw(t, 30, [2, -N0 + 4, 30], hx("#70b0ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_stained_glass_cloister_iso;
}
]);
