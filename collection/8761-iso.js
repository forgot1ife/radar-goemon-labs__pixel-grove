window.pixelBatch("8761-iso",[
function(){
const bg_aurora_icebreaker_sea_iso = (() => {
// 緑の極光の下を砕氷船が進む夜の流氷海景　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 54, K = 0.596;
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

const sky = flat("#14163a"), skyL = flat("#1c2150"), frame = ramp("#3a3c6a"), sea = ramp("#1c3c70"), seaD = ramp("#122650"), ice = ramp("#dcecf8", 0.32), iceS = ramp("#9cc0e0", 0.36), red = ramp("#e0383a"), white = ramp("#eef0f6", 0.3), black = ramp("#2c2440"), win = flat("#ffd860"), foam = ramp("#e8fbff", 0.16);
const g1 = flat("#3affa0"), g2 = flat("#1fb884"), g3 = flat("#1e6a70"), vio = flat("#9a70d8");
const W = 27;
// 極光の帯：横位置uと高さz
const aurora = (u, z, p) => {
  const c1 = 27 + Math.sin(u * 0.15 + TAU * p) * 5 + Math.sin(u * 0.33 - TAU * p * 2) * 1.6;
  const d = z - c1;
  const streak = Math.floor(u * 0.6 + p * 12) % 3 === 0;
  if (d > -1.5 && d < 0.6) return g1;
  if (d >= 0.6 && d < (streak ? 9 : 5)) return d < 3 ? g2 : streak && d > 6 ? vio : g3;
  const c2 = 37 + Math.sin(u * 0.2 - TAU * p + 2) * 3;
  if (z > c2 && z < c2 + 1.4) return g2;
  if (z >= c2 + 1.4 && z < c2 + 4 && streak) return vio;
  if ((Math.floor(u) * 37 + Math.floor(z) * 91) % 101 === 0) return flat("#fff6d0");
  return z < 16 ? skyL : sky;
};
function still() {
  cyl(0, 0, 0, 0.1, 1, 1, sea);
}
function build(t) {
  const p = t / N;
  box(-W - 1.2, 0, 23, 1.2, W, 23, frame, (x, y, z, nz, nx) => (nx > 0.8 ? aurora(y + 80, z, p) : null));
  box(0, -W - 1.2, 23, W, 1.2, 23, frame, (x, y, z, nz, nx, ny) => (ny > 0.8 ? aurora(80 - x + 0.5, z, p) : null));
  box(0, 0, 3, W, W, 3, sea, (x, y, z, nz) => {
    if (nz < 0.8) return z > 4.6 ? iceS : seaD;
    return Math.sin(x * 0.33 - y * 0.2 + TAU * p * 2) * Math.sin(y * 0.6 + TAU * p) > 0.72 ? ramp("#3a70b0") : null;
  });
  // 流氷
  const floe = (pts, h) => prism(0, 6, 6 + h, pts, ice, (x, y, z, nz) => (nz < 0.8 ? iceS : null));
  floe([[-27, -27], [-10, -27], [-14, -18], [-24, -14], [-27, -16]], 3);
  floe([[-6, -25], [10, -27], [15, -18], [2, -14], [-7, -17]], 2.2);
  floe([[18, -27], [27, -27], [27, -13], [20, -15]], 3);
  floe([[-27, 16], [-16, 13], [-8, 20], [-13, 27], [-27, 27]], 2.6);
  floe([[-3, 19], [8, 16], [15, 22], [11, 27], [-4, 27]], 2);
  floe([[19, 14], [27, 11], [27, 22], [22, 23]], 2.6);
  floe([[-27, -8], [-22, -10], [-20, -2], [-24, 4], [-27, 3]], 1.8);
  ell([-17, -22, 10], 6, 4, 6, ice);
  // 砕氷船
  const bob = Math.sin(TAU * p * 2) * 0.6;
  xf([0, 1, 0], 0.02 * Math.sin(TAU * p * 2), [0, 0, 8], [0, 0, bob], () => {
    prism(0, 6, 9, [[-19, -7], [9, -7], [19, 0], [9, 7], [-19, 7]], black);
    prism(0, 9, 15, [[-21, -9], [10, -9], [23, 0], [10, 9], [-21, 9]], red, (x, y, z, nz) => (nz > 0.8 ? ramp("#a86850") : z > 13.4 ? white : null));
    const dk = (z0, z1) => (x, y, z, nz) => (nz > 0.8 ? ramp("#8a94b4") : z > z0 && z < z1 ? (Math.floor((x + y + 40) / 2.2) & 1 ? win : black) : null);
    box(-7, 0, 17.6, 7.5, 6, 2.6, white, dk(16.6, 19));
    box(-4, 0, 22.8, 4, 5, 2.6, white, dk(22, 24.6));
    box(-4, 0, 25.9, 4.8, 6, 0.6, black);
    cyl(-12.5, 0, 20, 34, 3.6, 3.2, red, (s) => (s > 11 ? black : s > 7.6 && s < 9.6 ? white : null));
    for (const [sx, sz] of [[0, 36], [-1.5, 39]]) ball([-13 + sx - ((t / 6 + sx) % 3), 0, sz + ((t / 8) % 2)], 1.8, ramp("#8890b0"));
    rod([-2, 0, 28], [-2, 0, 39], 0.8, 0.8, white);
    rod([-2, -4, 34], [-2, 4, 34], 0.6, 0.6, white);
    ball([-2, 0, 40], 1.6, t % 12 < 6 ? flat("#ff4050") : flat("#8a1c30"));
    ball([8, 0, 17.6], 2.6, win);
  });
  // サーチライト
  const sw = Math.sin(TAU * p) * 4;
  for (const [dy, dz, c] of [[-1.5, 1, "#fff3a0"], [1.5, 0, "#ffe070"], [0, 0.5, "#fffbe0"]]) {
    for (let k = 3; k < 17; k++) if ((k + Math.floor(t / 2) * 3) % 4 !== 0) dot([9 + k, sw * k / 16 + dy * k / 3.5, 17.6 + bob + dz * k / 5 - k * 0.22], c, 6);
  }
  // 船首の波紋
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
    const k = (p * 4 + j / 3) % 1;
    const x = 21 - k * 30, y = s * (4 + k * 13);
    ell([x, y, 6.4], 2.6 - k * 1.2, 1.6, 0.9, foam);
  }
  tw(t, 10, [-27, 8, 40], "#ffe890");
  tw(t, 34, [10, -27, 43], "#bfe8ff");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return bg_aurora_icebreaker_sea_iso;
},
function(){
const sport_kyudo_yugake_glove_iso = (() => {
// 和弓を引く茶色い鹿革の三つ弽ゆがけ手袋　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 42.7, OY = 57.9, K = 0.895;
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

const hide = ramp("#c88440"), hideL = ramp("#e0a860"), hideD = ramp("#8a4c24"), palm = ramp("#a86430"), cord = ramp("#7a3ab8"), cordL = ramp("#a868e0"), stitch = "#5a2c18", ivory = ramp("#f4e4c0", 0.34);
const F = (fn) => xf([0, 0, 1], -Math.PI / 4, [0, 0, 0], null, fn);
const braid = (f, j) => (j % 3 === 0 ? cordL : cord);
const ring = (z, rx, ry) => { const p = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU; p.push([Math.cos(a) * rx, Math.sin(a) * ry, z + Math.sin(a * 2) * 0.4]); } return p; };
function still() {
  F(() => {
    // 手首の筒
    prism(0, 0, 17, ring(0, 13, 9).slice(0, 28).map(p => [p[0], p[1]]), hide, (x, y, z, nz) => (nz > 0.8 ? hideD : z < 2.4 ? hideD : z < 3.6 ? hideL : null));
    ell([1, 0, 25], 13, 8, 12, hide, (a, b, c) => (b > 0 && c < 0.1 && a > -0.3 && a < 0.6 ? palm : null));
    // 人差し指と中指
    chain([[-1, 0, 29], [-3, 0, 41], [-3.5, 0, 52]], 4.8, 3.8, hide, 0.8);
    chain([[8, 0, 28], [9.5, 0, 40], [9.5, 0, 50]], 4.6, 3.7, hide, 0.8);
    // 固く太い親指（帽子）
    chain([[-7, 3, 18], [-13, 4, 25], [-17, 4, 36]], 6.2, 4.6, hideL, 0.8);
    ball([-17.2, 4, 37], 4.2, hideD);
    chain([[-10, 7, 17], [-4, 8, 22], [-7, 7, 31]], 1.5, 1.2, hideD, 0.6);
    // 縫い目
    path([[-1.6, 4.8, 31], [-3.2, 4.3, 42], [-3.5, 3.9, 50]], stitch, 3);
    path([[8.6, 4.6, 30], [9.6, 4, 40], [9.5, 3.7, 48]], stitch, 3);
    path([[3, 7.6, 34], [3, 8, 24], [5, 8, 17]], stitch, 3);
    for (const [x, z] of [[-3, 41], [9.5, 39]]) path([[x - 3, 3.8, z + 1], [x, 4.8, z], [x + 3, 3.8, z + 1]], "#7a3c1c", 3);
    for (let x = -10; x <= 10; x += 4) dot([x, 9 * Math.sqrt(1 - x * x / 169) + 0.3, 3], "#fff0c8", 3);
  });
}
function build(t) {
  const s = Math.sin(TAU * t / 24), c = Math.cos(TAU * t / 24);
  F(() => {
    chain(ring(12, 13.6, 9.6), 1.9, 1.9, braid, 0.9);
    chain(ring(15.8, 13.6, 9.6), 1.9, 1.9, braid, 0.9);
    ball([-7, 9, 14], 3.3, cord);
    ball([-7, 11.5, 14.5], 1.8, ivory);
    // 垂れて揺れる紐の先
    chain([[-8, 10, 13], [-15, 11, 9], [-19 + s * 2, 11, 3], [-22 + s * 4, 11, -2 + c]], 1.7, 1.5, braid, 0.9);
    chain([[-6, 10, 12], [-8 + s, 12, 6], [-9 + s * 2.6, 12, -1]], 1.7, 1.5, braid, 0.9);
    for (const [x, z] of [[-22 + s * 4, -2 + c], [-9 + s * 2.6, -1]]) { ball([x, 11.5, z - 1.5], 2.4, ivory); ball([x, 11.5, z - 4], 1.8, cordL); }
  });
  // 鹿革の艶が流れる
  const g = (t % 48) / 48;
  if (g < 0.5) F(() => {
    const z = 20 + g * 60;
    dot([-3.5 + 1.5, 4.6, z], "#ffe8b8", 4);
    dot([-3.5 + 1.5, 4.6, z + 1.4], "#fff6dc", 4);
    dot([8 + 2, 4.4, z - 6], "#ffe8b8", 4);
  });
  tw(t, 8, [15, -15, 48]);
  tw(t, 30, [-14, 14, 46]);
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return sport_kyudo_yugake_glove_iso;
},
function(){
const cloth_medieval_turnshoe_poulaine_iso = (() => {
// つま先が長く尖った中世の深緑とがり靴　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 35.5, OY = 50.6, K = 0.819;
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

const green = ramp("#2e7a48"), greenD = ramp("#1c5238"), greenL = ramp("#4c9c5c"), sole = ramp("#7a4a2c"), gold = ramp("#f4c63c"), dark = ramp("#152a24"), lining = ramp("#a8763c");
function shoe(y0, dz) {
  grp(() => {
    // 靴底と甲
    chain([[-16, y0, 3.2], [-6, y0, 2.8], [8, y0, 2.8], [17, y0, 3.4], [23, y0, 7], [26, y0, 13]], 3.2, 1, sole, 0.7);
  });
  grp(() => {
    ell([-13, y0, 9], 9, 8, 7.6, green);
    chain([[-10, y0, 9.5], [-1, y0, 9], [6, y0, 7.6]], 8, 6.2, green, 0.8);
    chain([[6, y0, 7.6], [13, y0, 6.6], [19, y0, 7.6], [23.5, y0, 11], [25.5, y0, 16], [24, y0, 19.5]], 6, 1.2, green, 0.6);
  });
  cyl(-13, y0, 9, 20, 7.6, 8.6, green, (s, a, face, rad) => (face === 2 ? lining : face === 1 ? greenL : s > 8.8 ? greenL : null), 2);
  cyl(-13, y0, 9, 14, 6.6, 6.6, dark);
  // 甲の切り替えと金の留め具
  const band = [];
  for (let i = 0; i <= 14; i++) { const a = -0.4 + i / 14 * (Math.PI + 0.8); band.push([-1, y0 + Math.cos(a) * 8, 9 + Math.sin(a) * 8]); }
  chain(band, 1.3, 1.3, lining, 0.7);
  box(0.4, y0 + 4, 16.4, 1.4, 2.8, 1, gold);
  path([[3, y0 + 2.6, 15], [11, y0 + 1.6, 12], [17, y0 + 0.8, 12]], "#6ab870", 3);
}
function still() {
  shoe(-11, 0);
  shoe(10, 0);
}
function bell(y0, t, ph) {
  const sw = Math.sin(TAU * t / 24 + ph);
  const x = 24 + sw * 3.4, z = 13 + Math.abs(sw) * 0.8;
  line([24, y0, 19], [x, y0, z + 3], "#8a5a20", 6);
  grp(() => {
    ball([x, y0, z], 3.8, gold);
    ball([x, y0, z + 3.4], 1.5, gold);
  });
  stamp([x + 2.2, y0 + 2.2, z - 0.6], ["K.K", ".K.", "..."], { K: "#7a4a14" }, 5);
  stamp([x, y0 + 1, z + 2.4], ["W"], { W: "#fffbe0" }, 6);
  if (Math.abs(sw) > 0.9) {
    const s = sw > 0 ? 1 : -1;
    for (const k of [0, 3]) line([x + s * (5 + k * 0.4), y0, z + 2 - k], [x + s * (7 + k * 0.4), y0, z + 3.4 - k * 1.6], "#e8a820", 40);
  }
}
function build(t) {
  bell(-11, t, 1.4);
  bell(10, t, 0);
  tw(t, 8, [25, 10, 24]);
  tw(t, 28, [-20, 4, 26], "#8affc0");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return cloth_medieval_turnshoe_poulaine_iso;
},
function(){
const drink_french_diabolo_menthe_iso = (() => {
// 深い翠のミントと白レモネードの仏炭酸杯　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 43.8, OY = 65.7, K = 0.756;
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

const tones = ["#0d6a4c", "#12905c", "#22b46c", "#52d088", "#8ee4ac", "#c2f2d2"].map(h => ramp(h, 0.34));
const glass = ramp("#d4eef4", 0.24), glassD = ramp("#98c8d8", 0.34), ice = ramp("#d8fbee", 0.22), leaf = ramp("#2c9a3c"), vein = ramp("#8cd860"), red = ramp("#e83a4a"), white = ramp("#f6f4f0", 0.3);
const rad = z => 14.5 + z * 0.075;
const at = (a, z, k = 0) => [Math.cos(a) * (rad(z) + k), Math.sin(a) * (rad(z) + k), z];
function still() {
  cyl(0, 0, 0, 5, rad(0) - 0.8, rad(5), glassD);
  cyl(0, 0, 5, 48, rad(5), rad(48), tones[2], (s, a, face, r) => {
    if (face === 1) return r > rad(48) - 1.6 ? tones[4] : tones[5];
    const d = s / 43 * 5.6 + Math.sin(a * 3) * 0.35;
    const i = Math.floor(d + ((Math.floor(s) + Math.floor(a * 14)) & 1 ? 0.22 : -0.22));
    return tones[Math.max(0, Math.min(5, i))];
  });
  rod([0, 0, 48], [0, 0, 61], rad(48), rad(61), glass, (s, a) => (Math.abs(a - 2.9) < 0.12 ? glassD : null), 0, true);
}
function cube(c, a, r) {
  xf([0.4, 0.2, 1], a, c, null, () => box(c[0], c[1], c[2], r, r, r, ice, (x, y, z) => (Math.abs(x - c[0]) > r - 1 && Math.abs(y - c[1]) > r - 1 ? white : null)));
}
function build(t) {
  const p = t / N, bob = Math.sin(TAU * p * 2);
  cube([-5, 4, 49.5 + bob * 0.8], 0.5 + bob * 0.08, 4.6);
  cube([5, -5, 49 - bob * 0.8], 1.3, 4.4);
  // ストロー
  rod([-1, 1, 30], [9, -10, 76], 1.8, 1.8, white, (s) => (Math.floor(s / 4) % 2 ? red : null));
  // ふち
  const rim = [];
  for (let i = 0; i <= 26; i++) { const a = -0.85 + i / 26 * 3.3; rim.push(at(a, 61)); }
  chain(rim, 1.3, 1.3, glass, 0.7);
  // ミントの葉
  for (const [a, tilt, len, z] of [[2.35, -0.5, 7.5, 63], [2.7, 0.3, 6.5, 66], [1.95, -0.9, 5.5, 62]]) {
    const c = at(a, z, 1);
    xf([1, -1, 0], tilt + Math.sin(TAU * p) * 0.08, c, null, () => xf([0, 0, 1], a, c, null, () => ell(c, len, len * 0.6, 1.6, leaf, (u, v, w) => (w > 0.2 && (Math.abs(v) < 0.12 || Math.abs(Math.abs(v) - u * 0.5 - 0.2) < 0.08) ? vein : null))));
  }
  // 昇る炭酸の泡
  for (let i = 0; i < 16; i++) {
    const k = (p * (i % 3 === 0 ? 3 : 2) + i * 0.618) % 1;
    const z = 9 + k * 38, a = -0.3 + ((i * 0.371) % 1) * 2.1 + Math.sin(k * 12 + i) * 0.05;
    const q = at(a, z, 0.3);
    if (i % 4 === 0) stamp(q, [".K.", "K.K", ".K."], { K: "#f0fff6" }, 3);
    else if (i % 4 === 1) stamp(q, ["WW", "WW"], { W: "#e8fff0" }, 3);
    else dot(q, "#ffffff", 3);
  }
  line(at(2.05, 10), at(2.05, 45), "#eafff4", 4);
  line(at(1.9, 20), at(1.9, 34), "#eafff4", 4);
  line(at(-0.35, 14), at(-0.35, 56), "#d4f8e8", 8);
  line(at(2.05, 50), at(2.05, 59), "#ffffff", 40);
  tw(t, 6, at(0.3, 57, 7));
  tw(t, 28, at(2.4, 30, 7), "#8affc8");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return drink_french_diabolo_menthe_iso;
},
function(){
const toy_felt_finger_theater_box_iso = (() => {
// 小さな舞台箱から動物指人形が覗く劇場玩具　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 39.6, OY = 61.2, K = 0.756;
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

const wood = ramp("#c8843c"), woodD = ramp("#8a5228"), red = ramp("#d42c3c"), redD = ramp("#9a1c38"), gold = ramp("#f8c838"), night = ramp("#2a2458", 0.4), bear = ramp("#b87438"), muzzle = ramp("#f0d0a0"), bunny = ramp("#f4eee8", 0.3), pink = ramp("#f48aa8"), green = ramp("#38a878"), blue = ramp("#3a7ad0");
function still() {
  box(0, 0, 8, 25, 8, 8, wood, (x, y, z, nz) => (nz > 0.8 ? ((x + y * 3 + 90) % 8 < 1 ? woodD : null) : z > 13.6 ? gold : z < 2 ? woodD : y > 7 && Math.abs(Math.abs(x) - 17) < 4 && Math.abs(z - 8) < 3.4 ? woodD : null));
  box(0, -6.8, 33, 24, 1.2, 17, night, (x, y, z) => ((Math.floor(x) * 31 + Math.floor(z) * 17) % 47 === 0 ? gold : null));
  for (const s of [-1, 1]) box(s * 23.2, 0, 33, 1.8, 8, 17, wood, (x, y, z, nz, nx) => (nx > 0.8 ? (Math.abs(y) > 5.6 || Math.abs(z - 33) > 14.4 ? woodD : null) : null));
  box(0, 0, 52, 26, 9, 2.6, wood, (x, y, z, nz) => (nz > 0.8 ? woodD : z > 53.4 ? gold : null));
  prism(2, -23, 23, [[-7.5, 54.6], [7.5, 54.6], [0, 59.5]], [redD[0], redD[0], redD[0], redD[1], redD[2]], (x) => (Math.floor((x + 50) / 6) % 2 ? [red[0], red[0], red[1], red[2], red[3]] : null));
  ball([0, 0, 62], 3.2, gold);
  // 幕（ひだ）
  for (const s of [-1, 1]) surf(40, 80, (u, v) => {
    const w = 6.5 - 3.5 * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.62);
    return [s * (21.6 - u * w), 7 + Math.sin(u * Math.PI * 4) * 1.1, 50 - v * 34];
  }, (u, v) => (v > 0.6 && v < 0.67 ? gold : Math.sin(u * Math.PI * 4) < -0.3 ? redD : red));
  surf(140, 18, (u, v) => [-22 + u * 44, 9, 50 - v * (2.6 + 2.6 * Math.abs(Math.sin(u * Math.PI * 7)))], (u, v) => (v > 0.76 ? gold : Math.floor(u * 14) % 2 ? redD : red));
  stamp([0, 8.6, 7.4], ["...K...", "..KYK..", "KKKYKKK", "KYYWYYK", ".KYYYK.", ".KYKYK.", ".KK.KK."], { Y: "#ffd23c", W: "#fff6c0" }, 6);
}
const face = (p, blink) => {
  stamp([p[0] - 2.8, p[1], p[2] + 1], blink ? ["KK"] : ["WK", "KK"], { W: "#ffffff" }, 7);
  stamp([p[0] + 2.8, p[1], p[2] + 1], blink ? ["KK"] : ["WK", "KK"], { W: "#ffffff" }, 7);
};
function build(t) {
  const up = k => Math.max(0, Math.sin(TAU * t / 24 + k));
  // くま
  let z = 17 + up(0) * 7, x = -11;
  cyl(x, 3, 12, z + 4, 5.4, 4.2, green);
  for (const s of [-1, 1]) ball([x + s * 6, 5, z + 1 + up(0) * 2], 2.4, bear);
  grp(() => {
    ball([x, 3, z + 10], 7.4, bear);
    for (const s of [-1, 1]) ball([x + s * 6, 2, z + 16], 3, bear);
  });
  for (const s of [-1, 1]) ball([x + s * 6, 4.4, z + 16.4], 1.5, muzzle);
  ell([x, 9.4, z + 7.6], 3.6, 2.4, 2.8, muzzle);
  face([x, 10.2, z + 10.6], t > 30 && t < 34);
  stamp([x, 12, z + 8], ["KKK", ".K.", "K.K"], {}, 6);
  // うさぎ
  z = 17 + up(Math.PI) * 7; x = 9;
  cyl(x, 3, 12, z + 4, 5, 3.8, blue);
  for (const s of [-1, 1]) ball([x + s * 5.4, 5, z + 1 + up(Math.PI) * 2], 2.2, bunny);
  grp(() => {
    ball([x, 3, z + 9.5], 6.6, bunny);
    for (const s of [-1, 1]) ell([x + s * 3.2, 2, z + 20], 2.3, 2, 6.6, bunny);
  });
  for (const s of [-1, 1]) ell([x + s * 3.2, 3.6, z + 20], 1.1, 1.1, 4.6, pink);
  face([x, 9.6, z + 10.4], t > 8 && t < 12);
  stamp([x, 10, z + 7.4], ["PP", "K.", ".K"], { P: "#f05a8a" }, 6);
  for (const s of [-1, 1]) ball([x + s * 3.8, 8.2, z + 7.6], 1.1, pink);
  tw(t, 5, [-25, 9, 60]);
  tw(t, 27, [25, -9, 58], "#ff9ac0");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return toy_felt_finger_theater_box_iso;
},
function(){
const deco_portuguese_rooster_statue_iso = (() => {
// 漆黒の体に赤青の花模様が映える幸運の雄鶏像　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 37.1, OY = 60.2, K = 0.84;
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

const lac = ramp("#2e2a48", 0.6), lacL = ramp("#4a4670"), red = ramp("#e0303c"), yellow = ramp("#fcc42c"), blue = ramp("#2c6ad8"), white = ramp("#f6f2ea", 0.3), green = ramp("#2c9c6c"), greenD = ramp("#1c6c50");
const F = fn => xf([0, 0, 1], 2.18, [0, 0, 0], null, fn);
const heart = [".KK.KK.", "KRRKRRK", "KRWRRRK", "KRRRRRK", ".KRRRK.", "..KRK..", "...K..."];
const flower = [".Y.Y.", "YYWYY", ".WRW.", "YYWYY", ".Y.Y."];
function still() {
  // 台座
  cyl(0, 0, 0, 5, 17, 16, green, (s, a, face, rad) => (face === 0 ? (Math.floor(a * 5) % 3 === 0 && s > 1.4 && s < 3.8 ? yellow : s < 1.2 ? greenD : null) : rad > 13 && rad < 14.6 ? white : null));
  F(() => {
    for (const y of [-4, 4]) {
      rod([1, y, 5], [0, y, 17], 1.6, 1.6, yellow);
      for (const dx of [-3, 4.5]) chain([[1, y, 6], [1 + dx, y + (dx > 0 ? 0 : 1), 5.6]], 1.3, 1, yellow);
    }
    // 尾羽
    const feather = (y, top, len, r, c) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push([-8 - len * Math.sin(k * Math.PI * 0.62), y, 24 + top * Math.sin(k * Math.PI * 0.72)]); }
      chain(pts, r, 1.2, c, 0.7);
    };
    feather(3, 29, 16, 3.6, lac);
    feather(0, 26, 19, 3.6, blue);
    feather(-2, 20, 21, 3.4, lacL);
    feather(-3, 15, 21, 3, red);
    feather(-4, 9, 19, 2.8, lac);
    grp(() => {
      ell([0, 0, 24], 14, 9.6, 11, lac);
      chain([[6, 0, 27], [10, 0, 34], [11.5, 0, 42]], 7.4, 4.6, lac, 0.8);
      ball([12.5, 0, 44], 6, lac);
    });
    // 首の点描
    for (const [x, z] of [[11, 36], [9, 33], [13, 33], [11, 30], [8, 37]]) stamp([x, -6.4, z], ["Y"], { Y: "#fcc42c" }, 7);
    ell([-2.5, -8.8, 24], 8.5, 2.6, 6, blue, (p, q, u) => (u > 0.45 ? red : u > 0.1 ? null : u > -0.3 ? white : u > -0.65 ? yellow : red));
    // とさかと肉ひげ
    grp(() => {
      for (const [x, z, r] of [[8.5, 49.5, 3], [11.5, 52, 3.4], [15, 52, 3.2], [17.5, 49, 2.6]]) ball([x, 0, z], r, red);
      box(13, 0, 49, 5, 1.6, 2, red);
    });
    ell([17, 0, 37], 2.4, 2, 4.4, red);
    rod([17, 0, 44], [25.5, 0, 41.5], 2.8, 0.3, yellow);
    rod([17, 0, 41.6], [22, 0, 40], 1.6, 0.3, ramp("#e89818"));
    stamp([8.8, -8, 27], heart, { R: "#e8303c", W: "#ffd0d0" }, 9);
    stamp([0.5, -10, 29.5], flower, { Y: "#fcc42c", W: "#f8f6f0", R: "#e8303c" }, 9);
    stamp([-8, -8, 19.5], flower, { Y: "#3ac0e0", W: "#f8f6f0", R: "#fcc42c" }, 9);
    stamp([2, -9.4, 16.5], heart, { R: "#fcc42c", W: "#fff6c0" }, 9);
    for (const [x, z] of [[-9, 27], [-4, 31], [6, 20], [9, 21], [-2, 16]]) stamp([x, -9, z], ["W"], { W: "#f8f6f0" }, 9);
  });
}
function build(t) {
  F(() => {
    stamp([14, -6.4, 45], t > 38 && t < 42 ? ["...", "KKK", "..."] : [".YY.", "YKKY", "YKWY", ".YY."], { Y: "#fcc42c", W: "#ffffff" }, 8);
    // 艶が背中をすべる
    const k = (t % 24) / 24;
    if (k < 0.75) {
      const a = -1.1 + k * 2.6;
      for (let j = 0; j < 4; j++) dot([14 * Math.sin(a + j * 0.05) * 0.8, -6.2 - j * 0.5, 24 + 11 * Math.cos(a) * 0.72 - j * 1.5], j < 2 ? "#ffffff" : "#b8b0e8", 7);
    }
    tw(t, 6, [15, -3, 54]);
    tw(t, 30, [-24, -3, 50], "#7ad8ff");
  });
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return deco_portuguese_rooster_statue_iso;
},
function(){
const mat_raw_copper_foil_tape_iso = (() => {
// ステンドグラスを巻く赤銅色の細い銅箔巻　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 34.7, OY = 56.8, K = 0.958;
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

const copper = ramp("#cc6a38", 0.56), copperL = ramp("#ee9c5c"), copperD = ramp("#98421f"), shine = flat("#ffdcb0"), shine2 = flat("#fff4dc"), paper = ramp("#f4f0e8", 0.34), paperD = ramp("#c8beb0"), back = ramp("#b87850");
const CZ = 23, R = 22;
function still() {}
function build(t) {
  const p = t / N, phase = -0.6 + TAU * p;
  const near = (a, b) => Math.abs(((a - b) % TAU + TAU * 1.5) % TAU - Math.PI);
  // 巻かれた銅箔（中央は紙芯の穴）
  rod([0, -7, CZ], [0, 7, CZ], R, R, copper, (s, a, face, rad) => {
    if (face === 1) {
      const d = near(a, phase);
      if (d < 0.13 && rad > 11.5) return shine2;
      if (d < 0.34 && rad > 10.5) return shine;
      if (rad > R - 1.3) return copperL;
      return (rad + Math.sin(a * 2) * 0.25) % 2.6 < 0.9 ? copperD : rad < 13 ? copperD : null;
    }
    if (face === 0) {
      const g = Math.floor((s + 0.2) % 5);
      const d = near(a, phase);
      if (d < 0.1) return shine2;
      if (d < 0.3) return shine;
      return g === 0 ? copperL : null;
    }
    return copperD;
  }, 11.6);
  rod([0, -8, CZ], [0, 8, CZ], 11.6, 11.6, paper, (s, a, face, rad) => {
    if (face === 1) return rad > 10 ? paperD : Math.abs(rad - 8.4) < 0.5 ? paperD : null;
    return face === 2 ? paperD : null;
  }, 5);
  // 芯の印が少し回る
  const q = -1.9 + Math.sin(TAU * p) * 1.3;
  stamp([Math.cos(q) * 9, 8.2, CZ + Math.sin(q) * 9], ["RR", "RR"], { R: "#e0503c" }, 5);
  // めくれた先端
  const flap = Math.sin(TAU * p * 2);
  const tail = u => {
    if (u < 0.55) return [u * 46, 1.2];
    const k = (u - 0.55) / 0.45, a = k * (3.4 + flap * 0.35), r = 8;
    return [25.3 + Math.sin(a) * r * (1 - k * 0.2), 1.2 + (1 - Math.cos(a)) * r * (1 - k * 0.2)];
  };
  surf(170, 34, (u, v) => { const c = tail(u); return [c[0], -7 + v * 14, c[1]]; }, (u, v, under) => {
    if (v < 0.07 || v > 0.93) return copperL;
    const g = (((u * 1.6 - p * 2) % 1) + 1) % 1;
    if (g < 0.07) return shine;
    return u > 0.66 ? (under ? copper : back) : copper;
  });
  tw(t, 2, [-17, 8, 39], "#ffc080");
  tw(t, 18, [30, 7, 20]);
  tw(t, 34, [14, -8, 44], "#ffc080");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return mat_raw_copper_foil_tape_iso;
},
function(){
const inst_orchestra_wind_machine_iso = (() => {
// 布と木車輪を擦って嵐音を出す風音発生器　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 37.2, OY = 55.6, K = 0.708;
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

const wood = ramp("#a8642c"), woodD = ramp("#6c3a1c"), slat = ramp("#c88840"), gap = ramp("#48281c", 0.4), canvasC = ramp("#efe2bc", 0.4), seam = ramp("#cdb886"), iron = ramp("#6a6a88"), red = ramp("#c8343c");
const CZ = 27, R = 17;
function still() {
  // 台枠
  grp(() => {
    for (const x of [-19, 19]) {
      rod([x, -17, 2], [x, 0, CZ], 2.4, 2.4, wood);
      rod([x, 17, 2], [x, 0, CZ], 2.4, 2.4, wood);
      box(x, 0, 2.2, 2.8, 21, 2.2, woodD);
      rod([x, -10, 12], [x, 10, 12], 1.4, 1.4, woodD);
    }
    rod([-19, 14, 4], [19, 14, 4], 1.8, 1.8, wood);
    rod([-19, -14, 4], [19, -14, 4], 1.8, 1.8, wood);
  });
}
function build(t) {
  const p = t / N, turn = TAU * p * 2;
  rod([-15, 0, CZ], [15, 0, CZ], R - 1.5, R - 1.5, gap);
  // 回る羽根板
  for (let k = 0; k < 14; k++) {
    const a = k * TAU / 14 + turn * 0.5;
    const y = Math.cos(a) * (R - 1), z = CZ + Math.sin(a) * (R - 1);
    rod([-14, y, z], [14, y, z], 1.7, 1.7, slat);
  }
  // 両側の車輪
  for (const x of [-15.5, 13.5]) rod([x, 0, CZ], [x + 2, 0, CZ], R + 1, R + 1, wood, (s, a, face, rad) => {
    if (face !== 1) return null;
    if (rad > R - 2.2) return slat;
    if (rad < 4) return woodD;
    const w = (((a - turn * 0.5) % (TAU / 7)) + TAU) % (TAU / 7);
    return w * rad < 3 ? slat : gap;
  });
  // 上に掛けた帆布（震える）
  surf(70, 100, (u, v) => {
    const x = -12 + u * 24;
    const q = 0.5 + v * 3.0, shake = Math.sin(u * 9 + v * 14 - TAU * p * 8) * 0.55 * Math.sin(v * Math.PI);
    const r = R + 3.6 + shake;
    if (q <= Math.PI) return [x, Math.cos(q) * r, CZ + Math.sin(q) * r];
    return [x, -r, CZ - (q - Math.PI) * 20];
  }, (u, v) => (u < 0.06 || u > 0.94 || v < 0.035 ? seam : Math.abs(u - 0.33) < 0.018 || Math.abs(u - 0.67) < 0.018 ? seam : canvasC));
  // ハンドル
  rod([15, 0, CZ], [23, 0, CZ], 2, 2, iron);
  const hy = Math.cos(-turn) * 10, hz = CZ + Math.sin(-turn) * 10;
  rod([22.5, 0, CZ], [22.5, hy, hz], 1.6, 1.6, iron);
  rod([22.5, hy, hz], [30, hy, hz], 2.4, 2.4, red);
  ball([23, 0, CZ], 3, iron);
  // 生まれる風の線
  for (const [x, y, z, off] of [[-7, -6, 50, 0], [6, -10, 47, 0.5]]) {
    const k = (p * 2 + off) % 1, pts = [];
    if (k > 0.85) continue;
    for (let i = 0; i <= 18; i++) {
      const s = i / 18, c = s > 0.62 ? (s - 0.62) / 0.38 * TAU * 0.8 : 0;
      const e = Math.min(s, 0.62) * 22 + Math.sin(c) * 4 + k * 13 - 4;
      pts.push([x + e * 0.71, y - e * 0.71, z + (1 - Math.cos(c)) * 3 + Math.sin(s * 5) * 0.8 + k * 3]);
    }
    wisp(pts.slice(Math.floor(k * 6)), "#ffffff", "#8a8ab8");
  }
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return inst_orchestra_wind_machine_iso;
},
function(){
const daily_enamel_compost_caddy_iso = (() => {
// 取っ手と蓋が付いたミント色の卓上生ごみ缶　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 63.9, K = 0.782;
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

const mint = ramp("#88d8bc", 0.46), mintD = ramp("#4ca890"), rim = ramp("#d8f8ec", 0.3), steel = ramp("#a8b4c8"), wood = ramp("#c08448"), leaf = ramp("#2c9c48"), dark = ramp("#28443c"), peel = ramp("#f49c2c"), white = flat("#ffffff");
const R = 18;
const P = (e, f, z) => [(e + f) * Math.SQRT1_2, (f - e) * Math.SQRT1_2, z];
function still() {
  cyl(0, 0, 0, 4, R - 1.4, R - 0.6, mintD);
  cyl(0, 0, 3, 34, R - 0.8, R + 0.8, mint, (s, a, face, rad) => (face === 1 ? (rad > R - 1.2 ? rim : dark) : s > 29 ? rim : s > 27.4 ? mintD : Math.abs(a - 2.02) < 0.1 && s > 4 ? white : Math.abs(a - 1.82) < 0.04 && s > 8 && s < 24 ? white : null));
  for (const e of [-1, 1]) { ball(P(e * (R + 0.6), 0, 27), 3.2, steel); }
  // 生ごみ（葉と皮）
  ball([4, 2, 33.5], 4.4, leaf);
  ball([-5, 4, 33], 3.6, peel);
  ball([1, -6, 33.5], 3.8, ramp("#d8cc80"));
  // 葉の紋章
  const q = P(0, R + 0.6, 15);
  stamp(q, [
    "........KKK",
    "....KKKKGGK",
    "..KKGGGGLGK",
    ".KGGGGGLGGK",
    ".KGGGGLGGGK",
    "KGGGLLGGGK.",
    "KGGLGGGGK..",
    "KGLGGGKK...",
    ".LKKKK.....",
    "L.........."
  ], { G: "#2c9c48", L: "#c8f49c" }, 8);
}
function build(t) {
  const p = t / N;
  const open = Math.max(0, Math.sin(TAU * p * 2)) * (p < 0.5 ? 1 : 0.55);
  // ふた（奥の端を軸にぱかっと開く）
  xf([1, -1, 0], -open * 0.55, P(0, -R, 34), null, () => {
    cyl(0, 0, 34.5, 37.5, R + 1.8, R + 1.8, mint, (s, a, face) => (face === 0 && s > 1.6 ? rim : null));
    grp(() => ell([0, 0, 37], R - 0.5, R - 0.5, 8, mint, (a, b, c) => {
      if (c < 0) return 0;
      const x = a * R, y = b * R;
      for (let i = 0; i < 6; i++) if (Math.hypot(x - 8.5 * Math.cos(i * TAU / 6 + 0.3), y - 8.5 * Math.sin(i * TAU / 6 + 0.3)) < 1.5) return dark;
      return Math.hypot(a + 0.25, b - 0.5) < 0.16 ? rim : null;
    }));
    cyl(0, 0, 44, 46.5, 2.4, 2.4, steel);
    ball([0, 0, 48.5], 3.8, wood);
  });
  // 持ち手（後ろへ倒れた針金と木のにぎり）
  const bail = [];
  for (let i = 0; i <= 24; i++) {
    const a = -Math.PI / 2 + i / 24 * Math.PI;
    bail.push(P(Math.sin(a) * (R + 2), -Math.cos(a) * 14, 27 + Math.cos(a) * 34));
  }
  chain(bail, 1.2, 1.2, steel, 0.6);
  rod(P(-7, -13.4, 60), P(7, -13.4, 60), 3, 3, wood, (s, a, face) => (face === 0 && (s < 1.6 || s > 12.4) ? steel : null));
  tw(t, 7, P(-12, R, 26));
  tw(t, 31, P(17, 6, 46), "#8affd8");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return daily_enamel_compost_caddy_iso;
},
function(){
const fx_golden_wheat_wind_iso = (() => {
// 黄金色の稲穂粒と光の帯が波打つ豊穣風効果　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 39.6, OY = 62.8, K = 0.747;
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

const gold = ramp("#f4b41c", 0.45), goldL = ramp("#ffd444", 0.4), goldD = ramp("#d08410", 0.45), grain = ramp("#f8c838", 0.55), cream = flat("#fff4b8"), white = flat("#fffce8");
const P = (e, f, z) => [(e + f) * Math.SQRT1_2, (f - e) * Math.SQRT1_2, z];
// S字の風の通り道（s=0が左、1が右）
const way = (s, lift, depth, p) => {
  const w = Math.sin(s * TAU * 1.4 - p * TAU) * 1.8;
  return P(-31 + s * 62, depth + Math.cos(s * TAU) * 9, 33 + lift - Math.sin(s * TAU) * 16 + w);
};
function still() {}
function ribbon(lift, depth, wide, p, shift, main) {
  surf(main ? 120 : 92, main ? 22 : 8, (u, v) => {
    const w = (Math.pow(Math.sin(u * Math.PI), 0.6) * wide + 0.4) * (v - 0.5);
    const tw1 = Math.sin(u * TAU - p * TAU + shift) * 0.9;
    const c = way(u, lift, depth, p);
    return [c[0] + Math.sin(tw1) * w * 0.6, c[1] + Math.sin(tw1) * w * 0.6, c[2] + Math.cos(tw1) * w];
  }, (u, v) => {
    const k = (((u * 3 - p * 3 + v * 0.35 + shift) % 1) + 1) % 1;
    if (main && Math.abs(v - 0.5) < 0.1) return k < 0.3 ? white : cream;
    if (k < 0.16) return cream;
    return v < 0.2 ? goldD : v > 0.8 ? goldL : gold;
  });
}
function ear(c, ang, size) {
  if (size < 0.35) return;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const at = (along, side) => {
    const e = (ca * along - sa * side) * size, z = (sa * along + ca * side) * size;
    return [c[0] + e * 0.71, c[1] - e * 0.71, c[2] + z];
  };
  chain([at(-10, 0), at(6, 0)], 0.8, 0.8, goldD, 0.6);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) ball(at(-3 + i * 3.6, s * 2.5), 2.3 * size, i % 2 ? goldL : grain);
  ball(at(8.4, 0), 2.4 * size, goldL);
  line(at(8, 0), at(13, 1.6), "#e8a010", 6);
  line(at(5, 2.5), at(10, 5.5), "#e8a010", 6);
}
function build(t) {
  const p = t / N;
  ribbon(0, 0, 13, p, 0, true);
  ribbon(-14, 6, 5, p, 0.45, false);
  ribbon(14, -6, 4, p, 0.7, false);
  // 風に乗る穂
  for (let i = 0; i < 4; i++) {
    const s = (i / 4 + p) % 1;
    const side = i % 2 ? 1 : -1;
    const c = way(s, side * 10, side * -5 + 6, p);
    ear(c, Math.atan(-Math.cos(s * TAU) * 1.4) + Math.sin(TAU * p * 2 + i) * 0.25, Math.min(1, Math.sin(s * Math.PI) * 1.8));
  }
  // こぼれる穂粒
  for (let i = 0; i < 9; i++) {
    const s = (i * 0.111 + p) % 1;
    const c = way(s, Math.sin(i * 2.4 + TAU * p * 2) * 13, 10 + (i % 3) * 3, p);
    const g = Math.min(1, Math.sin(s * Math.PI) * 2);
    if (g > 0.3) xf([1, 1, 0], i + TAU * p * (i % 2 ? 1 : -1), c, null, () => ell(c, 1.7 * g, 1.7 * g, 3 * g, grain));
  }
  // 地面に広がる祝福の輪
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU + p * TAU / 26 * 3, r = 19 + Math.sin(TAU * p * 2) * 2;
    if (i % 2 === 0) dot([Math.cos(a) * r, Math.sin(a) * r, 3], "#e8a010", 80);
    else dot([Math.cos(a) * r, Math.sin(a) * r, 3], "#ffd850", 80);
  }
  tw(t, 1, P(-23, 6, 52));
  tw(t, 13, P(20, 6, 48), "#ffb020");
  tw(t, 25, P(-13, 12, 11), "#ffb020");
  tw(t, 37, P(27, 2, 22));
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return fx_golden_wheat_wind_iso;
}
]);
