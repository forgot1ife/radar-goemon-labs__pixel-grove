window.pixelBatch("9931-iso",[
function(){
const street_coin_locker_iso = (() => {
  // 駅のコインロッカー　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 62, K = 0.95;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const blue = ramp("#6cc4ee", 0.5), blueLt = ramp("#93d7f6", 0.42), blueDk = ramp("#3f8fc0", 0.5), gap = ramp("#2c5a86"), steel = ramp("#c9d0e4", 0.55);
  const slit = flat("#2f6794"), plate = flat("#f4f8ff"), plateInk = flat("#5a6a92"), off = flat("#3ecf82"), gold = ramp("#f2c443", 0.55), tag = ramp("#f0674a", 0.5), foot = ramp("#55587a");
  const LAMP = ["#a8142f", "#d01e3c", "#f02c48", "#ff4d5e"];

  function still() {
    for (const [x, y] of [[-18, -5], [18, -5], [-18, 5], [18, 5]]) box(x - 2, x + 2, y - 2, y + 2, 0, 4, foot);
  }
  function build(t) {
    const lamp = Math.min(3, Math.floor((0.5 - 0.5 * Math.cos(t * Math.PI / 12)) * 4));
    front(() => prism(0, 4, 41, rrect(0, 0, 21, 8, 1.2, 2), blue, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9) {
        const u = x + 19.5, v = z - 6;
        if (u < 0 || u >= 39 || v < 0 || v >= 33) return blueDk;
        const c = Math.floor(u / 13), r = Math.floor(v / 16.5), du = u - c * 13, dv = v - r * 16.5;
        if (du < 0.9 || du > 12.1 || dv < 0.9 || dv > 15.6) return gap;
        if (dv > 14.4 || du < 2) return blueLt;
        if (du > 3 && du < 9 && (Math.abs(dv - 12) < 0.55 || Math.abs(dv - 9.8) < 0.55)) return slit;
        if (du > 3 && du < 8 && dv > 5.4 && dv < 8) return du > 4 && du < 7 && Math.abs(dv - 6.7) < 0.5 ? plateInk : plate;
        const lit = c === 1 && r === 1;
        if (du > 8 && du < 11.6 && dv > 9.8 && dv < 13.8) return lit ? flat(LAMP[lamp]) : off;
        if (du > 9.4 && du < 11.2 && dv > 4 && dv < 8.4) return dv > 6 && dv < 7.4 && du > 10 && du < 10.8 ? gap : steel;
        const d = u + v * 0.8 - (mod(t * 1.6, 77) - 6);
        return d > 0 && d < 3 ? blueLt : blue;
      }
      if (nx > 0.9) {
        if (y > -5.5 && y < 5.5 && z > 8 && z < 37) return Math.abs(y) > 4.6 || z < 9 || z > 36 ? blueDk : z > 28 && z < 33 && mod(z, 2.4) < 1 ? gap : blue;
        return blue;
      }
      return blue;
    }));
    front(() => prism(0, 41, 45, rrect(0, 0, 22.5, 9.5, 1.5, 2), blueLt, (x, y, z, nx, ny) => (z < 42.2 ? blueDk : blueLt), 1.4));
    // 使用中の扉で揺れる鍵
    const a = 0.38 * Math.sin(t * Math.PI / 12), P = [3.8, 9.4, 28];
    front(() => pivot(rotXZ(a), P, () => {
      grp(() => {
        for (let i = 0; i < 12; i++) {
          const q = i / 12 * Math.PI * 2;
          ball(P[0] + Math.cos(q) * 2.1, P[1] + 0.5, P[2] - 1.8 + Math.sin(q) * 2.1, 0.85, 0.85, 0.85, gold);
        }
      }, true);
      box(P[0] - 0.7, P[0] + 0.7, P[1], P[1] + 1.1, P[2] - 10.5, P[2] - 3.6, gold);
      box(P[0] + 0.7, P[0] + 2.6, P[1], P[1] + 1.1, P[2] - 10.2, P[2] - 9, gold);
      box(P[0] + 0.7, P[0] + 2, P[1], P[1] + 1.1, P[2] - 8.2, P[2] - 7.1, gold);
      prism(1, P[1] + 1.1, P[1] + 2, rrect(P[0] - 2.4, P[2] - 6.6, 1.7, 2.5, 1), tag, (x, y, z) => (Math.abs(x - P[0] + 2.4) < 0.9 && Math.abs(z - P[2] + 6.9) < 0.55 ? plate : tag));
    }));
    if (lamp >= 2) {
      const [x, y] = scr(3.7, 8, 34.3), c = hex("#ff5468"), r = lamp === 3 ? 4 : 3;
      for (const [u, v] of [[0, -1], [-1, -1], [1, -1]]) for (let k = r - 1; k <= r; k++) dot(x + u * k, y + v * k, c, hex("#9c1c38"));
    }
    twinkle(t, 20, -14, 10, 40, hex("#4aa8e8"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_coin_locker_iso;
},
function(){
const street_park_fountain_iso = (() => {
  // 公園の丸い噴水　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 54, K = 0.9;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const stone = ramp("#d5d2e0", 0.52), stoneLine = ramp("#a7a2bc", 0.5), rim = ramp("#eceaf4", 0.48), wall = ramp("#b0abc6", 0.5);
  const water = ramp("#2489d2", 0.4), waterDeep = ramp("#1a6cb4", 0.4), waterLt = ramp("#58bdf0", 0.3), foam = ramp("#e4f8ff", 0.18), spray = ramp("#8ed6fc", 0.45);

  function still() {
    cyl(0, 0, 0, 8.5, 25, 25, stone, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x) * 25;
      if (Math.abs(z - 4.3) < 0.55) return stoneLine;
      return mod(a + (z > 4.3 ? 5 : 0), 10) < 1 ? stoneLine : stone;
    });
  }
  function build(t) {
    const phase = mod(t, 12) / 12;
    // 水をたたえた縁。水面は縁より3段低く見せる
    cyl(0, 0, 8.5, 12, 26.6, 26.6, rim, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z < 9.5 ? stoneLine : rim;
      const R = 22;
      if (x * x + y * y >= R * R) return mod(Math.atan2(y, x) * 24.5, 13) < 0.9 ? stoneLine : rim;
      const wx = x - 3, wy = y - 3, q = Math.hypot(wx, wy);
      if (wx * wx + wy * wy >= R * R) return wall;
      sink = 3;
      if (Math.hypot(wx, wy) > R - 1.4) return waterDeep;
      for (const [cx, cy] of [[18, 0], [0, 18], [-18, 0], [0, -18]]) {
        const d = Math.hypot(wx - cx, wy - cy);
        if (d < 2.2) return foam;
        if (Math.abs(d - 2.8 - phase * 4.5) < 0.6) return waterLt;
      }
      if (Math.abs(q - 7 - phase * 5.5) < 0.65) return waterLt;
      return q > 17 ? waterDeep : water;
    });
    front(() => {
      cyl(0, 0, 7, 19, 4.6, 3.4, rim);
      cyl(0, 0, 9, 11, 6.4, 5.2, stone);
      cyl(0, 0, 18, 22.5, 5, 10.5, rim, (x, y, z, nx, ny, nz) => {
        if (nz < 0.9) return rim;
        const r = Math.hypot(x, y);
        return r > 9 ? rim : Math.abs(r - 4.5 - phase * 4) < 0.6 ? foam : waterLt;
      });
      cyl(0, 0, 22.5, 27, 2.6, 2, stone);
    });
    // 四方へのアーチ
    const rimBlue = hex("#1d64a6");
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      tinted(rimBlue, () => grp(() => {
        for (let i = 0; i <= 26; i++) {
          const u = i / 26, d = 3 + 16 * u, z = 28 + 31 * u - 51 * u * u;
          const bead = mod(u * 4 - t / 8 + (dx + dy > 0 ? 0 : 0.5), 1);
          const r = 1.15 - u * 0.15 + (bead < 0.28 ? 0.3 : 0);
          ball(dx * d, dy * d, z, r, r, r, bead < 0.28 ? foam : spray);
        }
      }, true));
      // 着水のしぶき
      for (let k = 0; k < 3; k++) {
        const p = mod(t + k * 4 + (dx - dy + 2) * 3, 12) / 12, side = (k - 1) * 3.2;
        const [a, b] = scr(dx * 19 + side * Math.abs(dy), dy * 19 + side * Math.abs(dx), 10 + 5 * Math.sin(p * Math.PI));
        dot(a, b, p < 0.6 ? WHITE : hex("#9fe0ff"), hex("#2a8cd0"));
      }
    }
    // 中央の水柱
    const H = 13 + 2.5 * Math.sin(t * Math.PI / 6);
    tinted(rimBlue, () => front(() => grp(() => {
      for (let z = 27; z <= 27 + H; z += 1) {
        const u = (z - 27) / H, r = 2.4 - u * 0.9, bead = mod(u * 3 - t / 6, 1);
        ball(0, 0, z, r, r, r, bead < 0.3 ? foam : spray);
      }
      ball(0, 0, 28 + H, 3, 3, 2.4, foam);
    })));
    for (let k = 0; k < 6; k++) {
      const p = mod(t + k * 2, 12) / 12, q = k * Math.PI / 3 + 0.4, d = 2 + p * 7;
      const [a, b] = scr(Math.cos(q) * d, Math.sin(q) * d, 28 + H + 9 * p - 13 * p * p);
      const c = p < 0.5 ? WHITE : hex("#8ed8ff");
      dot(a, b, c, hex("#2a8cd0"));
      if (p < 0.4) dot(a, b + 1, hex("#8ed8ff"), hex("#2a8cd0"));
    }
    twinkle(t, 4, -12, 12, 9, hex("#5cc4ff"));
    twinkle(t, 26, 14, -8, 12, hex("#5cc4ff"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_park_fountain_iso;
},
function(){
const street_road_sign_stop_iso = (() => {
  // 赤い八角標識　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 41, OY = 68, K = 0.86;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const red = ramp("#dc2f3f", 0.55), redHi = ramp("#f4595c", 0.48), redLo = ramp("#c01f38", 0.55), white = ramp("#f4f5fc", 0.4), pink = ramp("#ffb9bd", 0.3);
  const metal = ramp("#bfc4da", 0.58), metalDk = ramp("#80859f", 0.5), base1 = ramp("#b4afc2", 0.52), leaf = ramp("#4aa85a", 0.55), flower = ramp("#ffe26a", 0.4);

  function still() {
    prism(0, 0, 3.4, oval(0, -1, 10.5, 10.5, 24), base1, null, 1.6);
    for (const [x, y, h] of [[-9, 2, 7], [-7, 5, 9], [-4, 7, 6], [7, 3, 6], [8, 0, 9], [10, -3, 6]]) {
      front(() => rod([x, y, 2], [x * 1.18, y * 1.1, 2 + h], 1.4, 0.35, leaf));
    }
    front(() => { ball(-8, 7, 4, 1.6, 1.6, 1.4, flower); ball(9, 4, 4, 1.4, 1.4, 1.2, white); });
    front(() => cyl(0, -2.5, 3, 36, 2.7, 2.7, metal, (x, y, z, nx, ny) => (Math.abs(x) < 0.7 && mod(z, 5) < 1.4 && ny > 0.5 ? metalDk : metal)));
    front(() => cyl(0, -2.5, 3, 6, 4.2, 3.6, metalDk));
  }
  function build(t) {
    const R = 22, cz = 47, A = R * Math.cos(Math.PI / 8);
    const oct = [];
    for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; oct.push([Math.cos(a) * R, cz + Math.sin(a) * R]); }
    const sweep = mod(t * 2.2, 105.6) - 44;
    front(() => prism(1, -1.5, 2.2, oct, metal, (x, y, z, nx, ny) => {
      const h = z - cz;
      if (ny < 0.9) return white;
      const m = Math.max(Math.abs(x), Math.abs(h), (Math.abs(x) + Math.abs(h)) * Math.SQRT1_2);
      const d = (x - h) * 0.72 - sweep;
      const shine = (d > -2.6 && d < 1.4) || (d > 3.2 && d < 4.6);
      if (m > A - 1.3) return redLo;
      if (m > A - 4.2) return shine ? flat("#ffffff") : white;
      if (shine) return d > -1.4 && d < 0.4 ? pink : redHi;
      if (Math.hypot(x, Math.abs(h) - 11.5) < 1.1) return white;
      const g = h - x * 0.6;
      return g > 9 ? redHi : g < -11 ? redLo : red;
    }, 0.5));
    twinkle(t, 12, -A + 3, 3, cz + 9, hex("#ff8a92"));
    twinkle(t, 36, A - 4, 3, cz - 8, hex("#ff8a92"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_road_sign_stop_iso;
},
function(){
const street_mailbox_home_iso = (() => {
  // 家の赤い郵便受け　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 44, OY = 66, K = 1.01;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const post = ramp("#eeeaf2", 0.48), grain = ramp("#c4bdd2", 0.45), red = ramp("#dd3040", 0.55), redLt = ramp("#f4555a", 0.5), redDk = ramp("#a81c38", 0.55), inside = ramp("#4a1428", 0.4);
  const paper = ramp("#fbf9f0", 0.35), fold = ramp("#b9bdd6", 0.4), stamp = ramp("#3d8fe0"), gold = ramp("#f4c23c", 0.55), flag = ramp("#ff5a2e", 0.45), metal = ramp("#c6cbe0", 0.55);
  const leaf = ramp("#4aa85a", 0.55), soil = ramp("#9a8a78", 0.55);

  function still() {
    prism(0, 0, 2.4, oval(0, 0, 11, 11, 24), soil, null, 1);
    for (const [x, y, h] of [[-8, 3, 7], [-5, 7, 8], [-2, 9, 5], [6, 5, 7], [8, 1, 8]]) front(() => rod([x, y, 1.5], [x * 1.15, y * 1.1, 1.5 + h], 1.4, 0.35, leaf));
    box(-3, 3, -3, 3, 2, 28, post, (x, y, z, nx, ny) => ((ny > 0.9 && Math.abs(x + 0.6) < 0.5 && mod(z, 11) < 7) || (nx > 0.9 && Math.abs(y - 1) < 0.5 && mod(z + 5, 12) < 7) ? grain : post));
    front(() => {
      hull([[-2.5, 2.5, 18], [2.5, 2.5, 18], [-2.5, 2.5, 22], [2.5, 2.5, 22], [-2.5, 10, 27], [2.5, 10, 27]], post);
      box(-8, 8, -12, 12, 27, 30, post);
    });
  }
  function build(t) {
    const prof = [[-10.5, 30], [10.5, 30], [10.5, 40]];
    for (let i = 1; i < 10; i++) { const a = i * Math.PI / 10; prof.push([Math.cos(a) * 10.5, 40 + Math.sin(a) * 10.5]); }
    prof.push([-10.5, 40]);
    const inset = (x, z) => (z > 40 ? 10.5 - Math.hypot(x, z - 40) : Math.min(10.5 - Math.abs(x), z - 30));
    front(() => prism(1, -15, 14, prof, red, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9) {
        const e = inset(x, z);
        return e < 1.8 ? redLt : e < 2.8 ? redDk : inside;
      }
      if (Math.abs(y + 9) < 0.6 || Math.abs(y - 10.5) < 0.6) return redDk;
      if (nz > 0.5 && x > -4.5 && x < -2) return redLt;
      return red;
    }));
    // 手前に開いた扉
    front(() => {
      hull([[-10, 14, 30], [10, 14, 30], [-10, 15.6, 30], [10, 15.6, 30], [-9, 23, 26], [9, 23, 26], [-9, 24, 27.4], [9, 24, 27.4], [-5, 26, 26.5], [5, 26, 26.5]], red,
        (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 7.4 || y > 22.4) ? redLt : red));
    });
    front(() => ball(0, 22.5, 28.6, 2, 2, 1.8, gold));
    // 覗いている白い封筒
    const sway = Math.sin(t * Math.PI / 12);
    front(() => place(mul(rotZ(0.1 * sway), rotX(0.48 + 0.07 * Math.sin(t * Math.PI / 12 + 1))), [0.4 * sway, 13, 36], () => {
      box(-8, 8, -3, 13, -0.9, 0.9, paper, (x, y, z, nx, ny, nz) => {
        if (nz < 0.9) return fold;
        if (x > 2.6 && x < 6.4 && y > 7 && y < 11) return x > 3.7 && x < 5.3 && y > 8 && y < 10 ? flat("#fbf9f0") : stamp;
        if (Math.abs(y - (10.5 - Math.abs(x) * 1.15)) < 0.6 && y > 1) return fold;
        if (x < -2 && x > -6.4 && (Math.abs(y - 11) < 0.5 || Math.abs(y - 8.8) < 0.5)) return fold;
        return paper;
      });
    }));
    // 上がる旗
    const ease = k => k * k * (3 - 2 * k);
    const up = t < 8 ? 0 : t < 20 ? ease((t - 8) / 12) : t < 36 ? 1 : 1 - ease((t - 36) / 12);
    const wob = t >= 20 && t < 28 ? 0.09 * Math.sin((t - 20) * Math.PI / 4) * (28 - t) / 8 : 0;
    const q = up * Math.PI / 2 + wob, P = [12, -7, 37];
    const dir = [0, Math.cos(q), Math.sin(q)], nor = [0, -Math.sin(q), Math.cos(q)];
    const at = (a, b, x) => [P[0] + x, P[1] + dir[1] * a + nor[1] * b, P[2] + dir[2] * a + nor[2] * b];
    front(() => {
      rod(P, at(18, 0, 0), 1.2, 1.2, metal);
      const pts = [];
      for (const x of [-0.7, 0.9]) pts.push(at(11, 0, x), at(19, 0, x), at(11, -8, x), at(19, -8, x));
      hull(pts, flag);
    });
    front(() => rod([10, -7, 37], [13.6, -7, 37], 2, 2, gold));
    twinkle(t, 22, -5, 14, 47, hex("#ff8a80"));
    if (t >= 20 && t < 34) { const p = at(20, -3, 0); twinkle(t, 20, p[0], p[1], p[2] + 2, hex("#ffb52e")); }
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_mailbox_home_iso;
},
function(){
const street_trash_park_iso = (() => {
  // 公園のくずかご　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 41, OY = 60, K = 1.01;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const green = ramp("#2f8a5a", 0.55), slat = ramp("#24714c", 0.55), lite = ramp("#4fb072", 0.48), sun = ramp("#8ed88a", 0.4), rim = ramp("#63bd7c", 0.5), base1 = ramp("#3e5a58", 0.55);
  const cream = flat("#eefbe0"), leafG = flat("#3f9a4c"), leafD = flat("#2a7040"), inside = ramp("#1c2c30", 0.4), grass = ramp("#58b458", 0.55), dry = ramp("#c9d848", 0.45), orange = ramp("#eda53a", 0.5);
  const FRONT = Math.atan2(1, 0.62);

  // 木漏れ日の形を先に表にしておく。横に24ごと繰り返し、48コマで一巡する
  const SPOTS = new Uint8Array(48 * 128);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 48; i++) {
    for (const [cu, cz, r] of [[3, 34, 4.6], [11, 22, 3.6], [17, 11, 4.2], [21, 31, 2.6], [8, 6, 2.4]]) {
      const du = mod(i / 2 - cu + 12, 24) - 12, dz = j / 2 - cz + du * 0.35;
      if (du * du + dz * dz * 1.6 < r * r) SPOTS[j * 48 + i] = 1;
    }
  }

  function still() {
    front(() => cyl(0, 0, 49, 52, 4, 2.6, rim));
    cyl(0, 0, 0, 4, 16.5, 16, base1);
    for (const [x, y, h] of [[-15, 9, 8], [-12, 13, 10], [-8, 16, 6], [13, 11, 7], [17, 6, 9], [18, 0, 6]]) front(() => rod([x, y, 0], [x * 1.12, y * 1.08, h], 1.5, 0.35, grass));
  }
  function build(t) {
    const drift = t * 0.5;
    const light = (u, z) => SPOTS[(mod(u - drift, 24) * 2 | 0) + Math.max(0, Math.min(127, z * 2 | 0)) * 48];
    cyl(0, 0, 4, 32, 14.8, 16.2, green, (x, y, z) => {
      const a = Math.atan2(y, x), u = (a - FRONT) * 15.5, v = z - 18;
      if (u * u + v * v < 60) {
        const p = (u + v) * 0.707, q = (u - v) * 0.707;
        if (p * p / 30 + q * q / 9 + Math.abs(p) * 0.04 < 1) return Math.abs(q) < 0.6 && p < 3 ? cream : q > 0 ? leafD : leafG;
        if (Math.abs(q) < 0.65 && p < -4.6 && p > -7) return leafD;
        return cream;
      }
      if (u * u + v * v < 78) return rim;
      if (Math.abs(z - 7) < 0.8 || Math.abs(z - 29) < 0.8) return slat;
      const lit = light(a * 15.5, z);
      if (mod(a * 15.5, 6.5) < 1.5) return lit ? lite : slat;
      return lit ? sun : green;
    });
    front(() => cyl(0, 0, 32, 36, 17.5, 17.5, rim, (x, y, z, nx, ny, nz) => (z < 33.2 ? slat : light(Math.atan2(y, x) * 15.5, 31) ? sun : rim)));
    const n = [0.5, 0.86, 0.5], len = Math.hypot(...n);
    front(() => ball(0, 0, 35, 16, 16, 15, green, (x, y, z) => {
      if (z < 35.5) return null;
      const p = [x / 16, y / 16, (z - 35) / 15], c = (p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) / len;
      if (c > 0.855) {
        sink = 2;
        return flat(c > 0.935 || p[2] < 0.5 ? "#16252c" : "#28454a");
      }
      if (c > 0.79) return rim;
      return light(Math.atan2(y, x) * 15.5, z - 12) ? lite : green;
    }));
    // ひらひら落ちる葉
    for (const [off, x0, c] of [[0, -23, dry], [24, 22, orange]]) {
      const p = mod(t + off, 48) / 48;
      const sx = x0 + 3 * Math.sin(p * Math.PI * 4), z = 50 - p * 40;
      const q = 0.6 * Math.sin(p * Math.PI * 6);
      front(() => place(mul(rotXZ(0.6 + q), rotZ(-0.6)), [sx / 2, -sx / 2, z], () => ball(0, 0, 0, 3.6, 1, 1.9, c)));
    }
    twinkle(t, 18, -10, 10, 45, hex("#6fd08a"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_trash_park_iso;
},
function(){
const street_solar_lamp_iso = (() => {
  // ソーラー街路灯　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 69, K = 0.8;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const metal = ramp("#c2c7dc", 0.58), metalDk = ramp("#858aa8", 0.52), base1 = ramp("#a9a4ba", 0.52);
  const leaf = ramp("#4aa85a", 0.55);

  function still() {
    prism(0, 0, 3.6, oval(0, 0, 10.5, 10.5, 24), base1, null, 1.6);
    for (const [x, y, h] of [[-9, 3, 7], [-6, 7, 9], [-2, 10, 5], [7, 4, 6], [9, -1, 8]]) front(() => rod([x, y, 2], [x * 1.18, y * 1.1, 2 + h], 1.4, 0.35, leaf));
    front(() => {
      cyl(0, 0, 3, 8, 4.6, 3.4, metalDk);
      cyl(0, 0, 8, 28, 2.8, 2.4, metal);
      cyl(0, 0, 13, 15.4, 3.8, 3.8, metalDk);
      cyl(0, 0, 23, 25.4, 3.6, 3.6, metalDk);
    });
  }
  function build(t) {
    const beat = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
    const lv = Math.min(3, Math.floor(beat * 4));
    const core = flat(["#ffefb8", "#fff5cf", "#fffae3", "#ffffff"][lv]), warm = flat(["#ffd468", "#ffdf82", "#ffe89c", "#fff0b6"][lv]), edge = flat(["#f0a93c", "#f8b84a", "#ffc95c", "#ffd978"][lv]);
    front(() => cyl(0, 0, 28, 32.5, 4, 8.6, metal));
    front(() => ball(0, 0, 39.5, 10, 10, 9.2, warm, (x, y, z) => {
      const d = Math.hypot(x - y - 1, (x + y) * 0.5 - (z - 39.5) + 2);
      return d < 4 + beat * 2.4 ? core : d < 9.4 ? warm : edge;
    }));
    front(() => {
      cyl(0, 0, 47, 50.5, 7.6, 4, metal);
      cyl(0, 0, 50.5, 60, 1.8, 1.8, metalDk);
    });
    // 手前へ傾けたソーラーパネル
    const pts = [];
    for (const [x, y, z] of [[-13, -8, 68], [13, -8, 68], [-13, 8, 59], [13, 8, 59]]) pts.push([x, y, z], [x, y, z - 2.2]);
    const sweep = mod(t * 1.5, 72) - 30;
    front(() => hull(pts, metal, (x, y, z, nx, ny, nz) => {
      if (nz < 0.6) return metal;
      if (Math.abs(x) > 11.6 || Math.abs(y) > 6.6) return metal;
      if (mod(x + 11.6, 5.8) < 0.9 || Math.abs(y) < 0.55) return flat("#9cc2f6");
      const d = x - y * 1.2 - sweep;
      if (d > 0 && d < 2.6) return flat("#d6ecff");
      return flat(d > 2.6 && d < 6 ? "#4a98f0" : mod(x + 11.6, 5.8) + (y + 7) * 0.4 < 3.2 ? "#3a82e0" : "#2458b4");
    }));
    // 温かい光の脈
    const [a, b] = scr(0, 0, 39.5), gold = hex("#f0a020"), pale = hex("#ffd95a");
    for (const q of [0, 0.52, -0.52, Math.PI, Math.PI - 0.52, Math.PI + 0.52]) {
      const r0 = 14 + beat * 2, n = q === 0 || q === Math.PI ? 2 + Math.round(beat * 3) : 1 + Math.round(beat * 2);
      for (let k = 0; k < n; k++) dot(a + Math.cos(q) * (r0 + k), b - Math.sin(q) * (r0 + k), k < 2 ? pale : gold, gold);
    }
    twinkle(t, 6, -13, 8, 33, hex("#f0a020"));
    twinkle(t, 30, 12, -8, 31, hex("#f0a020"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_solar_lamp_iso;
},
function(){
const deco_christmas_wreath_iso = (() => {
  // 赤い実のリース　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 41, K = 0.96;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const needle = [ramp("#1f6b45", 0.55), ramp("#2c8752", 0.55), ramp("#3a9a58", 0.52)], needleLt = ramp("#63bd6c", 0.48), needleDk = ramp("#17503c", 0.5);
  const berry = ramp("#e02d44", 0.55), ribbon = ramp("#e4313f", 0.52), ribbonDk = ramp("#a61c3c", 0.5), gold = ramp("#f4c233", 0.55), goldDk = ramp("#b67c16", 0.5), cord = ramp("#c9243c", 0.5), snow = ramp("#f4f7ff", 0.35);
  const R = 20, TURN = rotZ(-0.46);

  function still() {
    place(TURN, [0, 0, 0], ring);
  }
  function ring() {
    const clump = (ang, rad, depth, tilt, i) => {
      const x = Math.cos(ang) * rad, z = Math.sin(ang) * rad, b = ang + Math.PI / 2 + tilt;
      const base = needle[i % 3];
      place(rotXZ(b), [x, depth, z], () => ball(0, 0, 0, 6, 2.6, 2.3, base, (u, v, w) => {
        const s = mod(u * 0.9 + Math.abs(w) * 1.5, 3);
        return s < 0.8 ? needleDk : s > 2.35 && w > -0.5 ? needleLt : base;
      }));
    };
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2;
      clump(a, R + 2.8, -0.5, -0.55, i);
      clump(a + 0.14, R - 3, -0.3, 0.55, i + 1);
      clump(a + 0.07, R, 1.8, i % 2 ? 0.2 : -0.2, i + 2);
    }
    // 赤い実と雪の粒
    for (const [deg, rad] of [[8, 22], [48, 18], [150, 21], [192, 18], [228, 22], [270, 18.5], [314, 21], [346, 18]]) {
      const a = deg * Math.PI / 180, x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      front(() => {
        ball(x, 4.6, z, 2.4, 2.4, 2.4, berry);
        ball(x + 2.9, 3.8, z - 1.6, 1.9, 1.9, 1.9, berry);
      });
      ball(x - 0.7, 7.2, z + 0.8, 0.7, 0.7, 0.7, snow);
    }
  }
  function build(t) {
    place(TURN, [0, 0, 0], () => bells(t));
    twinkle(t, 2, -17, 12, 13, hex("#ffbe2e"));
    twinkle(t, 14, 18, -2, 6, hex("#ffbe2e"));
    twinkle(t, 26, -9, 10, -18, hex("#ffbe2e"));
    twinkle(t, 37, 12, 0, -14, hex("#ffbe2e"));
  }
  function bells(t) {
    const swing = 0.2 * Math.sin(t * Math.PI / 12);
    // リボンから下がる金の鈴
    for (const [s, len, off] of [[-1, 17, 0], [1, 21, 1.1]]) {
      const a = 0.2 * Math.sin(t * Math.PI / 12 + off), P = [s * 1.5, 6, 18];
      front(() => pivot(rotXZ(a), P, () => {
        const x = P[0] + s * 4, z = P[2] - len;
        rod(P, [x, 6, z + 6.5], 0.8, 0.8, cord);
        grp(() => {
          ball(x, 6, z + 3.4, 3.4, 3.4, 3.6, gold);
          cyl(x, 6, z - 1.8, z + 3.4, 4.6, 3.4, gold);
          cyl(x, 6, z - 3, z - 1.4, 5.4, 5.1, gold, (u, v, w) => (w < z - 2.3 ? goldDk : gold));
        }, true);
        ball(x + a * 6, 6.5, z - 3.8, 1.6, 1.6, 1.6, goldDk);
      }));
    }
    // 上のリボン
    const flap = 0.5 * swing;
    front(() => {
      for (const s of [-1, 1]) {
        hull([[0, 6, 20], [0, 8, 20], [s * 11, 6, 27 + flap * s * 3], [s * 11, 8, 27 + flap * s * 3], [s * 13, 7, 19], [s * 13, 9, 19], [s * 2, 8.5, 18]], ribbon,
          (x, y, z) => {
            const u = s * x, q = z - 20 - (u * 0.22);
            return u > 4 && u < 9.5 && Math.abs(q) < 2.1 ? ribbonDk : ribbon;
          });
        hull([[s * 1, 5, 18], [s * 1, 6.4, 18], [s * 5, 5, 19], [s * 12, 5, 9], [s * 12, 6.4, 9], [s * 7.5, 5, 7.5], [s * 8.5, 6.4, 11]], s > 0 ? ribbonDk : ribbon);
      }
    });
    front(() => ball(0, 9.5, 20, 3.6, 3, 3.4, ribbon));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_christmas_wreath_iso;
},
function(){
const deco_paper_star_gold_iso = (() => {
  // 立体金の星飾り　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 46, K = 0.9;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const hi = ramp("#ffd843", 0.5), lo = ramp("#e09a18", 0.5), side = ramp("#b9740f", 0.5), shine = ramp("#fff3a8", 0.25), crease = ramp("#fff0a0", 0.3);
  const cord = ramp("#e0324a", 0.55), cap = ramp("#f2bc30", 0.55);
  const R = 28, r = 12;

  function still() {}
  function build(t) {
    const a = t * Math.PI / 24;
    // くるりとわずかに傾く
    const M = mul(rotZ(-0.42 + 0.3 * Math.sin(a)), rotXZ(0.09 * Math.sin(a + 1.6)));
    const sweep = mod(t * 2.6, 124.8) - 55;
    place(M, [0, 0, 0], () => {
      for (let i = 0; i < 5; i++) {
        const q = Math.PI / 2 + i * Math.PI * 2 / 5, w = Math.PI / 5;
        const T = [Math.cos(q) * R, 0, Math.sin(q) * R];
        const A = [Math.cos(q - w) * r, 0, Math.sin(q - w) * r], B = [Math.cos(q + w) * r, 0, Math.sin(q + w) * r];
        hull([T, A, B, [0, 8.5, 0], [0, -5, 0]], hi, (x, y, z, nx, ny) => {
          if (ny < 0.15) return side;
          const s = Math.cos(q) * z - Math.sin(q) * x; // 稜線のどちら側か
          const along = Math.cos(q) * x + Math.sin(q) * z;
          const d = x * 0.8 + z * 0.6 - sweep;
          if (d > 0 && d < 3.4) return flat(s > 0 ? "#fffbd8" : "#ffe470");
          if (Math.abs(s) < 0.6 && along > 2) return crease;
          return flat(s > 0 ? (along > 17 ? "#ffe052" : "#ffd23a") : along > 17 ? "#eaa51e" : "#d58c12");
        });
      }
      // 吊り金具と赤いひも
      front(() => {
        cyl(0, 0, R - 2.4, R + 2, 2.6, 2.2, cap);
        grp(() => {
          for (let i = 0; i < 24; i++) {
            const q = i / 24 * Math.PI * 2;
            ball(Math.sin(q) * 4.2, 0, R + 7.6 + Math.cos(q) * 5.4, 1.35, 1.35, 1.35, cord);
          }
        }, true);
        ball(0, 0.6, R + 2.6, 2, 2, 1.7, cord);
      });
    });
    const gold = hex("#f0a618");
    twinkle(t, 3, -20, 6, 20, gold);
    twinkle(t, 15, 22, 2, -6, gold);
    twinkle(t, 27, -20, 6, -17, gold);
    twinkle(t, 39, 15, 4, 26, gold);
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_paper_star_gold_iso;
},
function(){
const deco_mini_cactus_pot_iso = (() => {
  // 三連ミニサボテン　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 56, K = 0.9;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const wood = ramp("#c28a52", 0.55), woodLine = ramp("#99653a", 0.52), soil = ramp("#7a5236", 0.55), pebble = ramp("#d9c3a4", 0.45), white = ramp("#fbfaff", 0.3);
  const POTS = [["#f59ebb", "#ffc6d8"], ["#72d3c0", "#b0ecdf"], ["#ab98ea", "#cfc3f8"]].map(c => c.map(h => ramp(h, 0.5)));
  const green = ramp("#3f9e5a", 0.55), greenDk = ramp("#2a7a4a", 0.52), green2 = ramp("#55ac52", 0.52), green2Dk = ramp("#37864a", 0.5), green3 = ramp("#4fae6c", 0.52);
  const spine = flat("#f6ffd8"), pink = ramp("#ff7fae", 0.5), yellow = ramp("#ffd23e", 0.5), orange = ramp("#ff9a34", 0.5);
  const XS = [-18.5, 0, 18.5];

  function still() {
    prism(0, 0, 3.2, rrect(0, 0, 29, 11, 4, 4), wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) {
        const e = Math.min(29 - Math.abs(x), 11 - Math.abs(y));
        return e < 1.4 ? wood : mod(y + Math.sin(x * 0.21) * 1.2, 4.2) < 0.9 ? woodLine : wood;
      }
      return z < 1 ? woodLine : wood;
    }, 1);
    XS.forEach((x, i) => {
      const [c, light] = POTS[i];
      front(() => {
        cyl(x, 0, 3.2, 13, 5.6, 7.2, c, (u, v, z) => {
          const a = Math.atan2(v, u - x) * 7;
          if (i === 0) return mod(a, 5) < 1.8 && Math.abs(z - 7.5) < 1.1 ? white : c;
          if (i === 1) return Math.abs(z - 7.6) < 0.9 ? white : c;
          return Math.abs(z - 7.8 - Math.abs(mod(a, 7) - 3.5) * 0.75 + 1.3) < 0.75 ? white : c;
        });
        cyl(x, 0, 12.4, 16, 8.2, 8.2, light, (u, v, z, nx, ny, nz) => {
          if (nz < 0.9) return z < 13.3 ? c : light;
          const d = Math.hypot(u - x, v);
          return d > 6.4 ? light : mod(u * 2.3 + v * 1.7, 5) < 1 ? pebble : soil;
        });
      });
    });
  }
  // 縦のうね。中心からの角度で明暗の筋を入れる
  function ribs(cx, base, dk, n, dots) {
    return (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(ny, nx) / (Math.PI * 2) * n, f = mod(a, 1);
      if (dots && f < 0.34 && mod(z + Math.floor(a) * 2.3, 4.6) < 1.1 && nz < 0.9) return spine;
      return f > 0.68 ? dk : base;
    };
  }
  function build(t) {
    // 左から順にぷるんと揺れる
    const jelly = i => {
      const u = mod(t - i * 16, 48);
      if (u >= 16) return [0, 0];
      const k = (1 - u / 16) * Math.sin(u / 16 * Math.PI * 4);
      return [k * 0.16, k * 1.9];
    };
    const z0 = 15.4;
    let [s, lean] = jelly(0);
    front(() => {
      const x = XS[0] + lean, h = 8.6 * (1 + s), w = 7.6 * (1 - s * 0.6);
      ball(x, 0, z0 + h - 1.5, w, w, h, green, ribs(x, green, greenDk, 14, true));
      const top = z0 + h * 2 - 1.5;
      for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3; ball(x + Math.cos(q) * 2.5, Math.sin(q) * 2.5, top + 0.3, 1.8, 1.8, 1.4, pink); }
      ball(x, 0, top + 1.2, 1.5, 1.5, 1.3, yellow);
    });
    [s, lean] = jelly(1);
    front(() => {
      const x = XS[1] + lean * 0.5, h = 14 * (1 + s * 0.8), tx = XS[1] + lean * 1.4;
      grp(() => {
        ball(x, 0, z0 + h - 2, 5.4 * (1 - s * 0.4), 5.4 * (1 - s * 0.4), h, green2, ribs(x, green2, green2Dk, 10, true));
      }, true);
      chain([[x - 4, 0, z0 + h * 0.75], [x - 8.4, 0, z0 + h * 0.85], [x - 8.6 + lean * 0.4, 0, z0 + h * 1.35]], 2.4, 2.4, green2, ribs(x - 8.4, green2, green2Dk, 6, false));
      const top = z0 + h * 2 - 2.6;
      ball(tx, 0, top + 1, 3, 3, 2.4, orange);
      ball(tx, 0, top + 2.8, 1.8, 1.8, 1.6, yellow);
    });
    [s, lean] = jelly(2);
    front(() => {
      const x = XS[2] + lean * 0.4, h = 7 * (1 + s), top = z0 + h * 2 - 2.4;
      const pad = (cx, cz, rx, rz) => ball(cx, 0, cz, rx, rx * 0.72, rz, green3, (u, v, z) => (mod(u * 1.9 + z, 5) < 1.1 && mod(z - u * 0.4, 4) < 1.1 ? spine : green3));
      pad(x, z0 + h - 1.6, 6.8 * (1 - s * 0.5), h);
      grp(() => pad(x - 4.2 + lean, top + 4, 2.9, 6.8 * (1 + s)), true);
      grp(() => pad(x + 4.4 + lean * 1.3, top + 3, 2.8, 6 * (1 + s)), true);
    });
    twinkle(t, 8, -25, 4, 34, hex("#ffb52e"));
    twinkle(t, 24, -8, 4, 49, hex("#ff9ac0"));
    twinkle(t, 40, 25, 4, 33, hex("#9f8cf0"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_mini_cactus_pot_iso;
},
function(){
const deco_aroma_diffuser_iso = (() => {
  // リードディフューザー　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 69, K = 0.78;
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を逆にたどり、立体の一番手前の面を塗る。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const AREA = size * size;
  const layers = [new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA), new Uint32Array(AREA),
    new Float64Array(AREA), new Int32Array(AREA), new Uint8Array(AREA), new Uint8Array(AREA), new Uint32Array(AREA)];
  const [col, deep, mid, lit, dep, oid, kind, hard, edge] = layers;
  const buf = new Uint32Array(AREA), cache = [];
  let base = null, baseSerial = 0, prims = [], marks = [], serial = 0, group = 0, stiff = 0, curM = null, curT = null, sink = 0, tint = 0;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  // 5段階の色（暗→明）。影は紫寄り、光はクリーム寄り
  function ramp(h, k = 0.5) {
    const b = rgb(h), tone = (to, q) => pack(b.map((v, i) => Math.round(v + (to[i] - v) * q)));
    const D = [44, 20, 66], L = [255, 249, 232];
    return [tone(D, k), tone(D, k * 0.5), tone(D, 0), tone(L, 0.34), tone(L, 0.66)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotXZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; } // 正面の面内回転
  // local → world = M * local + T の中で部品を置く
  function place(M, T, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const t = apply(m0, T); curM = mul(m0, M); curT = [t[0] + t0[0], t[1] + t0[1], t[2] + t0[2]]; }
    else { curM = M; curT = T; }
    fn();
    curM = m0; curT = t0;
  }
  function pivot(M, P, fn) { const q = apply(M, P); place(M, [P[0] - q[0], P[1] - q[1], P[2] - q[2]], fn); }
  // 外周線を黒以外の色にする
  function tinted(c, fn) { const o = tint; tint = c; fn(); tint = o; }
  function grp(fn, line) {
    const g = group, s = stiff;
    group = g || ++serial; stiff = line ? 1 : s;
    fn();
    group = g; stiff = s;
  }
  function front(fn) { const s = stiff; stiff = 1; fn(); stiff = s; } // 手前の部品に輪郭線を付ける
  function push(p) {
    p.m = curM; p.t = curT;
    if (curM) { const w = apply(curM, p.c); p.w = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else p.w = p.c;
    p.id = group || ++serial; p.s = stiff; p.o = tint;
    prims.push(p);
  }
  function bound(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 少ない頂点の凸多面体
  function hull(pts, mat, pat) {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[j], c = pts[k];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z);
      if (l < 1e-6) continue;
      x /= l; y /= l; z /= l;
      let d = x * a[0] + y * a[1] + z * a[2], pos = false, neg = false;
      for (const p of pts) {
        const v = x * p[0] + y * p[1] + z * p[2] - d;
        if (v > 1e-5) pos = true; else if (v < -1e-5) neg = true;
      }
      if (pos && neg) continue;
      if (pos) { x = -x; y = -y; z = -z; d = -d; }
      let seen = false;
      for (let q = 0; q < pl.length; q += 4) if (Math.abs(pl[q] - x) + Math.abs(pl[q + 1] - y) + Math.abs(pl[q + 2] - z) + Math.abs(pl[q + 3] - d) < 1e-4) seen = true;
      if (!seen) pl.push(x, y, z, d);
    }
    const [c, r] = bound(pts);
    push({ k: 0, pl, c, r, mat, pat });
  }
  // 多角形の押し出し。axis 0=高さ方向(pts=xy) 1=奥行き方向(pts=xz) 2=横方向(pts=yz)。ch は手前側の面取り
  function prism(axis, u0, u1, pts, mat, pat, ch = 0) {
    const ia = axis === 2 ? 1 : 0, ib = axis === 0 ? 1 : 2, iu = axis === 0 ? 2 : axis === 1 ? 1 : 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, pl = [], all = [];
    const add = (a, b, u, d) => { const v = [0, 0, 0]; v[ia] = a; v[ib] = b; v[iu] = u; pl.push(v[0], v[1], v[2], d); };
    add(0, 0, 1, u1); add(0, 0, -1, -u0);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      add(a, b, 0, d);
      if (ch) add(a * Math.SQRT1_2, b * Math.SQRT1_2, Math.SQRT1_2, (d + u1 - ch) * Math.SQRT1_2);
      for (const u of [u0, u1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[iu] = u; all.push(v); }
    }
    const [c, r] = bound(all);
    push({ k: 0, pl, c, r, mat, pat });
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const [c, r] = bound([[x0, y0, z0], [x1, y1, z1]]);
    push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c, r, mat, pat });
  }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) {
    push({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ball(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, e: [rx, ry, rz], c: [x, y, z], r: Math.max(rx, ry, rz), mat, pat }); }
  // 2点を結ぶ棒。模様の座標は z が軸方向
  function rod(p, q, r0, r1, mat, pat) {
    let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2];
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;
    const f = Math.abs(uz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ax = uy * f[2] - uz * f[1], ay = uz * f[0] - ux * f[2], az = ux * f[1] - uy * f[0];
    const l = Math.hypot(ax, ay, az);
    ax /= l; ay /= l; az /= l;
    const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
    place([ax, bx, ux, ay, by, uy, az, bz, uz], p, () => cyl(0, 0, 0, len, r0, r1, mat, pat));
  }
  // 点列に沿った丸いひも
  function chain(pts, r0, r1, mat, pat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, r0 * 0.6)));
        for (let j = 0; j <= n; j++) {
          const k = j / n, u = (i + k) / (pts.length - 1), r = r0 + (r1 - r0) * u;
          ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
        }
      }
    });
  }
  function oval(cx, cy, rx, ry, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rrect(cx, cy, a, b, r, n = 3) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= n; i++) { const t = (a0 + i / n) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(t) * r, cy + sy * (b - r) + Math.sin(t) * r]); }
    }
    return p;
  }
  function mod(v, m) { return ((v % m) + m) % m; }
  function scr(x, y, z) { return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) / 2 - z))]; }
  function dot(a, b, c, rim) { marks.push([Math.round(a), Math.round(b), c, rim]); }
  function star(x, y, z, r, tip) {
    const [a, b] = scr(x, y, z);
    for (let k = -r; k <= r; k++) {
      const c = r > 0 && Math.abs(k) === r ? tip : WHITE;
      dot(a + k, b, c, tip); dot(a, b + k, c, tip);
    }
  }
  function twinkle(t, at, x, y, z, tip) {
    const u = mod(t - at, N);
    if (u < 8) star(x, y, z, [0, 1, 2, 3, 3, 2, 1, 0][u], tip);
  }
  function arc(cx, cy, r, a0, a1, c, under) {
    const n = Math.ceil(r * Math.abs(a1 - a0)) + 2;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      if (under) dot(cx + Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), under);
      dot(cx + Math.cos(a) * r, cy - Math.sin(a) * r, c);
    }
  }
  function line(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  let S = 0, NX = 0, NY = 0, NZ = 0, PX = 0, PY = 0, PZ = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.m;
    if (M) {
      const t = p.t, ax = X - t[0], ay = Y - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; f = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      S = hi; NX = P[f]; NY = P[f + 1]; NZ = P[f + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const v = za; za = zb; zb = v; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        S = zb; NX = 0; NY = 0; NZ = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        S = sb;
        const x = ux + S * dx, y = uy + S * dy, r = w + k * dz * S, l = Math.hypot(x, y, k * r) || 1;
        NX = x / l; NY = y / l; NZ = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      S = (-B + Math.sqrt(D)) / A;
      const nx = (x + S * ex) / e[0], ny = (y + S * ey) / e[1], nz = (z + S * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      NX = nx / l; NY = ny / l; NZ = nz / l;
    }
    PX = ox + S * dx; PY = oy + S * dy; PZ = oz + S * dz;
    return true;
  }
  function raster() {
    for (const p of prims) {
      const w = p.w, bx = OX + K * (w[0] - w[1]), by = OY + K * ((w[0] + w[1]) / 2 - w[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.m;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * size + x;
          let d = X + Y + 3 * S;
          if (d <= dep[i]) continue;
          sink = 0;
          const r = p.pat ? p.pat(PX, PY, PZ, NX, NY, NZ, p.mat) : p.mat;
          if (!r) continue;
          d -= 3 * sink;
          if (d <= dep[i]) continue;
          let nx = NX, ny = NY, nz = NZ;
          if (M) { nx = M[0] * NX + M[1] * NY + M[2] * NZ; ny = M[3] * NX + M[4] * NY + M[5] * NZ; nz = M[6] * NX + M[7] * NY + M[8] * NZ; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9708;
          dep[i] = d; oid[i] = p.id; hard[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.25 ? 2 : l > -0.45 ? 1 : 0];
          deep[i] = r[0]; mid[i] = r[3]; lit[i] = r[4]; edge[i] = p.o || INK;
          kind[i] = nz > 0.85 ? 1 : ny > 0.8 ? 2 : nx > 0.8 ? 3 : 0;
        }
      }
    }
  }
  const NEAR = [-1, 1, -size, size];
  function compose() {
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        // 面の稜線に光を入れる
        if (kind[i] === 1 && kind[i + size] > 1 && oid[i + size] === oid[i]) c = lit[i];
        else if (kind[i] === 2 && kind[i + 1] === 3 && oid[i + 1] === oid[i]) c = mid[i];
        // 部品の境目は手前側の濃色で区切る
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = deep[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        let c = 0;
        for (const j of [x > 0 ? i - 1 : i, x < size - 1 ? i + 1 : i, y > 0 ? i - size : i, y < size - 1 ? i + size : i]) if (col[j] && c !== INK) c = edge[j];
        if (c) buf[i] = c;
      }
    }
    const inside = (a, b) => a >= 1 && b >= 1 && a < size - 1 && b < size - 1;
    for (const [a, b, , rim] of marks) {
      if (!rim) continue;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(a + u, b + v) && !buf[(b + v) * size + a + u]) buf[(b + v) * size + a + u] = rim;
      }
    }
    for (const [a, b, c] of marks) if (inside(a, b)) buf[b * size + a] = c;
  }
  function render(t) {
    marks = []; group = 0; stiff = 0; tint = 0; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); kind.fill(0); hard.fill(0);
      prims = []; serial = 0;
      still();
      raster();
      base = layers.map(a => a.slice());
      baseSerial = serial;
      marks = [];
    } else {
      layers.forEach((a, i) => a.set(base[i]));
    }
    prims = []; serial = baseSerial;
    build(t);
    raster();
    compose();
    return buf.slice();
  }

  const glass = ramp("#cfe6f4", 0.34), glassHi = ramp("#f6fcff", 0.15), glassRim = ramp("#9fc4e0", 0.38), base1 = ramp("#a9cce6", 0.4);
  const oil = ramp("#eca62c", 0.48), oilTop = ramp("#ffd264", 0.35), oilDeep = ramp("#c9791a", 0.48), through = ramp("#b98a52", 0.35);
  const reed = ramp("#d5a368", 0.55), reedTip = ramp("#8d5a36", 0.52), gold = ramp("#f0c04a", 0.55), pink = ramp("#f57a9a", 0.5), pinkDk = ramp("#cc4c76", 0.48);
  const RX = 17, RZ = 15, CZ = 13, LEVEL = 14;

  function still() {
    cyl(0, 0, 0, 3.4, 11.6, 12.4, base1);
    // 丸いガラス瓶。液面より上は淡いガラス色、下は琥珀色
    front(() => ball(0, 0, CZ, RX, RX, RZ, glass, (x, y, z, nx, ny, nz) => {
      if (z < 2.6) return null;
      const ang = Math.atan2(y, x);
      if (ang > 1.75 && ang < 2.15 && z > 6 && z < 21) return z > LEVEL ? glassHi : ramp("#ffe9a6", 0.2);
      if (ang > 2.25 && ang < 2.4 && z > 9 && z < 17) return glassHi;
      // 反対側の壁際の細い反射
      if (ang > -0.05 && ang < 0.14 && z > 7 && z < 19) return z > LEVEL ? glassHi : oilTop;
      if (z <= LEVEL) {
        if (z > LEVEL - 1) return oilTop;
        return z < 6 ? oilDeep : oil;
      }
      // 視線を液面まで延ばして、液の表面をガラス越しに見せる
      const d = z - LEVEL, wx = x - d, wy = y - d, w = RX * RX * (1 - ((LEVEL - CZ) / RZ) ** 2);
      const inOil = wx * wx + wy * wy < w;
      for (const [tx, ty] of [[-7, 7], [-3, 3], [0, 0], [3, -3], [7, -7]]) {
        // 瓶の中を通る木の棒
        const px = x - y, pz = (x + y) / 2 - z, ax = 0, az = -31, bx = (tx - ty) * -0.55, bz = -6;
        const k = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
        if (Math.hypot(px - ax - (bx - ax) * k, pz - az - (bz - az) * k) < 0.75) return through;
      }
      if (inOil) return Math.hypot(wx, wy) > Math.sqrt(w) - 1.5 ? ramp("#ffe08a", 0.25) : oilTop;
      return z > 25 ? glassRim : glass;
    }));
    front(() => cyl(0, 0, 26, 31.5, 6, 5.4, glass, (x, y) => (Math.atan2(y, x) > 1.8 && Math.atan2(y, x) < 2.3 ? glassHi : glass)));
  }
  const TIPS = [[-19, 52], [-11, 60], [0, 63], [10.5, 59], [18, 50]];
  function build(t) {
    // 扇状の五本のスティック
    TIPS.forEach(([s, h], i) => {
      const y = i % 2 ? -1.5 : 0.8, tip = [s * 0.72, -s * 0.72 + y, h], from = [-s * 0.1, s * 0.1, 30];
      front(() => {
        rod(from, tip, 1.25, 1.25, reed);
        const k = 0.86;
        rod([from[0] + (tip[0] - from[0]) * k, from[1] + (tip[1] - from[1]) * k, from[2] + (h - from[2]) * k], tip, 1.4, 1.4, reedTip);
      });
    });
    front(() => {
      cyl(0, 0, 31, 34.5, 7.2, 7.2, gold, (x, y, z) => (z < 32 ? ramp("#c58f22", 0.5) : gold));
    });
    // 首もとのリボン
    front(() => {
      hull([[0, 7.5, 28], [0, 8.8, 28], [-7, 6.5, 31], [-7, 8, 31], [-7.5, 7, 25.5], [-7.5, 8.5, 25.5]], pink);
      hull([[0, 7.5, 28], [0, 8.8, 28], [7, 6.5, 31], [7, 8, 31], [7.5, 7, 25.5], [7.5, 8.5, 25.5]], pink);
      hull([[-0.5, 8, 27], [-2, 9.4, 27], [-5.5, 11, 20], [-3, 11, 19.4], [-4, 12, 20]], pinkDk);
      hull([[0.5, 8, 27], [2, 9.4, 27], [6, 10.4, 21], [3.5, 10.4, 20], [4.5, 11.4, 20.5]], pinkDk);
    });
    front(() => ball(0, 9.4, 28, 2.4, 2, 2.4, pink));
    // 香りの光の粒が昇る
    TIPS.forEach(([s, h], i) => {
      const p = mod(t + i * 10, 24) / 24;
      const [a, b] = scr(s * 0.72, -s * 0.72, h);
      const x = a + Math.round(2.2 * Math.sin(p * Math.PI * 2 + i)), y = b - 3 - Math.round(p * 11);
      const rim = hex(i % 2 ? "#e0568a" : "#d9901c"), c = hex(i % 2 ? "#ffc4da" : "#ffe27a");
      if (p < 0.2 || p > 0.8) dot(x, y, c, rim);
      else {
        const r = p > 0.4 && p < 0.62 ? 2 : 1;
        for (let k = -r; k <= r; k++) { dot(x + k, y, k ? c : WHITE, rim); dot(x, y + k, k ? c : WHITE, rim); }
      }
    });
    twinkle(t, 6, -6, 11, 16, hex("#7fb8e8"));
    twinkle(t, 30, 12, -3, 10, hex("#d9901c"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_aroma_diffuser_iso;
}
]);
