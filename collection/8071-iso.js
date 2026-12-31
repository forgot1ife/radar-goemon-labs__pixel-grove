window.pixelBatch("8071-iso",[
function(){
const brachistochrone_ramp_race_iso = (() => {
  // 最速降下線を競う曲坂と直坂の実験　12fps・48コマ（アイソメトリック立体）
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
  const OX = 38.71, OY = 50.6, K = 0.6428; // K：画面への拡大率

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
  let OUT = hx("#251728"); const WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let unders = [], prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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
    // 画面の1点を直接打つ（p は立体座標）。dot は手前、under は立体の後ろ
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c, 1]); },
    under(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); unders.push([s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    seg(p, q, c, back) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (back) unders.push([x, y, c]); else sparks.push([x, y, 0, c, 1]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8; let LL = 1;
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
    prims = []; unders = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const u of unders) { if (u[0] >= 1 && u[1] >= 1 && u[0] < size - 1 && u[1] < size - 1 && !buf[u[1] * size + u[0]]) buf[u[1] * size + u[0]] = u[2]; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

const wood = ramp("#d89a48", 0.5), woodD = ramp("#9a5c28", 0.5), track = ramp("#f2c878", 0.4), base = ramp("#8a5030", 0.55), mark = ramp("#f6ecd8", 0.3);
const red = ramp("#e03c34", 0.55), blue = ramp("#2c72e0", 0.55);
function build(t, S) {
  const L = 52, H = 34, X0 = -26, TE = 3.283, r = H / (1 - Math.cos(TE));
  const cyc = th => [X0 + L * (th - Math.sin(th)) / (TE - Math.sin(TE)), 3 + H - r * (1 - Math.cos(th))];
  const str = k => [X0 + L * k, 3 + H * (1 - k)];
  S.box(2, 0, -2.6, 36, 17, 2.6, base, (x, y, z) => (z > -0.4 && Math.abs(x - 26) < 0.8 && Math.abs(y) < 14 ? mark : base));
  const ramps = (fn, y, n, m) => {
    S.line_(() => S.grp(() => {
      for (let i = 0; i < n; i++) {
        const a = fn(i / n), b = fn((i + 1) / n);
        S.ypr(y - 4, y + 4, [[a[0], a[1] - 2.8], [b[0], b[1] - 2.8], [b[0], b[1]], [a[0], a[1]]], m, (x, yy, z) => {
          const zz = a[1] + (b[1] - a[1]) * (x - a[0]) / Math.max(0.01, b[0] - a[0]);
          if (z > zz - 0.5) return Math.abs(yy - y) > 2.6 ? woodD : track;
          return m;
        });
      }
      S.box(X0 + L + 5, y, 1.4, 5, 4, 1.4, m);
      S.box(X0 + L + 10.6, y, 4, 1, 4, 4, woodD);
    }));
  };
  // 支柱
  S.box(X0 - 1, -8, 18.5, 1.6, 2, 18.5, woodD); S.box(X0 - 1, 8, 18.5, 1.6, 2, 18.5, woodD);
  for (const k of [0.34, 0.66]) { const p = str(k); S.box(p[0], -8, (p[1] - 3) / 2, 1.2, 1.6, (p[1] - 3) / 2, woodD); }
  ramps(str, -8, 6, wood);
  ramps(k => cyc(k * TE), 8, 18, wood);
  // 走る球：曲坂の赤が直坂の青を追い抜く
  let kr, kb, hop = 0;
  if (t < 4) { kr = 0; kb = 0; }
  else if (t < 38) { kr = Math.min(1, (t - 4) / 18); kb = Math.min(1, (t - 4) / 23); kb *= kb; }
  else { const u = (t - 38) / 10, e = u * u * (3 - 2 * u); kr = 1 - e; kb = 1 - e; hop = Math.sin(u * Math.PI) * 9; }
  const roll = (p, y, m, k, moving) => {
    const x = p[0] + (k >= 1 ? 4 : 0), z = p[1] + 4.2 + hop;
    S.line_(() => S.ball([x, y, z], 4.4, m, (px, py, pz) => {
      const a = Math.atan2(pz - z, px - x) + k * 14;
      if ((px - x - 1) * (px - x - 1) + (py - y - 2.4) * (py - y - 2.4) + (pz - z - 2.8) * (pz - z - 2.8) < 3) return mark;
      return Math.abs(Math.sin(a)) < 0.2 && Math.hypot(px - x, pz - z) > 2 ? mark : m;
    }));
    if (moving) for (let j = 1; j <= 3; j++) S.dot([x - 4 - j * 2.6, y, z + j * 1.2], hx(y > 0 ? "#f0706a" : "#6aa0f0"));
  };
  roll(str(kb), -8, blue, kb, t > 9 && t < 27);
  roll(cyc(kr * TE), 8, red, kr, t > 6 && t < 22);
  if (t >= 22 && t < 34) S.tw(t, 22, [X0 + L + 4, 9, 14], hx("#ffd23c"));
}

  const cache = []; // 一度描いたコマは再利用する
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return brachistochrone_ramp_race_iso;
},
function(){
const pillow_lava_seafloor_iso = (() => {
  // 海底で枕状に固まった枕状溶岩床　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 45, K = 0.5884; // K：画面への拡大率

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
  let OUT = hx("#251728"); const WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let unders = [], prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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
    // 画面の1点を直接打つ（p は立体座標）。dot は手前、under は立体の後ろ
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c, 1]); },
    under(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); unders.push([s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    seg(p, q, c, back) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (back) unders.push([x, y, c]); else sparks.push([x, y, 0, c, 1]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8; let LL = 1;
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
    prims = []; unders = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const u of unders) { if (u[0] >= 1 && u[1] >= 1 && u[0] < size - 1 && u[1] < size - 1 && !buf[u[1] * size + u[0]]) buf[u[1] * size + u[0]] = u[2]; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

const rock = ramp("#4c4a5c", 0.55), rock2 = ramp("#3a3748", 0.55), rock3 = ramp("#605a6c", 0.5), crack = ramp("#221c2c", 0.4);
const sea = ramp("#1f4f8e", 0.5), seaD = ramp("#163260", 0.5), sand = ramp("#3c6c9c", 0.45), vein = ramp("#2a5a90", 0.4);
const g1 = flat("#ff9a3c"), g2 = flat("#ffc870"), g3 = flat("#d8602c");
function build(t, S) {
  const ph = t / 48 * Math.PI * 2;
  // 海底の地層ブロック
  S.box(0, 0, -7, 29, 29, 7, sea, (x, y, z) => {
    if (z > -0.5) return (Math.sin(x * 0.45) + Math.sin(y * 0.6 + x * 0.2) > 1.2 ? vein : sand);
    const u = x > 28.4 ? y : x;
    if (z < -9 + Math.sin(u * 0.2) * 1.2) return seaD;
    if (Math.abs(z + 4.5 - Math.sin(u * 0.3)) < 0.8) return vein;
    return sea;
  });
  // 隙間の熱光
  const pulse = k => { const v = Math.sin(ph * 2 + k); return v > 0.4 ? g2 : v > -0.4 ? g1 : g3; };
  [[-8, 20, 0.6], [10, 19, 0.6], [22, 3, 0.6], [20, -14, 0.6], [-23, 18, 0.6], [2, 8, 8], [-9, -4, 10], [11, -3, 9]].forEach(([x, y, z], i) => {
    S.ell(x, y, z, 5, 4, 1.8, pulse(i * 1.7));
  });
  // 枕状溶岩の塊
  const pillow = (cx, cy, cz, rx, ry, rz, a, m) => {
    S.rot(Rz(a), [cx, cy, cz]);
    S.line_(() => S.ell(cx, cy, cz, rx, ry, rz, m, (x, y, z) => {
      const dx = x - cx, dy = y - cy, dz = z - cz;
      if (Math.abs(dx + Math.sin(dy * 0.8) * 1.2 - rx * 0.25) < 0.55 && dz > 0) return crack;
      if (Math.abs(dx + Math.sin(dz) * 1 + rx * 0.45) < 0.55 && dy > 0) return crack;
      return m;
    }));
    S.end();
  };
  pillow(-17, -17, 6, 12, 9, 8, 0.4, rock2);
  pillow(5, -19, 5, 12, 8, 7, -0.2, rock);
  pillow(-19, 4, 5, 9, 12, 7, 0.1, rock);
  pillow(-2, -3, 6, 11, 9, 8, 0.7, rock2);
  pillow(19, -6, 4, 8, 11, 6, -0.3, rock2);
  pillow(-13, 17, 4, 12, 8, 6, -0.4, rock3);
  pillow(10, 12, 4, 11, 9, 6, 0.5, rock);
  pillow(22, 19, 2.5, 7, 6, 4.4, 0.2, rock3);
  pillow(-12, -9, 16, 11, 8, 7, -0.5, rock3);
  pillow(7, -9, 14, 9, 10, 6.5, 0.3, rock);
  pillow(-8, 7, 13, 10, 8, 6, 0.9, rock2);
  pillow(-6, -8, 23, 9, 7, 5.6, 0.3, rock);
  // 立ちのぼる熱の粒と気泡
  const src = [[1, 8, 14], [11, -1, 18], [-9, -1, 25], [21, 6, 7], [-23, 17, 9], [8, 20, 7]];
  src.forEach(([x, y, z], i) => {
    const k = ((t + i * 9) % 48) / 48;
    const p = [x + Math.sin(k * 9 + i) * 1.6, y - Math.sin(k * 9 + i) * 1.6, z + 30 * k];
    const s = S.scr(p[0], p[1], p[2]);
    const edge = hx("#3c8cd0"), lit = hx("#e8faff");
    if (k < 0.35 || i % 2) {
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) sparks.push([s[0] + dx, s[1] + dy, 0, edge, 1]);
      sparks.push([s[0], s[1], 0, lit, 1]);
    } else {
      for (const [dx, dy] of [[0, -2], [1, -2], [2, -1], [2, 0], [1, 1], [0, 1], [-1, 0], [-1, -1]]) sparks.push([s[0] + dx, s[1] + dy, 0, edge, 1]);
      sparks.push([s[0], s[1] - 1, 0, lit, 1]);
    }
  });
  for (let i = 0; i < 7; i++) {
    const k = ((t + i * 7) % 24) / 24, p = [[4, 9], [-10, 22], [18, 7], [23, -12], [1, 14], [-16, -1], [13, 3]][i];
    if (k < 0.7) S.dot([p[0], p[1], 8 + 12 * k], hx(k < 0.35 ? "#ffd27a" : "#ff8a3c"));
  }
}

  const cache = []; // 一度描いたコマは再利用する
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return pillow_lava_seafloor_iso;
},
function(){
const bg_kyoto_bamboo_snow_night_iso = (() => {
  // 雪積もる竹林小径に足元灯が連なる景　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 52.65, K = 0.5382; // K：画面への拡大率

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
  let OUT = hx("#251728"); const WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let unders = [], prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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
    // 画面の1点を直接打つ（p は立体座標）。dot は手前、under は立体の後ろ
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c, 1]); },
    under(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); unders.push([s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    seg(p, q, c, back) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (back) unders.push([x, y, c]); else sparks.push([x, y, 0, c, 1]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8; let LL = 1;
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
    prims = []; unders = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const u of unders) { if (u[0] >= 1 && u[1] >= 1 && u[0] < size - 1 && u[1] < size - 1 && !buf[u[1] * size + u[0]]) buf[u[1] * size + u[0]] = u[2]; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

const sky = flat("#171a3c"), sky2 = flat("#222752"), sky3 = flat("#2e3668"), moon = flat("#fff4cc"), far = flat("#123234"), farN = flat("#2c5a58");
const snow = ramp("#a9bbe6", 0.4), snowW = ramp("#f4f7ff", 0.3), snowD = ramp("#7486bc", 0.45), soil = ramp("#2a2c4a", 0.5), soilD = ramp("#1c1c34", 0.4);
const paveA = ramp("#6c6e90", 0.5), paveB = ramp("#57587a", 0.5), bam = ramp("#2e7a50", 0.55), bamD = ramp("#1e5240", 0.55), bamN = ramp("#8cc47c", 0.5), leaf = ramp("#245c46", 0.55), wood = ramp("#4a2c28", 0.5);
function build(t, S) {
  const ph = t / 48 * Math.PI * 2;
  const flick = i => { const v = Math.sin(ph * 3 + i * 2.3); return v > 0.35 ? flat("#fff0a8") : v > -0.45 ? flat("#ffd060") : flat("#ffac3c"); };
  S.box(0, 0, -5, 30, 30, 5, soil, (x, y, z) => {
    if (z > -0.5) {
      // 石畳の小径と灯りの照り返し
      if (Math.abs(x) < 9) {
        const row = Math.floor((y + 30) / 6), u = x + 30 + (row % 2) * 4;
        for (let i = 0; i < 3; i++) for (const s of [-1, 1]) if (Math.hypot(x - s * 12, y - (-15 + i * 17)) < 4.6 + 0.6 * Math.sin(ph * 3 + i)) return ramp_glow;
        if ((y + 30) % 6 < 0.9 || u % 8 < 0.9) return snowD;
        return (row + Math.floor(u / 8)) % 2 ? paveA : paveB;
      }
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) if (Math.hypot(x - s * 12, y - (-15 + i * 17)) < 4.4 + 0.6 * Math.sin(ph * 3 + i)) return warm;
      return Math.abs(x) < 10.5 ? snowD : (Math.sin(x * 0.5) + Math.sin(y * 0.4) > 1.1 ? snowD : snow);
    }
    return z > -2 ? snowD : z > -6 ? soil : soilD;
  });
  // 奥の二面：冬の夜空と遠くの竹影
  const night = side => (x, y, z) => {
    const u = side ? y : x;
    for (const c of [-24, -15, -4, 7, 19]) if (Math.abs(u - c - (side ? 3 : 0)) < 0.9 && z < 46 + (c % 7)) return ((z + c + 40) % 11 < 1.4 ? farN : far);
    if (!side && Math.hypot(u - 13, z - 51) < 4.6) return moon;
    return z < 20 ? sky3 : z < 40 ? sky2 : sky;
  };
  S.box(-31, -1, 25, 1, 31, 30, sky, night(true));
  S.box(0, -31, 25, 30, 1, 30, sky, night(false));
  // 竹林（左右と奥）
  const stalks = [[-25, -25, 48, 0], [-15, -26, 42, 1], [-25, -13, 40, 2], [-22, 1, 46, 0], [-24, 14, 34, 1], [-7, -27, 36, 2],
    [9, -26, 44, 0], [19, -25, 50, 1], [26, -18, 38, 2], [25, -4, 30, 0]];
  stalks.forEach(([x, y, h, k], i) => {
    const m = k === 1 ? bamD : bam;
    const sway = 0.7 * Math.sin(ph + i);
    S.rot(Ry(sway / h), [x, y, 0]);
    S.line_(() => S.cyl(x, y, 0, h, 1.8, 1.5, m, (px, py, pz) => { const f = (pz + i * 3) % 10; return f < 1 ? bamN : f < 2 ? bamD : m; }));
    S.line_(() => S.grp(() => {
      for (const [dx, dy, dz, r] of [[3.4, 1, -2, 4.4], [-2.6, 2, -8, 3.8], [0.6, 2, 2.4, 3.2]]) {
        S.ell(x + dx, y + dy, h + dz, r, r * 0.7, 2, leaf, (px, py, pz) => (pz > h + dz + 0.6 ? snowW : leaf));
      }
    }));
    S.end();
  });
  // 足元の行灯（奥まで3対）
  for (let i = 0; i < 3; i++) {
    for (const s of [-1, 1]) {
      const x = s * 12, y = -15 + i * 17, lit = flick(i * 2 + (s > 0 ? 1 : 0));
      S.line_(() => S.box(x, y, 0.8, 2.4, 2.4, 0.8, wood));
      S.line_(() => S.box(x, y, 4.8, 2.1, 2.1, 3.2, lit, (px, py, pz) => (Math.abs(px - x) > 1.4 && Math.abs(py - y) > 1.4 ? wood : lit)));
      S.line_(() => S.box(x, y, 8.8, 3, 3, 0.8, wood));
      S.line_(() => S.ell(x, y, 10, 2.8, 2.8, 1.5, snowW));
    }
  }
  // はらはら舞う粉雪
  for (let i = 0; i < 34; i++) {
    const k = ((t / 48 + (i * 0.618) % 1) % 1);
    const x = -26 + (i * 23) % 53 + Math.sin(ph + i) * 2, y = -24 + (i * 31) % 49;
    const p = [x, y, 56 * (1 - k) + 1];
    S.dot(p, hx("#ffffff"));
    if (i % 3 === 0) { S.dot(p, hx("#c4d4f8"), 1, 0); S.dot(p, hx("#c4d4f8"), 0, 1); }
  }
}
const ramp_glow = ramp("#d09a68", 0.45), warm = ramp("#ffd9a0", 0.35);

  const cache = []; // 一度描いたコマは再利用する
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return bg_kyoto_bamboo_snow_night_iso;
},
function(){
const archery_bowstring_sight_iso = (() => {
  // 照準ピンが光る洋弓の精密サイト具　12fps・48コマ（アイソメトリック立体）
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
  const OX = 30.2, OY = 34.46, K = 0.8518; // K：画面への拡大率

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
  let OUT = hx("#251728"); const WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let unders = [], prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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
    // 画面の1点を直接打つ（p は立体座標）。dot は手前、under は立体の後ろ
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c, 1]); },
    under(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); unders.push([s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    seg(p, q, c, back) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (back) unders.push([x, y, c]); else sparks.push([x, y, 0, c, 1]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8; let LL = 1;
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
    prims = []; unders = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const u of unders) { if (u[0] >= 1 && u[1] >= 1 && u[0] < size - 1 && u[1] < size - 1 && !buf[u[1] * size + u[0]]) buf[u[1] * size + u[0]] = u[2]; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

const alum = ramp("#3c3c52", 0.55), alumL = ramp("#6c6c8a", 0.5), black = ramp("#242432", 0.45), silver = ramp("#c8d0e0", 0.5), gold = ramp("#e8b83c", 0.55);
const redP = ramp("#ff3c3c", 0.4), yelP = ramp("#ffd21c", 0.4), grnP = ramp("#2ee05a", 0.4), lime = flat("#8cff5a");
function build(t, S) {
  const ph = t / 48 * Math.PI * 2;
  const bob = 0.8 * Math.sin(ph);
  const R0 = 18.5, R1 = 25;
  S.rot(Ry(0), [0, 0, 0], [0, 0, bob]);
  // 丸い照準リング
  const q = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  S.line_(() => S.grp(() => {
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * Math.PI * 2, b = (i + 1) / 36 * Math.PI * 2;
      S.ypr(-4, 4, [q(a, R0), q(a, R1), q(b, R1), q(b, R0)], alum, (x, y, z) => {
        const r = Math.hypot(x, z), an = Math.atan2(z, x);
        if (y > 3.4 && r > 21 && r < 22.6) return an > 0.9 && an < 2.7 ? lime : an < -0.9 && an > -2.3 ? lime : alumL;
        return alum;
      });
    }
  }));
  // 右の腕と取り付け台
  S.line_(() => S.box(29.5, -1, -4, 5.5, 3, 3.6, alum));
  S.line_(() => S.box(37, -1, -8, 3.6, 4.4, 13, black, (x, y, z) => (y > 2.8 && Math.abs(x - 37) < 1 && ((z + 40) % 3.4) < 1.4 ? silver : black)));
  for (const z of [1, -16]) S.line_(() => S.ell(37, 4, z, 2.2, 2, 2.2, silver));
  S.line_(() => S.xpr(40.6, 46, (() => { const p = []; for (let i = 0; i < 14; i++) p.push([-1 + Math.cos(i / 14 * Math.PI * 2) * 4.6, -8 + Math.sin(i / 14 * Math.PI * 2) * 4.6]); return p; })(), gold,
    (x, y, z) => { const a = Math.atan2(z + 8, y + 1) + t / 48 * Math.PI / 2; return ((a / (Math.PI / 8) % 1) + 1) % 1 < 0.4 ? black : gold; }));
  // 下の水準器
  S.line_(() => S.box(3, 0, -28, 7, 3.4, 2.8, black, (x, y, z) => (y > 3 && Math.abs(x - 3) < 5 && Math.abs(z + 28) < 1.5 ? (Math.abs(x - 3 - 1.8 * Math.sin(ph)) < 1.4 ? flat("#f4ffd0") : flat("#5ac83c")) : black)));
  // 三色の発光ファイバーピン
  const pins = [[8.6, redP, "#ff3c3c", 0], [0, yelP, "#ffd21c", 16], [-8.6, grnP, "#2ee05a", 32]];
  for (const [z, m, c, at] of pins) {
    const end = Math.sqrt(R0 * R0 - z * z) + 1;
    const tip = -2;
    S.line_(() => S.chain([[end, 0, z], [tip + 3, 0, z]], 1.5, 1.5, black));
    S.line_(() => S.chain([[end, 1.4, z + 0.8], [tip + 3, 1.4, z + 0.8]], 0.8, 0.8, m));
    const on = (t - at + 48) % 48 < 16;
    S.line_(() => S.ball([tip, 1, z], on ? 3.5 : 3, on ? flat(c) : m));
    S.dot([tip, 4.6, z + 1], hx("#ffffff"));
    if (on) {
      const s = S.scr(tip, 1, z), k = (t - at + 48) % 16;
      const d = 5 + (k < 8 ? Math.floor(k / 4) : Math.floor((15 - k) / 4));
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (let j = d - 1; j <= d; j++) sparks.push([s[0] + dx * j, s[1] + dy * j, 0, hx(c), 1]);
    }
  }
  S.end();
  S.tw(t, 8, [-17, 5, 16]); S.tw(t, 28, [21, 5, -11]);
}

  const cache = []; // 一度描いたコマは再利用する
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return archery_bowstring_sight_iso;
},
function(){
const mexican_rebozo_shawl_iso = (() => {
  // 縞織りと長い房が揺れる伝統ショール　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 58.25, K = 0.7157; // K：画面への拡大率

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
  let OUT = hx("#251728"); const WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let unders = [], prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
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
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    if (area < 0) pts = pts.slice().reverse();
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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
    // 画面の1点を直接打つ（p は立体座標）。dot は手前、under は立体の後ろ
    dot(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c, 1]); },
    under(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); unders.push([s[0] + (dx || 0), s[1] + (dy || 0), c]); },
    seg(p, q, c, back) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (back) unders.push([x, y, c]); else sparks.push([x, y, 0, c, 1]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8; let LL = 1;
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
    prims = []; unders = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = LX, ly = LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const u of unders) { if (u[0] >= 1 && u[1] >= 1 && u[0] < size - 1 && u[1] < size - 1 && !buf[u[1] * size + u[0]]) buf[u[1] * size + u[0]] = u[2]; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

const red = ramp("#e0322e", 0.5), yel = ramp("#ffc41c", 0.45), ult = ramp("#2446c4", 0.55), white = ramp("#fff6e8", 0.3), pink = ramp("#e8508a", 0.45);
const rod = ramp("#9a5c2c", 0.55), knob = ramp("#d89a48", 0.5);
function build(t, S) {
  const ph = t / 48 * Math.PI * 2;
  const stripe = u => { const k = ((u % 14) + 14) % 14; return k < 4 ? red : k < 5.4 ? yel : k < 8.6 ? ult : k < 10 ? white : k < 12.4 ? red : k < 14 ? yel : red; };
  // 掛け棒
  S.line_(() => S.chain([[-31, 0, 52], [31, 0, 52]], 1.9, 1.9, rod));
  for (const x of [-32.5, 32.5]) S.line_(() => S.ball([x, 0, 52], 3.8, knob));
  // 棒に掛かる折り返し
  S.line_(() => S.grp(() => {
    for (let x = -23; x < 23; x += 2) {
      S.xpr(x, x + 2, [[-4.4, 49], [4.8, 49], [4.8, 53.4], [2.6, 55.8], [-2.4, 55.8], [-4.4, 53.4]], stripe(x + 24), (px, py, pz) => (Math.abs(pz - 50.6) < 0.7 ? yel : stripe(px + 24)));
    }
  }));
  // 垂れる二枚の布（裾へ行くほど大きく波打つ）
  const cloth = (x0, x1, y0, bottom, phase, shift) => {
    const off = (x, z) => { const k = (50 - z) / (50 - bottom); return [Math.sin(ph * 2 + x * 0.14 - z * 0.12 + phase) * 2.6 * k, Math.sin(ph + z * 0.09 + phase) * 1.8 * k * k]; };
    const n = Math.round((50 - bottom) / 3), dz = (50 - bottom) / n;
    S.line_(() => S.grp(() => {
      for (let x = x0; x < x1; x += 2) {
        for (let j = 0; j < n; j++) {
          const za = 50 - j * dz, zb = za - dz, a = off(x + 1, za), b = off(x + 1, zb), u = x - x0 + shift;
          S.xpr(x + a[1], x + 2.1 + a[1], [[y0 + a[0] - 1.1, za + 0.2], [y0 + a[0] + 1.1, za + 0.2], [y0 + b[0] + 1.1, zb], [y0 + b[0] - 1.1, zb]], stripe(u), (px, py, pz) => {
            const h = pz - bottom;
            if (h > 2 && h < 3.6 || h > 6 && h < 7.2) return white;
            if (h > 3.6 && h < 6) return ((Math.floor(px) + Math.floor(pz)) % 4 + 4) % 4 < 2 ? pink : yel;
            return stripe(u);
          });
        }
      }
    }));
    // 白い編み房
    for (let x = x0 + 1, i = 0; x < x1; x += 3.2, i++) {
      const a = off(x, bottom), sw = Math.sin(ph * 2 + i * 0.8 + phase);
      const top = [x + a[1], y0 + a[0] + 0.6, bottom], mid = [x + a[1], y0 + a[0] + 0.6 + sw, bottom - 5.5], end = [x + a[1], y0 + a[0] + 0.6 + sw * 2.2, bottom - 11];
      for (const [p, q] of [[top, mid], [mid, end]]) {
        const s = S.scr(p[0], p[1], p[2]), e = S.scr(q[0], q[1], q[2]), m = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= m; k++) {
          const px = Math.round(s[0] + (e[0] - s[0]) * k / m), py = Math.round(s[1] + (e[1] - s[1]) * k / m);
          sparks.push([px, py, 0, hx("#fffaf0"), 1]);
          sparks.push([px + 1, py, 0, hx("#8a7c9c"), 1]);
        }
      }
      S.dot(mid, hx("#fffaf0"), -1, 0); S.dot(mid, hx("#8a7c9c"), 1, 1);
      S.dot(end, hx("#8a7c9c"), 0, 1); S.dot(end, hx("#fffaf0"), -1, 0);
    }
  };
  cloth(-23, -1, -4, 14, 1.9, 2);
  cloth(1, 23, 5, 5, 0, 8);
}

  const cache = []; // 一度描いたコマは再利用する
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return mexican_rebozo_shawl_iso;
},
function(){
const taiwanese_aiyu_lemon_cup_iso = (() => {
  // ぷるぷる黄金ゼリーとレモンの愛玉子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 55;
  const jelly = ramp("#f7b21e", 0.42), jelly2 = ramp("#ffc936", 0.38), ice = ramp("#cfeeff", 0.28), leaf = ramp("#3f9e3a");
  const rind = ramp("#ffc80f", 0.35), pith = flat("#fff8d8"), pulp = ramp("#ffe65a", 0.25);
  const syrup = C("#ffe6a0"), syrupD = C("#f7d072"), glass = C("#e2f2fd"), glassD = C("#a9cdec"), rimC = C("#ffffff"), rimB = C("#7ea6d4");
  const R0 = 14, R1 = 21, H = 25;
  let back = null;
  const rad = z => R0 + (R1 - R0) * z / H;
  function build(t, S) {
    if (!back) {
    const seen = new Map();
    for (let z = 0; z <= H; z += 0.5) {
      const rx = rad(z) * 1.414, ry = rad(z) * 0.707, cy = OY - z;
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        const w = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
        for (let x = Math.ceil(40 - w); x <= 40 + w; x++) {
          const u = (x - 40) / rx, low = y > OY - 17 + ry * 0.3;
          seen.set(y * SIZE + x, [x, y, low ? (u > 0.45 ? syrupD : syrup) : (u > 0.6 ? glassD : glass)]);
        }
      }
    }
    back = [...seen.values()];
    }
    for (const b of back) S.under(b[0], b[1], b[2]);
    const cubes = [[-8, -6, 7, 5, jelly], [5, -9, 8, 5, jelly2], [-7, 7, 6, 5, jelly2], [4, 4, 5, 5.2, jelly], [11, -2, 11, 4.4, ice],
      [-4, -8, 17, 4.6, jelly2], [-10, 3, 15, 4.8, ice], [2, 10, 14, 4.6, jelly], [8, -6, 20, 4.4, jelly], [-2, 1, 21, 4.8, jelly2], [6, 7, 22, 3.8, ice]];
    cubes.forEach((c, i) => {
      const j = sin(t, 3, i * 1.9), q = 1 + 0.1 * sin(t, 3, i * 1.9 + 1.6);
      const a = i * 0.7 + 0.12 * j, ca = Math.cos(a * 0.35), sa = Math.sin(a * 0.35);
      S.rot([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [c[0], c[1], c[2]], [0, 0, j * 0.9]);
      S.grp(() => S.box(c[0], c[1], c[2], c[3], c[3], c[3] * 0.82 * q, c[4], (x, y, z, hin, nz) => (nz > 0.9 && x - c[0] < -c[3] * 0.35 && y - c[1] < c[3] * 0.2) ? [c[4][4], c[4][4], c[4][4], c[4][4], c[4][4]] : c[4]), true);
      S.end();
    });
    const bob = sin(t, 1) * 0.9;
    const lx = 5, lz = 31 + bob;
    S.grp(() => S.ypr(-15, -12, Array.from({ length: 20 }, (_, i) => [lx + Math.cos(i * TAU / 20) * 10.5, lz + Math.sin(i * TAU / 20) * 10.5]), rind, (x, y, z) => {
      const d = Math.hypot(x - lx, z - lz);
      if (y < -12.3) return rind;
      if (d > 8.8) return rind;
      if (d > 7.2 || d < 1.4) return pith;
      const a = (Math.atan2(z - lz, x - lx) / TAU * 8 + 8) % 1;
      return a < 0.17 ? pith : pulp;
    }), true);
    S.grp(() => {
      S.tri([-12, -6, 27], [-20, -4, 33 + bob], [-10, -10, 35 + bob], leaf, 2);
      S.tri([-12, -6, 27], [-10, -10, 35 + bob], [-6, -10, 29], leaf, 3);
    }, true);
    S.line([-12, -6, 28], [-13, -7, 33 + bob], leaf[4], 4);
    const pt = (a, z, r) => [40 + Math.cos(a) * r * 1.414, OY - z + Math.sin(a) * r * 0.707];
    for (let i = 0; i < 180; i++) {
      const a = i / 180 * TAU, p = pt(a, H, R1);
      S.dot(p[0], p[1], Math.sin(a) < 0 ? rimB : (Math.cos(a) < 0.2 ? rimC : glass));
      if (Math.sin(a) >= 0) {
        S.dot(p[0], p[1] + 1, rimB);
        const b = pt(a, 0, R0 - 0.5);
        S.dot(b[0], b[1] - 1, Math.cos(a) < 0 ? rimC : glassD);
        S.dot(b[0], b[1], rimB);
      }
    }
    for (const s of [-1, 1]) {
      const p = pt(s < 0 ? Math.PI : 0, H, R1), q = pt(s < 0 ? Math.PI : 0, 0, R0);
      S.sline(p[0] - s, p[1] + 1, q[0] - s, q[1], s < 0 ? rimC : rimB);
    }
    const h0 = pt(2.55, H - 4, rad(H - 4) - 1), h1 = pt(2.55, 6, rad(6) - 1);
    S.sline(h0[0], h0[1], h1[0], h1[1], rimC);
    S.sline(h0[0] + 1, h0[1] + 3, h1[0] + 1, h1[1] - 6, rimC);
    S.tw(t, 4, [4, 9, 20]);
    S.tw(t, 20, [-10, 6, 22]);
    S.tw(t, 36, [12, 0, 12]);
  }

  return draw;
})();
return taiwanese_aiyu_lemon_cup_iso;
},
function(){
const clockwork_hopping_bunny_iso = (() => {
  // 後ろ足を揃えて跳ねるブリキ兎玩具　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 58;
  const white = ramp("#eeeaf2", 0.34), pants = ramp("#8fd6ee", 0.4), pink = ramp("#f794b0", 0.35), silver = ramp("#aab4c8", 0.5);
  const shadowC = flat("#a79cc0");
  function build(t, S) {
    const p = (t % 24) / 24, air = p < 0.66;
    const h = air ? Math.sin(p / 0.66 * Math.PI) * 9 : 0;
    const sq = air ? 0 : Math.sin((p - 0.66) / 0.34 * Math.PI) * 1.6;
    const lag = air ? Math.cos(p / 0.66 * Math.PI) : 1 - 2 * (p - 0.66) / 0.34 * 0 - 0;
    const ear = air ? lag * 3.5 : 3.5 - (p - 0.66) / 0.34 * 0;
    const z = h - sq;
    for (let y = -3; y <= 3; y++) { const w = Math.round((17 - h * 0.8) * Math.sqrt(1 - (y / 3.6) ** 2)); for (let x = -w; x <= w; x++) S.under(41 + x, OY + 7 + y, shadowC[0]); }
    S.grp(() => {
      for (const s of [-1, 1]) {
        S.ell(1, s * 5.5, 2.5 + h * 0.85, 10, 3.8, 2.8, white);
        S.ell(-3, s * 6.5, 7 + z * 0.95, 7, 4.6, 5.8, pants);
      }
    });
    S.ell(-12.5, 0, 13 + z, 3.8, 3.8, 3.8, white);
    S.grp(() => {
      S.ell(-1, 0, 13 + z, 10.5, 8.6, 8.6 - sq * 0.5, white, (x, y, zz) => zz < 15.5 + z - x * 0.12 ? pants : white);
    }, true);
    S.path([[-8, 7, 16.5 + z], [-1, 9, 15.5 + z], [6, 7, 14.8 + z]], WHITE, 4);
    S.grp(() => {
      S.ell(7, 0, 24 + z, 8.6, 8.4, 8.2, white);
      S.ell(13.5, 0, 21.5 + z, 4.2, 5, 3.8, white);
    }, true);
    for (const s of [-1, 1]) {
      const root = [5, s * 3.8, 29 + z], mid = [3.5, s * 5.2, 37 + z], tip = [2.5 - ear, s * 6.2 + (s > 0 ? ear * 0.4 : 0), 45 + z - Math.abs(ear) * 0.3];
      S.line_ = 0;
      S.grp(() => S.chain([root, mid, tip], 2.8, 2.8, white), true);
      S.path([[root[0] + 2.6, root[1] + 1.2, root[2] + 2], [mid[0] + 2.8, mid[1] + 1.4, mid[2]], [tip[0] + 2.6, tip[1] + 1.2, tip[2] - 1]], pink[2], 3);
      S.path([[root[0] + 2.6, root[1] + 0.2, root[2] + 2], [mid[0] + 2.8, mid[1] + 0.4, mid[2]], [tip[0] + 2.6, tip[1] + 0.2, tip[2] - 2]], pink[3], 3);
    }
    const E = { K: OUT, W: WHITE, P: pink[3] };
    S.stamp([11.5, 6.6, 26 + z], ["WK.", "KKK", "KKK", ".K."], E, 6);
    S.stamp([15.5, -2.5, 25 + z], ["WK", "KK", "KK"], E, 6);
    S.stamp([17.8, 1, 22.5 + z], ["PPP", ".P."], E, 6);
    S.line([17.5, 1.5, 21 + z], [16.5, 3.5, 19.5 + z], OUT, 6);
    S.stamp([9, 8, 21 + z], ["PPP", "PPP"], E, 6);
    for (const s of [-1, 1]) S.grp(() => S.chain([[7, s * 5, 14 + z], [13, s * 4.5, 10 + z + (air ? h * 0.25 : 0)]], 2.6, 2.4, white), true);
    const kz = 14 + z, a = t / N * TAU * 4;
    S.grp(() => S.chain([[-3, 8, kz], [-3, 16, kz]], 1.4, 1.4, silver), true);
    S.grp(() => {
      for (const s of [-1, 1]) {
        const cx = -3 + Math.cos(a) * 4.6 * s, cz = kz + Math.sin(a) * 4.6 * s;
        for (let i = 0; i < 12; i++) {
          const b = i / 12 * TAU;
          S.ell(cx + Math.cos(b) * 3, 16.5, cz + Math.sin(b) * 3, 1.5, 1.5, 1.5, silver);
        }
      }
      S.ell(-3, 17, kz, 2.3, 2.3, 2.3, silver);
    }, true);
    if (!air) for (const s of [-1, 1]) {
      S.sline(40 + s * 25, OY + 6, 40 + s * 29, OY + 3, MISTL);
      S.sline(40 + s * 22, OY + 10, 40 + s * 25, OY + 10, MISTL);
    }
    S.tw(t, 6, [-4, 16, 24], silver[4]);
    S.tw(t, 30, [12, 4, 36]);
  }

  return draw;
})();
return clockwork_hopping_bunny_iso;
},
function(){
const nordic_straw_yule_goat_iso = (() => {
  // 麦わらと赤リボンで結んだ北欧ヤギ飾り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 59; OX = 39;
  const straw = ramp("#e8b23c", 0.5), strawD = ramp("#c98a26", 0.5), tip = ramp("#f8da7a", 0.35), red = ramp("#d8252f", 0.45);
  function build(t, S) {
    const sway = sin(t, 2), sway2 = sin(t, 2, -1.1);
    const strands = (x, y, z) => ((Math.floor((Math.atan2(z - 21, y) / TAU) * 26 + 40) % 2) ? (hash(Math.floor(x / 5), Math.floor(z)) > 0.75 ? tip : straw) : strawD);
    const along = (x, y, z) => ((Math.floor((x + y) * 0.8 + 80) % 2) ? straw : strawD);
    const band = (x, y, z) => (z > 2.5 && z < 5) ? red : along(x, y, z);
    for (const [fx, sy] of [[-10, -1], [7, -1], [-10, 1], [7, 1]]) {
      S.grp(() => S.chain([[fx, sy * 4.5, 17], [fx + (fx > 0 ? 3 : -3), sy * 6.5, 2]], 3, 2.6, straw, band), true);
      for (const d of [-2, 0, 2]) S.line([fx + (fx > 0 ? 3 : -3), sy * 6.5 + d, 2], [fx + (fx > 0 ? 4 : -4) + d * 0.4, sy * 6.8 + d * 1.6, -1.5], tip[2], 4);
    }
    const oct = [];
    for (let i = 0; i < 10; i++) oct.push([Math.cos(i * TAU / 10) * 8.2, 21 + Math.sin(i * TAU / 10) * 8.2]);
    S.grp(() => S.xpr(-14, 10, oct, straw, (x, y, z) => ((x > -9.5 && x < -6.5) || (x > 2.5 && x < 5.5)) ? red : (x > 9.4 || x < -13.4) ? (hash(Math.floor(y), Math.floor(z)) > 0.5 ? tip : strawD) : strands(x, y, z)), true);
    S.grp(() => S.chain([[-13, 0, 25], [-17, 0, 29], [-18, sway, 35]], 2.8, 1.5, straw, along), true);
    S.grp(() => S.chain([[7, 0, 24], [11, 0, 31], [13, 0, 38]], 5, 3.8, straw, along), true);
    for (const s of [-1, 1]) S.grp(() => S.chain([[12, s * 2.5, 42], [9, s * 4.5, 50], [2, s * 6, 52], [-3, s * 6.5, 47], [-3, s * 6.5, 42]], 2.5, 1.2, strawD, (x, y, z) => ((Math.floor(x * 0.7 + z * 0.7) % 2) ? tip : strawD)), true);
    S.grp(() => S.chain([[12.5, 0, 39.5], [17, 0, 37.5], [22, 0, 33]], 4.6, 2.8, straw, along), true);
    S.grp(() => S.chain([[11, 4, 41], [7, 7.5, 39]], 1.8, 1, tip), true);
    S.grp(() => S.chain([[20, 0, 30], [19, sway * 0.6, 23]], 2.2, 0.9, tip), true);
    S.stamp([17, 4, 39], ["WK", "KK"], { K: OUT, W: WHITE }, 6);
    S.stamp([23.5, 1, 33], ["K"], { K: OUT }, 6);
    S.grp(() => {
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * TAU;
        S.ell(9.5 + Math.sin(a) * 1.5, Math.cos(a) * 5, 28.5 + Math.sin(a) * 3.5, 1.4, 1.4, 1.4, red);
      }
    });
    const k = [12, 6.5, 28];
    S.grp(() => {
      S.chain([k, [7, 10, 33], [6, 10, 27], k], 1.5, 1.5, red);
      S.chain([k, [17, 9, 32], [17, 9, 26], k], 1.5, 1.5, red);
    }, true);
    S.grp(() => S.chain([k, [10 + sway, 9, 22], [8 + sway * 2.6, 10, 15]], 1.6, 1.8, red), true);
    S.grp(() => S.chain([k, [15 + sway2, 9, 22], [17 + sway2 * 2.6, 9, 17]], 1.6, 1.8, red), true);
    S.ball([12.6, 7.6, 28.3], 2.2, red);
    S.grp(() => S.chain([[-8, 8, 22], [-9 - sway2 * 1.5, 10, 15], [-10 - sway2 * 2.5, 10, 10]], 1.3, 1.6, red), true);
    S.tw(t, 10, [2, 6, 52]);
    S.tw(t, 34, [-6, 9, 27]);
  }

  return draw;
})();
return nordic_straw_yule_goat_iso;
},
function(){
const raw_vanadinite_hex_cluster_iso = (() => {
  // 朱色の六角板結晶が群生する鉱石塊　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 52;
  const red = ramp("#e4321f", 0.55), red2 = ramp("#f0481c", 0.52), hot = ramp("#ff9a70", 0.2), white = flat("#fff4ea");
  const rock = ramp("#c29262", 0.5), rockD = ramp("#99684a", 0.5), rockL = ramp("#e3bd8a", 0.3);
  const CR = [
    [-9, -10, 6, 17, 5.6, -0.14, -0.1], [3, -11, 6, 27, 6.3, 0.05, -0.12], [13, -6, 6, 17, 5, 0.2, -0.08],
    [-12, 2, 6, 14, 4.8, -0.28, 0.02], [-3, -1, 6, 22, 6.2, -0.04, 0.02], [9, 4, 6, 14, 5.6, 0.16, 0.08],
    [-6, 10, 5, 9, 4.8, -0.1, 0.22], [3, 12, 5, 6, 4.2, 0.06, 0.3], [15, 4, 4, 8, 3.4, 0.4, 0.1]];
  function build(t, S) {
    S.rock([0, 0, 3], [20.5, 20.5, 6], 1.3, rock, (x, y, z) => {
      const h = hash(Math.floor(x / 1.5), Math.floor(y / 1.5) + Math.floor(z) * 7);
      return h > 0.84 ? rockL : h < 0.2 ? rockD : rock;
    });
    S.rock([-13, 10, 2], [6, 6, 4], 4.1, rockD);
    S.rock([14, -12, 3], [6, 6, 5], 2.2, rockD);
    CR.forEach((c, i) => {
      const u = (t - i * 5 + N) % N, on = u < 7;
      S.axis([c[0], c[1], c[2]], [c[5], c[6], 1]);
      const hex = [];
      for (let k = 0; k < 6; k++) hex.push([Math.cos(k * Math.PI / 3 + 0.35) * c[4], Math.sin(k * Math.PI / 3 + 0.35) * c[4]]);
      const base = i % 3 === 1 ? red2 : red;
      S.grp(() => S.vpr(-3, c[3], hex, base, (x, y, z, hin, nz, nx, ny) => {
        const d = Math.hypot(x, y);
        if (nz > 0.9) {
          if (on && Math.abs(x - y - (u - 3) * 2.6) < 2) return white;
          return d < c[4] * 0.38 ? base : d > c[4] * 0.68 ? hot : red2;
        }
        if (on && Math.abs(z - (c[3] - u * 3.4)) < 2.2) return nx > 0.3 ? hot : white;
        if (z > c[3] - 1.2) return hot;
        return base;
      }), true);
      S.end();
      if (u >= 1 && u < 9) S.tw(u, 1, [c[0] + c[5] * c[3] - 2, c[1] + c[6] * c[3] + 2, c[2] + c[3]], C("#ffd0b0"));
    });
    for (let i = 0; i < 6; i++) S.rock([Math.cos(i * 1.3 + 0.4) * 14 + 2, Math.sin(i * 1.3 + 0.4) * 9 + 10, 6], [2.2, 2.2, 2], i, i % 2 ? rockL : rock);
  }

  return draw;
})();
return raw_vanadinite_hex_cluster_iso;
},
function(){
const chinese_suona_horn_iso = (() => {
  // 真鍮の朝顔口が広がる中国の嗩吶笛　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 58; OX = 40;
  const brass = ramp("#eab12c", 0.6), brassL = ramp("#ffd75a", 0.45), inner = ramp("#8a4a14", 0.55), wood = ramp("#c2242a", 0.55), reed = ramp("#e8c88a", 0.4);
  function build(t, S) {
    const beat = t % 16, buzz = beat < 8 ? (beat % 2 ? 0.5 : -0.4) : 0;
    const d = norm([0.55, -0.42, 0.72]), o = [-12.5, 12.5, 0];
    const at = s => [o[0] + d[0] * s, o[1] + d[1] * s, o[2] + d[2] * s];
    S.axis(o, d);
    S.grp(() => S.cyl(0, 0, 0, 5, 0.9, 1.5, reed), true);
    S.grp(() => S.cyl(0, 0, 5, 9, 1.8, 1.8, brass), true);
    S.grp(() => S.cyl(0, 0, 7.5, 9.5, 6.8, 6.8, brassL, (x, y) => { const r = Math.hypot(x, y); return r > 5.4 ? brass : r < 3 ? brass : brassL; }), true);
    S.grp(() => S.cyl(0, 0, 9, 31, 3, 4, wood, (x, y, z) => {
      if (z < 11.5 || (z > 17 && z < 18.6) || (z > 29) || (z > 24 && z < 25.4)) return brassL;
      return wood;
    }), true);
    S.grp(() => S.cyl(0, 0, 30.5, 34, 5.2, 4.6, brassL), true);
    S.end();
    const b = [o[0], o[1] + buzz, o[2]];
    S.axis(b, d);
    S.grp(() => {
      S.cyl(0, 0, 34, 40, 4.2, 6.4, brass, (x, y, z) => z > 38.8 ? brassL : brass);
      S.tube(0, 0, 39.5, 47.5, 6.2, 12.4, 2, 40.5, brass, (x, y, z, hin) => {
        if (hin) return Math.hypot(x, y) < 3.5 ? inner : (z > 45.5 ? brass : inner);
        if (z > 46 ) return brassL;
        return (z > 42.6 && z < 44) ? brassL : brass;
      });
    }, true);
    S.end();
    for (const s of [13, 16.6, 20.8, 27]) { const p = at(s); S.stamp([p[0] + 1.8, p[1] + 2.4, p[2] + 1.4], ["KK", "KK"], { K: OUT }, 7); }
    S.path([at(8), [at(8)[0] + 2, at(8)[1] + 5, at(8)[2] - 8], [at(30)[0] + 3, at(30)[1] + 4, at(30)[2] - 6], at(31)], wood[3], 6);
    const tassel = [at(31)[0] + 3 + sin(t, 3) * 1.5, at(31)[1] + 4, at(31)[2] - 13];
    S.grp(() => S.chain([[tassel[0], tassel[1], tassel[2] + 5], tassel], 1.2, 2.8, wood), true);
    S.ball([tassel[0], tassel[1], tassel[2] + 6], 2, brassL);
    const m = S.scr(at(47));
    for (let k = 0; k < 2; k++) {
      const q = ((t + k * 8) % 16) / 16, R = 13 + q * 7;
      for (let i = -24; i <= 24; i++) {
        const a = -0.6 + i * 0.022;
        if (q > 0.6 && Math.abs(i) % 8 > 4) continue;
        const x = m[0] + Math.cos(a) * R, y = m[1] + Math.sin(a) * R;
        S.dot(x, y, q < 0.4 ? C("#ffb51c") : C("#ffd95e"));
        if (q < 0.4) S.dot(x - 1, y + 1, C("#d98910"));
      }
    }
    S.tw(t, 2, at(46.5), brassL[4]);
    S.tw(t, 26, at(10), brassL[4]);
  }

  return draw;
})();
return chinese_suona_horn_iso;
}
]);
