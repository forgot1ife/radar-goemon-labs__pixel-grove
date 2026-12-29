window.pixelBatch("7721-iso",[
function(){
const animal_potoo_branch_bird_iso = (() => {
  // 枯れ木になりすまし大きな目を瞬くタチヨタカ　12fps・48コマ（アイソメトリック立体）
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
  function center(pts) {
  let x = 0, y = 0, z = 0;
  for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; }
  return [x / pts.length, y / pts.length, z / pts.length];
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
    if (o.e && !curM) { // 回していない楕円体は式で出せる
      const rx = o.e[0], ry = o.e[1], rz = o.e[2], c = o.c, q = rx * rx + ry * ry;
      const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), w = K * Math.sqrt(q), h = K * Math.sqrt(q / 4 + rz * rz);
      o.bb = [sx - w, sy - h, sx + w, sy + h];
      o.far = c[0] + c[1] + c[2] + Math.sqrt(q + rz * rz);
    } else {
      let pts = o.v;
      if (!pts) {
        const ex = o.e ? o.e[0] : Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
        const ey = o.e ? o.e[1] : ex, ez = o.e ? o.e[2] : (o.q[3] - o.q[2]) / 2;
        pts = [];
        for (let i = 0; i < 8; i++) pts.push([o.c[0] + (i & 1 ? ex : -ex), o.c[1] + (i & 2 ? ey : -ey), o.c[2] + (i & 4 ? ez : -ez)]);
      }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, far = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        let x = q[0], y = q[1], v = q[2];
        if (curM) {
          const m = curM, t = curT;
          x = m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0]; y = m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1]; v = m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2];
        }
        const sx = OX + K * (x - y), sy = OY + K * ((x + y) * 0.5 - v);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
        if (x + y + v > far) far = x + y + v;
      }
      o.bb = [x0, y0, x1, y1];
      o.far = far;
    }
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: center(v), v, mat, pat });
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], v, mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }); },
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
    // 手前の部品から描くと、隠れる部分の計算を省ける
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(p.bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(p.bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(p.bb[3] - 0.5));
      const M = p.M, far = p.far; // これより手前が描かれた点は計算を省く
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

const TAU = Math.PI * 2;
OY = 67; K = 1;
const bark = ramp("#8a7460", 0.55), bark2 = ramp("#5e4a40", 0.5), ringw = ramp("#c8a478", 0.4), feat = ramp("#9a8676", 0.5), feat2 = ramp("#6a5850", 0.5), feat3 = ramp("#c4b29a", 0.4);
const moss = ramp("#7ca83c", 0.5), beak = ramp("#57444a", 0.4), socket = ramp("#e4d2b4", 0.35);
const Y = hx("#ffc414"), Y2 = hx("#ffe85a"), P = hx("#140c18"), Wt = hx("#ffffff"), L = hx("#3a2a2c"), Or = hx("#c87a10");
function build(t, S) {
  const stripe = (x, y, z, c) => {
    const a = Math.atan2(y, x), v = Math.sin(a * 9 + Math.sin(z * 0.55) * 1.6) + Math.sin(z * 1.1 + a * 3) * 0.45;
    return v > 0.75 ? feat2 : v < -0.95 ? feat3 : c;
  };
  // 折れた枯れ枝
  S.line_(() => S.cyl(0, 0, 0, 15, 9.5, 7.6, bark, (x, y, z, i, nz) => {
    if (nz > 0.5) return Math.hypot(x, y) % 2.2 < 0.9 ? bark : ringw;
    return Math.sin(Math.atan2(y, x) * 8 + Math.sin(z * 0.5)) > 0.5 ? bark2 : bark;
  }));
  S.line_(() => S.chain([[5, -5, 8], [13, -11, 12], [17, -15, 19]], 3, 1.6, bark, null, 0.9));
  S.line_(() => S.chain([[12, -10, 12], [18, -12, 13]], 1.4, 1, bark2, null, 0.8));
  S.line_(() => S.ball([-6, 6, 9], 2.2, moss));
  S.line_(() => S.ball([-4, 8, 6], 1.7, moss));
  // 体（ゆっくりした呼吸）
  const br = Math.round(Math.sin(t * TAU / 48) * 1.2);
  S.line_(() => S.cyl(-2, -2, 10, 20, 2.6, 6, feat2, (x, y, z) => stripe(x, y, z, feat2)));
  S.line_(() => S.ell(0, 0, 27 + br * 0.5, 8.6, 8.6, 14, feat, (x, y, z) => stripe(x, y, z, feat)));
  for (const s of [-1, 1]) S.line_(() => S.ell(s * 6.4 - 1, -s * 6.4 - 1, 24 + br * 0.5, 4.2, 4.2, 12, feat2, (x, y, z) => ((z + (x - y) * s * 0.4 + 40) % 4) < 1.3 ? feat3 : feat2));
  for (const s of [-1, 1]) S.line_(() => S.chain([[5 + s * 2.6, 5 - s * 2.6, 17], [6.8 + s * 2.6, 6.8 - s * 2.6, 14.4]], 1.3, 1, ringw));
  // 頭
  S.line_(() => S.ell(0, 0, 45 + br, 11, 11, 10, feat, (x, y, z) => stripe(x, y, z, feat)));
  for (const s of [-1, 1]) S.line_(() => S.chain([[s * 6, -s * 6, 51 + br], [s * 9, -s * 9, 58 + br + (t > 8 && t < 14 && s > 0 ? -1.5 : 0)]], 2.6, 0.6, feat2, null, 0.7));
  // 大きな黄金の目とゆっくりしたまばたき
  const q = t % 48;
  const lid = q < 30 ? 0 : q < 33 ? 1 : q < 39 ? 2 : q < 42 ? 1 : 0;
  const c = Math.SQRT1_2 * 11;
  const open = ["...LLLLL...", "..LYYYYYL..", ".LYYPPPYYL.", "LYYPPPPPYYL", "LYPPWWPPPYL", "LYPPWPPPPYL", "LOPPPPPPPOL", "LOYPPPPPYOL", ".LOYPPPYOL.", "..LOOOOOL..", "...LLLLL..."];
  const half = ["...LLLLL...", "..LFFFFFL..", ".LFFFFFFFL.", "LFFFFFFFFFL", "LLLLLLLLLLL", "LYPPPPPPPYL", "LOPPPPPPPOL", "LOYPPPPPYOL", ".LOYPPPYOL.", "..LOOOOOL..", "...LLLLL..."];
  const shut = ["...........", "...FFFFF...", "..FFFFFFF..", ".FFFFFFFFF.", "FFFFFFFFFFF", "LFFFFFFFFFL", "FLFFFFFFFLF", "FFLLLLLLLFF", ".FFFFFFFFF.", "..FFFFFFF..", "..........."];
  const pal = { L, Y, P, W: Wt, O: Or, F: hx("#b09a84") };
  const rows = lid === 0 ? open : lid === 1 ? half : shut;
    S.stamp([c, c, 46 + br], rows, pal, 14, -7, 0);
  S.stamp([c, c, 46 + br], rows, pal, 14, 7, 0);
  S.stamp([c, c, 46 + br], ["BBBBB", "bBBBL", ".bBL.", "..b.."], { B: hx("#8a7078"), b: hx("#3a2830"), L: hx("#5a444c") }, 14, 0, 7);
  S.stamp([c, c, 46 + br], ["F..........F", ".FF......FF."], { F: hx("#e4d2b4") }, 14, 0, 11);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return animal_potoo_branch_bird_iso;
},
function(){
const food_mizu_manju_leaf_iso = (() => {
  // 透き通る葛に漉し餡が涼しげな夏の葛まんじゅう　12fps・48コマ（アイソメトリック立体）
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
  function center(pts) {
  let x = 0, y = 0, z = 0;
  for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; }
  return [x / pts.length, y / pts.length, z / pts.length];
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
    if (o.e && !curM) { // 回していない楕円体は式で出せる
      const rx = o.e[0], ry = o.e[1], rz = o.e[2], c = o.c, q = rx * rx + ry * ry;
      const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), w = K * Math.sqrt(q), h = K * Math.sqrt(q / 4 + rz * rz);
      o.bb = [sx - w, sy - h, sx + w, sy + h];
      o.far = c[0] + c[1] + c[2] + Math.sqrt(q + rz * rz);
    } else {
      let pts = o.v;
      if (!pts) {
        const ex = o.e ? o.e[0] : Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
        const ey = o.e ? o.e[1] : ex, ez = o.e ? o.e[2] : (o.q[3] - o.q[2]) / 2;
        pts = [];
        for (let i = 0; i < 8; i++) pts.push([o.c[0] + (i & 1 ? ex : -ex), o.c[1] + (i & 2 ? ey : -ey), o.c[2] + (i & 4 ? ez : -ez)]);
      }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, far = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        let x = q[0], y = q[1], v = q[2];
        if (curM) {
          const m = curM, t = curT;
          x = m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0]; y = m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1]; v = m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2];
        }
        const sx = OX + K * (x - y), sy = OY + K * ((x + y) * 0.5 - v);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
        if (x + y + v > far) far = x + y + v;
      }
      o.bb = [x0, y0, x1, y1];
      o.far = far;
    }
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: center(v), v, mat, pat });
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], v, mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }); },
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
    // 手前の部品から描くと、隠れる部分の計算を省ける
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(p.bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(p.bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(p.bb[3] - 0.5));
      const M = p.M, far = p.far; // これより手前が描かれた点は計算を省く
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

const TAU = Math.PI * 2;
OY = 46; K = 0.857;
const leafA = ramp("#2f9a44", 0.55), leafB = ramp("#4cb852", 0.45), vein = ramp("#a4dc6c", 0.35);
const kz = ramp("#d6eef4", 0.25), kz2 = ramp("#f0fbff", 0.1), kzd = ramp("#a8d0e0", 0.3), an1 = ramp("#6a2a68", 0.5), an2 = ramp("#8e4488", 0.4), an3 = ramp("#b470a8", 0.35), edge = ramp("#c0a0cc", 0.3), shineC = flat("#ffffff");
function build(t, S) {
  const w = Math.sin(t * TAU / 24);
  // 笹の葉（対角に長く）
  const L = (u, v) => [(u + v) * Math.SQRT1_2, (-u + v) * Math.SQRT1_2];
  const leafPts = [[-33, 0], [-25, 9], [-13, 17], [2, 20], [16, 15], [26, 7], [33, 0], [26, -8], [14, -16], [0, -19], [-14, -16], [-26, -8]];
  const pts = leafPts.map(p => L(p[0] * 0.73, p[1] * 0.93));
  pts.reverse();
  const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  if (area < 0) pts.reverse();
  S.line_(() => S.vpr(0, 2.2, pts, leafA, (x, y) => {
    const u = (x - y) * Math.SQRT1_2, v = (x + y) * Math.SQRT1_2;
    if (Math.abs(v) < 0.8) return vein;
    if (((Math.abs(v) - u * 0.28 + 60) % 6.4) < 0.9) return leafB;
    return v > 0 ? leafA : leafB;
  }));
  S.line_(() => S.chain([[...L(-23, 0), 1.6], [...L(-29, -2), 3]], 1.2, 1, vein));
  // ぷるんとした葛玉（視線が中の餡を通る点は紫に透ける）
  const rx = 15 + w * 1.1, rz = 17 - w * 1.8, cz = 2 + rz * 0.62;
  const ax = w * 0.9, az = cz - 0.5, ar = 9.2;
  const pat = (x, y, z) => {
    const dx = x - ax, dy = y + ax, dz = z - az;
    const m = (dx + dy + dz) / 3;
    const px = dx - m, py = dy - m, pz = dz - m, d = Math.hypot(px, py, pz);
    if (d < ar) {
      const l = -px * 0.3 + py * 0.1 + pz * 0.8;
      if (Math.hypot(px + 1, py - 3, pz - 3) < 1.6) return an3;
      return d > ar - 1.4 ? edge : l > 3 ? an2 : an1;
    }
    const up = (z - cz) / rz;
    if (up > 0.72) return kz2;
    if (d > 14.2) return kzd;
    return kz;
  };
  S.line_(() => S.ell(0, 0, cz, rx, rx, rz * 0.78, kz, pat));
  // 表面のつや
  const g = S.scr(-rx * 0.25, rx * 0.5, cz + rz * 0.5);
  S.stamp([-rx * 0.25, rx * 0.5, cz + rz * 0.5], [".WWW", "WWW.", "WW..", "W..."], { W: hx("#ffffff") }, 20);
  S.stamp([rx * 0.7, rx * 0.2, cz - 2], ["W", "W", ".", "W"], { W: hx("#ffffff") }, 20);
  // 葉の上の水滴
  for (const [u, v] of [[-17, 5], [18, -3], [10, 13]]) {
    const p = L(u, v);
    S.line_(() => S.ball([p[0], p[1], 3.2], 2, kz));
    S.glint([p[0], p[1], 4.6], 0, -1, 0);
  }
  S.tw(t, 6, [-4, 12, 24]);
  S.tw(t, 30, [14, -2, 17]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_mizu_manju_leaf_iso;
},
function(){
const log_flume_splash_iso = (() => {
  // 水しぶきを上げる丸太の急流すべり　12fps・48コマ（アイソメトリック立体）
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
  function center(pts) {
  let x = 0, y = 0, z = 0;
  for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; }
  return [x / pts.length, y / pts.length, z / pts.length];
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
    if (o.e && !curM) { // 回していない楕円体は式で出せる
      const rx = o.e[0], ry = o.e[1], rz = o.e[2], c = o.c, q = rx * rx + ry * ry;
      const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), w = K * Math.sqrt(q), h = K * Math.sqrt(q / 4 + rz * rz);
      o.bb = [sx - w, sy - h, sx + w, sy + h];
      o.far = c[0] + c[1] + c[2] + Math.sqrt(q + rz * rz);
    } else {
      let pts = o.v;
      if (!pts) {
        const ex = o.e ? o.e[0] : Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
        const ey = o.e ? o.e[1] : ex, ez = o.e ? o.e[2] : (o.q[3] - o.q[2]) / 2;
        pts = [];
        for (let i = 0; i < 8; i++) pts.push([o.c[0] + (i & 1 ? ex : -ex), o.c[1] + (i & 2 ? ey : -ey), o.c[2] + (i & 4 ? ez : -ez)]);
      }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, far = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        let x = q[0], y = q[1], v = q[2];
        if (curM) {
          const m = curM, t = curT;
          x = m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0]; y = m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1]; v = m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2];
        }
        const sx = OX + K * (x - y), sy = OY + K * ((x + y) * 0.5 - v);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
        if (x + y + v > far) far = x + y + v;
      }
      o.bb = [x0, y0, x1, y1];
      o.far = far;
    }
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: center(v), v, mat, pat });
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], v, mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }); },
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
    // 手前の部品から描くと、隠れる部分の計算を省ける
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(p.bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(p.bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(p.bb[3] - 0.5));
      const M = p.M, far = p.far; // これより手前が描かれた点は計算を省く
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

const TAU = Math.PI * 2;
const wav = (t, k, ph) => Math.sin(t * Math.PI * k / 24 + (ph || 0));
function circ(u, v, ru, rv, n) {
  const p = [];
  for (let i = 0; i < (n || 24); i++) { const a = i / (n || 24) * Math.PI * 2; p.push([u + Math.cos(a) * ru, v + Math.sin(a) * rv]); }
  return p;
}
OY = 55; K = 0.762;
const water = ramp("#2e8ee8", 0.45), foam = ramp("#cdeeff", 0.2), deep = ramp("#1c62b8", 0.45), wall = ramp("#e8b03c", 0.5), wood = ramp("#9a5c2c", 0.55), wood2 = ramp("#70401e", 0.5), cut = ramp("#e6b878", 0.35), post = ramp("#8a6a52", 0.5);
const skin = ramp("#ffc89c", 0.35), hairA = ramp("#5a3424", 0.45), hairB = ramp("#f0a830", 0.45), shirtA = ramp("#e8483c"), shirtB = ramp("#3cb45c"), W1 = hx("#ffffff"), W2 = hx("#bfe6ff"), W3 = hx("#5aa8ec"), eyeC = hx("#2a1a28");
function build(t, S) {
  const Z = x => 16 - x * 0.62;
  const slab = (y0, y1, x0, x1, h0, h1, mat, pat) => S.ypr(y0, y1, [[x0, Z(x0) + h0], [x1, Z(x1) + h0], [x1, Z(x1) + h1], [x0, Z(x0) + h1]], mat, pat);
  // 支柱
  for (const x of [-18, -6, 6]) for (const y of [-10, 10]) S.line_(() => S.box(x, y, Math.max(1, (Z(x) - 3) / 2), 1.3, 1.3, Math.max(1, (Z(x) - 3) / 2), post));
  // 青い水路
  S.line_(() => slab(-11, 11, -23, 23, -4, 0, deep, (x, y, z) => {
    if (z < Z(x) - 0.3) return deep;
    const f = ((x - t * 1.5 + Math.sin(y * 0.8) * 2) % 12 + 48) % 12;
    return f < 2.2 ? foam : water;
  }));
  S.line_(() => slab(-13, -11, -23, 23, -4, 4, wall));
  // 丸太の舟
  const slide = Math.sin(t * TAU / 48) * 3.5;
  const bx = -1 + slide, len = 14;
  const at = (d, y, h) => [bx + d * 0.85 - h * -0.527 * 0, y, Z(bx + d * 0.85) + h];
  S.rot(Ry(Math.atan(0.62)), [bx, 0, Z(bx)]);
  S.line_(() => S.xpr(bx - 13, bx + 13, circ(0, Z(bx) + 6.6, 7.6, 6.8, 16), wood, (x, y, z) => {
    if (z - Z(bx) > 10.8 && Math.abs(y) < 4.8) return wood2;
    return Math.sin(y * 1.3 + (z - Z(bx)) * 0.9) > 0.65 ? wood2 : wood;
  }));
  S.end();
  const e = at(len + 1.6, 0, 6.5);
  S.line_(() => S.xpr(e[0] - 0.6, e[0] + 0.8, circ(0, e[2], 6.4, 6.4, 18), cut, (x, y, z) => {
    const r = Math.hypot(y, z - e[2]);
    return r > 5 ? wood2 : (r % 2.2 < 0.8 ? wood : cut);
  }));
  // 乗っている二人
  const rider = (d, hair, shirt, bob) => {
    const b = at(d, 0, 12 + bob);
    S.line_(() => S.ell(b[0], 0, b[2] + 2, 3.6, 4, 4.6, shirt));
    S.line_(() => S.ell(b[0], 0, b[2] + 10, 4.6, 4.6, 4.6, skin, (x, y, z) => z > b[2] + 11.6 || (x - b[0]) + y * 0.4 < -2 ? hair : skin));
    const face = [b[0] + 3.4, 2.6, b[2] + 9.6];
    S.stamp(face, ["E..E", "....", ".EE."], { E: eyeC }, 8, 0, 0);
    for (const s of [-1, 1]) {
      S.line_(() => S.chain([[b[0], s * 4, b[2] + 4], [b[0] + 2, s * 8, b[2] + 9 + bob]], 1.3, 1.2, shirt));
      S.ball([b[0] + 2.3, s * 8.6, b[2] + 10.4 + bob], 1.6, skin);
    }
  };
  rider(-7, hairA, shirtA, Math.abs(wav(t, 2)) * 1);
  rider(4, hairB, shirtB, Math.abs(wav(t, 2, 1.6)) * 1);
  // 手前の壁
  S.line_(() => slab(11, 13, -23, 23, -4, 2.4, wall));
  // 船首の扇状の水しぶき
  const nose = at(len + 4, 0, 1);
  for (let i = 0; i < 46; i++) {
    const u = ((t + i * 5) % 12) / 12;
    const side = (i % 2 ? 1 : -1) * (0.35 + (i % 5) * 0.18);
    const x = nose[0] + u * (4 + (i % 7)) - 1, y = side * (5 + u * 16), z = nose[2] + Math.sin(u * Math.PI * 0.85) * (8 + (i % 4) * 4);
    const s = S.scr(x, y, z), r = u < 0.35 ? 2 : u < 0.7 ? 1 : 0;
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.abs(a) + Math.abs(b) <= r) S.spark(s[0] + a, s[1] + b, 0, a + b > 0 ? W2 : W1);
    if (i % 3 === 0) S.spark(s[0] + 1, s[1] + r + 1, 0, W3);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return log_flume_splash_iso;
},
function(){
const electric_nail_polisher_iso = (() => {
  // 先端が回る充電式の電動爪みがき機　12fps・48コマ（アイソメトリック立体）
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
  function center(pts) {
  let x = 0, y = 0, z = 0;
  for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; }
  return [x / pts.length, y / pts.length, z / pts.length];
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
    if (o.e && !curM) { // 回していない楕円体は式で出せる
      const rx = o.e[0], ry = o.e[1], rz = o.e[2], c = o.c, q = rx * rx + ry * ry;
      const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), w = K * Math.sqrt(q), h = K * Math.sqrt(q / 4 + rz * rz);
      o.bb = [sx - w, sy - h, sx + w, sy + h];
      o.far = c[0] + c[1] + c[2] + Math.sqrt(q + rz * rz);
    } else {
      let pts = o.v;
      if (!pts) {
        const ex = o.e ? o.e[0] : Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
        const ey = o.e ? o.e[1] : ex, ez = o.e ? o.e[2] : (o.q[3] - o.q[2]) / 2;
        pts = [];
        for (let i = 0; i < 8; i++) pts.push([o.c[0] + (i & 1 ? ex : -ex), o.c[1] + (i & 2 ? ey : -ey), o.c[2] + (i & 4 ? ez : -ez)]);
      }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, far = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        let x = q[0], y = q[1], v = q[2];
        if (curM) {
          const m = curM, t = curT;
          x = m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0]; y = m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1]; v = m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2];
        }
        const sx = OX + K * (x - y), sy = OY + K * ((x + y) * 0.5 - v);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
        if (x + y + v > far) far = x + y + v;
      }
      o.bb = [x0, y0, x1, y1];
      o.far = far;
    }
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: center(v), v, mat, pat });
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], v, mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }); },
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
    // 手前の部品から描くと、隠れる部分の計算を省ける
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(p.bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(p.bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(p.bb[3] - 0.5));
      const M = p.M, far = p.far; // これより手前が描かれた点は計算を省く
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

const TAU = Math.PI * 2;
OY = 52; K = 0.805;
const pinkB = ramp("#ff9cc0", 0.45), pinkD = ramp("#e86c9c", 0.5), white = ramp("#f8f6fc", 0.3), grit = ramp("#c9c4da", 0.4), silver = ramp("#c3cbe0", 0.55), led = flat("#4cf08a"), btn = ramp("#ffffff", 0.2), port = ramp("#5a5068");
const star1 = hx("#ff6fa8"), star2 = hx("#ffc23c"), arcC = hx("#a89cc8");
function build(t, S) {
  // ペン先を右奥の上へ向けて寝かせる
  const hover = Math.sin(t * TAU / 24) * 1.2;
  const A = [-8, 22, 2 + hover], B = [6, -19, 34 + hover];
  const P = k => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k];
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz);
  S.rot(mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L))), [0, 0, 0], A);
  const part = (k0, k1, r0, r1, m) => S.line_(() => S.cyl(0, 0, k0 * L, k1 * L, r0, r1, m));
  part(0, 0.08, 3.6, 5.4, port);
  part(0.08, 0.17, 5.8, 6.2, silver);
  part(0.17, 0.69, 6.6, 5.8, pinkB);
  part(0.69, 0.77, 5.4, 4.6, silver);
  part(0.77, 0.87, 3.6, 2.4, pinkD);
  part(0.87, 0.98, 1.5, 1.5, silver);
  S.end();
  const n = (k, o) => { const p = P(k); return [p[0] + o, p[1] + o, p[2] + o]; };
  S.line_(() => S.ball(n(0.53, 3.9), 2.6, btn));
  S.ball(n(0.53, 5.4), 1.1, pinkD);
  S.ball(n(0.34, 4.2), 1.5, led);
  S.path([n(0.22, 4), n(0.27, 4.2)], hx("#ffffff"), 3);
  // 回る白い研磨ヘッド
  const h = P(1.06), th = t * TAU / 12;
  S.line_(() => S.ell(h[0], h[1], h[2], 7, 7, 7, white, (x, y, z) => {
    const a = Math.atan2(y - h[1] + (z - h[2]) * 0.5, x - h[0] - (z - h[2]) * 0.5) + th;
    const s = Math.sin(a * 4);
    return s > 0.55 ? grit : white;
  }));
  // 回転の弧ときらめき
  const s = S.scr(h[0], h[1], h[2]);
  for (const off of [0, Math.PI]) {
    for (let i = 0; i < 9; i++) {
      const a = th * 0.5 + off + i * 0.14;
      S.spark(Math.round(s[0] + Math.cos(a) * 13), Math.round(s[1] + Math.sin(a) * 11), 0, arcC);
    }
  }
  const tw = (at, dx, dy, c) => { const q = (t - at + 48) % 24; if (q < 10) S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 4, 4, 3, 3, 2, 1, 0][q], c); };
  tw(0, -15, -3, star1);
  tw(8, 9, 14, star2);
  tw(16, -30, 6, star1);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_nail_polisher_iso;
},
function(){
const armadillo_shell_band_iso = (() => {
  // 蛇腹に畳むアルマジロの帯甲羅　12fps・48コマ（アイソメトリック立体）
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
  function center(pts) {
  let x = 0, y = 0, z = 0;
  for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; }
  return [x / pts.length, y / pts.length, z / pts.length];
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
    if (o.e && !curM) { // 回していない楕円体は式で出せる
      const rx = o.e[0], ry = o.e[1], rz = o.e[2], c = o.c, q = rx * rx + ry * ry;
      const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), w = K * Math.sqrt(q), h = K * Math.sqrt(q / 4 + rz * rz);
      o.bb = [sx - w, sy - h, sx + w, sy + h];
      o.far = c[0] + c[1] + c[2] + Math.sqrt(q + rz * rz);
    } else {
      let pts = o.v;
      if (!pts) {
        const ex = o.e ? o.e[0] : Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2]));
        const ey = o.e ? o.e[1] : ex, ez = o.e ? o.e[2] : (o.q[3] - o.q[2]) / 2;
        pts = [];
        for (let i = 0; i < 8; i++) pts.push([o.c[0] + (i & 1 ? ex : -ex), o.c[1] + (i & 2 ? ey : -ey), o.c[2] + (i & 4 ? ez : -ez)]);
      }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, far = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        let x = q[0], y = q[1], v = q[2];
        if (curM) {
          const m = curM, t = curT;
          x = m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0]; y = m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1]; v = m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2];
        }
        const sx = OX + K * (x - y), sy = OY + K * ((x + y) * 0.5 - v);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
        if (x + y + v > far) far = x + y + v;
      }
      o.bb = [x0, y0, x1, y1];
      o.far = far;
    }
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: center(v), v, mat, pat });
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], v, mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }); },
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
    // 手前の部品から描くと、隠れる部分の計算を省ける
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0] - 0.5)), xb = Math.min(size - 3, Math.ceil(p.bb[2] - 0.5));
      const ya = Math.max(2, Math.floor(p.bb[1] - 0.5)), yb = Math.min(size - 3, Math.ceil(p.bb[3] - 0.5));
      const M = p.M, far = p.far; // これより手前が描かれた点は計算を省く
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

