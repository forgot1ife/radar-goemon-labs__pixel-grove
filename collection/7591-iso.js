window.pixelBatch("7591-iso",[
function(){
const fx_stained_glass_burst_iso = (() => {
  // 色とりどりのステンド片が放射状に弾ける光　12fps・48コマ（アイソメトリック立体）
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

OY = 40;
const HUE = [["#e43448", "#a8142c", "#ff9498"], ["#3c84f4", "#1c48c0", "#a4d4ff"], ["#ffc420", "#d88c0c", "#fff098"], ["#28c890", "#0c8c64", "#a4f8d0"]].map(g => ({ m: ramp(g[0], 0.55), d: ramp(g[1], 0.5), l: ramp(g[2], 0.3) }));
const gold = ramp("#ffe468", 0.3), glow = flat("#fff6c0");
// 画面上の位置（横 h・上 v）と奥行き d から空間の点を作る
const P = (h, v, d) => [h / 2 + d, -h / 2 + d, v + d];
const SHAPES = [
  [[1.4, 0], [-0.6, 0.95], [-0.8, -0.75]],
  [[1.25, -0.1], [0.1, 0.9], [-1.15, 0.25], [-0.3, -0.85]],
  [[1.6, 0.15], [-0.9, 0.65], [-0.6, -0.6]],
  [[1, -0.65], [0.9, 0.65], [-0.35, 1], [-1.1, 0]]
];
function build(t, S) {
  const beat = (t % 12) / 12;
  // 中心の閃光と光条
  S.line_(() => S.ball(P(0, 0, 4), 7 + Math.sin(beat * Math.PI * 2) * 1.4, glow, (x, y, z) => glow));
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + t * Math.PI / 96;
    const len = (i % 2 ? 13 : 19) + Math.sin(t * Math.PI / 6 + (i % 2) * Math.PI) * 3;
    S.chain([P(Math.cos(a) * 5, Math.sin(a) * 5, -2), P(Math.cos(a) * len, Math.sin(a) * len, -4)], 1.9, 0.5, i % 2 ? gold : glow, null, 0.8);
  }
  // 広がる光の環
  for (const off of [0, 24]) {
    const k = (t + off) % 48;
    if (k < 30) {
      const r = 9 + k * 0.8;
      for (let i = 0; i < 60; i++) {
        const a = i * Math.PI / 30;
        if (k > 16 && i % 3) continue;
        S.dot(OX + Math.cos(a) * r, OY + Math.sin(a) * r * 0.92, hx(k < 10 ? "#ffd84c" : "#a894e8"));
      }
    }
  }
  // 回転しながら飛び散る色ガラス片
  for (let i = 0; i < 18; i++) {
    const u = ((t + i * 16) % 48) / 48;
    const a = i * Math.PI * 2 / 18 * 7 + 0.2;
    const r = 8 + Math.pow(u, 0.75) * 20;
    const size = 2.6 + Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * 2.8 - Math.max(0, u - 0.8) * 9 + (i % 3) * 0.5;
    const c = P(Math.cos(a) * r, Math.sin(a) * r, ((i * 5) % 7) - 1 + u * 4);
    const hue = HUE[i % 4];
    const spin = t * Math.PI / 12 * (i % 2 ? 1 : -1) + i;
    S.rot(mul(Rz(Math.sin(spin) * 0.6), mul(Rx(Math.cos(spin * 0.5 + i) * 0.5), Ry(spin))), c);
    const pts = SHAPES[i % 4].map(([px, pz]) => [c[0] + px * size, c[2] + pz * size]);
    S.line_(() => S.ypr(c[1] - 0.9, c[1] + 0.9, pts, hue.m, (x, y, z) => {
      const dx = x - c[0], dz = z - c[2];
      if (dx + dz > size * 0.45) return hue.d;
      if (dz - dx > size * 0.25) return hue.l;
      if (Math.abs(dz) < 0.6 && dx < 0) return flat("#ffffff");
      return hue.m;
    }));
    S.end();
  }
  S.spark(OX, OY, t % 12 < 6 ? 8 : 6, hx("#ffe468"));
  S.tw(t, 3, P(-25, 17, 8), hx("#ffe45c"));
  S.tw(t, 19, P(24, -19, 8), hx("#70b0ff"));
  S.tw(t, 35, P(22, 21, 8), hx("#ff6a80"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_stained_glass_burst_iso;
},
function(){
const porcupine_quill_fan_iso = (() => {
  // 縞模様に逆立つヤマアラシの針　12fps・48コマ（アイソメトリック立体）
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

OY = 58; OX = 40; K = 0.85;
const pale = ramp("#f0e8dc", 0.35), dark = ramp("#3c262c", 0.6), fur = ramp("#6c4838", 0.55), furL = ramp("#a07c58"), furD = ramp("#3e2626");
const P = (h, v, d) => [h / 2 + d, -h / 2 + d, v + d];
const u1 = u => u < 0.55 ? 1.35 : u < 0.82 ? 1.1 : 0.85;
function quill(S, deg, len, row, seed) {
  const a = deg * Math.PI / 180, dx = Math.sin(a), dy = Math.cos(a);
  const at = u => {
    const bend = Math.sin(u * Math.PI) * (deg / 70) * 2;
    return P(dx * len * u + dy * bend, dy * len * u - dx * bend + 3, row * 4 + u * 2);
  };
  S.grp(() => {
    for (let l = 9; l <= len; l += u1(l / len)) {
      const u = l / len, r = u < 0.55 ? 1.9 : u < 0.82 ? 1.45 : u < 0.93 ? 0.95 : 0.6;
      const band = u > 0.9 || (Math.floor((l + (seed % 2) * 3) / 6.5) & 1) === 1;
      S.ball(at(u), r, band ? pale : dark);
    }
  });
}
function build(t, S) {
  const list = [];
  for (let i = 0; i < 9; i++) list.push([-72 + i * 18, 52 - Math.abs(i - 4) * 2.7, 0, i]);
  for (let i = 0; i < 8; i++) list.push([-63 + i * 18, 35 - Math.abs(i - 3.5) * 1.6, 1, i + 1]);
  for (const [deg, len, row, seed] of list) {
    // 外側から順に鋭く逆立ち、震えて収まる
    const delay = (1 - Math.abs(deg) / 75) * 11 + row * 2;
    const k = t - delay - 3;
    let up = k >= 0 ? Math.min(1.07, k / 3) : 0;
    if (k >= 3) up = 1;
    if (t >= 34) up = Math.max(0, 1 - (t - 34) / 12);
    const shake = k >= 2 && t < 34 ? (t % 2 ? 1.6 : -1.6) * Math.max(0.2, 1 - k / 14) * (seed % 2 ? 1 : -1) : 0;
    S.line_(() => quill(S, deg * (0.86 + up * 0.14) + shake, len * (0.86 + up * 0.14), row, seed));
  }
  // 根元の毛皮
  const hump = (x, y, z) => {
    // 放射状に流れる毛並み
    const h = x - y, v = z - (x + y) * 0.5;
    const n = Math.sin(Math.atan2(h, v + 16) * 26 + len2(h, v + 16) * 0.35) + Math.sin(len2(h, v + 16) * 1.1);
    return n > 0.95 ? furL : n < -0.95 ? furD : fur;
  };
  S.line_(() => S.grp(() => {
    S.ball(P(0, -1, 7), 10, fur, hump);
    S.ball(P(-14, -4, 6), 7.5, fur, hump);
    S.ball(P(14, -4, 6), 7.5, fur, hump);
    S.ball(P(-23, -6, 5), 5, fur, hump);
    S.ball(P(23, -6, 5), 5, fur, hump);
  }));
  for (let i = 0; i < 14; i++) {
    const h = -22 + (i * 17) % 45, v = -6 + (i * 7) % 8;
    S.line(P(h, v, 17), P(h + h / 14, v + 4, 17), hx(i % 3 ? "#d8b484" : "#24141a"), 3);
  }
  if (t >= 4 && t < 20) {
    const r = (t - 4) % 8;
    for (const s of [-1, 1]) {
      S.seg(OX + s * (27 + r * 0.4), OY - 25 - r, OX + s * (30 + r * 0.4), OY - 28 - r, hx("#8a80a8"));
      S.seg(OX + s * (28 + r * 0.3), OY - 13 - r * 0.5, OX + s * (31 + r * 0.3), OY - 15 - r * 0.5, hx("#8a80a8"));
    }
  }
  S.tw(t, 22, P(-24, 44, 6), hx("#ffe45c"));
  S.tw(t, 27, P(24, 42, 6), hx("#ffe45c"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return porcupine_quill_fan_iso;
},
function(){
const dental_scaler_ultrasonic_iso = (() => {
  // 水しぶきで歯石を取る超音波清掃器　12fps・48コマ（アイソメトリック立体）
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

OY = 54; K = 0.89;
const white = ramp("#eceefa", 0.42), aqua = ramp("#3cacd0", 0.5), aquaL = ramp("#8cdcf0", 0.4), steel = ramp("#b0b6d0", 0.55);
const tooth = ramp("#f4f2fa", 0.34), gum = ramp("#f0808c", 0.45), tartar = ramp("#d8a438");
const P = (h, v, d) => [h / 2 + d, -h / 2 + d, v + d];
const water = hx("#ffffff"), waterD = hx("#3c9cc8"), waterL = hx("#c4f0ff");
function build(t, S) {
  const buzz = t % 2;
  // 歯ぐきと大臼歯
  S.line_(() => S.grp(() => {
    S.ell(0, 14, -3, 17, 14, 6, gum);
    S.ell(-9, 12, 0, 9, 9, 5, gum);
    S.ell(9, 16, 0, 9, 9, 5, gum);
  }));
  const done = t < 40 ? Math.floor(t / 8) : 5;
  const stain = [[7.5, 21.5, 7], [-0.5, 24.5, 11], [8, 21, 13], [3, 23.5, 6], [-5, 23, 8]];
  const enamel = (x, y, z) => {
    for (let i = done; i < 5; i++) if (len2(x - stain[i][0], y - stain[i][1]) < 3 && Math.abs(z - stain[i][2]) < 2) return tartar;
    return tooth;
  };
  S.line_(() => S.grp(() => {
    S.cyl(0, 14, 0, 14, 8.5, 11, tooth, enamel);
    for (const [x, y] of [[-5, 9], [5, 9], [-5, 19], [5, 19]]) S.ell(x, y, 14, 6.5, 6.5, 5, tooth, enamel);
  }));
  S.path([[-6, 14, 19.4], [0, 14, 17.5], [6, 14, 19.4]], hx("#a8a8cc"), 6);
  // ハンドピース（右上から左下へ）
  const neck = P(7 + buzz * 0, 22, 14), end = P(27, 45, 2), mid = P(18, 34, 8);
  S.line_(() => S.grp(() => {
    S.chain([neck, mid], 3.6, 5.6, white, null, 0.9);
    S.chain([mid, end], 5.6, 5, white, (x, y, z) => white, 0.9);
  }));
  for (let i = 0; i < 4; i++) {
    const u = 0.12 + i * 0.2, p = [neck[0] + (mid[0] - neck[0]) * u, neck[1] + (mid[1] - neck[1]) * u, neck[2] + (mid[2] - neck[2]) * u];
    S.line_(() => S.ball(p, 4.2 + u * 1.9, i % 2 ? aqua : aquaL));
  }
  S.line_(() => S.ball(end, 5.6, aqua));
  S.line_(() => S.ball(mid, 6.2, aqua));
  S.chain([end, P(31, 50, -2), P(33, 44, -6), P(31, 34, -10), P(28, 27, -12)], 2.3, 2.3, aqua, null, 0.9);
  // 先細りの曲がったチップ
  const tip = P(-10 + buzz, 17 - buzz, 22);
  S.line_(() => S.grp(() => {
    S.chain([neck, P(0, 19, 17), P(-6, 17, 20)], 2.3, 1.3, steel, null, 0.7);
    S.chain([P(-6, 17, 20), P(-9, 17.5, 21), tip], 1.3, 0.6, steel, null, 0.6);
  }));
  // 水ミスト
  const s = S.scr(tip[0], tip[1], tip[2]);
  for (let i = 0; i < 20; i++) {
    const k = (t + i * 5) % 12, a = Math.PI * (0.5 + (i * 0.173) % 1.3), r = 2 + k * (1.15 + (i % 3) * 0.3);
    const x = Math.round(s[0] + Math.cos(a) * r), y = Math.round(s[1] - Math.sin(a) * r * 0.85 + k * k * 0.05);
    S.dot(x, y, k < 8 ? water : waterL);
    if (k < 8) { S.dot(x + 1, y, waterL); S.dot(x, y + 1, waterD); S.dot(x - 1, y, waterD); if (i % 2) { S.dot(x + 1, y + 1, waterD); S.dot(x, y - 1, waterL); } }
  }
  if (buzz) for (const [i, j] of [[-5, -5], [-7, 0], [0, -7]]) S.seg(s[0] + i, s[1] + j, s[0] + i * 1.35, s[1] + j * 1.35, waterD);
  S.tw(t, 40, [-4, 22, 18], hx("#9ce8f4"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dental_scaler_ultrasonic_iso;
},
function(){
const animal_margay_branch_iso = (() => {
  // 大きな瞳と長い尾で枝を渡る美しいマーゲイ猫　12fps・48コマ（アイソメトリック立体）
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

OY = 40; OX = 39; K = 0.829;
const fur = ramp("#e0942c", 0.5), furL = ramp("#f8b848", 0.4), cream = ramp("#fff0cc", 0.34), spot = ramp("#4c2618", 0.5), core = ramp("#a85c18", 0.45);
const bark = ramp("#765028", 0.55), barkD = ramp("#4e2c16"), barkL = ramp("#9c7440"), leaf = ramp("#62a838", 0.5), pink = ramp("#e8707c");
const P = (h, v, d) => [h / 2 + d, -h / 2 + d, v + d];
// 梅花斑：升目ごとに輪の斑紋を置く
function rosette(x, y, z) {
  const u = (x - y) * 0.75, v = z - (x + y) * 0.3;
  const row = Math.floor(v / 6.5), uu = u + (row & 1) * 3.6;
  const du = ((uu % 7.2) + 7.2) % 7.2 - 3.6, dv = v - row * 6.5 - 3.25;
  const d = len2(du, dv * 1.1);
  if (d < 1.1) return core;
  if (d < 2.7 && !(du > 1 && dv < 0)) return spot;
  return null;
}
const coat = (x, y, z) => rosette(x, y, z) || (z > 6 ? furL : fur);
function build(t, S) {
  const sw = Math.sin(t * Math.PI / 24), br = Math.sin(t * Math.PI / 12) * 0.5;
  // 枝
  S.line_(() => S.grp(() => {
    S.chain([P(-33, -10, 0), P(-8, -7, 0), P(14, -9, 0), P(33, -3, 0)], 4.6, 3.6, bark, (x, y, z) => (((Math.floor(x - y) + Math.floor(z * 2)) % 9 + 9) % 9 < 2 ? barkD : bark), 1.3);
    S.chain([P(24, -6, -2), P(31, 9, -4)], 2, 1.2, bark);
    S.chain([P(-25, -10, 0), P(-31, -20, -2)], 2.2, 1.3, bark);
  }));
  S.line([P(-28, -6, 4)[0], P(-28, -6, 4)[1], P(-28, -6, 4)[2]], P(-12, -3, 4), hx("#c4a064"), 3);
  for (const [h, v, p] of [[32, 13, 0], [35, 4, 2], [-33, -23, 4], [27, 12, 1], [-28, -25, 3]]) {
    const s = Math.sin(t * Math.PI / 12 + p) * 1.2;
    S.line_(() => S.ell(...P(h + s, v + s * 0.5, -2), 4.5, 3.5, 2.6, leaf));
  }
  // 後ろ側の脚
  S.line_(() => S.chain([P(-4, 4, -5), P(-6, -5, -5)], 3.2, 2.8, core));
  S.line_(() => S.chain([P(16, 8, -5), P(20, -2, -6)], 3.2, 2.8, core));
  // 長い尾
  const tail = [P(17, 9, -1), P(27, 5 + sw, 2), P(29 + sw * 2, -10, 6), P(22 + sw * 7, -24, 8), P(10 + sw * 11, -29 - Math.abs(sw) * 1.5, 8), P(3 + sw * 13, -23 + sw * 2, 8)];
  S.line_(() => S.chain(tail, 4, 2.9, fur, (x, y, z) => {
    const v = z - (x + y) * 0.5, h = x - y;
    return ((Math.floor((v * 0.8 + h * 0.5 + 200) / 3.2) % 2) === 0) ? spot : fur;
  }, 1.25));
  S.line_(() => S.ball(tail[tail.length - 1], 3.3, spot));
  // 胴体
  S.line_(() => S.grp(() => {
    S.ell(...P(5, 8 + br, 1), 11, 11, 9 + br, fur, coat);
    S.ell(...P(14, 7, -1), 9, 9, 9, fur, coat);
    S.ell(...P(-5, 8, 2), 8.5, 8.5, 8.5, fur, coat);
  }));
  // 手前の脚
  S.line_(() => S.chain([P(-9, 6, 8), P(-13, -5, 9)], 3.6, 3, fur, coat));
  S.line_(() => S.ball(P(-14, -6, 10), 3.8, cream));
  S.line_(() => S.chain([P(11, 5, 8), P(9, -7, 9)], 4, 3, fur, coat));
  S.line_(() => S.ball(P(8, -8, 10), 3.8, cream));
  // 頭
  const hb = Math.round(br);
  const H = (h, v, d) => P(-12 + h, 18 + hb + v, 10 + d);
  S.line_(() => S.grp(() => {
    for (const s of [-1, 1]) {
      const e = H(s * 9, 9, -2);
      S.ball(e, 4.6, fur, (x, y, z) => (z - e[2] > 1.5 || Math.abs((x - y) - (e[0] - e[1])) > 5 ? spot : fur));
    }
  }));
  for (const s of [-1, 1]) S.ball(H(s * 8.5, 8.6, 2), 2.1, pink);
  S.line_(() => S.ell(...H(0, 0, 0), 11.2, 11.2, 10.4, fur));
  S.line_(() => S.grp(() => { S.ball(H(-3, -5, 8), 3.8, cream); S.ball(H(3, -5, 8), 3.8, cream); }));
  const f = S.scr(...H(0, 0, 0));
  const art = (rows, dx, dy, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") S.dot(f[0] + dx + i, f[1] + dy + j, pal[row[i]]); });
  const pal = { k: hx("#251728"), w: WHITE, g: hx("#c8d844"), d: hx("#4c2618"), c: hx("#fff0cc"), p: hx("#e8707c") };
  const blink = t >= 36 && t < 39;
  const eye = blink ? [".......", ".......", "ddddddd", ".kkkkk.", "......."] : [".kkkkk.", "kgwwkgk", "kgwkkgk", "kggkkgk", ".kkkkk."];
  art(eye, -9, -4, pal);
  art(eye, 3, -4, pal);
  art(["d.d...d.d", ".d.d.d.d.", "....d....", "....d...."], -4, -11, pal);
  art(["ppp", ".p.", ".k.", "k.k"], -1, 3, pal);
  for (const s of [-1, 1]) for (const [i, j] of [[0, 0], [1, 2]]) S.seg(f[0] + s * 6, f[1] + 5 + j, f[0] + s * (12 - i), f[1] + 4 + j * 1.8, hx("#fffbee"));
  S.tw(t, 6, P(30, 32, 6), hx("#ffe45c"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return animal_margay_branch_iso;
},
function(){
const food_masala_dosa_cone_iso = (() => {
  // 黄金色にパリッと巻いた円錐形の南印ドーサ　12fps・48コマ（アイソメトリック立体）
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

OY = 59; OX = 40; K = 0.798;
const steel = ramp("#bcc4dc", 0.5), steelL = ramp("#dce2f4", 0.4), steelD = ramp("#8c94b4"), white = ramp("#e4e8f8", 0.4);
const dosa = ramp("#e09820", 0.55), dosaD = ramp("#b06010", 0.55), dosaL = ramp("#fcc848", 0.4), crisp = ramp("#8a3c0c", 0.5);
const red = ramp("#dc4018", 0.45), cocoa = ramp("#f4ead0", 0.3), green = ramp("#4c9a36");
function build(t, S) {
  // 金属の丸皿
  S.cyl(0, 0, -4, -1, 21, 24, steelD);
  S.cyl(0, 0, -1, 0, 24.5, 24.5, steel, (x, y, z, i, nz) => {
    const r = len2(x, y);
    if (nz < 0.5) return steel;
    if (r > 22.5) return steelL;
    if (r > 21) return steelD;
    return ((x - y + 60) % 34) < 3 ? steelL : steel;
  });
  // 円錐に巻いたドーサ
  const cx = -4.5, cy = -4.5;
  S.line_(() => S.cyl(cx, cy, 0, 46, 15.5, 0.6, dosa, (x, y, z) => {
    const a = Math.atan2(y - cy, x - cx);
    // 斜めに重なる巻き終わりの縁
    let s = a - 1.05 + z * 0.062;
    s = Math.atan2(Math.sin(s), Math.cos(s));
    if (s > -0.09 && s < 0.05) return crisp;
    if (s >= 0.05 && s < 0.34) return dosaL;
    const blot = Math.sin(x * 0.75 + z * 0.31) + Math.sin(y * 0.66 - z * 0.5) + Math.sin((x + y) * 0.45 + z * 0.8 + 2);
    if (z < 3) return dosaD;
    if (blot > 1.2) return dosaD;
    if (blot < -1.55) return dosaL;
    if (Math.abs((z + Math.sin(a * 3) * 2) - 13) < 0.7) return dosaD;
    return dosa;
  }));
  // 赤と白の小鉢
  const bowl = (x, y, sauce, dot1, dot2) => S.line_(() => {
    S.tube(x, y, 0, 8, 5.5, 8, 1.3, 6.4, white, (px, py, z, inside, nz) => {
      if (inside && nz > 0.5) return len2(px - x + 2, py - y + 1) < 1.2 ? dot1 : (len2(px - x - 2, py - y - 1.5) < 1.2 ? dot2 : sauce);
      return z > 6.6 ? steelL : white;
    });
  });
  bowl(15, -1, red, flat("#ffc040"), flat("#8a1408"));
  bowl(-1, 15, cocoa, green, flat("#3a2418"));
  // 添えの香菜
  for (const [x, y, z] of [[11, 11, 1], [13.5, 9, 1.5], [9.5, 13, 1.5]]) S.ell(x, y, z, 2.8, 2, 1.4, green);
  S.line([9, 9, 3], [15, 13, 3], hx("#b4e45c"), 6);
  // 香ばしい湯気
  S.steam([cx, cy, 48], 13, t, 0);
  S.steam([cx - 5, cy + 6, 31], 11, t, 3);
  S.steam([cx + 6, cy - 5, 31], 11, t, 5);
  S.tw(t, 14, [cx + 4, cy + 8, 26], hx("#ffe488"));
  S.tw(t, 38, [-18, 8, 3], hx("#c4f0ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_masala_dosa_cone_iso;
},
function(){
const toy_sewing_machine_mini_iso = (() => {
  // ハンドルで針が上下する子ども用ミニミシン　12fps・48コマ（アイソメトリック立体）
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

OY = 51; OX = 38; K = 0.771;
const pink = ramp("#f482a8", 0.45), pinkD = ramp("#c4507c"), pinkL = ramp("#ffc4d8", 0.3), yel = ramp("#ffc828", 0.45), yelD = ramp("#dc9814"), red = ramp("#e0303c"), wood = ramp("#c4763a"), steel = ramp("#c4c8dc", 0.5), mint = ramp("#8cdcc4", 0.4);
const stitch = flat("#e0303c"), white = flat("#ffffff");
function build(t, S) {
  const ang = t * Math.PI / 6;
  const drop = (0.5 - 0.5 * Math.cos(ang)) * 5;
  // 土台
  S.line_(() => {
    S.box(0, 0, 5, 26, 11, 5, pink, (x, y, z, i, nz) => {
      if (nz > 0.5) return Math.abs(x) > 24 || Math.abs(y) > 9 ? pinkL : pink;
      if (Math.abs(z - 6.5) < 0.7) return pinkL;
      if (y > 10.8 && z < 4) for (const c of [-6, 1, 8]) if (len2(x - c, z - 2.6) < 1.4) return yel;
      return z < 2 ? pinkD : pink;
    });
  });
  for (const x of [-22, 22]) for (const y of [-8, 8]) S.box(x, y, -1.5, 2.5, 2.5, 1.5, pinkD);
  // 支柱と腕
  S.line_(() => S.grp(() => {
    S.ypr(-6, 6, [[11, 10], [24, 10], [23, 30], [19, 35], [11, 35]], pink);
    S.ypr(-6, 6, [[-21, 26], [11, 26], [11, 35], [-18, 35], [-21, 32]], pink, (x, y, z) => z > 33.6 && y > 4 ? pinkL : pink);
    S.ypr(-6, 6, [[-23, 20], [-13, 20], [-13, 26], [-21, 28], [-23, 26]], pink);
  }));
  // 花の飾りとダイヤル
  const fl = S.scr(0, 6.2, 30.5);
  for (const [i, j] of [[0, -3], [3, -1], [2, 2], [-2, 2], [-3, -1]]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.dot(fl[0] + i + a, fl[1] + j + b, WHITE);
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.dot(fl[0] + a, fl[1] + b, hx("#ffc828"));
  S.line_(() => S.xpr(23.5, 25, [[-3, 16], [0, 13], [3, 16], [0, 19]], yel));
  // 赤い糸巻き
  S.cyl(2, 0, 35, 36, 1.2, 1.2, steel);
  S.line_(() => {
    S.cyl(2, 0, 36, 37.6, 5.6, 5.6, wood);
    S.cyl(2, 0, 37.6, 45, 4.2, 4.2, red, (x, y, z) => (Math.floor(z * 1.1) & 1) ? red : ramp("#ff6a5c"));
    S.cyl(2, 0, 45, 47, 5.6, 5.6, wood);
  });
  S.path([[2, 4.2, 41], [-8, 5, 36], [-19, 6.2, 32], [-20, 6.4, 24], [-18, 2, 21 - drop]], hx("#e0303c"), 30);
  // 針棒と押さえ
  S.line_(() => {
    S.cyl(-18, 0, 17 - drop, 21, 2, 2, steel);
    S.cyl(-18, 0, 15 - drop, 17 - drop, 3, 3, steel);
    S.cyl(-18, 0, 10 - drop * 0.2, 15 - drop, 0.8, 0.8, steel);
    S.cyl(-14, 1, 12, 22, 0.9, 0.9, steel);
    S.box(-16, 1, 11.4, 4.5, 3, 0.7, steel);
  });
  // 縫っている布
  const feed = (t / 2) % 4;
  S.line_(() => S.box(-18, 4, 10.6, 9, 9.5, 0.6, mint, (x, y, z, i, nz) => {
    if (Math.abs(y - 1) < 0.7 && x < -18) return ((x + feed + 60) % 4) < 2 ? stitch : mint;
    if (len2(((x + feed + 60) % 8) - 4, ((y + 40) % 7) - 3.5) < 1.2) return white;
    return mint;
  }));
  S.box(-18, 13.6, 6, 9, 0.6, 5, mint, (x, y, z) => ((x + z * 0.6 + feed + 60) % 8) < 1.5 ? white : mint);
  // 手回しハンドル
  const hy = 0, hz = 27, R = 10.5;
  const circle = [];
  for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; circle.push([hy + Math.cos(a) * R, hz + Math.sin(a) * R]); }
  S.box(25, 0, hz, 1.5, 2, 2, pinkD);
  const spin = ang / 2;
  S.line_(() => S.xpr(26, 29, circle, yel, (x, y, z) => {
    const r = len2(y - hy, z - hz), a = Math.atan2(z - hz, y - hy) - spin;
    if (r > 8 || r < 2.6) return r < 2.6 ? pink : yel;
    return (((a * 2 / Math.PI) % 1) + 1) % 1 < 0.28 ? yel : yelD;
  }));
  const kx = [30.5, hy + Math.cos(spin) * 7.5, hz + Math.sin(spin) * 7.5];
  S.line_(() => { S.chain([[28, kx[1], kx[2]], [33, kx[1], kx[2]]], 1.6, 1.6, red, null, 0.8); S.ball([33.5, kx[1], kx[2]], 2.4, red); });
  // 回転の勢い
  const h = S.scr(29, 0, hz);
  for (let k = 0; k < 2; k++) {
    const a0 = spin + k * Math.PI + 0.3;
    for (let i = 0; i < 7; i++) { const a = a0 + i * 0.1; S.dot(h[0] + Math.cos(a) * 11, h[1] - Math.sin(a) * 11, hx("#8a80a8")); }
  }
  S.tw(t, 8, [-6, 7, 40], hx("#ffe468"));
  S.tw(t, 32, [16, 8, 42], hx("#ffe468"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toy_sewing_machine_mini_iso;
},
function(){
const gymnastics_springboard_iso = (() => {
  // バネがしなる跳馬用の木製ロイター踏み板　12fps・48コマ（アイソメトリック立体）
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

OY = 57; OX = 40; K = 0.815;
const wood = ramp("#d89444", 0.5), woodD = ramp("#8c5424"), woodL = ramp("#f4c470", 0.4), felt = ramp("#d02c38", 0.5), feltD = ramp("#a0182c"), steel = ramp("#c4c8dc", 0.55), rubber = ramp("#46425c"), white = ramp("#f4f4ff", 0.3);
// 沈み込み量：ぐっと沈んで勢いよく跳ね、余韻で揺れる
const KEY = [0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 10, 10, 10, 10, 9, 6, 1, -4, -5, -4, -2, 0, 2, 3, 2, 1, -1, -2, -1, 0, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0];
function coil(S, x, y, z0, z1) {
  const h = z1 - z0;
  S.cyl(x, y, z0, z1, 1.6, 1.6, rubber);
  // 間のあいた三段の輪
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2; pts.push([x + Math.cos(a) * 5.6, y + Math.sin(a) * 5.6, z0 + h * (k + 0.25 + i / 36) / 3]); }
    S.line_(() => S.chain(pts, 1.15, 1.15, steel, null, 1.1));
  }
  S.cyl(x, y, z0 - 1, z0 + 0.6, 6.4, 6.4, rubber);
}
function build(t, S) {
  const c = KEY[t];
  // 床の枠
  S.line_(() => S.box(0, 0, 1.5, 27, 13, 1.5, woodD, (x, y, z, i, nz) => nz > 0.5 ? (Math.abs(y) > 10 || x > 24 ? wood : woodD) : woodD));
  for (const x of [-23, 23]) for (const y of [-11, 11]) S.box(x, y, -1, 3, 2.5, 1, rubber);
  // 支点の台木（低い側）
  S.box(20, 0, 5.5, 5, 11, 2.5, wood, (x, y, z) => z > 7 ? woodL : wood);
  // 踏み板：左奥が高く右手前が低い
  const lo = 10 - c * 0.12, hiZ = 36 - c;
  const zAt = x => hiZ + (lo - hiZ) * (x + 25) / 52;
  coil(S, -19, 9, 4, zAt(-19) - 4.5);
  coil(S, -4, 9, 4, zAt(-4) - 4.5);
  const sag = c * 0.25;
  const seg = (x0, x1, d0, d1) => S.ypr(-12, 12, [[x0, zAt(x0) - 4 - d0], [x1, zAt(x1) - 4 - d1], [x1, zAt(x1) - d1], [x0, zAt(x0) - d0]], wood, (x, y, z) => {
    const top = zAt(x) - (d0 + (d1 - d0) * (x - x0) / (x1 - x0));
    if (z > top - 0.45) {
      if (x > 19 && x < 21.5) return white;
      if (x > 13 && x < 15.5) return white;
      if (Math.abs(y) > 10 || x > 24.5) return woodL;
      return ((Math.floor(x * 1.3 + 60) * 7 + Math.floor(y * 1.3 + 60) * 11) % 13 === 0) ? feltD : felt;
    }
    if (z > top - 1.6) return woodL;
    if (((x + 60) % 9) < 1.6 && Math.abs(z - (top - 2.6)) < 0.8) return steel;
    return wood;
  });
  S.line_(() => S.grp(() => { seg(-25, 2, 0, sag); seg(2, 27, sag, 0); }));
  // 跳ね上がりと沈み込みの表現
  if (t >= 21 && t < 27) {
    const d = t - 21;
    for (const [x, y] of [[-22, -8], [-14, 2], [-8, -10]]) {
      const p = S.scr(x, y, zAt(x) + 2 + d);
      S.seg(p[0], p[1], p[0], p[1] - 4, hx("#8a80a8"));
    }
  }
  if (t >= 9 && t < 20) for (const X of [6, 73]) for (const d of [0, 5]) {
    const Y = 45 + d + Math.floor((t - 9) / 3);
    S.seg(X - 2, Y - 2, X, Y, hx("#8a80a8")); S.seg(X, Y, X + 2, Y - 2, hx("#8a80a8"));
  }
  S.tw(t, 24, [-18, 8, 36], hx("#ffe45c"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gymnastics_springboard_iso;
},
function(){
const fleece_zip_pullover_iso = (() => {
  // 胸ポケット付きの暖かいバイカラーフリース　12fps・48コマ（アイソメトリック立体）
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

OY = 60; OX = 43; K = 0.909;
const boa = ramp("#e8d0a0", 0.42), boaL = ramp("#f8e8c4", 0.4), boaD = ramp("#c4a474", 0.45), navy = ramp("#2e4484", 0.5), navyD = ramp("#1e2c5c"), navyL = ramp("#4866ac"), red = ramp("#dc3438", 0.45), steel = ramp("#d8dcec", 0.5);
const stitch = flat("#ffd0c8"), zipA = flat("#d8dcec"), zipB = flat("#4c5070");
// もこもこの毛玉模様
function nap(x, y, z) {
  const u = x - y * 0.5, row = Math.floor((z + 60) / 3.4);
  const du = ((u + (row & 1) * 2.3 + 80) % 4.6) - 2.3, dv = ((z + 60) % 3.4) - 1.7;
  const d = len2(du, dv);
  if (d < 1.2 && dv > -0.2) return boaL;
  if (d > 1.9 && dv < 0) return boaD;
  return boa;
}
function build(t, S) {
  const breathe = Math.sin(t * Math.PI / 24);
  // 身頃（前面は +y 側）
  S.line_(() => S.grp(() => {
    S.ypr(-5, 5, [[-16, 0], [16, 0], [15, 28], [14, 37], [-14, 37], [-15, 28]], boa, nap);
    S.ell(0, 0, 20, 14.5, 7, 15, boa, nap);
    for (const x of [-13, 13]) S.ball([x, 0, 34], 5.2, boa, nap);
    // ふちのもこもこ
    for (let z = 5; z <= 27; z += 4) for (const s of [-1, 1]) S.ball([s * 14.6, 1, z], 2.6, boa, nap);
  }));
  // 袖
  for (const s of [-1, 1]) {
    const sw = breathe * 0.8;
    S.line_(() => S.chain([[s * 14, 0, 33], [s * (20 + sw), 1, 23], [s * (22 + sw), 3, 9]], 6, 4.4, boa, nap, 1.4));
    S.line_(() => S.chain([[s * (22 + sw), 3, 8], [s * (22.3 + sw), 3.3, 4]], 4.6, 4.4, navy, (x, y, z) => (Math.floor(x * 1.2 + 60) & 1) ? navyD : navy, 1));
  }
  // 裾のリブ
  S.line_(() => S.box(0, 0, -2.5, 16, 6, 3, navy, (x, y, z) => z > -0.6 ? navyL : ((Math.floor(x + 40) % 3 === 0) ? navyD : navy)));
  // 紺の襟
  S.line_(() => {
    S.tube(0, -1, 36, 43, 8.5, 9.5, 2.5, 38, navy, (x, y, z, inside) => inside ? navyD : (z > 41.6 ? navyL : navy));
    S.ypr(6, 8.2, [[-9, 39], [-10, 34], [-2, 29.5], [-1, 35]], navyL);
    S.ypr(6, 8.2, [[1, 35], [2, 29.5], [10, 34], [9, 39]], navy);
  });
  // 前立てのファスナー
  S.line_(() => S.ypr(6, 7.8, [[-2, 2], [2, 2], [2, 33], [-2, 33]], navy, (x, y, z) => Math.abs(x) < 1.1 ? ((Math.floor(z + (x > 0 ? 1 : 0)) & 1) ? zipA : zipB) : navy));
  S.line_(() => S.box(0, 8.4, 30, 1.4, 0.8, 2, steel));
  // 胸の赤いポケット
  S.line_(() => S.ypr(6.2, 8.4, [[3.5, 16], [5.5, 14], [12, 14], [13.5, 16], [13.5, 27], [3.5, 27]], red, (x, y, z) => {
    if (z > 24.6 && z < 25.8) return x > 4.6 && x < 12.6 ? zipB : red;
    if (z > 21.5 && z < 22.4 && (Math.floor(x) & 1)) return stitch;
    return z > 25.8 ? ramp("#f8645c") : red;
  }));
  // 揺れる引き手
  const sw = Math.sin(t * Math.PI / 12) * 0.55;
  const a = [5.6, 9.2, 25], b = [5.6 + Math.sin(sw) * 6.5, 9.6, 25 - Math.cos(sw) * 6.5];
  S.line_(() => { S.chain([a, b], 0.8, 0.8, steel, null, 0.6); S.ball(b, 1.9, steel); });
  S.star([b[0], b[1] + 1, b[2] + 1], [0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 0, 0][t % 12], hx("#ffffff"));
  // 温かさの湯気
  S.steam([-20, 2, 40], 11, t, 1);
  S.steam([18, -4, 44], 12, t, 4);
  S.tw(t, 16, [-9, 8, 24], hx("#ffe48a"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fleece_zip_pullover_iso;
},
function(){
const mazagran_iced_lemon_iso = (() => {
  // 珈琲とレモンが涼やかに香るマザグラン　12fps・48コマ（アイソメトリック立体）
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

OY = 59; OX = 40; K = 0.732;
const COF = ["#682806", "#98440a", "#c46810", "#e8981c"].map(h => ramp(h, 0.45));
const lemon = ramp("#ffdc28", 0.35), rind = ramp("#f0b808", 0.45), pith = flat("#fffce0"), pulp = flat("#fff070"), glassB = ramp("#a8d0e0", 0.35), coaster = ramp("#ac682c"), straw = ramp("#2ca484"), strawL = ramp("#c8fce4", 0.3);
const ice = flat("#f0b858"), iceL = flat("#fff4d0"), iceE = flat("#ffd890"), foam = ramp("#f4d8a0", 0.3);
const rim = hx("#e4f8ff"), edge = hx("#4c7c9c");
function build(t, S) {
  const w = t * Math.PI / 12;
  // コースター
  S.cyl(0, 0, -7, -4, 19, 19, coaster, (x, y, z, i, nz) => nz > 0.5 && Math.abs(len2(x, y) - 15.5) < 0.8 ? ramp("#7a421c") : coaster);
  // 厚いグラス底
  S.cyl(0, 0, -4, 1, 10.5, 11, glassB);
  // 琥珀色の冷珈琲と浮き沈みする氷
  const cubes = [[0.55, 33, 5, 0.25, 0], [1.25, 22, 5, -0.4, 2.1], [0.75, 11, 4.4, 0.6, 4.2]];
  S.line_(() => S.cyl(0, 0, 1, 42, 11, 14, COF[1], (x, y, z, i, nz) => {
    const an = Math.atan2(y, x), R = 11 + (z - 1) * 3 / 41;
    if (nz > 0.5) return len2(x, y) > R - 2 ? foam : COF[3];
    for (const [ca, cz, s, tilt, ph] of cubes) {
      const u = (an - ca) * R, v = z - cz - Math.sin(t * Math.PI / 24 + ph) * 2;
      const c = Math.cos(tilt + Math.sin(t * Math.PI / 24 + ph) * 0.15), n = Math.sin(tilt + Math.sin(t * Math.PI / 24 + ph) * 0.15);
      const p = Math.abs(u * c + v * n), q = Math.abs(v * c - u * n);
      if (p < s && q < s) return (p > s - 1.1 || q > s - 1.1) ? (v > 0 || u < -2 ? iceL : iceE) : ice;
    }
    if (z > 40) return foam;
    return z < 10 ? COF[0] : z < 22 ? COF[1] : z < 34 ? COF[2] : COF[3];
  }));
  // 氷の頭
  [[-4, 3, 4.5, 0.4, 1], [3, -5, 4, -0.5, 3.6]].forEach(([x, y, s, a, ph]) => {
    const z = 43 + Math.sin(t * Math.PI / 24 + ph) * 1.4;
    S.rot(Rz(a), [x, y, z]);
    S.line_(() => S.box(x, y, z, s, s, 2.8, iceE, (px, py, pz, q, nz) => nz > 0.5 ? iceL : iceE));
    S.end();
  });
  // グラスの口と反射
  S.tube(0, 0, 42, 50, 14, 14.8, 1.4, 42, glassB, (x, y, z, inside, nz) => z > 47.8 ? glassB : null);
  for (const z of [50]) S.ring(0, 0, z, 14.8, rim, 2);
  const a = 14.8 / 1.414, b = 14 / 1.414;
  S.line([a, -a, 50], [b, -b, 42], edge, 8);
  S.line([-a, a, 50], [-b, b, 42], edge, 8);
  S.line([-1.5, 14, 40], [-1.3, 11.6, 8], rim, 3);
  S.line([0, 14, 34], [0, 12.4, 18], WHITE, 3);
  S.line([13, 4, 36], [11.4, 3.6, 14], rim, 3);
  // ストロー
  S.line_(() => S.chain([[-2, -3, 42], [-9, -9, 62]], 1.6, 1.6, straw, (x, y, z) => ((Math.floor(z / 3) & 1) ? strawL : straw), 0.8));
  // ふちの輪切りレモン
  const L = [4, 15, 52];
  const disc = r => { const p = []; for (let i = 0; i < 20; i++) { const g = i * Math.PI / 10; p.push([L[0] + Math.cos(g) * r, L[2] + Math.sin(g) * r]); } return p; };
  S.line_(() => S.ypr(13.6, 16.4, disc(10), rind, (x, y, z) => {
    const u = x - L[0], v = z - L[2], r = len2(u, v), g = Math.atan2(v, u);
    if (y < 16.2) return rind;
    if (r > 8.4) return lemon;
    if (r > 7 || r < 1.4) return pith;
    const k = (((g * 4 / Math.PI + 8.3) % 1) + 1) % 1;
    if (k < 0.16) return pith;
    return (k > 0.5 && k < 0.7 && r > 3) ? pulp : lemon;
  }));
  // 水滴
  [[0.9, 0, 24], [1.65, 17, 26], [0.25, 31, 18]].forEach(([an, o, sp]) => {
    const k = (t + o) % 48, z = 36 - sp * (k / 48) * (k / 48), R = 11.4 + (z - 1) * 3 / 41;
    const p = S.scr(Math.cos(an) * R, Math.sin(an) * R, z);
    S.dot(p[0], p[1], WHITE); S.dot(p[0], p[1] + 1, hx("#c8ecfc")); S.dot(p[0] + 1, p[1] + 1, hx("#5c8cac")); S.dot(p[0], p[1] - 1, hx("#c8ecfc"));
  });
  S.tw(t, 6, [2, 14, 30], hx("#c4f0ff"));
  S.tw(t, 28, [13, 16, 58], hx("#fff070"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mazagran_iced_lemon_iso;
},
function(){
const ceramic_tulip_vase_iso = (() => {
  // 多数の口から花を挿すオランダ青白花瓶　12fps・48コマ（アイソメトリック立体）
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

OY = 64; OX = 40; K = 0.835;
const por = ramp("#e4ecfa", 0.4), del = ramp("#1c409c", 0.5), delL = ramp("#5484d8", 0.4);
const TUL = [ramp("#e4302c", 0.5), ramp("#ffc420", 0.45)], TULL = [ramp("#ff7460", 0.4), ramp("#ffe468", 0.35)];
const stem = ramp("#3c9c3c", 0.5), leaf = ramp("#54b444", 0.5);
const P = (h, v, d) => [h / 2 + d, -h / 2 + d, v + d];
const C = [0, 0, 15], R = 16;
function delft(x, y, z) {
  const a = Math.atan2(y, x), v = z - C[2];
  if (v > 10.5 && v < 12) return del;
  if (v < -10 && v > -11.6) return del;
  if (v > 8 && v < 9) return delL;
  // 周囲に並ぶ花
  const u = (((a - 0.78) % 1.05) + 1.05) % 1.05 - 0.525, du = u * R * 0.9;
  const d = len2(du, v + 1), g = Math.atan2(v + 1, du);
  if (d < 1.8) return del;
  if (d > 2.8 && d < 4.6 + Math.cos(g * 6) * 1.5) return d > 4.2 ? del : delL;
  if (Math.abs(Math.abs(du) - 7) < 1.2 && Math.abs(v + 1 - Math.sin(a * 12) * 3) < 1.4) return del;
  return por;
}
function build(t, S) {
  // 高台
  S.line_(() => S.cyl(0, 0, -5, 1, 11, 7.5, por, (x, y, z) => z < -3.4 ? del : (z > -1.6 && z < -0.4 ? delL : por)));
  // 球形の胴
  S.line_(() => S.ell(C[0], C[1], C[2], R, R, 15, por, delft));
  // 口の根元・先端・花の位置（画面上の横・高さ・奥行き）
  const SPOUT = [[[-11, 22], [-19, 28], [-24, 42], 0], [[-7, 27], [-11, 37], [-13, 55], 1], [[0, 30], [0, 39], [0, 61], 0], [[7, 27], [11, 37], [13, 55], 1], [[11, 22], [19, 28], [24, 42], 0]];
  SPOUT.forEach(([a, b, c, k], i) => {
    const sway = Math.sin(t * Math.PI / 24 + i * 1.3) * 2.6, bob = Math.sin(t * Math.PI / 12 + i) * 0.8;
    const A = P(a[0], a[1], 5), B = P(b[0], b[1], 6), H = P(c[0] + sway, c[1] + bob, 6);
    const M = P((b[0] + c[0]) / 2 + sway * 0.3, (b[1] + c[1]) / 2, 6);
    // 注ぎ口
    S.line_(() => S.chain([A, B], 4.2, 2.8, por, null, 0.9));
    S.line_(() => S.ball(B, 3.2, del));
    // 茎と葉
    S.line_(() => S.chain([B, M, [H[0], H[1], H[2] - 4]], 1.2, 1.2, stem, null, 0.8));
    if (i !== 2) {
      const s = c[0] < 0 ? -1 : 1;
      S.line_(() => S.chain([M, P((b[0] + c[0]) / 2 + s * 6 + sway * 0.5, (b[1] + c[1]) / 2 + 3, 5), P((b[0] + c[0]) / 2 + s * 8 + sway * 0.8, (b[1] + c[1]) / 2 + 9, 4)], 2.2, 0.6, leaf, null, 0.8));
    }
    // チューリップの花
    S.line_(() => S.grp(() => {
      S.ell(H[0], H[1], H[2], 4.3, 4.3, 5, TUL[k]);
      const Q = (h, v) => P(c[0] + sway + h, c[1] + bob + v, 6);
      S.chain([Q(-3, 1), Q(-4 + sway * 0.2, 7)], 2.1, 0.6, TUL[k], null, 0.7);
      S.chain([Q(3, 1), Q(4 + sway * 0.2, 7)], 2.1, 0.6, TUL[k], null, 0.7);
      S.chain([Q(0, 1), Q(sway * 0.3, 8)], 2.4, 0.6, TULL[k], null, 0.7);
    }));
  });
  S.tw(t, 6, [6, 12, 24], hx("#ffffff"));
  S.tw(t, 26, P(-24, 50, 8), hx("#ffe468"));
  S.tw(t, 40, P(23, 52, 8), hx("#ff9074"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ceramic_tulip_vase_iso;
}
]);
