window.pixelBatch("9951-iso",[
function(){
const mat_ice_cube_block_iso = (() => {
  // 透き通る氷ブロック　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 40;
const iTop = flat("#e4f8ff"), iLeft = flat("#a9e1f8"), iRight = flat("#74bfeb"), iFloor = flat("#8fd0f2"), iBackL = flat("#c2ecfc"), iBackR = flat("#5ba8de");
const iEdge = flat("#eefcff"), iEdgeLo = flat("#4f98d2"), iMid = flat("#bfeafa"), iWhite = flat("#ffffff"), iInner = flat("#d6f3fd"), iDeep = flat("#4a93cf");
const E = 15.6;
const BUBBLE = [[2, 6, -6, 2.6], [-7, -2, 3, 1.8], [7, -5, 5, 1.5], [-3, 8, -10, 1.4], [8, 3, -9, 1.1]];
function build(t, S) {
  const planes = [[1, 0, 0, E], [-1, 0, 0, E], [0, 1, 0, E], [0, -1, 0, E], [0, 0, 1, E], [0, 0, -1, E]];
  for (const [u, v] of [[0, 1], [0, 2], [1, 2]]) for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const n = [0, 0, 0, (2 * E - 2.6) * 0.7071];
    n[u] = a * 0.7071; n[v] = b * 0.7071;
    planes.push(n);
  }
  const sweep = -41 + t * 1.75;
  S.pl(planes, [0, 0, 0], E * 1.8, iLeft, (x, y, z, nx, ny, nz) => {
    const top = nz > 0.9, left = ny > 0.9, right = nx > 0.9;
    const band = (x - y) * 0.55 + z * 0.8 - sweep;
    const lit = (band > 0 && band < 3.6) || (band > 5.4 && band < 6.8);
    if (!top && !left && !right) { // 面取りした角
      if (lit) return iWhite;
      return nz > 0.4 || (ny > 0.4 && nx > 0.4) ? iEdge : iEdgeLo;
    }
    if (lit) return top ? iWhite : left ? iEdge : iMid;
    // 表面の反射
    if (left) {
      const g = x + z * 0.9;
      if (z > -6 && ((g > -9 && g < -6.4) || (g > -4.4 && g < -3.2))) return iWhite;
    }
    if (top && x + y < -13 && x > -11.5 && y > -11.5) return iWhite;
    if (right && y < -9 && z > 2 && mod(z, 11) < 8) return iMid;
    // 内部の気泡（視線が球の近くを通るか）
    for (const [bx, by, bz, r] of BUBBLE) {
      const vx = x - bx, vy = y - by, vz = z - bz, k = (vx + vy + vz) / 3, g = Math.hypot(vx - k, vy - k, vz - k);
      if (g < r) return g > r - 0.9 || (vx - k + vz - k < -0.5) ? iWhite : iInner;
    }
    // 透けて見える奥の面と稜線
    const d = Math.min(x + E, y + E, z + E), px = x - d, py = y - d, pz = z - d;
    const ax = px + E, ay = py + E, az = pz + E;
    const near = (ax < 1.25 ? 1 : 0) + (ay < 1.25 ? 1 : 0) + (az < 1.25 ? 1 : 0);
    if (near >= 2) return iEdge;
    if (top) return az < 0.1 ? iInner : iTop;
    const crack = Math.abs((x - 3) * 0.7 - (z + 2) + 3 * Math.sin(y * 0.4));
    if (left && crack < 0.7 && x > -4 && x < 13) return iEdge;
    if (az < 0.1) return left ? iFloor : iBackR;
    if (ax < 0.1) return left ? iBackL : iFloor;
    return right ? iRight : iLeft;
  });
  // 冷気の粒
  const ink = hx("#3f86c4"), pale = hx("#e8f8ff");
  const P = [[14, 17, 0], [67, 17, 11], [20, 11, 24], [60, 11, 35], [13, 66, 29], [67, 65, 5], [67, 13, 41]];
  for (const [x0, y0, off] of P) {
    const u = mod(t + off, N) / N, y = Math.round(y0 - u * 7 + 3), x = Math.round(x0 + Math.sin(u * TAU + off) * 1.4);
    if (u < 0.08 || u > 0.9) { S.dot(x, y, ink); continue; }
    const r = u > 0.25 && u < 0.7 ? 2 : 1;
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const m = Math.abs(i) + Math.abs(j);
      if (m === r + 1) S.back(x + i, y + j, ink);
      else if (m <= r) S.back(x + i, y + j, pale);
    }
  }
  S.tw(t, 4, 23, 28, hx("#bfe9ff"));
  S.tw(t, 22, 55, 55, hx("#d8f6ff"));
  S.tw(t, 36, 58, 25, hx("#bfe9ff"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_ice_cube_block_iso;
},
function(){
const mat_star_dust_jar_iso = (() => {
  // 星砂の小瓶　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 65;
const gold = ramp("#f7bc2c", 0.46), goldHi = ramp("#ffd95a", 0.36), goldDk = ramp("#d8861c", 0.46), spk = flat("#fff9cf"), white = flat("#ffffff");
const glass = ramp("#cbeaf8", 0.32), glassDk = ramp("#8fbfe0", 0.4), deck = ramp("#ffe27a", 0.3);
const cork = ramp("#c98f52"), corkDk = ramp("#9a6436"), ribbon = ramp("#8a5ad6", 0.48), ribbonHi = ramp("#b48cf0", 0.4), charm = hx("#ffd23c"), charmDk = hx("#a8661a");
const R = 20, RZ = 18, CZ = 18, FILL = 21;
function build(t, S) {
  const phase = Math.floor(t / 3) % 16;
  const level = (x, y) => FILL + 1.3 * Math.sin(x * 0.28 + 1) + 1.1 * Math.sin(y * 0.24 - 0.6);
  const grain = (x, y, z) => {
    const h = hash(x * 1.05, y * 1.05, z * 1.05);
    if (Math.floor(h * 997) % 16 === phase && h < 0.6) return spk;
    return h < 0.17 ? goldHi : h > 0.8 ? goldDk : gold;
  };
  const jar = (x, y, z) => {
    const nx = x / (R * R), ny = y / (R * R), nz = (z - CZ) / (RZ * RZ), l = Math.hypot(nx, ny, nz) || 1;
    const lit = (-0.42 * nx + 0.5 * ny + 0.76 * nz) / l;
    if (lit > 0.965) return white;
    const th = Math.atan2(y, x);
    if (th > 1.9 && th < 2.12 && z > 7 && z < 29) return white;
    if (th > -0.52 && th < -0.34 && z > 10 && z < 24) return glass;
    const f = level(x, y);
    if (z < f) return f - z < 1 ? goldHi : grain(x, y, z);
    const d = z - f, X = x - d, Y = y - d, cap = 1 - Math.pow((f - CZ) / RZ, 2);
    if (d < 10 && (X * X + Y * Y) / (R * R) < cap) {
      const h = hash(X, Y, 5);
      return h < 0.1 ? spk : h < 0.4 ? goldHi : deck;
    }
    const face = (nx + ny + nz) / l / 1.732;
    return face < 0.42 ? glassDk : glass;
  };
  S.ell(0, 0, CZ, R, R, RZ, glass, jar);
  S.cyl(0, 0, 33, 39, 7.4, 7.4, glass, (x, y) => { const th = Math.atan2(y, x); return th > 1.85 && th < 2.2 ? white : x + y < 4 ? glassDk : glass; });
  S.cyl(0, 0, 39, 42, 9.4, 9.4, glass, (x, y, z, nx, ny, nz) => nz > 0.9 ? white : glass);
  S.cyl(0, 0, 42, 49.5, 6.6, 7.9, cork, (x, y, z) => hash(x, y, z) < 0.2 ? corkDk : cork);
  S.over(() => {
    S.cyl(0, 0, 34, 37, 8.4, 8.4, ribbon, (x, y, z) => z > 36 ? ribbonHi : ribbon);
    const k = 8.4 * 0.7071, sw = Math.sin(t / N * TAU * 2) * 1.3;
    S.rot(Rz(-Math.PI / 4), [k, k, 35.5]);
    for (const s of [-1, 1]) {
      S.ell(k + s * 4.4, k + 1, 36.3, 3.8, 1.8, 2.7, ribbonHi);
      S.rod([k + s, k + 1.2, 35], [k + s * 4.5 + sw * 0.4, k + 2.6, 27.5], 1.2, 1.5, ribbon);
    }
    S.ball([k, k + 2, 35.5], 2.2, ribbon);
    S.end();
  });
  // 表面の星形の砂粒
  const STAR = ["..a..", ".aba.", "abbba", ".aba.", "a...a"];
  [[19, 4, 12], [5, 19.4, 15], [15, 13.6, 7], [18, 8, 20], [9, 17, 6]].forEach((p, i) => {
    const on = Math.floor(t / 6 + i * 3) % 8 < 2;
    S.stamp(p, STAR, on ? { a: hx("#fff3a8"), b: hx("#ffffff") } : { a: hx("#c9781a"), b: hx("#fff0a0") }, 6);
  });
  S.stamp([9 + Math.sin(t / N * TAU * 2) * 0.8, 9, 26], ["...d...", "..dyd..", "ddyyydd", ".dyyyd.", "..ydy..", ".dd.dd."], { d: charmDk, y: charm }, 30);
  S.tw(t, 1, 14, 22);
  S.tw(t, 13, 67, 31);
  S.tw(t, 25, 18, 58);
  S.tw(t, 37, 61, 15);
  for (let i = 0; i < 6; i++) {
    const u = mod(t + i * 8, N) / N, x = [12, 68, 9, 70, 20, 62][i], y = [46, 52, 34, 40, 14, 66][i] - u * 10;
    S.back(x + Math.sin(u * TAU + i) * 2, y, hx(u < 0.5 ? "#f2a81e" : "#ffd23c"));
    if (u > 0.2 && u < 0.6) S.back(x + Math.sin(u * TAU + i) * 2, y + 1, hx("#c9781a"));
  }
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_star_dust_jar_iso;
},
function(){
const inst_grand_mini_piano_iso = (() => {
  // 黒いミニピアノ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 60; OX = 42;
const lac = ramp("#332e46", 0.55), lacHi = ramp("#6a648c", 0.4), lacDk = ramp("#221d30", 0.5), brass = ramp("#e0ac42", 0.45);
const ivory = ramp("#f4f1ea", 0.28), ivoryOn = ramp("#ffdf7a", 0.3), ebony = ramp("#2a2436", 0.5), felt = ramp("#c22c48", 0.45);
const board = ramp("#c98a34", 0.48), boardHi = ramp("#f0c060", 0.4), boardDk = ramp("#8a5a24", 0.45);
const OUTLINES = [
  [[-15, -8], [15, -8], [15, 8], [-15, 8]],
  [[-15, -8], [-15, -18], [-10, -23], [-3, -23], [2, -19], [8, -8]],
  [[5, -8], [5, -13], [11, -10.5], [15, -8]]
];
function build(t, S) {
  const a = t / N * TAU, sweep = -40 + t * 2;
  const body = (x, y, z, nx, ny, nz) => {
    if (nz > 0.9) {
      if (x > -12.4 && x < 12.4 && y < 3.5 && y > -19.5 && (y > -8 || x - (y + 8) * 0.9 < 4)) {
        if (y < 3.5 && y > 1.5) return felt;
        if (mod(x, 3.4) < 0.95) return boardHi;
        return mod(y + x * 0.4, 9) < 1.2 ? boardDk : board;
      }
      return lacHi;
    }
    if (z < 14.2) return brass;
    const d = x - y - sweep;
    return d > 0 && d < 3 ? lacHi : lac;
  };
  // 脚とキャスター
  for (const [x, y] of [[-12.5, -17], [-12.5, 6], [12.5, 6]]) {
    S.grp(() => {
      S.rod([x, y, 1.5], [x, y, 13], 1.5, 2.4, lac);
      S.ball([x, y, 1], 1.7, brass);
    });
  }
  S.rod([-2, 5, 13], [-2, 5, 4], 0.9, 0.9, lac);
  S.box(-2, 6, 3.4, 4, 1.6, 0.9, brass);
  S.grp(() => { for (const p of OUTLINES) S.vpr(13, 21, p, lac, body); });
  // 鍵盤
  S.over(() => {
    S.box(0, 11.4, 14.6, 15.6, 3.6, 1.6, lac);
    for (const s of [-1, 1]) S.box(s * 14.9, 11.2, 17, 1.2, 3.8, 2.4, lac);
  });
  const press = i => Math.max(0, Math.sin(a * 2 - i * 0.62));
  for (let i = 0; i < 11; i++) {
    const x = -12.5 + i * 2.5, p = press(i);
    S.box(x, 11.9, 16.9 - p * 1.2, 1.12, 3.3, 0.9, p > 0.75 ? ivoryOn : ivory);
  }
  S.over(() => {
    for (const i of [0, 1, 3, 4, 5, 7, 8]) S.box(-11.25 + i * 2.5, 9.6, 17.9 - press(i + 0.5) * 0.8, 0.55, 1.5, 0.6, ebony);
  });
  // 譜面立て
  S.over(() => {
    S.box(0, 4.6, 24.2, 7.5, 0.7, 3.2, lac, (x, y, z, nx, ny) => ny > 0.9 && Math.abs(x) < 6 && z > 22.6 && z < 26.4 ? (mod(z, 1.8) < 0.8 ? ebony : ivory) : lac);
  });
  // 開いた屋根
  S.over(() => {
    S.rot(Ry(-0.96), [-15, 0, 21.8]);
    S.grp(() => {
      for (const p of OUTLINES) S.vpr(21.6, 23, p, lac, (x, y, z, nx, ny, nz) => {
        if (nz > -0.9) return lacHi;
        const d = x * 0.9 + y * 0.6 - (-32 + t * 1.4);
        if (d > 0 && d < 3.4) return [lacHi[2], lacHi[2], lacHi[2], lacHi[3], lacHi[3]];
        const g = x * 0.9 + y * 0.6;
        if (g > -1 && g < 1.6) return [lac[3], lac[3], lac[3], lac[3], lac[3]];
        return [lac[2], lac[2], lac[2], lac[2], lac[2]];
      });
    });
    S.end();
  });
  const tip = [-15 + Math.cos(0.96) * 26, -5, 21.8 + Math.sin(0.96) * 26];
  S.over(() => S.rod([10, -5, 21], tip, 0.75, 0.75, brass));
  // 屋根の下から昇る音の光
  const NOTE = ["..##", "..#.#", "..#..", "###..", "###.."], NOTE2 = [".#####", ".#...#", ".#...#", "##..##", "##..##"];
  for (let i = 0; i < 3; i++) {
    const u = mod(t + i * 16, N) / N;
    const x = 48 + i * 7 + Math.sin(u * TAU + i * 2) * 3, y = 34 - u * 24 - i * 2;
    if (u > 0.04 && u < 0.92) S.icon(x, y, i === 1 ? NOTE2 : NOTE, hx(["#ffd23c", "#7fe0ff", "#ff9ccc"][i]));
  }
  S.tw(t, 5, 19, 38);
  S.tw(t, 27, 33, 14);
  S.tw(t, 40, 20, 55);
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_grand_mini_piano_iso;
},
function(){
const inst_electric_bass_red_iso = (() => {
  // 赤いエレキベース　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 47; OX = 38;
const red = ramp("#dc2530", 0.52), redHi = ramp("#ff6a5c", 0.4), redDk = ramp("#9a1228", 0.5);
const guard = ramp("#f6f4ef", 0.24), guardLn = ramp("#b9b6c6", 0.3), black = ramp("#2b2536", 0.5), chrome = ramp("#c3cbdc", 0.52);
const neckW = ramp("#d9a05c", 0.45), fret = ramp("#5a3220", 0.5), fretLn = ramp("#e2e6f0", 0.3), dotC = ramp("#fff0d0", 0.2);
function build(t, S) {
  const a = t / N * TAU, sweep = -45 + t * 2.1;
  const M = mul(Rz(-0.4), Ry(0.62));
  S.rot(M, [0, 0, 0]);
  const paint = (x, y, z) => {
    const d = z + x * 0.8 - sweep;
    if (d > 0 && d < 2.6) return redHi;
    const u = x / 12.5, v = (z + 16) / 12;
    if (u * u + v * v > 0.86 && z < -12) return redDk;
    return red;
  };
  S.grp(() => {
    S.oval(0, -17, 13, 11, -3, 2, red, paint);
    S.oval(0, -7.5, 10, 8.4, -3, 2, red, paint);
    S.ypr(-3, 2, [[-9.4, -8], [-3, -5], [-7.6, 7], [-10.8, 3]], red, paint);
    S.ypr(-3, 2, [[3, -7], [9.4, -9], [10.4, -1], [7.8, 1]], red, paint);
  });
  S.over(() => {
    S.ypr(2, 2.8, [[-5.6, -18], [0, -20], [5.4, -15], [4.8, -8], [-3, -4], [-6.6, -8]], guard, (x, y, z) => (x < -5.2 || x > 4.4 || z < -18.6) ? guardLn : guard);
  });
  S.over(() => {
    S.box(0, 3.3, -14.2, 4.2, 0.7, 1.6, black);
    S.box(0, 3.3, -8.4, 4.2, 0.7, 1.6, black);
    S.box(0, 3.2, -21.5, 4.3, 0.9, 1.5, chrome);
    for (const [x, z] of [[7.4, -19], [9.4, -15]]) S.ball([x, 3.2, z], 1.15, chrome);
  });
  S.over(() => {
    S.box(0, 0.2, 13, 3.2, 1.9, 17.5, neckW, (x, y, z, nx, ny) => {
      if (ny < 0.9) return neckW;
      if (mod(z, 4) < 0.85) return fretLn;
      if (Math.abs(x) < 1 && [6, 14, 22].some(d => Math.abs(z - d) < 1)) return dotC;
      return fret;
    });
    S.grp(() => {
      S.ypr(-1.5, 1.5, [[-3.2, 30], [3.2, 30], [4.4, 33.5], [3.4, 40], [-1, 41.5], [-5.6, 35.5]], red, (x, y, z) => z < 31.2 ? guard : red);
    });
  });
  S.over(() => {
    for (const [x, z] of [[-6.6, 33], [-6.2, 36], [-4.8, 39], [-2.6, 41.8]]) {
      S.rod([x + 2.4, 0, z - 0.6], [x, 0, z], 0.7, 0.7, chrome);
      S.ball([x, 0, z], 1.35, chrome);
    }
  });
  // 弦：低音のようにぷるんと振れる
  const cycle = t % 12, amp = 1.7 * Math.pow(1 - cycle / 12, 1.3), who = Math.floor(t / 12) % 4;
  const STR = [hx("#ffffff"), hx("#d5dbea"), hx("#ffffff"), hx("#d5dbea")];
  for (let i = 0; i < 4; i++) {
    const x = -2.4 + i * 1.6, on = i === who, pts = [];
    for (let k = 0; k <= 14; k++) {
      const u = k / 14, z = -21.5 + u * 51.5;
      const w = Math.sin(Math.PI * u) * Math.cos(t * Math.PI / 2 + i) * (on ? amp : amp * 0.22);
      pts.push([x + w, 4.3 - u * 2, z]);
    }
    S.path(pts, on && cycle < 8 ? hx("#ffe45a") : STR[i], 4);
    if (on && cycle < 7) {
      S.path(pts.map((p, k) => [p[0] + Math.sin(Math.PI * k / 14) * (amp + 0.9), p[1], p[2]]).slice(2, 8), hx("#ffd23c"), 4);
    }
  }
  const s = S.scr(0, 5, -11);
  S.end();
  if (cycle < 8) {
    const r = 17 + cycle * 1.4;
    for (let i = -6; i <= 6; i++) {
      const th = 0.72 * Math.PI + i * 0.055;
      S.back(s[0] + Math.cos(th) * r, s[1] + Math.sin(th) * r, hx(cycle < 4 ? "#ff7a5c" : "#ffb08c"));
      S.back(s[0] - Math.cos(th) * r, s[1] - Math.sin(th) * r * 0.9 + 8, hx(cycle < 4 ? "#ff7a5c" : "#ffb08c"));
    }
    S.star(s[0] + 1, s[1], [2, 3, 2, 1, 0, 0, 0, 0][cycle], hx("#ffe45a"));
  }
  S.tw(t, 20, 62, 13);
  S.tw(t, 42, 25, 60);
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_electric_bass_red_iso;
},
function(){
const inst_acoustic_cello_iso = (() => {
  // 小さなチェロ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 53;
const amber = ramp("#b9571c", 0.52), amberHi = ramp("#dc8030", 0.45), amberTop = ramp("#f2a248", 0.45), rimW = ramp("#6e2c14", 0.5);
const ebon = ramp("#2c2230", 0.5), maple = ramp("#eabc7a", 0.42), steel = ramp("#c9d0e0", 0.5), bowW = ramp("#8a3a24", 0.5), hair = ramp("#f8f0d8", 0.28);
function build(t, S) {
  const a = t / N * TAU, sweep = -38 + t * 1.9;
  S.rot(Rz(-0.34), [0, 0, 0]);
  const BOUT = [[-3, 12.8, 11], [16, 9.8, 8.8]];
  const plate = (x, y, z, nx, ny) => {
    if (ny < 0.9) return amber;
    let inner = 9;
    for (const [cz, rx, rz] of BOUT) inner = Math.min(inner, (x / rx) * (x / rx) + ((z - cz) / rz) * ((z - cz) / rz));
    if (Math.abs(x) < 7 && z > 3 && z < 11) inner = Math.min(inner, Math.abs(x) / 7.6);
    if (inner > 0.84) return rimW;
    if (inner > 0.68) return maple;
    const d = z - x * 0.9 - sweep;
    if (d > 0 && d < 2.4) return amberTop;
    const g = Math.hypot(x + 2, z - 2);
    if (g < 8.5) return amberTop;
    return mod(x + Math.sin(z * 0.2), 3.6) < 0.9 ? amber : amberHi;
  };
  S.rod([0, -0.5, -18.5], [0, -0.5, -13], 0.7, 1.2, steel);
  S.grp(() => {
    for (const [cz, rx, rz] of BOUT) S.oval(0, cz, rx, rz, -4.5, 3, amber, plate);
    S.ypr(-4.5, 3, [[-7, 2], [7, 2], [6.6, 13], [-6.6, 13]], amber, plate);
  });
  // f字孔
  for (const s of [-1, 1]) {
    const pts = [[s * 5.4, 3.5, 3], [s * 6.8, 3.5, 2.6], [s * 6, 3.5, -0.5], [s * 6.4, 3.5, -4.5], [s * 7.8, 3.5, -7], [s * 6.2, 3.5, -7.8]];
    S.path(pts, hx("#2a0f18"), 4);
    S.path(pts.slice(1, 5).map(p => [p[0] + s * 0.9, p[1], p[2]]), hx("#2a0f18"), 4);
  }
  S.over(() => {
    S.ypr(3, 4.2, [[-2.4, -13], [2.4, -13], [3.6, -3.5], [-3.6, -3.5]], ebon);
    S.box(0, 4.2, 0.6, 4.4, 0.9, 1.2, maple);
    S.box(0, 4, 17, 2.1, 0.8, 10.5, ebon);
  });
  S.over(() => {
    S.box(0, 0.8, 29.5, 2.1, 1.8, 5, amberHi);
    S.box(0, 1, 35.6, 2.3, 1.6, 2.8, amber, (x, y, z, nx, ny) => ny > 0.9 && Math.abs(x) < 1.1 ? ebon : amber);
    S.ball([0, 1.2, 40.4], 3.3, amber);
  });
  S.over(() => {
    for (const [s, z] of [[-1, 34.4], [1, 36.4], [-1, 37.6], [1, 33.2]]) {
      S.rod([s * 1.6, 1, z], [s * 5, 1, z], 0.75, 0.75, ebon);
      S.ball([s * 5.4, 1, z], 1.3, ebon);
    }
  });
  S.stamp([0, 4.4, 40.4], [".aaa.", "a...a", "a.a.a", "a.aa.", ".a..."], { a: hx("#5a220e") }, 8);
  for (const [i, x] of [-1.4, 0, 1.4].entries()) S.line([x * 1.3, 5.2, -6], [x * 0.7, 3.5, 35], hx(i === 1 ? "#eef0f8" : "#a9a4b8"), 4);
  S.end();
  // 弓
  const go = Math.sin(a * 2) * 7, lift = Math.cos(a * 2) * 0.5;
  S.rot(Rz(-0.34), [0, 0, 0], [go * 0.94, -go * 0.33, 0]);
  S.over(() => {
    S.rod([-19, 8.4, 4.6 + lift], [18, 8.4, 12.6 + lift], 0.95, 0.95, bowW);
    S.rod([-19, 8.4, 1 + lift], [18, 8.4, 9.4 + lift], 0.75, 0.75, hair);
    S.box(-18.4, 8.4, 2.4 + lift, 2, 1.1, 1.9, ebon);
    S.box(18, 8.4, 10.5 + lift, 1, 0.9, 1.8, bowW);
  });
  const s = S.scr(0, 8.4, 6);
  S.end();
  S.star(s[0], s[1], [1, 2, 3, 2, 1, 0, 0, 0][t % 8], hx("#ffe9a0"));
  const NOTE = ["..##", "..#.#", "..#..", "###..", "###.."];
  for (let i = 0; i < 2; i++) {
    const u = mod(t + i * 24, N) / N;
    if (u > 0.05 && u < 0.9) S.icon((i ? 13 : 60) + Math.sin(u * TAU) * 3, 40 - u * 24, NOTE, hx(i ? "#ffb347" : "#ffd23c"));
  }
  S.tw(t, 16, 28, 56, hx("#ffc94a"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_acoustic_cello_iso;
},
function(){
const inst_clarinet_black_iso = (() => {
  // 黒いクラリネット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 40;
const ebo = ramp("#29253c", 0.52), eboHi = ramp("#6f6b98", 0.4), eboGl = ramp("#b9bbe0", 0.3);
const silver = ramp("#c6cedf", 0.55), silverHi = ramp("#f4f7ff", 0.25), reed = ramp("#e6bd78", 0.4), padC = hx("#5a5874"), white = hx("#ffffff");
function build(t, S) {
  const axis = norm([0.56, -0.47, 0.68]), M = aim(axis), C = [0, 0, 0], q = 0.875;
  const lv = [M[0] + M[3] + M[6], M[1] + M[4] + M[7]], fl = Math.hypot(lv[0], lv[1]);
  const f = [lv[0] / fl, lv[1] / fl], s = [-f[1], f[0]];
  const sweep = -36 + t * 1.65;
  const tube = (x, y, z) => {
    const u = (x * s[0] + y * s[1]) / (Math.hypot(x, y) || 1);
    const d = z - sweep;
    if (d > 0 && d < 5 && u > -0.75 && u < 0.25) return u > -0.5 && u < -0.1 ? eboGl : eboHi;
    if (u > -0.66 && u < -0.28) return eboHi;
    return ebo;
  };
  const metal = (x, y, z) => Math.abs(z - sweep - 2) < 3 ? silverHi : silver;
  S.rot(M, C);
  // 管体（ベル・下管・上管・樽・歌口）
  S.grp(() => {
    S.cyl(0, 0, -30 * q, -23 * q, 8, 4.9, ebo, tube);
    S.cyl(0, 0, -23 * q, 19 * q, 4.6, 4.6, ebo, tube);
    S.cyl(0, 0, 19 * q, 25 * q, 5.2, 4.9, ebo, tube);
    S.cyl(0, 0, 25 * q, 34 * q, 4.4, 2.2, ebo, tube);
  });
  S.over(() => {
    S.cyl(0, 0, -32.5 * q, -30 * q, 8.4, 8.2, silver, (x, y, z, nx, ny, nz) => nz < -0.9 ? ebo : metal(x, y, z));
    for (const [z0, z1, r] of [[-23.6, -21.8, 5.3], [-3, 0, 5.4], [18, 19.6, 5.6], [24.6, 26, 5.2]]) S.cyl(0, 0, z0 * q, z1 * q, r, r, silver, metal);
    S.cyl(0, 0, 28 * q, 30.4 * q, 3.9, 3.5, silver, metal);
  });
  // リード
  S.over(() => S.rod([f[0] * 3.4, f[1] * 3.4, 27.2 * q], [f[0] * 2.4, f[1] * 2.4, 33.6 * q], 1.5, 0.9, reed));
  // 銀のキーと支柱
  const K = (z, off, r) => [f[0] * r + s[0] * off, f[1] * r + s[1] * off, z * q];
  S.over(() => {
    S.rod(K(-19, 3.4, 4.4), K(-5, 3.4, 4.4), 0.62, 0.62, silver, metal);
    S.rod(K(2, 3.4, 4.4), K(16, 3.4, 4.4), 0.62, 0.62, silver, metal);
    for (const [z, off, r] of [[-19.5, 3, 1.9], [-15, 0, 1.6], [-10.5, 0, 1.6], [-5.5, 2.8, 1.8], [3.5, 0, 1.6], [8, 0, 1.6], [12.5, 0, 1.6], [16, 3.2, 1.7]]) {
      const p = K(z, off, 4.6);
      S.grp(() => S.ball(p, r, silver, metal));
    }
  });
  for (const z of [-15, -10.5, 3.5, 8, 12.5]) S.stamp(K(z, 0, 6.5), ["d"], { d: padC }, 3);
  const g = S.scr(...K(Math.max(-20, Math.min(22, sweep)), 2, 6));
  S.end();
  S.star(g[0], g[1], [1, 2, 3, 2, 1, 2, 3, 2][t % 8], hx("#9fd4ff"));
  const NOTE = ["..##", "..#.#", "..#..", "###..", "###.."], NOTE2 = [".#####", ".#...#", ".#...#", "##..##", "##..##"];
  for (let i = 0; i < 3; i++) {
    const u = mod(t + i * 16, N) / N;
    const x = [12, 22, 58][i] + Math.sin(u * TAU + i) * 3, y = [38, 22, 66][i] - u * 14;
    if (u > 0.05 && u < 0.9) S.icon(x, y, i === 1 ? NOTE2 : NOTE, hx(["#ffd23c", "#7fe0ff", "#ff9ccc"][i]));
  }
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_clarinet_black_iso;
},
function(){
const inst_brass_trombone_iso = (() => {
  // 金のトロンボーン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 47; OX = 38;
const brass = ramp("#e9b032", 0.55), brassHi = ramp("#ffd766", 0.4), brassDk = ramp("#b97a1c", 0.5), flash = ramp("#fff0b0", 0.22);
const inner = ramp("#8a5212", 0.5), deep = ramp("#52280c", 0.4), nickel = ramp("#cdd3e2", 0.52), cloth = ramp("#a8323e", 0.5);
function build(t, S) {
  const a = t / N * TAU, ext = 16.5 + 6 * Math.sin(a * 2), sweep = -30 + t * 1.6;
  const along = (x0, base) => (x, y, z) => {
    const d = x0 + z - sweep;
    return d > 0 && d < 3 ? flash : base;
  };
  // 奥のベル管
  S.grp(() => {
    S.rod([-19, -6, 16], [3, -6, 16], 2, 2.1, brass, along(-19, brass));
    S.rod([3, -6, 16], [9, -6, 16], 2.1, 3.5, brass, along(3, brass));
    S.rod([9, -6, 16], [13.5, -6, 16], 3.5, 6, brass, along(9, brass));
    S.rod([13.5, -6, 16], [16.5, -6, 16], 6, 10.6, brass, (x, y, z) => {
      const d = 13.5 + z - sweep;
      return d > 0 && d < 2 ? flash : brassHi;
    });
  });
  S.over(() => S.rod([15.6, -6, 16], [17, -6, 16], 11.2, 11.4, brassHi, (x, y, z, nx, ny, nz) => {
    if (nz < 0.9) return brassHi;
    const r = Math.hypot(x, y), th = Math.atan2(y, x);
    if (r > 9.4) return mod(th - t / N * TAU, TAU) < 0.9 ? flash : brassHi;
    if (r > 7) return brass;
    if (r > 4.4) return brassDk;
    return r > 2.3 ? inner : deep;
  }));
  // 後ろの曲がり管
  S.over(() => S.chain([[-19, -6, 16], [-23.5, -4, 14], [-24, 0, 9], [-20, 4, 3.5], [-12, 6, 2]], 2, 2, brass, null, 0.9));
  // 内管（固定）
  S.over(() => {
    S.rod([-20, 6, 13], [8, 6, 13], 1.35, 1.35, nickel);
    S.rod([-13, 6, 2], [8, 6, 2], 1.35, 1.35, nickel);
  });
  // 伸び縮みするU字スライド
  S.over(() => S.grp(() => {
    S.rod([ext - 17, 6, 13], [ext, 6, 13], 2.1, 2.1, brass, along(ext - 17, brass));
    S.rod([ext - 17, 6, 2], [ext, 6, 2], 2.1, 2.1, brass, along(ext - 17, brass));
    const pts = [];
    for (let i = 0; i <= 8; i++) { const th = i / 8 * Math.PI; pts.push([ext + Math.sin(th) * 5.5, 6, 7.5 + Math.cos(th) * 5.5]); }
    S.chain(pts, 2.1, 2.1, brass, null, 0.9);
  }));
  S.over(() => {
    S.rod([ext - 14, 6, 2], [ext - 14, 6, 13], 1.2, 1.2, brassHi);
    S.rod([ext - 14, 6, 5], [ext - 14, 6, 10], 1.9, 1.9, cloth);
    S.cyl(ext - 17, 6, 11.4, 14.6, 2.6, 2.6, nickel);
  });
  // ベルとスライドをつなぐ支柱と歌口
  S.over(() => {
    S.rod([-10, -6, 16], [-10, 6, 13], 1.1, 1.1, brassHi);
    S.rod([1, -6, 16], [1, 6, 13], 1.1, 1.1, brassHi);
    S.rod([-20, 6, 13], [-22.5, 6, 13], 1.3, 1.5, nickel);
    S.rod([-22.5, 6, 13], [-25.2, 6, 13], 1.4, 3.1, nickel);
  });
  const g = S.scr(17, -11.5, 22.5), tipx = S.scr(ext + 5, 6, 10);
  S.star(g[0], g[1], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][t % 12], hx("#ffe15a"));
  S.star(tipx[0], tipx[1], [0, 0, 0, 0, 0, 0, 1, 2, 3, 2, 1, 0][t % 12], hx("#ffe15a"));
  const NOTE = ["..##", "..#.#", "..#..", "###..", "###.."], NOTE2 = [".#####", ".#...#", ".#...#", "##..##", "##..##"];
  for (let i = 0; i < 2; i++) {
    const u = mod(t + i * 24, N) / N;
    if (u > 0.05 && u < 0.9) S.icon(59 + i * 7 + Math.sin(u * TAU) * 2, 26 - u * 17, i ? NOTE2 : NOTE, hx(i ? "#ff8fb4" : "#5cc8f0"));
  }
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_brass_trombone_iso;
},
function(){
const inst_wood_bongo_iso = (() => {
  // 木製ボンゴ太鼓　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 55;
const wood = ramp("#b4642c", 0.52), woodHi = ramp("#d4853e", 0.45), woodDk = ramp("#86401e", 0.5), dark = ramp("#5c3020", 0.48);
const chrome = ramp("#c3cbdc", 0.55), skin = ramp("#f6e6c4", 0.34), skinDk = ramp("#dcc193", 0.38), skinHit = ramp("#fff8e0", 0.16);
function drum(S, t, cx, cy, r, h, hitAt) {
  const d = mod(t - hitAt, 24), dent = d < 7 ? Math.max(0, Math.cos(d * 0.9)) * (1 - d / 7) * 2.4 : 0;
  S.grp(() => {
    S.cyl(cx, cy, 0, h * 0.55, r * 0.82, r * 0.99, wood, body);
    S.cyl(cx, cy, h * 0.55, h, r * 0.99, r * 0.95, wood, body);
  });
  function body(x, y, z, nx, ny, nz) {
    const th = Math.atan2(y - cy, x - cx), k = mod(th * 5.5, 1), pl = Math.floor(th * 5.5);
    if (z < 2) return dark;
    if (k < 0.14) return woodDk;
    if (th > 1.75 && th < 2.1) return woodHi;
    return hash(pl, Math.floor((z + pl * 3) / 5), r) < 0.28 ? woodHi : wood;
  }
  S.over(() => S.cyl(cx, cy, 4, 6.4, r * 0.9 + 0.5, r * 0.92 + 0.6, chrome));
  S.over(() => S.cyl(cx, cy, h - 1, h + 3 - dent * 0.5, r + 1, r + 1, chrome, (x, y, z, nx, ny, nz) => {
    if (nz < 0.9) return chrome;
    const q = Math.hypot(x - cx, y - cy);
    if (q > r - 0.8) return chrome;
    if (q > r - 2.4) return skinDk;
    if (dent > 0.4) {
      if (q < r * 0.24) return skinDk;
      if (q < r * 0.24 + dent * 1.6) return skinHit;
    }
    return Math.hypot(x - cx - 1, y - cy + 1) < r * 0.4 ? skinDk : skin;
  }));
  S.over(() => {
    for (const th of [-0.15, 0.85, 1.95]) {
      const x = cx + Math.cos(th) * (r + 0.9), y = cy + Math.sin(th) * (r + 0.9);
      S.rod([x, y, 6], [x, y, h + 1.5], 0.85, 0.85, chrome);
      S.ball([x, y, 7], 1.6, chrome);
    }
  });
}
function wave(S, t, cx, cy, h, r, hitAt) {
  const d = mod(t - hitAt, 24);
  if (d >= 13) return;
  const c = S.scr(cx, cy, h + 3);
  for (let ring = 0; ring < 2; ring++) {
    const e = d - ring * 4;
    if (e < 0) continue;
    const R = r * 0.55 + e * 1.15, col = hx(e < 5 ? "#ff7a45" : "#ffb347");
    for (let i = 0; i <= 22; i++) {
      const th = Math.PI * (1.2 + 0.6 * i / 22);
      if (e > 8 && i % 2) continue;
      const x = c[0] + Math.cos(th) * R * 1.05, y = c[1] - 5 + Math.sin(th) * R;
      S.back(x, y, col);
      if (e < 5) S.back(x, y + 1, col);
    }
  }
}
function build(t, S) {
  drum(S, t, 7.6, -8.6, 9.4, 22, 12);
  S.over(() => S.box(0, -1, 12, 4, 4, 4, dark, (x, y, z) => z > 14.6 ? woodDk : dark));
  S.over(() => drum(S, t, -6.6, 6.6, 11.8, 24, 0));
  wave(S, t, -6.6, 6.6, 24, 11.8, 0);
  wave(S, t, 7.6, -8.6, 22, 9.4, 12);
  S.tw(t, 6, 16, 16, hx("#ffd45c"));
  S.tw(t, 18, 63, 13, hx("#ffd45c"));
  S.tw(t, 32, 42, 9, hx("#ff9a70"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_wood_bongo_iso;
},
function(){
const inst_bell_glockenspiel_iso = (() => {
  // 銀の鉄琴　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 51;
const blue = ramp("#2f6fc8", 0.52), blueHi = ramp("#5b9ae8", 0.42), blueDk = ramp("#1d4488", 0.48), lining = ramp("#24365e", 0.45);
const steel = ramp("#c4cee0", 0.5), steelHi = ramp("#eef4ff", 0.35), flash = flat("#ffffff"), flashY = flat("#fff3a8"), rail = ramp("#7a4a34", 0.5);
const stick = ramp("#e0ac6a", 0.45), headR = ramp("#ee4f62", 0.5), headY = ramp("#ffcc3c", 0.48), brass = ramp("#e0b04a", 0.45);
function build(t, S) {
  const X = i => -15.4 + i * 4.4, L = i => 18.5 - i * 1.15, step = 5;
  const cur = t < 40 ? Math.floor(t / step) : -1;
  S.grp(() => {
    S.box(0, 0, 1.6, 19.6, 11.5, 3, blue, (x, y, z, nx, ny, nz) => nz > 0.9 ? lining : (z > 3.4 ? blueHi : z < -0.2 ? blueDk : blue));
  });
  S.over(() => S.grp(() => {
    for (const s of [-1, 1]) {
      S.box(s * 18.7, 0, 5.4, 0.9, 11.5, 1.4, blueHi);
      S.box(0, s * 10.6, 5.4, 19.6, 0.9, 1.4, blueHi);
    }
  }));
  S.over(() => {
    for (const s of [-1, 1]) S.vpr(4.4, 6, s < 0 ? [[-17.5, -7.4], [17.5, -3.8], [17.5, -1.8], [-17.5, -5.4]] : [[-17.5, 5.4], [17.5, 1.8], [17.5, 3.8], [-17.5, 7.4]], rail);
  });
  for (let i = 0; i < 8; i++) {
    const d = t - i * step, on = d >= 0 && d < 6, lift = on ? [1.8, 2.2, 1.4, 0.6, 0.8, 0.2][d] : 0;
    const x = X(i), z = 7.4 + lift, half = L(i) / 2;
    S.over(() => S.box(x, 0, z, 1.7, half, 1.1, steel, (px, py, pz, nx, ny, nz) => {
      if (on && d < 3) return nz > 0.9 && Math.abs(px - x) < 0.9 ? flash : flashY;
      if (nz < 0.9) return steel;
      if (on) return steelHi;
      return px - x < -0.3 ? steelHi : steel;
    }));
    for (const s of [-1, 1]) S.stamp([x, s * (half - 2.4), z + 1.2], ["a"], { a: hx("#5a5478") }, 3);
    if (on) { const p = S.scr(x, -half + 1, z + 3); S.star(p[0], p[1], [2, 3, 4, 3, 2, 1][d], hx("#ffd23c")); }
  }
  // 開いたふた
  S.over(() => {
    S.rot(Rx(0.34), [0, -11.5, 5]);
    S.grp(() => S.box(0, -12.4, 13.6, 19.6, 0.9, 8.6, blue, (x, y, z, nx, ny, nz) => {
      if (ny < 0.9) return blueHi;
      if (Math.abs(x) > 17.8 || z > 20.4) return blueHi;
      if (Math.abs(x) < 4.5 && Math.abs(z - 16.5) < 1.3) return brass;
      return mod(x - z * 0.8, 17) < 2.2 ? blueDk : lining;
    }));
    S.end();
  });
  S.over(() => { for (const x of [-8, 8]) S.box(x, 12, 1.8, 2, 0.8, 1.6, brass); });
  // 跳ねるバチ（左の音板から右へ）
  let hx0, hz;
  if (t < 40) {
    const u = (t % step) / step, k = Math.floor(t / step), next = Math.min(7, k + 1);
    hx0 = X(k) + (X(next) - X(k)) * u;
    hz = 10.6 + Math.sin(Math.PI * u) * 6;
  } else {
    const u = (t - 40) / 8;
    hx0 = X(7) + (X(0) - X(7)) * u;
    hz = 10.6 + Math.sin(Math.PI * u) * 11;
  }
  S.over(() => S.rod([hx0 + 8, 15.5, hz + 3.5], [hx0, 2.5, hz], 0.85, 0.85, stick));
  S.over(() => S.ball([hx0, 2.5, hz], 2.7, headR));
  // 添えたもう一本
  S.over(() => S.rod([-15, 16, -0.4], [3, 15.6, -0.4], 0.9, 0.9, stick));
  S.over(() => S.ball([4.6, 15.6, 0.6], 2.7, headY));
  S.tw(t, 42, 62, 20, hx("#8fd0ff"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_bell_glockenspiel_iso;
},
function(){
const inst_music_stand_sheet_iso = (() => {
  // 譜面台と楽譜　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = new Array(N);
  let OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function hash(a, b, c) {
    let n = (Math.imul(Math.round(a), 374761393) + Math.imul(Math.round(b), 668265263) + Math.imul(Math.round(c), 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function Ra(axis, a) { // 任意軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function aim(d) { // ローカルのz軸を方向dへ向ける
    const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
    return [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
  }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, rim = OUT;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.ol = rim;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    if (!o.bb) {
      const bx = OX + o.bc[0] - o.bc[1], by = OY + (o.bc[0] + o.bc[1]) * 0.5 - o.bc[2];
      let ex = o.r * 1.4143 + 1, ey = o.r * 1.2248 + 1;
      // 回転していない球・円柱は描画範囲をさらに絞る
      if (!curM && k === 2) { const w = Math.hypot(o.e[0], o.e[1]); ex = w + 1; ey = Math.hypot(w / 2, o.e[2]) + 1; }
      if (!curM && k === 1) { const R = Math.max(o.q[4], o.q[4] + o.q[5] * (o.q[3] - o.q[2])); ex = R * 1.4143 + 1; ey = R * 0.7072 + (o.q[3] - o.q[2]) / 2 + 1; }
      o.bb = [bx - ex, by - ey, bx + ex, by + ey];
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
  function bounds(verts) { // 頂点を投影して描画範囲を絞る
    const bb = [1e9, 1e9, -1e9, -1e9];
    for (const v of verts) {
      const w = world(v[0], v[1], v[2]), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2];
      bb[0] = Math.min(bb[0], x - 1); bb[1] = Math.min(bb[1], y - 1); bb[2] = Math.max(bb[2], x + 1); bb[3] = Math.max(bb[3], y + 1);
    }
    return bb;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat, bb: bounds(all) });
  }
  const S = {
    // world = M * (local - pivot) + pivot + move
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    over(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    rim(c, fn) { const o = rim; rim = c; fn(); rim = o; },         // 外周線の色を変える
    pl(planes, c, r, mat, pat, verts) { add(0, { pl: planes.flat(), c, r, mat, pat, bb: verts && bounds(verts) }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const verts = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) verts.push([cx + i, cy + j, cz + k]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, bb: bounds(verts) });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },  // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },  // pts は xz
    oval(cx, cz, rx, rz, y0, y1, mat, pat) { // xz面の楕円板
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); }
      prism(1, y0, y1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円柱。模様のローカル座標は z が軸方向（0→長さ）
    rod(p, q, r0, r1, mat, pat) {
      const m = curM, t = curT, a = world(p[0], p[1], p[2]), b = world(q[0], q[1], q[2]);
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      curM = aim(d); curT = a;
      const R = Math.max(r0, r1), ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) * 0.5 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) * 0.5 - b[2];
      add(1, { c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(R, L / 2), mat, pat,
        bb: [Math.min(ax, bx) - R * 1.42 - 1, Math.min(ay, by) - R * 1.23 - 1, Math.max(ax, bx) + R * 1.42 + 1, Math.max(ay, by) + R * 1.23 + 1] });
      curM = m; curT = t;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット（目・穴など）。手前の部品に隠れる
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); marks.push([0, s[0], s[1], s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { marks.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(x, y, c) { marks.push([2, Math.round(x), Math.round(y), c]); },
    back(x, y, c) { marks.push([3, Math.round(x), Math.round(y), c]); },
    star(x, y, r, c) { marks.push([4, Math.round(x), Math.round(y), r, c || hx("#ffe15a")]); },
    tw(t, at, x, y, c) { const d = mod(t - at, N); if (d < 10) S.star(x, y, [1, 1, 2, 3, 4, 3, 3, 2, 1, 1][d], c); },
    icon(x, y, rows, c) { marks.push([5, Math.round(x), Math.round(y), rows, c]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 急に広がる円すい（A<0）は、2つの解の外側が立体の内側になる
      let side;
      if (A > 0) {
        if (sb >= zb) { if (zb < Math.max(sa, za)) return false; side = null; }
        else { if (sb < Math.max(sa, za)) return false; side = sb; }
      } else if (D < 0 || zb >= sb || zb <= sa) side = null;
      else { if (sa < za) return false; side = sa; }
      if (side === null) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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
  function at(x, y) { return x >= 0 && y >= 0 && x < size && y < size ? buf[y * size + x] : 0; }
  function render(t) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; rim = OUT;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const xa = Math.max(2, Math.floor(p.bb[0])), xb = Math.min(size - 3, Math.ceil(p.bb[2]));
      const ya = Math.max(2, Math.floor(p.bb[1])), yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; olc[i] = p.ol;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else {
          for (let k = 0; k < 4; k++) if (col[i + near[k]]) { buf[i] = olc[i + near[k]]; break; }
        }
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, m[5][ch]);
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
      else if (m[0] === 3) { if (!at(m[1], m[2])) put(m[1], m[2], m[3]); }
      else if (m[0] === 4) {
        const x = m[1], y = m[2], r = m[3], c = m[4];
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === 1 && r > 2 ? WHITE : c;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      } else {
        const rows = m[3], has = (k, j) => j >= 0 && j < rows.length && rows[j][k] === "#";
        for (let j = -1; j <= rows.length; j++) for (let k = -1; k <= rows[0].length; k++) {
          if (has(k, j)) put(m[1] + k, m[2] + j, m[4]);
          else if (has(k - 1, j) || has(k + 1, j) || has(k, j - 1) || has(k, j + 1)) put(m[1] + k, m[2] + j, OUT);
        }
      }
    }
  }

OY = 64;
const iron = ramp("#3a3450", 0.52), ironHi = ramp("#6c6690", 0.4), paper = ramp("#f8f5ea", 0.22), paperSh = ramp("#d9d5e4", 0.3), metal = ramp("#c3cbdc", 0.52);
const ink = hx("#3a2e4c"), staff = hx("#9a93ac");
function build(t, S) {
  const a = t / N * TAU, Md = mul(Rz(-0.3), Rx(0.2)), P0 = [0, 0, 30];
  S.rot(Rz(-0.3), [0, 0, 0]);
  for (const [x, y] of [[-13, 8], [13, 8], [0, -13]]) {
    S.grp(() => {
      S.rod([0, 0, 10], [x, y, 0.5], 1.35, 1.15, iron);
      S.ball([x, y, 0.4], 1.8, ironHi);
    });
    S.rod([0, 0, 3.5], [x * 0.55, y * 0.55, 4.6], 0.7, 0.7, metal);
  }
  S.rod([0, 0, 8], [0, 0, 28], 1.6, 1.6, iron, (x, y, z) => mod(Math.atan2(y, x), TAU) < 1.2 ? ironHi : iron);
  S.over(() => {
    S.cyl(0, 0, 2.5, 5, 2.4, 2.4, metal);
    S.cyl(0, 0, 16, 19, 2.6, 2.6, metal);
    S.box(3, 0, 17.5, 1.4, 0.9, 0.9, ironHi);
  });
  S.end();
  S.rot(Md, P0, [0, 0, -4]);
  S.over(() => S.grp(() => {
    S.ypr(-1.4, 0, [[-19, 30], [19, 30], [19, 51], [13, 54], [-13, 54], [-19, 51]], iron, (x, y, z, nx, ny) => ny > 0.9 && Math.abs(x) > 17.4 ? ironHi : iron);
  }));
  S.over(() => S.box(0, 1.8, 30.2, 19.5, 2.8, 1.3, iron, (x, y, z, nx, ny, nz) => nz > 0.9 || z > 30.9 ? ironHi : iron));
  // 開いた楽譜
  const sheet = s => (x, y, z, nx, ny) => Math.abs(x) < 1.6 ? paperSh : (Math.abs(x) > 15.8 && s < 0 ? paperSh : paper);
  S.over(() => {
    S.ypr(0.4, 1.8, [[-17.2, 31.6], [-0.25, 31.6], [-0.25, 52], [-17.2, 53]], paper, sheet(-1));
  });
  S.over(() => {
    S.ypr(0.4, 1.8, [[0.25, 31.6], [17.2, 31.6], [17.2, 46], [11, 53], [0.25, 52]], paper, sheet(1));
  });
  S.line([0, 1.9, 31.8], [0, 1.9, 51.8], staff, 3);
  const NOTES = [
    [[-14, 47.2, 1], [-10.5, 48.4, 0], [-7, 46, 0], [-3.5, 47.2, 1], [-13, 39.8, 0], [-9.5, 41, 1], [-6, 42.2, 0], [-3, 39.8, 0]],
    [[3.5, 46, 0], [7, 47.2, 1], [10.5, 48.4, 0], [4, 41, 1], [7.8, 39.8, 0], [11.2, 42.2, 0], [14.2, 41, 1]]
  ];
  const lit = Math.floor(t * 15 / N);
  for (const s of [-1, 1]) {
    for (const z of [46, 39.2, 33.8]) {
      for (let k = 0; k < (z < 35 ? 2 : 3); k++) {
        const zz = z + k * 2.1;
        S.line([s * 15.4, 1.9, zz], [s * 2, 1.9, zz], staff, 2.5);
      }
    }
  }
  let n = 0;
  for (const page of NOTES) for (const [x, z, flag] of page) {
    const on = n++ === lit, c = on ? hx("#ff4f7a") : ink;
    const p = S.scr(x, 1.9, z);
    S.stamp([x, 1.9, z], [".a.", ".a.", "aa.", "aa."].map((r, i) => flag && i === 0 ? ".aa" : r), { a: c }, 5);
    if (on) S.star(p[0] - 1, p[1] - 3, [1, 2, 3, 2][t % 4], hx("#ffd23c"));
  }
  S.end();
  // そよ風でめくれる右上の角
  const lift = 0.55 + 0.5 * Math.sin(a * 3) + 0.22 * Math.sin(a * 2 + 1);
  const A = [11, 1.8, 53], axis = [6.2, 0, -7], Mf = mul(Md, Ra(axis, -lift));
  const q = apply(Md, [A[0] - P0[0], A[1] - P0[1], A[2] - P0[2]]);
  S.rot(Mf, A, [q[0] + P0[0] - A[0], q[1] + P0[1] - A[1], q[2] + P0[2] - A[2] - 4]);
  S.over(() => S.ypr(1, 2, [[11, 53], [17.2, 46], [17.6, 53.4]], paper, (x, y, z) => x + z > 66.5 ? paper : paperSh));
  S.end();
  const NOTE = ["..##", "..#.#", "..#..", "###..", "###.."], NOTE2 = [".#####", ".#...#", ".#...#", "##..##", "##..##"];
  for (let i = 0; i < 2; i++) {
    const u = mod(t + i * 24, N) / N;
    if (u > 0.05 && u < 0.9) S.icon((i ? 64 : 10) + Math.sin(u * TAU) * 3, (i ? 24 : 32) - u * 16, i ? NOTE2 : NOTE, hx(i ? "#5cc8f0" : "#ffb02e"));
  }
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_music_stand_sheet_iso;
}
]);
