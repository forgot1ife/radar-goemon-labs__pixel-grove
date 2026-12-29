window.pixelBatch("7571-iso",[
function(){
const beaver_flat_tail_iso = (() => {
  // 網目模様の平たいビーバーの尾　12fps・48コマ（アイソメトリック立体）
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
    let V = o.v, ex = 0, ey = 0;
    if (o.k === 1 || o.k === 3) {
      const q = o.q, r = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])) * 1.0196;
      V = [];
      for (let i = 0; i < 16; i++) { const x = q[0] + Math.cos(i * Math.PI / 8) * r, y = q[1] + Math.sin(i * Math.PI / 8) * r; V.push([x, y, q[2]], [x, y, q[3]]); }
    }
    if (o.k === 4) { const q = o.q; V = [[q[0], q[1], q[2]], [q[0] + q[3], q[1] + q[4], q[2] + q[5]]]; ex = q[6] * 1.4143; ey = q[6] * 1.2248; }
    if (V) {
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (const p of V) {
        const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
      }
      o.bb = [xa - ex, xb + ex, ya - ey, yb + ey];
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
    const v = [];
    for (const p of pts) for (const u of [u0, u1]) v.push(ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]]);
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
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
    pl(planes, c, r, mat, pat, v) { add(0, { pl: planes.flat(), c, r, mat, pat, v }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) v.push([cx + i, cy + j, cz + k]);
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
    scr
  };


  let backs = [], tops = [];
  const TAU = Math.PI * 2;
  // u=画面の横位置、v=手前方向、z=高さ
  function P(u, v, z) { return [(v + u) / 2, (v - u) / 2, z]; }
  function ccw(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    return a < 0 ? pts.slice().reverse() : pts;
  }
  S.xy = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.xz = (y0, y1, pts, mat, pat) => S.ypr(y0, y1, ccw(pts), mat, pat);
  S.yz = (x0, x1, pts, mat, pat) => S.xpr(x0, x1, ccw(pts), mat, pat);
  // 正面向きの薄板（pts は [u,z]）
  S.face = (v0, v1, pts, mat, pat) => {
    const q = ccw(pts), pl = [];
    let cu = 0, cz = 0, r = 0;
    for (let i = 0; i < q.length; i++) {
      const p = q[i], n = q[(i + 1) % q.length];
      let eu = n[0] - p[0], ez = n[1] - p[1];
      const l = Math.hypot(eu, ez) || 1; eu /= l; ez /= l;
      pl.push([ez, -ez, -eu, ez * p[0] - eu * p[1]]);
      cu += p[0] / q.length; cz += p[1] / q.length;
    }
    pl.push([1, 1, 0, v1], [-1, -1, 0, -v0]);
    for (const p of q) r = Math.max(r, Math.hypot((p[0] - cu) * 0.71, (v1 - v0) * 0.36, p[1] - cz));
    const verts = [];
    for (const p of q) verts.push(P(p[0], v0, p[1]), P(p[0], v1, p[1]));
    add(0, { pl: pl.flat(), c: P(cu, (v0 + v1) / 2, cz), r: r + 0.5, v: verts, mat, pat });
  };
  function circle(cx, cy, rx, ry, n) {
    const o = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return o;
  }
  function Raxis(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 画面座標での楕円弧（最前面）
  S.arc = (cx, cy, rx, ry, a0, a1, c) => {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) * 1.5) + 1;
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; tops.push([Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), c]); }
  };
  S.px = (x, y, c) => tops.push([Math.round(x), Math.round(y), c]);
  S.back = fn => backs.push(fn);
  S.shadow = (p, rx, ry, c) => {
    const s = scr(p[0], p[1], p[2]);
    S.back((x, y) => { const a = (x - s[0]) / rx, b = (y - s[1]) / ry; return a * a + b * b <= 1 ? c : 0; });
  };
  function custom(a) { return a.map(hx); }
  S.chain = (pts, r0, r1, mat, pat) => {
    let tot = 0, done = 0;
    for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    S.grp(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const n = r0 === r1 ? 1 : Math.max(1, Math.ceil(l / 4));
        for (let j = 0; j < n; j++) {
          const k0 = j / n, k1 = (j + 1) / n, r = r0 + (r1 - r0) * (done + l * (k0 + k1) / 2) / (tot || 1);
          const p0 = [a[0] + (b[0] - a[0]) * k0, a[1] + (b[1] - a[1]) * k0, a[2] + (b[2] - a[2]) * k0];
          const d = [(b[0] - a[0]) / n, (b[1] - a[1]) / n, (b[2] - a[2]) / n];
          add(4, { q: [p0[0], p0[1], p0[2], d[0], d[1], d[2], r], c: [p0[0] + d[0] / 2, p0[1] + d[1] / 2, p0[2] + d[2] / 2], r: l / n / 2 + r, mat, pat });
        }
        done += l;
      }
    });
  };
  // 三角形の面に厚みを与える立体
  S.tri = (v, th, mat, pat) => {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    let n = unit(cross(sub(v[1], v[0]), sub(v[2], v[0])));
    if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const pl = [[n[0], n[1], n[2], dot(n, v[0])], [-n[0], -n[1], -n[2], -dot(n, v[0]) + th]];
    for (let i = 0; i < 3; i++) {
      const a = v[i], b = v[(i + 1) % 3], c = v[(i + 2) % 3];
      let m = unit(cross(sub(b, a), n));
      if (dot(m, sub(c, a)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push([m[0], m[1], m[2], dot(m, a)]);
    }
    const c = [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3, (v[0][2] + v[1][2] + v[2][2]) / 3];
    const r = Math.max(...v.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th;
    const verts = [];
    for (const p of v) verts.push(p, [p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th]);
    S.pl(pl, c, r, mat, pat, verts);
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
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ax = q[0], ay = q[1], az = q[2], bx = q[3], by = q[4], bz = q[5], r = q[6];
      const L = bx * bx + by * by + bz * bz || 1e-9, wx = ox - ax, wy = oy - ay, wz = oz - az;
      const dd = (dx * bx + dy * by + dz * bz) / L, ww = (wx * bx + wy * by + wz * bz) / L;
      const px_ = dx - bx * dd, py_ = dy - by * dd, pz_ = dz - bz * dd, qx = wx - bx * ww, qy = wy - by * ww, qz = wz - bz * ww;
      const d2 = dx * dx + dy * dy + dz * dz;
      let best = -1e9;
      const A = px_ * px_ + py_ * py_ + pz_ * pz_;
      if (A > 1e-9) {
        const B = px_ * qx + py_ * qy + pz_ * qz, D = B * B - A * (qx * qx + qy * qy + qz * qz - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / A, h = ww + v * dd; if (h > 0 && h < 1) best = v; }
      }
      for (let e = 0; e < 2; e++) {
        const x = wx - bx * e, y = wy - by * e, z = wz - bz * e, B = x * dx + y * dy + z * dz, D = B * B - d2 * (x * x + y * y + z * z - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / d2; if (v > best) best = v; }
      }
      if (best === -1e9) return false;
      s = best;
      const x = wx + s * dx, y = wy + s * dy, z = wz + s * dz;
      let h = (x * bx + y * by + z * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h;
      hnx = (x - bx * h) / r; hny = (y - by * h) / r; hnz = (z - bz * h) / r;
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
    backs = []; tops = []; prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const b = p.bb;
      const xa = Math.max(2, Math.floor(b ? OX + K * b[0] - 1 : bx - rx)), xb = Math.min(size - 3, Math.ceil(b ? OX + K * b[1] : bx + rx));
      const ya = Math.max(2, Math.floor(b ? OY + K * b[2] - 1 : by - ry)), yb = Math.min(size - 3, Math.ceil(b ? OY + K * b[3] : by + ry));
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
    // 立体の後ろに敷く面（ガラスの地色・床の影など）
    for (const fn of backs) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        const c = fn(x, y);
        if (c) { col[i] = c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8; }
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
    for (const q of tops) put(q[0], q[1], q[2]);
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 45; OX = 39; K = 0.72;
const skin = custom(["#2a1612", "#4a2a20", "#744830", "#a06e48", "#cc9c6c"]);
const net = custom(["#120808", "#1e0e0c", "#2e1812", "#432418", "#5a3624"]);
const fur = custom(["#4a2414", "#743c1c", "#a45c28", "#c87e3a", "#eaaa60"]);
const fur2 = custom(["#3a1c12", "#5c3018", "#864a22", "#a86630", "#cc8c4c"]);
const water = custom(["#1c4a8c", "#2c70bc", "#48a0e0", "#84ccf4", "#d0f0ff"]);
const foam = ramp("#e4f8ff", 0.25);
function build(t, S) {
  const q = t % 24;
  const lift = q < 16 ? Math.sin(q / 16 * Math.PI / 2) : q < 20 ? 1 - (q - 16) / 4 : 0;
  const ang = lift * 0.5;
  S.line_(() => S.box(2, 0, -5, 30, 17, 2.4, water, (x, y, z, i, nz) => {
    if (nz < 0.5) return water;
    const d = Math.sqrt((x - 12) * (x - 12) / 2.2 + y * y);
    const ring = (d - t * 0.9 + 480) % 8;
    return ring < 1 && d > 7 ? foam : water;
  }));
  // 尻の毛並み
  const tuft = (x, y, z) => ((Math.floor(z * 1.1 + Math.floor(y * 0.7) * 2.3) + Math.floor(x * 0.5) + 90) % 4 === 0) ? fur2 : fur;
  S.line_(() => S.ell(-15, 0, 8, 8, 10, 9.5, fur, tuft));
  S.line_(() => S.ell(-15, 9, 1, 5, 3.6, 3, fur2));
  S.line_(() => S.ell(-9, 0, 7, 5, 6, 4.5, fur2, tuft));
  // 尾（付け根を軸に上下）
  S.rot(Ry(-ang), [-8, 0, 6]);
  const shape = [[-1, -6], [5, -11], [14, -13.5], [23, -12], [28.5, -7], [30, 0], [28.5, 7], [23, 12], [14, 13.5], [5, 11], [-1, 6]];
  S.line_(() => S.xy(4, 8, [[-10, -4.5], [0, -6], [0, 6], [-10, 4.5]], fur2, tuft));
  S.line_(() => S.xy(3.6, 8.4, shape, skin, (x, y, z, i, nz) => {
    const a = ((x + y + 60) % 6.4), b = ((x - y + 60) % 6.4);
    if (nz > 0.5 && (a < 1.25 || b < 1.25)) return net;
    return skin;
  }));
  S.end();
  // 水しぶき
  if (q >= 19 || q < 4) {
    const k = (q + 24 - 19) % 24;
    for (const [x, y, vx, vy] of [[24, 12, 0.5, 1], [30, 2, 1, 0.2], [14, 14, 0, 1], [27, -10, 0.8, -0.8], [5, 13, -0.6, 0.9], [31, 8, 1, 0.7]]) {
      const p = [x + vx * k * 1.4, y + vy * k * 0.7, -1 + k * 3.4 - k * k * 0.36];
      S.line_(() => S.ball(p, 1.9 - k * 0.12, foam));
    }
  }
  S.tw(t, 8, [8, -4, 15]);
  S.tw(t, 30, [-20, 6, 17]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return beaver_flat_tail_iso;
},
function(){
const medical_specimen_jar_iso = (() => {
  // 検体を収める青い蓋の採取カップ　12fps・48コマ（アイソメトリック立体）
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
    let V = o.v, ex = 0, ey = 0;
    if (o.k === 1 || o.k === 3) {
      const q = o.q, r = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])) * 1.0196;
      V = [];
      for (let i = 0; i < 16; i++) { const x = q[0] + Math.cos(i * Math.PI / 8) * r, y = q[1] + Math.sin(i * Math.PI / 8) * r; V.push([x, y, q[2]], [x, y, q[3]]); }
    }
    if (o.k === 4) { const q = o.q; V = [[q[0], q[1], q[2]], [q[0] + q[3], q[1] + q[4], q[2] + q[5]]]; ex = q[6] * 1.4143; ey = q[6] * 1.2248; }
    if (V) {
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (const p of V) {
        const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
      }
      o.bb = [xa - ex, xb + ex, ya - ey, yb + ey];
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
    const v = [];
    for (const p of pts) for (const u of [u0, u1]) v.push(ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]]);
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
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
    pl(planes, c, r, mat, pat, v) { add(0, { pl: planes.flat(), c, r, mat, pat, v }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) v.push([cx + i, cy + j, cz + k]);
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
    scr
  };


  let backs = [], tops = [];
  const TAU = Math.PI * 2;
  // u=画面の横位置、v=手前方向、z=高さ
  function P(u, v, z) { return [(v + u) / 2, (v - u) / 2, z]; }
  function ccw(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    return a < 0 ? pts.slice().reverse() : pts;
  }
  S.xy = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.xz = (y0, y1, pts, mat, pat) => S.ypr(y0, y1, ccw(pts), mat, pat);
  S.yz = (x0, x1, pts, mat, pat) => S.xpr(x0, x1, ccw(pts), mat, pat);
  // 正面向きの薄板（pts は [u,z]）
  S.face = (v0, v1, pts, mat, pat) => {
    const q = ccw(pts), pl = [];
    let cu = 0, cz = 0, r = 0;
    for (let i = 0; i < q.length; i++) {
      const p = q[i], n = q[(i + 1) % q.length];
      let eu = n[0] - p[0], ez = n[1] - p[1];
      const l = Math.hypot(eu, ez) || 1; eu /= l; ez /= l;
      pl.push([ez, -ez, -eu, ez * p[0] - eu * p[1]]);
      cu += p[0] / q.length; cz += p[1] / q.length;
    }
    pl.push([1, 1, 0, v1], [-1, -1, 0, -v0]);
    for (const p of q) r = Math.max(r, Math.hypot((p[0] - cu) * 0.71, (v1 - v0) * 0.36, p[1] - cz));
    const verts = [];
    for (const p of q) verts.push(P(p[0], v0, p[1]), P(p[0], v1, p[1]));
    add(0, { pl: pl.flat(), c: P(cu, (v0 + v1) / 2, cz), r: r + 0.5, v: verts, mat, pat });
  };
  function circle(cx, cy, rx, ry, n) {
    const o = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return o;
  }
  function Raxis(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 画面座標での楕円弧（最前面）
  S.arc = (cx, cy, rx, ry, a0, a1, c) => {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) * 1.5) + 1;
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; tops.push([Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), c]); }
  };
  S.px = (x, y, c) => tops.push([Math.round(x), Math.round(y), c]);
  S.back = fn => backs.push(fn);
  S.shadow = (p, rx, ry, c) => {
    const s = scr(p[0], p[1], p[2]);
    S.back((x, y) => { const a = (x - s[0]) / rx, b = (y - s[1]) / ry; return a * a + b * b <= 1 ? c : 0; });
  };
  function custom(a) { return a.map(hx); }
  S.chain = (pts, r0, r1, mat, pat) => {
    let tot = 0, done = 0;
    for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    S.grp(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const n = r0 === r1 ? 1 : Math.max(1, Math.ceil(l / 4));
        for (let j = 0; j < n; j++) {
          const k0 = j / n, k1 = (j + 1) / n, r = r0 + (r1 - r0) * (done + l * (k0 + k1) / 2) / (tot || 1);
          const p0 = [a[0] + (b[0] - a[0]) * k0, a[1] + (b[1] - a[1]) * k0, a[2] + (b[2] - a[2]) * k0];
          const d = [(b[0] - a[0]) / n, (b[1] - a[1]) / n, (b[2] - a[2]) / n];
          add(4, { q: [p0[0], p0[1], p0[2], d[0], d[1], d[2], r], c: [p0[0] + d[0] / 2, p0[1] + d[1] / 2, p0[2] + d[2] / 2], r: l / n / 2 + r, mat, pat });
        }
        done += l;
      }
    });
  };
  // 三角形の面に厚みを与える立体
  S.tri = (v, th, mat, pat) => {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    let n = unit(cross(sub(v[1], v[0]), sub(v[2], v[0])));
    if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const pl = [[n[0], n[1], n[2], dot(n, v[0])], [-n[0], -n[1], -n[2], -dot(n, v[0]) + th]];
    for (let i = 0; i < 3; i++) {
      const a = v[i], b = v[(i + 1) % 3], c = v[(i + 2) % 3];
      let m = unit(cross(sub(b, a), n));
      if (dot(m, sub(c, a)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push([m[0], m[1], m[2], dot(m, a)]);
    }
    const c = [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3, (v[0][2] + v[1][2] + v[2][2]) / 3];
    const r = Math.max(...v.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th;
    const verts = [];
    for (const p of v) verts.push(p, [p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th]);
    S.pl(pl, c, r, mat, pat, verts);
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
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ax = q[0], ay = q[1], az = q[2], bx = q[3], by = q[4], bz = q[5], r = q[6];
      const L = bx * bx + by * by + bz * bz || 1e-9, wx = ox - ax, wy = oy - ay, wz = oz - az;
      const dd = (dx * bx + dy * by + dz * bz) / L, ww = (wx * bx + wy * by + wz * bz) / L;
      const px_ = dx - bx * dd, py_ = dy - by * dd, pz_ = dz - bz * dd, qx = wx - bx * ww, qy = wy - by * ww, qz = wz - bz * ww;
      const d2 = dx * dx + dy * dy + dz * dz;
      let best = -1e9;
      const A = px_ * px_ + py_ * py_ + pz_ * pz_;
      if (A > 1e-9) {
        const B = px_ * qx + py_ * qy + pz_ * qz, D = B * B - A * (qx * qx + qy * qy + qz * qz - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / A, h = ww + v * dd; if (h > 0 && h < 1) best = v; }
      }
      for (let e = 0; e < 2; e++) {
        const x = wx - bx * e, y = wy - by * e, z = wz - bz * e, B = x * dx + y * dy + z * dz, D = B * B - d2 * (x * x + y * y + z * z - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / d2; if (v > best) best = v; }
      }
      if (best === -1e9) return false;
      s = best;
      const x = wx + s * dx, y = wy + s * dy, z = wz + s * dz;
      let h = (x * bx + y * by + z * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h;
      hnx = (x - bx * h) / r; hny = (y - by * h) / r; hnz = (z - bz * h) / r;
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
    backs = []; tops = []; prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const b = p.bb;
      const xa = Math.max(2, Math.floor(b ? OX + K * b[0] - 1 : bx - rx)), xb = Math.min(size - 3, Math.ceil(b ? OX + K * b[1] : bx + rx));
      const ya = Math.max(2, Math.floor(b ? OY + K * b[2] - 1 : by - ry)), yb = Math.min(size - 3, Math.ceil(b ? OY + K * b[3] : by + ry));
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
    // 立体の後ろに敷く面（ガラスの地色・床の影など）
    for (const fn of backs) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        const c = fn(x, y);
        if (c) { col[i] = c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8; }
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
    for (const q of tops) put(q[0], q[1], q[2]);
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 59; K = 0.8;
const cup = custom(["#6c80ac", "#a4bcdc", "#d4e6f6", "#f0f8ff", "#ffffff"]);
const blue = custom(["#101c60", "#1c3498", "#2c60d0", "#4c94f4", "#a8d8ff"]);
const blue2 = custom(["#0c1448", "#142678", "#2048ac", "#3874dc", "#80b4f4"]);
const mark = ramp("#2c4c9c"), label = custom(["#8a90ac", "#c4c8dc", "#f4f4fa", "#ffffff", "#ffffff"]);
const red = ramp("#2ea878"), clean = custom(["#d4e6f6", "#f0f8ff", "#ffffff", "#ffffff", "#ffffff"]);
function build(t, S) {
  const loose = Math.max(0, Math.sin(t * TAU / 48));
  const R = 18.5;
  S.shadow([1, 1, 0], 27, 12, hx("#8d86a8"));
  S.line_(() => S.cyl(0, 0, 0, 3, R - 2, R - 1, cup));
  S.line_(() => S.cyl(0, 0, 3, 38, R - 1.6, R, cup, (x, y, z) => {
    const a = Math.atan2(y, x);
    const sweep = ((a + 0.9 - t * TAU / 48) % TAU + TAU) % TAU;
    if (sweep < 0.16 || (sweep > 0.3 && sweep < 0.37)) return clean;
    // ラベル
    if (a > 0.05 && a < 1.15 && z > 10 && z < 30) {
      if (z > 25.5 && z < 28) return blue;
      const sx = (a - 0.38) * R, sz = z - 15.5;
      if (sx * sx + sz * sz < 9) return sx * sx + sz * sz < 2.5 ? clean : red;
      if (((Math.abs(z - 22) < 0.6) || (Math.abs(z - 19) < 0.6) || (a > 0.6 && Math.abs(z - 14) < 0.6)) && a > 0.18 && a < 1) return mark;
      return label;
    }
    // 目盛り
    if (a > 1.35 && a < 2.35 && z > 6 && z < 34) {
      const k = (z - 6) % 4.6;
      if (k < 1 && (a < 1.8 || Math.floor((z - 6) / 4.6) % 2 === 0)) return mark;
      if (a > 1.37 && a < 1.45) return mark;
    }
    return cup;
  }));
  S.line_(() => S.cyl(0, 0, 37, 39.6, R + 0.6, R + 0.6, cup));
  const z = 40 + loose * 5, spin = loose * 1.6;
  const ribs = (x, y, zz, i, nz) => nz > 0.5 ? blue : (Math.floor((Math.atan2(y, x) - spin + 8 * TAU) / (TAU / 36)) % 2 ? blue2 : blue);
  S.line_(() => S.cyl(0, 0, z, z + 2.4, R + 2.4, R + 2.4, blue));
  S.line_(() => S.cyl(0, 0, z + 2.4, z + 10, R + 1.4, R + 1.2, blue, ribs));
  S.line_(() => S.cyl(0, 0, z + 10, z + 11.2, R - 3, R - 4, blue));
  S.line([Math.cos(spin + 0.8) * 4, Math.sin(spin + 0.8) * 4, z + 11.6], [Math.cos(spin + 0.8) * 11, Math.sin(spin + 0.8) * 11, z + 11.6], hx("#a8d8ff"), 3);
  S.tw(t, 10, [-6, R + 2, 30]);
  S.tw(t, 34, [-11, 4, z + 11]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return medical_specimen_jar_iso;
},
function(){
const tin_carousel_top_iso = (() => {
  // 軸を押すと中が回るブリキのメリー独楽　12fps・48コマ（アイソメトリック立体）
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
    let V = o.v, ex = 0, ey = 0;
    if (o.k === 1 || o.k === 3) {
      const q = o.q, r = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])) * 1.0196;
      V = [];
      for (let i = 0; i < 16; i++) { const x = q[0] + Math.cos(i * Math.PI / 8) * r, y = q[1] + Math.sin(i * Math.PI / 8) * r; V.push([x, y, q[2]], [x, y, q[3]]); }
    }
    if (o.k === 4) { const q = o.q; V = [[q[0], q[1], q[2]], [q[0] + q[3], q[1] + q[4], q[2] + q[5]]]; ex = q[6] * 1.4143; ey = q[6] * 1.2248; }
    if (V) {
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (const p of V) {
        const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
      }
      o.bb = [xa - ex, xb + ex, ya - ey, yb + ey];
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
    const v = [];
    for (const p of pts) for (const u of [u0, u1]) v.push(ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]]);
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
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
    pl(planes, c, r, mat, pat, v) { add(0, { pl: planes.flat(), c, r, mat, pat, v }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) v.push([cx + i, cy + j, cz + k]);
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
    scr
  };


  let backs = [], tops = [];
  const TAU = Math.PI * 2;
  // u=画面の横位置、v=手前方向、z=高さ
  function P(u, v, z) { return [(v + u) / 2, (v - u) / 2, z]; }
  function ccw(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    return a < 0 ? pts.slice().reverse() : pts;
  }
  S.xy = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.xz = (y0, y1, pts, mat, pat) => S.ypr(y0, y1, ccw(pts), mat, pat);
  S.yz = (x0, x1, pts, mat, pat) => S.xpr(x0, x1, ccw(pts), mat, pat);
  // 正面向きの薄板（pts は [u,z]）
  S.face = (v0, v1, pts, mat, pat) => {
    const q = ccw(pts), pl = [];
    let cu = 0, cz = 0, r = 0;
    for (let i = 0; i < q.length; i++) {
      const p = q[i], n = q[(i + 1) % q.length];
      let eu = n[0] - p[0], ez = n[1] - p[1];
      const l = Math.hypot(eu, ez) || 1; eu /= l; ez /= l;
      pl.push([ez, -ez, -eu, ez * p[0] - eu * p[1]]);
      cu += p[0] / q.length; cz += p[1] / q.length;
    }
    pl.push([1, 1, 0, v1], [-1, -1, 0, -v0]);
    for (const p of q) r = Math.max(r, Math.hypot((p[0] - cu) * 0.71, (v1 - v0) * 0.36, p[1] - cz));
    const verts = [];
    for (const p of q) verts.push(P(p[0], v0, p[1]), P(p[0], v1, p[1]));
    add(0, { pl: pl.flat(), c: P(cu, (v0 + v1) / 2, cz), r: r + 0.5, v: verts, mat, pat });
  };
  function circle(cx, cy, rx, ry, n) {
    const o = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return o;
  }
  function Raxis(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 画面座標での楕円弧（最前面）
  S.arc = (cx, cy, rx, ry, a0, a1, c) => {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) * 1.5) + 1;
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; tops.push([Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), c]); }
  };
  S.px = (x, y, c) => tops.push([Math.round(x), Math.round(y), c]);
  S.back = fn => backs.push(fn);
  S.shadow = (p, rx, ry, c) => {
    const s = scr(p[0], p[1], p[2]);
    S.back((x, y) => { const a = (x - s[0]) / rx, b = (y - s[1]) / ry; return a * a + b * b <= 1 ? c : 0; });
  };
  function custom(a) { return a.map(hx); }
  S.chain = (pts, r0, r1, mat, pat) => {
    let tot = 0, done = 0;
    for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    S.grp(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const n = r0 === r1 ? 1 : Math.max(1, Math.ceil(l / 4));
        for (let j = 0; j < n; j++) {
          const k0 = j / n, k1 = (j + 1) / n, r = r0 + (r1 - r0) * (done + l * (k0 + k1) / 2) / (tot || 1);
          const p0 = [a[0] + (b[0] - a[0]) * k0, a[1] + (b[1] - a[1]) * k0, a[2] + (b[2] - a[2]) * k0];
          const d = [(b[0] - a[0]) / n, (b[1] - a[1]) / n, (b[2] - a[2]) / n];
          add(4, { q: [p0[0], p0[1], p0[2], d[0], d[1], d[2], r], c: [p0[0] + d[0] / 2, p0[1] + d[1] / 2, p0[2] + d[2] / 2], r: l / n / 2 + r, mat, pat });
        }
        done += l;
      }
    });
  };
  // 三角形の面に厚みを与える立体
  S.tri = (v, th, mat, pat) => {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    let n = unit(cross(sub(v[1], v[0]), sub(v[2], v[0])));
    if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const pl = [[n[0], n[1], n[2], dot(n, v[0])], [-n[0], -n[1], -n[2], -dot(n, v[0]) + th]];
    for (let i = 0; i < 3; i++) {
      const a = v[i], b = v[(i + 1) % 3], c = v[(i + 2) % 3];
      let m = unit(cross(sub(b, a), n));
      if (dot(m, sub(c, a)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push([m[0], m[1], m[2], dot(m, a)]);
    }
    const c = [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3, (v[0][2] + v[1][2] + v[2][2]) / 3];
    const r = Math.max(...v.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th;
    const verts = [];
    for (const p of v) verts.push(p, [p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th]);
    S.pl(pl, c, r, mat, pat, verts);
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
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ax = q[0], ay = q[1], az = q[2], bx = q[3], by = q[4], bz = q[5], r = q[6];
      const L = bx * bx + by * by + bz * bz || 1e-9, wx = ox - ax, wy = oy - ay, wz = oz - az;
      const dd = (dx * bx + dy * by + dz * bz) / L, ww = (wx * bx + wy * by + wz * bz) / L;
      const px_ = dx - bx * dd, py_ = dy - by * dd, pz_ = dz - bz * dd, qx = wx - bx * ww, qy = wy - by * ww, qz = wz - bz * ww;
      const d2 = dx * dx + dy * dy + dz * dz;
      let best = -1e9;
      const A = px_ * px_ + py_ * py_ + pz_ * pz_;
      if (A > 1e-9) {
        const B = px_ * qx + py_ * qy + pz_ * qz, D = B * B - A * (qx * qx + qy * qy + qz * qz - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / A, h = ww + v * dd; if (h > 0 && h < 1) best = v; }
      }
      for (let e = 0; e < 2; e++) {
        const x = wx - bx * e, y = wy - by * e, z = wz - bz * e, B = x * dx + y * dy + z * dz, D = B * B - d2 * (x * x + y * y + z * z - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / d2; if (v > best) best = v; }
      }
      if (best === -1e9) return false;
      s = best;
      const x = wx + s * dx, y = wy + s * dy, z = wz + s * dz;
      let h = (x * bx + y * by + z * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h;
      hnx = (x - bx * h) / r; hny = (y - by * h) / r; hnz = (z - bz * h) / r;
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
    backs = []; tops = []; prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const b = p.bb;
      const xa = Math.max(2, Math.floor(b ? OX + K * b[0] - 1 : bx - rx)), xb = Math.min(size - 3, Math.ceil(b ? OX + K * b[1] : bx + rx));
      const ya = Math.max(2, Math.floor(b ? OY + K * b[2] - 1 : by - ry)), yb = Math.min(size - 3, Math.ceil(b ? OY + K * b[3] : by + ry));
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
    // 立体の後ろに敷く面（ガラスの地色・床の影など）
    for (const fn of backs) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        const c = fn(x, y);
        if (c) { col[i] = c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8; }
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
    for (const q of tops) put(q[0], q[1], q[2]);
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 65; K = 0.93;
const red = custom(["#5a0c24", "#981a2c", "#d8322c", "#f86048", "#ffb090"]);
const white = custom(["#8a80a8", "#c4bcd4", "#eee8f0", "#fffdf8", "#ffffff"]);
const gold = custom(["#6a3a10", "#a26a1c", "#d0982c", "#f2c450", "#ffec9c"]);
const blue = ramp("#2f6fd8"), mane = ramp("#7a3c20"), dark = ramp("#2c1c30");
function build(t, S) {
  const a0 = t * TAU / 48;
  const push = 0.5 - 0.5 * Math.cos(t * TAU / 24);
  const R = 23;
  S.shadow([0, 0, 0], 23, 8, hx("#8d86a8"));
  S.line_(() => S.cyl(0, 0, 0, 10, 1.5, R - 4, gold));
  S.line_(() => S.cyl(0, 0, 10, 17, R, R, white, (x, y, z, i, nz) => {
    const a = Math.atan2(y, x) - a0 + 4 * TAU;
    const k = Math.floor(a / (TAU / 16));
    if (nz > 0.5) return (x * x + y * y > (R - 3) * (R - 3)) ? gold : (k % 2 ? blue : white);
    if (z < 11.4 || z > 15.6) return gold;
    return k % 2 ? red : (k % 4 === 0 ? blue : white);
  }));
  // ドームの地色
  const c = scr(0, 0, 17), cx = c[0], cy = c[1], DR = 30;
  S.back((x, y) => {
    const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy * 1.05);
    if (dy > 2 || d > DR) return 0;
    if (d > DR - 1.5) return dx + dy < -12 ? hx("#a8d4f4") : hx("#6c98d0");
    return dx + dy * 0.7 < -18 ? hx("#e8f8ff") : dy < -8 ? hx("#cdeafc") : hx("#b8dcf4");
  });
  // 中の回る木馬
  S.line_(() => S.cyl(0, 0, 17, 39, 1.6, 1.6, gold));
  S.line_(() => S.cyl(0, 0, 39, 42, 7, 2, red));
  for (let k = 0; k < 3; k++) {
    const a = a0 + k * TAU / 3, r = 13.5;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    const bob = Math.sin(a0 * 3 + k * 2.1) * 2;
    const z = 25 + bob;
    const fx = -Math.sin(a), fy = Math.cos(a);
    const q = (f, s, h) => [x + fx * f - fy * s, y + fy * f + fx * s, z + h];
    const body = k === 1 ? red : white, hair = k === 1 ? gold : (k === 2 ? mane : red);
    S.line([x, y, 17], [x, y, 37], hx("#d0982c"), 1);
    S.line_(() => {
      S.grp(() => {
        S.chain([q(-3.2, 0, 0), q(3, 0, 0)], 2.9, 2.9, body);
        S.chain([q(3, 0, 0.5), q(5.4, 0, 5)], 2, 1.7, body);
        S.chain([q(5.4, 0, 5.6), q(8.4, 0, 4)], 1.9, 1.3, body);
        for (const s of [-1.6, 1.6]) {
          S.chain([q(2.8, s, -1), q(5.6, s, -3), q(4.6, s, -5.6)], 0.9, 0.9, body);
          S.chain([q(-2.8, s, -1), q(-5.4, s, -3.2), q(-5, s, -5.8)], 0.9, 0.9, body);
        }
      });
      S.chain([q(2.2, 0, 2.8), q(4.8, 0, 7.6)], 1.1, 0.9, hair);
      S.chain([q(-5.6, 0, 1.2), q(-7.6, 0, -2.6)], 1.3, 0.8, hair);
      S.box(x, y, z + 3, 1.8, 1.8, 0.8, blue);
    });
    S.stamp(q(7, 0, 6), ["K"], { K: hx("#251728") }, 4);
  }
  // 押し軸
  const top = 17 + DR;
  S.line_(() => S.cyl(0, 0, 43, top + 8 - push * 5, 2, 2, gold));
  S.line_(() => S.cyl(0, 0, top + 7 - push * 5, top + 11 - push * 5, 4.6, 4.6, red));
  S.line_(() => S.ball([0, 0, top + 11 - push * 5], 3.6, red));
  // ガラスの反射と輪郭
  S.arc(cx, cy, DR + 1, DR * 0.98 + 1, Math.PI, TAU, hx("#251728"));
  S.arc(cx, cy, DR - 4, DR - 4, Math.PI * 1.1, Math.PI * 1.4, hx("#ffffff"));
  S.arc(cx, cy, DR - 6, DR - 6, Math.PI * 1.15, Math.PI * 1.3, hx("#ffffff"));
  S.arc(cx, cy, DR - 4, DR - 4, Math.PI * 1.72, Math.PI * 1.86, hx("#ffffff"));
  S.tw(t, 12, P(-16, 8, 36));
  S.tw(t, 36, P(14, 20, 13));
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return tin_carousel_top_iso;
},
function(){
const golf_sand_bunker_flag_iso = (() => {
  // 砂バンカー越しの赤い旗とグリーン穴　12fps・48コマ（アイソメトリック立体）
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
    let V = o.v, ex = 0, ey = 0;
    if (o.k === 1 || o.k === 3) {
      const q = o.q, r = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])) * 1.0196;
      V = [];
      for (let i = 0; i < 16; i++) { const x = q[0] + Math.cos(i * Math.PI / 8) * r, y = q[1] + Math.sin(i * Math.PI / 8) * r; V.push([x, y, q[2]], [x, y, q[3]]); }
    }
    if (o.k === 4) { const q = o.q; V = [[q[0], q[1], q[2]], [q[0] + q[3], q[1] + q[4], q[2] + q[5]]]; ex = q[6] * 1.4143; ey = q[6] * 1.2248; }
    if (V) {
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (const p of V) {
        const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
      }
      o.bb = [xa - ex, xb + ex, ya - ey, yb + ey];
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
    const v = [];
    for (const p of pts) for (const u of [u0, u1]) v.push(ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]]);
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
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
    pl(planes, c, r, mat, pat, v) { add(0, { pl: planes.flat(), c, r, mat, pat, v }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) v.push([cx + i, cy + j, cz + k]);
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
    scr
  };


  let backs = [], tops = [];
  const TAU = Math.PI * 2;
  // u=画面の横位置、v=手前方向、z=高さ
  function P(u, v, z) { return [(v + u) / 2, (v - u) / 2, z]; }
  function ccw(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    return a < 0 ? pts.slice().reverse() : pts;
  }
  S.xy = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.xz = (y0, y1, pts, mat, pat) => S.ypr(y0, y1, ccw(pts), mat, pat);
  S.yz = (x0, x1, pts, mat, pat) => S.xpr(x0, x1, ccw(pts), mat, pat);
  // 正面向きの薄板（pts は [u,z]）
  S.face = (v0, v1, pts, mat, pat) => {
    const q = ccw(pts), pl = [];
    let cu = 0, cz = 0, r = 0;
    for (let i = 0; i < q.length; i++) {
      const p = q[i], n = q[(i + 1) % q.length];
      let eu = n[0] - p[0], ez = n[1] - p[1];
      const l = Math.hypot(eu, ez) || 1; eu /= l; ez /= l;
      pl.push([ez, -ez, -eu, ez * p[0] - eu * p[1]]);
      cu += p[0] / q.length; cz += p[1] / q.length;
    }
    pl.push([1, 1, 0, v1], [-1, -1, 0, -v0]);
    for (const p of q) r = Math.max(r, Math.hypot((p[0] - cu) * 0.71, (v1 - v0) * 0.36, p[1] - cz));
    const verts = [];
    for (const p of q) verts.push(P(p[0], v0, p[1]), P(p[0], v1, p[1]));
    add(0, { pl: pl.flat(), c: P(cu, (v0 + v1) / 2, cz), r: r + 0.5, v: verts, mat, pat });
  };
  function circle(cx, cy, rx, ry, n) {
    const o = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return o;
  }
  function Raxis(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 画面座標での楕円弧（最前面）
  S.arc = (cx, cy, rx, ry, a0, a1, c) => {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) * 1.5) + 1;
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; tops.push([Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), c]); }
  };
  S.px = (x, y, c) => tops.push([Math.round(x), Math.round(y), c]);
  S.back = fn => backs.push(fn);
  S.shadow = (p, rx, ry, c) => {
    const s = scr(p[0], p[1], p[2]);
    S.back((x, y) => { const a = (x - s[0]) / rx, b = (y - s[1]) / ry; return a * a + b * b <= 1 ? c : 0; });
  };
  function custom(a) { return a.map(hx); }
  S.chain = (pts, r0, r1, mat, pat) => {
    let tot = 0, done = 0;
    for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    S.grp(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const n = r0 === r1 ? 1 : Math.max(1, Math.ceil(l / 4));
        for (let j = 0; j < n; j++) {
          const k0 = j / n, k1 = (j + 1) / n, r = r0 + (r1 - r0) * (done + l * (k0 + k1) / 2) / (tot || 1);
          const p0 = [a[0] + (b[0] - a[0]) * k0, a[1] + (b[1] - a[1]) * k0, a[2] + (b[2] - a[2]) * k0];
          const d = [(b[0] - a[0]) / n, (b[1] - a[1]) / n, (b[2] - a[2]) / n];
          add(4, { q: [p0[0], p0[1], p0[2], d[0], d[1], d[2], r], c: [p0[0] + d[0] / 2, p0[1] + d[1] / 2, p0[2] + d[2] / 2], r: l / n / 2 + r, mat, pat });
        }
        done += l;
      }
    });
  };
  // 三角形の面に厚みを与える立体
  S.tri = (v, th, mat, pat) => {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    let n = unit(cross(sub(v[1], v[0]), sub(v[2], v[0])));
    if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const pl = [[n[0], n[1], n[2], dot(n, v[0])], [-n[0], -n[1], -n[2], -dot(n, v[0]) + th]];
    for (let i = 0; i < 3; i++) {
      const a = v[i], b = v[(i + 1) % 3], c = v[(i + 2) % 3];
      let m = unit(cross(sub(b, a), n));
      if (dot(m, sub(c, a)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push([m[0], m[1], m[2], dot(m, a)]);
    }
    const c = [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3, (v[0][2] + v[1][2] + v[2][2]) / 3];
    const r = Math.max(...v.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th;
    const verts = [];
    for (const p of v) verts.push(p, [p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th]);
    S.pl(pl, c, r, mat, pat, verts);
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
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ax = q[0], ay = q[1], az = q[2], bx = q[3], by = q[4], bz = q[5], r = q[6];
      const L = bx * bx + by * by + bz * bz || 1e-9, wx = ox - ax, wy = oy - ay, wz = oz - az;
      const dd = (dx * bx + dy * by + dz * bz) / L, ww = (wx * bx + wy * by + wz * bz) / L;
      const px_ = dx - bx * dd, py_ = dy - by * dd, pz_ = dz - bz * dd, qx = wx - bx * ww, qy = wy - by * ww, qz = wz - bz * ww;
      const d2 = dx * dx + dy * dy + dz * dz;
      let best = -1e9;
      const A = px_ * px_ + py_ * py_ + pz_ * pz_;
      if (A > 1e-9) {
        const B = px_ * qx + py_ * qy + pz_ * qz, D = B * B - A * (qx * qx + qy * qy + qz * qz - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / A, h = ww + v * dd; if (h > 0 && h < 1) best = v; }
      }
      for (let e = 0; e < 2; e++) {
        const x = wx - bx * e, y = wy - by * e, z = wz - bz * e, B = x * dx + y * dy + z * dz, D = B * B - d2 * (x * x + y * y + z * z - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / d2; if (v > best) best = v; }
      }
      if (best === -1e9) return false;
      s = best;
      const x = wx + s * dx, y = wy + s * dy, z = wz + s * dz;
      let h = (x * bx + y * by + z * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h;
      hnx = (x - bx * h) / r; hny = (y - by * h) / r; hnz = (z - bz * h) / r;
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
    backs = []; tops = []; prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const b = p.bb;
      const xa = Math.max(2, Math.floor(b ? OX + K * b[0] - 1 : bx - rx)), xb = Math.min(size - 3, Math.ceil(b ? OX + K * b[1] : bx + rx));
      const ya = Math.max(2, Math.floor(b ? OY + K * b[2] - 1 : by - ry)), yb = Math.min(size - 3, Math.ceil(b ? OY + K * b[3] : by + ry));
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
    // 立体の後ろに敷く面（ガラスの地色・床の影など）
    for (const fn of backs) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        const c = fn(x, y);
        if (c) { col[i] = c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8; }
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
    for (const q of tops) put(q[0], q[1], q[2]);
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 49; K = 0.75;
const grass = custom(["#0e3c28", "#186034", "#2c8c3c", "#54b444", "#98dc58"]);
const grass2 = custom(["#0c3424", "#14522e", "#227434", "#40983c", "#7cc04c"]);
const sand = custom(["#8a5c30", "#bc8c4c", "#e4bc74", "#f8dc9c", "#fff4cc"]);
const sand2 = custom(["#74482a", "#a47440", "#cca060", "#e4c080", "#f4daa4"]);
const soil = ramp("#7a4a2c"), dark = ramp("#101820", 0.3), white = ramp("#f4f4ff", 0.35);
const red = ramp("#e43038"), pole = ramp("#f0e8d8", 0.3), gold = ramp("#f4c038");
function build(t, S) {
  const ph = t * TAU / 48;
  const inSand = (x, y) => { const a = (x - 9) / 12, b = (y - 9) / 10; return a * a + b * b + Math.sin(x * 0.45 + y * 0.3) * 0.12; };
  S.line_(() => S.box(0, 0, -5, 23, 23, 5, soil, (x, y, z, i, nz) => {
    if (nz > 0.5) {
      const s = inSand(x, y);
      if (s < 0.72) return ((x - y * 1.4 + 90) % 5 < 1) ? sand2 : sand;
      if (s < 1.05) return (x + y < 18) ? sand2 : sand;
      if (s < 1.3) return grass2;
      return (Math.floor((x + 40) / 6) % 2) ? grass : grass2;
    }
    return z > -2.5 ? grass2 : ((Math.floor(x + y + z * 2) + 90) % 6 === 0 ? sand2 : soil);
  }));
  // グリーンの丘と穴
  S.line_(() => S.ell(-7, -8, -1, 15, 14, 7, grass, (x, y, z) => {
    const d = (x + 7) * (x + 7) + (y + 8) * (y + 8);
    if (d < 9) return dark;
    if (d < 15) return white;
    return d > 110 ? grass2 : grass;
  }));
  S.line_(() => S.chain([[-7, -8, 5], [-7, -8, 40]], 0.9, 0.9, pole));
  S.line_(() => S.ball([-7, -8, 41.5], 2, gold));
  // はためく三角旗
  const n = 8;
  for (let i = 0; i < n; i++) {
    const k0 = i / n, k1 = (i + 1) / n;
    const wv = k => Math.sin(ph * 2 - k * 6) * k * 3;
    const u = -15, h0 = 6.5 * (1 - k0), h1 = 6.5 * (1 - k1) + 0.3;
    const x0 = -6.5 + k0 * 19, x1 = -6.5 + k1 * 19;
    S.grp(() => {
      S.tri([[x0, -8 + wv(k0) * 0.7, 32 + h0 + wv(k0) * 0.3], [x0, -8 + wv(k0) * 0.7, 32 - h0 + wv(k0) * 0.3], [x1, -8 + wv(k1) * 0.7, 32 + wv(k1) * 0.3 + h1]], 0.8, red);
      S.tri([[x0, -8 + wv(k0) * 0.7, 32 - h0 + wv(k0) * 0.3], [x1, -8 + wv(k1) * 0.7, 32 + wv(k1) * 0.3 - h1], [x1, -8 + wv(k1) * 0.7, 32 + wv(k1) * 0.3 + h1]], 0.8, red);
    }, false);
  }
  // 転がる球（カップ際まで寄って戻る）
  const m = 0.5 - 0.5 * Math.cos(ph);
  const bx = 14 - m * 15, by = 2 - m * 8;
  const ex = (bx + 7) / 15, ey = (by + 8) / 14, hill = 1 - ex * ex - ey * ey;
  const bz = Math.max(0, hill > 0 ? -1 + 7 * Math.sqrt(hill) : 0) + 3;
  S.line_(() => S.ball([bx, by, bz], 3, white, (x, y, z) => ((Math.floor((x * Math.cos(m * 9) + z * Math.sin(m * 9)) * 1.1) + Math.floor(y * 1.1) * 3 + 90) % 7 === 0) ? custom(["#9a96bc", "#b4b0d0", "#d0d0ea", "#e6e6f6", "#f8f8ff"]) : white));
  // 縁の芝
  for (const [x, y] of [[-19, 12], [-12, 19], [20, -14], [16, -19], [-20, -18]]) {
    for (const d of [-1.6, 0, 1.6]) S.line([x, y, 0], [x + d, y - d, 4 + (d === 0 ? 1.5 : 0) + Math.sin(ph + x) * 0.6], hx("#98dc58"), 1);
  }
  S.tw(t, 14, [-7, -8, 42]);
  S.tw(t, 32, [12, 14, 1]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return golf_sand_bunker_flag_iso;
},
function(){
const japanese_waraji_sandals_iso = (() => {
  // 藁を丁寧に編んだ旅人の青い紐わらじ　12fps・48コマ（アイソメトリック立体）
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
    let V = o.v, ex = 0, ey = 0;
    if (o.k === 1 || o.k === 3) {
      const q = o.q, r = Math.max(q[4], q[4] + q[5] * (q[3] - q[2])) * 1.0196;
      V = [];
      for (let i = 0; i < 16; i++) { const x = q[0] + Math.cos(i * Math.PI / 8) * r, y = q[1] + Math.sin(i * Math.PI / 8) * r; V.push([x, y, q[2]], [x, y, q[3]]); }
    }
    if (o.k === 4) { const q = o.q; V = [[q[0], q[1], q[2]], [q[0] + q[3], q[1] + q[4], q[2] + q[5]]]; ex = q[6] * 1.4143; ey = q[6] * 1.2248; }
    if (V) {
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (const p of V) {
        const w = world(p[0], p[1], p[2]), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
      }
      o.bb = [xa - ex, xb + ex, ya - ey, yb + ey];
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
    const v = [];
    for (const p of pts) for (const u of [u0, u1]) v.push(ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]]);
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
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
    pl(planes, c, r, mat, pat, v) { add(0, { pl: planes.flat(), c, r, mat, pat, v }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const v = [];
      for (const i of [-a, a]) for (const j of [-b, b]) for (const k of [-c, c]) v.push([cx + i, cy + j, cz + k]);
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
    scr
  };


  let backs = [], tops = [];
  const TAU = Math.PI * 2;
  // u=画面の横位置、v=手前方向、z=高さ
  function P(u, v, z) { return [(v + u) / 2, (v - u) / 2, z]; }
  function ccw(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    return a < 0 ? pts.slice().reverse() : pts;
  }
  S.xy = (z0, z1, pts, mat, pat) => S.vpr(z0, z1, ccw(pts), mat, pat);
  S.xz = (y0, y1, pts, mat, pat) => S.ypr(y0, y1, ccw(pts), mat, pat);
  S.yz = (x0, x1, pts, mat, pat) => S.xpr(x0, x1, ccw(pts), mat, pat);
  // 正面向きの薄板（pts は [u,z]）
  S.face = (v0, v1, pts, mat, pat) => {
    const q = ccw(pts), pl = [];
    let cu = 0, cz = 0, r = 0;
    for (let i = 0; i < q.length; i++) {
      const p = q[i], n = q[(i + 1) % q.length];
      let eu = n[0] - p[0], ez = n[1] - p[1];
      const l = Math.hypot(eu, ez) || 1; eu /= l; ez /= l;
      pl.push([ez, -ez, -eu, ez * p[0] - eu * p[1]]);
      cu += p[0] / q.length; cz += p[1] / q.length;
    }
    pl.push([1, 1, 0, v1], [-1, -1, 0, -v0]);
    for (const p of q) r = Math.max(r, Math.hypot((p[0] - cu) * 0.71, (v1 - v0) * 0.36, p[1] - cz));
    const verts = [];
    for (const p of q) verts.push(P(p[0], v0, p[1]), P(p[0], v1, p[1]));
    add(0, { pl: pl.flat(), c: P(cu, (v0 + v1) / 2, cz), r: r + 0.5, v: verts, mat, pat });
  };
  function circle(cx, cy, rx, ry, n) {
    const o = [];
    for (let i = 0; i < n; i++) { const a = i * TAU / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return o;
  }
  function Raxis(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 画面座標での楕円弧（最前面）
  S.arc = (cx, cy, rx, ry, a0, a1, c) => {
    const n = Math.ceil((a1 - a0) * Math.max(rx, ry) * 1.5) + 1;
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; tops.push([Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), c]); }
  };
  S.px = (x, y, c) => tops.push([Math.round(x), Math.round(y), c]);
  S.back = fn => backs.push(fn);
  S.shadow = (p, rx, ry, c) => {
    const s = scr(p[0], p[1], p[2]);
    S.back((x, y) => { const a = (x - s[0]) / rx, b = (y - s[1]) / ry; return a * a + b * b <= 1 ? c : 0; });
  };
  function custom(a) { return a.map(hx); }
  S.chain = (pts, r0, r1, mat, pat) => {
    let tot = 0, done = 0;
    for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    S.grp(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const n = r0 === r1 ? 1 : Math.max(1, Math.ceil(l / 4));
        for (let j = 0; j < n; j++) {
          const k0 = j / n, k1 = (j + 1) / n, r = r0 + (r1 - r0) * (done + l * (k0 + k1) / 2) / (tot || 1);
          const p0 = [a[0] + (b[0] - a[0]) * k0, a[1] + (b[1] - a[1]) * k0, a[2] + (b[2] - a[2]) * k0];
          const d = [(b[0] - a[0]) / n, (b[1] - a[1]) / n, (b[2] - a[2]) / n];
          add(4, { q: [p0[0], p0[1], p0[2], d[0], d[1], d[2], r], c: [p0[0] + d[0] / 2, p0[1] + d[1] / 2, p0[2] + d[2] / 2], r: l / n / 2 + r, mat, pat });
        }
        done += l;
      }
    });
  };
  // 三角形の面に厚みを与える立体
  S.tri = (v, th, mat, pat) => {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    let n = unit(cross(sub(v[1], v[0]), sub(v[2], v[0])));
    if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const pl = [[n[0], n[1], n[2], dot(n, v[0])], [-n[0], -n[1], -n[2], -dot(n, v[0]) + th]];
    for (let i = 0; i < 3; i++) {
      const a = v[i], b = v[(i + 1) % 3], c = v[(i + 2) % 3];
      let m = unit(cross(sub(b, a), n));
      if (dot(m, sub(c, a)) > 0) m = [-m[0], -m[1], -m[2]];
      pl.push([m[0], m[1], m[2], dot(m, a)]);
    }
    const c = [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3, (v[0][2] + v[1][2] + v[2][2]) / 3];
    const r = Math.max(...v.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th;
    const verts = [];
    for (const p of v) verts.push(p, [p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th]);
    S.pl(pl, c, r, mat, pat, verts);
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
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ax = q[0], ay = q[1], az = q[2], bx = q[3], by = q[4], bz = q[5], r = q[6];
      const L = bx * bx + by * by + bz * bz || 1e-9, wx = ox - ax, wy = oy - ay, wz = oz - az;
      const dd = (dx * bx + dy * by + dz * bz) / L, ww = (wx * bx + wy * by + wz * bz) / L;
      const px_ = dx - bx * dd, py_ = dy - by * dd, pz_ = dz - bz * dd, qx = wx - bx * ww, qy = wy - by * ww, qz = wz - bz * ww;
      const d2 = dx * dx + dy * dy + dz * dz;
      let best = -1e9;
      const A = px_ * px_ + py_ * py_ + pz_ * pz_;
      if (A > 1e-9) {
        const B = px_ * qx + py_ * qy + pz_ * qz, D = B * B - A * (qx * qx + qy * qy + qz * qz - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / A, h = ww + v * dd; if (h > 0 && h < 1) best = v; }
      }
      for (let e = 0; e < 2; e++) {
        const x = wx - bx * e, y = wy - by * e, z = wz - bz * e, B = x * dx + y * dy + z * dz, D = B * B - d2 * (x * x + y * y + z * z - r * r);
        if (D >= 0) { const v = (-B + Math.sqrt(D)) / d2; if (v > best) best = v; }
      }
      if (best === -1e9) return false;
      s = best;
      const x = wx + s * dx, y = wy + s * dy, z = wz + s * dz;
      let h = (x * bx + y * by + z * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h;
      hnx = (x - bx * h) / r; hny = (y - by * h) / r; hnz = (z - bz * h) / r;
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
    backs = []; tops = []; prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) p.far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const b = p.bb;
      const xa = Math.max(2, Math.floor(b ? OX + K * b[0] - 1 : bx - rx)), xb = Math.min(size - 3, Math.ceil(b ? OX + K * b[1] : bx + rx));
      const ya = Math.max(2, Math.floor(b ? OY + K * b[2] - 1 : by - ry)), yb = Math.min(size - 3, Math.ceil(b ? OY + K * b[3] : by + ry));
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
    // 立体の後ろに敷く面（ガラスの地色・床の影など）
    for (const fn of backs) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        const c = fn(x, y);
        if (c) { col[i] = c; lin[i] = OUT; oid[i] = -1; dep[i] = -1e8; }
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
    for (const q of tops) put(q[0], q[1], q[2]);
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

OY = 40; K = 0.92;
const straw = custom(["#7c4a14", "#ac741c", "#dca830", "#f6d054", "#fff09c"]);
const straw2 = custom(["#643808", "#8c5a14", "#bc8824", "#d8ac40", "#f0d474"]);
const blue = custom(["#101c60", "#1c3498", "#2c64d4", "#4c9cf4", "#a8dcff"]);
function build(t, S) {
  const ph = t * TAU / 48;
  const shoe = (cy, dx, phase, dz) => {
    const lift = Math.max(0, Math.sin(ph + phase)) * 5;
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20, c = Math.cos(a), s = Math.sin(a);
      pts.push([dx + Math.sign(c) * Math.pow(Math.abs(c), 0.8) * 19, cy + Math.sign(s) * Math.pow(Math.abs(s), 0.7) * (8.6 + c * 0.6)]);
    }
    S.shadow([dx, cy, 0], 20, 7, hx("#8d86a8"));
    const z = lift + dz;
    S.line_(() => S.xy(z, z + 3.6, pts, straw, (x, y, zz, i, nz) => {
      const u = x - dx, v = y - cy;
      if (nz > 0.5) {
        const col = Math.floor((v + 30) / 2.9);
        if (Math.abs(v) > 6.6) return ((u + 40) % 3 < 1.2) ? straw2 : straw;
        if (((u + (col % 2) * 1.8 + 40) % 3.6) < 1) return straw2;
        return ((v + 30) % 2.9) < 0.7 ? straw2 : straw;
      }
      return ((u + v + 60) % 3 < 1.1) ? straw2 : straw;
    }));
    // ふちの縄
    const rim = pts.concat([pts[0]]).map(p => [dx + (p[0] - dx) * 0.95, cy + (p[1] - cy) * 0.93, z + 3.8]);
    S.line_(() => S.chain(rim, 1.1, 1.1, straw, (x, y) => ((Math.floor((x + y) * 0.8) + 90) % 2) ? straw2 : straw));
    // 鼻緒と足首の紐
    const top = z + 3.6, toe = [dx + 11, cy, top + 1];
    for (const s of [-1, 1]) {
      S.line_(() => S.chain([toe, [dx + 5, cy + s * 4.2, top + 4.5], [dx - 2, cy + s * 7.6, top + 1]], 1.05, 1.05, blue));
      S.line_(() => S.chain([[dx - 9, cy + s * 7.6, top], [dx - 11, cy + s * 5, top + 4], [dx - 11.5, cy, top + 4.8]], 0.95, 0.95, blue));
    }
    S.line_(() => S.ball(toe, 1.7, blue));
    const knot = [dx - 11.5, cy, top + 5.2];
    S.line_(() => S.ball(knot, 1.9, blue));
    const w = Math.sin(ph * 2 + phase);
    for (const s of [-1, 1]) {
      S.line_(() => S.chain([knot, [dx - 16, cy + s * 2.5, top + 8 + w * s * 1.5], [dx - 21, cy + s * 4 + w * 1.5, top + 5 + w * 3]], 1, 0.7, blue));
    }
  };
  shoe(-11.5, -1, Math.PI, 0);
  shoe(11.5, 3, 0, 0);
  S.tw(t, 12, [15, 12, 9]);
  S.tw(t, 36, [-8, -8, 10]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return japanese_waraji_sandals_iso;
},
function(){
const cortado_amber_glass_iso = (() => {
  // 珈琲と温乳が半々で重なるコルタド杯　12fps・48コマ（アイソメトリック立体）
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

OY = 55; K = 0.93;
const wood = ramp("#a8662e"), coffee = ramp("#6b3212"), coffeeHi = ramp("#94501f"), milk = ramp("#efd8b4", 0.35), milkHi = ramp("#fbecd2", 0.3);
const blend = ramp("#c08a52"), glassBase = ramp("#b4d6e2", 0.35), crema = ramp("#d69c56"), foam = ramp("#fff6e4", 0.2);
const rim = hx("#e6f6fc"), rimDk = hx("#6c94ac"), shine = hx("#ffffff");
function build(t, S) {
  const a = t * Math.PI / 24;
  // 木のコースター
  S.cyl(0, 0, -5, 0, 23, 23, wood, (x, y, z, i, nz) => nz > 0.5 && Math.abs(len2(x, y) - 19) < 0.8 ? ramp("#7a421c") : wood);
  // 二層の中身が透けるグラス胴（縦溝つき）
  S.cyl(0, 0, 0, 28, 13.5, 17, milk, (x, y, z) => {
    const an = Math.atan2(y, x), groove = ((an * 16 / Math.PI + 64) % 2) < 0.55;
    if (z < 3.2) return glassBase;
    const edge = 14.5 + Math.sin(an * 3 + a * 2) * 1.6 + Math.sin(an * 7 - a) * 0.7;
    if (z < edge - 2) return groove ? milk : milkHi;
    if (z < edge + 2) return ((Math.floor(x + 40) + Math.floor(z * 1.5)) & 1) ? blend : (z < edge ? milk : coffeeHi);
    return groove ? coffee : coffeeHi;
  });
  // 口の部分と表面の泡ハート
  S.line_(() => S.tube(0, 0, 28, 33, 17, 18, 2, 31, glassBase, (x, y, z, inside, nz) => {
    if (!inside) return z < 31 ? coffeeHi : glassBase;
    if (nz < 0.5) return glassBase;
    const u = (x - y) / 1.414 / 8.2, v = -(x + y) / 1.414 / 8.2 + 0.08;
    const q = u * u + v * v - 0.8;
    if (q * q * q - u * u * v * v * v < 0) return foam;
    const r = len2(x, y);
    return r > 13 ? ramp("#9c5a24") : crema;
  }));
  S.ring(0, 0, 33, 17.6, rim, 1.5);
  // ガラスの反射
  for (let z = 6; z <= 24; z++) { const r = 13.5 + z * 0.125; S.line([r * -0.1, r * 0.995, z], [r * -0.1, r * 0.995, z], z % 9 === 0 ? rim : shine, 2); }
  S.line([15.2, 2.6, 8], [16.6, 2.9, 24], rim, 2);
  S.steam([-8, 4, 37], 9, t, 0);
  S.steam([-3, -5, 37], 11, t, 2);
  S.steam([6, -6, 37], 8, t, 4);
  S.tw(t, 8, [-2, 17, 24], hx("#ffd58a"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cortado_amber_glass_iso;
},
function(){
const woven_wall_basket_sun_iso = (() => {
  // 太陽模様に編まれた丸いアフリカ壁飾り籠　12fps・48コマ（アイソメトリック立体）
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

OY = 71; OX = 38; K = 0.959;
const F = h => flat(h);
const STRAW = [F("#a8814c"), F("#c9a86c"), F("#e6ce94"), F("#f6e6b8"), F("#fffbe6")];
const CLAY = [F("#6e2014"), F("#98341c"), F("#bd4a24"), F("#de6a34"), F("#ffa460")];
const INK = [F("#1c1016"), F("#2e1c22"), F("#46303a"), F("#664a52"), F("#9c7a78")];
const OCHRE = [F("#8a5410"), F("#b47612"), F("#dc9c20"), F("#f6c248"), F("#ffe68c")];
const rimR = ramp("#b08a50"), loop = ramp("#c9a86c");
const R = 29, CZ = 30;
function build(t, S) {
  const wave = (t % 48) * 0.9 - 6;
  const disc = [];
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; disc.push([Math.cos(a) * R, CZ + Math.sin(a) * R]); }
  // 厚みのある円盤：側面は巻き縁、表は渦巻き編み
  S.ypr(-6, 1, disc, rimR, (x, y, z) => {
    if (y < 0.95) return (Math.floor(Math.atan2(z - CZ, x) * 20 + y) & 1) ? rimR : loop;
    const dx = x, dz = z - CZ, r = len2(dx, dz), a = Math.atan2(-dz, dx) / (Math.PI * 2) + 0.5;
    const saw = k => Math.abs((a * k % 1) - 0.5) * 2;
    let c = STRAW;
    if (r < 4) c = OCHRE;
    else if (r < 7.5) c = CLAY;
    else if (r < 9.3) c = INK;
    else if (r < 18) {
      const ray = 1 - saw(10);
      c = r < 9.3 + ray * 9 ? (r < 8.5 + ray * 7 ? CLAY : INK) : OCHRE;
    } else if (r < 20) c = INK;
    else if (r < 24.5) c = ((a * 10 + (r - 20) * 0.16) % 1) < 0.45 ? CLAY : STRAW;
    else c = saw(24) > (r - 24.5) / 4 ? INK : STRAW;
    let lv = 2;
    if (r % 2.6 < 0.8) lv = 1;
    else if ((Math.floor(a * Math.max(10, r * 2.6) + Math.floor(r / 2.6) * 0.5) & 1)) lv = 3;
    const light = (-dx + dz) / R;
    if (light > 0.75) lv++;
    if (light < -0.7) lv--;
    const d = Math.abs(r - wave);
    if (d < 1.6) lv += 2;
    else if (d < 3.4 && ((Math.floor(dx + 40) + Math.floor(dz + 40)) & 1)) lv++;
    return c[Math.max(0, Math.min(4, lv))];
  });
  const hang = [];
  for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; hang.push([Math.cos(a) * 5, -4, CZ + R - 1 + Math.sin(a) * 6]); }
  S.chain(hang, 1.3, 1.3, loop);
  S.tw(t, 4, [-14, 6, CZ + 13], hx("#ffe48a"));
  S.tw(t, 28, [15, 6, CZ - 12], hx("#ffe48a"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return woven_wall_basket_sun_iso;
},
function(){
const vermiculite_gold_flakes_iso = (() => {
  // 金色にきらめく園芸用の蛭石ひるいし粒　12fps・48コマ（アイソメトリック立体）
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

OY = 48; OX = 40; K = 0.863;
const TONES = ["#dc9a28", "#a86528", "#ecc23c", "#8a5222"].map(h => ramp(h, 0.55));
const DARK = ["#9c6418", "#6c3c16", "#b08a20", "#5a3014"].map(h => ramp(h, 0.55));
const LIT = ["#ffd45c", "#e0a050", "#fff08c", "#c48a48"].map(h => ramp(h, 0.35));
const tray = ramp("#8c4a30"), soil = ramp("#5c3418");
// 山の粒：[半径, 角度, 高さ]
const G = [];
[[21, 13, 3], [15, 10, 8], [9, 7, 13], [4, 4, 18]].forEach(([r, n, z], layer) => {
  for (let i = 0; i < n; i++) {
    const h = (layer * 17 + i * 29) % 13;
    G.push([r + (h % 3) - 1, i * Math.PI * 2 / n + layer * 0.45, z + (h % 4) * 0.5, h]);
  }
});
G.push([0, 0, 23, 2], [15, 0.8, 3, 5], [13, 3.4, 3, 9], [8, 2.2, 7, 4]);
function build(t, S) {
  S.cyl(0, 0, -6, 0, 23, 27, tray);
  S.cyl(0, 0, 0, 2, 25, 24, soil);
  G.forEach(([r, a, z, h], i) => {
    const k = h % 4, x = Math.cos(a) * r, y = Math.sin(a) * r;
    const lit = (t + i * 11) % 48 < 6;
    S.rot(mul(Rz(a + h * 0.5), mul(Rx((h % 5 - 2) * 0.22), Ry((h % 7 - 3) * 0.16))), [x, y, z]);
    // 蛇腹状に重なった薄い層
    S.box(x, y, z, 4.6 + h % 3 * 0.5, 3.6, 3.4, TONES[k], (px, py, pz, q, nz) => {
      if (nz > 0.5) return lit ? LIT[k] : TONES[k];
      return (Math.floor((pz - z + 10) / 1.5) & 1) ? DARK[k] : (lit ? LIT[k] : TONES[k]);
    });
    S.end();
  });
  // 舞う薄片
  [[-14, 6, 0], [10, -12, 17], [2, 12, 33]].forEach(([x, y, o]) => {
    const k = (t + o) % 48;
    if (k > 22) return;
    const z = 34 - k * 0.7, px = x + Math.sin(k * 0.4) * 2;
    S.rot(Rz(k * 0.5), [px, y, z]);
    S.box(px, y, z, 2.4, 1.8, 0.8, LIT[0]);
    S.end();
  });
  S.tw(t, 2, [-2, 2, 29], hx("#ffe576"));
  S.tw(t, 10, [-18, 8, 12], hx("#ffd257"));
  S.tw(t, 18, [14, -8, 18], hx("#ffe576"));
  S.tw(t, 26, [6, 18, 11], hx("#ffd257"));
  S.tw(t, 34, [20, 4, 9], hx("#ffe576"));
  S.tw(t, 41, [-8, -10, 22], hx("#ffd257"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return vermiculite_gold_flakes_iso;
},
function(){
const yangqin_butterfly_harp_iso = (() => {
  // 蝶の形をした中国の打弦楽器ヤンチン　12fps・48コマ（アイソメトリック立体）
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

OY = 45; OX = 43; K = 1;
const side = ramp("#8a3c20"), top = ramp("#c47a3a"), topHi = ramp("#dc9650"), dark = ramp("#4a1c14"), gold = ramp("#e8b84a");
const bridge = ramp("#5c2414"), ivory = ramp("#f4e8d0", 0.3), bamboo = ramp("#d8ac48");
const felt = ramp("#e0303c");
const STR = flat("#fff4c8"), STRD = flat("#c89858");
function face(x, y, z, i, nz) {
  if (nz > 0.5) {
    if (Math.abs(y) > 10.4) return dark;
    for (const cx of [-13, 12]) {
      const d = len2(x - cx, y - 1);
      if (d < 3.6) return d > 2.4 ? gold : ((Math.floor(x + 40) + Math.floor(y + 40)) & 1 ? dark : gold);
    }
    const s = (y + 30) % 2.7;
    if (s < 0.75) return Math.floor(x / 5 + 20) % 4 ? STRD : STR;
    return Math.sin(x * 0.55 + Math.sin(y * 0.8) * 2) > 0.5 ? topHi : top;
  }
  if (z > 8.4) return gold;
  if (z < 1.4) return dark;
  return (Math.abs(z - 4.8) < 1 && ((x + 100) % 6) < 2) ? gold : side;
}
function build(t, S) {
  // 台の脚
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) S.chain([[sx * 14, sy * 8, 0], [sx * 17, sy * 10, -13]], 2.1, 1.5, dark);
  S.box(0, 8, -7, 15, 1, 1.2, side);
  // 蝶の形の共鳴箱
  S.grp(() => {
    S.vpr(0, 10, [[-23, 12], [-16, -12], [0, -9], [0, 9]], side, face);
    S.vpr(0, 10, [[0, -9], [16, -12], [23, 12], [0, 9]], side, face);
  });
  // 二列の駒
  for (const bx of [-6, 6]) {
    for (let j = 0; j < 5; j++) {
      const y = -7 + j * 3.6;
      S.box(bx + j * 0.4, y, 11.5, 1.5, 1.1, 1.6, bridge);
      S.box(bx + j * 0.4, y, 13.6, 1.1, 0.9, 0.6, ivory);
    }
  }
  // 調弦ピン
  for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const y = -8 + j * 3.3; S.ball([s * (16.5 + (y + 12) * 0.25), y, 11], 1, gold); }
  // 交互に打つ二本の竹バチ
  [[-6, 0, -1], [6, 6, 1]].forEach(([hx0, off, s]) => {
    const k = (t + off) % 12;
    const lift = k < 6 ? Math.sin(k / 6 * Math.PI) * 12 + k * 0.8 : (12 - k) * 0.8;
    const head = [hx0 * 1.7, s * 2, 18 + lift], grip = [hx0 * 1.7 + s * 8, 17, 27 + lift * 0.35];
    S.line_(() => {
      S.chain([grip, head], 1.1, 1.1, bamboo, null, 0.7);
      S.ell(head[0], head[1], head[2] - 0.6, 2.7, 2.7, 2.1, felt);
      S.ball(grip, 1.7, dark);
    });
    if (k < 4) {
      const p = [hx0 * 1.7, s * 2, 14.5];
      S.star(p, [3, 3, 2, 1][k], hx("#ffd84c"));
      S.ring(p[0], p[1], 14, 4 + k * 2, hx("#ffe890"), 4);
    }
  });
  S.tw(t, 9, [-18, -6, 24], hx("#8cd8ff"));
  S.tw(t, 33, [16, -10, 27], hx("#ff9cc0"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return yangqin_butterfly_harp_iso;
},
function(){
const dice_cup_leather_iso = (() => {
  // サイコロを振る革張りのダイスカップ　12fps・48コマ（アイソメトリック立体）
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

OY = 51; K = 0.86;
const leather = ramp("#9a4a22"), leatherD = ramp("#6c2c18"), inner = ramp("#4a1c14"), thread = flat("#ffe0a0"), felt = ramp("#2c7a4c");
const die = ramp("#f4f0f8", 0.3), pipK = flat("#251728"), pipR = flat("#d0262e"), shadow = ramp("#1c5438");
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function pipped(u, v, n) {
  for (const [i, j] of PIPS[n]) if (len2(u - i * 3.4, v - j * (n === 6 ? 3.6 : 3.4)) < (n === 1 ? 2.3 : 1.45)) return true;
  return false;
}
function dice(S, x, y, z, ang, nums) {
  S.rot(Rz(ang), [x, y, z]);
  S.box(x, y, z, 6.5, 6.5, 6.5, die, (px, py, pz) => {
    const u = px - x, v = py - y, w = pz - z;
    if (w > 6.3) return pipped(u, v, nums[0]) ? (nums[0] === 1 ? pipR : pipK) : die;
    if (v > 6.3) return pipped(u, -w, nums[1]) ? (nums[1] === 1 ? pipR : pipK) : die;
    if (u > 6.3) return pipped(v, -w, nums[2]) ? (nums[2] === 1 ? pipR : pipK) : die;
    return die;
  });
  S.end();
}
function build(t, S) {
  const a = t * Math.PI / 8;
  const sw = Math.sin(a);
  // 緑のフェルト盤
  S.cyl(0, 0, -4, 0, 25, 25, felt, (x, y, z, i, nz) => nz > 0.5 && len2(x, y) > 22 ? shadow : felt);
  // 左右に振られる革カップ
  const cx = -7 + sw * 4, cy = -7 - sw * 4;
  S.rot(mul(Ry(sw * 0.2), Rx(sw * 0.2)), [cx, cy, 2]);
  S.line_(() => {
    S.tube(cx, cy, 2, 34, 11, 14.5, 2.2, 12, leather, (x, y, z, inside) => {
      if (inside) return inner;
      const an = Math.atan2(y - cy, x - cx), dash = (Math.floor(an * 14 + 100) & 1) === 0;
      if (z > 33.6) return leatherD;
      if ((Math.abs(z - 30) < 0.7 || Math.abs(z - 6) < 0.7) && dash) return thread;
      if (z > 27.5 || z < 8.5) return leatherD;
      if (Math.abs(an - 1.25) < 0.07 && (Math.floor(z / 2) & 1)) return thread;
      if (Math.abs(an - 1.25) < 0.2) return leatherD;
      return ((Math.floor(x * 1.7) * 7 + Math.floor(z * 1.3) * 5 + Math.floor(y * 1.7)) % 11 + 11) % 11 === 0 ? leatherD : leather;
    });
    S.cyl(cx, cy, 0, 2, 11.5, 11.5, leatherD);
  });
  S.end();
  // 弾む二つのサイコロ
  const b1 = Math.abs(Math.sin(t * Math.PI / 12)) * 8, b2 = Math.abs(Math.sin(t * Math.PI / 12 + Math.PI / 2)) * 7;
  S.line_(() => dice(S, 13, -1, 6.5 + b1, Math.sin(t * Math.PI / 24) * 0.45, [5, 3, 1]));
  S.line_(() => dice(S, -1, 14, 6.5 + b2, -0.2 + Math.sin(t * Math.PI / 12) * 0.35, [1, 6, 2]));
  // 振りの勢い線
  if (Math.abs(sw) > 0.6) {
    const d = sw > 0 ? -1 : 1;
    for (const [v, l] of [[30, 6], [22, 8], [14, 5]]) {
      const X = OX + (cx - cy) + d * 21, Y = OY - v + 2;
      S.seg(X, Y, X + d * l * 0.7, Y - 1, hx("#8a80a8"));
    }
  }
  S.tw(t, 12, [14, -2, 24], hx("#ffe45c"));
  S.tw(t, 36, [-2, 14, 23], hx("#ffe45c"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dice_cup_leather_iso;
}
]);
