window.pixelBatch("9771-iso",[
function(){
const equip_short_bow_iso = (() => {
  // 小さな短弓　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 42.4; OY = 41.5; K = 1.07;
  const wood = R("4e2208 763a10 a6581c d07c2c eea448 2a1006 fff0c8", 0.98);
  const inlay = R("8a4a14 b87024 e09c3c f8c262 ffe298 2a1006");
  const leather = R("360c14 581420 82202c aa3438 d4564a 1c060a");
  const brass = R("7a4c0c ae7a14 dca824 fcd448 fff29a 442406 ffffff", 0.94);
  const AXIS = [0.26, -0.58, 0.77], FACE = [0.3, 0.8, 0.45];
  const AIM = basis(AXIS, FACE);
  const CORD = hx("fff6e0"), CORD_LINE = hx("5a3c48"), NOCK = hx("e8c470");

  function limbs(pull) {
    tf(AIM, [0, 0, 0], () => {
      const nx = 28 - pull * 0.18, ny = -4 - pull * 0.28;
      for (const s of [-1, 1]) {
        const path = [0, 0.25, 0.45, 0.62, 0.76, 0.89, 1].map(k => [s * nx * k, 6.4 - (6.4 - ny) * k * k, 0]);
        grp(() => {
          chain(path, 3.4, 1.7, wood);
          chain([[s * nx, ny, 0], [s * (nx + 3), ny + 0.8, 0], [s * (nx + 4.4), ny + 3.4, 0]], 1.7, 1, wood);
        }, 1);
        line([s * 10, 5.2, 3.4], [s * 19, 1.6 - pull * 0.15, 2.8], inlay[3], 4);
        grp(() => rod([s * (nx - 1.8), ny + 1.1, 0], [s * (nx + 0.4), ny - 0.3, 0], 2.5, 2.4, brass), 1);
        grp(() => rod([s * 7.2, 5.9, 0], [s * 9.6, 5.5, 0], 4.1, 4, brass), 1);
      }
      grp(() => rod([-7.5, 6.3, 0], [7.5, 6.3, 0], 3.8, 3.8, (x, y, z) => (((z + Math.atan2(y, x) * 1.1 + 40) % 3.2) < 1 ? leather[0] : leather)), 1);
    });
  }

  function at(x, y) {
    const p = mv(AIM, [x, y, 0]);
    return [OX + K * (p[0] - p[1]) - 0.5, OY + K * ((p[0] + p[1]) / 2 - p[2]) - 0.5];
  }
  function cord(a, b) {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))) + 1;
    for (let i = 0; i <= n; i++) blot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, [[0, 0, CORD]], CORD_LINE);
  }

  // ゆっくり引いて、放して、弦が震える
  const PULL = [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 12, 12, 12, 12, 12, -4, 3, -3, 2.5, -2.5, 2, -2, 1.5, -1.5, 1, -1, 0.5];
  function scene(t) {
    const pull = PULL[t] || 0;
    const flex = Math.max(0, Math.round(pull / 3) * 3);
    layer("bow" + flex, () => limbs(flex));
    const nx = 28 - flex * 0.18, ny = -4 - flex * 0.28;
    later(() => {
      const mid = at(0, -4 - pull);
      cord(at(-nx, ny), mid);
      cord(mid, at(nx, ny));
      blot(mid[0], mid[1], [[0, 0, NOCK], [1, 0, NOCK], [0, 1, NOCK], [1, 1, brass[1]]], CORD_LINE);
    });
    if (t >= 20 && t < 26) later(() => {
      const k = t - 20;
      for (const [x, y] of [[-12, -11], [0, -14], [12, -11]]) {
        const p = at(x, y - k);
        blot(p[0], p[1], [[0, 0, brass[3]], [1, -1, brass[3]]], brass[0]);
      }
    });
    twinkle(t, 6, 65, 59, hx("ffc838"), wood[0], 2);
    twinkle(t, 34, 69, 11, hx("ffc838"), wood[0]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_short_bow_iso;
},
function(){
const equip_iron_mace_iso = (() => {
  // 鉄のメイス　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 38.6; OY = 40.9; K = 0.922;
  const iron = R("262c4c 3c4870 5a6c96 8698be bccce6 10122a f0f6ff", 0.965);
  const spike = R("3c4468 606c94 929ec0 c6d0ea f4f8ff 14162e ffffff", 0.97);
  const ash = R("42200e 643416 8c4c22 b46a32 d89250 241006");
  const leather = R("30140c 4c2012 6e321a 944a26 ba6c38 1a0a06");
  const AXIS = [0.31, -0.62, 0.72], FACE = [0.18, 0.82, 0.38];
  const AIM = basis(AXIS, FACE);
  const HEAD = 16.5;
  const PHI = 1.618;
  const DIRS = [[0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI], [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, 1], [-PHI, 0, -1]]
    .map(d => mv(mm(Rx(0.34), Ry(-0.18)), norm(d))).filter(d => d[0] > -0.78);

  function mace() {
    tf(AIM, [0, 0, 0], () => {
      grp(() => rod([-30, 0, 0], [9, 0, 0], 2.7, 2.7, (x, y, z) => (Math.abs(Math.atan2(y, x) - 1.9 - Math.sin(z * 0.3) * 0.2) < 0.22 ? ash[1] : ash)), 1);
      grp(() => rod([-29, 0, 0], [-14, 0, 0], 3.3, 3.3, (x, y, z) => (((z + Math.atan2(y, x) * 1.5 + 40) % 3.6) < 1.2 ? leather[0] : leather)), 1);
      for (const x of [-30.5, -14.5]) grp(() => rod([x, 0, 0], [x + 2.4, 0, 0], 3.9, 3.9, iron), 1);
      grp(() => ell([-33, 0, 0], [3.6, 4, 4], iron), 1);
      grp(() => { rod([5, 0, 0], [8, 0, 0], 4.6, 4.6, iron); rod([8, 0, 0], [10, 0, 0], 3.4, 4.4, iron); }, 1);
      grp(() => ell([HEAD, 0, 0], 10.4, (x) => (Math.abs(x - HEAD) < 1.5 ? iron[1] : iron)), 1);
      for (const d of DIRS) {
        grp(() => {
          const a = [HEAD + d[0] * 9, d[1] * 9, d[2] * 9], b = [HEAD + d[0] * 18.5, d[1] * 18.5, d[2] * 18.5];
          rod([HEAD + d[0] * 8, d[1] * 8, d[2] * 8], a, 4, 3.8, iron);
          rod(a, b, 3.5, 0.2, spike);
        }, 1);
      }
    });
  }

  // 手前を向いたトゲ先を、時計回りの順に光らせる
  const TIPS = DIRS.map(d => mv(AIM, [HEAD + d[0] * 18, d[1] * 18, d[2] * 18]))
    .filter((p, i) => { const d = mv(AIM, DIRS[i]); return d[0] + d[1] + d[2] > -0.35; })
    .map(p => [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) / 2 - p[2]))]);
  TIPS.sort((a, b) => Math.atan2(a[1] - 20, a[0] - 54) - Math.atan2(b[1] - 20, b[0] - 54));

  function scene(t) {
    const dy = Math.round(Math.sin(t / 24 * Math.PI * 2) * 1.3);
    layer("mace", mace, 0, dy);
    TIPS.forEach((p, i) => twinkle(t, Math.floor(i * 48 / TIPS.length), p[0], p[1] + dy, hx("8cc8ff"), iron[0], 2));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_mace_iso;
},
function(){
const equip_leather_helmet_iso = (() => {
  // 革の冒険帽　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 40; OY = 48.2; K = 0.919;
  const hide = R("481c0a 6c3012 964a1c be6a2a de9044 260c04 ffd8a0", 0.965);
  const band = R("36140a 522210 743418 984a22 bc6834 1e0a04");
  const brass = R("7a4a0c b07810 e0a820 ffd444 fff4a0 3c2004 ffffff", 0.94);
  const THREAD = hx("f8d490"), HOLE = hx("2a0e06");
  const FACE = Rz(0.72);

  function flap(s) {
    tf(mm(Rz(-s * 0.08), Rx(s * 0.2)), [0.5, s * 18.6, 9.5], () => {
      grp(() => ell([0, 0, -4.5], [9.6, 3.4, 13], (x, y, z) => {
        const q = Math.hypot(x / 9.6, (z + 4.5) / 13);
        aux = z + x * 0.5 + 8;
        if (q > 0.7 && q < 0.83 && ((Math.atan2(z + 4.5, x) * 9 + 40) % 2) < 1.05) return THREAD;
        return q > 0.86 ? band : hide;
      }, [[0, 0, 1, 4]]), 1);
      grp(() => ell([0, s * 3.2, -12], 2.5, brass), 1);
      grp(() => chain([[0, 0, -16.5], [1.4, s * 1.2, -20], [3.6, s * 1.2, -22.5]], 1.7, 1.5, band), 1);
      grp(() => ell([4.2, s * 1.2, -23.4], 2.1, brass), 1);
    });
  }

  function cap(rock) {
    turn(Rv([1, -1, 0], rock), [0, 0, 8], () => tf(FACE, [0, 0, 0], () => {
      grp(() => ell([0, 0, 10], [19.4, 19.4, 21.5], (x, y, z) => {
        aux = z + (x - y) * 0.5;
        const seam = Math.min(Math.abs(x - y), Math.abs(x + y)) * 0.707;
        if (seam < 0.75) return band[1];
        if (seam > 1.5 && seam < 2.4 && (z % 3.4) < 1.7 && z < 28) return THREAD;
        return hide;
      }, [[0, 0, -1, -10]]), 1);
      const ridge = [];
      for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; ridge.push([Math.cos(a) * 19.6, 0, 11 + Math.sin(a) * 20.8]); }
      grp(() => chain(ridge, 2.1, 2.1, band), 1);
      grp(() => ell([0, 0, 10], [21, 21, 22], (x, y, z) => (z > 14.2 || z < 9.8 ? band[3] : band), [[0, 0, 1, 15.2], [0, 0, -1, -8.8]]), 1);
      for (let n = 1; n < 12; n++) {
        const a = n * Math.PI / 6;
        grp(() => ell([Math.cos(a) * 20.9, Math.sin(a) * 20.9, 12], 1.35, brass), 1);
      }
      grp(() => { // 正面の真鍮バックル
        box([21.6, 0, 15], [1.1, 4.8, 1.1], brass);
        box([21.6, 0, 9.2], [1.1, 4.8, 1.1], brass);
        for (const s of [-1, 1]) box([21.6, s * 3.8, 12.1], [1.1, 1.1, 3], brass);
      }, 1);
      grp(() => box([21, 0, 12.1], [1.2, 2.7, 2], HOLE), 1);
      grp(() => box([22, 1.2, 12.1], [1, 3, 0.7], brass), 1);
      grp(() => ell([0, 0, 32], [3.6, 3.6, 2.8], brass), 1);
      flap(1);
      flap(-1);
    }));
  }

  function scene(t) {
    const rock = Math.round(Math.sin(t / 48 * Math.PI * 2) * 4);
    const dy = Math.round(Math.sin(t / 24 * Math.PI * 2) * 1.1);
    layer("c" + rock, () => cap(rock * 0.022), 0, dy);
    // 温かい革の艶が下から上へ
    const p = (t % 48) * 1.6 - 18;
    sweep((a) => (a > p && a < p + 2.2 ? hide[4] : 0));
    twinkle(t, 6, 65, 16, brass[3], hide[0]);
    twinkle(t, 28, 15, 24, brass[3], hide[0], 2);
    twinkle(t, 40, 46, 47 + dy, brass[3], hide[0], 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_leather_helmet_iso;
},
function(){
const equip_gold_armor_iso = (() => {
  // 黄金の騎士鎧　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 40; OY = 55; K = 0.92;
  const gold = R("8a3a0a c0680e eea01c ffd032 fff48a 461806 fffff4", 0.955);
  const trim = R("a85c0a da900e ffc222 ffe65a fffbc2 4e2204 fffff4", 0.94);
  const cape = R("480622 78092a b01230 d8303a f66050 2a0212");
  const belt = R("380e10 561a14 7a2a1a a04020 c65c2c 1e0608");
  const ruby = R("560424 8e0832 d01440 ff4c60 ffaab4 2c0416 ffffff", 0.9);
  const INNER = hx("3a1008");
  const FACE = Rz(0.7);

  function mantle(ph) {
    tf(FACE, [0, 0, 0], () => {
      tf(basis([0, 1, 0], [1, 0, 0]), [-10, 0, 0], () => {
        plate([0, 10, 0], 36, (u, v) => {
          const wave = Math.sin(u * 0.36 + ph);
          const hem = -8 + wave * 2.4;
          if (v > 31 - Math.max(0, Math.abs(u) - 14) * 0.6 || v < hem || Math.abs(u) > 16 + (31 - v) * 0.2 + Math.sin(v * 0.2 - ph) * 1.2) return null;
          if (v < hem + 2.2) return gold[wave > 0 ? 3 : 2];
          const fold = Math.sin(u * 0.55 + Math.sin(v * 0.13 + ph) * 1.2);
          return cape[fold > 0.55 ? 3 : fold > -0.25 ? 2 : fold > -0.75 ? 1 : 0];
        });
      });
    });
  }

  function armor() {
    tf(FACE, [0, 0, 0], () => {
      // 腰当ての板
      for (const [f, len] of [[0.06, 9], [0.92, 8], [-0.92, 8], [1.75, 7], [-1.75, 7]]) {
        tf(Rz(f), [0, 0, 0], () => grp(() => ell([9.6, 0, 7], [3.6, 6.6, len + 2], (x, y, z) => (z < 7 - len ? trim : gold), [[0, 0, 1, 7]]), 1));
      }
      grp(() => ell([0, 0, 15], [11.6, 13.6, 14], (x, y, z) => (Math.abs(z - 8) < 0.6 ? belt[3] : belt), [[0, 0, 1, 10.4], [0, 0, -1, -5.6]]), 1);
      grp(() => box([11.4, 0, 8], [1.6, 4.6, 3.4], trim), 1);
      grp(() => box([12.8, 0, 8], [0.6, 2, 1.4], belt), 1);
      grp(() => ell([0, 0, 17], [11.2, 13.6, 11], (x, y, z) => (z < 11.6 ? trim : gold), [[0, 0, 1, 14.4], [0, 0, -1, -10]]), 1);
      grp(() => ell([0, 0, 20], [10.8, 13.4, 11], (x, y, z) => (z < 15.8 ? trim : gold), [[0, 0, 1, 18.6], [0, 0, -1, -14.2]]), 1);
      grp(() => ell([0, 0, 27], [12.4, 16.2, 14], (x, y, z) => {
        aux = z + y * 0.6;
        if (z < 20 || z > 34.6) return trim;
        if (x > 6 && Math.abs(y) < 0.7) return trim[4];
        if (x > 5 && Math.abs(z - 21.6 - ((Math.abs(y) - 7) / 7) ** 2 * 3.4) < 0.6 && Math.abs(y) > 1.4) return gold[0];
        return gold;
      }, [[0, 0, 1, 36], [0, 0, -1, -18.4]]), 1);
      grp(() => ell([0, 0, 35.8], [6, 7.2, 1.2], INNER), 1);
      grp(() => tf(E, [0, 0, 36.2], () => torus(7.2, 2.3, trim)), 1);
      grp(() => ell([11.4, 0, 26.5], [2, 5.4, 6.4], trim), 1);
      grp(() => {
        const gem = [[1, 0, 0, 15.6], [-1, 0, 0, -11]];
        for (const y of [-1, 1]) for (const z of [-1, 1]) gem.push([1, y * 1.0, z * 0.75, 16.4 + z * 0.75 * 26.5]);
        hull(gem, [13.5, 0, 26.5], 7, ruby);
        stamp([15, 1, 28.4], ["WW", "W."], { W: ruby[6] }, 4);
      }, 1);
      for (const s of [-1, 1]) {
        grp(() => ell([0, s * 18.4, 24.5], [7.8, 6.6, 7], (x, y, z) => (z < 22.4 ? trim : gold), [[0, 0, -1, -21]]), 1);
        grp(() => ell([0, s * 17.6, 28], [9.8, 8.6, 9.4], (x, y, z) => {
          aux = z + y * 0.6;
          return z < 28.4 ? trim : gold;
        }, [[0, 0, -1, -26]]), 1);
        grp(() => chain([[5, s * 13.5, 35], [0, s * 19.5, 37.6], [-5, s * 22, 35.5]], 1.9, 1.3, trim), 1);
        grp(() => ell([8.8, s * 16.6, 31.6], [2, 3.4, 3.4], trim), 1);
        grp(() => ell([10.2, s * 16.6, 31.9], 2.2, ruby), 1);
      }
    });
  }

  function scene(t) {
    const dy = Math.round(Math.sin(t / 24 * Math.PI * 2) * 1.1);
    const wave = Math.floor(t % 24 / 2);
    layer("cape" + wave, () => mantle(wave / 12 * Math.PI * 2), 0, dy);
    layer("armor", armor, 0, dy);
    const p = (t % 48) * 2.2 - 10;
    sweep((a) => (a > p && a < p + 2.6 ? gold[6] : a > p - 3.6 && a < p - 2.4 ? gold[4] : 0));
    twinkle(t, 12, 47, 32 + dy, trim[3], gold[0]);
    twinkle(t, 30, 68, 13, trim[3], gold[0]);
    twinkle(t, 42, 11, 17, trim[3], gold[0], 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_gold_armor_iso;
},
function(){
const equip_magic_ring_red_iso = (() => {
  // 炎のルビー指輪　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 40; OY = 48.2; K = 0.892;
  const gold = R("8c3e0a c26a0c ee9e16 ffce2e fff484 481a06 fffff0", 0.94);
  const ruby = R("5a0220 960828 d81234 ff4250 ff9ca0 340214 ffffff", 0.92);
  const AIM = basis([0.93, -0.37, 0], [0.38, 0.84, 0.4]); // x は右、y は下、z は指輪の正面
  const FIRE_IN = hx("fff6b0"), FIRE_MID = hx("ffa81e"), FIRE_OUT = hx("e83418"), FIRE_LINE = hx("7c0c14");
  const R0 = 18.4, TOP = -31;

  function jewel() {
    const P = [[0, -1, 0, -TOP + 7.6], [0, 1, 0, TOP + 8.4]];
    for (let n = 0; n < 8; n++) {
      const a = n * Math.PI / 4 + 0.2, c = Math.cos(a), s = Math.sin(a);
      P.push([c, -1.05, s, -1.05 * TOP + 12], [c, 0.8, s, 0.8 * TOP + 11]);
    }
    hull(P, [0, TOP, 0], 13, (x, y, z, face, level) => {
      if (face === 0) return ruby[x + z < -1 ? 4 : 3];
      return ruby[Math.max(0, Math.min(4, level + (face % 4 < 2 ? 1 : -1)))];
    });
  }

  function ring(spin) {
    turn(Rz(spin), [0, 0, 0], () => tf(AIM, [0, 0, 0], () => {
      grp(() => torus(R0, 5.2, (x, y, z) => {
        const a = Math.atan2(y, x), q = Math.hypot(x, y) - R0;
        aux = a;
        // 正面に彫られた火の紋
        if (z > 3.6 && Math.abs(q - Math.sin(a * 10) * 1.3) < 0.7 && Math.abs(a + Math.PI / 2) > 0.7) return gold[1];
        return gold;
      }), 1);
      grp(() => rod([0, -R0 - 2.6, 0], [0, TOP + 6.6, 0], 5.4, 8.4, gold), 1);
      grp(jewel, 1);
      for (const [x, z] of [[-11, 2], [11, 2]]) {
        grp(() => chain([[x * 0.55, TOP + 8.6, z], [x, TOP + 4, z], [x * 0.96, TOP + 0.4, z]], 1.9, 1.3, gold), 1);
      }
      for (const x of [-5.4, 5.6]) grp(() => ell([x, TOP + 6.6, 8.6], 2.1, gold), 1);
      for (const s of [-1, 1]) grp(() => ell([s * 10.4, -R0 + 3.4, 2.6], 2.9, ruby), 1);
      stamp([-3.8, TOP - 3.4, 11], ["WWW", "WW.", "W.."], { W: ruby[6] }, 7);
    }));
  }

  const FLAMES = [
    ["....O....", "....O....", "...OO....", "...OMO...", "..OMMO.O.", "..OMMMOO.", ".OMMIMMO.", ".OMIIIMO.", ".OMIIIMO.", "..OMIMO..", "...OOO..."],
    [".....O...", "....OO...", "....OMO..", "...OMMO..", ".O.OMMMO.", ".OOMMIMO.", ".OMMIIMO.", ".OMIIIMO.", ".OMIIIMO.", "..OMIMO..", "...OOO..."],
    ["...O.....", "...OO....", "..OMO....", "..OMMO...", ".OMMMO.O.", ".OMIMMOO.", ".OMIIMMO.", ".OMIIIMO.", ".OMIIIMO.", "..OMIMO..", "...OOO..."]
  ];
  function flame(x, y, n, small) {
    later(() => {
      const rows = small ? FLAMES[n].slice(4) : FLAMES[n], pts = [];
      rows.forEach((row, j) => {
        for (let i = 0; i < 9; i++) if (row[i] !== ".") pts.push([i - 4, j - rows.length + 1, row[i] === "I" ? FIRE_IN : row[i] === "M" ? FIRE_MID : FIRE_OUT]);
      });
      blot(x, y, pts, FIRE_LINE);
    });
  }

  function scene(t) {
    const spin = Math.round(Math.sin(t / 48 * Math.PI * 2) * 4);
    const dy = Math.round(Math.sin(t / 24 * Math.PI * 2) * 1.2);
    layer("r" + spin, () => ring(spin * 0.04), 0, dy);
    const f = Math.floor(t / 3) % 3;
    flame(24, 24 + dy, f, false);
    flame(57, 23 + dy, (f + 1) % 3, false);
    flame(15, 35 + dy, (f + 2) % 3, true);
    flame(65, 35 + dy, f, true);
    for (let n = 0; n < 4; n++) {
      const p = ((t + n * 12) % 48) / 48;
      const x = 40 + [-22, 21, -13, 15][n] + Math.sin(p * 9 + n) * 2, y = 25 - p * 16;
      later(() => blot(x, y, p < 0.5 ? [[0, 0, FIRE_IN], [0, 1, FIRE_MID]] : [[0, 0, FIRE_MID]], FIRE_LINE));
    }
    const ang = (t % 48) / 48 * Math.PI * 2;
    sweep((a) => {
      const d = Math.abs(Math.atan2(Math.sin(a - ang), Math.cos(a - ang)));
      return d < 0.1 ? gold[6] : d < 0.2 ? gold[4] : 0;
    });
    twinkle(t, 8, 37, 15 + dy, ruby[3], ruby[0]);
    twinkle(t, 30, 64, 56, gold[3], gold[0], 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_magic_ring_red_iso;
},
function(){
const equip_silver_bracelet_iso = (() => {
  // 白銀の腕輪　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 40; OY = 40; K = 0.98;
  const silver = R("4a5276 7680a6 a6b0d0 d6def2 fbfdff 1e203e ffffff", 0.985);
  const inner = R("343a5e 545c84 7a84aa a8b2d2 d4dcf0 1e203e");
  const aqua = R("0a3c6c 10689c 1c9ccc 48cce8 b0f4ff 06203c ffffff", 0.9);
  const AIM = basis([0.72, -0.69, 0], [0.12, 0.14, 0.98]);
  const R0 = 21.4, THICK = 2.8, HIGH = 9, ROUND = 1.6;
  // 正面側（視線に近い向き）の角度
  const NEAR = Math.atan2(AIM[1] + AIM[4] + AIM[7], AIM[0] + AIM[3] + AIM[6]);

  function band(x, y, z) {
    const a = Math.abs(Math.sqrt(x * x + y * y) - R0) - THICK + ROUND, b = Math.abs(z) - HIGH + ROUND;
    return Math.sqrt(Math.max(a, 0) ** 2 + Math.max(b, 0) ** 2) + Math.min(Math.max(a, b), 0) - ROUND;
  }
  // 外側に彫った唐草
  function engraved(x, y, z, f, level) {
    const a = Math.atan2(y, x), r = Math.hypot(x, y);
    aux = a + z * 0.018;
    if (r < R0 + 0.6) return Math.abs(z) > HIGH - 1.4 ? silver : inner;
    // 上の面にも細い波の彫り
    if (z > HIGH - 0.7) return Math.abs(r - R0 - Math.sin(a * 18) * 0.9) < 0.65 ? silver[1] : silver;
    const h = Math.abs(z);
    if (h > HIGH - 1.7) return silver[Math.min(4, level + 1)];
    if (h > HIGH - 2.9) return silver[Math.max(0, level - 2)];
    const s = (a - NEAR) * 9, vine = Math.sin(s) * 3.1;
    const u = ((s / Math.PI) % 1 + 1) % 1, curl = Math.hypot((u - 0.5) * 7.4, z + (Math.sin(s) > 0 ? 1.8 : -1.8));
    if (Math.abs(z - vine) < 0.85 || (curl > 1 && curl < 2.2)) return silver[Math.max(0, level - 2)];
    return silver;
  }

  function bangle() {
    tf(AIM, [0, 0, 0], () => {
      grp(() => sdf(band, R0 + THICK + 7, engraved), 1);
      tf(Rz(NEAR), [0, 0, 0], () => {
        grp(() => ell([R0 + 2.4, 0, 0], [2.4, 6, 6], silver), 1);
        grp(() => ell([R0 + 3.6, 0, 0], [2.6, 4, 4], aqua), 1);
        for (const s of [-1, 1]) grp(() => ell([R0 + 2.4, s * 7.8, 0], 2.2, silver), 1);
        stamp([R0 + 6.4, 1.2, 1.6], ["WW", "W."], { W: aqua[6] }, 5);
      });
    });
  }

  function scene(t) {
    const dy = Math.round(Math.sin(t / 24 * Math.PI * 2) * 1.6);
    layer("ring", bangle, 0, dy);
    // 銀の輪をぐるりと滑る光沢
    const ang = (t % 48) / 48 * Math.PI * 2;
    sweep((a) => {
      const d = Math.abs(Math.atan2(Math.sin((a - ang) * 2), Math.cos((a - ang) * 2))) / 2;
      return d < 0.045 ? silver[6] : d < 0.095 ? silver[4] : d > 0.15 && d < 0.175 ? silver[4] : 0;
    });
    twinkle(t, 4, 66, 17, hx("8cc8ff"), silver[0]);
    twinkle(t, 20, 13, 57, hx("8cc8ff"), silver[0], 2);
    twinkle(t, 28, 16, 19, hx("8cc8ff"), silver[0], 2);
    twinkle(t, 40, 66, 61, hx("8cc8ff"), silver[0]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_silver_bracelet_iso;
},
function(){
const tool_herb_bundle_iso = (() => {
  // 緑の薬草束　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 40; OY = 64; K = 0.95;
  const leafA = R("0c4428 14662c 249434 4cbc3c 8ce054 08281c");
  const leafB = R("10542e 1e7c30 3ca834 70d040 b4f064 0a2c1c");
  const leafC = R("083824 0e5430 187830 2e9c38 5cc448 06221a");
  const rib = R("3a7c2c 5ca030 8cc83c bce858 e4fc8c 16381c");
  const stalk = R("2a5418 407a1c 60a024 8cc63a bee25c 16300c");
  const cutEnd = R("6c8a30 98b444 c4d860 e2ee88 f6fcb8 2c3c10");
  const twine = R("5c3610 86561a b88230 e0b052 fad888 321c08");
  const petal = R("9a9cc0 c4c8e0 eceef8 fcfcff ffffff 48486c");
  const pollen = R("a85a08 d88a0c ffbc18 ffdc48 fff2a0 5c2c04");
  const HEAL = hx("6cf08c"), HEAL_LINE = hx("146c44"), SEAM = hx("3c2008");
  // 画面の右・上・手前
  const at = (a, b, c) => [(a + c) * 0.707, (c - a) * 0.707, b];
  const TIE = [0, 0, 19];

  function leaf(a, b, c, len, wid, mat, sway) {
    const dir = norm(at(a + sway * 0.022 * b, b, c)), base = at(a * 2.5, 19 + b * 1.5, c * 2.5);
    const face = at(a * 0.15, 0.4, 0.9);
    grp(() => {
      for (const s of [-1, 1]) {
        tf(mm(basis(dir, face), Rx(s * 0.34)), base, () => {
          plate([len / 2, 0, 0], len / 2 + 1.5, (u, v) => {
            if (v * s < 0) return null;
            const k = u / len;
            if (k < 0 || k > 1) return null;
            const w = wid * Math.sin(Math.PI * Math.pow(k, 0.72)) * (1 + (((u + 40) % 5) < 1.2 ? 0.1 : 0));
            if (Math.abs(v) > w) return null;
            if (Math.abs(v) < 0.75 && k < 0.86) return rib;
            const tone = s < 0 ? mat[3] : mat[2];
            return k > 0.12 && (u - Math.abs(v) * 1.15 + 40) % 5.6 < 0.95 && Math.abs(v) < w - 1.4 ? mat[1] : tone;
          });
        });
      }
    }, 1);
  }

  function flower(p) {
    for (let n = 0; n < 5; n++) {
      const q = n / 5 * Math.PI * 2 + 0.5, o = at(Math.cos(q) * 2.6, Math.sin(q) * 2.6, 0);
      grp(() => ell([p[0] + o[0], p[1] + o[1], p[2] + o[2]], 2.1, petal), 1);
    }
    const m = at(0, 0, 2);
    grp(() => ell([p[0] + m[0], p[1] + m[1], p[2] + m[2]], 1.8, pollen), 1);
  }

  function leaves(sway) {
    leaf(0.04, 1, -0.45, 39, 9, leafC, sway);
    leaf(-0.58, 0.85, -0.3, 35, 8.6, leafA, sway);
    leaf(0.6, 0.82, -0.3, 35, 8.6, leafC, sway);
    leaf(-1, 0.36, 0, 24, 7.4, leafB, sway);
    leaf(1, 0.34, 0, 24, 7.4, leafA, sway);
    leaf(-0.26, 0.96, 0.25, 31, 8, leafB, sway);
    leaf(0.4, 0.82, 0.4, 27, 7.4, leafB, sway);
    leaf(-0.65, 0.5, 0.6, 21, 6.6, leafA, sway);
    leaf(0.1, 0.62, 0.8, 19, 6.4, leafA, sway);
    const s = sway * 0.35;
    flower(at(-12 + s, 40, 9));
    flower(at(14 + s, 35, 10));
  }

  function stems() {
    [[-11, 0, -1], [-7, -2.5, 2], [-3.5, -3, -2], [0, -1.5, 3], [3.5, -3, -1], [7, -2.5, 2], [11, 0, 0]].forEach(([a, b, c], i) => {
      const end = at(a, b + 2, c);
      grp(() => chain([at(a * 0.18, 22, c * 0.5), at(a * 0.3, 14, c * 0.7), end], 2, 1.8, i % 2 ? stalk : leafB), 1);
      grp(() => ell([end[0], end[1], end[2] - 0.6], 1.7, cutEnd), 1);
    });
    for (const z of [-2.6, 0.6, 3.8]) grp(() => tf(E, [0, 0, TIE[2] + z - 3], () => torus(5.4, 1.75, (x, y) => (Math.abs(Math.sin(Math.atan2(y, x) * 11)) < 0.25 ? twine[1] : twine))), 1);
    grp(() => ell(at(0.5, 19.5, 7.4), 2.6, twine), 1);
    grp(() => chain([at(0.5, 19.5, 7.6), at(-6, 22.5, 8), at(-7.5, 18.5, 8.5), at(0, 19, 8)], 1.15, 1.15, twine), 1);
    grp(() => chain([at(0.5, 19.5, 7.6), at(7, 22, 8), at(8, 18, 8.5), at(1, 19, 8)], 1.15, 1.15, twine), 1);
    grp(() => chain([at(0, 19, 8), at(-3, 14, 9), at(-6.5, 11, 9.5)], 1.15, 1, twine), 1);
    grp(() => chain([at(1, 19, 8), at(3, 13.5, 9), at(5, 9, 9.5)], 1.15, 1, twine), 1);
  }

  function scene(t) {
    const sway = Math.round(Math.sin(t / 48 * Math.PI * 2) * 4 + Math.sin(t / 16 * Math.PI * 2) * 0.8);
    layer("stems", stems);
    layer("l" + sway, () => leaves(sway));
    // 淡い癒やしの光がのぼる
    for (let n = 0; n < 5; n++) {
      const p = ((t + n * 48 / 5) % 48) / 48;
      const x = [11, 70, 20, 63, 67][n] + Math.sin(p * 7 + n * 2) * 2, y = [52, 48, 66, 66, 22][n] - p * 22;
      const r = p < 0.12 ? 0 : p < 0.3 ? 1 : p < 0.65 ? 2 : p < 0.82 ? 1 : p < 0.9 ? 0 : -1;
      later(() => spark(x, y, r, HEAL, HEAL_LINE));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_herb_bundle_iso;
},
function(){
const tool_antidote_leaf_iso = (() => {
  // 解毒の青い実　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 40; OY = 43.8; K = 0.911;
  const berry = R("10207c 1a3cb4 2866e4 4a9cff 98dcff 0a1048 ffffff");
  const leafA = R("0c4830 14682e 269834 50c23c 92e254 08281e");
  const leafB = R("10582e 207e30 40ac34 74d440 b8f264 0a2c1c");
  const leafC = R("083a2a 0e5632 187a32 2e9e3a 5cc64a 062220");
  const rib = R("3a7c2c 5ca030 8cc83c bce858 e4fc8c 16381c");
  const wood = R("2c4414 456a1a 628c22 8ab834 b8da58 182808");
  const BOUNCE = hx("5cc8ff"), WHITE = hx("ffffff"), GLINT_LINE = hx("1c3c9c");
  // 画面の右・上・手前
  const at = (a, b, c) => [(a + c) * 0.707, (c - a) * 0.707, b];
  const RAD = 11.2;

  function leaf(base, a, b, c, len, wid, mat) {
    const dir = norm(at(a, b, c)), face = at(a * 0.1, 0.45, 0.9);
    grp(() => {
      for (const s of [-1, 1]) {
        tf(mm(basis(dir, face), Rx(s * 0.3)), base, () => {
          plate([len / 2, 0, 0], len / 2 + 1.5, (u, v) => {
            if (v * s < 0) return null;
            const k = u / len;
            if (k < 0 || k > 1) return null;
            const w = wid * Math.sin(Math.PI * Math.pow(k, 0.68)) * (1 + (((u + 40) % 4.6) < 1.2 ? 0.1 : 0));
            if (Math.abs(v) > w) return null;
            if (Math.abs(v) < 0.75 && k < 0.86) return rib;
            const tone = s < 0 ? mat[3] : mat[2];
            return k > 0.12 && (u - Math.abs(v) * 1.15 + 40) % 5.8 < 0.95 && Math.abs(v) < w - 1.5 ? mat[1] : tone;
          });
        });
      }
    }, 1);
  }

  function foliage(sway) {
    const s = sway * 0.028;
    leaf(at(-3, 7, -9), -0.74, 0.67 + s, 0, 29, 10, leafA);
    leaf(at(3, 7, -9), 0.74, 0.69 - s, 0, 29, 10, leafB);
    leaf(at(0, 9, -11), 0.14 + s * 1.5, 1, -0.1, 24, 8.4, leafC);
    leaf(at(-5, -3, -10), -0.9, -0.36 + s, 0.1, 19, 7.2, leafC);
    grp(() => chain([at(0, 11, -3), at(0.5, 17, -2), at(3, 23, -2)], 2.1, 1.5, wood), 1);
  }

  function fruit(c) {
    grp(() => chain([at(0, 11, -3), at(c[0] * 0.65, c[1] * 0.5 + 9, c[2] * 0.6), at(c[0], c[1] + RAD - 1, c[2])], 1.4, 1.1, wood), 1);
    const o = at(c[0], c[1], c[2]), low = norm(at(0.75, -0.62, 0.2));
    grp(() => ell(o, RAD, (x, y, z) => {
      const nx = (x - o[0]) / RAD, ny = (y - o[1]) / RAD, nz = (z - o[2]) / RAD;
      const rim = nx * low[0] + ny * low[1] + nz * low[2];
      // 透きとおる実の下側に回り込む光
      return rim > 0.8 && rim < 0.955 ? BOUNCE : berry;
    }), 1);
    for (const [a, b] of [[-4.4, -0.6], [4.4, -0.8], [-2, 2.8], [2.6, 2.4], [0, -2.6]]) {
      grp(() => rod(at(c[0], c[1] + RAD - 0.4, c[2] + 1), at(c[0] + a, c[1] + RAD - 1 + b * 0.6, c[2] + 3.4 + Math.max(0, -b)), 1.9, 0.4, leafC), 1);
    }
    const h = norm(at(-0.52, 0.48, 0.7));
    stamp([o[0] + h[0] * RAD, o[1] + h[1] * RAD, o[2] + h[2] * RAD], [".WWW.", "WWWW.", "WWW..", "WW...", "....."], { W: WHITE }, 5);
    const q = norm(at(-0.16, 0.2, 0.96));
    stamp([o[0] + q[0] * RAD, o[1] + q[1] * RAD, o[2] + q[2] * RAD], ["S"], { S: berry[4] }, 5);
  }

  function scene(t) {
    const sway = Math.round(Math.sin(t / 48 * Math.PI * 2) * 4);
    const bob = (n) => Math.round(Math.sin(t / 24 * Math.PI * 2 - n * 1.6) * 1.1);
    layer("leaf" + sway, () => foliage(sway));
    layer("b0", () => fruit([-10, -1.5, 0]), 0, bob(0));
    layer("b1", () => fruit([10, 0, -2]), 0, bob(1));
    layer("b2", () => fruit([0.8, -13, 8]), 0, bob(2));
    twinkle(t, 2, 24, 38 + bob(0), berry[4], GLINT_LINE);
    twinkle(t, 18, 51, 35 + bob(1), berry[4], GLINT_LINE);
    twinkle(t, 34, 37, 52 + bob(2), berry[4], GLINT_LINE);
    twinkle(t, 10, 13, 64, hx("8cf09c"), leafA[0], 2);
    twinkle(t, 26, 67, 59, hx("8cf09c"), leafA[0], 2);
    twinkle(t, 42, 21, 12, hx("8cf09c"), leafA[0], 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_antidote_leaf_iso;
},
function(){
const tool_golden_chest_iso = (() => {
  // 黄金の宝箱　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 40; OY = 54; K = 0.99;
  const gold = R("8a3a0a bc640c e4940e fcc222 ffe65c 461a04 fffce0", 0.95);
  const trim = R("a45c0a da940e ffc820 ffec66 fffbc4 522604 ffffff", 0.94);
  const panel = R("5e1e08 863410 ac4e12 ce6e18 ea9428 341004");
  const ruby = R("5a0220 960828 d81234 ff4856 ffa4aa 340214 ffffff", 0.9);
  const GLOW = hx("fff8b4"), GLOW2 = hx("ffdc3c"), GLOW3 = hx("f49a10"), HOLE = hx("3a1404"), SPARK_LINE = hx("b0600a");
  const W = 17.5, D = 11.5, H = 18;

  function chest() {
    grp(() => box([0, 0, H / 2 + 1], [W, D, H / 2 - 1], (x, y, z, face) => {
      if (face === 4) return y > D - 7 ? GLOW : y > -4 ? GLOW2 : GLOW3;
      const u = face < 2 ? y : x, half = face < 2 ? D - 4 : W - 5;
      if (Math.abs(u) < half && z > 4.6 && z < 14.4) {
        if (Math.abs(u) > half - 1.2 || z > 13.2 || z < 5.8) return gold[1];
        return ((u + 40) % 5.2) < 0.9 ? panel[1] : panel;
      }
      aux = x - y + z;
      return gold;
    }), 1);
    // 縁と角の金具
    for (const z of [2, H - 1.5]) {
      grp(() => {
        for (const s of [-1, 1]) {
          box([s * (W - 0.4), 0, z], [1.5, D + 1.1, 1.6], (x, y, h) => { aux = x - y + h; return trim; });
          box([0, s * (D - 0.4), z], [W + 1.1, 1.5, 1.6], (x, y, h) => { aux = x - y + h; return trim; });
        }
      }, 1);
    }
    for (const x of [-W, W]) for (const y of [-D, D]) {
      grp(() => box([x, y, H / 2], [2, 2, H / 2], trim), 1);
      grp(() => box([x, y, -0.6], [2.6, 2.6, 1.8], gold), 1);
      grp(() => ell([x + Math.sign(x) * 1.8, y + Math.sign(y) * 1.8, H / 2], 1.3, trim), 1);
    }
    grp(() => box([0, D + 1.2, 10.4], [5.4, 1.2, 6.4], trim), 1);
    grp(() => ell([0, D + 2.4, 13], [3.4, 2, 3.6], ruby), 1);
    stamp([-1, D + 4.6, 14.4], ["WW", "W."], { W: ruby[6] }, 4);
    stamp([0, D + 3, 7], ["KKK", "KKK", ".K.", ".K."], { K: HOLE }, 4);
  }

  function lid(open) {
    turn(Rx(open), [0, -D, H + 0.6], () => {
      const arc = [];
      for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; arc.push([Math.cos(a) * (D + 0.4), H + 0.8 + Math.sin(a) * 11.6]); }
      // 横（x軸方向）にのびるかまぼこ形
      const cyl = (x0, x1, grow, m) => {
        const P = [[1, 0, 0, x1], [-1, 0, 0, -x0]];
        for (let i = 0; i < arc.length; i++) {
          const a = arc[i], b = arc[(i + 1) % arc.length];
          let ny = b[1] - a[1], nz = a[0] - b[0];
          const l = Math.hypot(ny, nz); ny /= l; nz /= l;
          let d = ny * a[0] + nz * a[1];
          if (d - nz * (H + 5) < 0) { ny = -ny; nz = -nz; d = -d; }
          P.push([0, ny, nz, d + grow]);
        }
        hull(P, [(x0 + x1) / 2, 0, H + 6], Math.hypot((x1 - x0) / 2, D + 1.4, 8), m);
      };
      grp(() => cyl(-W, W, 0, (x, y, z, face) => {
        aux = x - y + z;
        if (face < 2) return Math.hypot(y, (z - H - 1) * 1.05) < 7.6 && z > H + 3 ? panel : gold;
        const a = Math.atan2((z - H - 0.8) / 11.6, y / (D + 0.4));
        if (Math.abs(x) > 3.6 && Math.abs(x) < W - 3.4 && ((a * 12 / Math.PI + 12) % 3) < 0.35) return gold[1];
        return gold;
      }), 1);
      for (const [x0, x1] of [[-W - 0.6, -W + 3], [-2.8, 2.8], [W - 3, W + 0.6]]) {
        grp(() => cyl(x0, x1, 0.9, (x, y, z) => { aux = x - y + z; return trim; }), 1);
      }
      grp(() => box([0, D + 0.4, H + 1.6], [W + 0.4, 1.1, 0.9], (x, y, z) => { aux = x - y + z; return trim; }), 1);
      grp(() => box([0, D + 1.4, H + 2.4], [3.4, 1, 2.4], trim), 1);
      for (const x of [-W + 1.2, 0, W - 1.2]) for (const a of [0.9, 1.7]) {
        grp(() => ell([x, Math.cos(a) * (D + 1.6), H + 0.8 + Math.sin(a) * 12.8], 1.3, ruby), 1);
      }
    });
  }

  function scene(t) {
    const step = Math.round((Math.sin(t / 48 * Math.PI * 2 - 1.2) + 1) * 2.5);
    layer("chest", chest);
    layer("lid" + step, () => lid(0.2 + step * 0.04));
    const p = (t % 24) * 3.4 - 22;
    sweep((a) => (a > p && a < p + 3 ? trim[6] : 0));
    // 隙間からこぼれる星の光
    for (let n = 0; n < 7; n++) {
      const q = ((t + n * 7) % 24) / 24, x = -14 + (n * 11) % 29;
      const sx = OX + K * (x - D - 1) + Math.sin(q * 6 + n) * 1.5, sy = OY + K * ((x + D + 1) / 2 - H - 2) - q * 11;
      later(() => spark(sx, sy, q < 0.2 ? 0 : q < 0.5 ? (n % 3 ? 1 : 2) : q < 0.8 ? 0 : -1, GLOW2, SPARK_LINE));
    }
    twinkle(t, 6, 13, 20, GLOW2, SPARK_LINE);
    twinkle(t, 22, 68, 30, GLOW2, SPARK_LINE);
    twinkle(t, 38, 58, 8, GLOW2, SPARK_LINE);
    twinkle(t, 14, 24, 9, GLOW2, SPARK_LINE, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_golden_chest_iso;
},
function(){
const tool_copper_key_iso = (() => {
  // 銅の古い鍵　12fps・48コマ（2:1アイソメ立体）
  const SIZE = 80, LEN = SIZE * SIZE, LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(img.data.buffer);

  // 2:1アイソメ投影。画面の点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで明暗を決める
  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  // 材質：暗→明の5段、輪郭色、光沢色。sp は鏡面反射が出る境目
  function R(s, sp) { const a = s.split(" ").map(hx); if (a.length < 7) a.push(0xffffffff); a.sp = sp || 0; return a; }
  const LX = -0.2, LY = 0.55, LZ = 0.81, HX = 0.246, HY = 0.737, HZ = 0.630;

  const E = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function mm(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rv(axis, a) { // 任意の軸まわりの回転
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 列が u（軸）, v, w（面の向き）になる回転
  function basis(u, w) {
    const U = norm(u), d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2];
    const W = norm([w[0] - U[0] * d, w[1] - U[1] * d, w[2] - U[2] * d]), V = cross(W, U);
    return [U[0], V[0], W[0], U[1], V[1], W[1], U[2], V[2], W[2]];
  }

  let OX = 40, OY = 52, K = 1;
  let M = E, T = [0, 0, 0], prims = [], decals = [], nid = 0, gid = 0, hard = 0, aux = -999;
  function tf(m, t, fn) {
    const pm = M, pt = T, q = mv(pm, t);
    M = mm(pm, m); T = [q[0] + pt[0], q[1] + pt[1], q[2] + pt[2]];
    fn(); M = pm; T = pt;
  }
  function turn(m, p, fn) { const q = mv(m, p); tf(m, [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fn); }
  function grp(fn, line) { const g = gid, h = hard; gid = g || ++nid; if (line) hard = 1; fn(); gid = g; hard = h; }
  function edged(fn) { const h = hard; hard = 1; fn(); hard = h; }
  function world(p) { const w = mv(M, p); return [w[0] + T[0], w[1] + T[1], w[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) / 2 - w[2])), w[0] + w[1] + w[2]]; }
  function add(o, c, r) { o.M = M; o.T = T; o.id = gid || ++nid; o.h = hard; o.bc = world(c); o.br = r; prims.push(o); }

  function hull(planes, c, r, m) { add({ k: 0, P: planes.flat(), m }, c, r); }
  function box(c, h, m) {
    hull([[1, 0, 0, c[0] + h[0]], [-1, 0, 0, h[0] - c[0]], [0, 1, 0, c[1] + h[1]], [0, -1, 0, h[1] - c[1]], [0, 0, 1, c[2] + h[2]], [0, 0, -1, h[2] - c[2]]], c, Math.hypot(h[0], h[1], h[2]), m);
  }
  function ell(c, r, m, clips) {
    const e = typeof r === "number" ? [r, r, r] : r;
    add({ k: 1, c, e, P: clips ? clips.flat() : [], m }, c, Math.max(e[0], e[1], e[2]));
  }
  function cone(cx, cy, z0, z1, r0, r1, m) {
    add({ k: 2, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], m }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function rod(a, b, r0, r1, m) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]), z = norm(d);
    const x = norm(cross(Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], z)), y = cross(z, x);
    tf([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], a, () => cone(0, 0, 0, len, r0, r1, m));
  }
  function chain(pts, r0, r1, m) { // 点列に沿う先細りの管（手足・しっぽ・ひも）。継ぎ目は球でつなぐ
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    if (Array.isArray(m)) m = m.slice(); // 管には光沢点を出さない
    grp(() => {
      let d = 0;
      for (let i = 0; i < pts.length; i++) {
        const r = r0 + (r1 - r0) * d / total;
        ell(pts[i], r, m);
        if (i < seg.length) { d += seg[i]; rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * d / total, m); }
      }
    });
  }
  function sdf(d, r, m) { add({ k: 3, d, r, m }, [0, 0, 0], r); }
  function torus(R0, r, m) { sdf((x, y, z) => { const q = Math.sqrt(x * x + y * y) - R0; return Math.sqrt(q * q + z * z) - r; }, R0 + r + 0.6, m); }
  function plate(c, r, m) { add({ k: 4, m }, c, r); } // 局所 z=0 の薄板。m が null を返す所は抜ける
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); decals.push({ s, rows, pal, z: s[2] + tol }); }
  function line(p, q, c, tol = 2.5) { decals.push({ a: scr(p), b: scr(q), c, tol }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hf = -1;
  function cast(p, ox, oy, oz, dx, dy, dz) {
    if (p.k < 2) {
      let lo = -1e9, hi = 1e9, f = -1;
      if (p.k === 1) {
        const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const q = Math.sqrt(D); lo = (-B - q) / A; hi = (-B + q) / A;
      }
      const P = p.P;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i >> 2; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; hf = f;
      if (f >= 0) { hnx = P[f * 4]; hny = P[f * 4 + 1]; hnz = P[f * 4 + 2]; }
      else if (p.k === 1) {
        const c = p.c, e = p.e;
        hnx = (ox + hs * dx - c[0]) / (e[0] * e[0]); hny = (oy + hs * dy - c[1]) / (e[1] * e[1]); hnz = (oz + hs * dz - c[2]) / (e[2] * e[2]);
      } else return false;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hf = 0; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; hf = -1; hnx = ux + hs * dx; hny = uy + hs * dy; hnz = -kk * (q[4] + kk * (oz + hs * dz - q[2]));
      }
    } else if (p.k === 3) {
      const A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - p.r * p.r);
      if (D < 0) return false;
      const sq = Math.sqrt(D), end = (-B - sq) / A, len = Math.sqrt(A), f = p.d;
      let s = (-B + sq) / A;
      for (let i = 0; i < 48; i++) {
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, v = f(x, y, z);
        if (v < 0.08) {
          const e = 0.05;
          hnx = f(x + e, y, z) - v; hny = f(x, y + e, z) - v; hnz = f(x, y, z + e) - v; hs = s; hf = -1;
          break;
        }
        s -= v / len;
        if (s < end || i === 47) return false;
      }
    } else {
      if (Math.abs(dz) < 1e-6) return false;
      hs = -oz / dz; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hf = dz > 0 ? 0 : 1;
    }
    const l = Math.sqrt(hnx * hnx + hny * hny + hnz * hnz) || 1;
    hnx /= l; hny /= l; hnz /= l;
    return true;
  }

  const zc = new Float32Array(LEN), cc = new Uint32Array(LEN), lc = new Uint32Array(LEN);
  const ic = new Int32Array(LEN), fc = new Uint8Array(LEN), ac = new Float32Array(LEN);
  function bake(fn) { // 立体の組を一度だけ描いて、画素の一覧にして覚えておく
    prims = []; decals = []; M = E; T = [0, 0, 0]; gid = 0; hard = 0;
    zc.fill(-1e9); cc.fill(0);
    fn();
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) / 2 - p.bc[2]);
      const rx = K * p.br * 1.42 + 1, ry = K * p.br * 1.23 + 1, far = p.bc[0] + p.bc[1] + p.bc[2] + p.br * 1.74;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const m = p.M, t = p.T;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (zc[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ax = sy + sx / 2 - t[0], ay = sy - sx / 2 - t[1], az = -t[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!cast(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= zc[i]) continue;
          const nx = m[0] * hnx + m[1] * hny + m[2] * hnz, ny = m[3] * hnx + m[4] * hny + m[5] * hnz, nz = m[6] * hnx + m[7] * hny + m[8] * hnz;
          let mat = p.m;
          aux = -999;
          const light = nx * LX + ny * LY + nz * LZ;
          const level = light > 0.93 ? 4 : light > 0.7 ? 3 : light > 0.3 ? 2 : light > -0.25 ? 1 : 0;
          if (typeof mat === "function") {
            mat = mat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hf, level);
            if (mat === null) continue;
          }
          if (typeof mat === "number") { cc[i] = mat; lc[i] = hx("2a1428"); }
          else {
            cc[i] = mat.sp && hf < 0 && nx * HX + ny * HY + nz * HZ > mat.sp ? mat[6] : mat[level];
            lc[i] = mat[5];
          }
          zc[i] = depth; ic[i] = p.id; fc[i] = p.h; ac[i] = aux;
        }
      }
    }
    for (const d of decals) {
      if (d.rows) {
        const w = d.rows[0].length, h = d.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = d.rows[j][k];
          if (ch === ".") continue;
          const i = (d.s[1] - (h >> 1) + j) * SIZE + d.s[0] - (w >> 1) + k;
          if (cc[i] && zc[i] <= d.z) cc[i] = d.pal[ch];
        }
      } else {
        const a = d.a, b = d.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const i = Math.round(a[1] + (b[1] - a[1]) * k / n) * SIZE + Math.round(a[0] + (b[0] - a[0]) * k / n);
          if (cc[i] && zc[i] <= a[2] + (b[2] - a[2]) * k / n + d.tol) cc[i] = d.c;
        }
      }
    }
    const list = [];
    for (let i = 0; i < LEN; i++) if (cc[i]) list.push(i);
    return { p: list, z: list.map(i => zc[i]), c: list.map(i => cc[i]), l: list.map(i => lc[i]), d: list.map(i => ic[i]), f: list.map(i => fc[i]), a: list.map(i => ac[i]) };
  }

  const Z = new Float32Array(LEN), C = new Uint32Array(LEN), Ln = new Uint32Array(LEN);
  const Id = new Int32Array(LEN), Hd = new Uint8Array(LEN), Ax = new Float32Array(LEN), B = new Uint32Array(LEN);
  const cache = new Map();
  let fx = [];
  function layer(key, fn, dx = 0, dy = 0) {
    let o = cache.get(key);
    if (!o) cache.set(key, o = bake(fn));
    for (let k = 0; k < o.p.length; k++) {
      const x = o.p[k] % SIZE + dx, y = (o.p[k] / SIZE | 0) + dy;
      if (x < 2 || y < 2 || x > SIZE - 3 || y > SIZE - 3) continue;
      const i = y * SIZE + x;
      if (o.z[k] <= Z[i]) continue;
      Z[i] = o.z[k]; C[i] = o.c[k]; Ln[i] = o.l[k]; Id[i] = o.d[k]; Hd[i] = o.f[k]; Ax[i] = o.a[k];
    }
  }
  // aux を記録した面だけに光の帯を走らせる
  function sweep(fn) {
    for (let i = 0; i < LEN; i++) if (C[i] && Ax[i] > -900) { const c = fn(Ax[i], i % SIZE, i / SIZE | 0); if (c) C[i] = c; }
  }
  function compose() { // 部品の境目と外周に輪郭線を引く
    B.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        let c = C[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!C[j]) continue;
          if (!C[i]) { c = Ln[j]; break; }
          if (Id[j] !== Id[i] && Z[j] > Z[i] + (Hd[j] ? 0.7 : 6)) { c = Ln[j]; break; }
        }
        B[i] = c;
      }
    }
  }
  function later(f) { fx.push(f); }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) B[y * SIZE + x] = c; }
  function under(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1 && !B[y * SIZE + x]) B[y * SIZE + x] = c; }
  // 縁取りつきの小さな図形。pts は中心からのずれ [dx, dy, 色]
  function blot(x, y, pts, edge) {
    x = Math.round(x); y = Math.round(y);
    if (edge) for (const q of pts) { under(x + q[0] - 1, y + q[1], edge); under(x + q[0] + 1, y + q[1], edge); under(x + q[0], y + q[1] - 1, edge); under(x + q[0], y + q[1] + 1, edge); }
    for (const q of pts) put(x + q[0], y + q[1], q[2]);
  }
  function spark(x, y, r, col, edge) {
    if (r < 0) return;
    const pts = [[0, 0, 0xffffffff]];
    for (let k = 1; k <= r; k++) { const c = k === 1 && r > 1 ? 0xffffffff : col; pts.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]); }
    if (r > 2) pts.push([1, 1, col], [-1, 1, col], [1, -1, col], [-1, -1, col]);
    blot(x, y, pts, edge);
  }
  // at から8コマの間だけ瞬く星
  function twinkle(t, at, x, y, col, edge, big = 3) {
    const a = (t - at + LOOP) % LOOP;
    if (a < 10) later(() => spark(x, y, Math.min(big, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][a]), col, edge));
  }

  OX = 41.4; OY = 39.5; K = 0.947;
  const copper = R("5c1e0c 8c3614 bc5a24 e4843a ffb874 2e0e06 ffeed4", 0.94);
  const deep = R("48160a 702a10 984418 bc6226 dc8844 2e0e06");
  const verdigris = R("14584c 228070 3cac94 6ed0b4 aeeed6 0a2c28");
  const GLINT = hx("ffd8a0"), GLINT_LINE = hx("8c3410");
  const AXIS = [0.8, -0.12, -0.56], FACE = [0.45, 0.75, 0.48];

  // 古びた銅の肌：ところどころに緑青と打ち傷
  function aged(x, y) {
    aux = x - y * 0.6;
    const n = Math.sin(x * 0.53 + y * 0.31) * Math.sin(y * 0.71 - x * 0.23 + 1.7) * Math.sin(x * 0.19 + 2.1);
    if (n > 0.62) return verdigris;
    return n < -0.66 ? deep : copper;
  }

  function key(sway) {
    const u = norm(AXIS);
    turn(Rv([1, 1, 1], sway), [-19 * u[0], -19 * u[1], -19 * u[2]], () => tf(basis(AXIS, FACE), [0, 0, 0], () => {
      grp(() => tf(E, [-19.5, 0, 0], () => torus(10, 4, aged)), 1);
      for (const a of [Math.PI, Math.PI / 2, -Math.PI / 2]) {
        grp(() => ell([-19.5 + Math.cos(a) * 13.6, Math.sin(a) * 13.6, 0], 3.3, copper), 1);
      }
      grp(() => tf(E, [-19.5, 0, 3.4], () => torus(10, 1.1, deep)), 1);
      grp(() => rod([-8, 0, 0], [26, 0, 0], 3.2, 3.2, aged), 1);
      for (const [x0, x1, r] of [[-9.6, -6.4, 5.4], [-4.6, -2.6, 4.6], [10.5, 12.5, 4.2]]) {
        grp(() => rod([x0, 0, 0], [x1, 0, 0], r, r, copper), 1);
      }
      grp(() => ell([27, 0, 0], [3.6, 3.8, 3.8], copper), 1);
      grp(() => {
        box([20.5, 5.2, 0], [5.8, 3.4, 2.3], aged);
        box([16.8, 10.2, 0], [2.1, 2.8, 2.3], aged);
        box([24.2, 9.6, 0], [2.1, 2.2, 2.3], aged);
      }, 1);
      line([14.6, 5.4, 2.4], [26, 5.4, 2.4], deep[1], 3);
    }));
  }

  function scene(t) {
    const sway = Math.round(Math.sin(t / 48 * Math.PI * 2) * 4);
    const dy = Math.round(Math.sin(t / 24 * Math.PI * 2) * 1.4);
    layer("k" + sway, () => key(sway * 0.022), 0, dy);
    const p = (t % 48) * 2.4 - 34;
    sweep((a) => (a > p && a < p + 2.8 ? copper[6] : a > p - 3.6 && a < p - 2.4 ? copper[4] : 0));
    twinkle(t, 8, 23, 12 + dy, GLINT, GLINT_LINE);
    twinkle(t, 24, 60, 49 + dy, GLINT, GLINT_LINE, 2);
    twinkle(t, 40, 13, 55, GLINT, GLINT_LINE, 2);
    twinkle(t, 32, 58, 21, GLINT, GLINT_LINE, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    Z.fill(-1e9); C.fill(0); fx = [];
    scene(t);
    compose();
    for (const f of fx) f();
    screen.set(B);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_copper_key_iso;
}
]);
