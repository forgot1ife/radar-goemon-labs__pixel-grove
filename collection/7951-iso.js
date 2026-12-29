window.pixelBatch("7951-iso",[
function(){
const fx_sunbeam_pillar_drop_iso = (() => {
// 天から降り注ぐ黄金の光柱　12fps・48コマ
const SIZE = 80, OX = 40, OY = 58.6, K = 0.826, N = 48;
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
const core = flat("#fffbe0"), pale = flat("#fff0a0"), gold = flat("#ffd04a"), amber = flat("#eda02c"), deep = flat("#b8661c"), ringA = ramp("#f0b030", 0.4), ringB = ramp("#ffe58a", 0.3);
const scene = {
  move(G, t) {
    const a = t / N * TAU;
    G.soft(() => {
      G.face([[-25, -25, 0], [25, -25, 0], [25, 25, 0], [-25, 25, 0]], (x, y, z) => {
        const r = Math.hypot(x - 25, y - 25);
        if (r > 25) return null;
        const w = ((r - t * (7 / 12)) % 7 + 7) % 7;
        if (r < 13) return pale;
        if (w < 2.4) return r > 20 ? deep : amber;
        if (w < 3.6) return gold;
        return null;
      });
    });
    G.cyl([0, 0, 0], [0, 0, 56], 15, 7.5, (x, y, z, nx, ny, nz) => {
      if (nz > 0.8) return core;
      const face = (ny - nx) * 0.707;
      const ang = Math.atan2(y, x);
      const ray = Math.sin(ang * 9 + Math.sin(a) * 1.2) + 0.6 * Math.sin(ang * 4 - a * 2);
      const fall = ((z + t * 2) % 16 + 16) % 16;
      if (face < 0.42) return ((Math.floor(z + t) & 3) === 0) ? amber : deep;
      if (face < 0.62) return ray > 0.5 ? gold : amber;
      if (face > 0.93 && ray > -0.2) return fall < 5 ? core : pale;
      if (ray > 0.85) return core;
      if (ray > 0.1) return pale;
      return ray < -0.9 ? amber : gold;
    });
    for (let i = 0; i < 16; i++) {
      const p = ((t / N) * (i % 3 === 0 ? 2 : 1) + i * 0.618) % 1;
      const an = i * 2.4 + Math.sin(a + i) * 0.35;
      const r = 14 + (i * 7) % 11;
      const q = [Math.cos(an) * r, Math.sin(an) * r, 3 + p * 48];
      const front = q[0] + q[1] > 0;
      if (p > 0.92 || (!front && Math.abs(q[0] - q[1]) < 17)) continue;
      if (i % 4 === 0) G.spark(q, 1, gold[0]);
      else { G.pix(q, deep[0], 0, 1, 2); G.pix(q, i % 2 ? gold[0] : amber[0], 0, 0, 2); }
    }
    const tw = (at, q) => { const k = (t - at + N) % N; if (k < 10) G.spark(q, [0, 1, 2, 3, 4, 4, 3, 2, 1, 0][k], gold[0]); };
    tw(2, [6, 14, 36]); tw(18, [-2, 20, 12]); tw(33, [16, -2, 24]);
    G.spark([0, 0, 58], 3 + Math.round(1.4 * Math.sin(a * 2)), gold[0]);
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return fx_sunbeam_pillar_drop_iso;
},
function(){
const ui_web_cloud_bandwidth_meter_iso = (() => {
// 通信帯域モニターUI　12fps・48コマ
const SIZE = 80, OX = 39.6, OY = 56.5, K = 0.827, N = 48;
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
const cloud = ramp("#e6eefc", 0.32), green = ramp("#35c46a"), blue = ramp("#3b8cf0"), panel = ramp("#34406a"), lime = ramp("#6ff09a"), sky = ramp("#69c4ff");
const scene = {
  move(G, t) {
    G.pose(Rz(-0.55), [0, 0, 0], null, () => paint(G, t));
  }
};
function paint(G, t) {
    const a = t / N * TAU;
    const bob = Math.sin(a) * 1.2;
    G.group(() => {
      G.ell(0, 0, 38 + bob, 15, 9, 14, cloud);
      G.ell(-14, 0, 33 + bob, 11, 8, 10, cloud);
      G.ell(14, 0, 34 + bob, 11, 8, 11, cloud);
      G.ell(-22, 0, 28 + bob, 7, 6, 6.5, cloud);
      G.ell(23, 0, 28 + bob, 7, 6, 6.5, cloud);
      G.box(0, 0, 27 + bob, 23, 6, 6, cloud);
    });
    G.line_ = 0;
    G.box(0, 9.5, 32 + bob, 11, 1.2, 7.5, panel);
    for (let i = 0; i < 5; i++) {
      const h = 2 + 3.6 * (0.5 + 0.5 * Math.sin(a * 2 - i * 1.3));
      G.box(-8 + i * 4, 11.5, 26.5 + bob + h, 1.4, 1, h, i < 3 ? lime : sky);
    }
    const hop = Math.sin(a * 3);
    const up = Math.max(0, hop) * 5, down = Math.max(0, -hop) * 5;
    const arrow = (cx, cz, dir, mat) => {
      G.group(() => {
        G.box(cx, 2, cz - dir * 4, 4, 3.5, 6, mat);
        G.prism(1, -1.5, 5.5, [[cx - 9.5, cz + dir * 1], [cx + 9.5, cz + dir * 1], [cx, cz + dir * 12]], mat);
      });
    };
    arrow(-13, 4 + up, 1, green);
    arrow(13, 8 - down, -1, blue);
    for (let i = 0; i < 3; i++) {
      const p = ((t / N) * 3 + i / 3) % 1;
      G.box(-2.5, 2, -4 + p * 22, 1.5, 1.5, 1.5, lime);
      G.box(3.5, 2, 18 - p * 22, 1.5, 1.5, 1.5, sky);
    }
    if (hop > 0.9) G.pix([-13, 7, 8 + up], WHITE, -2, -3, 2);
    if (hop < -0.9) G.pix([13, 7, 6 - down], WHITE, -2, -3, 2);
}

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return ui_web_cloud_bandwidth_meter_iso;
},
function(){
const toy_snow_duck_maker_iso = (() => {
// 雪アヒルを作るトング　12fps・48コマ
const SIZE = 80, OX = 38.2, OY = 44.1, K = 0.918, N = 48;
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
const yel = ramp("#ffc81e", 0.5), inner = ramp("#c8860e"), org = ramp("#f57a18"), snow = ramp("#eef4ff", 0.3), eye = flat("#251728"), pin = ramp("#e8532c");
function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
const scene = {
  move(G, t) {
    G.pose(Rz(-0.45), [0, 0, 0], null, () => paint(G, t));
  }
};
function paint(G, t) {
    const u = (t + 16) % N;
    const open = ease((u - 8) / 8) * (1 - ease((u - 38) / 7));
    const s = open * 16;
    for (const side of [-1, 1]) {
      const rx = -side * (8 + open * 5);
      const ring = [];
      for (let i = 0; i <= 14; i++) { const g = i / 14 * TAU; ring.push([rx + Math.cos(g) * 6.5, -side * 1.5, -19 + Math.sin(g) * 6.5]); }
      G.chain(ring, 2.3, 2.3, yel);
      G.chain([[rx * 0.6, -side * 1.5, -13], [0, -side * 1.5, -2], [side * (4 + s), -side * 1.5, 12]], 2.3, 2.3, yel);
    }
    G.cyl([0, -4, -2], [0, 5, -2], 3, 3, pin);
    const cz = 18;
    for (const side of [-1, 1]) {
      const x = side * (s + 3);
      G.group(() => {
        G.ell(x, -1, cz, 4.2, 10, 8, yel);
        G.ell(x, 4, cz + 10, 4, 6, 6, yel);
        G.ell(x, -10, cz + 3, 2.4, 3.5, 3, yel);
      });
      G.ell(x, 10.5, cz + 9.5, 2.2, 3, 1.8, org);
      if (side < 0 && open > 0.3) {
        G.ell(x + 3.4, -1, cz, 1.4, 7.5, 5.6, inner);
        G.ell(x + 3.4, 4, cz + 10, 1.4, 4.2, 4.2, inner);
      }
      if (side > 0) G.stamp([x + 3.5, 6, cz + 11], ["KW", "KK"], { K: eye[0], W: WHITE }, 5);
    }
    if (open > 0.55) {
      G.pose(Rz(-1.25), [0, 0, cz], [0, 0, 1], () => {
        G.group(() => {
          G.ell(0, -1, cz - 2, 6.4, 9, 6.2, snow);
          G.ell(0, -10, cz + 2, 2.2, 3.4, 3.4, snow);
        });
        G.ell(0, 4.5, cz + 7.5, 5, 5, 5, snow);
        G.ell(0, 10.5, cz + 6.5, 2.4, 3.4, 1.5, snow);
        G.stamp([-4, 6.5, cz + 9.5], ["KK", "KK"], { K: eye[0] }, 8);
      });
    }
    const blue = hx("#8fc4ff");
    for (let i = 0; i < 6; i++) {
      const p = (t / N + i / 6) % 1;
      const q = [(i % 2 ? 1 : -1) * (20 + (i * 5) % 9), 0, 34 - p * 40];
      G.spark(q, i % 3 === 0 ? 2 : 1, blue);
    }
    if (u >= 17 && u < 33) G.spark([5, 6, cz + 17], [1, 2, 3, 4, 3, 2, 1, 0][Math.floor((u - 17) / 2)], hx("#ffe66d"));
}

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return toy_snow_duck_maker_iso;
},
function(){
const floorball_holed_ball_iso = (() => {
// フロアボールとスティック　12fps・48コマ
const SIZE = 80, OX = 35.2, OY = 56.1, K = 0.684, N = 48;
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
const white = ramp("#f4f5fb", 0.38), hole = ramp("#6d6c8e"), blue = ramp("#2874e0"), shaft = ramp("#2c2f4c"), grip = ramp("#e8e4f0", 0.3), tape = ramp("#ffd43b"), shadow = flat("#4a3d63");
const dirs = [];
for (let i = 0; i < 26; i++) {
  const z = 1 - (i + 0.5) / 13, r = Math.sqrt(1 - z * z), g = i * 2.39996;
  dirs.push([Math.cos(g) * r, Math.sin(g) * r, z]);
}
const scene = {
  move(G, t) {
    G.pose(Rz(-0.55), [0, 0, 0], null, () => paint(G, t));
  }
};
function paint(G, t) {
    const a = t / N * TAU;
    const swing = Math.sin(a);
    const roll = Math.max(0, Math.sin(a - 0.5)) * 12;
    const bx = 17 + roll, by = 6, R = 13;
    const M = Ry(roll / R * 1.6), Mi = [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];
    const list = dirs.map(d => mv(M, d));
    G.soft(() => G.cyl([bx, by, -0.6], [bx, by, 0], 9, 9, shadow));
    G.ell(bx, by, R, R, R, R, (x, y, z) => {
      for (const d of list) if ((x * d[0] + y * d[1] + z * d[2]) / R > 0.958) return hole;
      return white;
    });
    G.pix([bx - 3, by + 4, R + 10], WHITE, 0, 0, 2);
    G.pose(Ry(-swing * 0.17), [-24, 6, 56], [swing * 1.5, 0, 0], () => {
      G.group(() => {
        G.chain([[-10, 6, 6], [-24, 6, 56]], 1.9, 1.9, shaft);
      });
      G.chain([[-20.5, 6, 43], [-24.5, 6, 58]], 2.9, 2.9, (k, j) => j % 3 === 0 ? blue : shaft);
      G.ball([-24.8, 6, 59], 3.2, tape);
      G.group(() => {
        G.chain([[-10.5, 6, 8], [-7, 6, 3], [-3, 6, 2.6], [1, 7.5, 3.2], [3.5, 10, 5]], 2.6, 3.1, blue);
        G.chain([[-8, 6, 7], [-3, 6, 7], [2, 8.5, 8]], 1.3, 1.6, blue);
        for (let i = 0; i < 3; i++) G.chain([[-6 + i * 3.6, 6 + i * 0.7, 3], [-5 + i * 3.6, 6 + i * 0.7, 7.4]], 0.8, 0.8, blue);
      });
      G.ball([-10.5, 6, 9], 2.7, grip);
    });
    if (swing > 0.1 && roll > 1 && Math.cos(a - 0.5) > 0) {
      for (let i = 0; i < 3; i++) G.path([[bx - 17 - i, by, 6 + i * 6], [bx - 25 - i * 2, by, 6 + i * 6]], hx("#8c84b8"), 40);
    }
}

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return floorball_holed_ball_iso;
},
function(){
const silk_kimono_haori_cord_iso = (() => {
// 翡翠玉の羽織紐　12fps・48コマ
const SIZE = 80, OX = 40, OY = 36.8, K = 0.798, N = 48;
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
const red = ramp("#e8452c"), gold = ramp("#f2bb3a"), jade = ramp("#3cc48c", 0.55), deep = ramp("#b8222a"), silk = ramp("#ff6a4a");
const braid = (k, j) => (j % 5 < 2 ? gold : red);
const scene = {
  move(G, t) {
    G.pose(Rz(-0.55), [0, 0, 0], null, () => paint(G, t));
  }
};
function paint(G, t) {
    const a = t / N * TAU;
    const s = Math.sin(a);
    for (const side of [-1, 1]) {
      const ring = [];
      for (let i = 0; i <= 14; i++) { const g = i / 14 * TAU; ring.push([side * 24 + Math.cos(g) * 4.8, 0, 26 + Math.sin(g) * 4.8]); }
      G.chain(ring, 1.7, 1.7, gold);
      G.chain([[side * 24, 0, 21], [side * 21, 1, 12], [side * 18, 1.5, 6], [side * 12, 3, 3]], 2.6, 2.6, braid);
      const sway = Math.sin(a + side * 0.9) * 0.2;
      const top = [side * 13, 6, 2];
      G.chain([[side * 8, 3, 2], top], 2.2, 2.2, braid);
      G.pose(Ry(sway), top, null, () => {
        G.ball([side * 13, 6, 0], 3.6, gold);
        G.cyl([side * 13, 6, -5], [side * 13, 6, -3], 3.4, 3.4, deep);
        G.group(() => {
          G.ell(side * 13, 6, -7, 4.6, 4.6, 4, silk);
          G.cyl([side * 13, 6, -27], [side * 13, 6, -7], 7.4, 4.4, (x, y, z) => {
            const g = Math.atan2(y, x) * 7;
            return Math.sin(g) > 0.45 ? silk : Math.sin(g) < -0.7 ? deep : red;
          });
        });
        for (let i = 0; i < 7; i++) {
          const g = i / 7 * TAU + 0.3;
          G.chain([[side * 13 + Math.cos(g) * 6, 6 + Math.sin(g) * 6, -26], [side * 13 + Math.cos(g) * 6.6 + Math.sin(a * 2 + i) * 0.5, 6 + Math.sin(g) * 6.6, -31 - (i % 2) * 1.6]], 1, 0.8, i % 2 ? silk : red);
        }
        G.cyl([side * 13, 6, -10.6], [side * 13, 6, -8.6], 6, 5.6, gold);
      });
    }
    G.ell(0, 3, 3, 8.4, 8.4, 8.4, (x, y, z) => (Math.abs(z + Math.sin(x * 0.45 + y * 0.3) * 2 + 2) < 0.9 ? [jade[1], jade[2], jade[3], jade[3], jade[4]] : jade));
    for (const side of [-1, 1]) G.cyl([side * 8, 3, 3], [side * 10.4, 3, 3], 3.6, 3, gold);
    const g = Math.sin(a) * 2.5;
    G.pix([g - 1, 8, 9], WHITE, -1, -1, 3);
    G.pix([g + 2.5, 9, 4], WHITE, 0, 0, 1);
    const k = (t + 30) % N;
    if (k < 12) G.spark([13, 8, 13], [0, 1, 2, 3, 4, 4, 3, 3, 2, 1, 1, 0][k], gold[2]);
}

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return silk_kimono_haori_cord_iso;
},
function(){
const bandrek_spiced_ginger_iso = (() => {
// 生姜の温かいバンドレック茶　12fps・48コマ
const SIZE = 80, OX = 38.4, OY = 51.9, K = 0.798, N = 48;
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
const clay = ramp("#b9683a", 0.55), rim = ramp("#d68a52"), tea = ramp("#6a2c14", 0.4), foam = ramp("#a85422"), nut = ramp("#fdf6e4", 0.3), wood = ramp("#8a5530"), cin = ramp("#9c4a22"), ginger = ramp("#e8c372"), mist = hx("#ffffff"), mistL = hx("#8f86ad");
const scene = {
  still(G) {
    G.cyl([0, 0, -4], [0, 0, 0], 26, 28, (x, y, z, nx, ny, nz) => {
      if (nz < 0.8) return wood;
      const r = Math.hypot(x, y);
      return r > 25 ? rim : Math.floor(r + Math.atan2(y, x) * 1.5) % 6 === 0 ? [wood[0], wood[0], wood[1], wood[1], wood[2]] : wood;
    });
    const h = [];
    for (let i = 0; i <= 12; i++) { const g = -1.5 + i / 12 * 3; h.push([17 + Math.cos(g) * 9, -9 - Math.cos(g) * 5, 15 + Math.sin(g) * 9]); }
    G.chain(h, 2.8, 2.8, clay);
    G.cyl([0, 0, 0], [0, 0, 29], 14.5, 21, (x, y, z, nx, ny, nz, inside) => {
      const hz = z + 14.5;
      if (inside) return nz > 0.5 ? tea : clay;
      if (nz > 0.8) return rim;
      if (hz > 25) return rim;
      if (hz > 17 && hz < 20) return (Math.floor(Math.atan2(y, x) * 9) & 1) ? nut : [clay[0], clay[0], clay[1], clay[2], clay[3]];
      if (hz < 3) return [clay[0], clay[0], clay[1], clay[2], clay[3]];
      return ((x * 3 + y * 5 + z * 7) % 17 + 17) % 17 < 1.2 ? [clay[0], clay[0], clay[1], clay[2], clay[3]] : clay;
    }, 2.6, 24);
    G.ell(14, 19, 2.4, 5, 4, 3, ginger);
    G.ell(18, 17, 2.4, 3, 2.6, 2.4, ginger);
  },
  move(G, t) {
    const a = t / N * TAU;
    G.chain([[-4, 2, 22], [-13, -8, 40]], 2.1, 2.1, (k, j) => j % 4 === 0 ? [cin[0], cin[0], cin[1], cin[2], cin[3]] : cin);
    G.ball([-13.4, -8.4, 40.6], 1.4, ginger);
    for (let i = 0; i < 6; i++) {
      const g = i * 1.05 + Math.sin(a + i) * 0.25, r = 5 + (i * 5) % 9;
      const x = Math.cos(g) * r + Math.sin(a) * 1.5, y = Math.sin(g) * r + Math.cos(a) * 1.5;
      G.chain([[x, y, 24.6], [x + Math.cos(g + 1.8 + i) * 4.5, y + Math.sin(g + 1.8 + i) * 4.5, 24.6]], 0.9, 0.9, nut);
    }
    for (let j = 0; j < 3; j++) {
      const bx = [-6, 3, 9][j], by = [6, -2, -8][j];
      for (let k = 0; k < 22; k++) {
        if (((k - t + j * 17) % 24 + 24) % 24 > 16) continue;
        const q = [bx, by, 31 + k];
        const dx = Math.round(Math.sin(k * 0.33 - a * 2 + j * 2) * 2.6);
        G.pix(q, mistL, dx - 1, 0, 3);
      }
      for (let k = 0; k < 22; k++) {
        if (((k - t + j * 17) % 24 + 24) % 24 > 16) continue;
        const dx = Math.round(Math.sin(k * 0.33 - a * 2 + j * 2) * 2.6);
        G.pix([bx, by, 31 + k], mist, dx, 0, 1);
      }
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return bandrek_spiced_ginger_iso;
},
function(){
const floral_wax_sachet_iso = (() => {
// 押し花の香り蝋飾り　12fps・48コマ
const SIZE = 80, OX = 39.6, OY = 44.8, K = 0.736, N = 48;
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
const wax = ramp("#f4ecd6", 0.3), waxSide = ramp("#e0d0ac", 0.4), hemp = ramp("#b98b52", 0.55), lav = ramp("#8d5fd0"), lav2 = ramp("#b58cf0"), stem = ramp("#5c8c4a"), yel = ramp("#ffc928"), core = ramp("#d9721c"), white = ramp("#ffffff", 0.3);
function oval(rx, rz, cz) {
  const p = [];
  for (let i = 0; i < 28; i++) { const g = i / 28 * TAU; p.push([Math.cos(g) * rx, cz + Math.sin(g) * rz]); }
  return p;
}
const scene = {
  move(G, t) {
    const a = t / N * TAU;
    G.pose(mm(Rz(-0.4), Ry(Math.sin(a) * 0.2)), [0, 0, 40], null, () => {
      const loop = [];
      for (let i = 0; i <= 18; i++) { const g = i / 18 * TAU; loop.push([Math.sin(g) * 5.5, 1, 35 - Math.cos(g) * 9]); }
      G.chain(loop, 1.2, 1.2, (k, j) => j % 3 === 0 ? [hemp[0], hemp[0], hemp[1], hemp[2], hemp[3]] : hemp);
      G.prism(1, -3, 4, oval(21, 27, 0), (x, y, z, nx, ny) => {
        if (ny < 0.8) return waxSide;
        const r = (x * x) / 441 + (z * z) / 729;
        return r > 0.8 && r < 0.88 ? waxSide : wax;
      });
      G.cyl([0, 3, 20], [0, 5.4, 20], 3.2, 3.2, hemp);
      G.cyl([0, 5, 20], [0, 6, 20], 1.5, 1.5, [OUT, OUT, OUT, OUT, OUT]);
      const sprig = (pts, n) => {
        G.soft(() => G.chain(pts, 0.8, 0.8, stem));
        const top = pts[pts.length - 1], mid = pts[pts.length - 2];
        for (let i = 0; i < n; i++) {
          const k = i / n;
          const x = top[0] + (mid[0] - top[0]) * k, z = top[2] + (mid[2] - top[2]) * k;
          G.ball([x + (i % 2 ? 2 : -2), 5 + (i % 3) * 0.3, z], 2.2 + k * 0.7, i % 2 ? lav : lav2);
        }
        G.ball([top[0], 5, top[2] + 2.4], 1.6, lav2);
      };
      sprig([[0, 5, -15], [-6, 5, -3], [-11, 5, 13]], 7);
      sprig([[1, 5, -15], [-1, 5, -1], [-1, 5, 14]], 6);
      sprig([[2, 5, -15], [6, 5, -2], [11, 5, 9]], 6);
      const flower = (x, z, r, spin) => {
        for (let i = 0; i < 5; i++) { const g = i / 5 * TAU + spin; G.ell(x + Math.cos(g) * r, 5.6, z + Math.sin(g) * r, r * 0.72, 1.6, r * 0.72, yel); }
        G.ball([x, 7, z], r * 0.55, core);
      };
      flower(-7, -12, 4, 0.3);
      flower(7, -9, 4.4, 1.0);
      flower(1, -19, 3, 0.7);
      G.chain([[-4, 6, -20], [1, 7, -16], [6, 6, -20]], 0.9, 0.9, white);
      const k = (t + 40) % N;
      if (k < 10) G.spark([12, 8, 13], [0, 1, 2, 3, 3, 3, 2, 2, 1, 0][k], hx("#ffd76a"));
    });
    for (let i = 0; i < 4; i++) {
      const p = (t / N + i / 4) % 1;
      G.spark([(i % 2 ? 26 : -26) + Math.sin(a + i) * 2, (i % 2 ? -16 : 16), -16 + p * 36], 1, hx("#c9a2ff"));
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return floral_wax_sachet_iso;
},
function(){
const starlight_prism_shard_iso = (() => {
// 七色の星光結晶　12fps・48コマ
const SIZE = 80, OX = 39.6, OY = 40.7, K = 0.736, N = 48;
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
const ice = ramp("#9fd8ff", 0.45), ice2 = ramp("#c4ecff", 0.4), deep = ramp("#6c9cf0", 0.45), violet = ramp("#b48cff");
const hues = ["#ff5f6d", "#ff9a3d", "#ffe14a", "#5fe07a", "#45c8ff", "#6f7cff", "#c96bff"].map(hx);
function gem(G, cx, cy, cz, r, top, bot, mid, spin, mats) {
  const up = [], lo = [];
  for (let i = 0; i < 6; i++) {
    const g = i / 6 * TAU + spin;
    up.push([cx + Math.cos(g) * r, cy + Math.sin(g) * r, cz + mid]);
    lo.push([cx + Math.cos(g) * r * 0.86, cy + Math.sin(g) * r * 0.86, cz - mid]);
  }
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6, m = mats[i % mats.length];
    G.face([up[i], up[j], [cx, cy, cz + top]], m);
    G.face([lo[i], lo[j], up[j], up[i]], m);
    G.face([lo[j], lo[i], [cx, cy, cz - bot]], m);
  }
  const edge = hx("#eefaff");
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    G.line(up[i], [cx, cy, cz + top], edge, 1.5);
    G.line(up[i], lo[i], edge, 1.5);
    G.line(up[i], up[j], edge, 1.5);
  }
}
const scene = {
  move(G, t) {
    const a = t / N * TAU;
    const z = Math.sin(a) * 3;
    gem(G, 0, 0, z, 15, 32, 30, 11, t / N * TAU / 3, [ice, deep, ice2]);
    gem(G, -22, 16, -8 - z, 5, 12, 12, 4, -t / N * TAU / 3, [violet, ice]);
    gem(G, 20, -20, 12 + Math.cos(a) * 3, 4.4, 11, 11, 3, t / N * TAU / 3 + 0.5, [ice2, violet]);
    const c = [11, 11, z + 2];
    const s = 5 + Math.round(2 * Math.sin(a * 2));
    for (let k = 1; k <= s + 2; k++) {
      const col = k > s ? hx("#ffe98a") : WHITE;
      for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) G.pix(c, col, d[0], d[1]);
    }
    for (const d of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) G.pix(c, WHITE, d[0], d[1]);
    for (const d of [[2, 2], [-2, 2], [2, -2], [-2, -2]]) G.pix(c, hx("#ffe98a"), d[0], d[1]);
    for (let i = 0; i < 7; i++) {
      const g = i / 7 * TAU + a / 7;
      const r = 26 + Math.sin(a * 2 + i * 2) * 2;
      const q = [Math.cos(g) * r, Math.sin(g) * r, Math.sin(g * 2 + i) * 10 - 2];
      if (q[0] + q[1] < 0 && Math.abs(q[0] - q[1]) < 22) continue;
      if ((t + i * 7) % 16 < 8) G.spark(q, 1 + ((t + i * 7) % 16 > 2 && (t + i * 7) % 16 < 6 ? 1 : 0), hues[i]);
      else { G.pix(q, OUT, -1, -1, 4); G.pix(q, hues[i], 0, 0, 2); }
    }
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return starlight_prism_shard_iso;
},
function(){
const crotales_antique_discs_iso = (() => {
// 真鍮円盤のクロテイル　12fps・48コマ
const SIZE = 80, OX = 39, OY = 46.3, K = 0.663, N = 48;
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
const brass = ramp("#dca332", 0.6), brassD = ramp("#b47a20", 0.6), stand = ramp("#3c3a52", 0.55), steel = ramp("#8a8ca8"), gold = hx("#ffd23a"), pale = hx("#fff3a8"), wood = ramp("#8a4c2a");
const discs = [[0, 0, 36, 15], [-27, 2, 17, 10], [27, -2, 21, 11], [-6, 24, 8, 9], [8, -23, 26, 8]];
function plate(G, d, hop) {
  const [x, y, z, r] = d;
  G.cyl([x, y, z - 1.6 + hop], [x, y, z + 1.6 + hop], r - 0.8, r, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.8) return brassD;
    const q = Math.hypot(lx, ly) / r;
    if (q > 0.86) return [brass[1], brass[2], brass[3], brass[4], brass[4]];
    if ((q > 0.56 && q < 0.66) || (q > 0.28 && q < 0.36)) return brassD;
    return lx - ly * 0.3 < -r * 0.3 ? [brass[1], brass[2], brass[3], brass[4], brass[4]] : brass;
  });
  G.ell(x, y, z + 1.6 + hop, r * 0.24, r * 0.24, r * 0.2, brass);
  G.ball([x, y, z + 1.8 + r * 0.2 + hop], 1.3, stand);
}
const scene = {
  still(G) {
    for (const g of [0.3, 1.87, 3.44, 5.01]) G.chain([[0, 0, -16], [Math.cos(g) * 24, Math.sin(g) * 24, -24]], 2.2, 1.8, stand);
    G.cyl([0, 0, -20], [0, 0, 34], 2.4, 2.4, stand);
    G.cyl([0, 0, -6], [0, 0, -2], 4, 4, steel);
    for (const d of discs.slice(1)) G.chain([[0, 0, -4], [d[0] * 0.75, d[1] * 0.75, -2], [d[0], d[1], d[2] - 2]], 1.6, 1.6, stand);
  },
  move(G, t) {
    const a = t / N * TAU;
    const hop = t < 16 ? Math.sin(t * Math.PI / 2) * 1.6 * (1 - t / 16) : 0;
    for (let i = 0; i < discs.length; i++) plate(G, discs[i], i === 0 ? hop : Math.round(Math.sin(a * 2 + i) * 0.6));
    for (let w = 0; w < 2; w++) {
      const k = (t + w * 24) % N;
      if (k < 26) {
        const r = 17 + k * 0.62;
        for (let i = 0; i < 36; i++) {
          if (k > 16 && i % 2) continue;
          if (k > 22 && i % 4) continue;
          const g = i / 36 * TAU;
          const q = [Math.cos(g) * r, Math.sin(g) * r, 39];
          G.pix(q, i % 3 ? gold : pale, 0, 0, k < 12 ? 2 : 1);
        }
      }
    }
    if (t < 12) G.spark([0, 0, 43], [3, 5, 6, 6, 5, 5, 4, 3, 3, 2, 1, 1][t], gold);
    const hit = t > 36 ? (t - 36) / 12 : t < 8 ? 1 - t / 8 : 0;
    G.pose(Ry(-hit * 0.5), [34, 10, 42], null, () => {
      G.chain([[34, 10, 42], [13, 6, 46 + (1 - hit) * 6]], 1.1, 1.1, wood);
      G.ball([12, 6, 46 + (1 - hit) * 6], 2.8, steel);
    });
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return crotales_antique_discs_iso;
},
function(){
const battery_drop_recycling_bin_iso = (() => {
// 乾電池の回収筒　12fps・48コマ
const SIZE = 80, OX = 41.9, OY = 63.8, K = 0.609, N = 48;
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
const green = ramp("#2fae62", 0.5), white = ramp("#eef6f2", 0.3), glass = ramp("#bfe6ee", 0.25), metal = ramp("#b9bfd4"), dark = ramp("#2a2842");
const cells = ["#e8483c", "#3b86ee", "#ffc428", "#8a5ad8", "#ff8a2c", "#30b8a0"].map(h => ramp(h));
function battery(G, p, q, mat) {
  const L = k => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  G.cyl(L(0), L(0.3), 4.2, 4.2, metal);
  G.cyl(L(0.3), L(0.86), 4.3, 4.3, mat);
  G.cyl(L(0.86), L(0.96), 4.1, 4.1, metal);
  G.cyl(L(0.96), L(1.1), 1.8, 1.8, metal);
}
const R = 19;
const scene = {
  still(G) {
    G.cyl([0, 0, 0], [0, 0, 4], R + 3, R + 3, white);
    G.cyl([0, 0, 4], [0, 0, 16], R + 1.5, R + 1.5, (x, y, z) => (z > 3.4 ? white : green));
    for (let i = 0; i < 18; i++) {
      const g0 = 2.36 + i / 18 * Math.PI, g1 = 2.36 + (i + 1) / 18 * Math.PI;
      G.face([[Math.cos(g0) * R, Math.sin(g0) * R, 16], [Math.cos(g1) * R, Math.sin(g1) * R, 16], [Math.cos(g1) * R, Math.sin(g1) * R, 48], [Math.cos(g0) * R, Math.sin(g0) * R, 48]], glass);
    }
    const list = [[-11, 9, 18, -9, 8, 40, 1], [3, -12, 19, 12, -10, 36, 2], [-4, 12, 19, 13, -3, 22, 0], [1, 8, 25, 8, 4, 41, 3], [-13, -3, 22, 2, -4, 31, 4]];
    for (const c of list) battery(G, [c[0], c[1], c[2]], [c[3], c[4], c[5]], cells[c[6]]);
  },
  move(G, t) {
    const a = t / N * TAU;
    for (const g of [2.36, -0.785]) G.cyl([Math.cos(g) * R, Math.sin(g) * R, 16], [Math.cos(g) * R, Math.sin(g) * R, 48], 1.4, 1.4, white);
    const fall = t < 22 ? t / 22 : 1;
    const top = 78 - fall * fall * 36;
    if (t < 27) battery(G, [0, 0, top - (t > 22 ? (t - 22) * 3 : 0)], [0, 0, top + 13 - (t > 22 ? (t - 22) * 3 : 0)], cells[t < 27 ? 2 : 0]);
    const bump = t >= 24 && t < 30 ? [0, 1, 2, 1, 1, 0][t - 24] : 0;
    G.cyl([0, 0, 48 + bump * 0.6], [0, 0, 53 + bump * 0.6], R + 2.5, R + 2.5, (x, y, z, nx, ny, nz) => (nz > 0.8 ? (Math.hypot(x, y) > R ? green : white) : green));
    G.cyl([0, 0, 53 + bump * 0.6], [0, 0, 55 + bump * 0.6], 10, 8, (x, y, z, nx, ny, nz) => (nz > 0.8 && Math.hypot(x, y) < 5.6 ? dark : green));
    for (let z = 18; z < 45; z++) {
      G.dot([Math.cos(1.7) * R, Math.sin(1.7) * R, z], WHITE, 60);
      if (z < 38) G.dot([Math.cos(1.52) * R, Math.sin(1.52) * R, z], WHITE, 60);
      G.dot([Math.cos(-0.2) * R, Math.sin(-0.2) * R, z], glass[3], 60);
    }
    const f = [Math.cos(0.95) * (R + 1.6), Math.sin(0.95) * (R + 1.6), 10];
    G.stamp(f, ["..KKKKKKKKK..", "..KWWWWWWWKKK", "..KWYWYWYWKWK", "..KWYWYWYWKKK", "..KWWWWWWWK..", "..KKKKKKKKK.."], { K: OUT, W: WHITE, Y: hx("#35c46a") }, 30);
    if (t >= 24 && t < 36) {
      const k = t - 24, s = [1, 2, 3, 3, 3, 2, 2, 2, 1, 1, 1, 0][k];
      G.spark([-17, 9, 60], s, hx("#8dffb0"));
      G.spark([13, -15, 62], s, hx("#ffe66d"));
    }
    G.spark([Math.cos(2.2) * 28, Math.sin(2.2) * 28, 30 + Math.sin(a) * 3], 1, hx("#8dffb0"));
  }
};

return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return battery_drop_recycling_bin_iso;
}
]);
