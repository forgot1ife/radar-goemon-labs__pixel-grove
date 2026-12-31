window.pixelBatch("8771-iso",[
function(){
const gui_auction_gavel_btn_iso = (() => {
// 競売で入札する木槌と金貨の入札ボタンUI　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40, OY = 48, K = 0.642;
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

const amber = ramp("#e8901c", 0.5), gold = ramp("#fcc838"), deepRed = ramp("#8c1c30", 0.5), panel = [deepRed[0], deepRed[0], deepRed[1], deepRed[2], deepRed[3]], panelL = ramp("#b83c3c"), wood = ramp("#b06830"), woodD = ramp("#74381c"), coin = ramp("#ffcc2c", 0.45), coinD = ramp("#d8901c");
const plate = (h, r) => {
  const p = [];
  for (let i = 0; i < 28; i++) {
    const a = (i + 0.5) / 28 * TAU, c = Math.cos(a), s = Math.sin(a);
    p.push([Math.sign(c) * (h - r) + c * r, Math.sign(s) * (h - r) + s * r]);
  }
  return p;
};
function still() {
  prism(0, 0, 4, plate(28, 7), ramp("#a85410"));
  prism(0, 4, 8, plate(28, 7), amber, (x, y, z, nz) => (nz > 0.8 ? gold : z > 6.6 ? gold : null));
  prism(0, 8, 9, plate(22.5, 5), panel, (x, y, z, nz) => (nz > 0.8 && x + y < -14 && (Math.floor(x - y) & 7) < 3 ? panelL : null));
  for (const [x, y] of [[-23.5, -23.5], [23.5, -23.5], [-23.5, 23.5], [23.5, 23.5]]) ball([x, y, 8], 2.2, gold);
  // 打ち台
  cyl(-9, 1, 9, 12, 9.4, 9, woodD);
  cyl(-9, 1, 12, 15, 7.6, 7.6, wood, (s, a, face, rad) => (face === 1 ? (Math.abs(rad - 4.5) < 0.6 ? woodD : null) : s < 1 ? gold : null));
}
function coinAt(x, y, z, turn) {
  xf([0, 0, 1], turn, [x, y, z], null, () => {
    rod([x, y - 1.6, z], [x, y + 1.6, z], 8, 8, coin, (s, a, face, rad) => {
      if (face !== 1) return Math.floor(a * 9) & 1 ? coinD : null;
      return rad > 6.4 ? null : rad > 5.2 ? coinD : null;
    });
    stamp([x, y + 2, z], ["..W..", "..Y..", "WYYYW", ".YYY.", ".Y.Y."], { Y: "#b86c10", W: "#b86c10" }, 4);
  });
}
function build(t) {
  const u = t % 24;
  // 振り上げ → こん → はね返り
  let a;
  if (u < 9) a = 0.35 + 0.4 * Math.sin(u / 9 * Math.PI / 2);
  else if (u < 12) a = 0.75 * (1 - Math.pow((u - 9) / 3, 2));
  else if (u < 17) a = 0.14 * Math.sin((u - 12) / 5 * Math.PI);
  else a = 0.35 * (1 - Math.cos((u - 17) / 7 * Math.PI)) / 2;
  const pivot = [20, 1, 21];
  xf([0, 1, 0], a, pivot, null, () => {
    rod([-9, 1, 21], [22, 1, 21], 2.4, 2.8, wood);
    rod([15, 1, 21], [23, 1, 21], 3.4, 3.4, woodD, (s) => (s < 1.4 ? gold : null));
    grp(() => {
      rod([-9, 1, 15], [-9, 1, 29], 6, 6, wood, (s, q, face, rad) => (face === 1 ? (Math.abs(rad - 3.4) < 0.6 ? woodD : null) : (s > 2 && s < 4.2) || (s > 9.8 && s < 12) ? gold : null));
    });
  });
  const hop = v => (v >= 12 && v < 22 ? Math.sin((v - 12) / 10 * Math.PI) : 0);
  coinAt(4, 22, 17.5 + hop(u) * 9, 0.25 * Math.sin(TAU * t / 24));
  coinAt(7, -19, 18.5 + hop((u + 21) % 24) * 8, -0.2);
  if (u >= 12 && u < 17) {
    const k = u - 12;
    for (const [dx, dz] of [[-1, 0.15], [-0.8, 0.8], [0.9, -0.05], [-0.75, -0.3]]) {
      const x = dx * 0.71, y = -dx * 0.71;
      line([-9 + x * (11 + k), 1 + y * (11 + k), 16 + dz * (11 + k)], [-9 + x * (15 + k * 1.6), 1 + y * (15 + k * 1.6), 16 + dz * (15 + k * 1.6)], k < 3 ? "#fff6c0" : "#ffd040", 60);
    }
  }
  tw(t, 15, [6, 23, 29]);
  tw(t, 34, [-22, 22, 16]);
  tw(t, 44, [22, -20, 18]);
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return gui_auction_gavel_btn_iso;
},
function(){
const veh_dutch_tjalk_sailboat_iso = (() => {
// 茶色の大きな帆と側面の水板が付く運河帆船　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 41.4, OY = 60.1, K = 0.694;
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

const water = ramp("#2f8ccc"), foam = ramp("#d8f4ff", 0.24), hull = ramp("#a85c28"), hullD = ramp("#6c341c"), deck = ramp("#e0b060"), green = ramp("#2c8c58"), yellow = ramp("#f4c434"), sail = ramp("#c4482c", 0.46), seam = ramp("#8c2c22"), mast = ramp("#8c5430"), board = ramp("#3c3048", 0.45), iron = ramp("#c8ccd8"), win = flat("#ffe080");
const outline = (k, w) => [[-25 * k, -7 * w], [-18 * k, -10.5 * w], [12 * k, -10.5 * w], [22 * k, -7 * w], [27 * k, 0], [22 * k, 7 * w], [12 * k, 10.5 * w], [-18 * k, 10.5 * w], [-25 * k, 7 * w]];
function still() {}
function build(t) {
  const p = t / N, bob = Math.sin(TAU * p) * 0.8;
  // 水面
  prism(0, 0, 4, [[-31, -10], [-22, -17], [20, -17], [32, -5], [32, 6], [20, 17], [-22, 17], [-31, 10]], water, (x, y, z, nz) => {
    if (nz < 0.8) return z > 2.8 ? foam : null;
    const w = Math.sin(x * 0.42 + y * 0.12 - TAU * p * 2) * Math.sin(y * 0.5 + TAU * p);
    return w > 0.7 ? ramp("#60b8e8") : Math.abs(y) > 10.5 && Math.abs(y) < 13 && Math.sin(x * 0.6 + TAU * p * 3) > 0.2 ? foam : null;
  });
  xf([1, 0, 0], 0.035 * Math.sin(TAU * p * 2), [0, 0, 8], [0, 0, bob], () => {
    prism(0, 4, 7, outline(0.86, 0.78), hullD);
    prism(0, 7, 10, outline(0.95, 0.94), hull, (x, y, z, nz) => (z < 8 ? hullD : null));
    prism(0, 10, 14, outline(1, 1), hull, (x, y, z, nz) => (nz > 0.8 ? deck : z > 12.6 ? yellow : z > 11.2 ? green : null));
    // 舵と船室
    box(-27, 0, 11, 1.2, 1.2, 6, hullD);
    rod([-27, 0, 17], [-19, 0, 20], 0.9, 0.9, mast);
    box(-16, 0, 17, 6, 7, 3, green, (x, y, z, nz) => (nz > 0.8 ? null : z > 15.6 && z < 18.6 && Math.floor(x + y + 40) % 5 < 2 ? win : null));
    box(-16, 0, 20.7, 6.8, 7.8, 0.8, deck);
    // 横流れ止めの水板
    prism(1, 11, 13, [[1, 14], [4, 15], [9, 6], [10, 1], [6, -1], [1, 1], [-1, 5]], board);
    ball([2.4, 13.4, 13.5], 1.5, iron);
    // 帆柱と帆
    rod([8, 0, 14], [8, 0, 66], 1.3, 0.9, mast);
    surf(58, 62, (u, v) => {
      const top = 58 - u * u * 0 + u * 5, x = 7 - u * (27 - v * v * 13), z = 22 + u * u * 2 + v * (top - 22 - u * u * 2);
      return [x, 0.6 + Math.sin(u * Math.PI * 0.85) * Math.sin(v * Math.PI * 0.9 + 0.2) * (6 + Math.sin(TAU * p * 2) * 1.6) + Math.sin(v * 9 + u * 6 - TAU * p * 3) * 0.35 * u, z];
    }, (u, v) => (Math.floor(u * 6 + 0.1) !== Math.floor(u * 6 + 0.19) ? seam : v < 0.03 || v > 0.965 ? seam : sail));
    rod([8, 0.5, 21.5], [-21, 0.5, 23.5], 1.1, 1.1, mast);
    rod([8, 0.5, 57.5], [-8, 0.5, 64], 1.1, 1.1, mast);
    surf(34, 46, (u, v) => {
      const a = [25, 0, 17], b = [9, 0, 54], c = [10, 0, 18];
      const q = [c[0] + (a[0] - c[0]) * u, c[1], c[2] + (a[2] - c[2]) * u];
      return [q[0] + (b[0] - q[0]) * v, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 4 + 0.4, q[2] + (b[2] - q[2]) * v];
    }, (u, v) => (u > 0.95 || v < 0.03 ? seam : sail));
    line([8, 0, 65], [27, 0, 15], "#4a2c20", 5);
    // 旗
    surf(22, 14, (u, v) => [8 - u * 12, Math.sin(u * 6 - TAU * p * 4) * 1.8 * u, 72 - v * 7 + Math.sin(u * 5 - TAU * p * 4) * u], (u, v) => (v < 0.34 ? ramp("#e03040") : v < 0.67 ? ramp("#f8f6f4", 0.25) : ramp("#2c50b8")));
    rod([8, 0, 65], [8, 0, 73], 0.7, 0.7, mast);
    for (const x of [-8, 3, 14]) ball([x, 10.6, 11.8], 1.1, iron);
  });
  for (let j = 0; j < 4; j++) {
    const k = (p * 4 + j / 4) % 1;
    for (const s of [-1, 1]) ell([28 - k * 16, s * (3 + k * 12), 4.6], 2.4 - k * 1.4, 1.8 - k, 1, foam);
  }
  tw(t, 12, [-22, 4, 58]);
  tw(t, 36, [24, -4, 40], "#8ae0ff");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return veh_dutch_tjalk_sailboat_iso;
},
function(){
const bld_swiss_salt_graduation_tower_iso = (() => {
// 小枝の壁を塩水が伝い落ちる木造の製塩塔　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 40.7, OY = 58.9, K = 0.687;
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

const wood = ramp("#b87838"), woodD = ramp("#7c4a24"), twig = ramp("#7a5028", 0.55), twigD = ramp("#4c2c1c", 0.45), twigL = ramp("#b08040"), salt = ramp("#e8dcc0", 0.3), roof = ramp("#a8482c"), roofD = ramp("#7c2c24"), brine = ramp("#4cb0d8"), stone = ramp("#9aa0ac");
// 小枝が斜めに重なった束
const brush = (a, z) => {
  const row = Math.floor(z / 4.2);
  const k = a + (row & 1 ? z * 0.9 : -z * 0.9) + Math.floor(Math.sin(a * 2.3 + row) * 2);
  const m = ((k % 3.6) + 3.6) % 3.6;
  const h = (Math.floor(a * 1.3) * 29 + Math.floor(z * 1.1) * 53) % 23;
  if (h === 0 || h === -7) return salt;
  return m < 1.2 ? twigD : m > 2.7 ? twigL : null;
};
function still() {
  box(0, 0, 2, 29, 13, 2, stone, (x, y, z, nz) => (nz > 0.8 ? ((Math.floor(x / 6) + Math.floor(y / 6)) & 1 ? ramp("#868c9a") : null) : null));
  grp(() => {
    for (const s of [-1, 1]) { box(0, s * 11, 6.4, 27.4, 1.4, 2.6, wood); box(s * 26, 0, 6.4, 1.4, 9.6, 2.6, wood); }
  });
  box(0, 0, 26, 22, 6, 20, twig, (x, y, z, nz, nx) => brush(nx > 0.8 ? y + 40 : x + 40, z));
  grp(() => {
    for (const x of [-23, -7.6, 7.6, 23]) for (const y of [-7.4, 7.4]) box(x, y, 26, 1.5, 1.5, 20, wood);
    for (const z of [26, 45]) { for (const y of [-7.4, 7.4]) box(0, y, z, 24.4, 1.5, 1.4, wood); for (const x of [-23, 23]) box(x, 0, z, 1.5, 7.4, 1.4, wood); }
  });
  box(0, 0, 47.6, 26, 9.4, 1.4, woodD);
  prism(2, -27, 27, [[-12, 49], [12, 49], [0, 60]], [roof[0], roof[0], roof[1], roof[2], roof[3]], (x, y, z) => ((z - 49) % 3.2 < 1 ? [roofD[0], roofD[0], roofD[0], roofD[1], roofD[2]] : null));
  rod([-27.5, 0, 60.2], [27.5, 0, 60.2], 1.5, 1.5, woodD);
}
function build(t) {
  const p = t / N;
  box(0, 0, 6, 24.6, 9.6, 1, brine, (x, y, z, nz) => (nz > 0.8 && Math.sin(x * 0.7 + TAU * p * 2) * Math.sin(y * 0.9 - TAU * p) > 0.6 ? ramp("#a8e4f4") : null));
  // 滴り落ちる塩水
  for (let i = 0; i < 18; i++) {
    const front = i < 14;
    const k = (p * (2 + (i % 3 === 0)) + i * 0.618) % 1;
    const z = 44 - k * k * 34;
    const at = dz => (front ? [-20 + (i * 2.93 + (i % 2)) % 40, 6.4, z + dz] : [22.4, -5 + (i - 14) * 3.3, z + dz]);
    dot(at(0), "#ffffff", 5);
    dot(at(1.4), "#c8f0ff", 5);
    if (k > 0.25) { dot(at(2.8), "#8cd0f0", 5); }
    if (k > 0.9) { const q = at(0); dot([q[0] - 1.6, q[1] + 1, 8.5], "#e8faff", 8); dot([q[0] + 1.6, q[1] - 1, 8.5], "#e8faff", 8); }
  }
  // 白い霧
  for (let i = 0; i < 4; i++) {
    const k = (p + i / 4) % 1;
    const x = [-27, -8, 28, 12][i] + Math.sin(TAU * k) * 2, y = [12, 16, 2, 15][i];
    const r = Math.sin(k * Math.PI) * 2.7, z = 7 + k * 22;
    if (r > 0.9) { puff([x, y, z], r, "#e8f6ff", "#86aac8"); puff([x + 2.6, y - 2.6, z - 1], r * 0.7, "#e8f6ff", "#86aac8"); puff([x - 0.6, y + 0.6, z + 0.6], r * 0.5, "#ffffff", "#e8f6ff"); }
  }
  tw(t, 8, [28, -6, 56]);
  tw(t, 30, [-27, 6, 54], "#8ae0ff");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return bld_swiss_salt_graduation_tower_iso;
},
function(){
const eq_cloud_feather_boots_iso = (() => {
// 踵に綿雲の羽飾りが浮かぶ空駆けの白靴　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 43.9, OY = 50.4, K = 0.773;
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

const white = ramp("#eef2fa", 0.36), sky = ramp("#54bcf0", 0.48), skyL = ramp("#a8e0fc", 0.34), skyD = ramp("#2c78c4"), silver = ramp("#c4d0e8", 0.45), silverL = ramp("#eef4ff", 0.3), gold = ramp("#f8c83c"), inner = ramp("#2c4874"), cloud = ramp("#f4f8ff", 0.24);
function wing(y, t, ph) {
  const flap = Math.sin(TAU * t / 24 + ph) * 0.22;
  xf([0, 1, 0], -flap, [-10, y, 12], null, () => {
    for (const [len, ang, z, m, dy] of [[11, 0.95, 16, silverL, 0], [10, 0.6, 12.5, silver, 0.8], [8.5, 0.25, 9.5, silverL, 1.6]]) {
      const c = [-10 - Math.cos(ang) * len * 0.82, y + dy, z - 2 + Math.sin(ang) * len * 0.82];
      xf([0, 1, 0], ang, c, null, () => ell(c, len, 1.8, 3.2, m, (a, b, u) => (Math.abs(u + 0.1) < 0.14 && a < 0.5 ? skyL : null)));
    }
    ball([-10, y + 1.5, 11], 2.4, gold);
  });
}
function boot(x, y, z, t, ph) {
  xf([0, 0, 1], 0, [0, 0, 0], [x, y, z], () => {
    // 靴底
    grp(() => chain([[-7, 0, 1.6], [3, 0, 1.6], [13, 0, 1.6]], 6.6, 5.8, sky, 0.8));
    grp(() => {
      chain([[-6, 0, 7], [2, 0, 7], [9, 0, 6.4], [13, 0, 5.6]], 6.8, 4.8, white, 0.8);
    });
    ell([14.5, 0, 5], 4.6, 5.2, 3.8, sky);
    cyl(-6, 0, 8, 24, 6.4, 7.4, white, (s, a, face, rad) => (face === 2 ? inner : face === 1 ? sky : s > 12.6 ? sky : s > 11.2 ? skyL : null), 1.8);
    cyl(-6, 0, 10, 17, 5.2, 5.2, inner);
    // 編み上げ紐
    for (let i = 0; i < 4; i++) {
      const zz = 11 + i * 3.2, r = 6.6 + (zz - 8) / 16;
      const q = a => [-6 + Math.cos(a) * (r + 0.3), Math.sin(a) * (r + 0.3), zz + (a - 0.45) * 2.6];
      line(q(0.05), q(0.85), "#2c78c4", 4);
      line([q(0.05)[0], q(0.05)[1], zz + 2.2], [q(0.85)[0], q(0.85)[1], zz - 0.6], "#2c78c4", 4);
      dot(q(0.05), "#ffd040", 4);
      dot(q(0.85), "#ffd040", 4);
    }
    wing(7.6, t, ph);
    // かかとの雲
    const puffy = Math.sin(TAU * t / 24 + ph + 1.5);
    grp(() => {
      for (const [cx, cy, cz, r] of [[-13, 4, 2.5, 4.6], [-17, 1, 4.5, 3.8], [-9, 8, 1, 3.6], [-15.5, 7, 0.5, 3]]) ball([cx, cy, cz + puffy * 0.6], r + puffy * 0.35, cloud);
    });
  });
}
function still() {}
function build(t) {
  const a = TAU * t / N * 2;
  boot(4, -13, 6 + Math.sin(a + 2.2) * 2.6, t, 2.2);
  boot(-2, 11, Math.sin(a) * 2.6, t, 0);
  // 足元の風の輪
  for (let i = 0; i < 3; i++) {
    const k = (t / 24 + i / 3) % 1, pts = [];
    const x = [-6, 8, 2][i], y = [12, 12, -10][i];
    for (let j = 0; j <= 8; j++) pts.push([x - 4 + j, y + 8 - j + Math.sin(j * 0.6) * 0.8, -6 - k * 4]);
    if (k < 0.7) wisp(pts, "#d8f2ff", "#6ca8d8");
  }
  tw(t, 4, [-24, 12, 30]);
  tw(t, 20, [20, -12, 34], "#8ad8ff");
  tw(t, 36, [18, 18, 14]);
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return eq_cloud_feather_boots_iso;
},
function(){
const nat_milkweed_pod_fluff_iso = (() => {
// 割れた緑の鞘から絹糸の綿毛が溢れるトウワタ実　12fps・48コマ（アイソメトリック立体）
const SIZE = 80, OX = 43, OY = 65.3, K = 0.756;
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

const green = ramp("#6cac38"), greenD = ramp("#447c2c"), greenL = ramp("#a4d050"), lining = ramp("#e4ecb0", 0.34), silk = ramp("#f0f2fc", 0.34), seed = ramp("#98582c"), seedD = ramp("#6c3820"), leaf = ramp("#4c9c40"), stem = ramp("#5c8830");
const C = [0, 0, 20];
// 左下の茎から右上へ伸びる実
const F = fn => xf([0, 0, 1], -Math.PI / 4, C, null, () => xf([0, 1, 0], -0.42, C, null, fn));
const half = u => 12.5 * Math.pow(Math.max(0, 1 - u * u), 0.62) * (1 - u * 0.12);
function still() {
  F(() => {
    surf(130, 150, (u, v) => {
      const s = u * 2 - 1, open = 1.22 * Math.pow(1 - s * s, 0.45);
      const q = Math.PI / 2 - 0.3 + open + v * (TAU - open * 2);
      const r = half(s);
      return [s * 28, Math.cos(q) * r, 20 + Math.sin(q) * r * 0.82 + s * s * s * 4];
    }, (u, v, back) => {
      if (back) return v < 0.04 || v > 0.96 ? greenL : lining;
      if (v < 0.035 || v > 0.965) return greenL;
      if ((Math.floor(u * 17) * 7 + Math.floor(v * 23) * 5) % 13 === 0) return greenL;
      return Math.abs(((v * 9) % 1) - 0.5) < 0.09 ? greenD : green;
    });
    chain([[-27, 0, 16], [-32, 0, 13], [-34, 2, 7]], 2.6, 1.8, stem, 0.8);
    chain([[26, 0, 24], [30, 0, 27]], 1.6, 0.8, stem, 0.6);
  });
  xf([0, 0, 1], 0.5, [-18, 20, 5], null, () => ell([-18, 20, 5], 13, 6.5, 1.8, leaf, (a, b) => (Math.abs(b) < 0.09 || Math.abs(Math.abs(b) - a * 0.55 - 0.3) < 0.08 ? greenL : null)));
}
function tuft(c, s, sway) {
  if (s < 0.3) return;
  const top = [c[0] + sway, c[1] - sway, c[2] + 4 * s];
  for (let i = 0; i < 9; i++) {
    const a = -0.35 + i / 8 * (Math.PI + 0.7), len = (i & 1 ? 9.5 : 7.5) * s;
    const end = [top[0] + Math.cos(a) * len * 0.71, top[1] - Math.cos(a) * len * 0.71, top[2] + Math.sin(a) * len];
    line(top, end, i & 1 ? "#8c90c0" : "#aab0d8", 80);
    dot(end, "#ffffff", 80);
  }
  line(c, top, "#8c90c0", 80);
  stamp(top, [".W.", "WWW", ".W."], { W: "#ffffff" }, 80);
  stamp(c, [".KK.", "KBBK", "KBDK", ".KK."], { B: "#b0683c", D: "#7c4424" }, 80);
}
function build(t) {
  const p = t / N;
  F(() => {
    grp(() => {
      for (let i = 0; i < 15; i++) {
        const s = -0.62 + i / 14 * 1.3, lift = Math.sin(TAU * p * 2 + i * 1.7) * 0.7;
        ball([s * 25, Math.sin(i * 2.1) * 4, 20 + half(s) * 0.34 + (i % 3) * 2 + lift], 5.2 * (1 - s * s * 0.5), silk);
      }
    });
    // 絹糸の筋と種
    for (let i = 0; i < 11; i++) {
      const x = -18 + i * 3.6, y = Math.sin(i * 2.7) * 5;
      path([[x - 6, y * 0.4, 24], [x, y, 31 + (i % 3)], [x + 6, y * 1.2, 32 + Math.sin(TAU * p * 2 + i) * 1.4]], "#b8bce0", 9);
    }
    for (const [x, y, z, a] of [[-13, 5, 30, 0.4], [-6, 6, 33, -0.3], [2, 7, 32, 0.6], [9, 5, 31, -0.5], [-1, 3, 36, 0.2], [13, 3, 29, 0.1]]) {
      xf([0, 1, 0], a, [x, y, z], null, () => ell([x, y, z], 3.2, 2.2, 1.5, seed, (u, v) => (Math.hypot(u, v) > 0.72 ? seedD : null)));
    }
  });
  // 一房ずつ風へ旅立つ綿毛
  for (let i = 0; i < 4; i++) {
    const k = (p + i / 4) % 1;
    const e = -3 + i * 2 + k * [20, 27, 14, 24][i] * (i & 1 ? -1 : 1) * 0.9;
    const z = 36 + k * [30, 24, 34, 18][i];
    const d = 6 - i * 3;
    tuft([(e + d) * 0.71, (d - e) * 0.71, z], Math.min(1, Math.sin(k * Math.PI) * 1.8), Math.sin(TAU * k * 2 + i) * 2.2);
  }
  tw(t, 10, [-20, 20, 40]);
  tw(t, 34, [22, -14, 14], "#a8e050");
}
return function(frame = 0) {
  render(((Math.floor(frame) % N) + N) % N);
  return canvas;
};
})();
return nat_milkweed_pod_fluff_iso;
},
function(){
const mon_mosaic_tile_gecko_iso = (() => {
  // 青白タイルの体を持つ壁這いのタイルヤモリ　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.932, OX = 37, OY = 41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const white = ramp("#eef1f4", 0.3), blue = ramp("#2f78c4"), navy = ramp("#1f4488"), aqua = ramp("#58c4d8"), gold = ramp("#f2c14e"), pink = ramp("#f29aa8"), shine = flat("#e8fbff");
  function build(t, S) {
    const w = Math.sin(t / 24 * Math.PI * 2), band = (t / 48) * 70 - 35;
    // 地中海の花タイル。光が尾へ順に流れる
    const tile = (x, y) => {
      const s = 6.4, i = Math.floor((x + 3.2) / s), j = Math.floor((y + 3.2) / s);
      const u = x + 3.2 - i * s - 3.2, v = y + 3.2 - j * s - 3.2;
      const lit = Math.abs(-y - band) < 3.2;
      if (Math.abs(u) > 2.6 || Math.abs(v) > 2.6) return white;
      const d = Math.abs(u) + Math.abs(v);
      if ((i + j) & 1) return d < 1.1 ? gold : d < 2.6 ? white : lit ? shine : blue;
      return d < 1.1 ? navy : (Math.abs(u) < 0.9 || Math.abs(v) < 0.9) ? (lit ? aqua : blue) : white;
    };
    const tail = [[0, -9, 4]];
    for (let k = 1; k <= 22; k++) {
      const a = k / 22, ang = -Math.PI / 2 + a * a * (5.6 + 0.5 * w), prev = tail[k - 1], step = 2.2 * (1 - a * 0.55);
      tail.push([prev[0] + Math.cos(ang) * step + w * 0.35 * a, prev[1] + Math.sin(ang) * step, 4 - 2 * a]);
    }
    S.chain(tail, 3.6, 1.2, blue, (x, y, z) => ((Math.floor((x * 0.8 - y) / 3.4 + 20 - t / 6) % 3 + 3) % 3 === 0) ? white : blue);
    for (const [sx, y0, fy] of [[-1, 7, 12], [1, 7, 12], [-1, -6, -11], [1, -6, -11]]) {
      const foot = [sx * 13, fy, 1.6];
      S.chain([[sx * 4, y0, 4], [sx * 10.5, y0 + (fy > 0 ? -0.5 : 0.5), 4], foot], 2.3, 1.7, aqua);
      S.grp(() => {
        for (const [ax, ay] of [[3, -2.4], [3.8, 0.8], [1.8, 3.4]]) {
          const tip = [foot[0] + sx * ax, foot[1] + ay * (fy > 0 ? 1 : -1), 1];
          S.chain([foot, tip], 1.1, 1, aqua); S.ball(tip, 1.5, pink);
        }
      });
    }
    S.ell(0, 0, 5, 7.6, 12, 5.2, white, tile);
    S.ln(() => {
      S.ell(0, 14, 6.8, 8.4, 7.6, 5.4, white, (x, y, z) => z < 5.6 ? white : tile(x, y - 14 + 0.2));
      for (const s of [-1, 1]) S.ball([s * 5.6, 15.5, 10.5], 3.4, gold);
    });
    const blink = t >= 33 && t < 36;
    for (const s of [-1, 1]) {
      S.stamp([s * 5.8 + 1.4, 17, 12.4], blink ? ["....", "KKKK", "...."] : [".KK.", "KWKK", "KKKK", ".KK."], { K: "#1c1430", W: "#ffffff" }, 6);
      S.stamp([s * 5 + 1, 20.5, 6.5], ["PP"], { P: "#ff8fa8" }, 8);
    }
    S.path([[-3, 21.4, 7], [0, 21.8, 6], [3.4, 21, 7]], hex("#1f4488"), 8);
    S.tw(t, 2, [3, 14, 13]); S.tw(t, 18, [2, 2, 11]); S.tw(t, 32, [-2, -10, 9]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_mosaic_tile_gecko_iso;
},
function(){
const char_ice_harvester_saw_iso = (() => {
  // 長い氷のこぎりで凍湖から氷を切り出す氷切り職人　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 1.061, OX = 41, OY = 52;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const coat = ramp("#c8323a"), fur = ramp("#f3e6d0", 0.3), skin = ramp("#f6c29c", 0.35), hat = ramp("#2f7d74"), boot = ramp("#5a3524"), pant = ramp("#39415e"), ice = ramp("#8fd4ee", 0.35), snow = ramp("#e8f2fa", 0.25), steel = ramp("#b8c4d4"), wood = ramp("#a8672f"), mitt = ramp("#6a3d28"), beard = ramp("#8a5a34");
  function build(t, S) {
    const a = t / 24 * Math.PI * 2, pull = Math.sin(a) * 3.4;
    S.zp(-4, 0, [[-17, -15], [17, -15], [19, 14], [-15, 17]], snow, (x, y, z, nz) => nz > 0.5 ? (Math.abs(x + y * 0.3 - 6) < 0.6 && y > -2 ? ice : snow) : ice);
    // 切り出した角氷
    S.box(9, -9, 6, 6, 6, 6, ice, (x, y, z, nz) => (Math.abs((x - 9) - (z - 6) - 2) < 1 || Math.abs((y + 9) - (z - 6) + 4) < 0.7) && nz < 0.5 ? snow : ice);
    S.path([[3, -3, 12], [15, -3, 12], [15, -3, 0]], hex("#e6fbff"), 2);
    S.path([[15, -3, 12], [15, -15, 12]], hex("#e6fbff"), 2);
    // 体
    S.box(-8, -1.5, 2.2, 3.4, 2.4, 2.2, boot); S.box(-8, 6, 2.2, 3.4, 2.4, 2.2, boot);
    S.box(-9, -1.5, 6, 2.4, 2.2, 2.4, pant); S.box(-9, 6, 6, 2.4, 2.2, 2.4, pant);
    S.cyl(-8, 2, 7, 20, 8, 5.6, coat, (x, y, z) => z < 9.2 ? fur : (z > 13 && z < 15 ? boot : (x > -4 && Math.abs(y - 2) < 0.8 ? fur : coat)));
    S.cyl(-8, 2, 19, 21.4, 5.8, 5.2, fur);
    S.ln(() => {
      S.ball([-7.2, 2.4, 26], 6.2, skin);
      S.ell(-6.2, 3.2, 23, 5.4, 5.4, 3.2, beard, (x, y, z) => (x + 6.2) + (y - 3.2) > -1 ? beard : null);
      S.ell(-8, 1.8, 30.4, 7, 7, 4.6, hat, (x, y, z) => z < 29 ? null : ((Math.floor((x - y) / 2) & 1) ? hat : coat));
      S.cyl(-8, 1.8, 28.4, 30.6, 6.9, 6.9, fur);
      S.ball([-8, 1.8, 36], 2.6, fur);
    });
    for (const d of [-1.8, 2.8]) S.stamp([-1.6 + (d > 0 ? -1.6 : 0.6), 4 + d * 0.8, 27], ["K", "K"], { K: "#251728" }, 6);
    S.stamp([-1, 5.4, 25], ["rr"], { r: "#e2766e" }, 7);
    // 長い氷のこぎり：柄を引くと刃ごと前後する
    const hx = 1 + pull * 0.45, hz = 19 + pull;
    const blade = (u) => [hx + u * 0.46, hz - u];
    S.ln(() => {
      S.yp(3.4, 4.6, [[hx - 2, hz], [hx + 3.4, hz], [hx + 15.4, Math.max(0, pull)], [hx + 7.6, Math.max(0, pull)]], steel,
        (x, y, z) => { const edge = x - (hx + (hz - z) * 0.46); const m = (((z - hz) % 4) + 4) % 4; if (edge > 2.6 + m * 0.7) return null; return edge < 0 ? snow : edge > 1.6 + m * 0.7 ? steel[0] : steel; });
      S.chain([[hx - 3.5, 4, hz - 0.5], [hx + 3.5, 4, hz + 2.6]], 1.5, 1.5, wood);
    });
    S.chain([[-8, 8, 18], [-4, 9, 14.5], [hx - 2.5, 4.8, hz]], 2.4, 2, coat);
    S.chain([[-7, -4, 18], [-1, -3, 17], [hx + 2, 3, hz + 2]], 2.4, 2, coat);
    S.ball([hx - 2.5, 4.6, hz], 2.4, mitt); S.ball([hx + 2.4, 3.6, hz + 2], 2.4, mitt);
    // 舞う氷の粉
    for (let k = 0; k < 9; k++) {
      const u = ((t + k * 8) % 24) / 24, ang = k * 2.4;
      const p = [11 + Math.cos(ang) * u * 9, 4 + Math.sin(ang) * u * 8, 1 + Math.sin(u * Math.PI) * (4 + k % 4)];
      if (u < 0.8) S.star(p, k % 3 === 0 ? 1 : 0, hex("#bfe8ff"));
      S.line(p, [p[0], p[1], p[2] + 0.4], hex("#ffffff"), 4, u < 0.5 ? 2 : 1);
    }
    S.tw(t, 6, [15, -6, 12]); S.tw(t, 30, [6, -3, 9]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_ice_harvester_saw_iso;
},
function(){
const tool_leather_edge_creaser_iso = (() => {
  // 革の縁へ美しい飾り溝を引く熱した真鍮念引き　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 1.014, OX = 45, OY = 55;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const leather = ramp("#b56a34"), edge = ramp("#7a3f22"), wood = ramp("#6e3620", 0.55), brass = ramp("#e2a83a"), stitch = flat("#f7e2b8"), groove = flat("#5a2a18"), hot = flat("#ffe9a0");
  function build(t, S) {
    const u = t / 48, go = u < 0.6 ? (1 - Math.cos(u / 0.6 * Math.PI)) / 2 : (1 + Math.cos((u - 0.6) / 0.4 * Math.PI)) / 2;
    const x = -10 + go * 20, lift = u < 0.6 ? 0 : Math.sin((u - 0.6) / 0.4 * Math.PI) * 3;
    // 革の端切れ。通ったところに飾り溝が残る
    S.zp(-3, 0, rrect(0, 4, 19, 11, 4), leather, (px, py, pz, nz) => {
      if (nz < 0.5) return edge;
      if (Math.abs(py - 9) < 0.7 || Math.abs(py - 12) < 0.7) return (py < 10.5 ? (px < x + 0.5 || u >= 0.6) : true) ? groove : leather;
      if (Math.abs(py + 3) < 0.7) return ((Math.floor(px / 2.4) & 1) ? stitch : leather);
      return ((Math.floor(px * 1.7) * 7 + Math.floor(py * 1.3) * 13) % 17 === 0) ? edge : leather;
    });
    const tip = [x, 9, 0.6 + lift], dir = [-0.36, -0.62, 0.7];
    const at = d => tip.map((v, i) => v + dir[i] * d);
    S.ln(() => {
      // 二股の真鍮ヘッド
      S.grp(() => {
        for (const s of [-1, 1]) S.chain([[tip[0] + s * 2.8, tip[1] - s * 1.4, tip[2] + 0.4], [at(3.5)[0] + s * 2.4, at(3.5)[1] - s * 1.2, at(3.5)[2]], at(6.5)], 1.1, 1.6, brass);
        S.chain([at(5), at(12)], 2.1, 1.7, brass);
      });
      S.chain([at(12), at(15)], 3.3, 3.3, brass, (px, py, pz) => brass);
      S.chain([at(16.4), at(19)], 2.8, 3.6, wood);
      S.chain([at(19), at(25), at(31)], 3.6, 5.4, wood);
      S.chain([at(31), at(34.5)], 5.4, 4, wood);
    });
    S.path([at(20), at(31)].map(p => [p[0] - 1.6, p[1] + 2.6, p[2] + 3]), hex("#d79a66"), 6);
    S.ball(at(37), 1.4, brass);
    // 温熱のきらめき
    for (let k = 0; k < 3; k++) {
      const v = ((t + k * 8) % 24) / 24;
      S.line([x + 4 + k * 2.4, 9 - k * 3, 3 + v * 9], [x + 4 + k * 2.4, 9 - k * 3, 4.6 + v * 9], hex(v < 0.5 ? "#ff9a3c" : "#ffd36a"), 20);
    }
    S.tw(t, 6, [x + 2, 11, 2]); S.tw(t, 22, at(13)); S.tw(t, 36, [x, 9, 6]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_leather_edge_creaser_iso;
},
function(){
const ui_sticky_drawer_slide_iso = (() => {
  // 画面の右端からすっと引き出すドロワーUI　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 1.273, OX = 39, OY = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const frame = ramp("#f2f4fa", 0.3), page = flat("#dfe6f4"), card = flat("#ffffff"), bar = flat("#b9c6e0"), accent = ramp("#2f7de8"), deep = ramp("#2458b8"), light = flat("#ffffff"), dim = flat("#aab6d2"), dimBar = flat("#8e9bbb"), dimCard = flat("#c3cde4"), coral = ramp("#ff7a6b"), mint = ramp("#4fd0a8");
  function build(t, S) {
    const e = v => v * v * (3 - 2 * v);
    const open = t < 6 ? 0 : t < 18 ? e((t - 6) / 12) : t < 32 ? 1 : t < 44 ? e(1 - (t - 32) / 12) : 0;
    const W = 19, H = 34, edgeX = W - 2.4 - open * 18;
    // 白い丸角の画面枠
    S.yp(-3, 0, rrect(0, H / 2, W, H / 2, 4), frame, (x, y, z, nz, i, nx, ny) => {
      if (y < -0.1) return frame;
      if (Math.abs(x) > W - 2.4 || z > H - 2.4 || z < 2.4) return frame;
      if (z > H - 7) { const d = x + W - 5; return (Math.hypot(d, z - H + 4.8) < 1.3) ? coral : (Math.hypot(d - 3.6, z - H + 4.8) < 1.3) ? mint : (open > 0.5 ? dim : card); }
      const shaded = open > 0.5;
      const tile = (z > 18 && z < 25 && Math.abs(x) < W - 5) || (z > 5 && z < 15 && Math.abs(Math.abs(x) - 7) < 5.4);
      if (tile) return ((z > 21 && z < 22.6 && x < 3) || (z > 9 && z < 10.6)) ? (shaded ? dimBar : bar) : (shaded ? dimCard : card);
      return shaded ? dim : page;
    });
    S.box(0, -1.5, -1.6, 6, 3, 1.4, frame);
    // 右端から滑り出る青いパネル
    if (open > 0.02) S.ln(() => {
      S.box((edgeX + W - 0.6) / 2, 2.6, H / 2 - 2.4, (W - 0.6 - edgeX) / 2, 1.2, H / 2 - 3.4, accent, (x, y, z, nz) => {
        const u = x - edgeX;
        if (y < 3) return deep;
        if (u < 1.1) return deep;
        for (let k = 0; k < 3; k++) {
          const zc = 22 - k * 6.4;
          if (Math.abs(z - zc) < 1.2 && u > 3.2 && u < (k === 1 ? 13 : 15.6)) return light;
        }
        return accent;
      });
    });
    const hx = edgeX - 0.5;
    S.ln(() => S.box(hx - 1.2, 3, 14, 1.5, 1.2, 4, open > 0.02 ? deep : accent));
    S.path([[hx - 0.6, 4.4, 15.6], [hx - 1.8, 4.4, 14], [hx - 0.6, 4.4, 12.4]], hex("#ffffff"), 8);
    if (open < 0.02 || open > 0.98) for (let k = 0; k < 3; k++) {
      const v = ((t + k * 4) % 12) / 12;
      if (v < 0.6) S.line([hx - 5 - k, 5, 18 - k * 4], [hx - 8 - k - v * 4, 5, 18 - k * 4], hex("#6ea8ff"), 30);
    }
    S.tw(t, 20, [W - 2, 3, H - 6]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_sticky_drawer_slide_iso;
},
function(){
const ani_rosy_maple_moth_iso = (() => {
  // 苺ピンクとレモン黄のふわふわモモイロヤママユ　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.946, OX = 40, OY = 55;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const pink = ramp("#ff6f9c", 0.4), yellow = ramp("#ffe45a", 0.35), cream = ramp("#fff3b0", 0.3), rose = ramp("#e8467e"), dark = ramp("#2a1c38", 0.5);
  function build(t, S) {
    const flap = Math.sin(t / 16 * Math.PI * 2), th = 0.18 + flap * 0.42, bob = -flap * 1.6;
    const root = [0, 0, 8 + bob];
    for (const s of [-1, 1]) {
      S.rot(mul(FACE, Ry(-s * th)), [0, 0, 0], root);
      const m = p => p.map(q => [q[0] * s, q[1]]);
      const wing = (x, y, cx, cy, R) => {
        const ax = x * s, d = Math.hypot(ax, y * 0.8), fz = ((Math.floor(ax * 1.3) + Math.floor(y * 1.9)) % 5 === 0);
        if (d < 8) return fz ? rose : pink;
        if (d < 17 + Math.sin(Math.atan2(y, ax) * 7)) return fz ? cream : yellow;
        return fz ? rose : pink;
      };
      // 前翅と後翅
      S.zp(0.2, 1.6, m([[1, -7], [8, -18], [19, -22], [25, -17], [23, -7], [13, -1], [2, 0]]), pink, wing);
      S.zp(-0.8, 0.4, m([[1, -1], [13, -1], [19, 6], [17, 14], [10, 17], [3, 11]]), yellow, (x, y) => {
        const d = Math.hypot(x * s - 2, y);
        return d > 15.5 ? pink : (d > 10 && d < 12 ? cream : yellow);
      });
      S.path([[s * 2, -5, 2], [s * 18, -19, 2]], hex("#ffb0c8"), 2);
      S.path([[s * 3, -3, 2], [s * 20, -10, 2]], hex("#e8a83a"), 2);
      S.end();
    }
    S.rot(FACE, [0, 0, 0], root);
    S.ln(() => {
      // ふわふわの胴と頭
      S.ell(0, 7, 1, 4.6, 8, 4.4, yellow, (x, y, z) => ((Math.floor(y / 2.6) & 1) ? cream : yellow));
      S.ell(0, -1, 3, 6.4, 6, 5.6, yellow);
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2;
        S.ball([Math.cos(a) * 5.6, -1 + Math.sin(a) * 4.8, 4], 1.8, k % 3 ? yellow : cream);
      }
      S.ell(0, -8, 5, 5.4, 4.6, 4.8, cream);
    });
    for (const s of [-1, 1]) {
      S.ln(() => S.ball([s * 4.4, -6, 6], 2.9, dark));
      S.stamp([s * 4.6 - 0.6, -4, 8], ["WW", "W."], { W: "#ffffff" }, 6);
      const wg = Math.sin(t / 24 * Math.PI * 2 + s) * 1.5;
      const tip = [s * (11 + wg), -19, 12 + wg];
      S.chain([[s * 2, -10, 9], [s * 6, -15, 12], tip], 0.9, 0.9, rose);
      for (let k = 1; k <= 3; k++) {
        const p = [s * 2 + (tip[0] - s * 2) * k / 3.4, -10 - 9 * k / 3.4, 9 + 3.4 * k / 3];
        S.path([p, [p[0] + s * 2.6, p[1] + 0.6, p[2]]], hex("#c23a6c"), 6);
      }
      S.chain([[s * 4, 2, 0], [s * 8, 5, -3]], 1.1, 1, rose);
    }
    S.stamp([0, -4.6, 3], ["P.P", ".P."], { P: "#d8466e" }, 8);
    S.end();
    S.tw(t, 4, [14, -20, 18]); S.tw(t, 28, [-18, 14, 16]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_rosy_maple_moth_iso;
}
]);
