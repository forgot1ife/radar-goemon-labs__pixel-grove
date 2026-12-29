window.pixelBatch("7971-iso",[
function(){
const animal_orchid_bee_emerald_iso = (() => {
// エメラルドのシタバチ　12fps・48コマ
const SIZE = 80, OX = 42, OY = 47.4, K = 0.817, N = 48;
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
const emer = ramp("#14b866", 0.65), lime = ramp("#5cf08a", 0.5), teal = ramp("#0e8a78", 0.6), dark = ramp("#2a1c44", 0.55), eyeM = ramp("#3a1c50", 0.45), wing = ramp("#d6f4ff", 0.25), vein = hx("#5a86c8"), tongue = ramp("#e89a2c", 0.55);
function metal(x, y, z, nx, ny, nz) {
  const g = -0.3 * nx + 0.4 * ny + 0.86 * nz;
  if (g > 0.93) return [emer[3], emer[3], emer[4], lime[4], lime[4]];
  if (g > 0.76) return lime;
  return ((Math.floor(x * 1.7) * 3 + Math.floor(z * 1.9) * 5 + Math.floor(y) + 90) % 13 === 0) ? lime : emer;
}
const scene = {
  move(G, t) {
    const a = t / N * TAU;
    const bob = Math.sin(a * 2) * 2.2;
    const flap = [0.95, 0.35, -0.25, 0.35][t % 4];
    G.pose(Rz(-0.35), [0, 0, 0], [0, 0, bob], () => {
      const wingAt = (s, ang) => {
        const root = [-1, s * 5, 9];
        const P = (u, v) => [root[0] + u, root[1] + s * v * Math.cos(ang), root[2] + v * Math.sin(ang)];
        const big = [P(3, 0), P(3, 10), P(-4, 24), P(-12, 27), P(-16, 21), P(-9, 7), P(-4, 0)];
        const small = [P(-4, 0), P(-12, 9), P(-23, 14), P(-24, 9), P(-13, 1)];
        G.face(big, (x, y) => (((Math.floor(x * 0.9) + Math.floor(y * 0.9)) % 7) === 0 ? [wing[1], wing[1], wing[2], wing[2], wing[2]] : wing));
        G.face(small, wing);
        for (const e of [[P(1, 1), P(-11, 24)], [P(-1, 2), P(-14, 19)], [P(1, 1), P(1, 12)], [P(-4, 1), P(-21, 11)]]) G.line(e[0], e[1], vein, 1.5);
      };
      wingAt(-1, flap);
      for (const s of [-1, 1]) {
        const k = Math.sin(a * 2 + s) * 1.2;
        G.chain([[5, s * 6, -5], [10, s * 11, -11], [13 + k, s * 11, -18]], 1.3, 0.9, dark);
        G.chain([[0, s * 7, -5], [-2, s * 13, -11], [-4 + k, s * 14, -19]], 1.3, 0.9, dark);
        G.chain([[-6, s * 7, -5], [-13, s * 12, -10], [-18 + k, s * 12, -18]], 1.4, 0.9, dark);
      }
      G.ell(-17, 0, -3, 13.5, 9.5, 9.5, (x, y, z, nx, ny, nz) => {
        const band = ((x + 40) % 6.4);
        if (band < 1.3) return teal;
        return metal(x, y, z, nx, ny, nz);
      }, Ry(-0.24));
      G.ell(0, 0, 2, 9.5, 9, 9.5, metal);
      G.ell(11.5, 0, 3, 6.4, 7.6, 7, metal);
      for (const s of [-1, 1]) {
        G.ell(13.4, s * 5.4, 4.4, 3.8, 3.4, 5.2, eyeM);
        G.chain([[14, s * 2.4, 9], [19, s * 4, 15], [25, s * 6, 14 + Math.sin(a * 2 + s) * 1.5]], 0.8, 0.8, dark);
      }
      G.pix([15.5, 8, 7], WHITE, 0, 0, 2);
      G.chain([[17, 0, -1], [19, 0, -10], [13, 0, -15], [2, 0, -15], [-9, 0, -15]], 1.1, 0.8, tongue);
      wingAt(1, flap);
    });
    const tw = (at, p) => { const k = (t - at + N) % N; if (k < 10) G.spark(p, [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][k], hx("#7affb0")); };
    tw(3, [-24, 14, 2]); tw(19, [6, 4, 18]); tw(35, [18, -14, -10]);
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return animal_orchid_bee_emerald_iso;
},
function(){
const food_florentine_almond_iso = (() => {
// 飴色アーモンドのフロランタン　12fps・48コマ
const SIZE = 80, OX = 40, OY = 40, K = 0.644, N = 48;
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
const cookie = ramp("#f0b650", 0.55), crumb = ramp("#d8943a", 0.55), caramel = ramp("#c46a12", 0.55), amber = ramp("#e88a1c", 0.5), nut = ramp("#ffe9bc", 0.35), skin = ramp("#a85a28", 0.55), paper = ramp("#f4f2fa", 0.3), shine = ramp("#ffc04a", 0.3);
let sweep = 0;
const band = d => (d > -5 && d < -1) || (d > 1.5 && d < 3);
const up = r => [r[1], r[2], r[3], r[4], r[4]];
function top(x, y) {
  if (band(x * 0.85 + y * 0.5 - sweep)) return shine;
  return Math.sin(x * 0.5 + Math.sin(y * 0.4) * 2) + Math.sin(y * 0.63) > 0.7 ? amber : caramel;
}
function slab(G, cx, cy, z, hx0, hy0, ang) {
  const M = Rz(ang);
  G.box(cx, cy, z, hx0, hy0, 5, (x, y, zz, nx, ny, nz) => {
    if (zz > 2.6) return caramel;
    const h = ((Math.floor(x * 1.1) * 7 + Math.floor(y * 1.3) * 3 + Math.floor(zz * 1.7) * 5) % 11 + 11) % 11;
    return h === 0 ? crumb : h === 1 ? up(cookie) : cookie;
  }, M);
  G.box(cx, cy, z + 6.3, hx0 + 0.5, hy0 + 0.5, 1.5, (x, y, zz, nx, ny, nz) => (nz > 0.8 ? top(x + cx, y + cy) : band((x + cx) * 0.85 + (y + cy) * 0.5 - sweep) ? shine : caramel), M);
}
function almond(G, x, y, z, ang, tilt) {
  G.ell(x, y, z, 6, 3.7, 1.7, (lx, ly, lz) => {
    const r = (lx * lx) / 36 + (ly * ly) / 13.7;
    const lit = band((x + lx) * 0.85 + (y + ly) * 0.5 - sweep);
    if (r > 0.62) return lit ? up(skin) : skin;
    return lit ? up(nut) : nut;
  }, mm(Rz(ang), Ry(tilt)));
}
const scene = {
  move(G, t) {
    sweep = -54 + (t / N) * 108;
    G.soft(() => {
      const p = [];
      for (let i = 0; i < 48; i++) { const g = i / 48 * TAU, r = i % 2 ? 37 : 34; p.push([Math.cos(g) * r, Math.sin(g) * r, -6]); }
      G.face(p, (x, y) => paper);
    });
    slab(G, -3, -2, 0, 21, 21, 0);
    const spots = [[-17, -16, 0.5], [-5, -18, -0.7], [8, -15, 0.2], [-16, -4, -0.4], [-4, -6, 1.1], [9, -4, -0.9], [-18, 9, 1.3], [-6, 7, 0.1], [7, 8, 0.8], [-12, 14, -0.8], [1, 16, 0.6], [12, 14, -0.3], [14, -18, 1.4], [1, -11, -1.3], [-11, -10, 0.9], [-12, 2, 0.4], [3, 2, -0.5], [13, 3, 1.2]];
    spots.forEach((s, i) => almond(G, s[0], s[1], 8 + (i % 3) * 0.7, s[2], ((i * 5) % 3 - 1) * 0.16));
    const tw = (at, p) => { const k = (t - at + N) % N; if (k < 10) G.spark(p, [0, 1, 2, 3, 4, 3, 3, 2, 1, 0][k], hx("#ffd23a")); };
    tw(6, [-22, 14, 13]); tw(22, [2, -6, 14]); tw(38, [17, -20, 13]);
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return food_florentine_almond_iso;
},
function(){
const person_clock_chime_tuner_iso = (() => {
// 音叉で調律するオルゴール職人　12fps・48コマ
const SIZE = 80, OX = 37.8, OY = 33.6, K = 0.677, N = 48;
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
const wood = ramp("#a8622e", 0.55), woodD = ramp("#7a4020", 0.55), box = ramp("#c04a34", 0.55), brass = ramp("#f0c04a", 0.55), brassD = ramp("#b8842a"), vest = ramp("#2f7a62", 0.55), shirt = ramp("#f0eef6", 0.35), skin = ramp("#f6c09c", 0.4), hair = ramp("#e8e8f4", 0.38), steel = ramp("#c8d4ee", 0.45), trouser = ramp("#4a3a5a"), note = hx("#ffc81e");
const scene = {
  still(G) {
    G.box(3, 10, -17, 27, 11, 2.2, (x, y, z, nx, ny, nz) => (nz > 0.8 && ((y + 60) % 5.5) < 0.9 ? woodD : wood));
    for (const x of [-21, 27]) for (const y of [2, 18]) G.box(x, y, -27, 1.8, 1.8, 8, woodD);
    G.box(3, 10, -22, 24, 8, 2.4, woodD);
    G.box(12, 12, -11, 12, 8, 3.6, (x, y, z, nx, ny) => (z > 1.6 || z < -2 ? brass : box));
    G.box(12, 7, -6.4, 11, 2, 1.2, brassD);
    for (let i = 0; i < 9; i++) G.box(3 + i * 2.3, 13.5 - i * 0.25, -6.3, 0.75, 6 - i * 0.42, 0.7, brass);
    G.cyl([2, 18.5, -6], [23, 18.5, -6], 1.8, 1.8, (x, y, z) => ((Math.floor(z * 1.4) + Math.floor(Math.atan2(y, x) * 2)) % 3 === 0 ? brassD : brass));
  },
  move(G, t) {
    const a = t / N * TAU;
    const nod = Math.sin(a) * 0.7;
    G.group(() => {
      G.ell(-10, -5, -11, 11, 9, 16, shirt);
    });
    G.ell(-9.2, -4, -12, 12, 10, 15.5, (x, y, z) => (z > -3 && Math.abs(x - y) < (z + 3) * 0.45 ? null : vest));
    for (let i = 0; i < 3; i++) G.pix([-3, 5.6, -12 - i * 4], brass[3], 0, 0, 2);
    const h = [-7, -2, 15 + nod];
    G.ball(h, 11.5, skin);
    for (const p of [[-9, 3, 2], [-4, -9, 4], [3, -9, 3], [-10, -4, 1], [-4, -6, 9], [1, -8, 8], [-8, 0, 7]]) G.ball([h[0] + p[0], h[1] + p[1], h[2] + p[2]], 5, hair);
    for (const p of [[-10, 3, -3], [3, -10.5, -3]]) G.ball([h[0] + p[0], h[1] + p[1], h[2] + p[2]], 3.6, hair);
    const F = (u, v, out) => [h[0] + (out + u) * 0.707, h[1] + (out - u) * 0.707, h[2] + v];
    const rows = [".KKKK...KKKK.", "KWWWWK.KWWWWK", "KWKKWKKKWKKWK", "KWKKWK.KWKKWK", ".KKKK...KKKK."];
    const closed = [".KKKK...KKKK.", "K....K.K....K", "K.KK.KKK.KK.K", "K....K.K....K", ".KKKK...KKKK."];
    G.stamp(F(0, 1, 11.4), (t % 48) > 43 ? closed : rows, { K: OUT, W: hx("#dff2ff") }, 9);
    G.ball(F(0, -3, 11), 2.2, [skin[0], skin[1], skin[1], skin[2], skin[3]]);
    for (const s of [-1, 1]) G.ell(F(s * 3.2, -6, 10)[0], F(s * 3.2, -6, 10)[1], h[2] - 6, 3.4, 3.4, 2.2, hair);
    G.stamp(F(0, -9, 10), ["KKK"], { K: woodD[0] }, 9);
    for (const s of [-1, 1]) G.stamp(F(s * 7, -3.4, 8.6), ["PPP"], { P: hx("#f48c84") }, 9);
    G.chain([[-17, 3, -3], [-17, 11, -11], [-9, 17, -12]], 3.6, 3, shirt);
    G.ball([-7, 18, -12], 2.8, skin);
    const tap = Math.sin(a * 2) * 1.2;
    G.chain([[0, -10, -3], [13, -4, -6], [15, 2, 2 + tap]], 3.6, 2.8, shirt);
    G.ball([15.5, 3.5, 3 + tap], 3.2, skin);
    const v = t % 2 ? 0.8 : -0.1;
    const fx0 = 17, fy = 6, fz = 3 + tap;
    G.chain([[fx0, fy, fz - 7], [fx0, fy, fz + 4]], 1.2, 1.2, steel);
    G.ball([fx0, fy, fz - 7.5], 1.8, brass);
    for (const s of [-1, 1]) G.chain([[fx0, fy, fz + 4], [fx0 + s * 3, fy - s * 3, fz + 7], [fx0 + s * (3 + v), fy - s * (3 + v), fz + 18]], 1.15, 1.15, steel);
    const tone = hx("#fff0a0");
    if (t % 8 < 4) {
      G.path([[fx0 + 6, fy - 6, fz + 10], [fx0 + 8, fy - 8, fz + 13], [fx0 + 6, fy - 6, fz + 16]], brass[2], 90);
      G.path([[fx0 - 6, fy + 6, fz + 10], [fx0 - 8, fy + 8, fz + 13], [fx0 - 6, fy + 6, fz + 16]], brass[2], 90);
    }
    G.pix([fx0, fy, fz + 18], tone, -4, -2, 2);
    G.pix([15, 14, -5], tone, 0, 0, 2);
    const nA = ["...KKK.", "...KYYK", "...KYKY", "...KYK.", ".KKKYK.", "KYYYYK.", "KYYYK..", ".KKK..."];
    const nB = ["..KKKKKKK", "..KYYYYYK", "..KYKKKYK", "..KYK.KYK", "KKKYKKKYK", "KYYYKYYYK", "KYYKKYYKK", ".KK..KK.."];
    for (let i = 0; i < 3; i++) {
      const p = (t / N * 2 + i / 3) % 1;
      if (p > 0.86) continue;
      const q = [26 + i * 2 + Math.sin(p * 7 + i) * 3, 2 - i * 8, -2 + p * 34];
      G.stamp(q, i === 1 ? nB : nA, { K: OUT, Y: note }, 90);
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return person_clock_chime_tuner_iso;
},
function(){
const ui_game_replay_rewind_icon_iso = (() => {
// リプレイ巻き戻しボタン　12fps・48コマ
const SIZE = 80, OX = 38.3, OY = 41.7, K = 0.691, N = 48;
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
const navy = ramp("#27347c", 0.55), navy2 = ramp("#1a2258", 0.5), rim = ramp("#5668b8", 0.55), gold = ramp("#ffc62a", 0.55), white = ramp("#f4f8ff", 0.35), flash = flat("#ffffff");
let sweep = 0;
const tri = (x, y, z) => (Math.abs(x + z * 0.5 - sweep) < 2.4 ? flash : white);
const scene = {
  still(G) {
    G.pose(Rz(-0.38), [0, 0, 0], null, () => {
      G.cyl([0, -9, 0], [0, 1, 0], 35, 35, (x, y, z, nx, ny, nz) => (nz > 0.8 ? rim : navy));
      G.cyl([0, 1, 0], [0, 2.4, 0], 31, 30, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x, y);
        return nz > 0.8 ? (r > 17.5 ? navy : navy2) : rim;
      });
    });
  },
  move(G, t) {
    const a = t / N * TAU;
    const k = t % 24;
    sweep = -30 + k * 4;
    const push = k < 6 ? [0, 1, 2, 2, 1, 0][k] : 0;
    G.pose(Rz(-0.38), [0, 0, 0], null, () => {
      for (const x of [-12.5, 1.5]) G.prism(1, 3, 7, [[x - push, 0], [x + 13 - push, 11], [x + 13 - push, -11]], tri);
      const start = a, span = TAU * 0.74;
      const P = (g, r, y) => [Math.cos(g) * r, y, Math.sin(g) * r];
      G.group(() => {
        for (let i = 0; i < 26; i++) {
          const g0 = start - span + i / 26 * span, g1 = start - span + (i + 1) / 26 * span;
          const w = 1.6 + 1.9 * Math.min(1, i / 16);
          G.face([P(g0, 23.5 - w, 6), P(g1, 23.5 - w, 6), P(g1, 23.5 + w, 6), P(g0, 23.5 + w, 6)], i > 17 ? [gold[1], gold[2], gold[3], gold[4], gold[4]] : i < 7 ? [gold[0], gold[0], gold[1], gold[2], gold[3]] : gold);
          G.face([P(g0, 23.5 - w, 3), P(g1, 23.5 - w, 3), P(g1, 23.5 - w, 6), P(g0, 23.5 - w, 6)], [gold[0], gold[0], gold[0], gold[1], gold[1]]);
        }
      });
      const tip = P(start + 0.55, 23.5, 7);
      const b1 = P(start - 0.04, 15.5, 7), b2 = P(start - 0.04, 31.5, 7);
      G.face([b1, tip, b2], [gold[1], gold[2], gold[3], gold[4], gold[4]]);
      G.path([b1, tip, b2, b1], gold[0], 3);
      if (k >= 8 && k < 18) G.spark([-13, 8, 5], [1, 2, 3, 4, 5, 4, 3, 2, 1, 0][k - 8], hx("#8ad8ff"));
    });
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return ui_game_replay_rewind_icon_iso;
},
function(){
const mountain_cog_railway_iso = (() => {
// 急斜面を登る歯車式登山鉄道　12fps・48コマ
const SIZE = 80, OX = 38.6, OY = 40.8, K = 0.545, N = 48;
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
const red = ramp("#e03a34", 0.55), cream = ramp("#fff0c8", 0.35), roof = ramp("#a02430", 0.55), glass = ramp("#66c4f0", 0.45), frame = ramp("#6a3040"), steel = ramp("#a8b0c8", 0.55), iron = ramp("#48465e", 0.55), sleeper = ramp("#8a5a34", 0.55), rock = ramp("#8c7c84", 0.55), grass = ramp("#64b44c", 0.55), lamp = ramp("#ffe25a", 0.3), skin = ramp("#f6c09c"), pine = ramp("#2c8050", 0.6);
const SL = -0.62, L = 30;
const tilt = Ry(SL);
function win(x, z) {
  const u = ((x + 24) % 12 + 12) % 12;
  if (z > 0.5 && z < 10.5 && u > 1.8 && Math.abs(x) < 23) {
    if (u < 2.8 || z > 9.5 || z < 1.5) return frame;
    return (u + z * 0.6) % 11 < 2.6 ? [glass[2], glass[3], glass[4], glass[4], glass[4]] : glass;
  }
  return null;
}
function side(x, y, z) {
  const w = win(x, z);
  if (w) return w;
  if (z > -1.2) return cream;
  if (z > -3 && z < -1.8) return lamp;
  return red;
}
const scene = {
  still(G) {
    const k = Math.tan(-SL);
    const lo = -(L + 4) * k - 17, hi = (L + 4) * k - 13;
    G.pose(Rz(-0.45), [0, 0, 0], null, () => {
      G.prism(1, -11.5, 11.5, [[-L - 4, lo], [L + 4, hi - 24], [L + 4, hi], [-L - 4, lo + 8]], (x, y, z, nx, ny, nz) => {
        if (nz > 0.2) return grass;
        return ((Math.floor(z * 0.3 + Math.sin(x * 0.4) * 1.5 + 90)) & 1) ? [rock[0], rock[0], rock[1], rock[2], rock[3]] : rock;
      });
      for (const p of [[L - 4, -11]]) {
        const z = p[0] * k - 13 - (p[1] > 0 ? 9 : 0);
        for (let i = 0; i < 3; i++) G.cyl([p[0], p[1], z + i * 5], [p[0], p[1], z + 8 + i * 5], 5.4 - i, 0.4, pine);
      }
    });
  },
  move(G, t) {
    const a = t / N * TAU;
    const k = Math.tan(-SL);
    const shift = (t * 0.75) % 9;
    const turned = mm(Rz(-0.45), tilt);
    G.pose(turned, [0, 0, 0], [0, 0, 3], () => {
      const len = (L + 6) / Math.cos(SL);
      for (let x = -len + 3 - shift; x < len; x += 9) if (x > -len + 1) G.box(x, 0, -11.4, 2, 11, 1, sleeper);
      for (const y of [-9.5, 9.5]) G.box(0, y, -9.6, len, 1.1, 1.1, steel);
      G.box(0, 0, -10, len, 1.2, 0.8, iron);
      for (let x = -len + 2 - (t * 0.75) % 4.5; x < len - 1; x += 4.5) if (x > -len + 1) G.box(x, 0, -8.4, 1.1, 1.4, 1, steel);
    });
    const jolt = (t % 6) < 3 ? 0 : 0.6;
    G.pose(turned, [0, 0, 0], [0, 0, 3 + jolt], () => {
      for (const x of [-15, 15]) {
        for (const y of [-10.8, 10.8]) {
          G.cyl([x, y - 1.6, -4.6], [x, y + 1.6, -4.6], 5.4, 5.4, (lx, ly, lz) => (Math.hypot(lx, ly) > 3.6 ? iron : steel));
          const g = t * TAU / 24 + x;
          G.line([x - Math.cos(g) * 3.6, y + 2, -4.6 - Math.sin(g) * 3.6], [x + Math.cos(g) * 3.6, y + 2, -4.6 + Math.sin(g) * 3.6], iron[0], 3);
        }
      }
      for (let i = 0; i < 8; i++) {
        const g = i / 8 * TAU + t * TAU / 24;
        G.box(Math.cos(g) * 5.4, 11.4, -4.6 + Math.sin(g) * 5.4, 1.3, 1.6, 1.3, lamp, Ry(-g));
      }
      G.cyl([0, 9.8, -4.6], [0, 13.2, -4.6], 4.8, 4.8, brassy);
      G.box(0, 0, 2.4, 25, 9, 1.8, iron);
      G.box(0, 0, 13, 25, 9.6, 9.5, (x, y, z, nx, ny) => {
        if (ny > 0.8) return side(x, y, z - 1.5);
        if (nx > 0.8) {
          if (z > 0 && z < 9 && Math.abs(y) < 8 && Math.abs(y) > 1) return (y + z * 0.7) % 9 < 2 ? [glass[2], glass[3], glass[4], glass[4], glass[4]] : glass;
          return z > -1 ? cream : red;
        }
        return red;
      });
      G.box(0, 0, 23.4, 26.4, 10.6, 1.4, roof);
      G.box(0, 0, 25.6, 22, 7, 1.2, cream);
      G.box(-10, 0, 27.2, 5, 4, 1.2, roof);
      G.box(8, 0, 27.2, 7, 4, 1.2, roof);
      for (const x of [-16, -4, 8]) {
        G.stamp([x, 10.4, 13.5], [".HHH.", "HSSSH", "SKSKS", ".SSS.", "BBBBB"], { H: frame[0], S: skin[2], K: OUT, B: x === -4 ? lamp[1] : red[1] }, 6);
      }
      G.cyl([25, -5, 0], [27.4, -5, 0], 2.2, 2.2, lamp);
      G.cyl([25, 5, 0], [27.4, 5, 0], 2.2, 2.2, lamp);
      G.box(26.4, 0, -4, 1.4, 9, 1.4, steel);
      if ((t % 16) < 8) G.spark([29, 5, 1], 1 + ((t % 16) > 1 && (t % 16) < 6 ? 1 : 0), hx("#ffe25a"));
    });
    for (let i = 0; i < 3; i++) {
      const p = ((t / N) * 3 + i / 3) % 1;
      const x = -30 - p * 12;
      G.pose(Rz(-0.45), [0, 0, 0], null, () => G.spark([x, 8, x * k - 2 + p * 8], p < 0.5 ? 1 : 0, hx("#c8c2dc")));
    }
  }
};
const brassy = (x, y, z) => (Math.hypot(x, y) > 2 ? lamp : iron);

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return mountain_cog_railway_iso;
},
function(){
const arctic_aurora_glass_igloo_iso = (() => {
  const N = 80, S = 0.839, OX = 39, OY = 53;
  function scene() {
  const wood = ramp("#4e2c2a", "#7a4632", "#a8683e", "#cf925a");
  const snow = ramp("#8fa6cf", "#b9cde8", "#e8f2fc", "#ffffff");
  const sky = ramp("#141c46", "#1f2d63", "#2c4383", "#4666a8");
  const frame = ramp("#56749c", "#7d9cc0", "#b4cee4", "#e2f2fb");
  const aurora = ramp("#157a70", "#22a582", "#52d9a0", "#b4ffd2");
  const warm = ramp("#b45a2c", "#e88a32", "#ffbc48", "#ffe28a");
  const R = 20, H = 29, Z = 8;
  return {
    still() {
      tube([0, 0, 0], [0, 0, Z], 22, 22, (u, v) => (v * 24) % 1 < 0.14 ? wood[0] : u > 0.72 ? wood[3] : wood, snow, 32);
      G();
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * TAU;
        ball([Math.cos(a) * 21, Math.sin(a) * 21, Z], [3.6, 3.6, 2.4], snow);
        ball([Math.cos(a + 0.17) * 23, Math.sin(a + 0.17) * 23, 0.5], [4.4, 4.4, 2], snow);
      }
    },
    move(t) {
      G();
      const phase = t / 48 * TAU;
      ball([0, 0, Z], [R, R, H], (u, v, lv, x, y, z) => {
        if (z < Z) return 0;
        const th = u * 18, ph = Math.asin(Math.min(1, (z - Z) / H)) / (Math.PI / 2) * 4.2;
        const row = Math.floor(ph), c = th + (row % 2) * 0.5;
        if (ph % 1 < 0.13 || (ph < 3.7 && c % 1 < 0.11)) return frame;
        const wave = 2.05 + 0.55 * Math.sin(u * TAU * 3 + phase) + 0.2 * Math.sin(u * TAU * 7 - phase * 2);
        const d = ph - wave;
        if (d > 0 && d < 0.34) return aurora[3];
        if (d >= 0.34 && d < 0.85) return aurora[2];
        if (d >= 0.85 && d < 1.25) return aurora[0];
        if (ph < 0.75) return warm[2];
        if (ph < 1.25) return warm[0];
        const star = (Math.floor(c) * 7 + row * 5) % 11;
        if (star === 3 && Math.abs(c % 1 - 0.55) < 0.2 && Math.abs(ph % 1 - 0.55) < 0.22) return (t + row * 9) % 24 < 16 ? WHITE : sky[3];
        return sky;
      });
      G();
      // 左手前に張り出す入口
      box(-6, 17, Z, 12, 7, 12, wood);
      box(-8, 17, Z + 12, 16, 9, 3, snow);
      box(-4, 24, Z, 8, 1, 10, (u, v) => (u > 0.42 && u < 0.58) || v > 0.9 ? wood[0] : warm[2 + (t % 24 < 12 ? 0 : 1)]);
      G();
      rod([0, 0, Z + H - 1], [0, 0, Z + H + 5], 1, warm);
      ball([0, 0, Z + H + 6], 2.2, warm);
    },
    over(t) {
      spark([0, 0, Z + H + 6], 3 * pulse(t, 4, 9, 13, 20), hex("#fff3b0"));
      for (let i = 0; i < 5; i++) {
        const k = (t / 48 + i / 5) % 1;
        const p = [-18 + i * 9 + 3 * Math.sin(k * TAU), 6 - i * 6, 46 - k * 30];
        if (i !== 2) { pix(p, WHITE); pix(p, hex("#b9cde8"), 1, 0); }
      }
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return arctic_aurora_glass_igloo_iso;
},
function(){
const alchemist_bellows_pistol_iso = (() => {
  const N = 80, S = 0.85, OX = 35, OY = 44;
  function scene() {
  const brass = ramp("#8a4a1e", "#c07a22", "#eeb234", "#ffe277");
  const wood = ramp("#47222a", "#6e362c", "#9c5636", "#c9804a");
  const leather = ramp("#541c22", "#86302a", "#b4472f", "#dd6c42");
  const green = ramp("#146b45", "#22a353", "#5cdc5c", "#c6ff8f");
  const glass = ramp("#5c93ad", "#8fc4d6", "#cdeef4", "#ffffff");
  return {
    still() {
      // 木製グリップ（後ろに傾く）
      obox([-9, 0, -12], [4.6, 0, 0.8], [0, 3.6, 0], [3, 0, 9.5], (u, v) => (v * 5) % 1 < 0.18 ? wood[0] : wood);
      G();
      ball([-12.6, 0, -21], [5.6, 4.4, 2.6], brass);
      dot([-9, 3.8, -11], brass[3], 3); dot([-7.8, 3.8, -6.5], brass[2], 3);
      G();
      path([[0, 0, -4], [1, 0, -10], [-3, 0, -13], [-7, 0, -11]], 1, brass);
      rod([-2, 0, -4], [-3.5, 0, -9], 0.9, brass);
      G();
      box(-13, -4.5, -5, 22, 9, 5, brass);
      G();
      tube([-10, 0, 4], [20, 0, 4], 5, 5, (u, v) => (u * 4) % 1 < 0.1 ? brass[0] : brass, brass);
      G();
      tube([19, 0, 4], [25, 0, 4], 5.2, 7.4, brass, (u, v) => u * u + v * v < 0.42 ? K : brass[3]);
      G();
      tube([13, 0, 4], [15.5, 0, 4], 6.2, 6.2, leather, leather);
    },
    move(t) {
      const squeeze = ease(pulse(t, 8, 15, 22, 34));
      const x1 = -10, x0 = -24 + squeeze * 6;
      for (let i = 0; i < 6; i++) {
        G();
        const a = x0 + (x1 - x0) * i / 6, b = x0 + (x1 - x0) * (i + 0.62) / 6, c = x0 + (x1 - x0) * (i + 1) / 6;
        const r = 7.4 + squeeze * 0.8;
        tube([a, 0, 4], [b, 0, 4], 4.6, r, leather);
        tube([b, 0, 4], [c, 0, 4], r, 4.6, leather);
      }
      G();
      tube([x0 - 2.5, 0, 4], [x0, 0, 4], 6, 6, brass, brass);
      tube([x0 - 2.5, 0, 4], [x0 - 2.6, 0, 4], 6, 6, brass, brass);
      G();
      tube([3, 0, 8], [3, 0, 11], 3.4, 3.4, brass, brass);
      G();
      const top = 18.6 + Math.sin(t / 12 * TAU) * 0.6;
      ball([3, 0, 16], 6.4, (u, v, lv, x, y, z) => z < top ? (z > top - 1.3 ? green[3] : green) : glass);
      dot([2, 3, 19.5], WHITE, 6); dot([1.5, 3.5, 18], WHITE, 6);
      for (let i = 0; i < 3; i++) {
        const k = (t / 24 + i / 3) % 1;
        dot([2 + i * 1.6, 3.5, 11.5 + k * 4.5], green[3], 7);
      }
      G();
      tube([3, 0, 21.5], [3, 0, 24], 2.6, 2.6, glass);
      tube([3, 0, 24], [3, 0, 27.5], 2.8, 2.4, wood, wood);
    },
    over(t) {
      const k = (t - 14) / 28;
      if (k < 0 || k > 1) return;
      const puffs = [[0, 0, 0, 1], [3, -3, 3, 0.8], [6, 2, -1, 0.72], [9, -1, 6, 0.55], [11, 3, 3, 0.45]];
      for (let i = 0; i < puffs.length; i++) {
        const [d, dy, dz, s] = puffs[i];
        const r = Math.round((1 + Math.sin(Math.min(1, k * 1.25) * Math.PI) * 3.4) * s * (k > 0.8 ? 0.6 : 1));
        const p = [27 + k * (7 + d), dy * k, 4 + (dz + 2) * k];
        for (let y = -r - 1; y <= r + 1; y++) {
          for (let x = -r - 1; x <= r + 1; x++) {
            const q = x * x + y * y;
            if (q <= r * r + r * 0.5) pix(p, x + y < -r * 0.4 ? green[3] : x + y > r * 0.6 ? green[1] : green[2], x, y);
            else if (q <= (r + 1) * (r + 1)) pix(p, green[0], x, y);
          }
        }
      }
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return alchemist_bellows_pistol_iso;
},
function(){
const brinicle_ice_finger_iso = (() => {
  const N = 80, S = 0.762, OX = 41, OY = 46;
  function scene() {
  const ice = ramp("#4a78b8", "#76a9dc", "#b3dcf4", "#f0fcff");
  const snow = ramp("#7f9ac8", "#a9c4e6", "#e6f3fc", "#ffffff");
  const deep = ramp("#2c4f94", "#4878bc", "#7ab4e4", "#c8ecfc");
  return {
    still() {
      box(-15, -15, 30, 30, 30, 6, (u, v, lv, x, y, z) => z > 35.5 ? snow : z < 32 + 1.4 * Math.sin((x - y) * 0.6) ? deep : ice);
      for (let i = 0; i < 9; i++) {
        const x = -14 + (i * 11) % 29, y = -13 + (i * 17) % 28;
        ball([x * 0.85, y * 0.85, 36], [3.6 + (i % 3), 3.6 + (i % 2) * 2, 2], snow);
      }
      line([-12, 15, 35], [-7, 15, 32.5], deep[3], 3); line([-7, 15, 32.5], [-8, 15, 30.5], deep[3], 3);
      line([15, -6, 35], [15, 1, 31.5], deep[2], 3);
      // 裏面から下がる小さなつらら
      const hang = [[-13, 11, 9], [-8, 13, 6], [-1, 14, 11], [7, 13, 7], [13, 11, 10], [14, 3, 7], [13, -7, 12]];
      for (const [x, y, len] of hang) {
        G();
        tube([x, y, 31], [x, y, 31 - len], 2.4, 0.2, ice);
        dot([x, y + 1.5, 29], WHITE, 3);
      }
      G();
      const spine = [[0, 0, 26, 9], [1, -0.5, 21, 8], [-1, 0.5, 16, 6], [1.2, -0.8, 9, 5.8], [0, 0, 2, 4.2], [-1.2, 1, -5, 3.6], [0, 0, -13, 1.8]];
      for (let i = 1; i < spine.length; i++) {
        const a = spine[i - 1], b = spine[i];
        rod([a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], (u, v, lv, x, y, z) => ((x * 0.9 - y * 0.9 + z * 0.55) % 5 + 5) % 5 < 1 ? deep : ice, b[3]);
      }
      for (let i = 0; i < 14; i++) {
        const z = 27 - i * 2.8, r = 9 - i * 0.48, a = i * 2.4;
        ball([Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, z], 2.5 - i * 0.07, i % 3 ? ice : snow);
      }
    },
    move(t) {
      G();
      const glow = t % 48;
      const z = 30 - glow;
      if (z > -10) { dot([-1.5, 4.5 - glow * 0.07, z], WHITE, 9); dot([-1.5, 4.5 - glow * 0.07, z - 1], WHITE, 9); }
    },
    over(t) {
      // 冷たい塩水の煙が先端から降りて広がる
      for (let i = 0; i < 26; i++) {
        const k = (t / 48 + i / 26) % 1;
        const side = i % 2 ? 1 : -1;
        const sway = Math.sin(k * TAU * 1.5 + i % 3) * (1 + k * 4) + side * k * 5;
        const p = [sway / 2, -sway / 2, -14 - k * 21];
        const c = k < 0.35 ? ice[3] : k < 0.7 ? ice[2] : ice[1];
        pix(p, c); pix(p, c, 0, 1);
        if (k > 0.15 && k < 0.8) { pix(p, c, 1, 0); pix(p, deep[1], 1, 1); }
      }
      spark([-14, 17, 38], 2 * pulse(t, 26, 30, 33, 38));
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brinicle_ice_finger_iso;
},
function(){
const forestry_cant_hook_iso = (() => {
  const N = 80, S = 0.788, OX = 37, OY = 40;
  function scene() {
  const wood = ramp("#a8733f", "#cf9c5c", "#efc988", "#ffeac0");
  const iron = ramp("#2e3348", "#4b546e", "#78849e", "#c3ccdc");
  const red = ramp("#7a1426", "#b22430", "#e44638", "#ff8a66");
  const grip = ramp("#1d3a38", "#2c5a50", "#428070", "#68aa92");
  const at = k => [0, 27 - 50 * k, -23 + 45 * k];
  return {
    still() {
      tube(at(0), at(0.9), 3, 3.3, (u, v) => Math.abs(v - 0.32) < 0.05 ? wood[0] : wood, wood);
      G();
      tube(at(0.01), at(0.27), 3.9, 3.9, (u, v) => (u * 6 + v * 2) % 1 < 0.28 ? grip[0] : grip, grip);
      tube(at(-0.03), at(0.02), 4.3, 4.3, iron, iron);
      tube(at(0.27), at(0.31), 4.4, 4.4, iron, iron);
      G();
      tube(at(0.8), at(0.96), 4.3, 4.3, iron, iron);
      G();
      tube(at(0.96), at(1.1), 3.2, 0.4, iron);
    },
    move(t) {
      G();
      const open = ease(pulse(t, 6, 18, 24, 29)) * 0.5 - pulse(t, 29, 31, 32, 36) * 0.08;
      const h = add(at(0.83), [0, 1, 1], 3);
      // ヒンジを軸に、柄を含む縦の面内で回す
      const pt = (a, b) => {
        const c = Math.cos(open), s = Math.sin(open);
        const fwd = a * c - b * s, up = a * s + b * c;
        return [h[0] + 1.5, h[1] - fwd, h[2] + up];
      };
      const curve = [pt(0, 0), pt(7, 3), pt(14, 1), pt(18, -6), pt(19, -15), pt(16, -23), pt(11, -27), pt(6, -28)];
      for (let i = 1; i < curve.length; i++) {
        const r = 2.9 - i * 0.22;
        rod(curve[i - 1], curve[i], r + 0.22, red, r);
      }
      rod(pt(6, -28), pt(2, -24.5), 1.4, iron, 0.5);
      G();
      ball(add(h, [3, 0, 0]), 3, iron);
      dot(add(h, [6, 0, 0]), iron[3], 4);
    },
    over(t) {
      const h = at(0.83);
      spark(add(h, [8, 0, 3]), 3 * pulse(t, 29, 31, 33, 38), hex("#ffe98c"));
      spark(at(1.08), 2 * pulse(t, 40, 43, 44, 47));
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return forestry_cant_hook_iso;
},
function(){
const mon_music_box_cat_doll_iso = (() => {
  const N = 80, S = 1.03, OX = 37, OY = 55;
  function scene() {
  const china = ramp("#a9a6c8", "#d3d0e4", "#f6f4fa", "#ffffff");
  const pink = ramp("#c4647e", "#e88a9c", "#ffb3bd", "#ffdade");
  const red = ramp("#8c1830", "#c22a3c", "#ee4a4c", "#ff9a80");
  const gold = ramp("#94561c", "#cc8a24", "#f8c23c", "#fff08e");
  const eye = ramp("#2a3f86", "#3c62b4", "#4c80d8", "#8cc4ff");
  // 正面は画面手前 (1,1,0)、side は画面右
  const F = 0.7071;
  const P = (f, s, z) => [(f + s) * F, (f - s) * F, z];
  return {
    still() {
      tube([0, 0, -5], [0, 0, 0], 17, 17, (u, v) => (v * 20) % 1 < 0.3 && u > 0.25 && u < 0.75 ? gold[3] : red, red, 30);
      G();
      tube([0, 0, 0], [0, 0, 2], 15, 14, gold, gold, 30);
    },
    move(t) {
      const a = t / 24 * TAU;
      const bob = Math.abs(Math.sin(a)) * 1.6, tilt = Math.sin(a) * 2;
      // しっぽ
      G();
      path([P(-7, -5, 5), P(-8, -13, 5), P(-6, -16, 11 + Math.sin(a) * 2), P(-4, -14, 16 + Math.sin(a) * 2)], 2.3, china);
      G();
      ball(P(-1, 0, 11 + bob * 0.5), [9, 9, 11], china);
      G();
      ball(P(3, -6.5, 4), 4, china); ball(P(3, 6.5, 4), 4, china);
      // 交互に上がる前足
      for (const s of [-1, 1]) {
        G();
        const lift = Math.max(0, Math.sin(a) * s);
        const paw = P(8 + lift * 2, s * (5 + lift * 5), 6 + lift * 12);
        rod(P(5, s * 4.5, 14 + bob * 0.5), paw, 2.6, china, 2.9);
        dot(add(paw, [2.2, 2.2, 0]), pink[2], 5); dot(add(paw, [2.2, 2.2, 0]), pink[2], 5, 1, 0);
      }
      const hz = 29 + bob, H = P(1, tilt, hz);
      G();
      for (const s of [-1, 1]) {
        const base = add(H, P(-1, s * 7, 6));
        tube(base, add(base, P(-0.5, s * 3.5, 10)), 4.6, 0.2, china);
        rod(add(base, P(3.4, s * 0.5, 2)), add(base, P(2, s * 2.4, 7)), 1.2, pink, 0.4);
      }
      G();
      ball(H, [11.5, 11.5, 10.5], china);
      const face = (s, z) => add(H, P(Math.sqrt(Math.max(0, 1 - (s * s + z * z) / 121)) * 11.4, s, z));
      const blink = t > 37 && t < 41;
      for (const s of [-4.6, 4.6]) {
        const e = face(s, 0.5);
        if (blink) { dot(e, K, 3, -1, 0); dot(e, K, 3, 0, 1); dot(e, K, 3, 1, 0); }
        else {
          for (let x = -1; x <= 1; x++) for (let y = -2; y <= 2; y++) if (Math.abs(x) + Math.abs(y) < 3) dot(e, y < 0 ? eye[0] : eye[2], 3, x, y);
          dot(e, WHITE, 4, -1, -1);
        }
        const c = face(s * 1.55, -3);
        dot(c, pink[2], 3); dot(c, pink[2], 3, 1, 0); dot(c, pink[2], 3, -1, 0);
      }
      const m = face(0, -2.6);
      dot(m, pink[0], 3); dot(m, pink[0], 3, 1, 0);
      dot(m, K, 3, -1, 2); dot(m, K, 3, 0, 1); dot(m, K, 3, 1, 1); dot(m, K, 3, 2, 2);
      // 赤いリボン
      G();
      const n = P(9, tilt * 0.5, 19 + bob * 0.6);
      tube(n, add(n, P(0, -7, 1)), 1, 3.6, red, red);
      tube(n, add(n, P(0, 7, 1)), 1, 3.6, red, red);
      ball(add(n, P(1, 0, 0)), 2.4, gold);
      // 背中の金ねじ：軸まわりに回る2枚の輪
      G();
      const root = P(-6, 7, 17), hub = P(-9, 17, 19);
      rod(root, hub, 1.7, gold);
      const spin = t / 16 * TAU;
      const axis = [hub[0] - root[0], hub[1] - root[1], hub[2] - root[2]];
      const len = Math.hypot(axis[0], axis[1], axis[2]);
      const w = [axis[0] / len, axis[1] / len, axis[2] / len];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]); u = [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const d = add([0, 0, 0], u, Math.cos(spin)); const dir = add(d, v, Math.sin(spin));
      for (const s of [-1, 1]) {
        const c = add(hub, dir, s * 6);
        const ring = [];
        for (let i = 0; i <= 10; i++) {
          const q = i / 10 * TAU;
          ring.push(add(add(c, dir, Math.cos(q) * 4.4), w, Math.sin(q) * 3.4));
        }
        path(ring, 1.4, gold);
      }
      ball(hub, 2.6, gold);
    },
    over(t) {
      const note = (p, c) => { for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, -1], [2, -2], [2, -3], [2, -4], [3, -4], [4, -3]]) pix(p, c, x, y); };
      const k = (t % 24) / 24;
      note(P(0, -18 - k * 3, 30 + k * 12), pink[1]);
      note(P(0, 19 + k * 2, 36 - ((k + 0.5) % 1) * -8), eye[2]);
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_music_box_cat_doll_iso;
}
]);
