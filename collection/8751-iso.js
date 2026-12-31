window.pixelBatch("8751-iso",[
function(){
const med_moxa_roller_rod_iso = (() => {
// 温灸を転がして当てる真鍮の棒灸器　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 37.8, OY = 63.3, K = 0.895;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const brass = ramp("#e0a83c"), rim = ramp("#f2cc62"), hole = ramp("#5a2c1c", 0.4), wood = ramp("#a5602c"), grain = ramp("#7c4220"), cloth = ramp("#8a2f3a");
const AX = 6, AZ = 11, R = 11, HL = 14;

function still() {
  // ヨーク（二股の支柱）と木の柄
  grp(() => {
    for (const s of [-1, 1]) {
      rod([s * 16, AX, AZ], [s * 16, -4, 23], 1.7, 1.7, brass);
      ball([s * 16, -4, 23], 1.9, brass);
      ball([s * 16.5, AX, AZ], 3, rim);
    }
    rod([-16, -4, 23], [16, -4, 23], 1.7, 1.7, brass);
  });
  rod([0, -4, 23], [0, -9, 27], 3.6, 3.6, rim);
  rod([0, -9, 27], [0, -30, 43], 3.3, 4.2, wood, (t, a) => (Math.sin(a * 3 + t * 0.25) > 0.75 ? grain : t > 20 && t < 23 ? cloth : null));
  ball([0, -30, 43], 4.4, wood);
}
function build(t) {
  const turn = TAU * t / N;
  rod([-HL, AX, AZ], [HL, AX, AZ], R, R, brass, (s, a, face, rad) => {
    if (face === 1) return rad > R - 2 ? rim : rad > 4.5 && rad < 6 ? hole : Math.hypot(rad - 8, Math.sin((a - turn) * 2) * 4) < 1.4 ? hole : null;
    if (s < 2.5 || s > HL * 2 - 2.5) return rim;
    if (s < 4 || s > HL * 2 - 4) return hole;
    const col = Math.floor((s - 4) / 5);
    const w = (((a + turn + col * 0.39) % (TAU / 8)) + TAU) % (TAU / 8);
    const m = (s - 4) % 5;
    return w < 0.27 && m > 1.4 && m < 3.9 ? hole : null;
  });
  // 立ちのぼる細い白煙
  for (const [bx, by, ph, h] of [[-9, 4, 0, 26], [-2, 2, 2.6, 18]]) {
    let run = [];
    for (let k = 0; k <= h; k++) {
      const z = 23 + k;
      if ((((k - t + ph * 6) % 16) + 16) % 16 < 11) run.push([bx + Math.sin(k * 0.34 - TAU * t / 24 + ph) * (1 + k * 0.13), by, z]);
      else { if (run.length > 1) wisp(run); run = []; }
    }
    if (run.length > 1) wisp(run);
  }
  tw(t, 6, [12, 14, 20], "#ffd93d");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return med_moxa_roller_rod_iso;
},
function(){
const body_snake_heat_pit_iso = (() => {
// 熱を感じ取る蛇の頬の赤外感知孔　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 36.8, OY = 63.9, K = 1.063;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const green = ramp("#45a83c"), dark = ramp("#2c7a34"), lime = ramp("#8fd04a"), belly = ramp("#ead77a", 0.42), mouth = flat("#4a1c2c"), pitR = flat("#2a1020");

// うろこ：斜め格子で2色を交互に
const scales = (kx, kz) => (p, q, u) => {
  if (u < -0.42) return belly;
  const a = p * kx + u * kz, b = p * kx - u * kz;
  const fa = a - Math.floor(a), fb = b - Math.floor(b);
  if (fa < 0.22 || fb < 0.22) return dark;
  return ((Math.floor(a) + Math.floor(b)) & 3) === 0 ? lime : null;
};
const hide = (f, j) => (j % 4 === 0 ? dark : j % 4 === 2 ? lime : green);

function still() {
  // とぐろと首
  const coil = [];
  for (let i = 0; i <= 30; i++) { const a = -0.4 + i / 30 * TAU * 0.95; coil.push([-7 + Math.cos(a) * 13, -3 + Math.sin(a) * 11, 5 + i * 0.06]); }
  chain(coil, 4.2, 6.2, hide, 1.6);
  const neck = [[-4, -13, 7], [-15, -7, 13], [-17, -2, 24], [-11, 0, 33], [-4, 0, 35]];
  chain(neck, 7, 8.2, (f, j) => (j % 4 === 1 ? dark : green), 1.3);
  chain([[-11, 3, 10], [-11, 5, 22], [-6, 5, 29]], 3.6, 3.8, belly, 1);
  // 頭：後頭部・上あご・下あご
  grp(() => {
    ell([-1, 0, 36], 12, 10, 9.5, green, scales(4.2, 4.2));
    ell([9, 0, 34.5], 13, 8, 6.8, green, scales(4.5, 3.2));
  });
  ell([7, 0, 27], 13.5, 7, 3.8, belly, (p, q, u) => (u > 0.6 ? mouth : Math.floor(p * 6) % 2 === 0 && u < 0.1 ? ramp("#c9ac52") : null));
  ell([0, 7, 42.2], 5, 2.6, 1.3, dark);
}
function build(t) {
  const blink = t === 40 || t === 41;
  stamp([1, 10.4, 37.8], blink ? [".......", ".......", "KKKKKKK", ".KKKKK."] : [
    "..KKK..",
    ".KYKYK.",
    "KYWKYYK",
    "KYYKYOK",
    "KOYKYOK",
    ".KOKOK.",
    "..KKK.."
  ], { Y: "#ffd43a", W: "#ffffff", O: "#e58a18" }, 6);
  stamp([19.5, 4.6, 36], ["KK", "KK"], {}, 6);
  // 熱を感じる窪み孔（赤く脈打つ）
  const beat = 0.5 - 0.5 * Math.cos(TAU * t / 24);
  const glow = beat > 0.75 ? "#ff6a4a" : beat > 0.4 ? "#e0303a" : "#8a1c34";
  const halo = beat > 0.75 ? "#ffb04a" : "#3a6a30";
  for (const p of [[9.5, 7.8, 33.5], [13.8, 6.8, 32.8], [17.8, 5.2, 32.4]]) {
    stamp(p, [".HH.", "HKKH", "KRRK", ".KK."], { H: halo, R: glow }, 6);
    if (beat > 0.75) stamp(p, ["W"], { W: "#ffe0a0" }, 8);
  }
  // ちろちろ舌
  const f = t >= 6 && t < 18 ? Math.sin((t - 6) / 12 * Math.PI) : 0;
  if (f > 0.2) {
    const tip = 19 + f * 8;
    chain([[19, 1, 30], [tip, 1, 29 - f * 2]], 1.1, 1, ramp("#e8344a"));
    chain([[tip, 1, 29 - f * 2], [tip + 4 * f, -2, 29.5 - f * 2]], 0.8, 0.7, ramp("#e8344a"));
    chain([[tip, 1, 29 - f * 2], [tip + 3 * f, 4, 27.5 - f * 2]], 0.8, 0.7, ramp("#e8344a"));
  }
  // 右下から近づいてくる赤い熱の波
  for (const off of [0, 12]) {
    const k = ((t + off) % 24) / 24, r = 21 - k * 14, pts = [];
    for (let i = 0; i <= 12; i++) {
      const a = -1.15 + (i / 12 - 0.5) * 1.1, h = Math.cos(a) * r * Math.SQRT1_2;
      pts.push([12 + h, 9 - h, 31 + Math.sin(a) * r + Math.sin(i * 1.6) * 0.8]);
    }
    wisp(pts, k > 0.6 ? "#ffb05a" : "#ff4a48", "#8a1c34");
  }
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return body_snake_heat_pit_iso;
},
function(){
const play_pentomino_frame_iso = (() => {
// 十二色の五連マス片を詰めるパズル枠　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 46.5, K = 0.723;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const map = ["FIIIIILLLL", "FFFNWWTTTL", "YFNNXWWTZZ", "YYNXXXWTZV", "YUNUXPPZZV", "YUUUPPPVVV"];
const tint = { F: "#e8384c", I: "#2f7de0", L: "#ff8a1e", N: "#8a50d8", P: "#f06ab0", T: "#35b058", U: "#20c0c8", V: "#a86a38", W: "#9ccc30", X: "#d82828", Y: "#f6c61c", Z: "#3c4cc0" };
const pal = {};
for (const k in tint) { const r = ramp(tint[k], 0.46); pal[k] = [r[0], r[0], r[1], r[2], r[3]]; }
const wood = ramp("#8a4a26"), woodD = ramp("#5c2c1c"), floor = ramp("#4a2430", 0.35), gold = ramp("#e8b84a");
const S = 4.8, X0 = -24, Y0 = -14.4;
const at = (i, j) => (j >= 0 && j < 6 && i >= 0 && i < 10 ? map[j][i] : "");

function piece(key, dz) {
  grp(() => {
    for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) {
      if (map[j][i] !== key) continue;
      const l = at(i - 1, j) === key ? 0 : 0.45, r = at(i + 1, j) === key ? 0 : 0.45;
      const u = at(i, j - 1) === key ? 0 : 0.45, d = at(i, j + 1) === key ? 0 : 0.45;
      const x0 = X0 + i * S + l, x1 = X0 + (i + 1) * S - r, y0 = Y0 + j * S + u, y1 = Y0 + (j + 1) * S - d;
      const c = pal[key];
      box((x0 + x1) / 2, (y0 + y1) / 2, 7 + dz, (x1 - x0) / 2, (y1 - y0) / 2, 2.6, c, (x, y, z, nz) => (nz > 0.8 && x - x0 < 1.3 && y - y0 < 1.3 ? [c[4], c[4], c[4], c[4], c[4]] : null));
    }
  });
}
function still() {
  box(0, 0, 2, 27.5, 17.9, 2, wood, (x, y, z, nz) => (nz > 0.8 ? floor : (x * 0.7 + z * 4 + Math.sin(x * 0.4) * 2) % 9 < 1.2 ? woodD : null));
  const rail = (x, y, z, nz) => (nz > 0.8 ? ((x * 0.5 + y * 2.3 + Math.sin(x * 0.3) * 3 + 90) % 7 < 1 ? woodD : null) : z < 5.2 && z > 3.8 ? woodD : null);
  grp(() => {
    for (const s of [-1, 1]) {
      box(0, s * 16.4, 6, 27.5, 1.6, 2.6, wood, rail);
      box(s * 26, 0, 6, 1.6, 15, 2.6, wood, rail);
    }
  });
  for (const x of [-26, 26]) for (const y of [-16.4, 16.4]) ball([x, y, 8.8], 1.5, gold);
  box(0, 18.2, 4.5, 6, 0.5, 2, gold);
  for (const k of "FINPTUVWXYZ") piece(k, 0);
}
function build(t) {
  let dz;
  if (t < 10) dz = 19 + Math.sin(TAU * t / 10) * 1.2;
  else if (t < 22) dz = 19 * (1 - Math.pow((t - 10) / 12, 2));
  else if (t < 38) dz = 0;
  else dz = 19 * (1 - Math.pow(1 - (t - 38) / 10, 2));
  piece("L", dz);
  if (dz > 3) {
    // 落下位置の目印
    for (let i = 6; i < 10; i++) dot([X0 + (i + 0.5) * S, Y0 + S / 2, 6], "#ffcf7a", 1);
    dot([X0 + 9.5 * S, Y0 + 1.5 * S, 6], "#ffcf7a", 1);
  }
  tw(t, 22, [X0 + 6 * S, Y0, 13]);
  tw(t, 25, [X0 + 10 * S, Y0 + 2 * S, 13]);
  tw(t, 2, [-22, -14, 20], "#7ad8ff");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return play_pentomino_frame_iso;
},
function(){
const appl_electric_baby_swing_iso = (() => {
// 赤ちゃんの揺りかごを自動で揺らす電動バウンサー　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 57.4, K = 0.872;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const white = ramp("#e9eef8", 0.36), blue = ramp("#8ccaf0", 0.42), deep = ramp("#5a98d0"), pink = ramp("#f59ab8", 0.4), skin = ramp("#ffd2b4", 0.34), hair = ramp("#8a5030"), yellow = ramp("#ffd23c", 0.36), gray = ramp("#9aa4bc");
const q = Math.SQRT1_2;
// 画面の横方向(e)と手前方向(f)で座標を作る
const P = (e, f, z) => [(e + f) * q, (f - e) * q, z];

function still() {
  cyl(0, 0, 0, 3.6, 23, 22, white, (t, a, face, rad) => (face === 1 ? (rad > 19 && rad < 20.6 ? blue : null) : face === 0 && t < 1.2 ? gray : null), 6);
  chain([P(-21, 0, 1.6), P(21, 0, 1.6)], 1.8, 1.8, white);
  const arc = [];
  for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + i / 24 * Math.PI; arc.push(P(Math.sin(a) * 23, -7, 3 + Math.cos(a) * 45)); }
  chain(arc, 2.4, 2.4, white, 0.9);
  for (const e of [-23, 23]) { const p = P(e, -7, 4); ball(p, 3.6, gray); }
  chain([P(0, -7, 48), P(0, -3, 49), P(0, 0, 47)], 2, 1.6, white);
  ball(P(0, -7, 48), 3.6, blue);
  // 前面の操作ダイヤル
  xf([0, 0, 1], Math.PI / 4, [0, 0, 0], null, () => box(19, 0, 5.5, 4.5, 6, 3.6, white, (x, y, z, nz) => (nz > 0.8 && Math.abs(y) > 3.4 && x > 17 && x < 19.5 ? pink : null)));
  rod(P(0, 23, 6), P(0, 27, 6), 4.6, 4.2, blue, (t, a, face, rad) => (face === 1 && rad < 1.8 ? white : null));
}
function build(t) {
  const sway = Math.sin(TAU * t / 24), ang = 0.23 * sway, pivot = [0, 0, 47];
  xf([1, 1, 0], ang, pivot, null, () => {
    // 布シート（椀形の曲面）
    surf(46, 130, (u, v) => {
      const a = v * TAU;
      return P(Math.cos(a) * u * 17.5, Math.sin(a) * u * 11.5, 15 + u * u * 6.5 + Math.max(0, -Math.sin(a)) * u * u * 8);
    }, (u, v, back) => (u > 0.9 ? white : back ? deep : u < 0.16 && Math.sin(v * TAU * 6) > 0 ? deep : blue));
    const rim = [];
    for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU; rim.push(P(Math.cos(a) * 17.5, Math.sin(a) * 11.5, 21.5 + Math.max(0, -Math.sin(a)) * 8)); }
    chain(rim, 1.4, 1.4, white);
    ell(P(-9, -1, 21), 5.5, 5.5, 3, pink);
    ball(P(-8, 0, 25), 5.2, skin);
    ell(P(-9.5, -1, 28), 4, 4, 2.6, hair);
    ell(P(5, 0, 20), 9, 9, 5, pink, (x, y, z) => (((Math.floor(x * 5) + Math.floor(y * 5)) & 1) && z > 0.3 ? white : null));
    ball(P(-0.5, 4, 24), 2, skin);
    stamp(P(-6, 4.6, 26), ["K.K..K.K", ".K....K.", "........", "R..KK..R"], { R: "#ff7a9a" }, 7);
    for (const e of [-16.5, 16.5]) {
      rod(P(e, 0, 22), P(e * 0.12, 0, 46), 0.9, 0.9, gray);
      ball(P(e, 0, 22.5), 2.2, yellow);
    }
  });
  // てっぺんから下がる星かざり
  xf([1, 1, 0], -0.3 * Math.sin(TAU * t / 24 - 1.2), [0, 0, 47], null, () => {
    line([0, 0, 47], [0, 0, 39], "#8a90aa", 4);
    stamp([0, 0, 37], ["...K...", "..KYK..", "KKKYKKK", "KYYWYYK", ".KYYYK.", ".KYKYK.", ".KK.KK."], { Y: "#ffd23c", W: "#fff6c0" }, 40);
  });
  ball(P(0, 25, 9.4), 1.1, t % 24 < 12 ? flat("#7affb0") : flat("#2a9a6a"));
  tw(t, 14, P(21, -7, 36));
  tw(t, 34, P(-22, -7, 32), "#7ad8ff");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return appl_electric_baby_swing_iso;
},
function(){
const stat_paper_clips_chain_iso = (() => {
// 色とりどりのゼムクリップが連なる鎖　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 69.8, K = 0.85;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const tints = ["#e83848", "#ff8a1e", "#f8cc20", "#38b450", "#2f7ee8"].map(h => ramp(h, 0.45));
// クリップ1本の針金の道すじ（横, 高さ）
const shape = [];
(() => {
  const seg = (x0, z0, x1, z1) => shape.push([x0, z0], [x1, z1]);
  const turn = (cx, cz, r, a0, a1) => { for (let i = 1; i < 8; i++) { const a = a0 + (a1 - a0) * i / 8; shape.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } };
  seg(-1.8, 4, -1.8, -4.5); turn(0.2, -4.5, 2, Math.PI, TAU);
  seg(2.2, -4.5, 2.2, 5.5); turn(-1, 5.5, 3.2, 0, Math.PI);
  seg(-4.8, 5.5, -4.8, -6); turn(0.1, -6, 4.9, Math.PI, TAU);
  seg(5, -6, 5, 4.5);
})();

function clip(c, yaw, tilt, mat) {
  const ex = Math.cos(yaw), ey = Math.sin(yaw);
  xf([1, 1, 0], tilt, c, null, () => chain(shape.map(([w, z]) => [c[0] + w * ex * 1.28, c[1] + w * ey * 1.28, c[2] + z]), 1.1, 1.1, mat, 0.6));
}
function still() {}
function build(t) {
  let h = 0, z = 67;
  const pos = [];
  for (let k = 0; k < 5; k++) {
    const a = 0.09 * (k + 1) * Math.sin(TAU * t / 24 - k * 0.55);
    const c = [(h + Math.sin(a) * 6.2) * Math.SQRT1_2, -(h + Math.sin(a) * 6.2) * Math.SQRT1_2, z - Math.cos(a) * 6.2 - 3];
    pos.push(c);
    clip(c, k % 2 ? -1.18 : -0.45, -a, tints[k]);
    h += Math.sin(a) * 12.4;
    z -= Math.cos(a) * 12.4;
  }
  // 上の吊り玉
  ball([0, 0, 70], 3, ramp("#e8b84a"));
  tw(t, 4, [10, -10, 54]);
  tw(t, 20, [-11, 11, 34], "#7ad8ff");
  tw(t, 33, [9, -9, 14], "#ff9ac0");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return stat_paper_clips_chain_iso;
},
function(){
const furn_cobbler_bench_table_iso = (() => {
// 道具窪みが付いた古風な靴職人のベンチ机　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 48.3, K = 0.829;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const wood = ramp("#b06c34"), woodD = ramp("#7c4422"), leg = ramp("#935528"), leather = ramp("#9a3c34"), steel = ramp("#a8b0c4"), brass = ramp("#f0c048"), dark = flat("#3a1c22"), tan = ramp("#d8a060");
const grain = (x, y, z, nz) => {
  if (nz < 0.8) return Math.abs(z - 17) < 0.5 ? woodD : null;
  const w = y * 1.1 + Math.sin(x * 0.21) * 1.6 + 40;
  return w % 5 < 0.9 ? woodD : (x - 9) * (x - 9) + (y + 3) * (y + 3) < 0 ? dark : null;
};
function still() {
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) rod([sx * 26, sy * 11.5, 0], [sx * 22.5, sy * 8, 15], 2.2, 3, leg);
  rod([-24, 0, 6], [24, 0, 6], 1.4, 1.4, woodD);
  for (const sx of [-24.2, 24.2]) rod([sx, -9.5, 6], [sx, 9.5, 6], 1.3, 1.3, woodD);
  box(0, 0, 17, 28, 12, 2.6, wood, grain);
  // 座面の革クッション
  box(-18, 0, 20.6, 8.6, 10, 1.4, leather, (x, y, z, nz) => (nz > 0.8 && (Math.abs(x + 18) > 7 || Math.abs(y) > 8.2) && Math.abs(x + 18) < 7.8 && Math.abs(y) < 9.2 && ((x + y) & 1 || (Math.floor(x + y) & 1)) ? tan : null));
  // 丸穴
  for (const [hx, hy] of [[-4, -6], [-4, 4]]) cyl(hx, hy, 19, 20, 2.9, 2.9, woodD, (t, a, face, rad) => (face === 1 && rad < 2 ? dark : null));
  // 仕切り箱
  grp(() => {
    for (const y of [-10.8, 10.8]) box(15, y, 21.8, 13, 1.2, 2.2, wood, grain);
    for (const x of [3, 27]) box(x, 0, 21.8, 1.2, 10, 2.2, wood, grain);
  });
  box(12, 0, 22, 1, 10, 2.4, woodD);
  box(19.5, -1, 22, 7, 0.9, 2.4, woodD);
  // かなづち
  rod([3, 8, 22.5], [9, -5, 31], 1.3, 1.3, tan);
  xf([0, 0, 1], -0.45, [9, -5, 32], null, () => { box(9, -5, 32.5, 5, 2.4, 2.6, steel); rod([14, -5, 32.5], [17, -5, 32.5], 1.8, 0.9, steel); });
  // 目打ちと糸巻き
  rod([17, -7, 20], [20, -8, 29], 0.7, 0.7, steel);
  rod([20, -8, 29], [21.5, -8.5, 34], 2, 2.3, leather);
  cyl(21, 5, 20, 27, 3.4, 3.4, tan, (t, a, face, rad) => (face === 0 && t > 1.2 && t < 5.8 ? (Math.floor(t * 1.4) & 1 ? leather : ramp("#c8584a")) : face === 1 && rad < 1.2 ? dark : null));
  ell([6, 3, 22], 4.2, 3, 2.4, leather);
}
function build(t) {
  const k = 0.5 - 0.5 * Math.cos(TAU * t / N), pull = 1 + k * 6;
  box(12, 6 + pull, 11, 10, 6, 3.4, woodD, (x, y, z, nz) => (nz > 0.8 ? (Math.abs(x - 12) < 8.6 && y < 11.2 + pull ? dark : wood) : y > 11.8 + pull && Math.abs(x - 12) < 8.4 && Math.abs(z - 11) < 2.2 ? wood : null));
  ball([12, 13 + pull, 11], 1.8, brass);
  tw(t, 8, [9, -5, 37]);
  tw(t, 30, [-22, 6, 27]);
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return furn_cobbler_bench_table_iso;
},
function(){
const dev_cable_reel_extension_iso = (() => {
// 橙の電線が巻かれた工事用ドラムコード輪　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 57.2, K = 0.8;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const orange = ramp("#ff7a18"), orangeL = ramp("#ffa23c"), cable = ramp("#35304a", 0.45), cableL = ramp("#5a5478"), iron = ramp("#45445e"), white = ramp("#e6e8f2", 0.34), slot = flat("#2a2038"), steel = ramp("#a8b0c4");
const H = 29;
function still() {
  // 鉄の脚と持ち手
  grp(() => {
    for (const y of [-15, 15]) {
      rod([0, y, H], [0, y, 3], 2.2, 2.2, iron);
      rod([-22, y, 2.6], [22, y, 2.6], 2.6, 2.6, iron);
      rod([0, y, H], [0, y * 0.7, 56], 1.7, 1.7, iron);
      ball([0, y, H], 3, steel);
    }
    rod([0, -11, 56], [0, 11, 56], 1.7, 1.7, iron);
    rod([0, -7, 56], [0, 7, 56], 3, 3, orange);
  });
  rod([0, -9, H], [0, 9, H], 18, 18, cable, (t, a) => (Math.floor(t * 0.62 + a * 0.3) % 2 === 0 ? cableL : null));
  rod([0, -12, H], [0, -9, H], 24, 24, orange);
}
function build(t) {
  const turn = 0.5 * Math.sin(TAU * t / N);
  rod([0, 9, H], [0, 12.4, H], 24, 24, orange, (s, a, face, rad) => {
    if (face !== 1) return orangeL;
    if (rad > 21.4) return orangeL;
    const w = (((a + turn) % (TAU / 6)) + TAU / 6) % (TAU / 6);
    if (rad > 13.6 && rad < 19.6 && w > 0.22 && w < 0.83) return Math.floor(rad * 0.7) & 1 ? cable : cableL;
    return rad > 11.4 && rad < 12.6 ? orangeL : null;
  });
  rod([0, 12.4, H], [0, 15, H], 11, 10.4, white, (s, a, face, rad) => {
    if (face !== 1) return null;
    const x = -rad * Math.cos(a), z = rad * Math.sin(a);
    const u = Math.abs(Math.abs(x) - 3.9), v = Math.abs(Math.abs(z) - 3.7);
    if (u < 2.9 && v < 2.9) return u > 0.7 && u < 1.9 && v < 1.6 ? slot : u > 2.2 || v > 2.2 ? steel : white;
    return steel;
  });
  const on = t % 24 < 15;
  ball([0, 14, H + 15.5], 2.8, on ? flat("#ff3040") : ramp("#8a1c2c"));
  if (on) stamp([0, 16.5, H + 16.5], ["W"], { W: "#ffd0c0" }, 6);
  if (t % 24 < 6) star([2, 14, H + 19], 2, "#ff7a6a");
  // 黒コードとプラグ
  chain([[8, 3, 13], [18, 10, 8], [23, 17, 3], [17, 23, 2.4], [8, 24, 2.4]], 1.8, 1.8, cable, 0.8);
  box(4, 24, 3, 4, 3, 3, cable);
  for (const y of [22.8, 25.2]) rod([0, y, 3.4], [-3.5, y, 3.4], 0.8, 0.8, steel);
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return dev_cable_reel_extension_iso;
},
function(){
const street_venice_water_gate_post_iso = (() => {
// 赤白の螺旋縞が並ぶ運河の船繋ぎ杭群　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 59.5, K = 0.723;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const water = ramp("#2f9ad0"), deep = ramp("#1c6ea8"), foam = ramp("#a8e4f4", 0.3), white = ramp("#f2efe6", 0.34), red = ramp("#d8343a"), blue = ramp("#2c58c0"), gold = ramp("#f0c040"), rope = ramp("#d0a460"), wood = ramp("#6a4030"), moss = ramp("#3a7a58");
const posts = [[-12, 6, 44, red], [3, -11, 55, blue], [12, 9, 36, red]];
function still() {
  for (const [x, y, h, c] of posts) {
    cyl(x, y, 6, 11, 5.6, 5.6, moss);
    cyl(x, y, 9, h, 5, 5, white, (s, a) => ((((s / 13 + a / TAU) % 1) + 1) % 1 < 0.5 ? c : null));
    cyl(x, y, h, h + 3, 6.2, 6.2, gold);
    cyl(x, y, h + 3, h + 7, 5, 1.6, c);
    ball([x, y, h + 9.5], 3.4, gold);
  }
  const ring = [[-12, 12.2, 26], [-18, 6, 26], [-13, -1, 26], [-2, -15, 27], [6, -16, 27], [17, 4, 26], [18, 10, 26], [13, 15.5, 25], [2, 13, 23], [-12, 12.2, 26]];
  chain(ring, 1.7, 1.7, (f, j) => (j % 4 < 2 ? rope : wood), 0.8);
}
function build(t) {
  const p = t / N;
  cyl(0, 0, 0, 7, 27, 27, water, (s, a, face, rad) => {
    if (face === 0) return s < 3.2 ? deep : s > 5.8 ? foam : ((a * 9 + Math.sin(a * 4 + TAU * p) * 2 + 60) % 6 < 1 ? water : deep);
    const x = rad * Math.cos(a), y = rad * Math.sin(a);
    let near = 99;
    for (const q of posts) near = Math.min(near, Math.hypot(x - q[0], y - q[1]));
    if (near < 6.4) return deep;
    const ring = (((near - p * 16) % 8) + 8) % 8;
    if (near < 17 && ring < 1.25) return near < 11 ? foam : ramp("#64c4e8");
    if (Math.sin(x * 0.42 + y * 0.18 + TAU * p * 2) * Math.sin(y * 0.55 - TAU * p) > 0.78) return ramp("#64c4e8");
    return rad > 25 ? foam : null;
  });
  tw(t, 3, [-19, 11, 8]);
  tw(t, 19, [19, -8, 8]);
  tw(t, 35, [1, 21, 8]);
  tw(t, 27, [-11, 7, 53]);
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return street_venice_water_gate_post_iso;
},
function(){
const sci_drosophila_genetics_vial_iso = (() => {
// 綿栓のガラス管で観察する小さな遺伝標本瓶　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 39.6, OY = 64.5, K = 0.791;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const glass = ramp("#c6e6f4", 0.26), glassD = ramp("#86b8d8", 0.36), agar = ramp("#f4d868", 0.34), cotton = ramp("#f4f2ee", 0.3), body = ramp("#a86a30"), eye = ramp("#e82c38"), wing = ramp("#e8f4ff", 0.2), blue = ramp("#4a7ad0"), paper = ramp("#fff6dc", 0.2);
const R = 17;
function still() {
  cyl(0, 0, 0, 5, R - 1, R, glassD);
  rod([0, 0, 5], [0, 0, 55], R, R, glass, (s, a) => (Math.abs(a - 2.9) < 0.14 || Math.abs(a + 1.35) < 0.1 ? glassD : null), 0, true);
  cyl(0, 0, 5, 16, R - 1.2, R - 1.2, agar, (s, a, face, rad) => {
    if (face === 1) return Math.sin(rad * 1.7 + a * 3) > 0.82 ? ramp("#d8ac40") : null;
    return s > 9 ? ramp("#fff0a0", 0.26) : (Math.floor(a * 7) * 5 + Math.floor(s)) % 13 === 0 ? ramp("#d8ac40") : null;
  });
  // 綿栓
  grp(() => {
    for (const [x, y, z, r] of [[0, 0, 54, 13], [-7, 5, 59, 7], [6, -4, 60, 7.5], [3, 7, 58, 6.5], [-5, -6, 60, 6.5], [0, 0, 63, 7.5]]) ball([x, y, z], r, cotton);
  });
}
function fly(p, t, turn) {
  const [x, y, z] = p, flap = (t & 1) ? 2.8 : 0.6;
  xf([0, 0, 1], turn, p, null, () => {
    grp(() => {
      ell([x - 2, y, z], 3.4, 2.4, 2.4, body, (a) => (a < -0.2 && Math.floor(a * 5) & 1 ? ramp("#5a3020") : null));
      ball([x + 1.6, y, z + 0.4], 2.2, body);
    });
    for (const s of [-1, 1]) {
      ball([x + 2.8, y + s * 1.6, z + 1.2], 1.5, eye);
      ell([x - 2.5, y + s * 3.4, z + 1.6 + flap], 3.6, 2, 0.8, wing);
    }
  });
}
function build(t) {
  const a = TAU * t / N;
  fly([4 + Math.sin(a) * 4, 11 + Math.sin(2 * a) * 2, 36 + Math.sin(2 * a) * 5], t, 0.4 + Math.cos(a) * 0.5);
  fly([7 + Math.cos(a + 2) * 3, 7 + Math.sin(a + 2) * 5, 24 + Math.sin(a * 3) * 3], t + 1, -0.5 + Math.sin(a) * 0.6);
  fly([12 + Math.sin(a * 2 + 1) * 2, 1 + Math.cos(a) * 4, 45 + Math.cos(a + 1) * 3], t, 1.9 + Math.sin(a) * 0.5);
  // ふちと手前のガラスの反射
  const rim = [];
  for (let i = 0; i <= 24; i++) { const q = -0.75 + i / 24 * 3.1; rim.push([Math.cos(q) * R, Math.sin(q) * R, 52]); }
  chain(rim, 1.5, 1.5, glass, 0.8);
  const at = (q, z) => [Math.cos(q) * R, Math.sin(q) * R, z];
  line(at(2.0, 20), at(2.0, 46), "#ffffff", 60);
  line(at(1.86, 26), at(1.86, 42), "#ffffff", 60);
  line(at(-0.35, 18), at(-0.35, 30), "#e8f8ff", 60);
  for (let z = 22; z <= 46; z += 6) line(at(0.45, z), at(z % 12 === 10 ? 0.2 : 0.02, z), "#4a7ab0", 60);
  line(at(2.36, 4), at(2.36, 50), "#7aa8cc", 60);
  tw(t, 12, at(2.0, 49));
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return sci_drosophila_genetics_vial_iso;
},
function(){
const terr_beaver_dam_pond_iso = (() => {
// 枝と泥を積んで川を堰き止めたビーバーの堰　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 49.8, K = 0.596;
// 2:1アイソメ投影：sx = OX+(x-y)、sy = OY+(x+y)/2-z。視線は(1,1,1)方向で、交点の法線から面の明暗を決める。
const N = 48, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = SIZE;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(SIZE, SIZE);
const out = new Uint32Array(img.data.buffer);
const LEN = SIZE * SIZE;
const mk = () => ({ c: new Uint32Array(LEN), e: new Uint32Array(LEN), h: new Uint32Array(LEN), d: new Float32Array(LEN).fill(-1e9), id: new Int16Array(LEN), f: new Uint8Array(LEN) });
const base = mk(), cur = mk(), buf = new Uint32Array(LEN);
let T = base, ops = [], baseOps = null, baseId = 0, nid = 0, gid = 0, M = null, MT = [0, 0, 0];

function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const hex = h => pack(rgb(h));
function ramp(h, dk = 0.52) {
  const b = rgb(h), D = [46, 16, 62], L = [255, 248, 224];
  return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.27), mix(b, L, 0.62)].map(pack);
}
const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
const INK = hex("#251728"), WHITE = hex("#ffffff");
const LX = -0.257, LY = 0.514, LZ = 0.818;

function plot(i, dv, r, nx, ny, nz, id) {
  if (dv <= T.d[i]) return;
  const l = nx * LX + ny * LY + nz * LZ;
  T.d[i] = dv; T.id[i] = id; T.e[i] = r[0]; T.h[i] = r[4]; T.f[i] = nz > 0.85 ? 1 : 2;
  T.c[i] = r[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
}
const dir = v => M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v;
const wp = p => { if (!M) return p; const q = dir(p); return [q[0] + MT[0], q[1] + MT[1], q[2] + MT[2]]; };
const sxy = p => { const w = wp(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; };
function cast(c, R, fn) {
  const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]), rx = K * R * 1.42 + 1, ry = K * R * 1.23 + 1;
  const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(SIZE - 2, Math.ceil(bx + rx));
  const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(SIZE - 2, Math.ceil(by + ry));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
    fn(v + u * 0.5, v - u * 0.5, y * SIZE + x);
  }
}
const newId = () => gid || ++nid;
// 凸多面体。planes は [a,b,c,d]（a*x+b*y+c*z<=d）
function solid(planes, c, R, mat, pat) {
  const id = newId(), m = M, t = MT;
  const P = planes.map(p => { const n = dir([p[0], p[1], p[2]]); return [n[0], n[1], n[2], p[3] + (m ? n[0] * t[0] + n[1] * t[1] + n[2] * t[2] : 0)]; });
  cast(wp(c), R, (X, Y, i) => {
    let lo = -1e9, hi = 1e9, h = null;
    for (const p of P) {
      const den = p[0] + p[1] + p[2], num = p[3] - p[0] * X - p[1] * Y;
      if (den > 1e-9) { if (num / den < hi) { hi = num / den; h = p; } }
      else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
      else if (num < 0) return;
      if (hi < lo) return;
    }
    if (!h) return;
    const dv = X + Y + 3 * hi;
    if (dv <= T.d[i]) return;
    const l = Math.hypot(h[0], h[1], h[2]), nx = h[0] / l, ny = h[1] / l, nz = h[2] / l;
    let r = mat;
    if (pat) {
      let x = X + hi, y = Y + hi, z = hi;
      if (m) { const ax = x - t[0], ay = y - t[1], az = z - t[2]; x = m[0] * ax + m[3] * ay + m[6] * az; y = m[1] * ax + m[4] * ay + m[7] * az; z = m[2] * ax + m[5] * ay + m[8] * az; }
      r = pat(x, y, z, nz, nx, ny) || mat;
    }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
function box(cx, cy, cz, a, b, c, mat, pat) {
  solid([[1, 0, 0, cx + a], [-1, 0, 0, a - cx], [0, 1, 0, cy + b], [0, -1, 0, b - cy], [0, 0, 1, cz + c], [0, 0, -1, c - cz]], [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
}
// 多角形を押し出した角柱。ax: 0=z方向（点はxy）、1=y方向（点はxz）、2=x方向（点はyz）
function prism(ax, u0, u1, pts, mat, pat) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1, k = ax === 0 ? [0, 1, 2] : ax === 1 ? [0, 2, 1] : [1, 2, 0], pl = [];
  const put = (a, b, c, d) => { const p = [0, 0, 0, d]; p[k[0]] = a; p[k[1]] = b; p[k[2]] = c; pl.push(p); };
  let mx = 0, my = 0, R = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const a = s * (q[1] - p[1]) / l, b = -s * (q[0] - p[0]) / l;
    put(a, b, 0, a * p[0] + b * p[1]); mx += p[0] / pts.length; my += p[1] / pts.length;
  }
  put(0, 0, 1, u1); put(0, 0, -1, -u0);
  for (const p of pts) R = Math.max(R, Math.hypot(p[0] - mx, p[1] - my, (u1 - u0) / 2));
  const c = [0, 0, 0]; c[k[0]] = mx; c[k[1]] = my; c[k[2]] = (u0 + u1) / 2;
  solid(pl, c, R, mat, pat);
}
// 任意の向きの円柱・円すい台。wall で筒、back で奥の内側だけを描く
function rod(p, q, r0, r1, mat, pat, wall, back) {
  const id = newId(), a = wp(p), b = wp(q);
  let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(n[0], n[1], n[2]);
  n = [n[0] / L, n[1] / L, n[2] / L];
  let e = Math.abs(n[2]) > 0.95 ? [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]] : [-n[1], n[0], 0];
  const el = Math.hypot(e[0], e[1], e[2]);
  e = [e[0] / el, e[1] / el, e[2] / el];
  const g = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = (r1 - r0) / L, dn = n[0] + n[1] + n[2];
  cast([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(L / 2, Math.max(r0, r1)), (X, Y, i) => {
    const ux = X - a[0], uy = Y - a[1], uz = -a[2], un = ux * n[0] + uy * n[1] + uz * n[2];
    const vx = ux - un * n[0], vy = uy - un * n[1], vz = uz - un * n[2], dx = 1 - dn * n[0], dy = 1 - dn * n[1], dz = 1 - dn * n[2];
    let za = -1e9, zb = 1e9;
    if (Math.abs(dn) > 1e-6) { za = -un / dn; zb = (L - un) / dn; if (za > zb) { const w = za; za = zb; zb = w; } }
    else if (un < 0 || un > L) return;
    const solve = shrink => {
      const R0 = r0 + k * un - shrink, Rk = k * dn, A = dx * dx + dy * dy + dz * dz - Rk * Rk, B = vx * dx + vy * dy + vz * dz - R0 * Rk, C = vx * vx + vy * vy + vz * vz - R0 * R0, D = B * B - A * C;
      if (D < 0 || A < 1e-6) return null;
      const s = Math.sqrt(D);
      return [(-B - s) / A, (-B + s) / A];
    };
    const o = solve(0);
    if (!o) return;
    const lo = Math.max(o[0], za);
    let s, face = 0;
    if (back) { s = lo; if (s > zb || s > o[1]) return; face = 2; }
    else if (o[1] >= zb) {
      if (zb < lo) return;
      s = zb; face = 1;
      if (wall) {
        const px = vx + s * dx, py = vy + s * dy, pz = vz + s * dz, ri = r0 + k * (un + s * dn) - wall;
        if (px * px + py * py + pz * pz < ri * ri) { const q2 = solve(wall); if (!q2 || q2[0] < za) return; s = q2[0]; face = 2; }
      }
    } else { s = o[1]; if (s < lo) return; }
    const dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const t = un + s * dn, wx = vx + s * dx, wy = vy + s * dy, wz = vz + s * dz, rad = Math.hypot(wx, wy, wz) || 1;
    let nx, ny, nz;
    if (face === 1 || (face === 2 && back && s === za)) {
      const sg = face === 1 ? (dn > 0 ? 1 : -1) : (dn > 0 ? -1 : 1);
      nx = sg * n[0]; ny = sg * n[1]; nz = sg * n[2];
    } else {
      const sg = face === 2 ? -1 : 1;
      nx = sg * (wx / rad - k * n[0]); ny = sg * (wy / rad - k * n[1]); nz = sg * (wz / rad - k * n[2]);
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    let r = mat;
    if (pat) { r = pat(t, Math.atan2(wx * g[0] + wy * g[1] + wz * g[2], wx * e[0] + wy * e[1] + wz * e[2]), face, rad); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const cyl = (x, y, z0, z1, r0, r1, mat, pat, wall) => rod([x, y, z0], [x, y, z1], r0, r1, mat, pat, wall);
// 楕円体。pat には中心を原点にした単位球の座標が渡る
function ell(c, rx, ry, rz, mat, pat) {
  const id = newId(), w = wp(c), E = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])], R = [rx, ry, rz];
  const d = E.map((e, j) => (e[0] + e[1] + e[2]) / R[j]), A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  cast(w, Math.max(rx, ry, rz), (X, Y, i) => {
    const ox = X - w[0], oy = Y - w[1], oz = -w[2];
    const a = (ox * E[0][0] + oy * E[0][1] + oz * E[0][2]) / rx, b = (ox * E[1][0] + oy * E[1][1] + oz * E[1][2]) / ry, h = (ox * E[2][0] + oy * E[2][1] + oz * E[2][2]) / rz;
    const B = a * d[0] + b * d[1] + h * d[2], D = B * B - A * (a * a + b * b + h * h - 1);
    if (D < 0) return;
    const s = (-B + Math.sqrt(D)) / A, dv = X + Y + 3 * s;
    if (dv <= T.d[i]) return;
    const p = a + s * d[0], q = b + s * d[1], u = h + s * d[2];
    let nx = p / rx * E[0][0] + q / ry * E[1][0] + u / rz * E[2][0], ny = p / rx * E[0][1] + q / ry * E[1][1] + u / rz * E[2][1], nz = p / rx * E[0][2] + q / ry * E[1][2] + u / rz * E[2][2];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let r = mat;
    if (pat) { r = pat(p, q, u, nz); if (r === 0) return; r = r || mat; }
    plot(i, dv, r, nx, ny, nz, id);
  });
}
const ball = (c, r, mat, pat) => ell(c, r, r, r, mat, pat);
function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
// 点列に沿って球を並べた管
function chain(pts, r0, r1, mat, step) {
  const seg = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
  const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
  grp(() => {
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, f = j / n;
      ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * f, typeof mat === "function" ? mat(f, j) : mat);
    }
  });
}
// 曲面（布・帆・リボンなど）。fn(u,v) が空間の点を返す
function surf(nu, nv, fn, mat) {
  const id = newId();
  for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
    const u = a / nu, v = b / nv, p = wp(fn(u, v));
    const x = Math.floor(OX + K * (p[0] - p[1])), y = Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]));
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
    const i = y * SIZE + x, dv = p[0] + p[1] + p[2];
    if (dv <= T.d[i]) continue;
    const q = wp(fn(u + 0.004, v)), s = wp(fn(u, v + 0.004));
    let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
    const l = Math.hypot(nx, ny, nz) || 1, back = nx + ny + nz < 0, g = back ? -l : l;
    nx /= g; ny /= g; nz /= g;
    const r = typeof mat === "function" ? mat(u, v, back) : mat;
    if (r) plot(i, dv, r, nx, ny, nz, id);
  }
}
function rot(axis, a) {
  const l = Math.hypot(axis[0], axis[1], axis[2]), x = axis[0] / l, y = axis[1] / l, z = axis[2] / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
// pivot を中心に回して move だけずらした座標系で fn を描く（入れ子可）
function xf(axis, angle, pivot, move, fn) {
  const pm = M, pt = MT, R = rot(axis, angle), v = move || [0, 0, 0], p = pivot;
  const t = [p[0] - (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) + v[0], p[1] - (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) + v[1], p[2] - (R[6] * p[0] + R[7] * p[1] + R[8] * p[2]) + v[2]];
  const nt = wp(t);
  if (pm) {
    const C = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(pm[r * 3] * R[c] + pm[r * 3 + 1] * R[3 + c] + pm[r * 3 + 2] * R[6 + c]);
    M = C;
  } else M = R;
  MT = nt; fn(); M = pm; MT = pt;
}
// 上塗り：点・線・小さなドット絵・きらめき・煙
function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
const seen = (x, y, d, tol) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && (!cur.c[y * SIZE + x] || cur.d[y * SIZE + x] <= d + tol);
function line(p, q, c, tol = 2.5) {
  const a = sxy(p), b = sxy(q), col = hex(c);
  ops.push(() => {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      if (seen(x, y, a[2] + (b[2] - a[2]) * k / n, tol)) put(x, y, col);
    }
  });
}
const path = (pts, c, tol) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); };
const dot = (p, c, tol) => line(p, p, c, tol);
function stamp(p, rows, pal, tol = 4) {
  const a = sxy(p);
  ops.push(() => {
    const w = rows[0].length, h = rows.length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
      if (ch !== "." && seen(x, y, a[2], tol)) put(x, y, ch === "K" && !pal.K ? INK : hex(pal[ch]));
    }
  });
}
// 透明な所にだけ縁を付ける小物
function blob(cells, edge) {
  ops.push(() => {
    for (const q of cells) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = q[0] + d[0], y = q[1] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, edge);
    }
    for (const q of cells) put(q[0], q[1], q[2]);
  });
}
function star(p, r, c = "#ffd93d") {
  if (r < 1) return;
  const a = sxy(p), col = hex(c), cells = [[a[0], a[1], WHITE]];
  for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([a[0] + d[0] * k, a[1] + d[1] * k, k === 1 ? WHITE : col]);
  blob(cells, hex("#8a5a3c"));
}
// t が at から8コマの間だけ瞬く星
function tw(t, at, p, c) { const k = (t - at + N) % N; if (k < 10) star(p, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][k], c); }
function puff(p, r, c = "#f7f8ff", edge = "#9a92b8") {
  const a = sxy(p), cells = [], col = hex(c);
  for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) cells.push([a[0] + i, a[1] + j, col]);
  blob(cells, hex(edge));
}
// 画面上の点を1本の煙や水しぶきとして描く
function wisp(pts, c = "#f7f8ff", edge = "#9a92b8") {
  const col = hex(c), cells = [];
  for (let i = 1; i < pts.length; i++) {
    const a = sxy(pts[i - 1]), b = sxy(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), col]);
  }
  blob(cells, hex(edge));
}

let ready = false;
function render(t) {
  if (!ready) {
    ready = true; T = base; ops = []; nid = 0;
    still();
    baseOps = ops; baseId = nid;
  }
  cur.c.set(base.c); cur.e.set(base.e); cur.h.set(base.h); cur.d.set(base.d); cur.id.set(base.id); cur.f.set(base.f);
  T = cur; ops = baseOps.slice(); nid = baseId; gid = 0; M = null;
  build(t);
  buf.fill(0);
  const C = cur.c, D = cur.d, ID = cur.id, F = cur.f;
  for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!C[i]) continue;
    let c = C[i];
    // 上面と側面の稜線は明るく、手前の部品との境目は濃く
    if (F[i] === 1 && C[i + SIZE] && ID[i + SIZE] === ID[i] && F[i + SIZE] === 2 && Math.abs(D[i + SIZE] - D[i]) < 4) c = cur.h[i];
    for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (C[j] && ID[j] !== ID[i] && D[j] > D[i] + 3.4) { c = cur.e[i]; break; }
    buf[i] = c;
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (!C[i] && ((x > 0 && C[i - 1]) || (x < SIZE - 1 && C[i + 1]) || (y > 0 && C[i - SIZE]) || (y < SIZE - 1 && C[i + SIZE]))) buf[i] = INK;
  }
  for (const f of ops) f();
  out.set(buf);
  ctx.putImageData(img, 0, 0);
}

const soil = ramp("#8a5a32"), grass = ramp("#5cae3c"), water = ramp("#3aa0d8"), low = ramp("#48b4e0"), foam = ramp("#e8fbff", 0.18), bark = ramp("#8c5428"), barkD = ramp("#62381c"), wood = ramp("#dca860"), mud = ramp("#6a442c"), pine = ramp("#2c8a50"), stone = ramp("#9098a8"), fur = ramp("#a0602c"), muzzle = ramp("#d8a870"), black = flat("#2a1820");
const log = (p, q, r, c = bark) => rod(p, q, r, r, c, (s, a, face, rad) => (face === 1 ? (rad > r - 0.9 ? barkD : Math.floor(rad * 1.1) & 1 ? wood : ramp("#b8823c")) : Math.floor(a * 4 + s * 0.3) % 5 === 0 ? barkD : null));
function still() {
  for (const s of [-1, 1]) {
    box(s * 23, 0, 7, 5, 28, 7, soil, (x, y, z, nz) => (nz > 0.8 ? ((Math.floor(x * 0.9) * 7 + Math.floor(y * 0.7) * 13) % 11 === 0 ? ramp("#8cd04c") : grass) : z > 11.5 + Math.sin((x + y) * 0.9) ? grass : (Math.floor(x + y) * 5 + Math.floor(z) * 11) % 17 === 0 ? mud : null));
  }
  // 堰
  log([-21, -2, 12], [20, -1, 12], 3.4);
  log([-19, 4, 10.5], [21, 3, 11], 3.2, barkD);
  log([-20, 1, 16], [6, 2, 16.5], 3);
  log([-4, -2, 17], [21, 0, 16], 2.8);
  log([-16, -3, 19], [14, 2, 20.5], 2.4);
  log([-12, 5, 8], [-6, -8, 22], 1.5);
  log([10, 6, 8], [17, -7, 21], 1.4);
  log([2, 6, 9], [-3, -5, 24], 1.1);
  for (const [x, y, z, r] of [[-17, 3, 12, 3.6], [-8, 4, 13, 3], [15, 4, 12, 3.4], [18, -1, 14, 3], [3, -2, 14, 3.2]]) ball([x, y, z], r, mud);
  for (const [x, y] of [[-17, 20], [17, 14]]) ell([x, y, 9], 3.6, 3, 2.4, stone);
  // 針葉樹
  for (const [x, y, h] of [[-23, -20, 1], [-23, -6, 0.76], [23, -21, 0.9]]) {
    cyl(x, y, 13, 18, 1.5, 1.5, bark);
    grp(() => {
      cyl(x, y, 17, 17 + 11 * h, 7 * h + 0.5, 1, pine);
      cyl(x, y, 17 + 6 * h, 17 + 17 * h, 5.6 * h + 0.3, 0.8, pine);
      cyl(x, y, 17 + 12 * h, 17 + 23 * h, 4 * h + 0.3, 0.3, pine);
    });
  }
}
function build(t) {
  const p = t / N;
  box(0, -15, 6.5, 18, 13, 6.5, water, (x, y, z, nz) => {
    if (nz < 0.8) return ramp("#2a78b8");
    return Math.sin(x * 0.5 + y * 0.2 - TAU * p) * Math.sin(y * 0.8 + TAU * p * 2) > 0.7 ? ramp("#8cdcf4") : null;
  });
  box(0, 13, 4, 18, 15, 4, low, (x, y, z, nz) => {
    if (nz < 0.8) return z > 7 ? foam : Math.floor(x + z * 2) % 9 === 0 ? low : ramp("#2a78b8");
    const d = Math.hypot((x + 3) * 0.8, y - 7), r = (((d - p * 24) % 8) + 8) % 8;
    return r < 1.2 && d < 18 ? ramp("#9ce4f8") : null;
  });
  // すき間の小滝
  for (const [cx, w, z1] of [[-3, 4.4, 15], [9, 2.4, 13.5]]) {
    surf(24, 26, (u, v) => [cx + (u - 0.5) * w * (1 + v * 0.4), 4.5 + v * 4.5, 8 + (z1 - 8) * (1 - v * v)], (u, v) => {
      const k = (((v * 3 - p * 9 + Math.floor(u * 4) * 0.37) % 1) + 1) % 1;
      return k < 0.45 ? foam : ramp("#7cd0f0");
    });
    for (let i = 0; i < 4; i++) {
      const k = (p * 6 + i * 0.27) % 1;
      ball([cx + (i - 1.5) * w * 0.45, 9.5 + k * 2, 8.2 + Math.sin(k * Math.PI) * 2.6], 1.7 - k * 0.7, foam);
    }
  }
  // ビーバー
  const bob = Math.round(Math.sin(TAU * p * 2) * 1.2);
  ell([-10, -1, 23], 6.5, 5.5, 6, fur);
  ell([-17, -3, 19], 4, 6, 1.6, barkD, (a, b) => ((Math.floor(a * 4) + Math.floor(b * 4)) & 1 ? mud : null));
  grp(() => {
    ball([-9, 1, 31 + bob], 6, fur);
    ell([-8.6, 5.6, 29.5 + bob], 3.4, 2.6, 2.6, muzzle);
  });
  for (const x of [-13.5, -4.5]) ball([x, 0, 36 + bob], 2.1, fur);
  stamp([-8.6, 8.3, 30.6 + bob], ["KKK", ".K."], {}, 5);
  stamp([-8.6, 8.3, 28 + bob], ["WKW", "WKW"], { W: "#fff8e0" }, 6);
  for (const x of [-12, -5.4]) stamp([x, 5.6, 33 + bob], t > 40 && t < 43 ? ["KK"] : ["KW", "KK"], { W: "#ffffff" }, 6);
  for (const x of [-12.5, -6]) ball([x, 4.6, 22], 1.9, muzzle);
  tw(t, 14, [8, -18, 14]);
  tw(t, 36, [-10, -22, 14]);
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return terr_beaver_dam_pond_iso;
}
]);
