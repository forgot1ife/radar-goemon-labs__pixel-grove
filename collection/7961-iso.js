window.pixelBatch("7961-iso",[
function(){
const lava_pillar_basalt_arch_iso = (() => {
// 溶岩が脈打つ玄武岩アーチ　12fps・48コマ
const SIZE = 80, OX = 40, OY = 50.3, K = 0.713, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const rock = ramp("#453d52", 0.6), rock2 = ramp("#353044", 0.6), crust = ramp("#211b2a", 0.6);
const hot = [flat("#7a1420"), flat("#b81c18"), flat("#e8380e"), flat("#ff7a10"), flat("#ffc228"), flat("#fff08a")];
let phase = 0;
function heat(k) { const v = 2.6 + 1.7 * Math.sin(phase - k); return hot[Math.max(1, Math.min(5, Math.floor(v)))]; }
const blocks = [];
for (let i = 0; i <= 10; i++) {
  const g = i / 10 * Math.PI;
  blocks.push([Math.cos(g) * 24, ((i * 7) % 3 - 1) * 1.4, 6 + Math.sin(g) * 39, g, 6.5 + (i * 5) % 3, 9 + (i * 3) % 3, i]);
}
const scene = {
  still(G) {
    G.prism(0, -8, -3, [[-34, -8], [-26, -16], [14, -17], [32, -10], [34, 9], [24, 16], [-22, 18], [-35, 9]], crust);
    for (const s of [-1, 1]) {
      G.box(s * 25, 0, 2, 8, 10, 7, rock, Rz(s * 0.25));
      G.box(s * 29, 4, -1, 6, 7, 5, rock2, Rz(s * 0.7));
      G.box(s * 27, -7, 5, 5, 5, 8, rock2, mm(Rz(0.6), Rx(0.25)));
    }
    G.pose(Rz(-0.62), [0, 0, 0], null, () => {
    for (const b of blocks) {
      const M = mm(Ry(-b[3]), Rx(((b[6] * 13) % 5 - 2) * 0.09));
      G.box(b[0], b[1], b[2], b[4], 4.6, 5.4, b[6] % 2 ? rock : rock2, M);
      G.box(b[0] * 1.13, b[1] - 1, 6 + (b[2] - 6) * 1.13, 3.6, 3.5, 4, b[6] % 2 ? rock2 : rock, mm(Ry(-b[3] - 0.5), Rz(0.5)));
    }
    });
    G.box(-13, 14, -1, 4, 3, 3, rock, Rz(0.5));
    G.box(20, 17, -1, 3, 4, 3, rock2, Rz(-0.4));
  },
  move(G, t) {
    phase = t / N * TAU * 2;
    G.face([[-10, -12, -2.8], [6, -10, -2.8], [10, 4, -2.8], [4, 12, -2.8], [13, 21, -2.8], [-2, 21, -2.8], [-7, 9, -2.8], [-13, 2, -2.8]], (x, y) => heat(Math.sin(x * 0.4) * 2 + y * 0.25));
    G.pose(Rz(-0.62), [0, 0, 0], null, () => {
    G.soft(() => {
      G.group(() => {
        for (let i = 0; i < 20; i++) {
          const g0 = i / 20 * Math.PI, g1 = (i + 1) / 20 * Math.PI;
          const P = (g, y, r) => [Math.cos(g) * r, y, 6 + Math.sin(g) * (r + 13)];
          G.face([P(g0, 5.4, 17.5), P(g1, 5.4, 17.5), P(g1, 5.4, 20.5), P(g0, 5.4, 20.5)], heat(i * 0.6));
        }
      });
      for (const s of [-1, 1]) G.box(s * 19, 5, 0, 1.6, 0.8, 7, heat(s));
    });
    const vein = (pts, k) => { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], heat(k + i * 0.7)[0], 7); };
    vein([[-25, 10, 6], [-28, 8, 1], [-24, 9, -3], [-29, 8, -6]], 1);
    vein([[25, 10, 8], [23, 9, 2], [28, 9, -1], [26, 8, -6]], 3);
    vein([[-23, 6, 18], [-26, 6, 24], [-21, 6, 27], [-22, 6, 32]], 2);
    vein([[6, 6, 40], [10, 6, 37], [9, 6, 33]], 4);
    vein([[23, 6, 15], [26, 6, 20], [23, 6, 25]], 5);
    });
    for (let i = 0; i < 12; i++) {
      const p = (t / N + i * 0.41) % 1;
      const q = [-30 + (i * 17) % 61 + Math.sin(p * 6 + i) * 3, 10 - (i % 3) * 7, -2 + p * 50];
      if (p > 0.88) continue;
      G.pix(q, OUT, -1, -1, p < 0.5 ? 4 : 3);
      G.pix(q, hot[p < 0.35 ? 4 : p < 0.65 ? 3 : 2][0], 0, 0, p < 0.5 ? 2 : 1);
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return lava_pillar_basalt_arch_iso;
},
function(){
const bg_terracotta_rooftops_dusk_iso = (() => {
// 夕暮れの瓦屋根の港町　12fps・48コマ
const SIZE = 80, OX = 40, OY = 51.2, K = 0.523, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const tile = ramp("#d8603a", 0.55), tile2 = ramp("#b8442c", 0.55), tile3 = ramp("#e8804a", 0.55), wallA = ramp("#f4cf8e"), wallB = ramp("#e8a06c"), wallC = ramp("#f8e6c4", 0.35), ground = ramp("#9a6a5a"), leaf = ramp("#2f7a5a"), trunk = ramp("#6a4030");
const sky = ["#4a2c78", "#6e3a8a", "#a04a86", "#d85a6e", "#f4784c", "#ffa446"].map(flat);
const sea = [flat("#3a2a70"), flat("#59397e"), flat("#8a4a80"), flat("#ffb45a"), flat("#ffe29a")];
const lit = hx("#ffe36a"), lit2 = hx("#fff6b8"), dk = hx("#4a2638");
const H = 30;
function house(G, x, y, z, w, d, h, wall, roof, alongX) {
  G.box(x, y, z + h / 2, w, d, h / 2, wall);
  const zt = z + h, rh = (alongX ? d : w) * 0.75, o = 1.2;
  const tiles = (lx, ly) => ((Math.floor((alongX ? lx : ly) * 0.62 + 100) & 1) ? [roof[0], roof[0], roof[1], roof[2], roof[3]] : roof);
  if (alongX) {
    for (const s of [-1, 1]) G.face([[x - w - o, y + s * (d + o), zt - 0.5], [x + w + o, y + s * (d + o), zt - 0.5], [x + w + o, y, zt + rh], [x - w - o, y, zt + rh]], tiles);
    G.face([[x + w, y - d, zt], [x + w, y + d, zt], [x + w, y, zt + rh - 0.8]], wall);
    G.chain([[x - w - o, y, zt + rh], [x + w + o, y, zt + rh]], 0.9, 0.9, tile2);
  } else {
    for (const s of [-1, 1]) G.face([[x + s * (w + o), y - d - o, zt - 0.5], [x + s * (w + o), y + d + o, zt - 0.5], [x, y + d + o, zt + rh], [x, y - d - o, zt + rh]], tiles);
    G.face([[x - w, y + d, zt], [x + w, y + d, zt], [x, y + d, zt + rh - 0.8]], wall);
    G.chain([[x, y - d - o, zt + rh], [x, y + d + o, zt + rh]], 0.9, 0.9, tile2);
  }
}
const homes = [
  [-19, 2, 9, 6, 6, 12, wallA, tile, false], [1, -19, 7, 6, 6, 11, wallB, tile3, true], [-7, -7, 7, 6, 7, 17, wallC, tile2, false],
  [-18, 18, 5, 7, 6, 9, wallB, tile3, true], [8, -1, 4, 7, 6, 11, wallA, tile, true], [18, -19, 2, 6, 6, 9, wallC, tile2, false],
  [-2, 15, 2, 6, 7, 9, wallC, tile, false], [20, 7, 0, 6, 7, 10, wallB, tile2, false], [11, 21, 0, 6, 6, 7, wallA, tile3, true]
];
const scene = {
  still(G) {
    G.soft(() => {
      const paint = (x, y, z) => {
        const hz = z + 27;
        const k = Math.max(0, Math.min(5, Math.floor((54 - hz) / 7.2 + (((Math.floor(x + y) + Math.floor(z)) & 1) ? 0.18 : -0.18))));
        if (hz < 17) return (Math.floor(hz) % 3 === 0 && ((x + y) * 3 + hz * 7 | 0) % 11 < 4) ? sea[3] : sea[hz > 11 ? 1 : 0];
        return sky[k];
      };
      G.box(-H - 1, 0, 25, 1, H, 27, paint);
      G.box(0, -H - 1, 25, H, 1, 27, paint);
    });
    G.box(0, 0, -5, H + 2, H + 2, 3, (x, y, z, nx, ny, nz) => (nz > 0.8 ? sea[1] : ground));
    G.prism(0, -2, 0, [[-H, 26], [26, -H], [H, -H], [H, H], [-H, H]], ground);
    for (const h of homes) {
      if (h[2] > 0) G.box(h[0], h[1], h[2] / 2, h[3] + 2, h[4] + 2, h[2] / 2, ground);
      house(G, h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], h[8]);
    }
    house(G, -20, -16, 9, 3.6, 3.6, 24, wallA, tile, false);
    for (const p of [[25, -6], [-25, 27], [4, 27], [27, 25]]) {
      G.cyl([p[0], p[1], 0], [p[0], p[1], 3], 1, 1, trunk);
      G.ell(p[0], p[1], 9, 2.8, 2.8, 8, leaf);
    }
  },
  move(G, t) {
    const a = t / N * TAU;
    const sun = [-H + 0.2, 16, 26];
    for (let j = -9; j <= 0; j++) {
      const w = Math.floor(Math.sqrt(81 - j * j));
      for (let i = -w; i <= w; i++) G.dot([sun[0], sun[1] - i * 0.62, sun[2] - j], j < -5 ? hx("#fff2b0") : hx("#ffc85a"), 1.5);
    }
    let n = 0;
    for (const h of homes) {
      const wins = [[h[0] - h[3] * 0.45, h[1] + h[4] + 0.1, h[2] + h[5] * 0.55], [h[0] + h[3] + 0.1, h[1] + h[4] * 0.1, h[2] + h[5] * 0.55], [h[0] + h[3] * 0.45, h[1] + h[4] + 0.1, h[2] + h[5] * 0.4]];
      for (const w of wins) {
        const on = ((t + n * 11) % 48) < 36;
        n++;
        for (let dz = 0; dz < 3; dz++) for (let dx = 0; dx < 2; dx++) G.pix(w, on ? (dz === 2 ? lit2 : lit) : dk, dx - 1, -dz);
      }
    }
    for (let i = 0; i < 14; i++) {
      if ((t + i * 5) % 24 > 9) continue;
      const u = -26 + (i * 13) % 50, z = 2 + (i * 7) % 13;
      const q = i % 2 ? [-H + 0.2, u, z] : [u, -H + 0.2, z];
      G.line(q, [q[0] + (i % 2 ? 0 : 3), q[1] + (i % 2 ? 3 : 0), q[2]], sea[4][0], 1.5);
    }
    for (let i = 0; i < 3; i++) {
      const u = -18 + ((t / N) * 16 + i * 7);
      const p = [u, -H + 0.3, 44 - i * 4 + Math.sin(a * 2 + i) * 1.2];
      const f = (t + i * 4) % 8 < 4 ? 1 : 0;
      for (const d of [[-2, -f], [-1, 0], [0, 1], [1, 0], [2, -f]]) G.pix(p, dk, d[0], d[1]);
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return bg_terracotta_rooftops_dusk_iso;
},
function(){
const origami_paper_boat_race_iso = (() => {
// 折り紙ボート競走　12fps・48コマ
const SIZE = 80, OX = 40, OY = 41.7, K = 0.54, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const wood = ramp("#c08a54", 0.55), woodD = ramp("#8a5c38"), water = ramp("#4ab2ea", 0.4), foam = ramp("#bfeaff", 0.2), red = ramp("#ee4a3c"), yel = ramp("#ffc62e"), paper = ramp("#fff6e8", 0.3);
const W = 34, D = 24;
function boat(G, x, y, z, mat, pitch) {
  G.pose(Ry(pitch), [x, y, z], null, () => {
    const P = (u, v, w) => [x + u * 1.3, y + v * 1.3, z + w * 1.35];
    const bow = P(14, 0, 8), stern = P(-14, 0, 8);
    for (const s of [-1, 1]) {
      const m = s < 0 ? [mat[0], mat[0], mat[1], mat[1], mat[2]] : mat;
      G.face([bow, P(0, s * 7, 7), P(0, 0, 0), P(7, 0, 0)], m);
      G.face([stern, P(0, s * 7, 7), P(0, 0, 0), P(-7, 0, 0)], m);
      G.face([bow, P(0, s * 7, 7), stern, P(0, s * 1.5, 7)], s < 0 ? m : [mat[1], mat[1], mat[1], mat[2], mat[3]]);
      G.face([P(-7, s * 2.4, 7), P(7, s * 2.4, 7), P(0, 0, 21)], m);
    }
    G.path([P(-7, 2.6, 7), P(0, 0.2, 21), P(7, 2.6, 7)], mat[4], 2);
    G.path([bow, P(0, 7, 7), stern], paper[2], 2);
    G.line(P(0, 7, 7), P(0, 0, 0), mat[0], 2);
    G.line(P(0, 2.5, 7), P(0, 0, 21), mat[1], 2);
  });
}
const scene = {
  still(G) {
    G.box(0, 0, -5, W, D, 2, woodD);
    for (const s of [-1, 1]) {
      G.box(0, s * D, 0, W + 2, 2.4, 4.4, (x, y, z) => ((Math.floor((x + 50) / 14) & 1) && z < 3.5 ? [wood[0], wood[0], wood[1], wood[2], wood[3]] : wood));
      G.box(s * W, 0, 0, 2.4, D, 4.4, wood);
    }
  },
  move(G, t) {
    const a = t / N * TAU;
    G.box(0, 0, -1.5, W - 2.4, D - 2.4, 1.5, (x, y) => {
      const r = Math.sin(x * 0.42 - a * 3 + Math.sin(y * 0.33) * 2);
      if (Math.abs(y) < 0.6) return ((Math.floor(x + 40) >> 2) & 1) ? paper : water;
      return r > 0.93 ? foam : r < -0.75 ? [water[0], water[1], water[1], water[1], water[2]] : water;
    });
    for (let j = 0; j < 8; j++) G.box(W - 8, -D + 5 + j * 5.4, 0.3, 1.4, 2.7, 0.3, j % 2 ? [OUT, OUT, OUT, OUT, OUT] : paper);
    const xr = Math.sin(a) * 7 - 1, xy = -Math.sin(a) * 7 - 1;
    boat(G, xr, -12, 0.5 + Math.sin(a * 2) * 0.7, red, Math.sin(a * 2) * 0.06);
    boat(G, xy, 11, 0.5 + Math.cos(a * 2) * 0.7, yel, Math.cos(a * 2) * 0.06);
    for (const [x, y, mat] of [[xr, -12], [xy, 11]]) {
      for (let k = 0; k < 2; k++) {
        const p = ((t / N) * 3 + k / 2) % 1;
        const bx = x - 15 - p * 7;
        G.line([bx + 3, y, 0.5], [bx, y - 3 - p * 3, 0.5], foam[3], 2);
        G.line([bx + 3, y, 0.5], [bx, y + 3 + p * 3, 0.5], foam[3], 2);
      }
    }
    for (let i = 0; i < 3; i++) {
      const p = ((t / N) * 2 + i / 3) % 1;
      const x = -38 + p * 26, y = -14 + i * 14, z = 17 + i % 2 * 5;
      const len = 8 * Math.sin(p * Math.PI);
      const pts = [[x - len, y, z], [x, y, z], [x + 2.5, y, z + 1.2], [x + 2, y, z + 3.4], [x - 0.5, y, z + 3]];
      for (let k = 1; k < pts.length; k++) {
        if (len < 3) break;
        G.line(pts[k - 1], pts[k], hx("#6fb4e8"), 3);
      }
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return origami_paper_boat_race_iso;
},
function(){
const electric_window_exhaust_fan_iso = (() => {
// 窓用ツイン換気扇　12fps・48コマ
const SIZE = 80, OX = 40, OY = 36.1, K = 0.644, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const body = ramp("#eef0f8", 0.35), trim = ramp("#b8bed6", 0.45), grill = ramp("#2c2a48", 0.5), blade = ramp("#48b4ee", 0.5), hub = ramp("#f4f7ff", 0.35), led = ramp("#42e07a"), cord = ramp("#e8483c"), inner = ramp("#6c6a92", 0.5);
const CX = 17, CZ = 0;
const scene = {
  still(G) {
    G.pose(Rz(-0.42), [0, 0, 0], null, () => frame(G));
  },
  move(G, t) {
    G.pose(Rz(-0.42), [0, 0, 0], null, () => fans(G, t));
  }
};
function frame(G) {
    const wallX = (x, y, z, nx) => (nx > 0.8 ? inner : body);
    const wallZ = (x, y, z, nx, ny, nz) => (nz > 0.8 ? inner : body);
    G.box(0, -3.5, 0, 35, 1, 20, grill);
    G.box(0, 0, 20, 37, 3.4, 3.4, body);
    G.box(0, 0, -20, 37, 3.4, 3.4, wallZ);
    G.box(-35, 0, 0, 3, 3.4, 17, wallX);
    G.box(35, 0, 0, 3, 3.4, 17, body);
    G.box(0, 0, 0, 1.8, 3, 17, wallX);
    G.box(0, 3.8, -20, 9, 0.6, 1.8, trim);
    for (const s of [-1, 1]) {
      for (const k of [0, 1, 2, 3]) {
        const g = k * TAU / 4 + 0.79;
        G.box(s * CX + Math.cos(g) * 16, -1.6, Math.sin(g) * 16, 3.4, 1.4, 3.4, trim);
      }
    }
}
function fans(G, t) {
    const a = t / N * TAU;
    const spin = t * TAU / 30;
    for (const s of [-1, 1]) {
      const cx = s * CX;
      for (let i = 0; i < 5; i++) {
        const g = i / 5 * TAU + (t / N) * TAU * 1.6 * s;
        const P = (r, d) => [cx + Math.cos(g + d) * r, (d > 0.4 ? 0.6 : -1.2), CZ + Math.sin(g + d) * r];
        const m = i % 2 ? [blade[1], blade[2], blade[3], blade[3], blade[4]] : blade;
        G.face([P(3, -0.3), P(9, -0.34), P(14.5, -0.05)], m);
        G.face([P(3, -0.3), P(14.5, -0.05), P(14.8, 0.35)], m);
        G.face([P(3, -0.3), P(14.8, 0.45), P(8, 0.62)], m);
      }
      G.cyl([cx, -2, CZ], [cx, 2.4, CZ], 4.4, 4.4, hub);
      G.ball([cx, 3.2, CZ], 2, led);
      const ring = r => { const p = []; for (let i = 0; i <= 32; i++) { const g = i / 32 * TAU; p.push([cx + Math.cos(g) * r, 3.4, CZ + Math.sin(g) * r]); } return p; };
      G.path(ring(15.6), trim[2], 1);
    }
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) * 3 + i * 0.27) % 1;
      const x = [-26, -9, 9, 25][i], z = [6, -8, 8, -6][i];
      const y = 7 + p * 18, len = 11 * Math.sin(p * Math.PI);
      if (len < 3) continue;
      const pts = [];
      for (let k = 0; k <= 6; k++) { const v = y - len * k / 6; pts.push([x + Math.sin(v * 0.35) * 1.6, v, z]); }
      G.path(pts.map(q => [q[0], q[1], q[2] - 1]), hx("#4a86c8"), 6);
      G.path(pts, hx("#a8e4ff"), 6);
    }
    G.dot([-7, 4.6, -20], (t % 24) < 18 ? led[3] : led[0], 8);
    G.dot([-6, 4.6, -20], (t % 24) < 18 ? led[2] : led[0], 8);
    const sw = Math.sin(a) * 2;
    G.chain([[29, 4, -22], [29 + sw, 4, -31]], 0.8, 0.8, trim);
    G.cyl([29 + sw, 4, -35], [29 + sw, 4, -31], 2.4, 1, cord);
  }

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return electric_window_exhaust_fan_iso;
},
function(){
const wax_pastel_scraper_comb_iso = (() => {
// クレヨン画の模様くし　12fps・48コマ
const SIZE = 80, OX = 41.7, OY = 35.7, K = 0.839, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const wood = ramp("#d9a058", 0.55), grain = ramp("#bc8240", 0.55), side = ramp("#a86c34", 0.55), dark = ramp("#4a2a22"), red = ramp("#ee4a44"), blue = ramp("#3a8ce8"), green = ramp("#38b868"), tip = ramp("#f0d0a0");
let sweep = 0;
function mat(x, y, z) {
  const d = x + z * 0.7 - sweep;
  if (d > -3 && d < 0) return [wood[1], wood[2], wood[3], wood[4], wood[4]];
  if (d > 2 && d < 3.4) return [wood[1], wood[2], wood[3], wood[4], wood[4]];
  return Math.sin(z * 0.75 + Math.sin(x * 0.13) * 2.4) > 0.82 ? grain : wood;
}
const scene = {
  move(G, t) {
    const a = t / N * TAU;
    sweep = -60 + (t / N) * 130;
    G.pose(mm(Rz(-0.42), mm(Rx(0.1), Ry(Math.sin(a) * 0.09))), [0, 0, 0], null, () => {
      const panel = (x, y, z, ha, hc) => G.box(x, y, z, ha, 3, hc, (lx, ly, lz, nx, ny) => (ny > 0.8 ? mat(lx + x, 0, lz + z) : side));
      G.group(() => {
        panel(0, 0, 0, 20, 20);
        for (let i = 0; i < 5; i++) {
          const x = -16 + i * 8;
          G.prism(1, -3, 3, [[x - 4, 19], [x + 4, 19], [x, 27]], (lx, ly, lz, nx, ny) => (ny > 0.8 ? mat(x, 0, lz + 23) : side));
        }
        for (let i = 0; i < 10; i++) panel(-18 + i * 4, 0, -22.5, 1.1, 3.2);
        for (let i = 0; i < 4; i++) {
          const z = -15 + i * 10;
          G.cyl([-20, -3, z], [-20, 3, z], 4.2, 4.2, (lx, ly, lz, nx, ny, nz) => (Math.abs(nz) > 0.8 ? wood : side));
        }
        for (let i = 0; i < 4; i++) panel(22.5, 0, -15 + i * 10, 3.4, 2.8);
      });
      G.cyl([0, 1, 12], [0, 3.3, 12], 4.6, 4.6, (lx, ly, lz) => (Math.hypot(lx, ly) > 3.4 ? side : dark));
      const wave = (z0, m, ph) => {
        const p = [];
        for (let x = -13; x <= 13; x += 1) p.push([x, 3.4, z0 + Math.sin(x * 0.55 + ph) * 2.2]);
        G.path(p, m[2], 2);
        G.path(p.map(q => [q[0], q[1], q[2] - 1]), m[1], 2);
      };
      wave(1, red, 0);
      wave(-6, blue, 1.6);
      wave(-13, green, 3.2);
      for (let i = 0; i < 5; i++) G.line([-16 + i * 8, 3.4, 25], [-18 + i * 8, 3.4, 21], wood[4], 3);
    });
    const crayon = (p, q, m) => {
      const L = k => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2]];
      G.cyl(L(0), L(0.78), 3, 3, (lx, ly, lz) => (Math.abs(lz) < 4.5 ? tip : m));
      G.cyl(L(0.78), L(1), 2.6, 0.5, m);
    };
    crayon([-22, 18, -24], [2, 14, -24], red);
    crayon([8, 17, -24], [29, 7, -24], blue);
    const k = (t + 34) % N;
    if (k < 12) G.spark([22, 8, 22], [0, 1, 2, 3, 4, 4, 3, 3, 2, 1, 1, 0][k], hx("#ffe66d"));
    if (k >= 20 && k < 30) G.spark([-22, 8, -20], [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][k - 20], hx("#ffe66d"));
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return wax_pastel_scraper_comb_iso;
},
function(){
const nursery_changing_table_iso = (() => {
// おむつ替え台　12fps・48コマ
const SIZE = 80, OX = 40, OY = 42.1, K = 0.698, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const wood = ramp("#f6f2ec", 0.36), mint = ramp("#8fe0cc", 0.4), dot = ramp("#fffaf0", 0.2), rattan = ramp("#c99148", 0.55), rattanD = ramp("#9a6a30", 0.55), pink = ramp("#ff9ab4", 0.45), cloth = ramp("#ffe27a", 0.4), bear = ramp("#c98a4e", 0.55), muz = ramp("#f8dcb0", 0.35), blue = ramp("#8ac4ff");
const W = 27, D = 16;
const weave = (x, y, z) => (((Math.floor((x + y + 60) / 3) + Math.floor((z + 40) / 2.6)) & 1) ? rattan : rattanD);
const scene = {
  still(G) {
    for (const x of [-W, W]) for (const y of [-D, D]) {
      G.box(x, y, 0, 2, 2, 22, wood);
      G.ball([x, y, 23.5], 2.8, wood);
    }
    G.box(0, 0, -13, W, D, 1.6, wood);
    G.box(0, 0, 8, W, D, 1.8, wood);
    for (const x of [-13, 13]) {
      G.box(x, 1, -5, 11, 13, 6.4, weave);
      G.box(x, 1, 2, 12, 14, 1.4, rattan);
      G.stamp([x, 14.2, -2], ["KKKKKK", "K....K", "KKKKKK"], { K: rattan[0] }, 4);
    }
    G.box(-13, 1, 4, 8, 9, 1.4, blue);
    G.box(13, 1, 4, 8, 9, 1.4, pink);
    G.box(0, 0, 11.4, W - 2, D - 1.5, 2.2, (x, y, z, nx, ny, nz) => {
      const u = ((x + 64) % 8) - 4, v = ((y + 64 + (Math.floor((x + 64) / 8) & 1) * 4) % 8) - 4;
      return nz > 0.8 && u * u + v * v < 3.4 ? dot : mint;
    });
    G.box(0, -D, 18, W, 1.2, 1.4, wood);
    for (const x of [-W, W]) G.box(x, 0, 18, 1.2, D, 1.4, wood);
    for (let i = 1; i < 6; i++) G.box(-W + i * W / 3, -D, 15.5, 0.9, 0.9, 3, wood);
  },
  move(G, t) {
    const a = t / N * TAU;
    const b = Math.abs(Math.sin(a * 2));
    G.group(() => {
      G.ell(-13, 0, 17 + b * 2.6, 10, 9, 4.8 - (1 - b) * 0.8, pink);
    });
    G.ball([-13, 1, 21.6 + b * 2.4], 1.4, dot);
    const nod = Math.sin(a) * 1;
    G.ell(14, -2, 18, 5.6, 5, 5.6, bear);
    for (const s of [-1, 1]) {
      G.ell(14 + s * 5, 3, 15, 2.4, 4, 2.4, bear);
      G.ball([14 + s * 4.4 + nod, -2, 30.5], 2.4, bear);
    }
    G.ball([14 + nod, -1, 26.5], 5.4, bear);
    G.ell(14 + nod + 2, 3.2, 25, 2.6, 2.2, 2, muz);
    G.stamp([14 + nod, 3.6, 28], ["K....K"], { K: OUT }, 6);
    G.stamp([14 + nod + 2.6, 5, 25.8], ["KK"], { K: OUT }, 5);
    G.box(14, 2.6, 20.6, 3.4, 0.8, 1, cloth);
    const heart = ["KK.KK", "PPKPP", "KPPPK", ".KPK.", "..K.."];
    for (let i = 0; i < 2; i++) {
      const p = (t / N + i * 0.5) % 1;
      const q = [i ? 26 : -3, i ? -14 : -12, 30 + p * 16];
      if (p < 0.85) G.stamp([q[0] + Math.sin(p * 9) * 2, q[1], q[2]], [".K.K.", "KPKPK", "KPPPK", ".KPK.", "..K.."], { K: OUT, P: hx("#ff6f92") }, 60);
    }
    if (t > 20 && t < 30) G.spark([W, D, 28], [1, 2, 3, 3, 2, 2, 1, 1, 0][t - 21], hx("#ffe66d"));
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return nursery_changing_table_iso;
},
function(){
const radar_speed_gun_iso = (() => {
// スピード測定器　12fps・48コマ
const SIZE = 80, OX = 28.1, OY = 38.3, K = 0.699, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const blue = ramp("#2a78d8", 0.55), navy = ramp("#27325c", 0.55), rubber = ramp("#34384e", 0.5), metal = ramp("#c4cadc", 0.45), red = ramp("#f0483a"), orange = ramp("#ff9a2c"), screen = ramp("#14283c", 0.4), green = hx("#5cff9a"), wave = ramp("#6fd4ff", 0.4);
const scene = {
  still(G) {
    G.pose(Rz(-0.2), [0, 0, 0], null, () => gun(G));
  },
  move(G, t) {
    G.pose(Rz(-0.2), [0, 0, 0], null, () => pulse(G, t));
  }
};
function gun(G) {
  G.box(-6, 0, -15, 6, 4.6, 14, (x, y, z, nx) => (nx > 0.8 && ((Math.floor(z + 40) % 4) < 2) ? navy : blue), Ry(-0.28));
  G.box(-10.6, 0, -30, 7.6, 5.6, 2.6, rubber, Ry(-0.1));
  G.chain([[-1, 0, -17], [6, 0, -15], [8, 0, -3]], 1.3, 1.3, navy);
  G.box(0.6, 0, -8, 1.3, 1.6, 4, red, Ry(0.3));
  G.group(() => {
    G.cyl([-18, 0, 8], [10, 0, 8], 10.5, 10.5, (x, y, z) => (z > 8 && z < 11 ? navy : blue));
    G.ell(-18, 0, 8, 4, 10.5, 10.5, blue);
  });
  G.cyl([10, 0, 8], [13, 0, 8], 9, 9, navy);
  G.cyl([13, 0, 8], [24, 0, 8], 8, 13, (x, y, z) => (z > 4 ? metal : blue));
  G.cyl([24, 0, 8], [26, 0, 8], 13.6, 13.6, (x, y, z, nx, ny, nz) => {
    const r = Math.hypot(x, y);
    return nz > 0.8 ? (r > 11 ? metal : r > 3.4 ? ((r % 3.4) < 1.2 ? rubber : navy) : orange) : metal;
  });
  G.box(-4, 0, 19.5, 9, 3.4, 2, navy);
  G.box(-9, 0, 22, 2.4, 2, 1.4, orange);
  G.box(-5, 10.4, 9, 11, 1.4, 7, metal);
  G.box(-5, 11.6, 9, 9.4, 0.6, 5.6, screen);
}
function pulse(G, t) {
  const a = t / N * TAU;
  for (let i = 0; i < 5; i++) {
    const h = 1 + Math.round(7 * (0.5 + 0.5 * Math.sin(a * 2 + i * 1.7)));
    for (let k = 0; k < h; k++) {
      G.dot([-12 + i * 3.4, 12.4, 4.6 + k], k > 5 ? hx("#ffe45c") : green, 5);
      G.dot([-11 + i * 3.4, 12.4, 4.6 + k], k > 5 ? hx("#ffe45c") : green, 5);
    }
  }
  G.dot([-7, 0, 23.6], (t % 12) < 6 ? hx("#ffffff") : red[2], 6);
  G.glow(() => {
    for (let i = 0; i < 3; i++) {
      const p = ((t / N) * 2 + i / 3) % 1;
      const x = 29 + p * 20, r = 5 + p * 14;
      const pts = [];
      for (let k = 0; k <= 12; k++) { const g = -1.25 + k / 12 * 2.5; pts.push([x + Math.cos(g) * 4, Math.sin(g) * r * 0.45, 8 + Math.sin(g) * r * 0.9]); }
      const thick = p < 0.75 ? 1.5 : 1;
      G.group(() => {
        for (let k = 1; k < pts.length; k++) G.chain([pts[k - 1], pts[k]], thick, thick, p < 0.33 ? [wave[3], wave[3], wave[4], wave[4], wave[4]] : p < 0.66 ? [wave[2], wave[2], wave[3], wave[3], wave[3]] : [wave[1], wave[1], wave[2], wave[2], wave[2]]);
      });
    }
  });
  if (t > 30 && t < 40) G.spark([26, 8, 20], [1, 2, 3, 3, 2, 2, 1, 1, 0][t - 31], hx("#ffe66d"));
}

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return radar_speed_gun_iso;
},
function(){
const fresnel_lens_focus_iso = (() => {
// 太陽を集めるフレネルレンズ　12fps・48コマ
const SIZE = 80, OX = 38.3, OY = 33.4, K = 0.759, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const glass = ramp("#a8e4fa", 0.35), groove = ramp("#5cb4e0", 0.45), shine = ramp("#e2f8ff", 0.25), frame = ramp("#8890b0", 0.55), stand = ramp("#4c4a68", 0.55), wood = ramp("#a86c3c");
const sunA = hx("#ffb428"), sunB = hx("#fff3a0"), sunC = hx("#e87818");
const R = 23;
let glow = 0;
function lens(x, y, z, nx, ny, nz) {
  const r = Math.hypot(x, y);
  if (nz < 0.8) return groove;
  const ring = ((r - glow) % 4.2 + 4.2) % 4.2;
  const ang = Math.atan2(y, x);
  if (r < 3.5) return shine;
  if (ring < 1.1) return groove;
  if (ring > 3.2 || Math.abs(ang + 2.3) < 0.28 || Math.abs(ang - 0.8) < 0.14) return shine;
  return glass;
}
const scene = {
  still(G) {
    G.box(0, 0, -31, 9, 14, 2.6, wood);
    G.cyl([0, 0, -30], [0, 0, -R + 1], 2.4, 2.4, stand);
    const ring = [];
    for (let i = 0; i <= 40; i++) { const g = i / 40 * TAU; ring.push([0, Math.cos(g) * R, Math.sin(g) * R]); }
    G.chain(ring, 2.2, 2.2, frame);
  },
  move(G, t) {
    const a = t / N * TAU;
    glow = t * 4.2 / 24;
    G.cyl([-1, 0, 0], [1, 0, 0], R - 1, R - 1, lens);
    const F = [32, 0, -4];
    const beam = (p, q, k) => {
      const L = u => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];
      G.line(p, q, sunA, 1.5);
      G.line([p[0], p[1], p[2] - 1], [q[0], q[1], q[2] - 1], sunC, 1.5);
      const u = ((t / N) * 4 + k * 0.23) % 1;
      G.line(L(u), L(Math.min(1, u + 0.2)), sunB, 2);
    };
    for (let i = 0; i < 6; i++) {
      const g = i / 6 * TAU + 0.5;
      const y = Math.cos(g) * 15, z = Math.sin(g) * 15;
      beam([1.4, y, z], F, i);
      beam([-30, y, z], [-2, y, z], i + 2);
    }
    const s = 6 + Math.round(Math.sin(a * 3) * 2);
    for (let i = 0; i < 8; i++) {
      const g = i / 8 * TAU;
      const len = i % 2 ? s * 0.65 : s + 2;
      for (let k = 2; k <= len; k++) G.pix(F, k > len - 2 ? sunA : sunB, Math.round(Math.cos(g) * k), Math.round(Math.sin(g) * k));
    }
    for (const d of [[-2, -1], [-2, 0], [-1, -2], [-1, -1], [-1, 0], [-1, 1], [0, -2], [0, -1], [0, 0], [0, 1], [1, -1], [1, 0]]) G.pix(F, WHITE, d[0], d[1]);
    if ((t % 16) < 8) G.spark([30, -12, 8], 2, sunA);
    else G.spark([28, 14, -14], 2, sunA);
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return fresnel_lens_focus_iso;
},
function(){
const esophagus_swallow_tube_iso = (() => {
// ぜん動する食道　12fps・48コマ
const SIZE = 80, OX = 39.3, OY = 41.3, K = 0.645, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const skin = ramp("#ee7488", 0.5), skin2 = ramp("#d85670", 0.5), cut = ramp("#ffa6ae", 0.4), mus = ramp("#e8808e", 0.45), lumen = ramp("#8c2444", 0.5), lumen2 = ramp("#a8304e", 0.5), rim = ramp("#ffd0d0", 0.3), food = ramp("#f2b23c", 0.5), bit = ramp("#c87420"), arrow = ramp("#ffd23a", 0.4);
const scene = {
  move(G, t) {
    const a = t / N * TAU;
    const by = 30 - (t / N) * 76;
    const wrap = z => { let d = z - by; while (d > 38) d -= 76; while (d < -38) d += 76; return d; };
    const inner = z => {
      const d = wrap(z);
      return 6 + 5.4 * Math.exp(-d * d / 50) - 4.2 * Math.exp(-(d - 13) * (d - 13) / 30);
    };
    const outer = z => {
      const d = wrap(z);
      return 14 + 4.4 * Math.exp(-d * d / 70) - 3.2 * Math.exp(-(d - 13) * (d - 13) / 40);
    };
    G.pose(Rz(-0.5), [0, 0, 0], null, () => {
      const top = 34, bot = -34, step = 3.4;
      for (let z = bot; z < top - 0.1; z += step) {
        const z1 = z + step, r0 = inner(z), r1 = inner(z1), R0 = outer(z), R1 = outer(z1);
        G.group(() => {
          for (let i = 0; i < 6; i++) {
            const g0 = Math.PI + i / 6 * Math.PI, g1 = Math.PI + (i + 1) / 6 * Math.PI;
            const P = (g, r, h) => [Math.cos(g) * r, Math.sin(g) * r, h];
            const fold = i === 1 || i === 4;
            G.face([P(g0, r0, z), P(g1, r0, z), P(g1, r1, z1), P(g0, r1, z1)], fold ? lumen2 : lumen);
            if (i > 2) G.face([P(g0, R0, z), P(g1, R0, z), P(g1, R1, z1), P(g0, R1, z1)], ((Math.floor((z + 40) / step)) & 1) ? skin : skin2);
          }
        });
        for (const s of [-1, 1]) {
          G.group(() => {
            const m0 = (r0 + R0) / 2, m1 = (r1 + R1) / 2;
            G.face([[s * r0, 0.2, z], [s * m0, 0.2, z], [s * m1, 0.2, z1], [s * r1, 0.2, z1]], cut);
            G.face([[s * m0, 0.2, z], [s * R0, 0.2, z], [s * R1, 0.2, z1], [s * m1, 0.2, z1]], mus);
          });
          G.line([s * r0, 0.3, z], [s * r1, 0.3, z1], rim[3], 4);
        }
      }
      const rt = inner(top), Rt = outer(top);
      G.group(() => {
        for (let i = 0; i < 10; i++) {
          const g0 = Math.PI + i / 10 * Math.PI, g1 = Math.PI + (i + 1) / 10 * Math.PI;
          G.face([[Math.cos(g0) * rt, Math.sin(g0) * rt, top], [Math.cos(g1) * rt, Math.sin(g1) * rt, top], [Math.cos(g1) * Rt, Math.sin(g1) * Rt, top], [Math.cos(g0) * Rt, Math.sin(g0) * Rt, top]], rim);
        }
      });
      for (const z of [by, by + 76, by - 76]) {
        if (z > top + 2 || z < bot - 2) continue;
        const r = z > 28 || z < -28 ? 6.4 : 9;
        G.ell(0, 1.4, z, r, r * 0.8, r * 0.9, (x, y, zz) => (((x * 7 + zz * 5 + y * 3 + 90) % 11) < 2 ? bit : food));
        G.pix([-3, 8, z + 3], WHITE, 0, 0, 2);
      }
    });
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const z = 22 - ((t / N) * 3 + i) % 3 * 17;
        const p = [s * 22, -s * 22, z];
        const shape = [[-4, 0], [-3, 1], [-2, 2], [-1, 3], [0, 4], [1, 3], [2, 2], [3, 1], [4, 0]];
        for (const d of shape) G.pix(p, OUT, d[0] - 1, d[1] - 1, 4);
        for (const d of shape) G.pix(p, arrow[2], d[0], d[1], 2);
      }
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return esophagus_swallow_tube_iso;
},
function(){
const biohazard_autoclave_bag_iso = (() => {
// 滅菌インジケータテープ　12fps・48コマ
const SIZE = 80, OX = 34.7, OY = 40.8, K = 0.657, N = 48;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const image = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(image.data.buffer);
const LEN = SIZE * SIZE;
function layer() {
  return { col: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), ink: new Uint32Array(LEN), flag: new Uint8Array(LEN) };
}
const base = layer(), live = layer(), buf = new Uint32Array(LEN);

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function hx(h) { return pack(rgb(h)); }
function ramp(h, deep) {
  const c = rgb(h), d = deep === undefined ? 0.5 : deep, s = [48, 16, 62], l = [255, 249, 226];
  return [mix(c, s, d), mix(c, s, d * 0.48), c, mix(c, l, 0.26), mix(c, l, 0.6)].map(pack);
}
function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
const OUT = hx("#251728"), WHITE = hx("#ffffff");

// 姿勢 = 回転行列(3x3)と平行移動
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mm(A, B) {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
  return o;
}
function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

let T = live, poseM = IDENT, poseT = [0, 0, 0], nid = 0, gid = 0, lineMode = 1, noEdge = 0;
let marks = [];

function world(p) { const q = mv(poseM, p); return [q[0] + poseT[0], q[1] + poseT[1], q[2] + poseT[2]]; }
function scr(p) {
  const w = world(p);
  return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
}

// 視線(1,1,1)と立体の交点。手前側の距離と面の向きを返す
let hs = 0, nx = 0, ny = 0, nz = 0;
function hitPlanes(P, ox, oy, oz, dx, dy, dz) {
  let lo = -1e9, hi = 1e9, bi = -1;
  for (let i = 0; i < P.length; i += 4) {
    const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
    if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
    else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
    else if (num < 0) return false;
    if (hi < lo) return false;
  }
  if (bi < 0) return false;
  hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
  return true;
}
function hitEll(q, ox, oy, oz, dx, dy, dz) {
  const x = ox / q[0], y = oy / q[1], z = oz / q[2], a = dx / q[0], b = dy / q[1], c = dz / q[2];
  const A = a * a + b * b + c * c, B = x * a + y * b + z * c, C = x * x + y * y + z * z - 1, D = B * B - A * C;
  if (D < 0) return false;
  hs = (-B + Math.sqrt(D)) / A;
  nx = (x + hs * a) / q[0]; ny = (y + hs * b) / q[1]; nz = (z + hs * c) / q[2];
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  return true;
}
// q = [半分の高さ, 下の半径, 上の半径, 壁の厚み(0なら中身あり), 底の高さ]
let inside = false;
function hitCone(q, ox, oy, oz, dx, dy, dz) {
  const h = q[0], k = (q[2] - q[1]) / (2 * h), w0 = q[1] + k * (oz + h);
  const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
  let za = (-h - oz) / dz, zb = (h - oz) / dz;
  if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > h) return false; za = -1e9; zb = 1e9; }
  if (za > zb) { const t = za; za = zb; zb = t; }
  inside = false;
  if (Math.abs(A) < 1e-9) {
    const x = ox + zb * dx, y = oy + zb * dy, r = q[1] + k * (oz + zb * dz + h);
    if (x * x + y * y > r * r) return false;
    hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    return true;
  }
  const D = B * B - A * C;
  if (D < 0) return false;
  const sq = Math.sqrt(D);
  let sa = (-B - sq) / A, sb = (-B + sq) / A;
  if (sa > sb) { const t = sa; sa = sb; sb = t; }
  const lo = Math.max(sa, za), hi = Math.min(sb, zb);
  if (hi < lo) return false;
  hs = hi;
  if (zb <= sb) {
    nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
    if (q[3] > 0 && dz > 0) {
      const x = ox + hs * dx, y = oy + hs * dy, ri = q[2] - q[3];
      if (x * x + y * y < ri * ri) {
        inside = true;
        const v0 = w0 - q[3], Bi = ox * dx + oy * dy - k * dz * v0, Ci = ox * ox + oy * oy - v0 * v0;
        const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[4] - oz) / dz;
        if (sf >= wall) hs = sf;
        else {
          hs = wall;
          const wx = ox + hs * dx, wy = oy + hs * dy, l = Math.hypot(wx, wy) || 1;
          nx = -wx / l; ny = -wy / l; nz = 0.15;
        }
      }
    }
  } else {
    const x = ox + hs * dx, y = oy + hs * dy, r = q[1] + k * (oz + hs * dz + h), l = Math.hypot(x, y, k * r) || 1;
    nx = x / l; ny = y / l; nz = -k * r / l;
  }
  return true;
}
function hitFlat(pts, ox, oy, oz, dx, dy, dz) {
  if (Math.abs(dz) < 1e-6) return false;
  const s = -oz / dz, x = ox + s * dx, y = oy + s * dy;
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
  }
  if (!c) return false;
  hs = s; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
  return true;
}

const LX = -0.26, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

function draw(kind, q, c, basis, rad, mat) {
  const R = mm(poseM, basis), w = world(c), id = gid || ++nid;
  const bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
  const xa = Math.max(1, Math.floor(bx - K * rad * 1.415 - 1)), xb = Math.min(SIZE - 2, Math.ceil(bx + K * rad * 1.415 + 1));
  const ya = Math.max(1, Math.floor(by - K * rad * 1.225 - 1)), yb = Math.min(SIZE - 2, Math.ceil(by + K * rad * 1.225 + 1));
  const dx = R[0] + R[3] + R[6], dy = R[1] + R[4] + R[7], dz = R[2] + R[5] + R[8];
  const fn = typeof mat === "function" ? mat : null;
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
      const X = sy + sx * 0.5 - w[0], Y = sy - sx * 0.5 - w[1], Z = -w[2];
      const ox = R[0] * X + R[3] * Y + R[6] * Z, oy = R[1] * X + R[4] * Y + R[7] * Z, oz = R[2] * X + R[5] * Y + R[8] * Z;
      let ok;
      if (kind === 0) ok = hitPlanes(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 1) ok = hitEll(q, ox, oy, oz, dx, dy, dz);
      else if (kind === 2) ok = hitCone(q, ox, oy, oz, dx, dy, dz);
      else ok = hitFlat(q, ox, oy, oz, dx, dy, dz);
      if (!ok) continue;
      const i = y * SIZE + x, d = sy * 2 + 3 * hs;
      if (d <= T.dep[i]) continue;
      let m = mat;
      if (fn) { m = fn(ox + hs * dx, oy + hs * dy, oz + hs * dz, nx, ny, nz, kind === 2 && inside); if (!m) continue; }
      const wx = R[0] * nx + R[1] * ny + R[2] * nz, wy = R[3] * nx + R[4] * ny + R[5] * nz, wz = R[6] * nx + R[7] * ny + R[8] * nz;
      T.dep[i] = d; T.oid[i] = id; T.flag[i] = (lineMode ? 1 : 0) | (noEdge ? 2 : 0);
      T.col[i] = m[shade((wx * LX + wy * LY + wz * LZ) / LL)];
      T.ink[i] = m[0];
    }
  }
}

const G = {
  // 箱。中心(x,y,z)と半分の大きさ
  box(x, y, z, a, b, c, mat, M) {
    draw(0, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [x, y, z], M || IDENT, Math.hypot(a, b, c), mat);
  },
  // 凸多角形の角柱。ax: 0=z方向, 1=y方向(点はx,z), 2=x方向(点はy,z)
  prism(ax, u0, u1, pts, mat) {
    let cx = 0, cy = 0, area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; cx += p[0] / pts.length; cy += p[1] / pts.length; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const h = Math.abs(u1 - u0) / 2, um = (u0 + u1) / 2, P = [];
    let rad = 0;
    const put = (a, b, c, d) => { if (ax === 0) P.push(a, b, c, d); else if (ax === 1) P.push(a, c, b, d); else P.push(c, a, b, d); };
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, a = ey / l, b = -ex / l;
      put(a, b, 0, a * (p[0] - cx) + b * (p[1] - cy));
      rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy, h));
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    draw(0, P, ax === 0 ? [cx, cy, um] : ax === 1 ? [cx, um, cy] : [um, cx, cy], IDENT, rad, mat);
  },
  ell(x, y, z, a, b, c, mat, M) { draw(1, [a, b, c], [x, y, z], M || IDENT, Math.max(a, b, c), mat); },
  ball(p, r, mat) { draw(1, [r, r, r], p, IDENT, r, mat); },
  // 円柱・円すい台。p0からp1へ
  cyl(p0, p1, r0, r1, mat, wall, floor) {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / l, d[1] / l, d[2] / l], a = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    draw(2, [l / 2, r0, r1, wall || 0, (floor || 0) - l / 2], c, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], Math.hypot(Math.max(r0, r1), l / 2), mat);
  },
  // 平らな多角形（紙・羽・模様板）。3点以上、同一平面
  face(pts, mat) {
    const o = pts[0], e = [pts[1][0] - o[0], pts[1][1] - o[1], pts[1][2] - o[2]], el = Math.hypot(e[0], e[1], e[2]);
    const u = [e[0] / el, e[1] / el, e[2] / el];
    let w = null;
    for (let i = 2; i < pts.length; i++) {
      const f = [pts[i][0] - o[0], pts[i][1] - o[1], pts[i][2] - o[2]];
      const c = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], l = Math.hypot(c[0], c[1], c[2]);
      if (l > 0.01) { w = [c[0] / l, c[1] / l, c[2] / l]; break; }
    }
    if (!w) return;
    if (w[0] + w[1] + w[2] < 0) w = [-w[0], -w[1], -w[2]];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    let rad = 0;
    const q = pts.map(p => {
      const f = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      rad = Math.max(rad, Math.hypot(f[0], f[1], f[2]));
      return [f[0] * u[0] + f[1] * u[1] + f[2] * u[2], f[0] * v[0] + f[1] * v[1] + f[2] * v[2]];
    });
    draw(3, q, o, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], rad, mat);
  },
  // 点列に沿う太いひも
  chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
    G.group(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        draw(1, [r, r, r], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], IDENT, r, typeof mat === "function" ? mat(j / n, j) : mat);
      }
    });
  },
  group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
  soft(fn) { const l = lineMode; lineMode = 0; fn(); lineMode = l; },
  glow(fn) { const e = noEdge, l = lineMode; noEdge = 1; lineMode = 0; fn(); noEdge = e; lineMode = l; },
  pose(M, pivot, move, fn) {
    const pm = poseM, pt = poseT, v = move || [0, 0, 0], r = mv(M, pivot);
    const t = world([pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]]);
    poseM = mm(pm, M); poseT = t; fn(); poseM = pm; poseT = pt;
  },
  // 立体の表面に沿う1px線（奥は隠れる）
  line(p, q, c, tol) { marks.push([0, scr(p), scr(q), c, tol === undefined ? 2.5 : tol]); },
  path(pts, c, tol) { for (let i = 1; i < pts.length; i++) G.line(pts[i - 1], pts[i], c, tol); },
  dot(p, c, tol) { const s = scr(p); marks.push([0, s, s, c, tol === undefined ? 2.5 : tol]); },
  stamp(p, rows, pal, tol) { const s = scr(p); marks.push([1, s, rows, pal, tol === undefined ? 4 : tol]); },
  // 画面に直接置くきらめき・粒
  spark(p, r, c) { const s = scr(p); marks.push([2, s[0], s[1], r, c || hx("#ffe66d")]); },
  pix(p, c, dx, dy, big) { const s = scr(p); marks.push([3, s[0] + (dx || 0), s[1] + (dy || 0), c, big || 1]); }
};

function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
function compose() {
  const col = T.col, dep = T.dep, oid = T.oid, flag = T.flag;
  buf.fill(0);
  const near = [-1, 1, -SIZE, SIZE];
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && (flag[j] & 1) && !(flag[i] & 2) && dep[j] > dep[i] + 1.2) { c = T.ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && !(flag[j] & 2)) { buf[i] = OUT; break; }
        }
      }
    }
  }
  for (const m of marks) {
    if (m[0] === 0) {
      const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
      }
    } else if (m[0] === 1) {
      const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * SIZE + x;
        if (!col[i] || dep[i] <= s[2] + m[4]) put(x, y, m[3][ch]);
      }
    } else if (m[0] === 2) {
      const x = m[1], y = m[2], r = Math.round(m[3]);
      if (r < 0) continue;
      for (let k = r + 1; k > 0; k--) {
        const c = k > r ? OUT : k === r ? m[4] : WHITE;
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k <= r || !buf[(y + d[1]) * SIZE + x + d[0]]) put(x + d[0], y + d[1], c);
      }
      put(x, y, WHITE);
      if (r > 2) for (const d of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + d[0], y + d[1], m[4]);
    } else {
      const n = m[4];
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) put(m[1] + k, m[2] + j, m[3]);
    }
  }
  out.set(buf);
  ctx.putImageData(image, 0, 0);
}

let baseMarks = null, baseId = 0;
function bake() {
  T = base; T.dep.fill(-1e9); nid = 0; marks = [];
  if (scene.still) scene.still(G);
  baseMarks = marks; baseId = nid;
}
function render(t) {
  if (!baseMarks) bake();
  T = live;
  T.col.set(base.col); T.dep.set(base.dep); T.oid.set(base.oid); T.ink.set(base.ink); T.flag.set(base.flag);
  nid = baseId; marks = baseMarks.slice();
  if (scene.move) scene.move(G, t);
  compose();
}

const TAU = Math.PI * 2;
const tape = ramp("#f8f4e8", 0.28), stripe = ramp("#d8b470", 0.32), mid = ramp("#b47a42", 0.45), brown = ramp("#6a3416", 0.45), core = ramp("#c89452", 0.55), hole = ramp("#4a3040", 0.5), edge = ramp("#e6e0d2", 0.3);
let done = 0;
const tone = k => (k < done - 0.18 ? brown : k < done ? mid : stripe);
const scene = {
  move(G, t) {
    const a = t / N * TAU;
    done = t < 30 ? t / 26 : t < 42 ? 1.3 : (48 - t) / 6 * 1.1;
    G.pose(Rz(-0.3), [0, 0, 0], null, () => {
      G.cyl([-8, -8, 0], [-8, 8, 0], 22, 22, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x, y);
        if (Math.abs(nz) > 0.8) {
          if (r < 8) return hole;
          if (r < 11.5) return core;
          return (r % 3.2) < 0.9 ? edge : tape;
        }
        const u = Math.atan2(y, x) * 22 + z * 1.2 + 400;
        return (u % 13) < 4.6 ? tone(0.04) : tape;
      });
      G.group(() => {
        G.box(14, 0, -21.4, 23, 8, 0.8, (x, y, z, nx, ny, nz) => {
          if (nz < 0.8) return edge;
          const u = x + y * 0.9 + 200;
          return (u % 10) < 4.4 ? tone((x + 23) / 46) : tape;
        });
        G.face([[37, -8, -20.6], [44, -8, -16], [44, 8, -16], [37, 8, -20.6]], (x, y) => (((x + y * 0.9 + 200) % 10) < 4.4 ? tone(1) : tape));
      });
    });
    const d = Math.min(1, done);
    G.pix([4 + d * 34, 2, -19], WHITE, 0, 0, 2);
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % N;
      if (k < 12) G.spark([-12 + i * 12, -8 - i * 4, 27 + (i === 1 ? 5 : 0)], [0, 1, 2, 2, 3, 3, 2, 2, 1, 1, 0, 0][k], hx("#ffa640"));
    }
    if (t >= 30 && t < 42) {
      const k = t - 30;
      G.spark([30, -6, 20], [1, 2, 3, 4, 5, 5, 4, 4, 3, 2, 1, 0][k], hx("#5ce48a"));
      G.stamp([30, -6, 9], ["......KK", ".....KGK", "KK..KGGK", "KGKKGGK.", "KGGGGK..", ".KGGK...", "..KK...."], { K: OUT, G: hx("#3ed070") }, 90);
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return biohazard_autoclave_bag_iso;
}
]);
