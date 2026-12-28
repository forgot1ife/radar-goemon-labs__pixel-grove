window.pixelBatch("6371-iso",[
function(){
const solar_garden_bollard_iso = (() => {
  // 太陽光充電の低い庭灯柱　12fps・48コマ（アイソメトリック立体）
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
    const pl = o.pl ? Float64Array.from(o.pl) : null;
    prims.push({ k, pl, q: o.q || null, e: o.e || null, c: o.c, r: o.r, h: o.h || null, mat: o.mat, pat: o.pat || null, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(o.c[0], o.c[1], o.c[2]), far: 0, dn: null });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    dot(x, y, c) { sparks.push([x, y, 0, c, 1]); },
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
      let dn = p.dn;
      if (!dn) { dn = p.dn = new Float64Array(P.length >> 2); for (let i = 0; i < P.length; i += 4) dn[i >> 2] = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz; }
      for (let i = 0; i < P.length; i += 4) {
        const den = dn[i >> 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.sqrt(P[bi] * P[bi] + P[bi + 1] * P[bi + 1] + P[bi + 2] * P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      let rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      if (p.h) {
        let a = p.h[0], b = p.h[1], c = p.h[2];
        const m = p.M;
        if (m) {
          const u = a, v = b, w = c;
          a = Math.abs(m[0]) * u + Math.abs(m[1]) * v + Math.abs(m[2]) * w;
          b = Math.abs(m[3]) * u + Math.abs(m[4]) * v + Math.abs(m[5]) * w;
          c = Math.abs(m[6]) * u + Math.abs(m[7]) * v + Math.abs(m[8]) * w;
        }
        rx = Math.min(rx, K * (a + b) + 1); ry = Math.min(ry, K * ((a + b) * 0.5 + c) + 1);
      }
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
  // 八面体の結晶（面ごとに明暗がつく）
  function gem(S, x, y, z, rx, ry, rz, mat, pat) {
    const pl = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
      const a = i / rx, b = j / ry, c = k / rz;
      pl.push([a, b, c, 1 + a * x + b * y + c * z]);
    }
    S.pl(pl, [x, y, z], Math.max(rx, ry, rz), mat, pat);
  }
  function circle(n, r, fn) {
    const p = [];
    for (let i = 0; i < n; i++) p.push(fn(Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r));
    return p;
  }

OY = 59;
const post = ramp("#413c54", 0.5), postL = ramp("#6c6684", 0.45), lawn = ramp("#6fa84a", 0.45), lawnD = ramp("#4d8a3c", 0.45), soil = ramp("#8a5c40", 0.5), path = ramp("#cbbfae", 0.4), pathD = ramp("#a2968e", 0.4);
const amber = ramp("#ff9c2e", 0.35), amberL = ramp("#ffc850", 0.25), core = flat("#fff4c0"), panel = ramp("#2c64c8", 0.5), panelL = ramp("#8cc4ff", 0.3), flower = ramp("#f47aa8", 0.4), grass = ramp("#84c050", 0.45), petalW = ramp("#fff6e0", 0.3);
function build(t, S) {
  const p = t / 48 * TAU, g = (Math.sin(p) + 1) / 2, sweep = (t % 24) * 1.8 - 21;
  const lit = g > 0.55;
  // 小道の地面
  S.box(0, 0, 2, 17, 17, 2, soil, (x, y, z, i, nz) => {
    if (nz < 0.5) return z > 2.8 ? lawnD : soil;
    const r = Math.sqrt(x * x + y * y);
    const lightR = 7 + g * 6;
    if (Math.abs(x - 7) < 7) {
      if ((y + 40) % 8 < 1.1 || Math.abs(Math.abs(x - 7) - 6.4) < 0.6) return pathD;
      return r < lightR ? amberL : path;
    }
    if (r < lightR) return r < lightR - 3 ? amberL : grass;
    return ((x * 3 + y * 5 + 300 | 0) % 11 < 2) ? lawnD : lawn;
  });
  for (const [x, y, k] of [[-12, 9, 0], [-13, -6, 1], [-7, 13, 0], [-6, -13, 1]]) {
    for (const d of [-1.6, 0, 1.6]) S.chain([[x + d, y - d, 4], [x + d * 1.8 + Math.sin(p + k * 2) * 0.6, y - d * 1.8, 8]], 1, 0.7, grass);
    S.line_(() => S.ball([x + Math.sin(p + k * 2) * 0.8, y, 9.4], 1.9, k ? flower : petalW));
  }
  // 支柱
  S.line_(() => {
    S.cyl(0, 0, 4, 6, 7.5, 7, post);
    S.cyl(0, 0, 6, 22, 4.2, 4.2, post, (x, y, z) => Math.atan2(y, x) > 1.6 ? postL : post);
    S.cyl(0, 0, 22, 24.5, 8.6, 8.6, post);
  });
  // 透明の窓
  S.line_(() => S.cyl(0, 0, 24.5, 36, 7.6, 7.6, amber, (x, y, z) => {
    const a = Math.atan2(y, x);
    for (const c of [-0.55, 0.8, 2.2]) if (Math.abs(a - c) < 0.14) return post;
    const d = Math.abs(a - 1.5) * 3.2 + Math.abs(z - 30.2) * 0.8;
    if (d < 2 + g * 2.6) return core;
    return (g > 0.4 || d < 6) ? amberL : amber;
  }));
  // 笠と太陽電池
  S.line_(() => S.cyl(0, 0, 36, 39.6, 11.6, 11.6, post));
  S.line_(() => S.cyl(0, 0, 39.6, 41.4, 9.2, 9.2, panel, (x, y, z) => {
    if (z < 40.8) return postL;
    const d = x - y * 0.4 - sweep * 0.8;
    if (Math.abs(d) < 1.8) return panelL;
    return (Math.abs((x + 30) % 4.6) < 0.8 || Math.abs((y + 30) % 4.6) < 0.8) ? panelL : panel;
  }));
  // あたたかい光
  const c = S.scr(0, 0, 30);
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * TAU + 0.31, len = 2 + Math.round(g * 3);
    if (Math.sin(a) < -0.75) continue;
    for (let j = 0; j < len; j++) {
      const r = 14 + j + g * 2;
      S.dot(Math.round(c[0] + Math.cos(a) * r), Math.round(c[1] + Math.sin(a) * r * 0.8), hx(lit ? "#ffb21f" : "#f08a24"));
    }
  }
  S.tw(t, 10, [-6, 3, 43]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return solar_garden_bollard_iso;
},
function(){
const autumn_mountain_ropeway_iso = (() => {
  // 紅葉の谷を渡るゴンドラ　12fps・48コマ（アイソメトリック立体）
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
    const pl = o.pl ? Float64Array.from(o.pl) : null;
    prims.push({ k, pl, q: o.q || null, e: o.e || null, c: o.c, r: o.r, h: o.h || null, mat: o.mat, pat: o.pat || null, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(o.c[0], o.c[1], o.c[2]), far: 0, dn: null });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    dot(x, y, c) { sparks.push([x, y, 0, c, 1]); },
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
      let dn = p.dn;
      if (!dn) { dn = p.dn = new Float64Array(P.length >> 2); for (let i = 0; i < P.length; i += 4) dn[i >> 2] = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz; }
      for (let i = 0; i < P.length; i += 4) {
        const den = dn[i >> 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.sqrt(P[bi] * P[bi] + P[bi + 1] * P[bi + 1] + P[bi + 2] * P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      let rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      if (p.h) {
        let a = p.h[0], b = p.h[1], c = p.h[2];
        const m = p.M;
        if (m) {
          const u = a, v = b, w = c;
          a = Math.abs(m[0]) * u + Math.abs(m[1]) * v + Math.abs(m[2]) * w;
          b = Math.abs(m[3]) * u + Math.abs(m[4]) * v + Math.abs(m[5]) * w;
          c = Math.abs(m[6]) * u + Math.abs(m[7]) * v + Math.abs(m[8]) * w;
        }
        rx = Math.min(rx, K * (a + b) + 1); ry = Math.min(ry, K * ((a + b) * 0.5 + c) + 1);
      }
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
  // 八面体の結晶（面ごとに明暗がつく）
  function gem(S, x, y, z, rx, ry, rz, mat, pat) {
    const pl = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
      const a = i / rx, b = j / ry, c = k / rz;
      pl.push([a, b, c, 1 + a * x + b * y + c * z]);
    }
    S.pl(pl, [x, y, z], Math.max(rx, ry, rz), mat, pat);
  }
  function circle(n, r, fn) {
    const p = [];
    for (let i = 0; i < n; i++) p.push(fn(Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r));
    return p;
  }

OY = 49; K = 0.82;
const rock = ramp("#a88a6e", 0.55), rockD = ramp("#7c6252", 0.55), soil = ramp("#8a5a3c", 0.5), moss = ramp("#c9973c", 0.45), river = ramp("#48a8d8", 0.45), foam = ramp("#d4f2ff", 0.2);
const red = ramp("#d8402e", 0.5), orange = ramp("#ee8426", 0.5), yellow = ramp("#f4bc30", 0.45), pine = ramp("#3f7a48", 0.5), trunk = ramp("#6c4430", 0.5);
const car = ramp("#e43a3a", 0.5), carD = ramp("#a8242e", 0.45), win = ramp("#bfe8ff", 0.3), steel = ramp("#b8bccc", 0.55), cable = ramp("#3a3448", 0.4);
function tree(S, x, y, z, r, c) {
  S.line_(() => S.grp(() => {
    S.cyl(x, y, z, z + 2.4, 1, 1, trunk);
    S.ell(x, y, z + 2 + r, r, r, r * 1.15, c, (px0, py0, pz0) => (((px0 * 5 + py0 * 3 + pz0 * 7 + 400) | 0) % 9 === 0) ? yellow : c);
  }));
}
function strata(x, y, z) { return ((z + Math.sin((x + y) * 0.5) * 1.4 + 40) % 6 < 1.2) ? rockD : rock; }
function build(t, S) {
  const p = t / 48 * TAU, m = -Math.cos(p) * 12;
  // 谷底と川
  S.box(0, 0, 3, 24, 19, 3, soil, (x, y, z, i, nz) => {
    const bank = x - Math.sin(y * 0.2) * 3;
    if (nz > 0.5) {
      if (Math.abs(bank) < 4.6) return ((y - t * 0.5 + 96) % 8 < 1.6 && Math.abs(bank) < 3) ? foam : river;
      return ((x * 3 + y * 7 + 500 | 0) % 7 < 2) ? orange : moss;
    }
    if (y > 18 && Math.abs(bank) < 4.6 && z > 2) return river;
    return z > 4.6 ? moss : soil;
  });
  // 両岸の崖
  for (const s of [-1, 1]) {
    S.line_(() => S.box(s * 18.5, -4, 12, 5.5, 13, 6, rock, (x, y, z, i, nz) => nz > 0.5 ? (((x * 5 + y * 3 + 500 | 0) % 8 < 2) ? orange : moss) : strata(x, y, z)));
  }
  tree(S, -19, -14, 18, 4.6, red);
  tree(S, -20, -5, 18, 3.6, yellow);
  tree(S, 20, -14, 18, 4.2, orange);
  tree(S, -10, -15, 6, 5, orange);
  tree(S, 8, -14, 6, 4.4, red);
  tree(S, -1, -16, 6, 3.6, pine);
  tree(S, -11, 6, 6, 4.2, red);
  tree(S, -18, 14, 6, 4.6, orange);
  tree(S, -9, 15, 6, 3.4, yellow);
  tree(S, 11, 10, 6, 4, yellow);
  tree(S, 19, 14, 6, 4.8, red);
  tree(S, 20, 4, 18, 3.4, yellow);
  // 支柱とロープ
  for (const s of [-1, 1]) {
    S.line_(() => {
      S.cyl(s * 20, -3, 18, 40, 1.3, 1.1, steel);
      S.box(s * 20, -0.5, 40, 1.4, 3.6, 1, steel);
    });
  }
  S.line_(() => S.chain([[-24, 2, 40.6], [24, 2, 40.6]], 0.7, 0.7, cable, null, 0.8));
  // ゴンドラ
  S.line_(() => S.chain([[m, 2, 40], [m, 2, 34]], 0.9, 0.9, cable, null, 0.8));
  S.line_(() => {
    S.box(m, 2, 27.5, 7, 5, 5.5, car, (x, y, z) => {
      if (z > 26.6 && z < 31.6) {
        if (y > 6.4) return (Math.abs(x - m) < 0.8 || Math.abs(x - m) > 5.8) ? car : win;
        if (x > m + 6.4) return Math.abs(y - 2) > 3.8 ? car : win;
      }
      return z < 23.6 ? carD : car;
    });
    S.box(m, 2, 33.6, 7.8, 5.8, 0.9, steel);
  });
  S.line([m - 3.6, 7.2, 30.4], [m - 2, 7.2, 27.8], hx("#ffffff"), 4);
  // 舞う葉
  for (let k = 0; k < 7; k++) {
    const q = ((t + k * 7) % 48) / 48;
    const s = S.scr(-18 + k * 6 + Math.sin(q * TAU + k) * 3, 12 - (k % 3) * 6, 44 - q * 34);
    const c = hx(["#e43c2c", "#f58a1e", "#ffc42e"][k % 3]), flip = (t + k * 3) % 8 < 4;
    S.dot(s[0], s[1], c);
    S.dot(s[0] + 1, s[1] + (flip ? 0 : 1), c);
    S.dot(s[0], s[1] + (flip ? -1 : 1), c);
  }
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return autumn_mountain_ropeway_iso;
},
function(){
const ice_crystal_bridge_iso = (() => {
  // 透き通る氷結晶の細橋　12fps・48コマ（アイソメトリック立体）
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
    const pl = o.pl ? Float64Array.from(o.pl) : null;
    prims.push({ k, pl, q: o.q || null, e: o.e || null, c: o.c, r: o.r, h: o.h || null, mat: o.mat, pat: o.pat || null, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(o.c[0], o.c[1], o.c[2]), far: 0, dn: null });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    dot(x, y, c) { sparks.push([x, y, 0, c, 1]); },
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
      let dn = p.dn;
      if (!dn) { dn = p.dn = new Float64Array(P.length >> 2); for (let i = 0; i < P.length; i += 4) dn[i >> 2] = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz; }
      for (let i = 0; i < P.length; i += 4) {
        const den = dn[i >> 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.sqrt(P[bi] * P[bi] + P[bi + 1] * P[bi + 1] + P[bi + 2] * P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      let rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      if (p.h) {
        let a = p.h[0], b = p.h[1], c = p.h[2];
        const m = p.M;
        if (m) {
          const u = a, v = b, w = c;
          a = Math.abs(m[0]) * u + Math.abs(m[1]) * v + Math.abs(m[2]) * w;
          b = Math.abs(m[3]) * u + Math.abs(m[4]) * v + Math.abs(m[5]) * w;
          c = Math.abs(m[6]) * u + Math.abs(m[7]) * v + Math.abs(m[8]) * w;
        }
        rx = Math.min(rx, K * (a + b) + 1); ry = Math.min(ry, K * ((a + b) * 0.5 + c) + 1);
      }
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
  // 八面体の結晶（面ごとに明暗がつく）
  function gem(S, x, y, z, rx, ry, rz, mat, pat) {
    const pl = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
      const a = i / rx, b = j / ry, c = k / rz;
      pl.push([a, b, c, 1 + a * x + b * y + c * z]);
    }
    S.pl(pl, [x, y, z], Math.max(rx, ry, rz), mat, pat);
  }
  function circle(n, r, fn) {
    const p = [];
    for (let i = 0; i < n; i++) p.push(fn(Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r));
    return p;
  }

OY = 49; K = 0.81;
const ice = ramp("#5cbcf0", 0.55), iceL = ramp("#b8ecff", 0.3), iceD = ramp("#2a70c8", 0.55), deep = ramp("#1c4a98", 0.5), snow = ramp("#f4fcff", 0.2);
function top(x) { return 26 - (x / 27) * (x / 27) * 17; }
function build(t, S) {
  const p = t / 48 * TAU, sweep = (t % 48) * 1.7 - 40;
  const pat = base => (x, y, z, i, nz) => {
    const d = x - y * 0.6 - sweep;
    if (Math.abs(d) < 1.6) return snow;
    if (nz > 0.5) {
      if (Math.abs(y) > 6.4) return snow;
      if (((x * 2 + y * 3 + 400 | 0) % 13) < 2) return snow;
      return iceL;
    }
    if (z > top(x) - 1.8) return iceL;
    if (((x - z * 0.9 + 400) % 11) < 1.4) return iceL;
    return base;
  };
  // アーチの本体
  S.grp(() => {
    for (let k = 0; k < 8; k++) {
      const x0 = -28 + k * 7, x1 = x0 + 7.05;
      const th = x => 4.6 + (x / 28) * (x / 28) * 3.4;
      const base = k % 2 ? ice : iceD;
      S.ypr(-7.5, 7.5, [[x0, top(x0) - th(x0)], [x1, top(x1) - th(x1)], [x1, top(x1)], [x0, top(x0)]], base, pat(base));
    }
  });
  // つらら
  for (const [x, len] of [[-16, 8], [-9, 5], [-2, 10], [6, 6], [13, 9], [19, 5]]) {
    const z = top(x) - 4.6 - (x / 28) * (x / 28) * 3.4;
    S.line_(() => S.cyl(x, 6, z - len, z + 0.5, 0.3, Math.min(2.4, (len + 0.5) * 0.9), iceL, (px0, py0, pz0) => Math.abs(px0 - x + 0.6) < 0.6 ? snow : iceL));
  }
  // 両端の結晶
  for (const s of [-1, 1]) {
    S.line_(() => gem(S, s * 28, -1, 14, 4.6, 4.6, 11, ice));
    S.line_(() => gem(S, s * 31, 5, 9, 3, 3, 7, iceL));
    S.line_(() => gem(S, s * 27, -8, 9, 3, 3, 6.5, iceD));
  }
  // 手すり代わりの小さな結晶
  for (const x of [-14, 0, 14]) S.line_(() => gem(S, x, -6, top(x) + 4, 2, 2, 5, iceL));
  // 流れる冷気
  for (let k = 0; k < 10; k++) {
    const q = ((t + k * 4.8) % 48) / 48, x = -26 + q * 52, y = ((k * 5) % 11) - 4;
    const s = S.scr(x, y, top(x) + 2 + Math.sin(q * TAU * 2 + k) * 1.6);
    S.puff(s[0], s[1], k % 3 === 0 ? 1 : 0);
    S.dot(s[0] - 2, s[1] - 1, hx("#8fd4f8"));
  }
  S.tw(t, 3, [-28, 0, 27]);
  S.tw(t, 19, [0, -6, top(0) + 11]);
  S.tw(t, 35, [28, 0, 26]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return ice_crystal_bridge_iso;
},
function(){
const quilted_puffer_mittens_iso = (() => {
  // 中綿入りのぷっくり手袋　12fps・48コマ（アイソメトリック立体）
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
    const pl = o.pl ? Float64Array.from(o.pl) : null;
    prims.push({ k, pl, q: o.q || null, e: o.e || null, c: o.c, r: o.r, h: o.h || null, mat: o.mat, pat: o.pat || null, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(o.c[0], o.c[1], o.c[2]), far: 0, dn: null });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    dot(x, y, c) { sparks.push([x, y, 0, c, 1]); },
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
      let dn = p.dn;
      if (!dn) { dn = p.dn = new Float64Array(P.length >> 2); for (let i = 0; i < P.length; i += 4) dn[i >> 2] = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz; }
      for (let i = 0; i < P.length; i += 4) {
        const den = dn[i >> 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.sqrt(P[bi] * P[bi] + P[bi + 1] * P[bi + 1] + P[bi + 2] * P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      let rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      if (p.h) {
        let a = p.h[0], b = p.h[1], c = p.h[2];
        const m = p.M;
        if (m) {
          const u = a, v = b, w = c;
          a = Math.abs(m[0]) * u + Math.abs(m[1]) * v + Math.abs(m[2]) * w;
          b = Math.abs(m[3]) * u + Math.abs(m[4]) * v + Math.abs(m[5]) * w;
          c = Math.abs(m[6]) * u + Math.abs(m[7]) * v + Math.abs(m[8]) * w;
        }
        rx = Math.min(rx, K * (a + b) + 1); ry = Math.min(ry, K * ((a + b) * 0.5 + c) + 1);
      }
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
  // 八面体の結晶（面ごとに明暗がつく）
  function gem(S, x, y, z, rx, ry, rz, mat, pat) {
    const pl = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
      const a = i / rx, b = j / ry, c = k / rz;
      pl.push([a, b, c, 1 + a * x + b * y + c * z]);
    }
    S.pl(pl, [x, y, z], Math.max(rx, ry, rz), mat, pat);
  }
  function circle(n, r, fn) {
    const p = [];
    for (let i = 0; i < n; i++) p.push(fn(Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r));
    return p;
  }

OY = 57; K = 0.81;
const red = ramp("#e23440", 0.5), redD = ramp("#a81c34", 0.5), fur = ramp("#fbf6ee", 0.3), furD = ramp("#e4dce8", 0.3), cord = ramp("#f2c24a", 0.45), shadow = ramp("#8a86a8", 0.3);
function mitten(S, ox, oy, side, sway, hop) {
  const u = v => [ox + v * 0.7071, oy - v * 0.7071];
  S.cyl(ox, oy, 0, 0.6, 9, 9, shadow);
  S.rot(mul(Rz(-TAU / 8), Ry(sway)), [0, 0, 6], [ox, oy, hop]);
  const quilt = (x, y, z) => {
    const a = ((x + z * 0.9 + 200) % 6.4), b = ((x - z * 0.9 + 200) % 6.4);
    return (a < 0.85 || b < 0.85) ? redD : red;
  };
  // 親指
  S.line_(() => S.chain([[-side * 7, 1, 16], [-side * 11, 2, 20], [-side * 12.5, 2, 25]], 4.6, 3.8, red, quilt, 1));
  // 本体
  S.line_(() => S.ell(0, 0, 24, 11, 8, 15, red, quilt));
  // ふわふわの袖口
  S.line_(() => S.grp(() => {
    S.cyl(0, 0, 4, 12, 8.6, 8.6, fur);
    for (const z of [5, 11]) for (let k = 0; k < 14; k++) {
      const a = k / 14 * TAU + (z > 8 ? 0.22 : 0);
      S.ball([Math.cos(a) * 8.4, Math.sin(a) * 6.8, z], 2.7, (k % 3 === 0) ? furD : fur);
    }
  }));
  S.end();
}
function build(t, S) {
  const p = t / 48 * TAU, s = Math.sin(p * 2) * 0.16;
  const h1 = Math.max(0, Math.sin(p * 2)) * 2.4, h2 = Math.max(0, -Math.sin(p * 2)) * 2.4;
  // つなぎひも
  S.chain([[-12, 12, 8], [-9, 5, 2], [0, -1, 1.4], [5, -9, 2], [12, -12, 8]], 1.2, 1.2, cord, null, 0.9);
  mitten(S, -12, 12, -1, s, h1);
  mitten(S, 12, -12, 1, s, h2);
  S.tw(t, 6, [-5, 5, 46]);
  S.tw(t, 30, [6, -6, 46]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return quilted_puffer_mittens_iso;
},
function(){
const iced_yuzu_honey_tea_iso = (() => {
  // 輪切りゆずの蜂蜜アイス茶　12fps・48コマ（アイソメトリック立体）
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
    const pl = o.pl ? Float64Array.from(o.pl) : null;
    prims.push({ k, pl, q: o.q || null, e: o.e || null, c: o.c, r: o.r, h: o.h || null, mat: o.mat, pat: o.pat || null, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(o.c[0], o.c[1], o.c[2]), far: 0, dn: null });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    dot(x, y, c) { sparks.push([x, y, 0, c, 1]); },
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
      let dn = p.dn;
      if (!dn) { dn = p.dn = new Float64Array(P.length >> 2); for (let i = 0; i < P.length; i += 4) dn[i >> 2] = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz; }
      for (let i = 0; i < P.length; i += 4) {
        const den = dn[i >> 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.sqrt(P[bi] * P[bi] + P[bi + 1] * P[bi + 1] + P[bi + 2] * P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      let rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      if (p.h) {
        let a = p.h[0], b = p.h[1], c = p.h[2];
        const m = p.M;
        if (m) {
          const u = a, v = b, w = c;
          a = Math.abs(m[0]) * u + Math.abs(m[1]) * v + Math.abs(m[2]) * w;
          b = Math.abs(m[3]) * u + Math.abs(m[4]) * v + Math.abs(m[5]) * w;
          c = Math.abs(m[6]) * u + Math.abs(m[7]) * v + Math.abs(m[8]) * w;
        }
        rx = Math.min(rx, K * (a + b) + 1); ry = Math.min(ry, K * ((a + b) * 0.5 + c) + 1);
      }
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
  // 八面体の結晶（面ごとに明暗がつく）
  function gem(S, x, y, z, rx, ry, rz, mat, pat) {
    const pl = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
      const a = i / rx, b = j / ry, c = k / rz;
      pl.push([a, b, c, 1 + a * x + b * y + c * z]);
    }
    S.pl(pl, [x, y, z], Math.max(rx, ry, rz), mat, pat);
  }
  function circle(n, r, fn) {
    const p = [];
    for (let i = 0; i < n; i++) p.push(fn(Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r));
    return p;
  }

OY = 59; K = 0.91;
const glass = ramp("#cfeaf6", 0.4), glassL = ramp("#f4fdff", 0.15), tea = ramp("#f0a81c", 0.45), teaL = ramp("#ffcb45", 0.3), teaD = ramp("#c47c10", 0.45);
const rind = ramp("#f8c414", 0.35), pith = ramp("#fff6c8", 0.2), pulp = ramp("#ffe45a", 0.25), ice = ramp("#fff1c0", 0.3), bubble = flat("#fff8d8"), straw = ramp("#4ea86a", 0.5), coaster = ramp("#b0743c", 0.5), mint = ramp("#56a844", 0.5), coasterL = ramp("#dca468", 0.4);
const R = 17;
// 輪切り：中心からのずれ(u, v)を受け取り、色を返す
function slice(u, v, r) {
  const d = Math.sqrt(u * u + v * v);
  if (d > r) return null;
  if (d > r - 1.3) return rind;
  if (d > r - 2.5 || d < 1.2) return pith;
  const a = ((Math.atan2(v, u) % (TAU / 7)) + TAU / 7) % (TAU / 7);
  return a * d < 1 ? pith : pulp;
}
function build(t, S) {
  const p = t / 48 * TAU, v1 = Math.sin(p) * 2, v2 = Math.sin(p + 2.2) * 2;
  S.cyl(0, 0, 0, 2.4, 21, 21, coaster, (x, y, z) => { const r = Math.sqrt(x * x + y * y); return (z > 2 && r > 18.6 && r < 19.8) ? coasterL : coaster; });
  const Z0 = 2.4, Z1 = 46, LV = 39;
  S.tube(0, 0, Z0, Z1, R - 2.5, R, 1.6, LV, glass, (x, y, z, inside, nz) => {
    const r = Math.sqrt(x * x + y * y), a = Math.atan2(y, x);
    if (inside) {
      if (nz > 0.9) return (Math.sin(x * 0.5 + p * 2) + Math.sin(y * 0.6 - p * 2) > 1.1) ? pulp : teaL;
      return glass;
    }
    if (nz > 0.9) return glassL;
    if (Math.abs(a - 1.92) < 0.075 && z > 8 && z < 38) return glassL;
    if (Math.abs(a + 0.34) < 0.06 && z > 10) return glassL;
    if (z > LV + 1.2) return glass;
    if (z > LV - 0.6) return pulp;
    if (z < 6) return glassL;
    // 正面のゆず
    let c = slice((a - 1.2) * R, z - 17 - v1, 8.6);
    if (c) return c;
    c = slice((a - 0.25) * R, z - 30 - v2, 7.4);
    if (c) return c;
    // 泡
    const u = a * R;
    for (let k = 0; k < 7; k++) {
      const bz = 7 + ((t * (k % 2 ? 2 : 1) * 0.667 + k * 9.3) % 32);
      const bu = -8 + ((k * 11.7) % 44);
      const du = u - bu - Math.sin(bz * 0.6) * 0.8, dz = z - bz;
      if (du * du + dz * dz < (k % 3 ? 1.1 : 2.4)) return bubble;
    }
    if (z > 31) return teaL;
    if (z < 14) return teaD;
    return tea;
  });
  // 縁
  S.grp(() => S.chain(circle(40, R - 0.5, (c, s) => [c, s, Z1 + 0.3]).concat([[R - 0.5, 0, Z1 + 0.3]]), 1.1, 1.1, glassL, null, 1.6), true);
  // 氷
  for (const [x, y, k, a] of [[-6, -4, 0, 0.4], [6, 2, 2.1, -0.5], [-3, 8, 4.2, 0.9]]) {
    const z = LV + 1.4 + Math.sin(p + k) * 1.8;
    S.rot(mul(Rz(a + Math.sin(p + k) * 0.15), Rx(0.18)), [x, y, z]);
    S.line_(() => S.box(x, y, z, 4.2, 4.2, 3.8, ice, (px0, py0, pz0) => (px0 - x > 2.6 && pz0 - z > 2.2) || (py0 - y > 2.8 && pz0 - z > 2.4) ? glassL : ice));
    S.end();
  }
  // ストロー
  S.line_(() => S.chain([[2, -6, LV], [7, -11, 52], [11, -14, 58]], 1.7, 1.7, straw, null, 1));
  // 縁にさした輪切り
  S.line_(() => S.ypr(12.4, 15, circle(22, 10, (c, s) => [-10 + c, Z1 + 3 + s]), rind, (x, y, z) => slice(x + 10, z - Z1 - 3, 10.1) || rind));
  S.line_(() => S.ell(5, 4, LV + 6, 4, 2.4, 1.4, mint));
  S.tw(t, 12, [-15, 9, 34]);
  S.tw(t, 36, [14, 10, 20]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return iced_yuzu_honey_tea_iso;
},
function(){
const balsa_glider_plane_iso = (() => {
  // 軽木のゴム飛ばし飛行機  12fps
  const SC = 1;
  const PAL = {"K":"#251728","w0":"#a97445","w1":"#d9ac73","w2":"#fff1d2","r0":"#8d2428","r1":"#d93832","r2":"#ff7d66","y":"#ffe073","b":"#f0cf7b","s":"#ffffff","g":"#b8edff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 24, z = Math.sin(t * Math.PI / 12) * 3.5;
    // Far wing (upper back)
    box(-6, -24, 4 + z, 11, 20, 2, C.w2, C.w1, C.w0);
    box(-2, -23, 5 + z, 4, 18, 1.5, C.r1, C.r0, C.r0);
    // Tail stabilizer + fin
    box(-22, -10, 4 + z, 6, 20, 1.8, C.w2, C.w1, C.w0);
    box(-22, -1.5, 5 + z, 6, 3, 10, C.r2, C.r1, C.r0);
    // Balsa fuselage stick + twisted yellow rubber band
    box(-22, -2, 2 + z, 44, 4, 4, C.w2, C.w1, C.w0);
    line(...proj(-18, 1.5, 1 + z), ...proj(18, 1.5, 1 + z), C.y, 1.0);
    // Near swept wing
    box(-6, 3, 4 + z, 12, 22, 2, C.w2, C.w1, C.w0);
    box(-2, 4, 5 + z, 4.5, 20, 1.5, C.r2, C.r1, C.r0);
    // Nose block & spinning isometric propeller
    box(21, -2.5, 1.5 + z, 4, 5, 5, C.r2, C.r1, C.r0);
    const pC = proj(27, 0, 4 + z), sp = (t / 24) * Math.PI * 8;
    for (let k = 0; k < 2; k++) {
      const a = sp + k * Math.PI;
      capsule(pC[0], pC[1], pC[0] + Math.sin(a) * 4, pC[1] + Math.cos(a) * 11, 1.4, C.b);
    }
    ellipse(pC[0], pC[1], 1.8, 1.8, C.s);
    outline(C.K);

    return flush();
  };
})();
return balsa_glider_plane_iso;
},
function(){
const fencing_scoring_box_iso = (() => {
  // フェンシングの得点ランプ器  12fps
  const SC = 1;
  const PAL = {"K":"#1e1824","d0":"#1f2333","d1":"#353d54","d2":"#566180","m0":"#64728f","m1":"#cad8ed","r0":"#6e161c","r1":"#d93632","r2":"#ff8a7a","g0":"#0f4729","g1":"#23bf5e","g2":"#a8ffad","W":"#ffffff","y":"#ffe066"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 36, hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    // Feet
    box(-18, 10, -14, 7, 6, 4, C.m1, C.m0, C.d0);
    box(11, 10, -14, 7, 6, 4, C.m1, C.m0, C.d0);
    // Main isometric scoring console casing
    box(-21, -12, -10, 42, 24, 22, C.d2, C.d1, C.d0, C.m0);
    // Top mini amber indicator box
    box(-5, -5, 12, 10, 8, 4, C.m1, C.y, C.d0);
    // Left red lamp housing on isometric front (+v) face
    const lC = proj(-10, 12, 1), rC = proj(10, 12, 1);
    ellipse(lC[0], lC[1], 7.5, 8.2, C.m1);
    ellipse(lC[0], lC[1], 5.6, 6.2, (x, y, u, v) => u + v < -0.25 ? C.r2 : u + v < 0.35 ? C.r1 : C.r0);
    // Right green lamp housing (flashes brightly!)
    ellipse(rC[0], rC[1], 7.5, 8.2, C.m1);
    ellipse(rC[0], rC[1], 5.6, 6.2, (x, y, u, v, d) => hit ? (d < 0.45 ? C.W : C.g2) : (u + v < -0.2 ? C.g1 : C.g0));
    outline(C.K);
    if (hit) { sparkle(rC[0] + 6, rC[1] - 12, 4, C.W, C.g2); sparkle(rC[0] + 13, rC[1] - 2, 3, C.W, C.y); }

    return flush();
  };
})();
return fencing_scoring_box_iso;
},
function(){
const stained_glass_moon_charm_iso = (() => {
  // 三日月のステンド飾り  12fps
  const SC = 1.18;
  const PAL = {"K":"#1a1526","b0":"#162d75","b1":"#2368cc","b2":"#5eb8ff","b3":"#c2f0ff","i0":"#35268a","i1":"#6e5cd9","g0":"#9e6b20","g1":"#ffe066","W":"#ffffff"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48, sw = Math.sin(t * Math.PI / 24) * 3.0;
    // Hanging brass chain at top
    cyl(0, 0, 26, 30, 3.2, C.g1, C.g1, C.g0, C.g0);
    line(...proj(0, 0, 26), ...proj(sw * 0.4, 0, 18), C.g1, 1.0);
    // Extruded 3D isometric crescent moon (visible thickness & stained-glass facets!)
    for (let z = -12; z <= 18; z++) {
      const zp = z / 15;
      if (Math.abs(zp) > 1.05) continue;
      for (let u = -18; u <= 18; u++) {
        const d1 = Math.hypot(u + 2, z - 3), d2 = Math.hypot(u - 6, z - 6);
        if (d1 <= 17 && d2 >= 12.2) {
          const seg = Math.floor((Math.atan2(z - 3, u + 2) + Math.PI) / 0.72);
          const lead = Math.abs(((Math.atan2(z - 3, u + 2) + Math.PI) % 0.72) - 0.36) > 0.31;
          const col = lead ? C.K : (seg % 3 === 0 ? C.b2 : seg % 3 === 1 ? C.i1 : C.b1);
          // Back extruded thickness (dark blue bevel)
          rpx(...proj(u + sw, -3, z), C.b0);
          rpx(...proj(u + sw, -1, z), C.b0);
          rpx(...proj(u + sw, 1, z), col);
        }
      }
    }
    // Dangling golden star charm inside hollow
    const st = proj(6 + sw, 1, 2);
    sparkle(st[0], st[1], 4, C.g1, C.g0); px(st[0], st[1], C.W);
    outline(C.K);
    if (Math.sin(t * Math.PI / 12) > 0.3) sparkle(...proj(-12 + sw, 2, 11), 3, C.W, C.b3);

    return flush();
  };
})();
return stained_glass_moon_charm_iso;
},
function(){
const wooden_rain_wheel_iso = (() => {
  // 砂が鳴る回転木製ドラム  12fps
  const SC = 1;
  const PAL = {"K":"#261820","w0":"#5e311d","w1":"#9c5630","w2":"#e09e62","g0":"#648ca8","g1":"#d9f5ff","s0":"#d1a34b","s1":"#ffe078","c0":"#35a6db","c1":"#b8f2ff","m":"#f0ca59"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 48, ang = (t / 48) * Math.PI * 2;
    // Wooden drum lying cleanly on 2:1 isometric plane!
    cyl(0, 0, -9, 5, 22, C.w2, C.w2, C.w1, C.w0);
    // Recessed glass top showing rotating wood spokes & falling beads
    const tc = proj(0, 0, 5.5);
    ellipse(tc[0], tc[1], 17.5, 8.8, (x, y, u, v) => (u + v < -0.5) ? C.g1 : C.g0);
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2;
      line(tc[0], tc[1], tc[0] + Math.cos(a) * 16, tc[1] + Math.sin(a) * 8, C.w1, 1.3);
    }
    ellipse(tc[0], tc[1], 4, 2, C.w2);
    for (let i = 0; i < 12; i++) {
      const a = ang * 1.4 + i * 0.55, r = 5 + ((i * 3 + t) % 10);
      rpx(tc[0] + Math.cos(a) * r, tc[1] + Math.sin(a) * r * 0.45, i % 2 === 0 ? C.s1 : C.c1);
    }
    outline(C.K);
    const p1 = (t % 24) / 24;
    if (p1 < 0.85) ring(tc[0], tc[1], 23 + p1 * 7, 11.5 + p1 * 3.5, 0.7, C.c0, 0, Math.PI * 2);

    return flush();
  };
})();
return wooden_rain_wheel_iso;
},
function(){
const braided_hemp_cord_iso = (() => {
  // 撚り合わせた太い麻紐巻き  12fps
  const SC = 1;
  const PAL = {"K":"#261b18","h0":"#5e4028","h1":"#9c7244","h2":"#dbb884","h3":"#f5e2c1"};

  const SZ = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Int16Array(SZ * SZ);
  const pal32 = Object.values(PAL).map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const C = {};
  Object.keys(PAL).forEach((k, i) => { C[k] = i + 1; });

  function clear() { buf.fill(0); }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < SZ && yi >= 0 && yi < SZ && c > 0) buf[yi * SZ + xi] = c;
  }
  function rpx(x, y, c) { px(Math.round(x), Math.round(y), c); }
  // True 2:1 isometric projection: u -> down-right (+2,+1), v -> down-left (-2,+1), z -> up (0,-1).
  function proj(u, v, z, ox, oy) {
    const cx = ox === undefined ? 41 : ox, cy = oy === undefined ? 46 : oy;
    return [cx + (u - v) * 0.90 * SC, cy + (u + v) * 0.45 * SC - (z || 0) * SC];
  }
  function poly(pts, fn) {
    let minY = SZ, maxY = -1, minX = SZ, maxX = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0]; if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1]; if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    minX = Math.max(0, Math.floor(minX)); maxX = Math.min(SZ - 1, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(SZ - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) { const c = typeof fn === "function" ? fn(x, y) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function line(x0, y0, x1, y1, c, r) {
    const rad = r || 0, dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, fx = Math.round(x0 + dx * t), fy = Math.round(y0 + dy * t);
      if (rad <= 0) px(fx, fy, c);
      else {
        const rr = rad * rad;
        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++)
            if (ox * ox + oy * oy <= rr + 0.15) px(fx + ox, fy + oy, c);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const minX = Math.max(0, Math.floor(cx - rx - 1)), maxX = Math.min(SZ - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1)), maxY = Math.min(SZ - 1, Math.ceil(cy + ry + 1));
    for (let y = minY; y <= maxY; y++) {
      const v = (y - cy) / ry;
      for (let x = minX; x <= maxX; x++) {
        const u = (x - cx) / rx, d2 = u * u + v * v;
        if (d2 <= 1) { const c = typeof fn === "function" ? fn(x, y, u, v, Math.sqrt(d2)) : fn; if (c) px(x, y, c); }
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SZ - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SZ - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / l2));
        const dx = x - (x0 + vx * t), dy = y - (y0 + vy * t), d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof fn === "function" ? fn(x, y, t, d / (r || 1), dx / (r || 1), dy / (r || 1)) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, fn, a0, a1) {
    const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1;
    const steps = Math.max(24, Math.ceil((s1 - s0) * Math.max(rx, ry) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const a = s0 + (s1 - s0) * (i / steps);
      const fx = cx + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const c = typeof fn === "function" ? fn(a, i / steps, fx, fy) : fn;
      if (c) { if (thick <= 0.6) rpx(fx, fy, c); else ellipse(fx, fy, thick, thick, c); }
    }
  }
  function box(u0, v0, z0, du, dv, dz, cTop, cLeft, cRight, cEdge) {
    const p = (u, v, z) => proj(u, v, z);
    const t00 = p(u0, v0, z0 + dz), t10 = p(u0 + du, v0, z0 + dz), t11 = p(u0 + du, v0 + dv, z0 + dz), t01 = p(u0, v0 + dv, z0 + dz);
    const b10 = p(u0 + du, v0, z0), b11 = p(u0 + du, v0 + dv, z0), b01 = p(u0, v0 + dv, z0);
    // Left-front face (+v side) -> mid lit
    poly([t01, t11, b11, b01], cLeft);
    // Right-front face (+u side) -> deepest shadow
    poly([t10, t11, b11, b10], cRight);
    // Top face (+z side) -> brightest!
    poly([t00, t10, t11, t01], cTop);
    if (cEdge) {
      line(t01[0], t01[1], t11[0], t11[1], cEdge, 0);
      line(t11[0], t11[1], t10[0], t10[1], cEdge, 0);
      line(t11[0], t11[1], b11[0], b11[1], cEdge, 0);
    }
  }
  function cyl(u, v, z0, z1, r, cTop, cLeft, cMid, cRight) {
    const rr = r * SC, b = proj(u, v, z0), t = proj(u, v, z1), ry = rr * 0.50;
    for (let y = Math.round(b[1]); y >= Math.round(t[1]); y--) {
      for (let x = Math.floor(b[0] - rr); x <= Math.ceil(b[0] + rr); x++) {
        const uu = (x - b[0]) / rr;
        const botY = b[1] + Math.sqrt(Math.max(0, 1 - uu * uu)) * ry;
        if (y > botY) continue;
        const col = uu < -0.35 ? cLeft : uu < 0.35 ? cMid : cRight;
        px(x, y, typeof col === "function" ? col(x, y, uu, (y - t[1]) / Math.max(1, b[1] - t[1])) : col);
      }
    }
    ellipse(t[0], t[1], rr, ry, cTop);
  }
  function dome(u, v, z, r, h, fn) {
    const rr = r * SC, hh = h * SC, c = proj(u, v, z), ry = rr * 0.50;
    for (let y = Math.round(c[1] + ry); y >= Math.round(c[1] - hh); y--) {
      const vv = (c[1] - y) / hh;
      if (vv < -0.5 || vv > 1) continue;
      const rad = rr * Math.sqrt(Math.max(0, 1 - Math.max(0, vv) * Math.max(0, vv)));
      for (let x = Math.floor(c[0] - rad); x <= Math.ceil(c[0] + rad); x++) {
        const uu = (x - c[0]) / Math.max(1, rad);
        const col = fn(x, y, uu, vv);
        if (col) px(x, y, col);
      }
    }
  }
  function sphere(u, v, z, r, fn) {
    const c = proj(u, v, z);
    ellipse(c[0], c[1], r * SC, r * SC, fn);
  }
  // Extrude any tilted 2D vertical-standing emblem on the left-front face with crisp 3D depth!
  function plaque(u0, v0, z0, thick, w, h, fnFront, cTop, cSide) {
    const p = (u, v, z) => proj(u, v, z);
    const f0 = p(u0, v0, z0 + h), f1 = p(u0 + w, v0, z0 + h), f2 = p(u0 + w, v0, z0), f3 = p(u0, v0, z0);
    const b0 = p(u0, v0 - thick, z0 + h), b1 = p(u0 + w, v0 - thick, z0 + h), b2 = p(u0 + w, v0 - thick, z0);
    poly([f0, f1, b1, b0], cTop);
    poly([f1, b1, b2, f2], cSide);
    poly([f0, f1, f2, f3], (x, y) => {
      const px0 = x - f3[0], py0 = y - f3[1];
      const u = px0 / Math.max(1, f2[0] - f3[0]);
      const z = (f0[1] - (y - u * (f2[1] - f3[1]))) / Math.max(1, f3[1] - f0[1]);
      return fnFront(x, y, u, Math.max(0, Math.min(1, z)));
    });
  }
  function sparkle(cx, cy, r, core, glow) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(0, r - 2) ? core : glow;
      px(xi + i, yi, c); px(xi, yi + i, c);
    }
    if (r >= 2) { px(xi - 1, yi - 1, glow); px(xi + 1, yi - 1, glow); px(xi - 1, yi + 1, glow); px(xi + 1, yi + 1, glow); }
  }
  const tmp = new Uint8Array(SZ * SZ);
  function outline(col) {
    tmp.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      const r = y * SZ;
      for (let x = 1; x < SZ - 1; x++) {
        const i = r + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - SZ] || buf[i + SZ])) tmp[i] = 1;
      }
    }
    for (let i = 0; i < SZ * SZ; i++) if (tmp[i]) buf[i] = col;
  }
  function flush() {
    for (let i = 0; i < SZ * SZ; i++) { const v = buf[i]; out[i] = v ? pal32[v - 1] : 0; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    clear();

    const t = frame % 40, sw = Math.sin(t * Math.PI / 20) * 3.0;
    for (let layer = 0; layer < 3; layer++) {
      const z = -9 + layer * 8.5, rx = 20 - layer * 1.2, ry = 10 - layer * 0.6;
      const c = proj(0, 0, z);
      for (let i = 0; i <= 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        if (Math.sin(a) < -0.15 && layer < 2) continue;
        const tw = Math.sin(a * 14 + layer * 1.8);
        ellipse(c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry, 4.8, 4.2, (x, y, u, v) =>
          v > 0.35 ? C.h0 : tw > 0.3 ? C.h3 : tw > -0.3 ? C.h2 : C.h1
        );
      }
    }
    const cTop = proj(0, 0, 8); ellipse(cTop[0], cTop[1], 11, 5.5, C.h0);
    // Unraveling loose tail curving right on ground plane
    const t0 = proj(16, 12, -9), t1 = proj(24 + sw * 0.5, 22, -9);
    capsule(t0[0], t0[1], t1[0], t1[1], 3.2, (x, y, u, nd, dx, dy) => dy < 0 ? C.h3 : C.h1);
    outline(C.K);

    return flush();
  };
})();
return braided_hemp_cord_iso;
}
]);
