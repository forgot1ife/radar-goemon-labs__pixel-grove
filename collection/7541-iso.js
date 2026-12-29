window.pixelBatch("7541-iso",[
function(){
const animal_viscacha_nap_iso = (() => {
  // 長い垂れ耳で岩陰にまどろむ南米のビスカッチャ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 38, OY = 45, K = 0.93;
  const rock = ramp("#8f8a94"), rockD = ramp("#6d6876"), moss = ramp("#86a15a"), fur = ramp("#a89484", 0.45), furL = ramp("#e6dccb", 0.35), furD = ramp("#6e5a52"), tailC = ramp("#54403c"), pink = ramp("#e7a0a0", 0.3), nose = ramp("#6a3f46"), headC = ramp("#bca695", 0.45), whisk = hx("#f8f4ea");
  const eyes = { K: OUT, P: hx("#e58c8c") };
  function build(t, S) {
    const br = wave(t, 1), tw = wave(t, 2);
    // 寄りかかる岩
    S.edge(() => S.vpr(-9, 0, [[-22, -16], [-4, -23], [18, -16], [23, 2], [16, 19], [-6, 23], [-22, 12]], rock, (x, y, z, i, nz) => {
      if (nz > 0.5) return (Math.sin(x * 0.5) + Math.cos(y * 0.6) > 1.35) ? moss : rock;
      return (Math.floor(z * 0.8 + x * 0.25 + y * 0.15 + 30) % 4 === 0) ? rockD : rock;
    }));
    S.edge(() => S.ell(-13, -11, 6, 11, 11, 15, rockD));
    S.ell(-17, 3, 2, 7, 8, 8, rock);
    // 長いくるり尾
    const tail = [];
    for (let i = 0; i <= 12; i++) {
      const a = i / 12 * 4.6, r = 9.5 - i * 0.5;
      tail.push([11 + Math.sin(a) * r * 0.75 + 2, -9 - Math.sin(a) * r * 0.75 - 2 + i * 0.3, 11 - Math.cos(a) * r + tw * i * 0.08]);
    }
    S.edge(() => S.chain(tail, 3.4, 2.6, tailC));
    // ふっくら上下する体
    S.edge(() => S.grp(() => {
      S.ell(0, -1, 11 + br * 0.4, 14, 13, 11.5 + br * 1.1, fur, (x, y, z) => {
        if (x + y > 12 && z < 10 + br) return furL;
        return (Math.sin(x * 1.9 + z * 1.3) * Math.sin(y * 1.7 - z * 0.9) > 0.55) ? furD : fur;
      });
    }));
    // 前足
    S.edge(() => S.ell(8, 12.5, 2.6, 4.2, 3, 2.4, furL));
    S.edge(() => S.ell(14, 6.5, 2.6, 3, 4.2, 2.4, furL));
    // 頭
    const hz = 17 + br * 0.9;
    const c = [7.5, 7.5];
    S.edge(() => S.grp(() => {
      S.ell(c[0], c[1], hz, 9.4, 9.4, 8.4, headC, (x, y, z) => (x - c[0] + y - c[1] > 5 && z < hz - 0.5) ? furL : headC);
      S.ell(c[0] + 4.6, c[1] + 4.6, hz - 3, 4.6, 4.6, 3.4, furL);
    }));
    // 長く垂れた耳
    for (const [dx, dy, ph] of [[-6.5, 4.5, 0], [4.5, -6.5, 1.6]]) {
      const sway = wave(t, 2, ph) * 1.1;
      const base = [c[0] + dx * 0.7, c[1] + dy * 0.7, hz + 6];
      const mid = [c[0] + dx * 1.45, c[1] + dy * 1.45, hz + 5];
      const end = [c[0] + dx * 1.85 + sway * 0.7, c[1] + dy * 1.85 - sway * 0.7, hz - 6 + Math.abs(sway) * 0.6];
      S.edge(() => S.grp(() => {
        S.chain([base, mid, end], 3.1, 2.2, furD);
      }));
      S.line([base[0] + 2.2, base[1] + 2.2, base[2] + 1], [mid[0] + 2.2, mid[1] + 2.2, mid[2]], pink[2], 5);
      S.line([mid[0] + 2.2, mid[1] + 2.2, mid[2]], [end[0] + 2, end[1] + 2, end[2] + 1], pink[2], 5);
    }
    // 閉じた目・鼻・ひげ
    S.stamp([c[0] + 3, c[1] + 8.4, hz + 0.5], ["K..K", ".KK."], eyes, 8);
    S.stamp([c[0] + 8.4, c[1] + 3, hz + 0.5], ["K..K", ".KK."], eyes, 8);
    S.stamp([c[0] + 2, c[1] + 9, hz - 2.5], ["PP"], eyes, 8);
    S.stamp([c[0] + 9, c[1] + 2, hz - 2.5], ["PP"], eyes, 8);
    S.stamp([c[0] + 8, c[1] + 8, hz - 2.6], ["KKK", ".K."], eyes, 10);
    for (const s of [-1, 1]) {
      const base = [c[0] + 7.5 - s * 2, c[1] + 7.5 + s * 2, hz - 4];
      S.line(base, [base[0] - s * 4.5, base[1] + s * 4.5, hz - 3 + br * 0.5], whisk, 14);
      S.line(base, [base[0] - s * 4, base[1] + s * 4, hz - 5.5 + br * 0.5], whisk, 14);
    }
    // 寝息の「Z」
    const z = ["ZZZZ", "..Z.", ".Z..", "ZZZZ"], col2 = hx("#5a66a8");
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      const s = S.scr(c[0] - 8, c[1] + 4, hz + 11);
      const x = s[0] - 4 - Math.round(u * 7 + Math.sin(u * TAU) * 1.5), y = s[1] - Math.round(u * 11);
      const n = u < 0.35 ? 3 : 4;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (j === 0 || j === n - 1 || i === n - 1 - j) S.raw(x + i, y + j, col2);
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
return animal_viscacha_nap_iso;
},
function(){
const food_cherry_clafoutis_iso = (() => {
  // さくらんぼが覗く焼き立てカスタードのクラフティ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 40, OY = 46, K = 0.69;
  const china = ramp("#f4f1ea", 0.32), band = ramp("#5b87c6"), custard = ramp("#f6c453", 0.4), brown = ramp("#cf8530", 0.45), toast = ramp("#e6a63c", 0.4), cherry = ramp("#b01c34", 0.55), shine = ramp("#e4566a"), stem = ramp("#6d8a34"), cloth = ramp("#e8b8b0"), clothL = ramp("#f8e4dc", 0.3);
  function build(t, S) {
    S.box(0, 0, -5, 25, 25, 1, cloth, (x, y, z, i, nz) => ((Math.floor((x + 50) / 6) + Math.floor((y + 50) / 6)) % 2) ? cloth : clothL);
    // 波縁の白いタルト皿
    for (const a of [Math.PI * 0.75, Math.PI * 1.75]) {
      const x = Math.cos(a) * 25, y = Math.sin(a) * 25;
      S.edge(() => S.ell(x, y, 5.5, 4.6, 4.6, 2, china));
    }
    S.edge(() => S.tube(0, 0, -4, 9, 20, 24.5, 3, 6.5, china, (x, y, z, inside) => {
      if (inside) {
        if (z > 6.3 && z < 6.7) {
          const r = Math.hypot(x, y);
          const n = Math.sin(x * 0.53 + 1) * Math.sin(y * 0.47 - 2) + Math.sin((x - y) * 0.31);
          if (r > 18.5) return brown;
          if (r > 16 || n > 0.9) return toast;
          return custard;
        }
        return china;
      }
      const flute = Math.floor(Math.atan2(y, x) * 24 / TAU * 2 + 48) % 2;
      if (z < 0.5 && z > -1.5) return band;
      return flute && z < 7 ? clothL : china;
    }));
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      S.ball([Math.cos(a) * 22.8, Math.sin(a) * 22.8, 8.8], 2.6, china);
    }
    // ふくらんだ生地
    S.ell(0, 0, 5, 15, 15, 4, custard, (x, y, z) => z < 6 ? null : (Math.sin(x * 0.5) * Math.sin(y * 0.6) > 0.55 ? toast : custard));
    // 覗くさくらんぼ
    const C = [[-11, -7], [0, -13], [9, -9], [-13, 5], [-3, -2], [8, 2], [14, -2], [-5, 11], [5, 12]];
    C.forEach(([x, y], i) => {
      S.edge(() => S.ell(x, y, 9.4, 3.8, 3.8, 3.3, cherry, (px0, py, pz) => pz < 7.5 ? null : cherry));
      S.dot([x - 0.6, y + 1.2, 12.6], shine[3], 6);
      S.dot([x - 0.6, y + 1.2, 12.6], WHITE, 6, -1, 0);
    });
    for (const [x, y, dx] of [[-3, -2, -4], [9, -9, 4]]) {
      const top = [x + dx * 0.6, y - dx * 0.6, 20];
      S.chain([[x, y, 12], [x + dx * 0.15, y - dx * 0.15, 17], top], 0.7, 0.7, stem);
      S.ell(top[0] + 2, top[1] - 1, 20, 3, 2, 1, stem);
    }
    // 粉砂糖
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 46) * 17;
      const tw = (t + i * 5) % 24 < 4;
      S.dot([Math.cos(a) * r, Math.sin(a) * r, 9.6], tw ? WHITE : hx("#fff6df"), 0.8);
    }
    S.steam([-8, -8, 17], 17, t, 0);
    S.steam([3, -7, 16], 21, t, 1);
    S.steam([-9, 6, 15], 14, t, 2);
    S.tw(t, 6, [8, 3, 14]);
    S.tw(t, 22, [-4, 12, 14]);
    S.tw(t, 38, [-12, 6, 13]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_cherry_clafoutis_iso;
},
function(){
const wooden_train_bridge_arch_iso = (() => {
  // 小さな木製線路と赤いアーチ橋おもちゃ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 40, OY = 45, K = 0.69;
  const wood = ramp("#e6bd85", 0.42), woodD = ramp("#b98752"), red = ramp("#d8382e"), redD = ramp("#a22430"), blue = ramp("#2f74d0"), blueD = ramp("#22488f"), yellow = ramp("#f4c23a"), black = ramp("#3a3542", 0.55), white = ramp("#f4efe6", 0.3), mat = ramp("#8cbc6c"), leaf = ramp("#4e9a54"), trunk = ramp("#8a5a38");
  function build(t, S) {
    const curve = (x) => (x * x) * 0.006 - 2;
    S.box(0, 0, -5, 31, 19, 1.6, mat, (x, y, z, i, nz) => (nz > 0.5 && (Math.floor(x * 0.6 + 40) * 5 + Math.floor(y * 0.6 + 40) * 11) % 9 === 0) ? leaf : mat);
    // 白木のカーブレール
    for (let x = -30; x < 30; x += 6) {
      const x1 = x + 6, a = curve(x), b = curve(x1);
      S.grp(() => S.vpr(-3.4, -0.8, [[x, a - 7.5], [x1, b - 7.5], [x1, b + 7.5], [x, a + 7.5]], wood, (px0, py, pz, i, nz) => {
        const d = Math.abs(py - curve(px0));
        if (nz > 0.5 && d > 3.2 && d < 5) return woodD;
        return Math.abs(px0 - 12) < 0.5 || Math.abs(px0 + 18) < 0.5 ? woodD : wood;
      }));
    }
    // 赤いアーチ橋（線路をまたぐ）
    const half = 17, spring = 14, rad = 11.5, top = (y) => 31 - (y * y) * 0.017;
    for (const s of [-1, 1]) {
      S.edge(() => S.box(0, s * (rad + 2.8) - 0.5, 6, 6.5, 2.8, 9, red, (x, y, z) => (z < -0.2 || z > 13) ? redD : red));
    }
    const arch = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; arch.push([Math.cos(a) * rad - 0.5, spring + Math.sin(a) * rad * 0.95]); }
    S.edge(() => S.grp(() => {
      for (let i = 0; i < 12; i++) {
        const p = arch[i], q = arch[i + 1];
        const py = i === 0 ? half - 0.5 : p[0], qy = i === 11 ? -half - 0.5 : q[0];
        S.xpr(-6.5, 6.5, [[p[0], p[1]], [q[0], q[1]], [qy, top(qy)], [py, top(py)]], red, (x, y, z, ins, nz) => {
          if (nz > 0.5 && z > top(y) - 0.8) return Math.floor(y * 0.6 + 30) % 3 === 0 ? woodD : wood;
          const d = Math.hypot(y + 0.5, (z - spring) / 0.95);
          return d < rad + 2 ? redD : red;
        });
      }
    }));
    for (const x of [-5.6, 5.6]) {
      const rail = [];
      for (let y = -half; y <= half - 1; y += 6.4) {
        S.chain([[x, y, top(y)], [x, y, top(y) + 6]], 0.9, 0.9, red);
        rail.push([x, y, top(y) + 6]);
      }
      S.edge(() => S.chain(rail, 1.1, 1.1, red));
    }
    // 往復する青い汽車
    const tx = 19 * wave(t, 1, 1.2), ty = curve(tx);
    S.edge(() => S.grp(() => {
      S.box(tx - 1, ty, 3, 8.5, 4.6, 1.2, black);
      S.xpr(tx - 2, tx + 7, [[ty - 3.6, 4], [ty + 3.6, 4], [ty + 4.2, 7.5], [ty + 3, 10.4], [ty, 11.4], [ty - 3, 10.4], [ty - 4.2, 7.5]], blue, (x) => (Math.abs(x - tx - 1) < 0.8 || Math.abs(x - tx - 5.4) < 0.8) ? yellow : blue);
    }));
    S.edge(() => S.box(tx - 6, ty, 9, 4, 4.8, 5, blue, (x, y, z) => (z > 8.5 && z < 12.5 && (Math.abs(x - tx + 6) < 2.2 && y > ty + 4.5 || Math.abs(y - ty) < 2.6 && x > tx - 2.3)) ? white : blue));
    S.edge(() => S.box(tx - 6, ty, 14.8, 5, 5.8, 0.9, redD));
    S.edge(() => S.cyl(tx + 4, ty, 11, 16, 1.8, 1.8, black));
    S.cyl(tx + 4, ty, 15.6, 17, 2.6, 2.6, yellow);
    S.ball([tx + 7.3, ty, 7.6], 2, yellow);
    for (const wx of [tx - 6.5, tx - 1, tx + 4.5]) {
      S.edge(() => S.ell(wx, ty + 5, 2.6, 2.8, 1.2, 2.8, black));
      S.dot([wx, ty + 6.4, 2.6], yellow[3], 6);
    }
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      const back = Math.cos(TAU * t / 48 + 1.2) > 0 ? -1 : 1;
      S.edge(() => S.ball([tx + 4 + back * u * 8, ty, 19 + u * 9], 1.2 + u * 1.6, white));
    }
    // 小さな木
    for (const [x, y] of [[-24, -13], [23, -12]]) {
      S.cyl(x, y, -3.4, 3, 1.4, 1.4, trunk);
      S.edge(() => S.cyl(x, y, 3, 15, 5.5, 0.6, leaf));
    }
    S.tw(t, 16, [2, 8, 30]);
    S.tw(t, 40, [6, -10, 26]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_train_bridge_arch_iso;
},
function(){
const padel_perforated_racket_iso = (() => {
  // 丸穴がたくさん空いた青いパデル競技ラケット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 45, OY = 49, K = 0.74;
  const blue = ramp("#2668d6"), blueD = ramp("#173f92"), rimC = ramp("#2a3560", 0.55), white = ramp("#f2f4fa", 0.3), grip = ramp("#33303c", 0.55), tape = ramp("#e8e4da", 0.35), ball = ramp("#f0e23a", 0.4), court = ramp("#3f9a86");
  const hole = hx("#141c48"), holeL = hx("#8fc0ff");
  function build(t, S) {
    const q = (t + 11) % 24;
    const dist = q < 12 ? q / 12 : (24 - q) / 12;
    const away = 1 - Math.pow(1 - dist, 2);
    const swing = q < 4 ? 0.16 * (1 - q / 4) : q > 18 ? -0.2 * Math.sin((q - 18) / 6 * Math.PI) + 0.16 * Math.max(0, (q - 20) / 4) : 0;
    // 競技コートの小さな床
    S.box(1, 8, -10, 19, 19, 1.5, court, (x, y, z, i, nz) => (nz > 0.5 && (Math.abs(y - 14) < 1 || (Math.abs(x - 1) < 1 && y > 14))) ? white : court);
    S.rot(Ry(swing), [0, 0, -2], [0, 0, 0]);
    // 持ち手と手首ひも
    S.edge(() => S.chain([[0, 0, -3], [0, 0, 13]], 2.9, 2.9, grip, (x, y, z) => ((Math.floor(z * 0.8 + (x + y) * 0.35) % 3) + 3) % 3 === 0 ? tape : grip));
    S.edge(() => S.ell(0, 0, -5, 3.8, 3.4, 2.4, blueD));
    S.chain([[1, 1, -6], [7, 3, -7], [9, 3, 1], [3, 2, 0]], 0.7, 0.7, tape);
    // 涙型のフレームと打球面
    const outline = [[-3, 12], [3, 12], [8, 18], [15, 26], [17.5, 35], [16, 44], [10, 50.5], [0, 53], [-10, 50.5], [-16, 44], [-17.5, 35], [-15, 26], [-8, 18]];
    const inner = [[-6, 20], [6, 20], [12.5, 27], [14.5, 35], [13, 43], [8.5, 48], [0, 50], [-8.5, 48], [-13, 43], [-14.5, 35], [-12.5, 27]];
    const inside = (p, x, z) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
      return c;
    };
    S.edge(() => S.ypr(-2.4, 2.4, outline, blue, (x, y, z) => {
      if (y < 2) return rimC;
      if (!inside(inner, x, z)) return (z > 46 && Math.abs(x) < 6) ? white : rimC;
      if (z < 25.5 && Math.abs(x) < (25.5 - z) * 1.1) return white;
      return blue;
    }));
    // 等間隔の丸穴
    for (let r = 0; r < 5; r++) {
      const z = 27.5 + r * 4.8;
      const n = r === 0 || r === 4 ? 3 : 4;
      for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * 6;
        S.dot([x, 2.6, z], hole, 3);
        S.dot([x, 2.6, z], hole, 3, 1, 0);
        S.dot([x, 2.6, z], hole, 3, 0, 1);
        S.dot([x, 2.6, z], hole, 3, 1, 1);
        S.dot([x, 2.6, z], holeL, 3, 0, 2);
        S.dot([x, 2.6, z], holeL, 3, 1, 2);
      }
    }
    S.tw(t, 30, [-12, 3, 47]);
    S.end();
    // 弾むボール
    const bx = 7 - away * 2, by = 7 + away * 19, bz = 33 - away * 9 + Math.sin(away * Math.PI) * 6;
    const sq = q < 2 || q > 22 ? 1 : 0;
    S.ell(bx, by, -8.2, 4.2, 4.2, 0.4, blueD);
    S.edge(() => S.ell(bx, by, bz, 5.2 + sq * 0.6, 5.2 - sq * 1.4, 5.2 + sq * 0.6, ball, (x, y, z) => Math.abs((z - bz) - Math.sin((x - bx) * 0.55 + t * TAU / 24) * 2.4) < 0.75 ? white : ball));
    if (q < 5) {
      S.star([bx - 4, by - 4, bz + 1], [5, 4, 3, 2, 1][q], hx("#fff2a0"));
      const c = hx("#f6b12e");
      if (q < 3) for (const [dx, dz] of [[-9, 6], [9, -7], [-10, -5]]) S.line([bx + dx * 0.7, by - dx * 0.7, bz + dz * 0.7], [bx + dx * 1.15, by - dx * 1.15, bz + dz * 1.15], c, 40);
    } else if (q < 14) {
      for (let k = 1; k < 4; k++) S.dot([bx, by - k * 3 - 3, bz + k * 1.3], hx("#e8c840"), 30);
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
return padel_perforated_racket_iso;
},
function(){
const mary_jane_strap_shoes_iso = (() => {
  // 丸いつま先と留め帯の赤いストラップ靴　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 41, OY = 41, K = 0.81;
  const red = ramp("#d61f36", 0.55), redD = ramp("#8e1428"), sole = ramp("#4a2430"), insole = ramp("#f0d6b4", 0.4), silver = ramp("#d4dae6", 0.4), rug = ramp("#f3e2d0", 0.25), rugE = ramp("#e8a8a0"), gleam = ramp("#ff8a94", 0.3);
  function build(t, S) {
    S.cyl(0, 0, -5, -3, 29, 29, rug, (x, y, z) => (x * x + y * y > 640) ? rugE : rug);
    const shoe = (cx, lift, side) => {
      // かかとを軸につま先がちょんと持ち上がる
      S.rot(Rx(lift * 0.34), [cx, -13, -3], [0, 0, 0]);
      S.edge(() => S.grp(() => {
        S.ell(cx, 8, -1.5, 8.8, 11.5, 2, sole);
        S.cyl(cx, -8, -3.4, 0.4, 7.6, 7.6, sole);
        S.box(cx, 0, -1.4, 6.8, 8, 1.8, sole);
      }));
      S.edge(() => S.grp(() => {
        // 丸いつま先
        S.ell(cx, 8, 0.5, 8.6, 11, 8.2, red, (x, y, z) => {
          if (z < 0.2) return null;
          const u = x - cx;
          if (Math.hypot(u + 2.5, y - 12.5, z - 7) < 2.6) return gleam;
          return red;
        });
        // かかとの履き口
        S.tube(cx, -6, 0, 8.6, 7.8, 7.8, 1.7, 2, red, (x, y, z, inside) => inside ? (z < 2.6 ? insole : redD) : (z > 7.4 ? redD : red));
        S.box(cx - 6.4, 2, 2.6, 1.3, 7, 2.8, red);
        S.box(cx + 6.4, 2, 2.6, 1.3, 7, 2.8, red);
        S.box(cx, 0.5, 1, 6, 5.5, 1, insole);
      }));
      // 甲の丸いベルトと銀のバックル
      const strap = [[cx - 7.4, -1, 5], [cx - 4.6, -0.4, 10], [cx, 0, 11.4], [cx + 4.6, -0.4, 10], [cx + 7.4, -1, 5]];
      S.edge(() => S.chain(strap, 1.7, 1.7, red));
      const bx = cx + side * 6.2;
      S.edge(() => S.ell(bx, 0.4, 9.2, 2.6, 2.6, 2.6, silver));
      S.dot([bx + 1, 1.8, 10.6], redD[1], 6);
      S.dot([bx - 1, 1.2, 11.8], WHITE, 6);
      S.dot([cx - 3, 13, 8], WHITE, 7);
      S.dot([cx - 3, 13, 8], WHITE, 7, 1, -1);
      S.dot([cx - 5, 11, 7], gleam[4], 7);
      S.end();
    };
    const lift = (s) => { const u = (t - s + 48) % 48; return u < 16 ? Math.abs(Math.sin(u / 8 * Math.PI)) * (u < 8 ? 1 : 0.55) : 0; };
    shoe(-11, lift(4), -1);
    shoe(11, lift(24), 1);
    for (const s of [4, 24]) {
      const u = (t - s + 48) % 48;
      if (u >= 8 && u < 11) {
        const x = s === 4 ? -11 : 11, c = hx("#e87a86");
        S.line([x - 9, 17, -2], [x - 12, 20, 0], c, 9);
        S.line([x + 1, 21, -2], [x + 1, 25, -1], c, 9);
      }
    }
    S.tw(t, 12, [8, 13, 10]);
    S.tw(t, 34, [-14, 10, 9]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mary_jane_strap_shoes_iso;
},
function(){
const salted_sakura_soda_iso = (() => {
  // 塩漬け桜の花びらが舞う淡紅の炭酸杯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 40, OY = 57, K = 0.79;
  const soda = ramp("#ff9fbd", 0.35), sodaD = ramp("#f27aa2", 0.4), surf = ramp("#ffd0de", 0.2), glass = ramp("#cfe6fa", 0.35), petal = ramp("#ee4f88", 0.4), petalL = ramp("#ff8cb4", 0.35), core = ramp("#ffd45c"), coaster = ramp("#8c5a40"), coasterT = ramp("#c4906a");
  const G1 = hx("#8fb4dc"), G2 = hx("#e8f6ff"), GD = hx("#6284b4");
  function build(t, S) {
    S.cyl(0, 0, -6, -3, 22, 22, coaster, (x, y, z) => (z > -3.5 && x * x + y * y < 350) ? coasterT : coaster);
    // 台座と脚
    S.edge(() => S.cyl(0, 0, -3, -1, 13, 12, glass));
    S.cyl(0, 0, -1, 2, 6, 2.4, glass);
    S.edge(() => S.cyl(0, 0, 2, 14, 2.2, 2.2, glass, (x, y) => (x - y < -0.8) ? glass : null));
    S.cyl(0, 0, 2, 14, 2.2, 2.2, glass);
    // 淡紅のソーダ
    S.edge(() => S.grp(() => {
      S.cyl(0, 0, 14, 18, 3.5, 11, soda);
      S.cyl(0, 0, 18, 23, 11, 15.4, soda);
      S.cyl(0, 0, 23, 39, 15.4, 18.4, soda, (x, y, z, i, nz) => {
        if (nz > 0.9) return Math.hypot(x, y) > 16.2 ? glass : surf;
        return z < 28 ? sodaD : soda;
      });
    }));
    const pt = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    const ring = (r, z, a0, a1, c, tol) => { const p = []; for (let i = 0; i <= 36; i++) p.push(pt(a0 + (a1 - a0) * i / 36, r, z)); S.path(p, c, tol); };
    const Q = Math.PI / 4;
    // 透明なグラスの上部と口の縁
    ring(20.4, 49, 3 * Q, 11 * Q, GD, 4);
    ring(19.8, 49, -Q, 3 * Q, G2, 40);
    for (const a of [-Q, 3 * Q]) {
      S.line(pt(a, 18.6, 39), pt(a, 20.4, 49), GD, 9);
      S.line(pt(a, 15.4, 23), pt(a, 18.6, 39), GD, 2);
    }
    S.line(pt(2.3 * Q, 19, 47), pt(2.3 * Q, 16, 27), G2, 40);
    S.line(pt(2.05 * Q, 19, 45), pt(2.05 * Q, 17.4, 35), WHITE, 40);
    S.line(pt(-0.4 * Q, 19, 45), pt(-0.4 * Q, 17, 34), G1, 40);
    // 昇り続ける炭酸泡
    for (let i = 0; i < 22; i++) {
      const u = ((t * (i % 3 === 0 ? 2 : 1) + i * 17) % 48) / 48;
      const z = 17 + u * 21;
      const rad = (z < 23 ? 5 + (z - 17) : 11 + (z - 23) * 0.2);
      const a = Q + Math.sin(i * 7.7) * 1.25 + Math.sin(u * TAU * 2 + i) * 0.06;
      const p = pt(a, rad + 0.6, z);
      S.dot(p, WHITE, 6);
      if (i % 4 === 0) { S.dot(p, WHITE, 6, 1, 0); S.dot(p, hx("#ffe4ee"), 6, 0, 1); S.dot(p, hx("#ffe4ee"), 6, 1, 1); }
    }
    // 水面に開いた八重桜
    const bz = 40 + 0.9 * wave(t, 2), rot = 0.16 * wave(t, 1), fx = 1.2 * wave(t, 1, 1);
    S.edge(() => {
      for (const [n, rr, sz, dz, m, off] of [[5, 7.6, 5.4, 0.3, petal, 0], [5, 4.6, 3.9, 2.2, petalL, 0.63], [5, 2.4, 2.5, 3.8, petal, 0.1]]) {
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU + off + rot + Q;
          S.ell(fx + Math.cos(a) * rr, -fx + Math.sin(a) * rr, bz + dz, sz, sz, 1.5, m, (x, y, z) => Math.hypot(x - fx - Math.cos(a) * (rr + sz * 0.9), y + fx - Math.sin(a) * (rr + sz * 0.9)) < 1.6 ? null : m);
        }
      }
    });
    S.ball([fx, -fx, bz + 5], 1.8, core);
    for (const [dx, dy] of [[-2, 1], [2, -1], [1, 2]]) S.dot([fx + dx, -fx + dy, bz + 6.5], core[4], 9);
    // 塩漬けの花びら
    for (const [a, z] of [[1.6 * Q, 30], [0.2 * Q, 26]]) {
      const p = pt(a, 17.5, z + 1.8 * wave(t, 1, a * 3));
      S.stamp(p, [".PP.", "PLLP", "PLP.", ".P.."], { P: petal[1], L: petalL[3] }, 9);
    }
    S.tw(t, 8, pt(3 * Q, 20, 49));
    S.tw(t, 30, pt(1.7 * Q, 17, 30));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salted_sakura_soda_iso;
},
function(){
const glass_bell_jar_rose_iso = (() => {
  // ガラスの鐘ドームに守られた一輪の紅薔薇　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 40, OY = 56, K = 0.82;
  const wood = ramp("#3a2a30", 0.6), woodL = ramp("#5c4048"), brass = ramp("#e0ae48"), rose = ramp("#c4142e", 0.6), roseL = ramp("#e43a4c", 0.45), leaf = ramp("#3f8a48"), stem = ramp("#356a3a");
  const G = hx("#86aace"), GL = hx("#cfeaff"), GD = hx("#4a6894"), gold = hx("#ffd24a");
  function build(t, S) {
    // 黒い丸木の台座
    S.edge(() => S.cyl(0, 0, -7, -2, 23, 23, wood, (x, y, z) => (z > -5 && z < -4) ? woodL : wood));
    S.edge(() => S.cyl(0, 0, -2, 1, 20.5, 20, wood, (x, y, z, i, nz) => nz > 0.5 ? ((Math.floor(Math.hypot(x, y) / 3) % 2) ? wood : woodL) : brass));
    // 茎と葉
    const sw = 0.6 * wave(t, 1);
    S.edge(() => S.chain([[0, 0, 1], [-1.4, 1.4, 11], [0.6, -0.6, 20], [sw, -sw, 27]], 1.2, 1.2, stem));
    for (const [z, s, L] of [[11, 1, 9], [18, -1, 8]]) {
      S.edge(() => S.grp(() => {
        for (let i = 1; i <= 6; i++) {
          const u = i / 6, w = 0.7 + Math.sin(u * Math.PI * 0.9) * 2.6;
          S.ell(s * u * L, -s * u * L, z + Math.sin(u * Math.PI) * 2.4 - u, w, w, 1.3, leaf);
        }
      }));
      S.line([0, 0, z], [s * L * 0.8, -s * L * 0.8, z + 2], leaf[3], 8);
    }
    // 落ちた花びら
    S.ell(9, 7, 1.6, 3, 2, 0.8, rose);
    // 深紅の薔薇（花びらを重ねる）
    const cz = 32;
    S.edge(() => S.cyl(sw, -sw, 25, 29, 2, 6, stem));
    const petals = (x, y, z) => {
      const dx = x - sw, dy = y + sw, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
      const sp = (((r / 2.7 - a / TAU) % 1) + 1) % 1;
      if (z > cz + 2) return sp < 0.28 ? wood.map(() => rose[0]) : sp > 0.7 ? roseL : rose;
      return rose;
    };
    S.edge(() => {
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU + 0.5;
        const px = sw + Math.cos(a) * 5.6, py = -sw + Math.sin(a) * 5.6;
        S.ell(px, py, cz - 0.5, 5, 5, 4.6, rose, (x, y, z) => z > cz + 2.6 ? null : (z > cz + 1.2 ? roseL : rose));
      }
    });
    S.edge(() => S.ell(sw, -sw, cz + 1.4, 7, 7, 6.2, rose, petals));
    // 鐘形のガラスドーム
    const R = 18.5, H = 40;
    const pt = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    const Q = Math.PI / 4;
    const dome = (a, u) => pt(a, R * Math.cos(u * Math.PI / 2), H - 12 + Math.sin(u * Math.PI / 2) * 24);
    for (const a of [-Q, 3 * Q]) {
      S.line(pt(a, R, 1), pt(a, R, H - 12), GD, 60);
      S.line(pt(a, R - 1, 2), pt(a, R - 1, H - 12), GL, 3);
      const arc = [];
      for (let i = 0; i <= 14; i++) arc.push(dome(a, i / 14));
      S.path(arc, GD, 60);
    }
    const ring = (r, z, a0, a1, c, tol) => { const p = []; for (let i = 0; i <= 36; i++) p.push(pt(a0 + (a1 - a0) * i / 36, r, z)); S.path(p, c, tol); };
    ring(R, 2, -Q, 3 * Q, GL, 60);
    ring(R, 2, 3 * Q, 7 * Q, G, 3);
    // ドームの艶
    S.line(pt(2.35 * Q, R - 1, 5), pt(2.35 * Q, R - 1, 27), WHITE, 60);
    S.line(pt(2.2 * Q, R - 1, 8), pt(2.2 * Q, R - 1, 27), GL, 60);
    const shine = [];
    for (let i = 1; i <= 10; i++) shine.push(dome(2.3 * Q, i / 14));
    S.path(shine, WHITE, 60);
    S.line(pt(-0.45 * Q, R - 1, 8), pt(-0.45 * Q, R - 1, 24), GL, 60);
    S.edge(() => S.ball([0, 0, H + 15.5], 3.2, ramp("#bfe0fa", 0.3)));
    S.dot([0, 0, H + 17], WHITE, 9, -1, 0);
    // 舞う金の光粉
    for (let i = 0; i < 12; i++) {
      const u = ((t + i * 4) % 48) / 48;
      const a = i * 2.4 + u * TAU * 0.5, r = 9 + (i % 3) * 3;
      const p = pt(a, r, 6 + ((i * 13) % 36) + Math.sin(u * TAU) * 4);
      if ((t + i * 5) % 12 < 3) S.star(p, 1, gold);
      else S.dot(p, gold, 3);
    }
    S.tw(t, 4, pt(2.35 * Q, R - 1, 27));
    S.tw(t, 28, [sw - 3, -sw + 3, cz + 7]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_bell_jar_rose_iso;
},
function(){
const selenite_satin_wand_iso = (() => {
  // 絹糸のように白く透き通る透石膏の柱石　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 40, OY = 57, K = 0.87;
  const base = ramp("#f0eefa", 0.34), stripe = ramp("#d4d0ea", 0.34), stripeD = ramp("#bbb8da", 0.32), bright = ramp("#ffffff", 0.14), sheen = flat("#ffffff"), sheen2 = flat("#e2f4ff"), stand = ramp("#4a3a52", 0.55), velvet = ramp("#6a4a8c"), brass = ramp("#e0ae48");
  function build(t, S) {
    // 紫の敷布を張った小さな台
    S.edge(() => S.cyl(0, 0, -7, -2, 20, 20, stand, (x, y, z) => (z > -4 && z < -3) ? brass : stand));
    S.cyl(0, 0, -2, 0, 18, 17, velvet);
    const band = 13 * Math.sin(TAU * t / 48);
    const fiber = (x, y, z) => {
      const u = (x - y) * 0.707;
      const d = Math.abs(u - band * 0.55 - (z - 26) * 0.03);
      const f = Math.floor((x * 1.9 + y * 1.3) + 60);
      if (d < 1.1) return sheen;
      if (d < 2.6) return (f % 2) ? sheen2 : bright;
      if (f % 4 === 0) return stripeD;
      if (f % 4 === 2) return stripe;
      return ((Math.floor(z / 7) + f) % 9 === 0) ? bright : base;
    };
    const hex = (cx, cy, r) => { const p = []; for (let i = 0; i < 6; i++) p.push([cx + Math.cos(i * Math.PI / 3 + 0.26) * r, cy + Math.sin(i * Math.PI / 3 + 0.26) * r]); return p; };
    // 主役の細長い結晶ワンド（少し傾ける）
    S.rot(Ry(0.2), [-2, 0, 0], [-2, 0, 0]);
    S.edge(() => S.grp(() => {
      S.vpr(0, 50, hex(-2, -1, 8), base, fiber);
      for (let i = 0; i < 6; i++) S.vpr(50 + i * 1.2, 51.2 + i * 1.2, hex(-2, -1, 7 - i * 1.05), base, fiber);
    }));
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + 0.26, x = -2 + Math.cos(a) * 8.1, y = -1 + Math.sin(a) * 8.1;
      S.line([x, y, 1], [x, y, 49.5], k < 3 ? bright[3] : stripeD[1], 1.5);
    }
    S.end();
    // 添えた短い欠片
    for (const [cx, cy, r, h, ax] of [[9, 3, 4, 17, 0.28], [1, 11, 3.2, 11, -0.18], [-11, 7, 2.6, 7, -0.4]]) {
      S.rot(Ry(ax), [cx, cy, 0], [0, 0, 0]);
      S.edge(() => S.grp(() => {
        S.vpr(0, h, hex(cx, cy, r), base, fiber);
        S.vpr(h, h + 1.4, hex(cx, cy, r * 0.65), bright);
      }));
      S.end();
    }
    for (const [x, y] of [[11, 11], [-4, 15], [14, -6]]) S.edge(() => S.vpr(0, 2.2, hex(x, y, 1.9), stripe));
    S.tw(t, 6, [6, -2, 56]);
    S.tw(t, 20, [0, 7, 40]);
    S.tw(t, 33, [13, 5, 16]);
    S.tw(t, 42, [2, 6, 15]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return selenite_satin_wand_iso;
},
function(){
const dan_bau_monochord_iso = (() => {
  // 一本の弦としなる竹竿で奏でるベトナムのダンバウ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 42, OY = 54, K = 0.82;
  const lac = ramp("#7a241e", 0.55), lacD = ramp("#4a161a", 0.55), top = ramp("#b4582c", 0.45), gold = ramp("#e8b84a"), black = ramp("#33252c", 0.6), bamboo = ramp("#d8a548", 0.45), node = ramp("#8c5a26"), gourd = ramp("#8a2e22", 0.55), pearl = flat("#e6f6f0");
  function build(t, S) {
    const bend = wave(t, 2), decay = 1 - ((t % 24) / 24) * 0.45;
    const X0 = -29, X1 = 29;
    // 脚
    for (const x of [-25, 25]) for (const y of [-4, 4]) S.edge(() => S.box(x, y, -5, 2, 1.8, 3, black));
    // 漆塗りの共鳴箱
    S.edge(() => S.box(0, 0, 2.5, 30, 6.5, 4.5, lac, (x, y, z, i, nz) => {
      if (nz > 0.5) {
        if (Math.abs(y) > 5 || Math.abs(x) > 28) return gold;
        if (Math.abs(y) > 3.8) return lacD;
        return Math.sin(x * 0.5 + y * 1.7) > 0.8 ? lac : top;
      }
      if (z > 5.6 || z < -0.8) return gold;
      const u = ((x + 36) % 12) - 6, v = z - 2.5;
      if (Math.abs(u) + Math.abs(v) * 1.5 < 3.4) return Math.abs(u) + Math.abs(v) * 1.5 < 1.3 ? pearl : gold;
      if (Math.abs(v - Math.sin(x * 0.7) * 1.3) < 0.45) return gold;
      return lac;
    }));
    S.edge(() => S.box(X1 - 4, 0, 8, 1.4, 3, 1.4, black));
    S.ball([X1 - 1, 3, 8.6], 1.4, gold);
    // しなる竹竿とひょうたん
    const lean = bend * 4.2 * decay;
    const rx = X0 + 4;
    S.edge(() => S.box(rx, 0, 8, 2.6, 2.6, 1.4, black));
    const rod = [[rx, 0, 8], [rx - 0.5 + lean * 0.1, 0, 18], [rx - 2 + lean * 0.45, 0, 27], [rx - 5.5 + lean, 0, 34], [rx - 9 + lean * 1.3, 0, 36.5]];
    S.edge(() => S.chain(rod, 1.6, 0.9, bamboo));
    const gx = rx - 0.8 + lean * 0.2;
    S.edge(() => S.grp(() => {
      S.ell(gx, 0, 19, 5, 5, 4.2, gourd, (x, y, z) => Math.abs(z - 19) < 0.7 ? gold : gourd);
      S.ell(gx, 0, 23.6, 3, 3, 2.2, gourd);
    }));
    S.ball([rod[4][0], 0, rod[4][2]], 1.5, node);
    // 一本の弦（大きく波打って震える）
    const a = [gx + 3.6, 2, 19], b = [X1 - 4, 0, 10];
    const amp = 4.6 * decay * Math.cos(TAU * t / 6);
    const curve = (k) => {
      const p = [];
      for (let i = 0; i <= 20; i++) { const u = i / 20; p.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + Math.sin(u * Math.PI) * k]); }
      return p;
    };
    S.path(curve(amp * -0.8), hx("#c8a8b8"), 6);
    S.path(curve(amp), hx("#2c2036"), 9);
    // 弾く音の粒
    const ink = hx("#8a3a9a"), ink2 = hx("#d8902a");
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      const s = S.scr(4 + i * 9, 0, 20);
      const x = s[0] + Math.round(Math.sin(u * TAU + i) * 3), y = s[1] - Math.round(u * 16), c = i % 2 ? ink2 : ink;
      for (let j = 0; j < 6; j++) S.raw(x + 2, y - j, c);
      S.raw(x + 3, y - 5, c); S.raw(x + 4, y - 4, c);
      for (let j = 0; j < 3; j++) { S.raw(x + j, y, c); S.raw(x + j, y + 1, c); }
    }
    S.tw(t, 12, [8, 7, 6]);
    S.tw(t, 36, [-12, 7, 4]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dan_bau_monochord_iso;
},
function(){
const shark_tooth_rows_iso = (() => {
  // 何列にも並ぶサメの鋭い歯列　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影（sx = x - y, sy = (x + y) / 2 - z）。視線(1,1,1)と立体の交点で上面・左面・右面を陰影付けする。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const wave = (t, k, p) => Math.sin(TAU * k * t / N + (p || 0));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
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
    const bx = OX + K * (o.bc[0] - o.bc[1]), by = OY + K * ((o.bc[0] + o.bc[1]) * 0.5 - o.bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    o.bb = [bx - rx, bx + rx, by - ry, by + ry];
    if (o.v) {
      const b = [1e9, -1e9, 1e9, -1e9];
      for (const q of o.v) { const s = scr(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0] - 1); b[1] = Math.max(b[1], s[0] + 1); b[2] = Math.min(b[2], s[1] - 1); b[3] = Math.max(b[3], s[1] + 1); }
      o.bb = b;
    }
    prims.push(o);
  }
  // 凸多角形の各辺を平面にした角柱。ax: 0=上下方向, 1=y方向, 2=x方向に押し出す
  function prism(ax, u0, u1, poly, mat, pat) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? poly.slice().reverse() : poly, pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const v = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))), b = bounds(v);
    add(0, { pl, v, c: b[0], r: b[1], mat, pat });
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, v, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); s[0] += dx || 0; s[1] += dy || 0; stamps.push([1, s, s, c, tol === undefined ? 3 : tol]); },
    raw(x, y, c) { stamps.push([2, Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  const Q = new Float64Array(7); // 交点の距離・法線・局所座標
  let hin = false;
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
      s = hi; Q[1] = P[bi]; Q[2] = P[bi + 1]; Q[3] = P[bi + 2];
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
        s = zb; Q[1] = 0; Q[2] = 0; Q[3] = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; Q[1] = 0; Q[2] = 0; Q[3] = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              Q[1] = -wx / l; Q[2] = -wy / l; Q[3] = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        Q[1] = x / l; Q[2] = y / l; Q[3] = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      Q[1] = nx / l; Q[2] = ny / l; Q[3] = nz / l;
    }
    Q[0] = s; Q[4] = ox + s * dx; Q[5] = oy + s * dy; Q[6] = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 手前の立体から描くと、奥の計算をまとめて省ける
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[1]));
      const ya = Math.max(2, Math.floor(p.bb[2])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          if (dep[y * size + x] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * Q[0];
          if (dv <= dep[i]) continue;
          const hnx = Q[1], hny = Q[2], hnz = Q[3];
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(Q[4], Q[5], Q[6], hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目と外周に線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else put(s[1], s[2], s[3]);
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
      put(q[0], q[1], r ? WHITE : q[3]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
  }

  const OX = 34, OY = 43, K = 0.95;
  const gum = ramp("#e8848c", 0.45), gumD = ramp("#b84e62", 0.5), tooth = ramp("#f8f6ee", 0.34), tooth2 = ramp("#d8d4d0", 0.4), tooth3 = ramp("#b0aab6", 0.45), cart = ramp("#e6d8c0", 0.4);
  function build(t, S) {
    const bite = Math.max(0, wave(t, 2));
    const gap = 4.5 - bite * 3.8;
    const jaw = (dir) => {
      const oz = dir * gap;
      // 顎の弧：a=0..π（横=x、上下=z）。両端は口角
      const P = (a, k, grow) => [Math.cos(a) * (24 + k * grow), -k * 4.2, oz + dir * Math.pow(Math.sin(a), 0.8) * (20 + k * grow * 0.8)];
      const arc = [];
      for (let i = 0; i <= 22; i++) arc.push(P(0.02 + i / 22 * (Math.PI - 0.04), 1.6, 1.8));
      S.edge(() => S.chain(arc, 3.6, 3.6, gumD));
      // 奥から手前へ3列の歯
      for (const [k, mat, n, L] of [[2, tooth3, 12, 5], [1, tooth2, 13, 6], [0, tooth, 12, 8]]) {
        const lip = [];
        for (let i = 0; i <= 22; i++) lip.push(P(0.04 + i / 22 * (Math.PI - 0.08), k, 2.4));
        S.edge(() => S.chain(lip, k ? 2.4 : 3, k ? 2.4 : 3, gum));
        for (let i = 0; i < n; i++) {
          const a = (i + 0.5 + (k === 1 ? 0 : 0.1)) / n * Math.PI;
          if (a < 0.1 || a > Math.PI - 0.1) continue;
          const p = P(a, k, 2.4);
          const len = L * (0.6 + 0.4 * Math.sin(a));
          let nx = -p[0] / 24, nz = -(p[2] - oz) / 20;
          const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
          nz = nz * 0.7 - dir * 0.5;
          const l2 = Math.hypot(nx * 0.8, nz) || 1; const vx = nx * 0.8 / l2, vz = nz / l2;
          const tip = [p[0] + vx * len, p[1] + 1.4, p[2] + vz * len];
          S.edge(() => S.grp(() => {
            for (let j = 0; j < 4; j++) {
              const u = j / 3, v = 1.2 + (len - 1.2) * u;
              S.ball([p[0] + vx * v, p[1] + 1.2 + 0.2 * u, p[2] + vz * v], (k ? 1.7 : 2.3) * (1 - u) + 0.5 * u, mat);
            }
          }));
          if (k === 0 && i % 4 === 1 && bite > 0.7) S.star(tip, 2, hx("#bfe4ff"));
        }
      }
    };
    jaw(-1);
    jaw(1);
    // 口角の軟骨
    for (const s of [-1, 1]) {
      S.edge(() => S.chain([[s * 28, -7, gap + 1], [s * 31, -7, 0], [s * 28, -7, -gap - 1]], 3.6, 3.6, cart));
    }
    S.tw(t, 2, [-9, 2, gap + 13]);
    S.tw(t, 26, [11, 2, -gap - 12]);
    S.tw(t, 16, [3, 2, -gap - 14], hx("#bfe4ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shark_tooth_rows_iso;
}
]);
