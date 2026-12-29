window.pixelBatch("7671-iso",[
function(){
const food_karelian_rye_pie_iso = (() => {
  // 舟形の縁に卵バターが乗る北欧カレリアパイ　12fps・48コマ（2:1アイソメトリック立体）
  // 投影は sx = OX + (x - y), sy = OY + (x + y) / 2 - z。視線との交点で上面・左面・右面の明暗を決める。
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
  let stillList = [], stillId = 5000, keep = null; // 動かない部品は一度だけ描いて使い回す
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [0, 1, 2].map(k => Math.min.apply(null, all.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max.apply(null, all.map(p => p[k])));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, lo, hi });
  }
  const S = {
    still(fn) {
      if (keep) return;
      const outer = prims, n = nid;
      prims = stillList; nid = stillId;
      fn();
      stillId = nid; prims = outer; nid = n;
    },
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, lo: [cx - a, cy - b, cz - c], hi: [cx + a, cy + b, cz + c] });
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
      const m = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, lo: [cx - rx, cy - ry, cz - rz], hi: [cx + rx, cy + ry, cz + rz] }); },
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
  function hit(p, X0, Y0, limit) {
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
      if (bi < 0 || X0 + Y0 + 3 * hi <= limit) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      if (X0 + Y0 + 3 * s <= limit) return false;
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
    buf.fill(0);
    if (keep) { col.set(keep[0]); dep.set(keep[1]); oid.set(keep[2]); hard.set(keep[3]); lin.set(keep[4]); }
    else {
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      paintPrims(stillList, lx, ly);
      if (stillList.length) keep = [col.slice(), dep.slice(), oid.slice(), hard.slice(), lin.slice()];
    }
    paintPrims(prims, lx, ly);
    finish();
  }
  function paintPrims(list, lx, ly) {
    for (const p of list) {
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, far = -1e9;
      const M = p.M, T = p.t;
      for (let c = 0; c < 8; c++) {
        let X = c & 1 ? p.hi[0] : p.lo[0], Y = c & 2 ? p.hi[1] : p.lo[1], Z = c & 4 ? p.hi[2] : p.lo[2];
        if (M) {
          const a = X, b = Y, d = Z;
          X = M[0] * a + M[1] * b + M[2] * d + T[0]; Y = M[3] * a + M[4] * b + M[5] * d + T[1]; Z = M[6] * a + M[7] * b + M[8] * d + T[2];
        }
        const u = X - Y, v = (X + Y) * 0.5 - Z, f = X + Y + Z;
        if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; if (f > far) far = f;
      }
      const xa = Math.max(2, Math.floor(OX + K * u0 - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * u1 - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * v0 - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * v1 - 0.5));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0, dep[y * size + x])) continue;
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
  }
  function finish() {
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

OY = 50; K = 0.93;
const crust = ramp("#b9752f", 0.55), crustD = ramp("#8c4e1f", 0.55), crustL = ramp("#e0a654", 0.45), porr = ramp("#f7ecd0", 0.3), toast = ramp("#d99a48", 0.4);
const butter = ramp("#ffc928", 0.3), butterL = ramp("#ffe26a", 0.25), egg = ramp("#fff6dc", 0.25), board = ramp("#c99a62", 0.45), boardD = ramp("#a47440", 0.45);
function lens(L, W, n) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i * Math.PI / n; p.push([Math.sin(a) * L, -Math.pow(Math.cos(a), 0.8) * W]); }
  for (let i = 1; i < n; i++) { const a = Math.PI / 2 - i * Math.PI / n; p.push([Math.sin(a) * L, Math.pow(Math.cos(a), 0.8) * W]); }
  return p;
}
function build(t, S) {
  const w = t * Math.PI / 24;
  const melt = (1 - Math.cos(w)) / 2;
  S.still(() => {
  S.vpr(0, 2.5, lens(30, 19, 9), board, (x, y, z, i, nz) => nz > 0.5 && ((y + Math.sin(x * 0.18) * 2 + 40) % 7) < 0.9 ? boardD : board);
  S.line_(() => S.grp(() => {
    S.vpr(2.5, 6, lens(27, 15, 9), crustD);
    S.vpr(6, 9, lens(28, 16, 10), crust, (x, y, z, i, nz) => nz > 0.5 ? (((x * 13 + y * 7 + 500) % 17) < 2 ? crustD : crust) : crust);
  }));
  S.vpr(9, 10.2, lens(21, 9.5, 8), porr, (x, y) => {
    const n = Math.sin(x * 0.7 + y * 0.3) + Math.sin(y * 1.1 - x * 0.2);
    return n > 1.45 ? toast : porr;
  });
  // ひだ折りの縁
  const rimPts = lens(25, 12.6, 40);
  let acc = 0;
  for (let i = 0; i < rimPts.length; i++) {
    const [x, y] = rimPts[i];
    const prev = rimPts[(i + rimPts.length - 1) % rimPts.length];
    acc += Math.hypot(x - prev[0], y - prev[1]);
    if (acc < 5.2) continue;
    acc = 0;
    const nx = x / 625, ny = y / 158, l = Math.hypot(nx, ny) || 1;
    S.line_(() => S.chain([[x + nx / l * 2.2, y + ny / l * 2.2, 9], [x - nx / l * 2.4, y - ny / l * 2.4, 11.4]], 2.2, 1.5, crustL, (lx, ly, lz) => lz < 9.6 ? crust : crustL, 0.7));
  }
  for (const s of [-1, 1]) S.line_(() => S.chain([[s * 22, 0, 9.5], [s * 29, 0, 9]], 3, 1.4, crustL, undefined, 0.7));
  });
  // 卵バター
  S.line_(() => S.grp(() => {
    S.ell(-1, 0, 10.2, 10 + melt * 3, 6 + melt * 1.8, 2.4 - melt * 0.6, butter);
    S.ell(-2, -0.5, 11.4, 6, 4, 3 - melt * 1.2, butterL);
    S.ell(5 + melt * 3, 3 + melt, 10.4, 3.4, 2.6, 1.6, butter);
    S.ell(-9 - melt * 2, -1, 10.3, 3, 2.4, 1.4, butter);
  }));
  for (const [x, y] of [[-6, 3], [2, -3], [7, 0], [-13, 2], [13, -1]]) S.ell(x, y, x * x > 100 ? 10.5 : 13 - melt, 1.3, 1.1, 0.8, egg);
  S.line([9, -5, 10.6], [11, -4, 10.6], hx("#4f9a3c"), 3);
  S.line([-14, -3, 10.6], [-12, -4, 10.6], hx("#4f9a3c"), 3);
  S.glint([-5, 0, 15], WHITE); S.glint([-5, 0, 15], WHITE, 1, 0); S.glint([-5, 0, 15], WHITE, -1, 1);
  S.steam([-12, -2, 18], 17, t, 0);
  S.steam([0, -6, 20], 21, t, 1);
  S.steam([13, -1, 17], 15, t, 2);
  S.tw(t, 18, [3, 2, 14]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_karelian_rye_pie_iso;
},
function(){
const carnival_strength_bell_iso = (() => {
  // ハンマーで鐘を鳴らす力比べ打鐘台　12fps・48コマ（2:1アイソメトリック立体）
  // 投影は sx = OX + (x - y), sy = OY + (x + y) / 2 - z。視線との交点で上面・左面・右面の明暗を決める。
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
  let stillList = [], stillId = 5000, keep = null; // 動かない部品は一度だけ描いて使い回す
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [0, 1, 2].map(k => Math.min.apply(null, all.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max.apply(null, all.map(p => p[k])));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, lo, hi });
  }
  const S = {
    still(fn) {
      if (keep) return;
      const outer = prims, n = nid;
      prims = stillList; nid = stillId;
      fn();
      stillId = nid; prims = outer; nid = n;
    },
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, lo: [cx - a, cy - b, cz - c], hi: [cx + a, cy + b, cz + c] });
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
      const m = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, lo: [cx - rx, cy - ry, cz - rz], hi: [cx + rx, cy + ry, cz + rz] }); },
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
  function hit(p, X0, Y0, limit) {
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
      if (bi < 0 || X0 + Y0 + 3 * hi <= limit) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      if (X0 + Y0 + 3 * s <= limit) return false;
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
    buf.fill(0);
    if (keep) { col.set(keep[0]); dep.set(keep[1]); oid.set(keep[2]); hard.set(keep[3]); lin.set(keep[4]); }
    else {
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      paintPrims(stillList, lx, ly);
      if (stillList.length) keep = [col.slice(), dep.slice(), oid.slice(), hard.slice(), lin.slice()];
    }
    paintPrims(prims, lx, ly);
    finish();
  }
  function paintPrims(list, lx, ly) {
    for (const p of list) {
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, far = -1e9;
      const M = p.M, T = p.t;
      for (let c = 0; c < 8; c++) {
        let X = c & 1 ? p.hi[0] : p.lo[0], Y = c & 2 ? p.hi[1] : p.lo[1], Z = c & 4 ? p.hi[2] : p.lo[2];
        if (M) {
          const a = X, b = Y, d = Z;
          X = M[0] * a + M[1] * b + M[2] * d + T[0]; Y = M[3] * a + M[4] * b + M[5] * d + T[1]; Z = M[6] * a + M[7] * b + M[8] * d + T[2];
        }
        const u = X - Y, v = (X + Y) * 0.5 - Z, f = X + Y + Z;
        if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; if (f > far) far = f;
      }
      const xa = Math.max(2, Math.floor(OX + K * u0 - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * u1 - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * v0 - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * v1 - 0.5));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0, dep[y * size + x])) continue;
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
  }
  function finish() {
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

OY = 59; K = 0.78;
const red = ramp("#d83a34", 0.5), white = ramp("#f6efe2", 0.3), wood = ramp("#9a5a2c", 0.55), woodL = ramp("#c2803c", 0.45), gold = ramp("#f0b830", 0.5), goldL = ramp("#ffdc6a", 0.35);
const steel = ramp("#c6cede", 0.45), dark = ramp("#4a3450", 0.45), pad = ramp("#e8402c", 0.45);
function build(t, S) {
  const swingA = t < 6 ? -1.25 + t * 0.02 : t < 9 ? -1.13 + (t - 6) * 0.377 : t < 14 ? 0 : t < 30 ? -(t - 14) / 16 * 1.25 : -1.25;
  const hitT = 9;
  let puck = 9;
  if (t >= hitT && t < 19) puck = 9 + (1 - Math.pow(1 - (t - hitT) / 10, 2)) * 28;
  else if (t >= 19 && t < 23) puck = 37;
  else if (t >= 23 && t < 36) puck = 37 - Math.pow((t - 23) / 13, 2) * 28;
  const ring = t >= 19 && t < 37;
  const shake = ring ? Math.sin((t - 19) * Math.PI / 2.5) * 0.32 * (1 - (t - 19) / 18) : 0;
  S.box(0, 4, 3, 23, 11, 3, wood, (x, y, z, i, nz) => nz > 0.5 ? (Math.abs(x) > 21 || Math.abs(y - 4) > 9 ? gold : woodL) : (z > 4.6 ? gold : (((x + y + 60) % 9) < 1.2 ? dark : wood)));
  // 柱
  const px0 = -9, py = -2;
  S.line_(() => {
    S.box(px0, py, 26, 4.5, 3.5, 21, white, (x, y, z) => (((z + (x - y) * 0.7 + 200) % 10) < 5) ? red : white);
  });
  S.box(px0, py + 3.8, 26, 1.2, 0.5, 19, dark);
  S.line_(() => S.box(px0, py, 8, 6.5, 5, 2, gold));
  S.line_(() => S.box(px0, py, 46.5, 6.5, 5, 1.6, gold));
  // 駆け上がる赤いお守り
  S.line_(() => S.grp(() => {
    S.box(px0, py + 5, puck + 2.5, 3.6, 1.2, 3.6, pad, (x, y, z) => (Math.abs(x - px0) < 1 && Math.abs(z - puck - 2.5) < 2) ? goldL : pad);
    S.ball([px0, py + 5, puck + 7], 1.2, goldL);
  }));
  // 鐘
  S.rot(Ry(shake), [px0, py, 57]);
  S.line_(() => S.grp(() => {
    S.ell(px0, py, 53, 6.4, 6.4, 7.5, gold, (x, y, z) => z < 52.5 ? null : gold);
    S.cyl(px0, py, 49.5, 53, 7.6, 6.4, gold);
    S.cyl(px0, py, 48.5, 50, 8.6, 8.6, goldL);
    S.ball([px0, py, 61], 2, goldL);
  }));
  S.end();
  // 打撃台と槌
  S.line_(() => {
    S.cyl(8, 4, 6, 8, 6, 6, dark);
    S.cyl(8, 4, 8, 11 - (t >= hitT && t < 13 ? 1.6 : 0), 4.6, 4.6, pad);
  });
  const hinge = [23, 8, 14];
  S.cyl(23, 8, 6, 13, 1.6, 1.6, steel);
  S.rot(Ry(-swingA), hinge);
  S.line_(() => {
    S.chain([hinge, [9, 6, 14]], 1.3, 1.3, woodL, undefined, 0.7);
    S.grp(() => {
      S.cyl(8, 5, 12, 19, 4.2, 4.2, steel);
      S.cyl(8, 5, 14.5, 16.5, 4.5, 4.5, red);
    });
  });
  S.end();
  if (t >= hitT && t < 13) {
    const r = t - hitT + 1;
    S.star([3, 10, 10], Math.min(3, r), hx("#ffcf3a"));
    S.star([15, 6, 11], Math.min(2, r), hx("#ffcf3a"));
  }
  if (ring) {
    const s = S.scr(px0, py, 53), k = (t % 6) >> 1;
    for (const d of [-1, 1]) for (let j = -3; j <= 3; j++) {
      sparks.push([s[0] + d * (15 + k - (Math.abs(j) > 2 ? 1 : 0)), s[1] + j, 0, hx("#ff9c32"), 1]);
      if (Math.abs(j) < 2) sparks.push([s[0] + d * (18 + k), s[1] + j * 2, 0, hx("#ffc43c"), 1]);
    }
    S.star([px0 - 7, py + 4, 57], 2 - (t % 2), hx("#ffe66d"));
  }
  for (let i = 0; i < 5; i++) S.ball([-18 + i * 9, 15.4, 2.6], 1.1, ((t / 4 | 0) + i) % 2 ? goldL : white);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return carnival_strength_bell_iso;
},
function(){
const electric_towel_rail_iso = (() => {
  // 壁掛けで温める銀色の電気タオル掛け　12fps・48コマ（2:1アイソメトリック立体）
  // 投影は sx = OX + (x - y), sy = OY + (x + y) / 2 - z。視線との交点で上面・左面・右面の明暗を決める。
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
  let stillList = [], stillId = 5000, keep = null; // 動かない部品は一度だけ描いて使い回す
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [0, 1, 2].map(k => Math.min.apply(null, all.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max.apply(null, all.map(p => p[k])));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, lo, hi });
  }
  const S = {
    still(fn) {
      if (keep) return;
      const outer = prims, n = nid;
      prims = stillList; nid = stillId;
      fn();
      stillId = nid; prims = outer; nid = n;
    },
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, lo: [cx - a, cy - b, cz - c], hi: [cx + a, cy + b, cz + c] });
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
      const m = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, lo: [cx - rx, cy - ry, cz - rz], hi: [cx + rx, cy + ry, cz + rz] }); },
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
  function hit(p, X0, Y0, limit) {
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
      if (bi < 0 || X0 + Y0 + 3 * hi <= limit) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      if (X0 + Y0 + 3 * s <= limit) return false;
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
    buf.fill(0);
    if (keep) { col.set(keep[0]); dep.set(keep[1]); oid.set(keep[2]); hard.set(keep[3]); lin.set(keep[4]); }
    else {
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      paintPrims(stillList, lx, ly);
      if (stillList.length) keep = [col.slice(), dep.slice(), oid.slice(), hard.slice(), lin.slice()];
    }
    paintPrims(prims, lx, ly);
    finish();
  }
  function paintPrims(list, lx, ly) {
    for (const p of list) {
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, far = -1e9;
      const M = p.M, T = p.t;
      for (let c = 0; c < 8; c++) {
        let X = c & 1 ? p.hi[0] : p.lo[0], Y = c & 2 ? p.hi[1] : p.lo[1], Z = c & 4 ? p.hi[2] : p.lo[2];
        if (M) {
          const a = X, b = Y, d = Z;
          X = M[0] * a + M[1] * b + M[2] * d + T[0]; Y = M[3] * a + M[4] * b + M[5] * d + T[1]; Z = M[6] * a + M[7] * b + M[8] * d + T[2];
        }
        const u = X - Y, v = (X + Y) * 0.5 - Z, f = X + Y + Z;
        if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; if (f > far) far = f;
      }
      const xa = Math.max(2, Math.floor(OX + K * u0 - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * u1 - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * v0 - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * v1 - 0.5));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0, dep[y * size + x])) continue;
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
  }
  function finish() {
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

OY = 61; K = 0.87;
const chrome = ramp("#b9c4d8", 0.55), chromeL = ramp("#eef3fc", 0.3), steelD = ramp("#77839c", 0.5), towel = ramp("#f3e7cc", 0.35), stripe = ramp("#d8b47a", 0.35), fold = ramp("#e2d0ac", 0.35);
const led = ramp("#ff7a28", 0.25), base = ramp("#d8dde8", 0.4);
function build(t, S) {
  const w = t * Math.PI / 24;
  const glow = (1 - Math.cos(w * 2)) / 2;
  const shine = (x, y, z) => {
    const m = (((z - t * 1.5 + x * 0.3) % 36) + 36) % 36;
    return m < 4 ? chromeL : ((x - y) % 19 + 19) % 19 < 1.5 ? steelD : chrome;
  };
  for (const x of [-18, 18]) {
    for (const z of [12, 44]) S.line_(() => { S.box(x, -4, z, 1.6, 4, 1.6, steelD); S.box(x, -7.5, z, 3, 1, 3, base); });
    S.line_(() => {
      S.cyl(x, 0, 2, 52, 3, 3, chrome, shine);
      S.ell(x, 0, 52, 3.4, 3.4, 3, chromeL);
      S.ell(x, 0, 2, 3.4, 3.4, 3, chrome);
    });
  }
  S.still(() => { for (const z of [7, 16, 25, 38, 47]) S.line_(() => S.chain([[-17, 0, z], [17, 0, z]], 2, 2, chrome, (x, y, zz) => zz > z + 0.7 ? chromeL : (zz < z - 1 ? steelD : chrome), 1.1)); });
  // タオル
  const sway = Math.sin(w) * 0.7;
  S.line_(() => S.grp(() => {
    const cloth = (x, y, z) => {
      if ((z > 19 && z < 22) || (z > 23.5 && z < 25)) return stripe;
      const f = Math.sin((x + 12) * 0.55 + (38 - z) * 0.05);
      return f < -0.82 ? fold : towel;
    };
    S.ypr(2, 4.4, [[-12, 14 + sway], [12, 14 - sway], [12, 38.5], [-12, 38.5]], towel, cloth);
    S.xpr(-12, 12, [[-3.6, 36.5], [4.4, 36.5], [4.4, 39.8], [2.4, 41.4], [-1.6, 41.4], [-3.6, 39.8]], towel);
    for (let x = -11; x <= 11; x += 3) S.box(x, 3.2, 13 + sway * -x / 12, 0.7, 0.8, 1.8, fold);
  }));
  // 電源スイッチ
  S.line_(() => {
    S.box(18, 2.5, 4, 4.5, 3, 4.5, base);
    S.ball([18, 6, 5], 2, glow > 0.4 ? led : steelD);
  });
  // ほのかな陽炎
  for (const [x, z, ph] of [[-13, 40, 0], [-4, 43, 9], [6, 43, 4], [13.5, 30, 14], [-14, 24, 18]]) {
    const q = ((t + ph) % 24) / 24;
    const s = S.scr(x, 6, z + q * 9);
    for (let k = 0; k < 7; k++) {
      if (q > 0.75 && k > 3) break;
      sparks.push([s[0] + Math.round(Math.sin(k * 1.15 - w * 4 + ph) * 1.3), s[1] - k, 0, hx(q < 0.5 ? "#ff9440" : "#ffbc7c"), 1]);
    }
  }
  S.tw(t, 8, [-18, 3, 46]);
  S.tw(t, 30, [8, 3, 47]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_towel_rail_iso;
},
function(){
const pocket_abacus_ruler_iso = (() => {
  // そろばん玉が上辺に付いた計算定規　12fps・48コマ（2:1アイソメトリック立体）
  // 投影は sx = OX + (x - y), sy = OY + (x + y) / 2 - z。視線との交点で上面・左面・右面の明暗を決める。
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
  let stillList = [], stillId = 5000, keep = null; // 動かない部品は一度だけ描いて使い回す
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [0, 1, 2].map(k => Math.min.apply(null, all.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max.apply(null, all.map(p => p[k])));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, lo, hi });
  }
  const S = {
    still(fn) {
      if (keep) return;
      const outer = prims, n = nid;
      prims = stillList; nid = stillId;
      fn();
      stillId = nid; prims = outer; nid = n;
    },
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, lo: [cx - a, cy - b, cz - c], hi: [cx + a, cy + b, cz + c] });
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
      const m = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, lo: [cx - rx, cy - ry, cz - rz], hi: [cx + rx, cy + ry, cz + rz] }); },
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
  function hit(p, X0, Y0, limit) {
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
      if (bi < 0 || X0 + Y0 + 3 * hi <= limit) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      if (X0 + Y0 + 3 * s <= limit) return false;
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
    buf.fill(0);
    if (keep) { col.set(keep[0]); dep.set(keep[1]); oid.set(keep[2]); hard.set(keep[3]); lin.set(keep[4]); }
    else {
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      paintPrims(stillList, lx, ly);
      if (stillList.length) keep = [col.slice(), dep.slice(), oid.slice(), hard.slice(), lin.slice()];
    }
    paintPrims(prims, lx, ly);
    finish();
  }
  function paintPrims(list, lx, ly) {
    for (const p of list) {
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, far = -1e9;
      const M = p.M, T = p.t;
      for (let c = 0; c < 8; c++) {
        let X = c & 1 ? p.hi[0] : p.lo[0], Y = c & 2 ? p.hi[1] : p.lo[1], Z = c & 4 ? p.hi[2] : p.lo[2];
        if (M) {
          const a = X, b = Y, d = Z;
          X = M[0] * a + M[1] * b + M[2] * d + T[0]; Y = M[3] * a + M[4] * b + M[5] * d + T[1]; Z = M[6] * a + M[7] * b + M[8] * d + T[2];
        }
        const u = X - Y, v = (X + Y) * 0.5 - Z, f = X + Y + Z;
        if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; if (f > far) far = f;
      }
      const xa = Math.max(2, Math.floor(OX + K * u0 - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * u1 - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * v0 - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * v1 - 0.5));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0, dep[y * size + x])) continue;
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
  }
  function finish() {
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

OY = 56;
const wood = ramp("#d99a4e", 0.45), grain = ramp("#c07e34", 0.45), dark = ramp("#8a5424", 0.5), mark = flat("#4a2a18"), red = ramp("#d8302c", 0.5), brass = ramp("#e8b84a"), ivory = ramp("#fbeed0", 0.3);
function build(t, S) {
  // 2個の玉が順に右へぱちんと滑り、弾んで戻る
  const slide = (f) => {
    const u = ((f % 48) + 48) % 48;
    if (u < 8) return 0;
    if (u < 13) return Math.pow((u - 8) / 5, 2);
    if (u < 24) return 1 - (u === 14 ? 0.08 : 0);
    if (u < 29) return 1 - Math.pow((u - 24) / 5, 2);
    return u === 30 ? 0.08 : 0;
  };
  S.line_(() => S.box(0, 3, 9, 29, 3.2, 9, wood, (x, y, z, i, nz) => {
    if (nz > 0.5) return dark;
    if (y > 5.5) {
      const k = x + 27;
      if (x > -28 && x < 28 && (k % 3.6) < 1.1) {
        const major = Math.floor(k / 3.6) % 5 === 0;
        if (z > (major ? 10 : 13) && z < 17) return mark;
      }
      if (z > 16.8) return ivory;
      if (z < 1.6) return dark;
      if (Math.abs(z - 8.2) < 0.6) return dark;
      return (Math.sin(x * 0.21 + Math.sin(x * 0.07) * 3 + z * 0.9) > 0.8) ? grain : wood;
    }
    return grain;
  }));
  // そろばん枠
  for (const x of [-27.5, 27.5]) S.line_(() => S.box(x, 1, 25, 1.6, 2.6, 7, dark));
  S.line_(() => S.box(0, 1, 33, 29.1, 2.6, 1.3, wood));
  S.chain([[-27, 1, 25], [27, 1, 25]], 0.8, 0.8, brass, undefined, 0.8);
  const a = slide(t), b = slide(t - 4);
  const xs = [-22, -16, -10 + b * 17, -3.5 + a * 17, 19.5];
  xs[2] = -10 + b * 16; xs[3] = -4 + a * 16; xs[4] = 19;
  xs.forEach((x, i) => {
    S.line_(() => S.grp(() => {
      S.ell(x - 1, 1, 25, 2.1, 5, 5.4, red);
      S.ell(x + 1, 1, 25, 2.1, 5, 5.4, red);
    }));
    S.glint([x - 1, 5, 28], hx("#ffc0b0"));
  });
  S.ball([-25, 7, 4], 1.4, brass);
  if (t >= 13 && t < 17) S.star([xs[3] + 3, 5, 31], 3 - (t - 13 >> 1), hx("#ffe66d"));
  if (t >= 17 && t < 21) S.star([xs[2] - 1, 5, 31], 3 - (t - 17 >> 1), hx("#ffe66d"));
  S.tw(t, 34, [18, 7, 15]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pocket_abacus_ruler_iso;
},
function(){
const accordion_wall_peg_rack_iso = (() => {
  // 菱形に伸縮する木製の壁掛けフック柵　12fps・48コマ（2:1アイソメトリック立体）
  // 投影は sx = OX + (x - y), sy = OY + (x + y) / 2 - z。視線との交点で上面・左面・右面の明暗を決める。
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
  let stillList = [], stillId = 5000, keep = null; // 動かない部品は一度だけ描いて使い回す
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
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [0, 1, 2].map(k => Math.min.apply(null, all.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max.apply(null, all.map(p => p[k])));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, lo, hi });
  }
  const S = {
    still(fn) {
      if (keep) return;
      const outer = prims, n = nid;
      prims = stillList; nid = stillId;
      fn();
      stillId = nid; prims = outer; nid = n;
    },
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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, lo: [cx - a, cy - b, cz - c], hi: [cx + a, cy + b, cz + c] });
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
      const m = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const m = Math.max(r0, r1);
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(m, (z1 - z0) / 2), mat, pat, lo: [cx - m, cy - m, z0], hi: [cx + m, cy + m, z1] });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, lo: [cx - rx, cy - ry, cz - rz], hi: [cx + rx, cy + ry, cz + rz] }); },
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
  function hit(p, X0, Y0, limit) {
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
      if (bi < 0 || X0 + Y0 + 3 * hi <= limit) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      if (X0 + Y0 + 3 * s <= limit) return false;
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
    buf.fill(0);
    if (keep) { col.set(keep[0]); dep.set(keep[1]); oid.set(keep[2]); hard.set(keep[3]); lin.set(keep[4]); }
    else {
      col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      paintPrims(stillList, lx, ly);
      if (stillList.length) keep = [col.slice(), dep.slice(), oid.slice(), hard.slice(), lin.slice()];
    }
    paintPrims(prims, lx, ly);
    finish();
  }
  function paintPrims(list, lx, ly) {
    for (const p of list) {
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, far = -1e9;
      const M = p.M, T = p.t;
      for (let c = 0; c < 8; c++) {
        let X = c & 1 ? p.hi[0] : p.lo[0], Y = c & 2 ? p.hi[1] : p.lo[1], Z = c & 4 ? p.hi[2] : p.lo[2];
        if (M) {
          const a = X, b = Y, d = Z;
          X = M[0] * a + M[1] * b + M[2] * d + T[0]; Y = M[3] * a + M[4] * b + M[5] * d + T[1]; Z = M[6] * a + M[7] * b + M[8] * d + T[2];
        }
        const u = X - Y, v = (X + Y) * 0.5 - Z, f = X + Y + Z;
        if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; if (f > far) far = f;
      }
      const xa = Math.max(2, Math.floor(OX + K * u0 - 0.5)), xb = Math.min(size - 3, Math.ceil(OX + K * u1 - 0.5));
      const ya = Math.max(2, Math.floor(OY + K * v0 - 0.5)), yb = Math.min(size - 3, Math.ceil(OY + K * v1 - 0.5));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0, dep[y * size + x])) continue;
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
  }
  function finish() {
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

OY = 60; K = 0.92;
const front = ramp("#a86432", 0.55), back = ramp("#7c4422", 0.55), peg = ramp("#d69a52", 0.45), cap = ramp("#efbc70", 0.4), brass = ramp("#e8b84a"), steel = ramp("#b8c0d0", 0.45);
function build(t, S) {
  const s = Math.sin(t * Math.PI / 24);
  const dx = 8.3 + s * 1, dz = 9.8 - s * 1;
  const cz = 24;
  const X = (i) => (i - 3) * dx, Z = (j) => cz + (j - 2) * dz;
  const slat = (i0, j0, i1, j1, y0, y1, mat) => {
    const ax = X(i0), az = Z(j0), bx = X(i1), bz = Z(j1);
    const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, h = 1.6;
    const p = [[ax - ux * 2, az - uz * 2], [bx + ux * 2, bz + uz * 2]];
    S.ypr(y0, y1, [[p[0][0] + uz * h, p[0][1] - ux * h], [p[1][0] + uz * h, p[1][1] - ux * h], [p[1][0] - uz * h, p[1][1] + ux * h], [p[0][0] - uz * h, p[0][1] + ux * h]], mat, (x, y, z) => {
      const d = (x - ax) * -uz + (z - az) * ux;
      return Math.abs(d - Math.sin((x + z) * 0.3) * 0.7) < 0.3 ? back : mat;
    });
  };
  // 格子（右上がりは奥、右下がりは手前）
  const up = [[0, 2, 2, 4], [0, 0, 4, 4], [2, 0, 6, 4], [4, 0, 6, 2]];
  const down = [[0, 2, 2, 0], [0, 4, 4, 0], [2, 4, 6, 0], [4, 4, 6, 2]];
  for (const a of up) S.line_(() => slat(a[0], a[1], a[2], a[3], -2.4, 0, back));
  for (const a of down) S.line_(() => slat(a[0], a[1], a[2], a[3], 0.2, 2.6, front));
  const pegs = [[1, 3], [3, 3], [5, 3], [1, 1], [3, 1], [5, 1]];
  for (const [i, j] of [[0, 2], [2, 2], [4, 2], [6, 2], [2, 4], [4, 4], [2, 0], [4, 0], [0, 0], [6, 0], [0, 4], [6, 4]]) S.line_(() => S.ball([X(i), 3, Z(j)], 1.4, brass));
  for (const [i, j] of pegs) S.line_(() => {
    const x = X(i), z = Z(j);
    S.chain([[x, 3, z], [x, 10.5, z + 1.4]], 1.2, 1.2, peg, undefined, 0.9);
    S.ball([x, 11.4, z + 1.6], 2.4, cap);
  });
  // 壁掛け金具と下げた鍵
  for (const i of [2, 4]) S.line_(() => S.ball([X(i), 3.4, Z(4)], 2, steel));
  const sw = Math.sin(t * Math.PI / 12) * 2.2;
  const hx0 = X(3), hz = Z(1) + 1;
  S.line_(() => {
    S.line([hx0, 9, hz], [hx0 + sw * 0.5, 12, hz - 5], hx("#4a3244"));
    const ring = [];
    for (let k = 0; k <= 12; k++) { const q = k / 12 * Math.PI * 2; ring.push([hx0 + sw * 0.6 + Math.cos(q) * 2.4, 12, hz - 6 + Math.sin(q) * 2.4]); }
    S.chain(ring, 0.8, 0.8, brass, undefined, 0.9);
    S.chain([[hx0 + sw * 0.6, 12, hz - 8.4], [hx0 + sw, 12, hz - 16]], 1.1, 1, brass, undefined, 0.9);
    S.chain([[hx0 + sw, 12, hz - 14], [hx0 + sw + 3, 12, hz - 14]], 0.8, 0.8, brass, undefined, 0.9);
  });
  S.tw(t, 8, [X(1), 10, Z(3) + 2]);
  S.tw(t, 32, [X(5), 10, Z(3) + 2]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return accordion_wall_peg_rack_iso;
},
function(){
const bench_power_supply_iso = (() => {
  // 赤黒端子と二連の針が光る安定化電源機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 1.03, OX = 40, OY = 55;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    } else if (p.k === 1) {
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const casing = ramp("#e4e6ee", 0.4), panel = ramp("#cfd4e2", 0.42), dark = ramp("#3d3a52", 0.55), dial = ramp("#fff6dc", 0.22);
  const redc = ramp("#e0393c"), blk = ramp("#35323f", 0.55), knob = ramp("#565a72"), foot = ramp("#2f2a3a");
  const INK = hex("#241d2c"), RED = hex("#e0393c"), LED = hex("#58f070"), LEDOFF = hex("#2c5540"), TICK = hex("#6b6478");
  const METERS = [-10, 10];

  function face(x, y, z, nx, ny, nz) {
    if (ny > 0.5) {
      for (const c of METERS) {
        const du = x - c, dv = z - 20;
        if (Math.abs(du) < 8.6 && Math.abs(dv) < 7.6) {
          if (Math.abs(du) > 7.2 || Math.abs(dv) > 6.2) return dark;
          return dv < -3.6 ? panel : dial;
        }
      }
      if (z > 26.6 || z < 2.2) return panel;
      return casing;
    }
    if (nx > 0.5 && z > 8 && z < 22 && Math.abs(y) < 7 && ((z - 8) % 4) < 1.6) return dark;
    if (nz > 0.5 && Math.abs(x) < 13 && Math.abs(y) < 6 && ((x + 40) % 5) < 1.8) return panel;
    return casing;
  }

  function still(S) {
    for (const x of [-18, 18]) for (const y of [-8, 8]) S.box(x - 3, x + 3, y - 3, y + 3, -3, 0, foot);
    S.g(() => S.box(-22, 22, -11, 11, 0, 30, casing, face));
    // つまみ
    for (const u of [-15, -6]) {
      S.hl(() => S.rod([u, 11, 6.5], [u, 14.5, 6.5], 3.8, 3.4, knob));
      S.ink([[u, 14.8, 6.5], [u + 1.8, 14.8, 8.8]], WHITE, 3);
    }
    // 赤黒の出力端子
    for (const [u, m] of [[6, redc], [15, blk]]) {
      S.hl(() => {
        S.rod([u, 11, 6.5], [u, 13.5, 6.5], 3.6, 3.6, m);
        S.rod([u, 13.5, 6.5], [u, 17, 6.5], 2.2, 2.2, m);
        S.rod([u, 17, 6.5], [u, 18.6, 6.5], 2.8, 2.8, m);
      });
    }
    for (const c of METERS) {
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI * (0.8 - i * 0.1);
        S.dot([c + Math.cos(a) * 6.2, 11, 16.6 + Math.sin(a) * 7.6], i > 4 ? RED : TICK);
      }
    }
  }

  function move(t, S) {
    let p = 0;
    if (t >= 8 && t < 14) p = (t - 8) / 5;
    else if (t >= 14 && t < 38) p = 1 + 0.16 * Math.exp(-(t - 14) / 4) * Math.cos((t - 14) * 1.2) * (t < 26 ? 1 : 0);
    else if (t >= 38) p = Math.max(0, 1 - (t - 38) / 8);
    p = Math.min(1.14, p);
    for (const c of METERS) {
      const a = Math.PI * (0.76 - 0.48 * p);
      const tip = [c + Math.cos(a) * 6.8, 11, 16 + Math.sin(a) * 7.2];
      S.ink([[c, 11, 16], tip], INK);
      S.ink([[c + 0.9, 11, 16], [tip[0] + 0.5, 11, tip[2]]], INK);
      S.dot([c, 11, 16], RED);
      S.dot([c + 1, 11, 16], RED);
    }
    const on = t >= 15 && t < 38;
    for (const du of [0, 1]) {
      S.dot([-0.5 + du, 11, 9], on ? LED : LEDOFF);
      S.dot([-0.5 + du, 11, 8], on ? LED : LEDOFF);
    }
    if (on) S.twinkle(t, 17, [1, 11, 10], LED, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bench_power_supply_iso;
},
function(){
const electromagnetic_rail_roll_iso = (() => {
  // 二本レールを銀の棒が走るローレンツ実験　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.76, OX = 40, OY = 44;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    } else if (p.k === 1) {
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const wood = ramp("#c98d52"), woodD = ramp("#9a6236"), copper = ramp("#d9783a"), silver = ramp("#c9d0e0", 0.55);
  const redm = ramp("#d93844"), bluem = ramp("#3567c9"), iron = ramp("#b9bfd2", 0.5), post = ramp("#4a4358");
  const glowC = ramp("#8fe6ff", 0.25);
  const Y = 10, RZ = 9;

  function grain(x, y, z, nx, ny, nz) {
    if (nz > 0.5) return (Math.abs(((y + 40) % 7) - 3) < 0.5 && ((x + y * 3 + 90) % 23) > 6) ? woodD : wood;
    return woodD;
  }

  function still(S) {
    S.g(() => S.box(-28, 28, -16, 16, -5, 0, wood, grain));
    for (const x of [-23, 23]) for (const y of [-Y, Y]) S.box(x - 2.2, x + 2.2, y - 2, y + 2, 0, RZ - 1.5, post);
    // U字磁石（奥の背と上下の腕）
    S.g(() => {
      S.box(-7, 7, -16, -11.5, 0, 12, bluem);
      S.box(-7, 7, -16, -11.5, 12, 26, redm);
    });
    S.g(() => {
      S.box(-7, 7, -11.5, -3, 20, 26, redm);
      S.box(-7, 7, -3, 1, 20, 26, iron);
    });
    S.box(-7, 7, -11.5, -3, 0, 5.5, bluem);
  }

  function move(t, S) {
    const half = t < 24 ? 1 : -1, k = (t % 24) / 23;
    const e = k < 0.12 ? 0 : (k - 0.12) / 0.88;
    const move1 = e * e * (3 - 2 * e) * 0.55 + e * e * 0.45;
    const x = half > 0 ? -19 + 38 * move1 : 19 - 38 * move1;
    const running = k > 0.08 && k < 0.99;
    const from = half > 0 ? -25 : 25;
    for (const y of [-Y, Y]) {
      S.hl(() => S.rod([-26, y, RZ], [26, y, RZ], 1.6, 1.6, copper, (lx, ly, lz) => {
        const wx = -26 + lz;
        return running && (wx - from) * (wx - x) <= 0 ? ((((lz * half - t * 3) % 9) + 9) % 9 < 3 ? glowC : copper) : copper;
      }));
    }
    const roll = x / 2.8;
    S.hl(() => S.rod([x, -Y - 4, RZ + 4.2], [x, Y + 4, RZ + 4.2], 3, 3, silver, (lx, ly, lz, nx, ny) => {
      const a = Math.atan2(ny, nx) + roll * 1.6;
      return (((a % (TAU / 3)) + TAU / 3) % (TAU / 3)) < 0.55 ? iron : silver;
    }));
    if (running) {
      // 電流の青い火花と後ろに流れる勢いの線
      for (const y of [-Y, Y]) {
        const s = (t * 5 + (y > 0 ? 7 : 0)) % 16;
        S.twinkle(t * 3 % 48, y > 0 ? 0 : 20, [x, y, RZ + 1], hex("#55c8ff"), 2);
        S.dot([x - half * (5 + s), y, RZ + 2.5], WHITE);
      }
      if (e > 0.3) for (const [dy, dz] of [[-6, 4], [2, 7], [9, 3]]) {
        S.wire([[x - half * 6, dy, RZ + dz], [x - half * (9 + e * 8), dy, RZ + dz]], hex("#7ed4ff"));
      }
    }
    // 電源リード線
    S.wire([[-26, -Y, RZ], [-28, -Y, 3], [-28, -4, 1], [-28, 0, 1]], hex("#d93844"));
    S.wire([[-26, Y, RZ], [-28, Y, 3], [-28, 6, 1], [-28, 2, 1]], hex("#35323f"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electromagnetic_rail_roll_iso;
},
function(){
const sink_strainer_flower_iso = (() => {
  // 排水口に浮かぶ花形の青いシリコンゴミ受け　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.81, OX = 40, OY = 43;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    } else if (p.k === 1) {
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const sil = ramp("#35bfe8", 0.55), silIn = ramp("#64d6f4", 0.45), rim = ramp("#8ee6fa", 0.4), hole = ramp("#155079", 0.6), core = ramp("#1c93d4", 0.5);
  const steel = ramp("#b7bfce", 0.55), steelD = ramp("#7d849a", 0.55), pit = ramp("#3b3a52", 0.5), drop = ramp("#cdf3ff", 0.3);

  function rad(a) { return 30 * (0.66 + 0.34 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.55)); }
  function lift(q) { return 5 + 6 * q * q * q; }

  const HOLES = [];
  for (let k = 0; k < 5; k++) {
    for (const [r, o] of [[16.5, 0], [22.5, -0.17], [22.5, 0.17], [27, 0]]) {
      const a = k * TAU / 5 + o;
      HOLES.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  function still(S) {
    // ステンレスの排水口
    S.cyl(0, 0, -6, -2, 29, 30, steel, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5) return steel;
      return r > 26.5 ? steel : r > 23 ? steelD : pit;
    });
    petals(S, 0.12);
  }

  function petals(S, turn) {
    S.g(() => {
      S.surf((u, v) => {
        const a = u * TAU, r = rad(a) * v;
        return [Math.cos(a + turn) * r, Math.sin(a + turn) * r, lift(v)];
      }, 420, 90, (u, v) => {
        const a = u * TAU, r = rad(a) * v;
        if (v > 0.9) return rim;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        for (const [hx, hy] of HOLES) if (Math.hypot(px - hx, py - hy) < 1.75) return hole;
        const seam = Math.abs(Math.cos(a * 2.5));
        return seam < 0.09 && v > 0.3 ? sil : silIn;
      });
      // 厚みのある側面
      S.surf((u, v) => {
        const a = u * TAU, r = rad(a);
        return [Math.cos(a + turn) * r, Math.sin(a + turn) * r, lift(1) - v * 6];
      }, 500, 20, sil);
    });
  }

  function move(t, S) {
    const turn = 0.12;
    // 中心の小さな花びら
    const w = 0.55 * Math.sin(t / N * TAU);
    S.hl(() => {
      for (let i = 0; i < 5; i++) {
        const a = turn + w + i * TAU / 5;
        S.at(Rz(a), [0, 0, 0], [0, 0, 0], () => S.ell(7, 0, 7.4, 6.2, 3.5, 2.6, core));
      }
    });
    S.hl(() => S.ell(0, 0, 9, 3.8, 3.8, 3.8, rim));
    const spots = [[-19, 5, 0], [9, -20, 16], [13, 15, 32]];
    for (const [x, y, ph] of spots) {
      const q = Math.hypot(x, y) / rad(Math.atan2(y, x) - turn);
      const z = lift(q) + 1.6 + 0.4 * Math.sin((t + ph) / N * TAU * 2);
      S.hl(() => S.ell(x, y, z, 2.7, 2.7, 2.2, drop));
      S.dot([x - 0.5, y + 0.5, z + 2.2], WHITE);
      S.twinkle(t, ph + 4, [x, y, z + 4], hex("#4fd8ff"), 3);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sink_strainer_flower_iso;
},
function(){
const fx_confetti_star_popper_iso = (() => {
  // 紙テープと星が勢いよく扇状に弾け飛ぶ祝砲　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.79, OX = 37, OY = 56;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    } else if (p.k === 1) {
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const cone = ramp("#7a4fd0"), band = ramp("#ffd34d"), inside = ramp("#3a2350");
  const reds = ramp("#ef4146"), blues = ramp("#3b82ee"), yell = ramp("#ffd02e", 0.4), greens = ramp("#3fc466"), pink = ramp("#ff7fc0");
  const gold = ramp("#ffc52e", 0.42);
  const TIP = [-14, 20, -6], MOUTH = [-6, 9, 8];
  const DIR = [0.42, -0.57, 0.71], SIDE = [0.8, 0.6, 0], UP = [-0.43, 0.57, 0.71];

  function at(d, a, b) {
    return [MOUTH[0] + DIR[0] * d + SIDE[0] * a + UP[0] * b, MOUTH[1] + DIR[1] * d + SIDE[1] * a + UP[1] * b, MOUTH[2] + DIR[2] * d + SIDE[2] * a + UP[2] * b];
  }

  function star(S, p, r, spin, m) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = spin + i * Math.PI / 5, rr = i % 2 ? r * 0.46 : r;
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    // 画面に向けた星型の薄板
    S.at(Rz(-Math.PI / 4), [0, 0, 0], p, () => S.g(() => {
      for (let i = 0; i < 10; i++) S.ypr(-1, 1, [[0, 0], pts[i], pts[(i + 1) % 10]], m);
    }));
  }

  function still(S) {
    S.hl(() => S.rod(TIP, MOUTH, 1.2, 9, cone, (x, y, z) => ((z + Math.atan2(y, x) * 2.2 + 40) % 7) < 2.6 ? band : cone));
    S.hl(() => S.rod(MOUTH, at(1.6, 0, 0), 9.8, 9.8, band, (x, y, z, nx, ny, nz) => nz > 0.6 && Math.hypot(x, y) < 7.6 ? inside : band));
    S.wire([TIP, [-16, 22, -10], [-12, 24, -13], [-9, 22, -12]], hex("#e8e2f4"));
  }

  function move(t, S) {
    const ph = t / N;
    // くるくるの紙テープ
    const tapes = [[-0.78, 0.0, reds, 0], [-0.34, 0.62, yell, 0.55], [0.3, 0.7, blues, 0.25], [0.8, 0.02, greens, 0.75], [0.14, 0.2, pink, 0.4]];
    for (const [a, b, m, off] of tapes) {
      const k = (ph + off) % 1;
      const head = 8 + 36 * (1 - Math.pow(1 - k, 2));
      const len = 22 * Math.min(1, k * 4) * (k > 0.75 ? (1 - k) * 4 : 1);
      if (len < 2) continue;
      const fall = -16 * k * k;
      S.g(() => S.surf((u, v) => {
        const d = Math.max(1, head - len * u), sp = d / 44;
        const turn = d * 0.55 - ph * TAU * 2;
        const p = at(d, a * d * 0.72 + Math.cos(turn) * 2.6, b * d * 0.62 + Math.sin(turn) * 2.6);
        return [p[0] + (v - 0.5) * 3.2 * Math.cos(turn), p[1] - (v - 0.5) * 3.2 * Math.cos(turn), p[2] + (v - 0.5) * 4.6 * Math.sin(turn) + fall * sp * sp];
      }, 140, 8, m));
    }
    // 金の星
    const stars = [[-0.55, 0.45, 0.1, 6.2], [0.5, 0.55, 0.45, 5.4], [0.05, 0.75, 0.8, 4.6], [0.62, -0.2, 0.05, 4.4], [-0.6, -0.12, 0.62, 4]];
    for (const [a, b, off, r] of stars) {
      const k = (ph + off) % 1;
      const d = 7 + 38 * (1 - Math.pow(1 - k, 1.8));
      const p = at(d, a * d * 0.75, b * d * 0.55);
      p[2] -= 18 * k * k;
      const rr = r * Math.min(1, 0.4 + k * 3) * (k > 0.86 ? (1 - k) / 0.14 : 1);
      if (rr > 1.4) S.hl(() => star(S, p, rr, k * 4 + off * 6, gold));
    }
    // ひらひら舞い落ちる紙吹雪
    const flakes = [reds, blues, yell, greens, pink];
    for (let i = 0; i < 18; i++) {
      const off = (i * 0.618) % 1, k = (ph + off) % 1;
      const x = -14 + ((i * 17) % 37), y = -24 + ((i * 11) % 31);
      const z = 40 - 38 * k;
      const sway = Math.sin(k * TAU * 2 + i) * 3;
      const flip = k * TAU * 3 + i;
      S.surf((u, v) => [x + sway + (u - 0.5) * 3.6, y - sway + (v - 0.5) * 3.2 * Math.cos(flip), z + (v - 0.5) * 3.2 * Math.sin(flip)], 10, 10, flakes[i % 5]);
    }
    if (t % 24 < 6) S.star(at(3, 0, 1), [1, 3, 4, 3, 2, 1][t % 24], hex("#ffb224"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_confetti_star_popper_iso;
},
function(){
const anteater_long_tongue_iso = (() => {
  // 細長く伸びるアリクイの長い舌　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.89, OX = 41, OY = 54;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    } else if (p.k === 1) {
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const fur = ramp("#9a6b47", 0.55), furL = ramp("#c29a72", 0.5), furD = ramp("#4d352f", 0.55), band = ramp("#efe1c8", 0.3);
  const noseC = ramp("#3b2a2e", 0.5), tongue = ramp("#ff7f9c", 0.45), earIn = ramp("#e89a92"), eyeW = hex("#ffffff");
  const EYE = hex("#1d121c");

  function still(S) {
    // 肩と首（白ふちの黒い帯）
    S.g(() => S.ell(-23, 0, 6, 11, 11, 13, fur, (x, y, z) => {
      const d = (x + 23) * 0.8 - (z - 6) * 0.55;
      if (d > -5 && d < -0.5) return furD;
      if (d >= -0.5 && d < 1.4) return band;
      return fur;
    }));
    S.g(() => S.chain([[-20, 0, 12], [-13, 0, 21]], 8.5, 8, fur));
    // 頭と細長い鼻すじ
    S.hl(() => S.g(() => {
      S.ell(-11, 0, 23, 9.6, 8.4, 8.6, fur);
      S.chain([[-6, 0, 22], [3, 0, 18.5], [10, 0, 15.5], [15, 0, 14.2]], 6.4, 2.9, (k) => k > 0.45 ? furL : fur);
    }));
    S.hl(() => S.ell(16.4, 0, 14.1, 3, 3, 2.9, noseC));
    for (const s of [-1, 1]) {
      S.hl(() => {
        S.ell(-15, s * 6, 31, 2.6, 2.3, 4.2, furD);
        S.ell(-14, s * 6.4, 31, 1.6, 1.5, 2.8, earIn);
      });
    }
    S.ink([[-8, 7.6, 25], [-1, 5.5, 21.5], [7, 4, 18]], furD[1], 4);
  }

  function move(t, S) {
    const blink = t === 40 || t === 41;
    if (blink) S.ink([[-8.5, 8.2, 25.5], [-5.5, 7.8, 25.5]], EYE, 4);
    else S.stamp([-7, 7.8, 25.8], [".KK.", "KWKK", "KKKK", ".KK."], { K: EYE, W: eyeW }, 5);
    // 舌：伸びる→先がくるん→巻き戻る
    let out = 0, curl = 0;
    if (t < 14) { const k = t / 14; out = 1 - Math.pow(1 - k, 2); curl = 0.15; }
    else if (t < 30) { const k = (t - 14) / 16; out = 1; curl = 0.15 + 0.85 * Math.sin(k * Math.PI * 0.5); }
    else if (t < 42) { const k = (t - 30) / 12; out = 1 - k * k; curl = 1 - 0.7 * k; }
    else { out = 0; curl = 0.3; }
    const len = 4 + 24 * out;
    const pts = [[16, 0, 12]];
    const straight = len * (1 - 0.42 * curl);
    for (let i = 1; i <= 8; i++) {
      const k = i / 8, d = straight * k;
      pts.push([16 + d * 0.92 - d * 0.12, d * 0.12, 12 - 5 * Math.sin(k * Math.PI * 0.62) + Math.sin(k * 7 - t * 0.5) * 0.5 * out]);
    }
    let [x, y, z] = pts[pts.length - 1];
    let heading = 0.25;
    const rest = len - straight;
    for (let i = 1; i <= 14; i++) {
      const step = rest * 1.35 / 14;
      heading += curl * (0.16 + i * 0.033);
      x += Math.cos(heading) * step * 0.95;
      z += Math.sin(heading) * step;
      pts.push([x, y, z]);
    }
    S.hl(() => S.chain(pts, 2.4, 1.35, tongue));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return anteater_long_tongue_iso;
}
]);