const TAU = Math.PI * 2;
OY = 50; K = 0.93;
const shellA = ramp("#a89278", 0.55), shellB = ramp("#8a7866", 0.55), stripe = ramp("#5c4c46", 0.5), light = ramp("#cfbc9c", 0.4), gap = ramp("#4a3438", 0.4), belly = ramp("#e0b49c", 0.4), claw = ramp("#f0e2cc", 0.3);
function build(t, S) {
  const br = Math.sin(t * TAU / 48), stretch = 1 + br * 0.07, arch = 1 - br * 0.06;
  const R = x => Math.sqrt(Math.max(0, 1 - (x / 29) * (x / 29)));
  const prof = (x, k) => {
    const ry = 17 * Math.pow(R(x), 0.7) * k, rz = 26 * Math.pow(R(x), 0.9) * arch * k;
    const p = [];
    for (let i = 0; i <= 7; i++) { const a = i / 7 * Math.PI; p.push([Math.cos(a) * ry, 6 + Math.sin(a) * rz]); }
    return p;
  };
  const scute = (x, y, z, base) => {
    const a = Math.atan2(y, (z - 6) * 0.65);
    return Math.abs(z - 15) < 0.8 || ((a * 5 + 40) % 2) < 0.22 ? stripe : base;
  };
  // 足と下腹
  for (const [x, s] of [[-14, 0], [14, 1]]) for (const y of [-12, 13]) {
    const step = Math.max(0, br * (s ? 1 : -1)) * 1;
    S.line_(() => S.ell(x, y, 4 + step, 4, 3.6, 4.2, belly));
    for (const d of [-1.6]) S.ball([x + 3 + d * 0.3, y + 2 + d, 1.8 + step], 1.2, claw);
  }
  S.line_(() => S.ell(0, 0, 8, 21 * stretch, 12, 4.6, gap));
  // 九本の帯板（隙間の下地は丸い一枚）
  const step = 3.6 * stretch;
  S.ell(0, 0, 6, 20 * stretch, 14.6, 22 * arch, gap, (x, y, z) => z < 6 ? null : gap);
  for (let i = 0; i < 9; i++) {
    const c = (i - 4) * step;
    const base = i % 2 ? shellA : shellB;
    const lift = 1 + Math.max(0, Math.sin(t * TAU / 24 - i * 0.7)) * 0.045;
    S.line_(() => S.xpr(c - 1.35, c + 1.35, prof(c, lift), base, (x, y, z) => {
      if (x > c + 0.3) return light;
      if (z < 9.5) return stripe;
      return scute(x, y, z, base);
    }));
  }
  // 前後の丸い大きな甲
  for (const s of [-1, 1]) {
    const m = s * 4.6 * step;
    S.line_(() => S.ell(m, 0, 6, 9.5, 17 * Math.pow(R(m), 0.7), 26 * Math.pow(R(m), 0.9) * arch, shellA, (x, y, z) => {
      if (z < 6 || (x - m) * s < -1) return null;
      if (z < 9.5) return stripe;
      if (Math.abs(z - 15) < 0.8 || Math.abs((x - m) * s - 4.5) < 0.6) return stripe;
      return z > 24 ? light : shellA;
    }));
  }
  S.tw(t, 10, [-6, 8, 32]);
  S.tw(t, 34, [10, 6, 29]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return armadillo_shell_band_iso;
},
function(){
const vein_butterfly_needle_iso = (() => {
  // 翼を広げた小さな翼状採血針　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 34.5, OY = 51, K = 1.1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const wing = ramp("#5fc0ee"), pale = ramp("#c8ecfb", 0.3), hub = ramp("#3f86d8"), steel = ramp("#b9c6d8"), tube = ramp("#bfe6f2", 0.32), cap = ramp("#f2f6fb", 0.3);
    const lobeA = [[2, -13], [9, -17], [17, -16], [20, -10], [17, -3], [2, -1]];
    const lobeB = [[2, -1], [14, 0], [17, 6], [13, 11], [6, 10], [2, 4]];
    return function (t, S) {
      const fold = 0.62 - 0.52 * Math.cos(t / 48 * TAU), z = 13;
      for (const s of [-1, 1]) {
        S.at(Ry(-s * fold), [0, 0, z], null, () => {
          S.grp(() => {
            for (const lobe of [lobeA, lobeB]) {
              S.prism("z", z - 1, z + 1, lobe.map(p => [s * p[0], p[1]]), wing, (x, y) => {
                const u = Math.abs(x);
                if ((u - 11) * (u - 11) / 30 + (y + 9) * (y + 9) / 14 < 1) return pale;
                if ((u - 9) * (u - 9) / 10 + (y - 5) * (y - 5) / 8 < 1) return pale;
                return wing;
              });
            }
          });
          for (const d of [-11, -8, -5]) S.line([s * 6, d, z + 1.2], [s * 14, d, z + 1.2], hx("#3f86d8"));
        });
      }
      S.rod([0, -8, z], [0, 7, z], 3.6, 3.6, hub);
      S.rod([0, -12, z], [0, -8, z], 1.8, 3, cap);
      S.rod([0, -28, z], [0, -12, z], 0.55, 0.95, steel);
      S.rod([0, 7, z], [0, 11, z], 3, 2.2, cap);
      const path = [[0, 11, z], [1, 18, 9], [6, 23, 4], [15, 23, 2], [23, 17, 2], [25, 7, 2], [23, -2, 2]];
      S.chain(path, 1.6, 1.6, tube, 0.8);
      S.rod([23, -2, 2], [21, -9, 2], 2.8, 3.2, hub);
      S.rod([21, -9, 2], [20, -12, 2], 2, 1.6, cap);
      const u = (t % 24) / 24 * (path.length - 1), i = Math.floor(u), k = u - i, a = path[i], b = path[i + 1];
      S.dot([a[0] + (b[0] - a[0]) * k + 1, a[1] + (b[1] - a[1]) * k + 1, a[2] + (b[2] - a[2]) * k + 1.4], hx("#ffffff"), 2, null, 6);
      S.tw(t, 6, [0, -28, z]);
      S.tw(t, 30, [0, -5, z + 4]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vein_butterfly_needle_iso;
},
function(){
const perforating_tracing_wheel_iso = (() => {
  // 紙に点線の切り取り目を刻むルレット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52.23, K = 0.941;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const wood = ramp("#c9812f"), dark = ramp("#8a4f1c"), brass = ramp("#e2b13c"), steel = ramp("#aab4c6"), rim = ramp("#d5dde8", 0.45), paper = ramp("#efe3c4", 0.28);
    const c0 = ramp("#56607a");
    return function (t, S) {
      S.box(-7, 0, 0.8, 18, 9, 0.8, paper);
      const cz = 16.6, R = 12.5, spin = t / 48 * (TAU / 12) * 8;
      for (let x = -23; x < -2; x += 4) S.dot([x - ((t % 12) / 3) + 2, 0, 1.8], hx("#7a5b3c"), 1);
      S.line([-23, -6, 1.8], [9, -6, 1.8], hx("#cbb58a"));
      S.line([-23, 6, 1.8], [9, 6, 1.8], hx("#cbb58a"));
      S.grp(() => {
        for (let i = 0; i < 12; i++) {
          const a = spin + i * TAU / 12;
          const pt = (r, d) => [Math.cos(a + d) * r, cz + Math.sin(a + d) * r];
          S.prism("y", -0.9, 0.9, [pt(R - 0.6, -0.24), pt(R + 3.4, 0), pt(R - 0.6, 0.24)], rim);
        }
        S.prism("y", -1.2, 1.2, Array.from({ length: 24 }, (_, i) => [Math.cos(i * TAU / 24) * R, cz + Math.sin(i * TAU / 24) * R]), steel,
          (x, y, z) => { const r = Math.hypot(x, z - cz); return r > 10 ? rim : r > 7.4 ? steel : r > 6 ? rim : steel; });
      });
      for (let i = 0; i < 3; i++) {
        const a = spin + i * TAU / 3;
        S.ball([Math.cos(a) * 7, 1.4, cz + Math.sin(a) * 7], 1.7, c0);
      }
      S.rod([0, 2, cz], [12, 2, cz + 12], 1.6, 1.8, steel);
      S.rod([0, -2.6, cz], [12, -2, cz + 12], 1.6, 1.8, steel);
      S.ball([0, 3.2, cz], 2.2, brass);
      S.rod([11, 0, cz + 11], [16, 0, cz + 16], 3.2, 3.6, brass);
      S.rod([16, 0, cz + 16], [27, 0, cz + 27], 3.6, 4.8, wood, (x, y, z) => (Math.abs(z - 3) < 0.7 || Math.abs(z - 6) < 0.6 ? dark : wood));
      S.ball([27, 0, cz + 27], 4.8, wood);
      const glint = Math.floor(t / 4) % 12, ga = spin + (glint % 6 + 4) * TAU / 12;
      S.spark([Math.cos(ga) * (R + 3), 1.5, cz + Math.sin(ga) * (R + 3)], t % 4 < 2 ? 2 : 1);
      S.tw(t, 20, [25, 3, cz + 30]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return perforating_tracing_wheel_iso;
},
function(){
const tatami_low_writing_desk_iso = (() => {
  // 筆入れ引き出し付きの和風文机　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 47.62, K = 0.762;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const wood = ramp("#5a3524", 0.55), top = ramp("#6e412a", 0.5), grain = ramp("#83503a", 0.45), brass = ramp("#e0ad45"), paper = ramp("#f3ecd8", 0.25), ink = ramp("#2c2a3a", 0.6), cup = ramp("#4fb3a8"), bamboo = ramp("#d9b56a");
    const c0 = ramp("#d9534a");
    const c1 = ramp("#141320", 0.5);
    const c2 = ramp("#e8674f");
    return function (t, S) {
      const u = t / 48;
      const ease = v => v * v * (3 - 2 * v);
      const open = 8 * (u < 0.15 ? 0 : u < 0.4 ? ease((u - 0.15) / 0.25) : u < 0.65 ? 1 : u < 0.9 ? 1 - ease((u - 0.65) / 0.25) : 0);
      S.box(0, 0, 17, 27, 15, 1.8, top, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5 && (Math.abs(x) > 24.6 || Math.abs(y) > 12.8)) return wood;
        if (nz > 0.5 && (Math.sin(y * 0.9 + Math.sin(x * 0.12) * 2) > 0.86)) return grain;
        return top;
      });
      for (const [x, y] of [[-23, -11], [-23, 11], [23, -11], [23, 11]]) {
        S.box(x, y, 7.8, 2.2, 2.2, 7.8, wood);
        S.box(x, y, 1, 2.8, 2.8, 1, ink);
      }
      S.box(-23, 0, 6, 1.2, 11, 1.6, wood);
      S.box(-6, -11, 12, 17, 1.2, 3.2, wood);
      // 右側の二段引き出し
      S.box(12, -1, 9.2, 11, 12, 6, wood);
      for (const [z, d] of [[12.3, open], [6.3, 0]]) {
        if (d > 0.2) {
          S.box(12, 11 + d / 2, z - 2.2, 9.4, d / 2, 0.5, grain);
          S.box(2.9, 11 + d / 2, z - 0.6, 0.5, d / 2, 2, grain);
          S.box(21.1, 11 + d / 2, z - 0.6, 0.5, d / 2, 2, grain);
          if (z > 10 && d > 4) S.rod([6, 9 + d / 2 + 1, z - 1], [17, 9 + d / 2 + 1, z - 1], 0.8, 0.8, c0);
        }
        S.box(12, 11.6 + d, z, 10.2, 0.8, 2.6, top);
        S.ell(12, 12.8 + d, z, 2.4, 1.2, 1.1, brass);
      }
      S.box(-9, 1, 19.2, 9, 7, 0.4, paper);
      for (const x of [-14, -10, -6]) S.line([x, -3, 19.8], [x, x === -6 ? 1 : 4, 19.8], hx("#3a3348"), 3);
      S.box(6, 4, 20, 4.6, 4, 1.2, ink, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x - 6) < 3 && Math.abs(y - 3) < 2 ? c1 : ink));
      S.rod([-18, 8, 20], [-2, 10, 20], 0.9, 0.9, bamboo);
      S.rod([-2, 10, 20], [2, 10.5, 20], 1.2, 0.3, ink);
      S.cyl(17, -7, 18.8, 27, 3.6, 3.8, cup, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - 17, y + 7) < 2.8 ? ink : Math.abs(z - 24) < 0.8 ? paper : cup));
      S.rod([16.5, -7.5, 26], [13, -10, 36], 0.7, 0.7, bamboo);
      S.rod([17.5, -7, 26], [20, -8, 36], 0.7, 0.7, bamboo);
      S.rod([13, -10, 36], [12, -10.7, 39], 1.1, 0.2, ink);
      S.ball([20.2, -8.1, 36.5], 1.3, c2);
      S.tw(t, 20, [12, 13 + open, 13]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tatami_low_writing_desk_iso;
},
function(){
const talkbox_tube_pedal_iso = (() => {
  // 透明チューブが伸びる音響トークボックス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55.53, K = 0.941;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const blue = ramp("#2f6fd6"), deep = ramp("#22468f"), steel = ramp("#b4bdcc"), black = ramp("#2e2c40", 0.6), tube = ramp("#bfe3ef", 0.35), wave = ramp("#3fe0ff", 0.25), hot = ramp("#e8fdff", 0.15);
    const path = [[-11, -6, 13], [-13, -7, 25], [-10, -7, 36], [-1, -6, 42], [8, -4, 39], [13, -1, 32], [14, 2, 25]];
    const c0 = ramp("#1f6f86");
    return function (t, S) {
      for (const [x, y] of [[-17, -11], [17, -11], [-17, 11], [17, 11]]) S.cyl(x, y, 0, 2, 2.6, 2.6, black);
      S.box(0, 0, 7, 20, 14, 5, blue, (x, y, z, nx, ny) => {
        if (ny > 0.5) return Math.abs(z - 4.6) < 0.8 ? steel : Math.abs(x) < 8 && Math.abs(z - 8.4) < 1.5 ? (Math.abs(x % 4) < 1 ? blue : hot) : blue;
        if (nx > 0.5 && Math.abs(z - 7) < 2.4 && Math.abs(y - 2) < 3) return black;
        return blue;
      });
      S.box(0, 0, 12.6, 18.6, 12.6, 0.8, deep);
      S.cyl(2, 6, 13, 15, 5.4, 5.4, steel);
      S.ell(2, 6, 15, 3.8, 3.8, 2.4, steel);
      for (const [x, y] of [[13, 7], [13, -5]]) {
        S.cyl(x, y, 13, 17, 3, 2.6, black);
        S.line([x, y, 17.3], [x - 1.6, y + 1.6, 17.3], hx("#ffffff"), 4);
      }
      const on = (t % 24) < 18;
      S.ell(-12, 7, 14, 2.4, 2.4, 1.8, on ? flat("#7df6ff") : c0);
      if (on) for (const [x, y] of [[-16, 7], [-8, 7], [-12, 11], [-12, 3]]) S.dot([x, y, 13.8], hx("#8fe9ff"), 1);
      S.cyl(-11, -6, 13, 17, 3.8, 3, steel);
      const u = (t % 24) / 24;
      S.chain(path, 2.6, 2.6, k => {
        const d = (k - u * 1.3 + 0.15);
        return Math.abs(d) < 0.035 ? hot : Math.abs(d) < 0.085 || Math.abs(d + 0.3) < 0.04 ? wave : tube;
      }, 1.3);
      S.rod([14, 2, 25], [14.6, 3.5, 20], 3.4, 2.4, black);
      S.ball([14, 2, 25.4], 3.1, steel);
      for (let i = 0; i < 3; i++) {
        const v = ((t + i * 8) % 24) / 24, r = 3 + v * 7;
        if (v < 0.75) S.path([[14 + r * 0.5, 4 + r, 20 - r * 0.6], [14 + r, 4 + r * 0.5, 20 - r * 0.6]], hx("#54cfee"));
      }
      S.tw(t, 10, [-8, -5, 40]);
      S.tw(t, 32, [2, 8, 17]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return talkbox_tube_pedal_iso;
},
function(){
const diffraction_grating_star_iso = (() => {
  // 格子越しに光が虹へ分かれる回折実験　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 28.42, OY = 47.83, K = 0.681;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const frame = ramp("#363246", 0.6), glass = ramp("#8fd4ee", 0.3), white = flat("#fffdf2"), lamp = ramp("#5b6276"), board = ramp("#43405c", 0.55);
    const hues = ["#ff4a55", "#ff9a2e", "#ffe23c", "#4fd864", "#35bdf2", "#4a66f0", "#a552e6"].map(h => ramp(h, 0.3));
    const lite = ["#ffadb1", "#ffd19b", "#fff6a8", "#b8f2be", "#aee6fb", "#b3c0fa", "#dcb4f5"].map(flat);
    return function (t, S) {
      S.box(-9, 0, 1, 15, 6, 1, board);
      S.box(-20, 0, 10, 4, 4.5, 8, lamp);
      S.rod([-16, 0, 14], [-13, 0, 14], 3.2, 3.2, frame);
      S.rod([-13, 0, 14], [-1, 0, 15], 1.6, 1.6, white);
      // 回折して扇形に広がる虹
      for (let i = 0; i < 7; i++) {
        const c = (i - 3) * 9.4, h = 4.3;
        S.prism("z", 14, 16, [[1, (i - 3) * 0.8 - 0.5], [31, c - h], [31, c + h], [1, (i - 3) * 0.8 + 0.5]], hues[i], (x, y) => {
          const d = (x - t * 0.5 + i * 2 + 96) % 12;
          return d < 2 ? lite[i] : hues[i];
        });
      }
      S.box(0, 0, 3, 3, 9, 1.6, frame);
      S.grp(() => {
        S.box(0, -11.5, 18, 1.4, 1.8, 14, frame);
        S.box(0, 11.5, 18, 1.4, 1.8, 14, frame);
        S.box(0, 0, 32, 1.4, 13.3, 1.8, frame);
        S.box(0, 0, 5.5, 1.4, 13.3, 1.8, frame);
      });
      for (let y = -8; y <= 8; y += 4) S.line([0, y, 8], [0, y, 30], y === -4 ? hx("#e6f8ff") : hx("#9fd8ee"), 2);
      S.line([0, -9, 24], [0, -3, 30], hx("#ffffff"), 3);
      S.ball([1.5, 0, 15], 2.4, white);
      S.spark([2, 0, 15], 2 + (t % 12 < 6 ? 1 : 0), hx("#fff3a0"));
      for (let i = 0; i < 3; i++) S.dot([-13 + ((t * 0.5 + i * 4) % 12), 0, 17], hx("#ffe77a"), 1);
      S.tw(t, 14, [30, -28, 20]);
      S.tw(t, 36, [30, 28, 20]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diffraction_grating_star_iso;
}
]);
