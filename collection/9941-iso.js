window.pixelBatch("9941-iso",[
function(){
const deco_bunting_pastel_iso = (() => {
  // パステル三角旗　12fps・48コマ（アイソメトリック立体）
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

OY = 47;
const cord = ramp("#c79a62"), bead = ramp("#b4723c"), cream = ramp("#fff6ea", 0.25);
const FLAG = [["#ff9dbd", "#ffc4d8", "#e8759f"], ["#92ccf7", "#c2e4ff", "#6aa8e0"], ["#ffe182", "#fff0b8", "#efbf55"], ["#95dfbe", "#c4f2dc", "#68c29e"]].map(a => a.map(h => ramp(h, 0.4)));
const MARK = [
  [".#.#.", "#####", "#####", ".###.", "..#.."],
  [".##..", ".##..", "...##", "...##", "....."],
  ["..#..", ".###.", "#####", ".###.", ".#.#."],
  ["..#..", ".#.#.", "#.#.#", ".#.#.", "..#.."]
];
const zs = x => 19 - 7 * (1 - (x / 27) * (x / 27));
function build(t, S) {
  const a = t / N * TAU;
  for (let i = 0; i < 4; i++) {
    const cx = -20.2 + i * 13, H = 23, ph = a * 2 - i * 1.5, R = FLAG[i], top = zs(cx);
    S.rot(Rx(0.23 * Math.sin(ph)), [cx, 0, top]);
    const zl = zs(cx - 6) - 0.6, zr = zs(cx + 6) - 0.6;
    S.ypr(-0.8, 0.8, [[cx, top - H], [cx + 6, zr], [cx - 6, zl]], R[0], (x, y, z) => {
      const dz = zs(x) - z, u = x - cx;
      if (dz < 3.6) return (mod(Math.floor(x), 3) === 0 && dz > 2) ? R[2] : cream;
      const mx = Math.round(u + 2), my = Math.round(dz - 7);
      if (my >= 0 && my < 5 && mx >= 0 && mx < 5 && MARK[i][my][mx] === "#") return cream;
      const w = Math.sin(u * 0.42 + dz * 0.26 - ph);
      return w > 0.5 ? R[1] : w < -0.55 ? R[2] : R[0];
    });
    S.end();
  }
  const pts = [];
  for (let x = -27; x <= 27; x += 2) pts.push([x, 0, zs(x)]);
  S.over(() => S.chain(pts, 1.05, 1.05, cord, (x, y, z) => mod(Math.floor(x * 0.8), 3) === 0 ? bead : cord, 0.8));
  for (const s of [-1, 1]) {
    const e = s * 27, sw = Math.sin(a * 2 + s) * 1.8;
    S.over(() => {
      S.ball([e, 0, zs(e)], 2.7, bead);
      S.rod([e, 0, zs(e) - 2], [e + s * 1.2 + sw * 0.5, 0, zs(e) - 6], 0.8, 0.8, cord);
      S.rod([e + s * 1.2 + sw * 0.5, 0, zs(e) - 6], [e + s * 2 + sw, 0, zs(e) - 12], 1.1, 2.3, FLAG[s < 0 ? 1 : 0][0], (x, y, z) => (mod(Math.atan2(y, x) * 3, 2) < 0.8 ? FLAG[s < 0 ? 1 : 0][2] : FLAG[s < 0 ? 1 : 0][0]));
    });
  }
  S.tw(t, 2, 14, 12);
  S.tw(t, 18, 44, 14, hx("#ff8fb4"));
  S.tw(t, 33, 66, 38, hx("#5cb8f0"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_bunting_pastel_iso;
},
function(){
const deco_glass_bottle_sand_iso = (() => {
  // 彩り砂のガラス瓶　12fps・48コマ（アイソメトリック立体）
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

OY = 61;
const sand = [ramp("#5fb8ee", 0.4), ramp("#fff4dc", 0.25), ramp("#ffd45c", 0.4), ramp("#ff8fae", 0.4)];
const sandHi = [ramp("#9ad8ff", 0.35), ramp("#ffffff", 0.18), ramp("#ffe89a", 0.35), ramp("#ffc0d2", 0.35)];
const glass = ramp("#c6ecf6", 0.34), glassDk = ramp("#86c2dc", 0.42), shine = flat("#ffffff"), pale = flat("#e9faff"), deck = ramp("#ffb7c8", 0.25);
const cork = ramp("#c98f52"), corkDk = ramp("#a06a3a"), twine = ramp("#b9874c"), shellA = ramp("#ffe3cd", 0.35), shellB = ramp("#f6a88c", 0.4), starC = ramp("#ff9a4d", 0.4);
function build(t, S) {
  const sweep = t * 1.8 - 22;
  const gl = (x, y, z) => {
    const th = Math.atan2(y, x), rr = Math.hypot(x, y);
    const b = z < 24 ? [6 + 2.2 * Math.sin(2 * th + 0.4), 11.5 + 2 * Math.sin(3 * th + 2), 16.5 + 2.4 * Math.sin(2 * th + 3.6), 21.5 + 1.8 * Math.sin(3 * th + 0.8)] : null;
    const band = z + x * 0.55 - sweep;
    if (th > 1.72 && th < 2.0 && z > 3 && z < 31) return shine;
    if (th > -0.5 && th < -0.3 && z > 6 && z < 24) return pale;
    for (let k = 0; b && k < 4; k++) {
      if (z < b[k]) {
        if (k < 3 && b[k] - z < 0.9) return sandHi[k + 1];
        const h = hash(x * 1.3, y * 1.3, z);
        return h < 0.12 || (band > 0 && band < 2) ? sandHi[k] : sand[k];
      }
    }
    if (band > 0 && band < 2.2) return shine;
    const d = z - 21.5, X = x - d, Y = y - d;
    if (d < 9 && X * X + Y * Y < 165) return deck;
    return (x + y) / (rr * 1.414 || 1) < 0.38 ? glassDk : glass;
  };
  S.grp(() => {
    S.cyl(0, 0, -2, 0.5, 12.6, 14.5, glassDk, gl);
    S.cyl(0, 0, 0.4, 28, 14.5, 14.5, glass, gl);
    S.cyl(0, 0, 28, 34, 14.5, 7, glass, gl);
  });
  S.cyl(0, 0, 34, 39, 6, 6, glass, gl);
  S.cyl(0, 0, 39, 41.5, 8.2, 8.2, glass, (x, y, z, nx, ny, nz) => nz > 0.9 ? pale : gl(x, y, 99));
  S.cyl(0, 0, 41.5, 48.5, 6, 7.2, cork, (x, y, z) => hash(x, y, z) < 0.2 ? corkDk : cork);
  S.over(() => {
    S.cyl(0, 0, 35.2, 37.4, 7.4, 7.4, twine, (x, y, z) => mod(Math.floor(Math.atan2(y, x) * 7), 3) === 0 ? corkDk : twine);
    const sw = Math.sin(t / N * TAU * 2) * 1.2;
    S.chain([[6, 4.5, 36], [12 + sw * 0.4, 10, 31], [13 + sw, 11, 27]], 0.9, 0.9, twine);
    S.ell(13.3 + sw, 11.3, 25.5, 2.6, 2.6, 2.6, sand[0]);
  });
  // ホタテ貝（手前を向いた扇形）
  S.over(() => {
    S.rot(Rz(-Math.PI / 4));
    const pts = [[-2, -1.5], [2, -1.5]];
    for (let i = 0; i <= 8; i++) { const a = (18 + i * 18) * Math.PI / 180; pts.push([Math.cos(a) * 9.4, 0.5 + Math.sin(a) * 9]); }
    S.ypr(16.5, 19, pts, shellA, (x, y, z) => {
      const a = Math.atan2(z + 1, x), r = Math.hypot(x, z + 1);
      if (r > 8.9) return shellA;
      if (z < 0.6) return shellB;
      return mod(a * 180 / Math.PI, 27) < 11 ? shellB : shellA;
    });
    S.end();
  });
  // 小さなヒトデ
  S.over(() => {
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + 0.5;
      S.grp(() => {
        S.rod([-4, 19, -0.5], [-4 + Math.cos(a) * 6, 19 + Math.sin(a) * 6, -1], 2, 0.8, starC);
        S.ball([-4 + Math.cos(a) * 6, 19 + Math.sin(a) * 6, -1], 0.9, starC);
      });
    }
    S.ball([-4, 19, 0], 2.3, starC, (x, y, z) => hash(x * 2, y * 2, z) < 0.18 ? shellA : starC);
  });
  S.tw(t, 3, 27, 30, hx("#6fd0ff"));
  S.tw(t, 19, 58, 16, hx("#6fd0ff"));
  S.tw(t, 34, 50, 62, hx("#ffb347"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_glass_bottle_sand_iso;
},
function(){
const deco_table_candle_red_iso = (() => {
  // 赤いピラーキャンドル　12fps・48コマ（アイソメトリック立体）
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
const dish = ramp("#eef0f8", 0.34), dishLine = ramp("#b9bfd8", 0.3), wax = ramp("#d92632", 0.5), waxHi = ramp("#f25a55", 0.45), pool = ramp("#a80f28", 0.5);
const wick = ramp("#4a2c28"), flameO = flat("#ff8a1e"), flameY = flat("#ffd23c"), flameW = flat("#fff6c8"), flameB = flat("#7fb8ff");
function build(t, S) {
  const a = t / N * TAU;
  S.grp(() => {
    S.cyl(0, 0, -5, -1, 18, 21, dish);
    S.cyl(0, 0, -1, 1.2, 21, 21.8, dish, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return dish;
      const r = Math.hypot(x, y);
      if (r > 19.4) return dish;
      if (r > 17.8) return dishLine;
      if (r < 13.2) return dishLine;
      return dish;
    });
  });
  S.over(() => S.grp(() => {
    S.cyl(0, 0, 1.2, 25, 11.2, 11.2, wax, (x, y, z, nx, ny, nz) => {
      const th = Math.atan2(y, x), r = Math.hypot(x, y);
      if (nz > 0.9) {
        if (r > 9.2) return waxHi;
        const g = (x + 3) * (x + 3) + (y - 4) * (y - 4);
        return g < 4 ? waxHi : pool;
      }
      if (th > 1.75 && th < 2.02 && z < 21) return waxHi;
      if (z > 23.4) return waxHi;
      return wax;
    });
    for (const [th, zz, r] of [[1.35, 15, 1.9], [0.35, 19, 1.6], [2.35, 20, 1.5], [-0.35, 12, 1.7]]) {
      const x = Math.cos(th) * 11, y = Math.sin(th) * 11;
      S.chain([[x, y, 25], [x, y, zz]], 1.25, 1.25, waxHi);
      S.ball([x * 1.02, y * 1.02, zz], r, waxHi);
    }
  }));
  S.rod([0, 0, 24.5], [0.4, -0.4, 29], 0.8, 0.7, wick);
  const sway = Math.sin(a * 3) * 1.4 + Math.sin(a * 7) * 0.5, tall = Math.sin(a * 5) * 0.8;
  S.rim(hx("#b8431a"), () => {
    const rs = [2.7, 3.9, 4.3, 4.0, 3.4, 2.7, 2.0, 1.4, 0.9];
    S.grp(() => rs.forEach((r, k) => { const u = k / 8, o = sway * u * u; S.ball([o, -o, 30.5 + k * (1.55 + tall * 0.12)], r, flameO); }));
  });
  S.grp(() => [1.7, 2.6, 2.7, 2.3, 1.7, 1.1].forEach((r, k) => { const o = sway * (k / 8) * (k / 8); S.ball([o + 6, -o + 6, 36.4 + k * 1.45], r, flameY); }));
  S.grp(() => [1.0, 1.6, 1.4].forEach((r, k) => S.ball([12, 12, 42.4 + k * 1.35], r, flameW)));
  S.ball([14, 14, 43.6], 1.1, flameB);
  const c = S.scr(0, 0, 36);
  for (let ring = 0; ring < 2; ring++) {
    const u = mod(t + ring * 12, 24) / 24, R = 9 + u * 7.5, n = 44;
    for (let i = 0; i < n; i++) {
      if (u > 0.4 && i % 2) continue;
      if (u > 0.75 && i % 4) continue;
      const th = i / n * TAU + ring * 0.07;
      S.back(c[0] + Math.cos(th) * R, c[1] + Math.sin(th) * R, hx(ring ? "#ffc23c" : "#ffab45"));
    }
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
return deco_table_candle_red_iso;
},
function(){
const deco_ceramic_bird_iso = (() => {
  // 白い小鳥の置物　12fps・48コマ（アイソメトリック立体）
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

OY = 54;
const porc = ramp("#e6eaf4", 0.36), gloss = ramp("#fdfeff", 0.16), feather = ramp("#d2d9ee", 0.34), wood = ramp("#c08a55"), woodDk = ramp("#99663c");
const beak = ramp("#ffae3c", 0.45), gold = ramp("#e8bc4c", 0.45);
const blush = hx("#ffa9b8"), ink = hx("#251728"), white = hx("#ffffff");
function build(t, S) {
  const sweep = -18 + t * 1.75;
  const shine = base => (x, y, z) => {
    const d = z + (x - y) * 0.45 - sweep;
    return (d > 0 && d < 3) || (d > 4.4 && d < 5.6) ? gloss : base;
  };
  S.grp(() => {
    S.cyl(0, 0, -4, -0.6, 19, 19, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return mod(Math.atan2(y, x) * 11, 3) < 0.7 ? woodDk : wood;
      const r = Math.hypot(x - 1.5, y + 1);
      return r > 17 ? gold : mod(r, 4.4) < 1.1 ? woodDk : wood;
    });
  });
  S.over(() => S.grp(() => {
    S.ell(0, -2, 14, 14.5, 18, 13.5, porc, shine(porc));
    S.ell(0, 6, 17, 12.5, 11.5, 12, porc, shine(porc));
    S.chain([[0, -14, 16], [0, -22, 21], [0, -28, 27]], 6.5, 2.4, porc, shine(porc), 1.2);
  }));
  S.over(() => {
    for (const s of [-1, 1]) {
      S.rot(Rx(-0.38), [s * 13, -4, 16]);
      S.ell(s * 12.8, -5, 16, 3.6, 11.5, 7.4, feather, (x, y, z) => {
        const d = z + (x - y) * 0.45 - sweep;
        if (y < -8 && mod(z + y * 0.35, 3.6) < 1) return porc;
        return d > 0 && d < 3 ? gloss : feather;
      });
      S.end();
    }
  });
  S.over(() => S.ell(0, 10, 32, 11.6, 11.6, 11.6, porc, shine(porc)));
  S.over(() => S.rod([0, 20, 30.5], [0, 27.5, 28.5], 3.4, 0.5, beak));
  const eye = d => { const n = norm(d); return [n[0] * 11.8, 10 + n[1] * 11.8, 32 + n[2] * 11.8]; };
  for (const d of [[0.82, 0.52, 0.2], [0.02, 0.94, 0.3]]) S.stamp(eye(d), [".KK.", "KWKK", "KKKK", ".KK."], { K: ink, W: white });
  S.stamp(eye([0.92, 0.5, -0.22]), ["PP.", "PPP"], { P: blush });
  S.stamp(eye([0.08, 1, -0.16]), [".PP", "PPP"], { P: blush });
  S.line([-2, 5, 43], [-4, 2, 44], hx("#b9c2de"), 30);
  S.tw(t, 6, 22, 20);
  S.tw(t, 22, 62, 30, hx("#8ec8ff"));
  S.tw(t, 36, 15, 52, hx("#8ec8ff"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_bird_iso;
},
function(){
const mat_copper_ore_iso = (() => {
  // 銅鉱石の原石　12fps・48コマ（アイソメトリック立体）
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

OY = 49;
const stone = ramp("#8c8794", 0.52), stoneDk = ramp("#6c6678", 0.52), stoneHi = ramp("#aaa5ae", 0.4);
const copper = ramp("#d97338", 0.52), copperHi = ramp("#ff9d58", 0.4), copperFl = ramp("#ffd9a8", 0.25);
const DIRS = [[1, 0, 0.12], [0, 1, 0.18], [0.05, 0, 1], [0.7, 0.72, 0.38], [-0.75, 0.6, 0.45], [0.72, -0.66, 0.5], [-1, 0, 0.25], [0, -1, 0.28], [0.22, 0.48, 0.9], [0.82, 0.08, 0.68], [0.12, 0.9, 0.62], [-0.55, -0.2, 0.86], [0, 0, -1], [0.9, 0.35, -0.3], [0.3, 0.9, -0.32], [-0.7, 0.68, -0.25], [0.68, -0.7, -0.25], [-0.3, -0.5, 0.82], [0.62, -0.25, 0.86]];
function rock(S, c, e, seed, mat, pat) {
  const planes = DIRS.map((d, i) => {
    const n = norm(d), k = 0.86 + hash(i, seed, 7) * 0.22, h = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * k;
    return [n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + h];
  });
  S.pl(planes, c, Math.max(e[0], e[1], e[2]) * 1.45, mat, pat);
}
const SPOT = [[5, 17, 13], [18, 1, 10], [1, 2, 31], [-13, 13, 17]];
function build(t, S) {
  const turn = Math.floor(t / 12), d = t % 12;
  const pat = (x, y, z) => {
    const v1 = Math.abs(z - 13 - x * 0.5 + y * 0.18 + 2.6 * Math.sin(x * 0.33 + y * 0.28));
    const v2 = Math.abs(x - y * 0.55 + z * 0.7 - 17 + 2.2 * Math.sin(z * 0.45 + y * 0.2));
    let ore = v1 < 2 || v2 < 1.7, near = 9;
    for (let k = 0; k < 4; k++) {
      const q = SPOT[k], g = Math.hypot(x - q[0], y - q[1], z - q[2]);
      if (g < 4.2 + hash(x, y, z) * 1.4) { ore = true; if (k === turn) near = g; }
    }
    if (ore) {
      if (near < 6 && d > 1 && d < 8) return near < 2.6 ? copperFl : copperHi;
      return hash(x, y, z) < 0.16 ? copperHi : copper;
    }
    if ((v1 < 3.1 || v2 < 2.7)) return stoneDk;
    const h = hash(x / 1.6, y / 1.6, z / 1.6);
    return h < 0.1 ? stoneDk : h > 0.92 ? stoneHi : stone;
  };
  rock(S, [-2, -2, 13], [19, 18, 17], 3, stone, pat);
  S.over(() => {
    rock(S, [16, 12, 3], [8.5, 8, 7.5], 11, stone, (x, y, z) => Math.abs(z - 3 - (x - 16) * 0.6) < 1.5 ? copper : hash(x, y, z) < 0.1 ? stoneDk : stone);
    rock(S, [-9, 19, 0], [6.5, 6, 5], 23, stoneDk, (x, y, z) => Math.hypot(x + 7, y - 22, z - 2) < 3.4 ? copper : stoneDk);
  });
  S.over(() => {
    rock(S, [1, 1, 30], [5, 4.6, 5.4], 41, copper, (x, y, z) => turn === 2 && d > 1 && d < 8 ? copperHi : copper);
    rock(S, [-6, -3, 28.5], [3.4, 3.2, 4], 57, copper);
  });
  const p = SPOT[turn], s = S.scr(p[0] * 1.08, p[1] * 1.08, p[2] + (turn === 2 ? 5 : 0));
  S.star(s[0], s[1], [1, 2, 3, 4, 4, 3, 2, 2, 1, 1, 0, 0][d], hx("#ffd36a"));
  if (d === 0 || d > 9) S.dot(s[0], s[1], hx("#ffd36a"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_copper_ore_iso;
},
function(){
const mat_crystal_shard_pink_iso = (() => {
  // 桃色の水晶片　12fps・48コマ（アイソメトリック立体）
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
const q0 = ramp("#f59ac2", 0.42), q1 = ramp("#ffb6d4", 0.36), q2 = ramp("#ffd3e6", 0.3), q3 = ramp("#fff0f7", 0.2);
const edge = hx("#fff6fb"), edgeLo = hx("#c9578f");
function shard(S, t, R, H, z0, main) {
  const pl = [], tip = 46 * Math.PI / 180, c = Math.cos(tip), s = Math.sin(tip), ap = R * 0.866;
  for (let k = 0; k < 6; k++) {
    const th = (15 + k * 60) * Math.PI / 180, x = Math.cos(th), y = Math.sin(th);
    pl.push([x, y, 0, ap], [x * c, y * c, s, ap * c + H * s], [x * c, y * c, -s, ap * c - z0 * s]);
  }
  const apex = H + ap * c / s, beat = Math.max(0, Math.sin(t / 24 * TAU));
  const pat = (x, y, z, nx, ny, nz) => {
    const th = mod(Math.atan2(ny, nx) * 180 / Math.PI - 15 + 30, 360);
    const k = Math.floor(th / 60);
    let base = [q1, q2, q1, q0, q1, q0][k];
    if (nz > 0.3) base = [q2, q3, q1, q1, q0, q1][k];
    if (beat > 0.75) base = base === q0 ? q1 : base === q1 ? q2 : q3;
    const streak = mod((x - y) * 0.9 + z * 0.62 + (main ? 0 : 7), 19);
    if (streak < 2.2 && z < H - 2) return base === q3 ? q2 : q3;
    if (z < z0 + 9 + 3 * Math.sin((x + y) * 0.7) && nz <= 0.3) return base === q3 ? q2 : q0;
    return base;
  };
  const low = z0 - ap * c / s, verts = [[0, 0, apex], [0, 0, low]];
  for (let k = 0; k < 6; k++) {
    const th = (k * 60 - 15) * Math.PI / 180;
    verts.push([Math.cos(th) * R, Math.sin(th) * R, H], [Math.cos(th) * R, Math.sin(th) * R, z0]);
  }
  S.pl(pl, [0, 0, (apex + low) / 2], Math.hypot(R, (apex - low) / 2), q1, pat, verts);
  const v = d => [Math.cos(d * Math.PI / 180) * R, Math.sin(d * Math.PI / 180) * R];
  for (const d of [-15, 45, 105]) {
    const p = v(d);
    S.line([p[0], p[1], z0 + 2], [p[0], p[1], H], d === 45 ? edge : edgeLo, 2);
    S.line([p[0], p[1], H], [0, 0, apex], d === 45 ? edge : edgeLo, 2);
  }
  S.line([v(45)[0], v(45)[1], H], [v(105)[0], v(105)[1], H], edge, 2);
  S.line([v(-15)[0], v(-15)[1], H], [v(45)[0], v(45)[1], H], edge, 2);
  return apex;
}
function build(t, S) {
  S.rot(Ry(-0.52), [0, 0, 0], [-10, 7, -2]);
  shard(S, mod(t + 6, N), 7.6, 22, -6, false);
  S.end();
  S.over(() => {
    S.rot(Ry(0.18), [0, 0, 0], [0, 0, 2]);
    shard(S, t, 11.8, 31, -9, true);
    S.end();
  });
  S.over(() => {
    S.rot(mul(Ry(0.6), Rx(-0.25)), [0, 0, 0], [10, -2, -5]);
    shard(S, mod(t + 14, N), 6, 15, -4, false);
    S.end();
  });
  const beat = Math.max(0, Math.sin(t / 24 * TAU)), c = S.scr(0, 0, 18), R = 25 + beat * 6;
  for (let i = 0; i < 18; i++) {
    const th = i / 18 * TAU + t / N * TAU / 3;
    if (beat > 0.25 || i % 3 === 0) S.back(c[0] + Math.cos(th) * R, c[1] + Math.sin(th) * R * 1.12, hx(i % 2 ? "#ff9cc8" : "#ffc4dd"));
  }
  S.tw(t, 2, 32, 24, hx("#ff8fc0"));
  S.tw(t, 16, 55, 20, hx("#ff8fc0"));
  S.tw(t, 28, 43, 47, hx("#ffc0dc"));
  S.tw(t, 38, 19, 52, hx("#ff8fc0"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_crystal_shard_pink_iso;
},
function(){
const mat_wood_bark_piece_iso = (() => {
  // 丸い木の切り株板　12fps・48コマ（アイソメトリック立体）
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

OY = 41;
const heart = ramp("#e8b878", 0.4), sap = ramp("#f4d29a", 0.34), ring = ramp("#b87a45", 0.45), core = ramp("#8a4e2c"), cam = ramp("#ffe7b8", 0.25);
const bark = ramp("#7a4c36", 0.52), barkDk = ramp("#563328", 0.52), barkHi = ramp("#9c6a48", 0.42), leaf = ramp("#6fc04a", 0.45), leafHi = ramp("#a6e06a", 0.35), glow = ramp("#ffe9bd", 0.22), glowR = ramp("#d9a066", 0.35);
function build(t, S) {
  const sweep = t * 2.1 - 48;
  const barkPat = (x, y, z) => {
    const th = Math.atan2(y, x), u = mod(th * 11 + Math.sin(z * 0.75 + th * 4) * 0.55, 1);
    return u < 0.24 ? barkDk : u > 0.72 && hash(th * 20, z / 2, 1) < 0.75 ? barkHi : bark;
  };
  const top = (x, y, z, nx, ny, nz) => {
    if (nz < 0.9) return barkPat(x, y, z);
    const R = Math.hypot(x, y), th = Math.atan2(y, x);
    if (R > 18.9 + 0.7 * Math.sin(th * 9)) return hash(x, y, 3) < 0.3 ? barkHi : barkDk;
    const band = x * 0.86 - y * 0.5 - sweep, lit = (band > 0 && band < 4.4) || (band > 6.4 && band < 8);
    if (R > 17.2) return lit ? glow : cam;
    const ex = x - 3, ey = y + 2, r = Math.hypot(ex, ey), a = Math.atan2(ey, ex);
    const w = r + 0.75 * Math.sin(a * 3 + 1) + 0.4 * Math.sin(a * 7);
    for (const [ca, r0, r1] of [[2.2, 3, 13], [-0.6, 6, 11], [-2.4, 2, 8]]) {
      if (r > r0 && r < r1 && Math.abs(mod(a - ca + Math.PI, TAU) - Math.PI) * r < 0.75) return core;
    }
    if (r < 2) return core;
    if (mod(w, 4.4) < 1.15 && r > 3) return lit ? glowR : ring;
    return lit ? glow : r < 11 ? heart : sap;
  };
  S.grp(() => {
    S.cyl(0, 0, -5.5, 5.5, 21, 20.6, bark, top);
    for (let i = 0; i < 11; i++) {
      const th = -0.9 + i * 0.31 + hash(i, 2, 3) * 0.12, r = 20.3;
      S.rod([Math.cos(th) * r, Math.sin(th) * r, -5.4], [Math.cos(th) * r, Math.sin(th) * r, 1 + hash(i, 5, 1) * 3.6], 1.5, 1, i % 3 ? bark : barkHi);
    }
  });
  S.over(() => {
    S.cyl(-21.3, 7.8, -2, 2.6, 3.4, 3.2, bark, (x, y, z, nx, ny, nz) => nz > 0.9 ? (Math.hypot(x + 21.3, y - 7.8) < 1.6 ? ring : sap) : bark);
  });
  const sw = Math.sin(t / N * TAU * 2) * 1.6;
  S.over(() => {
    S.rod([9, -10, 5], [9.5 + sw * 0.4, -11, 13], 1, 0.8, leaf);
    for (const s of [-1, 1]) {
      S.rot(mul(Rz(-0.78), Ry(-s * 0.48)), [9.5 + sw * 0.4, -11, 13], [sw * 0.2, 0, 0]);
      S.grp(() => S.ell(9.5 + sw * 0.4 + s * 4.6, -11, 13, 4.8, 3.2, 1.4, leaf, (x, y) => Math.abs(y + 11) < 0.7 ? leafHi : leaf));
      S.end();
    }
  });
  S.tw(t, 10, 27, 34, hx("#ffc94a"));
  S.tw(t, 32, 56, 45, hx("#ffc94a"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_wood_bark_piece_iso;
},
function(){
const mat_feather_white_iso = (() => {
  // 白い鳥の羽根　12fps・48コマ（アイソメトリック立体）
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
const vane = ramp("#eef1fb", 0.34), vaneDk = ramp("#cfd6ee", 0.38), vaneHi = ramp("#ffffff", 0.2), quill = ramp("#e3c596", 0.42), down = ramp("#f7f8ff", 0.3);
function build(t, S) {
  const a = t / N * TAU;
  const M = mul(Rz(-0.42), Ry(0.74 + 0.13 * Math.sin(a)));
  const move = [Math.sin(a) * 2, -Math.sin(a) * 2, Math.sin(a * 2 + 0.6) * 2.4];
  const sp = z => 5.5 * ((z - 4) / 30) * ((z - 4) / 30) - 2.2;
  const Z = [-19, -13, -7, -1, 5, 11, 17, 23, 29, 33];
  const L = [4.5, 10, 12.2, 13, 12.6, 11.4, 9.4, 6.8, 3, 0.4], R = [3.2, 7.4, 9.4, 10, 9.8, 8.8, 7.2, 5, 2.2, 0.3];
  const wid = (arr, z) => { for (let i = 0; i < Z.length - 1; i++) if (z <= Z[i + 1] + 2) return arr[i] + (arr[i + 1] - arr[i]) * Math.max(0, Math.min(1, (z - Z[i] - 2) / 6)); return 0; };
  const pat = (x, y, z) => {
    const u = x - sp(z), au = Math.abs(u), b = z - au * 0.6;
    const w = wid(u > 0 ? R : L, z);
    if (u > 0 && ((b > -3 && b < -1.6) || (b > 14.6 && b < 15.8)) && au > w * 0.48) return null;
    if (u <= 0 && ((b > 5.4 && b < 6.8) || (b > -11.5 && b < -10.4)) && au > w * 0.55) return null;
    if (au < 2.1) return vaneDk;
    if (mod(b, 3.8) < 1.05) return vaneDk;
    if (u < -3 && z > 2 && au < w - 2) return vaneHi;
    return vane;
  };
  S.rot(M, [0, 0, 0], move);
  S.grp(() => {
    for (let i = 0; i < Z.length - 1; i++) {
      const z0 = Z[i], z1 = Z[i + 1], s0 = sp(z0), s1 = sp(z1);
      S.ypr(-0.7, 0.7, [[s0, z0], [s0 + R[i], z0 + 2.4], [s1 + R[i + 1], z1 + 2.4], [s1, z1]], vane, pat);
      S.ypr(-0.7, 0.7, [[s0, z0], [s1, z1], [s1 - L[i + 1], z1 + 2.4], [s0 - L[i], z0 + 2.4]], vane, pat);
    }
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1, z = -20 + (i >> 1) * 1.7, w = 5 + hash(i, 1, 9) * 4, fl = Math.sin(a * 2 + i) * 0.8;
      S.chain([[sp(z), 0, z], [sp(z) + s * w * 0.6, 0, z + 0.5], [sp(z) + s * w, 0, z - 2 + fl]], 1.2, 0.55, down, null, 0.7);
    }
  });
  S.over(() => {
    const pts = [];
    for (let z = -31; z <= 27; z += 4) pts.push([sp(z), 1.4, z]);
    S.chain(pts, 1.45, 0.45, quill, null, 0.7);
  });
  S.end();
  const wind = hx("#8fb4ea"), wind2 = hx("#bcd3f6");
  for (const [off, y0, x0] of [[0, 17, 10], [24, 63, 38], [12, 55, 9]]) {
    const u = mod(t + off, N) / N, x = x0 + u * 17;
    for (let i = 0; i < 13; i++) {
      if (u > 0.82 || u < 0.05) break;
      S.back(x + i, y0 + Math.round(Math.sin(i * 0.42 + u * 4) * 1.8) - u * 5, i < 5 ? wind2 : wind);
    }
  }
  S.tw(t, 9, 60, 20, hx("#8fc4ff"));
  S.tw(t, 30, 24, 30, hx("#ffd45c"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_feather_white_iso;
},
function(){
const mat_rope_twine_ball_iso = (() => {
  // 麻ひも玉　12fps・48コマ（アイソメトリック立体）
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

OY = 57;
const jute = ramp("#d6ac72", 0.46), juteHi = ramp("#eccb94", 0.38), juteDk = ramp("#a87444", 0.48), juteLn = ramp("#845532", 0.46);
function build(t, S) {
  const a = t / N * TAU, roll = 0.23 * Math.sin(a), c = [0, 0, 20], k = roll * 12.5;
  const n1 = norm([0.28, -0.22, 0.93]), n2 = norm([0.86, 0.42, -0.28]), n3 = norm([-0.42, 0.6, 0.68]), n4 = norm([0.75, -0.55, 0.36]);
  const dot = (n, x, y, z) => n[0] * x + n[1] * y + n[2] * z;
  const strand = (v, base) => {
    const s = mod(v, 3.9);
    return s < 1.05 ? juteDk : s > 2.5 && s < 3.4 ? juteHi : base;
  };
  S.rot(Ra([1, 1, 0], roll), c, [k, -k, 0]);
  S.ell(0, 0, 20, 18.4, 18.4, 17.8, jute, (x, y, z) => {
    const px = x, py = y, pz = z - 20, h = hash(x * 1.7, y * 1.7, z * 1.7);
    const belt = dot(n3, px, py, pz), cap = dot(n2, px, py, pz);
    let r;
    if (Math.abs(belt) < 6.2) r = Math.abs(belt) > 5.2 ? juteLn : strand(dot(n4, px, py, pz), jute);
    else if (cap > 8) r = cap < 9 ? juteLn : strand(dot(n3, px, py, pz), jute);
    else r = strand(dot(n1, px, py, pz), jute);
    return h < 0.07 ? juteHi : r;
  });
  S.end();
  const sw = Math.sin(a * 2), sw2 = Math.sin(a * 2 - 1);
  const twist = (x, y, z) => mod((x - y) * 0.75 + z, 3) < 1 ? juteDk : jute;
  S.over(() => {
    S.chain([[13 + k, 8 - k, 9], [18 + k * 0.5, 10 - k * 0.5, 2], [20, 10, -0.5], [24, 7, -0.5], [26.5, 1 + sw2 * 1.4, -0.5], [23.5, -4 + sw * 2, 0.6 + Math.max(0, sw) * 2], [24.5, -8 + sw * 3, 2.4 + Math.max(0, sw) * 4]], 1.8, 1.5, jute, twist, 0.9);
    const e = [24.5, -8 + sw * 3, 2.4 + Math.max(0, sw) * 4];
    for (const [dx, dy, dz] of [[1, -4, 2], [2.5, -3, -0.5], [-0.5, -3.5, 3.5]]) S.rod(e, [e[0] + dx, e[1] + dy, e[2] + dz], 0.8, 0.6, juteHi);
  });
  S.over(() => S.chain([[-6 + k, 13 - k, 5], [-6, 20, 0], [0, 23, -0.5], [6, 20, -0.5], [9 + k, 15 - k, 4]], 1.5, 1.5, jute, twist, 0.9));
  S.tw(t, 12, 27, 18, hx("#ffd45c"));
  S.tw(t, 36, 62, 30, hx("#ffd45c"));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_rope_twine_ball_iso;
},
function(){
const mat_button_assort_iso = (() => {
  // カラフルなボタン　12fps・48コマ（アイソメトリック立体）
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

OY = 44;
const BC = [["#e8414d", "#ff8088", "#a81f3c"], ["#3f8de8", "#80bcff", "#2359ac"], ["#ffc52e", "#ffe270", "#cf8a12"], ["#45b95c", "#86de8e", "#217e42"]].map(a => a.map((h, i) => ramp(h, i === 2 ? 0.4 : 0.48)));
const hole = flat("#3a1c3c"), flash = flat("#ffffff"), holeLip = ramp("#ffffff", 0.2);
const thread = hx("#fff3d6"), threadDk = hx("#c9a56a");
function button(S, t, i, c, M, stitched) {
  const turn = Math.floor(t / 12) === i, d = t % 12, [base, hi, lo] = BC[i];
  const hop = turn ? Math.sin(Math.PI * Math.min(1, d / 8)) * 2.6 : 0;
  const p = [c[0], c[1], c[2] + hop];
  const sweep = -17 + d * 4;
  S.rot(M, p);
  S.grp(() => {
    S.cyl(p[0], p[1], p[2] - 2.8, p[2] + 1.8, 12, 12, base, (x, y, z, nx, ny, nz) => {
      const u = x - p[0], v = y - p[1], r = Math.hypot(u, v);
      const lit = turn && d < 9 && (u - v) * 0.7 - sweep > -2 && (u - v) * 0.7 - sweep < 2.2;
      if (nz < 0.9) return lit ? hi : base;
      if (r > 8.8) return lit ? flash : hi;
      if (r > 7.5) return lo;
      for (const [hx0, hy0] of [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]]) {
        const g = Math.hypot(u - hx0, v - hy0);
        if (g < 1.9) return hole;
        if (g < 3 && (u - hx0) + (v - hy0) > 1) return hi;
      }
      if ((u + 4.6) * (u + 4.6) + (v - 1) * (v - 1) < 3.2) return holeLip;
      return lit ? flash : base;
    });
  });
  if (stitched) {
    const z = p[2] + 2.4;
    for (const [q, r] of [[[-3.5, -3.5], [3.5, 3.5]], [[3.5, -3.5], [-3.5, 3.5]]]) {
      S.line([p[0] + q[0], p[1] + q[1], z], [p[0] + r[0], p[1] + r[1], z], thread, 5);
      S.line([p[0] + q[0] + 0.9, p[1] + q[1], z - 0.4], [p[0] + r[0] + 0.9, p[1] + r[1], z - 0.4], threadDk, 5);
    }
  }
  const s = S.scr(p[0] - 7, p[1] + 3, p[2] + 3);
  S.end();
  if (turn) S.star(s[0], s[1], [0, 1, 2, 3, 4, 4, 3, 2, 1, 1, 0, 0][d], hx("#ffe9a0"));
  if (turn && (d === 0 || d > 9)) S.dot(s[0], s[1], WHITE);
}
function build(t, S) {
  S.over(() => button(S, t, 1, [-2, -15, 8], mul(Rz(-0.78), Rx(-0.62)), false));
  S.over(() => button(S, t, 0, [-13, 3, -1], Rx(0), false));
  S.over(() => button(S, t, 3, [13, -2, 0], Ry(0.12), false));
  S.over(() => button(S, t, 2, [3.5, 10, 4], mul(Ry(-0.1), Rx(0.16)), true));
}

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_button_assort_iso;
}
]);
