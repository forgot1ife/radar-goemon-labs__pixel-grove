window.pixelBatch("9761-iso",[
function(){
const mon_baby_dragon_gold_iso = (() => {
  // 黄金の子竜　12fps・48コマ（2:1アイソメ立体）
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

  OX = 41; OY = 60; K = 0.96;
  const gold = R("8c4010 c26e12 ee9e18 ffcc2e ffee72 4a1e14 fffbe0", 0.96);
  const belly = R("b07430 d89c46 f8cc74 ffe6a4 fff6d0 5a2c14");
  const plateLine = R("905420 b87a30 dca250 f0c070 fcdc98 5a2c14");
  const membrane = R("5c0a28 8e1430 c82638 ee4a44 ff8466 3a0a1c");
  const bone = R("96480e c87414 f0a41c ffce34 fff078 4a1c10");
  const ivory = R("9a7c64 c4a884 ead6ac fff0d0 fffdf0 4a2c20");
  const red = R("6a1020 9c2028 d43c30 f4683c ff9c60 3c0c16");
  const INK = hx("2a1420"), WHITE = hx("ffffff"), BROWN = hx("8a3c14"), BLUSH = hx("ff7c5c");
  const eye = [".KKKK.", "KWWKKK", "KWWKKK", "KKKKKK", "KKKOOK", ".KKKK."];
  const shut = ["......", "......", "K....K", "KK..KK", ".KKKK."];
  const eyePal = { K: INK, W: WHITE, O: hx("c2501c") };
  const FACE = Rz(0.54);

  function wing(side, flap) {
    const out = norm([side > 0 ? -0.6 : 0.12, side * (side > 0 ? 0.8 : 1) * Math.cos(flap), Math.sin(flap) * (side > 0 ? 1 : 0.7)]);
    const nrm = cross(out, [0, 0, 1]);
    const shape = [[0, -3], [2, 8], [8, 16], [18, 21], [17, 13], [19, 6], [14, 8], [13, 1], [8, 4], [5, -5], [0, -6]];
    const bones = [[0, 1, 8, 15], [8, 15, 17, 20], [8, 15, 18, 7], [8, 15, 12, 2], [8, 15, 5, -4]];
    tf(mm(basis(out, nrm), Rz(side > 0 ? -0.08 : -0.45)), [-8, side * 8, side > 0 ? 25 : 29], () => {
      plate([9, 7, 0], 17, (u, v) => {
        let inside = false;
        for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
          const a = shape[i], b = shape[j];
          if ((a[1] > v) !== (b[1] > v) && u < a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])) inside = !inside;
        }
        if (!inside) return null;
        let best = 99, first = 99;
        bones.forEach((s, n) => {
          const dx = s[2] - s[0], dy = s[3] - s[1], k = Math.max(0, Math.min(1, ((u - s[0]) * dx + (v - s[1]) * dy) / (dx * dx + dy * dy)));
          const d = Math.hypot(u - s[0] - dx * k, v - s[1] - dy * k);
          best = Math.min(best, d);
          if (n < 2) first = Math.min(first, d);
        });
        if (first < 1.25) return first < 0.6 ? bone[4] : bone[3];
        if (best < 0.75) return bone[2];
        const fold = Math.atan2(v - 15, u - 8);
        return membrane[Math.sin(fold * 4.2) > 0.2 ? 3 : best < 1.7 ? 1 : 2];
      });
      ell([8, 15, 0], 1.7, bone);
      rod([8, 15, 0], [6.5, 19.5, 0], 1.3, 0.3, ivory);
    });
  }

  function body() {
    tf(FACE, [0, 0, 0], () => {
      ell([-3, 0, 14], [11.5, 11, 13], (x, y, z) => {
        if (x > 2.2 && Math.abs(y) < 7.4 - Math.max(0, z - 18) * 0.25) return (z + y * y * 0.035) % 4 < 0.95 ? plateLine : belly;
        return gold;
      });
      for (const s of [-1, 1]) {
        grp(() => ell([-5, s * 10, 9], [8.5, 5, 8], gold), 1);
        grp(() => {
          ell([1, s * 11.5, 3], [7.5, 4.4, 3.2], gold);
          for (const d of [-2, 1.6]) ell([8, s * 11.5 + d, 2], 1.35, ivory);
        }, 1);
        grp(() => {
          chain([[3, s * 7, 20], [7, s * 8, 13], [10.5, s * 7, 5]], 3.9, 3.1, gold);
          ell([12, s * 7, 3], [4.6, 3.8, 3], gold);
          for (const d of [-2, 1.6]) ell([16, s * 7 + d, 2], 1.25, ivory);
        }, 1);
      }
      grp(() => {
        chain([[-11, 0, 7], [-18, 8, 4], [-17, 18, 4], [-9, 23, 6], [-5, 23, 11]], 5, 2, gold);
      }, 1);
      grp(() => {
        tf(basis([0.45, 0.1, 0.9], [0.55, 0.85, 0]), [-5, 23, 12], () => {
          plate([4, 0, 0], 9, (u, v) => (u >= -1 && u <= 10 && Math.abs(v) <= (u < 2.5 ? 2.2 + u : 4.7 * (10 - u) / 7.5) ? red[Math.abs(v) < 0.7 ? 4 : v > 0 ? 3 : 2] : null));
        });
      }, 1);
      for (const [x, z, h] of [[-12, 23, 3.5], [-13.5, 17, 3]]) rod([x + 2, 0, z], [x - h, 0, z + h * 0.7], 2, 0.3, red);
    });
  }

  function head(blink) {
    tf(FACE, [0, 0, 0], () => {
      ell([3, 0, 25], [8, 8, 8], gold);
      grp(() => {
        ell([4.5, 0, 34.5], [11.8, 12.2, 11], (x, y, z) => (x > 10 && Math.hypot(y - (y > 0 ? 9.4 : -9.4), z - 31.2) < 2.3 ? BLUSH : gold));
        ell([13.5, 0, 30.5], [8, 8, 5.8], gold);
      });
      for (const s of [-1, 1]) {
        grp(() => chain([[2, s * 6, 43], [-3, s * 8.5, 48], [-9, s * 9.5, 49.5]], 3, 0.8, ivory), 1);
        tf(basis([-0.55, s, 0.15], [1, s * 0.4, 0]), [0.5, s * 10.5, 34.5], () => {
          plate([5, 0, 0], 8, (u, v) => {
            const v2 = s > 0 ? v : -v;
            const top = 4.5 - u * 0.18, low = -4 + u * 0.55 + Math.abs((u % 4) - 2) * 1.1;
            return u >= 0 && u <= 10 && v2 < top && v2 > low ? (Math.abs(v2 - u * 0.15) < 0.8 ? gold : red) : null;
          });
        });
        stamp([14.6, s * 6.4, 37.6], blink ? shut : eye, eyePal, 5);
        stamp([21.2, s * 2.8, 32.6], ["KK"], { K: BROWN }, 2.5);
      }
      line([21, -4.5, 30], [21.4, 0, 28.8], INK, 3);
      line([21.4, 0, 28.8], [19, 5.5, 29.8], INK, 3);
      stamp([21.4, -2.6, 27.8], ["W", "W"], { W: WHITE }, 3);
    });
  }

  function scene(t) {
    const flap = Math.round(3 + 3 * Math.sin(t / 16 * Math.PI * 2));
    const bob = Math.sin(t / 24 * Math.PI * 2) > 0.35 ? -1 : 0;
    const blink = t === 20 || t === 21 || t === 22;
    layer("body", body);
    layer("wl" + flap, () => wing(1, -0.14 + flap * 0.12));
    layer("wr" + flap, () => wing(-1, -0.14 + flap * 0.12));
    layer("head" + blink, () => head(blink), 0, bob);
    // 金色の光の息
    for (let n = 0; n < 4; n++) {
      const p = ((t + n * 6) % 24) / 24;
      if (p > 0.9) continue;
      const x = 52 + p * 20 + Math.sin(p * 9 + n) * 1.5, y = 45 + p * 5 - p * p * 17 + (n % 2 ? 3 : -2) * p;
      later(() => spark(x, y, p < 0.15 ? 0 : p < 0.35 ? 1 : p < 0.7 ? 2 : p < 0.8 ? 1 : 0, hx("ffc21e"), hx("9a4a10")));
    }
    twinkle(t, 6, 14, 14, hx("ffd028"), hx("9a4a10"), 2);
    twinkle(t, 30, 68, 20, hx("ffd028"), hx("9a4a10"), 2);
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
return mon_baby_dragon_gold_iso;
},
function(){
const mon_plant_chomp_iso = (() => {
  // パックン草　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40.5; OY = 68.7; K = 0.953;
  const red = R("68081f 9c102a d2202c f4483a ff8a66 3a0616 ffd8c8", 0.97);
  const lip = R("98203a c63442 ec585a ff8478 ffb4a0 4a0a1c");
  const maw = R("2a0418 42081e 5e0e2a 7e1634 9c223e 22030f");
  const cream = R("c07c34 e0a84c fcd878 fff0b0 fffada 6a2c14");
  const tooth = R("a89aa8 d2c8d0 f4eee6 fffbf2 ffffff 4a2438");
  const tongue = R("84163c b8284e e64c6c ff7c8c ffaeb0 52081e");
  const leaf = R("0c4236 14663a 2a9a3e 58c446 a0e858 0a2a26");
  const leafLine = R("1c5c34 3a8a3c 74bc44 a8dc58 d0f47c 0a2a26");
  const stem = R("124630 1e6a36 34933c 5cba46 98dc5c 0a2a22");
  const sunpetal = R("a4460e d2700e f8a416 ffcc34 ffea72 58200c");
  const INK = hx("2a0a18"), WHITE = hx("ffffff"), GOLD = hx("ffd234"), RUBY = hx("a80c28");
  const FACE = Rz(0.62);
  const spots = [[0.25, 0.3, 0.92, 0.25], [0.72, -0.28, 0.63, 0.14], [-0.35, 0.72, 0.6, 0.23], [-0.5, -0.4, 0.77, 0.22], [0.15, 0.97, 0.2, 0.2],
    [0.75, 0.65, 0.12, 0.13], [-0.75, 0.62, 0.2, 0.18], [0.3, -0.85, 0.42, 0.2], [0.62, 0.62, -0.48, 0.17], [-0.15, 0.85, -0.5, 0.19], [0.95, -0.15, -0.28, 0.14], [-0.9, 0.05, 0.42, 0.16]].map(s => [norm(s), Math.cos(s[3])]);
  const eye = [".KKKK.", "KWWWKK", "KWYYKK", "KYKKWK", "KYKKYK", ".KKKK."];

  // rx, rz の半球。sign は上あご 1 / 下あご -1
  function jaw(sign, rx, rz) {
    const cx = rx - 2;
    ell([cx, 0, 0], [rx, rx, rz], (x, y, z, face) => {
      const ex = (x - cx) / rx, ey = y / rx, ez = z / rz;
      if (face === 0) {
        const d = Math.hypot(ex, ey);
        return d > 0.86 ? lip : d > 0.55 ? maw : maw[1];
      }
      const q = Math.hypot(ex, ey, ez);
      for (const s of spots) {
        const dot = (ex * s[0][0] + ey * s[0][1] + ez * sign * s[0][2]) / q;
        if (dot > s[1]) return cream;
      }
      return red;
    }, [[0, 0, -sign, 0]]);
    for (let n = -3; n <= 3; n++) {
      const a = (n + (sign > 0 ? 0 : 0.5)) * 0.5;
      if (a > 1.6) continue;
      const x = cx + Math.cos(a) * (rx - 2.4), y = Math.sin(a) * (rx - 2.4);
      grp(() => rod([x, y, sign * 0.8], [x + 1.2 * Math.cos(a), y + 1.2 * Math.sin(a), -sign * (sign > 0 ? 6 : 5)], 2.3, 0.15, tooth), 1);
    }
  }

  function head(open) {
    const g = open * Math.PI / 180;
    tf(FACE, [0, 0, 36], () => {
      ell([-9, 0, -1], [8, 10.5, 9], red);
      tf(Ry(-g), [-11, 0, 1], () => {
        jaw(1, 16.5, 14.5);
        for (const s of [-1, 1]) {
          const dir = [0.7, s * 0.4, 0.62];
          const p = [14.5 + 16.5 * dir[0], 16.5 * dir[1], 14.5 * dir[2]];
          grp(() => ell([p[0] - 0.9, p[1] - s * 0.3, p[2] - 0.6], 3.7, tooth), 1);
          stamp([p[0] + 2.2, p[1], p[2] + 0.6], eye, { K: INK, W: WHITE, Y: GOLD }, 6);
          line([p[0] + 0.5, p[1] + s * 4, p[2] + 5.6], [p[0] + 2.5, p[1] - s * 2.4, p[2] + 2.6], INK, 5);
        }
      });
      tf(Ry(g * 0.4), [-11, 0, -1], () => {
        jaw(-1, 15.5, 11.5);
        grp(() => {
          ell([16, 0, -0.6], [9.5, 7.5, 2.8], (x, y) => (Math.abs(y) < 0.8 && x > 14 ? tongue[1] : tongue));
          ell([23.5, 0, 0.8], [4.4, 4.6, 2.1], tongue);
        }, 1);
      });
    });
    // 首もとの花びら襟
    for (let n = 0; n < 7; n++) {
      const a = n / 7 * Math.PI * 2 + 0.45, d = [Math.cos(a), Math.sin(a), 0];
      tf(basis([d[0], d[1], -0.12], [d[0] * 0.25, d[1] * 0.25, 1]), [-5, -3, 21], () => {
        plate([10, 0, 0], 11, (u, v) => {
          const w = 5.6 * Math.sin(Math.PI * Math.pow(Math.max(0, Math.min(1, u / 18)), 0.75));
          if (u < 0 || u > 18 || Math.abs(v) > w) return null;
          return Math.abs(v) < 0.7 && u > 5 && u < 14 ? sunpetal[4] : sunpetal;
        });
      });
    }
  }

  function blade(base, dir, len, wid) {
    for (const s of [-1, 1]) {
      tf(mm(basis(dir, [0, 0, 1]), Rx(s * 0.3)), base, () => {
        plate([len / 2, 0, 0], len / 2 + 1, (u, v) => {
          if (v * s < 0) return null;
          const k = u / len, w = wid * Math.sin(Math.PI * Math.pow(Math.max(0, Math.min(1, k)), 0.7));
          if (k < 0 || k > 1 || Math.abs(v) > w) return null;
          if (Math.abs(v) < 0.75) return leafLine;
          return (u - Math.abs(v) * 1.1 + 40) % 5 < 0.9 ? leafLine[1] : leaf;
        });
      });
    }
  }

  function base(sway) {
    blade([-6, -2, 5], [-0.7, 0.72 + sway * 0.06, 0.3], 24, 8);
    blade([-3, -5, 6], [0.72 + sway * 0.06, -0.7, 0.26], 24, 8);
    blade([-5, -5, 3], [-0.65, -0.7, 0.55], 20, 6.5);
    blade([-1, -1, 3], [0.82, 0.57, 0.12], 15, 5.5);
    grp(() => chain([[-1, 0, 1], [-8, -4, 8], [-9, -5, 17], [-6, -3, 25]], 4.2, 3.6, stem), 1);
    for (const [p, q] of [[[-6, 0, 7], [0, 3, 10]], [[-8, -4, 14], [-14, -2, 17]], [[-7, -2, 13], [-3, 3, 16]]]) rod(p, q, 1.5, 0.2, cream);
  }

  const OPEN = [6, 12, 20, 28, 34, 38, 40, 40, 38, 36, 34, 34, 34, 34, 30, 20, 6, 0, 0, 2, 2, 4, 4, 6];
  function scene(t) {
    const open = OPEN[t % 24];
    const s = Math.sin(t / 48 * Math.PI * 2);
    const dx = Math.round(s * 1.4), dy = open === 0 ? 1 : 0;
    const sway = Math.round(Math.sin(t / 24 * Math.PI * 2));
    layer("base" + sway, () => base(sway));
    layer("head" + open, () => head(open), dx, dy);
    if (t % 24 === 17 || t % 24 === 18) later(() => {
      for (const [x, y, a, b] of [[67, 27, 1, -1], [71, 37, 1, 0], [68, 46, 1, 1]]) {
        blot(x + dx, y, [[0, 0, GOLD], [a, b, GOLD], [a * 2, b * 2, WHITE]], RUBY);
      }
    });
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
return mon_plant_chomp_iso;
},
function(){
const mon_snow_slime_iso = (() => {
  // 雪だるまスライム　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 57.3; K = 0.91;
  const snow = R("8c9ed0 b0c4ec d8e6fc f2f8ff ffffff 38406c ffffff", 0.975);
  const red = R("66082a 98102e cc2434 ee4a42 ff866c 3c061e");
  const redDark = R("54062a 7a0c2c a81a30 c8303a e85a52 3c061e");
  const pail = R("1c3a6c 285e9c 3886c2 5cb0dc a4e0f6 121c44 f0fcff", 0.955);
  const pailBand = R("102858 1a4480 2a66a8 408ac4 70b8e0 0c1436 d0f0ff", 0.955);
  const wire = R("3a4060 58607c 7c869e a8b2c4 dce2ee 1c1c34");
  const INK = hx("24183c"), WHITE = hx("ffffff"), PINK = hx("ff96b4"), ROSE = hx("ff6e96"), FLAKE = hx("8ccaff"), FLAKE_LINE = hx("3c5ca8");
  const FACE = 0.76;
  const eye = [".KK.", "KWWK", "KWKK", "KKKK", "KKKK", ".KK."];
  const mouth = ["K...K...K", "K...K...K", ".KKK.KKK."];
  const blush = [".PPP.", "PRPRP", ".PPP."];

  function body(rx, rz) {
    const cz = rz * 0.42;
    const on = (a, z, r = rx, h = rz) => {
      const k = Math.sqrt(Math.max(0.05, 1 - ((z - cz) / h) ** 2));
      return [Math.cos(a) * r * k, Math.sin(a) * r * k, z];
    };
    const top = cz + rz;
    ell([0, 0, cz], [rx, rx, rz], snow, [[0, 0, -1, 0]]);
    const z0 = rz * 0.22, z1 = z0 + 5.2;
    grp(() => ell([0, 0, cz], [rx + 1.1, rx + 1.1, rz + 0.8], (x, y, z, face) => {
      if (face === 0) return red[3];
      return ((Math.atan2(y, x) * 9 + z * 0.3 + 60) % 2) < 0.55 ? redDark : red;
    }, [[0, 0, 1, z1], [0, 0, -1, -z0]]), 1);
    // 垂れたマフラーの端
    const a = FACE + 0.88, p = on(a, z0 + 3, rx + 2.6);
    tf(basis([-Math.sin(a), Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]), p, () => {
      grp(() => {
        plate([0, -5, 0.5], 12, (u, v) => {
          const h = -v;
          if (h < -2 || h > 11 + ((u + 20) % 2.6 < 1.3 ? 2 : 0) || Math.abs(u - h * 0.18) > 3.8) return null;
          if (h > 11) return red[3];
          return h > 7 && h < 9 ? snow[3] : (u - h * 0.18) < -1.4 ? red[3] : red;
        });
        ell([0, 0.5, 0.6], [3.8, 3.4, 3], red);
      }, 1);
    });
    for (const s of [-1, 1]) {
      stamp(on(FACE + s * 0.36, rz * 0.86), eye, { K: INK, W: WHITE }, 5);
      stamp(on(FACE + s * 0.66, rz * 0.68), blush, { P: PINK, R: ROSE }, 5);
    }
    stamp(on(FACE, rz * 0.66), mouth, { K: INK }, 5);
    // 逆さにかぶった小さなバケツ
    tf(Rv([1, -1, 0], -0.2), [-1.5, -1.5, top - 3], () => {
      grp(() => cone(0, 0, 0, 2.6, 12, 11.6, pailBand), 1);
      grp(() => cone(0, 0, 2.6, 12.5, 10.2, 7.8, (x, y, z, face) => {
        if (face === 0) return Math.hypot(x, y) > 5.6 ? pailBand[3] : pail;
        return z > 8.6 && z < 10 ? pailBand : pail;
      }), 1);
      for (const s of [-1, 1]) ell([s * 7.6, -s * 7.6, 3], 1.5, wire);
      const arc = [];
      for (let i = 0; i <= 10; i++) {
        const b = i / 10 * Math.PI, c = Math.cos(b) * 11.4, d = Math.sin(b) * 14.6;
        arc.push([c * 0.71 + d * 0.72, -c * 0.71 + d * 0.72, 3.5 + Math.sin(b) * (cz + rz * Math.sqrt(1 - (12.7 / rx) ** 2) - top + 3 + 5 - 3.5)]);
      }
      grp(() => chain(arc, 1.1, 1.1, wire), 1);
    });
  }

  // 24コマで一跳ね：[横半径, 高さ半径, 浮き]
  const HOP = [[23, 17, 0], [23, 17, 0], [22, 19, 0], [20, 22, 2], [19, 23, 5], [19, 23, 7], [20, 22, 8], [21, 21, 9], [21, 21, 9], [21, 21, 8], [20, 22, 6], [19, 23, 3],
    [21, 21, 0], [24, 16, 0], [24, 16, 0], [23, 18, 0], [21, 20, 0], [20, 22, 0], [21, 21, 0], [22, 20, 0], [21, 21, 0], [21, 21, 0], [22, 20, 0], [22, 19, 0]];
  function flake(x, y, r) {
    later(() => {
      const pts = [[0, 0, WHITE]];
      for (let k = 1; k <= r; k++) pts.push([k, 0, FLAKE], [-k, 0, FLAKE], [0, k, FLAKE], [0, -k, FLAKE]);
      blot(x, y, pts, FLAKE_LINE);
    });
  }
  function scene(t) {
    const [rx, rz, lift] = HOP[t % 24];
    layer("b" + rx + "_" + rz, () => body(rx, rz), 0, -Math.round(lift * 0.7));
    // 着地で跳ねる雪粒
    const p = ((t % 24) - 13 + 24) % 24;
    if (p < 10) {
      const k = p / 10;
      for (const [s, h, d] of [[-1, 13, 0], [-1, 5, 3], [1, 14, 1], [1, 6, 4]]) {
        flake(40 + s * (32 + k * 2.5 - d), 65 - Math.sin(k * 2.6) * h - d, p < 5 ? 1 : 0);
      }
    }
    for (const [x, y, off] of [[13, 15, 0], [67, 22, 16], [64, 9, 32]]) {
      const q = (t + off) % 48;
      if (q < 44) flake(x + Math.round(Math.sin(q / 48 * Math.PI * 4) * 2), y + Math.round(q / 5), q < 4 || q > 39 ? 0 : q % 16 < 8 ? 2 : 1);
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
return mon_snow_slime_iso;
},
function(){
const mon_mini_griffin_iso = (() => {
  // 子グリフォン　12fps・48コマ（2:1アイソメ立体）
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

  OX = 43.2; OY = 61.8; K = 0.9;
  const white = R("8488b4 aeb4d6 dce2f4 f6f8ff ffffff 383664");
  const wingWhite = R("767cb0 a0aad4 ccd6f0 eef4ff ffffff 34345e");
  const fur = R("84400e b26412 de9420 f8c03c ffe284 44200c");
  const beak = R("a24c0a d4780c ffa614 ffcc38 ffee8a 4a2006 fffbe8", 0.965);
  const jawColor = R("7c3608 a24c0a d4780c ffa614 ffcc38 4a2006");
  const tuft = R("501e10 742e12 9c4a16 c07426 e09c44 2a0e08");
  const INK = hx("221430"), WHITE = hx("ffffff"), GOLD = hx("ffc21e"), AMBER = hx("d86a10");
  const eye = ["..OOOO.", ".OKKKKO", "OKWWKKO", "OKWKKKO", "OKKKAKO", ".OKKKO.", "..OOO.."];
  const shut = [".......", ".......", "K.....K", "KK...KK", ".KKKKK.", ".......", "......."];
  const FACE = Rz(0.6);

  function wing(side, flap) {
    const out = norm([side > 0 ? -0.6 : 0.12, side * (side > 0 ? 0.8 : 1) * Math.cos(flap), Math.sin(flap) * (side > 0 ? 1 : 0.7)]);
    const shape = [[-1, -3], [1, 7], [6, 13], [13, 18], [21, 19], [18, 15.5], [21, 13], [17, 11], [19, 8], [14, 7], [15, 3], [10, 3], [10, -1], [5, -2], [4, -6]];
    tf(mm(basis(out, cross(out, [0, 0, 1])), Rz(side > 0 ? -0.1 : -0.42)), [-6, side * 8, side > 0 ? 24 : 27], () => {
      plate([10, 6, 0], 17, (u, v) => {
        let inside = false;
        for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
          const a = shape[i], b = shape[j];
          if ((a[1] > v) !== (b[1] > v) && u < a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])) inside = !inside;
        }
        if (!inside) return null;
        const cover = Math.hypot(u - 3, v - 6);
        if (cover < 7) return white[3];
        if (cover < 8.2) return wingWhite[1];
        const row = (v - u * 0.46 + 40) % 4.4;
        if (row < 0.9) return wingWhite[0];
        if (u > 15.5) return fur[3];
        return wingWhite[row > 2.6 ? 4 : 2];
      });
      grp(() => chain([[0, 2, 0], [6, 12, 0], [14, 17.5, 0]], 2.2, 1, white), 1);
    });
  }

  function body(sway) {
    tf(FACE, [0, 0, 0], () => {
      ell([-5, 0, 14], [12.5, 10, 10.5], fur);
      for (const s of [-1, 1]) {
        grp(() => ell([-7, s * 9, 10], [8.5, 5, 8.5], fur), 1);
        grp(() => {
          ell([-2, s * 10.5, 3], [7.4, 4.2, 3.2], fur);
          for (const d of [-1.6, 1.6]) line([5.6, s * 10.5 + d, 2.4], [3, s * 10.5 + d, 5.2], fur[0], 2);
        }, 1);
        grp(() => {
          chain([[5, s * 6, 19], [9, s * 6.6, 10], [11, s * 6.8, 4]], 4, 3.2, fur);
          ell([12.5, s * 6.8, 3], [4.8, 4, 3], fur);
          for (const d of [-1.5, 1.5]) line([17.2, s * 6.8 + d, 2.2], [15, s * 6.8 + d, 4.6], fur[0], 2);
        }, 1);
      }
      // 胸の白い羽毛（下端はぎざぎざ）
      grp(() => ell([4.5, 0, 21], [9.5, 10, 10.5], (x, y, z) => {
        const edge = 14 + Math.abs(((Math.atan2(y, x - 2) * 3.4 + 20) % 2) - 1) * 3.4;
        if (z < edge) return null;
        return z < edge + 1.4 ? white[1] : white;
      }), 1);
      const s = sway * 2.2;
      grp(() => chain([[-16, 0, 9], [-20, 10, 5], [-17, 19 + s * 0.4, 6], [-11, 22 + s, 12]], 2.8, 2, fur), 1);
      grp(() => {
        ell([-10, 22.5 + s, 15], [4, 4, 4.6], tuft);
        rod([-10, 22.5 + s, 17], [-7, 22.5 + s * 1.4, 23], 3, 0.3, tuft);
      }, 1);
    });
  }

  function head(blink) {
    tf(FACE, [0, 0, 0], () => {
      grp(() => ell([6, 0, 35], [11.5, 11.5, 10.5], white));
      for (const s of [-1, 1]) {
        tf(basis([-0.55, s * 0.5, 0.68], [1, s * 0.5, 0.3]), [1.5, s * 6.5, 42], () => {
          plate([6, 0, 0], 8, (u, v) => {
            if (u < 0 || u > 13 || Math.abs(v) > 3.8 * (1 - u / 13) + 0.2) return null;
            return u > 8.4 ? fur[3] : Math.abs(v) < 0.6 ? white[1] : white;
          });
        });
        stamp([16, s * 6.6, 37.4], blink ? shut : eye, { O: GOLD, K: INK, W: WHITE, A: AMBER }, 6);
        line([14, s * 10, 42.6], [17.6, s * 3.6, 41], white[0], 4);
      }
      grp(() => {
        chain([[15.5, 0, 34], [18.6, 0, 33.6], [21, 0, 32]], 4.6, 2.7, beak);
        rod([21, 0, 32.4], [21.4, 0, 27.8], 2.6, 0.25, beak);
        ell([16.5, 0, 34.6], [5, 4.8, 3.9], beak);
      }, 1);
      grp(() => chain([[15, 0, 30], [18.2, 0, 28.8]], 3, 1.4, jawColor), 1);
      stamp([21, 2.4, 34.6], ["KK"], { K: hx("8a3c08") }, 3);
    });
  }

  function scene(t) {
    const flap = Math.round(3 + 3 * Math.sin(t / 16 * Math.PI * 2));
    const bob = Math.sin(t / 24 * Math.PI * 2) > 0.35 ? -1 : 0;
    const sway = Math.round(Math.sin(t / 24 * Math.PI * 2) * 2) / 2;
    const blink = t === 34 || t === 35 || t === 36;
    layer("body" + sway, () => body(sway));
    layer("wl" + flap, () => wing(1, -0.14 + flap * 0.12));
    layer("wr" + flap, () => wing(-1, -0.14 + flap * 0.12));
    layer("head" + blink, () => head(blink), 0, bob);
    twinkle(t, 4, 15, 16, GOLD, fur[0], 2);
    twinkle(t, 26, 67, 43, GOLD, fur[0], 2);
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
return mon_mini_griffin_iso;
},
function(){
const equip_wooden_sword_iso = (() => {
  // 木の訓練剣　12fps・48コマ（2:1アイソメ立体）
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

  OX = 28; OY = 52; K = 1.02;
  const wood = R("6e3812 98561e c4823a e4a854 fcd07e 3a1a0c fff4d4", 0.985);
  const grain = R("5c2c0e 82461a a86a2c c88c42 e8b466 3a1a0c");
  const oak = R("4c2410 6e3614 945222 ba7434 da9a50 2a1008");
  const leather = R("34140e 50221a 74361e 9c522a c07a40 200a08");
  const strap = R("441c12 643018 8c4a24 b26c36 d6985a 200a08");
  const brass = R("7a4c0c ae7a14 dca824 fcd448 fff29a 442406 ffffff", 0.94);
  const AXIS = [0.3, -0.62, 0.72], FACE = [0.18, 0.82, 0.38];

  function blade(x0, x1, w0, w1, th, tip, m) {
    const hw = Math.max(w0, w1), xs = x1 - tip, xt = x1 - tip * 1.7, k = (w1 - w0) / (xs - x0);
    const P = [[-1, 0, 0, -x0], [0, 0, 1, th * 0.82], [0, 0, -1, th * 0.82]];
    for (const s of [-1, 1]) {
      P.push([-k, s, 0, w0 - k * x0], [w1 / tip, s, 0, w1 * x1 / tip], [0, s / hw, 1 / th, 1], [0, s / hw, -1 / th, 1], [1 / (x1 - xt), 0, s / th, 1 + xt / (x1 - xt)]);
    }
    hull(P, [(x0 + x1) / 2, 0, 0], Math.hypot((x1 - x0) / 2, hw, th), m);
  }

  function sword(sway) {
    const u = norm(AXIS);
    turn(Rv([1, 1, 1], sway), [-15 * u[0], -15 * u[1], -15 * u[2]], () => {
      tf(basis(AXIS, FACE), [0, 0, 0], () => {
        grp(() => blade(0, 45, 5.4, 5.8, 2.8, 8, (x, y) => {
          aux = x;
          if (Math.abs(y) < 0.55 && x < 38) return wood[4];
          const g = y + Math.sin(x * 0.23) * 1.1;
          if (x > 5 && x < 40 && ((Math.abs(g + 2.6) < 0.45 && (x + 30) % 19 < 13) || (Math.abs(g - 2.2) < 0.45 && (x + 8) % 17 < 10))) return grain;
          if (Math.hypot((x - 27) / 2.6, (y - 1.9) / 1.2) < 1) return grain[1];
          return wood;
        }), 1);
        grp(() => {
          box([-1.2, 0, 0], [2.3, 10.5, 2.8], oak);
          for (const s of [-1, 1]) ell([-1.2, s * 10.8, 0], [2.9, 2.6, 3.4], oak);
        }, 1);
        grp(() => box([-0.8, 0, 0], [2.9, 3.4, 3.4], (x, y) => (((x + y * 0.9 + 20) % 2.8) < 0.9 ? strap[1] : strap)), 1);
        grp(() => rod([-3, 0, 0], [-14.5, 0, 0], 2.9, 2.9, (x, y, z) => {
          const a = Math.atan2(y, x);
          return ((z + a * 1.5 + 40) % 3.6) < 1.2 ? leather[0] : leather;
        }), 1);
        grp(() => { ell([-15.8, 0, 0], [3, 3.9, 3.9], oak); ell([-18.2, 0, 0], 2, brass); }, 1);
        grp(() => rod([-13.8, 0, 0], [-12.6, 0, 0], 3.4, 3.4, brass), 1);
      });
    });
  }

  function scene(t) {
    const sway = Math.round(Math.sin(t / 48 * Math.PI * 2) * 4);
    const dy = Math.round(Math.sin(t / 24 * Math.PI * 2) * 1.2);
    layer("s" + sway, () => sword(sway * 0.017), 0, dy);
    // 素朴な艶が刃を滑る
    const p = (t % 48) * 3 - 30;
    if (p < 50) sweep((x) => (x > p && x < p + 2.6 ? wood[6] : x > p - 3.5 && x < p - 2.4 ? wood[4] : 0));
    const tip = [(sway * 0.017 > 0.02 ? 1 : sway * 0.017 < -0.02 ? -1 : 0), dy];
    twinkle(t, 17, 69 + tip[0], 10 + tip[1], hx("ffc838"), oak[0]);
    twinkle(t, 38, 22, 20, hx("ffc838"), oak[0], 2);
    twinkle(t, 2, 64, 52, hx("ffc838"), oak[0], 2);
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
return equip_wooden_sword_iso;
},
function(){
const equip_iron_broad_iso = (() => {
  // 鉄のブロード剣　12fps・48コマ（2:1アイソメ立体）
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

  OX = 29; OY = 52; K = 1.02;
  const steel = R("3c4870 5a6a94 8a9cc0 b4c6e2 d2e2f6 1c1e3c ffffff", 0.98);
  const groove = R("2e3658 48547e 67789e 8c9ec0 b8c8e0 1c1e3c");
  const iron = R("262c48 3c4666 5a688a 8292b2 b6c6de 12142a ecf4ff", 0.95);
  const leather = R("360a16 58101e 802030 aa343a d45a4c 1e060c");
  const gem = R("5c0626 960c34 dc1a40 ff586a ffb2b6 2e0418 ffffff", 0.9);
  const AXIS = [0.31, -0.62, 0.72], FACE = [0.18, 0.82, 0.38];

  function blade(x0, x1, w0, w1, th, tip, m) {
    const hw = Math.max(w0, w1), xs = x1 - tip, xt = x1 - tip * 1.6, k = (w1 - w0) / (xs - x0);
    const P = [[-1, 0, 0, -x0], [0, 0, 1, th * 0.8], [0, 0, -1, th * 0.8]];
    for (const s of [-1, 1]) {
      P.push([-k, s, 0, w0 - k * x0], [w1 / tip, s, 0, w1 * x1 / tip], [0, s / hw, 1 / th, 1], [0, s / hw, -1 / th, 1], [1 / (x1 - xt), 0, s / th, 1 + xt / (x1 - xt)]);
    }
    hull(P, [(x0 + x1) / 2, 0, 0], Math.hypot((x1 - x0) / 2, hw, th), m);
  }

  function sword() {
    tf(basis(AXIS, FACE), [0, 0, 0], () => {
      grp(() => blade(0, 45, 7.4, 8.4, 3.2, 12, (x, y, z, face) => {
        aux = x + y * 0.8;
        if (face === 1 || face === 2) {
          if (x < 31) return Math.abs(y) < 0.7 ? groove[3] : groove[1];
          return steel[4];
        }
        if (Math.abs(y) > 6.6 && x < 33) return steel[4];
        return steel;
      }), 1);
      grp(() => {
        box([-1.6, 0, 0], [2.4, 11.5, 3], iron);
        for (const s of [-1, 1]) {
          hull([[0, s, 0, 14.5], [0, -s, 0, -9.5], [-1, -s * 0.5, 0, -s * s * 2.5], [1, -s * 0.8, 0, -6], [0, 0, 1, 2.6], [0, 0, -1, 2.6]], [0.5, s * 12, 0], 6, iron);
          ell([2.6, s * 13.6, 0], 2.5, iron);
        }
      }, 1);
      grp(() => ell([-1.2, 0, 2.2], [4.4, 4.4, 2.8], iron), 1);
      grp(() => ell([-1.2, 0, 3.6], [2.8, 2.8, 2.6], gem), 1);
      grp(() => rod([-4, 0, 0], [-14.5, 0, 0], 2.9, 2.9, (x, y, z) => (((z - Math.atan2(y, x) * 1.4 + 40) % 3.4) < 1.1 ? leather[0] : leather)), 1);
      grp(() => rod([-14, 0, 0], [-15.5, 0, 0], 3.6, 3.6, iron), 1);
      grp(() => ell([-18.5, 0, 0], [4, 4.2, 4.2], iron), 1);
    });
  }

  function scene(t) {
    const dy = Math.round(Math.sin(t / 48 * Math.PI * 2) * 1.5);
    layer("sword", sword, 0, dy);
    // 幅広の刃を斜めに滑る白い光沢
    const p = (t % 24) * 3.8 - 20;
    sweep((a) => (a > p && a < p + 4 ? steel[6] : a > p - 4 && a < p - 2.4 ? steel[4] : 0));
    twinkle(t, 16, 69, 10 + dy, hx("8cc8ff"), iron[0]);
    twinkle(t, 40, 24, 17, hx("8cc8ff"), iron[0], 2);
    twinkle(t, 30, 67, 48, hx("8cc8ff"), iron[0], 2);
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
return equip_iron_broad_iso;
},
function(){
const equip_crystal_sword_iso = (() => {
  // 水晶の魔剣　12fps・48コマ（2:1アイソメ立体）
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

  OX = 29; OY = 51.5; K = 0.979;
  const ice = R("1c6cb4 30a2da 66d6f4 acf2fc e8ffff 10305e ffffff", 0.97);
  const deep = R("12468e 1c6ac2 2c96de 58c2f2 a4e6fc 0c2052 ffffff", 0.97);
  const clear = R("3ab0d8 74d8ee aef0fa dcfcff ffffff 10305e ffffff");
  const silver = R("545c8a 868eb8 bac2e0 e2e8f8 ffffff 242050 ffffff", 0.94);
  const sapphire = R("181a7c 2636bc 3a62ee 689cff b6daff 0c0c42 ffffff", 0.9);
  const grip = R("1a1c52 282e78 3c48a0 5a6cc4 8c9ce4 0e0c2c");
  const AXIS = [0.22, -0.52, 0.83], FACE = [0.22, 0.82, 0.42];
  const PINK = hx("ffb4ee"), SUN = hx("fff4a0"), MINT = hx("a0ffcc"), LILAC = hx("c4b0ff");

  function gemBlade() {
    const P = [[-1, 0, 0, -1], [0, 0, 1, 2.7], [0, 0, -1, 2.7]];
    for (const s of [-1, 1]) {
      P.push([-0.15, s, 0, 3.7 - 0.15], [0.37, s, 0, 17.4], [0, s / 8, 1 / 3.6, 1], [0, s / 8, -1 / 3.6, 1], [1 / 22, 0, s / 3.6, 1 + 25 / 22]);
    }
    hull(P, [24, 0, 0], 25, (x, y, z, face, level) => {
      aux = x - y * 1.3;
      if (Math.abs(y) < 0.6 && x < 40) return clear[4];
      // 結晶の面割り：左右で斜めの角度を変える
      const n = Math.floor((x + Math.abs(y) * (y > 0 ? 1.4 : -0.9) + (y > 0 ? 4 : 11)) / 9);
      if (face > 2 && Math.abs(y) > 5.6 - (x > 30 ? (x - 30) * 0.3 : 0) && n % 2 === 0) return clear[Math.min(4, level)];
      return (n + (y > 0 ? 1 : 0)) % 2 ? deep : ice;
    });
  }

  function sword() {
    tf(basis(AXIS, FACE), [0, 0, 0], () => {
      grp(gemBlade, 1);
      grp(() => {
        for (const s of [-1, 1]) {
          chain([[-1.6, 0, 0], [-2.2, s * 7, 0], [-0.4, s * 11.5, 0], [3.6, s * 13, 0]], 2.7, 1.4, silver);
          ell([5, s * 12.6, 0], 2, silver);
          ell([-2.4, s * 5.5, 0], [2.4, 3, 2.6], silver);
        }
        box([-1.6, 0, 0], [2.8, 4, 3], silver);
      }, 1);
      grp(() => ell([-1.6, 0, 2.8], [3.3, 3.3, 2.4], sapphire), 1);
      grp(() => rod([-4, 0, 0], [-13.5, 0, 0], 2.6, 2.6, (x, y, z) => (((z + Math.atan2(y, x) * 1.5 + 40) % 3.2) < 1 ? silver[1] : grip)), 1);
      grp(() => rod([-13.2, 0, 0], [-15, 0, 0], 3.4, 3.4, silver), 1);
      grp(() => ell([-17.6, 0, 0], [3.6, 3.8, 3.8], silver), 1);
      grp(() => ell([-18.2, 0, 2.6], [2, 2, 2], sapphire), 1);
    });
  }

  function scene(t) {
    const dy = Math.round(Math.sin(t / 48 * Math.PI * 2) * 1.6);
    layer("sword", sword, 0, dy);
    // 七色の反射が刃をのぼる
    const p = (t % 48) * 1.7 - 14;
    sweep((a) => {
      const d = a - p;
      if (d < 0 || d >= 9.6) return 0;
      return d < 2.4 ? PINK : d < 4.8 ? SUN : d < 6 ? ice[6] : d < 7.8 ? MINT : LILAC;
    });
    const stars = [[2, 64, 12, PINK], [10, 23, 24, MINT], [18, 66, 39, SUN], [26, 44, 11, LILAC], [34, 58, 55, MINT], [41, 15, 41, PINK]];
    for (const [at, x, y, c] of stars) twinkle(t, at, x, y, c, hx("3a4aa8"), at % 4 < 2 ? 3 : 2);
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
return equip_crystal_sword_iso;
},
function(){
const equip_wooden_buckler_iso = (() => {
  // 小さな革盾　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40.5; OY = 40; K = 1.002;
  const wood = R("3e1c0c 5e2e12 86481e ae682c d28c42 200c06");
  const grain = R("32160a 4c240e 6e3816 945422 b87634 200c06");
  const hide = R("481808 6e280e 984018 bc5c24 da7e36 260a04");
  const hideDeep = R("3c1406 5c200a 823412 a64c1c c86a2a 260a04");
  const brass = R("7c4a08 b47a0c e4ac1c ffd83e fff69a 442204 fffff0", 0.95);
  const THREAD = hx("f6d89a");
  const AIM = basis([0.885, -0.466, 0], [0.42, 0.8, 0.43]); // x は右、y は下、z は盾の正面

  function shield(rock) {
    turn(Rz(rock), [0, 0, 0], () => tf(AIM, [0, 0, 0], () => {
      grp(() => cone(0, 0, -4.5, 1.2, 23, 23.4, (x) => (((x + 40) % 9) < 1 ? grain[1] : grain)), 1);
      grp(() => tf(E, [0, 0, 1.2], () => torus(21.6, 2.9, (x, y) => {
        const a = Math.atan2(y, x);
        return Math.abs((a * 8 / Math.PI + 16.5) % 2 - 1) < 0.09 || Math.abs(Math.sin(a * 23 + Math.sin(a * 5) * 2)) < 0.14 ? grain : wood;
      })), 1);
      grp(() => ell([0, 0, 0.6], [19.4, 19.4, 5.4], (x, y) => {
        aux = x + y;
        const r = Math.hypot(x, y), a = Math.atan2(y, x);
        if (r > 15.6 && r < 17 && ((a * 14 + 60) % 2) < 1) return THREAD;
        if (r > 14.6 && r < 18) return hideDeep;
        const n = Math.sin(x * 2.3 + y * 1.1) * Math.sin(y * 2.7 - x * 0.7);
        return n > 0.72 ? hideDeep : hide;
      }, [[0, 0, -1, -1.4]]), 1);
      grp(() => tf(E, [0, 0, 5.4], () => torus(8.6, 2, (x, y) => { aux = x + y; return brass; })), 1);
      grp(() => ell([0, 0, 4.4], [7.4, 7.4, 6.8], (x, y) => { aux = x + y; return brass; }, [[0, 0, -1, -5]]), 1);
      for (let n = 0; n < 8; n++) {
        const a = (n + 0.5) * Math.PI / 4;
        grp(() => ell([Math.cos(a) * 21.6, Math.sin(a) * 21.6, 4], 2, brass), 1);
      }
    }));
  }

  function scene(t) {
    const rock = Math.round(Math.sin(t / 48 * Math.PI * 2) * 4);
    const dy = Math.round(Math.sin(t / 24 * Math.PI * 2) * 1.2);
    layer("s" + rock, () => shield(rock * 0.032), 0, dy);
    // 真鍮の金具を横切る照り返し
    const p = (t % 24) * 2.4 - 26;
    sweep((a) => (a > p && a < p + 3.4 ? brass[6] : a > p + 5 && a < p + 6.4 ? brass[4] : 0));
    twinkle(t, 9, 38, 33 + dy, brass[3], hide[0]);
    twinkle(t, 33, 38, 33 + dy, brass[3], hide[0], 2);
    twinkle(t, 22, 66, 14, brass[2], brass[0], 2);
    twinkle(t, 44, 12, 65, brass[2], brass[0], 2);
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
return equip_wooden_buckler_iso;
},
function(){
const equip_magic_shield_iso = (() => {
  // 蒼光の魔法盾　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 40; K = 0.953;
  const silver = R("505886 8088b4 b4bcdc e0e6f8 ffffff 20204a ffffff", 0.94);
  const silverDeep = R("3c426c 606896 8c94bc bcc4e0 e6ecfc 20204a ffffff");
  const sapphire = R("141c84 1e34c0 345cec 6498ff b4dcff 0a0c44 ffffff", 0.9);
  const AIM = basis([0.885, -0.466, 0], [0.4, 0.82, 0.4]); // x は右、y は下、z は盾の正面
  const OUTER = [[-20, -22], [-7, -26], [7, -26], [20, -22], [20.5, -5], [18, 7], [11, 18], [0, 27], [-11, 18], [-18, 7], [-20.5, -5]];
  const INNER = OUTER.map(p => [p[0] * 0.79, p[1] * 0.79 - 0.4]);
  const DEEP = hx("1830a8"), BLUE = hx("2456d8"), SKY = hx("3a8cf4"), LIGHT = hx("6cc4ff"), PALE = hx("b8f0ff"), CORE = hx("ffffff");

  function slab(pts, z0, z1, m) {
    const P = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], nx = b[1] - a[1], ny = a[0] - b[0], l = Math.hypot(nx, ny);
      P.push([nx / l, ny / l, 0, (nx * a[0] + ny * a[1]) / l]);
    }
    hull(P, [0, 0, (z0 + z1) / 2], 30, m);
  }

  function frame() {
    tf(AIM, [0, 0, 0], () => {
      grp(() => slab(OUTER, -4.5, 0.4, silverDeep), 1);
      grp(() => chain(OUTER.concat([OUTER[0]]).map(p => [p[0] * 0.93, p[1] * 0.93 - 0.2, 1]), 2.9, 2.9, silver), 1);
      for (const [x, y, r] of [[-18, -20, 3.4], [18, -20, 3.4], [0, -24.5, 3.8], [0, 24, 3]]) {
        grp(() => ell([x, y, 2.4], [r + 1.1, r + 1.1, 2.4], silver), 1);
        grp(() => ell([x, y, 3.6], r - 0.2, sapphire), 1);
      }
    });
  }

  // 青い魔力の面。中心から波紋が広がる
  function field(p) {
    tf(AIM, [0, 0, 0], () => {
      slab(INNER, 0.4, 1.6, (x, y, z, face) => {
        if (face !== 0) return DEEP;
        aux = x - y;
        const ax = Math.abs(x), ay = Math.abs(y + 1);
        const emblem = Math.min(ax / 3.4 + ay / 13, ax / 11 + ay / 3.6);
        if (emblem < 0.5) return CORE;
        if (emblem < 0.86) return PALE;
        if (emblem < 1.08) return LIGHT;
        const r = Math.hypot(x, y + 1), w = (r - p * 0.75 + 90) % 9;
        if (w < 1.3) return r < 17 ? PALE : LIGHT;
        if (w < 2.5) return LIGHT;
        const v = y + x * 0.35 + (((x + y) * 7 + 400) % 3 < 1 ? 2 : 0);
        return v < -11 ? LIGHT : v < 0 ? SKY : v < 11 ? BLUE : DEEP;
      });
    });
  }

  function scene(t) {
    const dy = Math.round(Math.sin(t / 48 * Math.PI * 2) * 2);
    layer("frame", frame, 0, dy);
    layer("field" + t % 24, () => field(t % 24), 0, dy);
    const p = (t % 48) * 2.6 - 40;
    sweep((a) => (a > p && a < p + 3 ? PALE : a > p + 5 && a < p + 6.2 ? LIGHT : 0));
    const hues = [hx("5ab4ff"), hx("8c9cff")];
    const edge = hx("1c2c90");
    [[4, 11, 24], [14, 68, 46], [22, 14, 60], [30, 67, 13], [38, 64, 65], [44, 11, 47]].forEach(([at, x, y], i) => twinkle(t, at, x, y, hues[i % 2], edge, i % 3 ? 2 : 3));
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
return equip_magic_shield_iso;
},
function(){
const equip_steel_spear_iso = (() => {
  // 鋼の騎士槍　12fps・48コマ（2:1アイソメ立体）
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

  OX = 38.1; OY = 42.3; K = 0.953;
  const steel = R("40507a 6478a8 96a8cc c8d6ee f0f8ff 1c1e3c ffffff", 0.98);
  const trim = R("3a4470 5a6894 808eba b0bede e4ecfc 161a34 ffffff", 0.94);
  const ash = R("3c1c14 5c2e1c 824628 a86238 cc8650 22100c");
  const wrap = R("0e1c5c 162e88 2448b4 3a6cdc 6c9cf4 080e34");
  const silk = R("10207a 1c3cb0 2c62e0 4a90fa 8cc4ff 0a1040");
  const silkDark = R("0c1860 142c8c 2048bc 3470e0 64a0f4 0a1040");
  const AXIS = [0.31, -0.62, 0.72], FACE = [0.18, 0.82, 0.38];
  const AIM = basis(AXIS, FACE);

  // 中央の稜が高い、面取りした穂先
  function head(pts, cx, th, m) {
    const P = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny); nx /= l; ny /= l;
      let d = nx * a[0] + ny * a[1];
      if (d - nx * cx < 0) { nx = -nx; ny = -ny; d = -d; }
      const k = (d - nx * cx) / th;
      P.push([nx, ny, k, d], [nx, ny, -k, d]);
    }
    hull(P, [cx, 0, 0], 16, m);
  }

  function spear() {
    tf(AIM, [0, 0, 0], () => {
      grp(() => rod([-31, 0, 0], [15, 0, 0], 2.2, 2.2, ash), 1);
      grp(() => rod([-27, 0, 0], [-13, 0, 0], 2.7, 2.7, (x, y, z) => (((z + Math.atan2(y, x) * 1.4 + 40) % 3.4) < 1.1 ? wrap[1] : wrap)), 1);
      for (const x of [-28.5, -13]) grp(() => rod([x, 0, 0], [x + 2, 0, 0], 3.3, 3.3, trim), 1);
      grp(() => { ell([-32, 0, 0], 3.2, trim); rod([-34, 0, 0], [-37, 0, 0], 2.2, 0.3, trim); }, 1);
      grp(() => rod([13.5, 0, 0], [20, 0, 0], 3.6, 2.6, trim), 1);
      grp(() => {
        for (const s of [-1, 1]) rod([18, s * 1, 0], [21.5, s * 8.4, 0], 2.5, 0.4, steel);
      }, 1);
      grp(() => head([[18, 0], [25, 6.4], [42, 0], [25, -6.4]], 26, 3.4, (x) => { aux = x; return steel; }), 1);
      grp(() => rod([11.5, 0, 0], [13.5, 0, 0], 4, 4, trim), 1);
    });
  }

  function tassel(wind) {
    const a = mv(AIM, [11, 0, 0]);
    grp(() => ell(a, 3.9, silk.slice()), 1);
    for (let n = 0; n < 9; n++) {
      const f = n / 9 * Math.PI * 2, c = Math.cos(f), s = Math.sin(f);
      const w = wind + Math.sin(wind * 1.7 + n * 2.1) * 0.5, len = 1 - (n % 3) * 0.12;
      const m = [a[0] + c * 4 + w, a[1] + s * 4 - w * 0.5, a[2] - 6 * len];
      const e = [m[0] + c * 1.6 + w * 1.8 + 1.5, m[1] + s * 1.6 - w * 1.1 + 1.5, m[2] - 7.5 * len];
      chain([[a[0] + c * 1.8, a[1] + s * 1.8, a[2] - 1], m, e], 1.9, 0.7, n % 2 ? silk : silkDark);
    }
  }

  function scene(t) {
    const pose = Math.round(Math.sin(t / 24 * Math.PI * 2) * 4);
    const dy = Math.round(Math.sin(t / 48 * Math.PI * 2) * 1.2);
    layer("spear", spear, 0, dy);
    layer("tassel" + pose, () => tassel(pose * 0.55), 0, dy);
    const p = (t % 24) * 2.2 + 8;
    sweep((x) => (x > p && x < p + 2.8 ? steel[6] : 0));
    twinkle(t, 10, 69, 9 + dy, hx("7cc4ff"), trim[0]);
    twinkle(t, 34, 69, 10 + dy, hx("7cc4ff"), trim[0]);
    twinkle(t, 22, 33, 15, hx("7cc4ff"), trim[0], 2);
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
return equip_steel_spear_iso;
}
]);
