window.pixelBatch("8721-iso",[
function(){
const ani_picasso_bug_iso = (() => {
  // 虹色の幾何学模様を背負うピカソ甲虫　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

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

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2, [(d - a) / 2, (e - b) / 2, (f - c) / 2]];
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    let u0 = -1e9, u1 = 1e9, v0 = -1e9, v1 = 1e9;
    if (o.h) {
      u0 = v0 = 1e9; u1 = v1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2]));
        const x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
        u0 = Math.min(u0, x - 1); u1 = Math.max(u1, x + 1); v0 = Math.min(v0, y - 1); v1 = Math.max(v1, y + 1);
      }
    }
    o.bb = [u0, u1, v0, v1];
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
    if (pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0) < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r, h] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, h, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), h: [a, b, c], mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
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
    scr
  };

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(Math.max(bx - rx, p.bb[0]))), xb = Math.min(size - 3, Math.ceil(Math.min(bx + rx, p.bb[1])));
      const ya = Math.max(2, Math.floor(Math.max(by - ry, p.bb[2]))), yb = Math.min(size - 3, Math.ceil(Math.min(by + ry, p.bb[3])));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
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
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 46; OX = 41; K = 0.868;
const green = ramp("#18b47c"), greenL = ramp("#4ce0a0", 0.35), gold = ramp("#f4c030"), goldL = ramp("#ffe878", 0.3), red = ramp("#d8343c"), redL = ramp("#ff6c5c"), black = ramp("#242038", 0.45), leg = ramp("#2e4468", 0.5), eye = ramp("#3a2450"), teal = ramp("#38d0c8");
const spots = [[-7.5, 8, 3.6], [7.5, 8, 3.6], [-9.5, -2, 4], [9.5, -2, 4], [-6, -11.5, 3.5], [6, -11.5, 3.5], [0, 1.5, 2.6]];
function build(t, S) {
  const a = t / N * Math.PI * 2;
  // 脚（3対）
  let n = 0;
  for (const s of [-1, 1]) for (const l of [[10, 16.5, 20], [0, 0, 22], [-10, -15, 20]]) {
    const w = Math.sin(a * 2 + (n++) * 2.1) * 1.2;
    S.line_(() => S.chain([[s * 9, l[0] * 0.8, 7], [s * (l[2] - 4), l[1] * 0.85, 10], [s * l[2], l[1] + w, 1.5]], 2, 1.4, leg, null, 1));
  }
  // 宝石模様の丸い背中
  const sweep = -34 + ((t % 48) / 36) * 68;
  S.line_(() => S.ell(0, -2.5, 8, 14.5, 17.5, 13.5, green, (x, y, z) => {
    if (z < 7) return black;
    const shine = Math.abs(x + y - sweep) < 2.6;
    if (y > 12.2) return y > 13.4 ? (shine ? teal : green) : black;
    if (Math.abs(x) < 0.7 && Math.abs(y - 1.5) > 2.6) return black;
    for (const q of spots) {
      const d = Math.hypot(x - q[0], y - q[1]);
      if (d < q[2] * 0.36) return shine ? redL : black;
      if (d < q[2] * 0.66) return shine ? redL : red;
      if (d < q[2]) return shine ? goldL : gold;
      if (d < q[2] + 1.1) return black;
    }
    if (Math.abs(Math.abs(x) - 2.6 - (y + 20) * 0.04) < 0.55 && z > 14) return shine ? goldL : black;
    return shine ? greenL : green;
  }));
  // 頭・目・触角
  S.line_(() => S.ell(0, 17, 8.5, 8, 6, 6, green, (x, y, z) => (z > 12.5 && Math.abs(x) < 2.5 ? gold : z < 6 ? black : green)));
  for (const s of [-1, 1]) {
    S.line_(() => S.ball([s * 5.6, 20, 11], 3.3, eye));
    S.glint([s * 5.6 - 0.5, 22, 13], WHITE);
    const w = Math.sin(a * 2 + s) * 1.8;
    S.line_(() => S.chain([[s * 3, 21, 13], [s * 6, 23, 20], [s * 11 + w, 24, 22]], 1.1, 1.1, black, null, 0.9));
    S.line_(() => S.ball([s * 11 + w, 24, 22], 2, gold));
  }
  const c = [hx("#ff5a6a"), hx("#ffd84a"), hx("#4ae0a0"), hx("#58b8ff")];
  S.tw(t, 4, [-8, 4, 23], c[1]);
  S.tw(t, 16, [6, -9, 23], c[3]);
  S.tw(t, 28, [9, 6, 21], c[0]);
  S.tw(t, 40, [-7, -10, 22], c[2]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_picasso_bug_iso;
},
function(){
const food_mexican_elote_corn_iso = (() => {
  // チーズと赤い香辛料を塗った串刺し焼き玉蜀黍　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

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

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2, [(d - a) / 2, (e - b) / 2, (f - c) / 2]];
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    let u0 = -1e9, u1 = 1e9, v0 = -1e9, v1 = 1e9;
    if (o.h) {
      u0 = v0 = 1e9; u1 = v1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2]));
        const x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
        u0 = Math.min(u0, x - 1); u1 = Math.max(u1, x + 1); v0 = Math.min(v0, y - 1); v1 = Math.max(v1, y + 1);
      }
    }
    o.bb = [u0, u1, v0, v1];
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
    if (pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0) < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r, h] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, h, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), h: [a, b, c], mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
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
    scr
  };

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(Math.max(bx - rx, p.bb[0]))), xb = Math.min(size - 3, Math.ceil(Math.min(bx + rx, p.bb[1])));
      const ya = Math.max(2, Math.floor(Math.max(by - ry, p.bb[2]))), yb = Math.min(size - 3, Math.ceil(Math.min(by + ry, p.bb[3])));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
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
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 61; OX = 45; K = 0.868;
const yellow = ramp("#f6c32c"), yellowD = ramp("#d8901c"), char = ramp("#8a4a1c"), cream = ramp("#fff6dc", 0.3), chili = ramp("#d8302a"), stick = ramp("#c89458"), husk = ramp("#8cb842"), huskD = ramp("#5c8c30"), lime = ramp("#48a838"), pith = ramp("#eef8cc", 0.25), pulp = ramp("#b4dc4c", 0.3);
const tiltK = a => mul(Rz(Math.PI / 4), mul(Rx(a), Rz(-Math.PI / 4)));
function build(t, S) {
  const a = t / N * Math.PI * 2;
  S.rot(tiltK(0.72), [0, 0, 0], [-3, 3, 29]);
  S.cyl(0, 0, -34, -13, 2.2, 2.2, stick, (x, y, z) => (Math.floor(z + 40) % 7 === 0 ? yellowD : stick));
  S.line_(() => S.ell(0, 0, 6, 9.6, 9.6, 21, yellow, (x, y, z) => {
    const an = Math.atan2(y, x), col = an * 5.2, row = (z + 40) / 3.1 + (Math.floor(col) & 1) * 0.5;
    const wave = ((z + Math.sin(an * 5) * 3.2 + 40) % 9.5 + 9.5) % 9.5;
    if (wave < 1.7 && z > -11 && z < 23) return cream;
    const h = (Math.floor(an * 9 + 40) * 13 + Math.floor(z * 1.1 + 40) * 7) % 29;
    if (h === 0 || h === 11) return chili;
    if (h === 4 || h === 19) return cream;
    if ((col % 1 + 1) % 1 < 0.2 || (row % 1 + 1) % 1 < 0.22) return yellowD;
    if (Math.sin(an * 3 + z * 0.5) + Math.sin(z * 0.8 - an * 2) > 1.55) return char;
    return yellow;
  }));
  // 皮の葉
  const leaf = (dx, dy, ax, ay) => {
    S.rot(mul(tiltK(0.72), mul(Ry(ax), Rx(ay))), [0, 0, 0], [-3, 3, 29]);
    S.line_(() => S.grp(() => {
      S.chain([[dx * 0.4, dy * 0.4, -14], [dx, dy, -18], [dx * 2.1, dy * 2.1, -17]], 3.4, 0.6, husk, null, 0.8);
    }));
  };
  leaf(-7, 4, 0, 0);
  leaf(7, 3, 0, 0);
  leaf(1, 8, 0, 0);
  S.end();
  // ライム片
  const R = 10, circ = [[-R, 0]];
  for (let i = 0; i <= 12; i++) circ.push([-Math.cos(i * Math.PI / 12) * R, Math.sin(i * Math.PI / 12) * R]);
  const cx = 14, cz = 1;
  const pts = circ.slice(1).map(p => [p[0] + cx, p[1] + cz]);
  S.rot(Rz(-0.5), [cx, 12, cz]);
  S.line_(() => S.ypr(9, 15, pts, lime, (x, y, z) => {
    const d = Math.hypot(x - cx, z - cz), an = Math.atan2(z - cz, x - cx);
    if (y < 14.6) return lime;
    if (d > R - 1.5) return lime;
    if (d > R - 2.8 || d < 1.6) return pith;
    return Math.abs(Math.sin(an * 4)) < 0.24 ? pith : pulp;
  }));
  S.end();
  S.steam([-6, -6, 45], 11, t, 0);
  S.steam([14, -12, 42], 13, t, 2);
  S.steam([-12, 6, 34], 10, t, 1);
  S.tw(t, 14, [4, 2, 40]);
  S.tw(t, 36, [-2, 8, 30]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_mexican_elote_corn_iso;
},
function(){
const tool_hat_block_wooden_iso = (() => {
  // 優雅な丸頭を形作る帽子職人の木製ハット型　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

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

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2, [(d - a) / 2, (e - b) / 2, (f - c) / 2]];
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    let u0 = -1e9, u1 = 1e9, v0 = -1e9, v1 = 1e9;
    if (o.h) {
      u0 = v0 = 1e9; u1 = v1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2]));
        const x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
        u0 = Math.min(u0, x - 1); u1 = Math.max(u1, x + 1); v0 = Math.min(v0, y - 1); v1 = Math.max(v1, y + 1);
      }
    }
    o.bb = [u0, u1, v0, v1];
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
    if (pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0) < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r, h] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, h, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), h: [a, b, c], mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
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
    scr
  };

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(Math.max(bx - rx, p.bb[0]))), xb = Math.min(size - 3, Math.ceil(Math.min(bx + rx, p.bb[1])));
      const ya = Math.max(2, Math.floor(Math.max(by - ry, p.bb[2]))), yb = Math.min(size - 3, Math.ceil(Math.min(by + ry, p.bb[3])));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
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
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 57; OX = 40; K = 1;
const wood = ramp("#e6b470", 0.45), grain = ramp("#c4894a", 0.45), dark = ramp("#9a6434", 0.45), tape = ramp("#d82c34"), tapeD = ramp("#9c1830"), white = ramp("#fff2e0", 0.2), brass = ramp("#e8c04c"), shine = flat("#fff4d8");
function build(t, S) {
  const a = t / N * Math.PI * 2, rot = Math.sin(a) * 0.55;
  const ang = (x, y) => Math.atan2(y, x) - rot;
  S.cyl(0, 0, 0, 5, 15, 13.5, dark, (x, y, z, i, nz) => (nz > 0.5 ? (Math.abs(Math.hypot(x, y) - 10) < 0.6 ? wood : grain) : (Math.abs(z - 2.5) < 0.6 ? wood : dark)));
  S.line_(() => S.cyl(0, 0, 5, 12, 6.5, 5.5, wood, (x, y, z) => (Math.sin(ang(x, y) * 7) > 0.85 ? grain : wood)));
  const skin = (x, y, z) => {
    const an = ang(x, y), r = Math.hypot(x, y);
    const g = Math.sin(an * 5 + Math.sin(z * 0.23) * 2.2 + z * 0.06);
    if (g > 0.93) return grain;
    if (z > 33 && Math.abs(Math.hypot(x * Math.cos(rot) + y * Math.sin(rot) - 3, -x * Math.sin(rot) + y * Math.cos(rot)) - 8) < 0.55) return grain;
    const v = Math.atan2(y, x);
    if (v > 1.55 && v < 1.95 && z > 24 && z < 40 - (v - 1.55) * 8 && r > 8) return shine;
    return wood;
  };
  S.grp(() => {
    S.cyl(0, 0, 12, 28, 18, 19, wood, skin);
    S.ell(0, 0, 28, 19, 19, 16, wood, skin);
  });
  // 溝に巻いた赤い採寸帯
  S.line_(() => S.cyl(0, 0, 15, 20.5, 19.6, 19.8, tape, (x, y, z, i, nz) => {
    if (nz > 0.5) return tapeD;
    const u = ((ang(x, y) / (Math.PI / 16)) % 4 + 4) % 4;
    if (u < 0.32 && z > 17.6) return white;
    if (u > 1.9 && u < 2.2 && z > 18.8) return white;
    return z < 16 || z > 19.8 ? tapeD : tape;
  }));
  const p = [Math.cos(1.15 + rot) * 20.6, Math.sin(1.15 + rot) * 20.6], sw = Math.sin(a * 2) * 0.8;
  S.line_(() => S.chain([[p[0], p[1], 17], [p[0] * 1.04 + sw, p[1] * 1.04, 9]], 2, 1.8, tape, (u, j) => (j % 4 === 2 ? white : tape), 1));
  S.line_(() => S.ball([p[0], p[1], 17.5], 2.5, brass));
  S.line_(() => S.ball([p[0] * 1.04 + sw, p[1] * 1.04, 8], 1.7, brass));
  S.tw(t, 6, [-4, 13, 39]);
  S.tw(t, 30, [8, 8, 42]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_hat_block_wooden_iso;
},
function(){
const bld_japanese_tea_roasting_shop_iso = (() => {
  // 軒先で焙じ茶を煎る香り豊かな木造のお茶屋　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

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

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2, [(d - a) / 2, (e - b) / 2, (f - c) / 2]];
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    let u0 = -1e9, u1 = 1e9, v0 = -1e9, v1 = 1e9;
    if (o.h) {
      u0 = v0 = 1e9; u1 = v1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2]));
        const x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
        u0 = Math.min(u0, x - 1); u1 = Math.max(u1, x + 1); v0 = Math.min(v0, y - 1); v1 = Math.max(v1, y + 1);
      }
    }
    o.bb = [u0, u1, v0, v1];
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
    if (pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0) < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r, h] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, h, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), h: [a, b, c], mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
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
    scr
  };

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(Math.max(bx - rx, p.bb[0]))), xb = Math.min(size - 3, Math.ceil(Math.min(bx + rx, p.bb[1])));
      const ya = Math.max(2, Math.floor(Math.max(by - ry, p.bb[2]))), yb = Math.min(size - 3, Math.ceil(Math.min(by + ry, p.bb[3])));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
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
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 57; OX = 42; K = 0.868;
const plaster = ramp("#e8dcc0", 0.4), brown = ramp("#5a3424", 0.5), brownL = ramp("#8a5434"), lattice = ramp("#f0cc80", 0.35), tile = ramp("#4a5478", 0.5), tileD = ramp("#303654", 0.45), tileL = ramp("#7480a8"), noren = ramp("#2c8c58"), norenD = ramp("#1c6440"), white = ramp("#f4f8ee", 0.2), stone = ramp("#a8a4b0"), bamboo = ramp("#c89c54"), leaf = ramp("#8a8c34"), fire = flat("#ff8c2a"), iron = ramp("#3c3648");
function build(t, S) {
  const a = t / N * Math.PI * 2;
  S.box(1, 3, 1.5, 19, 18, 1.5, stone, (x, y, z, i, nz) => ((Math.floor((x + 40) / 6) + Math.floor((y + 40) / 6) * 2) % 3 === 0 ? ramp("#908c9c") : stone));
  S.box(-2, -3, 14, 15, 12, 11, plaster, (x, y, z, i, nz) => {
    if (y > 8.6) {
      if (z > 22.5 || Math.abs(x + 2) > 13.2) return brown;
      if (z < 21.5 && Math.abs(x + 2) < 10.5) return (Math.floor(x + 40) % 3 === 0 || Math.floor(z) % 8 === 0) ? brown : lattice;
      return brown;
    }
    if (z > 22.5 || z < 7 || y < -13.4 || y > 7) return brown;
    if (y > -9 && y < 3 && z > 11 && z < 20) return (Math.floor(y + 40) % 3 === 0 || Math.abs(z - 15.5) < 0.6) ? brown : lattice;
    return plaster;
  });
  // 瓦屋根（切妻）
  const roof = (x, y, z) => (((x % 3.4) + 3.4) % 3.4 < 1 ? tileD : ((z % 4.6) + 4.6) % 4.6 < 0.9 ? tileL : tile);
  S.line_(() => S.xpr(-19, 15, [[-18, 25], [13, 25], [-2.5, 40]], tile, (x, y, z) => (x > 13.4 || x < -17.4 ? (z < 27 || Math.abs(z - (40 - Math.abs(y + 2.5))) < 2.4 ? tile : plaster) : roof(x, y, z))));
  S.line_(() => S.chain([[-19.5, -2.5, 40], [15.5, -2.5, 40]], 2.2, 2.2, tileD));
  for (const x of [-19.5, 15.5]) S.line_(() => S.ball([x, -2.5, 41.5], 2.8, tile));
  // 看板
  S.line_(() => S.box(-2, 12.6, 27, 7, 1, 3.4, brownL, (x, y, z) => (y > 13.2 && Math.abs(z - 27) < 1.6 && Math.floor(x + 40) % 4 < 2 && Math.abs(x + 2) < 5 ? lattice : brownL)));
  // 緑の暖簾
  S.line_(() => S.chain([[-15, 10.6, 22.4], [9, 10.6, 22.4]], 0.9, 0.9, bamboo));
  for (let k = 0; k < 3; k++) {
    const x0 = -11 + k * 7.4;
    S.line_(() => S.grp(() => {
      for (let j = 0; j < 4; j++) {
        const w = Math.sin(a * 2 - k * 0.9 - j * 0.6) * j * 0.45;
        S.box(x0, 11 + w, 20.6 - j * 2.2, 3.4, 0.7, 1.2, noren, (x, y, z) => {
          if (k === 1) { const d = Math.hypot(x - x0, z - 17.2); if (d < 2.6 && d > 1) return white; }
          return Math.abs(x - x0) > 2.6 ? norenD : noren;
        });
      }
    }));
  }
  // 焙煎籠
  S.line_(() => S.box(13, 15, 6.5, 4.6, 4.6, 3.5, iron, (x, y) => (y > 19.2 && Math.abs(x - 13) < 2.4 ? fire : iron)));
  S.line_(() => S.tube(13, 15, 10, 15, 5, 7.2, 1.3, 13.5, bamboo, (x, y, z, ins, nz) => {
    if (ins && nz > 0.5) return ((Math.floor(x + 40) * 5 + Math.floor(y + 40) * 3) % 4 === 0) ? brownL : leaf;
    return ((Math.floor(Math.atan2(y - 15, x - 13) * 7 + 40) + Math.floor(z * 0.8)) & 1) ? bamboo : brownL;
  }));
  // 立ち昇る煙
  for (let j = 0; j < 4; j++) {
    const u = ((t + j * 12) % 48) / 48, s = S.scr(13, 15, 18);
    const x = Math.round(s[0] + Math.sin(u * 7 + j) * 2.6 + u * 4), y = Math.round(s[1] - u * 28);
    S.puff(x, y, u < 0.15 ? 1 : u < 0.7 ? 2 : 1);
    if (u > 0.3 && u < 0.6) S.puff(x + 2, y + 1, 1);
  }
  S.tw(t, 18, [-19, -2, 45]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bld_japanese_tea_roasting_shop_iso;
},
function(){
const eq_brass_compass_greaves_iso = (() => {
  // 膝に羅針盤が輝く冒険航海士の革すね当て　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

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

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2, [(d - a) / 2, (e - b) / 2, (f - c) / 2]];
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    let u0 = -1e9, u1 = 1e9, v0 = -1e9, v1 = 1e9;
    if (o.h) {
      u0 = v0 = 1e9; u1 = v1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const w = world(o.c[0] + (i & 1 ? o.h[0] : -o.h[0]), o.c[1] + (i & 2 ? o.h[1] : -o.h[1]), o.c[2] + (i & 4 ? o.h[2] : -o.h[2]));
        const x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
        u0 = Math.min(u0, x - 1); u1 = Math.max(u1, x + 1); v0 = Math.min(v0, y - 1); v1 = Math.max(v1, y + 1);
      }
    }
    o.bb = [u0, u1, v0, v1];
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
    if (pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0) < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r, h] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, h, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), h: [a, b, c], mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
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
    scr
  };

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(Math.max(bx - rx, p.bb[0]))), xb = Math.min(size - 3, Math.ceil(Math.min(bx + rx, p.bb[1])));
      const ya = Math.max(2, Math.floor(Math.max(by - ry, p.bb[2]))), yb = Math.min(size - 3, Math.ceil(Math.min(by + ry, p.bb[3])));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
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
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 59; OX = 42; K = 0.959;
const leather = ramp("#8a4a28", 0.55), leatherD = ramp("#5c2c1c", 0.5), brass = ramp("#e4ae3c"), brassL = ramp("#ffe08a", 0.3), face = ramp("#f8eed4", 0.25), ink = ramp("#4a3848"), stitch = ramp("#e8b878");
const circ = (cx, cz, r) => { const p = []; for (let i = 0; i < 24; i++) p.push([cx + Math.cos(i * Math.PI / 12) * r, cz + Math.sin(i * Math.PI / 12) * r]); return p; };
function greave(S, cx, cy, t) {
  const R = -Math.PI / 4 + 0.28;
  S.rot(Rz(R), [cx, cy, 0]);
  // local +y が手前
  const shin = (x, y, z) => {
    const u = x - cx;
    if (y > cy && Math.abs(u) < 1.8 && z > 6 && z < 27) return Math.abs(u) < 0.6 ? brassL : brass;
    if (z < 5.5 || z > 28.5 || Math.abs(z - 17) < 1.3) return (y > cy && Math.floor(u + 40) % 4 === 0 && Math.abs(z - 17) < 0.6) ? ink : brass;
    if (y > cy && Math.abs(Math.abs(u) - 4.4) < 0.5 && Math.floor(z) % 3 !== 0) return stitch;
    return Math.abs(u) > 6 ? leatherD : leather;
  };
  S.cyl(cx, cy, 3, 31, 6.6, 9, leather, shin);
  S.line_(() => S.cyl(cx, cy, 0, 3.6, 8.2, 7.4, brass));
  S.line_(() => S.cyl(cx, cy, 31, 34, 9.6, 9.6, brass, (x, y, z, i, nz) => (nz > 0.5 ? leatherD : brass)));
  // 膝の羅針盤
  const zc = 37;
  S.line_(() => S.ypr(cy + 5, cy + 8.6, circ(cx, zc, 10.4), brass, (x, y, z) => {
    const d = Math.hypot(x - cx, z - zc), an = Math.atan2(z - zc, x - cx);
    if (y < cy + 8.4) return brass;
    if (d > 8.8) return brass;
    if (d > 7.8) return leatherD;
    if (d > 5.8 && Math.abs(Math.sin(an * 2)) < 0.22) return ink;
    if (d > 6.6 && Math.abs(Math.sin(an * 4)) < 0.2) return ink;
    return face;
  }));
  const u = Math.min(1, t / 32), e = u * u * (3 - 2 * u);
  const wob = t > 32 ? Math.sin((t - 32) * 0.8) * 0.22 * (1 - (t - 32) / 16) : 0;
  const an = Math.PI / 2 - e * Math.PI * 2 + wob, c = Math.cos(an), s = Math.sin(an);
  for (const o of [-0.5, 0.5]) {
    S.line([cx - s * o, cy + 9, zc + c * o], [cx + c * 6.6, cy + 9, zc + s * 6.6], hx("#e0262e"), 6);
    S.line([cx - s * o, cy + 9, zc + c * o], [cx - c * 6, cy + 9, zc - s * 6], hx("#3a4a7a"), 6);
  }
  S.line_(() => S.ball([cx, cy + 9, zc], 1.3, brassL));
  S.glint([cx - 5, cy + 9, zc + 4], WHITE); S.glint([cx - 4, cy + 9, zc + 5], WHITE);
  S.glint([cx, cy + 9, zc + 9], hx("#d83038")); S.glint([cx, cy + 9, zc + 9.6], hx("#d83038"));
  S.end();
}
function build(t, S) {
  greave(S, -10, 10, t);
  greave(S, 10, -10, t);
  S.tw(t, 8, [-16, 14, 34]);
  S.tw(t, 34, [14, -14, 30]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return eq_brass_compass_greaves_iso;
},
function(){
const nat_sea_palm_kelp_iso = (() => {
  // 波しぶきに耐えて立つヤシ形の海藻ウミヤシ　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 59, k: 0.897, mx: 0, my: -4 };
  const sea = ramp("#2f86b8", 0.55), foam = ramp("#cdeef2", 0.3), rock = ramp("#56586a"), wet = ramp("#3f4154"), moss = ramp("#4f6b3c");
  const stem = ramp("#8a7a2c"), leafA = ramp("#7f8f2e"), leafB = ramp("#a09a34"), leafC = ramp("#5f7028");
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2;
    G.prism(-4, 0, [[-11, -17], [11, -17], [18, -8], [18, 11], [9, 18], [-10, 18], [-17, 9], [-17, -10]], sea, (x, y, z, ux, uy, uz) => {
      const d = Math.hypot(x, y * 1.1) + Math.sin(Math.atan2(y, x) * 7 + a) * 1.2;
      if (uz > 0.9) {
        const r = (d - t / 4 + 48) % 6;
        if (d > 11.5 && d < 14) return foam;
        return d > 14 && r < 1.1 ? foam : sea;
      }
      return z > -1.4 ? foam : sea;
    });
    G.ball(0, 0, 0, 12, rock, (x, y, z) => ((x * 7 + y * 13 + z * 5 + 400) % 23 < 3 ? moss : rock), 11, 8);
    G.ball(7, 3, 1, 6, wet, null, 6, 5);
    G.ball(-6, 6, 0, 6, rock, null, 5, 4.5);
    G.ball(-7, -5, 1, 6, wet, null, 6, 6);
    function palm(bx, by, h, sway, reach, count, rad, phase) {
      const at = f => [bx + sway * f * f, by - sway * f * f, 6 + h * f];
      G.group(() => G.chain([at(0), at(0.35), at(0.7), at(1)], rad, rad * 0.8, stem, (x, y, z) => (Math.floor(z / 3.5) % 2 ? stem : leafC)));
      const top = at(1);
      for (let k = 0; k < count; k++) {
        const g = k / count * Math.PI * 2 + phase, len = reach * (k % 2 ? 1 : 0.82), lift = k % 3 === 0 ? 11 : 8;
        const flutter = Math.sin(a * 2 + k * 1.7) * 1.3, pts = [];
        for (let i = 0; i <= 5; i++) {
          const u = i / 5;
          pts.push([top[0] + Math.cos(g) * len * u + sway * 0.7 * u * u, top[1] + Math.sin(g) * len * u - sway * 0.7 * u * u, top[2] + lift * u * 1.6 - (lift + 11) * u * u + flutter * u * u]);
        }
        G.chain(pts, 1.5, 0.75, [leafA, leafB, leafC][k % 3]);
      }
      G.ball(top[0], top[1], top[2], rad + 0.6, stem);
    }
    const s = Math.sin(a) * 4;
    palm(-1, -1, 34, s, 17, 13, 3.3, 0.2);
    palm(12, -4, 15, Math.sin(a - 0.9) * 2.6, 9, 9, 2.1, 0.5);
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 8) % 24;
      if (k > 11) continue;
      const g = i * 1.9 + 0.4, x = Math.cos(g) * (12 + k * 0.45), y = Math.sin(g) * (12 + k * 0.45);
      G.at([x, y, 2 + k * 1.3 - k * k * 0.11], foam[3]);
      G.at([x, y, 1 + k * 1.3 - k * k * 0.11], foam[2]);
    }
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_sea_palm_kelp_iso;
},
function(){
const mon_teru_teru_cloud_imp_iso = (() => {
  // 雨粒の尾を引いて宙を泳ぐ白い照る照る精　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 39, oy: 59, mx: -1, my: 3, k: 0.959 };
  const cloth = ramp("#eef0fa", 0.34), cloud = ramp("#5aa8e8"), cord = ramp("#e0455a"), drop = ramp("#46b4f0"), sun = ramp("#ffc534", 0.3);
  const ink = hex("#2c1d38"), pink = hex("#ff9db4"), mouth = hex("#b8344f");
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, b = Math.round(Math.sin(a * 2) * 2.5), flap = Math.sin(a * 2 - 1.2);
    G.rod([0, 0, 3 + b], [0, 0, 26 + b], 13.5, 4.5, cloth, (x, y, z) => {
      const g = Math.atan2(y, x), hem = 7 + b + Math.sin(g * 6 + flap) * 2.6;
      if (z < hem) return null;
      return Math.sin(g * 9 + z * 0.08) > 0.8 ? ramp2 : cloth;
    });
    for (let i = 0; i < 9; i++) {
      const g = i / 9 * Math.PI * 2 + 0.25;
      G.group(() => G.ball(Math.cos(g) * 8.5, Math.sin(g) * 8.5, 23 + b + Math.sin(a * 2 + i) * 0.6, 4.6, cloud, null, 4.6, 4));
    }
    G.ball(0, 0, 38 + b, 11.4, cloth, null, 11.4, 13.4);
    G.chain([[0, 0, 50 + b], [-2, 2, 54 + b], [-4, 4, 51 + b], [-1, 1, 50 + b]], 1.1, 1.1, cord);
    const c = [8, 8, 37 + b], blink = t >= 30 && t < 33;
    G.stamp(c, blink ? ["...", "KKK", "..."] : ["WK", "KK", "KK"], { K: ink, W: WHITE }, -7, -1);
    G.stamp(c, blink ? ["...", "KKK", "..."] : ["WK", "KK", "KK"], { K: ink, W: WHITE }, 4, -1);
    G.stamp(c, [".PP.", "PPPP"], { P: pink }, -10, 3);
    G.stamp(c, [".PP.", "PPPP"], { P: pink }, 8, 3);
    G.stamp(c, ["KKKKK", "KMMMK", ".KKK."], { K: ink, M: mouth }, -1, 4);
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48 / 48, z = 5 - k * 14 + b;
      const x = -3 + i * 3.5 - k * 3, y = 3 - i * 2.5 + k * 3, r = 2.3 - k * 0.9;
      G.group(() => { G.ball(x, y, z, r, drop); G.rod([x, y, z], [x, y, z + 5], r * 0.85, 0.3, drop); });
    }
    const q = (t + 40) % 24;
    if (q < 18) {
      const e = Math.min(1, q / 7), sx = 55 + e * 12, sy = 26 - e * 11 + Math.max(0, q - 7) * 0.4 + b;
      const r = q < 13 ? 3 : q < 16 ? 2 : 1;
      G.bubble(sx, sy, r, hex("#e07b1c"), sun[2]);
      for (let i = 0; i < 8; i++) {
        const g = i * Math.PI / 4 + q * 0.12;
        G.dot(Math.round(sx + Math.cos(g) * (r + 2)), Math.round(sy + Math.sin(g) * (r + 2)), i % 2 ? sun[3] : sun[1]);
      }
    }
    G.twinkle(t, 6, 14, 24 + b, hex("#8fd6ff"), 24);
  }
  const ramp2 = ramp("#d3d8ee", 0.34);

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_teru_teru_cloud_imp_iso;
},
function(){
const char_copper_kettle_smith_iso = (() => {
  // 丸槌で赤銅の板を打ち出す鎚起銅器の職人　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 38, oy: 53, k: 0.933, mx: 1, my: 6 };
  const skin = ramp("#eeb288", 0.4), navy = ramp("#2e4a86"), shirt = ramp("#dfe3ee", 0.36), apron = ramp("#243566"), hair = ramp("#4a3038"), band = ramp("#f6f4ea", 0.3);
  const copper = ramp("#d8763a", 0.58), copperD = ramp("#b8582c", 0.6), wood = ramp("#9a6234"), woodT = ramp("#cf9a5a", 0.4), iron = ramp("#5c6078"), matc = ramp("#b99a62", 0.45);
  const ink = hex("#2c1d38"), blush = hex("#e8846e");
  function fixed(G) {
    G.prism(-3, 0, [[-19, -6], [-6, -19], [19, -19], [19, -1], [2, 16], [-19, 16]], matc, (x, y, z, ux, uy, uz) => (uz > 0.9 && (Math.floor(x + 40) % 4 === 0) ? wood : matc));
    G.rod([9, -8, 0], [9, -8, 9], 8.5, 7.8, wood, (x, y, z, ux, uy, uz) => {
      if (uz > 0.9) return Math.floor(Math.hypot(x - 9, y + 8)) % 3 === 0 ? wood : woodT;
      return Math.floor((Math.atan2(y + 8, x - 9) + 4) * 5) % 3 === 0 ? copperD : wood;
    });
    G.rod([9, -8, 9], [9, -8, 16], 3.2, 3, iron);
    G.ball(-9, 9, 4, 7, navy, null, 7, 4.5);
    G.ball(-3, 11, 3, 5.5, navy, null, 4.5, 3.8);
    G.ball(-5, 3, 3, 4.5, navy, null, 6, 3.6);
    G.ball(0, 12, 2, 3, ramp("#3a2a30"), null, 3, 2.4);
    G.rod([-9, 8, 5], [-7, 6, 22], 7.6, 6.2, shirt, (x, y, z) => (x - y > -18 && z < 18.5 ? apron : (x - y > -13 && Math.abs(x + y + 2) < 2.4 ? apron : shirt)));
    G.rod([-9, 8, 9], [-9, 8, 11], 7.9, 7.8, ramp("#c9a152"));
    G.ball(-7, 6, 24, 6.4, shirt, null, 6.4, 5);
    G.ball(-6, 5, 33, 7.2, skin, null, 7.2, 8.4);
    G.ball(-8, 7, 35.5, 7.4, hair, (x, y, z) => ((x + 6) - (y - 5) < 2 || z > 38 ? hair : null), 7.4, 8);
    G.rod([-6.4, 5.4, 36.4], [-6.6, 5.6, 39.6], 7.9, 7.7, band);
    G.chain([[-11, 10, 38], [-15, 13, 35], [-15, 14, 31]], 1.4, 0.9, band);
    const face = [-1, 8, 33];
    G.stamp(face, ["KK", "KK"], { K: ink }, -2, -1, true);
    G.stamp(face, ["KK", "KK"], { K: ink }, 4, -2, true);
    G.stamp(face, ["HHH"], { H: hex("#5a3430") }, -2, -4, true);
    G.stamp(face, ["HHH"], { H: hex("#5a3430") }, 4, -5, true);
    G.stamp(face, ["..MM", "MM.."], { M: hex("#8e3b3c") }, 1, 3, true);
    G.stamp(face, ["BB"], { B: blush }, 6, 1, true);
  }
  function moving(G, t) {
    const k = t % 12, lift = k < 7 ? Math.sin(k / 7 * Math.PI / 2) : k < 9 ? 1 - (k - 6) / 3 : 0;
    G.with({ gl: true }, () => {
      G.ball(9, -8, 17, 11, copper, (x, y, z) => {
        if (z < 17) return null;
        const u = Math.atan2(y + 8, x - 9) * 6, v = (z - 17) / 3.4;
        const du = u + (Math.floor(v) % 2) * 0.5;
        return (du - Math.floor(du) - 0.5) ** 2 + (v - Math.floor(v) - 0.5) ** 2 < 0.07 ? copperD : copper;
      }, 11, 11.5);
    });
    G.tube(9, -8, 15, 18, 12, 11.6, 2, 16, copperD);
    G.chain([[-9, 2, 25], [-4, -4, 22], [2, -7, 20]], 3, 2.2, shirt);
    G.ball(2.5, -7.5, 20, 2.8, skin);
    const sh = [-4, 9, 25], hand = [2.5 - lift * 3, 3 - lift * 1, 29 + lift * 8], head = [8 - lift * 7, -4 - lift * 1, 31 + lift * 15];
    G.chain([sh, [-1, 9, 21 + lift * 4], hand], 3.1, 2.3, shirt);
    G.rod(hand, head, 1.3, 1.3, woodT);
    G.ball(hand[0], hand[1], hand[2], 2.8, skin);
    G.rod([head[0] - 2, head[1] + 2, head[2] + 2.5], [head[0] + 2, head[1] - 2, head[2] - 2.5], 3, 3, iron);
    if (k >= 8) {
      const s = G.proj(8, -4, 29.5);
      G.spark(s[0] + 1, s[1], [4, 3, 2, 1][k - 8], hex("#ffd23c"));
      for (let i = 0; i < 6; i++) {
        const g = i * 1.05 + 3.4, d = 5 + (k - 8) * 2.4;
        G.dot(Math.round(s[0] + Math.cos(g) * d), Math.round(s[1] + Math.sin(g) * d * 0.8), i % 2 ? hex("#fff2a8") : hex("#ffa126"));
      }
    }
    return { sweep: (t % 24) * 9 };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_copper_kettle_smith_iso;
},
function(){
const daily_metal_egg_topper_iso = (() => {
  // ゆで卵の殻を丸く切り抜く銀の卵カッター　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 62, k: 0.959, mx: 0, my: 3 };
  const china = ramp("#dfe8f6", 0.4), blue = ramp("#4a7ac8"), silver = ramp("#aab6cc", 0.55), steel = ramp("#7e8aa8", 0.55), egg = ramp("#eeb984", 0.42), yolk = ramp("#ffc633", 0.35), inner = ramp("#fff6dc", 0.3);
  const gleam = flat("#f4fbff");
  function fixed(G) {
    G.tube(0, 0, 0, 4, 15, 18, 2.4, 2.4, china, (x, y, z, ux, uy, uz) => {
      const r = Math.hypot(x, y);
      if (uz > 0.9 && r > 16) return blue;
      if (uz > 0.9 && r > 12 && r < 13.4) return blue;
      return china;
    });
    G.rod([0, 0, 2], [0, 0, 5], 8.6, 6.5, china);
    G.rod([0, 0, 5], [0, 0, 11], 4, 3.6, china);
    G.tube(0, 0, 10, 21, 6, 10.6, 1.8, 14, china, (x, y, z) => (z > 17 && z < 19 ? blue : china));
  }
  function moving(G, t) {
    G.with({ gl: true }, () => {
      G.ball(0, 0, 23.5, 8.4, egg, (x, y, z) => ((x * 5 + y * 11 + z * 7 + 900) % 41 < 2 ? yolk : egg), 8.4, 11.5);
      G.rod([0, 0, 31.5], [0, 0, 37], 6.6, 4.4, silver);
      G.tube(0, 0, 30, 32, 7.4, 7.4, 1, null, steel);
      G.ball(0, 0, 37, 4.4, silver, null, 4.4, 3);
      G.rod([0, 0, 38], [0, 0, 56], 1.7, 1.7, steel);
      G.ball(0, 0, 56.5, 2.6, silver);
    });
    let h;
    if (t < 18) h = (1 - Math.cos(t / 18 * Math.PI)) / 2;
    else if (t < 26) h = 1;
    else if (t < 30) h = 1 - ((t - 25) / 4) ** 2;
    else if (t < 34) h = [0.14, 0.18, 0.1, 0.02][t - 30];
    else h = 0;
    G.with({ gl: true, line: true }, () => G.ball(0, 0, 42.5 + h * 8.5, 5, silver, null, 5, 5.6));
    if (t >= 29 && t < 46) {
      const s = G.proj(6, 6, 27);
      const zig = [[-9, 1], [-7, 3], [-5, 1], [-3, 3], [-1, 2], [1, 4], [3, 2], [5, 3], [7, 1]];
      for (const p of zig) { G.dot(s[0] + p[0], s[1] + p[1], hex("#8a4a3a")); G.dot(s[0] + p[0], s[1] + p[1] + 1, inner[3]); }
    }
    if (t >= 29 && t < 36) {
      const d = (t - 28) * 1.6;
      for (const side of [-1, 1]) {
        G.dot(Math.round(40 + side * (14 + d)), Math.round(33 - d * 0.4), hex("#ffcf3a"));
        G.dot(Math.round(40 + side * (15 + d)), Math.round(33 - d * 0.4), hex("#ffcf3a"));
        G.dot(Math.round(40 + side * (13 + d)), Math.round(38 + d * 0.3), hex("#ffcf3a"));
      }
    }
    G.twinkle(t, 4, 33, 30, hex("#9fd4ff"));
    G.twinkle(t, 18, 44, 6, hex("#9fd4ff"));
    G.twinkle(t, 34, 48, 34, hex("#ffe27a"));
    return { sweep: (t % 24) * 8 };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_metal_egg_topper_iso;
},
function(){
const fx_retro_pixel_explosion_iso = (() => {
  // 橙と黄の四角粒が弾け飛ぶ古典ドット爆風　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 41, mx: -2, my: -1 };
  const white = ramp("#fffbe8", 0.12), yellow = ramp("#ffd92e", 0.4), orange = ramp("#ff8a1e", 0.45), red = ramp("#df3428", 0.55), dark = ramp("#96242e"), smoke = ramp("#8d8a9c", 0.45);
  const bits = [];
  for (let i = 0; i < 46; i++) {
    const g = i * 2.39996, h = 1 - (i + 0.5) / 23, q = Math.sqrt(Math.max(0, 1 - h * h));
    bits.push([Math.cos(g) * q, Math.sin(g) * q, h, 0.72 + ((i * 37) % 29) / 100, (i * 13) % 4]);
  }
  function cube(G, x, y, z, r, mat) {
    r = Math.round(r * 2) / 2;
    if (r >= 0.8) G.box(x - r, y - r, z - r, x + r, y + r, z + r, mat);
  }
  function moving(G, t) {
    const k = (t + 7) % 24, grow = 1 - Math.pow(1 - Math.min(1, (k + 1) / 17), 2.4);
    G.with({ edge: true }, () => {
      const core = k < 3 ? [9, 11, 12][k] : Math.max(0, 11.5 - (k - 3) * 0.75);
      if (core > 1) {
        const tint = k < 4 ? white : k < 8 ? yellow : k < 13 ? orange : red;
        cube(G, 0, 0, 0, core * 0.62, tint);
        const lobe = k < 6 ? yellow : k < 11 ? orange : dark;
        for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) cube(G, d[0] * core * 0.8, d[1] * core * 0.8, d[2] * core * 0.8, core * 0.4, lobe);
      }
      for (let i = 0; i < bits.length; i++) {
        const b = bits[i], d = 4 + grow * 17 * b[3], age = k + b[4] * 1.6;
        const size = (i % 3 === 0 ? 3.4 : i % 3 === 1 ? 2.5 : 1.7) - Math.max(0, k - 11) * 0.19;
        const mat = age < 4 ? white : age < 9 ? yellow : age < 15 ? orange : age < 20 ? red : dark;
        const fall = Math.max(0, k - 12);
        cube(G, b[0] * d, b[1] * d, b[2] * d * 1.15 - fall * fall * 0.045, size, mat);
      }
      if (k >= 8) {
        for (let i = 0; i < 6; i++) {
          const g = i * 1.047 + 0.3, d = 5 + (k - 8) * 0.55;
          cube(G, Math.cos(g) * d, Math.sin(g) * d, (i % 3) * 4 - 2 + (k - 8) * 0.9, 3.4 - (k - 8) * 0.14, smoke);
        }
      }
    });
    if (k < 5) {
      for (let i = 0; i < 8; i++) {
        const g = i * Math.PI / 4 + 0.39;
        for (let d = 19 + k * 3; d < 24 + k * 3; d++) G.dot(Math.round(40 + Math.cos(g) * d), Math.round(40 + Math.sin(g) * d * 0.9), k < 3 ? white[2] : yellow[2]);
      }
    }
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_retro_pixel_explosion_iso;
}
]);
