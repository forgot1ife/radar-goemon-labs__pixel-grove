window.pixelBatch("7561-iso",[
function(){
const pedestrian_underpass_arch_iso = (() => {
  // タイル壁と丸灯が並ぶ地下歩道の入口階段　12fps・48コマ（アイソメトリック立体）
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

OY = 51; K = 0.82;
const tile = custom(["#8a5c40", "#bc8e5c", "#e6c48c", "#fbe6b4", "#fff8dc"]);
const joint = custom(["#6e4a3c", "#94705a", "#bc9872", "#d6b890", "#ecd8b0"]);
const cap = custom(["#162a66", "#24489c", "#3a70d0", "#68a4ee", "#aad4ff"]);
const stone = custom(["#504c6c", "#7a7698", "#aaa6c0", "#d0cee0", "#f0eefa"]);
const dim = custom(["#1c1430", "#2c2244", "#403460", "#5a4c7c", "#7a6c9c"]);
const amber = custom(["#a85818", "#e89828", "#ffcc48", "#ffe884", "#fffbd8"]);
const yellow = ramp("#f4c020");
function build(t, S) {
  const glow = 0.5 - 0.5 * Math.cos(t * TAU / 24);
  S.shadow([0, 2, -4], 30, 14, hx("#8d86a8"));
  // 舗道（階段の開口部は抜く）
  S.line_(() => S.box(0, 3, -4, 19, 17, 4, stone, (x, y, z, i, nz) => {
    if (nz > 0.5) {
      if (Math.abs(x) < 10 && y > -2 && y < 17) return null;
      return ((x + 40) % 9.5 < 0.8 || (y + 40) % 9.5 < 0.8) ? joint : stone;
    }
    return stone;
  }));
  for (let i = 0; i < 6; i++) {
    const y1 = 17 - i * 3.2, z = -1.5 - i * 1.7;
    S.line_(() => S.box(0, y1 - 1.6, z - 4, 10, 1.6, 4, stone, (x, y, zz, h, nz) => nz > 0.5 ? (y > y1 - 0.9 ? yellow : (i > 3 ? dim : stone)) : dim));
  }
  S.line_(() => S.box(0, -4, -6, 10, 2, 6, dim));
  // 入口の建屋
  S.line_(() => S.box(0, -8, 17, 17, 6, 17, tile, (x, y, z, i, nz) => {
    if (nz > 0.5) return tile;
    if (y > -2.4) {
      const ax = Math.abs(x);
      const inArch = z < 17 ? ax < 10.5 : x * x + (z - 17) * (z - 17) < 110;
      if (inArch) {
        const d = Math.hypot(x, z - 17);
        if (d < 2.6 && z > 17) return glow > 0.5 ? amber : joint;
        return z < 6 && Math.abs(z - Math.floor(z / 2) * 2) < 0.8 ? joint : dim;
      }
      const ring = z < 17 ? ax < 12.4 : x * x + (z - 17) * (z - 17) < 154;
      if (ring) return joint;
    }
    const row = Math.floor(z / 4);
    const u = (y > -2.4 ? x : y) + (row % 2) * 3 + 60;
    return (z % 4 < 0.8 || u % 6 < 0.8) ? joint : tile;
  }));
  S.line_(() => S.box(0, -8, 36, 20, 8.5, 2.4, cap));
  S.line_(() => S.box(0, -8, 39.4, 17, 6.5, 1, cap));
  // 丸灯
  for (const x of [-14, 14]) {
    S.line_(() => S.ball([x, -1, 23], 2.6, glow > 0.3 ? amber : joint));
  }
  S.line_(() => S.cyl(0, -8, 40, 42, 2, 2, stone));
  S.line_(() => S.ball([0, -8, 44.5], 4, amber));
  const halo = 7 + Math.round(glow * 2);
  const c = scr(0, -8, 44.5);
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8 + 0.4;
    S.px(c[0] + Math.cos(a) * halo, c[1] + Math.sin(a) * halo, hx("#ffd860"));
  }
  // 手すり
  for (const x of [-11.5, 11.5]) {
    S.line_(() => {
      S.chain([[x, 18, 0], [x, 18, 11]], 1.1, 1.1, cap);
      S.chain([[x, 7, 0], [x, 7, 11]], 1.1, 1.1, cap);
      S.chain([[x, 18, 11], [x, 7, 11], [x, -2, 9]], 1.3, 1.3, cap);
    });
  }
  if (glow > 0.4) {
    for (let k = 0; k < 5; k++) S.line([-7 + k * 0.4, 16 - k * 3.2, -1.4 - k * 1.7], [7 - k * 0.4, 16 - k * 3.2, -1.4 - k * 1.7], hx("#ffd860"), 1);
  }
  S.tw(t, 12, [-14, 0, 25]);
  S.tw(t, 36, [14, 0, 25]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return pedestrian_underpass_arch_iso;
},
function(){
const karst_limestone_pavement_iso = (() => {
  // 深い割れ目が格子状に刻まれた石灰岩盤　12fps・48コマ（アイソメトリック立体）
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

OY = 40; K = 0.86;
const lime = custom(["#6a6488", "#9a96b0", "#c6c4d2", "#e8e8ee", "#ffffff"]);
const lime2 = custom(["#5c567c", "#88849e", "#b4b2c2", "#d8d8e2", "#f8f8ff"]);
const crack = custom(["#1e1630", "#342a48", "#4a4060", "#5e5476", "#746a8c"]);
const soil = ramp("#6e4a34"), moss = ramp("#5a8a38"), fern = ramp("#5cc44c"), fern2 = ramp("#8ee45c"), stem = ramp("#3a8a3a");
function build(t, S) {
  const sway = Math.sin(t * TAU / 48);
  S.shadow([2, 2, -14], 30, 13, hx("#8d86a8"));
  // 土台の地層
  S.line_(() => S.box(0, 0, -10, 19, 19, 4, soil, (x, y, z) => ((Math.floor(x * 0.7) + Math.floor(y * 0.7) + Math.floor(z) + 90) % 7 === 0) ? lime2 : soil));
  S.box(0, 0, -3, 19, 19, 3.2, crack);
  // 石灰岩の割れ残り（格子状の深い溝で区切る）
  const tops = [
    [[[-19, -19], [-7, -19], [-8, -8], [-19, -6]], 6, lime],
    [[[-4.5, -19], [8, -19], [6, -9], [-5.5, -8]], 9, lime2],
    [[[10.5, -19], [19, -19], [19, -5], [8.5, -8]], 5, lime],
    [[[-19, -3.5], [-9, -5.5], [-7, 6], [-19, 7]], 8, lime2],
    [[[-6.5, -5.5], [5, -6.5], [7, 5], [-4.5, 6.5]], 7, lime],
    [[[7.5, -5.5], [19, -2.5], [19, 8], [9.5, 6]], 9, lime2],
    [[[-19, 9.5], [-6.5, 8.5], [-8, 19], [-19, 19]], 6, lime],
    [[[-4, 9], [7, 7.5], [8.5, 19], [-5.5, 19]], 5, lime2],
    [[[9.5, 8.5], [19, 10.5], [19, 19], [11, 19]], 7, lime]
  ];
  for (const [pts, h, m] of tops) {
    S.line_(() => S.xy(0, h, pts, m, (x, y, z, i, nz) => {
      if (nz > 0.5) {
        const k = (Math.floor(x + 30) * 13 + Math.floor(y + 30) * 29) % 47;
        if (k === 0) return lime2 === m ? lime : lime2;
        if (Math.abs((x + y * 0.4 + 60) % 13 - 6) < 0.45 && k % 3 === 0) return lime2;
        return m;
      }
      return z < h - 4 && (Math.floor(x * 0.8 + y * 0.8 + 60) % 4 === 0) ? crack : m;
    }));
  }
  // 割れ目から出る若いシダ
  const frond = (bx, by, dx, dy, h, ph) => {
    const w = Math.sin(t * TAU / 48 + ph) * 1.6;
    const pt = k => [bx + dx * k + w * k * k * 0.7, by + dy * k - w * k * k * 0.7, 2 + Math.sin(k * 2.2) * h];
    S.line_(() => S.chain([pt(0), pt(0.35), pt(0.7), pt(1)], 0.8, 0.6, stem));
    for (let i = 1; i <= 4; i++) {
      const k = i / 4.4, p = pt(k), r = 3 - i * 0.4;
      const l = Math.hypot(dx, dy), ox = -dy / l, oy = dx / l;
      for (const s of [-1, 1]) S.line_(() => S.ell(p[0] + ox * s * r * 0.8, p[1] + oy * s * r * 0.8, p[2] + 0.4, r * 0.8, r * 0.8, 1, i > 2 ? fern2 : fern));
    }
    S.ball(pt(1), 1.3, fern2);
  };
  frond(-7, 7.5, -9, 7, 16, 0);
  frond(-7, 7.5, 2, -11, 18, 1.2);
  frond(8, -7, 9, -4, 15, 2.6);
  frond(8, 7, 3, 10, 12, 4);
  frond(8, 7, 11, 1, 10, 5);
  for (const p of [[-6, 7], [8, -7], [8, 7], [-7, -6]]) S.ball([p[0], p[1], 1], 2, moss);
  S.tw(t, 14, [-12, -12, 9]);
  S.tw(t, 34, [2, 0, 9]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return karst_limestone_pavement_iso;
},
function(){
const bg_music_box_workshop_iso = (() => {
  // 真鍮の歯車と小箱が並ぶオルゴール工房　12fps・48コマ（アイソメトリック立体）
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

OY = 48; K = 0.78;
const wall = custom(["#3c1c24", "#5a2c2a", "#7c4030", "#9a5838", "#bc7848"]);
const floor = custom(["#4a2418", "#6e3a20", "#94562c", "#b8763c", "#dc9c58"]);
const plank = ramp("#c8884a"), brass = custom(["#6a3a10", "#a26a1c", "#d0982c", "#f2c450", "#ffec9c"]);
const red = ramp("#d8403c"), blue = ramp("#3a74d0"), green = ramp("#3aa058"), ivory = ramp("#f0e4c8", 0.3), dark = ramp("#4a3048");
const sun = custom(["#d8701c", "#f4a030", "#ffc850", "#ffe488", "#fff8d0"]);
function build(t, S) {
  const a = t * TAU / 48 / 8;
  const H = 22;
  // 床と二面の壁
  S.line_(() => S.box(0, 0, -2, H, H, 2, floor, (x, y, z, i, nz) => nz > 0.5 && ((y + 40) % 6 < 0.9 || (x + Math.floor((y + 40) / 6) * 7 + 60) % 17 < 0.9) ? wall : floor));
  S.line_(() => S.box(-H + 1, 0, 16, 1, H, 16, wall, (x, y, z) => ((y + 60) % 7 < 0.8) ? floor : (z < 2 ? plank : wall)));
  S.line_(() => S.box(0, -H + 1, 16, H, 1, 16, wall, (x, y, z) => ((x + 60) % 7 < 0.8) ? floor : (z < 2 ? plank : wall)));
  // 左の壁の丸窓
  const disc = (x0, x1, cy, cz, r, m, pat) => S.yz(x0, x1, circle(cy, cz, r, r, 20), m, pat);
  S.line_(() => disc(-H + 2, -H + 2.6, 6, 22, 8.5, plank));
  S.line_(() => disc(-H + 2.6, -H + 3, 6, 22, 6.6, sun, (x, y, z) => Math.abs(y - 6) < 0.6 || Math.abs(z - 22) < 0.6 ? plank : sun));
  // 右の壁の大歯車
  const gear = (cx, cz, r, teeth, ang, y0, m) => {
    S.line_(() => S.grp(() => {
      S.xz(y0, y0 + 1.6, circle(cx, cz, r, r, 20), m, (x, y, z) => {
        const d = Math.hypot(x - cx, z - cz);
        if (d < r * 0.22) return dark;
        if (d > r * 0.42 && d < r * 0.72 && Math.cos((Math.atan2(z - cz, x - cx) - ang) * 4) > -0.35) return null;
        return m;
      });
      for (let k = 0; k < teeth; k++) {
        const b = ang + k * TAU / teeth, w = Math.PI / teeth * 0.55;
        S.xz(y0, y0 + 1.6, [[cx + Math.cos(b - w) * (r - 0.6), cz + Math.sin(b - w) * (r - 0.6)], [cx + Math.cos(b - w * 0.6) * (r + 2), cz + Math.sin(b - w * 0.6) * (r + 2)], [cx + Math.cos(b + w * 0.6) * (r + 2), cz + Math.sin(b + w * 0.6) * (r + 2)], [cx + Math.cos(b + w) * (r - 0.6), cz + Math.sin(b + w) * (r - 0.6)]], m);
      }
    }));
  };
  gear(-7, 21, 8, 8, a, -H + 2, brass);
  gear(6.5, 15, 4.6, 8, -a - 0.2, -H + 2, dark);
  // 右の壁の棚と小箱
  S.line_(() => S.box(12, -H + 5, 22, 9, 3, 0.9, plank));
  const mbox = (x, y, z, w, m) => {
    S.line_(() => S.box(x, y, z + 2.2, w, w * 0.8, 2.2, m, (px_, py_, pz) => Math.abs(pz - z - 2.6) < 0.6 ? brass : m));
    S.line_(() => S.box(x, y, z + 5, w + 0.3, w * 0.8 + 0.3, 0.7, m));
  };
  mbox(6, -H + 5, 23, 2.6, red);
  mbox(12.5, -H + 5, 23, 2.6, blue);
  mbox(18.5, -H + 5, 23, 2.2, green);
  // 左の壁の棚
  S.line_(() => S.box(-H + 4.5, -10, 12, 2.6, 8, 0.9, plank));
  mbox(-H + 4.5, -14, 13, 2.4, blue);
  mbox(-H + 4.5, -7, 13, 2.4, red);
  // 作業台と開いたオルゴール
  for (const [x, y] of [[-3, -3], [13, -3], [-3, 9], [13, 9]]) S.line_(() => S.box(x, y, 3.5, 1.2, 1.2, 3.5, wall));
  S.line_(() => S.box(5, 3, 8, 10, 8, 1.2, plank));
  S.line_(() => S.box(3, 3, 12, 5, 4.5, 2.8, red, (x, y, z, i, nz) => nz > 0.5 ? (Math.abs(x - 3) < 4 && Math.abs(y - 3) < 3.5 ? dark : brass) : (Math.abs(z - 12) < 0.8 ? brass : red)));
  S.line_(() => S.box(-2.6, 3, 18.5, 0.8, 4.5, 4.2, red, (x, y, z) => x > -2.4 && Math.abs(y - 3) < 3.4 && Math.abs(z - 18.5) < 3 ? ivory : red));
  S.line_(() => S.cyl(3, 3, 14.5, 17, 1.6, 1.6, brass, (x, y, z) => Math.sin(Math.atan2(y - 3, x - 3) * 6 + t * TAU / 8) > 0.6 ? ivory : brass));
  S.line_(() => S.ball([3, 3, 18.5], 1.4, ivory));
  mbox(12, 7, 9.2, 2, green);
  S.line_(() => S.cyl(11, -1, 9.2, 10.4, 2.6, 2.6, brass, (x, y, z, i, nz) => nz > 0.5 && Math.hypot(x - 11, y + 1) < 1 ? dark : brass));
  // 浮かぶ音符
  const note = (p, c) => {
    const s = scr(p[0], p[1], p[2]);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [1, -1], [1, -2], [1, -3], [1, -4], [2, -4], [3, -3]]) S.px(s[0] + dx, s[1] + dy, c);
  };
  for (let k = 0; k < 2; k++) {
    const q = (t + k * 24) % 48;
    if (q < 42) note([2 + Math.sin(q * TAU / 24) * 3 + k * 4, 6 - k * 6, 19 + q * 0.42], hx(k ? "#8ff0ff" : "#fff07a"));
  }
  S.tw(t, 16, [-14, -H + 4, 28]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return bg_music_box_workshop_iso;
},
function(){
const ui_game_pet_whistle_iso = (() => {
  // 音符が飛び出し相棒を呼ぶペット口笛ボタンUI　12fps・48コマ（アイソメトリック立体）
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

OY = 70; OX = 41;
const orange = custom(["#8a2c14", "#c4501a", "#f07c20", "#ffa838", "#ffd478"]);
const rimc = custom(["#6e3a10", "#a86a18", "#dc9c24", "#ffcc48", "#fff098"]);
const silver = custom(["#43466c", "#727aa4", "#aab4d0", "#dce4f6", "#ffffff"]);
const hole = ramp("#3a3050"), cord = ramp("#3a8ae0");
function build(t, S) {
  const q = t % 24;
  const pop = Math.sin(q / 24 * Math.PI);
  const wob = Math.sin(t * TAU / 12) * (q < 12 ? 0.12 : 0.04);
  const cz = 30, R = 26;
  // 軸が手前を向く円盤（円柱を寝かせる）
  const disc = (y0, y1, r, m, pat) => {
    S.rot(Rx(-Math.PI / 2), [0, 0, cz]);
    S.cyl(0, 0, cz + y0, cz + y1, r, r, m, pat && ((x, ly) => pat(x, 0, cz - ly)));
    S.end();
  };
  S.line_(() => disc(-7, 0, R, rimc));
  S.line_(() => disc(0, 1.6, R - 3.5, orange, (x, y, z) => {
    const d = Math.hypot(x, z - cz), a = Math.atan2(z - cz, x);
    if (d > 20 && d < 22 && a > 1.7 && a < 2.9) return rimc;
    return orange;
  }));
  // 笛（立体の筒と吹き口）
  S.rot(Ry(wob), [0, 6, cz - 2]);
  const wx = -4, wz = cz - 5;
  S.line_(() => S.xz(2, 9, circle(wx, wz, 9, 9, 22), silver));
  S.line_(() => S.xz(2, 9, [[wx, wz + 9], [wx + 19, wz + 9], [wx + 19, wz + 2.5], [wx + 7, wz + 2]], silver));
  S.line_(() => S.xz(9, 9.8, circle(wx, wz, 4, 4, 14), hole));
  S.line_(() => S.ball([wx - 1, 10, wz + 1], 2, silver));
  S.line_(() => S.box(wx + 7, 5.5, wz + 9.6, 3, 2, 0.8, hole));
  S.line_(() => S.chain([[wx - 7, 6, wz + 5], [wx - 11, 8, wz + 10], [wx - 7, 6, wz + 13], [wx - 3, 5, wz + 9]], 1, 1, cord));
  S.end();
  // 飛び出す肉球と音符（手前に浮かぶ記号なので画面向きの小さなドット絵）
  const icon = (x, y, rows, pal) => {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const ch = rows[j][i];
      if (ch !== ".") S.px(x + i, y + j, pal[ch]);
    }
  };
  const o = scr(0, 1.6, cz), lift = Math.round(pop * 3);
  icon(o[0] - 18, o[1] - 24 - lift, [
    "....KK...KK....",
    "...KPPK.KPPK...",
    ".KKKPPK.KPPKKK.",
    "KPPKKK...KKKPPK",
    "KPPK.KKKKK.KPPK",
    ".KK.KPPPPPK.KK.",
    "...KPPPPPPPK...",
    "..KPPPPPPPPPK..",
    "..KPPPPKPPPPK..",
    "...KKKK.KKKK..."
  ], { K: hx("#5a1c34"), P: hx("#fff0ea") });
  icon(o[0] + 11 + Math.round(pop * 2), o[1] - 17 - lift * 2, [
    "......KK.....",
    "......KWK....",
    "......KWWK...",
    "......KWKWK..",
    "......KWKKWK.",
    "......KWK.KWK",
    "......KWK.KWK",
    "......KWK..K.",
    "..KKKKKWK....",
    ".KWWWWWWK....",
    "KWWWWWWWK....",
    "KWWWWWWK.....",
    ".KKWWKK......",
    "...KK........"
  ], { K: hx("#4a1c10"), W: hx("#fff6b0") });
  // 呼び声の波
  const c = scr(wx + 20, 6, wz + 5);
  if (q < 18) {
    const r = 3 + q * 0.45;
    S.arc(c[0], c[1], r, r, -0.6, 0.6, hx("#fff6c0"));
    if (q > 5) S.arc(c[0], c[1], r - 4, r - 4, -0.6, 0.6, hx("#ffffff"));
  }
  const g = scr(0, 1.6, cz);
  S.arc(g[0] - 1, g[1], 19, 22, Math.PI * 1.22, Math.PI * 1.38, hx("#ffe8b0"));
  S.tw(t, 4, [18, 1, cz + 18]);
  S.tw(t, 20, [-20, 1, cz - 8]);
  S.tw(t, 36, [6, 10, wz + 5]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return ui_game_pet_whistle_iso;
},
function(){
const snow_groomer_tracks_iso = (() => {
  // 雪面を綺麗に整える赤いゲレンデ圧雪車　12fps・48コマ（アイソメトリック立体）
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

OY = 49; K = 0.7;
const red = custom(["#5a0c24", "#981a2c", "#d8322c", "#f86048", "#ffa080"]);
const black = custom(["#17101f", "#261e34", "#3c3450", "#58506c", "#7a728c"]);
const snow = custom(["#7a86b8", "#aab8de", "#d4e0f6", "#f0f6ff", "#ffffff"]);
const groove = custom(["#6874a8", "#94a2cc", "#bccae8", "#d8e4fa", "#eef4ff"]);
const steel = custom(["#3c4060", "#686e90", "#9ca4c0", "#ccd4e8", "#ffffff"]);
const glass = custom(["#1c3468", "#2c5898", "#4a90cc", "#8cccf0", "#e0f8ff"]);
const lamp = custom(["#b86c10", "#f0a018", "#ffd030", "#fff078", "#ffffe0"]);
function build(t, S) {
  const scroll = t * 0.5;
  S.line_(() => S.box(-1, 0, -3, 29, 16, 3, snow, (x, y, z, i, nz) => nz > 0.5 && x < -20 && Math.abs(y) < 16 && ((y + 40) % 4 < 1.4) ? groove : snow));
  // キャタピラ
  const trackPts = [[-17, 0], [17, 0], [21, 4], [18, 10], [-18, 10], [-21, 4]];
  for (const y of [-11, 11]) {
    S.line_(() => S.xz(y - 4, y + 4, trackPts, black, (x, yy, z, i, nz) => {
      const u = ((x - scroll * (z < 3 ? -1 : 1)) % 4 + 40) % 4;
      if (yy > y + 3.4) {
        if (z > 2.2 && z < 7.8) {
          for (const wx of [-13, -4.3, 4.3, 13]) {
            const d = Math.hypot(x - wx, z - 5);
            if (d < 1.2) return black;
            if (d < 3.4) return steel;
          }
          return black;
        }
        return u < 2 ? steel : black;
      }
      return u < 1.6 ? steel : black;
    }));
  }
  S.line_(() => S.box(-2, 0, 13, 17, 12, 3, red, (x, y, z) => Math.abs(z - 12.5) < 0.6 ? steel : red));
  S.line_(() => S.xz(-9, 9, [[6, 16], [17, 16], [13, 22], [6, 22]], red, (x, y, z, i, nz) => nz > 0.5 && ((y + 20) % 3 < 1) && x < 12 ? black : red));
  // 運転席
  S.line_(() => S.box(-5, 0, 24, 10, 10, 8, red, (x, y, z, i, nz) => {
    if (nz > 0.5) return red;
    const u = y > 9.6 ? x + 5 : y;
    if (z > 20 && z < 30.4 && Math.abs(u) < 8.4) {
      if (Math.abs(u) < 0.7) return red;
      const s = u * 0.7 + z - 18 - (t % 48);
      return s + 30 > 0 && ((s + 48) % 48) < 2.5 ? snow : glass;
    }
    return red;
  }));
  S.line_(() => S.box(-5, 0, 33.4, 11, 11, 1.4, red));
  S.line_(() => S.cyl(-5, 0, 34.8, 36, 3.4, 3.4, black));
  S.line_(() => S.cyl(-5, 0, 36, 40, 2.6, 2, lamp));
  S.line_(() => S.cyl(-13, -8, 16, 30, 1.8, 1.8, steel));
  S.ball([-13, -8, 30.5], 2.1, black);
  const lc = scr(-5, 0, 38);
  const beam = t * TAU / 16;
  for (let k = 0; k < 2; k++) {
    const b = beam + k * Math.PI, len = Math.abs(Math.cos(b)) * 9 + 3;
    if (Math.sin(b) > -0.4) for (let i = 4; i < len; i += 1) S.px(lc[0] + Math.sign(Math.cos(b)) * i, lc[1] - Math.round(i * 0.25), hx(i < 7 ? "#fff6a0" : "#f4b820"));
  }
  // 排雪ブレード
  S.line_(() => S.chain([[16, 6, 10], [26, 6, 6]], 1.4, 1.4, black));
  S.line_(() => S.chain([[16, -6, 10], [26, -6, 6]], 1.4, 1.4, black));
  S.line_(() => S.grp(() => {
    for (const q of [[[26, 0.5], [31, 0.5], [28.5, 4], [25.5, 4]], [[25.5, 4], [28.5, 4], [28.5, 8], [25.5, 8]], [[25.5, 8], [28.5, 8], [30.5, 12], [28.5, 12]]]) S.xz(-17, 17, q, steel, (x, y, z) => z > 9.5 ? red : steel);
  }));
  S.line_(() => S.ell(31, 2, 1, 4, 13, 3, snow));
  // 後ろの整地機
  S.line_(() => S.chain([[-18, 0, 9], [-25, 0, 7]], 1.6, 1.6, black));
  S.line_(() => S.box(-27, 0, 5, 3.4, 15, 2.6, red, (x, y) => (y + 40) % 5 < 1 ? black : red));
  S.line_(() => S.chain([[-27, -13, 2], [-27, 13, 2]], 1.8, 1.8, black));
  for (let k = 0; k < 7; k++) {
    const q = (t + k * 7) % 16;
    S.glint([31 + q * 0.5, -12 + k * 4, 4 + q * 0.6 - q * q * 0.02], hx("#ffffff"));
  }
  S.tw(t, 8, [5, 10.5, 30]);
  S.tw(t, 30, [28, 14, 11]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return snow_groomer_tracks_iso;
},
function(){
const japanese_indigo_dye_house_iso = (() => {
  // 藍染めの暖簾と干し布が揺れる紺屋の工房　12fps・48コマ（アイソメトリック立体）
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

OY = 50; K = 0.78;
const plaster = custom(["#6c5c6c", "#a0909a", "#d4c8c0", "#f0e8da", "#fffbf0"]);
const board = custom(["#17121f", "#262038", "#383050", "#4c4466", "#675f80"]);
const tile = custom(["#2a2c48", "#43476a", "#636a90", "#8c96b8", "#bcc6e0"]);
const wood = ramp("#96582c"), stone = ramp("#9a96ac"), earth = ramp("#b4885c");
const indigo = custom(["#101a4c", "#1c2f7c", "#2a4cb0", "#4478d8", "#80b4f4"]);
const white = ramp("#e8f0ff", 0.35), liquid = ramp("#1c2a78");
function build(t, S) {
  const ph = t * TAU / 48;
  S.line_(() => S.box(0, 0, -3, 22, 22, 3, earth, (x, y, z, i, nz) => nz > 0.5 && (Math.floor(x + 40) * 7 + Math.floor(y + 40) * 11) % 23 === 0 ? stone : earth));
  // 母屋
  S.line_(() => S.box(-8, -7, 13, 12, 13, 13, plaster, (x, y, z) => {
    const front = y > 5.6;
    const u = front ? x + 8 : y + 7;
    if (z < 2) return stone;
    if (front) {
      if (Math.abs(u) < 8.5 && z < 20) return board;
      if (Math.abs(u) < 9.8 && z < 21.3) return wood;
    }
    if (z < 14) return (u + 40) % 3.2 < 0.8 ? tile : board;
    if (!front && Math.abs(u) < 4 && z > 16 && z < 22) return (u + 40) % 2.2 < 0.8 ? board : liquid;
    return Math.abs(z - 14.5) < 0.6 ? wood : plaster;
  }));
  // 瓦屋根（棟はx方向）
  const roof = (x, y, z) => {
    if (x > 6.2) return plaster;
    return ((x + 40) % 4 < 1.1) ? board : tile;
  };
  S.line_(() => S.yz(-22, 7, [[-22, 25], [8, 25], [-7, 37]], tile, roof));
  S.line_(() => S.chain([[-23, -7, 37], [8, -7, 37]], 1.8, 1.8, board));
  S.line_(() => S.chain([[7, -22, 25], [7, -7, 37], [7, 8, 25]], 1.2, 1.2, board));
  // 暖簾（3枚に割れて波打つ）
  for (let k = 0; k < 3; k++) {
    const x0 = -16.5 + k * 5.8;
    for (let j = 0; j < 4; j++) {
      const w = Math.sin(ph * 2 - j * 0.9 + k * 0.8) * j * 0.45;
      S.grp(() => S.box(x0 + 2.6, 7.4 + w, 20 - j * 2.4, 2.6, 0.7, 1.3, indigo, (x, y, z) => (k === 1 && Math.hypot(x - x0 - 2.6, z - 16) < 2) ? white : indigo), "noren" + k);
    }
  }
  S.line_(() => S.chain([[-18, 7.4, 22], [2, 7.4, 22]], 0.9, 0.9, wood));
  // 物干しと藍の反物
  for (const y of [-17, 17]) {
    S.line_(() => S.chain([[15, y, 0], [15, y, 36]], 1.3, 1.3, wood));
    S.ball([15, y, 37], 1.8, wood);
  }
  S.line_(() => S.chain([[15, -19, 34], [15, 19, 34]], 1.1, 1.1, wood));
  for (let k = 0; k < 3; k++) {
    const y = -10.5 + k * 10;
    const len = [24, 29, 21][k];
    for (let j = 0; j < 7; j++) {
      const z1 = 34 - j * len / 7, w = Math.sin(ph - j * 0.75 + k * 1.3) * j * 0.55;
      S.grp(() => S.box(15 + w, y, z1 - len / 14, 0.8, 4, len / 14 + 0.3, indigo, (x, yy, z) => {
        const d = z - 34 + len;
        if (k === 1 && Math.abs((yy - y) * 1 + 0) + Math.abs(z - 21) < 3.2 && Math.abs(yy - y) + Math.abs(z - 21) > 1.6) return white;
        if (k !== 1 && d > 3 && d < 5) return white;
        return indigo;
      }));
    }
  }
  // 藍甕
  S.line_(() => S.tube(3, 15, 0, 7, 4.6, 5.6, 1.4, 5, liquid, (x, y, z, i) => i ? (i && z < 5.5 ? indigo : board) : (Math.abs(z - 4) < 0.7 ? tile : liquid)));
  S.tw(t, 6, [3, 15, 8]);
  S.tw(t, 28, [15, 0, 37]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return japanese_indigo_dye_house_iso;
},
function(){
const origami_crane_talisman_fan_iso = (() => {
  // 金箔の折り鶴模様が輝く陰陽師の儀式鉄扇　12fps・48コマ（アイソメトリック立体）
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

OY = 58;
const navy = custom(["#0e1244", "#18246a", "#26388e", "#3a56b4", "#6a8ce0"]);
const navy2 = custom(["#0a0c34", "#121a52", "#1c2a70", "#2c428e", "#5070c0"]);
const gold = custom(["#7a4410", "#b47a1c", "#e8ac2c", "#ffd858", "#fff6b8"]);
const iron = custom(["#0f0c18", "#1f1a2c", "#342e46", "#524a66", "#8a82a0"]);
const red = custom(["#5a0a22", "#96162e", "#d02c34", "#f4604a", "#ffa080"]);
const CRANE = [[-1, 22, -17, 30, -6, 17], [1, 22, 17, 30, 6, 17], [-6, 18, 6, 18, 0, 25], [-4, 19, 4, 19, 0, 13], [-1, 23, 2, 23, -4, 31], [-4, 31, -2.5, 29, -8, 28]];
function build(t, S) {
  const open = 1.2 + Math.sin(t * TAU / 48) * 0.09;
  const cz = 17, R = 33, r0 = 10, n = 12;
  const sh = (t / 48) * 90 - 45;
  S.shadow([0, 0, -2], 17, 7, hx("#8d86a8"));
  const at = (a, r) => [Math.sin(a) * r, cz + Math.cos(a) * r];
  // 鶴と雲（扇面上の座標 u=x, z）
  const face = (x, y, z) => {
    const d = Math.sqrt(x * x + (z - cz) * (z - cz));
    if (d > R - 2.2) return gold;
    for (const c of [[-19, 15], [19, 15], [-11, 9], [12, 10]]) {
      const ex = (x - c[0]) * 0.7, ez = (z - cz - c[1]) * 1.5, e = ex * ex + ez * ez;
      if (e < 11.5 && e > 4 && z - cz > c[1] - 1) return gold;
    }
    return null;
  };
  // 扇面：1枚ごとに前後へ折り返して山折り・谷折りを作る
  for (let i = 0; i < n; i++) {
    const a0 = -open + i * 2 * open / n, a1 = a0 + 2 * open / n;
    const v = i % 2 ? 0.8 : -0.4;
    S.grp(() => S.face(v - 1, v + 1, [at(a0, r0 + 3), at(a0, R), at(a1, R), at(a1, r0 + 3)], i % 2 ? navy : navy2,
      (x_, y_, z) => face(x_ - y_, 0, z) || (i % 2 ? navy : navy2)), "f" + i);
  }
  // 扇の下半分の骨
  for (let i = 0; i <= n; i += 3) {
    const a = -open + i * 2 * open / n;
    const q = at(a, r0 + 6);
    S.line_(() => S.chain([P(0, 1, cz), P(q[0], 1, q[1])], 1, 1, iron));
  }
  // 扇面から浮かせた金箔の折り鶴
  const shine = custom(["#e8ac2c", "#ffd858", "#fff6b8", "#ffffe8", "#ffffff"]);
  S.line_(() => S.grp(() => {
    for (const c of CRANE) S.face(2, 3.4, [[c[0] * 1.12, cz + c[1] * 1.05 - 0.5], [c[2] * 1.12, cz + c[3] * 1.05 - 0.5], [c[4] * 1.12, cz + c[5] * 1.05 - 0.5]], gold, (x, y, z) => {
      const d = (x - y) + (z - cz) - sh;
      return d > 0 && d < 5 ? shine : gold;
    });
  }));
  for (const s of [-1, 1]) {
    const q = at(s * open, R + 1);
    S.line_(() => S.chain([P(0, 3, cz), P(q[0], 3, q[1])], 2.1, 1.8, iron));
    const m = at(s * open, R * 0.72);
    S.ball(P(m[0], 5, m[1]), 1.1, gold);
  }
  S.line_(() => S.ball(P(0, 4.5, cz), 3.2, gold));
  // 房
  const sw = Math.sin(t * TAU / 48 - 1) * 2.6;
  S.line_(() => S.chain([P(0, 6, cz - 2), P(sw * 0.5, 7, cz - 8)], 0.8, 0.8, red));
  S.line_(() => S.ball(P(sw * 0.5, 7, cz - 9), 2.2, gold));
  S.line_(() => S.chain([P(sw * 0.6, 7, cz - 11), P(sw, 7, cz - 17)], 1.8, 3.2, red));
  S.tw(t, 4, P(-20, 6, cz + 25));
  S.tw(t, 20, P(1, 6, cz + 22));
  S.tw(t, 36, P(22, 6, cz + 20));
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return origami_crane_talisman_fan_iso;
},
function(){
const snow_berry_white_twig_iso = (() => {
  // 真珠のような白い丸実が連なる雪晃木の小枝　12fps・48コマ（アイソメトリック立体）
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

OY = 68; K = 0.93;
const bark = custom(["#35121c", "#58202a", "#823636", "#a85440", "#d08058"]);
const leaf = custom(["#0c2c30", "#144438", "#216440", "#348a4c", "#6cc068"]);
const vein = custom(["#216440", "#348a4c", "#58ac58", "#80cc70", "#b4e890"]);
const berry = custom(["#5c5890", "#8c92c0", "#c0c8e4", "#eef2fc", "#ffffff"]);
const cal = ramp("#8a4a3a");
function build(t, S) {
  const ph = t * TAU / 48;
  const sway = k => Math.sin(ph - k * 1.3) * k * 2.2;
  const pt = (u, v, z) => P(u + sway(z / 56), v, z);
  S.shadow([0, 0, 0], 15, 5, hx("#8d86a8"));
  const stem = (list, r0, r1) => S.line_(() => S.chain(list.map(p => pt(p[0], p[1], p[2])), r0, r1, bark));
  stem([[4, 0, 1], [1, 0, 13], [-3, 0, 25], [0, 0, 39], [3, 0, 52]], 2.4, 1);
  stem([[-1, 0, 17], [-13, 2, 23], [-22, 4, 33]], 1.5, 0.9);
  stem([[-2, 0, 27], [10, 3, 31], [20, 5, 40]], 1.5, 0.9);
  stem([[-1, 0, 36], [-10, -2, 44], [-15, -2, 52]], 1.2, 0.8);
  const leafAt = (u, v, z, ang, len, k) => {
    const p = pt(u, v, z);
    const flut = Math.sin(ph * 2 + k) * 0.12;
    const du = Math.cos(ang), dz = Math.sin(ang);
    S.rot(Raxis(du / 2 + 0.01, -du / 2, dz, 0.35 + flut), p);
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14, x = (Math.cos(a) + 1) * len / 2, y = Math.sin(a) * len * 0.34 * (1 - Math.max(0, Math.cos(a)) * 0.2);
      pts.push([u + sway(z / 56) + (x * du - y * dz) * 1.25, z + (x * dz + y * du) * 1.25]);
    }
    const bu = u + sway(z / 56);
    S.line_(() => S.face(v - 0.8, v + 0.4, pts, leaf, (x, y, zz) => {
      const q = (x - y - bu) * dz * -1 + (zz - z) * du;
      return Math.abs(q) < 0.75 ? vein : q > 0 ? leaf : custom(["#08222a", "#103630", "#1a5238", "#287044", "#54a45c"]);
    }));
    S.end();
  };
  leafAt(-22, 3, 33, 2.4, 13, 0);
  leafAt(-13, 1, 23, 3.5, 13, 1);
  leafAt(20, 4, 40, 0.9, 13, 2);
  leafAt(10, 2, 31, -0.45, 14, 3);
  leafAt(3, -1, 52, 1.5, 12, 4);
  leafAt(-15, -3, 52, 2.0, 11, 5);
  leafAt(1, -2, 40, 0.5, 13, 6);
  leafAt(0, -1, 14, -0.1, 12, 1.5);
  const cluster = (u, v, z, list) => {
    for (const d of list) {
      const p = pt(u + d[0], v + d[1], z + d[2]);
      S.line_(() => S.ball(p, d[3] * 0.86, berry));
      S.glint([p[0] - 0.4, p[1] + 1, p[2] + d[3] * 0.7], hx("#ffffff"));
      S.line(pt(u + d[0] + 0.3, v + d[1] + d[3], z + d[2] - 0.8), pt(u + d[0] + 0.3, v + d[1] + d[3], z + d[2] - 0.8), hx("#8a4a3a"), 1.5);
    }
  };
  cluster(-20, 6, 31, [[0, 0, 0, 3.8], [5.5, 1, -2.5, 3.4], [1, 1, -6.5, 3.2], [6, -1, 3.5, 2.8]]);
  cluster(17, 7, 36, [[0, 0, 0, 3.8], [-6, 1, -1.5, 3.4], [-2, 2, -6, 3.4], [2, 0, 6, 2.8]]);
  cluster(0, 4, 46, [[0, 0, 0, 3.6], [5.5, 0, 2.5, 3.2], [1, 1, 6.5, 3]]);
  cluster(-10, 2, 42, [[0, 0, 0, 3.2], [-4, 1, 4.5, 2.8]]);
  cluster(3, 5, 19, [[0, 0, 0, 3.6], [-5.5, 1, -2, 3], [0, 1, -6, 2.8]]);
  S.tw(t, 8, pt(-20, 10, 34));
  S.tw(t, 24, pt(16, 11, 39));
  S.tw(t, 40, pt(0, 8, 49));
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return snow_berry_white_twig_iso;
},
function(){
const stained_glass_grozer_iso = (() => {
  // 色ガラスの端をかじり整える青い平ペンチ　12fps・48コマ（アイソメトリック立体）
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
const blue = custom(["#101c5c", "#1c3490", "#2c58cc", "#4a8cf0", "#a0d0ff"]);
const steel = custom(["#3a3e64", "#666e98", "#9ca4c4", "#d0d8ec", "#ffffff"]);
const steel2 = custom(["#2c2e4e", "#4c5278", "#767ea4", "#a8b0cc", "#e0e6f4"]);
const glass = custom(["#1a5c9c", "#2c90cc", "#58c4ec", "#a8ecff", "#ffffff"]);
const gleam = custom(["#58c4ec", "#a8ecff", "#e0faff", "#ffffff", "#ffffff"]);
function build(t, S) {
  const q = t % 24;
  const bite = q < 6 ? q / 6 : q < 10 ? 1 : q < 16 ? (16 - q) / 6 : 0;
  const a = 0.21 - bite * 0.16;
  S.shadow([0, 0, 0], 23, 7, hx("#8d86a8"));
  const py = 33;
  // 支点を中心に回した扇面座標
  const rot = (u, z, ang) => [u * Math.cos(ang) - (z - py) * Math.sin(ang), py + u * Math.sin(ang) + (z - py) * Math.cos(ang)];
  for (const s of [1, -1]) {
    // s=1：左の顎（平ら）と右の握り、s=-1：右の顎（丸い）と左の握り
    const ang = s * a;
    const v = s > 0 ? 1.5 : -1.5;
    const pts = l => l.map(p => rot(p[0] * s, p[1], ang));
    const solid = (l, m, pat) => S.face(v - 1.8, v + 1.8, pts(l), m, pat);
    const jawm = s > 0 ? steel : steel2;
    if (s > 0) S.line_(() => solid([[-7.5, 37], [-7.5, 57], [-3.5, 59], [-0.6, 57], [-0.6, 37]], jawm, (x, y, z) => ((Math.floor(z) % 3 === 0) && z > 46) ? steel2 : jawm));
    else S.line_(() => S.chain(pts([[-3.6, 37], [-7, 45], [-7, 52], [-4, 57], [-1.5, 58]]).map(p => P(p[0], v, p[1])), 2.8, 1.8, steel));
    S.line_(() => solid([[-6, 30], [-6.5, 38], [-0.5, 39], [4, 34], [2, 29]], jawm));
    const h = [[1, 31], [7, 22], [10, 13], [11, 4]].map(p => rot(p[0] * s, p[1], ang));
    S.line_(() => S.chain([P(h[0][0], v, h[0][1]), P(h[1][0], v, h[1][1])], 2.3, 2.3, steel));
    S.line_(() => S.chain([h[1], h[2], h[3]].map(p => P(p[0], v, p[1])), 3.7, 3.4, blue));
    const e = rot(11.3 * s, 3, ang);
    S.line_(() => S.ball(P(e[0], v, e[1]), 3.6, blue));
    S.line([...P(rot(8 * s, 20, ang)[0] - 1.6, v + 5, rot(8 * s, 20, ang)[1])], [...P(rot(10.6 * s, 7, ang)[0] - 1.6, v + 5, rot(10.6 * s, 7, ang)[1])], hx("#a0d0ff"), 3);
  }
  S.line_(() => S.xz(-3, 5, circle(0, py, 4.6, 4.6, 16), steel));
  S.line_(() => S.ball([0, 5, py], 2.4, steel2));
  // 咥えられた青いガラス片
  const g = [[-17, 57], [-2, 55], [2, 62], [-5, 68], [-15, 66]];
  S.face(-0.8, 0.8, g, glass, (x, y, z) => {
    const s = (x - y) + z - 20 - (t % 48) * 1.4;
    const u = x - y;
    return ((s + 60) % 34) < 3.5 ? gleam : Math.abs(u + z - 56) < 0.7 ? gleam : glass;
  });
  if (bite > 0.9) {
    for (const d of [[-6, 63], [-2, 66], [2, 62], [-10, 66]]) S.glint(P(d[0], 4, d[1]), hx("#8fe8ff"));
    S.star(P(-3, 6, 57), 3, hx("#8fe8ff"));
  } else if (q >= 10 && q < 22) {
    // 欠けた小片が落ちる
    const k = q - 10;
    S.line_(() => S.face(2, 3, [[3 + k * 0.6, 55 - k * k * 0.3], [6 + k * 0.6, 56 - k * k * 0.3], [5 + k * 0.6, 59 - k * k * 0.3]], glass));
  }
  S.tw(t, 2, P(-15, 4, 66));
  S.tw(t, 26, P(4, 6, 52));
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return stained_glass_grozer_iso;
},
function(){
const mon_cuckoo_bird_spirit_iso = (() => {
  // 鳩時計の小窓から飛び出す歯車羽根の木霊鳥　12fps・48コマ（アイソメトリック立体）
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

OY = 61; OX = 38; K = 0.89;
const wood = custom(["#3a1814", "#5e2c1c", "#8a4626", "#b26a34", "#dc9852"]);
const wood2 = custom(["#4a2416", "#723c20", "#a05c2c", "#c8843c", "#f0b462"]);
const roof = custom(["#3c0c1c", "#661828", "#942c30", "#bc4a38", "#e47c50"]);
const brass = custom(["#6a3a10", "#a26a1c", "#d0982c", "#f2c450", "#ffec9c"]);
const green = custom(["#0c4038", "#14684a", "#2c9c58", "#60cc6c", "#b4f494"]);
const ivory = ramp("#f4ead0", 0.3), dark = ramp("#2c1c30"), orange = ramp("#f08a24");
function build(t, S) {
  const ph = t * TAU / 48;
  const w = (t + 20) % 48;
  const q = w < 6 ? 0 : w < 14 ? (w - 6) / 8 : w < 38 ? 1 : w < 46 ? (46 - w) / 8 : 0;
  const out = q * q * (3 - 2 * q);
  // 時計の家
  S.line_(() => S.box(0, -5, 26, 15, 9, 14, wood, (x, y, z) => {
    if (y > 3.6) {
      if (Math.abs(x) < 7 && z > 24 && z < 36) return dark;
      if (Math.abs(x) < 8.6 && z > 22.6 && z < 37.6) return wood2;
      const d = Math.hypot(x, z - 17.5);
      if (d < 5.2) {
        const a = ph;
        const along = x * Math.sin(a) + (z - 17.5) * Math.cos(a);
        const across = x * Math.cos(a) - (z - 17.5) * Math.sin(a);
        if ((Math.abs(across) < 0.6 && along >= 0 && along < 4) || (Math.abs(z - 17.5) < 0.6 && x >= 0 && x < 2.6)) return dark;
        return d > 4 ? brass : ivory;
      }
    }
    return (Math.floor((y > 3.6 ? x : y) + 60) % 5 === 0) ? wood2 : wood;
  }));
  S.line_(() => S.xz(-14, 4, [[-15, 40], [15, 40], [0, 54]], wood2));
  const tiles = (x, y, z) => ((z + 100) % 3.6 < 0.9) ? wood : roof;
  S.line_(() => S.xz(-17, 6, [[-21, 36], [-17, 35], [1, 52.5], [0, 57]], roof, tiles));
  S.line_(() => S.xz(-17, 6, [[21, 36], [17, 35], [-1, 52.5], [0, 57]], roof, tiles));
  S.line_(() => S.ball([0, 6, 56], 2.6, brass));
  // 扉（開く）
  S.rot(Rz(out * 2.1), [-7, 4.6, 30]);
  S.line_(() => S.box(-3.6, 4.6, 30, 3.4, 0.7, 6, wood2, (x, y, z) => Math.abs(z - 30) < 0.6 || Math.abs(x + 3.6) < 0.5 ? wood : wood2));
  S.end();
  S.line_(() => S.box(0, 5.6, 22.8, 8.6, 1.6, 0.8, wood2));
  // 小鳥の精霊
  if (out > 0.02) {
    const by = -1 + out * 13, bob = Math.sin(ph * 4) * 0.8 * out;
    const flap = Math.sin(ph * 6) * 0.6;
    for (const s of [-1, 1]) {
      const wc = [s * (6 + out * 6), by - 1.5, 30 + bob + s * 0 + flap * 4];
      const sp = out;
      S.line_(() => S.grp(() => {
        const ang = ph * 2 * s;
        S.xz(wc[1] - 0.8, wc[1] + 0.8, circle(wc[0], wc[2], 5 * sp + 1, 5 * sp + 1, 16), brass, (x, y, z) => Math.hypot(x - wc[0], z - wc[2]) < 1.6 ? dark : brass);
        for (let k = 0; k < 7; k++) {
          const b = ang + k * TAU / 7;
          S.box(wc[0] + Math.cos(b) * (5.6 * sp + 1), wc[1], wc[2] + Math.sin(b) * (5.6 * sp + 1), 1.2, 0.8, 1.2, brass);
        }
      }));
    }
    S.line_(() => S.ell(0, by, 28 + bob, 5.6, 5.4, 5.4, green, (x, y, z) => y > by + 2.5 && z < 28.5 + bob ? ivory : green));
    S.line_(() => S.ball([0, by + 1.6, 34 + bob], 4.4, green));
    S.line_(() => S.chain([[0, by, 38 + bob], [-1.5, by - 1, 41.5 + bob]], 1.3, 0.6, green));
    S.line_(() => S.chain([[0, by + 5.4, 33 + bob], [0, by + 8.6, 32.4 + bob]], 1.7, 0.6, orange));
    for (const x of [-2.3, 2.3]) S.stamp([x, by + 5.4, 35.4 + bob], ["KW", "KK"], { K: hx("#1c1024"), W: hx("#ffffff") }, 2);
  }
  // 松ぼっくりの重りと振り子
  const pen = Math.sin(ph * 2) * 0.32;
  const bx = Math.sin(pen) * 13;
  S.line_(() => S.chain([[0, 3, 12], [bx, 3, 12 - Math.cos(pen) * 11]], 0.9, 0.9, brass));
  S.line_(() => S.ell(bx, 3, 0, 3.4, 2, 3.4, brass));
  for (const [x, l] of [[-10, 10], [10, 6]]) {
    const z = 12 - l;
    S.line([x, 2, 12], [x, 2, z + 4], hx("#f2c450"), 1);
    S.line_(() => S.ell(x, 2, z, 2.4, 2.4, 4.4, wood, (xx, y, zz) => ((Math.floor(zz * 0.9) + Math.floor(xx)) % 2) ? wood2 : wood));
  }
  S.tw(t, 16, [-12, 14, 40]);
  S.tw(t, 32, [12, 8, 22]);
}

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return mon_cuckoo_bird_spirit_iso;
}
]);
