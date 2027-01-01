window.pixelBatch("9621-iso",[
function(){
const dev_usb_cable_iso = (() => {
  // USB充電ケーブル　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  OY = 40; K = 0.92;
  const cable = ramp("#e2e6f4", 0.62), pulseC = ramp("#8fdcff", 0.3), shell = ramp("#f1f2fa", 0.4);
  const metal = ramp("#aab6cc", 0.55), band = ramp("#6c7394", 0.5), hole = flat("#3a3450");
  const blue = hx("#2fb2ff"), blueL = hx("#c4efff");
  function build(t, S) {
    const p = t / 48;
    const loops = [[0, 0, 19.5, 2.4, 0], [0.4, 0.4, 13.4, 2.4, 0.33], [1.4, -1, 16.6, 6.6, 0.66]];
    for (const [cx, cy, r, z, ph] of loops) {
      const pts = [];
      for (let i = 0; i <= 32; i++) pts.push([cx + Math.cos(i / 32 * TAU) * r, cy + Math.sin(i / 32 * TAU) * r, z]);
      S.line_(() => S.chain(pts, 2.2, 2.2, u => ((u + ph - p * 2 + 4) % 1) < 0.07 ? pulseC : cable, null, 1.45));
    }
    // 束ねるバンド
    S.line_(() => S.chain([[-24, -3.5, 1], [-22.5, -3.3, 9], [-18, -2.6, 10.5], [-13, -2, 8], [-12, -1.8, 2]], 1.7, 1.7, band, null, 0.9));
    // 右手前の端子（x方向）
    S.line_(() => {
      S.chain([[18.5, -2, 2.6], [21, 2, 2.8], [23, 4, 3]], 2.1, 2.1, cable, null, 1.1);
      S.grp(() => S.xpr(22.5, 30.5, rrect(4, 3.4, 4.6, 3.6, 2.8), shell, x => x < 24 ? band : shell));
      S.grp(() => S.xpr(30.5, 36.5, rrect(4, 3.4, 3.4, 2, 1.8), metal, (x, y, z) => x > 36.4 && Math.abs(y - 4) < 2.1 && Math.abs(z - 3.4) < 0.8 ? hole : metal));
    });
    // 左手前の端子（y方向）
    S.line_(() => {
      S.chain([[-2, 18.5, 2.6], [2, 21, 2.8], [4, 23, 3]], 2.1, 2.1, cable, null, 1.1);
      S.grp(() => S.ypr(22.5, 30.5, rrect(4, 3.4, 4.6, 3.6, 2.8), shell, (x, y) => y < 24 ? band : shell));
      S.grp(() => S.ypr(30.5, 36.5, rrect(4, 3.4, 3.4, 2, 1.8), metal, (x, y, z) => y > 36.4 && Math.abs(x - 4) < 2.1 && Math.abs(z - 3.4) < 0.8 ? hole : metal));
    });
    // 通電の光粒
    for (let k = 0; k < 3; k++) {
      const a = ((t + k * 8) % 24) / 24;
      for (const q of [[37.5 + a * 1.5, 4 - a * 3, 4 + a * 12], [4 - a * 3, 37.5 + a * 1.5, 4 + a * 12]]) {
        const s = S.scr(q[0], q[1], q[2]);
        S.dot(s[0], s[1], blueL);
        if (a < 0.66) { S.dot(s[0] - 1, s[1], blue); S.dot(s[0] + 1, s[1], blue); S.dot(s[0], s[1] - 1, blue); S.dot(s[0], s[1] + 1, blue); }
      }
    }
    S.tw(t, 6, [-8, -18, 9], blue);
    S.tw(t, 30, [14, -13, 9], blue);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_usb_cable_iso;
},
function(){
const dev_micro_sd_card_iso = (() => {
  // microSDカード　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  OX = 48; OY = 54;
  const R5 = (...a) => a.map(hx);
  const body = R5("#0f0d17", "#191624", "#211e30", "#2c2840", "#4a4568"), bodyL = R5("#2a2640", "#3b3658", "#4c4670", "#625b8c", "#8a83b4"), red = ramp("#dc3440"), redL = ramp("#ff8a82", 0.3);
  const gold = ramp("#eab03a"), goldL = ramp("#ffe9a0", 0.3), silver = ramp("#c4c8de"), groove = flat("#171424");
  function build(t, S) {
    const p = t / 48, bob = Math.sin(p * TAU) * 1.4;
    const sweep = -62 + p * 124;
    const face = (x, y, z) => {
      if (z < 1.9) return body;
      const lit = Math.abs(x + y * 0.8 - sweep) < 2.6 || Math.abs(x + y * 0.8 - sweep - 6) < 0.9;
      if (y > -19 && y < -8.5 && x > -13.5 && x < 10) {
        const u = (x + 13.5) % 2.95, short = Math.floor((x + 13.5) / 2.95) % 3 === 1;
        if (u > 0.8 && (!short || y < -11)) return lit ? goldL : gold;
        return groove;
      }
      const v = y + x * 0.34;
      if (v > -4 && v < 3) return lit ? redL : red;
      if (v >= 3 && v < 4.4) return silver;
      if (y > 8 && y < 17.5 && x > -13 && x < 9) {
        const d = Math.hypot(x + 7.5, y - 12.8);
        if (d > 2 && d < 3.8) return silver;
        if (x > -1 && x < 7 && (Math.abs(y - 11) < 0.9 || Math.abs(y - 14.6) < 0.9)) return silver;
      }
      return lit ? bodyL : body;
    };
    S.rot(Rx(-0.92), [0, 21, 0], [0, 0, 2 + bob]);
    S.grp(() => {
      S.vpr(-2, 2, [[-16, -20], [-14.5, -21.5], [9.5, -21.5], [12, -19], [12, 21], [-14, 21], [-16, 19]], body, face);
      S.vpr(-2, 2, [[11.5, -6], [12, -6], [16, -2], [16, 19], [14, 21], [11.5, 21]], body, face);
      S.vpr(-2, 2, [[11.5, -13.5], [15, -12.5], [15, -9], [11.5, -8]], body, face);
    });
    S.line([-15, -21.4, 2.2], [9, -21.4, 2.2], hx("#8d87b4"), 3);
    S.line([-15.8, -19.5, 2.2], [-15.8, 18.5, 2.2], hx("#8d87b4"), 3);
    S.tw(t, 6, [11, -19, 4], hx("#ffe36b"));
    S.tw(t, 24, [-18, 8, 4], hx("#7fd4ff"));
    S.tw(t, 37, [17, 14, 4], hx("#ffe36b"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_micro_sd_card_iso;
},
function(){
const dev_wireless_keyboard_iso = (() => {
  // 白い薄型キーボード　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  OY = 43;
  const shellK = ramp("#dfe2f0", 0.45), deck = ramp("#7d82a2", 0.45), cap = ramp("#f6f7fd", 0.34);
  const glow = ramp("#62d6ff", 0.35), edge = ramp("#9096b4", 0.5), side = ramp("#8f95b6", 0.5), sideG = ramp("#2486c8", 0.5);
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 2.5],
    [2, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.25, 1.25, 1.25, 4.75, 1.25, 1.25, 1]
  ];
  const taps = [[2, 2], [1, 7], [3, 4], [4, 3], [2, 6], [1, 3], [3, 7], [2, 9]];
  function build(t, S) {
    const hitK = taps[Math.floor(t / 6) % 8], phase = t % 6;
    S.rot(Rx(-0.11), [0, 10, 0], [0, 0, 0]);
    S.grp(() => S.vpr(0, 3.6, rrect(0, 0, 23.5, 11.5, 3), shellK, (x, y, z) => z > 3.5 ? (Math.abs(x) < 22 && Math.abs(y) < 10.2 ? deck : shellK) : z < 1.3 ? edge : shellK));
    const unit = 43.2 / 12;
    rows.forEach((row, j) => {
      let u = 0;
      row.forEach((w, i) => {
        const on = hitK[0] === j && hitK[1] === i && phase < 5;
        const h = on ? (phase < 3 ? 0.3 : 0.7) : 1.4;
        const cx = -21.6 + (u + w / 2) * unit, cy = -8 + j * 4;
        S.box(cx, cy, 3.6 + h / 2, w * unit / 2 - 0.65, 1.3, h / 2, cap, (x, y, z, i, nz) => nz > 0.5 ? (on ? glow : cap) : (on ? sideG : side));
        if (on) {
          S.rays([cx, cy, 8], 3, 3 + (phase < 3 ? 1 : 0), hx("#39bdfa"));
        }
        u += w;
      });
    });
    S.stamp([20, -10.8, 4.2], ["gg"], { g: hx((t % 24) < 16 ? "#4de88a" : "#2a8a5c") }, 4);
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_wireless_keyboard_iso;
},
function(){
const dev_drawing_tablet_iso = (() => {
  // ペンタブレット板　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  OY = 47;
  const R5 = (...a) => a.map(hx);
  const tab = R5("#0f0d17", "#191624", "#23202f", "#2e2a3e", "#4a4568"), area = R5("#0a0d18", "#101424", "#161c30", "#1c243e", "#303b62");
  const rim = ramp("#4e4a6c", 0.45), keyc = ramp("#6c688e", 0.45);
  const pen = R5("#1c1a26", "#2c2a3a", "#46435a", "#66627e", "#9a96b4"), tipm = ramp("#cfd4e6"), btn = ramp("#2f9cf5"), ledOn = ramp("#7fe0ff", 0.2), ledOff = ramp("#2a7fd8", 0.4);
  const ink = hx("#57d4ff"), inkD = hx("#2e86d6");
  const path = s => [-8 + 21 * s, 2.5 + Math.sin(s * TAU * 1.25) * 5.5];
  function build(t, S) {
    const p = t / 48;
    S.grp(() => S.vpr(0, 3.6, rrect(0, 0, 20.5, 14.5, 3), tab, (x, y, z) => {
      if (z < 3.5) return z > 2.4 ? rim : tab;
      if (x > -12 && x < 18 && y > -11.5 && y < 11.5) {
        if (x > -10.9 && x < 16.9 && y > -10.4 && y < 10.4) return area;
        return rim;
      }
      if (x > -18.5 && x < -14.5) for (const c of [-9, -4.5, 0]) if (Math.abs(y - c) < 1.6) return keyc;
      if (Math.hypot(x + 16.5, y - 6.5) < 2.8) return Math.hypot(x + 16.5, y - 6.5) < 1.2 ? tab : keyc;
      return tab;
    }));
    const drawing = t < 36, s = drawing ? t / 35 : 1 - (t - 36) / 12;
    const upto = drawing ? s : t < 44 ? 1 : 0;
    for (let i = 0; i < Math.round(upto * 36); i++) {
      const a = path(i / 36), b = path((i + 1) / 36);
      S.line([a[0], a[1], 3.8], [b[0], b[1], 3.8], ink, 2.5);
      S.line([a[0], a[1] + 1.2, 3.8], [b[0], b[1] + 1.2, 3.8], inkD, 2.5);
    }
    const q = path(s), lift = drawing ? 0.2 : Math.sin((t - 36) / 12 * Math.PI) * 4;
    const sway = Math.sin(p * TAU * 2) * 0.07;
    let d = [0.34 + sway, -0.58, 0.74 - sway];
    const l = Math.hypot(d[0], d[1], d[2]);
    d = d.map(v => v / l);
    const at = k => [q[0] + d[0] * k, q[1] + d[1] * k, 3.8 + lift + d[2] * k];
    S.line_(() => {
      S.chain([at(0), at(4.5)], 0.6, 2, tipm, null, 0.5);
      S.chain([at(4.5), at(25)], 2.3, 2.3, u => u > 0.13 && u < 0.34 ? btn : u > 0.7 && u < 0.77 ? tipm : pen, null, 0.7);
    });
    const on = (t % 24) < 16;
    S.line_(() => S.box(-14, 14.6, 2, 2.2, 0.8, 1.1, on ? ledOn : ledOff));
    if (on && t % 24 > 2 && t % 24 < 12) S.rays([-14, 15.8, 2], 4, 5, hx("#49c4ff"));
    S.tw(t, 34, [14, -3, 6], ink);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_drawing_tablet_iso;
},
function(){
const dev_smart_ring_iso = (() => {
  // スマートリング　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  OY = 42;
  const R5 = (...a) => a.map(hx);
  const ti = R5("#0d0b14", "#17141f", "#232030", "#343046", "#55507a"), tiTop = R5("#14121d", "#1f1c2a", "#2b2739", "#38344a", "#5c5780");
  const tiGloss = R5("#232030", "#343046", "#46415c", "#57526e", "#7a749c"), inner = R5("#08070d", "#100e18", "#1a1724", "#262236", "#3a3552");
  const spec = flat("#dcdaf2"), spec2 = flat("#8d89b2");
  const sens = [flat("#1f8a5a"), flat("#35d884"), flat("#b9ffd4")], halo = [flat("#1d3d3c"), flat("#1f6249"), flat("#2a9465")];
  function build(t, S) {
    const p = t / 48;
    const tilt = 0.4 + Math.sin(p * TAU) * 0.17;
    const M = mul(axisRot(1, 1, 1, Math.sin(p * TAU + 1.6) * 0.12), axisRot(-1, 1, 0, tilt));
    const beat = 0.5 + 0.5 * Math.sin(p * TAU * 3);
    const lv = beat > 0.7 ? 2 : beat > 0.3 ? 1 : 0;
    const dist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    S.rot(M, [0, 0, 0]);
    S.tube(0, 0, -6.5, 6.5, 23.5, 23.5, 5.5, -400, ti, (x, y, z, inside, nz) => {
      const a = Math.atan2(y, x);
      if (inside) {
        if (z < -6.5) return null;
        if (nz > 0.5) return tiTop;
        for (const c of [3.35, 3.93, 4.5]) {
          const d = dist(a, c);
          if (d < 0.11 && Math.abs(z - 1) < 3) return sens[lv];
          if (d < 0.2 && Math.abs(z - 1) < 4.6) return halo[lv];
        }
        return z > 5 ? tiTop : inner;
      }
      const run = -0.2 + p * TAU;
      if (nz > 0.5) return dist(a, 2.3) < 0.2 || dist(a, run) < 0.1 ? spec : dist(a, 2.3) < 0.55 || dist(a, 5.6) < 0.28 ? tiGloss : dist(a, 5.6) < 0.09 ? spec2 : tiTop;
      if (dist(a, 1.95) < 0.075) return spec;
      if (dist(a, 2.18) < 0.045 || dist(a, 0.12) < 0.06) return spec2;
      if (Math.abs(z + 3.6) < 0.7) return inner;
      return ti;
    });
    S.end();
    if (lv === 2) {
      S.tw(t, 2, [-6, -6, 6], hx("#54f0a0"));
    }
    S.tw(t, 18, [-9, -2, 13], hx("#54f0a0"));
    S.tw(t, 34, [-1, -10, 12], hx("#54f0a0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_smart_ring_iso;
},
function(){
const dev_car_camera_iso = (() => {
  // 車載カメラ　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  K = 1.1; OX = 40; OY = 45;
  const R5 = (...a) => a.map(hx);
  const bodyC = R5("#0f0d17", "#1a1725", "#252234", "#312d44", "#514c72"), trim = R5("#1c1a28", "#2b283b", "#3b3750", "#4c4766", "#767096"), barrel = R5("#0b0a11", "#14121d", "#1e1b2a", "#2a263a", "#454062"), silver = ramp("#a9aec4", 0.55);
  const glass = ramp("#23408c", 0.55), glassM = flat("#4f86d8"), glassL = flat("#bfe6ff"), groove = flat("#1c1929");
  const redOn = ramp("#ff4b4b", 0.25), redOff = ramp("#8c2430", 0.4);
  function build(t, S) {
    const p = t / 48;
    S.grp(() => S.vpr(-12, 12, rrect(0, 0, 19, 9, 3), bodyC, (x, y, z) => {
      if (z > 11.9) return Math.abs(x) < 16 && Math.abs(y) < 6.5 ? trim : bodyC;
      if (x > 18.6 && Math.abs(y) < 5 && z > -7 && z < 5 && ((z + 20) % 3) < 1.2) return groove;
      if (y > 8.8) {
        if (z > 9.6) return trim;
        if (x < -8 && z < -2 && z > -9 && ((z + 20) % 2.6) < 1.1 && x > -15.5) return groove;
      }
      return bodyC;
    }));
    S.line_(() => S.box(12, -2, 13, 3.5, 2.5, 1.4, silver));
    // 吸盤マウント
    S.line_(() => {
      S.cyl(-2, -1, 12, 17, 3.2, 2.6, barrel);
      S.ball([-2, -1, 18], 3.8, silver);
      S.cyl(-2, -1, 20, 23.5, 10.5, 9, trim);
      S.cyl(-2, -1, 23.5, 25, 5.5, 4.5, bodyC);
    });
    // レンズ
    S.line_(() => S.ypr(9, 12.5, circ(4, -1, 10.6), trim));
    S.line_(() => S.ypr(12.5, 14.5, circ(4, -1, 8.6), barrel, (x, y, z) => {
      const r = Math.hypot(x - 4, z + 1);
      return y > 14.4 && r > 6.6 && r < 7.8 ? silver : barrel;
    }));
    const tw = Math.sin(p * TAU) * 1.3;
    S.line_(() => S.ell(4, 13.6, -1, 5.8, 3.4, 5.8, glass, (x, y, z) => {
      const u = x - 4, v = z + 1;
      if (Math.hypot(u + 2 - tw * 0.4, v - 2) < 1.5) return glassL;
      if (Math.hypot(u - 2.2, v + 2.2) < 1.1) return glassM;
      const r = Math.hypot(u, v);
      return r < 1.8 ? groove : r > 3.4 && r < 4.3 && v > -u ? glassM : glass;
    }));
    const on = (t % 24) < 12;
    S.line_(() => S.ypr(9, 10.6, circ(-12, 5, 2.5, 14), on ? redOn : redOff));
    if (on) {
      S.stamp([-12.6, 10.7, 5.8], ["w"], { w: hx("#ffd9d0") }, 4);
      if (t % 24 < 8) S.rays([-12, 10.6, 5], 4, 5, hx("#ff5050"));
    }
    S.tw(t, 14, [-1, 17, 4], hx("#8fd8ff"));
    S.tw(t, 38, [11, 15, -6], hx("#8fd8ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_car_camera_iso;
},
function(){
const dev_vr_headset_white_iso = (() => {
  // 白いVRゴーグル　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  OX = 39; OY = 40; K = 1.03;
  const white = ramp("#e9ebf6", 0.42), strap = ramp("#b8bdd4", 0.5), foam = ramp("#4b4762", 0.5), visor = ramp("#25213a", 0.5);
  const refl = flat("#6d679a"), b0 = flat("#1c57b8"), b1 = flat("#2e9df5"), b2 = flat("#c9f3ff");
  function build(t, S) {
    const p = t / 48, sx = Math.sin(p * TAU) * 11.5;
    S.line_(() => S.chain([[21, 1, 0], [20, -12, 1], [12, -20, 1], [0, -22, 1], [-12, -20, 1], [-20, -12, 1], [-21, 1, 0]], 2.6, 2.6, strap, null, 1.9));
    S.line_(() => S.chain([[0, 2, 12], [0, -6, 19], [0, -15, 17], [0, -21, 3]], 2.3, 2.3, strap, null, 1.75));
    S.line_(() => S.ypr(-9, -4, rrect(0, 0, 20, 11, 8), foam));
    S.line_(() => S.ypr(-4, 7, rrect(0, 0, 22, 13, 9), white));
    S.grp(() => S.ypr(7, 9.5, rrect(0, 0, 20.5, 11.8, 8.5), white));
    S.line_(() => S.ypr(9.5, 12, rrect(0, 0.3, 17.5, 8.2, 7), visor, (x, y, z) => {
      if (y < 11.9) return visor;
      if (Math.abs(z + 0.6) < 1.25 && Math.abs(x) < 14.5) {
        const d = Math.abs(x - sx);
        return d < 2.6 ? b2 : d < 7 ? b1 : b0;
      }
      if (Math.abs(z + 0.6) < 2.6 && Math.abs(x - sx) < 3) return b0;
      const v = x + z * 1.3;
      if (z > 2.6 && ((v > -6 && v < -1.5) || (v > 0.5 && v < 2))) return refl;
      return visor;
    }));
    S.line_(() => S.xpr(21, 25, circ(1, 0, 6.4, 14), strap, (x, y, z) => x > 24.9 && Math.hypot(y - 1, z) < 3 ? white : strap));
    S.stamp([-14, 9.6, -9.6], ["KK", "KK"], { K: hx("#2b2744") }, 4);
    S.stamp([14, 9.6, -9.6], ["KK", "KK"], { K: hx("#2b2744") }, 4);
    S.stamp([0, 9.6, 10.2], ["ccc"], { c: hx((t % 24) < 18 ? "#4fc8ff" : "#2b6fb4") }, 4);
    S.line([sx - 2, 12.2, -2.6], [sx + 2, 12.2, -2.6], hx("#2e9df5"), 3);
    S.tw(t, 9, [-19, 8, 12], hx("#7fd4ff"));
    S.tw(t, 33, [19, 8, -11], hx("#7fd4ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_vr_headset_white_iso;
},
function(){
const dev_cord_reel_iso = (() => {
  // 黄色い延長コード巻　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  K = 0.91; OX = 41; OY = 39;
  const yel = ramp("#f5c322", 0.55), blk = ramp("#35303f", 0.55), coil = ramp("#4a4458", 0.55), cream = ramp("#f4efdd", 0.35);
  const slot = flat("#2a2133"), ringc = ramp("#cfc6ae", 0.4), steel = ramp("#5d5a72", 0.5);
  const lampA = ramp("#ff7a2a", 0.3), lampB = ramp("#ffd45a", 0.2);
  const outlets = [[0, 6.6], [-5.8, -3.4], [5.8, -3.4]];
  function build(t, S) {
    const p = t / 48, rock = Math.sin(p * TAU) * 0.11;
    // スタンドの脚
    S.line_(() => {
      for (const s of [-1, 1]) {
        S.box(s * 14, 0, -24, 2.6, 14, 1.8, blk);
        S.chain([[s * 14, -11.5, -23], [s * 18.5, -11.5, -10]], 1.8, 1.8, steel, null, 1.1);
      }
      S.box(0, -11, -24, 13, 2, 1.4, blk);
    });
    // 軸がy方向の円盤は、縦の円柱を寝かせて作る（x=x, y=軸, z=-ly）
    S.rot(mul(Ry(rock), Rx(-Math.PI / 2)), [0, 0, 0]);
    const lit = 0.5 + 0.5 * Math.sin(p * TAU * 2);
    const disc = (y0, y1, r, mat, pat) => S.line_(() => S.cyl(0, 0, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly))));
    disc(13, 14.6, 2.1, lit > 0.5 ? lampB : lampA);
    disc(9.5, 13, 12.6, cream, (x, y, z) => {
      if (y < 12.9) return cream;
      for (const [ox, oz] of outlets) {
        const d = Math.hypot(x - ox, z - oz);
        if (d < 4.1) {
          if (Math.abs(Math.abs(x - ox) - 1.5) < 0.65 && Math.abs(z - oz) < 1.9) return slot;
          return d > 3.1 ? ringc : cream;
        }
      }
      return cream;
    });
    disc(6, 9.5, 22, yel, (x, y, z) => {
      if (y < 9.4) return yel;
      const r = Math.hypot(x, z), a = Math.atan2(z, x);
      return r > 14 && r < 18.2 && Math.abs(Math.sin(a * 3)) > 0.62 ? blk : yel;
    });
    disc(-6, 6, 18.5, coil, (x, y) => ((y + 20) % 3) < 1.2 ? blk : coil);
    disc(-10, -6, 22, yel);
    S.stamp([-0.4, 0.6, -14.7], ["w"], { w: hx("#fff8d8") }, 4);
    S.end();
    // 持ち手
    S.line_(() => {
      S.chain([[-9, -2, 20], [-7.5, -2, 28.5], [7.5, -2, 28.5], [9, -2, 20]], 1.8, 1.8, steel, null, 1.1);
      S.chain([[-4, -2, 28.8], [4, -2, 28.8]], 2.7, 2.7, blk, null, 1.1);
    });
    // 引き出したコードとプラグ
    S.line_(() => S.chain([[13, 7, -13], [20, 11, -17], [21, 13, -23], [16, 17, -23.6], [10, 19, -23.6]], 1.7, 1.7, blk, null, 1.05));
    S.line_(() => {
      S.xpr(3.5, 10.5, rrect(19, -22.6, 3.4, 3.2, 1.8), coil);
      S.box(1.8, 17.6, -22.6, 1.8, 0.7, 0.9, ringc);
      S.box(1.8, 20.4, -22.6, 1.8, 0.7, 0.9, ringc);
    });
    if (lit > 0.82) S.rays([0, 14.6, 0], 4, 4, hx("#ff9a2e"));
    S.tw(t, 10, [-17, 10, 13], hx("#fff08a"));
    S.tw(t, 32, [20, 8, -3], hx("#fff08a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_cord_reel_iso;
},
function(){
const street_telephone_pole_iso = (() => {
  // 電柱と電線　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  K = 0.875; OX = 40; OY = 70;
  const con = ramp("#b4b4ba", 0.55), iron = ramp("#565468", 0.55), ins = ramp("#f4f6fb", 0.4), tr = ramp("#55566b", 0.6);
  const yel = ramp("#f3c328", 0.5), blk = ramp("#35303f", 0.55), bird = ramp("#9a5b36", 0.55), breast = ramp("#f3e2c2", 0.35);
  const wire = hx("#3b3350");
  function build(t, S) {
    const p = t / 48;
    S.line_(() => {
      S.box(0, 0, 1.5, 6, 6, 1.5, con);
      S.cyl(0, 0, 3, 59, 4.5, 3.3, con, (x, y, z) => Math.abs((z % 13) - 8) < 0.6 ? iron : con);
      S.cyl(0, 0, 4, 16, 5.2, 5, yel, (x, y, z) => ((Math.floor((z + Math.atan2(y, x) * 4) / 3.4) % 2) + 2) % 2 ? blk : yel);
      S.cyl(0, 0, 59, 61, 3.2, 2.4, iron);
    });
    // 腕金と碍子
    S.line_(() => S.box(0, 2.6, 53, 16.5, 1.2, 1.5, iron));
    S.line_(() => S.box(0, 2.6, 43.5, 11.5, 1.2, 1.3, iron));
    for (const x of [-14.5, -6.5, 6.5, 14.5]) S.line_(() => {
      S.cyl(x, 2.6, 54.5, 57.5, 2.2, 1.5, ins);
      S.ball([x, 2.6, 58], 1.6, ins);
    });
    for (const x of [-9.5, 9.5]) S.line_(() => S.cyl(x, 2.6, 44.8, 47.8, 1.8, 1.3, ins));
    // 変圧器
    S.line_(() => S.box(5, 0, 28, 3.5, 2, 1.5, iron));
    S.line_(() => {
      S.cyl(12, 0, 21, 33, 6.2, 6.2, tr, (x, y, z, i, nz) => nz < 0.5 && ((Math.atan2(y, x - 12) + 7) % 0.5) < 0.17 ? blk : tr);
      S.cyl(12, 0, 33, 35, 6.8, 6, iron);
    });
    for (const x of [10, 14.5]) S.line_(() => S.cyl(x, 0, 35, 38, 1.2, 0.9, ins));
    // 電線（手前と奥へ少し垂れる）
    const sag = (x, y) => [x, 2.6 + y, 58.6 - (y / 20) * (y / 20) * 4 + Math.sin(p * TAU + y * 0.09 + x) * 0.6 * Math.abs(y) / 20];
    for (const x of [-14.5, 14.5]) S.path([-20, -15, -10, -5, 0, 5, 10, 15, 20].map(y => sag(x, y)), wire, 2.5);
    S.path([[10, 0, 38], [6.5, 2.6, 49], [6.5, 2.6, 58]], wire, 2);
    S.path([[14.5, 0, 38], [14.5, 2.6, 48], [14.5, 2.6, 55]], wire, 2);
    // 電線に止まる小鳥
    const hop = Math.max(0, Math.sin(p * TAU * 2)) * 1.6, peck = (t % 24) > 14 && (t % 24) < 20 ? 1.4 : 0;
    const b = sag(14.5, -15);
    S.line_(() => S.grp(() => {
      S.ell(b[0], b[1], b[2] + 3.6 + hop, 3.3, 4.3, 3.3, bird, (x, y, z) => z < b[2] + 3 + hop && y > b[1] - 1 ? breast : bird);
      S.chain([[b[0], b[1] - 3, b[2] + 4 + hop], [b[0], b[1] - 7, b[2] + 6 + hop]], 1.5, 0.8, bird, null, 0.6);
      S.ball([b[0], b[1] + 2.8, b[2] + 7 + hop - peck], 2.7, bird);
    }));
    S.stamp([b[0] + 1.4, b[1] + 4.6, b[2] + 8 + hop - peck], ["K"], { K: hx("#140d18") }, 4);
    S.line([b[0], b[1] + 5.4, b[2] + 6.8 + hop - peck], [b[0], b[1] + 7.6, b[2] + 6 + hop - peck], hx("#ffa328"), 3);
    S.tw(t, 8, [14.5, -18, 70], hx("#ffe36b"));
    S.tw(t, 26, [-14.5, 2.6, 58], hx("#bfe6ff"));
    S.tw(t, 39, [-2, 0, 62], hx("#bfe6ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return street_telephone_pole_iso;
},
function(){
const street_rail_crossing_iso = (() => {
  // 踏切の警報機　12fps・48コマ（アイソメトリック立体）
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
  let nid = 0, gid = 0, strong = false, zbias = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.zb = zbias;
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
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
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      let ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      if (p.v) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        p.near = -1e9;
        for (const q of p.v) {
          const m = p.M, o = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + o[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + o[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + o[2] : q[2];
          const u = OX + K * (wx - wy), v = OY + K * ((wx + wy) * 0.5 - wz);
          if (wx + wy + wz - p.zb > p.near) p.near = wx + wy + wz - p.zb;
          if (u < a) a = u; if (u > b) b = u; if (v < c) c = v; if (v > d) d = v;
        }
        xa = Math.max(2, Math.floor(a) - 1); xb = Math.min(size - 3, Math.ceil(b) + 1);
        ya = Math.max(2, Math.floor(c) - 1); yb = Math.min(size - 3, Math.ceil(d) + 1);
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75 - p.zb; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= (p.v ? p.near : far) || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - p.zb;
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
  function circ(u, v, r, n) {
    const p = [], m = n || 24;
    for (let i = 0; i < m; i++) p.push([u + Math.cos(i / m * TAU) * r, v + Math.sin(i / m * TAU) * r]);
    return p;
  }
  function rrect(u, v, hu, hv, r) {
    const p = [], cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) {
      const a = (q + i / 3) * Math.PI / 2;
      p.push([u + cs[q][0] * (hu - r) + Math.cos(a) * r, v + cs[q][1] * (hv - r) + Math.sin(a) * r]);
    }
    return p;
  }
  function axisRot(x, y, z, a) {
    const l = Math.hypot(x, y, z), c = Math.cos(a), s = Math.sin(a), d = 1 - c;
    x /= l; y /= l; z /= l;
    return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d];
  }
  // 頂点の集まりから凸多面体を作る
  S.hull = (v, mat, pat) => {
    const pl = [], n = v.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = v[i], e = [v[j][0] - a[0], v[j][1] - a[1], v[j][2] - a[2]], f = [v[k][0] - a[0], v[k][1] - a[1], v[k][2] - a[2]];
      let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0];
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      let d = nx * a[0] + ny * a[1] + nz * a[2], up = 0, dn = 0;
      for (const q of v) { const s = nx * q[0] + ny * q[1] + nz * q[2] - d; if (s > 1e-5) up++; else if (s < -1e-5) dn++; }
      if (up && dn) continue;
      if (up) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push([nx, ny, nz, d]);
    }
    const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / n);
    const r = Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: pl.flat(), c, r, mat, pat, v });
  };
  // 手前(+y)を向く円盤。円柱を寝かせて描く。pat は (x, y, z) のワールド座標を受け取る
  S.ydisc = (cx, cz, y0, y1, r, mat, pat) => {
    const m = curM, o = curT;
    S.rot(Rx(-Math.PI / 2), [0, 0, 0]);
    S.cyl(cx, -cz, y0, y1, r, r, mat, pat && ((x, ly, y) => pat(x, y, -ly)));
    curM = m; curT = o;
  };
  S.dot = (x, y, c) => sparks.push([Math.round(x), Math.round(y), 0, c, 1]);
  S.bias = (b, fn) => { zbias = b; fn(); zbias = 0; };
  S.rays = (p, r0, r1, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < 8; k++) {
      const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
      for (let r = r0; r <= r1; r++) S.dot(s[0] + dx * r, s[1] + dy * r, c);
    }
  };

  K = 0.85; OX = 32; OY = 69;
  const con = ramp("#a7a7b0", 0.55), yel = ramp("#f8c622", 0.5), blk = ramp("#37323f", 0.55), steel = ramp("#8a8ca2", 0.55);
  const lamps = [ramp("#6e1c28", 0.5), ramp("#b52a30", 0.4), ramp("#ff3a34", 0.25)], glare = flat("#ffd2bc"), refl = ramp("#e8414a", 0.45);
  const zebra = (a, k) => ((Math.floor(a / k) % 2) + 2) % 2 ? blk : yel;
  function build(t, S) {
    const p = t / 48;
    const phase = Math.floor(t / 12) % 2, u = t % 12;
    const lv = u < 1 || u > 10 ? 1 : 2;
    const shake = Math.sin(p * TAU * 2) * 0.9, ring = [0, 0.9, 0, -0.9][t % 4];
    S.line_(() => S.box(0, 0, 2.5, 6.5, 6.5, 2.5, con));
    S.line_(() => S.cyl(0, 0, 5, 58, 2.7, 2.7, yel, (x, y, z) => zebra(z - 1, 5.5)));
    // 遮断棒
    S.line_(() => S.box(21, 1.5, 15 + shake * 0.5, 16, 1.8, 2.4, yel, x => zebra(x + 1, 5.2)));
    S.line_(() => S.box(38.2, 1.5, 15 + shake, 1.4, 2.2, 3, refl));
    S.line_(() => S.box(-9, 1.5, 15, 3.6, 3, 4.2, blk));
    S.line_(() => S.box(-4.5, 1.5, 15, 2, 1, 1.2, steel));
    S.line_(() => S.box(1, 1.5, 15, 5, 4.6, 6.6, steel, (x, y, z) => y > 6 && Math.abs(x - 1) < 3 && Math.abs(z - 15) < 4 ? (Math.hypot(x - 1, z - 15) < 1.6 ? blk : con) : steel));
    // 警報灯
    S.line_(() => S.box(0, 2.2, 30.5, 10, 1.2, 1.5, blk));
    [-10, 10].forEach((x, i) => {
      const on = phase === i ? lv : 0;
      S.line_(() => S.ydisc(x, 30.5, 2, 5.4, 7.2, blk));
      S.line_(() => S.ydisc(x, 30.5, 5.4, 6.8, 5.6, lamps[on], (a, y, z) => on === 2 && Math.hypot(a - x + 1, z - 31.5) < 2.2 ? glare : lamps[on]));
      S.line_(() => S.chain([[x - 6.2, 6, 33], [x - 4, 6.5, 36.8], [x, 6.8, 38.2], [x + 4, 6.5, 36.8], [x + 6.2, 6, 33]], 0.9, 0.9, blk, null, 0.9));
      if (!on) S.stamp([x - 1.6, 7, 32.3], ["hh", "h."], { h: hx("#e06a72") }, 4);
    });
    // 交差標識
    // 画面上で左右対称の×になる角度と長さにする
    [[0.98, 16.5, 2.6], [-0.46, 11, 2]].forEach(([a, h, w], i) => {
      const c = Math.cos(a), s = Math.sin(a);
      const pt = (q, v) => [q * c - v * s, 55.5 + q * s + v * c];
      S.line_(() => S.ypr(2 + i * 1.2, 3.8 + i * 1.2, [pt(-h, -w), pt(h, -w), pt(h, w), pt(-h, w)], yel, (x, y, z) => zebra(x * c + (z - 55.5) * s + h * 0.2, h * 0.4)));
    });
    // 打鐘
    S.line_(() => {
      S.cyl(0, 0, 58, 63, 1.4, 1.4, blk);
      S.ell(ring, -ring, 65, 3.8, 3.8, 3, steel);
      S.ball([ring, -ring, 68], 1.3, blk);
    });
    const lx = phase === 0 ? -10 : 10;
    S.rays([lx, 6.8, 30.5], 8, 8 + [0, 1, 2, 2, 1, 0][t % 6], hx("#ff5a46"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return street_rail_crossing_iso;
}
]);
