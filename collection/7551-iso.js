window.pixelBatch("7551-iso",[
function(){
const hospital_privacy_screen_iso = (() => {
  // 車輪付き三連の病院カーテン衝立　12fps・48コマ（アイソメトリック立体）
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

OY = 56;
const cloth = custom(["#4a6c93", "#86b8d8", "#b4dcee", "#d8f0f8", "#ffffff"]);
const fold = custom(["#3f5c84", "#6f9fc6", "#97c8e2", "#bfe4f2", "#e8f8ff"]);
const metal = ramp("#aab4cc", 0.55), dark = ramp("#3c3550"), mint = ramp("#2fae8c");
function build(t, S) {
  const w = Math.sin(t * TAU / 48);
  const H0 = [-12, -4], H1 = [12, -4];
  const L = [-28 + w * 2, 7 + w * 3], R = [28 - w * 2, 7 + w * 3];
  S.shadow(P(0, 2, 0), 27, 7, hx("#8d86a8"));
  const panel = (a, b) => {
    const du = b[0] - a[0], dv = b[1] - a[1];
    const at = (k, z) => P(a[0] + du * k, a[1] + dv * k, z);
    const n = 9;
    for (let i = 0; i < n; i++) {
      // ひだ：1本おきに少し前へ出して布の波を作る
      const k0 = 0.05 + 0.9 * i / n, k1 = 0.05 + 0.9 * (i + 1) / n, o = (i % 2) * 1.4;
      const p = at(k0, 0), q = at(k1, 0);
      S.grp(() => S.xy(12, 39, [[p[0] + o / 2, p[1] + o / 2], [q[0] + o / 2, q[1] + o / 2], [q[0] - 0.7, q[1] - 0.7], [p[0] - 0.7, p[1] - 0.7]], i % 2 ? cloth : fold,
        (x, y, z) => z > 36.5 ? fold : z < 14 ? fold : (i % 2 ? cloth : fold)));
    }
    S.line_(() => {
      for (const z of [10.5, 41]) S.chain([at(0, z), at(1, z)], 1.2, 1.2, metal);
      for (const k of [0, 1]) S.chain([at(k, 4), at(k, 42)], 1.25, 1.25, metal);
    });
    for (const k of [0, 1]) {
      const c = at(k, 2.5);
      S.line_(() => S.ball(c, 2.5, dark));
      S.glint([c[0], c[1], c[2] + 1], hx("#b6b0d0"));
      S.ball(at(k, 43), 1.7, metal);
    }
  };
  panel(L, H0);
  panel(H0, H1);
  panel(H1, R);
  const c = P(0, -1, 29);
  const s = scr(c[0], c[1], c[2]);
  S.line_(() => {
    S.face(-2.5, -0.5, [[-3, 23], [3, 23], [3, 35], [-3, 35]], mint);
    S.face(-2.4, -0.4, [[-6, 26], [6, 26], [6, 32], [-6, 32]], mint);
  });
  S.tw(t, 10, P(-8, -2, 36));
  S.tw(t, 33, P(14, 0, 24));
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return hospital_privacy_screen_iso;
},
function(){
const ui_web_font_size_scale_iso = (() => {
  // 大小の輪郭記号が伸縮する文字サイズ調整UI　12fps・48コマ（アイソメトリック立体）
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

OY = 61;
const blue = ramp("#2f6fe0"), paper = custom(["#8a96c0", "#c5d2f0", "#e4ecff", "#f6f9ff", "#ffffff"]);
const deep = ramp("#2b3f9a"), sky = ramp("#5fb0f4"), snow = ramp("#f4f8ff", 0.25), white = ramp("#ffffff", 0.3);
const red = ramp("#ff6a5a"), yel = ramp("#ffd34a"), grn = ramp("#58d070"), track = ramp("#8fa0cc");
function rrect(x0, x1, z0, z1, r) {
  const o = [];
  const cs = [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]];
  for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
  return o;
}
function build(t, S) {
  const k = 0.5 - 0.5 * Math.cos(t * TAU / 48);
  S.line_(() => S.xz(-3, 3, rrect(-27, 27, 2, 46, 6), blue));
  S.line_(() => S.xz(3, 4.2, rrect(-23.5, 23.5, 6, 37, 3), paper));
  [[-21, red], [-16, yel], [-11, grn]].forEach(([x, m]) => S.ball([x, 3.4, 41.5], 1.7, m));
  S.line_(() => S.chain([[-4, 3.2, 41.5], [20, 3.2, 41.5]], 1.1, 1.1, sky));
  const mountain = (cx, h, w, v) => {
    const z = 19;
    S.line_(() => {
      S.grp(() => {
        S.xz(4, v, [[cx - w, z], [cx + w, z], [cx, z + h]], deep, (x, y, zz) => zz > z + h * 0.62 - (Math.abs((x - cx) % 3) > 1.5 ? 1.2 : 0) ? snow : (x > cx ? deep : blue));
      });
    });
  };
  mountain(-12, 12, 8, 7);
  mountain(9, 11 + k * 8, 8 + k * 5, 8);
  S.line_(() => S.chain([[-18, 5, 9.5], [18, 5, 9.5]], 1.4, 1.4, track));
  const kx = -15 + k * 30;
  S.line_(() => S.chain([[-18, 5.4, 9.5], [kx, 5.4, 9.5]], 1.5, 1.5, blue));
  S.line_(() => S.ball([kx, 6.5, 9.5], 3.2, white));
  S.line_(() => S.ball([kx, 9, 9.5], 1.5, blue));
  S.tw(t, 6, [20, 4, 34]);
  S.tw(t, 28, [-20, 4, 30]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return ui_web_font_size_scale_iso;
},
function(){
const sugar_tongs_silver_iso = (() => {
  // 氷や角砂糖をそっと挟む銀色のシュガートング　12fps・48コマ（アイソメトリック立体）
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

OY = 66; K = 0.9;
const silver = custom(["#4a4e74", "#7f86ae", "#b9c1dc", "#e4e9f8", "#ffffff"]);
const etch = custom(["#34365a", "#565c86", "#848cb4", "#aab2d2", "#dfe4f6"]);
const sugar = custom(["#9a96bc", "#c8c6e2", "#e6e6f6", "#f8f8ff", "#ffffff"]);
const grain = custom(["#8884ac", "#b0aed0", "#d0d0ea", "#ffffff", "#ffffff"]);
function build(t, S) {
  const lift = 4 - 4 * Math.cos(t * TAU / 48);
  S.shadow(P(0, 2, 0), 15 - lift * 0.6, 5 - lift * 0.2, hx("#8d86a8"));
  // 角砂糖
  S.line_(() => S.box(0, 0, 9 + lift, 7, 7, 7, sugar, (x, y, z) => ((Math.floor(x * 1.3) * 7 + Math.floor(y * 1.3) * 11 + Math.floor((z - lift) * 1.3) * 5 + 700) % 17 === 0) ? grain : sugar));
  const z0 = lift;
  for (const s of [-1, 1]) {
    const pts = [P(s * 16, 0, 13 + z0), P(s * 19, 0, 24 + z0), P(s * 15, 0, 33 + z0), P(s * 7, 0, 39 + z0), P(s * 6, 0, 45 + z0), P(s * 9, 0, 50 + z0), P(s * 6, 0, 55 + z0), P(0, 0, 57 + z0)];
    S.line_(() => S.chain(pts, 2.3, 2.3, silver, (x, y, z) => {
      const q = Math.sin((z - z0) * 1.35 + Math.sin((x - y) * 0.9) * 1.6);
      return q > 0.78 && z - z0 < 36 ? etch : silver;
    }, 0.7));
    // 貝殻形の爪（扇状のうね）
    const cu = s * 13.5, cz = 12 + z0;
    const fan = [[cu + s * 2, cz + 6]];
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.12 + 0.76 * i / 8); fan.push([cu + Math.cos(a) * 7.5, cz + 4 + Math.sin(a) * (10 + (i % 2) * 1.2)]); }
    S.line_(() => S.face(6, 10, fan, silver, (x, y, z) => {
      const a = Math.atan2(z - (cz + 6), (x - y) - (cu + s * 2));
      return Math.floor((a + TAU) * 7) % 2 ? silver : etch;
    }));
    S.line_(() => S.ball(P(cu + s * 1.5, 9, cz + 5.5), 2.1, silver));
  }
  S.tw(t, 4, P(-15, 8, 32 + z0));
  S.tw(t, 22, P(5, 10, 14 + z0));
  S.tw(t, 36, P(8, 4, 52 + z0));
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return sugar_tongs_silver_iso;
},
function(){
const fx_paper_seal_orbit_iso = (() => {
  // 赤い印の和紙札が周囲を高速で巡る結界環　12fps・48コマ（アイソメトリック立体）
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

OY = 50;
const washi = custom(["#8d7a86", "#d8c8b8", "#f4ead8", "#fffaec", "#ffffff"]);
const ink = custom(["#5a0a22", "#8e1430", "#c42436", "#e8453f", "#ff8a70"]);
const core = custom(["#7a0f2c", "#c42436", "#f4503f", "#ff9a5a", "#ffe6a0"]);
const gold = ramp("#e8b84a");
function build(t, S) {
  const a0 = t * TAU / 48, pulse = 0.5 + 0.5 * Math.sin(t * TAU / 12);
  const R = 19;
  const orbit = a => [Math.cos(a) * R, Math.sin(a) * R, 24 + Math.sin(a + 0.6) * 6];
  // 結界の輪（軌道と床の紋）
  for (let i = 0; i < 64; i++) {
    const a = i * TAU / 64;
    if ((i + Math.floor(t / 2)) % 4 < 2) S.line(orbit(a), orbit(a + TAU / 64), hx("#ff6a50"), 1);
    S.line([Math.cos(a) * 16, Math.sin(a) * 16, 0], [Math.cos(a + TAU / 64) * 16, Math.sin(a + TAU / 64) * 16, 0], hx(pulse > 0.5 ? "#ff5a48" : "#b0203a"), 1);
  }
  for (let k = 0; k < 5; k++) {
    const a = k * TAU / 5 + t * TAU / 48;
    S.line([Math.cos(a) * 16, Math.sin(a) * 16, 0], [Math.cos(a + TAU * 2 / 5) * 16, Math.sin(a + TAU * 2 / 5) * 16, 0], hx("#c42436"), 1);
  }
  const c = [0, 0, 24];
  S.line_(() => {
    const r = 5 + pulse * 1.6;
    S.grp(() => {
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) pl.push([sx, sy, sz * 0.7, sz * 0.7 * 24 + r * 1.5]);
      S.pl(pl, c, r * 2.2, core);
    });
  });
  for (let k = 0; k < 5; k++) {
    const a = a0 + k * TAU / 5, p = orbit(a);
    S.rot(Rz(-Math.PI / 4 + Math.cos(a) * 0.55), p);
    S.line_(() => S.box(p[0], p[1], p[2], 5, 0.8, 9.5, washi, (x, y, z) => {
      const dx = x - p[0], dz = z - p[2];
      // 枠線・菱形の紋・中心の丸・上下の点（文字に見えない幾何学模様）
      if (Math.abs(dz) > 7.6 && Math.abs(dx) < 3.6 && Math.abs(dz) < 8.8) return ink;
      const d = Math.abs(dx) * 1.3 + Math.abs(dz);
      if (d > 4.6 && d < 6.2) return ink;
      if (dx * dx + dz * dz < 3) return ink;
      return washi;
    }));
    S.end();
  }
  S.star(c, 3 + Math.round(pulse * 2), hx("#ffd36a"));
  for (let k = 0; k < 6; k++) {
    const a = k * TAU / 6 - t * TAU / 48, q = (t + k * 8) % 24;
    S.glint([Math.cos(a) * 11, Math.sin(a) * 11, 10 + q * 1.3], hx(q % 6 < 3 ? "#ff8a70" : "#ffd36a"));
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
return fx_paper_seal_orbit_iso;
},
function(){
const origami_fortune_wheel_iso = (() => {
  // 折り紙で折った回る手裏剣コマ　12fps・48コマ（アイソメトリック立体）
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

OY = 52;
const red = ramp("#e0353f"), blue = ramp("#2f6fd8"), yel = ramp("#ffc62e"), white = ramp("#f6f0e4", 0.25), wood = ramp("#a8652c");
function build(t, S) {
  const spin = t * TAU / 48;
  S.shadow([0, 0, 0], 18, 8, hx("#8d86a8"));
  S.line_(() => S.cyl(0, 0, 1, 14, 0.8, 6, wood));
  const blade = (a, len, z, m1, m2, wide) => {
    const c = Math.cos(a), s = Math.sin(a);
    const pt = (r, w) => [c * r - s * w, s * r + c * w];
    const tip = pt(len, wide * 0.55);
    // 折り目を境に2枚の面を傾けて重ねる
    S.grp(() => {
      S.tri([[0, 0, z + 4], [tip[0], tip[1], z + 1], pt(len * 0.42, -wide).concat(z - 0.5)], 1.6, m1);
      S.tri([[0, 0, z + 4], pt(len * 0.42, wide).concat(z - 0.5), [tip[0], tip[1], z + 1]], 1.6, m2);
    });
  };
  for (let i = 0; i < 4; i++) {
    const a = spin + i * Math.PI / 2;
    S.line_(() => blade(a, 23, 15, i % 2 ? blue : red, i % 2 ? white : yel, 9));
  }
  for (let i = 0; i < 4; i++) {
    const a = spin + Math.PI / 4 + i * Math.PI / 2;
    S.line_(() => blade(a, 16, 19, i % 2 ? yel : blue, i % 2 ? red : white, 6.5));
  }
  S.line_(() => S.cyl(0, 0, 22, 26, 6, 5, yel));
  S.line_(() => S.cyl(0, 0, 26, 38, 2, 2, wood));
  S.line_(() => S.ball([0, 0, 40], 3.8, red));
  S.tw(t, 10, [-2, 1, 42]);
  // 回転の風
  for (let i = 0; i < 2; i++) {
    const a = spin * 2 + i * Math.PI;
    for (let j = 0; j < 9; j++) {
      const b = a - j * 0.09;
      S.glint([Math.cos(b) * 24, Math.sin(b) * 24, 14], hx(j < 4 ? "#ffffff" : "#8fd0ff"));
    }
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
return origami_fortune_wheel_iso;
},
function(){
const electric_tortilla_maker_iso = (() => {
  // 生地を平らに焼く丸型トルティーヤ機　12fps・48コマ（アイソメトリック立体）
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

OY = 60; OX = 37; K = 0.83;
const steel = custom(["#40445e", "#6c7492", "#a4aec8", "#d4dcee", "#ffffff"]);
const black = ramp("#3a3348", 0.55), dough = custom(["#8a4a1c", "#c47c2c", "#eeb44c", "#ffd878", "#fff0b4"]);
const toast = ramp("#a85a1e"), red = ramp("#ff5040"), plate = ramp("#565068");
function build(t, S) {
  const q = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 36 ? 1 : t < 46 ? (46 - t) / 10 : 0;
  const open = q * q * (3 - 2 * q) * 1.15;
  const R = 19;
  S.shadow([3, 0, 0], 32, 13, hx("#8d86a8"));
  for (const [x, y] of [[-12, -8], [8, -12], [-8, 12], [12, 8]]) S.line_(() => S.cyl(x, y, 0, 3, 2.4, 2.4, black));
  S.line_(() => S.cyl(0, 0, 3, 10, R - 1, R, steel));
  S.line_(() => S.cyl(0, 0, 10, 11, R - 2.5, R - 2.5, plate));
  S.line_(() => S.chain([[R - 2, 0, 7], [R + 15, 0, 7]], 2.6, 2.6, black));
  S.line_(() => S.cyl(0, 0, 11, 12.2, 13.5, 13.5, dough, (x, y) => ((x + 5) * (x + 5) + (y - 3) * (y - 3) < 7 || (x - 6) * (x - 6) + (y + 4) * (y + 4) < 5 || (x - 3) * (x - 3) + (y - 8) * (y - 8) < 3.5) ? toast : dough));
  S.line_(() => S.box(R - 3, 0, 8, 2.5, 3, 2, black));
  S.ball([13, 13.5, 6.5], 1.6, open > 0.1 ? ramp("#58e070") : red);
  // 上蓋：奥のちょうつがい(-x側)を軸に開く
  S.rot(Ry(-open), [-R, 0, 12]);
  S.line_(() => S.cyl(0, 0, 12.5, 18, R, R - 2, steel, (x, y, z) => z < 13.2 ? plate : steel));
  S.line_(() => S.cyl(0, 0, 18, 20.5, 11, 8, steel));
  S.line_(() => S.cyl(0, 0, 20.5, 21.5, 4, 4, black));
  S.line_(() => S.chain([[R - 3, 0, 17], [R + 15, 0, 16]], 2.6, 2.6, black));
  S.end();
  S.line_(() => S.cyl(-R, 0, 8, 14, 3, 3, black));
  if (open > 0.5) {
    S.steam([-3, 0, 17], 17, t, 0);
    S.steam([5, -6, 16], 14, t, 1);
    S.steam([3, 8, 15], 12, t, 2);
  } else {
    S.steam([2, 18, 14], 9, t, 0);
    S.steam([17, -6, 14], 9, t, 2);
  }
  S.tw(t, 2, [-6, 6, 22]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return electric_tortilla_maker_iso;
},
function(){
const book_dart_brass_tin_iso = (() => {
  // 行を指す矢尻型の真鍮ブックダート缶　12fps・48コマ（アイソメトリック立体）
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

OY = 59; K = 0.89;
const tin = custom(["#44486a", "#737a9e", "#aab2d0", "#d8def0", "#ffffff"]);
const brass = custom(["#6e3c10", "#a86c1c", "#d99c2c", "#f6c84c", "#fff0a0"]);
const brass2 = custom(["#5c300c", "#8c5414", "#bc8422", "#e0ac38", "#ffe078"]);
const inner = ramp("#6a6490");
function build(t, S) {
  const lift = 0.5 - 0.5 * Math.cos(t * TAU / 48);
  S.shadow([0, 0, 0], 33, 15, hx("#8d86a8"));
  // 蓋：缶の奥に立てかける
  const lid = P(14, -25, 17);
  S.rot(Raxis(1, -1, 0, 0.3), lid);
  S.line_(() => S.face(-26, -23, circle(14, 17, 14.5, 17, 20), tin));
  S.line_(() => S.face(-23, -22, circle(14, 17, 10.5, 12.5, 18), steelIn()));
  S.end();
  S.line_(() => S.tube(0, 0, 0, 12, 21, 22, 2.2, 3, tin, (x, y, z, i) => i ? inner : (z > 9 || z < 2 ? tin : (z > 4.5 && z < 6 ? inner : tin))));
  // 缶の中のダート（矢尻形を重ねて詰める）
  const dart = (x, y, z, a, m, s) => {
    const c = Math.cos(a), n = Math.sin(a);
    const at = (u, v) => [x + (c * u - n * v) * s, y + (n * u + c * v) * s];
    S.line_(() => S.grp(() => {
      S.xy(z, z + 1.2, [at(8, 0), at(-2, 5.5), at(-2, -5.5)], m);
      S.xy(z, z + 1.2, [at(-1, 2), at(-7, 2.6), at(-7, -2.6), at(-1, -2)], m);
    }));
  };
  const list = [[-10, -8, 0.4], [3, -12, 1.7], [11, -3, 2.9], [-13, 4, 5.2], [-2, -2, 3.9], [8, 9, 0.9], [-6, 11, 2.3], [2, 4, 5.7], [-5, -10, 4.6], [12, 3, 4.1]];
  list.forEach((d, i) => dart(d[0], d[1], 4 + (i % 5) * 1.3, d[2], i % 2 ? brass : brass2, 1));
  // 浮かび上がる1枚（こちらを向いて立つ）
  const z = 22 + lift * 13, sway = Math.sin(t * TAU / 48) * 1.5;
  const c = -5 + sway;
  S.line_(() => S.grp(() => {
    S.face(4, 6.4, [[c, z + 22], [c - 10, z + 7], [c + 10, z + 7]], brass, (x, y, zz) => Math.abs((x - y) - c) < 0.9 && zz < z + 17 ? brass2 : brass);
    S.face(4, 6.4, [[c - 4.5, z + 8], [c - 6, z], [c - 1.8, z + 1.5], [c - 1.5, z + 8]], brass);
    S.face(4, 6.4, [[c + 4.5, z + 8], [c + 6, z], [c + 1.8, z + 1.5], [c + 1.5, z + 8]], brass);
  }));
  const sh = ((t % 24) / 24) * 28 - 6;
  if (sh < 20) {
    S.line(P(c - 6, 7, z + 4 + sh), P(c + 6, 7, z + 10 + sh), hx("#ffffff"), 0.5);
  }
  S.tw(t, 12, P(c + 8, 7, z + 18));
  S.tw(t, 34, P(c - 10, 7, z + 8));
  S.tw(t, 2, [8, 6, 13]);
}
function steelIn() { return custom(["#585e84", "#8a92b6", "#c4cce4", "#eef2fc", "#ffffff"]); }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return book_dart_brass_tin_iso;
},
function(){
const corner_china_cabinet_iso = (() => {
  // ガラス格子扉の三角コーナー食器棚　12fps・48コマ（アイソメトリック立体）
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

OY = 57; K = 0.9;
const wood = custom(["#43201a", "#6c351f", "#96502a", "#bc7438", "#e4a45c"]);
const trim = custom(["#57291a", "#8a4824", "#b46c32", "#da9848", "#ffcc7c"]);
const back = ramp("#4e2c34"), glass = custom(["#3c5278", "#5a7ca8", "#86aacc", "#c4e0f0", "#ffffff"]);
const shine = custom(["#8ab4d8", "#b4d8ee", "#dcf2fc", "#f4fcff", "#ffffff"]);
const dish = custom(["#8a8cb4", "#bcc0dc", "#e4e8f6", "#fbfcff", "#ffffff"]);
const rim = ramp("#3668c8"), knob = ramp("#f0c040");
function build(t, S) {
  const sh = (t / 48) * 90 - 30;
  S.shadow([2, 2, 0], 34, 14, hx("#8d86a8"));
  const foot = [[-15, -15], [15, -15], [15, -6], [-6, 15], [-15, 15]];
  for (const p of [[13, -8], [-8, 13], [-12, -12]]) S.line_(() => S.cyl(p[0], p[1], 0, 4, 1.4, 2.8, wood));
  S.line_(() => S.xy(4, 39, foot, wood, (x, y, z, i, nz) => {
    // 斜めの正面だけに扉を作る
    if (!(x + y > 8.4 && nz < 0.5 && nz > -0.5)) return z > 35 || z < 7 || (z > 17 && z < 20) ? trim : wood;
    const u = (x - y) * 0.7071, au = Math.abs(u);
    if (au > 13 || z > 37 || z < 6) return trim;
    if (z > 17.5 && z < 21) return trim;
    if (z <= 17.5) {
      if (au < 0.8) return back;
      if (au > 2.4 && au < 10.8 && z > 8 && z < 15.6) return (au < 3.6 || z > 14.4) ? back : trim;
      return wood;
    }
    if (au < 1.3) return trim;
    if (au > 11.4 || z > 35.3 || z < 22.4) return wood;
    // ガラス越しの皿
    for (const cz of [25.6, 32.2]) {
      const d = Math.hypot(au - 6.3, z - cz);
      if (Math.abs(z - 28.9) < 0.7) return trim;
      if (d < 0.9) return shine;
      if (d < 2.3) return dish;
      if (d < 3.1) return rim;
    }
    const s = u * 0.8 + z - sh;
    if ((s > 0 && s < 3) || (s > 5 && s < 6.4)) return shine;
    return glass;
  }));
  S.line_(() => S.xy(1.8, 4.6, [[-16, -16], [16, -16], [16, -5], [-5, 16], [-16, 16]], trim));
  S.line_(() => S.xy(39, 42, [[-17, -17], [17, -17], [17, -5], [-5, 17], [-17, 17]], trim));
  S.line_(() => S.xy(42, 44, [[-15, -15], [15, -15], [15, -6], [-6, 15], [-15, 15]], wood));
  for (const s of [-2.6, 2.6]) S.ball(P(s, 10.4, 14), 1.4, knob);
  S.tw(t, 14, P(-6, 11, 33));
  S.tw(t, 36, P(9, 11, 27));
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return corner_china_cabinet_iso;
},
function(){
const barograph_brass_recorder_iso = (() => {
  // ガラス箱で気圧の波を記す自記気圧計　12fps・48コマ（アイソメトリック立体）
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

OY = 57; K = 0.88;
const wood = custom(["#3e1c18", "#66301e", "#8e4a28", "#b46c36", "#dc9a54"]);
const brass = custom(["#6a3a10", "#a26a1c", "#d0982c", "#f2c450", "#ffec9c"]);
const paper = custom(["#8a7a70", "#cbbca4", "#ece0c8", "#fbf4e2", "#ffffff"]);
const grid = custom(["#7a6a78", "#ab9aa0", "#ccbcb8", "#e2d6cc", "#ffffff"]);
const ink = ramp("#7a1a60"), dark = ramp("#3a3044");
function build(t, S) {
  const ph = t * TAU / 48;
  const pen = 24 + Math.sin(ph) * 3 + Math.sin(ph * 3) * 1;
  const A = 22, B = 13;
  S.shadow([1, 2, 0], 31, 14, hx("#8d86a8"));
  S.line_(() => S.box(0, 0, 5, A, B, 5, wood, (x, y, z) => (z > 2.5 && z < 4) ? brass : wood));
  S.line_(() => S.box(0, 0, 10.8, A - 1.6, B - 1.6, 0.8, wood));
  S.line_(() => S.box(2, B + 0.4, 6, 6, 0.6, 2.2, brass));
  // 記録ドラム
  const dx = -8, R = 9.5;
  S.line_(() => S.cyl(dx, 0, 11.5, 14, R + 1, R + 1, brass));
  S.line_(() => S.cyl(dx, 0, 14, 33, R, R, paper, (x, y, z, i, nz) => {
    if (nz > 0.5) return brass;
    const a = Math.atan2(y, x - dx) - ph;
    const w = 24 + Math.sin(a * 2) * 3.6 + Math.sin(a * 5) * 1.4;
    if (Math.abs(z - w) < 1.1) return ink;
    const g = ((a / TAU) % 1 + 1) % 1;
    if ((g * 10) % 1 < 0.11 || (z - 14) % 5 < 0.7) return grid;
    return paper;
  }));
  S.line_(() => S.cyl(dx, 0, 33, 35, R + 0.6, R + 0.6, brass));
  S.line_(() => S.cyl(dx, 0, 35, 38, 2.6, 2, brass));
  // ペン腕と気圧の空盒
  for (let i = 0; i < 4; i++) S.line_(() => S.cyl(13, -2, 11.5 + i * 3, 14 + i * 3, i % 2 ? 4 : 6, i % 2 ? 4 : 6, i % 2 ? dark : brass));
  S.line_(() => S.chain([[13, -2, 23], [13, -2, 31]], 1.4, 1.4, brass));
  S.line_(() => S.chain([[13, -2, 30], [3, 5, (pen + 30) / 2], [dx + 7, 7.8, pen]], 1.1, 1.1, dark));
  S.ball([dx + 6.6, 8, pen], 1.6, ink);
  S.ball([13, -2, 31], 2.2, brass);
  // ガラス箱の枠と反射
  const z0 = 11.5, z1 = 43, a = A - 1.5, b = B - 1.5;
  const frame = hx("#8a4a22"), lite = hx("#f2c450"), ref = hx("#cfeaff"), back = hx("#9a86a0");
  for (const [x, y] of [[-a, b], [a, b], [a, -b]]) S.line_(() => S.chain([[x, y, z0], [x, y, z1]], 0.9, 0.9, brass));
  S.line([-a, -b, z0], [-a, -b, z1], back, 0);
  S.line([-a, -b, z1], [a, -b, z1], frame, 40);
  S.line([-a, -b, z1], [-a, b, z1], frame, 40);
  S.line_(() => S.chain([[-a, b, z1], [a, b, z1], [a, -b, z1]], 1.2, 1.2, brass));
  S.line_(() => S.ball([0, 0, z1 + 2], 2.4, brass));
  S.line([-a, 0, z1], [a, 0, z1], lite, 40);
  const g = Math.floor(t / 2) % 24;
  S.line([2, b, z1 - 4 - g * 0.3], [a - 3, b, z1 - 19 - g * 0.3], ref, 60);
  S.line([8, b, z1 - 3 - g * 0.3], [a - 3, b, z1 - 10 - g * 0.3], ref, 60);
  S.line([a, 5, 24], [a, -5, 36], ref, 60);
  S.tw(t, 20, [-a, b, z1]);
  S.tw(t, 40, [2, B + 1.5, 7]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return barograph_brass_recorder_iso;
},
function(){
const polar_aurora_terrella_iso = (() => {
  // 磁球の極が光る真空テレラ磁気実験器　12fps・48コマ（アイソメトリック立体）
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

OY = 61;
const brass = custom(["#6a3a10", "#a26a1c", "#d0982c", "#f2c450", "#ffec9c"]);
const wood = custom(["#2e1824", "#4e2a30", "#72403a", "#985c46", "#c4885c"]);
const silver = custom(["#3a3e66", "#6a729c", "#a0aaca", "#d6def0", "#ffffff"]);
function build(t, S) {
  const ph = t * TAU / 48;
  const R = 24, cz = 33;
  const c = scr(0, 0, cz), cx = c[0], cy = c[1];
  S.shadow([0, 0, 0], 27, 10, hx("#8d86a8"));
  S.back((x, y) => {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) / R;
    if (d > 1) return 0;
    if (d > 0.93) return dx + dy < 0 ? hx("#8fc4f4") : hx("#3c5ca8");
    if ((dx * 7 + dy * 13 + 400) % 61 === 0) return hx("#9aa8e8");
    const s = dx * 0.6 + dy;
    return s > 12 ? hx("#322a66") : d > 0.7 ? hx("#2a2458") : hx("#201a46");
  });
  S.line_(() => S.cyl(0, 0, 0, 5, 17, 16, wood));
  S.line_(() => S.cyl(0, 0, 5, 9, 11, 9, brass));
  S.line_(() => S.cyl(0, 0, 9, 13, 5, 8, brass));
  S.line_(() => S.cyl(0, 0, 13, 27, 1.6, 1.6, silver));
  S.line_(() => S.ball([0, 0, cz], 10.5, silver, (x, y, z) => Math.abs(z - cz) < 0.8 ? custom(["#242846", "#3c4270", "#6068a0", "#9098c8", "#d0d8f0"]) : silver));
  // オーロラの光輪
  const ring = (z0, rad, cols, seed) => {
    const n = 40;
    for (let k = 0; k < n; k++) {
      const a = k * TAU / n;
      const w = Math.sin(a * 3 + ph * 2 + seed), h = 3 + 2.6 * Math.sin(a * 5 - ph * 3 + seed);
      const r = rad + w * 1.2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, z = z0 + w * 1.4;
      const dir = seed ? -1 : 1;
      S.line([x, y, z], [x * 1.08, y * 1.08, z + dir * h], hx(cols[(k + Math.floor(t / 4)) % 3 === 0 ? 2 : 1]), 1.5);
      const b = a + TAU / n, w2 = Math.sin(b * 3 + ph * 2 + seed), r2 = rad + w2 * 1.2;
      S.line([x, y, z], [Math.cos(b) * r2, Math.sin(b) * r2, z0 + w2 * 1.4], hx(cols[0]), 1.5);
    }
  };
  ring(cz + 10, 9, ["#d8ffd8", "#4cf08a", "#18b070"], 0);
  ring(cz - 9, 9, ["#f4d0ff", "#c064ff", "#7430c8"], 2);
  // ガラスの反射
  S.arc(cx, cy, R - 3, R - 3, Math.PI * 1.08, Math.PI * 1.42, hx("#ffffff"));
  S.arc(cx, cy, R - 5, R - 5, Math.PI * 1.14, Math.PI * 1.32, hx("#bfe0ff"));
  S.arc(cx, cy, R - 3, R - 3, Math.PI * 0.12, Math.PI * 0.3, hx("#7e9ce0"));
  S.arc(cx, cy, R + 1, R + 1, 0, TAU, hx("#251728"));
  S.line_(() => S.cyl(0, 0, 8, 11.5, 13, 12, brass));
  S.tw(t, 6, P(-13, 20, cz + 14));
  S.tw(t, 26, P(8, 12, cz + 3));
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return polar_aurora_terrella_iso;
}
]);
